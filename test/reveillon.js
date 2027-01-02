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
    if(m.t==='state' && m.phase==='play' && m.st?.stage==='pairWrite'){if(!m.me.done)c.send({t:'answer',v:['Option A '+i,'Option B '+i]});return;}
    if(m.t==='state' && m.phase==='play' && m.st?.stage==='pairVote'){assert(!m.st.author);if(!m.me.done)c.send({t:'answer',v:{n:m.st.n,choice:i%2}});return;}
    if (m.t === 'state' && m.phase !== 'play') { clearInterval(c.race); c.race = null; }
    if (m.t === 'state' && m.phase === 'drinks' && m.bar.stage === 'pick' && (m.bar.id === m.me.id || m.bar.ids?.includes(m.me.id))) c.send({ t: m.bar.step, v: 1 });
    if (m.t === 'state' && m.phase === 'drinks' && m.bar.step === 'choose' && m.options) { assert.equal(m.bar.id, m.me.id, 'seul l’élu choisit'); c.send({ t: 'someone', id: m.options[i % m.options.length].id }); }
    if (m.t === 'state' && m.phase === 'bet' && (m.duel ? m.duel.side < 0 && m.duel.bet === null : !m.racing && m.bet === null)) c.send({ t: 'bet', v: i % 2 });
    if (m.t === 'state' && m.phase === 'play' && m.duel) {
      const { side, d } = m.duel;
      if (side < 0) return;
      if (d.stage === 'pick') { assert(typeof d.picks[1 - side] !== 'number', 'choix adverse divulgué'); if (d.picks[side] === null) c.send({ t: 'answer', v: (i + d.n) % 3 }); }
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

async function party(){
 const n=Number(process.argv[2]),port=5280+n;
 await boot(port,35);
 let screen;
 const tv=client(port,{t:'tv',soir:true,key:KEY},(m,c)=>{(screen ||= tvRace(c.send)).on(m)});
 await until(()=>tv.last.welcome,'TV');
 const code=tv.last.welcome.code;
 const bots=Array.from({length:n},(_,i)=>bot(i,{t:'join',code,name:'J'+i},port));
 await until(()=>tv.last.state?.players.length===n && bots.every(b=>b.last.state),'join');
 for(const count of [1,36,12,5]){
   const first=tv.all.length;
   if(count===1){tv.send({t:'settings',settings:{auto:true}});tv.send({t:'quick',game:'cat/split'});}else if(count===5)tv.send({t:'quick',game:'hot4'});
   else {
    tv.send({t:'settings',settings:{count,favorites:['kart','pong'],spicy:n===5?2:4,progressive:true,auto:true,drink:true,mix:'mix',cats:['nouvelan','imposteur','combien','auteur','punch','bluff','dessin','mime','sept']}});
    await until(()=>tv.last.state.settings?.count===count && tv.last.state.settings.progressive,'settings');
    tv.send({t:'start'});
   }
   try{await until(()=>tv.last.state.phase==='end' && tv.last.state.finale?.step==='final','final',115000)}catch(e){const s=tv.last.state;console.log(n,s.idx,s.phase,s.round?.type,s.st?.stage,s.finale?.step,tv.last.error);throw e}
   await sleep(80);
   const states=tv.all.slice(first).filter(m=>m.t==='state'), rounds=new Map(states.filter(m=>m.phase==='reveal').map(m=>[m.idx,m.round.type]));
   const end=tv.last.state,missions=bots.map(b=>b.last.state.me.mission);
   console.log(n,count,rounds.size,end.players.map(p=>p.score),[...rounds.values()].join(','));
   if(count>5)assert(states.some(s=>s.round?.type==='kart')&&states.some(s=>s.round?.game==='pong'));assert.equal(rounds.size,count);assert(end.players.every(p=>Number.isFinite(p.score)));assert.equal(end.players.length,n);
   assert(!missions.some(Boolean));
   if(count===1){const out=states.find(s=>s.phase==='reveal').result.splits;
   assert.equal(out.length,n); assert(out.every(o=>o.perfect&&o.points===1000&&o.votes[0]===Math.ceil(n/2)&&o.votes[1]===Math.floor(n/2)));}
   tv.send({t:'lobby'});await until(()=>tv.last.state.phase==='lobby','lobby');
 }
 console.log('OK',n)
}
party().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{servers.forEach(p=>p.kill());process.exit()});

