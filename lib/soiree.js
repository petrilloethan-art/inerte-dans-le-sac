// Questions de soirée entre amis. Une ligne = une question. « | » sépare les réponses ou les options.
const L = s => s.trim().split('\n').map(l => l.trim()).filter(Boolean);

exports.probable = L(`
Qui répond « j’arrive » alors qu’il est encore sous la douche ?
Qui va vomir en premier ce soir ?
Qui va envoyer un message à son ex avant 3 h du matin ?
Qui a le plus de conversations qu’il ne faut surtout pas ouvrir ?
Qui stalke le mieux sur Insta ?
Qui a déjà liké une photo de 2017 par accident ?
Qui ghosterait quelqu’un après trois mois de discussion ?
Qui tomberait amoureux d’un barman en deux verres ?
Qui finirait dans une story qu’il ne se rappelle pas ?
Qui aurait un OnlyFans secret ?
Qui gagnerait le plus d’argent avec cet OnlyFans ?
Qui pourrait embrasser tout le monde dans cette pièce ?
Qui ment le plus sur son nombre de conquêtes ?
Qui a la pire hygiène, mais personne n’ose lui dire ?
Qui se ferait recaler à l’entrée d’une boîte ?
Qui dirait « je bois plus jamais » demain à midi ?
Qui aurait besoin d’une thérapie avant d’être en couple ?
Qui est toxique et le sait très bien ?
Qui est toxique et ne le sait pas du tout ?
Qui sortirait avec l’ex d’un pote ?
Qui balancerait le groupe entier à la police en deux minutes ?
Qui parle le plus dans le dos des autres ?
Qui a déjà raconté un secret du groupe ?
Qui va pleurer ce soir ?
Qui finirait la nuit dans le mauvais lit ?
Qui peut se faire virer d’un Uber ?
Qui a le téléphone le plus compromettant ?
Qui coucherait pour une bonne place en festival ?
Qui tiendrait le moins longtemps sans sexe ?
Qui a le plus de red flags ?
Qui drague tout ce qui bouge ?
Qui se croit discret quand il est bourré ?
Qui commande un kebab et l’oublie sur le trottoir ?
Qui a déjà pissé dans un endroit vraiment honteux ?
Qui ferait semblant de dormir pour éviter de payer le taxi ?
Qui doit encore de l’argent à quelqu’un ici ?
Qui serait le pire coloc du monde ?
Qui aurait trois enfants de trois personnes différentes ?
Qui se marierait à Las Vegas ce week-end ?
Qui divorcerait la semaine d’après ?
Qui passerait à la télé pour une histoire gênante ?
Qui participerait à une télé-réalité de couple et finirait seul ?
Qui a le pire goût en mecs ou en meufs ?
Qui serait chaud pour un plan à trois mais paniquerait au moment venu ?
Qui a déjà couché avec quelqu’un juste pour l’appart ?
Qui se vante le plus pour pas grand-chose ?
Qui a la playlist de cul la plus gênante ?
Qui enverrait un vocal de six minutes en étant bourré ?
Qui supprimerait ses messages le lendemain ?
Qui mettrait un pote en copie d’un screen par erreur ?
Qui réveillerait tout le monde pour un after ?
Qui dort toujours en premier, et se fait dessiner dessus ?
Qui se bat pour une place à l’avant de la voiture ?
Qui perdrait ses chaussures en boîte ?
Qui embrasserait un pote pour gagner 50 balles ?
Qui le ferait pour 5 balles ?
Qui a une vie sexuelle plus intéressante qu’il ne le dit ?
Qui n’a rien fait depuis si longtemps que c’en est inquiétant ?
Qui dirait « je t’aime » au bout de deux semaines ?
Qui garderait un date payant jusqu’au dessert avant de partir ?
Qui tomberait enceinte ou mettrait quelqu’un enceinte par accident ?
Qui a la meilleure tête de coupable ?
Qui vendrait un pote pour 10 000 € ?
Qui survivrait le moins longtemps dans un film d’horreur ?
Qui serait le tueur dans ce même film ?
Qui a le crush le plus évident de la soirée ?
Qui rentrerait avec le DJ ?
Qui passe plus de temps à filmer la soirée qu’à la vivre ?
Qui a le rire le plus gênant au cinéma ?
Qui ferait un burn-out après deux jours de vrai travail ?
Qui finirait influenceur pour du thé détox ?
Qui tromperait en premier s’il était sûr de ne jamais être pris ?
Qui ferait une scène de jalousie devant tout le monde ?
Qui pardonnerait une tromperie beaucoup trop vite ?
Qui a le meilleur potentiel mais fait tout pour le gâcher ?`);

// Deux joueurs tirés au sort s'affrontent, le groupe tranche.
exports.duo = L(`
Qui embrasse le mieux ?
Qui est le plus chaud au lit ?
Qui a eu le plus de râteaux ?
Qui craquerait en premier pour l’autre ?
Qui a le plus beau cul ?
Qui drague le plus mal ?
Qui tient le mieux l’alcool ?
Qui finirait en prison ?
Qui ment le mieux ?
Qui est le plus radin ?
Qui a le pire ex ?
Qui serait le plus jaloux en couple ?
Qui ferait le meilleur strip-tease ?
Qui a le plus de dossiers sur le groupe ?
Qui gagnerait une bagarre ?
Qui pleurerait en premier pendant cette bagarre ?
Qui s’habille le mieux ?
Qui sent le meilleur ?
Qui ronfle le plus fort ?
Qui est le plus fidèle ?
Qui est le plus susceptible ?
Qui aurait le plus de matchs ce soir ?
Avec qui tu passerais un mois en coloc ?
À qui tu confierais ton téléphone déverrouillé ?
Avec qui tu partirais en vacances à deux ?
Qui tu appellerais à 4 h du matin pour venir te chercher ?
Qui ferait le meilleur parent ?
Qui serait le premier à vendre des photos de ses pieds ?
Qui est le plus beau bourré ?
Qui danse le plus mal ?
Qui a le plus de choses à cacher ?
Qui survivrait une semaine sans téléphone ?
Qui devrait payer la prochaine tournée ?
Qui est le plus sexy, sans discuter ?
Qui ferait le meilleur coup d’un soir ?
Qui tu présenterais à tes parents ?`);

