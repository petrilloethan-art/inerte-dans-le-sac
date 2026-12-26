// Épreuves où ce sont les joueurs qui créent : mots à dessiner, mots à mimer, phrases à finir.
const W = s => s.split(/[·\n]/).map(x => x.trim()).filter(Boolean), L = s => s.trim().split('\n').map(x => x.trim()).filter(Boolean);
exports.dessin = W(`
kebab · gueule de bois · string · videur · tequila · karaoké · suçon · menottes · capote · bikini · tapis roulant · licorne · shot · barbecue · joint
canard en plastique · dentiste · fesses · moustache · camping · raclette · Père Noël · zombie · pirate · sirène · twerk · pole dance · vomi · toilettes sèches · sumo
jacuzzi · tatouage raté · coup de soleil · chicha · manette · boule à facettes · DJ · mariage · divorce · bisou · râteau · strip-tease · moto · télésiège · vache · fondue
Cervin · marmotte · snowboard · trottinette · embouteillage · contrôle de police · prison · avocat · concombre · banane · aubergine · piercing · perruque · talon aiguille
soutien-gorge · caleçon · lit cassé · douche à deux · voisin en colère · chat noir · pigeon · serpent · poulpe · dinosaure · fantôme · vampire · ascenseur · fusée
hamburger · sushi · pizza à l’ananas · bière · champagne · cocktail · bouchon · feu d’artifice · gâteau d’anniversaire · bougie · gage · couronne · clown · casino · poker
réveil · valise perdue · avion en retard · selfie · influenceur · Wi-Fi coupé · batterie vide · mot de passe · casque de réalité virtuelle · robot aspirateur · yoga · muscu · massage
plage nudiste · méduse · château de sable · matelas gonflable · piscine · plongeon raté · accident de vélo · parachute · coup de foudre · cœur brisé · plan à trois · belle-mère`);
exports.mime = W(`
rentrer bourré sans réveiller personne · se faire recaler en boîte · enlever un soutien-gorge d’une main · mettre une capote · twerker · pole dance · vomir discrètement
chercher ses clés · perdre une lentille · marcher en talons · ouvrir une bière avec les dents · faire un kebab · manger un piment · boire un shot de tequila · gueule de bois
draguer au bar · se prendre un râteau · embrasser pour la première fois · demande en mariage · accouchement · changer une couche · passer un contrôle de police · fuir la police
faire un selfie · influenceur beauté · coach de muscu · prof de yoga · massage gênant · épilation à la cire · douche froide · marcher pieds nus sur un Lego
conduire un kart · moto · trottinette · télésiège · tomber à ski · snowboard · surf · natation synchronisée · boxe · sumo · penalty · tennis · bowling · pêche · équitation
zombie · vampire · King Kong · Père Noël · sirène · pirate · cow-boy · robot · astronaute · fantôme · ninja · statue · DJ · chef d’orchestre · chanteur de rap · rockstar
poule · gorille · serpent · flamant rose · kangourou · paresseux · crabe · vache · escargot · chien qui fait pipi · chat qui se lave · poisson rouge
dentiste · coiffeur · barman · videur · pilote d’avion · hôtesse de l’air · chirurgien · mannequin · majordome · serveur débordé · livreur en retard · psy
coincé dans un ascenseur · envie pressante · fou rire à un enterrement · dormir en réunion · éternuer · crampe au lit · moustique la nuit · parler à son ex · mal de mer
monter un meuble · mettre un jean trop petit · sortir d’une piscine sans échelle · tapis roulant trop rapide · panne de réveil · voler un sandwich · danse du ventre · slow collé`);
exports.punch = L(`
Le pire truc à dire juste après avoir couché avec quelqu’un : ___
Mon ex m’a quitté parce que ___
La vraie raison pour laquelle le videur m’a refusé : ___
Le nom d’un cocktail qui raconte ma vie sexuelle : ___
Ce qu’on trouve dans mon historique à 3 h du matin : ___
La pire phrase d’accroche sur Tinder : ___
Ma mère serait morte de honte si elle savait que ___
Le slogan honnête de cette soirée : ___
Ce que je dis à mon boss quand je suis bourré : ___
Le pire cadeau de Saint-Valentin : ___
Le titre de mon sex-tape : ___
Le nouveau sport olympique qu’on mérite : ___
Ce que mon chat pense de ma vie amoureuse : ___
La règle numéro un de ma coloc : ___
Le mot de passe Wi-Fi d’un mec toxique : ___
Ce que le Père Noël a vu chez moi : ___
La pire chose à crier dans un avion : ___
Le message vocal que je regrette le plus : « ___ »
Mon talent caché au lit : ___
Ce qu’il ne faut jamais dire à sa belle-mère : ___
La dernière volonté d’un fêtard : ___
Le vrai prénom du mec bizarre au fond du bar : ___
Ce qui est écrit sur ma tombe : ___
Le pire moment pour péter : ___
Une appli qui me ruinerait en une semaine : ___
Le bruit que fait mon cœur quand mon crush répond : ___
Ce que dirait mon foie s’il pouvait parler : ___
Le pire truc à trouver dans son lit le matin : ___
La phrase qui prouve que quelqu’un est vraiment bourré : ___
Le pire endroit pour un premier date : ___
Ce que je fais quand je dis « je gère » : ___
Le nom de mon futur groupe de rap : ___
Le red flag que j’assume : ___
Ce que le barman pense de nous : ___
L’excuse la plus nulle pour ne pas payer sa tournée : ___
Le pire sujet de conversation pendant l’acte : ___
La vraie signification de « on se tient au courant » : ___
Ce qui se passe vraiment dans les toilettes d’une boîte : ___
Mon plan pour devenir riche sans travailler : ___
La nouvelle position du Kamasutra : « ___ »
Ce que je murmure à l’oreille de mon kebab : ___
Le pire nom pour un enfant : ___
Ce que j’aurais dû dire à mon ex : ___
Une secte dont je serais le chef : ___
La pire chose à faire à un enterrement : ___
Ce que mon téléphone dirait de moi à la police : ___
Le superpouvoir le plus inutile en soirée : ___
Le plat qui résume ma vie : ___
La phrase qui tue toute envie : ___
Le conseil que je ne suis jamais : ___`);
