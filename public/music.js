// Musiques originales, une par jeu, jouées en direct par le navigateur : aucun fichier audio. Pour les écouter toutes : /musiques
// Une mesure = 16 pas. « E5:3 » : note et durée ; « -:4 » : silence. Les accords font la basse et l'accompagnement.
(function (root) {
const SONGS = {
  scores: { bpm: 126, style: 'balade', chords: 'Am F C G Am F C G Am F C G Am F C G', lead: `
    A4:3 C5:3 E5:2 E5:3 D5:3 C5:2 | A4:3 C5:3 F5:2 E5:4 C5:4 | G4:3 C5:3 E5:2 E5:3 D5:3 C5:2 | D5:6 B4:2 D5:4 -:4 | A4:3 C5:3 E5:2 G5:3 E5:3 D5:2 | C5:3 F5:3 A5:2 G5:4 F5:4 | E5:3 G5:3 E5:2 D5:3 C5:3 E5:2 | D5:8 -:4 E5:2 G5:2 |
    A5:3 A5:3 G5:2 E5:4 G5:4 | A5:3 A5:3 G5:2 F5:4 C5:4 | G5:3 G5:3 E5:2 C5:4 E5:4 | G5:3 B5:3 A5:2 G5:4 D5:4 | A5:3 C6:3 B5:2 A5:4 E5:4 | A5:3 C6:3 A5:2 F5:4 A5:4 | G5:4 E5:2 G5:2 C6:4 G5:4 | B5:6 A5:2 G5:4 -:4` },
  quiz: { bpm: 104, style: 'nuit', chords: 'Cm Ab Eb Bb Cm Ab Eb Bb Cm Ab Eb Bb Cm Ab Eb Bb', lead: `
    C5:3 Eb5:3 G5:2 -:4 F5:2 Eb5:2 | C5:3 Eb5:3 Ab5:2 -:4 G5:4 | Bb4:3 Eb5:3 G5:2 -:4 F5:2 Eb5:2 | D5:6 F5:2 Bb4:4 -:4 | G5:3 G5:3 F5:2 Eb5:4 C5:4 | Ab5:3 Ab5:3 G5:2 Eb5:4 C5:4 | G5:3 Bb5:3 G5:2 Eb5:4 G5:4 | F5:8 -:4 D5:4 |
    C6:3 Bb5:3 G5:2 Eb5:4 G5:4 | C6:3 Bb5:3 Ab5:2 Eb5:4 Ab5:4 | Bb5:3 G5:3 Eb5:2 G5:4 Bb5:4 | F5:3 Bb5:3 D6:2 Bb5:4 F5:4 | Eb6:3 D6:3 C6:2 G5:4 C6:4 | C6:3 Bb5:3 Ab5:2 C6:4 Ab5:4 | G5:2 Bb5:2 G5:2 Eb5:2 G5:4 Bb5:4 | D6:4 Bb5:4 F5:4 -:4` },
  vote: { bpm: 132, style: 'balade', chords: 'G D Em C G D Em C G D Em C G D Em C', lead: `
    G5:3 B5:3 D6:2 B5:4 G5:4 | F#5:3 A5:3 D6:2 A5:4 F#5:4 | E5:3 G5:3 B5:2 G5:4 E5:4 | C5:3 E5:3 G5:2 E5:4 -:4 | G5:2 G5:2 B5:2 B5:2 D6:4 B5:4 | A5:2 A5:2 F#5:2 F#5:2 D5:4 A5:4 | G5:2 G5:2 E5:2 E5:2 B5:4 G5:4 | G5:3 E5:3 C5:2 G5:4 -:4 |
    D6:3 B5:3 G5:2 D6:4 B5:4 | D6:3 A5:3 F#5:2 D6:4 A5:4 | E6:3 B5:3 G5:2 E6:4 D6:4 | C6:3 G5:3 E5:2 C6:4 E6:4 | D6:3 D6:3 B5:2 G5:3 B5:3 D6:2 | D6:3 D6:3 A5:2 F#5:3 A5:3 D6:2 | B5:3 B5:3 G5:2 E5:3 G5:3 B5:2 | C6:4 E6:4 G5:4 -:4` },
  seven: { bpm: 140, style: 'fusee', chords: 'Dm Bb F C Dm Bb F C Dm Bb F C Dm Bb F C', lead: `
    D5:3 F5:3 A5:2 A5:3 G5:3 F5:2 | D5:3 F5:3 Bb5:2 A5:4 F5:4 | C5:3 F5:3 A5:2 C6:3 A5:3 F5:2 | G5:3 E5:3 C5:2 G5:4 -:4 | A5:3 A5:3 F5:2 D5:4 F5:4 | Bb5:3 Bb5:3 A5:2 F5:4 D5:4 | A5:3 C6:3 A5:2 F5:4 A5:4 | G5:3 C6:3 Bb5:2 G5:4 E5:4 |
    D6:3 D6:3 C6:2 A5:4 F5:4 | D6:3 D6:3 C6:2 Bb5:4 F5:4 | C6:3 C6:3 A5:2 F5:4 A5:4 | E6:3 C6:3 G5:2 E5:4 G5:4 | F6:3 D6:3 A5:2 D6:4 A5:4 | F6:3 D6:3 Bb5:2 D6:4 Bb5:4 | C6:2 A5:2 C6:2 F6:2 C6:4 A5:4 | G5:4 Bb5:4 C6:4 -:4` },
  dare: { bpm: 142, style: 'fusee', chords: 'Fm Db Ab Eb Fm Db Ab Eb Fm Db Ab Eb Fm Db Ab Eb', lead: `
    F5:2 -:1 F5:2 -:1 Ab5:2 C6:4 Ab5:4 | F5:2 -:1 F5:2 -:1 Ab5:2 Db6:4 Ab5:4 | Eb5:2 -:1 Eb5:2 -:1 Ab5:2 C6:4 Ab5:4 | G5:6 Bb5:2 Eb5:4 -:4 | C6:3 C6:3 Bb5:2 Ab5:4 F5:4 | Db6:3 Db6:3 C6:2 Ab5:4 F5:4 | C6:3 Eb6:3 C6:2 Ab5:4 C6:4 | Bb5:3 G5:3 Eb5:2 Bb5:4 G5:4 |
    F6:3 Eb6:3 C6:2 Ab5:4 C6:4 | F6:3 Eb6:3 Db6:2 Ab5:4 Db6:4 | Eb6:3 C6:3 Ab5:2 C6:4 Eb6:4 | G5:3 Eb6:3 Bb5:2 G5:4 Bb5:4 | Ab5:2 C6:2 F6:4 Eb6:2 C6:2 Ab5:4 | Ab5:2 Db6:2 F6:4 Eb6:2 Db6:2 Ab5:4 | Ab5:2 C6:2 Eb6:4 C6:2 Eb6:2 C6:4 | Bb5:4 G5:4 Eb6:4 -:4` },
  kart: { bpm: 150, style: 'fusee', chords: 'Em C G D Em C G D Em C G D Em C G D', lead: `
    E5:3 E5:3 G5:2 B5:3 A5:3 G5:2 | E5:3 E5:3 G5:2 C6:3 B5:3 G5:2 | D5:3 G5:3 B5:2 D6:3 B5:3 G5:2 | A5:3 F#5:3 D5:2 A5:4 -:4 | B5:3 B5:3 A5:2 G5:3 E5:3 G5:2 | C6:3 C6:3 B5:2 G5:3 E5:3 G5:2 | D6:3 B5:3 G5:2 B5:3 D6:3 B5:2 | A5:6 F#5:2 A5:4 B5:4 |
    E6:3 D6:3 B5:2 G5:4 B5:4 | E6:3 D6:3 C6:2 G5:4 C6:4 | D6:3 B5:3 G5:2 D6:4 B5:4 | F#6:3 D6:3 A5:2 F#5:4 A5:4 | G6:3 E6:3 B5:2 E6:3 D6:3 B5:2 | G6:3 E6:3 C6:2 E6:3 D6:3 C6:2 | D6:2 D6:2 B5:2 B5:2 G5:2 G5:2 B5:2 D6:2 | F#6:6 E6:2 D6:4 -:4` },
  roue: { bpm: 152, style: 'montee', chords: 'Am Am F F Dm Dm E E7', lead: `
    A4:1 C5:1 E5:1 C5:1 A4:1 C5:1 E5:1 C5:1 A4:1 C5:1 E5:1 C5:1 A4:1 C5:1 E5:1 C5:1 | A4:1 C5:1 E5:1 A5:1 A4:1 C5:1 E5:1 A5:1 A4:1 C5:1 E5:1 A5:1 A4:1 C5:1 E5:1 A5:1 | F5:1 A5:1 C6:1 A5:1 F5:1 A5:1 C6:1 A5:1 F5:1 A5:1 C6:1 A5:1 F5:1 A5:1 C6:1 A5:1 | F5:1 A5:1 C6:1 F6:1 F5:1 A5:1 C6:1 F6:1 F5:1 A5:1 C6:1 F6:1 F5:1 A5:1 C6:1 F6:1 |
    D5:1 F5:1 A5:1 F5:1 D5:1 F5:1 A5:1 F5:1 D5:1 F5:1 A5:1 F5:1 D5:1 F5:1 A5:1 F5:1 | D5:1 F5:1 A5:1 D6:1 D5:1 F5:1 A5:1 D6:1 D5:1 F5:1 A5:1 D6:1 D5:1 F5:1 A5:1 D6:1 | E5:1 G#5:1 B5:1 G#5:1 E5:1 G#5:1 B5:1 G#5:1 E5:1 G#5:1 B5:1 G#5:1 E5:1 G#5:1 B5:1 G#5:1 | E6:2 D6:2 B5:2 G#5:2 E6:2 D6:2 B5:2 G#5:2` },
  victoire: { bpm: 128, style: 'fusee', chords: 'C G Am F C G Am F', lead: `
    C5:3 E5:3 G5:2 C6:4 G5:4 | D6:3 D6:3 B5:2 G5:4 B5:4 | C6:3 E6:3 C6:2 A5:4 C6:4 | A5:3 C6:3 F6:2 E6:4 C6:4 | E6:3 E6:3 D6:2 C6:4 G5:4 | D6:3 D6:3 B5:2 G5:4 D6:4 | E6:3 C6:3 A5:2 C6:4 E6:4 | F6:4 E6:4 C6:4 -:4` },
  honte: { bpm: 84, style: 'pluie', chords: 'Am F Dm E Am F Dm E', lead: `
    E5:6 D5:2 C5:4 A4:4 | C5:6 A4:2 F5:4 C5:4 | D5:6 F5:2 A5:4 F5:4 | E5:8 B4:4 -:4 | C6:6 B5:2 A5:4 E5:4 | A5:6 G5:2 F5:4 C5:4 | F5:4 E5:4 D5:4 F5:4 | E5:12 -:4` },
};
const KEY = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const KIND = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], m6: [0, 3, 7, 9], 6: [0, 4, 7, 9], dim: [0, 3, 6, 9] };
// Styles : b basse 808 (chiffre : note de l'accord, « o » : octave), h accords, a arpège, k grosse caisse, s clap, t charleston, o charleston ouvert.
const STYLES = {
  balade: { b: '0..0..0.0..0..2.', h: '..x..x....x..x..', a: '', k: 'x..x..x...x..x..', s: '....x.......x...', t: 'x.x.x.xxx.x.x.xx', o: '......x.......x.', pump: 0.45 },
  nuit: { b: '0.....0...0..2..', h: 'x.....x.........', a: '..x...x...x...x.', k: 'x.....x...x.....', s: '....x.......x...', t: 'x.xxx.x.x.xxx.x.', o: '..............x.', pump: 0.35 },
  fusee: { b: '0.0.0.o.0.0.2.o.', h: '..x...x...x...x.', a: 'x.x.x.x.x.x.x.x.', k: 'x...x...x...x...', s: '....x.......x..x', t: 'xxx.xxx.xxx.xxx.', o: '..x...x...x...x.', pump: 0.6 },
  montee: { b: '0...0...0...0...', h: 'x...x...x...x...', a: '', k: 'x...x...x...x.x.', s: 'x.x.x.x.x.x.xxxx', t: 'xxxxxxxxxxxxxxxx', o: '................', pump: 0.4 },
  pluie: { b: '0.......2.......', h: 'x...............', a: '', k: 'x.......x.......', s: '............x...', t: '....x.......x...', o: '................', pump: 0.15 },
  // --- Les autres genres. L : pas par mesure (12 pour une valse) ; swing : retard des contretemps ; m tambour, g conga, w bois, x shaker, z cloche de vache.
  // Lettres de basse : « a » note d'approche vers l'accord suivant. bass, harm : instruments ; kick, snare : sortes de batterie ; hd : durée des accords.
  house: { b: '..0...0...0...o.', h: 'x..x..x...x..x..', k: 'x...x...x...x...', s: '....x.......x...', t: 'x.xxx.xxx.xxx.xx', o: '..x...x...x...x.', pump: 0.55, bass: 'rond', harm: 'piano' },
  polka: { b: '0...2...0...2...', h: '..x...x...x...x.', k: 'x...x...x...x...', s: '..x...x...x...x.', bass: 'tuba', harm: 'accordeon', kick: 'doux', snare: 'balai' },
  cirque: { b: '0.2.0.2.0.2.0.2.', h: '.x.x.x.x.x.x.x.x', k: 'x...x...x...x...', s: '..x...x...x..xxx', z: '........x.......', bass: 'tuba', harm: 'orgue', kick: 'doux', snare: 'caisse' },
  valse: { L: 12, b: '0...........', h: '....x...x...', k: 'x...........', s: '....x...x...', bass: 'corde', harm: 'piano', kick: 'doux', snare: 'balai' },
  gigue: { L: 12, b: '0.....2.....', h: '..x...x.x...', m: 'x..x..x..x..', x: 'x.x.x.x.x.x.', bass: 'corde', harm: 'guitare', hd: 2 },
  swing: { swing: 0.62, b: '0...2...0...a...', h: 'x...x...x...x...', t: 'x...x.x.x...x.x.', s: '....x.......x...', bass: 'corde', harm: 'guitare', snare: 'balai', hd: 1.2 },
  noir: { swing: 0.6, b: '0...1...2...a...', h: '......x.........', t: 'x...x.x.x...x.x.', s: '....x.......x...', bass: 'corde', harm: 'piano', snare: 'balai', hd: 3 },
  electroswing: { swing: 0.5, b: '0...2...0...2...', h: '..x...x...x..x..', k: 'x...x...x...x...', s: '....x.......x...', t: '..x...x...x...x.', bass: 'corde', harm: 'cuivre', pump: 0.4 },
  techno: { b: '0.00.0.00.00.0.0', a: 'x.xx.x.xx.xx.x.x', k: 'x...x...x...x...', s: '....x.......x...', t: '..x...x...x...x.', o: '..x...x...x...x.', pump: 0.65, bass: 'acide', kick: 'dur' },
  gabber: { b: '..00..00..00..00', h: 'x.......x.......', k: 'x...x...x...x.x.', s: '....x.......x.xx', o: '..x...x...x...x.', pump: 0.7, bass: 'disto', kick: 'dur', hd: 5 },
  chip: { b: '0.o.0.o.0.o.0.o.', a: 'xxxxxxxxxxxxxxxx', k: 'x...x...x...x...', s: '....x.......x...', t: 'x.x.x.x.x.x.x.x.', bass: 'puce', arp: 'puce', snare: 'caisse' },
  minimal: { b: '0.......0.......', a: 'x.......x...x...', k: 'x...x...x...x...', w: '..x...x...x...x.', bass: 'puce', arp: 'marimba', kick: 'doux' },
  western: { b: '0.....0.2.....2.', h: '..xx..xx..xx..xx', w: 'x.xxx.xxx.xxx.xx', k: 'x.......x.......', bass: 'corde', harm: 'guitare', kick: 'doux', hd: 1 },
  bluegrass: { b: '0...2...0...2...', h: '..x...x...x...x.', s: '..x...x...x...x.', x: 'x.x.x.x.x.x.x.x.', bass: 'corde', harm: 'guitare', snare: 'balai', hd: 1.5 },
  samba: { b: '0..00..02..22..0', h: '..x..x.x..x..x..', k: 'x..xx..xx..xx..x', s: 'x..x.x.xx.x.x.x.', x: 'xxxxxxxxxxxxxxxx', z: 'x.x.xx.x.x.xx.x.', g: '..x..xx...l..lx.', bass: 'rond', harm: 'guitare', kick: 'doux', snare: 'rim', hd: 1.2 },
  chacha: { b: '0..2..o.0..2..o.', h: 'x.xx.x.xx.xx.x.x', k: 'x.......x.......', z: 'x...x...x...x...', g: '..l...x.x...l.xx', x: 'x.x.x.x.x.x.x.x.', bass: 'corde', harm: 'piano', kick: 'doux', hd: 1 },
  tango: { b: '0..00.0.2..22.2.', h: 'x..xx.x.x..xx.x.', k: 'x.......x.......', s: '......x.......xx', bass: 'corde', harm: 'accordeon', kick: 'doux', snare: 'caisse', hd: 0.9 },
  bossa: { b: '0..2..2.0..2..2.', h: 'x.x..x.x..x.x..x', s: 'x..x..x...x..x..', x: 'x.x.x.x.x.x.x.x.', k: 'x.....x.x.....x.', bass: 'corde', harm: 'guitare', kick: 'doux', snare: 'rim', hd: 1.6 },
  reggae: { swing: 0.25, b: '0.....0.2...2.0.', h: '..x...x...x...x.', k: '........x.......', s: '........x.......', t: 'x.x.x.x.x.x.x.x.', bass: 'rond', harm: 'orgue', snare: 'rim', hd: 1 },
  tropical: { b: '0..0..2.0..0..2.', h: '..x...x...x...x.', k: 'x...x...x...x...', s: '...x..x....x..x.', x: 'x.xxx.xxx.xxx.xx', g: 'x..l..x.x..l..xx', bass: 'rond', harm: 'marimba', kick: 'doux', snare: 'rim', pump: 0.2 },
  oriental: { b: '0..0....0...2...', h: 'x...............', g: 'x.l.x.x.l...x.x.', m: 'x.......x.......', x: '..x...x...x...x.', bass: 'corde', harm: 'violon', hd: 12 },
  medieval: { b: '0...2...0...2...', h: 'x...x.x.x...x.x.', m: 'x...x.x.x...x.x.', x: 'x.x.x.x.x.x.x.x.', bass: 'corde', harm: 'guitare', hd: 2 },
  taiko: { b: '0.......0.......', h: 'x...............', m: 'x..x..x...x.x.x.', k: 'x.......x.......', w: '....x.x.....x.xx', bass: 'rond', harm: 'violon', kick: 'doux', hd: 14 },
  rock: { b: '0.0.0.0.0.0.0.0.', h: 'x..x..x.x..x..x.', k: 'x..x..x.x..x..x.', s: '....x.......x...', t: 'x.x.x.x.x.x.x.x.', o: 'x...............', bass: 'disto', harm: 'disto', kick: 'dur', snare: 'caisse', hd: 2.4 },
  stade: { b: '0...0...0...0...', h: 'x...............', k: 'x.x.....x.x.....', s: '....x.......x...', m: 'x.x.....x.x.....', bass: 'rond', harm: 'orgue', hd: 13 },
  epique: { b: '0.00.00.0.00.00.', h: 'x.......x.......', k: 'x.....x.x.....x.', m: 'x.x.x.x.x.xxx.x.', s: '....x..x....x.xx', bass: 'cordes', harm: 'violon', snare: 'caisse', hd: 7 },
  fanfare: { b: '0...2...0...2...', h: '..x...x...x...x.', k: 'x...x...x...x...', s: 'x..xx.x.x..xx.xx', bass: 'tuba', harm: 'cuivre', kick: 'doux', snare: 'caisse', hd: 1.4 },
  roulement: { b: '0.......0.......', h: 'x...............', k: 'x.......x.......', s: 'xxxxxxxxxxxxxxxx', m: 'x...........x.x.', bass: 'rond', harm: 'violon', snare: 'tambour', hd: 15 },
  horreur: { b: '0.......2...a...', h: 'x...............', k: 'x.x.....x.x.....', w: '....x.......x...', s: '............x...', bass: 'rond', harm: 'orgue', kick: 'doux', snare: 'balai', hd: 14 },
  gothique: { b: '0.......2.......', h: 'x.......x.......', m: 'x.......x.....x.', bass: 'tuba', harm: 'orgue', hd: 7 },
  suspense: { b: '0...........0...', h: 'x...............', w: 'x...x...x...x...', k: 'x...........x...', bass: 'rond', harm: 'violon', kick: 'doux', hd: 14 },
  horloge: { b: '0.......2.......', h: '....x.......x...', w: 'x.x.x.x.x.x.x.x.', k: 'x.......x.......', t: '......x.......x.', bass: 'corde', harm: 'pizz', kick: 'doux' },
  tictac: { b: '0...0...0...0.a.', h: '......x.......x.', w: 'xxxxxxxxxxxxxxxx', k: 'x...x...x...x...', s: '....x.......x.x.', bass: 'corde', harm: 'pizz', kick: 'doux', snare: 'rim' },
  furtif: { swing: 0.4, b: '0.......2.......', h: '....x.......x...', w: '..x.......x...x.', t: '......x.......x.', bass: 'corde', harm: 'pizz' },
  cristal: { b: '0.......2.......', a: 'x.x.x.x.x.x.x.x.', h: 'x...............', k: 'x.......x.......', t: '....x.......x...', bass: 'rond', harm: 'violon', arp: 'boite', kick: 'doux', hd: 15 },
  bulles: { b: '0.......0...2...', a: '..x..x..x..x..x.', h: 'x...............', k: 'x...x...x...x...', x: '..x...x...x...x.', bass: 'rond', harm: 'orgue', arp: 'vibra', kick: 'doux', hd: 14 },
  nuages: { b: '0..0..0.2..2..2.', a: 'x.x.x.x.x.x.x.x.', h: 'x.......x.......', k: 'x...x...x...x...', s: '....x.......x...', x: 'x.x.x.x.x.x.x.x.', pump: 0.4, bass: 'rond', harm: 'violon', arp: 'boite', hd: 7 },
  ukulele: { b: '0.......2.......', h: 'x.x.xx.x.x.xx.x.', x: '..x...x...x...x.', k: 'x.......x.......', s: '....x.......x...', bass: 'corde', harm: 'guitare', kick: 'doux', snare: 'clap', hd: 1.2 },
  synthwave: { b: '0.0.0.0.0.0.0.0.', a: 'x.x.x.x.x.x.x.x.', h: 'x...............', k: 'x...x...x...x...', s: '....x.......x...', t: '..x...x...x...x.', pump: 0.5, bass: 'acide', hd: 14, snare: 'caisse' },
  electro: { b: '0..0..o.0..0.o..', h: '...x..x....x..x.', k: 'x...x...x...x...', s: '....x.......x...', t: 'x.x.x.x.x.x.x.xx', o: '..x...x...x...x.', pump: 0.5, bass: 'acide' },
  disco: { b: '0.o.0.o.0.o.0.o.', h: '..x..x..x..x..x.', k: 'x...x...x...x...', s: '....x.......x...', t: 'x.xxx.xxx.xxx.xx', o: '..x...x...x...x.', pump: 0.3, bass: 'slap', harm: 'violon', hd: 1.6 },
  funk: { b: '0..0.o.0..2..o.0', h: '..x.x..x..x.x...', k: 'x.....x..x......', s: '....x..x....x..x', t: 'x.xxx.xxx.xxx.xx', bass: 'slap', harm: 'guitare', snare: 'caisse', hd: 0.8 },
  hiphop: { swing: 0.35, b: '0..0...0..2.....', h: 'x.....x.........', k: 'x..x...x..x.....', s: '....x.......x...', t: 'x.x.x.x.x.x.x.x.', bass: 'rond', harm: 'orgue', snare: 'caisse', hd: 4 },
  boombap: { swing: 0.45, b: '0.....0...2.....', h: '....x.......x...', k: 'x.....x...x.....', s: '....x.......x...', t: 'x.x.x.x.x.x.x.x.', bass: 'corde', harm: 'vibra', snare: 'caisse', hd: 3 },
  trap: { b: '0.....0...2.....', h: 'x...............', k: 'x.....x...x.....', s: '........x.......', t: 'x.xxx.x.xxxxx.x.', o: '..............x.', harm: 'cloche', hd: 6 },
  lofi: { swing: 0.35, b: '0.....0...2.....', h: 'x.....x.........', k: 'x.....x.....x...', s: '....x.......x...', t: 'x.x.x.x.x.x.x.x.', bass: 'rond', harm: 'piano', kick: 'doux', snare: 'balai', hd: 6 },
  dnb: { b: '0.....0...0...2.', h: 'x...............', k: 'x.........x.....', s: '....x.......x...', t: 'x.x.x.x.x.x.x.x.', o: '......x.........', pump: 0.3, bass: 'acide', harm: 'violon', kick: 'dur', snare: 'caisse', hd: 14 },
  ragtime: { swing: 0.35, b: '0...2...0...2...', h: '..x...x...x...x.', w: '....x.......x...', bass: 'tuba', harm: 'piano', hd: 1 },
};
// Un air par jeu. Les motifs (A, B, C…) sont écrits en degrés à partir de l'accord : 0 la fondamentale, 2 la tierce, 4 la quinte, 7 l'octave.
// « 4:3 » : degré et durée en pas (2 par défaut), « r » : silence. La forme dit dans quel ordre jouer les motifs, une mesure chacun.
const AIRS = {
  // Moments de la soirée
  lobby: ['house', 'accordeon', 'G maj', 124, 'G D Em C G D C D Em C G D Em C Am D', 'A 4:3 4:3 2 4:4 7:4 / B 4:3 5:3 4 2:6 r / C 7:3 7:3 5 4:4 2:4 / D 2:3 4:3 5 4:8 / E 9:3 8:3 7 9:4 7:4 / F 7 8 9 8 7:4 4:4 / G 4 5 7:4 4 5 2:4', 'ABACABCDEFEGEFGD'],
  sante: ['polka', 'accordeon', 'C maj', 138, 'C C G G G G C C F F C C G G C C', 'A 4 4:1 4:1 4 2 4:4 r:4 / B 2 4 7 4 2:4 r:4 / C 7 5 4 5 4 2 0 2 / D 0:4 2:4 4:6 r', 'ABCBCBCDAACDCBCD'],
  generique: ['disco', 'cuivre', 'D maj', 122, 'D A Bm G D A G A', 'A 4 5 7:4 4 2 4:4 / B 9:3 7:3 4 7:6 r / C 2 4 2 4 7:4 4:4 / D 7:4 8 7 4:6 r', 'ABADCCABABCDCBAD'],
  podium: ['roulement', 'cuivre', 'C min', 120, 'Cm Cm Ab Ab Fm Fm G G', 'A 0:8 4:8 / B 7:8 r:8 / C 0:4 2:4 4:4 7:4', 'ABABACCB'],
  jass: ['swing', 'accordeon', 'G min', 168, 'Gm Gm D7 D7 D7 D7 Gm Gm Cm Cm Gm Gm Eb D7 Gm D7', 'A 4:3 3:1 2:4 4:3 5:1 4:4 / B 7 5 4 5 4 1 2:4 / C 0 2 4 7 9:6 r / D 2:6 1 0:4 r:4 / E 9:4 8 7 9 7 4:4', 'ABCDABCDEBEDABCD'],
  // Arènes
  sumo: ['taiko', 'koto', 'D pmin', 104, 'Dm Dm F C Dm Dm C Dm', 'A 0:3 0:1 3:4 5:3 4:1 3:4 / B 5 4 3:4 0:6 r / C 3:1 3:1 3 5:4 3:1 3:1 3 0:4 / D 8:6 5 3:4 r:4', 'ABABCCABDBDBCCAB'],
  light: ['suspense', 'boite', 'A min', 96, 'Am Am E7 Am F Dm E7 Am', 'A 0 0 2 2 4:4 r:4 / B 4 3 2 1 0:4 r:4 / C 4:1 r:1 4:1 r:1 7:4 4:1 r:1 2:1 r:1 0:4 / D 7:4 5:4 4:6 r', 'ABACABCBDCDBABCB'],
  tron: ['techno', 'saw', 'E phr', 138, 'Em Em C D Em Em C Em', 'A 0:1 r:1 0:1 r:1 4:1 r:1 3:1 r:1 2:1 r:1 3:1 r:1 4 r / B 7:3 4:3 2 4:6 r / C 7:1 4:1 2:1 4:1 7:1 4:1 2:1 4:1 9:4 7:4 / D 4:6 5 4:4 2:4', 'AAABAAABCDCDCCDB'],
  heli: ['epique', 'cuivre', 'C min', 132, 'Cm Cm Ab Bb Cm Ab Fm G', 'A 0:3 0:1 4:4 2:3 3:1 4:4 / B 7:6 5 4:4 r:4 / C 4 5 7:4 9:4 7:4 / D 2 2 4 2 0:6 r / E 7:3 7:1 9:4 7:3 8:1 4:4', 'ABADABCBECEBECCD'],
  hill: ['fanfare', 'cuivre', 'Bb maj', 116, 'Bb Eb Bb F Bb Eb F Bb', 'A 0:3 2:1 4:4 4:3 2:1 4:4 / B 7:4 4 2 4:6 r / C 4:1 4:1 4 5:4 4:1 4:1 4 2:4 / D 7:3 5:1 4:4 2:3 1:1 0:4', 'ABADCCABABCDCCBD'],
  zombie: ['horreur', 'theremine', 'F min', 88, 'Fm Fm Db C Fm Bbm C Fm', 'A 0:6 1 2:4 1:4 / B 4:6 3 2:6 r / C 7:8 4:4 6:4 / D 2 1 2 1 0:6 r', 'ABADCBCDABADCDBD'],
  derby: ['rock', 'disto', 'E dor', 148, 'Em Em G A Em Em C D', 'A 0 0 2 0 4 3 2:4 / B 4:3 4:3 3 2:4 r:4 / C 7 r 7 r 4 5 4:4 / D 0:1 2:1 4 0:1 2:1 4 7:6 r', 'AABAAABDCCABCCDB'],
  fall: ['funk', 'flute', 'F mix', 128, 'F F Bb F F F C C', 'A 4:1 5:1 4 2 4 0 r 4 r / B 7 r:1 7:1 5 4 2 4 0:4 / C 0:1 1:1 2:1 3:1 4 r 4:1 3:1 2:1 1:1 0:4 / D 7:1 r:1 7:1 r:1 9 7 4:4 r:4', 'ABACABCDDBDCABCD'],
  ice: ['cristal', 'cloche', 'E maj', 92, 'E B C#m A E B A B', 'A 4 7 9:4 7 4 2:4 / B 2:4 4:4 7:6 r / C 9 8 7:4 4 5 4:4 / D 11:4 9:4 7:8', 'ABADCBCBADABCBDB'],
  lava: ['dnb', 'saw', 'G min', 172, 'Gm Gm Eb F Gm Eb Cm D', 'A 4:4 r 5 4 3 2:4 / B 7:6 4 2:6 r / C 0 2 4 7 9:4 7:4 / D 7:3 7:3 5 4:4 r:4', 'ABABCDCBABADCDCB'],
  foot: ['samba', 'cuivre', 'D maj', 108, 'D G A D Bm Em A D', 'A 4 r:1 4:1 5 4 7:4 4:4 / B 7 5 4 2 4:4 r:4 / C 0:1 0:1 2 2:1 2:1 4 4:1 4:1 7 7:4 / D 9:3 7:3 4 7:6 r', 'ABADCCABDBDBCCAD'],
  snakes: ['oriental', 'flute', 'D hij', 112, 'D D Gm D Cm D Eb D', 'A 0 1:1 2:1 1 0 4:4 r:4 / B 4 5:1 4:1 3 1 2 1 0:4 / C 7:3 8:1 7:4 4:3 5:1 4:4 / D 2:1 3:1 4 2:1 3:1 4 7:6 r', 'ABABCBCDABCBDDCB'],
  archer: ['medieval', 'flute', 'D dor', 110, 'Dm C Dm Am Dm F C Dm', 'A 0:3 1:1 2 3 4:4 2:4 / B 4:3 5:1 4 3 2:4 r:4 / C 7:4 4 5 4:4 2:4 / D 2 1 0 -1 0:6 r', 'ABADCBCDABCBCBAD'],
  // Mini-jeux
  dino: ['chip', 'puce', 'C maj', 150, 'C Am F G C Am Dm G', 'A 0:1 r:1 4:1 r:1 2 4 7 4 2:4 / B 4 4 5 4 2:4 r:4 / C 7:1 5:1 4:1 2:1 4:4 7:1 5:1 4:1 2:1 0:4 / D 9 r 7 r 4 5 7:4', 'ABABCDCBABADCCDB'],
  fruit: ['tropical', 'marimba', 'A maj', 112, 'A E F#m D A E D E', 'A 4:3 2:3 4 7:4 r:4 / B 2:3 4:3 5 4:4 2:4 / C 7:3 9:3 7 4:3 5:3 4 / D 0 2 4:4 2:6 r', 'ABADCBCDABABCDCD'],
  rocket: ['synthwave', 'saw', 'F# min', 118, 'F#m D A E F#m D Bm C#', 'A 7:6 5 4:4 2:4 / B 4:4 7:4 9:6 r / C 2:3 4:3 7 9:4 7:4 / D 11:6 9 7:8', 'ABABCBCDABADCCDB'],
  stack: ['horloge', 'pizz', 'Eb maj', 100, 'Eb Cm Ab Bb Eb Gm Ab Bb', 'A 0 r 2 r 4 r 7 r / B 7 4 5 2 4:4 r:4 / C 2:1 4:1 7 2:1 4:1 7 9:4 r:4 / D 9 7 4 2 0:6 r', 'AABDAABDCCBDCABD'],
  simon: ['bulles', 'cloche', 'C lyd', 104, 'C D C D Em D Am D', 'A 0:4 4:4 7:4 4:4 / B 9:4 7:4 4:8 / C 7 4 7 4 9:4 r:4 / D 2:4 4:4 2:4 r:4', 'ABCDABCDCBCBADAB'],
  mole: ['cirque', 'orgue', 'F maj', 152, 'F F C C C C F F Bb Bb F F G C F F', 'A 4:1 3:1 4:1 3:1 4 7 4 2 4:4 / B 4:1 5:1 4:1 3:1 2 1 0 r 0 r / C 7 r 4 r 2 r 0 r / D 0:1 1:1 2:1 3:1 4:4 4 2 0:4', 'ABABDCDBAADCABDC'],
  stroop: ['electro', 'voix', 'E dor', 126, 'Em G D A Em G C B', 'A 0 2 4 2 4:1 4:1 5 4:4 / B 7:3 4:3 7 4:4 r:4 / C 2:1 r:1 2:1 r:1 4 2 0 2 4:4 / D 9 7 4 7 2:6 r', 'ABACABDBCDCBABDB'],
  calc: ['horloge', 'marimba', 'Bb maj', 136, 'Bb Gm Cm F Bb Gm Eb F', 'A 0:1 2:1 4:1 7:1 4:4 2:1 4:1 7:1 9:1 7:4 / B 4 r 4 r 7 4 2:4 / C 9:1 7:1 4:1 2:1 0:4 9:1 7:1 4:1 2:1 4:4 / D 2:4 4:4 0:6 r', 'ABADCBCDAABBCDAD'],
  reflex: ['suspense', 'violon', 'B min', 80, 'Bm Bm G F# Bm Em F# Bm', 'A 0:8 r:8 / B 2:4 1:4 0:6 r / C 4:1 r:3 4:1 r:3 4:1 r:3 5:1 r:3 / D 7:8 4:6 r', 'ABABCCDBACABCCDB'],
  tap: ['gabber', 'saw', 'D min', 155, 'Dm Dm Bb C Dm F Gm A', 'A 0:1 0:1 0:1 0:1 4 2 0:1 0:1 0:1 0:1 7 4 / B 7 7 5 4 2:4 r:4 / C 4:3 4:3 7 4:3 2:3 4 / D 9:4 7:4 4:6 r', 'AAABAACDCCDBAACB'],
  bomb: ['tictac', 'pizz', 'E phr', 140, 'Em Em F Em Em C B7 B7', 'A 0:1 r:1 0:1 r:1 1:1 r:1 0:1 r:1 4 r 2 r / B 4 3 2 1 0 r:6 / C 7:1 r:1 7:1 r:1 8:1 r:1 7:1 r:1 4:4 r:4 / D 0:1 1:1 2:1 3:1 4:1 5:1 6:1 7:1 9:4 r:4', 'ABABCDCBAACDCBCD'],
  snake: ['chip', 'puce', 'A min', 128, 'Am G F E Am G F E', 'A 0 4 2 4 0 4 2:4 / B 4 5 4 3 2:4 r:4 / C 7:3 5:1 4:4 2:3 3:1 4:4 / D 4:1 3:1 2:1 1:1 0:4 0:1 1:1 2:1 3:1 4:4', 'ABACABDBCCDBABCD'],
  brick: ['electro', 'puce', 'G dor', 132, 'Gm Bb F C Gm Bb Eb D', 'A 7:1 r:1 4:1 r:1 7:1 r:1 4:1 r:1 9 7 4:4 / B 2:3 4:3 2 0:4 r:4 / C 4 7 4 7 9 7 4:4 / D 0:4 2:4 4:6 r', 'ABADCBCBAACDCBAB'],
  catch: ['gigue', 'violon', 'D maj', 168, 'D D G A D Bm G A', 'A 4 5 4 2 1 0 / B 0 2 4 7:4 4 / C 7 8 7 4 5 4 / D 2 1 2 0:4 r / E 9:4 7 4:4 2', 'ABADABCDECEBECAD'],
  drunk: ['reggae', 'ivre', 'G mix', 82, 'G C G D G C Am D', 'A 4:4 r 5 4:3 2:3 r / B 2 4 2 1 0:6 r / C 7:6 5 4:4 r:4 / D 0 2 4:4 2:6 r', 'ABADCBCDABCBCDAB'],
  jump: ['nuages', 'flute', 'Db maj', 120, 'Db Ab Bbm Gb Db Ab Gb Ab', 'A 0:1 2:1 4 7:4 4 7 9:4 / B 9:4 7:4 4:8 / C 7 9 11:4 9:6 r / D 4:3 5:3 7 4:6 r', 'ABADCBCDABCDCBCB'],
  pairs: ['bossa', 'vibra', 'F maj', 124, 'FM7 Dm7 Gm7 C7', 'A 4:3 2:3 4:4 5 4:4 / B 7:4 6 4:4 r 4:4 / C 2:3 4:3 6 7:6 r / D 4 2 1 2 0:6 r', 'ABCDABCDCBCBABCD'],
  bouncer: ['trap', 'cloche', 'C# min', 140, 'C#m C#m A G# C#m C#m F#m G#', 'A 0:3 2:3 4 2:4 r:4 / B 4:3 3:3 2 0:6 r / C 7 r 7 5 4:4 r:4 / D 2:1 2:1 2 4:4 2:1 2:1 2 0:4', 'ABABCDCBAADBCDCB'],
  hoops: ['hiphop', 'cuivre', 'Bb min', 94, 'Bbm Gb Ab Bbm Bbm Gb Ebm F', 'A 4 r 4:1 5:1 4 2:4 r:4 / B 0 2 4:4 2 1 0:4 / C 7:3 4:3 2 4:6 r / D 9 7 r:4 4 2 r:4', 'ABABCDCBABADCDCB'],
  chrono: ['horloge', 'vibra', 'E min', 120, 'Em Em Am Em C Am B Em', 'A 0:4 r:4 4:4 r:4 / B 7:4 5:4 4:4 r:4 / C 2:4 4:4 2:4 1:4 / D 0:12 r:4', 'ABADCBCDABABCBCD'],
  // Duels
  rps: ['electroswing', 'cuivre', 'D min', 122, 'Dm Dm Gm A7 Dm Bb Gm A7', 'A 4:1 r:1 4:1 r:1 5 4 2 r 0 r / B 7:3 5:1 4:4 2:3 1:1 0:4 / C 0 2 4 7 4:4 r:4 / D 9 r 7 r 4 2 0:4', 'ABACABDBDCDBABCB'],
  tug: ['bluegrass', 'banjo', 'G maj', 140, 'G G C G G G D D G G C G G D G G', 'A 0:1 2:1 4:1 2:1 7:1 4:1 2:1 4:1 0:1 2:1 4:1 2:1 7 4 / B 4 5 4 2 0:4 r:4 / C 7 7:1 8:1 7 4 2 4 7:4 / D 2:1 1:1 0 2:1 1:1 0 4:4 0:4', 'AABDAACBCCADCBAD'],
  cowboy: ['western', 'sifflet', 'A min', 96, 'Am Am F G Am Em F E', 'A 4:6 5:1 4:1 2:6 r / B 0 2 4:4 7:6 r / C 9:6 8 7:4 4:4 / D 2:3 1:1 0:4 0:6 r', 'ABADCBCDABADCBCD'],
  penalty: ['stade', 'orgue', 'F maj', 118, 'F F C C Dm Bb C F', 'A 0 0 2 2 4 4 2:4 / B 4:3 4:1 4:4 7:4 r:4 / C 7:4 5:4 4:4 2:4 / D 2 1 0:4 0:4 r:4', 'AAADABADCBCDCBAD'],
  four: ['noir', 'guitare', 'A min', 116, 'Am7 Dm7 G7 CM7 FM7 Dm7 E7 Am7', 'A 4 2 4:4 2 1 0:4 / B 6:4 4:4 2:6 r / C 0 2 4 6 7:6 r / D 2:6 r 4:6 r', 'ABCDABCDCBCDABAD'],
  pong: ['minimal', 'puce', 'C maj', 124, 'C G C G Am Em F G', 'A 0 r 7 r 0 r 4 r / B 7 r 4 r 2 4 0:4 / C 4:1 4:1 r 7:1 7:1 r 4:1 4:1 r 9:4 / D 2:4 4:4 7:6 r', 'ABADCCBDABABCDCD'],
  // Questions
  estimate: ['lofi', 'piano', 'Eb maj', 82, 'EbM7 Cm7 Fm7 Bb7', 'A 4:4 2:4 4:3 5:1 4:4 / B 2:6 4 6:6 r / C 7:3 6:1 4:4 2:6 r / D 0:4 2:4 4:6 r', 'ABCDABCDCBCBADAD'],
  never: ['tango', 'accordeon', 'D min', 118, 'Dm Dm A7 A7 A7 A7 Dm Dm Gm Gm Dm Dm A7 A7 Dm Dm', 'A 4:3 5:1 4 3 2:4 r:4 / B 2:3 1:1 0 1 2:4 r:4 / C 7:6 5 4 5 4:4 / D 0 2 4 2 0:4 r:4', 'ABABCDCDABADCDCB'],
  dilemma: ['disco', 'violon', 'C min', 118, 'Cm Fm Bb Eb Ab Fm G Cm', 'A 7 8 9:4 7 4 2:4 / B 4:3 5:3 7 4:6 r / C 9:4 8 7 4 5 7:4 / D 2 4 7 4 0:6 r', 'ABCDABCDCBCBABAD'],
  count: ['chacha', 'cuivre', 'G min', 124, 'Gm Cm D7 Gm Gm Cm D7 D7', 'A 4 r:1 4:1 2 4 7 r 4 r / B 2 1 0 2 4:4 r:4 / C 7:1 r:1 7:1 r:1 9 7 4:4 r:4 / D 0:3 2:3 4 2:6 r', 'ABADCDCBABABCBCD'],
  bluff: ['furtif', 'pizz', 'C min', 108, 'Cm Cm G7 G7 G7 G7 Cm Cm', 'A 0:1 r:1 2:1 r:1 4:1 r:1 2:1 r:1 0 r:6 / B 4:1 r:1 3:1 r:1 2:1 r:1 1:1 r:1 2 r:6 / C 7 r 5 r 4 3 2:4 / D 0:1 1:1 2:1 3:1 4:4 4:1 3:1 2:1 1:1 0:4', 'ABABCDCBABADCDCB'],
  author: ['valse', 'violon', 'Ab maj', 138, 'Ab Fm Bbm Eb Ab Db Eb Ab', 'A 4:4 2:4 4:4 / B 7:6 4:4 5 / C 0:4 2:4 4:4 / D 2:8 r:4 / E 9:6 7:6 / F 4 5 4 2 1 0', 'ABCDABFDEBEDEBFD'],
  spy: ['noir', 'guitare', 'E min', 126, 'Em Em Am Em Em C B7 Em', 'A 0 r 4 r 2:3 1:1 0:4 / B 4 r 3 r 2:6 r / C 7:4 r 5 4:4 r:4 / D 2 4 2 1 0:6 r', 'ABADCBCDABCBCBAD', 62],
  curse: ['gothique', 'orgue', 'D min', 72, 'Dm Bb Gm A Dm Gm A Dm', 'A 7:3 8:1 7:4 4:4 r:4 / B 4 3 2 1 0:6 r / C 9:6 8 7:4 4:4 / D 0:8 2:4 4:4', 'ABABDCDBABADCBCB'],
  draw: ['ukulele', 'sifflet', 'C maj', 108, 'C G Am F C G F C', 'A 4 4:1 5:1 4 2 4:4 r:4 / B 7 5 4 5 4 2 0:4 / C 0 2 4:4 4 5 7:4 / D 2:3 1:1 2:4 0:6 r', 'ABADCBCDABABCCBD'],
  punch: ['boombap', 'piano', 'F min', 92, 'Fm Fm Db C Fm Bbm Db C', 'A 0:1 0:1 2 4 2 0 r 4 r / B 7 4 r 4 2 1 0:4 / C 4:3 4:3 5 4:6 r / D 2 r 2 r 0:6 r', 'ABABCDCDABADCBCD'],
  mime: ['ragtime', 'piano', 'C maj', 172, 'C C G7 G7 G7 G7 C C F F C A7 D7 G7 C C', 'A 2:1 4:1 7 4 7 4 2 4:4 / B 4:3 5:3 4 2:4 r:4 / C 0 2:1 4:1 5 4 2 4 0:4 / D 7 r 4 r 2 1 0:4', 'ABABCDCBAACDCBCD'],
};
const MODES = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10], mix: [0, 2, 4, 5, 7, 9, 10], lyd: [0, 2, 4, 6, 7, 9, 11], phr: [0, 1, 3, 5, 7, 8, 10], hij: [0, 1, 4, 5, 7, 8, 10], pmin: [0, 3, 5, 7, 10] };
const midi = n => { const m = /^([A-G][#b]?)(\d)$/.exec(n); return m ? KEY[m[1]] + 12 * (+m[2] + 1) : null; };
const chord = c => { const m = /^([A-G][#b]?)(.*)$/.exec(c); return { root: KEY[m[1]], notes: KIND[m[2]] }; };
// Les notes de la gamme à partir de la fondamentale de l'accord ; une note de l'accord étrangère à la gamme prend la place de sa voisine
function ladder(c, key, mode) {
  const tones = c.notes.slice(0, 3), out = MODES[mode].map(x => (x + key - c.root + 24) % 12).sort((a, b) => a - b);
  for (const t of tones) if (!out.includes(t)) { let best = -1; out.forEach((x, i) => { if (!tones.includes(x) && (best < 0 || Math.abs(x - t) < Math.abs(out[best] - t))) best = i; }); if (best >= 0) out[best] = t; }
  return out.sort((a, b) => a - b);
}
// Prépare un air : motifs posés sur les accords, batterie qui s'étoffe, relance toutes les huit mesures
function arrange(name) {
  const [style, inst, key, bpm, prog, text, form, center = 74] = AIRS[name], st = STYLES[style], L = st.L || 16, [tonic, mode] = key.split(' '), root = KEY[tonic], list = prog.split(' ').map(chord), n = form.length; if (!st || !MODES[mode]) throw new Error(`${name} : style ou gamme`);
  const motifs = Object.fromEntries(text.split(' / ').map(m => { const [id, ...l] = m.trim().split(/\s+/); let p = 0; const out = l.map(t => { const x = /^(r|-?\d+)(?::(\d+))?$/.exec(t); if (!x) throw new Error(`${name} : « ${t} »`); const e = { at: p, deg: x[1] === 'r' ? null : +x[1], d: +(x[2] || 2) }; p += e.d; return e; }); if (p !== L) throw new Error(`${name}, motif ${id} : ${p} pas au lieu de ${L}`); return [id, out.filter(e => e.deg !== null)]; }));
  const steps = Array.from({ length: n * L }, () => []), at = (p, m) => m[((p % m.length) + m.length) % m.length] + 12 * Math.floor(p / m.length), duo = ['accordeon', 'cuivre', 'violon', 'sifflet', 'flute'].includes(inst); let prev = null;
  for (let i = 0; i < n; i++) {
    const c = list[i % list.length], nextRoot = list[(i + 1) % list.length].root, rungs = ladder(c, root, mode), near = center + ((c.root - center % 12 + 18) % 12) - 6, low = 36 + c.root, o = i * L; if (!c.notes || !motifs[form[i]]) throw new Error(`${name} : mesure ${i + 1}`);
    // L'octave qui enchaîne le mieux avec la mesure d'avant, sans sortir de la tessiture
    const line = motifs[form[i]].map(e => at(e.deg, rungs)), mid = line.reduce((a, b) => a + b, 0) / line.length, cost = r => Math.abs(r + line[0] - (prev ?? r + line[0])) + 0.55 * Math.abs(r + mid - center - 5) + 3 * Math.max(0, r + Math.max(...line) - center - 20) + 3 * Math.max(0, center - 14 - r - Math.min(...line)); const r = [near - 12, near, near + 12].sort((a, b) => cost(a) - cost(b))[0]; prev = r + line.at(-1);
    for (const e of motifs[form[i]]) { steps[o + e.at].push({ v: 'lead', m: r + at(e.deg, rungs), d: e.d, i: inst }); if (duo && i >= n / 2 && e.d > 1) steps[o + e.at].push({ v: 'lead', m: r + at(e.deg - 2, rungs), d: e.d, i: inst, q: 0.42 }); }
    for (let q = 0; q < L; q++) {
      const push = e => steps[o + q].push(e), b = st.b[q]; if (b !== '.') { let len = 1; while (q + len < L && st.b[q + len] === '.') len++; push({ v: 'bass', m: b === 'o' ? low + 12 : b === 'a' ? 36 + nextRoot - 1 : low + c.notes[+b], d: Math.min(6, len), i: st.bass }); }
      if (st.a?.[q] === 'x') push({ v: 'arp', m: 72 + (c.root + c.notes[(q >> 1) % 3]) % 12, d: 1, i: st.arp });
      if (st.h?.[q] === 'x') (st.harm === 'disto' ? [0, 7] : c.notes.slice(-3)).forEach(x => { let m = (st.harm === 'disto' ? 48 : 60) + (c.root + x) % 12; if (m < 50) m += 12; push({ v: 'harm', m, d: st.hd || 1.7, i: st.harm }); });
      for (const v of ['k', 's', 't', 'o', 'm', 'g', 'w', 'x', 'z']) { const p = st[v]?.[q]; if (!p || p === '.' || (i < 4 && 'ogz'.includes(v))) continue; push({ v, low: p === 'l' || undefined }); }
      if (st.s && i % 8 === 7 && q >= L - 4 && q % 2 === 1) push({ v: 's' });
    }
  }
  return { bpm, style, st, steps, L, inst, vol: LEVEL[name]?.[0] ?? 1, mel: LEVEL[name]?.[1] ?? 1, dt: 60 / bpm / 4 };
}
function compile(name) {
  if (AIRS[name]) return arrange(name); if (!SONGS[name]) return null;
  const s = SONGS[name], st = STYLES[s.style], chords = s.chords.split(' ').map(chord), bars = s.lead.split('|').map(b => b.trim().split(/\s+/));
  if (bars.length !== chords.length) throw new Error(`${name} : ${bars.length} mesures, ${chords.length} accords`);
  const steps = Array.from({ length: bars.length * 16 }, () => []);
  bars.forEach((bar, i) => {
    const c = chords[i], base = 36 + c.root, at = i * 16; let p = 0; if (!c.notes) throw new Error(`${name} : accord ${i + 1}`);
    for (const t of bar) { const [n, d] = t.split(':'); if (n !== '-') { const m = midi(n); if (m === null) throw new Error(`${name} : note ${t}`); steps[at + p].push({ v: 'lead', m, d: +d }); } p += +d; }
    if (p !== 16) throw new Error(`${name}, mesure ${i + 1} : ${p} pas au lieu de 16`);
    for (let q = 0; q < 16; q++) {
      const b = st.b[q]; if (b !== '.') { let len = 1; while (q + len < 16 && st.b[q + len] === '.') len++; steps[at + q].push({ v: 'bass', m: b === 'o' ? base + 12 : base + c.notes[+b], d: Math.min(6, len) }); }
      if (st.a?.[q] === 'x') steps[at + q].push({ v: 'arp', m: 72 + (c.root + c.notes[(q >> 1) % 3]) % 12, d: 1 });
      if (st.h[q] === 'x') c.notes.slice(-3).forEach(n => { let m = 60 + (c.root + n) % 12; if (m < 62) m += 12; steps[at + q].push({ v: 'harm', m, d: s.style === 'pluie' ? 14 : s.style === 'nuit' ? 5 : 1.7 }); });
      for (const v of ['k', 's', 't', 'o']) if (st[v][q] === 'x') steps[at + q].push({ v });
    }
  });
  return { ...s, st, steps, L: 16, inst: 'saw', vol: LEVEL[name]?.[0] ?? 1, mel: LEVEL[name]?.[1] ?? 1, dt: 60 / s.bpm / 4 };
}
// Réglages mesurés, [volume du morceau, force de la mélodie] : aucun ne sort plus fort qu'un autre et l'air s'entend toujours
const LEVEL = { podium: [1.34, 1.4], lobby: [1.17, 2.24], sante: [0.97, 3.06], generique: [0.83, 1.93], light: [1.53, 1.13], sumo: [1.49, 2.91], jass: [1.01, 2.74], zombie: [1.36, 0.58], hill: [0.95, 1.7], tron: [1.11, 1.31], heli: [0.95, 1.74], ice: [1.3, 1.36], fall: [0.95, 0.94], derby: [0.97, 1.77], foot: [1.11, 1.55], snakes: [1.17, 0.7], lava: [1.14, 1.11], archer: [1, 0.79], stack: [1.7, 4.95], dino: [1.27, 3.68], fruit: [1.17, 1.4], simon: [1.43, 1.33], rocket: [1.24, 1.08], calc: [1.53, 0.79], reflex: [1.45, 1.38], bomb: [0.84, 6.82], stroop: [1.1, 1.56], snake: [1.3, 3.4], tap: [1.1, 1.01], brick: [1.08, 4.54], catch: [1.07, 1.85], mole: [0.78, 1.49], drunk: [1.2, 2.4], pairs: [0.9, 1.25], bouncer: [0.91, 1.62], jump: [0.94, 0.85], chrono: [1.61, 1.21], hoops: [0.97, 1.91], cowboy: [1.36, 0.54], tug: [1.04, 2.98], four: [1.13, 6.47], pong: [2.46, 2.42], rps: [0.99, 1.92], penalty: [1.14, 0.98], estimate: [1.39, 1.63], bluff: [1.72, 3.56], author: [1.91, 1.07], dilemma: [0.91, 1.89], never: [1, 3.38], count: [0.96, 1.86], spy: [1.2, 3.09], curse: [1.61, 0.77], punch: [1.3, 1.65], draw: [1.65, 0.48], mime: [0.89, 1.89] };
const cache = {}, song = n => (cache[n] ||= compile(n));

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
    flute(f, t, len, v, to) { const g = amp(to); env(g, t, v * 1.5, len, 0.035, 0.07, 0.85); const o = osc('sine', f, t, len, g); vib(o, f, t, len, 5, 0.007, 0.2); const a = amp(g); a.gain.value = 0.28; osc('triangle', f * 2, t, len, a); },
    accordeon: reeds(false), ivre: reeds(true),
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
    bass(e, t, len) { if (e.i) return LOW[e.i](hz(e.m), t, len, bus); const g = ctx.createGain(), w = ctx.createWaveShaper(); w.curve = warm; env(g, t, 0.34, len, 0.006, 0.06, 0.8); w.connect(g).connect(bus); const o = osc('sine', hz(lastBass && lastBass !== e.m ? lastBass : e.m), t, len, w); o.frequency.setTargetAtTime(hz(e.m), t, 0.02); lastBass = e.m; const q = ctx.createGain(); q.gain.value = 0.16; q.connect(w); osc('triangle', hz(e.m + 12), t, len, q); },
    k(e, t) { const [v, f, d] = { doux: [0.42, 110, 0.2], dur: [0.8, 210, 0.3] }[cur.st.kick] || [0.75, 165, 0.24], g = amp(bus); dec(g, t, v, d); const o = osc('sine', f, t, d - 0.02, g); o.frequency.exponentialRampToValueAtTime(44, t + 0.1); if (cur.st.kick === 'dur') hit(t, 'bandpass', 2600, 0.012, 0.3); const p = cur.st.pump; if (p) { pads.gain.cancelScheduledValues(t); pads.gain.setValueAtTime(1 - p, t); pads.gain.linearRampToValueAtTime(1, t + 0.17); } },
    s(e, t) { const k = cur.st.snare; if (k === 'caisse') { hit(t, 'highpass', 1500, 0.15, 0.2); const g = amp(bus); dec(g, t, 0.24, 0.1); osc('triangle', 190, t, 0.05, g); return; } if (k === 'balai') return hit(t, 'bandpass', 4200, 0.09, 0.13); if (k === 'tambour') return hit(t, 'bandpass', 2300, 0.05, 0.1 + 0.05 * Math.random()); if (k === 'rim') { hit(t, 'bandpass', 1900, 0.025, 0.24); const g = amp(bus); dec(g, t, 0.1, 0.03); osc('square', 1650, t, 0.01, g); return; } for (const d of [0, 0.011, 0.023]) hit(t + d, 'bandpass', 1700, d === 0.023 ? 0.15 : 0.03, 0.26); },
    t(e, t) { hit(t, 'highpass', 8200, 0.03, 0.085); }, o(e, t) { hit(t, 'highpass', 7000, 0.13, 0.1); },
    m(e, t) { const g = amp(bus); dec(g, t, 0.42, 0.4); const o = osc('sine', 125, t, 0.3, g); o.frequency.exponentialRampToValueAtTime(62, t + 0.14); hit(t, 'lowpass', 700, 0.05, 0.25); },
    g(e, t) { const g = amp(bus), f = e.low ? 205 : 330; dec(g, t, 0.26, e.low ? 0.2 : 0.12); const o = osc('sine', f * 1.15, t, 0.12, g); o.frequency.exponentialRampToValueAtTime(f, t + 0.03); hit(t, 'bandpass', 2000, 0.012, 0.1); },
    w(e, t) { const g = amp(bus); dec(g, t, 0.13, 0.05); osc('triangle', 1150, t, 0.02, g); }, x(e, t) { hit(t, 'highpass', 6200, 0.035, 0.05); },
    z(e, t) { const x = lpf('bandpass', 850, 2, bus); for (const f of [562, 845]) { const g = amp(x); dec(g, t, 0.1, 0.16); osc('square', f, t, 0.05, g); } },
  };
  const hit = (t, type, freq, len, vol) => { const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = type === 'bandpass' ? 0.8 : 0.5; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); n.connect(f).connect(g).connect(bus); n.start(t, Math.random() * 0.2); n.stop(t + len + 0.02); };
  function patch() { // les branchements d'un morceau
    bus = ctx.createGain(); bus.gain.value = cur.vol; bus.connect(out); lead = ctx.createGain(); pads = ctx.createGain(); lead.connect(bus); pads.connect(bus);
    const d = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain(), lp = ctx.createBiquadFilter(); d.delayTime.value = Math.min(0.9, cur.dt / rate * 3); fb.gain.value = 0.34; wet.gain.value = 0.3; lp.type = 'lowpass'; lp.frequency.value = 2600; lead.connect(d); d.connect(lp).connect(fb).connect(d); lp.connect(wet).connect(bus);
    lastLead = lastBass = 0;
  }
  const late = i => (cur.st.swing ? [0, 0.5, 1, 0.5][i % cur.L % 4] * cur.st.swing : 0);
  const strike = (i, t, dt, only) => { for (const e of cur.steps[i]) if (!only || only.includes(e.v)) VOICE[e.v]('m' in e ? { ...e, m: e.m + shift } : e, t + late(i) * dt, (e.d || 0) * dt); };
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
    play(name, o = {}) { const k = name + (o.shift || 0) + '/' + (o.rate || 1); if (k === id) return; id = k; clearInterval(timer); fade(); cur = name ? song(name) : null; if (!cur) return; shift = o.shift || 0; rate = o.rate || 1; patch(); step = 0; next = ctx.currentTime + 0.12; fill(); timer = setInterval(fill, 90); },
    // Tout programmer d'un coup, pour mesurer un morceau sans l'écouter
    sheet(name, sec, only) { cur = song(name); shift = 0; rate = 1; out.gain.value = 0.42; patch(); for (let i = 0, t = 0.05; t < sec; i++, t += cur.dt) strike(i % cur.steps.length, t, cur.dt, only); },
    volume(v) { level = v; out.gain.setTargetAtTime(v, ctx.currentTime, 0.08); },
    get playing() { return id; }, stop() { id = ''; clearInterval(timer); fade(); cur = null; },
  };
}
root.Music = { create, compile, names: [...Object.keys(AIRS), ...Object.keys(SONGS)], info: n => { const c = song(n); return { style: c.style, inst: c.inst, bpm: c.bpm, vol: c.vol }; } };
})(typeof window === 'undefined' ? module.exports : window);
