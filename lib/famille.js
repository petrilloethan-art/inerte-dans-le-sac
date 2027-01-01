// Questions de La Grande Cordée. Rien d'autre que ces listes ne sort dans cette version.
// Quiz : niveau|question|bonne réponse|trois mauvaises. Niveau 1 facile, 2 moyen, 3 difficile.
// Uniquement des faits qui ne changent pas avec le temps.
const L = s => s.trim().split('\n').map(x => x.trim()).filter(Boolean), W = s => s.split(/[·\n]/).map(x => x.trim()).filter(Boolean);

exports.suisse = L(`
1|Quelle ville est le chef-lieu du Valais ?|Sion|Sierre|Martigny|Brigue
1|Quelle ville abrite le Palais fédéral ?|Berne|Zurich|Genève|Lausanne
1|Quelle station se trouve au pied du Cervin, côté suisse ?|Zermatt|Verbier|Saas-Fee|Crans-Montana
1|Quel jour fête-t-on la fête nationale suisse ?|Le 1er août|Le 14 juillet|Le 1er juillet|Le 15 août
1|De quelle race sont les vaches des combats de reines ?|Hérens|Simmental|Holstein|Montbéliarde
1|Combien y a-t-il de langues nationales en Suisse ?|4|3|2|5
2|Combien la Suisse compte-t-elle de cantons ?|26|22|24|28
2|Combien d’étoiles y a-t-il sur le drapeau valaisan ?|13|12|10|15
2|Quel est le plus haut sommet de Suisse ?|La pointe Dufour|Le Cervin|Le Dom|La Jungfrau
2|Quel est le plus long glacier des Alpes ?|Le glacier d’Aletsch|Le glacier du Rhône|La Mer de Glace|Le glacier du Gorner
2|Qui a mené la première ascension du Cervin, en 1865 ?|Edward Whymper|Jacques Balmat|Horace Bénédict de Saussure|John Tyndall
2|Dans quelle ville se trouve la Fondation Pierre Gianadda ?|Martigny|Sion|Montreux|Sierre
2|Quelle ville est dominée par les châteaux de Valère et de Tourbillon ?|Sion|Saillon|Sierre|Saint-Maurice
2|Qui est à l’origine de la Croix-Rouge ?|Henry Dunant|Guillaume Henri Dufour|Jean-Jacques Rousseau|Johann Pestalozzi
2|Quel est le canton le plus récent de Suisse ?|Le Jura|Genève|Le Tessin|Le Valais
2|Quel canton suisse est le plus peuplé ?|Zurich|Berne|Vaud|Genève
3|En quelle année le Valais est-il entré dans la Confédération ?|1815|1803|1848|1798
3|En quelle année les Suissesses ont-elles obtenu le droit de vote au niveau fédéral ?|1971|1959|1948|1981
3|Quel canton suisse a la plus grande superficie ?|Les Grisons|Le Valais|Berne|Vaud
3|Quel est le plus haut sommet entièrement situé en Suisse ?|Le Dom|Le Cervin|Le Weisshorn|La pointe Dufour
3|Quel barrage valaisan est le plus haut barrage-poids du monde ?|La Grande Dixence|Mauvoisin|Émosson|Moiry
3|Dans quelle ville se trouve le palais Stockalper ?|Brigue|Viège|Sierre|Loèche
3|En quelle année la Suisse est-elle devenue un État fédéral ?|1848|1815|1291|1874`);

