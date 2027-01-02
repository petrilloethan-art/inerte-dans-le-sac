// Les gobelets du perdant et le cadeau du gagnant (version soirée) : secret, choix validés, hasard, pause, départ, réglage « Roues ».
const { spawn } = require('child_process'), path = require('path'), assert = require('assert'), WebSocket = require('ws');
const { methods, WHEELS } = require('../lib/party');
const port = (Number(process.argv[2]) || 4700) + 7, sleep = ms => new Promise(r => setTimeout(r, ms));
const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], { env: { ...process.env, PORT: port, SPEED: 10 } });
let crash = ''; srv.stderr.on('data', d => { crash += d; });
const client = (hello, see) => { const ws = new WebSocket(`ws://localhost:${port}`), c = { last: {}, all: [], send: m => ws.send(JSON.stringify(m)), close: () => ws.close() }; ws.on('open', () => c.send(hello)); ws.on('message', d => { const m = JSON.parse(d); c.last[m.t] = m; if (m.t === 'state') c.all.push(m); see?.(m, c); }); return c; };
const until = async (f, what, ms = 20000) => { const end = Date.now() + ms; while (!f()) { if (crash) throw new Error(crash); if (Date.now() > end) throw new Error('Délai dépassé : ' + what); await sleep(4); } };
const offers = t => /^Offre|^Tournée/.test(t), after = b => { const l = [...b.cups]; for (const [x, y] of b.swaps) [l[x], l[y]] = [l[y], l[x]]; return l; };

// Une partie de « Réflexe » à trois : le premier gagne, les deux autres ne répondent pas et perdent.
async function room(settings = {}, soir = true) {
  const tv = client({ t: 'tv', soir, key: Math.random().toString(36).repeat(4).slice(0, 32) }); await until(() => tv.last.welcome, 'TV');
  const ps = []; for (let i = 0; i < 3; i++) { ps.push(client({ t: 'join', code: tv.last.welcome.code, name: 'Ami' + i }, (m, c) => { if (!i && m.t === 'state' && m.phase === 'play' && m.go && !m.me.done) c.send({ t: 'answer', v: 200 }); })); await until(() => ps[i].last.state, 'joueur'); }
  const S = () => tv.last.state, r = { tv, ps, S, id: i => ps[i].last.state.me.id, next: () => tv.send({ t: 'next', seen: S().seen }), stage: async (step, stage) => { await until(() => S().bar?.step === step && (!stage || S().bar.stage === stage), `${step} ${stage}`); await sleep(15); }, close: () => [tv, ...ps].forEach(c => c.close()) };
  tv.send({ t: 'settings', settings: { drink: true, ...settings } }); tv.send({ t: 'quick', game: 'reflex' });
  await until(() => S().phase === 'reveal', 'résultat'); r.next(); await until(() => S().phase !== 'reveal', 'suite'); return r;
}
// Tout ce qu'un téléphone a reçu : jamais le contenu ni les échanges
const secret = r => r.ps.forEach(p => { const l = p.all.filter(m => m.bar?.step === 'cups'); assert(l.length > 1, 'étape reçue'); for (const m of l) for (const k of ['cups', 'swaps', 'end', 'picks']) assert(!(k in m.bar), `« ${k} » envoyé à un téléphone`); });

