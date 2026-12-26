// Fait jouer chaque jeu d'arène par des robots : la partie se termine, rien ne sort du terrain, et être bon paie.
const assert = require('assert'), { Arena } = require('../public/arena.js');
const rng = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const only = process.argv[2]?.split(',');
for (const g of Arena.IDS.filter(x => !only || only.includes(x))) {
  let time = 0; const place = { fort: [], moyen: [], facile: [], absent: [] }, seen = new Set(), N = 24;
  for (let s = 0; s < N; s++) {
    const kinds = ['fort', 'moyen', 'facile', 'fort', 'moyen', 'facile', 'absent', 'facile'], rnd = rng(s * 91 + 5), racers = kinds.map((k, i) => ({ id: `${k}-${i}`, bot: k !== 'absent', level: { fort: 2, moyen: 1, facile: 0 }[k] ?? 0 })).sort(() => rnd() - 0.5), S = Arena.make(g, racers, { rnd }); let n = 0;
    while (!S.over && n++ < 60 * 160) { S.step(); for (const p of S.P) assert([p.x, p.z, p.h, p.a, p.vx].every(Number.isFinite) && Math.abs(p.x) < 400, `${g} : position ${p.x} ${p.z}`); S.events.forEach(e => seen.add(e.type)); S.events.length = 0; }
    assert(S.over, g + ' : la partie se termine'); time += S.t; const r = S.results(); assert.equal(r.length, 8); assert(r.every((o, i) => o.label && o.place <= i)); r.forEach(o => place[o.id.split('-')[0]].push(o.place + 1));
    const one = Arena.make(g, [{ id: 'seul' }], { rnd }); for (let k = 0; k < 600; k++) one.step(); // seul, sans planter
  }
  const m = k => place[k].reduce((a, b) => a + b, 0) / place[k].length; console.log('  ', g.padEnd(7), `${(time / N).toFixed(0)} s | place moyenne : fort ${m('fort').toFixed(1)}, moyen ${m('moyen').toFixed(1)}, facile ${m('facile').toFixed(1)}, immobile ${m('absent').toFixed(1)} |`, [...seen].join(' '));
  if (g !== 'foot') assert(m('fort') < m('facile') - 0.3, g + ' : être bon doit payer');
}
console.log('OK arènes');
