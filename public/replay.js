// Le ralenti : pendant une course ou une arène, on garde les dernières secondes en mémoire.
// Quand un beau moment arrive, on met l'extrait de côté s'il est meilleur que le précédent, puis on le rejoue à la fin.
// « sim » est la course (race.js) ou l'arène (arena.js) : on rejoue en remettant ses valeurs d'alors, sans rien recalculer.
const SMOOTH = new Set(['x', 'z', 'h', 'y', 's', 'psi', 'st', 'v', 'vh', 't', 'spin', 'R', 'hole', 'charge', 'draw']), SKIP = new Set(['p', 'rnd', 'G', 'events', 'fans', 'news']), TAU = Math.PI * 2;

export function recorder(sim, { pre = 2.2, post = 1.5, hz = 30 } = {}) {
  const cast = new Set(sim.karts || sim.P), ring = []; let best = null, wait = null;
  // Copie des valeurs ; un joueur cité ailleurs que dans sa liste reste une simple référence
  const copy = (v, own = false) => {
    if (v === null || typeof v !== 'object') return v; if (ArrayBuffer.isView(v)) return v.slice(); if (!own && cast.has(v)) return v;
    if (Array.isArray(v)) return v.map(o => copy(o, v === sim.karts || v === sim.P)); const o = {}; for (const k of Object.keys(v)) if (!SKIP.has(k) && typeof v[k] !== 'function') o[k] = copy(v[k]); return o;
  };
  const blend = (now, a, b, u, k) => {
    if (typeof b === 'number') { if (typeof a !== 'number' || a === b) return b; if (k === 'a') return a + ((((b - a) % TAU) + TAU * 1.5) % TAU - Math.PI) * u; return SMOOTH.has(k) && Math.abs(b - a) < 4 ? a + (b - a) * u : b; }
    if (b === null || typeof b !== 'object') return b; if (ArrayBuffer.isView(b)) { if (now?.length === b.length) { now.set(b); return now; } return b.slice(); } if (cast.has(b)) return b;
    const d = now && typeof now === 'object' && Array.isArray(now) === Array.isArray(b) ? now : Array.isArray(b) ? [] : {}; put(d, a, b, u); return d;
  };
  const put = (d, a, b, u) => {
    if (Array.isArray(b)) { if (d.length !== b.length) d.length = b.length; for (let i = 0; i < b.length; i++) d[i] = blend(d[i], a?.[i], b[i], u, ''); }
    else { for (const k of Object.keys(b)) d[k] = blend(d[k], a?.[k], b[k], u, k); if (d.p && typeof d.p === 'object') for (const k of Object.keys(d.p)) if (k in d) d.p[k] = d[k]; }
  };
  const seal = () => { const clip = ring.filter(f => f.t >= wait.t - pre); if (clip.length > 8) best = { ...wait, clip }; wait = null; };
  return {
    // Après chaque pas de calcul
    tick() { const t = sim.t; if (t < 0) return; const l = ring.at(-1); if (!l || t - l.t >= 1 / hz - 1e-6) { ring.push({ t, s: copy(sim), e: [] }); while (ring[0].t < t - pre - post - 0.4) ring.shift(); } if (wait && t >= wait.t + post) seal(); },
    event(e) { ring.at(-1)?.e.push(e); },
    before(sec) { const t = sim.t - sec; return ring.findLast(f => f.t <= t) || ring[0]; }, // l'état d'il y a quelques instants
    // Un candidat : le plus haut score gagne ; à égalité, le plus récent. « ago » : le moment fort a eu lieu un peu avant
    mark(score, info, ago = 0) { if (sim.t < 1 || (wait && score < wait.score) || (!wait && best && score < best.score)) return; if (best && score < best.score) return; wait = { score, t: sim.t - ago, info }; },
    play() {
      if (wait) seal(); if (!best) return null; const { clip, t: hit, info } = best, end = clip.at(-1).t; let u = clip[0].t, i = 0, rate = 1; put(sim, null, clip[0].s, 1);
      return { info, hit, length: end - u, get t() { return u; }, step(real) {
        const near = u - hit, to = near > -0.5 && near < 0.55 ? 0.28 : 1; rate += (to - rate) * Math.min(1, real * 9); u = Math.min(end, u + real * rate); const events = [];
        while (i < clip.length - 2 && clip[i + 1].t <= u) { events.push(...clip[i].e); i++; }
        const a = clip[i], b = clip[i + 1]; put(sim, a.s, b.s, Math.min(1, Math.max(0, (u - a.t) / (b.t - a.t || 1)))); return { dt: real * rate, near: u - hit, events, done: u >= end };
      } };
    },
  };
}
