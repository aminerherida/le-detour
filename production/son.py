# -*- coding: utf-8 -*-
# LE DETOUR - tout le son synthetise par code (aucune API, aucun fichier telecharge).
# Entrees : voix_finale.wav, timing.json, audio/mots_voix_finale.json (whisper sur la voix finale)
# Sorties (audio/) : voix_mere_gps.wav, voix_finale_traitee.wav, sfx.wav, musique.wav,
#                    audio_mix.wav, audio_mix.mp3, evenements.json, controle.json, spectrogramme.png
# Lancer : python son.py   (depuis n'importe ou)
import json, subprocess, os, re, difflib, unicodedata, numpy as np, soundfile as sf
from scipy import signal
from scipy.signal import fftconvolve, resample_poly
from scipy.ndimage import minimum_filter1d, uniform_filter1d

os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 44100; A = 'audio/'; os.makedirs(A, exist_ok=True)
rng = np.random.default_rng(2026)
_raw = open('timing.json', 'rb').read()
try: TM = json.loads(_raw.decode('utf-8'))
except UnicodeDecodeError: TM = json.loads(_raw.decode('cp1252'))   # assembler_voix.py ecrit en cp1252 sous Windows
LG = {l['id']: l for l in TM['lignes']}
MOTS = json.load(open(A + 'mots_voix_finale.json', encoding='utf-8'))
DUR = TM['duree_voix']; T = DUR + 1.5; N = int(round(T * SR)); tt = np.arange(N) / SR

def mot(w, apres=0.0):
    """(debut, fin) du premier mot qui commence par w apres le temps 'apres' (whisper sur voix finale)."""
    for x in MOTS:
        if x[1] >= apres - 0.05 and x[0].lower().strip("«»,.?!' ").startswith(w): return x[1], x[2]
    raise KeyError(w)

# ---------------------------------------------------------------- outils DSP
def _sos(k, f, o): return signal.butter(o, f, k, fs=SR, output='sos')
def hp(x, f, o=2): return signal.sosfilt(_sos('highpass', f, o), x, axis=0)
def lp(x, f, o=2): return signal.sosfilt(_sos('lowpass', f, o), x, axis=0)
def bp(x, lo, hi, o=2): return signal.sosfilt(_sos('bandpass', [lo, hi], o), x, axis=0)
def peq(x, f0, g, Q=1.0):
    a_ = 10 ** (g / 40); w = 2 * np.pi * f0 / SR; al = np.sin(w) / (2 * Q)
    b = np.array([1 + al * a_, -2 * np.cos(w), 1 - al * a_]); a = np.array([1 + al / a_, -2 * np.cos(w), 1 - al / a_])
    return signal.lfilter(b / a[0], a / a[0], x, axis=0)
def rms(x): return float(np.sqrt(np.mean(np.square(x)))) if len(x) else 0.0
def db(x): return 20 * np.log10(max(float(x), 1e-12))
def noise(n): return rng.standard_normal(n)
def ts(d): return np.arange(int(d * SR)) / SR
def norm(y, p=1.0): m = np.abs(y).max(); return y * (p / m) if m > 0 else y
def edge(y, a=0.002, b=0.01):
    y = y.copy(); na = max(1, int(a * SR)); nb = max(1, int(b * SR))
    y[:na] *= np.linspace(0, 1, na); y[-nb:] *= np.linspace(1, 0, nb); return y
def pan2(y, p):  # p de -1 (gauche) a +1 (droite), puissance constante, centre = 1 par canal
    a = (p + 1) * np.pi / 4; return np.stack([y * np.cos(a), y * np.sin(a)], 1) * np.sqrt(2)

# petite reverbe d'habitacle (IR synthetique) : reflexions precoces + queue tres courte
def ir_habitacle(seed, rt=0.22, n_ms=380):
    r = np.random.default_rng(seed); L = int(n_ms / 1000 * SR); t = np.arange(L) / SR
    ir = np.zeros(L); ir[0] = 1.0
    for d_ms, g in [(2.3, .55), (3.9, .42), (5.6, .38), (8.1, .30), (11.4, .24), (14.8, .18), (19.5, .12)]:
        ir[int(d_ms / 1000 * SR * r.uniform(.9, 1.1))] += g * r.choice([-1, 1])
    tail = lp(r.standard_normal(L), 4500) * np.exp(-6.9 * t / rt) * 0.06
    tail[:int(0.004 * SR)] = 0
    return ir + tail
IRC = [ir_habitacle(1), ir_habitacle(2)]
def habitacle(y, wet=0.3):
    w = fftconvolve(y, IRC[0][1:])[:len(y)]
    return y + wet * w / (np.abs(IRC[0][1:]).sum() ** 0.5)

# ---------------------------------------------------------------- pistes
STEMS = {k: np.zeros((N, 2)) for k in ['tictac', 'gps', 'foley', 'moteur', 'ambiance', 'radio']}
EV = []
def ev(id_, t, piste, desc, fin=None):
    e = {'id': id_, 't': round(float(t), 3)}
    if fin is not None: e['fin'] = round(float(fin), 3)
    e.update({'piste': piste, 'desc': desc}); EV.append(e)
def put(stem, t, y, g=1.0, p=0.0):
    if y.ndim == 1: y = pan2(y, p)
    i = int(round(t * SR)); y = y * g
    if i < 0: y = y[-i:]; i = 0
    j = min(N, i + len(y))
    if j > i: STEMS[stem][i:j] += y[:j - i]

# ---------------------------------------------------------------- VOIX
v, sr0 = sf.read('voix_finale.wav', dtype='float64'); assert sr0 == SR
if v.ndim > 1: v = v.mean(1)
v = np.pad(v, (0, max(0, N - len(v))))[:N]
M0, M1 = 30.5, 37.0   # zone de la mere : rien du narrateur entre L7 (fin 28.92) et L9 (debut 37.42)
i0, i1 = int(M0 * SR), int(M1 * SR)
mere_brut = v[i0:i1].copy(); narr = v.copy(); narr[i0:i1] = 0
# debut/fin reels de la voix de la mere (energie)
fr = int(0.01 * SR); e = np.array([rms(mere_brut[k:k + fr]) for k in range(0, len(mere_brut) - fr, fr)])
act = np.where(e > 0.06 * e.max())[0]
MERE_ON = M0 + act[0] * 0.01; MERE_OFF = M0 + (act[-1] + 1) * 0.01

