// Nouveautés de la V22 : pièges des spectateurs, écran sans 3D, revanche, tournoi par équipes. Serveur accéléré.
const { spawn } = require('child_process'), path = require('path'), assert = require('assert'), WebSocket = require('ws'), tvRace = require('./tvrace');
const port = (Number(process.argv[2]) || 4500) + 7, sleep = ms => new Promise(r => setTimeout(r, ms));
const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], { env: { ...process.env, PORT: port, SPEED: 10 } });
let crash = ''; srv.stderr.on('data', d => { crash += d; });
const client = (hello, on) => { const ws = new WebSocket(`ws://localhost:${port}`), c = { last: {}, all: [], send: m => ws.send(JSON.stringify(m)), close: () => ws.close() }; ws.on('open', () => c.send(hello)); ws.on('message', d => { const m = JSON.parse(d); c.last[m.t] = m; if (m.t === 'snapshot') c.snap = m.data; if (m.t === 'state') c.all.push(m); if (hello.t === 'tv') (c.screen ||= tvRace(c.send)).on(m); on?.(m, c); }); return c; };
const until = async (f, what, ms = 25000) => { const end = Date.now() + ms; while (!f()) { if (crash) throw new Error(crash); if (Date.now() > end) throw new Error('Délai dépassé : ' + what); await sleep(8); } };
// Un joueur qui parie, conduit un peu et lance ses pièges
const play = (m, c) => {
  if (m.t === 'dash' && m.d.fan && m.d.trap && !m.d.end) { const l = m.d.order.filter(i => !m.d.out.includes(i) && !m.d.safe.includes(i)); if (l.length) c.send({ t: 'answer', v: { throw: l[0] } }); }
  if (m.t !== 'state') return; if (m.phase === 'bet' && m.grid && !m.racing && m.bet === null) c.send({ t: 'bet', v: 0 }); if (m.phase === 'bet' && m.duel && m.duel.side < 0 && m.duel.bet === null) c.send({ t: 'bet', v: 0 });
  if (m.phase === 'drinks' && m.bar.stage === 'pick' && (m.bar.id === m.me.id || m.bar.ids?.includes(m.me.id))) c.send({ t: m.bar.step, v: 1 });
  if (m.phase === 'drinks' && m.bar?.step === 'choose' && m.options) c.send({ t: 'someone', id: m.options[0].id });
  if (m.phase === 'play' && m.duel?.side >= 0) { const d = m.duel.d; if (d.stage === 'pick' && d.picks[m.duel.side] === null) c.send({ t: 'answer', v: Math.random() * 3 | 0 }); if (d.stage === 'go' && d.picks[m.duel.side] === null) c.send({ t: 'answer', v: 200 + Math.random() * 300 | 0 }); }
  if (m.phase === 'play' && m.round?.type === 'reflex' && m.go && !m.me.done) c.send({ t: 'answer', v: 200 + Math.random() * 300 | 0 });
  if (m.phase === 'play' && m.round?.type === 'chrono' && !m.me.done) c.send({ t: 'answer', v: 9000 + Math.random() * 3000 | 0 });
};
const room = async (n, extra = {}) => { const tv = client({ t: 'tv', soir: true, key: Math.random().toString(36).repeat(3).slice(0, 32), ...extra }); await until(() => tv.last.welcome, 'TV'); const ps = []; for (let i = 0; i < n; i++) { ps.push(client({ t: 'join', code: tv.last.welcome.code, name: 'Ami' + i }, play)); await until(() => ps[i].last.state, 'joueur'); } return { tv, ps, S: () => tv.last.state }; };
const go = async (r, to) => { await until(() => { const s = r.S(); if (to(s)) return true; if (['reveal', 'scores', 'drinks', 'teams', 'end'].includes(s.phase) && r.did !== s.seen && !(s.phase === 'end' && s.finale?.step === 'final')) { r.did = s.seen; r.tv.send({ t: 'next', seen: s.seen }); } return false; }, 'suite', 40000); };