exports.jamais = L(`
Je n’ai jamais envoyé un message à mon ex en étant bourré.
Je n’ai jamais vomi dans un Uber ou un taxi.
Je n’ai jamais regardé qui avait vu ma story juste pour une personne.
Je n’ai jamais créé un faux compte pour stalker quelqu’un.
Je n’ai jamais couché avec quelqu’un dont j’avais oublié le prénom.
Je n’ai jamais fait semblant de jouir.
Je n’ai jamais eu une situationship qui a duré beaucoup trop longtemps.
Je n’ai jamais envoyé un screen à la personne concernée.
Je n’ai jamais embrassé quelqu’un de cette pièce.
Je n’ai jamais eu envie d’embrasser quelqu’un de cette pièce.
Je n’ai jamais ghosté quelqu’un que j’aimais bien.
Je n’ai jamais fouillé dans le téléphone de mon mec ou de ma meuf.
Je n’ai jamais été chopé en train de fouiller.
Je n’ai jamais dit « je suis bientôt là » depuis mon lit.
Je n’ai jamais fini une soirée sans savoir comment j’étais rentré.
Je n’ai jamais dormi dans une baignoire, un couloir ou une cage d’escalier.
Je n’ai jamais envoyé une photo que je regrette.
Je n’ai jamais eu un crush sur le mec ou la meuf d’un pote.
Je n’ai jamais couché avec deux personnes la même semaine.
Je n’ai jamais fait l’amour dans une voiture.
Je n’ai jamais été réveillé par les parents de l’autre.
Je n’ai jamais menti pour annuler une soirée et été vu ailleurs.
Je n’ai jamais volé un truc dans un bar.
Je n’ai jamais pissé dans une piscine, un lavabo ou une douche.
Je n’ai jamais pleuré aux toilettes en boîte.
Je n’ai jamais dragué uniquement pour me faire payer un verre.
Je n’ai jamais été amoureux de deux personnes en même temps.
Je n’ai jamais liké une très vieille photo par accident.
Je n’ai jamais été viré d’un bar ou d’une boîte.
Je n’ai jamais dit « je t’aime » juste pour ne pas créer de malaise.
Je n’ai jamais quitté quelqu’un par message.
Je n’ai jamais été largué par message.
Je n’ai jamais fait croire que j’étais en couple pour fuir un lourd.
Je n’ai jamais fumé un truc sans savoir ce que c’était.
Je n’ai jamais été en cours ou au boulot encore bourré.
Je n’ai jamais mangé un truc par terre après une soirée.
Je n’ai jamais eu un trou noir de plus de trois heures.
Je n’ai jamais reçu une photo que je n’avais pas demandée.
Je n’ai jamais embrassé un pote « pour rigoler ».
Je n’ai jamais repris contact avec un ex uniquement parce que je m’ennuyais.
Je n’ai jamais mis un pote dans la merde pour me couvrir.
Je n’ai jamais dit du mal de quelqu’un présent ce soir.
Je n’ai jamais fait un jaloux exprès.
Je n’ai jamais eu une dispute par stories interposées.
Je n’ai jamais eu un rendez-vous tellement nul que je suis parti par derrière.
Je n’ai jamais été sur une appli de rencontre en étant en couple.
Je n’ai jamais matché avec quelqu’un de ma famille ou de mon boulot.
Je n’ai jamais mis plus de temps à choisir un filtre qu’à me doucher.
Je n’ai jamais dépensé plus de 200 € en une soirée.
Je n’ai jamais fait semblant d’être sobre devant mes parents.
Je n’ai jamais fait l’amour chez les parents de quelqu’un, eux à côté.
Je n’ai jamais entendu mes parents. Oui, ça.
Je n’ai jamais simulé un appel pour fuir une conversation.
Je n’ai jamais fait un test de grossesse, ou attendu le résultat en panique.
Je n’ai jamais été le plan B de quelqu’un.
Je n’ai jamais gardé un vêtement d’un ex.
Je n’ai jamais dormi avec quelqu’un en jurant qu’il ne se passerait rien.
Je n’ai jamais eu un surnom que je refuse de révéler.
Je n’ai jamais dansé sur une table ou un bar.
Je n’ai jamais eu un suçon à cacher.
Je n’ai jamais regardé du porno au boulot ou en cours.
Je n’ai jamais été surpris tout seul en pleine action.
Je n’ai jamais parlé à quelqu’un uniquement parce qu’il avait une piscine.
Je n’ai jamais payé quelqu’un pour faire mes devoirs ou mon boulot.
Je n’ai jamais perdu mon téléphone en soirée.`);

