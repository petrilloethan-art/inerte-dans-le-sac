# V23 · La Grande Cordée

## Étape atelier : la remise des prix
- Nouveau fond : la place du village au soleil couchant, puis au crépuscule. Cervin en pyramide à quatre arêtes, trois plans de montagnes, forêt de sapins et de mélèzes, chalets en madriers, raccards sur pilotis, église, pavés sous la neige tassée. Plus d'aurore boréale.
- Mise en scène : la caméra descend du paysage vers la place. Le 3e et le 2e entrent en courant, montent l'escalier et saluent. Pendant le suspense, la channe attend sur son billot ; le 1er surgit de derrière le podium, la prend et la soulève à deux mains. La caméra tourne autour de lui, puis montre tout le monde.
- Chacun fête à sa façon (applaudir, sauter, saluer, danser, lever le poing…), jamais tous en même temps. Le public est derrière ses barrières, les autres joueurs sur des gradins.
- Le public, ici comme dans les arènes et les duels, a des yeux, un nez et une bouche, et plusieurs poses : deux bras levés, un seul, ou il applaudit.
- Feux d'artifice avec traînes, qui éclairent la neige. Confettis qui se posent sur le sol et les marches.
- Bon perdant : même scène, sac matelassé et tête à une taille plus réaliste. Le verre reste réservé à la version soirée.
- Moments : 3e à 3,1 s (avant 1,5 s), 2e à 5 s (avant 4 s), 1er à 7,2 s comme avant ; les noms des autres joueurs vers 10 s. Les sons, les textes et les gages ne changent pas. Une égalité à plus de deux sur une marche fait entrer ces joueurs par l'arrière.
- Le décor se prépare pendant les pauses. Logique dans `public/fin.js` et `gestes.js`, décor dans `place3d.js`. Test : `test/fin.js`. Page d'essai : `node Atelier/essais/serveur.js`, puis http://127.0.0.1:3410/fin.

## Étape atelier : de vrais véhicules
- Les cinq véhicules et les cinq roues sont refaits, dans la couleur choisie. Kart : tubes, baquet, pontons, moteur, pot. Moto : réservoir, selle, moteur à ailettes, fourche dorée. Quad : amortisseurs, porte-bagages. Cabriolet : carrosserie galbée, calandre, pare-brise vitré, sièges en cuir. Baignoire : émail, mousse, robinet en laiton, canard.
- Peinture vernie, chrome, cuir, pneus à rainures. Plaques valaisannes inventées : elles commencent par zéro, aucune vraie n'est faite ainsi.
- Chaque pilote est le joueur, avec toute sa tenue, assis à la bonne échelle, mains sur le volant ou le guidon. Les têtes sont donc plus petites qu'avant.
- L'hélicoptère de l'arène a une bulle vitrée et un pilote aux commandes. Seuls les serpents gardent l'ancienne tête.
- Au kart, la lumière d'appoint est enfin réglée : elle dépendait de la dernière arène jouée, et les vêtements clairs pouvaient brûler.
- Le garage du téléphone montre les mêmes véhicules, et ne redémarre plus à chaque choix.
- Véhicules, tenues des pilotes et personnages des duels sont préparés pendant les pauses. Un duel s'ouvre sans blocage d'une demi-seconde.
- Tout est calculé dans `public/vehicules.js`, sans modèle à télécharger. Test : `test/vehicules.js`. Pages d'essai : `node Atelier/essais/serveur.js`, puis http://127.0.0.1:3410/vehicules et /garage.