exports.geo = L(`
1|Quel est le plus grand océan du monde ?|Le Pacifique|L’Atlantique|L’océan Indien|L’Arctique
1|Quel pays a la forme d’une botte ?|L’Italie|La Grèce|Le Portugal|La Croatie
1|Quel fleuve traverse Paris ?|La Seine|La Loire|Le Rhône|La Garonne
1|Dans quel pays se trouve le Machu Picchu ?|Le Pérou|Le Mexique|Le Chili|La Bolivie
1|Quel est le plus petit pays du monde ?|Le Vatican|Monaco|Saint-Marin|Le Liechtenstein
1|Reykjavik est la capitale de quel pays ?|L’Islande|La Norvège|La Finlande|L’Irlande
2|Quelle est la capitale de l’Australie ?|Canberra|Sydney|Melbourne|Perth
2|Quelle est la capitale du Canada ?|Ottawa|Toronto|Montréal|Vancouver
2|Quelle est la capitale de la Turquie ?|Ankara|Istanbul|Izmir|Antalya
2|Quelle est la capitale du Maroc ?|Rabat|Casablanca|Marrakech|Fès
2|Quelle est la capitale du Brésil ?|Brasilia|Rio de Janeiro|São Paulo|Salvador
2|Quel détroit sépare l’Espagne du Maroc ?|Gibraltar|Le Bosphore|Messine|Ormuz
2|Quel fleuve traverse Budapest ?|Le Danube|Le Rhin|L’Elbe|La Volga
2|Dans quel pays se trouve le Kilimandjaro ?|La Tanzanie|Le Kenya|L’Éthiopie|L’Ouganda
2|Quelle ville est à cheval sur l’Europe et l’Asie ?|Istanbul|Athènes|Moscou|Le Caire
3|Quelle est la capitale de la Nouvelle-Zélande ?|Wellington|Auckland|Christchurch|Dunedin
3|Quel est le lac le plus profond du monde ?|Le lac Baïkal|Le lac Tanganyika|Le lac Supérieur|Le lac Victoria
3|Les îles Galápagos appartiennent à quel pays ?|L’Équateur|Le Chili|Le Pérou|La Colombie
3|Quelle est la capitale de la Mongolie ?|Oulan-Bator|Bichkek|Tachkent|Katmandou
3|Quel pays est traversé à la fois par l’équateur et le tropique du Capricorne ?|Le Brésil|L’Australie|L’Indonésie|Madagascar
3|En comptant ses territoires d’outre-mer, quel pays a le plus de fuseaux horaires ?|La France|La Russie|Les États-Unis|Le Royaume-Uni
3|Quelle mer borde la ville de Dubrovnik ?|L’Adriatique|La mer Égée|La mer Noire|La mer Tyrrhénienne`);

exports.histoire = L(`
1|En quelle année a commencé la Révolution française ?|1789|1715|1815|1848
1|En quelle année le mur de Berlin est-il tombé ?|1989|1979|1991|1985
1|Qui a marché le premier sur la Lune ?|Neil Armstrong|Buzz Aldrin|Youri Gagarine|Michael Collins
1|En quelle année Christophe Colomb a-t-il atteint l’Amérique ?|1492|1515|1453|1534
1|Quel volcan a détruit Pompéi ?|Le Vésuve|L’Etna|Le Stromboli|Le Santorin
1|Quel peuple a construit le Machu Picchu ?|Les Incas|Les Mayas|Les Aztèques|Les Olmèques
2|En quelle année le Titanic a-t-il coulé ?|1912|1905|1918|1923
2|En quelle année a eu lieu la bataille de Marignan ?|1515|1492|1572|1476
2|Dans quelle ville Jeanne d’Arc a-t-elle été brûlée ?|Rouen|Orléans|Reims|Paris
2|Dans quelle ville le président Kennedy a-t-il été assassiné ?|Dallas|Washington|Chicago|Houston
2|Quel navigateur a lancé la première expédition autour du monde ?|Magellan|Vasco de Gama|James Cook|Jacques Cartier
2|En quelle année Nelson Mandela est-il devenu président de l’Afrique du Sud ?|1994|1990|1988|1999
2|Qui était le premier empereur des Français ?|Napoléon Ier|Charlemagne|Louis XIV|Napoléon III
2|Quel roi de France était surnommé le Roi-Soleil ?|Louis XIV|Louis XVI|François Ier|Henri IV
2|Quelle reine d’Égypte a eu un fils avec Jules César ?|Cléopâtre|Néfertiti|Hatchepsout|Néfertari
3|Qui a déchiffré les hiéroglyphes ?|Champollion|Howard Carter|Schliemann|Mariette
3|Qui a découvert la tombe de Toutânkhamon, en 1922 ?|Howard Carter|Champollion|Arthur Evans|Heinrich Schliemann
3|En quelle année Constantinople est-elle tombée aux mains des Ottomans ?|1453|1492|1354|1529
3|Quel roi a signé l’édit de Nantes ?|Henri IV|Louis XIII|François Ier|Charles IX
3|Combien d’années a duré la guerre de Cent Ans ?|116|100|99|87
3|Qui était le dernier tsar de Russie ?|Nicolas II|Alexandre III|Pierre le Grand|Ivan le Terrible
3|En quelle année César a-t-il été assassiné ?|44 av. J.-C.|52 av. J.-C.|27 av. J.-C.|14 apr. J.-C.`);

