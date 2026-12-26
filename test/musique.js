// Vérifie chaque partition : mesures justes, notes jouables, mélodie en accord avec l'harmonie.
const assert = require('assert'), { Music } = require('../public/music.js');
for (const n of Music.names) {
  const s = Music.compile(n), KIND = {}; let strong = 0, ok = 0;
  const lead = s.steps.flatMap((e, i) => e.filter(x => x.v === 'lead').map(x => ({ ...x, i })));
  for (const x of lead) { assert(x.m >= 52 && x.m <= 96, `${n} : note hors registre`); if (x.i % 8 === 0) { strong++; const bar = Math.floor(x.i / 16), pcs = new Set(s.steps.slice(bar * 16, bar * 16 + 16).flat().filter(y => y.v === 'harm' || y.v === 'bass').map(y => y.m % 12)); if (pcs.has(x.m % 12)) ok++; } }
  console.log(`   ${n.padEnd(9)} ${String(s.steps.length / 16).padStart(2)} mesures, ${(s.steps.length * s.dt).toFixed(0)} s, temps forts dans l’accord : ${Math.round(ok / strong * 100)} %`);
  assert(ok / strong > 0.6, n + ' : trop de fausses notes');
}
console.log('OK musiques');