exports.dilemme = L(`
Lire tes messages à voix haute|Montrer ta galerie photo
Coucher avec ton ex|Coucher avec le mec ou la meuf de ton pire ennemi
Plus jamais d’alcool|Plus jamais de sexe
Sortir avec un canon débile|Sortir avec un génie moche
Que ta mère voie ton historique|Que ton boss voie ton historique
Une nuit avec la personne à ta gauche|Une nuit avec la personne à ta droite
Être cocu sans le savoir|Tromper et vivre avec
Un pote qui te doit 500 €|Un pote à qui tu dois 500 €
Vomir sur ton crush|Que ton crush te vomisse dessus
Embrasser quelqu’un qui a mangé de l’ail|Embrasser un cendrier
Du sexe génial avec quelqu’un d’insupportable|Du sexe nul avec l’amour de ta vie
Perdre ton téléphone en soirée|Perdre ton pantalon en soirée
Que tout le monde sache avec qui tu as couché|Ne jamais savoir avec qui ton partenaire a couché
Un date qui parle de son ex toute la soirée|Un date qui filme tout pour ses stories
Être célibataire à vie|Être en couple avec ton pire ex à vie
Ne plus jamais pouvoir mentir|Ne plus jamais pouvoir dire non
Un plan à trois avec deux potes|Un plan à trois avec deux inconnus
Entendre tes parents tous les soirs|Que tes parents t’entendent tous les soirs
Gueule de bois tous les lundis|Dernier bus raté tous les samedis
Boire un shot de vinaigre|Lécher le sol de la cuisine
Un tatouage choisi par le groupe|Une coupe de cheveux choisie par le groupe
Tous tes ex dans la même pièce|Tous les ex de ton partenaire dans la même pièce
Être le plus moche d’un groupe de canons|Être le plus beau d’un groupe de moches
Poster ta dernière photo supprimée|Poster ta dernière recherche
Un mois sans téléphone|Six mois sans sexe
Dire la vérité sur chacun ici|Que chacun dise la vérité sur toi
Être riche et détesté|Être fauché et adoré
Sortir en boîte avec tes parents|Regarder du porno avec tes potes en silence
Un partenaire qui ronfle|Un partenaire qui parle de toi en dormant
Un gros mensonge qui te rend heureux|Une vérité qui te détruit
Prendre une balle pour ton meilleur pote|Prendre sa place dans un divorce
Te faire larguer le jour de ton anniversaire|Te faire larguer devant tout le monde
Ne plus jamais te brosser les dents|Ne plus jamais changer de caleçon ou de culotte
Un bisou à ton voisin, là maintenant|Cul sec, là maintenant
Finir la soirée avec la personne la plus bourrée|Finir la soirée à tout ranger seul
Un ex qui réussit|Un ex qui te supplie de revenir
Avoir toujours l’air bourré|N’être jamais bourré, même en buvant
Que ton crush lise ton journal intime|Que tes potes le lisent au micro
Coucher une fois avec une star|Avoir son numéro et être son pote
Être surpris nu par tes voisins|Surprendre tes voisins nus tous les matins
Partir en vacances avec ton ex|Partir en vacances avec tes beaux-parents
Être bon au lit et nul en amour|Être parfait en amour et nul au lit
Payer toutes les tournées ce soir|Conduire tout le monde pendant un an
Un suçon énorme avant un entretien|Une haleine horrible avant un date
Envoyer « tu me manques » à ton dernier ex|Envoyer « on doit parler » à ta mère`);

// Green flag ou red flag : la minorité boit.
exports.flag = L(`
Il ou elle est encore pote avec tous ses ex.
Il ou elle ne poste jamais une photo de toi.
Il ou elle répond en deux secondes, à toute heure.
Il ou elle a mis ton prénom avec le nom de l’appli : « Léa Tinder ».
Il ou elle appelle sa mère tous les jours.
Il ou elle te demande ton signe avant ton prénom.
Il ou elle partage sa localisation en permanence.
Il ou elle veut la tienne aussi.
Il ou elle n’a jamais été en couple, à 28 ans.
Il ou elle dit « mes ex sont tous fous ».
Il ou elle ne boit pas une goutte d’alcool.
Il ou elle a un chien et dort avec.
Il ou elle garde ses chaussettes pendant.
Il ou elle propose de partager l’addition au centime près.
Il ou elle paie tout, tout le temps.
Il ou elle a le même mot de passe partout, et te le donne.
Il ou elle retourne toujours son téléphone face contre table.
Il ou elle dit « je t’aime » au bout de dix jours.
Il ou elle est sur les applis « juste pour voir ».
Il ou elle a un matelas posé par terre.
Il ou elle n’a qu’un seul oreiller.
Il ou elle a une serviette pour tout le corps, et c’est la même depuis lundi.
Il ou elle fait du bruit en mangeant.
Il ou elle a plus de 5 000 abonnés.
Il ou elle suit trois cents modèles en maillot.
Il ou elle veut attendre avant de coucher.
Il ou elle veut coucher dès le premier soir.
Il ou elle a déjà choisi le prénom de vos enfants.
Il ou elle parle mal aux serveurs.
Il ou elle pleure devant les films.
Il ou elle filme les concerts en entier.
Il ou elle fait des vocaux de quatre minutes.
Il ou elle met « ok. » avec un point.
Il ou elle vit encore chez ses parents à 30 ans.
Il ou elle a un meilleur pote du sexe qui l’attire.
Il ou elle a déjà trompé, mais l’a avoué tout seul.
Il ou elle rit à ses propres blagues.
Il ou elle a une photo de son ex encore en ligne.
Il ou elle connaît ton historique Insta depuis 2016.
Il ou elle dit « je suis très direct » avant d’être méchant.
Il ou elle a une playlist prévue pour le sexe.
Il ou elle te présente à ses potes le premier soir.
Il ou elle fait du sport à 6 h du matin.
Il ou elle met de la crypto dans toutes les conversations.`);

