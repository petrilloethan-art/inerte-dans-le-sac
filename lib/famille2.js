// Suite des questions de La Grande Cordée, mêmes règles que famille.js : niveau|question|bonne réponse|trois mauvaises.
const L = s => s.trim().split('\n').map(x => x.trim()).filter(Boolean), W = s => s.split(/[·\n]/).map(x => x.trim()).filter(Boolean);

exports.suisse = L(`
1|Dans quelle ville se trouve le Jet d’eau ?|Genève|Lausanne|Zurich|Neuchâtel
1|Quel héros suisse a tiré sur une pomme posée sur la tête de son fils ?|Guillaume Tell|Arnold Winkelried|Nicolas de Flue|Farinet
1|Quelle est la langue la plus parlée en Suisse ?|L’allemand|Le français|L’italien|Le romanche
1|Quel animal figure sur les armoiries de Berne ?|Un ours|Un lion|Un aigle|Un taureau
1|Quelle forme a le drapeau suisse ?|Carrée|Rectangulaire|Triangulaire|Ronde
2|Quelle langue latine parle-t-on dans une partie des Grisons ?|Le romanche|L’occitan|Le ladin|Le frioulan
2|Quel célèbre faux-monnayeur s’est caché à Saillon ?|Farinet|Mandrin|Cartouche|Stockalper
2|Quelle ville suisse est connue pour ses trois jours de carnaval qui commencent à 4 h du matin ?|Bâle|Lucerne|Bellinzone|Soleure
2|Quel festival de musique fondé en 1967 se tient au bord du Léman ?|Le Montreux Jazz|Le Paléo|Sion sous les étoiles|Le Caribana
2|Dans quelle ville se trouve le Kapellbrücke, un pont de bois couvert ?|Lucerne|Berne|Bâle|Thoune
2|Quel est le chef-lieu du canton du Tessin ?|Bellinzone|Lugano|Locarno|Mendrisio
2|Quel tunnel routier relie Bourg-Saint-Pierre à l’Italie ?|Le Grand-Saint-Bernard|Le Mont-Blanc|Le Simplon|Le Fréjus
2|Quels chiens sont liés à l’hospice du Grand-Saint-Bernard ?|Les saint-bernards|Les bergers allemands|Les terre-neuve|Les huskys
2|Quel train relie Zermatt à Saint-Moritz ?|Le Glacier Express|Le Bernina Express|Le Train du chocolat|Le MOB
2|Dans quel canton se trouve le château de Chillon ?|Vaud|Valais|Genève|Fribourg
2|Quelle rivière traverse la ville de Berne ?|L’Aar|La Limmat|La Reuss|La Sarine
2|Quelle vallée valaisanne mène à Zermatt ?|Le Mattertal|Le Lötschental|Le val d’Anniviers|La vallée de Conches
2|Comment s’appellent les masques de carnaval effrayants du Lötschental ?|Les Tschäggättä|Les Empaillés|Les Gilles|Les Silvesterkläuse
3|Quelle ville est le chef-lieu du canton d’Uri ?|Altdorf|Schwytz|Stans|Sarnen
3|Quel est le plus petit canton suisse par sa superficie ?|Bâle-Ville|Zoug|Genève|Appenzell Rhodes-Intérieures
3|Quel architecte suisse a dessiné la Villa Savoye ?|Le Corbusier|Mario Botta|Peter Zumthor|Max Bill
3|Quel artiste suisse est connu pour ses machines animées ?|Jean Tinguely|Alberto Giacometti|Paul Klee|Ferdinand Hodler
3|Quel sculpteur suisse a créé L’Homme qui marche ?|Alberto Giacometti|Jean Tinguely|Max Bill|Hans Erni
3|Quel général commandait l’armée suisse pendant la Seconde Guerre mondiale ?|Henri Guisan|Ulrich Wille|Guillaume Henri Dufour|Hans Herzog
3|Quel glacier a donné naissance au Rhône ?|Le glacier du Rhône|Le glacier d’Aletsch|Le glacier de Fiesch|Le glacier du Trient
3|Quel col relie Brigue à Domodossola ?|Le Simplon|Le Nufenen|La Furka|Le Grimsel
3|Quelle abbaye valaisanne, fondée en 515, est toujours habitée ?|Saint-Maurice|Géronde|Einsiedeln|Saint-Gall`);

exports.geo = L(`
1|Quelle est la capitale de l’Espagne ?|Madrid|Barcelone|Séville|Valence
1|Quelle est la capitale du Japon ?|Tokyo|Kyoto|Osaka|Hiroshima
1|Sur quel continent se trouve l’Égypte ?|L’Afrique|L’Asie|L’Europe|L’Océanie
1|Quel est le plus grand pays du monde ?|La Russie|Le Canada|La Chine|Les États-Unis
1|Dans quelle ville se trouve le Colisée ?|Rome|Athènes|Florence|Naples
1|Quel pays a une feuille d’érable sur son drapeau ?|Le Canada|Le Liban|L’Australie|La Norvège
1|Quel est le plus haut sommet du monde ?|L’Everest|Le K2|Le Mont-Blanc|Le Kilimandjaro
1|Quelle est la capitale du Portugal ?|Lisbonne|Porto|Faro|Coimbra
2|Quel arbre figure sur le drapeau du Liban ?|Un cèdre|Un palmier|Un olivier|Un pin
2|Quelle est la capitale de l’Autriche ?|Vienne|Salzbourg|Innsbruck|Graz
2|Quelle est la capitale du Danemark ?|Copenhague|Oslo|Stockholm|Aarhus
2|Quelle est la capitale de la Hongrie ?|Budapest|Bucarest|Prague|Bratislava
2|Quelle est la capitale de la Roumanie ?|Bucarest|Budapest|Sofia|Belgrade
2|Quelle est la capitale de l’Argentine ?|Buenos Aires|Montevideo|Santiago|Córdoba
2|Quelle est la capitale du Chili ?|Santiago|Valparaíso|Lima|La Paz
2|Dans quel pays se trouve le temple d’Angkor Vat ?|Le Cambodge|Le Vietnam|La Thaïlande|Le Laos
2|Dans quel pays se trouve la cité de Pétra ?|La Jordanie|L’Égypte|La Syrie|L’Irak
2|Dans quel pays se trouve le Taj Mahal ?|L’Inde|Le Pakistan|Le Népal|L’Iran
2|Quel canal relie la mer Rouge à la Méditerranée ?|Le canal de Suez|Le canal de Panama|Le canal de Corinthe|Le canal de Kiel
2|Quelle île est coupée en deux entre Haïti et la République dominicaine ?|Hispaniola|Cuba|La Jamaïque|Porto Rico
2|Quelle est la plus grande île du monde ?|Le Groenland|Madagascar|Bornéo|L’Islande
2|Quel pays a pour capitale Helsinki ?|La Finlande|L’Estonie|La Suède|La Lettonie
2|Dans quel océan se trouvent les Maldives ?|L’océan Indien|L’Atlantique|Le Pacifique|L’Arctique
2|Quelle chaîne de montagnes sépare la France de l’Espagne ?|Les Pyrénées|Les Alpes|Le Jura|Les Carpates
3|Quelle est la capitale de la Slovénie ?|Ljubljana|Bratislava|Zagreb|Skopje
3|Quelle est la capitale du Vietnam ?|Hanoï|Hô Chi Minh-Ville|Da Nang|Hué
3|Quelle est la capitale de l’Afrique du Sud où siège le Parlement ?|Le Cap|Pretoria|Bloemfontein|Johannesburg
3|Quelle est la capitale de l’Éthiopie ?|Addis-Abeba|Asmara|Nairobi|Khartoum
3|Quelle est la capitale de la Bulgarie ?|Sofia|Varna|Bucarest|Skopje
3|Dans quel pays se trouve la ville de Tombouctou ?|Le Mali|Le Niger|Le Tchad|Le Maroc
3|Quel pays entoure complètement le Lesotho ?|L’Afrique du Sud|Le Botswana|Le Mozambique|La Namibie
3|Quel fleuve forme les chutes Victoria ?|Le Zambèze|Le Congo|Le Nil|Le Limpopo
3|Quelle est la capitale de l’Uruguay ?|Montevideo|Asunción|Buenos Aires|Sucre
3|Quel est le plus long fleuve d’Europe ?|La Volga|Le Danube|Le Rhin|Le Dniepr
3|Quel détroit sépare la Russie de l’Alaska ?|Le détroit de Béring|Le détroit de Magellan|Le détroit de Cook|Le détroit de Davis`);