## Étape atelier : des personnages humains
- Arènes, duels et podium : fini les figurines. Chaque joueur est un adulte habillé (doudoune, sweat à capuche, jean, treillis, chaussures de marche…), avec un vrai visage, des cheveux en volume et des mains.
- Tous les choix de tenue se voient : hauts, bas, chaussures, coiffures, chapeaux, lunettes, expressions et couleurs.
- Le public des tribunes est fait de petits humains au lieu de quilles. De loin, un liseré clair détache les joueurs du décor, et ils sont mieux éclairés la nuit.
- Podium : tout le monde tient dans l'image et les noms ne se recouvrent plus.
- Près d'un cinquième plus petits dans les arènes, avec étiquettes, anneaux et couronne à leur taille. Les règles et les collisions ne changent pas.
- Course avec des bras d'adulte et des pieds posés au sol. L'arbalète pointe devant, la corde passe par les mains, la médaille tient sur la poitrine.
- Tout est calculé dans `public/humain.js`, sans modèle à télécharger. Test : `test/humain.js`. Page d'essai : `node Atelier/essais/serveur.js`, puis http://127.0.0.1:3410/.

## Étape atelier : les gobelets
- Version soirée seulement. À la place des roues, trois gobelets se mélangent sur la TV : chaque perdant choisit le sien sur son téléphone (gauche, milieu, droite) et boit ce qu'il y trouve.
- Le gagnant choisit son cadeau parmi trois, puis à qui l'offrir.
- Vrais gobelets en étain sur une table en bois ; pendant un échange, l'un passe devant, l'autre derrière. Jusqu'à 19 têtes sous le même gobelet, toutes visibles.
- « Suite » pendant le mélange passe au choix ; un double appui ne le saute pas. Le téléphone montre les gobelets et le temps qui reste.
- Réglage « Gobelets » (par défaut) ou « Roues », visible quand on joue à boire.
- Le contenu et les échanges ne partent qu'à la TV. Test : `test/gobelets.js`.

## Deux versions, deux adresses
- `/` et `/tv` : La Grande Cordée, sans alcool ni sexe. Rien n'y mentionne l'autre version.
- `/tvinerte` : la version soirée, avec l'alcool, les questions pimentées et CUCU, comme avant.
- Le QR code a la même forme dans les deux. Scores, réglages et parties sont séparés.
- Sur le nouveau site (SITE=famille), `/tvinerte` n'existe pas.

## Questions
- Presque 500 questions de culture générale : Suisse et Valais, géographie, histoire, films et livres, musique, sport, cuisine, sciences, nature. Trois niveaux.
- Aussi : 70 estimations, 54 mots rares, 106 paires pour l'imposteur, 80 défis en 7 secondes, 184 mots à mimer, 52 phrases à finir.
- 193 mots à dessiner, tous simples, dans les deux versions.
- Les questions déjà vues passent en dernier, d'une soirée à l'autre.

## Graphismes
- Nouveaux personnages animés dans les arènes et les duels. Chacun garde sa tête, son chapeau, ses lunettes et ses couleurs.
- Arènes plus claires, caméra plus proche, décors remplis : public, vaches, meules, fleurs, cimetière.
- Les zombies deviennent des squelettes.
- Kart en plein jour, route claire, étincelles bleues, orange puis violettes.
- Les cinq duels en 3D.
- Nouveau logo, couleurs vives partout, images des menus refaites, mini-jeux en relief.

## Manettes
- Kart : gauche, droite, Dérape, objet devant, objet derrière (tomate et châtaigne, ou fendant et bouchon).
- Arènes : deux ou trois boutons selon le jeu (esquive, pousse, saut, fusée, roulade, recharge, frein à main, tir, bouclier, plongeon). Le bouton se grise le temps de sa recharge.
- Au clavier : espace, Maj et Ctrl dans les arènes ; Maj pour déraper et flèche du bas pour lancer derrière au kart.

## Fichiers
`lib/famille.js` et `lib/famille2.js` : questions. `public/humain.js` : les joueurs en 3D. `public/vehicules.js` : véhicules, roues et pilotes. `public/perso.js` : animations, squelettes et modèles. `public/duel3d.js` : duels. `test/famille.js` : vérifie qu'aucun mot d'alcool ou de sexe ne sort dans la version normale.
Modèles 3D : KayKit, de Kay Lousberg (www.kaylousberg.com), licence CC0.