// Sondage secret : oui ou non, puis on devine combien ont dit oui.
exports.combien = L(`
ont déjà menti ce soir
ont un crush sur quelqu’un ici
ont couché avec quelqu’un ces deux dernières semaines
ont déjà trompé quelqu’un
sont encore un peu amoureux d’un ex
ont une photo nue de quelqu’un dans leur téléphone
ont une photo nue d’eux-mêmes dans leur téléphone
ont déjà fouillé le téléphone de quelqu’un
ont parlé en mal d’une personne ici cette semaine
trouvent quelqu’un ici vraiment sexy
ont déjà eu envie de quitter cette soirée
sont déjà un peu bourrés
ont stalké quelqu’un aujourd’hui
ont une appli de rencontre installée en ce moment
ont déjà simulé
ont déjà eu un trou noir complet
pourraient embrasser la personne à leur gauche
se trouvent plus beaux que la moyenne du groupe
ont déjà pleuré à cause d’un pote présent
ont un secret qui choquerait tout le groupe
ont déjà fait un plan à trois
accepteraient un plan à trois ce mois-ci
ont déjà envoyé un sexto à la mauvaise personne
ont déjà pissé dans la douche cette semaine
ont déjà volé dans un magasin
ont bu plus de trois soirs cette semaine
doivent de l’argent à quelqu’un ici
ont déjà couché dans un lieu public
regardent du porno au moins une fois par semaine
ont un ex bloqué partout
ont déjà été bloqués par un ex
ont déjà eu un crush sur un prof
ont répondu « haha » sans avoir ri aujourd’hui
finiraient avec quelqu’un d’ici si vous étiez les derniers sur Terre
ont déjà fait semblant d’être malades cette année
sortiraient avec quelqu’un pour son argent
ont déjà embrassé quelqu’un du même sexe
ont un tatouage ou une photo qu’ils regrettent
pensent gagner cette partie
rentreront seuls ce soir, à leur avis`);

// Chacun écrit une réponse anonyme, on devine les auteurs.
exports.auteur = L(`
Ta pire honte bourré, en une phrase
Ton meilleur mensonge pour annuler un date
La chose la plus conne que tu aies faite pour un crush
Ton type d’ex en trois mots
Ton red flag, honnêtement
Le pire endroit où tu t’es réveillé
Ce que tu penses vraiment du dernier ex d’un pote d’ici
Ta technique de drague après quatre verres
Le message que tu as failli envoyer ce soir
La dernière chose que tu as cherchée sur ton téléphone
Ton pire date en cinq mots
Le nom de ton futur OnlyFans
Ce que dirait ton ex de toi devant un juge
Le surnom que tu donnes à ton ex avec tes potes
Ta pire excuse pour ne pas répondre
Un truc que tu fais seul et que tu n’avoueras jamais
La pire phrase entendue au lit
Ton fantasme version tout public
Une opinion qui va te faire détester ce soir
Ce que tu ferais avec la personne à ta droite sur une île déserte
Le cadeau le plus nul que tu aies fait
Ta bio de rencontre si tu étais honnête
Le truc le plus illégal que tu aies fait
Ce que tes parents ne doivent jamais apprendre
Ta dernière pensée avant de vomir
Ton cri de guerre en soirée
Le prénom que tu ne pourras plus jamais donner à un enfant
La chose la plus chère que tu aies cassée bourré
Ta pire décision de l’année
Le compliment le plus gênant que tu aies reçu
Ce que tu volerais ici si personne ne regardait
Ton excuse si on trouvait ton historique
Le titre de ton sex-tape
La règle que tu ajouterais à ce groupe
Le défaut de la personne à ta gauche, gentiment
Ta phrase pour rentrer avec quelqu’un
La chanson que tu refuses d’assumer
Ta plus grosse douille de l’année`);

// Sur la sellette : vérité | action
exports.defi = L(`
C’est qui ton crush, là, maintenant ?|Laisse le groupe écrire ta prochaine story. Tu peux refuser une seule proposition.
Avec qui ici tu pourrais coucher ?|Fais ta meilleure danse sensuelle pendant 20 secondes.
C’est quoi ton pire coup, et pourquoi ?|Appelle un pote absent et chante-lui « Joyeux anniversaire ».
T’as déjà trompé ? Raconte.|Drague la personne en face de toi. Elle te met une note sur 10.
Le dernier mensonge que t’as dit à quelqu’un ici ?|Lis à voix haute ton dernier message envoyé.
Tu changerais quoi chez la personne à ta gauche ?|Échange ton haut avec quelqu’un d’accord jusqu’à la prochaine épreuve.
La dernière fois que t’as pleuré, c’était pour quoi ?|Imite quelqu’un du groupe en train d’embrasser.
Combien de personnes t’as embrassées cette année ?|Montre la photo la plus moche de toi dans ton téléphone.
Quel pote ici te saoule le plus en ce moment ?|Fais dix pompes. À chaque pompe, un compliment à quelqu’un.
T’as déjà eu envie de sortir avec l’ex d’un pote ? Lequel ?|Parle comme un influenceur jusqu’à ton prochain tour.
C’est quoi le truc le plus gênant que tes parents ont trouvé ?|Fais un tour d’appart en marchant comme sur un podium.
Ton plus gros râteau, en détail ?|Demande en mariage la personne à ta droite, genou à terre.
T’as déjà fait semblant avec quelqu’un ? Il s’en est rendu compte ?|Simule un orgasme. Le groupe note.
Qui ici t’inviterais jamais à ton mariage ?|Laisse quelqu’un fouiller ta galerie pendant 15 secondes.
C’est quoi ton kink le plus soft ?|Vends ton voisin de gauche comme un vendeur de voitures d’occasion.
Quelle est la pire chose que t’as faite bourré ?|Garde un glaçon dans la main jusqu’à ce qu’il fonde.
T’as un compte secret ? Tu suis qui avec ?|Montre ton temps d’écran de la semaine.
Le truc que t’as jamais osé dire à quelqu’un ici ?|Regarde quelqu’un dans les yeux 30 secondes sans rire.
Tu coucherais avec ton ex ce soir ?|Fais un rap sur la personne à ta droite. Quatre lignes minimum.
C’est quoi ton nombre ?|Danse 20 secondes devant tout le monde. Twerk ou slow : le groupe choisit.
Qui est le plus beau ici, sans diplomatie ?|Bois ton verre sans les mains.
T’as déjà volé un truc à un pote ?|Laisse le groupe te faire une coiffure.
Quel message regrettes-tu d’avoir envoyé ce mois-ci ?|Parle uniquement en chuchotant de façon sexy jusqu’à ton prochain tour.
T’as déjà été amoureux d’un pote ici ? Oui ou non.|Fais l’hôtesse de l’air et présente les sorties de secours de l’appart.
Le pire truc que t’as dit dans le dos de quelqu’un ici ?|Fais un massage de nuque de 30 secondes à quelqu’un d’accord.
C’est quoi la chose la plus nulle que t’as faite par jalousie ?|Raconte ta dernière cuite comme un commentateur de foot.
Quel est ton ick absolu chez quelqu’un ?|Mange ou bois un mélange préparé par la personne à ta gauche. Rien de dangereux.
Quelqu’un ici t’a déjà vraiment blessé ? Qui ?|Mets-toi un nom ridicule. Tout le monde doit t’appeler comme ça.
T’as déjà menti sur ta santé, ton âge ou ton couple pour coucher ?|Fais semblant d’être bourré et passe un faux test de police.
Avec qui t’aimerais échanger ta vie pendant une semaine ?|Laisse ton voisin envoyer un emoji à un contact de ton choix.
Ta note honnête au lit, sur 10 ?|Refais ta dernière photo de profil en vrai.
Le secret d’un ex que tu peux balancer ?|Danse avec un objet comme si c’était l’amour de ta vie.
T’as déjà pécho quelqu’un juste pour rendre jaloux ?|Fais deviner une position, tout habillé et avec un coussin.
Tu regardes quoi en premier chez quelqu’un ? La vérité.|Reste en gainage pendant que quelqu’un te pose trois questions.
Si tu devais virer une personne de la soirée, là ?|Fais le tour du groupe et donne à chacun son red flag.
T’as déjà eu honte d’un pote ici en public ?|Appelle ta messagerie et laisse-toi une déclaration d’amour.`);