# narrateur : passe-haut, petit creux a 250 Hz, de-esseur, compresseur doux (ffmpeg)
def ff(y, af):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', af,
                          '-f', 'f32le', '-'], input=y.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    z = np.frombuffer(out, dtype=np.float32).astype(np.float64); return np.pad(z, (0, max(0, len(y) - len(z))))[:len(y)]
narr_p = ff(narr, 'highpass=f=75:p=2,equalizer=f=260:t=q:w=1.1:g=-1.5,equalizer=f=3200:t=q:w=1.0:g=1.0,'
                  'deesser=i=0.45:m=0.5:f=0.55:s=o,acompressor=threshold=0.125:ratio=2.5:attack=6:release=140:knee=4:makeup=1')

def actif_rms(y, seuil_db=-38, w=0.05):
    n = int(w * SR); r = np.array([rms(y[k:k + n]) for k in range(0, len(y) - n, n)])
    r = r[r > r.max() * 10 ** (seuil_db / 20)]; return float(np.sqrt(np.mean(r ** 2)))
RV = actif_rms(narr_p)

# mere -> haut-parleur de voiture / GPS (chaleureuse et intelligible)
m = edge(mere_brut, 0.02, 0.05)
m_src = m.copy()
m = hp(m, 250, 2)                 # pente douce : on garde un peu de corps
m = peq(m, 480, 2.0, 0.8)         # chaleur du petit haut-parleur
m = peq(m, 1900, 3.0, 0.9)        # presence / intelligibilite
m = peq(m, 3000, 4.0, 1.2)
m = lp(m, 4000, 4)                # bande GPS
g_sat = 0.75 / np.abs(m).max(); m = np.tanh(1.2 * m * g_sat) / np.tanh(1.2)   # legere saturation du haut-parleur
m = lp(hp(m, 200, 2), 4800, 2)    # on enleve les harmoniques trop hautes creees par la saturation
m = peq(m, 950, 1.5, 1.4)         # resonance de la membrane
# "air" : un filet de 4,2-9 kHz de la voix d'origine (-8 dB) pour garder les fricatives.
# Teste avec whisper : sans lui « Fais demi-tour » est compris « C'est demi-tour ».
m = m + 0.4 * g_sat * bp(m_src, 4200, 9000, 2)
m_rev = np.stack([fftconvolve(m, IRC[k])[:len(m)] for k in (0, 1)], 1)   # habitacle (stereo leger)
m_rev /= (np.abs(IRC[0]).sum() ** 0.5)
mere_st = 0.85 * np.stack([m, m], 1) + 0.32 * m_rev
mere_mono = mere_st.mean(1)
g_m = (RV * 10 ** (-0.5 / 20)) / actif_rms(mere_mono)   # meme niveau percu que le narrateur (-0,5 dB)
mere_mono *= g_m; mere_st *= g_m
voix = narr_p.copy(); voix[i0:i1] += mere_mono
ev('MERE_VOIX', MERE_ON, 'voix', 'Voix de la mere via le haut-parleur du GPS (filtree)', MERE_OFF)
for l in TM['lignes']:
    ev('VOIX_' + l['id'], l['debut'], 'voix', l['texte'], l['fin'])

# ---------------------------------------------------------------- BRUITAGES (elements)
def click(freqs, decays, amps, dur=0.12, nz=0.3, nband=(1500, 8000), ndec=500):
    t = ts(dur); y = np.zeros(len(t))
    for f, d, a in zip(freqs, decays, amps): y += a * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * np.exp(-d * t)
    y += nz * bp(noise(len(t)), *nband) * np.exp(-ndec * t)
    y[:int(0.0004 * SR)] *= np.linspace(0, 1, int(0.0004 * SR)); return norm(y)
def tic():   # "tic" du relais de clignotant (attaque claire)
    j = rng.uniform(.985, 1.015); return habitacle(click([2150 * j, 3480 * j, 5230 * j, 760 * j], [95, 130, 170, 70], [1, .6, .35, .5], .14), .35)
def tac():   # "tac" (retour du relais, plus sourd)
    j = rng.uniform(.985, 1.015); return 0.72 * habitacle(click([1480 * j, 2610 * j, 560 * j], [110, 150, 80], [1, .5, .6], .14), .35)
DUCK_MERE = 10 ** (-7 / 20)
def clignotant(t0, t1, g=1.0, p=-0.3, lointain=False):
    k = 0; t = t0; last = t0
    while t < t1 - 1e-6:
        y = tic() if k % 2 == 0 else tac()
        if lointain: y = 0.9 * lp(habitacle(y, 0.8), 1300, 2)
        gg = g * (DUCK_MERE if MERE_ON - 0.1 < t < MERE_OFF + 0.1 else 1.0)
        a_, b_ = int(max(0, t - .05) * SR), int((t + .15) * SR)
        if rms(narr[a_:b_]) > 0.02: gg *= 10 ** (-4 / 20)     # tic-tac un peu plus bas sous la voix du narrateur
        put('tictac', t, y, gg, p); last = t; k += 1; t = t0 + k / 3.0   # 1,5 Hz : un tic et un tac par 0,667 s
    return last
def clac():  # commodo de clignotant (levier)
    a = click([880, 1760, 3150, 5400, 190], [55, 70, 90, 140, 35], [1, .7, .5, .3, .9], .2, .5, ndec=300)
    b = click([2400, 4100], [150, 200], [1, .5], .06); a[int(.022 * SR):int(.022 * SR) + len(b)] += .45 * b
    return norm(habitacle(a, .4))
def bouton():  # bouton de l'autoradio : appui + relachement
    a = click([3100, 4700, 1900], [200, 260, 120], [1, .5, .4], .16, .4)
    b = click([3500, 5200], [260, 320], [1, .5], .05); a[int(.075 * SR):int(.075 * SR) + len(b)] += .5 * b
    return norm(habitacle(a, .35))
def cran(): return habitacle(click([4200, 6100, 2900], [300, 400, 250], [1, .4, .3], .04, .5), .3)
def bip(f, d):
    t = ts(d + 0.4); env = np.minimum(1, t / .004) * np.where(t < d, 1, np.exp(-(t - d) * 22)) * np.exp(-t * 2.5)
    y = (np.sin(2 * np.pi * f * t) + .22 * np.sin(4 * np.pi * f * t) + .07 * np.sin(6 * np.pi * f * t)) * env
    return bp(y, 350, 7000)