const tests = {
  async choix() {
    const r = await room(), { ps, S } = r; await r.stage('cups', 'mix'); const b = S().bar;
    assert.deepEqual(new Set(b.ids), new Set([r.id(1), r.id(2)]), 'les deux perdants'); assert.equal(b.cups.length, 3); assert(b.cups.includes(0) && b.cups.includes(1) && (b.cups.includes(3) || b.cups.includes('sec'))); assert.equal(b.swaps.length, 6); assert(b.swaps.every((s, i) => !i || s[3] < b.swaps[i - 1][3]), 'de plus en plus vite');
    ps[1].send({ t: 'cups', v: 0 }); await sleep(20); assert.deepEqual(S().bar.picks, {}, 'refusé pendant le mélange');
    await r.stage('cups', 'pick'); ps[0].send({ t: 'cups', v: 0 }); ps[1].send({ t: 'gift', v: 0 }); for (const v of [-1, 3, 1.5, '1', null, [1]]) ps[1].send({ t: 'cups', v }); await sleep(30); assert.deepEqual(S().bar.picks, {}, 'refusé : pas perdant, mauvaise étape ou mauvaise valeur');
    const end = after(b), v1 = end.findIndex(n => n && n !== 1), v2 = end.indexOf(0);
    ps[1].send({ t: 'cups', v: v1 }); await until(() => r.id(1) in S().bar.picks, 'tête en direct'); assert.equal(S().bar.stage, 'pick', 'on attend l’autre'); await until(() => ps[1].last.state.bar.mine === v1, 'choix confirmé');
    ps[1].send({ t: 'cups', v: v2 }); await sleep(20); assert.equal(S().bar.picks[r.id(1)], v1, 'un seul choix');
    ps[2].send({ t: 'cups', v: v2 }); await r.stage('cups', 'show'); assert.deepEqual(S().bar.end, end, 'contenu après les échanges'); secret(r);
    await r.stage('pour'); assert.deepEqual(S().bar.ids, [r.id(1)], 'le sauvé ne boit pas'); assert.equal(S().bar.n, end[v1]); assert.equal(S().players.find(p => p.id === r.id(1)).sips, end[v1] === 'sec' ? 4 : 3); assert.equal(S().players.find(p => p.id === r.id(2)).sips, 0);
    // Le gagnant choisit son cadeau, puis à qui
    await r.stage('gift', 'pick'); const g = S().bar; assert.equal(g.id, r.id(0)); assert.equal(new Set(g.gifts).size, 3); assert(g.gifts.filter(offers).length >= 2);
    ps[1].send({ t: 'gift', v: 0 }); ps[0].send({ t: 'gift', v: 7 }); ps[0].send({ t: 'cups', v: 1 }); await sleep(20); assert.equal(S().bar.stage, 'pick', 'cadeau : choix refusés');
    const v = g.gifts.findIndex(t => t !== 'Tournée générale' && offers(t)); ps[0].send({ t: 'gift', v }); await r.stage('gift', 'show'); assert.equal(S().bar.picked, v); ps[0].send({ t: 'gift', v: (v + 1) % 3 }); await sleep(10);
    await r.stage('choose'); assert.equal(S().bar.id, r.id(0)); ps[0].send({ t: 'someone', id: r.id(2) }); await until(() => S().bar?.step === 'pour' && S().bar.by === r.id(0), 'cadeau bu'); assert.deepEqual(S().bar.ids, [r.id(2)]); assert((g.gifts[v].includes('cul sec') ? 'sec' : +g.gifts[v].match(/\d/)[0]) === S().bar.n); r.close();
  },
  async silence() {
    const r = await room(), { S } = r; await r.stage('cups', 'show'); const b = S().bar; assert(b.ids.every(id => [0, 1, 2].includes(b.picks[id])), 'au hasard'); assert.deepEqual(b.end, after(b));
    await r.stage('gift', 'show'); assert([0, 1, 2].includes(S().bar.picked)); await until(() => S().phase === 'end', 'tout avance seul'); secret(r);
    const nos = r.tv.all.filter(m => m.bar?.step === 'cups' || m.bar?.step === 'gift').map(m => `${m.bar.step} ${m.bar.stage} ${m.bar.no}`); assert.equal(new Set(nos).size, 5, 'chaque étape une seule fois'); r.close();
  },
  async pause() {
    const r = await room(), { tv, ps, S } = r; await r.stage('cups', 'mix'); const content = S().bar.cups; tv.send({ t: 'pause' }); await until(() => S().paused, 'pause'); await sleep(1100); assert.equal(S().bar.stage, 'mix', 'rien n’avance');
    tv.send({ t: 'resume' }); await until(() => !S().paused, 'reprise'); assert(S().elapsed < 200, 'le mélange recommence'); assert.deepEqual(S().bar.cups, content);
    await r.stage('cups', 'pick'); ps[1].send({ t: 'cups', v: 2 }); await until(() => r.id(1) in S().bar.picks, 'choix'); tv.send({ t: 'pause' }); await until(() => S().paused, 'pause'); ps[2].send({ t: 'cups', v: 1 }); await sleep(900); assert.deepEqual(S().bar.picks, { [r.id(1)]: 2 }, 'refusé en pause');
    tv.send({ t: 'resume' }); await until(() => !S().paused, 'reprise'); assert.equal(S().bar.stage, 'pick'); ps[2].close(); await until(() => S().players.some(p => !p.online), 'téléphone coupé'); assert.equal(S().bar.stage, 'pick', 'on lui laisse le temps de revenir');
    tv.send({ t: 'kick', id: S().bar.ids.find(id => id !== r.id(1)) }); await r.stage('cups', 'show'); assert.deepEqual(S().bar.ids, [r.id(1)], 'retiré : on enchaîne');
    await r.stage('gift', 'pick'); const seen = S().seen; tv.send({ t: 'next', seen }); tv.send({ t: 'next', seen }); await r.stage('gift', 'show'); assert([0, 1, 2].includes(S().bar.picked), '« Suite » choisit au hasard, une seule fois'); r.close();
  },
  async suite() {
    const r = await room(), { tv, ps, S } = r; await r.stage('cups', 'mix'); const b = S().bar, seen = S().seen; tv.send({ t: 'next', seen }); tv.send({ t: 'next', seen });
    await until(() => S().bar.stage === 'pick', 'choix ouvert'); r.next(); await sleep(30); assert.equal(S().bar.stage, 'pick', 'double appui avec le « seen » à jour : le choix reste ouvert');
    assert.deepEqual(S().bar.picks, {}, '« Suite » pendant le mélange laisse choisir'); tv.send({ t: 'next', seen }); await sleep(30); assert.equal(S().bar.stage, 'pick', 'double appui : le choix reste ouvert'); assert.deepEqual([S().bar.cups, S().bar.swaps], [b.cups, b.swaps], 'mêmes échanges');
    ps[1].send({ t: 'cups', v: 1 }); await until(() => r.id(1) in S().bar.picks, 'choix'); assert.equal(S().bar.stage, 'pick'); await sleep(80); const t = Date.now(); r.next(); await r.stage('cups', 'show'); assert(Date.now() - t < 400, '« Suite » ferme le choix, pas la fin du temps'); assert.equal(S().bar.picks[r.id(1)], 1, 'choix gardé'); assert([0, 1, 2].includes(S().bar.picks[r.id(2)]), '« Suite » pendant le choix : au hasard'); assert.deepEqual(S().bar.end, after(b)); secret(r); r.close();
  },
  async roues() {
    const r = await room({ fate: 'wheels' }), b = r.S().bar; assert.equal(b.step, 'wheels'); assert(b.lose && b.win); assert.equal(r.S().settings.fate, 'wheels'); r.tv.send({ t: 'settings', settings: { fate: 'nimporte' } }); await sleep(30); assert.equal(r.S().settings.fate, 'wheels');
    await until(() => r.S().phase === 'end', 'fin'); assert(!r.tv.all.some(m => ['cups', 'gift'].includes(m.bar?.step))); r.close();
  },
  async famille() {
    const r = await room({ fate: 'cups' }, false); await until(() => r.S().phase === 'end', 'fin'); await sleep(30); assert(!r.tv.all.some(m => m.phase === 'drinks' || m.bar)); for (const c of [r.tv, ...r.ps]) assert(!/"fate"|gobelet|"cups"/i.test(JSON.stringify([c.all, c.last])), 'rien dans la version famille'); r.close();
  },
};
// Mille tirages sans serveur : le cul sec et les trois cadeaux
function draws() {
  const players = ['a', 'b', 'c'].map(id => ({ id, ws: {} })), r = Object.assign({ players, barN: 0, steps: [], setPhase() {}, push() {} }, methods); let sec = 0; const seen = new Set();
  for (let i = 0; i < 1000; i++) {
    r.cups(['a']); sec += r.bar.cups.includes('sec'); r.cups(['a', 'b', 'c']); assert(!r.bar.cups.includes('sec'), 'pas de cul sec à trois'); players[1].sec = true; r.cups(['a', 'b']); assert(!r.bar.cups.includes('sec'), 'un seul cul sec par joueur'); players[1].sec = false;
    r.gift('a'); const g = r.bar.gifts; assert.equal(new Set(g).size, 3, 'cadeaux différents'); assert(g.every(t => WHEELS.win.includes(t)) && g.filter(offers).length >= 2, 'au moins deux offrent'); g.forEach(t => seen.add(t));
  }
  assert(sec > 100 && sec < 500, 'cul sec parfois'); assert.equal(seen.size, 7, 'tous les cadeaux sortent');
}
(async () => { draws(); await new Promise(r => srv.stdout.once('data', r)); await Promise.all(Object.values(tests).map(f => f())); assert(!crash, crash); console.log('OK gobelets :', ['tirages', ...Object.keys(tests)].join(', ')); })()
  .catch(e => { console.error('ÉCHEC', e.stack); process.exitCode = 1; }).finally(() => { srv.kill(); process.exit(); });