exports.ecrans = L(`
1|Quelle espèce de poisson est Nemo ?|Un poisson-clown|Un poisson rouge|Un poisson-chat|Un poisson-perroquet
1|Qui a écrit Harry Potter ?|J. K. Rowling|J. R. R. Tolkien|Roald Dahl|C. S. Lewis
1|Comment s’appelle le père de Simba dans Le Roi lion ?|Mufasa|Scar|Rafiki|Zazu
1|Qui a créé Tintin ?|Hergé|Franquin|Peyo|Uderzo
1|Dans quelle maison de Poudlard se trouve Harry Potter ?|Gryffondor|Serpentard|Poufsouffle|Serdaigle
1|Qui joue Jack Sparrow dans Pirates des Caraïbes ?|Johnny Depp|Orlando Bloom|Brad Pitt|Tom Cruise
2|Qui a réalisé Titanic ?|James Cameron|Steven Spielberg|Ridley Scott|Peter Jackson
2|Qui a réalisé Jurassic Park ?|Steven Spielberg|George Lucas|James Cameron|Tim Burton
2|Quel acteur joue Forrest Gump ?|Tom Hanks|Robin Williams|Kevin Costner|Dustin Hoffman
2|Qui a réalisé Bienvenue chez les Ch’tis ?|Dany Boon|Kad Merad|Gérard Jugnot|Étienne Chatiliez
2|Qui joue aux côtés d’Omar Sy dans Intouchables ?|François Cluzet|Jean Dujardin|Daniel Auteuil|Vincent Cassel
2|Qui joue Amélie Poulain ?|Audrey Tautou|Marion Cotillard|Mélanie Laurent|Julie Gayet
2|Qui a dessiné les premiers albums d’Astérix ?|Albert Uderzo|René Goscinny|Morris|Jean Graton
2|Qui a écrit Les Misérables ?|Victor Hugo|Émile Zola|Honoré de Balzac|Alexandre Dumas
2|Qui a écrit Heidi ?|Johanna Spyri|Astrid Lindgren|La comtesse de Ségur|Selma Lagerlöf
2|Qui a composé la musique de Star Wars ?|John Williams|Hans Zimmer|Ennio Morricone|Danny Elfman
2|Qui a réalisé la trilogie Le Seigneur des anneaux ?|Peter Jackson|Ridley Scott|Chris Columbus|Guillermo del Toro
3|Quel est le premier long métrage d’animation de Disney ?|Blanche-Neige et les Sept Nains|Pinocchio|Bambi|Cendrillon
3|Qui a réalisé Le Dîner de cons ?|Francis Veber|Patrice Leconte|Claude Zidi|Jean-Marie Poiré
3|Près de quelle ville suisse Charlie Chaplin a-t-il fini sa vie ?|Vevey|Lugano|Genève|Lucerne
3|Quel film sorti en 1959 a remporté onze Oscars ?|Ben-Hur|Spartacus|Cléopâtre|Les Dix Commandements
3|Qui a réalisé Psychose ?|Alfred Hitchcock|Orson Welles|Stanley Kubrick|Billy Wilder
3|Qui a écrit L’Étranger ?|Albert Camus|Jean-Paul Sartre|André Malraux|Boris Vian`);

exports.musique = L(`
1|Combien de cordes a une guitare classique ?|6|4|5|8
1|Quel groupe chante Bohemian Rhapsody ?|Queen|Les Beatles|Pink Floyd|Genesis
1|Qui chante Thriller ?|Michael Jackson|Prince|Stevie Wonder|Lionel Richie
1|De quel pays vient ABBA ?|La Suède|La Norvège|Le Danemark|Les Pays-Bas
1|Qui chantait La Vie en rose ?|Édith Piaf|Barbara|Dalida|Juliette Gréco
1|De quel pays venait Bob Marley ?|La Jamaïque|Cuba|Trinité-et-Tobago|Haïti
2|De quelle ville viennent les Beatles ?|Liverpool|Londres|Manchester|Birmingham
2|Qui a composé Les Quatre Saisons ?|Vivaldi|Bach|Mozart|Haendel
2|Quel compositeur est devenu sourd ?|Beethoven|Mozart|Chopin|Schubert
2|Qui a chanté Ne me quitte pas ?|Jacques Brel|Georges Brassens|Léo Ferré|Charles Aznavour
2|Qui chantait Les Champs-Élysées ?|Joe Dassin|Claude François|Michel Sardou|Hugues Aufray
2|Quel groupe a écrit Smoke on the Water après un incendie à Montreux ?|Deep Purple|Led Zeppelin|Black Sabbath|The Who
2|Pour quel pays Céline Dion a-t-elle gagné l’Eurovision ?|La Suisse|Le Canada|La France|Le Luxembourg
2|Combien de cordes a un violon ?|4|5|6|3
2|Quel groupe chante Stairway to Heaven ?|Led Zeppelin|Deep Purple|Pink Floyd|The Rolling Stones
2|De quel instrument jouait Louis Armstrong ?|La trompette|Le saxophone|Le piano|La clarinette
3|Combien de touches a un piano moderne standard ?|88|76|92|64
3|Qui a composé le Boléro ?|Ravel|Debussy|Bizet|Satie
3|Qui a composé l’opéra Carmen ?|Bizet|Verdi|Puccini|Gounod
3|Qui a composé La Flûte enchantée ?|Mozart|Beethoven|Haydn|Rossini
3|En quelle année Céline Dion a-t-elle gagné l’Eurovision ?|1988|1985|1991|1994
3|Qui a composé Le Lac des cygnes ?|Tchaïkovski|Prokofiev|Stravinsky|Rachmaninov`);