def gps_avert():  # bip d'instruction : ding-dong descendant
    y = np.zeros(int(.8 * SR)); a = bip(1318.5, .10); b = bip(1046.5, .16)
    y[:len(a)] += a; k = int(.15 * SR); y[k:k + len(b)] += b[:len(y) - k]; return norm(habitacle(y, .35))
def gps_recalcul():  # deux notes montantes, nettes
    y = np.zeros(int(.9 * SR)); a = bip(1046.5, .11); b = bip(1568.0, .22)
    y[:len(a)] += a; k = int(.17 * SR); y[k:k + len(b)] += b[:len(y) - k]; return norm(habitacle(y, .35))
def ui_tic(f): return norm(habitacle(bip(f, .012)[:int(.15 * SR)], .3))
def essuie(d=0.55):
    t = ts(d); env = np.sin(np.pi * t / d) ** 1.5
    y = bp(noise(len(t)), 450, 3200) * env
    y += .12 * np.sin(2 * np.pi * (1150 + 90 * np.sin(2 * np.pi * 6 * t)) * t) * env ** 4
    th = click([140, 320], [40, 60], [1, .4], .12, .2); k = len(t) - int(.04 * SR)
    out = np.zeros(len(t) + len(th)); out[:len(t)] = y; out[k:k + len(th)] += .5 * th
    return norm(habitacle(out, .3))
def cles():  # trousseau qui tinte
    y = np.zeros(int(.9 * SR)); keys = [rng.uniform(.85, 1.15, 6) for _ in range(3)]
    for k, t0 in enumerate(np.sort(np.r_[0, rng.uniform(0, .45, 9)])):
        sc = keys[k % 3]; t = ts(.4); h = np.zeros(len(t))
        for f, d in zip(np.array([2290, 3150, 4870, 6420, 8230, 10100]) * sc, rng.uniform(15, 45, 6)):
            h += rng.uniform(.3, 1) * np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-d * t)
        h += .4 * hp(noise(len(t)), 3000) * np.exp(-t * 600)
        i = int(t0 * SR); y[i:i + len(h)] += rng.lognormal(0, .4) * h[:len(y) - i] * (1 - .5 * t0)
    return norm(habitacle(hp(y, 1200), .35))
def portiere():
    t = ts(.6)
    y = lp(noise(len(t)), 260) * np.exp(-t * 26) * 1.2 + .9 * np.sin(2 * np.pi * 85 * t) * np.exp(-t * 20) + .5 * np.sin(2 * np.pi * 132 * t) * np.exp(-t * 28)
    l = click([2300, 1250, 3600], [80, 60, 120], [1, .8, .4], .15, .4); k = int(.008 * SR); y[k:k + len(l)] += .35 * l
    return norm(habitacle(y, .5))
def demarreur(d=0.55):
    t = ts(d); cyc = (0.5 + 0.5 * np.sin(2 * np.pi * 10.5 * t - np.pi / 2)) ** 2
    y = (.3 * np.sin(2 * np.pi * (260 + 40 * t) * t) + .1 * np.sin(2 * np.pi * 520 * t) + .8 * bp(noise(len(t)), 120, 1800)) * (.35 + .65 * cyc)
    return norm(edge(lp(y, 2500), .03, .04))
def souffle(d, lo, hi, att, dec):
    t = ts(d); env = (1 - np.exp(-t / att)) * np.exp(-t * dec); env *= np.minimum(1, (d - t) / .05)
    return norm(bp(noise(len(t)), lo, hi) * env)
def reniflement():
    t = ts(.5); env = np.exp(-((t - .07) / .045) ** 2) + .65 * np.exp(-((t - .26) / .06) ** 2)
    y = (bp(noise(len(t)), 1800, 5500) + .5 * bp(noise(len(t)), 700, 1400)) * env; return norm(habitacle(y, .3))
def soupir(): return habitacle(peq(souffle(.8, 250, 2400, .09, 3.0), 650, 4, 1.5), .3)
def inspiration():
    t = ts(.42); env = np.sin(np.pi * t / .42) ** 2 * (0.6 + t)
    return norm(habitacle(bp(noise(len(t)), 1100, 4800) * env, .3))
def froissement(d=.6):
    t = ts(d); cr = np.abs(lp(noise(len(t)), 18)); cr = cr / cr.max()
    return norm(bp(noise(len(t)), 800, 6000) * cr ** 2 * np.sin(np.pi * t / d))
def oiseau(f0=3800, f1=5300):
    y = np.zeros(int(.5 * SR)); pos = 0
    for k in range(rng.integers(2, 5)):
        d = rng.uniform(.05, .09); t = ts(d); f = np.linspace(f0, f1, len(t)) * rng.uniform(.9, 1.1)
        c = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2
        y[pos:pos + len(c)] += c[:len(y) - pos]; pos += len(c) + int(rng.uniform(.02, .06) * SR)
        if pos >= len(y): break
    return norm(lp(y, 6000))

# ---------------------------------------------------------------- PLACEMENT DES BRUITAGES
# 1) Ouverture : tic-tac deja en route a 0,0 s, bip GPS d'instruction, radio, pluie, moteur
t_gauche1 = mot('gauche', 10)[0]; t_droite1 = mot('droite', 12)[0]; t_toujours = mot('toujours')[1]
ev('CLIGNO_DEBUT', 0.0, 'sfx/tictac', "Tic-tac du clignotant deja en route (fil rouge, 1,5 Hz)")
last = clignotant(0.0, t_toujours + 0.15, 1.0)
put('foley', last + 0.2, clac(), .8, -.3); ev('CLAC_RETOUR_1', last + 0.2, 'sfx/foley', 'Commodo revient (fin du virage a droite)')
put('gps', 0.05, gps_avert(), 1.0); ev('GPS_BIP_OUVERTURE', 0.05, 'sfx/gps', "Bip d'instruction GPS (ding-dong)")
put('gps', 10.40, gps_avert(), 0.9); ev('GPS_BIP_L3', 10.40, 'sfx/gps', 'Bip GPS juste avant « Le GPS dit à gauche »')