exports.histoire = L(`
1|Dans quel pays se trouvent les pyramides de Gizeh ?|L’Égypte|Le Soudan|Le Mexique|L’Irak
1|Quelle guerre a duré de 1914 à 1918 ?|La Première Guerre mondiale|La Seconde Guerre mondiale|La guerre de Crimée|La guerre de Sécession
1|Quel peuple avait des gladiateurs ?|Les Romains|Les Vikings|Les Gaulois|Les Incas
1|Quel peuple naviguait en drakkar ?|Les Vikings|Les Phéniciens|Les Romains|Les Perses
1|Quel chef gaulois a affronté César à Alésia ?|Vercingétorix|Clovis|Astérix|Brennus
1|Qui a peint La Joconde ?|Léonard de Vinci|Michel-Ange|Raphaël|Botticelli
2|Quel bâtiment parisien a été pris le 14 juillet 1789 ?|La Bastille|Le Louvre|Les Tuileries|La Conciergerie
2|Sur quelle île Napoléon est-il mort ?|Sainte-Hélène|L’île d’Elbe|La Corse|Malte
2|Dans quelle bataille de 1815 Napoléon a-t-il été définitivement battu ?|Waterloo|Austerlitz|Trafalgar|Leipzig
2|Qui a peint le plafond de la chapelle Sixtine ?|Michel-Ange|Léonard de Vinci|Raphaël|Le Caravage
2|Quel président américain a aboli l’esclavage ?|Abraham Lincoln|George Washington|Thomas Jefferson|Theodore Roosevelt
2|Qui était le premier président des États-Unis ?|George Washington|Thomas Jefferson|Benjamin Franklin|John Adams
2|Quel pays a offert la statue de la Liberté aux États-Unis ?|La France|Le Royaume-Uni|L’Italie|Les Pays-Bas
2|Qui a prononcé le discours « I have a dream » ?|Martin Luther King|Malcolm X|Nelson Mandela|Barack Obama
2|Qui a été le premier homme dans l’espace ?|Youri Gagarine|Neil Armstrong|Alan Shepard|John Glenn
2|Quelle épidémie a ravagé l’Europe vers 1348 ?|La peste noire|La grippe espagnole|La variole|Le typhus
2|Quel inventeur est lié à l’imprimerie à caractères mobiles en Europe ?|Gutenberg|Galilée|Papin|Luther
2|En quelle année a eu lieu le débarquement de Normandie ?|1944|1942|1945|1940
2|Quelle reine a été guillotinée en 1793 ?|Marie-Antoinette|Catherine de Médicis|Anne d’Autriche|Marie Stuart
2|Quel empereur a été couronné à Rome en l’an 800 ?|Charlemagne|Otton Ier|Clovis|Justinien
3|En quelle année l’homme a-t-il marché sur la Lune pour la première fois ?|1969|1965|1972|1961
3|Quelle femme a été la première dans l’espace, en 1963 ?|Valentina Terechkova|Sally Ride|Svetlana Savitskaïa|Claudie Haigneré
3|Quel roi d’Angleterre a eu six épouses ?|Henri VIII|Henri V|Richard III|Charles Ier
3|En quelle année l’Empire romain d’Occident s’est-il effondré ?|476|410|395|529
3|Quel traité de 1957 a créé la Communauté économique européenne ?|Le traité de Rome|Le traité de Maastricht|Le traité de Versailles|Le traité de Lisbonne
3|Quel général carthaginois a traversé les Alpes avec des éléphants ?|Hannibal|Hamilcar|Scipion|Pyrrhus
3|Dans quelle ville l’archiduc François-Ferdinand a-t-il été assassiné ?|Sarajevo|Vienne|Belgrade|Budapest
3|Qui était le premier roi baptisé des Francs ?|Clovis|Childéric|Pépin le Bref|Dagobert
3|Quelle civilisation a inventé l’écriture cunéiforme ?|Les Sumériens|Les Égyptiens|Les Phéniciens|Les Grecs
3|En quelle année le canal de Suez a-t-il été inauguré ?|1869|1848|1889|1914`);

