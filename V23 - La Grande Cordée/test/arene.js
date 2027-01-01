// Fait jouer chaque jeu d'arène par des robots : la partie se termine, rien ne sort du terrain, et être bon paie.
const assert = require('assert'), { Arena } = require('../public/arena.js');
const rng = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const only = process.argv[2]?.split(',');
// « sumo » : les deux maps ; « sumo:1 » : seulement la deuxième
for (const [g, map] of Arena.IDS.flatMap(x => [[x, 0], [x, 1]]).filter(([x, m]) => !only || only.includes(x) || only.includes(`${x}:${m}`))) {
  assert.equal(Arena.MAPS[g].length, 2); assert(Arena.MAPS[g].every(m => m[0] && m[1]));
  let time = 0; const place = { fort: [], moyen: [], facile: [], absent: [] }, seen = new Set(), N = 24;
  for (let s = 0; s < N; s++) {
    const kinds = ['fort', 'moyen', 'facile', 'fort', 'moyen', 'facile', 'absent', 'facile'], rnd = rng(s * 91 + 5), racers = kinds.map((k, i) => ({ id: `${k}-${i}`, bot: k !== 'absent', level: { fort: 2, moyen: 1, facile: 0 }[k] ?? 0 })).sort(() => rnd() - 0.5), S = Arena.make(g, racers, { rnd, map }); let n = 0; assert.equal(S.map, map);
    while (!S.over && n++ < 60 * 160) { S.step(); for (const p of S.P) assert([p.x, p.z, p.h, p.a, p.vx].every(Number.isFinite) && Math.abs(p.x) < 400, `${g} : position ${p.x} ${p.z}`); if (n % 10 === 0) for (const p of S.on) { const o = !["lava", "fall"].includes(g) && p.h < 1 && S.t > 1 && [...(S.boxes || []), ...(S.rocks || [])].find(b => Math.hypot(b.x - p.x, b.z - p.z) < b.r * 0.75); assert(!o, `${g} ${map} : dans un obstacle`); if (S.river && p.h < 1 && Math.abs(p.x) < S.river.w * 0.9) assert(S.river.bridges.some(z => Math.abs(p.z - z) < S.river.b + 0.3), `dans la rivière ${p.x.toFixed(1)} ${p.z.toFixed(1)}`); }
      S.events.forEach(e => seen.add(e.type)); S.events.length = 0; }
    assert(S.over, g + ' : la partie se termine'); time += S.t; const r = S.results(); assert.equal(r.length, 8); assert(r.every((o, i) => o.label && o.place <= i)); r.forEach(o => place[o.id.split('-')[0]].push(o.place + 1));
    const one = Arena.make(g, [{ id: 'seul' }], { rnd, map }); for (let k = 0; k < 600; k++) one.step(); // seul, sans planter
  }
  const m = k => place[k].reduce((a, b) => a + b, 0) / place[k].length; console.log('  ', g.padEnd(7), 'map ' + (map + 1), `${(time / N).toFixed(0)} s | place moyenne : fort ${m('fort').toFixed(1)}, moyen ${m('moyen').toFixed(1)}, facile ${m('facile').toFixed(1)}, immobile ${m('absent').toFixed(1)} |`, [...seen].join(' '));
  if (g !== 'foot') assert(m('fort') < m('facile') - 0.3, `${g} map ${map + 1} : être bon doit payer`);
}
console.log('OK arènes');