# --- vrais enregistrements CC0 (Openverse/Freesound) : remplacent les versions synthetisees. Voir audio/openverse/CREDITS.md
def _ech(f, dur=None, fort=False):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/openverse/' + f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    if dur is not None and len(x) > int(dur * SR):
        n = int(dur * SR)
        if fort:  # fenetre la plus energique
            e = uniform_filter1d(x ** 2, n)[n // 2: len(x) - n // 2]; i = int(np.argmax(e))
        else: i = 0
        x = x[i:i + n]
    f = min(len(x) // 4, int(.03 * SR)); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    return norm(x)
def essuie(d=0.55): return habitacle(_ech('essuie.mp3', 1.1, True), .15)
def cles(): return habitacle(_ech('cles.mp3', 1.6, True), .2)
def portiere(): return habitacle(_ech('porte.mp3', 1.6), .15)
def reniflement(): return habitacle(_ech('reniflement.mp3'), .2)
def soupir(): return habitacle(_ech('soupir.mp3', 2.8, True), .2)

# 2) Montage des matins (L4b) : pluie plus forte, essuie-glaces, soupir ; L5 : froissement (il fait semblant de dormir)
for k, t in enumerate([17.85, 19.05, 20.25]):
    put('foley', t, essuie(), .45, .1)
ev('ESSUIE_GLACES', 17.85, 'sfx/foley', '3 passages d essuie-glaces (montage des matins sous la pluie)', 20.8)
put('foley', 21.62, soupir(), .55, .25); ev('SOUPIR', 21.62, 'sfx/foley', 'Soupir agace du fils (fin de L4b)')
put('foley', 22.05, froissement(), .30, .35); ev('FROISSEMENT', 22.05, 'sfx/foley', 'Le fils se cale contre la vitre (L5)')

# 3) L6 : clac de la radio juste apres « radio », puis molette du volume GPS
t_radio_fin = mot('radio')[1]; RADIO_OFF = t_radio_fin + 0.05
put('foley', RADIO_OFF - 0.004, bouton(), .85, 0.0); ev('RADIO_OFF', RADIO_OFF, 'sfx/foley+radio', 'Clac du bouton : la radio se coupe net')
t_monte = mot('monté')[0]
for k in range(6): put('foley', t_monte - 0.05 + k * 0.085, cran(), .25, 0.05)
ev('GPS_VOLUME', t_monte - 0.05, 'sfx/foley', 'Molette : 6 crans, volume du GPS monte', t_monte + 0.43)

# 4) L7 « Et il a tourné à droite » : clac + tic-tac qui porte le silence 1 et la voix de la mere
t_et = LG['L7']['debut']
put('foley', t_et - 0.08, clac(), .55, -.3); ev('CLAC_L7', t_et - 0.08, 'sfx/foley', 'Clignotant mis a droite')
SIL2_CLAC = MERE_OFF + 0.55
last = clignotant(t_et + 0.25, SIL2_CLAC - 0.1, 1.0)
ev('CLIGNO_SILENCE1', t_et + 0.25, 'sfx/tictac', 'Tic-tac pendant L7, silence 1 et (attenue -7 dB) sous la voix de la mere', last)
ev('SILENCE_1', LG['L7']['fin'], 'silence', 'Silence 1 : tic-tac + moteur seulement', MERE_ON)
REC = MERE_ON - 0.80
put('gps', REC, gps_recalcul(), 1.0); ev('GPS_RECALCUL', REC, 'sfx/gps', 'Bip de recalcul (deux notes montantes) : porte d entree de la voix de la mere')

# 5) Silence 2 : le clignotant se remet en place (clac), reniflement du pere
put('foley', SIL2_CLAC, clac(), .7, -.3); ev('CLAC_SILENCE2', SIL2_CLAC, 'sfx/foley', 'Clignotant qui se remet en place (fin du tic-tac)')
ev('SILENCE_2', LG['MERE']['fin'], 'silence', 'Silence 2 : moteur, clac, reniflement', LG['L9']['debut'])
put('foley', SIL2_CLAC + 0.45, reniflement(), .45, -.35); ev('RENIFLEMENT', SIL2_CLAC + 0.45, 'sfx/foley', 'Le pere renifle (larme)')

# 6) L10 souvenir d'ete : oiseaux tres lointains ; L11 « douze phrases » : 12 petits tics d'interface
for t in [41.35, 42.2, 43.05]: put('ambiance', t, oiseau(), .10, rng.uniform(-.6, .6))
ev('OISEAUX_ETE', 41.35, 'sfx/ambiance', 'Oiseaux lointains (souvenir de l ete)', 43.6)
t_douze = mot('12')[0]
for k in range(12): put('gps', t_douze + k * 0.11, ui_tic(2093 * 2 ** (k / 48)), .16, (k - 5.5) / 14)
ev('UI_12_ONDES', t_douze, 'sfx/gps', '12 petits tics d interface (les 12 phrases s allument)', t_douze + 1.21)

# 7) L13 « Tous les matins » : tic-tac lointain comme une horloge
t_alors = LG['L13']['debut']; last = clignotant(t_alors, LG['L13']['fin'] + 0.1, .55, p=0.0, lointain=True)
ev('HORLOGE_LOINTAINE', t_alors, 'sfx/tictac', 'Tic-tac lointain (vue de haut, comme une horloge)', last)

# 8) Ellipse L15 : la pluie et le moteur du pere s'effacent ; maison : oiseaux ; L15b : cles ; portiere ; demarreur
ELL = LG['L15']['debut']
ev('ELLIPSE', ELL, 'transition', 'Le moteur et la pluie du pere se sont effaces (1,3 s avant) : 3 ans plus tard')
for t in [ELL + .4, ELL + 1.5, ELL + 3.9, ELL + 4.7]: put('ambiance', t, oiseau(3600, 5000), .12, rng.uniform(-.7, .7))
t_cles = mot('clés')[0]; put('foley', t_cles - 0.12, cles(), .75, .2); ev('CLES', t_cles - 0.12, 'sfx/foley', 'Trousseau de cles qui tinte (« les clés »)')
t_temps = mot('temps')[1]; PORTE = t_temps + 0.10
put('foley', PORTE, portiere(), .8, -.45); ev('PORTIERE', PORTE, 'sfx/foley', 'Portiere conducteur qui se ferme')
DEM = PORTE + 0.32; put('moteur', DEM, demarreur(), .55, 0.0); ev('DEMARREUR', DEM, 'sfx/moteur', 'Demarreur puis le moteur prend', DEM + 0.55)
t_gps2 = LG['L16b']['debut']; put('gps', t_gps2 - 0.45, gps_avert(), .9); ev('GPS_BIP_L16b', t_gps2 - 0.45, 'sfx/gps', 'Bip d instruction GPS (meme bip que l ouverture)')

# 9) Silence 3 : moteur au ralenti seul, inspiration, CLAC, puis le tic-tac reprend jusqu'a la fin
S3 = LG['L16b']['fin']; L17 = LG['L17']['debut']
ev('SILENCE_3', S3, 'silence', 'Silence 3 : moteur au ralenti seul, puis inspiration, clac, tic-tac', L17)
INSP = S3 + 0.55; put('foley', INSP, inspiration(), .35, .1); ev('INSPIRATION', INSP, 'sfx/foley', 'Petite inspiration du fils (decision)')
CLAC_F = S3 + 1.15; put('foley', CLAC_F, clac(), 1.0, -.3); ev('CLAC_DECISION', CLAC_F, 'sfx/foley', 'LE clac : clignotant a droite (son le plus important, seul)')
last = clignotant(CLAC_F + 0.30, T - 0.12, 1.0)
ev('CLIGNO_FINAL', CLAC_F + 0.30, 'sfx/tictac', 'Tic-tac final (boucle avec le debut)', last)
ev('FIN', T, 'fin', 'Fin du fichier audio (voix + 1,5 s)')

# ---------------------------------------------------------------- RADIO (pop originale, petit haut-parleur)
def radio_pop(dur):
    out = np.zeros(int(dur * SR) + SR); bpm = 104; bt = 60 / bpm
    HZ = lambda n: 440 * 2 ** ((n - 69) / 12)
    def add(t, y, g=1.0):
        i = int(t * SR); j = min(len(out), i + len(y)); out[i:j] += g * y[:j - i]
    def kick(): t = ts(.3); return np.sin(2 * np.pi * (50 * t + 70 / 25 * (1 - np.exp(-25 * t)))) * np.exp(-t * 12)
    def snare(): t = ts(.2); return (.7 * bp(noise(len(t)), 1200, 6000) + .5 * np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 22)
    def hat(): t = ts(.05); return hp(noise(len(t)), 7000) * np.exp(-t * 90)
    def tone(f, d, odd=True):
        t = ts(d); y = sum((1 / k) * np.sin(2 * np.pi * f * k * t) for k in ((1, 3, 5) if odd else (1, 2, 3)))
        return y * np.minimum(1, t / .005) * np.exp(-t * 3) * np.minimum(1, (d - t) / .02)
    CH = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [57, 60, 64]), (41, [57, 60, 65])]
    MEL = [[(0, 76, 1), (1, 74, .5), (1.5, 72, .5), (2, 74, 1.5), (3.5, 72, .5)], [(0, 71, 1), (1, 72, 1), (2, 67, 2)],
           [(0, 69, 1), (1, 72, .5), (1.5, 74, .5), (2, 76, 1), (3, 74, 1)], [(0, 72, 2), (2, 74, 1), (3, 72, 1)]]
    t = 0.0; b = 0
    while t < dur:
        r, ch = CH[b % 4]
        for k in (0, 2, 2.5): add(t + k * bt, kick(), .9)
        for k in (1, 3): add(t + k * bt, snare(), .5)
        for k in range(8): add(t + k * bt / 2, hat(), .18)
        for k, o in ((0, 0), (1.5, 0), (2, 12), (3, 0)): add(t + k * bt, tone(HZ(r + o), bt * .9, False), .35)
        for k in (.5, 1.5, 2.5, 3.5):
            for n in ch: add(t + k * bt, tone(HZ(n), .18), .09)
        for k, n, d in MEL[b % 4]: add(t + k * bt, tone(HZ(n), d * bt * .95, False), .16)
        t += 4 * bt; b += 1
    y = bp(out, 280, 4200, 3); y = np.tanh(2.2 * norm(y, .8)); y = peq(y, 1500, 3, 1.0)
    return habitacle(y, .4)
