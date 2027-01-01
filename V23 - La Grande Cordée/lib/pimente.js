// Questions pimentées, entre adultes d'accord : 1 coquin, 2 chaud, 3 sans filtre, 4 CUCU.
// Le joker est toujours possible, et rien n'oblige à toucher quelqu'un.
const L = s => s.trim().split('\n').map(l => l.trim()).filter(Boolean);
module.exports = [
  {
    jamais: L(`
eu un crush sur une personne présente ce soir
embrassé quelqu’un dont j’ignorais le prénom
embrassé deux personnes différentes le même soir
envoyé un message à mon ex après minuit
dragué quelqu’un uniquement pour ne pas payer mes verres
fait semblant d’être en couple pour fuir un dragueur
gardé un ex en contact « au cas où »
regardé la bouche de quelqu’un pendant toute une conversation
relancé une vieille histoire uniquement par ennui
eu un rendez-vous dont j’ai fui par une excuse inventée
embrassé quelqu’un pour rendre quelqu’un d’autre jaloux
été attiré par le partenaire d’un ami
menti sur mon nombre de conquêtes
craqué pour quelqu’un juste à cause de sa voix
flirté avec un supérieur, un prof ou un client
supprimé une conversation avant de rendre mon téléphone
rêvé d’une personne présente, et pas en tout bien tout honneur
choisi mes sous-vêtements en prévision d’une soirée
eu deux histoires en même temps, même très courtes
dit « je t’aime » sans le penser`),
    vote: L(`
drague sans même s’en rendre compte
embrasserait un inconnu ce soir si le groupe insistait à peine
a le regard le plus dangereux après deux verres
a le pire goût en matière d’ex
répond encore à son ex à 2 h du matin
garderait une histoire secrète avec quelqu’un du groupe
ferait le meilleur faux couple avec la personne à ta gauche
tomberait amoureux en vacances et ne reviendrait pas
a le profil de rencontre le plus mensonger
laisserait un vu, puis une photo parfaite dix minutes après
embrasse le mieux, à vue de nez
finirait la nuit avec quelqu’un qu’il déteste
a déjà imaginé un baiser avec quelqu’un ici
prétend chercher du sérieux, sans tromper personne
serait le plus jaloux en couple`),
    duo: L(`
Embrasser ton pire ex|Embrasser la personne la plus ivre de la soirée
Un premier rendez-vous avec ses parents|Un premier rendez-vous avec son ex à la table d’à côté
Savoir qui ici a déjà craqué pour toi|Que tout le monde sache pour qui tu as craqué
Un baiser parfait sans suite|Une suite parfaite avec des baisers ratés
Sortir avec quelqu’un de trop beau pour toi|Avec quelqu’un de trop drôle pour toi
Lire les messages de ton partenaire à son ex|Qu’il lise les tiens
Un coup de foudre à l’autre bout du monde|Une histoire tiède à deux rues
Être dragué lourdement toute la soirée|Être ignoré par celui ou celle qui te plaît
Ne plus jamais embrasser|Ne plus jamais être pris dans des bras
Un ex qui devient ton collègue|Un ex qui sort avec ton meilleur ami`),
    defi: L(`
Quelle est la dernière personne à qui tu as pensé avant de dormir ?|Fais ta meilleure phrase de drague à la personne en face de toi. Elle note sur 10.
Si tu devais embrasser une personne ici, ce serait qui ?|Regarde quelqu’un dans les yeux 20 secondes. Le premier qui rit a perdu.
Quel est ton plus gros râteau, en détail ?|Rejoue ton pire premier rendez-vous avec un volontaire.
Qui, parmi nos amis absents, est le plus attirant ?|Lis à voix haute un message normal avec la voix la plus sensuelle possible.
Qu’est-ce qui te fait craquer en moins de dix secondes ?|Danse un slow de 30 secondes avec quelqu’un d’accord, ou avec un manteau.
Quel ex reprendrais-tu si personne ne te jugeait ?|Fais une déclaration d’amour à un objet de la pièce.
Quel compliment n’as-tu jamais osé faire à quelqu’un ici ?|Laisse le groupe écrire ta bio de site de rencontre.
Quel est ton pire défaut en couple, selon tes ex ?|Mime un coup de foudre au rayon surgelés.`),
    combien: L(`
ont déjà eu un crush sur quelqu’un présent ce soir
ont envoyé un message à un ex cette année
embrasseraient une personne d’ici si c’était sans conséquence
ont déjà été attirés par le partenaire d’un ami
ont dormi dans le mauvais lit après une fête
cachent en ce moment une histoire au groupe
sont encore un peu amoureux d’un ex`),
    auteur: L(`
La phrase qui te fait craquer à coup sûr
Ton pire rendez-vous résumé en cinq mots
Ce que tes ex diraient de toi
Ta technique de drague qui ne marche jamais
Le détail physique que tu regardes en premier`),
  },
  {
    jamais: L(`
fait l’amour dans une voiture
été surpris en pleine action
envoyé une photo nue, puis paniqué
envoyé un sexto à la mauvaise personne
couché avec un ex en jurant que c’était la dernière fois
simulé pour que ça se termine plus vite
fait l’amour chez mes parents, ou chez les siens, pendant qu’ils dormaient
eu une aventure avec un collègue
oublié le prénom de la personne au réveil
fait l’amour en pleine nature
utilisé un jouet à deux
été attaché, ou attaché quelqu’un
couché dès le premier soir et eu une vraie histoire ensuite
quitté un lit sur la pointe des pieds au petit matin
entendu mes voisins, et baissé la télé pour mieux écouter
eu envie d’une personne présente
joué à un jeu coquin qui a vraiment dérapé
testé quelque chose vu dans un film, avec un résultat catastrophique
couché avec quelqu’un que mes amis détestaient
eu un fou rire en plein milieu`),
    vote: L(`
a la vie intime la plus surprenante par rapport à son image
serait incapable de rester silencieux dans une tente
a déjà fait l’amour dans un endroit franchement illégal
garde un tiroir qu’on ne doit surtout pas ouvrir
donnerait des consignes très précises
parlerait en plein milieu pour commenter
enverrait une photo osée au mauvais groupe
a le plus gros écart entre ce qu’il raconte et ce qu’il fait
commencerait le jeu coquin et regretterait en premier
rappellerait le lendemain avec un vrai petit déjeuner
partirait à 5 h sans un bruit
a le fantasme le plus inattendu, à ton avis
essaierait tout une fois, par principe
aurait besoin d’un schéma
est le meilleur amant ou la meilleure amante du groupe, d’après la légende`),
    duo: L(`
Être surpris par tes parents|Surprendre tes parents
Un partenaire muet comme une tombe|Un partenaire qui commente tout en direct
Toujours avec la lumière et un miroir|Toujours dans le noir complet
Un an sans sexe|Un an sans téléphone
Que tes voisins t’applaudissent|Que tes voisins te donnent des conseils
Une nuit parfaite que tu ne pourras jamais raconter|Une nuit nulle dont tout le monde croit qu’elle était parfaite
Lire à voix haute ton pire sexto|Entendre le groupe lire celui de quelqu’un d’autre et devoir y répondre
Un partenaire très doué et odieux|Un partenaire adorable et très maladroit
Découvrir le fantasme de tout le monde ici|Garder le tien secret pour toujours
Le faire uniquement le matin|Le faire uniquement à 3 h du matin
Dans une tente au camping|Dans la chambre d’ado de l’autre
Crier le mauvais prénom|Entendre le mauvais prénom`),
    defi: L(`
Quel est l’endroit le plus risqué où tu l’as fait, et qu’est-ce qui a failli mal tourner ?|Raconte ta dernière nuit torride uniquement avec des titres de films.
Quel est ton moment le plus gênant au lit ?|Imite le bruit de tes anciens voisins pendant 10 secondes.
Qu’est-ce que tu n’oses toujours pas demander à un partenaire ?|Décris un légume de façon tellement sensuelle que le groupe rougisse.
As-tu déjà eu envie de quelqu’un ici ? Oui ou non, sans détail obligatoire.|Improvise un message vocal coquin destiné à une pizzeria.
Quelle est la chose la plus osée que tu as envoyée par message ?|Fais une démonstration de massage sur un coussin, avec explications d’expert.
Qu’est-ce qui te coupe l’envie immédiatement ?|Enlève une chaussette de la façon la plus sexy de l’histoire.
Quelle est ta note honnête pour ta dernière fois, et pourquoi ?|Lis la notice ou l’étiquette la plus proche comme un roman érotique.
Quel mensonge as-tu dit au lit ?|Mime « le lendemain matin gênant » avec un volontaire.`),
    combien: L(`
ont déjà fait l’amour dans une voiture
ont déjà simulé
ont une photo compromettante dans leur téléphone en ce moment
ont couché avec quelqu’un dès le premier soir
ont déjà eu envie de quelqu’un présent ce soir
possèdent au moins un jouet
ont déjà été surpris en pleine action
ont fait l’amour ces sept derniers jours`),
    auteur: L(`
Ton pire moment au lit en une phrase
L’endroit le plus bizarre où tu l’as fait
La phrase à ne jamais dire en pleine action
Le titre du film sur ta vie intime
Ce qui te fait perdre tous tes moyens`),
  },
  {
    jamais: L(`
participé à un plan à plusieurs
couché avec deux personnes différentes en moins de 24 heures
couché avec quelqu’un présent ce soir
filmé mes ébats, et gardé la vidéo
été filmé et découvert plus tard que je m’étais trouvé très bien
utilisé de la nourriture au lit et regretté les draps
mis les pieds dans un club libertin
trompé quelqu’un sans jamais l’avouer
fait l’amour pendant que quelqu’un dormait dans la même pièce
pensé à une autre personne jusqu’au bout
eu un orgasme dans un lieu public
regardé du porno avec quelqu’un en prenant des notes
fait l’amour au travail
crié le mauvais prénom et tenté de me rattraper
couché avec l’ex d’un ami
eu une panne et accusé l’alcool alors que j’étais sobre
essayé la porte de derrière
donné une fessée qu’on m’a redemandée
été réveillé de la meilleure façon possible
fini tout seul après un rendez-vous décevant
fait l’amour au téléphone ou en visio, avec coupure au pire moment
couché avec quelqu’un pour me venger
fait semblant de dormir pour y échapper
fait un 69 et trouvé ça très mal organisé`),
    vote: L(`
aurait un contrat, un mot de code et un planning
survivrait le mieux dans un club libertin, et connaîtrait déjà le vestiaire
proposerait un plan à trois puis deviendrait jaloux au bout de deux minutes
adore qu’on lui donne des ordres, mais ne l’avouera jamais
donne les ordres
a déjà pensé à quelqu’un d’ici sous la douche
serait une star du porno sous un pseudo ridicule
a l’historique de navigation le plus inavouable
gémit comme dans un doublage
finirait avant la fin de la chanson
demanderait « c’était bien ? » trois fois
a la libido la plus incontrôlable après minuit
a la réputation la plus sage et les histoires les plus sales
coucherait avec l’ex de son meilleur ami et s’en vanterait
serait le plus vocal au point d’inquiéter les voisins
tiendrait le plus longtemps une promesse d’abstinence`),
    duo: L(`
Un plan à trois avec un ex et un inconnu|Un plan à trois avec deux personnes de ce groupe
Dominer toute ta vie|Être dominé toute ta vie
Que ton historique porno soit lu ici|Que tes bruits soient diffusés ici
Une nuit incroyable avec quelqu’un que tu détestes|Une nuit ratée avec quelqu’un que tu aimes
Plus jamais de sexe oral|Plus jamais de préliminaires avec les mains
Des orgasmes de dix secondes tous les jours|Un orgasme de dix minutes par an
Le faire devant un public silencieux|Le faire devant un jury qui note
Ton partenaire crie le prénom de ton meilleur ami|Ton partenaire s’endort en plein milieu
Raconter ton fantasme le plus sale ce soir|Laisser quelqu’un d’ici essayer de le deviner
Regarder ton partenaire avec quelqu’un d’autre|Qu’il te regarde avec quelqu’un d’autre
Toujours être celui ou celle qui commence|Ne jamais pouvoir commencer
Une vidéo de toi que seuls tes amis verront|Une vidéo que seuls des inconnus verront
Avaler|Recracher
Coucher avec ton patron une fois|Avec ton ex toxique tous les mois
Menottes dont on a perdu la clé|Bandeau, et une voix que tu ne reconnais pas`),
    defi: L(`
Quel est ton fantasme le plus sale, celui que tu n’as jamais raconté ?|Fais la bande-annonce de ta dernière nuit torride, voix grave obligatoire.
Avec qui ici pourrais-tu coucher sans que ça gâche tout ?|Simule le plus grand orgasme de l’histoire du cinéma. Le groupe vote pour l’oscar.
Raconte ta pire nuit, du début jusqu’à la fuite.|Explique une position à voix haute comme un moniteur d’auto-école.
As-tu déjà trompé, ou été la personne avec qui on trompe ?|Montre avec deux coussins la position la plus surestimée.
Quelle est la chose la plus osée qu’on t’ait demandée, et as-tu dit oui ?|Dicte un sexto digne de ce nom. Personne ne l’envoie, tout le monde juge.
Quel est ton record, et de quoi ?|Donne une leçon d’éducation sexuelle à la manière d’un commentateur de rugby.
Qu’est-ce que tu as cherché en dernier sur un site pour adultes ?|Fais un strip-tease d’un seul vêtement, au choix, le plus dramatique possible.
Quelle personne ici aurait le plus à t’apprendre, et pourquoi ?|Imite trois personnes du groupe en plein orgasme. Elles te notent sur 10.
Qu’est-ce que tu fais au lit en étant sûr d’être le meilleur ?|Négocie un plan à trois avec deux volontaires, comme si vous signiez l’achat d’un chalet.
Raconte la dernière fois que tu l’as fait en pensant à quelqu’un d’autre.|Invente trois noms de positions et décris-les avec sérieux.`),
    combien: L(`
ont déjà fait un plan à plusieurs
ont couché avec une personne présente ce soir
ont déjà trompé quelqu’un
diraient oui à un plan à trois avec les bonnes personnes
ont déjà fait l’amour au travail
se sont filmés au moins une fois
ont regardé du porno ces trois derniers jours
ont un fantasme qu’ils n’avoueraient pas ce soir
ont eu plus de dix partenaires
ont déjà testé la porte de derrière`),
    auteur: L(`
Ton fantasme, en version titre de journal
La pire chose entendue pendant l’acte
Ton nom de star du porno
Ce que tu voudrais qu’on te fasse, en quatre mots
La chose la plus sale que tu assumes
Ta note de satisfaction client, rédigée par ton dernier partenaire`),
  },
  // Niveau CUCU : entre adultes, tout le monde d'accord, joker toujours permis.
  {
    jamais: L(`
baisé dans des toilettes de bar
eu un orgasme si bruyant que quelqu’un s’est plaint
sucé ou léché quelqu’un dans une voiture en marche
couché avec deux personnes qui se connaissaient sans leur dire
joui en moins d’une minute et prétendu que c’était voulu
gardé mes chaussettes du début à la fin
fait un plan cul avec quelqu’un dont je déteste encore la voix
utilisé un jouet dans un lieu public
envoyé la même photo osée à deux personnes différentes
reçu une facture de pressing à cause du sexe
continué alors que le lit venait de casser
fait l’amour avec la télé allumée, et suivi l’émission
couché avec quelqu’un uniquement pour son appartement
eu une marque dans le cou à cacher au travail ou en famille
avalé par politesse
essayé une position et fini avec une vraie blessure
été interrompu par un animal qui regardait
goûté un lubrifiant parfumé et trouvé ça très bon
piqué du nez en plein milieu
demandé une fessée et trouvé ça bien trop timide
relu mes vieux sextos pour me remettre dans l’ambiance
eu un plan cul régulier que tout le groupe connaît
fait l’amour dans le lit d’un ami pendant sa fête
joué au patient, au prof ou au plombier
crié « oui » alors que je pensais aux courses
pris un cours, lu un guide ou regardé un tuto pour mieux sucer ou lécher
couché avec quelqu’un trouvé moins d’une heure avant
porté un jouet sous mes vêtements toute une soirée`),
    vote: L(`
a la meilleure technique avec la langue, d’après toi
ferait payer l’entrée de sa chambre
a une playlist spéciale baise, et elle est honteuse
réveille l’immeuble entier un mardi soir
a déjà vidé une boîte de préservatifs en un week-end
sortirait le fouet dès le deuxième rendez-vous
demanderait une pause pour manger au milieu
donnerait des notes, avec des commentaires
a un tiroir à jouets plus rempli que son frigo
serait élu employé du mois dans un sex-shop
dirait « merci, bonne soirée » juste après l’orgasme
tiendrait trente secondes, montre en main
a les goûts les plus sales derrière sa tête d’ange
filmerait tout, avec trois angles et un éclairage
se ferait attacher sans poser une seule question
a déjà fait des choses avec un légume
accepterait un plan à quatre par pure curiosité
parle le plus sale quand la lumière s’éteint
finirait à poil à cette soirée si on ne le surveillait pas
a le meilleur cul du groupe
baiserait dans un télésiège, et l’a peut-être déjà fait
aurait le plus de succès avec un compte payant`),
    duo: L(`
Un partenaire qui jouit en dix secondes|Un partenaire qui ne finit jamais
Sucer ou lécher pendant une heure|Recevoir pendant une heure sans avoir le droit de jouir
Un plan à trois où tu regardes|Un plan à trois où tout le monde te regarde
Baiser sur une bande-son de cor des Alpes|Baiser sur le générique du téléjournal
Une fessée à chaque mensonge|Un vêtement en moins à chaque mensonge
Un amant monté comme un âne et nul|Un petit gabarit de génie
Gémir en suisse allemand|Gémir comme une chèvre
Ne plus jamais jouir accompagné|Ne plus jamais jouir seul
Ton jouet préféré vibre en pleine réunion|Ton sexto s’affiche en pleine réunion
Le faire dans un télésiège à moins dix|Le faire dans un sauna à nonante
Que ta mère trouve tes jouets|Que ta mère te demande comment ils marchent
Être attaché par la meilleure personne d’ici|Attacher la meilleure personne d’ici
Du sexe génial une fois par an|Du sexe moyen tous les jours
Ton ex dans le lit d’à côté|Ton patron dans le lit d’à côté
Porter une laisse toute une soirée|La tenir toute une soirée
Dire ton fantasme à voix haute dans le train|Entendre celui de tes parents
Un orgasme à chaque éternuement|Un éternuement à chaque orgasme
Coucher avec ton clone|Regarder ton clone coucher avec ton ex`),
    defi: L(`
Quelle est ta spécialité au lit, celle pour laquelle on te rappelle ?|Fais la publicité télé de ta spécialité au lit, avec slogan.
Où aimes-tu jouir, et où as-tu déjà eu le plus honte de le faire ?|Commente une nuit torride comme une finale de Coupe du monde, pendant 30 secondes.
Raconte ton meilleur orgasme : lieu, durée, dégâts.|Joue ton propre orgasme en trois versions : timide, normal et opéra.
Quel est le truc le plus sale que tu as dit au lit ?|Lis ton dernier message envoyé comme si c’était un sexto.
Avec quelles deux personnes d’ici ferais-tu un plan à trois ?|Fais passer un entretien d’embauche à quelqu’un pour un plan cul.
Quelle pratique as-tu testée une fois, et plus jamais ?|Prends deux ustensiles de cuisine et montre ta position préférée avec.
Taille, durée, bruit : qu’est-ce qui compte le plus pour toi ?|Mets un préservatif imaginaire sur une bouteille, les yeux fermés, en expliquant tout.
Quel est ton jouet préféré, et à quoi ressemble-t-il ?|Vends un jouet pour adultes au groupe, façon téléachat.
Combien de fois par semaine, honnêtement, seul compris ?|Mime trois positions. Si le groupe en reconnaît deux, tu gagnes.
Quel a été ton pire coup, et que faisait cette personne de si terrible ?|Rejoue ton pire coup au lit, tout seul, avec un coussin.
Qu’est-ce que tu regardes quand tu regardes du porno ?|Invente le titre et le résumé d’un film pour adultes tourné en Valais.
As-tu déjà joui en pensant à quelqu’un d’ici ?|Écris un sexto de dix mots pour quelqu’un d’absent. Lis-le, sans l’envoyer.
Quel est le plus grand nombre de fois en une nuit ?|Fais dix pompes en gémissant à chacune. Le groupe compte.
Quelle est la partie du corps qu’on oublie toujours chez toi ?|Dessine un sexe les yeux fermés. Le groupe signe l’œuvre.
Domines-tu, ou te laisses-tu faire ? Donne un exemple précis.|Donne des ordres au groupe pendant une minute, voix de dominatrice ou de dominateur.
Quel est ton plus gros mensonge à propos du sexe ?|Fais un discours de remerciement pour l’oscar du meilleur coup.`),
    combien: L(`
ont joui aujourd’hui
ont des jouets chez eux, là, maintenant
diraient oui à un plan à trois ce soir
ont déjà baisé dans la nature
ont déjà été attachés
aiment la fessée, donnée ou reçue
ont déjà payé pour du contenu coquin
ont déjà joui en pensant à quelqu’un d’ici
ont déjà couché avec plus de deux personnes en une semaine
ne portent pas de sous-vêtements ce soir
ont déjà léché quelque chose de comestible sur quelqu’un
pensent être le meilleur coup de la pièce`),
    auteur: L(`
Ta meilleure technique, expliquée comme une recette de cuisine
Ce que tu cries, ou aimerais crier, au moment de jouir
Le surnom que mérite ton sexe
Ton plus gros fantasme, en version annonce immobilière
La règle numéro un de ton lit
Une phrase de drague tellement sale qu’elle pourrait marcher
Le pire endroit où tu as joui
Le message que tu enverrais à ton meilleur plan cul
Ce que ton matelas dirait de toi
Ta position préférée, renommée par tes soins`),
    quiz: L(`
Selon une étude menée dans cinq pays, combien dure un rapport, à la médiane ?|Environ 5 minutes|Environ 15 minutes|Environ 25 minutes|Environ 40 minutes
Combien de fibres nerveuses compte un clitoris, selon une étude de 2022 ?|Plus de 10 000|Environ 500|Environ 2 000|Environ 100 000
Quel animal a un pénis en forme de tire-bouchon ?|Le canard|Le cheval|Le chien|Le lapin
Quel animal a le plus long pénis par rapport à sa taille ?|La balane, un petit crustacé|La baleine bleue|L’éléphant|L’âne
Quels singes règlent souvent leurs disputes par le sexe ?|Les bonobos|Les gorilles|Les ouistitis|Les babouins
Quelle fleur tire son nom du mot grec pour « testicule » ?|L’orchidée|La tulipe|Le lys|La pivoine
Que voulait dire « vagina » en latin ?|Un fourreau d’épée|Une grotte|Un coquillage|Une fleur
Que devait soigner le Viagra, au départ ?|Des problèmes de cœur|La calvitie|Le mal de dos|L’insomnie
Combien de jours par an une femelle panda est-elle fertile ?|Un à trois|Une dizaine|Une trentaine|Toute l’année
Comment s’appelle la peur du sexe ?|La génophobie|La coulrophobie|La nomophobie|La taphophobie`),
    gages: L(`
Le groupe choisit ton nom de star du porno. Tu le portes jusqu’à demain.
Réponds à trois questions CUCU du groupe. Un seul joker.
Fais un strip-tease d’un seul vêtement, sur la musique choisie par le groupe.
Raconte ton pire coup, avec les bruitages.
Termine toutes tes phrases par « …et j’en redemande » pendant 20 minutes.
Fais un défilé sexy à travers la pièce. Le groupe note sur 10.
Lis une recette de fondue avec la voix la plus chaude possible.
Présente-toi à chaque personne comme à un rendez-vous coquin raté.
Dessine ta position préférée. Le dessin reste affiché toute la soirée.
Appelle tout le monde « mon chaton » pendant une demi-heure.`),
  },
];

