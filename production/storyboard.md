# LE DÉTOUR — Storyboard (réalisation)

Format : 1080x1920, 30 fps, 58,0 s (1740 images). Moteur three.js, décors et personnages construits en code.
Style : animation 3D stylisée « Pixar-like » : formes rondes, matières douces (peau en subsurface simulé, tissus mats), lumière chaude, brume, profondeur de champ. Aucune arête de cube visible : tout est arrondi (RoundedBox, Lathe, Capsule, biseaux).

---

## 0. Calage de la voix sur la timeline (base de tout le découpage)

| Piste | Fichier | Place dans la vidéo |
|---|---|---|
| Narrateur A (L1–L7) | voix/a_narrateur.mp3 (17,4 s) | 0,5 → 17,9 s |
| SILENCE 1 | — | 17,9 → 20,4 s |
| Mère / GPS (L8) | voix/mere_gps_court.mp3 (4,3 s) | 20,4 → 24,7 s |
| SILENCE 2 | — | 24,7 → 27,0 s |
| Narrateur B, partie 1 (L9–L16b) | voix/b_narrateur.mp3 de 0 à 21,5 s | 27,0 → 48,5 s |
| SILENCE 3 | — | 48,5 → 51,0 s |
| Narrateur B, partie 2 (L17) | voix/b_narrateur.mp3 de 21,5 à 22,7 s | 51,0 → 52,2 s |
| Mère / GPS (reprise finale) | voix/mere_gps_court.mp3 | 53,2 → 57,5 s |
| Noir total | — | 57,5 → 58,0 s |

Horaires absolus des lignes (calculés à partir des timings whisper de ETAT_DU_PROJET.md) :
- L1 « Mon père fait vingt minutes de détour, tous les matins. » 0,5 → ~3,2
- L2 « Et il m'a interdit de demander pourquoi. » ~3,2 → 4,9
- L3 « Le GPS dit « à gauche ». Lui, il tourne à droite. Toujours. » 4,9 → 8,7
- L4 « Pendant deux ans, j'ai cru qu'il faisait exprès pour m'énerver. » 8,7 → 11,5
- L5 « Un matin, j'ai fait semblant de dormir. » 11,5 → 13,7
- L6 « Il a coupé la radio. Il a monté le son du GPS. » 13,7 → ~16,0
- L7 « Et il a tourné à droite. » ~16,0 → 17,9
- L8 (mère) « Fais demi-tour, mon cœur. Je te ramène à la maison. » 20,4 → 24,7
- L9 « C'était pas la voix du GPS. C'était celle de ma mère. » 27,0 → 30,5
- L10 « Elle l'avait enregistrée pour rire, l'été avant l'hôpital. » 30,5 → 33,4
- L11 « Il ne reste que douze phrases d'elle. » 33,4 → 35,1
- L12 « Et la plus longue, elle la dit seulement quand on se trompe. » 35,1 → 37,7
- L13 « Alors mon père se trompe. Tous les matins. Vingt minutes. » 37,7 → 40,2
- L14 « Juste pour qu'elle lui dise encore qu'elle le ramène à la maison. » 40,2 → 43,0
- L15 « Ce matin, j'ai eu mon permis. » 43,0 → ~44,8
- L16a « Première fois seul dans la voiture. » ~44,8 → 46,5
- L16b « Le GPS a dit « à gauche ». » 46,5 → 48,5
- L17 « J'ai tourné à droite. » 51,0 → 52,2

**À vérifier avant le rendu** : les coupures marquées « ~ » (L1/L2, L6/L7, L15/L16a) sont estimées ; relancer `outils/analyse_voix.py` (horodatage mot par mot) et décaler les bords de plans de ±0,3 s si besoin. La coupure de b_narrateur à 21,5 s doit tomber dans un blanc (fondu 20 ms des deux côtés).

---

## 1. Identité visuelle

### Principes
- **Un seul monde, deux lieux** : l'habitacle de la voiture (90 % du film) + le carrefour/rond-point vu de l'extérieur (même décor réutilisé). Le souvenir de la cuisine est le seul décor secondaire (3 plans).
- **La couleur raconte** : on part froid et gris (incompréhension), on passe à l'ambre au rond-point (révélation), au très chaud dans le souvenir (la mère), et on finit doré (transmission).
- **Rimes visuelles** : le même cadrage de l'écran GPS revient 4 fois (P01, P04, P13, P25) ; le même carrefour vu du même point 2 fois (P02 / P28) ; le même profil de conducteur 2 fois (P22 père / P23 fils).
- **Le jaune de la mère** (#E0A526) n'existe que sur elle et sur le petit soleil en feutre accroché au rétro. Rien d'autre dans le film n'a ce jaune. Le spectateur fait le lien sans qu'on le dise.
- Lisibilité téléphone : sujets grands dans le cadre, fonds flous, contraste visage/fond toujours ≥ 2 stops, pas de petits détails décisifs hors gros plans.

### Palette par moment

| Moment | Plans | Ciel / fond | Lumière clé | Ombres | Brume | Accents |
|---|---|---|---|---|---|---|
| A. Matin froid | P01–P11 | #8FA3B8 → #C9D3DD (horizon) | #CFDCEB, intensité moyenne, venant du pare-brise | #2E3A4A | #B9C6D3, dense, basse | écran GPS cyan #4FC3F7 sur fond #0F1B26 ; horloge #7CFFB2 |
| B. Rond-point ambre | P12–P16 | #F4C98A → #E98A5B (soleil bas qui perce) | #FFB04A rasante, de face-droite | #5A3E4A (violacées) | #F2D3A8, rayons visibles | onde sonore ambre #FFB454 sur l'écran GPS |
| C. Retour habitacle révélation | P17, P19, P21, P22 | ambre adouci #F6D2A2 | #FFC27A | #4E3B45 | légère | GPS : la flèche bleue devient blanc chaud #FFF1DC |
| D. Souvenir (cuisine) | P18, P20 | fenêtre surexposée #FFF4DE | #FFD9A0 très douce + bloom fort | #7A4A3A (jamais noires) | poussière dorée en suspension | jaune mère #E0A526, rouge tomates #E2553F, vert frigo #A8D5C2 ; vignette + grain léger + halo |
| E. 3 ans plus tard, avant le choix | P23–P27 | retour au bleu, mais plus clair : #A9BCD0 | #DCE6F0 | #34404F | moyenne | le soleil feutre reste le seul point chaud |
| F. Fin dorée | P28–P29 | #F7D9A6 (horizon) → #9FB8D9 (haut du ciel) | #FFC870 rasante | #4A3B5C | #FFE6B0, en nappes | reflets or sur la carrosserie, macaron « A » rouge |

Étalonnage global : tone mapping ACES, exposition par plan, légère aberration chromatique non (pas lisible sur téléphone), grain fin 2 % partout (masque le banding de la brume), vignette 15 % (35 % dans le souvenir).

### Sous-titres
- Mot par mot (le mot prononcé apparaît, les 3–5 mots de la phrase en cours restent), bas de l'écran, bande y = 1300 → 1480 px (au-dessus de la zone TikTok : légende + boutons, et à gauche de la colonne d'icônes : x max 900 px).
- Police ronde grasse (type Nunito Black / Baloo), 72 px, blanc #FFFFFF, contour 6 px #1A1A1A + ombre douce. Mot en cours en jaune pâle #FFE9A8.
- **Phrase de la mère** : style différent, italique, couleur ambre #FFB454, entre guillemets, apparaît en fondu (pas mot par mot) : on comprend que ce n'est pas le narrateur.
- Pas de sous-titre pendant les silences ni pendant le noir.
- Jamais de sous-titre par-dessus l'écran GPS : dans les plans où le GPS est cadré, l'écran est placé entre y = 600 et 1150.

