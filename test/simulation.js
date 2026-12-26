// Joue des parties complètes avec 20 faux joueurs, sur des serveurs accélérés et isolés.
const { spawn } = require('child_process');
const path = require('path');
const assert = require('assert');
const WebSocket = require('ws');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const servers = [], tvRace = require('./tvrace');

async function boot(port, speed) {
  const p = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], { env: { ...process.env, PORT: port, SPEED: speed } });
  p.stderr.on('data', d => { console.error(String(d)); process.exitCode = 1; });
  servers.push(p);
  await new Promise((ok, ko) => { p.stdout.once('data', ok); p.once('exit', ko); });
  return p;
}
function client(port, hello, on = () => {}) {
  const ws = new WebSocket(`ws://localhost:${port}`), c = { ws, last: {}, all: [], send: m => ws.send(JSON.stringify(m)) };
  ws.on('open', () => c.send(hello));
  ws.on('message', d => { const m = JSON.parse(d); c.last[m.t] = m; c.all.push(m); on(m, c); });
  return c;
}
async function until(f, what, ms = 20000) {
  const end = Date.now() + ms;
  while (!f()) { if (Date.now() > end) throw new Error(`Délai dépassé : ${what}`); await sleep(10); }
}
const KEY = 'k'.repeat(32); let secret = '';
function bot(i, hello, port) {
  let seen = '';
  return client(port, hello, (m, c) => {
    if (m.t === 'state' && m.phase !== 'play') { clearInterval(c.race); c.race = null; }
    if (m.t === 'state' && m.phase === 'drinks' && m.bar.step === 'choose' && m.options) { assert.equal(m.bar.id, m.me.id, 'seul l’élu choisit'); c.send({ t: 'someone', id: m.options[i % m.options.length].id }); }
    if (m.t === 'state' && m.phase === 'bet' && (m.duel ? m.duel.side < 0 && m.duel.bet === null : !m.racing && m.bet === null)) c.send({ t: 'bet', v: i % 2 });
    if (m.t === 'state' && m.phase === 'play' && m.duel) {
      const { side, d } = m.duel;
      if (side < 0) return;
      if (d.stage === 'pick') { assert(typeof d.picks[1 - side] !== 'number', 'choix adverse divulgué'); if (d.picks[side] === null) c.send({ t: 'answer', v: (i + d.n) % 3 }); }
      if (d.stage === 'turn') { if (d.turn === side) c.send({ t: 'answer', v: d.board.slice(0, 7).findIndex((x, q) => x < 0 && q >= i % 4) }); return; }
      if (d.stage === 'go' && d.picks[side] === null) c.send({ t: 'answer', v: 200 + i });
      if (d.stage === 'live') { c.send({ t: 'answer', v: 0.5 }); let n = 0; const id = setInterval(() => { c.send({ t: 'answer', v: n += 1 + side }); if (n > 80) clearInterval(id); }, 20); }
      return;
    }
    if (m.t !== 'state' || m.phase !== 'play') return;
    assert(!JSON.stringify(m).includes('"solution":0') && m.solution === null, 'réponse divulguée');
    if (m.round.type === 'kart') { if (!m.racing) return; if (!c.race) c.race = setInterval(() => c.send({ t: 'answer', v: { d: [-1, 0, 1][Math.floor(Math.random() * 3)], item: true } }), 60); return; }
    const k = [m.idx, m.go, m.st?.stage, m.st?.n, m.st?.holder, m.st?.i].join('|');
    if (k === seen) return;
    seen = k;
    const r = m.round;
    if (m.st) {
      const { st } = m, mine = st.hero?.id === m.me.id;
      if (st.stage === 'word') { assert(mine || !st.words, 'mots secrets'); if (mine) { secret = st.words[i % 3]; c.send({ t: 'answer', v: i % 3 }); } return; }
      if (st.stage === 'paint') { assert(mine || m.me.done || !st.word, 'mot du dessin divulgué'); if (mine) { c.send({ t: 'ink', s: [1, 9, 10, 10, 500, 500, 900, 20] }); c.send({ t: 'ink', s: ['x'] }); } else { c.send({ t: 'answer', v: 'nimporte quoi' }); if (i % 3) c.send({ t: 'answer', v: `  ${secret.toUpperCase()} ` }); } return; }
      if (st.stage === 'act') { assert(mine || !st.word, 'mot du mime divulgué'); if (mine && st.i < 5) c.send({ t: 'answer', v: st.i % 2 ? 0 : 1 }); return; }
      if (st.stage === 'versus') { assert(st.duel.every(d => !d.id), 'auteurs cachés'); if (st.mine < 0) c.send({ t: 'answer', v: i % st.duel.length }); return; }
      if (st.stage === 'hot') { if (st.holder === m.me.id) setTimeout(() => c.send({ t: 'answer', v: m.options[i % m.options.length].id }), 40); return; }
      if (['clash', 'boom'].includes(st.stage)) return;
      assert(!('spy' in st) && !JSON.stringify(st).includes('truth":true'), 'secret divulgué');
      if (r.type === 'spy') assert(st.word, 'mot secret reçu');
      const v = { count: { y: i % 2, n: i % 7 }, write: 'Mensonge ' + i, pick: r.type === 'bluff' ? (st.opts || []).findIndex((_, j) => j !== st.mine && j >= i % 5) : m.options?.[i % 5]?.id, talk: 1, read: 1, vote: m.options?.[i % 3]?.id, choose: ['truth', 'action', 'pass'][i % 3], ready: 1, do: i % 2, judge: i % 4 ? 1 : 0 }[st.stage];
      if (v !== undefined && !(st.hero && mine !== ['choose', 'ready'].includes(st.stage))) c.send({ t: 'answer', v });
      return;
    }
    if (r.type === 'quiz') c.send({ t: 'answer', v: i % r.choices.length });
    if (r.type === 'never' || r.type === 'dilemma') c.send({ t: 'answer', v: i % 5 === 0 ? 'pass' : +(i % 3 === 0) });
    if (r.type === 'estimate') c.send({ t: 'answer', v: 100 * i });
    if (r.type === 'vote') c.send({ t: 'answer', v: m.options[i % 3].id });
    if (r.type === 'reflex') { if (i === 0 && !m.go) c.send({ t: 'answer', v: 'early' }); else if (m.go) c.send({ t: 'answer', v: 200 + i }); }
    if (r.type === 'tap') c.send({ t: 'answer', v: i });
    if (Number.isInteger(r.seed)) { c.send({ t: 'answer', v: { s: 1 } }); setTimeout(() => c.send({ t: 'answer', v: { s: 1 + i % 5, over: true } }), 60); }
    if (r.type === 'chrono') c.send({ t: 'answer', v: r.target * 1000 + i * 10 });
  });
}

