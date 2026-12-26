# Du dossier Beta - Ethan à Nuit du Sud

## V17 · Réveillon

La comparaison avec la bêta 16 porte sur 15 fichiers. Les bots, le jass, les animations du salon, les deux cartes du kart, les quatre niveaux pimentés dont CUCU, le compte à rebours et le fonctionnement local et Render existaient déjà.

- **public/common.js** — Deux raccourcis dans Tournoi. La grande tournée règle 36 manches, la prolongation 12. Les deux choisissent Chaud, l’avance automatique et un mélange de jeux hors jass, duels et neuf catégories. Les questions maison ont priorité. L’écran de préparation permet ensuite de régler le plafond, y compris CUCU. Jeu libre donne accès aux catégories et aux quatre niveaux pimentés entre humains.
- **server.js** — Tirage progressif en trois lots de questions. Coquin, puis Chaud au maximum, puis le plafond choisi. Le réglage concerne le paquet caliente. Les catégories classiques restent indépendantes. Ajout de séries libres de 3 à 5 cartes, de leur restauration et de l’affichage des adresses IPv4 au démarrage local. Attribution de missions individuelles en V17 seulement.
- **lib/content.js** — Option de tirage dans un niveau précis.
- **lib/party.js** — En jeu libre, la série CUCU donne accès à ses gages dédiés.
- **lib/pimente.js** — 12 cartes « Je n’ai jamais », trois cartes « Combien d’entre nous ? » consacrées à CUCU et aux souvenirs du groupe.
- **lib/soiree.js** — Huit nouvelles cartes Nouvel An.
- **public/circuit.js** — Placement de slaloms de tonneaux et de ralentisseurs dans les portions dégagées des deux pistes, en évitant les réceptions de saut.
- **public/kart3d.js** — Ajustement automatique de la définition dans les deux sens, mini-cartes actualisées moins souvent à plusieurs, alertes de trajectoire et animation de rang sans recalcul forcé de la mise en page.
- **public/race.js** — Direction légèrement plus réactive au braquage et au retour au centre.
- **public/play.js** — Affichage des missions au classement et à la fin, retiré en V18.
- **public/style.css et public/tv.js** — Salon façon forfait valaisan, palette, menus, classement et titres des trois actes.
- **LISEZ-MOI.md, package.json et package-lock.json** — Guide de lancement et numéros de version.

## V18 · Nuit du Sud

- **public/music.js** — Nouveau mix par défaut. Cinq thèmes originaux pour le salon, le kart, le classement, la roue et la victoire. Réarrangement des 59 autres thèmes. Quatre ambiances rythmiques, nouveaux timbres, basses, percussions et décalages rythmiques. Les questions ont moins de notes et un volume réduit. Aucune parole ni piste externe. Les 64 versions Arcade restent dans le moteur.
- **public/musiques.html et public/tv.js** — Écoute du nouveau mix dans /musiques. Dans le salon, le bouton de musique alterne entre Nuit du Sud et Arcade. Le navigateur retient le choix. Le réglage du haut-parleur reste indépendant.
- **server.js et public/play.js** — Suppression de l’attribution, de la sauvegarde, de la transmission et de l’affichage des missions.
- **public/common.js, public/style.css et public/tv.js** — Retour au visuel du salon, aux couleurs et aux styles d’icônes de la bêta. Les fichiers du logo et des personnages n’avaient pas changé. Les quatre boutons caliente de Jeu libre utilisent des pictogrammes à la place de numéros. Les titres des actes sont conservés. Les questions et réponses peuvent tenir sur plusieurs lignes. La TV adapte les textes longs à la hauteur disponible et autorise le défilement en dernier recours.
- **public/minis.js** — Largeur limitée pour les messages, scores et indications de classement. Le jeu conserve ses proportions sur les téléphones courts ou larges. Des marges peuvent donc apparaître.
- **Guide et manifestes** — Mise à jour vers 18.0.0. Aucune dépendance de jeu ajoutée.

### Réglage des huit jeux

| Jeu | Modification |
| --- | --- |
| Dino | Obstacles plus rapprochés et davantage d’oiseaux en fin de course. Collisions plus tolérantes et saut anticipé mémorisé un peu plus longtemps. |
| Fusée | Portes élargies, déplacements verticaux moins brutaux, premières portes mobiles plus tardives. |
| Serpent | Départ ralenti, rochers tous les quatre fruits, correction des directions répétées qui pouvaient bloquer la commande suivante. |
| La tour | Départ ralenti, vitesse plafonnée et alignement parfait plus tolérant sur les premiers étages. |
| Basket | Premiers paniers plus permissifs et déplacement du panier plus progressif. |
| Mémoire | Séquence plus lente au début, vitesse maximale réduite. |
| Calcul éclair | Petits nombres et tables simples au départ. Les opérations à trois nombres arrivent plus tard. |
| Marche droit | Moins de vent au départ, rafales plus fortes après 14 secondes. |

Les niveaux des robots restent disponibles. Ces réglages s’appliquent à tous les joueurs d’une même épreuve. L’équilibrage des autres jeux et la rotation des pilotes en jeu libre restent ceux de la V17.

### Avant la soirée

Faire une courte partie sur la TV et le réseau prévus, tester la lisibilité à distance et la course à quatre téléphones. Pour répartir les pilotes, sélectionner uniquement le kart dans Tournoi, décocher les duels et choisir plusieurs manches. En jeu libre, le compteur des participations est réinitialisé à chaque nouvelle partie.