rad = radio_pop(RADIO_OFF + 0.5)[:int(RADIO_OFF * SR)]
rad = edge(rad, 0.03, 0.003)   # coupe NETTE (3 ms anti-clic)
put('radio', 0.0, rad, 1.0, 0.0)
ev('RADIO', 0.0, 'sfx/radio', 'Radio pop douce (petit haut-parleur), coupee net au clac', RADIO_OFF)

# ---------------------------------------------------------------- MOTEUR + ROUTE
pts_rpm = [(0, 1500), (10.5, 1350), (12.3, 1050), (13.3, 980), (14.3, 1650), (15.6, 2000), (17.6, 1900), (18.6, 2100), (20.0, 1800),
           (21.5, 2000), (24.5, 1950), (27.2, 1600), (28.4, 1100), (29.3, 1250), (30.0, 1150), (31.0, 1700), (32.5, 1900), (45, 1950),
           (48, 1850), (52, 2000), (58, 1900), (61.9, 1900), (DEM + .55, 620), (DEM + .8, 1550), (DEM + 1.5, 900), (DEM + 2.2, 860),
           (t_gps2 - .2, 860), (t_gps2 + .6, 1350), (S3 - .2, 950), (S3 + .3, 850), (L17 + .4, 870), (L17 + 1.0, 1350), (T, 1750)]
rpm = np.interp(tt, *zip(*pts_rpm)) * (1 + .012 * norm(lp(noise(N), 3, 2)))
f_fire = rpm / 60 * 2; ph = 2 * np.pi * np.cumsum(f_fire) / SR
load = np.clip(np.gradient(lp(rpm, 2, 1)) * SR / 500, 0, 1)
eng = np.zeros(N)
for o, a in zip([.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8], [.25, 1, .3, .55, .15, .3, .18, .1, .06, .03]):
    eng += a * (1 + (.9 * load if o >= 2 else 0)) * np.sin(o * ph + rng.uniform(0, 6.28))
eng += .5 * lp(noise(N), 500) * (1 + .5 * np.sin(ph))
eng = lp(eng, 750, 2)
amp_eng = np.interp(tt, [0, 60.6, ELL - .05, DEM + .45, DEM + .6, T], [1, 1, 0, 0, 1.1, 1.0])
eng *= amp_eng * (0.8 + 0.2 * load)
vit = np.interp(tt, [0, 10.5, 13.2, 14.5, 16, 27.2, 28.6, 30, 31.5, 60.6, ELL - .05, ELL, t_gps2, t_gps2 + .8, S3 - .3, S3 + .2, L17 + .5, T],
                    [1, .9, .5, .8, 1, 1, .55, .6, 1, 1, 0, 0, 0, .35, .1, 0, 0, .5])
