// Une personne seule joue des parties complètes contre des robots, en mode à boire. Vérifie aussi que sans question choisie, il n'y en a aucune.
const { spawn } = require('child_process'), path = require('path'), assert = require('assert'), WebSocket = require('ws'), tvRace = require('./tvrace');
const port = (Number(process.argv[2]) || 4300) + 7, sleep = ms => new Promise(r => setTimeout(r, ms));
const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], { env: { ...process.env, PORT: port, SPEED: 30 } });
let crash = ''; srv.stderr.on('data', d => { crash += d; });
const client = (hello, see) => { const ws = new WebSocket(`ws://localhost:${port}`), c = { last: {}, send: m => ws.send(JSON.stringify(m)), close: () => ws.close() }; ws.on('open', () => c.send(hello)); ws.on('message', d => { const m = JSON.parse(d); c.last[m.t] = m; if (m.t === 'state') { see?.(m, c); } if (hello.t === 'tv') (c.screen ||= tvRace(c.send)).on(m); }); return c; };
const until = async (f, what, ms = 60000) => { const end = Date.now() + ms; while (!f()) { if (crash) throw new Error(crash); if (Date.now() > end) throw new Error('Délai dépassé : ' + (typeof what === 'function' ? what() : what)); await sleep(10); } };
const QUESTIONS = ['vote', 'never', 'dilemma', 'quiz', 'count', 'author', 'bluff', 'dare', 'seven', 'curse', 'spy', 'draw', 'mime', 'punch'];
const doses = new Set(), night = async (name, settings) => {
  const types = new Map(), sips = new Set(); let chosen = 0, answered = 0, final = null;
  const tv = client({ t: 'tv', soir: true, key: name.repeat(32).slice(0, 32) }, m => {
    if (m.round) { const e = types.get(m.idx) || { type: m.round.type }; types.set(m.idx, e); if (m.phase === 'reveal') e.rows = m.result.rows; }
    if (m.phase === 'drinks' && m.bar.step === 'pour') { const { n, text, ids } = m.bar; assert([0, 1, 2, 3, 'sec'].includes(n), `nombre de gorgées impossible : ${n}`); if (n && ids.length) { assert(text.includes(n === 'sec' ? 'cul sec' : `${n} gorgée`), `${n} mais « ${text} »`); doses.add(n); } }
    if (m.phase === 'drinks') { if (m.bar.step === 'pour' && m.bar.n) m.bar.ids.forEach(id => sips.add(m.players.find(p => p.id === id)?.bot ? 'robot' : 'moi')); if (m.bar.step === 'choose') chosen++; }
    if (m.phase === 'end') final = m;
  });
  await until(() => tv.last.welcome, 'TV'); const code = tv.last.welcome.code;
  const me = client({ t: 'join', code, name: 'Solo' }, (m, c) => {
    if (m.phase === 'drinks' && m.bar.stage === 'pick' && (m.bar.id === m.me.id || m.bar.ids?.includes(m.me.id))) c.send({ t: m.bar.step, v: 1 });
    if (m.phase === 'drinks' && m.options) c.send({ t: 'someone', id: m.options[0].id });
    if (m.phase === 'play' && !m.me.done && ['quiz', 'never', 'dilemma'].includes(m.round.type)) { answered++; c.send({ t: 'answer', v: 0 }); }
    if (m.phase === 'play' && m.st && !m.me.done) { const s = m.st.stage; c.send({ t: 'answer', v: s === 'write' ? 'Ma réponse à moi' : s === 'count' ? { y: 1, n: 2 } : s === 'choose' ? 'truth' : ['ready', 'read'].includes(s) ? 1 : m.options?.length ? m.options.at(-1).id : 0 }); }
  });
  await until(() => me.last.state, 'joueur');
  if (settings) me.send({ t: 'settings', settings });
  me.send({ t: 'start' }); await until(() => tv.last.state.phase !== 'lobby', name + ' : départ'); assert.equal(me.last.error, undefined);
  const n = tv.last.state.players.length; if (!settings?.auto) me.send({ t: 'settings', settings: { auto: true } });
  await until(() => final?.finale?.step === 'final', () => `${name} : épreuve ${tv.last.state.idx + 1} sur ${tv.last.state.total}, ${tv.last.state.phase} ${tv.last.state.round?.type || ''} ${tv.last.state.st?.stage || ''}`);
  const l = [...types.values()]; assert.equal(l.length, final.total, 'toutes les épreuves ont eu lieu'); assert.equal(final.hall.length, 0, 'classement de la soirée intact');
  for (const e of l) if (e.type !== 'curse') assert(e.rows?.length >= Math.min(n, 2), `${e.type} : les robots ont répondu`);
  me.send({ t: 'lobby' }); await until(() => tv.last.state.phase === 'lobby', 'salon'); assert.equal(tv.last.state.players.length, 1, 'les robots partent à la fin');
  tv.close(); me.close(); return { l: l.map(e => e.type), n, sips, chosen, answered };
};
(async () => {
  await new Promise(r => srv.stdout.once('data', r));
  const Q = ['punch', 'probable', 'duo', 'jamais', 'dilemme', 'flag', 'defi', 'bluff', 'auteur', 'combien', 'sept', 'insolite'], no = { duels: [], minis: [] };
  const [d, q, h, m, z] = await Promise.all([
    night('defaut'), night('questions', { mix: 'questions', cats: Q, count: 24, auto: true, bots: 5 }), night('piment', { mix: 'questions', cats: [], spicy: 3, count: 12, auto: true, bots: 9, level: 2 }),
    night('melange', { cats: [...Q, 'dessin', 'mime', 'imposteur', 'regle'], count: 21, auto: true, bots: 4, level: 0 }), night('sobre', { cats: [], count: 6, minis: ['reflex', 'sumo', 'tap'], duels: [], auto: true, drink: false, bots: 3 })]);
  assert(!d.l.some(t => QUESTIONS.includes(t)), 'par défaut, aucune question'); assert.equal(d.n, 6, 'cinq robots par défaut');
  assert(q.l.every(t => QUESTIONS.includes(t))); assert(new Set(q.l).size >= 9, 'questions variées'); assert(!m.l.some(t => ['draw', 'mime', 'spy', 'curse'].includes(t)), 'pas d’épreuve entre humains');
  assert(q.sips.has('robot') && q.sips.has('moi'), 'tout le monde boit'); assert.equal(z.sips.size, 0, 'sans alcool : personne ne boit'); assert(d.chosen + m.chosen + q.chosen > 0, 'la roue fait choisir'); assert.equal(h.n, 10); assert(!z.l.some(t => QUESTIONS.includes(t)));
  assert(doses.size >= 2 && [...doses].every(n => n === 'sec' || n <= 3), 'doses variées');
  console.log('OK soirées contre des robots :', [d, q, h, m, z].map(r => r.l.length + ' épreuves').join(', '), '· types :', [...new Set([...q.l, ...m.l, ...d.l])].join(' '));
})().catch(e => { console.error('ÉCHEC', e.message); process.exitCode = 1; }).finally(() => { srv.kill(); process.exit(); });
