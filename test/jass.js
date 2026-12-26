// Règles du jass : cartes permises, annonces, comptes toujours justes, robots de niveau croissant.
const assert = require('assert'), { Jass, legal, announces, better, winning, points } = require('../lib/jass');
const S = 'CKPT', R = ['6', '7', '8', '9', '10', 'V', 'D', 'R', 'A'], c = t => S.indexOf(t[0]) * 9 + R.indexOf(t.slice(1)), L = s => s.split(' ').map(c), T = l => L(l).map((x, s) => ({ s, c: x })), eq = (a, b, m) => assert.deepEqual([...a].sort((x, y) => x - y), L(b).sort((x, y) => x - y), m);
// Atout pique (2)
eq(legal(L('C6 CA P7 T8'), T('C10'), 2), 'C6 CA P7', 'on suit, ou on coupe');
eq(legal(L('K6 T8 P7'), T('C10'), 2), 'K6 T8 P7', 'sans la couleur, tout est permis');
eq(legal(L('C6 P7 P9'), T('C10 P8'), 2), 'C6 P9', 'interdit de sous-couper, même en ayant la couleur');
eq(legal(L('K6 P7'), T('C10 P8'), 2), 'K6', 'interdit de sous-couper');
eq(legal(L('P6 P7'), T('C10 P8'), 2), 'P6 P7', 'sauf s’il ne reste que des atouts');
eq(legal(L('PV C6 K7'), T('P10'), 2), 'PV C6 K7', 'le bourg seul n’est pas obligatoire');
eq(legal(L('PV P6 K7'), T('P10'), 2), 'PV P6', 'on suit à l’atout');
eq(legal(L('C6 K7'), T('P10'), 2), 'C6 K7', 'sans atout, on défausse');
assert.equal(winning(T('CA P6 C10 P8'), 2), 3); assert.equal(winning(T('PA P9 PV PR'), 2), 2, 'le bourg bat tout'); assert.equal(winning(T('C7 KA C9 TA'), 2), 2, 'la couleur demandée');
assert.equal([...Array(36).keys()].reduce((a, x) => a + points(x, 1), 0), 152);
const an = h => announces(L(h)).map(a => a.pts).join();
assert.equal(an('C6 C7 C8 K6 K9 P7 PV TD TA'), '20'); assert.equal(an('C6 C7 C8 C9 K6 K7 K8 PV TA'), '50,20'); assert.equal(an('C6 C7 C8 C9 C10 CV K8 PV TA'), '100'); assert.equal(an('CV KV PV TV C6 K7 P8 T9 CA'), '200'); assert.equal(an('C9 K9 P9 T9 C6 K7 PV TD CA'), '150'); assert.equal(an('CR KR PR TR CD CV KA P6 T7'), '100', 'une carte ne sert qu’une fois'); assert.equal(an('C6 K7 P8 T9 CV KD PR TA C8'), ''); assert.equal(an('C6 C7 C8 C9 C10 CV CD CR CA'), '100,50');
const a1 = h => announces(L(h))[0]; assert(better(a1('CD CR CA'), a1('KV KD KR'), 2) > 0, 'la plus haute'); assert(better(a1('PV PD PR'), a1('CV CD CR'), 2) > 0, 'l’atout départage'); assert(better(a1('C6 C7 C8 C9 C10'), a1('CR KR PR TR'), 2) > 0, 'cinq cartes battent un carré à cent');

// Parties complètes, sans attendre : on déclenche soi-même les minuteries
function game(levels, goal, weis = true) {
  const j = new Jass(levels.map((level, i) => ({ id: 's' + i, bot: true, level })), { goal, weis }); let f = null, n = 0; j.after = (ms, g) => { j.until = Date.now(); f = g; };
  const play = j.play.bind(j); j.play = (s, x) => { const h = j.hands[s].length; play(s, x); assert.equal(j.hands[s].length, h - 1, 'carte permise'); };
  const sweep = j.sweep.bind(j); j.sweep = () => { sweep(); if (j.tricks === 9 && !goal) { const bonus = (j.weisBy?.sum || 0) + (j.stock !== null ? 20 : 0) + (j.match !== null ? 100 : 0); assert.equal(j.pts[0] + j.pts[1] - bonus, 157, 'toujours 157 points'); } };
  j.deal(); assert(j.hands[j.first].includes(10), 'le sept de carreau commence'); assert.equal(new Set(j.hands.flat()).size, 36);
  while (!j.done) { const g = f; f = null; g(); assert(++n < 5000); for (const s of [-1, 0]) { const v = j.view(s); if (s < 0) assert.equal(v.hand, null); assert(!JSON.stringify(v).includes('calls')); } }
  return j;
}
let match = 0, weis = 0, stock = 0, pass = 0; for (let i = 0; i < 400; i++) { const j = game([1, 1, 1, 1], 0); match += j.match !== null; weis += !!j.weisBy; stock += j.stock !== null; pass += j.passed; assert.equal(j.results().filter(r => r.place === 0).length % 2, 0); }
for (let i = 0; i < 40; i++) { const j = game([1, 1, 1, 1], 1000); assert(Math.max(...j.total) >= 1000); assert.equal(j.results()[0].team, j.winner); assert(j.n >= 3); }
for (let i = 0; i < 60; i++) assert.equal(game([1, 1, 1, 1], 0, false).total.reduce((a, b) => a + b) % 100, 57);
const duel = (a, b, n) => { let pa = 0, pb = 0; for (let i = 0; i < n; i++) { const j = game([a, b, a, b], 0, false), [x, y] = j.total; pa += x; pb += y; } return (pa / (pa + pb) * 100).toFixed(1); };
const t0 = Date.now(), mf = duel(1, 0, 400), fm = duel(2, 1, 60), ms = ((Date.now() - t0) / 60 / 18).toFixed(1); assert(mf > 53 && fm > 50.5, `niveaux ${mf} ${fm}`);
console.log(`OK jass : sur 400 donnes, ${weis} avec annonces, ${stock} stöck, ${match} matchs, ${pass} fois passé · moyen contre facile ${mf} % des points, fort contre moyen ${fm} % · ${ms} ms par réflexion du robot fort`);