pink = lp(noise(N), 320, 2); hiss = bp(noise(N), 1500, 5000, 2)
mouille = np.interp(tt, [0, 60.6, ELL, T], [1, 1, .25, .25])
route = vit * (pink * 1.0 + .18 * hiss * mouille)
mot_st = np.stack([eng + route, np.roll(eng, 18) + .9 * np.roll(route, 25)], 1)
STEMS['moteur'] += hp(mot_st, 38, 2)   # pas de sub-grave inutile (inaudible sur telephone, mange la marge)
ev('MOTEUR', 0.0, 'sfx/moteur', 'Moteur + route continus, variations aux virages (13 s, 28-31 s), coupe a l ellipse, ralenti au silence 3', T)

# ---------------------------------------------------------------- PLUIE + VENT
pluie_I = np.interp(tt, [0, 17.3, 18.0, 21.6, 22.5, 60.6, ELL, T], [1, 1, 2.2, 2.2, 1, 1, 0, 0])
for c in range(2):
    ch = np.zeros(N); nd = rng.poisson(110 * pluie_I.mean() * T)
    for t0 in np.sort(rng.uniform(0, ELL, nd)):
        i = int(t0 * SR)
        if rng.uniform() > pluie_I[i] / 2.2: continue
        f = rng.uniform(1800, 6500); d = rng.uniform(.003, .010); L = int(d * 5 * SR); tq = np.arange(L) / SR
        if i + L > N: continue
        ch[i:i + L] += rng.lognormal(0, .6) * np.sin(2 * np.pi * f * tq) * np.exp(-tq / d)
    lit = .25 * bp(noise(N), 900, 7000) + .35 * lp(noise(N), 400)
    STEMS['ambiance'][:, c] += (lp(ch, 7000) * .12 + lit * .05) * pluie_I
vent = lp(bp(noise(N), 120, 800), 600) * (0.6 + .4 * np.sin(2 * np.pi * .09 * tt + 1) * np.sin(2 * np.pi * .23 * tt))
vent *= np.interp(tt, [0, ELL - 1, ELL, DEM, T], [1, 1, .5, .5, .9])
STEMS['ambiance'] += np.stack([vent, np.roll(vent, 300)], 1) * .06
ev('PLUIE', 0.0, 'sfx/ambiance', 'Pluie legere sur le toit (plus forte au montage 17,4-22,5 s), s efface a l ellipse', ELL)
ev('VENT', 0.0, 'sfx/ambiance', 'Vent leger exterieur, tout le film', T)

# ---------------------------------------------------------------- MUSIQUE : piano + nappe (originale, re majeur)
HZ = lambda n: 440 * 2 ** ((n - 69) / 12)
def piano(f, dur, vel):
    L = dur + .6; t = ts(L); y = np.zeros(len(t)); B = .00035
    for n in range(1, min(14, int(9000 / f)) + 1):
        fn = f * n * np.sqrt(1 + B * n * n); an = n ** -(1.7 - .7 * vel)
        dn = (.35 + .17 * n) * (f / 261.6) ** .4; env = .65 * np.exp(-dn * t) + .35 * np.exp(-dn * t / 5)
        p1, p2 = rng.uniform(0, 6.28, 2)
        y += an * env * .5 * (np.sin(2 * np.pi * fn * t + p1) + np.sin(2 * np.pi * fn * 1.0004 * t + p2))
    y += .02 * vel * bp(noise(len(t)), 1000, 4000) * np.exp(-t * 300)
    y *= np.minimum(1, t / .002) * np.where(t < dur, 1, np.exp(-(t - dur) * 10))
    return y * vel * .25
def nappe(notes, dur, g):
    L = dur + 2.2; t = ts(L); out = np.zeros((len(t), 2))
    env = np.sin(np.pi / 2 * np.minimum(1, t / 1.8)) ** 2 * np.where(t < dur, 1, np.exp(-(t - dur) * 1.7))
    env *= 1 + .06 * np.sin(2 * np.pi * .17 * t)
    for n in notes:
        f = HZ(n)
        for c, dets in enumerate([(-7, 0, 5), (-5, 0, 7)]):
            for d in dets:
                for k in range(1, 7):
                    out[:, c] += (1 / k ** 1.6) * np.sin(2 * np.pi * f * k * 2 ** (d / 1200) * t + rng.uniform(0, 6.28))
    out = lp(out, 2000, 2) * env[:, None]
    return out * g / (len(notes) * 3)
B0 = LG['L9']['debut']; BAR = 4 * 60 / 72; CUT = S3 - 0.18   # musique coupee net 2,6 s avant L17
BARS = [  # (basse, nappe, melodie [(temps, note, duree en temps)], intensite)
    (38, [50, 57, 62, 66], [(2, 69, 1), (3, 74, 1.5)], .55),
    (37, [52, 57, 61, 64], [(.5, 73, 1.5), (2, 76, 1), (3, 69, 1)], .62),
    (35, [50, 54, 59, 62], [(0, 74, 1.5), (1.5, 73, .5), (2, 71, 2)], .72),
    (31, [50, 55, 59, 62], [(0, 67, 1), (1, 71, 1), (2, 74, 2)], .78),
    (30, [50, 57, 62, 66], [(0, 78, 1.5), (1.5, 76, .5), (2, 74, 1), (3, 69, 1)], .88),
    (31, [50, 55, 59, 62, 67], [(0, 71, 1), (1, 74, 1), (2, 79, 1.5), (3.5, 78, .5)], 1.0),
    ('Em7-A', None, [(0, 76, 2), (2, 76, 1), (3, 78, .5), (3.5, 76, .5)], .95),
    (38, [50, 57, 62, 66], [(0, 74, 3)], .85),
    (31, [50, 55, 59, 62], [(2, 71, 2)], .6),
    (35, [50, 54, 59, 61], [(0, 74, 2), (2, 73, 2)], .55),
    (31, [50, 55, 57, 62], [(0, 69, 4)], .5)]
mus = np.zeros((N + 3 * SR, 2))
def madd(t, y, p=0.0):
    if y.ndim == 1: y = pan2(y, p)
    i = int(t * SR); j = min(len(mus), i + len(y)); mus[i:j] += y[:j - i]
