// Fait jouer chaque mini-jeu tout seul, sans écran : aucun plantage, score atteignable, parcours identique pour tous.
const assert = require('assert');
const { create, types } = require('../public/minis.js').Minis;
const g = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => ((o[k] = v), true) });
// Un joueur correct pour chaque jeu récent
const PILOT = {
  simon(m, p, f) { if (f % 36 === 0 && p.play) { const [x, y] = p.pads[p.next]; m.down(x + p.S / 2, y + p.S / 2); } },
  snake(m, p) { const [h] = p.body; if (m.seen === h) return; m.seen = h; free = d => { const n = [h[0] + d[0], h[1] + d[1]]; return n[0] >= 0 && n[1] >= 0 && n[0] < p.N && n[1] < p.M && !p.rock(...n) && !p.body.some(b => b[0] === n[0] && b[1] === n[1]); }; const c = [[Math.sign(p.food[0] - h[0]), 0], [0, Math.sign(p.food[1] - h[1])], [1, 0], [0, 1], [-1, 0], [0, -1]].filter(d => (d[0] || d[1]) && free(d) && (d[0] !== -p.dir[0] || d[1] !== -p.dir[1])); if (c[0] && (c[0][0] !== p.dir[0] || c[0][1] !== p.dir[1])) m.game.turn(c[0]); },
  brick(m, p, f) { if (f % 6 === 0 && p.ball) m.move(p.ball.x + Math.sin(f / 50) * 22, 0); }, catch(m, p, f) { if (f % 6 === 0 && p.best) m.move(p.px + Math.max(-26, Math.min(26, p.best.x - p.px)), 0); },
  drunk(m, p, f) { if (f % 12) return; const k = p.a + p.va * 0.35; if (k > 0.05) m.down(60, 600); else if (k < -0.05) m.down(300, 600); else m.up(); },
  jump(m, p, f) { if (f % 6) return; const lim = p.y + (p.vy > 0 ? p.vy * p.vy / 2500 - 8 : -2), up = p.plats.filter(q => q.y < lim).sort((a, b) => b.y - a.y)[0]; if (up) m.down(up.x + up.w / 2, 0); },
  pairs(m, p, f) { if (f % 40 || p.busy) return; const c = p.cards.findIndex(x => x.up && !x.ok), i = c >= 0 ? p.cards.findIndex((x, k) => k !== c && x.e === p.cards[c].e) : p.cards.findIndex(x => !x.ok && !x.up); if (i >= 0) { const [x, y] = p.spot(i); m.down(x + 9, y + 9); } },
  bouncer(m, p, f) { if (f % 70 === 0 && p.ready) { m.down(180, 400); m.move(p.good ? 260 : 100, 400); m.up(); } },
  hoops(m, p, f) { if (f % 90 || !p.ready) return; const vy = -Math.sqrt(2 * 1500 * (p.BY - p.hy + 70)), T = -vy / 1500 + Math.sqrt(2 * 70 / 1500); m.game.shoot((p.hx + p.hv * T - p.BX) / T, vy); },
};
function play(type, seed, mode) {
  let over = null; const m = create(type, 360, 760, seed, { over: n => { over = n; } });
  for (let f = 0; f < 60 * 120 && over === null; f++) {
    if (mode === 'tap' && f % 47 === 0) { m.down(40 + Math.random() * 280, 200 + Math.random() * 500); m.up(); }
    if (mode === 'swipe') { const p = f % 60; if (p === 0) m.down(0, 300); m.move(p * 6, 250 + p * 4); if (p === 59) m.up(); }
    if (mode === 'pilot') {
      const p = m.peek();
      if (PILOT[type]) PILOT[type](m, p, f);
      else if (type === 'dino') { if (p.next && p.y === 0 && p.next.x - 80 < p.v * 0.1) m.down(); if (p.y > 45) m.up(); }
      else if (p.y > (p.gate?.c ?? 330) + 22) m.down();
    }
    m.update(1 / 120); if (f % 8 === 0) m.draw(g);
  }
  return { total: m.total, over };
}
for (const t of types) {
  const idle = [play(t, 7, 'idle'), play(t, 7, 'idle')];
  assert.deepEqual(idle[0], idle[1], t + ' : même graine, même partie');
  const runs = Array.from({ length: 12 }, (_, i) => play(t, i, t === 'fruit' ? 'swipe' : 'tap').total), best = Math.max(...runs);
  const good = PILOT[t] ? [1, 2, 3].map(i => play(t, i, 'pilot').total) : null; if (good) assert(Math.min(...good) >= { simon: 7, snake: 4, brick: 8, catch: 12, drunk: 12, jump: 20, pairs: 10, bouncer: 20, hoops: 8 }[t], `${t} : trop dur même en jouant bien (${good})`);
  assert(best > 0 || t === 'rocket' || good, t + ' : aucun score possible');
  if (t === 'dino' || t === 'rocket') {
    const p = Array.from({ length: 12 }, (_, i) => play(t, i, 'pilot')), alive = p.filter(r => r.over === null).length;
    assert(alive >= 6, `${t} : parcours trop dur, ${alive}/12 finis par un bon joueur (${p.map(r => r.total)})`);
    console.log('  ', t, ': un bon joueur finit', alive, 'parcours sur 12');
  }
  console.log('OK', t.padEnd(7), 'immobile', idle[0].total, '| au hasard, meilleur', best, good ? `| bien joué ${good.join(', ')}` : '');
}