const tests = {
  async pieges() {
    const r = await room(6), { tv, ps, S } = r; ps[0].send({ t: 'quick', game: 'kart', bots: 1, level: 1, map: 0 }); await until(() => S().phase === 'play', 'course'); assert.equal(S().racers.length, 4);
    await until(() => S().phase === 'reveal', 'arrivée', 30000); const { rows, fans } = S().result, out = S().players.filter(p => !S().grid.some(g => g.id === p.id)); assert.equal(out.length, 2, 'deux spectateurs');
    assert(tv.screen.seen.throws > 4, 'les pièges arrivent à la TV'); assert(fans?.length, 'des touches comptées'); for (const f of fans) { const w = rows.find(o => o.id === f.id); assert(w.bet && w.hits === f.n && w.pts >= Math.min(200, f.n * 50), 'points des pièges'); } assert(rows.filter(o => !o.bet).length === 4);
    console.log('   pièges :', tv.screen.seen.throws, 'lancés,', fans.map(f => f.n).join(' et '), 'touches');
  },
  async ecran() {
    const r = await room(2, { flat: true }), { tv, ps, S } = r; ps[0].send({ t: 'quick', game: 'kart', bots: 1, level: 1 }); await until(() => ps[0].last.error, 'refus'); assert(/HDMI/.test(ps[0].last.error.msg)); assert.equal(S().phase, 'lobby');
    tv.send({ t: 'settings', settings: { mix: 'minis', minis: ['kart', 'chrono'], duels: [], count: 3 } }); tv.send({ t: 'start' }); await until(() => S().phase === 'intro', 'tournoi'); await go(r, s => s.phase === 'end'); assert(!tv.all.some(s => s.round?.type === 'kart'), 'aucun kart sur un écran sans 3D'); console.log('   écran sans 3D : pas de kart');
  },
  async revanche() {
    const r = await room(6), { tv, ps, S } = r; ps[0].send({ t: 'quick', game: 'kart', bots: 1, level: 1, map: -1 }); await until(() => S().phase === 'reveal', 'arrivée', 30000); const ids = S().grid.map(g => g.id).sort().join(), map = S().round.map; assert(ps[0].last.state.replay, 'revanche proposée'); const at = tv.all.length;
    ps[1].send({ t: 'rematch' }); await sleep(60); assert(!S().rematch, 'seul le meneur la demande'); ps[0].send({ t: 'rematch' }); await until(() => tv.all.slice(at).some(s => s.phase === 'intro'), 'nouvelle manche', 30000); const s = S(); assert(!tv.all.slice(at).some(x => x.phase === 'end'), 'sans podium'); assert(tv.all.slice(at).some(x => x.phase === 'drinks'), 'les gorgées dues sont bues');
    assert.equal(s.grid.map(g => g.id).sort().join(), ids, 'mêmes pilotes'); assert.equal(s.round.map, map, 'même map'); assert.equal(s.quick.map, -1, '« au hasard » reste au hasard'); assert.equal(s.series.n, 2); assert.equal(s.series.wins.reduce((a, w) => a + w.n, 0), 1);
    await until(() => S().phase === 'reveal', 'deuxième arrivée', 30000); assert.equal(S().series.wins.reduce((a, w) => a + w.n, 0), 2); tv.send({ t: 'lobby' }); await until(() => S().phase === 'lobby', 'salon'); assert.equal(S().series, null); assert(S().hall.every(h => h.games === 1), 'la manche finie compte au classement');
    // Un duel : les deux mêmes ; un mini-jeu : tout le monde
    ps[0].send({ t: 'quick', game: 'rps', bots: 1, level: 1 }); await until(() => S().phase === 'reveal', 'duel'); const two = S().duel.ids.slice().sort().join(), a2 = tv.all.length; tv.send({ t: 'rematch' }); await until(() => tv.all.slice(a2).some(x => x.phase === 'intro' && x.series?.n === 2), 'deuxième duel'); assert.equal(S().duel.ids.slice().sort().join(), two, 'mêmes duellistes'); tv.send({ t: 'lobby' }); await until(() => S().phase === 'lobby', 'salon');
    ps[0].send({ t: 'quick', game: 'chrono', bots: 1, level: 1 }); await go(r, x => x.phase === 'end' && x.finale.step === 'final'); const a3 = tv.all.length; tv.send({ t: 'rematch' }); await until(() => tv.all.slice(a3).some(x => x.phase === 'intro'), 'depuis la fin'); console.log('   revanche : kart, duel et mini-jeu');
  },
  async seul() { // contre des robots : la revanche marche aussi
    const { ps, S } = await room(1); ps[0].send({ t: 'quick', game: 'sumo', bots: 4, level: 1, map: 1 }); await until(() => S().phase === 'reveal', 'sumo', 30000); ps[0].send({ t: 'rematch' }); await until(() => S().phase === 'intro' && S().series?.n === 2, 'revanche solo'); assert.equal(S().players.length, 5); assert.equal(S().round.map, 1); console.log('   revanche seul contre quatre robots');
  },
  async equipes() {
    const r = await room(7), { tv, ps, S } = r; tv.send({ t: 'settings', settings: { mix: 'minis', minis: ['kart', 'foot', 'chrono', 'reflex'], duels: ['rps', 'draw'], count: 9, teams: true } }); tv.send({ t: 'start' }); await until(() => S().phase === 'teams', 'équipes');
    const size = () => S().teams.map(t => t.ids.length); assert.deepEqual(size().sort(), [3, 4]); const one = S().teams[0].ids[0]; ps[1].send({ t: 'swap', id: one }); await sleep(60); assert(S().teams[0].ids.includes(one), 'seul le meneur déplace'); const big = S().teams[0].ids.length > 3 ? 0 : 1, who = S().teams[big].ids[0]; ps[0].send({ t: 'swap', id: who }); await until(() => S().teams[1 - big].ids.includes(who), 'échange'); ps[0].send({ t: 'shuffle' }); await sleep(60); assert.deepEqual(size().sort(), [3, 4]); assert.equal(ps[0].last.state.crew.length, 7);
    const late = client({ t: 'join', code: tv.last.welcome.code, name: 'Retard' }, play); await until(() => size().join() === '4,4', 'le retardataire équilibre'); const team = Object.fromEntries(S().players.map(p => [p.id, p.team])); tv.send({ t: 'next', seen: S().seen }); await until(() => S().phase === 'intro', 'première épreuve');
    await go(r, s => s.phase === 'end' && s.finale?.step === 'teams'); const seen = tv.all.filter(s => s.phase === 'intro');
    for (const s of seen) { if (s.duel) assert.notEqual(team[s.duel.ids[0]], team[s.duel.ids[1]], 'un duel oppose les deux camps'); if (s.round?.type === 'kart') assert.equal(s.grid.filter(g => team[g.id] === 0).length, 2, 'deux pilotes par camp'); }
    for (const s of tv.all.filter(s => s.phase === 'play' && s.round.type === 'foot')) assert(s.racers.every(x => x.team === team[x.id]), 'les camps vont sur la pelouse');
    const crew = tv.all.filter(s => s.phase === 'drinks' && s.bar?.step === 'pour' && /équipes|gagnent/.test(s.bar.title || '')); assert(crew.length >= 1, 'le camp perdant boit'); for (const s of crew) assert.equal(new Set(s.bar.ids.map(id => team[id])).size, 1, 'un seul camp boit');
    const f = S(); f.teams.forEach((t, i) => { const l = f.players.filter(p => p.team === i); assert.equal(t.score, Math.round(l.reduce((a, p) => a + p.score, 0) / l.length), 'moyenne du camp'); }); await go(r, s => s.phase === 'end' && s.finale?.step === 'final');
    assert(tv.snap.squads && tv.snap.players.every(p => p.team === 0 || p.team === 1), 'les équipes survivent à un redémarrage'); tv.send({ t: 'lobby' }); await until(() => S().phase === 'lobby', 'salon'); assert(!S().teams && S().players.every(p => p.team === undefined)); late.close(); console.log('   équipes :', f.teams.map(t => t.score).join(' à '), `(${seen.length} épreuves, ${new Set(crew.map(s => s.bar.no)).size} point(s) équipes)`);
  },
};
(async () => { await new Promise(r => srv.stdout.once('data', r)); const pick = process.argv[3]; await Promise.all(Object.entries(tests).filter(([n]) => !pick || n === pick).map(async ([n, f]) => { try { await f(); } catch (e) { e.message = n + ' : ' + e.message; throw e; } })); assert(!crash, crash); console.log('OK nouveautés de la V22'); })().catch(e => { console.error('ÉCHEC', e.stack.slice(0, 900)); process.exitCode = 1; }).finally(() => { srv.kill(); process.exit(); });