---

## 2. Fiches personnages

> **À VALIDER PAR AMINE (règle du projet : ne jamais choisir seul l'apparence/origine)** : teint de peau, couleur et type de cheveux de la famille. Les valeurs ci-dessous sont une proposition de départ ; 3 options sont données pour la peau/cheveux. Tout le reste (proportions, vêtements, objets, expressions) est décidé.
> - Option 1 : peau #E8B996, cheveux châtain foncé #3B2A20 lisses.
> - Option 2 : peau #C98E63, cheveux brun-noir #24170F ondulés.
> - Option 3 : peau #8D5A3B, cheveux noirs #141010 bouclés serrés.
> Père, fils et mère restent cohérents entre eux (le fils = mélange des deux).

### Règles communes de construction
- Tête 1/4,5 de la hauteur (adultes), 1/4 (fils 15 ans). Grosses têtes rondes, yeux grands (sphères blanches + iris + pupille + 2 reflets spéculaires fixes), paupières animables (haut + bas), sourcils en courbes épaisses (la moitié de l'expression passe par eux), bouche en forme déformable (morph : neutre, ouvert, sourire, serré, tremblant, « o »), joues qui remontent au sourire.
- Larmes : sphère étirée brillante (transmission + reflet) qui glisse sur la joue + liseré humide brillant sur la paupière basse.
- Mains : 4 doigts arrondis + pouce, toujours visibles en entier quand elles sont cadrées.
- Dans la voiture, seul le haut du corps est modélisé avec soin ; bas du corps simplifié mais présent (pour éviter les trous vus du rétro).

### PÈRE (Karim / prénom libre, ~45 ans)
- Silhouette : large d'épaules, un peu de ventre, nuque forte. Tête ronde-carrée, mâchoire douce mais large, nez rond un peu épais.
- Cheveux courts, tempes grisonnantes #8C8C8C ; barbe de 3 jours (texture pointillée sur la mâchoire, même teinte que cheveux + gris).
- Yeux marron #5A3A22, cernes légères #B98A78 (multiplication 20 % sous les yeux), rides du coin des yeux visibles quand il plisse.
- Vêtements : veste de travail bleu marine #2C3E5C (col relevé, zip argent), dessous pull col rond gris chiné #8A8F96, alliance or #D4A94A à la main gauche (visible sur le volant en P05 et P11, c'est un détail clé).
- Objets : thermos de café inox dans le porte-gobelet.
- Expressions clés :
  1. **Fermé** (P01–P06) : sourcils bas et droits, bouche en ligne, regard fixe sur la route.
  2. **Sévère dans le rétro** (P03) : un seul petit « non » de la tête, sourcils froncés.
  3. **Vérifie** (P11) : regard bref au rétro, sourcils qui se lèvent un peu (inquiet d'être vu).
  4. **Écoute** (P14) : visage qui se détend, yeux mi-clos, lèvres qui forment la phrase en silence (« ...à la maison »), larme qui monte sans couler.
  5. **Essuie** (P16) : pouce sous l'œil, petit sourire triste.
  6. **Souvenir** (P18) : jeune de 3 ans, sans gris, rit franchement.
  7. **Doux** (P22) : la mâchoire relâchée, regard au loin, lumière dorée.

### FILS à 15 ans (narrateur, Yanis / prénom libre)
- Silhouette : ado maigre, épaules étroites, cou long, tête un peu grande (1/4). Visage rond avec traits qui s'allongent, oreilles un peu décollées, quelques boutons discrets.
- Cheveux en bataille avec une mèche sur le front.
- Yeux : même couleur que la mère (lien génétique visible en P20) : noisette #7A5A2E.
- Vêtements : sweat à capuche vert-gris #6B7F6A (capuche souvent sur la tête au début), écouteurs filaires blancs #F2F2F2 dont le fil pend, sac à dos noir #2A2A2A sur la banquette, baskets blanches.
- Place : **banquette arrière, côté droit** (derrière le passager), donc il voit le père en diagonale + dans le rétro.
- Expressions clés :
  1. **Agacé** (P03, P07) : yeux au ciel, soupir (épaules qui montent/descendent), bras croisés.
  2. **Faux sommeil** (P08) : tête contre la vitre, yeux fermés, respiration lente.
  3. **Œil qui s'ouvre** (P15) : très lent, une seule paupière, pupille qui se dilate.
  4. **Comprend** (P22) : regarde son père, sourcils qui remontent au centre, bouche entrouverte, ne dit rien.

### FILS à 18 ans
- Même visage, 8 cm de plus, mâchoire plus nette, cheveux plus courts sur les côtés (mèche gardée mais coiffée), petit début de moustache très léger.
- Vêtements : **la veste bleu marine du père** #2C3E5C (un peu grande pour lui, manches retroussées) par-dessus un t-shirt blanc cassé #EDE6DA. C'est la seule info de transmission, sans la dire.
- Objets : permis rose (carte arrondie #F4B6C2) posé dans le vide-poche du tableau de bord en P23 ; macaron « A » (cercle rouge #D7263D, A blanc) sur la lunette arrière en P28–P29.
- Place : **siège conducteur, à gauche du cadre** (même place que le père).
- Expressions clés : concentré (P23), seul (P24 : regard vers le siège arrière vide via rétro), hésitation (P26 : mâchoire qui se serre, déglutit), décision (P27 : petite inspiration, regard sûr).

### MÈRE (en souvenir seulement, ~38 ans)
- Silhouette : fine, mouvements vifs, tête ronde, grandes joues qui remontent quand elle rit, fossettes, petit grain de beauté au-dessus de la lèvre.
- Cheveux longs, relevés en chignon flou avec mèches libres, tenus par un **bandeau jaune moutarde #E0A526**.
- Yeux noisette #7A5A2E (comme le fils), cils marqués.
- Vêtements : marinière blanc #F5F1E8 / bleu marine #2C3E5C (le bleu du père, discret), tablier de cuisine vert sauge #9DB89A.
- Objet : vieux téléphone tenu comme un micro, écran allumé rouge « ● REC » ; sur le plan de travail, le petit soleil en feutre jaune qu'elle a cousu (le même que sur le rétro).
- Expressions clés : **joue la speakerine** (P18 : voix grave pour rire, mime sérieux puis éclate de rire, tête en arrière) ; **clin d'œil** (P20 : regarde le téléphone/la caméra, sourire tendre, clin d'œil, puis rit en se cachant la bouche).
- Elle n'apparaît **jamais** dans la voiture en vrai. Exception : reflet très léger dans le pare-brise en P22 (opacité 12 %), à peine perceptible.

---

## 3. Décors

### 3.1 Habitacle de la voiture (décor principal, ~70 % des plans)
Petite familiale ancienne (10–12 ans), générique, aucune marque. Conduite à gauche.
- **Tableau de bord** : skai gris anthracite #2B2F36, plastiques #3C424C légèrement satinés, coutures visibles (ligne pointillée). Bouches d'aération rondes chromées. Désodorisant pince à l'aération.
- **Compteurs** : 2 cadrans ronds derrière le volant, aiguilles et chiffres orange #FF8A3D (rétroéclairage), aiguille de vitesse qui bouge doucement.
- **Horloge numérique** verte #7CFFB2 au-dessus de la console : « 07:42 » au début ; en P21 elle défile jusqu'à « 08:02 » (les 20 minutes).
- **Écran GPS au centre du tableau de bord** (intégré, 7 pouces, coins arrondis, bord noir brillant). Rendu en CanvasTexture 1024x600, matériau émissif non affecté par le tone mapping (MeshBasicMaterial + toneMapped:false). Animations :
  - carte vue de dessus inclinée qui défile, route bleue, flèche de direction en haut à gauche ;
  - bandeau **« À GAUCHE · 150 m »** avec grosse flèche coudée vers la gauche, distance qui décompte ;
  - quand la voiture sort de l'itinéraire : flash bandeau orange **« Recalcul de l'itinéraire… »** + petite roue qui tourne ;
  - quand la mère parle : **une onde sonore ambre #FFB454** apparaît en bas de l'écran et pulse sur l'audio réel (amplitude lue dans le fichier) — c'est le signe visuel « quelqu'un parle » ;
  - écran « Réglages > Voix » (P19) : « Voix personnalisée : Maman » + 12 petites barres d'onde alignées (les 12 phrases), une seule bien plus longue que les autres (la phrase du demi-tour).
  - icône de volume : barre qui monte de 3 à 10 (P10).
- **Autoradio** sous le GPS : petit afficheur LCD bleu « RADIO 98.4 » qui s'éteint en P09, bouton rond moleté.
- **Volant** : 3 branches, gaine cuir usée plus claire là où les mains se posent (#4A4038 sur fond #2E2925), logo central neutre (ovale lisse).
- **Commodo de clignotant** à gauche du volant (tige noire avec embout), voyant flèche verte qui clignote au tableau de bord au rythme du tic-tac (1,5 Hz).
- **Rétroviseur intérieur** : boîtier noir arrondi, miroir rendu par une 2e caméra (render target 512x256) placée en symétrie. **Accroché au rétro : un petit soleil en feutre jaune #E0A526** (8 rayons, deux points brodés pour yeux, sourire), au bout d'une ficelle rouge #B33A3A. Il oscille (pendule amorti) à chaque virage — c'est l'objet de la mère.
- **Pare-soleil** conducteur baissé avec un ticket de parking coincé.
- **Sièges** : tissu gris chiné #59606B, appuie-têtes arrondis ; banquette arrière avec sac à dos du fils.
- **Pare-brise / vitres** : verre légèrement teinté, reflets du tableau de bord (plan réfléchissant à 8 %), buée en coins (texture radiale) le matin froid, gouttes de pluie en P07 (variante pluie).
- **Console** : levier de vitesse à pommeau, thermos inox, paquet de mouchoirs.

### 3.2 Extérieur : rue + carrefour + rond-point (même décor réutilisé)
- **Rue pavillonnaire** : maisons rondes et basses, toits arrondis tuiles #B0563F, volets #6E8FA6, haies arrondies, réverbères encore allumés le matin (#FFD59A), trottoirs biseautés, voitures garées simplifiées.
- **Carrefour en T** : panneau directionnel blanc à flèches : gauche « Lycée · Centre », droite « Route du lac ». Marquages au sol blancs.
- **Rond-point** : un grand arbre au centre (tilleul, feuillage en grappes de sphères douces), bordure pavée, un banc. C'est le symbole : on tourne autour.
- **Route du lac** (le détour) : rangée de peupliers, lac au loin couvert de brume, colline. Vue en plongée haute en P21 et P29 : la boucle du détour se lit comme un grand cercle.
- Brume : FogExp2 + plans de brume texturés en couches (3 couches, défilement lent) pour la profondeur.
- Matin froid : ciel couvert bleu-gris ; P12 : soleil bas qui perce derrière le lac (sprite + god rays simples) ; fin : même soleil, plus haut, doré.

### 3.3 Cuisine souvenir (décor secondaire)
- Petite cuisine des années 2010 : murs crème #F3E2C4, carrelage métro blanc + frise terre cuite #E8B27A, frigo vintage arrondi vert d'eau #A8D5C2 couvert de magnets et d'un dessin d'enfant (une voiture + un soleil jaune), fenêtre ouverte, rideaux légers qui bougent, lumière d'été très surexposée.
- Plan de travail bois #C08A57 : bol de tomates #E2553F, radio vintage, le petit soleil en feutre en cours de couture (aiguille, fil rouge).
- Père plus jeune assis à la table, tasse à la main, riant. Grain + halo (bloom intensité 1,2), vignette ronde 35 %, profondeur de champ forte (le fond est un rêve).

---

## 4. Liste des plans (29 plans, total 58,0 s)

Conventions de continuité (règle des 180°) : **le père (puis le fils à 18 ans) est toujours à GAUCHE du cadre, l'écran GPS au CENTRE du tableau de bord, le fils à 15 ans DERRIÈRE à droite.** La caméra intérieure reste toujours du côté passager/arrière. Dans les plans extérieurs vus de l'arrière, un virage à droite part vers la droite de l'écran.

---

**P01 — 0,0 → 2,2 s (2,2 s) — HOOK**
- Voix : L1 « Mon père fait vingt minutes de détour… » (dès 0,5 s).
- Cadrage : plan moyen depuis la banquette arrière, entre les deux sièges avant. Au centre : l'écran GPS énorme dans le cadre, bandeau « À GAUCHE · 50 m » + grosse flèche gauche. À gauche du cadre : épaule et main gauche du père sur le volant. À travers le pare-brise : le carrefour.
- Mouvement : caméra portée très légère + roulis qui suit le virage ; à 0,6 s le volant tourne franchement **à droite**, le paysage glisse vers la gauche, la caméra pivote avec la voiture. Le soleil feutre balance.
- Éclairage : matin froid A, écran cyan qui éclaire les mains.
- Action : le GPS dit gauche, la voiture va à droite, sans hésiter. Le spectateur comprend en 1 s.
- Son : tic-tac du clignotant **déjà en route à 0,0 s**, moteur bas, bip GPS d'avertissement (deux notes) à 0,3 s.
- Texte : sous-titres. Pas de titre.
- Transition : **raccord mouvement** — le virage continue dans le plan extérieur.

**P02 — 2,2 → 3,4 s (1,2 s)**
- Voix : fin de L1 « …tous les matins. »
- Cadrage : plan large extérieur, en hauteur (5 m), derrière la voiture, au carrefour en T. Panneau « Lycée · Centre » à gauche, « Route du lac » à droite.
- Mouvement : la voiture prend à droite ; la caméra fait un léger panoramique pour la suivre.
- Éclairage : A, brume dense, réverbères encore allumés.
- Son : moteur extérieur, pneus sur route humide.
- Transition : **coupe sèche** sur le rétro.

**P03 — 3,4 → 4,9 s (1,5 s)**
- Voix : L2 « Et il m'a interdit de demander pourquoi. »
- Cadrage : gros plan du rétroviseur intérieur (soleil feutre au premier plan, flou). Dans le miroir : les yeux du père. Puis mise au point qui bascule sur le fils, flou en arrière-plan derrière le siège, qui ouvre la bouche pour parler.
- Mouvement : bascule de mise au point (rack focus) miroir → fils.
- Action : le fils commence « Pourq… », le père le regarde dans le rétro et fait un petit « non » de la tête. Le fils se tait, remet son écouteur.
- Éclairage : A.
- Son : écouteur qui grésille (musique lointaine), moteur.
- Transition : coupe sur l'écran GPS (**raccord de regard** : le fils regarde vers l'avant).

**P04 — 4,9 → 6,4 s (1,5 s)**
- Voix : L3 « Le GPS dit « à gauche ». »
- Cadrage : très gros plan de l'écran GPS, face (cadrage « signature », répété en P13 et P25). Écran entre y = 600 et 1150.
- Mouvement : push-in lent (5 %).
- Action : flèche gauche qui pulse, distance « 100 m → 0 m ».
- Son : voix GPS standard **non audible** (on ne l'entend jamais avant P13 — la radio la couvre). Petit bip.
- Transition : coupe sèche, synchronisée sur « Lui ».

**P05 — 6,4 → 7,6 s (1,2 s)**
- Voix : « Lui, il tourne à droite. »
- Cadrage : insert gros plan de la main gauche du père (alliance or visible) qui pousse le commodo **vers le haut** (= droite).
- Mouvement : fixe.
- Son : **clac** du commodo + tic-tac.
- Éclairage : A, voyant vert du clignotant qui pulse sur les doigts.
- Transition : **raccord de mouvement** (le geste lance le virage).

**P06 — 7,6 → 8,7 s (1,1 s)**
- Voix : « Toujours. »
- Cadrage : plan large extérieur de profil, voiture qui tourne à droite au carrefour (vue de côté, elle s'éloigne vers la droite du cadre en montrant l'arrière).
- Mouvement : travelling latéral qui s'arrête pendant que la voiture s'en va.
- Son : moteur qui s'éloigne.
- Transition : **fondu enchaîné court (6 images)** vers l'intérieur (passage du temps).

**P07 — 8,7 → 11,5 s (2,8 s)**
- Voix : L4 « Pendant deux ans, j'ai cru qu'il faisait exprès pour m'énerver. »
- Cadrage : plan moyen fixe depuis la portière arrière gauche, vers le fils (à droite du cadre) ; on voit l'appui-tête du père à gauche, le pare-brise au fond.
- Mouvement : caméra fixe ; à travers les vitres, 3 matins en accéléré (pluie → feuilles d'automne → neige fine), avec des petites coupes de 0,9 s (même cadre).
- Action : à chaque matin, le fils fait une variante d'agacement : yeux au ciel / soupir / bras croisés, front contre la vitre.
- Éclairage : A, variantes (pluie : gouttes sur vitre ; neige : lumière plus blanche).
- Son : essuie-glaces (pluie), clignotant à chaque fois (le même tic-tac = la règle), soupir du fils (bruitage léger, pas de voix).
- Transition : coupe sèche.

**P08 — 11,5 → 13,7 s (2,2 s)**
- Voix : L5 « Un matin, j'ai fait semblant de dormir. »
- Cadrage : gros plan du fils, tempe contre la vitre, capuche sur la tête.
- Mouvement : push-in très lent.
- Action : il ferme les yeux exprès (on voit la paupière se serrer un peu trop : c'est faux), puis respiration lente.
- Éclairage : A, aube bleue derrière la vitre ; buée sous son souffle.
- Son : la radio (musique pop douce, à −24 dB) est audible pour la première fois clairement.
- Transition : **pont sonore** : la musique de la radio continue sur l'insert suivant et va être coupée.

**P09 — 13,7 → 14,8 s (1,1 s)**
- Voix : « Il a coupé la radio. »
- Cadrage : insert de l'autoradio, l'index du père appuie sur le bouton.
- Action : afficheur « RADIO 98.4 » qui s'éteint.
- Son : **la musique coupe net** (coupe franche, aucun fondu) + clic.
- Transition : coupe sèche.

**P10 — 14,8 → 16,0 s (1,2 s)**
- Voix : « Il a monté le son du GPS. »
- Cadrage : insert de la molette sous l'écran, la main tourne ; à l'écran, la barre de volume monte de 3 à 10.
- Son : petits clics à chaque cran (7 clics).
- Transition : coupe sèche.

**P11 — 16,0 → 17,9 s (1,9 s)**
- Voix : L7 « Et il a tourné à droite. »
- Cadrage : plan rapproché 3/4 face du père, pris depuis le siège passager (le père à gauche du cadre, regard vers la droite du cadre = la route). Le rétro en haut à droite du cadre.
- Mouvement : léger travelling avant.
- Action : il regarde dans le rétro (vérifie que le fils dort), regard qui revient à la route, il tourne le volant à droite, lentement.
- Éclairage : passage de A à B : un premier rayon ambre traverse le pare-brise et glisse sur son visage.
- Son : tic-tac, moteur.
- Transition : **raccord de mouvement** vers le plan aérien.

**P12 — 17,9 → 20,4 s (2,5 s) — SILENCE 1**
- Voix : aucune.
- Cadrage : plan aérien en plongée haute (25 m) sur le rond-point à l'arbre ; la voiture entre, fait le tour, ne prend pas la sortie « Lycée », prend la sortie vers le lac.
- Mouvement : la caméra descend lentement en orbite d'un quart de tour autour de l'arbre.
- Éclairage : B : soleil bas qui perce la brume au-dessus du lac, rayons, ombres longues violettes.
- Son : tic-tac du clignotant, moteur qui reprend, nappe musicale très basse qui s'arrête ; à 20,0 s **bip de recalcul GPS** (deux notes montantes, net, plus fort que d'habitude car volume à 10).
- Transition : **pont sonore** : le bip enchaîne sur l'écran GPS.

**P13 — 20,4 → 22,2 s (1,8 s)**
- Voix : MÈRE « Fais demi-tour, mon cœur. »
- Cadrage : très gros plan de l'écran GPS (cadrage signature). Bandeau « Recalcul de l'itinéraire… », icône demi-tour, et l'onde sonore ambre qui pulse sur la voix.
- Mouvement : push-in lent, la flèche bleue vire au blanc chaud.
- Éclairage : B, reflets ambre sur la vitre de l'écran.
- Son : voix de la mère sortie du haut-parleur de voiture (léger filtre « haut-parleur » : passe-bande 200–6000 Hz, très léger, elle doit rester chaude et proche).
- Texte : sous-titre style « mère » (italique ambre).
- Transition : coupe sur le père, **la voix continue** (pont sonore).

**P14 — 22,2 → 24,7 s (2,5 s)**
- Voix : MÈRE « Je te ramène à la maison. »
- Cadrage : gros plan du visage du père, profil 3/4, à gauche du cadre ; fond flou (route ambre).
- Mouvement : push-in très lent.
- Action : ses lèvres bougent **en silence** avec la phrase (il la connaît par cœur), décalé d'un poil en avance ; ses yeux brillent, une larme monte au bord de la paupière sans couler.
- Éclairage : B, soleil rasant sur la joue, contre-jour sur l'oreille.
- Son : voix seule + moteur très bas.
- Transition : coupe sèche sur le fils.

**P15 — 24,7 → 26,0 s (1,3 s) — SILENCE 2 (début)**
- Voix : aucune.
- Cadrage : très gros plan de l'œil du fils, joue contre la vitre.
- Action : la paupière s'ouvre très lentement ; reflet du soleil dans la pupille.
- Éclairage : B.
- Son : seulement le moteur et le tic-tac qui s'arrête (clignotant qui se remet en place : clac). Silence presque total.
- Transition : coupe sur le rétro (**raccord de regard** : le fils regarde le rétro).

**P16 — 26,0 → 27,0 s (1,0 s) — SILENCE 2 (fin)**
- Voix : aucune.
- Cadrage : gros plan du rétroviseur ; dans le miroir, le père essuie sa larme avec le pouce. Le soleil feutre tourne doucement sur lui-même devant.
- Mouvement : fixe, mise au point sur le miroir.
- Son : un reniflement discret du père.
- Transition : **raccord de forme** : on recadre sur l'écran GPS (P17).

**P17 — 27,0 → 30,5 s (3,5 s)**
- Voix : L9 « C'était pas la voix du GPS. C'était celle de ma mère. »
- Cadrage : plan rapproché de l'écran GPS, de 3/4, l'onde ambre encore visible qui s'éteint.
- Mouvement : push-in continu vers l'écran jusqu'à ce que l'écran remplisse l'image ; dans les 10 dernières images, l'écran devient blanc chaud (surexposition).
- Éclairage : C.
- Son : nappe musicale douce (piano, 2 notes) entre à 28 s, à −20 dB sous la voix.
- Transition : **raccord de forme + flash blanc chaud** : le rectangle lumineux de l'écran devient la fenêtre de la cuisine.

**P18 — 30,5 → 33,4 s (2,9 s) — SOUVENIR**
- Voix : L10 « Elle l'avait enregistrée pour rire, l'été avant l'hôpital. »
- Cadrage : plan moyen, cuisine d'été : la mère debout à gauche, téléphone tenu comme un micro, le père jeune assis à droite. Fenêtre surexposée derrière elle.
- Mouvement : travelling latéral lent de gauche à droite, rideaux qui bougent.
- Action : elle prend une pose de speakerine sérieuse, parle dans le téléphone, puis éclate de rire, tête en arrière ; le père rit en se cachant le visage.
- Éclairage : D, très chaud, bloom fort, poussières dorées.
- Son : rires lointains, comme étouffés (bruitage), oiseaux d'été, pas de voix de la mère audible ici (on ne dépense pas sa phrase).
- Transition : **fondu enchaîné court (8 images)** vers l'écran GPS.

**P19 — 33,4 → 35,1 s (1,7 s)**
- Voix : L11 « Il ne reste que douze phrases d'elle. »
- Cadrage : gros plan de l'écran GPS, menu « Réglages > Voix : Maman », 12 petites ondes alignées.
- Mouvement : léger travelling vertical le long de la liste ; les 12 ondes s'allument une à une, la dernière (la plus longue) reste allumée.
- Éclairage : C.
- Son : un tout petit « tic » d'interface à chaque onde (12 tics, très doux).
- Transition : **coupe sur le mot « longue »** vers le souvenir.

**P20 — 35,1 → 37,7 s (2,6 s) — SOUVENIR**
- Voix : L12 « Et la plus longue, elle la dit seulement quand on se trompe. »
- Cadrage : gros plan de la mère, face caméra (la caméra = le téléphone qui l'enregistre).
- Mouvement : très léger tremblé de « téléphone tenu à la main ».
- Action : elle regarde l'objectif, sourire tendre, articule une phrase (lèvres sur « Fais demi-tour, mon cœur… » sans son), puis clin d'œil et rire derrière sa main. Le bandeau jaune bien visible.
- Éclairage : D, contre-jour fenêtre, halo autour des cheveux.
- Son : nappe musicale, oiseaux.
- Transition : **flash blanc chaud (4 images)** retour voiture.

**P21 — 37,7 → 40,2 s (2,5 s)**
- Voix : L13 « Alors mon père se trompe. Tous les matins. Vingt minutes. »
- Cadrage : plongée verticale très haute (60 m) sur le quartier et le lac : la voiture dessine la boucle ; une traînée lumineuse ambre suit la voiture et trace un grand cercle (le détour).
- Mouvement : légère rotation de la caméra autour de l'axe vertical (10°).
- Insert dans le plan (incrustation en coin, ou coupe de 0,6 s à 39,6 s) : l'horloge du tableau de bord qui défile « 07:42 → 08:02 » sur « Vingt minutes ».
- Éclairage : C, ambre.
- Son : nappe musicale ; tic-tac du clignotant lointain répété (comme une horloge).
- Transition : coupe sèche vers l'intérieur.

**P22 — 40,2 → 43,0 s (2,8 s)**
- Voix : L14 « Juste pour qu'elle lui dise encore qu'elle le ramène à la maison. »
- Cadrage : **plan de profil du conducteur** (cadrage de référence, répété en P23) : le père à gauche du cadre, regard vers la droite ; dans la profondeur, flou, le fils assis derrière le regarde.
- Mouvement : travelling avant très lent ; mise au point qui passe du fils (qui comprend) au père.
- Action : le père conduit, calme, presque souriant ; dans le pare-brise, reflet très léger de la mère qui rit (12 %).
- Éclairage : C, lumière dorée, contre-jour.
- Son : nappe musicale qui monte un peu (−17 dB sous la voix), puis **coupe de la musique** à 43,0 s.
- Transition : **raccord de position (ellipse de 3 ans)** : même cadrage exactement, le père est remplacé par le fils de 18 ans ; la lumière redevient froide d'un coup.

**P23 — 43,0 → 44,8 s (1,8 s)**
- Voix : L15 « Ce matin, j'ai eu mon permis. »
- Cadrage : même profil, conducteur à gauche du cadre : c'est le fils à 18 ans, dans la veste bleu marine du père.
- Mouvement : léger panoramique vers le vide-poche où le permis rose est posé.
- Éclairage : E (bleu clair), le soleil feutre toujours là, seul point chaud.
- Son : silence de musique, moteur qui démarre (clé, démarreur, ralenti).
- Transition : coupe sèche.

**P24 — 44,8 → 46,5 s (1,7 s)**
- Voix : L16a « Première fois seul dans la voiture. »
- Cadrage : plan moyen large depuis la place arrière droite (la place où il était, caméra à hauteur de ses yeux de 15 ans) : siège passager vide, banquette vide à côté de la caméra, le fils de dos à gauche du cadre, le GPS au centre.
- Mouvement : fixe, très léger souffle.
- Action : il regarde dans le rétro le siège arrière vide.
- Éclairage : E.
- Son : moteur au ralenti, ceinture qui clique.
- Transition : coupe sèche sur l'écran.

**P25 — 46,5 → 48,5 s (2,0 s)**
- Voix : L16b « Le GPS a dit « à gauche ». »
- Cadrage : très gros plan écran GPS, **exactement le cadrage de P04** : « À GAUCHE · 50 m », flèche bleue.
- Mouvement : push-in lent identique à P04.
- Son : bip GPS. Puis la voix narrateur s'arrête.
- Transition : coupe sèche sur le rétro.

**P26 — 48,5 → 49,8 s (1,3 s) — SILENCE 3 (début)**
- Voix : aucune.
- Cadrage : gros plan du rétroviseur, **même cadrage que P03/P16** : dans le miroir, les yeux du fils (plus personne derrière). Le soleil feutre au premier plan, immobile.
- Action : il déglutit, regarde le soleil feutre.
- Son : moteur au ralenti, silence. Rien d'autre.
- Transition : coupe sèche.

**P27 — 49,8 → 51,0 s (1,2 s) — SILENCE 3 (fin)**
- Voix : aucune.
- Cadrage : insert de la main gauche du fils sur le commodo, même cadrage que P05 (mais pas d'alliance, une main plus jeune, la manche bleu marine du père).
- Action : la main hésite, puis pousse le commodo **vers le haut** (droite).
- Son : **clac**, puis tic-tac du clignotant qui reprend. C'est le son le plus important du film : il doit être net et seul.
- Transition : **raccord de mouvement** + pont sonore (tic-tac continue).

**P28 — 51,0 → 53,0 s (2,0 s)**
- Voix : L17 « J'ai tourné à droite. »
- Cadrage : plan large extérieur au carrefour, **même position que P02**, mais lumière dorée F, brume en nappes, macaron « A » rouge visible sur la lunette arrière.
- Mouvement : la voiture prend à droite, la caméra panote pour la suivre (même geste que P02).
- Son : tic-tac, moteur.
- Transition : **raccord de mouvement** : la caméra continue de monter.

**P29 — 53,0 → 58,0 s (5,0 s) — FIN**
- Voix : MÈRE (reprise) « Fais demi-tour, mon cœur. Je te ramène à la maison. » de 53,2 à 57,5 s, un peu plus douce (−3 dB par rapport à P13), avec petite réverbération (on l'entend depuis l'extérieur, comme si elle remplissait le ciel).
- Cadrage : **plongée qui s'élève** : grue verticale au-dessus de la voiture qui entre dans le rond-point à l'arbre, puis monte jusqu'à 80 m : on voit la route du lac, le lac doré, la brume ; la voiture devient un petit point qui fait le tour de l'arbre.
- Mouvement : montée continue (ease-in-out), rotation lente de 20°, la caméra bascule jusqu'à la verticale.
- Éclairage : F, doré ; vignette qui se resserre pendant les 2 dernières secondes.
- Son : tic-tac qui s'arrête à 54 s, puis voix de la mère seule, puis rien.
- Texte : sous-titre style « mère » pour sa phrase. Pas d'autre texte, pas de titre.
- Transition : **coupe au noir à 57,5 s** (pas de fondu : coupe franche juste après « maison »), noir total et silence complet jusqu'à 58,0 s.

Contrôle des durées : 2,2 + 1,2 + 1,5 + 1,5 + 1,2 + 1,1 + 2,8 + 2,2 + 1,1 + 1,2 + 1,9 + 2,5 + 1,8 + 2,5 + 1,3 + 1,0 + 3,5 + 2,9 + 1,7 + 2,6 + 2,5 + 2,8 + 1,8 + 1,7 + 2,0 + 1,3 + 1,2 + 2,0 + 5,0 = **58,0 s**.

---

## 5. Les 3 silences voulus

| # | Quand | Durée | Ce qu'on voit | Ce qu'on entend | Pourquoi |
|---|---|---|---|---|---|
| 1 | 17,9 → 20,4 s | 2,5 s | P12 : plongée sur le rond-point, la voiture fait le tour de l'arbre et prend la sortie du lac, le soleil ambre perce la brume. | Tic-tac, moteur, puis le bip de recalcul à 20,0 s. | Suspense : le spectateur sait qu'il va se passer quelque chose (la radio est coupée, le volume monté). Le bip est la porte d'entrée de la voix. |
| 2 | 24,7 → 27,0 s | 2,3 s | P15 : l'œil du fils qui s'ouvre. P16 : le père essuie sa larme dans le rétro, le soleil feutre tourne. | Moteur, clac du clignotant, reniflement. | Laisser la phrase de la mère « tomber ». Le spectateur comprend avant que le narrateur ne l'explique. |
| 3 | 48,5 → 51,0 s | 2,5 s | P26 : les yeux du fils seul dans le rétro, le soleil feutre. P27 : la main qui hésite puis met le clignotant à droite. | Moteur au ralenti, puis le **clac** + tic-tac. | Le choix. Le spectateur devine la réponse avant « J'ai tourné à droite ». |

Bonus : 57,5 → 58,0 s, noir et silence total (fin nette, donne envie de revoir : le film boucle sur le tic-tac du début).

---

## 6. Son (récapitulatif mixage)
- Voix toujours devant ; fond sonore (moteur + musique) ≥ 17 dB sous la voix ; crête ≤ −1 dBTP.
- Le **tic-tac du clignotant** est le fil rouge sonore (1,5 Hz, un enregistrement propre, deux variantes « intérieur » / « extérieur étouffé »). Il commence à 0,0 s et il est le dernier bruitage avant la voix finale : boucle parfaite.
- Bruitages à générer (ElevenLabs, ou synthèse) : clignotant tic-tac, commodo clac, bouton radio clic, molette clics, bip GPS avertissement, bip recalcul, moteur intérieur/extérieur, pneus route humide, essuie-glaces, démarreur, ceinture, reniflement, ambiance cuisine d'été (oiseaux + rires étouffés).
- Musique (synthétisée par code) : piano 2–3 notes + nappe, seulement de 28,0 à 43,0 s ; tout le reste sans musique (le silence de la voiture fait la tension).
- Radio de la voiture : musique pop douce de 0 à 14,1 s à −24 dB, coupée net en P09.

---

## 7. Risques de rendu 3D et parades

| Risque | Parade |
|---|---|
| Texte de l'écran GPS illisible ou baveux sur téléphone | CanvasTexture 1024x600, police grasse taille ≥ 64 px dans la texture, matériau `MeshBasicMaterial` avec `toneMapped:false`, anisotropie max, mipmaps désactivés pour les très gros plans. Tester une capture réduite à 360 px de large. |
| Écran GPS caché par les sous-titres | Règle : dans les plans GPS, l'écran tient entre y = 600 et 1150 ; sous-titres entre 1300 et 1480. Contrôle automatique sur chaque planche. |
| Mains qui traversent le volant ou le commodo | Mains attachées au volant (enfant du volant dans la hiérarchie), rotation du volant pilote les mains. Commodo : main positionnée par cibles (positions clés), pas d'IK libre. Vérif planche de chaque insert. |
| Personnages enfoncés dans les sièges / coupés par le cadre | Boîtes de collision simples (corps vs siège) + contrôle auto (mesure de la tête et des mains dans le cadre) avant rendu, comme exigé dans les retours d'Amine. |
| Visages trop sombres dans l'habitacle | Lumière de remplissage invisible dédiée aux visages (SpotLight doux attaché à chaque personnage, layer « visage »), contraste visage/fond ≥ 2 stops ; mesure de luminance moyenne sur la zone visage. |
| Rétroviseur : reflet faux ou trop coûteux | 2e caméra miroir en render target 512x256 seulement dans les plans où le rétro est cadré (P03, P11, P16, P24, P26) ; ailleurs texture figée. |
| Banding (bandes) dans la brume et le ciel dégradé | Grain 2 % + dithering dans le shader final ; rendu en HalfFloat avant tone mapping. |
| Scintillement de la brume en couches / z-fighting | Plans de brume espacés ≥ 2 m, `depthWrite:false`, tri manuel ; logarithmicDepthBuffer pour les plans aériens (60–80 m). |
| Profondeur de champ qui « mange » les contours (cheveux, oreilles) | Bokeh pass avec ouverture modérée ; mise au point verrouillée sur les yeux ; éviter le flou fort dans les plans avec sujets à plusieurs profondeurs (P22 : bascule lente sur 1 s). |
| Rendu trop lent sur Kaggle CPU (SwiftShader) | Ombres : 1 seule lumière à ombre, map 2048 ; bloom en demi-résolution ; DOF seulement là où il sert ; 720p possible pour le test, 1080x1920 final. Lancer le rendu local en parallèle (attente Kaggle). |
| Virage « à droite » qui se lit à gauche | Plans extérieurs filmés derrière ou au-dessus de la voiture (P02, P12, P28, P29) ; règle des 180° à l'intérieur : caméra toujours côté passager/arrière. Vérification sur planche : la voiture doit partir vers la droite de l'écran. |
| Rupture de continuité père à gauche / fils derrière | Positions des personnages et du GPS en constantes partagées entre tous les plans ; contrôle d'un plan sur deux contre P01. |
| Larme et yeux humides peu visibles | Larme = sphère étirée avec reflet spéculaire fort + petite lumière ponctuelle de reflet ; gros plan obligatoire (P14, P16). |
| Lèvres du père (P14) mal synchronisées avec la voix de la mère | Rhubarb sur mere_gps_court.mp3, décalage de −3 images (il anticipe : il connaît la phrase). Lèvres de la mère en P20 : même fichier, sans son. |
| Soleil feutre qui oscille de façon raide ou figée | Pendule amorti piloté par l'accélération latérale de la voiture (virages) ; amplitude max 15°. |
| Ellipse P22 → P23 qui ressemble à une erreur | Cadrage strictement identique (même caméra, même focale), changement brusque de lumière (doré → bleu clair) et de vêtements très visible ; la musique coupe au même instant. |
| Décor extérieur pauvre (effet « maquette ») | Brume en profondeur, réverbères, haies, maisons rondes variées (3 modèles + couleurs aléatoires), arbre détaillé au centre du rond-point, lac + collines au loin ; jamais de sol uni sans marquages ou texture. |
| Personnages « cubes » | Toutes les formes en Capsule/Sphere/Lathe/RoundedBox, normales lissées, matériau peau `MeshPhysicalMaterial` avec sheen léger ; aucun angle vif sur personnage. |
| Raccords flash blanc trop agressifs | Flash blanc chaud #FFF4DE (pas blanc pur), 4–10 images, montée en 2 images et descente en courbe. |