exports.sport = L(`
1|Combien de joueurs une équipe de football aligne-t-elle sur le terrain ?|11|10|9|12
1|Combien d’anneaux y a-t-il sur le drapeau olympique ?|5|4|6|7
1|De quel pays vient Usain Bolt ?|La Jamaïque|Les États-Unis|Les Bahamas|Le Kenya
1|Dans quel sport Roger Federer s’est-il illustré ?|Le tennis|Le golf|Le ski|Le football
1|Combien de points vaut un panier marqué de très loin au basket ?|3|2|4|1
2|Quelle est la distance d’un marathon ?|42,195 km|40 km|41,8 km|45 km
2|Quel maillot porte le meilleur grimpeur du Tour de France ?|Blanc à pois rouges|Vert|Jaune|Rose
2|Dans quelle ville se trouve le siège du Comité international olympique ?|Lausanne|Genève|Paris|Athènes
2|Combien de joueurs compte une équipe de rugby à XV ?|15|13|11|14
2|Combien de joueurs une équipe de volley aligne-t-elle sur le terrain ?|6|5|7|8
2|Qui la France a-t-elle battu en finale de la Coupe du monde 1998 ?|Le Brésil|L’Italie|L’Allemagne|Les Pays-Bas
2|Combien de quilles y a-t-il au bowling ?|10|9|12|8
2|Au golf, comment appelle-t-on un trou réussi un coup sous le par ?|Un birdie|Un eagle|Un bogey|Un albatros
2|Combien de joueurs de hockey sur glace sont sur la glace par équipe, gardien compris ?|6|5|7|8
2|Combien vaut le centre exact de la cible aux fléchettes ?|50|25|100|60
3|Quel pays a accueilli la première Coupe du monde de football, en 1930 ?|L’Uruguay|Le Brésil|L’Italie|L’Argentine
3|Quel pays a accueilli la Coupe du monde de football 1954 ?|La Suisse|La Suède|L’Allemagne|La France
3|Quelle station valaisanne a accueilli les Championnats du monde de ski alpin 1987 ?|Crans-Montana|Zermatt|Verbier|Saas-Fee
3|En quelle année Roger Federer a-t-il gagné Roland-Garros ?|2009|2006|2011|2003
3|Combien de titres de champion du monde Michael Schumacher a-t-il remportés ?|7|5|6|8
3|Sur quelle matière se déroulent les combats de lutte suisse ?|De la sciure|Du sable|De l’herbe|Un tapis de mousse
3|Dans quelle ville ont eu lieu les premiers Jeux olympiques modernes ?|Athènes|Paris|Londres|Rome`);

exports.cuisine = L(`
1|Quel est l’ingrédient principal du guacamole ?|L’avocat|Le petit pois|Le concombre|Le poivron vert
1|De quel pays vient la paella ?|L’Espagne|Le Portugal|L’Italie|Le Mexique
1|Avec quoi fait-on les röstis ?|Des pommes de terre|Des carottes|Du maïs|Des courgettes
1|De quel pays vient la feta ?|La Grèce|L’Italie|La Turquie|La Bulgarie
1|Qu’ajoute-t-on à un croque-monsieur pour faire un croque-madame ?|Un œuf|Une tomate|Du bacon|Des champignons
1|Quel fromage utilise-t-on dans le tiramisu ?|Le mascarpone|La ricotta|La mozzarella|Le gorgonzola
2|Avec quoi fait-on le houmous ?|Des pois chiches|Des lentilles|Des fèves|Des haricots blancs
2|Quels fromages met-on dans une fondue moitié-moitié ?|Gruyère et vacherin fribourgeois|Gruyère et emmental|Raclette et appenzeller|Vacherin et tilsit
2|Avec quoi fait-on le tofu ?|Du soja|Du riz|Du lait|Du blé
2|Quelle épice donne sa couleur jaune au risotto à la milanaise ?|Le safran|Le curcuma|Le curry|Le paprika
2|Quel fruit la variété Luizet désigne-t-elle ?|Un abricot|Une poire|Une pomme|Une cerise
2|De quelle plante vient la vanille ?|Une orchidée|Un palmier|Un rosier|Un cactus
2|Quel légume est à la base de la choucroute ?|Le chou|Le navet|L’endive|Le fenouil
2|De quel pays viennent les sushis ?|Le Japon|La Chine|La Corée|La Thaïlande
2|Quelle pâte utilise-t-on pour les éclairs ?|La pâte à choux|La pâte feuilletée|La pâte sablée|La pâte brisée
3|Quel village valaisan est connu pour son safran ?|Mund|Évolène|Saillon|Trient
3|Dans la cuisine valaisanne, qu’est-ce que la cholera ?|Une tourte aux légumes, pommes et fromage|Une soupe aux orties|Une saucisse fumée|Un pain de seigle aux noix
3|Quel légume est à la base du papet vaudois ?|Le poireau|La carotte|Le chou-rave|La betterave
3|Quelle viande utilise-t-on dans la vraie carbonara romaine ?|La joue de porc|Le jambon cru|Le lardon fumé|La pancetta de bœuf
3|De quel animal vient le lait de la vraie mozzarella de Campanie ?|La bufflonne|La brebis|La chèvre|L’ânesse
3|De quelle céréale est fait le pain valaisan AOP ?|Le seigle|L’épeautre|L’orge|L’avoine
3|Quel champignon souterrain cherche-t-on avec un chien ?|La truffe|La morille|Le bolet|La girolle`);