// Deux parties complètes en parallèle, pour voir passer tous les jeux
const GAMES = [
  { minis: ['kart', 'dino', 'fruit', 'rocket', 'stack', 'simon', 'mole', 'stroop', 'calc', 'reflex', 'tap', 'chrono'], cats: ['dessin', 'punch', 'mime', 'duo', 'flag', 'regle', 'faux'], types: ['draw', 'punch', 'mime', 'dilemma', 'curse'] },
  { minis: ['bomb', 'snake', 'brick', 'catch', 'drunk', 'jump', 'pairs', 'bouncer', 'hoops'], cats: ['bluff', 'imposteur', 'auteur', 'combien', 'defi', 'sept', 'insolite', 'faux'], types: ['bluff', 'spy', 'author', 'count', 'dare', 'seven', 'quiz'] },
];
async function fullGame(v) {
  const G = GAMES[v], port = (Number(process.argv[2]) || 4100) + 1 + v * 2; await boot(port, 30);
  const types = new Set();
  let screen; const tv = client(port, { t: 'tv', key: KEY }, (m, c) => {
    (screen ||= tvRace(c.send)).on(m);
    if (m.t === 'state' && m.round) types.add(m.round.type);
    if (m.t === 'state' && m.phase === 'play') assert(m.result === null, 'résultat divulgué');
  });
  await until(() => tv.last.welcome, 'accueil TV');
  const code = tv.last.welcome.code;
  const bots = Array.from({ length: 20 }, (_, i) => bot(i, { t: 'join', code, name: i < 2 ? 'Alex' : `J${i}`, look: { hat: i % 9, top: 99, junk: 'x' } }, port));
  await until(() => tv.last.state?.players.length === 20, '20 joueurs');
  assert.equal(new Set(tv.last.state.players.map(p => p.name)).size, 20, 'pseudos uniques');
  const extra = client(port, { t: 'join', code, name: 'Trop' });
  await until(() => extra.last.error, 'refus du 21e');
  const bad = client(port, { t: 'join', code: 'ZZZZ', name: 'X' });
  await until(() => bad.last.noroom, 'code inconnu');
  await until(() => bots[0].last.state, 'joueur 0');
  tv.send({ t: 'chef', id: bots[0].last.state.me.id });
  await until(() => tv.last.state.chef === bots[0].last.state.me.id, 'meneur désigné');
  bots[3].send({ t: 'start' }); bots[3].send({ t: 'settings', settings: { count: 3 } }); bots[4].ws.send('pas du json'); // sans effet
  bots[0].send({ t: 'settings', settings: { count: 40, minis: G.minis, cats: G.cats, spicy: 3, auto: true, drink: true } });
  tv.send({ t: 'custom', list: [{ type: 'quiz', q: 'Perso ?', choices: ['oui', 'non'], answer: 0 }, { type: 'quiz', q: 'Cassée' }] });
  await until(() => tv.last.state.customCount === 1 && tv.last.state.settings.spicy === 3, 'réglages du meneur');
  assert.equal(tv.last.state.settings.count, 40, 'seul le meneur règle');
  assert.equal(tv.last.state.players.find(p => p.id === bots[0].last.state.me.id).look.top, 0, 'tenue invalide nettoyée');
  tv.send({ t: 'start' });
  await until(() => tv.last.state.phase === 'end', 'fin de partie', 85000);
  const reveals = tv.all.filter(m => m.t === 'state' && m.phase === 'reveal' && m.result);
  assert.equal(new Set([...reveals, ...tv.all.filter(m => m.t === 'state' && m.round?.type === 'curse')].map(r => r.idx)).size, 40, '40 épreuves');
  assert(v || tv.all.some(m => m.t === 'state' && m.rule), 'règle maudite affichée');
  if (!v) { const art = t => reveals.filter(r => r.round.type === t).map(r => r.result); assert(art('draw').some(r => r.found.length > 5 && r.ink.length === 1), 'dessin deviné'); assert(art('mime').some(r => r.words.length === 3), 'mime'); assert(art('punch').every(r => r.lines.length >= 12 && r.lines.some(l => l.win)), 'punchlines'); assert(tv.all.some(m => m.t === 'ink') && tv.all.some(m => m.t === 'said' && m.ok), 'dessin en direct'); } else { const bombs = reveals.filter(r => r.round.type === 'bomb').map(r => r.result); assert(bombs.length && bombs.every(r => r.out.length === 3), 'trois explosions'); }
  const scored = reveals.find(r => r.round.type === (v ? 'hoops' : 'dino')).result.rows; assert.equal(scored.length, 20); assert(scored[0].label > scored.at(-1).label && scored[0].pts > scored.at(-1).pts, 'classement au score');
  assert(reveals.some(r => r.round.q === 'Perso ?'), 'question perso jouée');
  for (const t of [...G.minis, ...G.types]) assert(types.has(t), `mini-jeu ${t}`);
  if (!v) { const kart = reveals.find(r => r.round.type === 'kart').result.rows; const drivers = kart.filter(r => !r.bet); assert.equal(drivers.length, 4, 'quatre pilotes'); assert.equal(kart.length, 20, 'les autres ont parié'); assert(/^\d:\d\d,\d$/.test(drivers[0].label) && drivers[0].pts >= 1000, 'vainqueur des karts'); assert(screen.seen.pads > 20, 'manettes relayées'); assert(screen.seen.races.every(r => r.length === 4)); if (screen.seen.races.length > 1) assert.equal(new Set(screen.seen.races.slice(0, 2).flat().map(r => r.id)).size, 8, 'on change de pilotes'); assert(bots.some(b => b.all.some(m => m.t === 'dash' && m.d.item)), 'objets ramassés'); }
  const duels = reveals.filter(r => r.round.type === 'duel');
  assert.equal(new Set(duels.map(r => r.round.game)).size, 6, 'les 6 duels'); assert(duels.every(r => r.result.winner && r.result.rows.length >= 18 && r.result.right + r.result.wrong >= 16), 'paris ' + JSON.stringify(duels.map(r => [r.round.game, !!r.result.winner, r.result.rows.length, r.result.right + r.result.wrong])));
  const reflex = v ? null : reveals.find(r => r.round.type === 'reflex').result.rows;
  assert(v || reflex.find(r => r.early).pts === 0, 'faux départ à 0');
  assert(tv.last.state.players.every(p => p.score >= 0 && Number.isFinite(p.score)));
  assert(tv.last.state.players.every(p => p.sips <= 18) && tv.last.state.players.some(p => p.sips > 0), 'gorgées raisonnables');
  const bars = tv.all.filter(m => m.t === 'state' && m.bar).map(m => m.bar), steps = new Map(bars.map(b => [b.no, b]));
  assert([...steps.values()].some(b => b.step === 'wheels' && b.win && b.lose), 'deux roues'); assert([...steps.values()].some(b => b.step === 'choose'), 'quelqu’un choisit'); assert(v || [...steps.values()].some(b => b.title === 'La minorité boit' && b.ids.length && b.safe.length >= b.ids.length), 'la minorité boit');
  assert(v || reveals.some(r => r.round.pair && r.round.choices.every(c => c !== '?')), 'duo avec deux vrais noms');
  const ends = [...new Set(tv.all.filter(m => m.t === 'state' && m.finale).map(m => m.finale.step))]; await until(() => tv.last.state.finale.step === 'final', 'fin du final'); ends.push(...new Set(tv.all.filter(m => m.t === 'state' && m.finale).map(m => m.finale.step))); assert(['podium', 'shame', 'final'].every(x => ends.includes(x)), 'podium, honte, classement'); const lastOne = tv.last.state.players.find(p => p.id === tv.last.state.finale.last); assert.equal(lastOne.score, Math.min(...tv.last.state.players.map(p => p.score)), 'le dernier est bien le dernier');
  assert.equal(tv.last.state.hall.length, 20, 'classement général'); assert.equal(tv.last.state.hall[0].points, Math.max(...tv.last.state.players.map(p => p.score)));
  const sums = {}; for (const i of new Set(reveals.map(r => r.idx))) for (const row of reveals.find(r => r.idx === i).result.rows) sums[row.id] = (sums[row.id] || 0) + row.pts;
  // La roue du gagnant peut ajouter 300 points.
  const all = o => o.reduce((a, b) => a + b, 0); assert.equal(all(tv.last.state.players.map(p => p.score)), all(Object.values(sums)) + 300 * [...steps.values()].filter(b => b.win?.i === 7).length, 'total des scores');
  tv.send({ t: 'lobby' });
  await until(() => tv.last.state.phase === 'lobby', 'rejouer');
  assert(tv.last.state.players.every(p => p.score === 0 && p.sips === 0)); assert.equal(tv.last.state.hall.length, 20, 'le classement général reste');
  console.log(`OK partie complète n° ${v + 1} à 20 joueurs, 40 épreuves, duels compris`);
}