exports.ecrans = L(`
1|Quel est le nom du cow-boy dans Toy Story ?|Woody|Buzz|Rex|Andy
1|De quelle couleur sont les Schtroumpfs ?|Bleus|Verts|Jaunes|Rouges
1|Comment s’appelle le chien de Tintin ?|Milou|Idéfix|Rantanplan|Pif
1|Comment s’appelle le chien d’Obélix ?|Idéfix|Milou|Rantanplan|Bill
1|Quel lapin est toujours en retard dans Alice au pays des merveilles ?|Le Lapin blanc|Le Lièvre de Mars|Panpan|Bugs Bunny
1|Quelle princesse perd sa chaussure au bal ?|Cendrillon|Blanche-Neige|Aurore|Raiponce
1|Qui a écrit Le Petit Prince ?|Antoine de Saint-Exupéry|Jules Verne|Marcel Pagnol|Jacques Prévert
1|Comment s’appelle le bonhomme de neige dans La Reine des neiges ?|Olaf|Sven|Kristoff|Hans
1|Dans quel film un cochon devient-il berger ?|Babe|Chicken Run|Beethoven|Stuart Little
2|Qui a écrit Le Tour du monde en quatre-vingts jours ?|Jules Verne|Alexandre Dumas|Victor Hugo|Robert Louis Stevenson
2|Qui a écrit Les Trois Mousquetaires ?|Alexandre Dumas|Jules Verne|Théophile Gautier|Eugène Sue
2|Qui a écrit Roméo et Juliette ?|William Shakespeare|Molière|Oscar Wilde|Charles Dickens
2|Qui a créé Sherlock Holmes ?|Arthur Conan Doyle|Agatha Christie|Edgar Allan Poe|Maurice Leblanc
2|Quel détective belge a créé Agatha Christie ?|Hercule Poirot|Le commissaire Maigret|Arsène Lupin|Sherlock Holmes
2|Qui a écrit Le Malade imaginaire ?|Molière|Racine|Corneille|Marivaux
2|Quel acteur joue le gendarme de Saint-Tropez ?|Louis de Funès|Bourvil|Fernandel|Jean Gabin
2|Quels deux acteurs sont réunis dans La Grande Vadrouille ?|Bourvil et Louis de Funès|Bourvil et Fernandel|Jean Gabin et Louis de Funès|Lino Ventura et Bernard Blier
2|Quel film raconte une île pleine de dinosaures clonés ?|Jurassic Park|King Kong|Avatar|Godzilla
2|Quelle est la profession d’Indiana Jones ?|Archéologue|Pilote|Espion|Médecin
2|Quelle arme utilise un Jedi ?|Un sabre laser|Un pistolet|Un arc|Une lance
2|Qui joue le rôle principal de Gladiator, sorti en 2000 ?|Russell Crowe|Brad Pitt|Mel Gibson|Gerard Butler
2|Quel réalisateur a tourné E.T. ?|Steven Spielberg|George Lucas|Robert Zemeckis|Ridley Scott
2|Quelle voiture voyage dans le temps dans Retour vers le futur ?|Une DeLorean|Une Mustang|Une Corvette|Une Cadillac
2|Comment s’appelle l’ogre vert des films d’animation ?|Shrek|Hulk|Bouh|Gru
2|Quel auteur a créé les Moomins ?|Tove Jansson|Astrid Lindgren|Selma Lagerlöf|Karen Blixen
3|Qui a écrit Germinal ?|Émile Zola|Honoré de Balzac|Gustave Flaubert|Guy de Maupassant
3|Qui a écrit Madame Bovary ?|Gustave Flaubert|Stendhal|Honoré de Balzac|George Sand
3|Qui a écrit Don Quichotte ?|Miguel de Cervantès|Federico García Lorca|Lope de Vega|Dante
3|Qui a réalisé Le Parrain ?|Francis Ford Coppola|Martin Scorsese|Brian De Palma|Sergio Leone
3|Qui a réalisé Il était une fois dans l’Ouest ?|Sergio Leone|John Ford|Clint Eastwood|Howard Hawks
3|Qui a réalisé Les Temps modernes ?|Charlie Chaplin|Buster Keaton|Fritz Lang|Harold Lloyd
3|Quel auteur vaudois a écrit Derborence ?|Charles Ferdinand Ramuz|Maurice Chappaz|Jacques Chessex|Blaise Cendrars
3|Qui a réalisé Le Voyage de Chihiro ?|Hayao Miyazaki|Isao Takahata|Akira Kurosawa|Katsuhiro Otomo
3|Qui a écrit 1984 ?|George Orwell|Aldous Huxley|Ray Bradbury|H. G. Wells`);

exports.musique = L(`
1|Quel chanteur était surnommé le King ?|Elvis Presley|Michael Jackson|James Brown|Frank Sinatra
1|Combien de membres comptaient les Beatles ?|4|3|5|6
1|Quel instrument a des touches noires et blanches ?|Le piano|La harpe|Le violon|La flûte
1|Quel long instrument de bois joue-t-on dans les alpages suisses ?|Le cor des Alpes|Le didgeridoo|La cornemuse|Le hautbois
1|Qui a chanté Allumer le feu ?|Johnny Hallyday|Jean-Jacques Goldman|Florent Pagny|Eddy Mitchell
1|Qui chantait Alexandrie Alexandra ?|Claude François|Joe Dassin|Michel Delpech|Patrick Juvet
1|Quel groupe a chanté Dancing Queen ?|ABBA|Boney M.|Les Bee Gees|Blondie
2|Qui a chanté Je te donne avec Michael Jones ?|Jean-Jacques Goldman|Francis Cabrel|Daniel Balavoine|Alain Souchon
2|Qui a chanté L’Aziza ?|Daniel Balavoine|Michel Berger|Laurent Voulzy|Renaud
2|Qui chantait Je l’aime à mourir ?|Francis Cabrel|Renaud|Julien Clerc|Yves Duteil
2|Qui a chanté Mistral gagnant ?|Renaud|Francis Cabrel|Alain Bashung|Jacques Higelin
2|Quel chanteur suisse interprète Déjeuner en paix ?|Stephan Eicher|Michel Bühler|Bastian Baker|Henri Dès
2|Quel Suisse est célèbre pour ses chansons pour enfants ?|Henri Dès|Stephan Eicher|Patrick Juvet|Pierre Bachelet
2|Quel groupe a sorti l’album The Dark Side of the Moon ?|Pink Floyd|Genesis|Led Zeppelin|The Doors
2|Quel groupe a chanté Hotel California ?|Eagles|The Doors|Fleetwood Mac|Toto
2|Qui chante Like a Virgin et Vogue ?|Madonna|Cher|Cyndi Lauper|Tina Turner
2|Quel groupe a chanté Africa ?|Toto|Foreigner|Europe|Asia
2|Quel groupe a chanté The Final Countdown ?|Europe|Scorpions|Bon Jovi|Kiss
2|De quel pays vient le groupe AC/DC ?|L’Australie|Le Royaume-Uni|Les États-Unis|Le Canada
2|De quel pays vient le groupe U2 ?|L’Irlande|L’Écosse|L’Angleterre|Le pays de Galles
2|Quel compositeur a écrit La Lettre à Élise ?|Beethoven|Mozart|Schumann|Liszt
2|Dans quelle ville est né Mozart ?|Salzbourg|Vienne|Linz|Munich
2|Qui a composé Le Beau Danube bleu ?|Johann Strauss fils|Franz Schubert|Richard Strauss|Franz Liszt
2|Combien de lignes a une portée de musique ?|5|4|6|7
3|Qui a composé La Traviata ?|Verdi|Puccini|Rossini|Donizetti
3|Qui a composé Tosca et La Bohème ?|Puccini|Verdi|Bellini|Rossini
3|Qui a composé Pierre et le Loup ?|Prokofiev|Tchaïkovski|Chostakovitch|Moussorgski
3|Qui a composé Le Carnaval des animaux ?|Camille Saint-Saëns|Claude Debussy|Gabriel Fauré|Erik Satie
3|Qui a composé les Gymnopédies ?|Erik Satie|Maurice Ravel|Claude Debussy|Francis Poulenc
3|Quel guitariste a joué l’hymne américain à Woodstock ?|Jimi Hendrix|Eric Clapton|Carlos Santana|Jimmy Page
3|Combien de symphonies Beethoven a-t-il achevées ?|9|5|7|12
3|De quel instrument jouait Miles Davis ?|La trompette|Le saxophone|La contrebasse|Le piano`);