/* Réveillon • une série écrite pour les amis de longue date */
[
  ['fait semblant de ne pas reconnaître un flirt devant mes potes','préparé une réponse avec le groupe puis envoyé juste « haha »','annulé un date pour finir la soirée avec les gars'],
  ['attendu que mes potes partent pour rappeler la personne que je venais de critiquer','envoyé une photo suggestive puis vérifié dix fois le destinataire','raconté une nuit incroyable en oubliant de préciser qu’on avait surtout parlé'],
  ['fait une pause en plein sexe pour chercher comment arrêter une alarme','prétendu connaître une position avant de la chercher aux toilettes','croisé un ancien plan cul alors que je racontais notre histoire'],
  ['demandé un conseil à CUCU en précisant « c’est pour un pote »','tenté une position dont je suis ressorti avec une crampe et moins de dignité','donné un conseil sexuel avec une assurance inversement proportionnelle à mon expérience']
].forEach((questions,i) => module.exports[i].jamais.push(...questions));
module.exports[3].combien.push('ont déjà testé un conseil de CUCU sans jamais lui faire de retour','ont raconté au groupe une version très arrangée de leur première fois','ont déjà renoncé à coucher avec quelqu’un parce que la logistique devenait trop compliquée');

[
  [
    "prétexté un oubli pour revoir quelqu’un",
    "fait semblant de m’intéresser à un sport pour plaire",
    "demandé trois avis pour répondre à un simple cœur",
    "reconnu un crush à sa façon de marcher",
    "gardé une place libre à côté de moi en espérant une personne précise"
  ],
  [
    "embrassé quelqu’un puis attendu le lendemain pour demander son prénom",
    "rédigé un message de rupture pour un ami",
    "repris contact avec un ex après avoir juré que c’était fini",
    "fait passer un rendez-vous pour une simple sortie entre potes",
    "eu un faible pour deux personnes du même groupe en même temps"
  ],
  [
    "fait semblant de dormir pour éviter une discussion après le sexe",
    "interrompu un moment intime parce qu’un pote appelait pour la troisième fois",
    "découvert que mon plan cul avait donné un surnom à notre arrangement",
    "acheté de la lingerie avec quelqu’un dès le premier rendez-vous",
    "repensé à une ancienne aventure pendant un rendez-vous avec quelqu’un d’autre"
  ],
  [
    "fait une recherche sur une pratique sexuelle après une explication beaucoup trop sûre de CUCU",
    "annoncé une nuit de folie avant de m’endormir pendant le film",
    "inventé une excuse sportive pour expliquer un suçon",
    "sous-estimé à quel point les murs d’un chalet pouvaient être fins",
    "reçu un conseil de drague de CUCU qui a réellement fonctionné"
  ]
].forEach((cards,i) => module.exports[i].jamais.push(...cards));
