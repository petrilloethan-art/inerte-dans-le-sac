// Questions pimentées, entre adultes d'accord : 1 coquin, 2 chaud, 3 sans filtre.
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
Quelle personne ici aurait le plus à t’apprendre, et pourquoi ?|Imite chaque personne du groupe au moment fatidique. Trois au maximum.
Qu’est-ce que tu fais au lit en étant sûr d’être le meilleur ?|Négocie un plan à trois comme un contrat immobilier avec deux volontaires.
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
];