exports.sport = L(`
1|Dans quel sport marque-t-on des essais ?|Le rugby|Le football|Le handball|Le hockey
1|Dans quel sport utilise-t-on un volant ?|Le badminton|Le tennis|Le squash|Le ping-pong
1|Combien de sets faut-il gagner pour remporter un match masculin à Roland-Garros ?|3|2|4|5
1|Quelle couleur de carton exclut un joueur de football ?|Rouge|Jaune|Orange|Noir
1|Tous les combien d’années ont lieu les Jeux olympiques d’été ?|4|2|3|5
1|Quelle nage se pratique sur le dos ?|Le dos crawlé|La brasse|Le papillon|Le crawl
1|Quel sport pratiquait Zinédine Zidane ?|Le football|Le tennis|Le cyclisme|Le judo
2|Sur quelle surface joue-t-on à Wimbledon ?|L’herbe|La terre battue|Le dur|Le tapis
2|Combien de trous compte un parcours de golf classique ?|18|9|12|20
2|Dans quel sport s’est illustré Didier Cuche ?|Le ski alpin|Le hockey|Le cyclisme|Le saut à ski
2|Dans quel sport s’est illustré Simon Ammann ?|Le saut à ski|Le ski de fond|Le biathlon|Le bobsleigh
2|Combien de points rapporte un essai au rugby à XV ?|5|3|4|7
2|Combien de temps dure un match de football, sans les prolongations ?|90 minutes|80 minutes|60 minutes|100 minutes
2|Combien de tiers-temps compte un match de hockey sur glace ?|3|2|4|5
2|Quel boxeur s’appelait Cassius Clay à sa naissance ?|Mohamed Ali|Joe Frazier|Mike Tyson|George Foreman
2|Quel pays a inventé le judo ?|Le Japon|La Chine|La Corée|Le Brésil
2|Quel sport se joue avec des pierres et des balais ?|Le curling|La pétanque|Le hornuss|Le croquet
2|Quelle ville a accueilli les Jeux olympiques d’hiver de 1928 et de 1948 ?|Saint-Moritz|Davos|Innsbruck|Chamonix
2|Quelle ville a accueilli les premiers Jeux olympiques d’hiver, en 1924 ?|Chamonix|Saint-Moritz|Lake Placid|Oslo
2|Dans quel sport se distinguait Michael Phelps ?|La natation|L’athlétisme|L’aviron|Le plongeon
2|Combien de joueurs une équipe de handball aligne-t-elle sur le terrain ?|7|6|8|5
2|Quel maillot porte le premier du Tour de France ?|Jaune|Vert|Rose|Blanc
2|Quel maillot porte le premier du Tour d’Italie ?|Rose|Jaune|Rouge|Bleu
3|Quel joueur de tennis suisse a gagné l’Open d’Australie 2014 ?|Stan Wawrinka|Roger Federer|Marc Rosset|Heinz Günthardt
3|Quel Suisse a gagné l’or olympique en simple à Barcelone, en 1992 ?|Marc Rosset|Jakob Hlasek|Roger Federer|Stan Wawrinka
3|Combien de points vaut la bille noire au snooker ?|7|8|6|10
3|Combien d’épreuves compte le décathlon ?|10|7|12|5
3|Combien d’épreuves compte l’heptathlon ?|7|5|10|6
3|Dans quelle ville ont eu lieu les Jeux olympiques d’été de 1992 ?|Barcelone|Séoul|Atlanta|Sydney
3|Dans quelle ville ont eu lieu les Jeux olympiques d’été de 2000 ?|Sydney|Athènes|Atlanta|Pékin
3|Quel pilote brésilien est mort à Imola en 1994 ?|Ayrton Senna|Nelson Piquet|Emerson Fittipaldi|Roland Ratzenberger
3|De quel village valaisan vient le champion de ski Pirmin Zurbriggen ?|Saas-Almagell|Zermatt|Nendaz|Champéry`);