exports.sept = L(`
Cite 3 excuses pour ne pas revoir quelqu’un
Cite 3 positions
Cite 3 trucs qui tuent l’ambiance au lit
Cite 3 prénoms d’ex du groupe
Cite 3 marques de vodka
Cite 3 trucs qu’on fait bourré et qu’on nie après
Cite 3 rappeurs
Cite 3 red flags
Cite 3 raisons de bloquer quelqu’un
Cite 3 chansons qu’on hurle à 3 h du matin
Cite 3 trucs à ne jamais envoyer à 2 h du matin
Cite 3 endroits où on ne devrait pas coucher
Cite 3 applis que tu ouvres aux toilettes
Cite 3 insultes mignonnes
Cite 3 bars ou boîtes où tu es déjà allé
Cite 3 cocktails
Cite 3 phrases de drague pourries
Cite 3 mensonges qu’on dit à ses parents
Cite 3 trucs qui sentent mauvais en festival
Cite 3 séries qu’on regarde quand on déprime
Cite 3 défauts de la personne à ta droite
Cite 3 qualités de la personne à ta gauche
Cite 3 choses qu’on trouve par terre après une soirée
Cite 3 aliments anti gueule de bois
Cite 3 façons de dire qu’on est bourré
Cite 3 choses qu’on dit au videur
Cite 3 surnoms de couple insupportables
Cite 3 jeux à boire
Cite 3 choses qu’un ex garde toujours
Cite 3 raisons d’arriver en retard au boulot un lundi
Cite 3 trucs qu’on achète bourré en ligne
Cite 3 célébrités qu’on inviterait ce soir
Cite 3 trucs qu’on fait quand le crush répond
Cite 3 filtres ou retouches qu’on abuse
Cite 3 choses qu’on ne dit pas à un premier date
Cite 3 bruits gênants
Cite 3 fast-foods
Cite 3 trucs qu’on cherche en navigation privée
Cite 3 excuses pour ne pas boire
Cite 3 personnes que tu appellerais en garde à vue`);

// La règle dure plusieurs épreuves. {A} et {B} deviennent deux joueurs.
exports.regle = L(`
Interdit de dire un prénom. Chaque oubli, une gorgée.
Interdit de dire « oui » ou « non ». Chaque oubli, une gorgée.
Interdit de dire « boire », « verre » ou « alcool ».
{A} et {B} sont un couple. Dès que l’un boit, l’autre boit aussi.
{A} est la reine ou le roi : on finit chaque phrase par « Majesté » en lui parlant.
{A} est le maître du pouce : quand {A} pose son pouce sur la table, le dernier à l’imiter boit.
{A} est le maître des questions : quiconque répond à une de ses questions boit.
On boit de la main gauche. De la droite pour les gauchers.
Avant chaque gorgée, il faut dire « santé, mes amours ».
{A} doit complimenter {B} avant chaque gorgée.
Celui qui touche son téléphone en dehors du jeu boit.
{A} choisit un mot interdit. Qui le dit boit.
Interdit de montrer du doigt. Les coudes sont acceptés.
{A} parle de soi à la troisième personne. Chaque oubli, une gorgée.
Interdit d’insulter, même gentiment.
{B} est de service : c’est {B} qui ressert tout le monde.
On applaudit chaque fois que {A} finit une phrase.
Chaque fois que quelqu’un dit « genre » ou « du coup », il boit.
{A} et {B} ne se quittent plus : ils restent assis collés.
Interdit de rire aux blagues de {A}.
Quand quelqu’un se lève, il doit envoyer un bisou à {B}.
Tout le monde vouvoie {A}. Chaque « tu » coûte une gorgée.`);

