# #inertedanslesac

La TV affiche le jeu, chacun joue sur son téléphone. Prévu pour une dizaine de personnes, jusqu'à 20.

## Jouer à la maison
1. Double-clique sur « Lancer le jeu.bat ». Il faut Node.js (https://nodejs.org).
2. La page de la TV s'ouvre. Passe-la en plein écran avec F11.
3. Les téléphones doivent être sur le même Wi-Fi. Ils scannent le QR code.
4. Si Windows demande l'accès au réseau, accepte pour les réseaux privés.
5. Le premier arrivé est le meneur : il choisit les jeux depuis son téléphone. Pour changer, touche un personnage sur la TV.

## Le salon
En attendant le départ, chaque téléphone a dix boutons : danses, coups de pied, coups de légume… Le voisin prend le coup.

## Boire
- Choix à deux camps : la minorité boit une gorgée. Je n’ai jamais : ceux qui l’ont fait boivent. Vote : le plus voté boit.
- Autres épreuves : deux roues. Le perdant découvre ce qu’il boit, le gagnant ce qu’il gagne ou offre.
- Après beaucoup de gorgées, le jeu sert de l’eau.
- À la fin, le dernier de la partie reçoit un gage.

## Musique
Chaque jeu a son propre morceau, le salon aussi : 64 en tout. Pour tous les écouter, ouvre l'adresse du jeu suivie de « /musiques ».
Clique une fois sur l’écran de la TV : les navigateurs bloquent le son avant le premier clic. Le bouton haut-parleur règle le volume (fort, doux, coupé).

## Un seul jeu, seul ou à plusieurs
Touche « Un seul jeu » sur la TV ou sur le téléphone du meneur, puis choisis le jeu.
- Seul : tu règles le nombre de robots (1 à 9) et leur niveau.
- À plusieurs : vous jouez entre vous, sans robots.
- Soirée complète tout seul : « Préparer la partie », puis choisis le nombre de robots. Le mode à boire marche aussi avec eux.
- Sans téléphone : « Jouer sur cet ordinateur », sous le QR code. Aux karts : flèches gauche et droite, espace pour lancer l'objet.

## Le jass
Dans « Un seul jeu », choisis la durée (une donne, 500, 1000 ou 1500 points), puis « Jass ». On part de 1500 et on enlève ses points : la première équipe à zéro gagne. Dans une partie complète, coche-le : il dure une donne.
- Quatre joueurs, deux contre deux. S'il manque du monde, des robots prennent les chaises vides ; à deux, vous jouez ensemble contre eux. Au-delà de quatre, les autres parient et suivent la table sur leur téléphone.
- Tes cartes sont sur ton téléphone. Glisse une carte sur le tapis pour la jouer, ou touche-la deux fois. Les cartes interdites sont grisées.
- Un verre de fendant est posé à côté des deux joueurs de l'équipe qui mène.
- Règles : le sept de carreau choisit le premier atout, puis on tourne vers la droite. On peut passer à son partenaire. On ne sous-coupe pas, et le bourg n'est jamais obligatoire. Dernier pli 5 points, match 100 points, toutes les couleurs comptent pareil.
- Annonces : trois cartes 20, quatre 50, cinq et plus 100, carré 100, carré de neuf 150, carré de valets 200, stöck 20. Le jeu les annonce tout seul ; on peut les désactiver.

## Les arènes
Treize jeux où tout le monde joue en même temps sur la TV, dix joueurs au plus ; les autres parient. Le téléphone devient un joystick (pouce gauche) et un bouton (pouce droit). Sur un ordinateur : flèches ou ZQSD, et espace.

## Les karts
La course s'affiche uniquement sur la TV, en 1, 2, 3 ou 4 vues. Les téléphones sont des manettes : gauche, droite, objet.
- Plus de 4 joueurs : 4 courent, les autres parient, puis on tourne.
- Tenir un virage fait déraper : on va plus vite, on gagne jusqu'à 400 points, et un turbo part quand on relâche. Toucher le mur fait perdre les points en cours.
- Objets : abricotine (turbo), williamine (triple turbo), génépi (invincible), fil de raclette (rattrape le joueur de devant), verre de fendant (se lance), bouchon de champagne (poursuit), banane, flaque de bière et menthe à l'eau (ralentissent). Au sol : plaques orange pour accélérer, plaques violettes à éviter.
- La TV calcule la 3D : branche-la sur un ordinateur, pas sur le navigateur intégré d'une télé.
- Si un téléphone se coupe, un robot conduit jusqu'à son retour.

Pour essayer une partie complète : « Ajouter des faux joueurs.bat ».

## Mettre en ligne sur Render (gratuit)
1. Crée un compte sur https://github.com, puis « New repository » : nom « inerte-dans-le-sac », « Private », « Create repository ».
2. Sur la page du dépôt vide, clique sur « uploading an existing file ». Glisse tout le contenu de ce dossier (lib, public, test et les fichiers), sans « node_modules », puis « Commit changes ». Le fichier render.yaml doit être visible à la racine.
3. Crée un compte sur https://render.com avec « GitHub » et autorise l'accès au dépôt.
4. Dans Render : « New », « Blueprint », « Connect » à côté du dépôt, donne un nom, puis « Deploy Blueprint ».
5. Attends « Your service is live ». L'adresse finit par « .onrender.com ».
6. Sur l'ordinateur relié à la TV, ouvre cette adresse : c'est le salon. Les téléphones scannent le QR code (ou ouvrent l'adresse suivie de « /jouer »), en 4G ou en Wi-Fi.

L'offre gratuite s'endort après 15 minutes sans visite et met environ une minute à se réveiller : ouvre la page un peu avant la soirée.
Les parties vivent en mémoire. Si le serveur redémarre, la page de la TV restaure la partie : garde-la ouverte.
Pour une mise à jour : dans GitHub, « Add file », « Upload files », glisse tout le contenu du nouveau dossier (les fichiers du même nom sont remplacés), puis « Commit changes ». Render redéploie tout seul en quelques minutes.

## Modifier les questions
- lib/soiree.js : questions de soirée et gages du dernier
- lib/creatif.js : mots à dessiner, mots à mimer, phrases des punchlines
- lib/pimente.js : questions pimentées, quatre niveaux dont CUCU

## Vérifier après une modification
npm test
