# V18 · Nuit du Sud

Sur la TV, clique une fois pour démarrer le son. Le bouton ♫ Nuit du Sud dans le salon bascule vers le mix Arcade de la V17. Le navigateur enregistre ton choix sur cet ordinateur. Le haut-parleur règle toujours le volume.

Pour écouter séparément les 64 instrumentaux du nouveau mix, ouvre /musiques sur le serveur local ou sur Render. Le répertoire musical est embarqué et ne nécessite aucun service externe. Les cinq nouveaux thèmes sont Salon, Karts, Classement, Roue et Victoire. Les autres gardent leurs motifs avec un arrangement différent.

La V18 reprend les icônes et les couleurs de la bêta. Le salon conserve les animations. La TV ajuste les textes longs à l’espace disponible. Huit mini-jeux ont été rééquilibrés, de la Fusée au Basket. Les objectifs secrets ont été retirés. Le tournoi et le jeu libre restent disponibles.

# Réveillon 2026 → 2027 · V17

## En deux minutes

1. Décompresse le dossier entier dans un emplacement durable. Installe Node.js 20 ou plus récent sur le PC. Lance « Lancer le jeu.bat » une première fois avec Internet pour préparer les dépendances. Si elles sont déjà dans le dossier parent, elles sont réutilisées.
2. Branche l’ordinateur à la TV, ouvre le salon en plein écran avec F11 et clique une fois pour activer le son. Garde cet onglet ouvert. Chacun scanne le QR et choisit son personnage. Le premier arrivé est le meneur.
3. Ouvre **Tournoi → La grande tournée**. Vérifie les choix, choisis CUCU dans les questions pimentées si le groupe le souhaite, puis lance. Les réglages restent modifiables après le choix du format. Pour laisser du temps aux histoires, désactive l’avance automatique.
4. Après le podium, reviens au salon et choisis **La prolongation** pour un nouveau tournoi court. Le classement général suit les parties du salon. Le score de manche repart à zéro.
5. Dans **Jeu libre**, sélectionne directement un jeu ou un circuit. Avec plusieurs téléphones, tu peux aussi choisir une catégorie ou un niveau caliente pour une courte série. Pour les jeux à 4, les autres parient. Les arènes conviennent à tout le groupe.

## À quoi s’attendre

La grande tournée mélange 16 épreuves physiques ou d’adresse (duels compris) et 20 cartes. Les 36 manches visent environ une heure, pauses et discussions comprises. Il n’y a pas de coupure au bout de 60 minutes. La prolongation dure 12 manches. Les deux raccourcis réinitialisent la sélection de jeux et de catégories, activent l’avance automatique et règlent le plafond sur Chaud. Les questions maison restent prioritaires.

En trois actes, les cartes pimentées commencent à Coquin, passent à Chaud si autorisé et atteignent le niveau sélectionné dans le dernier tiers des questions. Le paquet CUCU et ses gages sont conservés. Les catégories classiques et les cartes maison restent indépendantes. « Combien d’entre nous ? » affiche un total, « Je n’ai jamais » affiche les noms. Le 31 décembre, la TV ouvre le compte à rebours à 23 h 59 selon l’heure de l’ordinateur.

## Réseau local et Render

Pour jouer en local, connecte le PC et les téléphones au même réseau. Fais un essai avec deux téléphones sur le partage de connexion avant la soirée. Si le QR échoue, utilise l’adresse /jouer de la carte Wi-Fi affichée dans la fenêtre du serveur puis saisis le code TV. Certains points d’accès isolent leurs clients. Dans ce cas, utilise un routeur Wi-Fi ou la version web. Évite de changer de réseau en cours de partie.

Pour publier la V17, mets le contenu du dossier à la racine du dépôt GitHub relié à Render. Vérifie que server.js, render.yaml et package-lock.json sont au même niveau. Ne publie pas node_modules. Le projet conserve npm ci et npm start. Vérifie /health puis ouvre /tv et cherche La grande tournée. Le site web et la partie locale sont deux salons distincts, sans transfert de score. Évite un redéploiement en cours de partie.