// Bluff : phrase à trou | vraie réponse | leurres
exports.bluff = L(`
Le Viagra était testé au départ pour soigner…|le cœur|la calvitie|la timidité
En Finlande, un championnat du monde très sérieux consiste à porter…|sa femme|son beau-père|un sauna
En 1923, un jockey a gagné une course alors qu’il était…|mort|bourré|assis à l’envers
Pour séduire, certains manchots mâles offrent à leur femelle…|un caillou|un poisson vivant|une danse sur le ventre
Les harengs communiqueraient entre eux en…|pétant|se frottant|clignant des yeux
L’échidné, un petit mammifère australien, a un pénis à…|quatre têtes|deux couleurs|ressort
Félix Faure, président français, est mort à l’Élysée pendant…|une gâterie|un poker|un concours de tartines
Le plus vieux jouet sexuel connu, 28 000 ans, est fait en…|pierre|os de mammouth|cuir
Chaque année en Angleterre, des gens dévalent une colline à la poursuite…|d’un fromage|d’un cochon huilé|d’un tonneau de bière
En Corée du Sud, on organise un concours où il faut…|ne rien faire|pleurer le plus vite|manger en silence
Le premier selfie avec une perche a été breveté…|dans les années 80|en 2009|en 1998
En partant d’un trombone, un Canadien a fini, d’échange en échange, par obtenir…|une maison|un yacht|une fausse fiancée
Le drapeau du Mozambique montre…|une kalachnikov|une girafe|une bière
Les flamants roses sont roses à cause…|de ce qu’ils mangent|du soleil|du stress
À ses débuts, Nintendo vendait…|des cartes à jouer|des préservatifs|du riz soufflé
L’inventeur de la boîte de Pringles a fait mettre ses cendres dans…|une boîte de Pringles|une fusée|son jardin
En 1518, à Strasbourg, une épidémie a forcé des centaines de gens à…|danser sans s’arrêter|rire en dormant|se déshabiller
Le paresseux descend de son arbre une fois par semaine pour…|faire caca|se battre|draguer
En Suisse, il est interdit de posséder un seul…|cochon d’Inde|poisson rouge à l’étroit|perruque
Au Japon, à Noël, beaucoup de gens mangent…|du KFC|des crêpes|des sushis au chocolat
La première caméra reliée à Internet filmait…|une cafetière|une chambre d’étudiant|un parking
Pour blanchir leurs vêtements, les Romains utilisaient…|de l’urine|du vin blanc|de la craie
Buzz Aldrin affirme être le premier homme à avoir, sur la Lune…|pissé|vomi|juré
Avant l’invention de la gomme, on effaçait avec…|de la mie de pain|de la salive|un ongle de chat
Dans Jurassic Park, certains cris de raptors viennent de…|tortues en train de s’accoupler|bébés en colère|fans de foot
En 1386, en Normandie, on a jugé puis pendu…|une truie|une statue|un curé bourré
Une loi russe de Pierre le Grand taxait…|les barbes|les célibataires|les rires
Le village écossais de Dull est jumelé avec une ville américaine nommée…|Boring|Horny|Sleepy
En Espagne, un homme déguisé en diable saute chaque année par-dessus…|des bébés|des jeunes mariés|le maire
Le maire d’honneur d’un village d’Alaska a longtemps été…|un chat|un barman|un élan
La cuillère Barbie, le vrai nom complet de Barbie commence par…|Barbara|Barbarella|Béatrice
Un baiser passionné mobilise environ…|30 muscles|3 muscles|200 muscles
Le record du plus long baiser dépasse…|58 heures|6 heures|8 jours
Le mot « vodka » veut dire à l’origine…|petite eau|feu sacré|courage
Le mot « karaoké » veut dire en japonais…|orchestre vide|voix cassée|nuit de honte
La nomophobie, c’est la peur d’être sans…|téléphone|amis|vêtements
Le whisky, en gaélique, signifie…|eau-de-vie|vieux pote|or brun
Un tégestophile collectionne…|les sous-bocks de bière|les ex|les étiquettes de slip
En 1962, des écoles africaines ont fermé à cause d’une épidémie de…|fous rires|crushs|bâillements
Shizo Kanakuri a terminé le marathon olympique de 1912 en…|54 ans|trois jours|taxi`.replace('La cuillère Barbie, le vrai', 'Le vrai'));

// Imposteur : tout le monde a le premier mot, l'imposteur a le second (ou l'inverse).
exports.imposteur = L(`
Tinder|Vinted
Ex|Crush
Plan cul|Meilleur pote
Gueule de bois|Grippe
Boîte de nuit|Salle de sport
Videur|Policier
Vodka|Tequila
Shot|Sirop pour la toux
Festival|Camping
Story|Selfie
Netflix|Porno
Capote|Ballon
Kebab|Tacos
Uber|Ambulance
Belle-mère|Boss
Date|Entretien d’embauche
Suçon|Tatouage
Bisou|Pelle
Slip|Maillot de bain
String|Fil dentaire
Karaoké|Douche
Beer pong|Pétanque
After|Petit déj
Toilettes de boîte|Confessionnal
Barman|Psy
DJ|Coiffeur
Influenceur|Politicien
Rap|Slam
Joint|Bâton d’encens
Chicha|Barbecue
Jacuzzi|Baignoire
Massage|Combat
Strip-tease|Vestiaire
OnlyFans|LinkedIn
Ghoster|Mourir
Situationship|Stage
Jalousie|Faim
Mariage|Enterrement de vie de garçon
Lune de miel|Vacances en famille
Lit|Canapé
Préliminaires|Bande-annonce
Orgasme|Éternuement
Vibro|Brosse à dents électrique
Menottes|Bracelet
Airbnb|Appart des parents
Vol low-cost|Bus de nuit
Coup de soleil|Coup de foudre
Champagne|Prosecco
Mojito|Limonade
Bière chaude|Soupe
McDo|Resto étoilé
Pyjama|Tenue du dimanche
Crossfit|Secte
Prof|Coach sportif
Voisin|Coloc
Secret|Potin
Snap|Carte postale
Wi-Fi|Oxygène
Chargeur|Doudou
Gage|Punition
Vomi|Soupe
Raclette|Fondue
Station de ski|Aéroport
Cabine de télécabine|Ascenseur
Père Noël|Sugar daddy
Dentiste|Dominatrice
Licorne|Cheval bourré
Croisière|Maison de retraite
Combat de rue|Soldes
Trottinette|Déambulateur`);

