// Vérifie chaque partition : mesures justes, notes jouables, mélodie en accord avec l'harmonie. Et chaque épreuve a son propre morceau, différent des autres.
const assert = require('assert'), fs = require('fs'), path = require('path'), { Music } = require('../public/music.js'), print = {}; let worst = [1, ''];
for (const n of Music.names) {
  const s = Music.compile(n), L = s.L, half = L === 12 ? 6 : 8; let strong = 0, ok = 0; assert.equal(s.steps.length % L, 0);
  const lead = s.steps.flatMap((e, i) => e.filter(x => x.v === 'lead' && !x.q).map(x => ({ ...x, i }))); assert(lead.length > 10, n + ' : pas de mélodie');
  for (const x of lead) { assert(x.m >= 50 && x.m <= 98, `${n} : note hors registre ${x.m}`); if (x.i % half === 0) { strong++; const bar = Math.floor(x.i / L), pcs = new Set(s.steps.slice(bar * L, bar * L + L).flat().filter(y => ['harm', 'bass', 'arp'].includes(y.v)).map(y => y.m % 12)); if (pcs.has(x.m % 12)) ok++; } }
  if (ok / strong < worst[0]) worst = [ok / strong, n]; assert(ok / strong > 0.6, n + ' : trop de fausses notes');
  print[n] = lead.slice(0, 40).map((x, i) => (i ? `${x.m - lead[i - 1].m}/${x.i - lead[i - 1].i}` : ''));
}
// Deux morceaux ne partagent jamais le même genre avec le même instrument, ni le même air
const seen = new Map(); let close = [0, ''];
for (const n of Music.names) { const { style, inst, bpm } = Music.info(n), k = `${style}/${inst}/${bpm}`; assert(!seen.has(k), `${n} et ${seen.get(k)} se ressemblent`); seen.set(k, n); for (const o of Music.names) if (o < n) { const a = print[n], b = print[o], len = Math.min(a.length, b.length); let same = 0; for (let i = 1; i < len; i++) if (a[i] === b[i]) same++; if (same / len > close[0]) close = [same / len, `${n} et ${o}`]; } }
assert(close[0] < 0.6, `airs trop proches : ${close[1]}`);
// Toutes les épreuves du serveur ont leur morceau
const src = fs.readFileSync(path.join(__dirname, '../server.js'), 'utf8') + fs.readFileSync(path.join(__dirname, '../lib/arenes.js'), 'utf8'), minis = [...src.matchAll(/\{ id: '([a-z]+)', name:/g)].map(m => m[1]), { cats, spicy } = require('../lib/content'), { DUELS } = require('../lib/duel');
const types = new Set([...minis, ...Object.values(cats).flatMap(c => c.items.map(i => i.type)), ...spicy.flat().map(i => i.type), ...DUELS.map(d => (d.id === 'draw' ? 'cowboy' : d.id)), 'estimate', 'lobby', 'scores', 'sante', 'roue', 'podium', 'victoire', 'honte', 'generique']);
for (const t of types) assert(Music.names.includes(t==='split'?'dilemma':t), 'sans musique : ' + t); assert(minis.length >= 28);
console.log(`OK musiques : ${Music.names.length} morceaux pour ${types.size} moments, temps forts dans l’accord au pire à ${Math.round(worst[0] * 100)} % (${worst[1]}), airs les plus proches ${Math.round(close[0] * 100)} % (${close[1]})`);
