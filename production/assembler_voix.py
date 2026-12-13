# Assemble la voix finale (narrateur + mere) a partir des prises ElevenLabs. Sortie: voix_finale.wav + timing.json
import subprocess, json
V="voix/"
# (id, fichier, debut, fin, pause_apres, texte)
S=[
 ("L1-2","a_narrateur.mp3",0.0,4.40,0.45,"Mon père fait vingt minutes de détour, tous les matins. Et il m'a interdit de demander pourquoi."),
 ("L2b","n1.mp3",0.0,4.95,0.50,"Vingt minutes de plus, chaque matin. Dans la voiture, personne ne disait un mot."),
 ("L3","a_narrateur.mp3",4.45,7.95,0.50,"Le GPS dit « à gauche ». Lui, il tourne à droite. Toujours."),
 ("L4","a_narrateur.mp3",8.25,10.85,0.40,"Pendant deux ans, j'ai cru qu'il faisait exprès pour m'énerver."),
 ("L4b","n2.mp3",0.0,3.95,0.55,"Moi, je râlais. Lui, il ne répondait jamais. Il serrait juste le volant."),
 ("L5","a_narrateur.mp3",10.95,12.95,0.55,"Un matin, j'ai fait semblant de dormir."),
 ("L6","a_narrateur.mp3",13.2,15.45,0.15,"Il a coupé la radio. Il a monté le son du GPS."),
 ("L7","a_narrateur.mp3",15.46,17.2,2.6,"Et il a tourné à droite."),
 ("MERE","mere_gps_court.mp3",0.0,4.3,1.6,"Fais demi-tour, mon cœur. Je te ramène à la maison."),
 ("L9","b_narrateur.mp3",0.0,3.35,0.45,"C'était pas la voix du GPS. C'était celle de ma mère."),
 ("L10","b_narrateur.mp3",3.5,6.2,0.5,"Elle l'avait enregistrée pour rire, l'été avant l'hôpital."),
 ("L11","b_narrateur.mp3",6.35,8.0,0.5,"Il ne reste que douze phrases d'elle."),
 ("L12","b_narrateur.mp3",8.1,10.7,0.6,"Et la plus longue, elle la dit seulement quand on se trompe."),
 ("L13","b_narrateur.mp3",10.7,13.1,0.35,"Alors mon père se trompe. Tous les matins. Vingt minutes."),
 ("L14","b_narrateur.mp3",13.1,15.8,0.9,"Juste pour qu'elle lui dise encore qu'elle le ramène à la maison."),
 ("L14b","n3.mp3",0.0,4.6,1.2,"Et moi, j'avais râlé pendant deux ans. Pour vingt minutes qu'il passait avec elle."),
 ("L15","b_narrateur.mp3",15.95,17.7,0.5,"Ce matin, j'ai eu mon permis."),
 ("L15b","n4.mp3",0.0,3.75,0.6,"Il m'a donné les clés sans rien dire. Juste : « Prends ton temps. »"),
 ("L16a","b_narrateur.mp3",17.75,19.45,0.45,"Première fois seul dans la voiture."),
 ("L16b","b_narrateur.mp3",19.5,21.35,2.4,"Le GPS a dit « à gauche »."),
 ("L17","b_narrateur.mp3",21.45,22.64,0.0,"J'ai tourné à droite."),
]
t=0.0; parts=[]; timing=[]
for i,(id_,f,a,b,p,txt) in enumerate(S):
    out=f"voix/_seg{i}.wav"
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(a),"-to",str(b),"-i",V+f,"-ar","44100","-ac","1","-af","afade=in:d=0.01,afade=out:st=%.3f:d=0.04"%max(0,b-a-0.04),out],check=True)
    d=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",out]))
    timing.append({"id":id_,"debut":round(t+0.5,2),"fin":round(t+0.5+d,2),"voix":"mere" if id_=="MERE" else "narrateur","texte":txt})
    parts.append((out,d,p)); t+=d+p
# concat avec silences
inputs=[];fl=[]
n=0
for out,d,p in parts:
    inputs+=["-i",out]; fl.append(f"[{n}]apad=pad_dur={p}[s{n}]"); n+=1
fc=";".join(fl)+";"+"".join(f"[s{k}]" for k in range(n))+f"concat=n={n}:v=0:a=1,adelay=500|500[o]"
subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",fc,"-map","[o]","voix_finale.wav"],check=True)
dur=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0","voix_finale.wav"]))
json.dump({"duree_voix":dur,"lignes":timing},open("timing.json","w"),ensure_ascii=False,indent=1)
print("duree voix",round(dur,1))
for x in timing: print(x["id"],x["debut"],x["fin"])
