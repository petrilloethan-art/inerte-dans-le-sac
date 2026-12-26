// Fait jouer chaque mini-jeu tout seul, sans écran : aucun plantage, score atteignable, parcours identique pour tous.
const assert = require('assert');
const { create, types } = require('../public/minis.js').Minis;
const g = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => ((o[k] = v), true) });
function play(type, seed, mode) {
  let over = null; const m = create(type, 360, 760, seed, { over: n => { over = n; } });
  for (let f = 0; f < 60 * 120 && over === null; f++) {
    if (mode === 'tap' && f % 47 === 0) { m.down(40 + Math.random() * 280, 200 + Math.random() * 500); m.up(); }
    if (mode === 'swipe') { const p = f % 60; if (p === 0) m.down(0, 300); m.move(p * 6, 250 + p * 4); if (p === 59) m.up(); }
    if (mode === 'pilot') {
      const p = m.peek();
      if (type === 'dino') { if (p.next && p.y === 0 && p.next.x - 80 < p.v * 0.1) m.down(); if (p.y > 45) m.up(); }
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
  assert(best > 0 || t === 'rocket', t + ' : aucun score possible');
  if (t === 'dino' || t === 'rocket') {
    const p = Array.from({ length: 12 }, (_, i) => play(t, i, 'pilot')), alive = p.filter(r => r.over === null).length;
    assert(alive >= 6, `${t} : parcours trop dur, ${alive}/12 finis par un bon joueur (${p.map(r => r.total)})`);
    console.log('  ', t, ': un bon joueur finit', alive, 'parcours sur 12');
  }
  console.log('OK', t.padEnd(7), 'immobile', idle[0].total, '| au hasard, meilleur', best);
}
