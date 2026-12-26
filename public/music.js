// Musiques originales en sons de console 8 bits, jouées en direct par le navigateur : aucun fichier audio.
// Une mesure = 16 pas. « E5:3 » : note et durée ; « -:4 » : silence. Les accords font la basse et l'accompagnement.
(function (root) {
const SONGS = {
  salon: { bpm: 112, style: 'bossa', chords: 'CM7 Am7 Dm7 G7 Em7 A7 Dm7 G7 FM7 Fm6 Em7 A7 Dm7 G7 C6 G7', lead: `
    E5:3 G5:3 B5:2 A5:4 G5:4 | E5:6 C5:2 D5:4 E5:4 | F5:3 A5:3 C6:2 B5:4 A5:4 | G5:8 -:4 F5:4 | E5:3 G5:3 B5:2 D6:4 B5:4 | C#6:6 A5:2 G5:4 E5:4 | F5:3 E5:3 D5:2 A5:4 F5:4 | G5:4 B5:4 D6:4 -:4 |
    A5:6 G5:2 A5:4 C6:4 | G#5:6 F5:2 G#5:4 C6:4 | B5:6 G5:2 E5:4 G5:4 | A5:8 C#6:4 E6:4 | D6:3 C6:3 A5:2 F5:4 A5:4 | B5:3 A5:3 G5:2 F5:4 D5:4 | E5:4 G5:4 C6:4 E6:4 | D6:8 B5:4 -:4` },
  question: { bpm: 104, style: 'espion', chords: 'Am Am Dm E7 Am F Dm E7 Am C F E7 Dm Am E7 Am', lead: `
    A4:2 -:2 C5:2 -:2 E5:2 -:2 D#5:2 E5:2 | -:4 C5:2 -:2 A4:4 -:4 | D5:2 -:2 F5:2 -:2 A5:2 -:2 G#5:2 A5:2 | -:4 G#5:2 -:2 E5:4 -:4 | A5:2 -:2 E5:2 -:2 C5:2 -:2 B4:2 C5:2 | F5:2 -:2 C5:2 -:2 A4:4 -:4 | D5:2 E5:2 F5:2 -:2 D5:2 E5:2 F5:2 -:2 | E5:4 D5:2 B4:2 G#4:4 -:4 |
    A5:6 G5:2 E5:4 C5:4 | G5:6 E5:2 C5:4 -:4 | A5:2 -:2 A5:2 G5:2 F5:4 C5:4 | E5:2 F5:2 E5:2 D5:2 B4:4 -:4 | F5:3 E5:3 D5:2 A5:4 F5:4 | E5:3 D5:3 C5:2 A5:4 E5:4 | G#5:2 -:2 B5:2 -:2 D6:2 -:2 B5:2 G#5:2 | A5:4 -:2 E5:2 A4:4 -:4` },
  rigolo: { bpm: 126, style: 'saut', chords: 'F Dm Gm C7 F Dm Bb C7 Bb C Am Dm Gm C7 F F', lead: `
    C5:2 F5:2 A5:2 F5:2 C6:4 A5:4 | D6:3 C6:3 A5:2 F5:4 -:4 | Bb5:2 A5:2 G5:2 Bb5:2 D6:4 Bb5:4 | C6:6 Bb5:2 G5:4 E5:4 | C5:2 F5:2 A5:2 F5:2 C6:4 F6:4 | D6:3 C6:3 A5:2 F5:4 A5:4 | Bb5:2 C6:2 D6:2 F6:2 D6:4 Bb5:4 | C6:4 G5:2 A5:2 Bb5:4 -:4 |
    D6:4 Bb5:2 D6:2 F6:4 D6:4 | E6:4 C6:2 E6:2 G6:4 E6:4 | C6:3 A5:3 E5:2 A5:4 C6:4 | D6:6 C6:2 A5:4 F5:4 | Bb5:2 D6:2 G5:2 Bb5:2 D6:4 C6:4 | Bb5:2 A5:2 G5:2 E5:2 C5:4 E5:4 | F5:4 A5:2 C6:2 F6:4 C6:4 | F6:4 -:4 F5:4 -:4` },
  jeu: { bpm: 150, style: 'course', chords: 'G C G D Em C Am D C D Bm Em C D G D', lead: `
    D5:2 G5:2 B5:2 D6:4 B5:2 G5:2 A5:2 | E5:2 G5:2 C6:4 B5:2 A5:2 G5:4 | D5:2 G5:2 B5:2 D6:2 E6:2 D6:2 B5:4 | A5:6 F#5:2 D5:4 -:4 | E5:2 G5:2 B5:4 E6:2 D6:2 B5:4 | C6:2 B5:2 A5:2 G5:2 E5:4 G5:4 | A5:2 B5:2 C6:2 E6:2 D6:2 C6:2 A5:4 | D6:4 C6:2 A5:2 F#5:4 -:4 |
    E6:4 C6:2 G5:2 E6:2 D6:2 C6:4 | F#6:4 D6:2 A5:2 F#6:2 E6:2 D6:4 | D6:3 B5:3 F#5:2 B5:4 D6:4 | E6:6 D6:2 B5:4 G5:4 | C6:2 E6:2 G6:2 E6:2 C6:4 E6:4 | D6:2 F#6:2 A6:2 F#6:2 D6:4 F#6:4 | G6:4 D6:2 B5:2 G5:4 B5:4 | A5:2 B5:2 C6:2 C#6:2 D6:4 -:4` },
  duel: { bpm: 138, style: 'marche', chords: 'Em C D Em Em G Am B7 C D G Em Am Em B7 Em', lead: `
    E5:2 E5:1 F#5:1 G5:4 F#5:2 E5:2 B4:4 | C5:4 E5:2 G5:2 F#5:4 E5:4 | D5:4 F#5:2 A5:2 G5:4 F#5:4 | E5:8 -:4 B4:4 | E5:2 E5:1 F#5:1 G5:4 A5:2 B5:2 G5:4 | D6:4 B5:2 G5:2 B5:8 | C6:4 B5:2 A5:2 G5:4 E5:4 | D#5:4 F#5:4 B5:4 -:4 |
    E6:6 D6:2 C6:4 G5:4 | F#6:6 E6:2 D6:4 A5:4 | G6:4 D6:2 B5:2 G5:4 B5:4 | E6:4 B5:2 G5:2 E5:8 | C6:2 B5:2 A5:2 C6:2 E6:4 C6:4 | B5:2 A5:2 G5:2 B5:2 E6:4 B5:4 | A5:2 F#5:2 D#5:2 F#5:2 B5:4 D#6:4 | E6:4 -:2 B5:2 E5:4 -:4` },
  kart: { bpm: 168, style: 'course', chords: 'A D E A F#m D Bm E D E C#m F#m D E A E', lead: `
    A5:3 E5:3 A5:2 C#6:4 B5:4 | A5:3 F#5:3 D5:2 F#5:4 A5:4 | G#5:3 B5:3 E6:2 D6:4 B5:4 | C#6:6 B5:2 A5:4 -:4 | F#5:3 A5:3 C#6:2 F#6:4 E6:4 | D6:3 C#6:3 B5:2 A5:4 F#5:4 | B5:3 C#6:3 D6:2 F#6:4 D6:4 | E6:8 G#5:4 B5:4 |
    D6:4 A5:2 D6:2 F#6:4 D6:4 | E6:4 B5:2 E6:2 G#6:4 E6:4 | C#6:4 G#5:2 C#6:2 E6:4 C#6:4 | F#6:6 E6:2 C#6:4 A5:4 | D6:2 C#6:2 B5:2 A5:2 F#5:4 D5:4 | E5:2 F#5:2 G#5:2 B5:2 E6:4 D6:4 | C#6:3 B5:3 A5:2 E5:4 A5:4 | B5:8 -:8` },
  roue: { bpm: 184, style: 'cirque', chords: 'C C G7 G7 G7 G7 C C7 F F#dim C A7 D7 G7 C G7', lead: `
    G5:2 F#5:2 G5:2 G#5:2 G5:2 E5:2 C5:4 | E5:2 D#5:2 E5:2 F5:2 E5:4 -:4 | F5:2 E5:2 F5:2 F#5:2 F5:2 D5:2 B4:4 | D5:2 C#5:2 D5:2 D#5:2 D5:4 -:4 | B5:2 A#5:2 B5:2 C6:2 B5:2 F5:2 D5:4 | G5:2 F#5:2 G5:2 A5:2 G5:4 F5:4 | E5:2 G5:2 C6:2 G5:2 E6:4 C6:4 | Bb5:4 G5:4 E5:4 -:4 |
    A5:2 C6:2 F6:4 E6:2 D6:2 C6:4 | A5:2 C6:2 D#6:4 C6:2 A5:2 F#5:4 | G5:2 C6:2 E6:4 D6:2 C6:2 G5:4 | A5:2 C#6:2 E6:4 G6:4 E6:4 | F#6:2 E6:2 D6:2 C6:2 A5:4 F#5:4 | F6:2 E6:2 D6:2 B5:2 G5:4 B5:4 | C6:4 G5:4 E5:4 G5:4 | B5:2 C6:2 C#6:2 D6:2 G5:4 -:4` },
  victoire: { bpm: 132, style: 'marche', chords: 'C F G C Am F G C', lead: `
    G4:2 C5:2 E5:2 G5:4 E5:2 G5:4 | A5:6 G5:2 F5:4 A5:4 | B5:4 D6:4 G5:4 B5:4 | C6:8 G5:4 -:4 | E6:4 C6:2 A5:2 C6:8 | A5:4 C6:4 F6:4 E6:4 | D6:4 B5:2 G5:2 B5:4 D6:4 | C6:12 -:4` },
  honte: { bpm: 72, style: 'triste', chords: 'Cm Fm G7 Cm Ab Fm G7 Cm', lead: `
    G5:4 F#5:4 F5:4 E5:4 | D#5:6 C5:2 G#4:4 C5:4 | D5:4 C#5:4 C5:4 B4:4 | C5:10 -:6 | D#5:4 C5:4 G#4:4 C5:4 | F5:6 D#5:2 C5:4 G#4:4 | G4:4 B4:4 D5:4 F5:4 | D#5:4 D5:4 C5:4 -:4` },
};
const KEY = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const KIND = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], m6: [0, 3, 7, 9], 6: [0, 4, 7, 9], dim: [0, 3, 6, 9] };
// Styles : b basse, h accompagnement, k grosse caisse, s caisse claire, t charleston. Chiffres : note de l'accord ; « o » : octave du dessus.
const STYLES = {
  bossa: { b: '0.....2.0.....2.', h: 'x..x..x...x..x..', k: 'x.....x.x.....x.', s: '...x..x...x..x..', t: 'x.x.x.x.x.x.x.x.', bass: 0.3, hat: 0.35 },
  espion: { b: '0.....0.2.....1.', h: '....x.......x...', k: 'x.......x.......', s: '....x.......x...', t: '..x...x...x...x.', bass: 0.34, hat: 0.3 },
  saut: { b: '0...2...o...2...', h: '..x...x...x...x.', k: 'x.......x.......', s: '....x.......x..x', t: '..x...x...x...x.', bass: 0.32, hat: 0.4 },
  course: { b: '0.0.o.0.0.0.o.2.', h: '..x...x...x...xx', k: 'x...x...x...x...', s: '....x.......x...', t: 'x.x.x.x.x.x.x.x.', bass: 0.3, hat: 0.45 },
  marche: { b: '0...0.0.2...2...', h: 'x...x.x.x...x.x.', k: 'x.......x.......', s: '....x..x....x.xx', t: 'x...x...x...x...', bass: 0.32, hat: 0.35 },
  cirque: { b: '0...2...0...2...', h: '..x...x...x...x.', k: 'x...x...x...x...', s: '..x...x...x...x.', t: '................', bass: 0.32, hat: 0.3 },
  triste: { b: '0.......2.......', h: 'x.......x.......', k: 'x...............', s: '................', t: '................', bass: 0.32, hat: 0 },
};
const midi = n => { const m = /^([A-G][#b]?)(\d)$/.exec(n); return m ? KEY[m[1]] + 12 * (+m[2] + 1) : null; };
const chord = c => { const m = /^([A-G][#b]?)(.*)$/.exec(c); return { root: KEY[m[1]], notes: KIND[m[2]] }; };
// Prépare une chanson : une liste d'événements par pas
function compile(name) {
  const s = SONGS[name], st = STYLES[s.style], chords = s.chords.split(' ').map(chord), bars = s.lead.split('|').map(b => b.trim().split(/\s+/));
  if (bars.length !== chords.length) throw new Error(`${name} : ${bars.length} mesures, ${chords.length} accords`);
  const steps = Array.from({ length: bars.length * 16 }, () => []);
  bars.forEach((bar, i) => {
    const c = chords[i], base = 36 + c.root, at = i * 16; let p = 0; if (!c.notes) throw new Error(`${name} : accord ${i + 1}`);
    for (const t of bar) { const [n, d] = t.split(':'); if (n !== '-') { const m = midi(n); if (m === null) throw new Error(`${name} : note ${t}`); steps[at + p].push({ v: 'lead', m, d: +d }); } p += +d; }
    if (p !== 16) throw new Error(`${name}, mesure ${i + 1} : ${p} pas au lieu de 16`);
    for (let q = 0; q < 16; q++) {
      const b = st.b[q]; if (b !== '.') steps[at + q].push({ v: 'bass', m: b === 'o' ? base + 12 : base + c.notes[+b], d: 2 });
      if (st.h[q] === 'x') c.notes.slice(-3).forEach(n => { let m = 60 + (c.root + n) % 12; if (m < 62) m += 12; steps[at + q].push({ v: 'harm', m, d: s.style === 'triste' ? 7 : 1.6 }); });
      for (const v of ['k', 's', 't']) if (st[v][q] === 'x') steps[at + q].push({ v });
    }
  });
  return { ...s, st, steps, dt: 60 / s.bpm / 4 };
}
const cache = {}, song = n => (cache[n] ||= compile(n));

function create(ctx) {
  const out = ctx.createGain(), soft = ctx.createBiquadFilter(), lim = ctx.createDynamicsCompressor(); soft.type = 'lowpass'; soft.frequency.value = 7200; out.gain.value = 0; out.connect(soft).connect(lim).connect(ctx.destination);
  const pulse = duty => { const n = 32, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) re[i] = 2 / (i * Math.PI) * Math.sin(i * Math.PI * duty); return ctx.createPeriodicWave(re, im); };
  const thin = pulse(0.25), square = pulse(0.5), hiss = ctx.createBuffer(1, ctx.sampleRate * 0.4, ctx.sampleRate); { const d = hiss.getChannelData(0); let r = 1; for (let i = 0; i < d.length; i++) { if (i % 3 === 0) { const b = (r ^ (r >> 1)) & 1; r = (r >> 1) | (b << 14); } d[i] = r & 1 ? 0.6 : -0.6; } }
  let cur = null, step = 0, next = 0, bus = null, timer = null, level = 0.5, shift = 0, rate = 1, id = '';
  const tone = (wave, m, t, len, vol, vib) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), f = 440 * 2 ** ((m - 69) / 12); if (wave === 'triangle') o.type = wave; else o.setPeriodicWave(wave); o.frequency.setValueAtTime(f, t);
    if (vib && len > 0.3) { const l = ctx.createOscillator(), a = ctx.createGain(); l.frequency.value = 5.6; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(f * 0.007, t + 0.28); l.connect(a).connect(o.frequency); l.start(t); l.stop(t + len); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.setTargetAtTime(vol * 0.55, t + 0.02, 0.09); g.gain.setTargetAtTime(0, t + len * 0.88, 0.018); o.connect(g).connect(bus); o.start(t); o.stop(t + len + 0.1);
  };
  const drum = (v, t, hat) => {
    const g = ctx.createGain(); g.connect(bus);
    if (v === 'k') { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.11); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15); o.connect(g); o.start(t); o.stop(t + 0.17); return; }
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), d = v === 's' ? 0.11 : 0.035; n.buffer = hiss; f.type = 'highpass'; f.frequency.value = v === 's' ? 1400 : 6500; g.gain.setValueAtTime(v === 's' ? 0.17 : 0.13 * hat, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); n.connect(f).connect(g); n.start(t); n.stop(t + d + 0.02);
  };
  function fill() {
    if (!cur) return;
    const ahead = (typeof document !== 'undefined' && document.hidden) ? 1.6 : 0.35, dt = cur.dt / rate; if (next < ctx.currentTime - 0.3) next = ctx.currentTime + 0.05;
    while (next < ctx.currentTime + ahead) {
      for (const e of cur.steps[step]) {
        if (e.v === 'lead') tone(thin, e.m + shift, next, e.d * dt, 0.115, true);
        else if (e.v === 'harm') tone(square, e.m + shift, next, e.d * dt, 0.028);
        else if (e.v === 'bass') tone('triangle', e.m + shift, next, e.d * dt, cur.st.bass);
        else drum(e.v, next, cur.st.hat);
      }
      next += dt; step = (step + 1) % cur.steps.length;
    }
  }
  const fade = () => { if (!bus) return; const b = bus; b.gain.cancelScheduledValues(ctx.currentTime); b.gain.setTargetAtTime(0, ctx.currentTime, 0.09); setTimeout(() => b.disconnect?.(), 1200); bus = null; };
  return {
    // options : shift = transposition en demi-tons, rate = vitesse
    play(name, o = {}) { const k = name + (o.shift || 0) + '/' + (o.rate || 1); if (k === id) return; id = k; clearInterval(timer); fade(); cur = name ? song(name) : null; if (!cur) return; shift = o.shift || 0; rate = o.rate || 1; bus = ctx.createGain(); bus.connect(out); step = 0; next = ctx.currentTime + 0.12; fill(); timer = setInterval(fill, 90); },
    volume(v) { level = v; out.gain.setTargetAtTime(v, ctx.currentTime, 0.08); },
    get playing() { return id; }, stop() { id = ''; clearInterval(timer); fade(); cur = null; },
  };
}
root.Music = { create, compile, names: Object.keys(SONGS) };
})(typeof window === 'undefined' ? module.exports : window);