exports.cuisine = L(`
1|De quel pays viennent les pizzas napolitaines ?|L’Italie|La Grèce|L’Espagne|La Turquie
1|Quel animal donne le lait du fromage à raclette du Valais ?|La vache|La chèvre|La brebis|La bufflonne
1|Quel fruit sec donne la pâte à tartiner la plus connue ?|La noisette|La noix|La pistache|La cacahuète
1|Quel légume fait pleurer quand on le coupe ?|L’oignon|La carotte|Le poireau|Le céleri
1|Quelle céréale donne le pop-corn ?|Le maïs|Le blé|Le riz|L’avoine
1|Quel insecte produit le miel ?|L’abeille|La guêpe|Le bourdon|La fourmi
2|De quel pays vient la moussaka ?|La Grèce|Le Maroc|Le Portugal|La Hongrie
2|De quel pays vient le goulasch ?|La Hongrie|L’Autriche|La Pologne|La Roumanie
2|De quel pays viennent les tacos ?|Le Mexique|L’Espagne|Le Pérou|Cuba
2|Quel est l’ingrédient principal du gaspacho ?|La tomate|La courgette|L’avocat|Le melon
2|Quelle sauce contient du basilic, des pignons et du parmesan ?|Le pesto|La ravigote|L’arrabbiata|La béchamel
2|Quelle sauce se fait avec du beurre, de la farine et du lait ?|La béchamel|La hollandaise|La mayonnaise|La béarnaise
2|Quels sont les ingrédients de base de la mayonnaise ?|Jaune d’œuf et huile|Crème et citron|Lait et farine|Beurre et moutarde
2|De quel pays vient la sauce tzatziki ?|La Grèce|La Turquie|Le Liban|L’Italie
2|Quel fromage a des trous et vient de la vallée de l’Emme ?|L’emmental|Le gruyère|Le tilsit|Le vacherin
2|Quel fromage suisse se racle en fines rosettes avec une girolle ?|La tête de moine|Le sbrinz|L’appenzeller|Le mont-d’or
2|Quelle viande séchée est une spécialité du Valais ?|Du bœuf|Du porc|De l’agneau|Du sanglier
2|Quel légume est à la base du hachis Parmentier ?|La pomme de terre|Le chou-fleur|La courge|Le navet
2|Dans quel canton mange-t-on traditionnellement des malakoffs ?|Vaud|Valais|Uri|Jura
2|Qu’est-ce que le Zürcher Geschnetzeltes ?|Un émincé de veau à la crème|Une saucisse grillée|Un gâteau aux noix|Une soupe à l’orge
2|Quel dessert porte le nom d’une danseuse russe et contient une meringue ?|La pavlova|La charlotte|Le saint-honoré|L’opéra
2|Quelle ville suisse a donné son nom à un biscuit au miel et aux amandes ?|Bâle|Berne|Zurich|Lucerne
3|De quelle fleur vient le safran ?|Un crocus|Une tulipe|Un lys|Une jonquille
3|Quel est l’ingrédient principal de la polenta ?|La semoule de maïs|La semoule de blé|La farine de seigle|Le millet
3|Quelle épice vient de l’écorce d’un arbre ?|La cannelle|Le poivre|Le clou de girofle|La muscade
3|Quel est le nom du riz utilisé pour le risotto ?|Arborio|Basmati|Jasmin|Thaï
3|De quel pays vient le fromage manchego ?|L’Espagne|Le Portugal|L’Italie|Le Mexique
3|Quel canton est connu pour sa tourte aux carottes ?|Argovie|Vaud|Uri|Genève
3|Quel canton est connu pour sa tourte aux noix ?|Les Grisons|Le Valais|Zurich|Bâle`);

exports.sciences = L(`
1|Quelle étoile est la plus proche de la Terre ?|Le Soleil|Sirius|L’étoile Polaire|Proxima du Centaure
1|Combien de planètes compte le Système solaire ?|8|7|9|10
1|À quelle température l’eau gèle-t-elle au niveau de la mer ?|0 °C|4 °C|−10 °C|10 °C
1|Quel organe pompe le sang ?|Le cœur|Le foie|Le poumon|Le rein
1|Combien de sens classiques a l’être humain ?|5|4|6|7
1|Quel gaz les plantes absorbent-elles pour la photosynthèse ?|Le gaz carbonique|L’oxygène|L’azote|L’hélium
1|Quelle planète a les anneaux les plus visibles ?|Saturne|Mars|Vénus|Mercure
1|Combien de degrés y a-t-il dans un angle droit ?|90|45|180|100
2|Quel savant est lié à la chute d’une pomme ?|Isaac Newton|Galilée|Albert Einstein|Johannes Kepler
2|Qui a mis au point le vaccin contre la rage ?|Louis Pasteur|Robert Koch|Edward Jenner|Alexander Fleming
2|Quelle est la substance naturelle la plus dure ?|Le diamant|Le quartz|Le rubis|Le granit
2|Quel métal est liquide à température ambiante ?|Le mercure|Le plomb|L’étain|Le zinc
2|Quel est le symbole chimique du sodium ?|Na|So|S|Sd
2|Quel est le symbole chimique de l’argent ?|Ag|Ar|Au|Al
2|Combien de degrés fait la somme des angles d’un triangle ?|180|90|270|360
2|Comment appelle-t-on un triangle dont les trois côtés sont égaux ?|Équilatéral|Isocèle|Rectangle|Scalène
2|Quel est l’os le plus long du corps humain ?|Le fémur|Le tibia|L’humérus|Le péroné
2|Dans quelle partie du corps se trouve l’étrier, le plus petit os ?|L’oreille|Le nez|La main|Le pied
2|Quelle vitamine la peau fabrique-t-elle au soleil ?|La vitamine D|La vitamine C|La vitamine A|La vitamine B12
2|Quelle planète est la plus chaude du Système solaire ?|Vénus|Mercure|Mars|Jupiter
2|Comment appelle-t-on un scientifique qui étudie les volcans ?|Un volcanologue|Un géomètre|Un sismographe|Un minéralogiste
2|Quel appareil mesure la pression atmosphérique ?|Le baromètre|Le thermomètre|L’hygromètre|L’anémomètre
2|Quel appareil mesure la vitesse du vent ?|L’anémomètre|Le baromètre|L’altimètre|Le sismographe
2|Qui a proposé la théorie de l’évolution par sélection naturelle ?|Charles Darwin|Gregor Mendel|Carl von Linné|Louis Pasteur
2|Quel nombre romain s’écrit L ?|50|100|500|10
3|Quel nombre romain s’écrit D ?|500|100|1000|50
3|Quel est le symbole chimique du plomb ?|Pb|Pl|Po|Pm
3|Quel est l’élément chimique le plus abondant de l’Univers ?|L’hydrogène|L’hélium|L’oxygène|Le carbone
3|Qui a découvert les rayons X ?|Wilhelm Röntgen|Marie Curie|Henri Becquerel|Max Planck
3|Qui a dit que la Terre tourne autour du Soleil dans un livre publié en 1543 ?|Nicolas Copernic|Galilée|Johannes Kepler|Tycho Brahe
3|Quelle est la racine carrée de 144 ?|12|14|11|16
3|Quel est le groupe sanguin du donneur universel de globules rouges ?|O négatif|AB positif|A positif|B négatif
3|Quelle unité mesure la résistance électrique ?|L’ohm|Le volt|L’ampère|Le watt
3|Combien de dents de lait a un enfant ?|20|24|28|16
3|Quelle est la plus grande lune de Saturne ?|Titan|Europe|Io|Triton
3|Quel mathématicien grec est lié au cri « Eurêka » ?|Archimède|Pythagore|Euclide|Thalès`);

