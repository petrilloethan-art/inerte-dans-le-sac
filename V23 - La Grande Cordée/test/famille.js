// La Grande Cordée : aucune trace d'alcool, de sexe ou de l'autre version, dans les listes, les pages et tout ce que reçoivent la TV et les téléphones.
const { spawn } = require('child_process'), path = require('path'), assert = require('assert'), WebSocket = require('ws'), tvRace = require('./tvrace');
const port = (Number(process.argv[2]) || 4300) + 31, sleep = ms => new Promise(r => setTimeout(r, ms)), dir = path.join(__dirname, '..');
const NON = /gorg[ée]e|\b(tu|je) bois\b|\bboi(t|re|vent|ra|vez)\b|bi[èe]re|\bvins?\b|fendant|abricotine|williamine|g[ée]n[ée]pi|champagne|alcool|cul[ -]sec|vodka|tequila|whisky|\brhum\b|cocktail|\bshots?\b|\bivre|bourr[ée]|ap[ée]ro|pompette|trinqu|gueule de bois|\bcul\b|cucu|sexe|sexuel|sexy|(^|[ "])nue?s?[ ".,]|fesses?\b|strip|capote|string|soutien|coucher avec|\bau lit\b|\bex\b|tinder|red flag|piment[ée]e|coquin|caliente|inerte|tvinerte|🍺|🍻|🥂|🍾|🍷|🥴|🌶/i;
const clean = (v, where) => { const s = typeof v === 'string' ? v : JSON.stringify(v), m = s.match(NON); assert(!m, `${where} : « ${m?.[0]} » dans …${s.slice(Math.max(0, (m?.index || 0) - 60), (m?.index || 0) + 60)}…`); };

// ----- Les listes -----
const { famCats, banks } = require('../lib/content'); let total = 0; const seen = new Set();
for (const [id, c] of Object.entries(famCats)) for (const it of c.items) {
  total++; clean(it, id); const k = id + (it.q || it.word); assert(!seen.has(k), `en double : ${k}`); seen.add(k);
  if (it.type === 'quiz') { assert([1, 2, 3].includes(it.lv) && it.good && it.bad.length === 3 && new Set([it.good, ...it.bad]).size === 4, `quiz mal formé : ${it.q}`); assert([it.good, ...it.bad].every(x => x.length <= 80) && it.q.length <= 200); }
  if (it.type === 'estimate') assert(Number.isFinite(it.answer) && it.answer > 0, `estimation sans nombre : ${it.q}`);
  if (it.type === 'bluff') assert(it.answer && it.decoys.length === 2, `bluff mal formé : ${it.q}`); if (it.type === 'spy') assert(it.word && it.odd && it.word !== it.odd);
}
clean(banks.famille.gages, 'gages'); assert(banks.famille.gages.length >= 8);
for (const lv of [1, 2, 3]) { const q = banks.famille.draw(40, ['suisse', 'sport'], lv, new Set()); assert(q.length >= 10, `assez de quiz de niveau ${lv}`); }

const start = (p, env = {}) => { const s = spawn(process.execPath, [path.join(dir, 'server.js')], { env: { ...process.env, PORT: p, SPEED: 20, ...env } }); s.err = ''; s.stderr.on('data', d => { s.err += d; }); return new Promise(r => s.stdout.once('data', () => r(s))); };
(async () => {
  const [srv, lone] = await Promise.all([start(port), start(port + 1, { SITE: 'famille' })]), get = async (u, p = port) => { const r = await fetch(`http://localhost:${p}${u}`); return { code: r.status, text: await r.text() }; };
  try {
    // ----- Les pages -----
    for (const u of ['/', '/tv', '/jouer', '/musiques']) { const r = await get(u); assert.equal(r.code, 200); assert(r.text.includes('La Grande Cordée'), u); clean(r.text.replace(/<script>\s*const M = [\s\S]*$/, ''), u); assert(!r.text.includes("{{") && !/"soir"/.test(r.text)); }
    const s = await get('/tvinerte'); assert.equal(s.code, 200); assert(s.text.includes('#inertedanslesac') && s.text.includes('"soir":true'));
    for (const u of ['/tvinerte', '/logo.svg', '/tv.html']) assert.equal((await get(u, port + 1)).code, 404, `${u} n'existe pas sur le nouveau site`);
    assert.equal((await get('/tv', port + 1)).code, 200);
    // ----- Une vraie soirée avec cinq faux joueurs, toutes les catégories -----
    let n = 0, last = null, code = null, saved = null; const types = new Set(), screens = [];
    const tv = (hello, p = port) => { const ws = new WebSocket(`ws://localhost:${p}`), c = { all: [], send: m => ws.send(JSON.stringify(m)), ws }; ws.on('open', () => c.send(hello)); ws.on('message', d => { const m = JSON.parse(d); c.all.push(m); c.on?.(m, String(d)); }); screens.push(ws); return c; };
    const wait = async (f, what, ms = 55000) => { const end = Date.now() + ms; while (!f()) { assert(!srv.err, srv.err); assert(Date.now() < end, 'délai : ' + what()); await sleep(15); } };
    const home = tv({ t: 'tv', key: 'f'.repeat(32) }); let race; home.on = (m, raw) => { n++; clean(raw, `message ${m.t}`); (race ||= tvRace(home.send)).on(m); if (m.t === 'welcome') code = m.code; if (m.t === 'snapshot') saved = m.data; if (m.t === 'state') { last = m; if (m.round) types.add(m.round.type); assert(m.phase !== 'drinks', 'personne ne boit'); assert.equal(m.settings.drink, false); } };
    await wait(() => code, () => 'accueil');
    const names = ['Anne', 'Marc', 'Rose', 'Paul', 'Luc'], phones = names.map(name => { const c = tv({ t: 'join', code, name, soir: false, look: { held: 10 } }); c.on = (m, raw) => { n++; clean(raw, `téléphone, ${m.t}`);
      if (m.t !== 'state' || m.phase !== 'play' || m.me.done) return; const k = [m.idx, m.st?.stage, m.st?.n, m.st?.holder].join(); if (c.k === k) return; c.k = k; const st = m.st?.stage, mine = m.st?.hero?.id === m.me.id, say = v => setTimeout(() => c.ws.readyState === 1 && c.send({ t: 'answer', v }), 40);
      if (!st) return ['quiz', 'estimate'].includes(m.round.type) ? say(1) : undefined; say(st === 'write' ? `Réponse de ${name}` : st === 'word' ? 0 : ['ready', 'read', 'talk', 'act', 'do', 'judge'].includes(st) ? 1 : m.options?.length ? m.options.at(-1).id : 0); }; return c; });
    await wait(() => last?.players?.length === 5, () => 'cinq joueurs'); assert(last.players.every(p => p.look.held === 0), 'aucun verre en main');
    home.send({ t: 'settings', settings: { mix: 'questions', cats: banks.famille.catalog.map(c => c.id), count: 27, auto: true, drink: true, spicy: 4 } });
    await sleep(100); assert.equal(last.settings.spicy, 0, 'pas de niveau 4'); home.send({ t: 'quick', game: 'hot2' }); home.send({ t: 'quick', game: 'cat/jamais' }); await sleep(100); assert.equal(last.phase, 'lobby', 'les jeux de l’autre version sont refusés');
    home.send({ t: 'start' }); await wait(() => last.finale?.step === 'final', () => `épreuve ${last.idx + 1}/${last.total} ${last.phase} ${last.round?.type} ${last.st?.stage}`);
    for (const t of ['quiz', 'estimate', 'bluff', 'draw', 'mime', 'punch', 'spy', 'seven']) assert(types.has(t), `épreuve jouée : ${t}`);
    // ----- Jamais d'une version à l'autre -----
    assert.equal(saved.soir, false); const other = tv({ t: 'tv', soir: true, key: 'f'.repeat(32), code, snapshot: saved }); await wait(() => other.all.some(m => m.t === 'welcome'), () => 'autre version'); assert.notEqual(other.all.find(m => m.t === 'welcome').code, code, 'la partie famille ne s’ouvre pas dans l’autre version');
    const sc = other.all.find(m => m.t === 'welcome').code, lost = tv({ t: 'join', code: sc, name: 'Égaré', soir: false }); await wait(() => lost.all.length, () => 'égaré'); assert.equal(lost.all[0].t, 'ailleurs'); assert((await get('/jouer?c=' + sc)).text.includes('#inertedanslesac')); assert(!(await get('/jouer?c=' + code)).text.includes('#inerte'));
    const shut = tv({ t: 'tv', soir: true, key: 'g'.repeat(32) }, port + 1); await sleep(400); assert(!shut.all.length, 'le nouveau site refuse l’autre version');
    screens.forEach(w => w.close()); console.log(`OK version famille : ${total} cartes, ${n} messages vérifiés, épreuves ${[...types].join(' ')}`);
  } finally { srv.kill(); lone.kill(); }
})().then(() => process.exit(0), e => { console.error(e); process.exit(1); });
