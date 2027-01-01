// Joue le rôle de l'écran TV pendant une course : calcule la course en accéléré et prévient le serveur.
const assert = require('assert'), { KartRace } = require('../public/race.js'), { Arena } = require('../public/arena.js');
module.exports = send => {
  let race = null, timer = null, idx = -1; const seen = { pads: 0, off: 0, throws: 0, races: [], arenas: [], maps: new Set() };
  const stop = () => { clearInterval(timer); race = null; };
  return { seen, on(m) {
    if (m.t === 'pad' && race) { seen.pads++; if (m.off !== undefined) { seen.off++; race.away(m.id, m.off); } else if (m.throw !== undefined) { if (race.throw(m.id, m.throw)) seen.throws++; } else race.input(m.id, m); }
    if (m.t !== 'state') return;
    if (m.phase !== 'play' || !m.racers) return stop();
    if (race && idx === m.idx) return;
    stop(); idx = m.idx; const kart = m.round.type === 'kart'; assert([0, 1].includes(m.round.map), 'la map est connue'); seen.maps.add(m.round.type + m.round.map); race = kart ? KartRace.make(m.racers, { map: m.round.map }) : Arena.make(m.round.type, m.racers, { map: m.round.map }); if (kart) race.watch(m.players.filter(p => p.online && !p.bot && !m.racers.some(r => r.id === p.id)).map(p => ({ id: p.id, name: p.name }))); if (kart) seen.races.push(m.racers); else seen.arenas.push([m.round.type, m.racers.length]); const sent = new Map();
    timer = setInterval(() => {
      for (let i = 0; i < (race.fans?.length ? 60 : 240) && !race.over; i++) race.step(); // moins vite quand des spectateurs jouent, pour leur laisser le temps
      const d = [...(race.karts || race.P).filter(k => !k.bot).map(k => [k.id, race.dash(k)]), ...(race.fans || []).map(f => [f.id, race.fanDash(f)])].filter(([id, x]) => { const s = JSON.stringify(x), n = sent.get(id) !== s; sent.set(id, s); return n; });
      send({ t: 'race', d, r: race.results(), f: race.fanHits?.(), over: race.over || undefined }); if (race.over) stop();
    }, 25);
  } };
};