exports.nature = L(`
1|Comment s’appelle la maison des abeilles ?|La ruche|La tanière|Le terrier|Le nid
1|Quel animal est surnommé le roi des animaux ?|Le lion|Le tigre|L’éléphant|L’ours
1|Quel est l’animal terrestre le plus grand en hauteur ?|La girafe|L’éléphant|L’autruche|Le chameau
1|Quel animal noir et blanc mange du bambou ?|Le panda géant|Le zèbre|Le blaireau|Le manchot
1|Comment s’appelle le petit de la vache ?|Le veau|Le poulain|L’agneau|Le faon
1|Comment s’appelle le petit du cheval ?|Le poulain|Le veau|Le chevreau|Le marcassin
1|De quel arbre vient le gland ?|Le chêne|Le hêtre|Le châtaignier|Le noyer
1|Combien de pattes a un insecte ?|6|8|4|10
1|Comment appelle-t-on un groupe de loups ?|Une meute|Un troupeau|Une harde|Une nuée
2|Quel reptile change de couleur ?|Le caméléon|Le crocodile|L’iguane|Le varan
2|Quel oiseau pond dans le nid des autres ?|Le coucou|La pie|Le merle|Le corbeau
2|Comment s’appelle le mâle de la brebis ?|Le bélier|Le bouc|Le taureau|Le verrat
2|Comment s’appelle le mâle de la chèvre ?|Le bouc|Le bélier|Le chevreau|Le bouquetin
2|Comment s’appelle le petit de l’oie ?|L’oison|Le caneton|Le poussin|L’aiglon
2|Quel animal des Alpes a de longues cornes arquées et cannelées ?|Le bouquetin|Le chamois|Le cerf|Le mouflon
2|Quel animal perd ses bois chaque année ?|Le cerf|Le bouquetin|Le chamois|La vache
2|Quel fruit donne le hêtre ?|La faîne|Le gland|La châtaigne|La noisette
2|Quelle plante carnivore se referme sur les insectes ?|La dionée|L’ortie|Le lierre|La fougère
2|Quel est le plus gros félin du monde ?|Le tigre|Le lion|Le jaguar|Le léopard
2|Quel oiseau ne vole pas et vit en Nouvelle-Zélande ?|Le kiwi|Le toucan|Le colibri|Le héron
2|Quel oiseau peut voler sur place et en arrière ?|Le colibri|L’hirondelle|Le moineau|Le faucon
2|Quel animal dort la tête en bas ?|La chauve-souris|Le paresseux|Le koala|L’opossum
2|De quoi se nourrit principalement la baleine bleue ?|De krill|De phoques|De thons|D’algues
2|Quel arbre produit les pives d’arolle ?|Un pin|Un sapin|Un mélèze|Un chêne
2|Quel animal creuse des taupinières ?|La taupe|Le lapin|La marmotte|Le hérisson
2|Quel champignon rouge à points blancs est toxique ?|L’amanite tue-mouches|Le bolet|La chanterelle|La morille
3|Comment s’appelle la femelle du chevreuil ?|La chevrette|La biche|La daine|La laie
3|Quel oiseau est le plus rapide en piqué ?|Le faucon pèlerin|L’aigle royal|Le martinet|L’épervier
3|Quel animal glapit ?|Le renard|Le cerf|Le blaireau|Le loup
3|Comment appelle-t-on le cri du cerf ?|Le brame|Le barrissement|Le hennissement|Le meuglement
3|Comment appelle-t-on le cri de l’éléphant ?|Le barrissement|Le brame|Le feulement|Le blatèrement
3|Combien d’estomacs, ou de poches, compte l’estomac d’une vache ?|4|2|3|5
3|Comment appelle-t-on la maison de l’écureuil ?|Une hotte|Une bauge|Un terrier|Une ruche
3|Quel animal peut survivre dans le vide spatial quelques jours ?|Le tardigrade|La fourmi|Le scorpion|Le cafard
3|Comment s’appelle un jeune cygne ?|Un cygneau|Un oison|Un caneton|Un aiglon
3|Quelle fleur alpine bleue a la forme d’une trompette ?|La gentiane|L’edelweiss|L’arnica|La joubarbe`);

exports.estime = L(`
Quelle est la longueur totale du Danube ?|2850|km
Quelle est l’altitude du Kilimandjaro ?|5895|m
Quelle est l’altitude du K2 ?|8611|m
Quelle est l’altitude de la surface du lac Léman ?|372|m
Quelle est la hauteur de la tour Eiffel, antennes comprises ?|330|m
Quelle est la hauteur de l’Arc de Triomphe, à Paris ?|50|m
Quelle est la hauteur des chutes du Niagara ?|51|m
Quelle est la longueur d’un marathon, en mètres ?|42195|m
Combien d’os y a-t-il dans la main humaine ?|27|os
Combien de minutes y a-t-il dans une semaine ?|10080|minutes
Combien d’heures y a-t-il dans une année de 365 jours ?|8760|heures
Combien de cartes y a-t-il dans un jeu de Uno classique ?|108|cartes
Combien de points marquent toutes les cartes d’un jass, sans le dernier pli ?|152|points
Combien de dominos y a-t-il dans un jeu classique double-six ?|28|dominos
Combien de lettres compte le mot « anticonstitutionnellement » ?|25|lettres
Combien de jours dure la grossesse d’une chatte, environ ?|65|jours
Combien de kilomètres fait le tour de la Terre à l’équateur ?|40075|km
Combien de minutes la lumière du Soleil met-elle pour arriver sur Terre ?|8|minutes
En quelle année la Joconde a-t-elle été volée au Louvre ?|1911|
En quelle année le premier Tour de France a-t-il eu lieu ?|1903|
En quelle année est sorti le premier film Star Wars ?|1977|
En quelle année est sorti Titanic, de James Cameron ?|1997|
En quelle année est né Charlie Chaplin ?|1889|
En quelle année est mort Elvis Presley ?|1977|
En quelle année est né Jules Verne ?|1828|
En quelle année le tunnel du Simplon a-t-il été ouvert ?|1906|
En quelle année le tunnel de base du Saint-Gothard a-t-il été inauguré ?|2016|
En quelle année le Titanic a-t-il coulé ?|1912|
En quelle année Roger Federer est-il né ?|1981|
En quelle année a eu lieu le premier Montreux Jazz Festival ?|1967|
En quelle année est né Albert Einstein ?|1879|
En quelle année l’euro est-il arrivé dans les porte-monnaie ?|2002|
En quelle année Google a-t-il été fondé ?|1998|
En quelle année Facebook a-t-il été lancé ?|2004|`);

