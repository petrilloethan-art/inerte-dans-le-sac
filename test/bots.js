// Ajoute de faux joueurs à une partie : node test/bots.js CODE [nombre] [adresse]
const WebSocket = require('ws');
const [code, n = 8, url = 'ws://localhost:3000'] = process.argv.slice(2);
const names = ['Léa', 'Hugo', 'Maximilien-Jo', 'Zoé', 'Nadia', 'Tom', 'Inès', 'Karim', 'Jules', 'Emma', 'Sacha', 'Lina', 'Noé', 'Alice', 'Yanis', 'Rose', 'Paul', 'Mila', 'Théo'];
const lies = ['des chaussettes sales', 'un vieux moine', 'un fromage qui parle', 'la reine d’Angleterre', 'un parapluie', 'du beurre salé', 'des pigeons ivres', 'trois canards', 'un tracteur rose'];
const pickOne = a => a[Math.floor(Math.random() * a.length)];
function stage({ st, me, round, options }) {
  const mine = st.hero?.id === me.id;
  return { count: () => ({ y: Math.round(Math.random()), n: Math.floor(Math.random() * (me.of + 1)) }), write: () => pickOne(lies), pick: () => round.type === 'bluff' ? pickOne(st.opts.map((_, i) => i).filter(i => i !== st.mine)) : pickOne(options).id,
    talk: () => 1, read: () => 1, vote: () => pickOne(options).id, choose: () => (mine ? pickOne(['truth', 'action', 'action', 'pass']) : undefined), ready: () => (mine ? 1 : undefined), do: () => (mine ? undefined : Math.round(Math.random())), judge: () => (mine ? undefined : 1) }[st.stage]?.();
}
for (let i = 0; i < Math.min(19, n); i++) {
  const ws = new WebSocket(url); let seen = '', taps = null, chosen = 0;
  // Épreuves créatives : gribouille, écrit, mime, vote et se passe la bombe
  const creative = m => {
    const { st } = m, mine = st.hero?.id === m.me.id, send = o => ws.readyState === 1 && ws.send(JSON.stringify(o));
    if (st.stage === 'word') { if (mine) answer(Math.floor(Math.random() * 3), 2500); return true; }
    if (st.stage === 'paint') {
      clearInterval(taps); if (mine) { let a = 0, x = 500, y = 500; taps = setInterval(() => { const s = [Math.floor(a / 25) % 9, 12, x, y]; for (let q = 0; q < 6; q++) { a++; x = 500 + Math.cos(a / 6) * (120 + a); y = 480 + Math.sin(a / 6) * (90 + a * 0.8); if (a > 320) a = 0; s.push(Math.round(x), Math.round(y)); } send({ t: 'ink', s }); }, 90); }
      else taps = setInterval(() => { if (Math.random() < 0.25) answer(pickOne(['une licorne', 'un kebab', 'une patate', 'le Cervin', 'aucune idée', 'une vache', 'un parapluie']), 0); }, 1500); return true;
    }
    if (st.stage === 'pairWrite') { answer(pickOne([['blonde', 'brune'], ['riche et chiante', 'drôle et fauchée'], ['à Zermatt', 'à Verbier'], ['muette', 'sourde'], ['ta prof de sport', 'ta boulangère'], ['plus jamais de fromage', 'plus jamais de bière'], ['avec un tracteur', 'sans permis']]), 2000 + Math.random() * 6000); return true; }
    if (st.stage === 'pairVote') { answer({ n: st.n, choice: Math.round(Math.random()) }, 800 + Math.random() * 4000); return true; }
    if (st.stage === 'pairResult') return true;
    if (st.stage === 'act') { if (mine) answer(Math.random() < 0.7 ? 1 : 0, 3500 + Math.random() * 3000); return true; }
    if (st.stage === 'versus') { if (st.mine < 0) answer(Math.floor(Math.random() * st.duel.length), 2000 + Math.random() * 5000); return true; }
    if (st.stage === 'hot') { if (st.holder === m.me.id && m.options?.length) answer(pickOne(m.options).id, 1400 + Math.random() * 2000); return true; }
    return ['clash', 'boom'].includes(st.stage) || (st.stage === 'ready' && m.round.type === 'mime' && (mine && answer(1, 2000), true)) || (st.stage === 'write' && m.round.type === 'punch' && (answer(pickOne(['j’ai vomi dans son sac', 'ton haleine', 'un kebab froid et des regrets', 'demande à ma mère', 'il manquait un doigt', 'la honte, mais avec du fromage', 'mon foie a démissionné', 'trois Jägerbombs et un slip', 'le wifi était meilleur que lui']) + (i || ''), 2000 + Math.random() * 9000), true));
  };
  const answer = (v, ms) => setTimeout(() => ws.readyState === 1 && ws.send(JSON.stringify({ t: 'answer', v })), ms);
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', code, name: names[i], look: { ride: i % 5, rideC: i * 3 % 10, wheels: i * 2 % 5, held: i % 11, hat: i * 5 % 9, hatC: i % 10, glasses: i * 7 % 6, glassesC: i * 3 % 10, top: i % 7, topC: i * 3 % 10, pants: i % 6, pantsC: (i * 7 + 5) % 10, shoes: i % 5, shoesC: i * 9 % 10, hair: i * 4 % 7, hairC: i % 8, face: i % 5, skin: i * 5 % 6 } })));
  ws.on('message', d => {
    const m = JSON.parse(d);
    if (m.t === 'dash' && m.d.fan && m.d.trap && !m.d.end) { const l = m.d.order.filter(k => !m.d.out.includes(k) && !m.d.safe.includes(k)); if (l.length) answer({ throw: pickOne(l) }, 600 + Math.random() * 1800); return; } // spectateur d'une course
    if (m.t !== 'state') return;
    if (m.phase === 'drinks' && m.bar?.step === 'choose' && m.options && m.bar.no !== chosen) { chosen = m.bar.no; setTimeout(() => ws.send(JSON.stringify({ t: 'someone', id: m.options[Math.floor(Math.random() * m.options.length)].id })), 2500 + Math.random() * 2500); }
    if (m.phase === 'drinks' && m.bar?.stage === 'pick' && (m.bar.id === m.me.id || m.bar.ids?.includes(m.me.id)) && m.bar.no !== chosen) { const { step, no } = m.bar; chosen = no; setTimeout(() => ws.readyState === 1 && ws.send(JSON.stringify({ t: step, v: Math.floor(Math.random() * 3) })), 1000 + Math.random() * 4000); }
    if (m.phase === 'bet' && m.grid && !m.racing && m.bet === null) setTimeout(() => ws.send(JSON.stringify({ t: 'bet', v: Math.floor(Math.random() * m.grid.length) })), 1000 + Math.random() * 4000);
    if (m.phase === 'bet' && m.duel && m.duel.side < 0 && m.duel.bet === null) setTimeout(() => ws.send(JSON.stringify({ t: 'bet', v: Math.random() < 0.6 ? 0 : 1 })), 1000 + Math.random() * 5000);
    if (m.phase === 'play' && m.duel) {
      const { side, d } = m.duel, k = d.stage + d.n; if (side < 0 || k === seen) return; seen = k; clearInterval(taps);
      if (d.stage === 'pick') answer(Math.floor(Math.random() * 3), 1000 + Math.random() * 2500);
      if (d.stage === 'go') { const v = 230 + Math.random() * 250; answer(v, v); }
      if (d.stage === 'live') { let c = 0; taps = setInterval(() => answer(m.round.game === 'pong' ? Math.random() : c += Math.floor(Math.random() * 3), 0), m.round.game === 'pong' ? 500 : 150); }
      return;
    }
    // Aux karts, le faux joueur garde le milieu de la route grâce à l'aide à la conduite, avec quelques coups de volant.
    if (m.phase === 'play' && m.round.type === 'kart') { if (m.racing && seen !== 'kart') { seen = 'kart'; clearInterval(taps); taps = setInterval(() => { answer({ d: [-1, 0, 0, 0, 1][Math.floor(Math.random() * 5)] }, 0); if (Math.random() < 0.15) answer(Math.random() < 0.3 ? { back: true } : { item: true }, 0); if (Math.random() < 0.3) answer({ slide: Math.random() < 0.5 }, 0); }, 250); } return; }
    // Arènes : il court un peu partout et appuie au hasard.
    if (m.phase === 'play' && m.grid) { if (m.racing && seen !== 'arene') { seen = 'arene'; clearInterval(taps); taps = setInterval(() => { const a = Math.random() * 6.3; answer({ x: Math.cos(a), y: Math.sin(a), b: Math.random() < 0.5, c: Math.random() < 0.2, e: Math.random() < 0.2 }, 0); }, 450); } return; }
    if (m.phase !== 'play') { clearInterval(taps); seen = ''; return; }
    const k = [m.idx, m.go, m.st?.stage, m.st?.n, m.st?.holder, m.st?.i].join('|'); if (k === seen) return; seen = k;
    const r = m.round, late = 1500 + Math.random() * 6000;
    if (m.st && creative(m)) return;
    if (m.st) { const v = stage(m); if (v !== undefined && !m.me.done) answer(v, late); return; }
    if (r.type === 'quiz') answer(Math.floor(Math.random() * r.choices.length), late);
    if (r.type === 'never' || r.type === 'dilemma') answer(Math.random() < 0.1 ? 'pass' : Math.round(Math.random()), late);
    if (r.type === 'vote') answer(m.options[Math.floor(Math.random() * m.options.length)].id, late);
    if (r.type === 'estimate') answer(Math.round(Math.random() * 2000), late);
    if (Number.isInteger(r.seed)) { let c = 0; const speed = Math.random() * 2; clearInterval(taps); taps = setInterval(() => { c += Math.floor(Math.random() * speed * 1.6); const over = Math.random() < 0.03; answer({ s: c, over }, 0); if (over) clearInterval(taps); }, 500); }
    if (r.type === 'chrono') { const v = r.target * 1000 + Math.random() * 3000 - 1500; answer(v, v); }
    if (r.type === 'reflex' && m.go) { const v = 220 + Math.random() * 400; answer(v, v); }
    if (r.type === 'tap') { let c = 0; clearInterval(taps); taps = setInterval(() => answer(c += Math.floor(Math.random() * 3), 0), 160); }
  });
}