## Essai conseillé

Depuis la racine du projet avec les dépendances installées, lance `npm test` puis `node test/kart.js 2`. Pour vérifier la fluidité réelle, lance chaque circuit avec quatre téléphones et teste les changements rapides de direction. La définition 3D s’ajuste automatiquement. Une flèche signale une direction d’évitement pour certains obstacles proches. Les tonneaux se traversent sous turbo.

Les instructions historiques suivent. Dans la V17, « Un seul jeu » correspond à « Jeu libre » et « Préparer la partie » à « Tournoi ».

---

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
Chaque jeu a son propre morceau d'arcade, le salon aussi : 64 en tout, refrain, couplet et pont. Pour tous les écouter, ouvre l'adresse du jeu suivie de « /musiques ».
Clique une fois sur l’écran de la TV : les navigateurs bloquent le son avant le premier clic. Le bouton haut-parleur règle le volume (fort, doux, coupé).

## Tournoi ou jeu libre
- Tournoi : plusieurs épreuves à la suite, les maps sont tirées au hasard.
- Jeu libre : un seul jeu, et tu choisis la map (ou « Au hasard »).
- 📺 : ça se joue sur la TV, ton téléphone est la manette. 📱 : ça se joue sur ton téléphone. 🗣️ : ça se joue en vrai, devant tout le monde.

Touche « Jeu libre » sur la TV ou sur le téléphone du meneur, puis choisis le jeu.
- Seul : tu règles le nombre de robots (1 à 9) et leur niveau.
- À plusieurs : vous jouez entre vous, sans robots.
- Soirée complète tout seul : « Tournoi », puis choisis le nombre de robots. Le mode à boire marche aussi avec eux.
- Sans téléphone : « Jouer sur cet ordinateur », sous le QR code. Aux karts : flèches gauche et droite, espace pour lancer l'objet.

## Le jass
Dans « Jeu libre », choisis la durée (une donne, 500, 1000 ou 1500 points), puis « Jass ». On part de 1500 et on enlève ses points : la première équipe à zéro gagne. Dans un tournoi, coche-le : il dure une donne.
- Quatre joueurs, deux contre deux. S'il manque du monde, des robots prennent les chaises vides ; à deux, vous jouez ensemble contre eux. Au-delà de quatre, les autres parient et suivent la table sur leur téléphone.
- Tes cartes sont sur ton téléphone. Glisse une carte sur le tapis pour la jouer, ou touche-la deux fois. Les cartes interdites sont grisées.
- Un verre de fendant est posé à côté des deux joueurs de l'équipe qui mène.
- Les figures viennent d'un vrai jeu de cartes : « English pattern playing cards » de Dmitry Fomin, domaine public (CC0), Wikimedia Commons.
- Règles : le sept de carreau choisit le premier atout, puis on tourne vers la droite. On peut passer à son partenaire. On ne sous-coupe pas, et le bourg n'est jamais obligatoire. Dernier pli 5 points, match 100 points, toutes les couleurs comptent pareil.
- Annonces : trois cartes 20, quatre 50, cinq et plus 100, carré 100, carré de neuf 150, carré de valets 200, stöck 20. Le jeu les annonce tout seul ; on peut les désactiver.

## Les arènes
Treize jeux, deux maps chacun. Avant le départ, la map s'affiche en entier avec un compte à rebours de cinq secondes. Tout le monde joue en même temps sur la TV, dix joueurs au plus ; les autres parient. Le téléphone devient un joystick (pouce gauche) et un bouton (pouce droit). Sur un ordinateur : flèches ou ZQSD, et espace.

## Les karts
La course s'affiche uniquement sur la TV, en 1, 2, 3 ou 4 vues. Deux circuits : la boucle d'automne et la vallée blanche. Les téléphones sont des manettes : gauche, droite, objet.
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