exports.sciences = L(`
1|Quelle planète est la plus proche du Soleil ?|Mercure|Vénus|Mars|La Terre
1|Quelle est la plus grande planète du Système solaire ?|Jupiter|Saturne|Neptune|Uranus
1|Quelle planète surnomme-t-on la planète rouge ?|Mars|Vénus|Jupiter|Mercure
1|Combien de côtés a un hexagone ?|6|5|7|8
1|Quelle est la formule chimique de l’eau ?|H₂O|CO₂|O₂|NaCl
1|Qui a formulé la théorie de la relativité ?|Albert Einstein|Isaac Newton|Galilée|Stephen Hawking
2|Quel gaz est le plus présent dans l’air ?|L’azote|L’oxygène|Le gaz carbonique|L’hydrogène
2|Quel est le symbole chimique de l’or ?|Au|Or|Ag|Go
2|Combien d’os compte un squelette adulte ?|206|186|226|312
2|Quel organe produit l’insuline ?|Le pancréas|Le foie|La rate|L’estomac
2|Quelle est la vitesse approximative de la lumière ?|300 000 km/s|30 000 km/s|3 000 km/s|3 millions de km/s
2|Combien de bits y a-t-il dans un octet ?|8|10|16|4
2|Avec Pierre Curie, qui a découvert le radium ?|Marie Curie|Ernest Rutherford|Henri Becquerel|Irène Joliot-Curie
2|Quel est le plus grand organe du corps humain ?|La peau|Le foie|Les poumons|L’intestin
2|Combien de paires de chromosomes a un être humain ?|23|21|24|46
2|Quel est le symbole chimique du fer ?|Fe|Fr|F|Ir
3|Qui a découvert la pénicilline ?|Alexander Fleming|Louis Pasteur|Robert Koch|Edward Jenner
3|Qui a inventé le Web, au CERN ?|Tim Berners-Lee|Bill Gates|Steve Jobs|Vint Cerf
3|Quel élément chimique a pour symbole K ?|Le potassium|Le krypton|Le calcium|Le phosphore
3|Quel est le seul nombre premier pair ?|2|4|6|0
3|Comment s’appelait la première brebis clonée ?|Dolly|Molly|Daisy|Polly
3|Quel est le pH d’une eau pure à 25 °C ?|7|5|0|10
3|Quelle est l’unité de la force ?|Le newton|Le joule|Le watt|Le pascal`);

