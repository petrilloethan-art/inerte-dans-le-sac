// Fait courir des pilotes simulés sans écran : la course doit être juste, ne jamais bloquer personne ni faire sauter un kart.
const assert = require('assert'), { KartRace } = require('../public/race.js'), { circuit } = require('../public/circuit.js'), MAP = process.argv[2] === '2' ? 1 : 0, C = circuit(MAP); // node test/kart.js 2 : la vallée blanche
const rng = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const seen = new Set();
// Pilotes : « lâche » ne touche à rien, « collé » tient toujours à droite, « normal » réagit avec 0,2 s de retard, « bon » anticipe.
const drivers = {
  lache: () => 0, colle: () => 1,
  normal: (k, m) => { if (m.n++ % 12 === 0) { const aim = Math.max(-5, Math.min(5, C.k(k.s + 18) * 150)); m.d = k.x < aim - 2.5 ? 1 : k.x > aim + 2.5 ? -1 : 0; } return m.d || 0; },
  bon: (k, m) => { if (m.n++ % 6 === 0) { const aim = Math.max(-6, Math.min(6, C.k(k.s + 22) * 220)), e = Math.atan2(aim - k.x, 24) - k.psi + C.k(k.s + 6) * 3.2; m.d = e > 0.09 ? 1 : e < -0.09 ? -1 : 0; } return m.d || 0; },
};
function run(kind, bots, level, seed, look = 0) {
  const rnd = rng(seed), r = KartRace.make([{ id: 'moi', look: { ride: look } }, ...Array.from({ length: bots }, (_, i) => ({ id: 'b' + i, bot: true, level, look: { ride: i } }))], { rnd, map: MAP }), me = r.kart('moi'), m = { n: 0 };
  let steps = 0, slow = 0, slowest = 0;
  while (!r.over && steps++ < 60 * 300) {
    if (!me.bot) r.input('moi', { d: drivers[kind](me, m), item: rnd() < 0.01 });
    r.step();
    for (const k of r.karts) {
      assert(Number.isFinite(k.s + k.x + k.psi + k.v + k.h) && Math.abs(k.x) <= C.WALL, 'état valide');
      assert(k.s - k.p.s >= 0 && k.s - k.p.s < 1.7 && Math.abs(k.x - k.p.x) < 0.75, `pas de saut : ${(k.s - k.p.s).toFixed(2)} ${(k.x - k.p.x).toFixed(2)}`);
    }
    if (r.t > 4 && me.done === null) { slow = me.v < 10 ? slow + 1 : 0; slowest = Math.max(slowest, slow); }
    r.events.forEach(e => seen.add(e.type + (e.why ? ':' + e.why : ''))); r.events.length = 0;
  }
  assert(r.over, 'la course se termine'); assert(slowest < 60 * 1.5, `jamais à l'arrêt plus d'une seconde et demie (${(slowest / 60).toFixed(1)} s)`);
  const res = r.results(); return { place: res.findIndex(o => o.id === 'moi') + 1, time: me.done, first: r.karts.reduce((a, k) => Math.min(a, k.done ?? 999), 999) };
}
const avg = a => a.reduce((x, y) => x + y, 0) / a.length, table = {};
for (const kind of Object.keys(drivers)) { const t = [1, 2, 3, 4, 5, 6].map(s => run(kind, 0, 0, s).time ?? 240); table[kind] = avg(t); }
console.log('   seul :', Object.entries(table).map(([k, v]) => `${k} ${v.toFixed(0)} s`).join(', '));
assert(table.bon < table.normal + 1.5 && Math.max(table.bon, table.normal) < Math.min(table.lache, table.colle) - 15, 'bien conduire paie');
for (const kind of ['normal', 'bon']) console.log(`   ${kind} contre 5 robots :`, ['facile', 'moyen', 'fort'].map((n, l) => { const r = Array.from({ length: 8 }, (_, s) => run(kind, 5, l, s * 7 + l, s % 5)); return `${n} place ${avg(r.map(o => o.place)).toFixed(1)}`; }).join(', '));
const rides = [0, 1, 2, 3, 4].map(l => avg([1, 2, 3, 4].map(s => run('bon', 0, 0, s, l).time))); console.log('   temps par véhicule :', rides.map(v => v.toFixed(1)).join(' · '));
assert(Math.max(...rides) - Math.min(...rides) < 6, 'véhicules équilibrés');
for (const w of ['box', 'item', 'boost', 'star', 'snail', 'slow', 'drop', 'fire', 'boom', 'jump', 'land', 'crash', 'mini', 'done', 'hit:banana', 'hit:missile', 'hit:bomb', 'hit:cow', 'hit:star', 'hit:roll', 'hit:rock', 'slip']) assert(seen.has(w), 'jamais vu : ' + w);
console.log('OK karts, ' + C.name);