bt = BAR / 4
for b, (bass, pad, mel, g) in enumerate(BARS):
    t0 = B0 + b * BAR
    halves = [(t0, 28, [50, 55, 59, 64], 2), (t0 + 2 * bt, 33, [52, 57, 61, 64], 2)] if bass == 'Em7-A' else [(t0, bass, pad, 4)]
    for th, ba, pd, nb in halves:
        madd(th - (0.25 if b == 0 else 0), nappe(pd + [ba + 12], nb * bt + (0.25 if b == 0 else 0), .5 * g))
        madd(th, piano(HZ(ba + 12), nb * bt, .30 * g), -.2)
        if 2 <= b <= 7:   # arpege main gauche
            arp = [ba + 12, pd[1], pd[2], pd[-1], pd[2], pd[1], pd[2], pd[-1]]
            for k in range(nb * 2): madd(th + k * bt / 2, piano(HZ(arp[k % 8]), bt * .9, .22 * g), -.1 + .05 * (k % 3))
        else:
            madd(th, piano(HZ(pd[1]), nb * bt, .2 * g), -.1)
    for k, n, d in mel: madd(t0 + k * bt, piano(HZ(n), d * bt, .55 * g), .15)
def ir_salle(seed, rt=2.6):
    r = np.random.default_rng(seed); t = ts(rt); n = r.standard_normal(len(t))
    ir = lp(n, 7000) * np.exp(-6.9 * t / (rt * .45)) + lp(r.standard_normal(len(t)), 2500) * np.exp(-6.9 * t / rt)
    ir[:int(.025 * SR)] = 0; return ir / np.sqrt(np.sum(ir ** 2))
wet = np.stack([fftconvolve(mus[:, c], ir_salle(10 + c))[:len(mus)] for c in (0, 1)], 1)
mus = (mus + .45 * wet)[:N]
mus *= (tt < CUT)[:, None]; k = int(CUT * SR); mus[k - int(.008 * SR):k] *= np.linspace(1, 0, int(.008 * SR))[:, None]
ev('MUSIQUE_ENTREE', B0 - 0.25, 'musique', 'Nappe + 2 notes de piano entrent avec L9 (revelation)')
ev('MUSIQUE_SOMMET', B0 + 5 * BAR, 'musique', 'Sommet (accord de sol) sur « ...qu elle le ramene a la maison »')
ev('MUSIQUE_RESOLUTION', B0 + 7 * BAR, 'musique', 'Resolution en re juste apres « avec elle »')
ev('MUSIQUE_COUPE', CUT, 'musique', 'Musique coupee NET (pas de fondu, reverbe comprise) avant le silence 3')

# ---------------------------------------------------------------- MIXAGE
def env_voix(y, att=.03, rel=.35):
    a = np.abs(y); e = np.zeros_like(a); ka = np.exp(-1 / (att * SR)); kr = np.exp(-1 / (rel * SR))
    e = signal.lfilter([1 - kr], [1, -kr], a)   # approx (suivi d'enveloppe lisse)
    return uniform_filter1d(e, int(.05 * SR))
ve = env_voix(voix); ve = np.clip(ve / np.percentile(ve[ve > 1e-4], 90), 0, 1)
def lvl(stem, cible_db):   # met le RMS "actif" de la piste a cible_db sous la voix
    r = actif_rms(stem.mean(1), -35, .02); return stem * (RV * 10 ** (cible_db / 20) / r) if r > 0 else stem
CIBLES = {'tictac': -20.0, 'gps': -15.5, 'foley': -19.0, 'moteur': -30.0, 'ambiance': -35.0, 'radio': -27.0}
S = {k: lvl(STEMS[k], c) for k, c in CIBLES.items()}
S['radio'] *= (10 ** (-3 * ve / 20))[:, None]          # la radio s'efface un peu sous la voix
S['moteur'] *= (10 ** (-2 * ve / 20))[:, None]
mus = lvl(mus, -21.0) * (10 ** (-3.5 * ve / 20))[:, None]   # ducking musique sous la voix
voix_st = np.stack([voix, voix], 1)
voix_st[i0:i1] = np.stack([narr_p[i0:i1]] * 2, 1) + mere_st   # mere : legere image stereo d'habitacle

def mesure_rapport():
    w = int(.4 * SR); res = {'musique': [], 'fond_continu': [], 'tout_sauf_voix': []}
    fond = S['moteur'] + S['ambiance'] + S['radio'] + mus
    tout = sum(S.values()) + mus
    for k in range(0, N - w, w):
        rv = rms(voix[k:k + w])
        if rv < RV * 10 ** (-12 / 20): continue
        if rms(mus[k:k + w]) > 1e-6: res['musique'].append(db(rv) - db(rms(mus[k:k + w].mean(1)) + 1e-9))
        res['fond_continu'].append(db(rv) - db(rms(fond[k:k + w].mean(1)) + 1e-9))
        res['tout_sauf_voix'].append(db(rv) - db(rms(tout[k:k + w].mean(1)) + 1e-9))
    return {k: {'min': round(min(x), 1), 'p5': round(float(np.percentile(x, 5)), 1), 'mediane': round(float(np.median(x)), 1)} for k, x in res.items()}
for it in range(4):   # garantie : musique et fond continu >= 17 dB sous la voix (marge 18)
    R = mesure_rapport(); ok = True
    if R['musique']['min'] < 18: mus *= 10 ** ((R['musique']['min'] - 18) / 20); ok = False
    if R['fond_continu']['min'] < 18:
        for kk in ('moteur', 'ambiance', 'radio'): S[kk] *= 10 ** ((R['fond_continu']['min'] - 18) / 20)
        ok = False
    if ok: break
R = mesure_rapport()

sfx = sum(S.values()); mix = voix_st + sfx + mus

def ebur(path):
    o = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'],
                       capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
    s = o[o.rfind('Summary'):]
    g = lambda pat: float(re.search(pat, s).group(1))
    return {'LUFS_integre': g(r'I:\s+(-?[\d.]+) LUFS'), 'LRA': g(r'LRA:\s+(-?[\d.]+) LU'), 'crete_vraie_dBTP': g(r'Peak:\s+(-?[\d.]+) dBFS')}