exports.nature = L(`
1|Quel est le plus grand animal du monde ?|La baleine bleue|L’éléphant d’Afrique|Le requin-baleine|Le cachalot
1|Combien de pattes a une araignée ?|8|6|10|12
1|Quel est l’animal terrestre le plus rapide ?|Le guépard|Le lion|L’antilope|Le lévrier
1|Comment s’appelle la femelle du cerf ?|La biche|La chevrette|La laie|La hase
1|Comment s’appelle le petit du sanglier ?|Le marcassin|Le faon|Le lapereau|Le chevreau
1|Quel est le plus grand oiseau du monde ?|L’autruche|L’émeu|Le condor|L’albatros
2|Quel conifère des Alpes perd ses aiguilles en hiver ?|Le mélèze|L’épicéa|L’arolle|Le sapin blanc
2|Combien de bosses a un chameau de Bactriane ?|2|1|3|Aucune
2|De quel arbre le koala mange-t-il les feuilles ?|L’eucalyptus|Le bambou|L’acacia|Le baobab
2|Quel est le seul mammifère capable de voler vraiment ?|La chauve-souris|L’écureuil volant|Le galago|Le lémur
2|Quel animal des Alpes siffle pour avertir du danger ?|La marmotte|Le bouquetin|Le renard|Le lièvre variable
2|Sur quel continent ne trouve-t-on aucun ours polaire ?|L’Antarctique|L’Amérique|L’Europe|L’Asie
2|Comment appelle-t-on le cri du hibou ?|Le hululement|Le croassement|Le glapissement|Le pépiement
2|Que devient une chenille ?|Un papillon|Une libellule|Un scarabée|Une abeille
2|Comment s’appelle la femelle du sanglier ?|La laie|La truie|La biche|La louve
2|Quel animal construit des barrages ?|Le castor|La loutre|Le ragondin|Le blaireau
3|Combien de cœurs a une pieuvre ?|3|1|2|8
3|Quel grand rapace mange surtout des os et a été réintroduit dans les Alpes ?|Le gypaète barbu|L’aigle royal|Le milan royal|La buse variable
3|Quel mammifère pond des œufs ?|L’ornithorynque|Le tatou|Le pangolin|Le wombat
3|Quel arbre détient le record de hauteur ?|Le séquoia|Le baobab|Le cèdre|Le chêne
3|Quel animal blatère ?|Le chameau|Le bélier|L’éléphant|Le canard
3|Comment s’appelle la femelle du lièvre ?|La hase|La lapine|La laie|La chevrette
3|Quel animal a des empreintes digitales presque identiques aux nôtres ?|Le koala|Le raton laveur|Le panda|La loutre`);

// question|réponse|unité (rien = une année ou un simple nombre)
exports.estime = L(`
Quelle est l’altitude du Cervin ?|4478|m
Quelle est l’altitude de la pointe Dufour ?|4634|m
Quelle est l’altitude officielle de l’Everest, depuis 2020 ?|8849|m
Quelle est la hauteur du barrage de la Grande Dixence ?|285|m
Quelle est la profondeur maximale du lac Léman ?|310|m
Quelle est la superficie de la Suisse ?|41285|km²
Quelle est la superficie du Valais ?|5224|km²
Quelle est la longueur du Rhône ?|812|km
Quelle est la longueur du tunnel de base du Saint-Gothard ?|57|km
Quelle est la distance moyenne entre la Terre et la Lune ?|384400|km
Quelle est la hauteur de la tour Burj Khalifa, à Dubaï ?|828|m
Quelle hauteur fait la statue de la Liberté, socle compris ?|93|m
Combien y a-t-il de cases sur un échiquier ?|64|cases
Combien y a-t-il de cartes dans un jeu de jass ?|36|cartes
Combien de marches mènent au sommet de la tour Eiffel ?|1665|marches
Combien de secondes y a-t-il dans une journée ?|86400|secondes
Combien de jours dure une année sur Mars ?|687|jours
Combien de jours Mercure met-elle pour faire le tour du Soleil ?|88|jours
Combien de mois dure la grossesse d’une éléphante ?|22|mois
Combien de dents a un adulte, dents de sagesse comprises ?|32|dents
À quelle température est le zéro absolu, en degrés sous zéro ?|273|°C
À quelle vitesse se déplace le son dans l’air, par seconde ?|340|m
Combien d’albums compte la série Les Aventures de Tintin ?|24|albums
Combien de films compte la saga Harry Potter ?|8|films
Quelle est la longueur d’une piscine olympique ?|50|m
En quelle année est sorti le premier iPhone ?|2007|
En quelle année la Suisse a-t-elle rejoint l’ONU ?|2002|
En quelle année Mozart est-il né ?|1756|
En quelle année Napoléon est-il devenu empereur ?|1804|
En quelle année ont eu lieu les premiers Jeux olympiques modernes ?|1896|
En quelle année la tour Eiffel a-t-elle été inaugurée ?|1889|
En quelle année Youri Gagarine est-il allé dans l’espace ?|1961|
En quelle année a été fondée la Croix-Rouge ?|1863|
En quelle année le Cervin a-t-il été gravi pour la première fois ?|1865|
En quelle année est mort Louis XIV ?|1715|
En quelle année Léonard de Vinci est-il né ?|1452|`);

