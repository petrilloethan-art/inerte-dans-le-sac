// Musiques originales d'arcade, une par jeu, jouées en direct par le navigateur : aucun fichier audio. Pour les écouter toutes : /musiques
// Même recette partout : quatre accords mineurs qui tournent, un refrain qui reste en tête, des synthés qui claquent, une basse 808 et des claps.
(function (root) {
const KEY = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const SCALE = { m: [0, 2, 3, 5, 7, 8, 10], h: [0, 1, 4, 5, 7, 8, 10] }; // mineur, oriental
// Rythmes. b basse (chiffre : note de l'accord, « o » : octave), h accords, a arpège, k grosse caisse, s clap, t charleston, o charleston ouvert,
// g conga (« l » : grave), x shaker, w bois, m tambour, z cloche de vache. pump : les accords s'écrasent sous la grosse caisse ; hd : durée des accords.
const STYLES = {
  marseille: { b: '0..0..0.0..0..2.', h: '..x...x...x...x.', a: 'x.x.x.x.x.x.x.x.', k: 'x...x...x...x...', s: '....x.......x...', t: 'x.xxx.xxx.xxx.xx', o: '..x...x...x...x.', pump: 0.55 },
  planete: { b: '0..0..0...0.2...', h: 'x..x..x.x..x..x.', a: 'x..x..x.x..x..x.', k: 'x..x..x...x..x..', s: '....x.......x...', t: 'x.x.x.xxx.x.xxxx', o: '......x.......x.', pump: 0.45 },
  dembow: { b: '0..0..2.0..0..2.', h: '..x...x...x...x.', a: 'x.x.x.x.x.x.x.x.', k: 'x...x...x...x...', s: '...x..x....x..x.', t: 'x.x.x.x.x.x.x.x.', x: '..x...x...x...x.', pump: 0.4 },
  eurodance: { b: '..0...0...0...0.', h: '..x..x....x..x..', a: 'xxxxxxxxxxxxxxxx', k: 'x...x...x...x...', s: '....x.......x...', t: 'xxx.xxx.xxx.xxx.', o: '..x...x...x...x.', pump: 0.65, bass: 'slap', kick: 'dur' },
  jersey: { b: '0...0...0..0..2.', h: 'x.....x.....x...', a: 'x.xx.xx.x.xx.xx.', k: 'x...x...x..x..x.', s: '....x.......x...', t: '..x...x...x...x.', w: 'x..x..x...x..x..', pump: 0.5 },
  console: { b: '0.o.0.o.0.o.0.o.', a: 'xxxxxxxxxxxxxxxx', k: 'x...x...x...x...', s: '....x.......x...', t: 'x.x.x.x.x.x.x.x.', bass: 'puce', arp: 'puce', snare: 'caisse', pump: 0.3 },
  acide: { b: '0.00.0.00.00.0.0', h: '..x...x...x...x.', a: 'x.xx.xx.x.xx.xx.', k: 'x...x...x...x...', s: '....x.......x...', t: '..x...x...x...x.', o: '..x...x...x...x.', pump: 0.6, bass: 'acide', kick: 'dur' },
  rai: { b: '0..0..2.0...2.o.', h: 'x..x..x.x..x..x.', a: 'x.x.x.x.x.x.x.x.', k: 'x..x..x.x..x..x.', s: '....x.......x...', g: 'x.l.x.x.l.x.x.x.', x: 'x.x.x.x.x.x.x.x.', pump: 0.35 },
  trap: { b: '0.....0...2.....', h: 'x.......x.......', a: 'x.x.x.x.x.x.x.x.', k: 'x.....x...x.....', s: '........x.......', t: 'x.xxx.x.xxxxx.x.', o: '..............x.', pump: 0.3, hd: 6 },
  hard: { b: '..00..00..00..00', h: 'x..x..x.x..x..x.', a: 'x.x.x.x.x.x.x.x.', k: 'x...x...x...x...', s: '....x.......x.xx', t: 'x.x.x.x.x.x.x.x.', o: '..x...x...x...x.', pump: 0.7, bass: 'disto', kick: 'dur' },
  house: { b: '..0...0...0...o.', h: 'x..x..x...x..x..', a: '..x.x...x.x...x.', k: 'x...x...x...x...', s: '....x.......x...', t: 'x.xxx.xxx.xxx.xx', o: '..x...x...x...x.', pump: 0.5, bass: 'rond' },
  montee: { b: '0...0...0...0...', h: 'x...x...x...x...', a: 'xxxxxxxxxxxxxxxx', k: 'x...x...x...x.x.', s: 'x.x.x.x.x.x.xxxx', t: 'xxxxxxxxxxxxxxxx', pump: 0.4 },
  larme: { b: '0.......2.......', h: 'x...............', a: 'x.x.x.x.x.x.x.x.', k: 'x.....x...x.....', s: '....x.......x...', t: 'x.x.x.x.x.x.x.x.', pump: 0.3, hd: 14 },
};
// Un morceau par jeu : [rythme, synthé qui chante, instrument des accords, tonalité, tempo, les accords (degrés de la gamme), les airs].
// Quatre airs d'une mesure : couplet question / couplet réponse / refrain question / refrain réponse.
// « 4:3 » : note de la gamme (0 la tonique, 4 la quinte, 7 l'octave) et durée en pas, 2 par défaut ; « r » : silence.
const AIRS = {
  // Moments de la soirée
  lobby: ['marseille', 'saw', 'accordeon', 'Am', 126, '1 6 3 7', '4:3 4:3 3 2:3 3:3 4 / 2:3 2:3 1 0:4 r:4 / 7:3 7:3 6 4:3 6:3 7 / 8:3 7:3 6 4:6 r'],
  sante: ['dembow', 'laser', 'accordeon', 'Dm', 118, '6 7 1 1', '0 0 2 2 4:4 2:4 / 3 3 2 1 0:4 r:4 / 4 4 7 7 6:3 4:3 4 / 5:3 4:3 2 4:4 r:4'],
  scores: ['planete', 'saw', 'saw', 'Em', 122, '1 6 3 7', '0:3 2:3 4 4:3 3:3 2 / 0:3 2:3 5 4:4 2:4 / 7 7 6 4:4 2 4:4 / 6:6 4 2:4 4:4'],
  generique: ['eurodance', 'laser', 'piano', 'Bm', 128, '6 7 1 3', '2 4 2 4 5:4 4:4 / 3 2 1 2 4:6 r / 7 8 9:4 7 6 4:4 / 9:3 8:3 7 6:4 7:4'],
  podium: ['montee', 'cuivre', 'cuivre', 'Cm', 126, '1 1 6 6 4 4 5M 5M', '0:4 0 2 4:8 / 2:4 2 4 7:8 / 0 2 4 7 9:4 7:4 / 7:4 6:4 4:4 r:4'],
  victoire: ['eurodance', 'laser', 'cuivre', 'Am', 130, '6 7 1 1', '4:3 5:3 7 7:4 4:4 / 8:3 7:3 5 4:6 r / 9:3 9:3 7 9:4 11:4 / 8:3 7:3 8 9:4 7:4'],
  honte: ['larme', 'saw', 'piano', 'Am', 88, '1 6 4 5M', '4:6 3 2:4 0:4 / 1:4 2:4 4:6 r / 7:6 6 4:4 2:4 / 3:4 2:4 1:4 r:4'],
  roue: ['montee', 'puce', 'saw', 'Am', 150, '1 1 6 6 4 4 5M 5M', '0:1 2:1 4:1 2:1 0:1 2:1 4:1 7:1 0:1 2:1 4:1 2:1 0:1 2:1 4:1 7:1 / 7:1 4:1 2:1 4:1 7:1 4:1 2:1 4:1 9:1 7:1 4:1 7:1 9:1 7:1 4:1 7:1 / 0 2 4 7 9 7 4 2 / 7 9 11 9 7 4 7 9'],
  jass: ['house', 'plock', 'accordeon', 'Gm', 124, '1 4 5M 1', '4:3 3:1 2 4 5:3 4:1 4:4 / 3 2 1 0 2:4 0:4 / 7:3 7:1 9:4 8:3 7:1 5:4 / 6 7 6 4 5 4 2:4'],
  // Arènes et karts
  kart: ['eurodance', 'saw', 'saw', 'Em', 150, '1 6 3 7', '0:3 0:3 2 4:3 3:3 2 / 4:3 4:3 5 4:4 2:4 / 7:3 6:3 4 2:4 4:4 / 9:3 7:3 6 4:3 6:3 7'],
  sumo: ['hard', 'laser', 'koto', 'Dm', 112, '1 7 6 7', '0 0 r 0 3:4 2:4 / 4 4 r 4 2:4 0:4 / 7:4 4 5 7:4 4:4 / 4 5 4 2 0:6 r'],
  light: ['jersey', 'carre', 'boite', 'Am', 132, '1 6 4 5M', '0 r 0 r 2 r 4:4 / 4 r 3 r 2:4 0:4 / 7 r 7 r 5 4 5:4 / 4 r 4 r 2 1 0:4'],
  tron: ['acide', 'laser', 'saw', 'Em', 138, '1 1 6 7', '0:1 0:1 2 0:1 0:1 4 0:1 0:1 2 3 2 / 0:1 0:1 2 0:1 0:1 5 4:4 r:4 / 7:3 6:3 7 4:4 9:4 / 7:3 6:3 4 2:6 r'],
  heli: ['marseille', 'cuivre', 'cuivre', 'Cm', 134, '1 6 7 5M', '0:3 0:1 4:4 3:3 2:1 4:4 / 5:3 5:1 4:4 2:6 r / 7:4 9:4 8:3 7:1 6:4 / 7:3 8:1 9:4 8:6 r'],
  hill: ['planete', 'cuivre', 'orgue', 'Bbm', 124, '1 3 7 6', '0 2 4:4 4 3 4:4 / 5 4 2:4 4:4 r:4 / 7 7 9:4 8 7 6:4 / 7 5 4:4 5:4 4:4'],
  zombie: ['trap', 'sirene', 'orgue', 'Fm', 108, '1 6 1 5M', '0:6 1 2:4 0:4 / 4:6 5 4:4 r:4 / 7:4 8:4 7:4 4:4 / 5:4 4:4 1:4 0:4'],
  derby: ['hard', 'carre', 'disto', 'Em', 146, '1 3 4 6', '0 0 2 0 4 3 2 0 / 0 0 2 4 5:4 4:4 / 7 r 7 r 6 4 6:4 / 7:1 6:1 4 7:1 6:1 4 2:4 0:4'],
  fall: ['house', 'puce', 'piano', 'F#m', 130, '6 7 1 3', '4:1 5:1 4 2 4 7 r 5 4 / 3:1 4:1 3 1 3 4:4 r:4 / 7:1 8:1 9 7 4 7:4 9:4 / 8 7 6 4 7:4 r:4'],
  ice: ['dembow', 'cloche', 'boite', 'C#m', 112, '6 3 7 1', '4 7 9:4 7 4 2:4 / 1 3 6:4 4:4 r:4 / 9 11 9 7 9:4 7:4 / 6 8 6 4 2:4 4:4'],
  lava: ['eurodance', 'saw', 'saw', 'Gm', 144, '1 7 6 5M', '4:3 4:1 5 4 2:4 4:4 / 3:3 3:1 4 3 1:4 3:4 / 9:3 9:1 7 9 7:4 5:4 / 6:3 7:1 6 4 4:4 1:4'],
  foot: ['dembow', 'cuivre', 'guitare', 'Bm', 126, '1 6 3 7', '2:1 2:1 2 4 r 2 4 4:4 / 5:1 5:1 5 4 r 2 0 2:4 / 7:1 7:1 7 9 r 7 6 7:4 / 6:1 6:1 6 7 r 6 4 6:4'],
  snakes: ['rai', 'sirene', 'guitare', 'Dh', 116, '1 2 1 7', '0 1:1 2:1 1 0 4:4 2:4 / 3:1 2:1 1 3:1 2:1 1 0:4 r:4 / 7:3 8:1 7 5 4:3 5:1 4:4 / 5:1 4:1 3 2 1 3:4 1:4'],
  archer: ['rai', 'plock', 'guitare', 'Am', 128, '1 7 6 5M', '0:3 1:1 2:4 4:3 3:1 2:4 / 1:3 2:1 3:4 1:4 r:4 / 7 6 7 4 5 4 5:4 / 4 3 4 2 1:4 4:4'],
  // Mini-jeux
  dino: ['console', 'puce', 'saw', 'Am', 148, '6 7 1 1', '0:1 r:1 0:1 r:1 4 r 5:1 4:1 2 4:4 / 1:1 r:1 1:1 r:1 3 r 4:1 3:1 1 0:4 / 7:1 r:1 7:1 r:1 9 7 5:1 7:1 5 4:4 / 6:1 r:1 6:1 r:1 8 6 4:4 r:4'],
  fruit: ['dembow', 'plock', 'marimba', 'F#m', 120, '1 6 3 7', '4:3 2:3 4 5:3 4:3 2 / 2:3 4:3 2 0:4 r:4 / 7:3 9:3 7 6:3 7:3 4 / 8:3 6:3 8 6:4 4:4'],
  rocket: ['eurodance', 'laser', 'saw', 'F#m', 136, '6 7 1 5', '0:4 4:4 5:3 4:3 2 / 1:4 4:4 3:6 r / 7:6 9 11:4 9:4 / 8:6 7 6:4 4:4'],
  stack: ['jersey', 'plock', 'pizz', 'Cm', 126, '1 6 3 7', '0 r 2 r 4 r 2 4 / 5 r 4 r 2 r 0 r / 7 r 6 7 9 r 7:4 / 6 r 4 6 7 r 4:4'],
  simon: ['trap', 'cloche', 'vibra', 'Em', 112, '1 6 7 5M', '0:4 4:4 7:4 4:4 / 5:4 2:4 4:8 / 7 4 7 4 9:4 7:4 / 6 4 6 4 8:4 r:4'],
  mole: ['console', 'carre', 'piano', 'Dm', 152, '1 4 7 3', '4:1 3:1 4:1 3:1 4 7 4 2 4:4 / 5:1 4:1 5:1 4:1 3 2 0:4 r:4 / 7:1 8:1 9:1 8:1 7 9 7 5 7:4 / 6:1 7:1 6:1 4:1 3 4 6:4 4:4'],
  stroop: ['house', 'voix', 'piano', 'Gm', 126, '6 3 7 1', '2:3 4:3 2 5:3 4:3 4 / 4 r 2 r 1:4 r:4 / 9:3 7:3 9 8:3 6:3 8 / 7 r 6 r 4:4 7:4'],
  calc: ['jersey', 'puce', 'saw', 'Bbm', 138, '1 3 7 6', '0 2 0 4 0 5 4:4 / 0 2 0 4 3 2 0:4 / 7 4 7 9 7 4 8:4 / 7 4 6 8 7:4 4:4'],
  reflex: ['trap', 'carre', 'cloche', 'C#m', 124, '1 1 6 5M', '0:1 0:1 r 0:1 0:1 r 2:4 0:4 / 4:1 4:1 r 4:1 4:1 r 5:4 4:4 / 7 7 r 7 6 4 7:4 / 9 9 r 9 8 7 4:4'],
  tap: ['hard', 'puce', 'saw', 'Fm', 156, '1 6 3 7', '4 4 4:1 4:1 4 7 4 2 4 / 5 5 5:1 5:1 5 4 2 0 2 / 7 7 7:1 7:1 7 9 7 6 7 / 6 6 6:1 6:1 6 4 6 8:4'],
  bomb: ['acide', 'plock', 'pizz', 'Dm', 134, '1 2 1 5M', '0 0 1 0 2 0 1 0 / 4 4 3 4 5 4 1 r / 7 r 7:1 6:1 7 9 7 6:4 / 5 r 5:1 4:1 5 8 7 4:4'],
  snake: ['console', 'puce', 'puce', 'Gm', 132, '1 7 6 7', '0 1 2 3 4:4 2:4 / 3 2 1 2 3:4 1:4 / 7 6 5 6 7:4 9:4 / 8 7 6 5 6:4 4:4'],
  brick: ['console', 'carre', 'puce', 'Cm', 142, '6 7 1 1', '4 7 4 5 4 2 0 2 / 3 6 3 4 3 1 0:4 / 9 7 4 7 9 7 11:4 / 8 6 4 6 7:4 r:4'],
  catch: ['dembow', 'saw', 'accordeon', 'Am', 124, '4 1 6 7', '3 3 5:1 3:1 5 4:4 2:4 / 2 2 4:1 2:1 4 2:4 0:4 / 7 7 9:1 7:1 9 7:4 5:4 / 6 6 8:1 6:1 8 9:4 r:4'],
  drunk: ['planete', 'sirene', 'ivre', 'Ebm', 104, '1 6 4 7', '4:4 5:1 4:1 2 4:4 0:4 / 3:4 4:1 3:1 1 2:6 r / 7:4 9:1 8:1 7 5:4 7:4 / 8:4 7:1 6:1 4 6:6 r'],
  jump: ['marseille', 'plock', 'boite', 'Bm', 136, '6 3 7 1', '0 2 4 7:4 4 2 4 / 1 3 4 6:4 4 3 1 / 7 9 11 9:4 7 9 7 / 6 8 9 8:4 6 7:4'],
  pairs: ['house', 'cloche', 'vibra', 'Fm', 118, '1 6 7 3', '2:3 0:3 2 4:3 2:3 4 / 5:3 4:3 2 4:4 r:4 / 9:3 7:3 9 7:4 4:4 / 6:3 4:3 6 7:4 r:4'],
  bouncer: ['trap', 'saw', 'cuivre', 'F#m', 128, '1 1 6 7', '0 r 0 2 0 r 4 2 / 0 r 0 2 3 2 0:4 / 4 r 7 6 7 r 9:4 / 5 r 4 5 6 r 4:4'],
  hoops: ['jersey', 'laser', 'orgue', 'Am', 130, '6 6 7 1', '5 4 2 4 5:4 4:4 / 4 3 1 3 4:4 r:4 / 9 7 5 7 9:4 11:4 / 8 9 8 6 7:6 r'],
  chrono: ['trap', 'plock', 'pizz', 'Em', 120, '1 6 4 5M', '0 r 4 r 0 r 4 r / 2 r 5 r 3 r 4 r / 7 r 4 7 9 r 7 r / 5 r 3 5 8 r 7 r'],
  // Duels
  rps: ['jersey', 'carre', 'guitare', 'Dm', 134, '1 7 6 5M', '0:3 0:3 4 3:3 2:3 0 / 1:3 1:3 4 3:6 r / 7:3 7:3 9 8:3 7:3 4 / 5:3 4:3 5 4:6 r'],
  tug: ['hard', 'cuivre', 'disto', 'Gm', 132, '1 6 7 1', '0:4 r 0 2:4 4:4 / 5:4 r 4 2:4 0:4 / 7:4 r 7 9:4 7:4 / 6:4 r 6 7:4 4:4'],
  cowboy: ['trap', 'sirene', 'guitare', 'Am', 116, '1 7 6 5M', '0:1 4:1 0:1 4:1 0:4 2 3 4:4 / 0:1 4:1 0:1 4:1 3:4 1:4 r:4 / 7:1 9:1 7:1 9:1 7:4 4 5 7:4 / 5:1 7:1 5:1 7:1 5:4 4:4 1:4'],
  penalty: ['planete', 'laser', 'cuivre', 'Bbm', 128, '6 7 1 1', '4:3 2:3 0 2:4 4:4 / 5:3 3:3 1 3:4 4:4 / 9:3 7:3 5 7:4 9:4 / 8:3 6:3 4 7:4 r:4'],
  four: ['house', 'plock', 'marimba', 'Cm', 122, '1 4 6 7', '0 2 4 r 2 4 5 r / 3 5 4 r 3 2 0 r / 7 4 7 r 9 7 9 r / 8 6 8 r 7 6 4 r'],
  pong: ['console', 'puce', 'saw', 'Em', 140, '1 6 1 7', '0:1 r:3 4:1 r:3 7:1 r:3 4:1 r:3 / 5:1 r:3 2:1 r:3 4 2 0:4 / 7:1 r:1 4 7:1 r:1 4 9 7 4:4 / 6:1 r:1 4 6:1 r:1 4 8 6 7:4'],
  // Questions
  quiz: ['marseille', 'plock', 'piano', 'Cm', 116, '1 6 3 7', '4:3 4:3 5 4 2 0:4 / 2:3 2:3 3 2 1 0:4 / 7:3 9:3 7 4:4 7:4 / 6:3 8:3 6 4:4 r:4'],
  estimate: ['planete', 'cloche', 'boite', 'Em', 112, '6 1 7 5', '2 r 4 r 5 4 2:4 / 0 r 2 r 4 2 1:4 / 9 r 7 r 9 11 9:4 / 8 r 6 r 8 7 6:4'],
  vote: ['marseille', 'laser', 'accordeon', 'Dm', 130, '1 6 3 7', '7:3 4:3 7 5:3 4:3 2 / 4 4 3 3 2:4 0:4 / 9:3 9:3 8 7:4 9:4 / 8 8 7 7 6:4 4:4'],
  never: ['dembow', 'voix', 'saw', 'Fm', 114, '1 7 6 7', '4 5 4:4 2 3 2:4 / 1 2 3:4 4:4 r:4 / 7 8 7:4 5 7 9:4 / 8 7 6:4 4:4 6:4'],
  dilemma: ['acide', 'carre', 'saw', 'Bm', 128, '1 3 6 7', '0 4 0 4 2 5 4:4 / 0 4 0 4 3 2 1:4 / 7 4 7 4 9 7 11:4 / 9 7 6 7 8:4 6:4'],
  count: ['jersey', 'marimba', 'marimba', 'Am', 122, '4 7 3 6', '0:1 1:1 2:1 3:1 4 r 5:3 3:1 4:4 / 4:1 3:1 2:1 1:1 0 r 2:4 r:4 / 7:1 8:1 9:1 8:1 7 5 7:3 9:1 7:4 / 6:1 7:1 8:1 7:1 6 4 6:4 7:4'],
  bluff: ['trap', 'plock', 'vibra', 'Gm', 122, '1 6 4 5M', '0:3 2:1 4 2 0 r 4 r / 2:3 3:1 5 4 2:4 r:4 / 7:3 9:1 7 4 7 r 9 r / 8:3 7:1 5 7 6:4 4:4'],
  author: ['house', 'voix', 'orgue', 'Ebm', 116, '6 7 5 1', '4:4 3 2 4:4 r:4 / 3:4 2 1 3:4 r:4 / 7:4 8 9 7:4 6:4 / 8:4 7 6 4:4 7:4'],
  spy: ['acide', 'sirene', 'pizz', 'C#m', 124, '1 1 4 5M', '0 1 2 r 1 0 4:4 / 5 4 3 r 2 1 0:4 / 7 8 9 r 8 7 4:4 / 5 7 8 r 7 5 4:4'],
  dare: ['eurodance', 'saw', 'disto', 'Fm', 142, '1 6 3 7', '0 r:1 0 r:1 2 4:4 2:4 / 0 r:1 0 r:1 5 4:4 r:4 / 7 r:1 7 r:1 9 7:4 4:4 / 8 r:1 8 r:1 6 7:4 r:4'],
  seven: ['acide', 'puce', 'saw', 'Dm', 146, '6 7 1 5', '4:1 4:1 5 4:1 4:1 2 4 5 7:4 / 3:1 3:1 4 3:1 3:1 1 3:4 r:4 / 9:1 9:1 7 9:1 9:1 11 9 7 5:4 / 8:1 8:1 6 8:1 8:1 9 8:4 4:4'],
  curse: ['trap', 'orgue', 'orgue', 'Bbm', 104, '1 2 1 5M', '4:4 5:4 4:4 1:4 / 0:4 1:4 2:6 r / 7:4 8 7 5:4 4:4 / 5 4 3 1 0:4 r:4'],
  draw: ['dembow', 'marimba', 'guitare', 'Em', 116, '6 3 1 7', '2 0 2 4 r 5 4:4 / 4 2 4 5 r 4 2:4 / 9 7 9 11 r 9 7:4 / 8 6 8 9 r 7 6:4'],
  punch: ['planete', 'carre', 'cuivre', 'Gm', 118, '1 7 6 5M', '0 0 4 4 5 4 2 0 / 1 1 3 3 4 3 1:4 / 7 7 9 9 8 7 9:4 / 5 5 7 7 5 4 1:4'],
  mime: ['jersey', 'sirene', 'piano', 'Cm', 128, '6 6 7 5M', '4:1 5:1 7 5 4 r 2 4:4 / 3:1 4:1 6 4 3 r 1 0:4 / 7:1 9:1 11 9 7 r 5 7:4 / 6:1 8:1 9 8 6 r 4 1:4'],
};
// La gamme sans fin : 7 est une octave au-dessus de 0
const at = (deg, scale) => scale[((deg % 7) + 7) % 7] + 12 * Math.floor(deg / 7);
const CHUNK = ['CDCDCDCB', 'ABABABAD', 'CDCDCDCB', 'ABAABABD']; // refrain, couplet, refrain à deux voix, pont
// Nouvelle bande-son instrumentale. La banque Arcade reste disponible sur la TV.
const SUD = {
  port: { b:'0.....0...0...2.', h:'x.....x...x.....', hd:3.5, k:'x.....x.x.....x.', s:'....x.......x...', t:'x.x.x.x.x.x.x.xx', x:'...x.......x....', g:'.......x.......l', pump:0.32 },
  virage: { b:'0..0..2.0....o..', h:'..x...x...x...x.', k:'x...x...x...x...', s:'....x.......x...', t:'x.x.xxx.x.x.x.xx', o:'..x.......x.....', x:'......x.......x.', pump:0.56 },
  nuit: { b:'0......2..0.....', h:'x.........x.....', hd:5, k:'x......x..x.....', s:'........x.......', t:'..x...x...x...x.', g:'......l........x', snare:'balai', kick:'doux', pump:0.21 },
  soleil: { b:'0..0...2..0..0..', h:'...x..x...x..x..', hd:2.1, k:'x..x..x.x....x..', s:'....x.......x...', t:'x.x...x.x.x...xx', g:'..l....x...l...x', x:'...x.....x...x..', pump:0.4 }
};
const CALM = new Set('quiz estimate vote never dilemma count bluff author spy dare seven curse draw punch mime jass honte'.split(' '));
const FAST = new Set('kart sumo light tron derby foot heli tap pong tug bomb rocket snake snakes zombie lava penalty'.split(' '));
// Quatre phrases originales par thème, alternées sur huit mesures.
const THEMES = {
  lobby: ['port','ambre','velours','F#m',129,'1 4 6 7 1 4 3 7',
    '2:3 r 4 6:1 5:3 4:3 r / 3:4 2 1:1 r:1 0:5 r:3 / 4:3 7:1 r 6 4:3 2 3:1 r / 5:3 4:1 2:3 r:1 1:4 r 0'],
  kart: ['virage','bitume','velours','Gm',144,'1 7 4 6',
    '0:3 4:1 5 4 2:3 0:1 r 2 / 3:3 2:1 1:3 0:1 1:6 r / 7:3 r:1 4 6 7:3 4:1 2 4 / 5 4 2:3 r:1 4 3:1 2:3 r'],
  scores: ['port','velours','velours','Cm',114,'6 7 1 3',
    '0:4 r 3 2:6 r / 2:3 1:3 0 1:6 r / 5:4 r 4 2:3 3:1 0:4 / 4:3 3:3 r 1:6 r'],
  roue: ['soleil','ambre','velours','Em',126,'1 4 6 7',
    '0:3 2:1 4:3 r:1 3 2:3 1:3 / 2:4 3 4 5:4 3 r / 4:3 5:3 4 7:3 6:3 r / 6 4:1 2:3 r 3:3 1:1 0:4'],
  victoire: ['soleil','ambre','velours','Bm',130,'3 7 1 6',
    '4 5 7:4 6:3 4:1 2:4 / 3:5 r:1 2 1:4 3 4 / 7:5 6:1 4 9:4 7 r / 8:3 7:1 5:4 4:3 2:1 4:4']
};
function arrange(name) {
  if (THEMES[name]) return THEMES[name];
  const [, , , key, , progression, phrases] = AIRS[name];
  const index = Object.keys(AIRS).indexOf(name);
  const style = CALM.has(name) ? 'nuit' : FAST.has(name) ? 'virage' : index % 2 ? 'soleil' : 'port';
  const leads = style === 'nuit' ? ['velours','guitare','vibra','ambre'] : ['ambre','guitare','plock','velours','flute'];
  const tempo = {nuit:96,virage:130,port:116,soleil:110}[style] + index % 13 + (name === 'honte' || name === 'jass' ? -12 : 0);
  return [style,leads[(index + Math.floor(index / 13)) % leads.length], 'velours',key,tempo,progression,phrases];
}





function compile(name, arcade = false) {
  if (!AIRS[name]) return null; const [style, inst, color, key, bpm, prog, text] = arcade ? AIRS[name] : arrange(name), st = arcade ? STYLES[style] : SUD[style], k = /^([A-G][#b]?)([mh])$/.exec(key); if (!st || !k) throw new Error(name + ' : rythme ou tonalité');
  const root = KEY[k[1]], scale = SCALE[k[2]], home = 62 + ((root + 10) % 12), L = 16; // la tonique du chant, entre 62 et 73
  const chords = prog.split(' ').map(t => { const d = parseInt(t) - 1, n = [0, 2, 4].map(o => at(d + o, scale)); if (t.endsWith('M')) n[1] = n[0] + 4; return { low: (root + n[0]) % 12, notes: n.map(x => x - n[0]), pcs: n.map(x => x % 12), major: t.endsWith('M') }; });
  const motifs = text.split(' / ').map((m, j) => { let p = 0; const out = m.trim().split(/\s+/).map(t => { const x = /^(r|-?\d+)(?::(\d+))?$/.exec(t); if (!x) throw new Error(`${name} : « ${t} »`); const e = { at: p, deg: x[1] === 'r' ? null : +x[1], d: +(x[2] || 2) }; p += e.d; return e; }); if (p !== L) throw new Error(`${name}, air ${'ABCD'[j]} : ${p} pas au lieu de ${L}`); return out.filter(e => e.deg !== null); }); if (motifs.length !== 4) throw new Error(name + ' : quatre airs');
  // L'air garde sa forme sur tous les accords ; seules les notes appuyées glissent vers l'accord du moment
  const sing = (deg, c, strong) => { const ok = d => c.pcs.includes(at(d, scale) % 12); let d = deg; if (strong && !ok(d)) d = [1, -1, 2, -2].map(o => deg + o).find(ok) ?? deg; let m = home + at(d, scale); if (c.major && (at(d, scale) % 12) === 10) m++; return m; };
  const steps = Array.from({ length: 32 * L }, () => []);
  for (let i = 0; i < 32; i++) {
    const part = i >> 3, w = i % 8, c = chords[i % chords.length], o = i * L, low = 36 + c.low - (c.low > 7 ? 12 : 0) + 0, motif = motifs['ABCD'.indexOf((arcade ? CHUNK : ['CDABCDCB','ABADABCB','CDCBADCD','ABACDBAD'])[part][w])], bridge = part === 3, chorus = part === 0 || part === 2, build = bridge && w >= 4;
    for (const e of motif) {
      const strong = e.at % 8 === 0 || e.d >= 4, m = sing(e.deg, c, strong), s = steps[o + e.at];
      if (bridge && w < 4) { s.push({ v: 'lead', m, d: e.d, i: color === 'saw' || color === 'disto' ? 'cloche' : color }); continue; } // le pont : l'air seul, tout doux
      s.push({ v: 'lead', m, d: e.d, i: inst });
      if (arcade && chorus) s.push({ v: 'lead', m: m + (m > 82 ? 0 : 12), d: Math.min(e.d, 2), i: 'puce', q: 0.2 });
      if (part === 2 && e.d > 1 && (arcade || (w % 2 && style !== 'nuit'))) s.push({ v: 'lead', m: sing(e.deg - 2, c, strong), d: e.d, i: inst, q: 0.4 });
    }
    for (let q = 0; q < L; q++) {
      const push = e => steps[o + q].push(e), bass = bridge && w < 4 ? (q ? '.' : '0') : st.b[q];
      if (bass !== '.') { let len = 1; while (q + len < L && st.b[q + len] === '.') len++; push({ v: 'bass', m: bass === 'o' ? low + 12 : low + c.notes[+bass], d: bridge && w < 4 ? 14 : Math.min(6, len), i: st.bass }); }
      if (st.a?.[q] === 'x' && (chorus || bridge)) { const t = [0, 1, 2, 3, 2, 1][(q >> (st.a[1] === 'x' ? 0 : 1)) % 6], n = c.notes[t % 3] + (t > 2 ? 12 : 0); push({ v: 'arp', m: 72 + (c.low > 7 ? c.low - 12 : c.low) + n, d: 1, i: st.arp }); }
      if (st.h?.[q] === 'x' && !(bridge && w < 4 && q)) (color === 'disto' ? [0, 7] : c.notes).forEach(x => { let m = (color === 'disto' ? 48 : 60) + (c.low + x) % 12; if (m < 50) m += 12; push({ v: 'harm', m, d: bridge && w < 4 ? 14 : st.hd || 1.7, i: color === 'saw' ? undefined : color }); });
      for (const v of ['k', 's', 't', 'o', 'm', 'g', 'w', 'x', 'z']) { const p = st[v]?.[q]; if (!p || p === '.' || (bridge && w < 4 && 'ksom'.includes(v)) || (v === 'o' && !chorus) || (v === 't' && part === 1 && q % 2)) continue; push({ v, low: p === 'l' || undefined }); }
      if (w === 7 && (build || part === 1 ? q >= 8 : q >= 12) && (q % 2 === 0 || q >= 12) && st.s[q] !== 'x') push({ v: 's' }); // relance
    }
    if (w === 6 && !chorus) steps[o].push({ v: 'r', d: 32 }); // le souffle qui monte avant le refrain
    if (w === 0 && chorus) steps[o].push({ v: 'c' });
  }
  if (!arcade) {
    const quiet = style === 'nuit';
    for (let i = 0; i < steps.length; i++) {
      const q = i % 16, bar = i >> 4;
      // Laisser la place aux conversations et retirer la batterie sur les fins de phrases.
      steps[i] = steps[i].filter(e => {
        if (e.v === 'lead' && quiet && q !== 0 && q !== 8 && (bar % 2 || e.d < 3)) return false;
        if (e.v === 'lead' && (bar % 8 === 5 || bar % 8 === 7) && q >= 10) return false;
        if (quiet && ['r','c'].includes(e.v)) return false;
        if (e.v === 's' && st.s[q] !== 'x' && (quiet || bar !== 31)) return false;
        if (bar % 8 === 7 && q >= 12 && ['k','bass','harm'].includes(e.v)) return false;
        return true;
      });
      if (!quiet && bar % 4 === 3 && q === 14) steps[i].push({v:'t'});
      if (!quiet && bar < 24 && bar % 4 === 2 && [11,13,15].includes(q)) steps[i].push({v:'x'});
      if (style === 'port' && bar % 4 === 1 && q === 11) steps[i].push({v:'k'});
      if (style === 'virage' && bar % 4 === 3 && q === 10) steps[i].push({v:'s'});
    }
    return { bpm, style, st, steps, L, inst, color, vol: quiet ? 0.65 : name === 'scores' ? 0.8 : 0.96,
      mel: quiet ? 1.05 : 1.48, dt:60/bpm/4, swing: style === 'virage' ? 0.036 : 0.092 };
  }
  return { bpm, style, st, steps, L, inst, color, vol: LEVEL[name]?.[0] ?? 1, mel: LEVEL[name]?.[1] ?? 1, dt: 60 / bpm / 4 };
}
// Réglages mesurés, [volume du morceau, force de la mélodie] : aucun ne sort plus fort qu'un autre et l'air s'entend toujours
const LEVEL = { sante: [0.97, 2.19], scores: [0.86, 1.58], lobby: [0.96, 1.33], generique: [1.03, 2], victoire: [1, 2.05], podium: [1.05, 1.64], honte: [1.08, 1.3], jass: [1.04, 1.97], roue: [0.93, 4.42], light: [0.93, 1.76], sumo: [1.22, 1.89], kart: [0.95, 1.51], heli: [0.99, 1.72], tron: [1.01, 2.29], hill: [0.95, 1.82], zombie: [0.89, 1.19], fall: [1.12, 4.27], derby: [1.08, 1.53], ice: [0.97, 1.43], foot: [0.95, 1.84], lava: [0.94, 1.45], dino: [1.19, 4.27], archer: [0.75, 2.79], snakes: [0.79, 1.5], stack: [1.01, 2.19], fruit: [0.88, 2.45], rocket: [1, 2.11], simon: [0.96, 1.72], mole: [1.11, 1.26], stroop: [1.09, 1.53], reflex: [1.05, 1.32], calc: [0.99, 4.22], snake: [1.16, 4.07], bomb: [1.01, 2.14], tap: [1.08, 4.52], brick: [1.32, 1.12], catch: [0.9, 1.48], drunk: [1.01, 1.04], pairs: [1.11, 1.68], bouncer: [0.87, 1.76], jump: [0.88, 2.14], chrono: [1.03, 2.34], rps: [0.97, 1.51], hoops: [0.89, 2.24], cowboy: [0.93, 1.11], tug: [1.11, 1.78], penalty: [0.95, 2.14], pong: [1.21, 4.22], four: [1.15, 1.86], quiz: [1.05, 2.19], estimate: [0.93, 1.89], never: [0.92, 1.62], vote: [0.99, 1.97], bluff: [0.86, 2.42], count: [0.88, 1.33], dilemma: [1.08, 1.33], spy: [1.11, 1.02], dare: [1.01, 1.55], author: [1.19, 1.22], draw: [0.9, 1.7], curse: [0.97, 1.24], seven: [1.04, 4.57], mime: [1, 1.04], punch: [0.83, 1.64] };
const cache = new Map();
function song(n, arcade = false) {
  const key = n + '/' + arcade;
  if (!cache.has(key)) cache.set(key,compile(n,arcade));
  return cache.get(key);
}

function create(ctx) {
  // Mélodie avec écho, accords qui « pompent » sous la grosse caisse, basse 808 qui glisse.
  const out = ctx.createGain(), soft = ctx.createBiquadFilter(), lim = ctx.createDynamicsCompressor(); soft.type = 'lowpass'; soft.frequency.value = 9000; out.gain.value = 0; out.connect(soft).connect(lim);
  { // arrondit les pics au lieu de les laisser craquer
    const half = ctx.createGain(), round = ctx.createWaveShaper(), c = new Float32Array(1025); half.gain.value = 0.5; for (let i = 0; i < 1025; i++) { const x = (i / 512 - 1) * 2, a = Math.abs(x); c[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.32 * Math.tanh((a - 0.6) / 0.32)); } round.curve = c; lim.connect(half).connect(round).connect(ctx.destination); }
  lim.threshold.value = -14; lim.ratio.value = 5; lim.attack.value = 0.004; lim.release.value = 0.12;
  const noise = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const warm = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; warm[i] = Math.tanh(x * 2.2); }
  let cur = null, step = 0, next = 0, bus = null, lead = null, pads = null, timer = null, level = 0.5, shift = 0, rate = 1, id = '', lastLead = 0, lastBass = 0;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const env = (g, t, vol, len, a = 0.005, r = 0.05, hold = 0.6) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.setTargetAtTime(vol * hold, t + a, 0.08); g.gain.setTargetAtTime(0, t + Math.max(a, len - r * 0.4), r * 0.45); };
  const osc = (type, f, t, len, to, det = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(to); o.start(t); o.stop(t + len + 0.25); return o; };
  const dec = (g, t, vol, d) => { g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0006, t + d); }, amp = to => { const g = ctx.createGain(); g.connect(to); return g; }, lpf = (type, f, q, to) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; x.connect(to); return x; };
  const vib = (o, f, t, len, hz0, depth, wait) => { const l = ctx.createOscillator(), a = ctx.createGain(); l.frequency.value = hz0; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(f * depth, t + wait); l.connect(a).connect(o.frequency); l.start(t); l.stop(t + len + 0.2); };
  const hard = new Float32Array(257); for (let i = 0; i < 257; i++) hard[i] = Math.tanh((i / 128 - 1) * 9); const thin = (() => { const re = new Float32Array(20), im = new Float32Array(20); for (let n = 1; n < 20; n++) im[n] = 2 / (n * Math.PI) * Math.sin(n * Math.PI * 0.25); return ctx.createPeriodicWave(re, im); })();
  // Cordes pincées : un petit bruit qui tourne en rond dans une boucle, gardé en mémoire note par note
  const PLUCK = { guitare: [0.996, 0.5, 1.3, 1], banjo: [0.988, 0.08, 0.5, 0], koto: [0.997, 0.22, 1.6, 0], pizz: [0.978, 0.5, 0.4, 2], corde: [0.994, 0.5, 0.9, 3] }, strings = new Map();
  const string = (kind, f) => { const N = Math.max(8, Math.round(ctx.sampleRate / f)), k = kind + N; if (!strings.has(k)) { const [d, soft0, sec, smooth] = PLUCK[kind], b = ctx.createBuffer(1, ctx.sampleRate * sec | 0, ctx.sampleRate), y = b.getChannelData(0), n = y.length; for (let i = 0; i < N; i++) y[i] = Math.random() * 2 - 1; for (let r = 0; r < smooth; r++) for (let i = N - 1; i > 0; i--) y[i] = (y[i] + y[i - 1]) / 2; let top = 0; for (let i = 0; i < N; i++) top = Math.max(top, Math.abs(y[i])); for (let i = 0; i < N; i++) y[i] /= top || 1; for (let i = N + 1; i < n; i++) y[i] = d * ((1 - soft0) * y[i - N] + soft0 * y[i - N - 1]); for (let i = 1; i <= 400; i++) y[n - i] *= i / 400; strings.set(k, [b, ctx.sampleRate / (N + soft0)]); } return strings.get(k); };
  const pluck = kind => (f, t, len, v, to) => { const [b, own] = string(kind, f), n = ctx.createBufferSource(), g = amp(to); n.buffer = b; n.playbackRate.value = f / own; g.gain.setValueAtTime(v * 1.5, t); if (kind !== 'koto' && len + 0.12 < b.duration) g.gain.setTargetAtTime(0, t + len + 0.02, 0.05); n.connect(g); n.start(t); };
  const slide = (o, f, t, k) => { const from = lastLead ? hz(lastLead) : f; o.frequency.setValueAtTime(Math.abs(Math.log2(from / f)) < 1.05 ? from : f, t); o.frequency.setTargetAtTime(f, t, k); };
  // Chaque instrument : (fréquence, début, durée, volume, sortie)
  const reeds = wob => (f, t, len, v, to) => { const g = amp(to), x = lpf('lowpass', 3000, 0.8, g); env(g, t, v * 0.5, len, 0.022, 0.07, 0.9); for (const [w, d, k] of [['square', -9, 0.5], ['square', 8, 0.5], ['sawtooth', 0, 0.4]]) { const a = amp(x); a.gain.value = k; const o = osc(w, f, t, len, a, d); if (wob) vib(o, f, t, len, 1.7, 0.022, 0.05); } };
  const PLAY = {
    bitume(f,t,len,v,to) {
      const g=amp(to), tone=lpf('lowpass',3200,1.4,g);
      env(g,t,v*0.84,len,0.009,0.095,0.62);
      tone.frequency.exponentialRampToValueAtTime(1450,t+0.125);
      for (const cents of [-8,8]) {
        const o=osc('sawtooth',f*0.96,t,len,tone,cents);
        o.frequency.exponentialRampToValueAtTime(f,t+0.022);
      }
      const sub=amp(g); sub.gain.value=0.45; osc('triangle',f/2,t,len,sub);
    },
    ambre(f,t,len,v,to) {
      const g = amp(to), filter = lpf('lowpass', 4600, 0.8, g);
      filter.frequency.exponentialRampToValueAtTime(Math.max(620, f*1.25),t+0.16);
      env(g,t,v*1.28,len,0.006,0.13,0.38);
      osc('triangle',f,t,len,filter,-4); osc('sawtooth',f,t,len,filter,4);
      const overtone = amp(filter); dec(overtone,t,0.27,0.11);
      osc('sine',f*3,t,0.12,overtone);
    },
    velours(f,t,len,v,to) {
      const g=amp(to); env(g,t,v*1.36,len,0.012,0.15,0.56);
      osc('sine',f,t,len,g);
      const bell=amp(g); dec(bell,t,0.43,0.28);
      osc('sine',f*2.003,t,len,bell);
      const body=amp(g); body.gain.value=0.31; osc('triangle',f,t,len,body,6);
    },
    flute(f, t, len, v, to) { const g = amp(to); env(g, t, v * 1.5, len, 0.035, 0.07, 0.85); const o = osc('sine', f, t, len, g); vib(o, f, t, len, 5, 0.007, 0.2); const a = amp(g); a.gain.value = 0.28; osc('triangle', f * 2, t, len, a); },
    accordeon: reeds(false), ivre: reeds(true),
    // Les synthés d'arcade : laser (large et brillant), plock (sec et claquant), carre (console), sirene (sifflet qui glisse)
    laser(f, t, len, v, to) { const g = amp(to), x = lpf('lowpass', 7200, 0.8, g); x.frequency.setTargetAtTime(3800, t + 0.03, 0.14); env(g, t, v * 0.42, len, 0.005, 0.06, 0.8); for (const d of [-16, -7, 0, 7, 16]) osc('sawtooth', f, t, len, x, d); },
    plock(f, t, len, v, to) { const g = amp(to), x = lpf('lowpass', Math.min(9000, f * 9), 5, g), d = Math.min(0.5, 0.2 + len * 0.7); x.frequency.setValueAtTime(Math.min(9000, f * 9), t); x.frequency.exponentialRampToValueAtTime(f * 1.6, t + d * 0.7); dec(g, t, v * 0.95, d); osc('sawtooth', f, t, d - 0.1, x, -6); osc('sawtooth', f, t, d - 0.1, x, 6); osc('square', f / 2, t, d - 0.1, x); },
    carre(f, t, len, v, to) { const g = amp(to), x = lpf('lowpass', 5200, 0.8, g); env(g, t, v * 0.55, len, 0.003, 0.03, 0.8); for (const d of [-4, 4]) { const o = osc('square', f, t, len, x, d); slide(o, f, t, 0.01); if (len > 0.24) vib(o, f, t, len, 6.5, 0.012, 0.16); } },
    sirene(f, t, len, v, to) { const g = amp(to), x = lpf('lowpass', 3600, 1, g); env(g, t, v * 0.95, len, 0.012, 0.07, 0.95); for (const [w, a] of [['sine', 1], ['sawtooth', 0.32]]) { const h = amp(x), o = osc(w, f, t, len, h); h.gain.value = a; slide(o, f, t, 0.03); vib(o, f, t, len, 5.8, 0.013, 0.14); } },
    violon(f, t, len, v, to) { const g = amp(to), x = lpf('lowpass', 3300, 0.7, g); env(g, t, v * 0.72, len, 0.05, 0.1, 0.9); for (const d of [-5, 5]) vib(osc('sawtooth', f, t, len, x, d), f, t, len, 5.7, 0.006, 0.25); },
    guitare: pluck('guitare'), banjo: pluck('banjo'), koto: pluck('koto'), pizz: pluck('pizz'),
    marimba(f, t, len, v, to) { const g = amp(to), h = amp(to); dec(g, t, v * 2.2, 0.42); dec(h, t, v * 0.7, 0.07); osc('sine', f, t, 0.3, g); osc('sine', f * 3.9, t, 0.05, h); },
    vibra(f, t, len, v, to) { const g = amp(to), h = amp(to); dec(g, t, v * 1.7, 1.1); dec(h, t, v * 0.32, 0.28); osc('sine', f, t, 0.95, g); osc('sine', f * 4, t, 0.2, h); },
    cloche(f, t, len, v, to) { for (const [k, a, d] of [[1, 1.2, 1.2], [2.76, 0.42, 0.7], [5.4, 0.2, 0.3]]) { const g = amp(to); dec(g, t, v * a, d); osc('sine', f * k, t, d - 0.2, g); } },
    boite(f, t, len, v, to) { for (const [k, a, d] of [[1, 1.4, 0.9], [3, 0.4, 0.45], [6.2, 0.14, 0.25]]) { const g = amp(to); dec(g, t, v * a, d); osc('sine', f * k, t, d - 0.2, g); } },
    puce(f, t, len, v, to) { const g = amp(to); env(g, t, v * 0.62, len * 0.92, 0.002, 0.02, 0.75); const o = osc('sine', f, t, len, g); o.setPeriodicWave(thin); },
    cuivre(f, t, len, v, to) { const g = amp(to), x = lpf('lowpass', f * 1.4, 1.1, g); x.frequency.setValueAtTime(f * 1.4, t); x.frequency.linearRampToValueAtTime(Math.min(7000, f * 6), t + 0.05); x.frequency.setTargetAtTime(Math.min(4500, f * 3), t + 0.06, 0.12); env(g, t, v * 0.78, len, 0.022, 0.06, 0.8); osc('sawtooth', f, t, len, x, -6); osc('sawtooth', f, t, len, x, 6); },
    sifflet(f, t, len, v, to) { const g = amp(to); env(g, t, v * 1.7, len, 0.035, 0.09, 0.95); const o = osc('sine', f, t, len, g); slide(o, f, t, 0.035); vib(o, f, t, len, 5.3, 0.012, 0.18); },
    theremine(f, t, len, v, to) { const g = amp(to); env(g, t, v * 1.5, len, 0.07, 0.14, 0.95); const o = osc('sine', f, t, len, g); slide(o, f, t, 0.075); vib(o, f, t, len, 6.1, 0.02, 0.12); const a = amp(g); a.gain.value = 0.2; osc('triangle', f, t, len, a); },
    orgue(f, t, len, v, to) { const g = amp(to); env(g, t, v * 0.72, len, 0.01, 0.05, 1); for (const [k, a] of [[0.5, 0.45], [1, 1], [2, 0.6], [3, 0.3], [4, 0.22]]) { const h = amp(g); h.gain.value = a; osc('sine', f * k, t, len, h); } },
    disto(f, t, len, v, to) { const g = amp(to), x = lpf('lowpass', 3300, 0.9, g), w = ctx.createWaveShaper(); w.curve = hard; w.connect(x); env(g, t, v * 0.55, len, 0.006, 0.05, 0.9); const a = amp(w); a.gain.value = 0.34; osc('sawtooth', f, t, len, a, -4); osc('sawtooth', f * 1.0, t, len, a, 5); },
    voix(f, t, len, v, to) { const g = amp(to); env(g, t, v * 1.5, len, 0.03, 0.07, 0.9); const sum = ctx.createGain(); for (const [c, q, a] of [[750, 5, 1], [1180, 6, 0.75], [2700, 8, 0.4]]) { const h = amp(g); h.gain.value = a; sum.connect(lpf('bandpass', c, q, h)); } for (const d of [-8, 8]) vib(osc('sawtooth', f, t, len, sum, d), f, t, len, 5.6, 0.009, 0.15); },
    piano(f, t, len, v, to) { const d = Math.min(1.5, 0.35 + len * 1.6); for (const [w, k, a, q] of [['triangle', 1, 1.25, d], ['sine', 2, 0.42, d * 0.7], ['sine', 3, 0.16, d * 0.4]]) { const g = amp(to); dec(g, t, v * a, q); osc(w, f * k, t, Math.max(0.05, q - 0.2), g); } },
  };
  const LOW = {
    rond(f, t, len, to) { const g = amp(to); env(g, t, 0.3, len, 0.008, 0.06, 0.85); osc('sine', f, t, len, g); const a = amp(g); a.gain.value = 0.3; osc('triangle', f * 2, t, len, a); },
    corde(f, t, len, to) { pluck('corde')(f, t, len + 0.1, 0.34, to); const g = amp(to); dec(g, t, 0.2, Math.min(0.5, len + 0.15)); osc('sine', f, t, 0.35, g); },
    tuba(f, t, len, to) { const g = amp(to), x = lpf('lowpass', 520, 1, g); env(g, t, 0.33, Math.min(len, 0.26), 0.018, 0.05, 0.8); osc('sawtooth', f, t, len, x); osc('triangle', f, t, len, x); },
    acide(f, t, len, to) { const g = amp(to), x = lpf('lowpass', 300, 9, g); x.frequency.setValueAtTime(260, t); x.frequency.linearRampToValueAtTime(1500, t + 0.03); x.frequency.setTargetAtTime(300, t + 0.03, 0.08); env(g, t, 0.17, len * 0.9, 0.005, 0.03, 0.8); osc('sawtooth', f, t, len, x); const a = amp(to); env(a, t, 0.16, len * 0.9, 0.005, 0.03, 0.8); osc('sine', f, t, len, a); },
    puce(f, t, len, to) { const g = amp(to); env(g, t, 0.24, len * 0.85, 0.002, 0.02, 0.9); osc('triangle', f, t, len, g); },
    slap(f, t, len, to) { const g = amp(to), x = lpf('lowpass', 400, 4, g); x.frequency.setValueAtTime(2600, t); x.frequency.setTargetAtTime(420, t, 0.035); env(g, t, 0.22, len * 0.8, 0.003, 0.03, 0.75); osc('sawtooth', f, t, len, x); osc('sine', f, t, len, x); },
    disto(f, t, len, to) { const g = amp(to), x = lpf('lowpass', 900, 1, g), w = ctx.createWaveShaper(); w.curve = hard; w.connect(x); env(g, t, 0.17, len * 0.85, 0.004, 0.03, 0.9); const a = amp(w); a.gain.value = 0.5; osc('sawtooth', f, t, len, a); },
    cordes(f, t, len, to) { const g = amp(to), x = lpf('lowpass', 900, 0.8, g); env(g, t, 0.24, len * 0.7, 0.015, 0.05, 0.8); osc('sawtooth', f, t, len, x, -5); osc('sawtooth', f, t, len, x, 5); },
  };
  const VOICE = {
    // Voix principale : deux dents de scie et un carré, glissé d'une note à l'autre et vibrato, comme une voix corrigée
    lead(e, t, len) { if (e.i && e.i !== 'saw') { PLAY[e.i](hz(e.m), t, len, 0.085 * (e.q || 1) * cur.mel, lead); if (!e.q) lastLead = e.m; return; } const g = ctx.createGain(), f = ctx.createBiquadFilter(), to = hz(e.m), from = lastLead && Math.abs(lastLead - e.m) < 13 ? hz(lastLead) : to; f.type = 'lowpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(5200, t); f.frequency.setTargetAtTime(2500, t + 0.02, 0.13); env(g, t, 0.075 * cur.mel * (e.q || 1), len, 0.008, 0.07, 0.72); f.connect(g).connect(lead);
      for (const [w, d, v] of [['sawtooth', -7, 1], ['sawtooth', 7, 1], ['square', 0, 0.55]]) { const k = ctx.createGain(); k.gain.value = v; k.connect(f); const o = osc(w, from, t, len, k, d); o.frequency.setTargetAtTime(to, t, 0.014); if (len > 0.26) { const l = ctx.createOscillator(), a = ctx.createGain(); l.frequency.value = 6; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(to * 0.011, t + 0.24); l.connect(a).connect(o.frequency); l.start(t); l.stop(t + len + 0.1); } } lastLead = e.m; },
    arp(e, t, len) { if (e.i) return PLAY[e.i](hz(e.m), t, len, 0.026, lead); const g = ctx.createGain(); env(g, t, 0.022, len * 0.8, 0.003, 0.04, 0.3); g.connect(lead); osc('square', hz(e.m), t, len, g); },
    harm(e, t, len) { if (e.i && e.i !== 'saw') return PLAY[e.i](hz(e.m), t, len, 0.034, pads); const g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(3400, t); f.frequency.setTargetAtTime(1100, t, 0.09); env(g, t, 0.03, len, 0.006, 0.09, 0.6); f.connect(g).connect(pads); osc('sawtooth', hz(e.m), t, len, f, -9); osc('sawtooth', hz(e.m), t, len, f, 9); },
    bass(e, t, len) { if (e.i) return LOW[e.i](hz(e.m), t, len, bus); const g = ctx.createGain(), w = ctx.createWaveShaper(); w.curve = warm; env(g, t, 0.34, len, 0.006, 0.06, 0.8); w.connect(g).connect(bus); const o = osc('sine', hz(lastBass && lastBass !== e.m ? lastBass : e.m), t, len, w); o.frequency.setTargetAtTime(hz(e.m), t, 0.02); lastBass = e.m; const q = ctx.createGain(); q.gain.value = cur.swing ? 0.24 : 0.16; q.connect(w); osc('triangle', hz(e.m + 12), t, len, q); },
    k(e, t) { const [v, f, d] = { doux: [0.42, 110, 0.2], dur: [0.8, 210, 0.3] }[cur.st.kick] || [0.75, 165, 0.24], g = amp(bus); dec(g, t, v, d); const o = osc('sine', f, t, d - 0.02, g); o.frequency.exponentialRampToValueAtTime(44, t + 0.1); if (cur.swing && cur.style !== 'nuit') {
        hit(t,'bandpass',3400,0.019,0.31);
        const punch=amp(bus); dec(punch,t,0.29,0.105);
        osc('triangle',104,t,0.1,punch).frequency.exponentialRampToValueAtTime(57,t+0.06);
      }
      if (cur.st.kick === 'dur') hit(t, 'bandpass', 2600, 0.012, 0.3); const p = cur.st.pump; if (p) { pads.gain.cancelScheduledValues(t); pads.gain.setValueAtTime(1 - p, t); pads.gain.linearRampToValueAtTime(1, t + 0.17); } },
    s(e, t) { const k = cur.st.snare;
      if (cur.swing && !k) {
        const body=amp(bus); dec(body,t,0.14,0.13);
        osc('triangle',198,t,0.1,body);
        hit(t+0.009,'highpass',4400,0.14,0.15);
      } if (k === 'caisse') { hit(t, 'highpass', 1500, 0.15, 0.2); const g = amp(bus); dec(g, t, 0.24, 0.1); osc('triangle', 190, t, 0.05, g); return; } if (k === 'balai') return hit(t, 'bandpass', 4200, 0.09, 0.13); if (k === 'tambour') return hit(t, 'bandpass', 2300, 0.05, 0.1 + 0.05 * Math.random()); if (k === 'rim') { hit(t, 'bandpass', 1900, 0.025, 0.24); const g = amp(bus); dec(g, t, 0.1, 0.03); osc('square', 1650, t, 0.01, g); return; } for (const d of [0, 0.011, 0.023]) hit(t + d, 'bandpass', 1700, d === 0.023 ? 0.15 : 0.03, 0.26); },
    t(e, t) { hit(t, 'highpass', 8200, 0.03, 0.085); }, o(e, t) { hit(t, 'highpass', 7000, 0.13, 0.1); },
    m(e, t) { const g = amp(bus); dec(g, t, 0.42, 0.4); const o = osc('sine', 125, t, 0.3, g); o.frequency.exponentialRampToValueAtTime(62, t + 0.14); hit(t, 'lowpass', 700, 0.05, 0.25); },
    g(e, t) { const g = amp(bus), f = e.low ? 205 : 330; dec(g, t, 0.26, e.low ? 0.2 : 0.12); const o = osc('sine', f * 1.15, t, 0.12, g); o.frequency.exponentialRampToValueAtTime(f, t + 0.03); hit(t, 'bandpass', 2000, 0.012, 0.1); },
    w(e, t) { const g = amp(bus); dec(g, t, 0.13, 0.05); osc('triangle', 1150, t, 0.02, g); }, x(e, t) { hit(t, 'highpass', 6200, 0.035, 0.05); },
    r(e, t, len) { const n = ctx.createBufferSource(), g = amp(bus), x = lpf('bandpass', 500, 1.2, g); n.buffer = noise; n.loop = true; x.frequency.setValueAtTime(500, t); x.frequency.exponentialRampToValueAtTime(8000, t + len); g.gain.setValueAtTime(0.0008, t); g.gain.exponentialRampToValueAtTime(0.1, t + len * 0.97); g.gain.linearRampToValueAtTime(0, t + len); n.connect(x); n.start(t); n.stop(t + len + 0.02); },
    c(e, t) { const n = ctx.createBufferSource(), g = amp(bus), x = lpf('highpass', 4800, 0.6, g); n.buffer = noise; n.loop = true; dec(g, t, 0.13, 1.1); n.connect(x); n.start(t); n.stop(t + 1.1); },
    z(e, t) { const x = lpf('bandpass', 850, 2, bus); for (const f of [562, 845]) { const g = amp(x); dec(g, t, 0.1, 0.16); osc('square', f, t, 0.05, g); } },
  };
  const hit = (t, type, freq, len, vol) => { const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = type === 'bandpass' ? 0.8 : 0.5; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); n.connect(f).connect(g).connect(bus); n.start(t, Math.random() * 0.2); n.stop(t + len + 0.02); };
  function patch() { // les branchements d'un morceau
    bus = ctx.createGain(); bus.gain.value = cur.vol; bus.connect(out); lead = ctx.createGain(); pads = ctx.createGain(); lead.connect(bus); pads.connect(bus);
    const d = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain(), lp = ctx.createBiquadFilter(); d.delayTime.value = Math.min(0.9, cur.dt / rate * 3); fb.gain.value = 0.34; wet.gain.value = 0.3; lp.type = 'lowpass'; lp.frequency.value = 2600; lead.connect(d); d.connect(lp).connect(fb).connect(d); lp.connect(wet).connect(bus);
    lastLead = lastBass = 0;
  }
    const strike = (i, t, dt, only) => { if (i % 2 && cur.swing) t += dt * cur.swing; for (const e of cur.steps[i]) if (!only || only.includes(e.v)) VOICE[e.v]('m' in e ? { ...e, m: e.m + shift } : e, t, (e.d || 0) * dt); };
  function fill() {
    if (!cur) return;
    const ahead = (typeof document !== 'undefined' && document.hidden) ? 1.6 : 0.35, dt = cur.dt / rate; if (next < ctx.currentTime - 0.3) next = ctx.currentTime + 0.05;
    while (next < ctx.currentTime + ahead) {
      strike(step, next, dt);
      next += dt; step = (step + 1) % cur.steps.length;
    }
  }
  const fade = () => { if (!bus) return; const b = bus; b.gain.cancelScheduledValues(ctx.currentTime); b.gain.setTargetAtTime(0, ctx.currentTime, 0.09); setTimeout(() => b.disconnect?.(), 1200); bus = null; };
  return {
    // options : shift = transposition en demi-tons, rate = vitesse
    play(name, o = {}) { const k = (o.arcade ? 'old/' : 'sud/') + name + (o.shift || 0) + '/' + (o.rate || 1); if (k === id) return; id = k; clearInterval(timer); fade(); cur = name ? song(name, !!o.arcade) : null; if (!cur) return; shift = o.shift || 0; rate = o.rate || 1; patch(); step = 0; next = ctx.currentTime + 0.12; fill(); timer = setInterval(fill, 90); },
    // Tout programmer d'un coup, pour mesurer un morceau sans l'écouter
    sheet(name, sec, only) { cur = song(name); shift = 0; rate = 1; out.gain.value = 0.42; patch(); for (let i = 0, t = 0.05; t < sec; i++, t += cur.dt) strike(i % cur.steps.length, t, cur.dt, only); },
    volume(v) { level = v; out.gain.setTargetAtTime(v, ctx.currentTime, 0.08); },
    get playing() { return id; }, stop() { id = ''; clearInterval(timer); fade(); cur = null; },
  };
}
root.Music = { create, compile, names: Object.keys(AIRS), info: (n,arcade=false) => { const c = song(n,arcade); return { style: c.style, inst: c.inst, color: c.color, bpm: c.bpm, vol: c.vol }; } };
})(typeof window === 'undefined' ? module.exports : window);