TMPW = A + '_tmp_mesure.wav'
sf.write(TMPW, mix.astype(np.float32), SR, subtype='FLOAT'); L0 = ebur(TMPW)['LUFS_integre']
G = 10 ** ((-16.0 - L0) / 20); mix *= G; voix_st *= G; sfx *= G; mus *= G

def crete_vraie(x): return float(np.abs(resample_poly(x, 4, 1, axis=0)).max())
def limiteur(x, plafond_db=-1.5):
    thr = 10 ** (plafond_db / 20); a = np.abs(resample_poly(x, 4, 1, axis=0)).max(1)
    a = a[:len(x) * 4].reshape(-1, 4).max(1); g = np.minimum(1, thr / np.maximum(a, 1e-9))
    w = int(.005 * SR) | 1; g = uniform_filter1d(minimum_filter1d(g, w), w)
    return x * g[:, None], float(1 - g.min())
lim_max = 0.0
for _ in range(3):
    if crete_vraie(mix) <= 10 ** (-1.3 / 20): break
    mix, red = limiteur(mix, -1.5); lim_max = max(lim_max, red)

# ---------------------------------------------------------------- EXPORTS
sf.write(A + 'audio_mix.wav', mix.astype(np.float32), SR, subtype='PCM_24')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', A + 'audio_mix.wav', '-c:a', 'libmp3lame', '-b:a', '192k', A + 'audio_mix.mp3'], check=True)
sf.write(A + 'sfx.wav', sfx.astype(np.float32), SR, subtype='PCM_24')
sf.write(A + 'musique.wav', mus.astype(np.float32), SR, subtype='PCM_24')
sf.write(A + 'voix_finale_traitee.wav', (voix * G).astype(np.float32), SR, subtype='PCM_24')
mere_seg = norm(mere_mono, 10 ** (-1.5 / 20))
sf.write(A + 'voix_mere_gps.wav', mere_seg.astype(np.float32), SR, subtype='PCM_24')
ev('FICHIER_voix_mere_gps', M0, 'info', 'voix_mere_gps.wav commence a ce temps de la timeline (6,5 s)')
EV.sort(key=lambda e: e['t'])
json.dump({'duree_s': round(T, 3), 'sr': SR, 'evenements': EV}, open(A + 'evenements.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# ---------------------------------------------------------------- CONTROLE
ctrl = {'loudness_wav': ebur(A + 'audio_mix.wav'), 'loudness_mp3': ebur(A + 'audio_mix.mp3'),
        'ecarts_voix_dB': R, 'limiteur_reduction_max_pct': round(100 * lim_max, 1),
        'echantillons_clippes_wav': int(np.sum(np.abs(mix) >= 0.999)), 'mere_on_off': [round(MERE_ON, 2), round(MERE_OFF, 2)]}
# volume par seconde (dBFS RMS) de chaque piste
ps = []
for s_ in range(int(np.ceil(T))):
    a, b = s_ * SR, min(N, (s_ + 1) * SR)
    ps.append({'s': s_, 'voix': round(db(rms(voix[a:b] * G)), 1), 'sfx': round(db(rms(sfx[a:b].mean(1))), 1),
               'musique': round(db(rms(mus[a:b].mean(1))), 1), 'mix': round(db(rms(mix[a:b].mean(1))), 1)})
ctrl['par_seconde'] = ps
# verification des attaques des bruitages (detection d'attaque dans la piste concernee)
sfx_mono = {k: S[k].mean(1) for k in S}; verif = []
for e in EV:
    p = e['piste']; cand = [k for k in ('tictac', 'gps', 'foley', 'moteur', 'ambiance', 'radio') if k in p]
    if not cand or e['id'] in ('MOTEUR', 'PLUIE', 'VENT', 'RADIO', 'ELLIPSE') or e['id'].startswith('ESSUIE'): continue
    y = sfx_mono[cand[0]]; fr = int(.005 * SR); a = int((e['t'] - .3) * SR); b = int((e['t'] + .15) * SR)
    seg = y[max(0, a):b]; en = np.array([rms(seg[k:k + fr]) for k in range(0, len(seg) - fr, fr)])
    base = np.median(en[:40]) + 1e-9; hit = np.where(en[40:] > 4 * base)[0]
    verif.append({'id': e['id'], 't_prevu': e['t'], 't_mesure': round(e['t'] - .3 + (40 + hit[0]) * .005, 3) if len(hit) else None})
ctrl['attaques'] = verif
# silence 3 : niveaux
a3, b3 = int((S3 + .1) * SR), int((INSP - .02) * SR)
ctrl['silence3_avant_inspiration_dBFS'] = {'mix': round(db(rms(mix[a3:b3].mean(1))), 1), 'musique': round(db(rms(mus[a3:b3].mean(1))), 1)}
c0 = int(CLAC_F * SR); ctrl['clac_decision_crete_dBFS'] = round(db(np.abs(sfx[c0:c0 + int(.1 * SR)]).max()), 1)
ctrl['radio_apres_coupure_rms'] = rms(S['radio'][int((RADIO_OFF + .01) * SR):].mean(1))
# re-transcription whisper du mix (intelligibilite, surtout la mere)
try:
    from faster_whisper import WhisperModel
    a16 = resample_poly(mix.mean(1), 160, 441).astype(np.float32)
    seg, _ = WhisperModel('small', compute_type='int8').transcribe(a16, language='fr', word_timestamps=True)
    W = [(x.word.strip(), x.start) for s_ in seg for x in s_.words]
    nz = lambda s: re.sub(r'[^a-z0-9 ]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
    txt_mix = ' '.join(w for w, _ in W); ref = ' '.join(l['texte'] for l in TM['lignes'])
    ctrl['whisper_mix_similarite'] = round(difflib.SequenceMatcher(None, nz(ref).split(), nz(txt_mix).split()).ratio(), 3)
    ctrl['whisper_mix_mere'] = ' '.join(w for w, t0 in W if M0 <= t0 <= M1)
except Exception as ex:
    ctrl['whisper_erreur'] = str(ex)
json.dump(ctrl, open(A + 'controle.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', A + 'audio_mix.wav', '-lavfi', 'showspectrumpic=s=1600x600:legend=1:scale=log:fscale=log',
                A + 'spectrogramme.png'], check=False)
os.remove(TMPW)
print(json.dumps({k: v_ for k, v_ in ctrl.items() if k != 'par_seconde'}, ensure_ascii=False, indent=1))