// Culture de comptoir : question | bonne réponse | trois mauvaises
exports.insolite = L(`
Quel animal a un pénis à quatre têtes ?|L’échidné|Le castor|Le lama|Le koala
Quel singe règle ses disputes en couchant ?|Le bonobo|Le gorille|Le macaque|Le ouistiti
Que mesure l’échelle de Scoville ?|Le piquant du piment|L’alcool|La puanteur|La taille
Avec quel alcool fait-on un vrai mojito ?|Le rhum blanc|La vodka|Le gin|La tequila
Qu’est-ce qu’on met dans un Moscow Mule ?|Vodka et ginger beer|Rhum et coca|Gin et tonic|Tequila et citron
Qu’est-ce qui fait la base d’un Spritz ?|Le prosecco|La bière blonde|Le vin rouge|Le cidre
Quel cocktail boit James Bond ?|La vodka martini|Le negroni|Le mojito|Le cosmo
Quel pays boit le plus de bière par habitant ?|La Tchéquie|L’Allemagne|La Belgique|L’Irlande
Quel président français est mort en pleine gâterie ?|Félix Faure|Paul Deschanel|Jules Grévy|René Coty
Quel président est tombé d’un train en pyjama ?|Paul Deschanel|Félix Faure|Charles de Gaulle|Vincent Auriol
Combien de temps dure le plus long baiser jamais mesuré ?|58 heures|4 heures|12 heures|7 jours
Que veut dire « karaoké » ?|Orchestre vide|Voix ivre|Chant du chat|Nuit sans fin
Que veut dire « vodka » à l’origine ?|Petite eau|Feu blanc|Médicament|Courage
Comment s’appelle la peur du sexe ?|La génophobie|La sexopathie|La pudophobie|La libidophobie
Comment s’appelle la peur d’être sans téléphone ?|La nomophobie|La télophobie|La snapophobie|La réseauphobie
Quelle hormone est surnommée hormone de l’attachement ?|L’ocytocine|L’insuline|La mélatonine|L’adrénaline
Combien de litres dans un magnum ?|1,5|1|2|3
Quel fruit pue tellement qu’il est interdit dans des hôtels d’Asie ?|Le durian|Le litchi|La papaye|La mangue
De quoi sont faites les billes du bubble tea ?|De tapioca|De gélatine|De riz soufflé|De réglisse
Quel est le plus vieux jouet sexuel connu ?|Un phallus en pierre|Une plume|Un galet troué|Une corde
Quel animal peut mourir s’il ne s’accouple pas ?|La femelle furet|La louve|La lapine|La brebis
Qu’appelle-t-on l’effet Coolidge ?|Le désir qui revient avec un nouveau partenaire|La sieste après l’amour|La panne au pire moment|Le coup de foudre
De quel pays vient le beer pong ?|Des États-Unis|D’Allemagne|D’Irlande|D’Australie
Qu’est-ce qu’un zythologue ?|Un expert en bière|Un expert en baisers|Un expert en insectes|Un expert en slips
Quel sport utilise le terme « 69 » sans rougir ?|Aucun, bien essayé|Le judo|Le poker|Le curling
À quoi servait le Viagra au départ ?|Soigner le cœur|Faire pousser les cheveux|Aider à dormir|Calmer les chevaux
Combien de bulles environ dans une coupe de champagne ?|Un million|Mille|Cent|Dix milliards
Dans quelle ville les vitrines du quartier rouge sont-elles célèbres ?|Amsterdam|Oslo|Vienne|Zurich
Quel légume rend l’urine bizarrement odorante ?|L’asperge|La carotte|Le concombre|Le maïs
Quel est l’ingrédient d’un Bloody Mary ?|Le jus de tomate|Le jus de cerise|Le vin rouge|La grenadine`);

exports.nouvelan = L(`
Qui va envoyer le premier vocal de 2027 et le regretter avant le lever du soleil ?
Qui va raconter en 2027 la même histoire de 2026 en s’attribuant le beau rôle ?
Qui proposerait un voyage à six et réserverait un appartement pour quatre ?
Qui a le plus de chances de disparaître du groupe pendant trois semaines pour une fille puis de revenir avec un mème ?
Qui serait capable de se fiancer avant de rendre le pull emprunté en 2022 ?
Qui a vécu cette année une histoire qu’on ne croirait pas sans les captures d’écran ?
Qui va proposer une randonnée le 1er janvier et couper son réveil ?
Qui faudrait-il interdire de micro au prochain mariage du groupe ?
Qui va embrasser quelqu’un à minuit ?
Qui dormira avant minuit ?
Qui va lâcher ses bonnes résolutions avant le 3 janvier ?
Qui va envoyer « bonne année » à son ex ?
Qui sera en couple l’année prochaine ?
Qui sera célibataire l’année prochaine ?
Qui a passé l’année la plus honteuse ?
Qui mérite une meilleure année que ça ?
Qui va pleurer au moment du décompte ?
Qui va dire « nouvelle année, nouvelle moi » ?
Qui a couché avec le plus de monde cette année ?
Qui n’a couché avec personne cette année ?
Qui finira l’année encore plus fauché ?
Qui sera le premier à vomir de l’année ?
Qui ne se souviendra de rien demain ?
Qui va refaire exactement les mêmes erreurs ?`);