exports.bluff = L(`
Que veut dire « ubuesque » ?|Absurde et grotesque|Très ancien|Couvert de mousse
Que veut dire « thuriféraire » ?|Un flatteur|Un porteur de bagages|Un fabricant de tuiles
Que veut dire « coquecigrue » ?|Une absurdité|Un oiseau des marais|Une coiffe normande
Que veut dire « amphigouri » ?|Un texte embrouillé|Un vase à deux anses|Un petit amphibien
Que veut dire « sycophante » ?|Un délateur|Un musicien ambulant|Un arbre à grandes feuilles
Que veut dire « lénifiant » ?|Apaisant|Très léger|Plein de lin
Que veut dire « abscons » ?|Difficile à comprendre|Qui est absent|Recouvert d’écorce
Que veut dire « callipédie » ?|L’art d’avoir de beaux enfants|L’étude des pieds|L’écriture sur parchemin
Que veut dire « cacochyme » ?|De santé fragile|Au goût de cacao|Très bavard
Que veut dire « vétille » ?|Une chose sans importance|Une petite vis|Une veste d’enfant
Que veut dire « billevesée » ?|Une parole creuse|Une bille de bois|Une vessie gonflée
Que veut dire « calembredaine » ?|Une plaisanterie stupide|Une danse écossaise|Une race de chèvres
Qu’est-ce qu’un palimpseste ?|Un parchemin réécrit|Un remède contre la peste|Un palais en ruine
Qu’est-ce qu’un oxymore ?|Deux mots qui se contredisent|Un gaz rare|Un insecte à cornes
Qu’est-ce qu’un pangramme ?|Une phrase avec toutes les lettres de l’alphabet|Un poids ancien|Un message codé
Qu’est-ce qu’une barcarolle ?|Une chanson de gondolier|Une petite barque|Un bonbon de Venise
Qu’est-ce qu’un histrion ?|Un mauvais acteur|Un petit hérisson|Un historien amateur
Qu’est-ce que le zeugma ?|Une figure de style|Un tremblement de l’œil|Un fromage grec
Qu’est-ce qu’une catachrèse ?|Un mot détourné de son sens|Une maladie de la gorge|Un escalier secret
Qu’est-ce qu’un thaumaturge ?|Un faiseur de miracles|Un réparateur d’horloges|Un tailleur de marbre
Qu’est-ce que la « sidérodromophobie » ?|La peur des trains|La peur des étoiles|La peur du fer à repasser
Qu’est-ce que la « nomophobie » ?|La peur d’être sans téléphone|La peur des noms propres|La peur des nomades
Qu’est-ce que la « chionophobie » ?|La peur de la neige|La peur des chiens|La peur du silence
Que veut dire « flavescent » ?|Qui tire sur le jaune|Qui brille la nuit|Qui fond facilement
Que veut dire « cérulé » ?|De couleur bleu ciel|Couvert de cire|En forme de cercle
Que veut dire « hiémal » ?|Qui a rapport à l’hiver|Qui a rapport à hier|Qui fait mal
Que veut dire « fuligineux » ?|Couleur de suie|Très rapide|Riche en huile
Que veut dire « nidoreux » ?|Qui sent l’œuf pourri|Rempli de nids|Doux comme un oiseau
Que veut dire « pusillanime » ?|Qui manque de courage|Tout petit|Qui aime les animaux
Que veut dire « valétudinaire » ?|Qui est souvent malade|Qui vient du Valais|Qui sert à table`);

exports.imposteur = L(`
Église|Cathédrale
Carotte|Navet
Poulet|Dinde
Ketchup|Moutarde
Confiture|Miel
Crêpe|Gaufre
Glace|Sorbet
Cerise|Prune
Orange|Mandarine
Citron|Pamplemousse
Tomate|Poivron
Haricot|Petit pois
Girafe|Zèbre
Lion|Tigre
Souris|Rat
Canard|Oie
Abeille|Guêpe
Grenouille|Crapaud
Crocodile|Lézard
Moto|Scooter
Bus|Camion
Bateau|Sous-marin
Fusée|Satellite
Ordinateur|Tablette
Téléphone|Talkie-walkie
Stylo|Crayon
Gomme|Taille-crayon
Miroir|Fenêtre
Chaise|Tabouret
Table|Bureau
Oreiller|Couverture
Douche|Baignoire
Savon|Shampooing
Brosse|Peigne
Gant|Moufle
Écharpe|Cravate
Botte|Pantoufle
Manteau|Doudoune
Bague|Bracelet
Musée|Bibliothèque
École|Université
Boulanger|Pâtissier
Médecin|Dentiste
Coiffeur|Esthéticien
Avocat|Juge
Clown|Magicien
Cirque|Fête foraine
Zoo|Ferme
Forêt|Jungle
Désert|Plage
Rivière|Cascade
Grotte|Tunnel
Orage|Tempête
Pluie|Grêle
Noël|Pâques
Anniversaire|Mariage
Échecs|Dames
Monopoly|Cluedo
Trompette|Trombone
Tambour|Batterie`);