async function restartAndMidnight() {
  const port = (Number(process.argv[2]) || 4100) + 2; let srv = await boot(port, 10);
  const tv = client(port, { t: 'tv', key: KEY });
  await until(() => tv.last.welcome, 'accueil TV');
  const code = tv.last.welcome.code;
  const a = bot(1, { t: 'join', code, name: 'Ana' }, port); await until(() => a.last.state, 'Ana');
  const b = bot(2, { t: 'join', code, name: 'Bob' }, port); await until(() => b.last.state, 'Bob');
  tv.send({ t: 'chef', id: tv.last.state.players[0].id });
  a.send({ t: 'settings', settings: { count: 6, cats: ['insolite'], mix: 'questions', drink: false } }); a.send({ t: 'start' });
  await until(() => tv.last.state.phase === 'reveal', 'premier résultat');
  b.send({ t: 'next', seen: 'reveal0' }); await sleep(100);
  assert.equal(tv.last.state.phase, 'reveal', 'seul le chef avance');
  a.send({ t: 'next', seen: 'reveal0' }); tv.send({ t: 'next', seen: 'reveal0' });
  await until(() => tv.last.state.phase === 'scores', 'classement'); await sleep(100);
  assert.equal(tv.last.state.phase, 'scores', 'double appui sans effet');
  tv.send({ t: 'next', seen: 'scores0' }); await until(() => tv.last.state.phase === 'intro', 'épreuve 2');
  tv.send({ t: 'pause' }); await until(() => tv.last.state.paused, 'pause minuit');
  assert.equal(tv.last.state.idx, 0, 'épreuve annulée');
  tv.send({ t: 'party', year: 2027 }); await until(() => a.last.party?.year === 2027, 'bonne année');
  tv.send({ t: 'resume' }); await until(() => !tv.last.state.paused, 'reprise');
  const snapshot = tv.last.snapshot.data, score = tv.last.state.players[0].score;
  srv.kill(); await new Promise(r => srv.once('exit', r));
  srv = await boot(port, 10);
  const tv2 = client(port, { t: 'tv', key: KEY, code, snapshot });
  await until(() => tv2.last.state, 'TV restaurée');
  assert.equal(tv2.last.welcome.code, code); assert.equal(tv2.last.state.players[0].score, score);
  const a2 = bot(1, { t: 'join', code, token: a.last.joined.token }, port);
  await until(() => a2.last.state, 'Ana revient'); assert.equal(a2.last.state.me.name, 'Ana');
  tv2.send({ t: 'next', seen: 'scores0' }); await until(() => tv2.last.state.phase === 'reveal' && tv2.last.state.idx === 1, 'la partie continue');
  const thief = client(port, { t: 'tv', key: 'x'.repeat(32), code });
  await until(() => thief.last.welcome, 'autre TV'); assert.notEqual(thief.last.welcome.code, code, 'partie protégée');
  console.log('OK chef, minuit, redémarrage du serveur, reconnexion');
}

Promise.all([fullGame(0), fullGame(1), restartAndMidnight()])
  .catch(e => { console.error('ÉCHEC', e); process.exitCode = 1; })
  .finally(() => { servers.forEach(s => s.kill()); process.exit(); });
