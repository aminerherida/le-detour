# Assemble detour.html (dans LA_FACTURE_3D/depot/outils/ville/) a partir des morceaux detour_*.js
# + donnees : sous-titres mot par mot (temps reels whisper de mots.json recales sur timing.json), enveloppe de la voix de la mere.
import json, wave, struct, re, os, math
ICI = os.path.dirname(os.path.abspath(__file__))
VILLE = os.path.join(ICI, '..', 'LA_FACTURE_3D', 'depot', 'outils', 'ville')
T = json.load(open(os.path.join(ICI, 'timing.json'), encoding='cp1252'))
MOTS = json.load(open(os.path.join(ICI, 'mots.json'), encoding='cp1252'))
# meme decoupage que assembler_voix.py (fichier source, debut, fin) pour chaque ligne
SRC = {'L1-2': ('a_narrateur.mp3', 0.0, 4.40), 'L2b': ('n1.mp3', 0, 4.95), 'L3': ('a_narrateur.mp3', 4.45, 7.95), 'L4': ('a_narrateur.mp3', 8.25, 10.85),
       'L4b': ('n2.mp3', 0, 3.95), 'L5': ('a_narrateur.mp3', 10.95, 12.95), 'L6': ('a_narrateur.mp3', 13.2, 15.45), 'L7': ('a_narrateur.mp3', 15.46, 17.2),
       'L9': ('b_narrateur.mp3', 0, 3.35), 'L10': ('b_narrateur.mp3', 3.5, 6.2), 'L11': ('b_narrateur.mp3', 6.35, 8.0), 'L12': ('b_narrateur.mp3', 8.1, 10.7),
       'L13': ('b_narrateur.mp3', 10.7, 13.1), 'L14': ('b_narrateur.mp3', 13.1, 15.8), 'L14b': ('n3.mp3', 0, 4.6), 'L15': ('b_narrateur.mp3', 15.95, 17.7),
       'L15b': ('n4.mp3', 0, 3.75), 'L16a': ('b_narrateur.mp3', 17.75, 19.45), 'L16b': ('b_narrateur.mp3', 19.5, 21.35), 'L17': ('b_narrateur.mp3', 21.45, 22.64)}

def jetons(txt):
    # mots du script ; guillemets et deux-points colles a leurs voisins
    brut = txt.replace('« ', '« ').replace(' »', ' »').replace(' :', ' :').split()
    return [w.replace(' ', ' ') for w in brut]

def fusion(ws):
    # recolle les jetons whisper du type "m" + "'a"
    out = []
    for w, a, b in ws:
        if out and (w.startswith("'") or w in ('»', '».')):
            out[-1] = [out[-1][0] + w, out[-1][1], b]
        elif w in ('«',):
            out.append([w, a, b])
        else:
            out.append([w, a, b])
    return out

mots, lignes = [], []
for i, l in enumerate(T['lignes']):
    d, f, txt = l['debut'], l['fin'], l['texte']
    lignes.append({'id': l['id'], 'd': d, 'f': f, 'm': l['voix'] == 'mere', 'txt': txt})
    if l['voix'] == 'mere':
        continue
    fic, a, b = SRC[l['id']]
    ws = fusion([w for w in MOTS[fic] if a - 0.05 <= w[1] < b - 0.02])
    tk = jetons(txt)
    n, m = len(tk), len(ws)
    for k, w in enumerate(tk):
        if m:
            j = min(m - 1, int(round(k * (m - 1) / max(1, n - 1)))) if n != m else k
            t0 = d + ws[j][1] - a
        else:
            t0 = d + (f - d) * k / n
        mots.append({'w': w, 't': round(max(d, min(f - 0.05, t0)), 3), 'l': i})
    # monotone
for k in range(1, len(mots)):
    if mots[k]['l'] == mots[k - 1]['l'] and mots[k]['t'] < mots[k - 1]['t'] + 0.04:
        mots[k]['t'] = round(mots[k - 1]['t'] + 0.04, 3)

# groupes de sous-titres : coupe a la ponctuation forte ou a 4 mots
groupes, cur = [], []
for k, w in enumerate(mots):
    if cur and (w['l'] != mots[cur[-1]]['l']):
        groupes.append(cur); cur = []
    cur.append(k)
    fin_phrase = re.search(r'[.!?»]$', w['w']) or re.search(r',$', w['w']) and len(cur) >= 2
    if fin_phrase or len(cur) >= 4:
        groupes.append(cur); cur = []
if cur: groupes.append(cur)
G = []
for gi, g in enumerate(groupes):
    l = mots[g[0]]['l']
    fin_l = T['lignes'][l]['fin']
    nxt = mots[groupes[gi + 1][0]]['t'] if gi + 1 < len(groupes) and mots[groupes[gi + 1][0]]['l'] == l else fin_l + 0.25
    G.append({'k': g, 't0': mots[g[0]]['t'], 't1': round(nxt, 3)})

# enveloppe de la voix de la mere (30 i/s), pour l'onde ambre du GPS
env = []
try:
    wf = wave.open(os.path.join(ICI, 'voix_finale.wav'))
    sr, nc, sw = wf.getframerate(), wf.getnchannels(), wf.getsampwidth()
    md = [l for l in T['lignes'] if l['voix'] == 'mere'][0]
    wf.setpos(int(md['debut'] * sr)); n = int((md['fin'] - md['debut']) * sr)
    raw = wf.readframes(n)
    fmt = {2: 'h', 4: 'i'}[sw]; vals = struct.unpack('<%d%s' % (len(raw) // sw, fmt), raw)[::nc]
    step = sr // 30
    for i in range(0, len(vals), step):
        ch = vals[i:i + step]; env.append(math.sqrt(sum(v * v for v in ch) / max(1, len(ch))))
    mx = max(env) or 1; env = [round(e / mx, 3) for e in env]
except Exception as e:
    print('enveloppe impossible :', e)

DATA = {'mots': mots, 'groupes': G, 'lignes': lignes, 'dureeVoix': T['duree_voix'], 'envMere': env}
tete = '''<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;background:#000;overflow:hidden}canvas{display:block}
#sub{position:absolute;text-align:center;pointer-events:none;font-family:"Segoe UI Black","Arial Black",Arial,sans-serif;font-weight:900;color:#fff;line-height:1.12;
 -webkit-text-stroke:0;paint-order:stroke fill}
#sub span{display:inline-block;margin:0 .13em}
#mere{position:absolute;text-align:center;pointer-events:none;font-family:Georgia,"Times New Roman",serif;font-style:italic;font-weight:700;color:#ffb454;opacity:0}
</style></head><body><div id="sub"></div><div id="mere"></div>
<script type="importmap">{"imports":{"three":"/moteur_three/vendor/three.module.min.js"}}</script>
<script type="module">
import * as THREE from 'three';
'''
ordre = ['detour_moteur.js', 'detour_decor.js', 'detour_voiture.js', 'detour_perso.js', 'detour_cuisine.js', 'detour_tail.js']
corps = ''.join('\n// ----- %s -----\n' % f + open(os.path.join(VILLE, f), encoding='utf-8').read() for f in ordre)
html = tete + 'const DATA=' + json.dumps(DATA, ensure_ascii=False) + ';\n' + corps + '\n</script></body></html>\n'
open(os.path.join(VILLE, 'detour.html'), 'w', encoding='utf-8').write(html)
print('detour.html ok :', len(mots), 'mots,', len(G), 'groupes, env mere', len(env), 'valeurs')
