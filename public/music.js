// Musiques originales, façon arcade marseillaise (mélodies synthé, basse 808, clap), jouées en direct par le navigateur : aucun fichier audio.
// Une mesure = 16 pas. « E5:3 » : note et durée ; « -:4 » : silence. Les accords font la basse et l'accompagnement.
(function (root) {
const SONGS = {
  salon: { bpm: 126, style: 'balade', chords: 'Am F C G Am F C G Am F C G Am F C G', lead: `
    A4:3 C5:3 E5:2 E5:3 D5:3 C5:2 | A4:3 C5:3 F5:2 E5:4 C5:4 | G4:3 C5:3 E5:2 E5:3 D5:3 C5:2 | D5:6 B4:2 D5:4 -:4 | A4:3 C5:3 E5:2 G5:3 E5:3 D5:2 | C5:3 F5:3 A5:2 G5:4 F5:4 | E5:3 G5:3 E5:2 D5:3 C5:3 E5:2 | D5:8 -:4 E5:2 G5:2 |
    A5:3 A5:3 G5:2 E5:4 G5:4 | A5:3 A5:3 G5:2 F5:4 C5:4 | G5:3 G5:3 E5:2 C5:4 E5:4 | G5:3 B5:3 A5:2 G5:4 D5:4 | A5:3 C6:3 B5:2 A5:4 E5:4 | A5:3 C6:3 A5:2 F5:4 A5:4 | G5:4 E5:2 G5:2 C6:4 G5:4 | B5:6 A5:2 G5:4 -:4` },
  question: { bpm: 104, style: 'nuit', chords: 'Cm Ab Eb Bb Cm Ab Eb Bb Cm Ab Eb Bb Cm Ab Eb Bb', lead: `
    C5:3 Eb5:3 G5:2 -:4 F5:2 Eb5:2 | C5:3 Eb5:3 Ab5:2 -:4 G5:4 | Bb4:3 Eb5:3 G5:2 -:4 F5:2 Eb5:2 | D5:6 F5:2 Bb4:4 -:4 | G5:3 G5:3 F5:2 Eb5:4 C5:4 | Ab5:3 Ab5:3 G5:2 Eb5:4 C5:4 | G5:3 Bb5:3 G5:2 Eb5:4 G5:4 | F5:8 -:4 D5:4 |
    C6:3 Bb5:3 G5:2 Eb5:4 G5:4 | C6:3 Bb5:3 Ab5:2 Eb5:4 Ab5:4 | Bb5:3 G5:3 Eb5:2 G5:4 Bb5:4 | F5:3 Bb5:3 D6:2 Bb5:4 F5:4 | Eb6:3 D6:3 C6:2 G5:4 C6:4 | C6:3 Bb5:3 Ab5:2 C6:4 Ab5:4 | G5:2 Bb5:2 G5:2 Eb5:2 G5:4 Bb5:4 | D6:4 Bb5:4 F5:4 -:4` },
  rigolo: { bpm: 132, style: 'balade', chords: 'G D Em C G D Em C G D Em C G D Em C', lead: `
    G5:3 B5:3 D6:2 B5:4 G5:4 | F#5:3 A5:3 D6:2 A5:4 F#5:4 | E5:3 G5:3 B5:2 G5:4 E5:4 | C5:3 E5:3 G5:2 E5:4 -:4 | G5:2 G5:2 B5:2 B5:2 D6:4 B5:4 | A5:2 A5:2 F#5:2 F#5:2 D5:4 A5:4 | G5:2 G5:2 E5:2 E5:2 B5:4 G5:4 | G5:3 E5:3 C5:2 G5:4 -:4 |
    D6:3 B5:3 G5:2 D6:4 B5:4 | D6:3 A5:3 F#5:2 D6:4 A5:4 | E6:3 B5:3 G5:2 E6:4 D6:4 | C6:3 G5:3 E5:2 C6:4 E6:4 | D6:3 D6:3 B5:2 G5:3 B5:3 D6:2 | D6:3 D6:3 A5:2 F#5:3 A5:3 D6:2 | B5:3 B5:3 G5:2 E5:3 G5:3 B5:2 | C6:4 E6:4 G5:4 -:4` },
  jeu: { bpm: 140, style: 'fusee', chords: 'Dm Bb F C Dm Bb F C Dm Bb F C Dm Bb F C', lead: `
    D5:3 F5:3 A5:2 A5:3 G5:3 F5:2 | D5:3 F5:3 Bb5:2 A5:4 F5:4 | C5:3 F5:3 A5:2 C6:3 A5:3 F5:2 | G5:3 E5:3 C5:2 G5:4 -:4 | A5:3 A5:3 F5:2 D5:4 F5:4 | Bb5:3 Bb5:3 A5:2 F5:4 D5:4 | A5:3 C6:3 A5:2 F5:4 A5:4 | G5:3 C6:3 Bb5:2 G5:4 E5:4 |
    D6:3 D6:3 C6:2 A5:4 F5:4 | D6:3 D6:3 C6:2 Bb5:4 F5:4 | C6:3 C6:3 A5:2 F5:4 A5:4 | E6:3 C6:3 G5:2 E5:4 G5:4 | F6:3 D6:3 A5:2 D6:4 A5:4 | F6:3 D6:3 Bb5:2 D6:4 Bb5:4 | C6:2 A5:2 C6:2 F6:2 C6:4 A5:4 | G5:4 Bb5:4 C6:4 -:4` },
  duel: { bpm: 142, style: 'fusee', chords: 'Fm Db Ab Eb Fm Db Ab Eb Fm Db Ab Eb Fm Db Ab Eb', lead: `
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
      const b = st.b[q]; if (b !== '.') { let len = 1; while (q + len < 16 && st.b[q + len] === '.') len++; steps[at + q].push({ v: 'bass', m: b === 'o' ? base + 12 : base + c.notes[+b], d: Math.min(6, len) }); }
      if (st.a?.[q] === 'x') steps[at + q].push({ v: 'arp', m: 72 + (c.root + c.notes[(q >> 1) % 3]) % 12, d: 1 });
      if (st.h[q] === 'x') c.notes.slice(-3).forEach(n => { let m = 60 + (c.root + n) % 12; if (m < 62) m += 12; steps[at + q].push({ v: 'harm', m, d: s.style === 'pluie' ? 14 : s.style === 'nuit' ? 5 : 1.7 }); });
      for (const v of ['k', 's', 't', 'o']) if (st[v][q] === 'x') steps[at + q].push({ v });
    }
  });
  return { ...s, st, steps, dt: 60 / s.bpm / 4 };
}
const cache = {}, song = n => (cache[n] ||= compile(n));

function create(ctx) {
  // Mélodie avec écho, accords qui « pompent » sous la grosse caisse, basse 808 qui glisse.
  const out = ctx.createGain(), soft = ctx.createBiquadFilter(), lim = ctx.createDynamicsCompressor(); soft.type = 'lowpass'; soft.frequency.value = 9000; out.gain.value = 0; out.connect(soft).connect(lim).connect(ctx.destination);
  lim.threshold.value = -14; lim.ratio.value = 5; lim.attack.value = 0.004; lim.release.value = 0.12;
  const noise = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const warm = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; warm[i] = Math.tanh(x * 2.2); }
  let cur = null, step = 0, next = 0, bus = null, lead = null, pads = null, timer = null, level = 0.5, shift = 0, rate = 1, id = '', lastLead = 0, lastBass = 0;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const env = (g, t, vol, len, a = 0.005, r = 0.05, hold = 0.6) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.setTargetAtTime(vol * hold, t + a, 0.08); g.gain.setTargetAtTime(0, t + Math.max(a, len - r * 0.4), r * 0.45); };
  const osc = (type, f, t, len, to, det = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(to); o.start(t); o.stop(t + len + 0.25); return o; };
  const VOICE = {
    // Voix principale : deux dents de scie et un carré, glissé d'une note à l'autre et vibrato, comme une voix corrigée
    lead(e, t, len) { const g = ctx.createGain(), f = ctx.createBiquadFilter(), to = hz(e.m), from = lastLead && Math.abs(lastLead - e.m) < 13 ? hz(lastLead) : to; f.type = 'lowpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(5200, t); f.frequency.setTargetAtTime(2500, t + 0.02, 0.13); env(g, t, 0.075, len, 0.008, 0.07, 0.72); f.connect(g).connect(lead);
      for (const [w, d, v] of [['sawtooth', -7, 1], ['sawtooth', 7, 1], ['square', 0, 0.55]]) { const k = ctx.createGain(); k.gain.value = v; k.connect(f); const o = osc(w, from, t, len, k, d); o.frequency.setTargetAtTime(to, t, 0.014); if (len > 0.26) { const l = ctx.createOscillator(), a = ctx.createGain(); l.frequency.value = 6; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(to * 0.011, t + 0.24); l.connect(a).connect(o.frequency); l.start(t); l.stop(t + len + 0.1); } } lastLead = e.m; },
    arp(e, t, len) { const g = ctx.createGain(); env(g, t, 0.022, len * 0.8, 0.003, 0.04, 0.3); g.connect(lead); osc('square', hz(e.m), t, len, g); },
    harm(e, t, len) { const g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(3400, t); f.frequency.setTargetAtTime(1100, t, 0.09); env(g, t, 0.03, len, 0.006, 0.09, 0.6); f.connect(g).connect(pads); osc('sawtooth', hz(e.m), t, len, f, -9); osc('sawtooth', hz(e.m), t, len, f, 9); },
    bass(e, t, len) { const g = ctx.createGain(), w = ctx.createWaveShaper(); w.curve = warm; env(g, t, 0.34, len, 0.006, 0.06, 0.8); w.connect(g).connect(bus); const o = osc('sine', hz(lastBass && lastBass !== e.m ? lastBass : e.m), t, len, w); o.frequency.setTargetAtTime(hz(e.m), t, 0.02); lastBass = e.m; const q = ctx.createGain(); q.gain.value = 0.16; q.connect(w); osc('triangle', hz(e.m + 12), t, len, q); },
    k(e, t) { const g = ctx.createGain(); g.gain.setValueAtTime(0.75, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24); g.connect(bus); const o = osc('sine', 165, t, 0.22, g); o.frequency.exponentialRampToValueAtTime(44, t + 0.1); const p = cur.st.pump; if (p) { pads.gain.cancelScheduledValues(t); pads.gain.setValueAtTime(1 - p, t); pads.gain.linearRampToValueAtTime(1, t + 0.17); } },
    s(e, t) { for (const d of [0, 0.011, 0.023]) hit(t + d, 'bandpass', 1700, d === 0.023 ? 0.15 : 0.03, 0.26); },
    t(e, t) { hit(t, 'highpass', 8200, 0.03, 0.085); }, o(e, t) { hit(t, 'highpass', 7000, 0.13, 0.1); },
  };
  const hit = (t, type, freq, len, vol) => { const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = type === 'bandpass' ? 0.8 : 0.5; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); n.connect(f).connect(g).connect(bus); n.start(t, Math.random() * 0.2); n.stop(t + len + 0.02); };
  function patch() { // les branchements d'un morceau
    bus = ctx.createGain(); bus.connect(out); lead = ctx.createGain(); pads = ctx.createGain(); lead.connect(bus); pads.connect(bus);
    const d = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain(), lp = ctx.createBiquadFilter(); d.delayTime.value = Math.min(0.9, cur.dt / rate * 3); fb.gain.value = 0.34; wet.gain.value = 0.3; lp.type = 'lowpass'; lp.frequency.value = 2600; lead.connect(d); d.connect(lp).connect(fb).connect(d); lp.connect(wet).connect(bus);
    lastLead = lastBass = 0;
  }
  function fill() {
    if (!cur) return;
    const ahead = (typeof document !== 'undefined' && document.hidden) ? 1.6 : 0.35, dt = cur.dt / rate; if (next < ctx.currentTime - 0.3) next = ctx.currentTime + 0.05;
    while (next < ctx.currentTime + ahead) {
      for (const e of cur.steps[step]) VOICE[e.v]('m' in e ? { ...e, m: e.m + shift } : e, next, (e.d || 0) * dt);
      next += dt; step = (step + 1) % cur.steps.length;
    }
  }
  const fade = () => { if (!bus) return; const b = bus; b.gain.cancelScheduledValues(ctx.currentTime); b.gain.setTargetAtTime(0, ctx.currentTime, 0.09); setTimeout(() => b.disconnect?.(), 1200); bus = null; };
  return {
    // options : shift = transposition en demi-tons, rate = vitesse
    play(name, o = {}) { const k = name + (o.shift || 0) + '/' + (o.rate || 1); if (k === id) return; id = k; clearInterval(timer); fade(); cur = name ? song(name) : null; if (!cur) return; shift = o.shift || 0; rate = o.rate || 1; patch(); step = 0; next = ctx.currentTime + 0.12; fill(); timer = setInterval(fill, 90); },
    volume(v) { level = v; out.gain.setTargetAtTime(v, ctx.currentTime, 0.08); },
    get playing() { return id; }, stop() { id = ''; clearInterval(timer); fade(); cur = null; },
  };
}
root.Music = { create, compile, names: Object.keys(SONGS) };
})(typeof window === 'undefined' ? module.exports : window);