// Gages du dernier de la partie
exports.gages = L(`
Sert à boire à tout le monde pendant 30 minutes.
Le groupe choisit ta photo de profil pour 24 heures.
Danse au milieu du salon, sans musique, pendant 30 secondes.
Envoie « tu me manques » au contact choisi par le groupe. Une seule proposition refusable.
Porte un accessoire ridicule jusqu’à la fin de la soirée.
Fais un discours de remerciement pour ta défaite, avec des larmes.
Appelle quelqu’un et tiens 30 secondes en ne parlant que par questions.
Embrasse le front de chaque personne d’accord.
Mime ta dernière relation. Le groupe devine comment elle a fini.
Fais le ménage des verres vides, tout de suite.
Laisse le gagnant t’écrire un mot sur le bras.
Parle avec l’accent choisi par le gagnant pendant 15 minutes.
Chante le refrain choisi par le groupe, debout sur une chaise solide.
Fais un compliment sincère à chaque personne, en la regardant dans les yeux.
Avoue un truc que personne ici ne sait.
Fais vingt squats en comptant à voix haute.
Appelle le gagnant « mon maître » jusqu’à la fin de la soirée.
Mets une story qui dit « j’ai perdu ».
Bois un grand verre d’eau cul sec. Ça te fera du bien.
Fais la statue pendant une minute, le groupe choisit la pose.
Laisse quelqu’un te maquiller ou te dessiner une moustache.
Imite chaque personne du groupe, une par une.
Fais une déclaration d’amour au frigo.
Raconte ton pire souvenir de soirée. En entier.`);

// Entre potes · Réveillon
exports.nouvelan.push(...[
  "Qui a eu le plus gros retournement de situation cette année ?",
  "Qui mérite des excuses pour un pari qu’on croyait gagné d’avance ?",
  "Qui a le plus souvent répondu « chaud » sans jamais venir ?",
  "Qui pourrait se retrouver à faire le Nouvel An dans un autre pays sur un malentendu ?",
  "Qui a organisé le meilleur plan de l’année avec le moins de préparation ?",
  "Qui va annoncer un gros projet à minuit et l’oublier à midi ?",
  "Qui a rendu un vrai service à l’un de nous sans en parler au reste du groupe ?",
  "Qui a eu la meilleure excuse pour quitter une soirée en 2026 ?"
]);
exports.auteur.push(...[
  "Quelle phrase du groupe mériterait d’être gravée sur une plaque ?",
  "Décris notre groupe comme une annonce de colocation honnête.",
  "Quel objet suffirait à faire comprendre une vieille histoire à toute la table ?",
  "Quelle est la pire décision qu’on ait prise à l’unanimité ?",
  "Quel titre donnerais-tu au film de notre pire week-end ?",
  "Quel conseil donnerais-tu à la version de toi qui a rencontré cette bande ?",
  "Quelle expression de tes parents utilises-tu déjà malgré toi ?",
  "Quel message du groupe aurait dû être un appel privé ?"
]);
exports.combien.push(...[
  "ont déjà prétendu ne plus avoir de batterie pour quitter une conversation",
  "ont déjà fait un détour pour éviter de croiser quelqu’un",
  "ont gardé un vieux vocal juste pour pouvoir le ressortir un jour",
  "ont déjà changé de tenue après avoir demandé une photo aux autres",
  "ont déjà raconté un souvenir de la bande comme si c’était arrivé à quelqu’un d’autre",
  "ont déjà quitté une soirée pour aller manger seuls",
  "ont déjà relu une conversation de plusieurs années par nostalgie",
  "ont déjà dit « je suis en route » depuis leur lit"
]);
exports.sept.push(...[
  "Cite trois raisons de rater le dernier train à Sion",
  "Donne trois surnoms qui ont vraiment existé dans la bande",
  "Trouve trois choses qu’on oublie dans un chalet de location",
  "Donne trois excuses pour ne pas montrer ta galerie photo",
  "Cite trois phrases qu’on entend toujours à une raclette",
  "Imite trois façons différentes de dire « tout va bien »",
  "Trouve trois métiers qu’aucun de nous ne devrait exercer",
  "Donne trois signes que la soirée touche à sa fin"
]);
exports.probable.push(...[
  "Qui pourrait retrouver un pote perdu en ville avec une seule photo floue ?",
  "Qui ferait le meilleur discours de témoin sans aucune préparation ?",
  "Qui pourrait négocier une réduction sur un objet gratuit ?",
  "Qui serait le pire associé pour ouvrir un bar en Valais ?",
  "Qui survivrait le plus longtemps avec un téléphone à 1 % ?",
  "Qui donnerait un excellent conseil qu’il serait incapable de suivre ?",
  "Qui réussirait à devenir ami avec les voisins venus se plaindre du bruit ?",
  "Qui a le plus changé depuis votre première rencontre ?"
]);

exports.split = [
  "Tu préfères que ta copine soit",
  "Tu préfères que ton meilleur pote soit",
  "Pour ton prochain date, tu préfères aller",
  "Pour notre prochain Nouvel An, tu préfères qu’on organise",
  "Tu préfères être connu dans tout le Valais pour",
  "Tu préfères ne plus jamais pouvoir",
  "Avec un million de francs, tu préfères acheter",
  "Pour 24 heures, tu préfères avoir le pouvoir de",
  "À ton mariage, tu préfères que le témoin raconte",
  "Pour sauver la soirée, tu préfères appeler",
  "Au réveil après une fête, tu préfères découvrir",
  "Pendant un mois, tu préfères devoir",
  "Dans le chalet idéal, tu préfères avoir",
  "Sur ton téléphone, tu préfères que le groupe voie",
  "Pour le reste de ta vie, tu préfères manger",
  "Pour une dernière virée entre potes, tu préfères partir",
  "À 3 h du matin, tu préfères recevoir",
  "Tu préfères avoir un coloc qui",
  "Pour ton prochain anniversaire, tu préfères recevoir",
  "Si on crée une entreprise ensemble, tu préfères vendre"
];