// Des mots rares mais vrais : question|vraie définition|deux leurres
exports.bluff = L(`
Que veut dire « pogonotrophie » ?|L’art de se laisser pousser la barbe|L’élevage des hérissons|La culture sous serre
Que veut dire « borborygme » ?|Un gargouillis du ventre|Un marécage breton|Un discours trop long
Qu’est-ce qu’un tyrosémiophile ?|Un collectionneur d’étiquettes de fromage|Un amateur de volcans|Un spécialiste des langues mortes
Que veut dire « vexillologie » ?|L’étude des drapeaux|L’étude des colères|L’étude des voiliers
Qu’est-ce que la glabelle ?|L’espace entre les sourcils|Une petite cloche d’église|Un gâteau alsacien
Qu’est-ce que la lunule ?|La partie blanche à la base de l’ongle|Une lampe de mineur|Une danse du Sud
Qu’est-ce que le philtrum ?|Le creux entre le nez et la lèvre|Un filtre à café ancien|Un arbre d’Australie
Qu’est-ce qu’une esperluette ?|Le signe &|Une petite perle|Un filet à papillons
Qu’est-ce qu’un ferret ?|L’embout d’un lacet|Un petit fromage de chèvre|Un clou de charpentier
Que veut dire « pétrichor » ?|L’odeur de la terre sèche après la pluie|Un chant de bergers|Une roche volcanique
Que veut dire « somniloquie » ?|Le fait de parler en dormant|Un discours ennuyeux|Une maladie des moutons
Que veut dire « triskaïdékaphobie » ?|La peur du nombre treize|La peur des escaliers|La peur des trains
Que veut dire « coulrophobie » ?|La peur des clowns|La peur de la couleur rouge|La peur des courants d’air
Que veut dire « sternutation » ?|L’action d’éternuer|L’action de polir un bijou|Une note d’orgue
Qu’est-ce qu’un ailurophile ?|Quelqu’un qui aime les chats|Quelqu’un qui aime l’ail|Un pilote de planeur
Qu’est-ce qu’un mirliton ?|Un petit instrument à membrane|Un soldat débutant|Un chapeau de paille
Que veut dire « matutinal » ?|Qui se lève tôt|Qui vient de la mer|Qui est têtu
Que veut dire « vulpin » ?|Qui a rapport au renard|Qui pousse dans le sable|Qui coûte cher
Que veut dire « acouphène » ?|Un sifflement dans l’oreille|Un parfum très fort|Une plante aquatique
Qu’est-ce qu’un campanologue ?|Un spécialiste des cloches|Un spécialiste des campings|Un spécialiste des champignons
Que veut dire « procrastiner » ?|Remettre au lendemain|Parler trop vite|Ranger par couleur
Que veut dire « sérendipité » ?|Le fait de trouver par hasard ce qu’on ne cherchait pas|Le calme avant l’orage|La fidélité d’un animal
Que veut dire « nyctalope » ?|Qui voit dans la pénombre|Qui dort debout|Qui craint le froid
Que veut dire « galimatias » ?|Un discours confus|Un ragoût de montagne|Une fête de village`);

// mot du groupe|mot de l'imposteur
exports.imposteur = L(`
Raclette|Fondue
Cervin|Mont-Blanc
Ski|Snowboard
Marmotte|Écureuil
Train|Tram
Lac|Mer
Pizza|Quiche
Chocolat|Caramel
Chien|Loup
Piano|Orgue
Guitare|Violon
Football|Rugby
Tennis|Badminton
Avion|Hélicoptère
Hôtel|Camping
Montre|Réveil
Cinéma|Théâtre
Livre|Magazine
Neige|Glace
Parapluie|Parasol
Canapé|Lit
Vélo|Trottinette
Pharmacie|Hôpital
Plage|Piscine
Abricot|Pêche
Fraise|Framboise
Fromage|Yogourt
Soleil|Lune
Couteau|Ciseaux
Téléphérique|Télésiège
Chapeau|Casquette
Lunettes|Jumelles
Sapin|Mélèze
Château|Église
Barbecue|Four
Café|Thé
Puzzle|Mots croisés
Jass|Poker
Vache|Chèvre
Pompier|Policier
Facteur|Livreur
Roi|Président
Tunnel|Pont
Volcan|Montagne
Requin|Dauphin
Astronaute|Pilote`);

