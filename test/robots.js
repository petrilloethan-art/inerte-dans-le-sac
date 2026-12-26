// Un joueur seul lance chaque jeu contre des robots, sur un serveur accéléré.
const { spawn } = require('child_process'), path = require('path'), assert = require('assert'), WebSocket = require('ws'), tvRace = require('./tvrace');
const port = (Number(process.argv[2]) || 4100) + 5, sleep = ms => new Promise(r => setTimeout(r, ms));
const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], { env: { ...process.env, PORT: port, SPEED: 10 } });
let crash = ''; srv.stderr.on('data', d => { crash += d; });
const client = hello => { const ws = new WebSocket(`ws://localhost:${port}`), c = { last: {}, send: m => ws.send(JSON.stringify(m)), close: () => ws.close() }; ws.on('open', () => c.send(hello)); ws.on('message', d => { const m = JSON.parse(d); c.last[m.t] = m; if (hello.t === 'tv') (c.screen ||= tvRace(c.send)).on(m); }); return c; };
const until = async (f, what, ms = 40000) => { const end = Date.now() + ms; while (!f()) { if (crash) throw new Error(crash); if (Date.now() > end) throw new Error('Délai dépassé : ' + what); await sleep(10); } };
(async () => {
  await new Promise(r => srv.stdout.once('data', r));
  const run = async games => {
    const tv = client({ t: 'tv', key: Math.random().toString(36).repeat(3).slice(0, 32) }); await until(() => tv.last.welcome, 'TV');
    const code = tv.last.welcome.code, me = client({ t: 'join', code, name: 'Solo' }); await until(() => me.last.state, 'joueur');
    for (const [i, [game, bots, level]] of games.entries()) {
      const map = [1, 0, -1][i % 3]; me.send({ t: 'quick', game, bots, level, map });
      await until(() => tv.last.state.phase === 'reveal', game);
      const s = tv.last.state, rows = s.result.rows; if (tv.screen.seen.maps.has(game + 0) || tv.screen.seen.maps.has(game + 1)) { if (map >= 0) assert.equal(s.round.map, map, game + ' : la map choisie'); assert.equal(s.quick.map, map); } else assert.equal(s.round.map, undefined); assert.equal(s.players.length, bots + 1, game + ' : nombre de robots');
      const names = Object.fromEntries(s.players.map(p => [p.id, p.name])), robots = rows.filter(r => names[r.id].startsWith('🤖'));
      if (s.round.type === 'duel') { assert(robots.some(r => r.fighter), 'un robot se bat'); assert.equal(robots.length, bots, 'les autres parient'); assert(rows.filter(r => r.bet).every(r => r.pts < 300), 'duellistes devant'); }
      else assert.equal(robots.length, bots, game + ' : tous les robots ont joué');
      console.log('  ', game.padEnd(8), rows.filter(r => r.label !== undefined).map(r => (names[r.id] === 'Solo' ? 'moi ' : '') + r.label).join(' · ') || `score ${s.result.score}`);
      me.send({ t: 'next', seen: 'reveal0' }); await until(() => tv.last.state.phase === 'end', 'fin'); assert.equal(tv.last.state.hall.length, 0, 'classement général intact');
    }
    return { tv, me, code };
  };
  const [a] = await Promise.all([
    run([['kart', 9, 1], ['reflex', 3, 0], ['bomb', 5, 1], ['chrono', 3, 2]]), run([['dino', 5, 0], ['snake', 4, 1], ['brick', 4, 1], ['rocket', 5, 2], ['tap', 4, 1]]), run([['stack', 5, 1], ['catch', 4, 1], ['drunk', 4, 2], ['simon', 5, 1], ['fruit', 5, 1]]),
    run([['mole', 5, 1], ['jump', 4, 1], ['pairs', 4, 1], ['stroop', 5, 1], ['calc', 5, 2]]), run([['penalty', 1, 2], ['bouncer', 4, 1], ['hoops', 4, 1], ['rps', 4, 1]]), run([['four', 1, 2], ['draw', 1, 1], ['tug', 1, 1], ['pong', 2, 1]]),
    run([['sumo', 7, 1], ['light', 9, 1], ['tron', 5, 2], ['heli', 5, 1], ['hill', 6, 1]]), run([['zombie', 7, 1], ['derby', 5, 1], ['fall', 7, 2], ['ice', 7, 1]]), run([['lava', 7, 1], ['foot', 5, 1], ['snakes', 7, 1], ['archer', 5, 1]])]);
  // Douze amis dans une arène : dix jouent, deux parient ; la manette arrive jusqu'à la TV.
  const big = client({ t: 'tv', key: 'gros'.repeat(8) }); await until(() => big.last.welcome, 'TV à douze'); const crew = Array.from({ length: 12 }, (_, i) => client({ t: 'join', code: big.last.welcome.code, name: 'Pote' + i })); await until(() => big.last.state?.players.length === 12, 'douze');
  big.send({ t: 'quick', game: 'hill', bots: 9, level: 1 }); await until(() => big.last.state.phase === 'bet', 'paris de l’arène'); await until(() => crew.every(c => c.last.state.phase === 'bet'), 'paris'); crew.filter(c => !c.last.state.racing).forEach(c => c.send({ t: 'bet', v: 0 }));
  await until(() => big.last.state.phase === 'play', 'arène'); assert.equal(big.last.state.racers.length, 10); crew.filter(c => c.last.state.racing).forEach((c, i) => { c.send({ t: 'answer', v: { x: Math.sin(i), y: Math.cos(i), b: true } }); c.send({ t: 'answer', v: { x: 99, y: 'x', b: 3 } }); }); await until(() => crew.some(c => c.last.dash?.d.go), 'tableau de bord'); await until(() => big.last.state.phase === 'reveal', 'fin de l’arène'); assert(big.screen.seen.pads >= 10, 'joysticks relayés'); assert.equal(big.last.state.result.rows.filter(r => r.bet).length, 2); assert.equal(big.last.state.result.rows.filter(r => !r.bet).length, 10);
  // Un ami arrive pendant une course solo : il parie, rien ne casse.
  const duo = client({ t: 'tv', key: 'duo0'.repeat(8) }); await until(() => duo.last.welcome, 'TV duo'); const code2 = duo.last.welcome.code, x = client({ t: 'join', code: code2, name: 'Un' }); await until(() => x.last.state, 'un');
  x.send({ t: 'quick', game: 'kart', bots: 3, level: 0 }); await until(() => duo.last.state.phase === 'intro', 'intro solo'); const y = client({ t: 'join', code: code2, name: 'Deux' }); await until(() => duo.last.state.phase === 'bet', 'paris'); y.send({ t: 'bet', v: 1 });
  await until(() => duo.last.state.phase === 'reveal', 'fin de la course solo'); assert.equal(duo.last.state.result.rows.filter(r => r.bet).length, 1, 'pari de l’ami'); assert.equal(duo.last.state.result.rows.filter(r => !r.bet).length, 4);
  // Trois amis : écran en trois, sans robots ; un téléphone qui se coupe ne bloque pas la course.
  const trio = client({ t: 'tv', key: 'trio'.repeat(8) }); await until(() => trio.last.welcome, 'TV trio'); const pals = [0, 1, 2].map(i => client({ t: 'join', code: trio.last.welcome.code, name: 'Pote' + i })); await until(() => trio.last.state?.players.length === 3, 'trio');
  trio.send({ t: 'quick', game: 'kart', bots: 9, level: 1 }); await until(() => trio.last.state.phase === 'play', 'course à trois'); assert.equal(trio.last.state.racers.length, 3); assert(trio.last.state.racers.every(r => !r.bot)); pals[1].close(); await until(() => trio.last.state.phase === 'reveal', 'fin à trois'); assert(trio.screen.seen.off > 0, 'coupure signalée'); assert.equal(trio.last.state.result.rows.length, 3);
  // Quelqu'un arrive : plus de robots.
  const b = client({ t: 'join', code: a.code, name: 'Ami' }); await until(() => b.last.state, 'ami');
  a.me.send({ t: 'quick', game: 'penalty', bots: 9, level: 1 }); await until(() => a.tv.last.state.phase === 'play', 'duel entre humains');
  assert.equal(a.tv.last.state.players.length, 2, 'sans robots à deux'); assert(a.tv.last.state.duel.fighters.every(f => !f.name.startsWith('🤖')));
  await until(() => a.tv.last.state.phase === 'reveal', 'fin du duel');
  a.tv.send({ t: 'lobby' }); await until(() => a.tv.last.state.phase === 'lobby', 'retour'); assert.equal(a.tv.last.state.players.length, 2);
  console.log('OK un seul jeu, 40 jeux contre des robots, et sans robots à deux');
})().catch(e => { console.error('ÉCHEC', e.message); process.exitCode = 1; }).finally(() => { srv.kill(); process.exit(); });