exports.sept = L(`
Cite trois sommets des Alpes.
Cite trois villages valaisans.
Cite trois cols de montagne.
Cite trois pays d’Asie.
Cite trois capitales européennes.
Cite trois îles.
Cite trois fleuves.
Cite trois villes italiennes.
Cite trois États américains.
Cite trois films de Disney.
Cite trois super-héros.
Cite trois acteurs français.
Cite trois films avec un bateau.
Cite trois séries télé.
Cite trois écrivains.
Cite trois contes pour enfants.
Cite trois personnages d’Astérix.
Cite trois chansons de Johnny Hallyday.
Cite trois groupes de rock.
Cite trois compositeurs classiques.
Cite trois danses.
Cite trois instruments à cordes.
Cite trois skieurs ou skieuses suisses.
Cite trois clubs de football.
Cite trois sports d’hiver.
Cite trois sports olympiques sans balle.
Cite trois fruits rouges.
Cite trois sortes de pain.
Cite trois plats avec des pommes de terre.
Cite trois ingrédients d’une salade niçoise.
Cite trois parfums de glace.
Cite trois choses qu’on met dans une valise.
Cite trois choses froides.
Cite trois choses rondes.
Cite trois choses qui volent sans être des oiseaux.
Cite trois choses vertes.
Cite trois objets d’une salle de bains.
Cite trois outils.
Cite trois races de chiens.
Cite trois animaux à cornes.
Cite trois insectes.
Cite trois poissons.
Cite trois arbres.
Cite trois os du corps humain.
Cite trois prénoms qui commencent par J.
Cite trois mots de plus de dix lettres.
Cite trois mots qui riment avec chocolat.
Cite trois bruits qu’on entend la nuit.
Cite trois excuses pour arriver en retard.
Cite trois choses à faire quand il pleut.`);

// Mots à dessiner : reconnaissables en quelques traits, rien d’abstrait
exports.dessin = W(`
sapin · maison · soleil · lune · étoile · nuage · pluie · arc-en-ciel · éclair · montagne · volcan · île déserte · palmier · fleur · tournesol · cactus · champignon · feuille · arbre
pomme · poire · banane · fraise · cerise · ananas · pastèque · citron · raisin · carotte · maïs · citrouille · œuf au plat · pizza · hamburger · glace · gâteau d’anniversaire · croissant · fromage · sucette · crêpe
chat · chien · souris · lapin · cochon · vache · mouton · cheval · canard · poule · escargot · tortue · serpent · poisson · requin · baleine · poulpe · crabe · étoile de mer · grenouille
éléphant · girafe · lion · singe · ours · crocodile · kangourou · dinosaure · hérisson · hibou · pingouin · papillon · abeille · araignée · coccinelle · marmotte · flamant rose · zèbre
voiture · camion · bus · tracteur · vélo · moto · trottinette · train · avion · hélicoptère · fusée · bateau · sous-marin · montgolfière · parachute · télésiège · ambulance
chapeau · couronne · lunettes · moustache · chaussure · chaussette · botte · gant · bonnet · écharpe · cravate · robe · parapluie · sac à dos · montre · bague · clé · cadenas
table · chaise · lit · lampe · ampoule · bougie · miroir · porte · escalier · échelle · fenêtre · cheminée · baignoire · brosse à dents · fourchette · couteau · cuillère · tasse · théière · poubelle
marteau · scie · ciseaux · crayon · livre · enveloppe · ballon · raquette de tennis · ski · luge · snowboard · guitare · piano · trompette · tambour · cloche · appareil photo · téléphone · ordinateur · télévision
bonhomme de neige · fantôme · pirate · sirène · licorne · robot · clown · Père Noël · vampire · momie · dragon · château · moulin à vent · phare · igloo · tente · pyramide · tour Eiffel · pont · puits
feu de camp · cadeau · sablier · aimant · boussole · dé à jouer · trophée · médaille · cerf-volant · balançoire · toboggan · ancre · coquillage · hamac · arrosoir · cœur · squelette · dent · œil · main`);
exports.mime = W(`
marcher sur une corde · faire du camping · monter une tente · allumer un feu · skier dans la poudreuse · pelleter la neige · mettre des chaussures de ski · patiner · faire de la luge
pêcher un énorme poisson · traire une chèvre · tondre un mouton · nourrir des poules · planter un clou · scier une planche · repeindre un plafond · déboucher un évier · passer l’aspirateur
se brosser les dents · se raser · se maquiller dans le bus · mettre du vernis · se couper les ongles · se peser · faire un nœud de cravate · chercher ses lunettes · lacer ses chaussures
changer une ampoule · regarder un film d’horreur · regarder un film triste · pleurer de rire · avoir le hoquet · avoir très chaud · avoir très froid · marcher contre le vent
danser la valse · danser le tango · jouer du violon · jouer de la batterie · jouer de l’accordéon · chanter à l’opéra · diriger la circulation · faire de la magie
jouer au ping-pong · jouer au golf · faire du tir à l’arc · faire de l’escrime · faire du judo · lancer le javelot · soulever des haltères · faire du patinage artistique · gagner une course
serveur maladroit · boulanger · jardinier · photographe · facteur et le chien · pompier · policier · juge · peintre · guide de montagne · moniteur de ski · magicien · jongleur
éléphant · girafe · singe · autruche · lapin · taureau · grenouille · aigle · abeille · chat et sa pelote · chien qui attend la balle · hérisson · requin · cheval au galop
Charlie Chaplin · Superman · Spider-Man · Zorro · la Statue de la Liberté · Roger Federer · un fantôme timide · un roi capricieux · un touriste perdu · un bébé qui apprend à marcher
ouvrir un bocal trop serré · manger des spaghettis · souffler des bougies · faire sauter une crêpe · couper un oignon · manger un plat trop chaud · porter des courses trop lourdes · attraper le dernier train`);
exports.punch = L(`
Ce que personne n’avoue faire pendant une randonnée : ___
Le vrai métier du Père Noël le reste de l’année : ___
Ce que j’emporterais sur une île déserte : ___
La pire première phrase d’un roman : ___
Le nouveau nom du Valais si c’était un pays : ___
La devise de ceux qui arrivent toujours en retard : ___
Ce que raconte la boîte noire de ma voiture : ___
Le musée le plus ennuyeux du monde expose ___
La recette de famille que personne n’ose critiquer : ___
Le prochain record du monde à battre : ___
Ce que mon aspirateur robot dit dans mon dos : ___
La pire chose à oublier en partant en vacances : ___
Le panneau qu’il manque à l’entrée de notre maison : ___
Ce que le chien comprend vraiment quand on lui parle : ___
La question à ne jamais poser à un garde-forestier : ___
Le talent que j’aurais aimé avoir : ___
Le pire sponsor possible pour un club de foot : ___
Ce qui fait vraiment tourner la Terre : ___
La septième merveille du monde, version maison : ___
Le prochain tube de l’été s’appellera ___
Ce que je dirais si j’étais président pendant cinq minutes : ___
Le nom d’un parfum que personne n’achèterait : ___
La vraie raison de la disparition des dinosaures : ___
Ce que pensent les poissons rouges : ___`);