exports.sept = L(`
Cite trois stations de ski valaisannes.
Cite trois fromages suisses.
Cite trois cantons qui ne parlent pas français.
Cite trois pays qui commencent par la lettre B.
Cite trois chanteurs français.
Cite trois films de Louis de Funès.
Cite trois planètes autres que la Terre.
Cite trois instruments à vent.
Cite trois animaux qui pondent des œufs.
Cite trois capitales d’Amérique du Sud.
Cite trois joueurs de tennis.
Cite trois sortes de pâtes.
Cite trois personnages de Tintin.
Cite trois métiers qui se font dehors.
Cite trois objets qu’on trouve dans un sac de randonnée.
Cite trois lacs suisses.
Cite trois fleurs jaunes.
Cite trois marques de voitures japonaises.
Cite trois peintres célèbres.
Cite trois légumes verts.
Cite trois sports avec une balle.
Cite trois desserts italiens.
Cite trois mots qui riment avec montagne.
Cite trois choses qu’on perd tout le temps.
Cite trois films avec des animaux.
Cite trois épices.
Cite trois rois de France.
Cite trois oiseaux des Alpes.
Cite trois pays d’Afrique.
Cite trois choses qui piquent.`);

exports.mime = W(`
chercher ses clés · perdre une lentille · marcher en talons · faire un selfie · yoga · douche froide · marcher sur un Lego · conduire un kart · moto · trottinette
télésiège · tomber à ski · snowboard · surf · natation synchronisée · boxe · sumo · penalty · tennis · bowling · pêche · équitation · escalade · saut en parachute
zombie · vampire · King Kong · Père Noël · sirène · pirate · cow-boy · robot · astronaute · fantôme · ninja · statue · DJ · chef d’orchestre · chanteur de rap · rockstar
poule · gorille · serpent · flamant rose · kangourou · paresseux · crabe · vache · escargot · chat qui se lave · poisson rouge · marmotte · pingouin
dentiste · coiffeur · pilote d’avion · hôtesse de l’air · chirurgien · mannequin · majordome · serveur débordé · livreur en retard · professeur · arbitre de foot
coincé dans un ascenseur · dormir en réunion · éternuer · moustique la nuit · mal de mer · monter un meuble · mettre un pantalon trop petit · sortir d’une piscine sans échelle
tapis roulant trop rapide · panne de réveil · manger une raclette · traire une vache · changer une roue · porter un piano · plier un drap-housse · tondre la pelouse
passer la sécurité à l’aéroport · parler au téléphone sans réseau · manger un piment · demande en mariage · ouvrir un cadeau décevant · faire ses valises · parapluie dans le vent`);
exports.punch = L(`
Le pire cadeau à recevoir à Noël : ___
Le nouveau sport olympique qu’on mérite : ___
Ce que mon chat pense de moi : ___
Ce que le Père Noël a vu chez moi : ___
La pire chose à crier dans un avion : ___
Ce que je fais quand je dis « je gère » : ___
Le nom de mon futur groupe de rock : ___
Mon plan pour devenir riche sans travailler : ___
Le superpouvoir le plus inutile : ___
Le plat qui résume ma vie : ___
Le conseil que je ne suis jamais : ___
La phrase qu’on entend à chaque repas de famille : ___
Le titre de mon autobiographie : ___
Ce que pense vraiment une vache quand passe un train : ___
La pire excuse pour arriver en retard : ___
Ce que dirait le Cervin s’il pouvait parler : ___
La règle secrète de toute raclette réussie : ___
Le slogan honnête de notre famille : ___
La nouvelle émission de télé que personne ne demande : ___
Ce que mon téléphone pense de moi : ___
Le pire nom pour un restaurant : ___
L’invention dont le monde n’a pas besoin : ___
La phrase à ne jamais dire à un moniteur de ski : ___
Ce qui se cache vraiment au fond du lac Léman : ___
Le dernier mot du perdant au jass : ___
La pire idée de randonnée : ___
Ce que font les marmottes tout l’hiver : ___
Le message laissé par le premier homme sur Mars : ___`);

// Petits gages du dernier
exports.gages = L(`
Fais un discours de remerciement pour ta défaite, avec des larmes.
Chante le refrain choisi par le groupe.
Parle avec l’accent choisi par le gagnant pendant dix minutes.
Fais un compliment sincère à chaque personne.
Fais la statue pendant une minute, le groupe choisit la pose.
Imite quelqu’un de la pièce. Les autres devinent qui.
Danse au milieu du salon, sans musique, pendant trente secondes.
Débarrasse la table, avec le sourire.
Fais une déclaration d’amour au frigo.
Raconte ton pire souvenir de vacances. En entier.
Appelle le gagnant « mon guide » jusqu’à la fin de la partie.
Imite la marmotte, puis la vache, puis le moniteur de ski.
Récite l’alphabet à l’envers, sans tricher.
Sers à tout le monde quelque chose à grignoter.
Présente la météo de demain comme à la télé.
Commente la prochaine épreuve comme un journaliste sportif.`);

// La suite des listes est dans famille2.js
for (const [k, l] of Object.entries(require('./famille2'))) exports[k] = [...new Set([...(exports[k] || []), ...l])];
