# LE DÉTOUR — état de la 3D (13/12/2026)

## Ce qui est fait
- Page three.js `LA_FACTURE_3D/depot/outils/ville/detour.html`, fabriquée par `LE_DETOUR/gen.py`
  (assemble detour_moteur.js, detour_decor.js, detour_voiture.js, detour_perso.js, detour_cuisine.js, detour_tail.js + sous-titres mot par mot tirés de timing.json / mots.json).
- Moteur maison : rendu HDR, flou de profondeur, bloom, ACES, vignette, grain, flash blanc, fondu noir ; rétroviseur qui reflète vraiment ; ciels et brumes par ambiance (froid, pluie, automne, neige, ambre, révélation, bleu, cuisine).
- Monde : rue, carrefour en T + panneau, rond-point avec tilleul, route du lac, lac, collines, pavillon familial, cuisine du souvenir.
- Voiture : carrosserie arrondie, tableau de bord, GPS animé (nav / volume / recalcul + onde ambre / 12 phrases « Voix personnalisée : Maman »), radio, horloge 07:42→08:02, volant, clignotant, soleil en feutrine #E0A526.
- Personnages (Option 2 : peau #C98E63, cheveux #24170F ondulés) : père, fils 15 ans, fils 18 ans, mère, père jeune. Yeux 3D, paupières, sourcils, bouche dessinée, larmes, mains à doigts.
- 41 plans calés sur la vraie voix (timing.json), y compris L2b, L4b, L14b, L15b et les 3 silences. Durée = fin de L17 + 1,5 s (noir à la fin).

## Rendre
Depuis `LA_FACTURE_3D/depot/outils/moteur_three` :
```
python ../../../../LE_DETOUR/gen.py   # (ou: cd LE_DETOUR && python gen.py)
CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" node ../ville/rendre.mjs --page detour.html --projet ../../../../LE_DETOUR --l 1080 --h 1920 --de 0 --a 77.6 --sortie DOSSIER --jpeg 85
```
Un plan seul : `--t 36.0,36.5` ou `--de T0 --a T1`. Contrôle rapide : `bash LE_DETOUR/rendre_stills.sh <dossier> <t1,t2,…>` puis `python LE_DETOUR/planche.py <dossier> <planche.png> 7 LE_DETOUR/rendus/shots.json`.
Vitesse mesurée ici (SwiftShader, sans GPU) : ~2 s/image en 270x480 ; en 1080x1920 compter bien plus (non mesuré sur la vidéo entière).
Attention : polices Segoe UI Black / Arial Black / Georgia locales Windows ; sur Kaggle (Linux) les sous-titres changeront de police.

## Liste des plans (secondes)
| Plan | début | fin | contenu |
|---|---|---|---|
| P01 | 0.00 | 2.00 | hook GPS gauche / volant a droite |
| P02 | 2.00 | 3.10 | carrefour vu de haut, la voiture prend a droite |
| P03a | 3.10 | 4.05 | le fils veut demander |
| P03b | 4.05 | 5.35 | le retro : le pere dit non |
| P04 | 5.35 | 7.97 | la route, 20 minutes de plus |
| P05 | 7.97 | 10.73 | silence dans l habitacle (a travers le pare-brise) |
| P06 | 10.73 | 12.32 | GPS : a gauche |
| P07 | 12.32 | 13.76 | la main met le clignotant a droite |
| P08 | 13.76 | 14.73 | de cote, il tourne. Toujours. |
| P09a | 14.73 | 15.73 | pluie : il leve les yeux au ciel |
| P09b | 15.73 | 16.73 | automne : soupir |
| P09c | 16.73 | 17.73 | neige : bras croises, front contre la vitre |
| P10a | 17.73 | 18.95 | moi je ralais |
| P10b | 18.95 | 20.49 | lui ne repondait jamais |
| P10c | 20.49 | 22.23 | il serrait le volant |
| P11 | 22.23 | 24.78 | il fait semblant de dormir |
| P12 | 24.78 | 25.94 | il coupe la radio |
| P13 | 25.94 | 27.18 | il monte le son du GPS |
| P14 | 27.18 | 28.92 | il regarde le retro, tourne a droite |
| P15 | 28.92 | 31.52 | SILENCE 1 : plongee sur le rond-point |
| P16 | 31.52 | 33.60 | MERE : GPS recalcul + onde |
| P17 | 33.60 | 35.82 | MERE : le pere articule, larme |
| P18 | 35.82 | 36.75 | SILENCE 2 : l oeil du fils s ouvre |
| P19 | 36.75 | 37.42 | SILENCE 2 : le retro, il essuie sa larme |
| P20 | 37.42 | 41.22 | C etait la voix de ma mere : push-in GPS -> blanc |
| P21 | 41.22 | 44.42 | SOUVENIR cuisine : la speakerine |
| P22 | 44.42 | 46.57 | il reste douze phrases |
| P23 | 46.57 | 49.77 | SOUVENIR : la mere face au telephone, clin d oeil |
| P24a | 49.77 | 51.55 | la boucle du detour vue du ciel |
| P24b | 51.55 | 52.52 | horloge 07:42 -> 08:02 |
| P25 | 52.52 | 56.12 | profil du pere, lumiere doree |
| P26a | 56.12 | 58.90 | le fils : j avais rale deux ans |
| P26b | 58.90 | 61.88 | larme du fils |
| P27 | 61.88 | 64.13 | trois ans plus tard : le fils conduit (meme cadre) |
| P28a | 64.13 | 66.45 | les cles, sans rien dire |
| P28b | 66.45 | 68.48 | Prends ton temps : le pere de dos |
| P29 | 68.48 | 70.63 | premiere fois seul |
| P30 | 70.63 | 72.48 | GPS : a gauche (meme cadre que P06) |
| P31 | 72.48 | 73.70 | SILENCE 3 : ses yeux dans le retro |
| P32 | 73.70 | 74.88 | SILENCE 3 : sa main hesite puis clignotant a droite |
| P33 | 74.88 | 77.57 | J ai tourne a droite : le carrefour dore, grue |

Planches de contrôle : `rendus/planche3.png` (tous les plans, état final sauf P18/P28a), `rendus/planche5.png` (clés), `rendus/planche7.png` (œil P18).

## Ce qui reste faible (vu sur les planches)
- P01 et P29 : les sièges avant cachent une partie du père / du fils.
- P10c et P12 : on voit le volant / la radio, mais la main n'est pas bien lisible (P12 : la main n'arrive pas au bouton dans le cadre).
- P09a/b/c : même cadrage serré sur le fils, peu de différence à part la couleur.
- P02 et P33 : carrefour un peu vide et brumeux, voiture petite.
- P17 et P25 : visages très orange (ambiance dorée forte).
- P18 : l'œil s'ouvre bien, mais il est un peu bas dans le cadre.
- Pas vérifié : le mouvement entre deux images (seulement des images fixes au milieu de chaque plan), la pluie/neige en mouvement, la synchro bouche, le rendu en 1080x1920 complet, le temps total de rendu.
