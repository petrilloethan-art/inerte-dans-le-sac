const app = $('#app'), bar = $('#bar'), midnight = $('#midnight'), editor = $('#editor');
let tvKey = store.get('tvkey');
if (!tvKey) { tvKey = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''); store.set('tvkey', tvKey); }
let state = null, key = '', catalog = null, join = null, clock = null, live = {}, net = null, deadline = 0, partied = false;
let custom = store.get('custom') || [];
const SLOW_GPU = 18; // millisecondes pour dessiner l'image d'essai (3 sur un portable récent) ; au-delà, l'écran est jugé trop lent

// ---------- Son ----------
let audio = null;
function beep(freq, dur = 0.12, type = 'triangle', when = 0, vol = 0.18) {
  if (!audio || audio.state !== 'running') return;
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + when;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
}
// Une petite suite de notes façon borne d'arcade : sèche, avec l'octave qui brille derrière
const tune = (...n) => n.forEach((f, i) => { const last = i === n.length - 1; beep(f, last ? 0.3 : 0.12, 'square', i * 0.08, 0.075); beep(f * 2, last ? 0.34 : 0.08, 'square', i * 0.08 + 0.03, 0.03); beep(f / 2, 0.12, 'triangle', i * 0.08, 0.13); });

// ---------- Cet écran sait-il afficher la 3D ? Vérifié une fois, à l'ouverture ----------
const screenTest = (() => {
  const cv = document.createElement('canvas'); cv.width = 960; cv.height = 540; let gl = null; try { gl = cv.getContext('webgl2', { powerPreference: 'high-performance' }); } catch {}
  if (!gl) return { level: 'none' };
  const ext = gl.getExtension('WEBGL_debug_renderer_info'), card = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '', out = { level: 'ok', card, ms: 0 };
  try { // une image un peu lourde, dessinée plusieurs fois : on garde le meilleur temps
    const prog = gl.createProgram(); for (const [type, src] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }'], [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; uniform float k; out vec4 c; void main(){ vec2 p = gl_FragCoord.xy * .01; float s = k; for (int i = 0; i < 90; i++) { p = mat2(.8, .6, -.6, .8) * p * 1.01 + .03; s += fract(sin(dot(p, vec2(12.9, 78.2)) + s) * 43758.5); } c = vec4(fract(s)); }']]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
    gl.linkProgram(prog); gl.useProgram(prog); gl.bindVertexArray(gl.createVertexArray()); const k = gl.getUniformLocation(prog, 'k'), px = new Uint8Array(4), once = i => { const t = performance.now(); gl.uniform1f(k, i); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; };
    once(0); let best = 1e9; for (let i = 1, t0 = performance.now(); i < 7 && performance.now() - t0 < 900; i++) best = Math.min(best, once(i)); out.ms = Math.round(best * 10) / 10;
  } catch { out.level = 'none'; }
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (out.level === 'ok' && /swiftshader|llvmpipe|basic render|software/i.test(card)) out.level = 'soft'; else if (out.level === 'ok' && out.ms > SLOW_GPU) out.level = 'slow';
  return out;
})();
function warnScreen() {
  const T = {
    none: ['Cet écran ne peut pas afficher la 3D', `Branche un ordinateur à la TV en HDMI, puis ouvre <b>${esc(location.host)}</b> dessus. Les navigateurs des consoles et des télés ne suffisent pas. Sinon, pas de karts, et les arènes se jouent vues de dessus.`, 'Continuer quand même'],
    soft: ['L’accélération graphique est coupée', 'Les karts et les arènes vont ramer. Dans les réglages du navigateur, active « Utiliser l’accélération graphique », puis relance-le.', 'Continuer quand même'],
    slow: ['Cet écran est lent pour la 3D', 'Les karts et les arènes risquent de saccader. Branche l’ordinateur sur le secteur, ou prends-en un plus puissant.', 'Continuer quand même'],
  }[screenTest.level]; if (!T) return;
  const d = document.createElement('dialog'); d.className = 'screen-check'; d.innerHTML = `<i>📺</i><h2>${T[0]}</h2><p>${T[1]}</p><button class="main">${T[2]}</button>`; document.body.append(d); d.querySelector('button').onclick = () => { d.close(); d.remove(); }; d.showModal();
}

// ---------- Connexion ----------
net = connect(() => {
  const snapshot = store.get('snapshot');
  net.send({ t: 'tv', key: tvKey, code: snapshot?.code, snapshot, soir: SOIR, used: store.get('used') || [], custom, flat: screenTest.level === 'none' });
}, async m => {
  if (m.t === 'welcome') {
    catalog = m.catalog;
    key = ''; keepAwake();
    join = await (await fetch(`/api/join?c=${m.code}`)).json();
    if (state) { key = ''; render(); }
  } else if (m.t === 'used') store.set('used', m.ids);
  else if (m.t === 'snapshot') store.set('snapshot', m.data);
  else if (m.t === 'state') { state = m; deadline = m.remaining ? performance.now() + m.remaining : 0; render(); }
  else if (m.t === 'duel') duelLive(m);
  else if (m.t === 'emote') emoteLive(m);
  else if (m.t === 'ink') inkLive(m);
  else if (m.t === 'said') saidLive(m);
  else if (m.t === 'pad') kartView?.pad(m.id, m);
  else if (m.t === 'live') { live = m.taps; drawRace(m.over); }
  else if (m.t === 'error') alert(m.msg);
  else if (m.t === 'replaced') { net.stop(); clearInterval(clock); bar.hidden = true; app.innerHTML = '<div class="center"><h1>Partie ouverte dans une autre fenêtre</h1></div>'; }
});

// ---------- Rendu ----------
// Les arènes, puis le circuit du prochain kart, se préparent en douceur pendant le salon et les pauses
const isCalm = () => ['lobby', 'teams', 'intro', 'reveal', 'scores', 'drinks'].includes(state?.phase); let soon = null;
function warmKart() {
  clearTimeout(soon); if (screenTest.level === 'none') return; const map = state.kart ?? (state.phase === 'lobby' ? 0 : null); if (!isCalm() || state.phase === 'intro') return;
  soon = setTimeout(async () => { try { await document.fonts.load('600 40px "Barlow Condensed"'); await (await import('/arena3d.js')).warm(isCalm); if (map !== null) await (await import('/kart3d.js')).warm(map, isCalm); await (await import('/podium3d.js')).warm(isCalm); } catch {} }, 2500);
}
const chip = p => `<li class="chip ${crewOf(p)} ${p.online ? '' : 'off'} ${p.done ? 'done' : ''}">${face(p.look)}${esc(p.name)}</li>`;
const player = id => state.players.find(p => p.id === id) || { name: '?', look: {} };

function render() {
  const s = state; warmKart();
  const k = [s.phase, s.phase === 'teams' ? s.teams?.map(t => t.ids.join()).join('/') : '', s.idx, s.go, s.fake, s.paused, s.st?.stage, s.st?.n, s.bar?.no, s.finale?.step].join('|');
  if (s.phase === 'lobby') { resetReading(); return renderLobby(); }
    if (k === key && ['reveal', 'scores', 'drinks', 'end'].includes(s.phase)) { if (s.phase === 'drinks') trioView?.(s.bar); return drawStrip(); }
  if (k === key) { if (s.duel) return drawDuel(); if (s.jass) return JassUI.updateTv(app, s); if (s.phase === 'bet') return drawBets(); if (CREATE[s.st?.stage]) return updateCreative(); return updateDone(); }
  resetReading(); key = k; pickSong(s);
  clearInterval(clock); if (s.phase !== 'end' || s.finale?.step === 'final') stopEnd();
  kartView?.stop(); kartView = null; duelView?.stop(); duelView = null;
  document.body.dataset.signal = '';
  if (setupBox.open) setupBox.close();
  ({ teams: renderTeams, intro: renderIntro, bet: renderBet, play: s.duel ? renderDuel : s.jass ? () => JassUI.openTv(app, s) : renderPlay, reveal: renderReveal, drinks: renderDrinks, scores: renderScores, end: renderEnd })[s.phase]();
  renderBar();
  scheduleReading();
}

function updateDone() {
  crowdIn(); const el = $('#done'); if (el) el.innerHTML = state.players.map(chip).join('');
}

// ---------- Salon : les personnages dansent sur la piste ----------
const address = () => esc(join?.link.replace(/^https?:\/\//, '').replace(/\?.*/, '') || '');
function renderLobby() {
  const s = state, n = s.players.length;
  bar.hidden = true;
  document.body.dataset.signal = '';
  clearInterval(clock); stopEnd();
  kartView?.stop(); kartView = null; duelView?.stop(); duelView = null;
  if (key !== 'lobby') {
    key = 'lobby'; pickSong(s);
    app.innerHTML = `<div class="lobby"><section class="invite">${SOIR ? `<img class="sac" src="${JEU.logo}" alt=""><h1>${JEU.nom}</h1>` : `<img class="sac cordee" src="${JEU.logo}" alt="La Grande Cordée, #jaipastriché">`}<div class="qr">${join?.svg || ''}</div><p class="link">${address()}</p><p class="code" aria-label="Code de la partie">${esc(s.code)}</p><button class="here" id="here">Jouer sur cet ordinateur</button></section>
      <section class="room"><header><h2 id="count"></h2><p id="lead"></p></header><div class="club"><div class="floor"></div><ul id="crowd"></ul></div>
      <div class="row"><button class="main" id="prep">Tournoi</button><button class="ghost" id="one">Jeu libre</button><button class="ghost" id="hall">Classement général</button><button class="ghost" id="mix" title="Changer de bande-son">${mixName()}</button><span id="snd">${soundButton()}</span></div></section></div>`;
    $('#mix').onclick = e => { arcadeMix = !arcadeMix; store.set('arcadeMix', arcadeMix); e.currentTarget.textContent = mixName(); jukebox('lobby'); };
    $('#hall').onclick = openHall;
    $('#one').onclick = openQuick; $('#here').onclick = playHere;
    $('#prep').onclick = () => { quickOpen = false; setupBox.showModal(); drawSetup(); };
    $('#crowd').onclick = e => { const b = e.target.closest('button'); if (b) openWho(b.dataset.id); };
  }
  const lead = s.players.find(p => p.id === s.chef);
  $('#count').textContent = n ? `${n} joueur${n > 1 ? 's' : ''} sur la piste` : 'La piste est vide';
  $('#lead').textContent = lead ? `${lead.name} mène la partie depuis son téléphone` : 'Scanne le QR code pour créer ton personnage';
  // On ne redessine que ce qui change, pour ne pas interrompre les danses.
  const crowd = $('#crowd'), known = new Map([...crowd.children].map(li => [li.dataset.id, li]));
  fitCrowd();
  s.players.forEach((p, i) => {
    const sig = JSON.stringify([p.look, p.name, p.online, p.id === s.chef]);
    let li = known.get(p.id);
    if (!li) { li = document.createElement('li'); li.dataset.id = p.id; li.className = 'dance' + (i % 4); li.style.animationDelay = `${-(i * 0.37 % 2)}s`; tune(440 + (i % 8) * 55, 660 + (i % 8) * 55); }
    known.delete(p.id);
    if (li.dataset.sig !== sig) { li.dataset.sig = sig; li.innerHTML = `<button data-id="${esc(p.id)}" class="${p.online ? '' : 'off'}">${body(p.look)}<span>${p.id === s.chef ? '★ ' : ''}${esc(p.name)}</span></button>`; }
    if (crowd.children[i] !== li) crowd.insertBefore(li, crowd.children[i] || null);
  });
  known.forEach(li => li.remove());
  if (setupBox.open) drawSetup();
}
// Une danse ou une bêtise demandée depuis un téléphone ; les coups touchent le voisin le plus proche
function emoteLive({ id, e }) {
  const all = [...document.querySelectorAll('#crowd li')], li = all.find(o => o.dataset.id === id), E = EMOTES.find(o => o.id === e); if (state?.phase !== 'lobby' || !li || !E) return;
  const at = o => { const r = o.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = at(li), foe = E.hit && all.filter(o => o !== li).map(o => [o, ...at(o)]).sort((a, b) => Math.hypot(a[1] - x, (a[2] - y) * 1.5) - Math.hypot(b[1] - x, (b[2] - y) * 1.5))[0], side = foe && foe[1] < x ? -1 : 1;
  const near = foe ? [foe[1] - x - side * li.offsetWidth * 0.42, foe[2] - y] : [0, 0]; playEmote(li.querySelector('button'), e, side, near); tune(...E.notes);
  if (foe) setTimeout(() => { if (!foe[0].isConnected) return; playEmote(foe[0].querySelector('button'), 'aie', side); beep(110, 0.2, 'square', 0, 0.2); beep(70, 0.28, 'sawtooth', 0.03, 0.2); }, E.hit);
}
// Choisit le nombre de rangées qui donne les personnages les plus grands possible.
function fitCrowd() {
  const crowd = $('#crowd'), n = state?.players.length;
  if (!crowd || !n) return;
  const em = parseFloat(getComputedStyle(crowd).fontSize), W = crowd.clientWidth, H = crowd.clientHeight;
  let best = { h: 0 };
  for (let rows = 1; rows <= 4; rows++) {
    const cols = Math.ceil(n / rows), h = Math.min(H / rows - 2.4 * em, W / cols / 0.95, 16 * em);
    if (h > best.h) best = { h, cols };
  }
  crowd.style.setProperty('--h', `${best.h}px`);
  crowd.style.setProperty('--w', `${Math.floor(W / best.cols - 1)}px`);
}
addEventListener('resize', fitCrowd);
const setupBox = $('#setup'), who = $('#who');
// Une manette dans une petite fenêtre, pour jouer sans téléphone
const playHere = () => window.open(`/jouer?c=${state.code}`, 'manette', 'popup,width=420,height=820');
let quickOpen = false;
function openQuick() { quickOpen = true; delete setupBox.dataset.pick; setupBox.showModal(); drawSetup(); }
function drawSetup() {
  if (quickOpen) return mountQuick(setupBox, { catalog, humans: state.humans, onClose: () => setupBox.close(), onPlay: m => net.send(m) });
  mountSetup(setupBox, {
    settings: state.settings, catalog, custom: custom.length, players: state.players.length, humans: state.humans,
    onChange: x => net.send({ t: 'settings', settings: x }), onClose: () => setupBox.close(), onEdit: openEditor, onStart: () => net.send({ t: 'start' }),
  });
}
function openWho(id) {
  const p = player(id);
  who.innerHTML = `<div class="mirror">${body(p.look)}</div><h2>${esc(p.name)}</h2><button class="main" data-a="chef">Nommer meneur</button><button class="ghost" data-a="kick">Retirer de la partie</button><button class="ghost" data-a="">Annuler</button>`;
  who.onclick = e => { const b = e.target.closest('button'); if (!b && e.target !== who) return; if (b?.dataset.a) net.send({ t: b.dataset.a, id }); who.close(); };
  who.showModal();
}

function renderIntro() {
  if (state.duel) return renderVersus();
  const { round: r, idx, total, double } = state, [name, rule] = RULES[r.type];
  if (isArena(r.type)) { if (screenTest.level !== 'none') setTimeout(async () => { try { await document.fonts.load('700 38px "Barlow"'); (await import('/arena3d.js')).warm(isCalm); } catch {} }, 200); return renderGrid('intro'); }
  if (r.type === 'jass') return renderGrid('intro');
  if (r.type === 'kart') { setTimeout(async () => { try { await document.fonts.load('600 40px "Barlow Condensed"'); (await import('/kart3d.js')).warm(r.map || 0, isCalm); } catch {} }, 300); return renderGrid('intro'); }
  app.innerHTML = `<div class="center"><p class="step">Épreuve ${idx + 1} sur ${total}</p>${r.q ? `<p class="kind">${name}</p><h1>${esc(r.q)}</h1>` : `<h1 class="huge">${name}</h1>`}${seriesLine()}<p class="rule">${r.type === 'chrono' ? `Appuie à ${r.target} secondes pile. Le compteur va disparaître.` : rule}</p>${placeTag(r)}${double ? '<p class="double">Dernière épreuve : points doublés</p>' : ''}<b class="depart5" id="left"></b></div>`;
  tune(392, 523); countIn(state.remaining, n => beep(n === 1 ? 660 : 440, 0.09, 'square', 0, 0.1));
}

// ---------- Tournoi par équipes ----------
function renderTeams() {
  const side = t => { const l = state.teams[t].ids.map(player); return `<section class="crew${t}"><h2>${CREWS[t]}</h2><div class="starters ${l.length > 3 ? 'many' : ''}">${l.map(p => `<button data-id="${esc(p.id)}">${body(p.look)}<strong>${esc(p.name)}</strong></button>`).join('')}</div></section>`; };
  app.innerHTML = `<div class="crews">${side(0)}<i>VS</i>${side(1)}</div>`; tune(262, 330, 392, 523);
  $('.crews').onclick = e => { const b = e.target.closest('button'); if (b) net.send({ t: 'swap', id: b.dataset.id }); };
}
// Les deux totaux et qui mène, en haut du classement
const crewBar = () => { const v = state.teams; if (!v) return ''; const [a, b] = v.map(t => t.score), k = a + b ? a / (a + b) : 0.5; return `<div class="crewbar" style="--k:${(Math.min(0.85, Math.max(0.15, k)) * 100).toFixed(1)}%"><b>${CREWS[0]} <span>${nf(a)}</span></b><b><span>${nf(b)}</span> ${CREWS[1]}</b></div>`; };
const seriesLine = () => (state.series?.n > 1 ? `<p class="series">${seriesText(state.series)}</p>` : '');

// ---------- Duels ----------
const versus = extra => { const [a, b] = state.duel.fighters; return `<div class="versus"><div class="f0">${body(a.look)}<strong>${esc(a.name)}</strong></div><div class="vs">${extra}</div><div class="f1">${body(b.look)}<strong>${esc(b.name)}</strong></div></div>`; };
function renderVersus() {
  const [name, rule] = DUEL[state.round.game];
  app.innerHTML = `<div class="play"><h1>${name}</h1>${seriesLine()}${versus('VS')}<p class="rule">${rule}</p>${placeTag(state.round)}</div>`;
  tune(196, 262, 330, 392);
}
const isArena = t => !!catalog?.minis.find(m => m.id === t)?.arena;
function renderGrid(phase) {
  const g = state.grid, bet = phase === 'bet', [name, rule] = RULES[state.round.type];
  if (state.round.type === 'jass') { const from = state.round.goal; app.innerHTML = `<div class="play"><h1>${bet ? 'Qui va gagner ?' : name}</h1>${JassUI.versus(g)}${bet ? '<p class="rule"><span id="left"></span></p><p class="rule" id="bets"></p>' : `<p class="rule">${from ? `On part de ${from} points et on descend : les premiers à zéro gagnent.` : 'Une seule donne : la meilleure équipe gagne.'}</p>${placeTag(state.round)}`}</div>`; return tune(196, 262, 330, 392); }
  app.innerHTML = `<div class="play"><h1>${bet ? 'Qui va gagner ?' : name}</h1>${bet ? '' : seriesLine()}${bet ? '' : `<div class="mapshow">${mapPic(state.round.type, state.round.map || 0)}${placeTag(state.round)}<b>${esc(mapName(catalog, state.round))}</b></div>`}<div class="starters ${g.length > 5 ? 'many' : ''}">${g.map(p => `<div class="${crewOf(player(p.id))}">${body(p.look)}<strong>${esc(p.name)}</strong></div>`).join('')}</div>${bet ? '<p class="rule"><span id="left"></span></p><p class="rule" id="bets"></p>' : `<p class="rule">${rule}</p>`}</div>`;
  tune(196, 262, 330, 392);
}
function renderBet() {
  if (state.grid) { renderGrid('bet'); const end = deadline, tick = () => { $('#left').textContent = Math.max(0, Math.ceil((end - performance.now()) / 1000)); }; tick(); clock = setInterval(tick, 200); return drawBets(); }
  app.innerHTML = `<div class="play"><h1>Faites vos jeux !</h1>${versus('<span id="left"></span>')}<p class="rule" id="bets"></p></div>`;
  const end = deadline;
  const tick = () => { $('#left').textContent = Math.max(0, Math.ceil((end - performance.now()) / 1000)); };
  tick(); clock = setInterval(tick, 200); drawDuel();
}
let shownDuel = '';
function renderDuel() {
  const g = state.round.game, [a, b] = state.duel.fighters;
  const name = i => `<div class="tag t${i}"><b id="s${i}">0</b>${esc([a, b][i].name)}</div>`;
  const scene = {
    rps: `<div class="ring"><div class="f0">${body(a.look)}</div><div class="hand h0" id="h0">✊</div><div class="hand h1" id="h1">✊</div><div class="f1">${body(b.look)}</div></div>`,
    tug: `<div class="ring tugring"><div class="mark"></div><div class="pull" id="pull"><div class="f0">${body(a.look)}</div><div class="rope"><i></i></div><div class="f1">${body(b.look)}</div></div></div>`,
    draw: `<div class="ring desert"><div class="f0">${body(a.look)}</div><div class="call" id="call">…</div><div class="f1">${body(b.look)}</div></div>`,
    penalty: '<div class="ring pitch"><div class="goal"></div><div class="keeper" id="keeper"></div><div class="ball" id="ball">⚽</div><div class="shooter" id="shooter"></div></div>',
    pong: '<div class="ring table"><div class="net"></div><div class="paddle p0"></div><div class="paddle p1"></div><div class="dot"></div></div>',
  }[g];
  app.innerHTML = `<div class="play duel"><header>${name(0)}<h1 id="say">${DUEL[g][0]}</h1>${name(1)}</header>${scene}</div>`;
  shownDuel = ''; drawDuel(); const box = app.querySelector('.ring'), mine = key;
  if (screenTest.level !== 'none') import('/duel3d.js').then(m => { if (!box.isConnected || key !== mine) return; duelView?.stop(); duelView = m.openDuel(box, { game: g, looks: [a.look, b.look] }); if (duelView && state.duel?.d) duelView.set(state.duel.d); }).catch(e => console.error(e));
}
let duelView = null; // l'image 3D du duel en cours
function drawBets() { const n = state.bets, el = $('#bets'); if (el) el.textContent = n ? `${n} pari${n > 1 ? 's' : ''} enregistré${n > 1 ? 's' : ''}` : 'Pariez sur vos téléphones'; }
function drawDuel() {
  const s = state, u = s.duel, d = u.d;
  if (s.phase === 'bet') { $('#bets').textContent = u.bets ? `${u.bets} pari${u.bets > 1 ? 's' : ''} enregistré${u.bets > 1 ? 's' : ''}` : 'Pariez sur vos téléphones'; return; }
  if (s.phase !== 'play' || !d || !$('#say')) return;
  const g = s.round.game, say = t => { $('#say').textContent = t; }, names = u.fighters.map(f => f.name);
  if (g !== 'tug') { $('#s0').textContent = d.score[0]; $('#s1').textContent = d.score[1]; }
  const sig = d.stage + d.n, fresh = sig !== shownDuel; shownDuel = sig; duelView?.set(d);
  if (g === 'rps') {
    const show = d.stage === 'show';
    [0, 1].forEach(i => { const h = $('#h' + i); h.textContent = show ? HANDS[d.picks[i]] : '✊'; h.className = `hand h${i} ${show ? (d.info.win === i ? 'win' : d.info.win === null ? '' : 'lose') : 'shake'} ${d.picks[i] !== null ? 'set' : ''}`; });
    say(!show ? `Manche ${d.n + 1}` : d.info.win === null ? 'Égalité !' : `Point pour ${names[d.info.win]}`);
    if (fresh && show) tune(330, 494);
  } else if (g === 'penalty') {
    const show = d.stage === 'show', sh = d.info.shooter, k = 1 - sh;
    if (fresh && !show) { $('#keeper').innerHTML = body(u.fighters[k].look); $('#shooter').innerHTML = body(u.fighters[sh].look); }
    $('#ball').className = 'ball' + (show ? ` z${d.picks[sh]}${d.info.win === null ? ' saved' : ''}` : ''); $('#keeper').className = 'keeper' + (show ? ` z${d.picks[k]}` : '');
    say(show ? (d.info.win === null ? 'ARRÊTÉ !' : 'BUUUT !') : `${names[sh]} tire, ${names[k]} garde`);
    if (fresh && show) d.info.win === null ? tune(300, 200) : tune(523, 659, 784);
  } else if (g === 'draw') {
    const c = $('#call'), show = d.stage === 'show';
    c.textContent = d.stage === 'wait' ? (d.info?.fake || '…') : d.stage === 'go' ? 'TIREZ !' : d.info.early ? 'Trop tôt !' : d.picks.map(p => (p === null ? '—' : `${p} ms`)).join('  ·  ');
    c.classList.toggle('go', d.stage === 'go');
    [0, 1].forEach(i => $('.ring .f' + i).classList.toggle('hit', show && d.info.win === 1 - i));
    say(show ? (d.info.win === null ? 'Égalité !' : `Point pour ${names[d.info.win]}`) : 'Main sur le holster');
    c.classList.toggle('fake', !!d.info?.fake); if (d.stage === 'wait' && d.info?.fake && c.dataset.f !== d.info.fake) beep(900, 0.18, 'square'); c.dataset.f = d.info?.fake || '';
    if (fresh && d.stage === 'go') beep(1200, 0.3, 'square'); if (fresh && show) beep(90, 0.4, 'sawtooth', 0, 0.35);
  } else if (g === 'pong' && fresh && d.n) beep(220, 0.3, 'square');
}
function duelLive(m) {
  duelView?.live(m);
  if (m.pos !== undefined) { const p = $('#pull'); if (p) p.style.setProperty('--p', m.pos); return; }
  const dot = $('.dot'); if (!dot) return;
  dot.style.left = `${m.x / 1.6}%`; dot.style.top = `${m.y / 0.9}%`;
  m.pad.forEach((y, i) => { $('.paddle.p' + i).style.top = `${y / 0.9}%`; });
}

// ---------- Karts : la course est calculée ici, voir race.js et kart3d.js ----------
let kartView = null, motors = [];
const raceSound = e => ({
  beep: () => beep(440, 0.18, 'square'), go: () => beep(880, 0.6, 'square'), item: () => tune(784, 988), boost: () => beep(300, 0.35, 'sawtooth', 0, 0.12), drift: () => tune(880, 1175), lost: () => beep(160, 0.15, 'sawtooth', 0, 0.1), ready: () => beep(1250, 0.05, 'triangle', 0, 0.09), mini: () => beep(520, 0.25, 'sawtooth', 0, 0.12), box: () => beep(1100, 0.08), drop: () => beep(500, 0.12), fire: () => beep(900, 0.25, 'sawtooth', 0, 0.1),
  star: () => tune(523, 659, 784, 1046, 1318), tow: () => { beep(420, 0.3, 'sawtooth', 0, 0.1); beep(840, 0.25, 'triangle', 0.08, 0.1); }, snail: () => { beep(420, 0.25, 'triangle', 0, 0.2); beep(300, 0.3, 'triangle', 0.2, 0.2); beep(200, 0.5, 'triangle', 0.42, 0.2); }, slow: () => { beep(320, 0.14, 'sawtooth', 0, 0.12); beep(190, 0.24, 'sawtooth', 0.12, 0.12); }, block: () => beep(1300, 0.15, 'square', 0, 0.1), hit: () => { beep(200, 0.35, 'sawtooth', 0, 0.2); beep(140, 0.4, 'square', 0.08, 0.12); }, boom: () => { beep(70, 0.6, 'sawtooth', 0, 0.35); beep(48, 0.8, 'square', 0.04, 0.2); }, crash: () => beep(120, 0.18, 'square', 0, 0.2), bump: () => beep(95, 0.1, 'square', 0, 0.14), jump: () => beep(420, 0.2), land: () => beep(110, 0.12, 'triangle', 0, 0.2), done: () => tune(523, 659, 784, 1046),
  trap: () => { beep(740, 0.1, 'triangle', 0, 0.16); beep(1108, 0.16, 'triangle', 0.08, 0.14); }, moo: () => { beep(150, 0.5, 'sawtooth', 0, 0.14); beep(118, 0.55, 'sawtooth', 0.16, 0.14); }, replay: () => { beep(1046, 0.09, 'square', 0, 0.09); beep(784, 0.09, 'square', 0.1, 0.09); beep(523, 0.35, 'triangle', 0.2, 0.18); },
  slip: () => { beep(980, 0.12, 'sine', 0, 0.12); beep(620, 0.22, 'sine', 0.09, 0.12); }, rock: () => { beep(74, 0.28, 'triangle', 0, 0.3); beep(120, 0.1, 'square', 0, 0.08); },
}[e.type]?.());
// Un ronronnement discret par pilote
function engines(karts) {
  if (!audio || audio.state !== 'running') return;
  while (motors.length < karts.length) { const o = audio.createOscillator(), f = audio.createBiquadFilter(), g = audio.createGain(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 340; g.gain.value = 0; o.connect(f).connect(g).connect(audio.destination); o.start(); motors.push({ o, g }); }
  motors.forEach((m, i) => { const k = karts[i], now = audio.currentTime; m.g.gain.setTargetAtTime(k && k.done === null ? 0.028 / Math.sqrt(karts.length) : 0, now, 0.1); if (k) m.o.frequency.setTargetAtTime(48 + i * 5 + k.v * 2.3 + (k.boost ? 30 : 0), now, 0.06); });
}
const arenaSound = e => ({
  replay: () => raceSound(e), beep: () => raceSound(e), go: () => raceSound(e), tick: () => beep(e.v <= 3 ? 990 : 660, 0.09, 'square', 0, 0.1), shield: () => beep(1500, 0.06, 'triangle', 0, 0.1), clash: () => { beep(320, 0.12, 'square', 0, 0.2); beep(110, 0.3, 'sawtooth', 0.02, 0.24); }, plus: () => tune(988, 1319), up: () => tune(523, 784, 1046, 1568), rocket: () => { beep(180, 0.5, 'sawtooth', 0, 0.2); beep(900, 0.3, 'sine', 0, 0.08); }, blast: () => raceSound({ type: 'boom' }), crate: () => { beep(210, 0.08, 'square', 0, 0.18); beep(140, 0.14, 'sawtooth', 0.05, 0.16); }, boss: () => { beep(62, 1.1, 'sawtooth', 0, 0.3); beep(66, 1.1, 'square', 0.1, 0.16); beep(55, 1.2, 'sawtooth', 0.5, 0.3); }, hit: () => beep(130, 0.08, 'square', 0, 0.1), smash: () => { beep(190, 0.16, 'sawtooth', 0, 0.2); beep(90, 0.2, 'square', 0.02, 0.18); }, dash: () => beep(500, 0.09, 'sawtooth', 0, 0.06), fall: () => { beep(520, 0.12); beep(330, 0.14, 'triangle', 0.1); beep(180, 0.3, 'triangle', 0.22); }, ko: () => { beep(240, 0.2, 'sawtooth', 0, 0.2); beep(120, 0.35, 'square', 0.12, 0.16); }, boom: () => raceSound({ type: 'boom' }), shoot: () => beep(state.round.type === 'archer' ? 900 : 620, 0.05, 'square', 0, 0.05), hurt: () => beep(170, 0.14, 'sawtooth', 0, 0.16), splat: () => beep(260, 0.07, 'triangle', 0, 0.16), pick: () => tune(784, 1046), serve: () => beep(1400, 0.06, 'triangle', 0, 0.12), drink: () => { beep(520, 0.09, 'sine', 0, 0.22); beep(390, 0.1, 'sine', 0.12, 0.22); beep(620, 0.12, 'sine', 0.24, 0.22); tune(659, 880); }, jump: () => beep(430, 0.12, 'triangle', 0, 0.1), burn: () => beep(80, 0.5, 'sawtooth', 0, 0.28), kick: () => beep(150, 0.1, 'triangle', 0, 0.3), but: () => { tune(523, 659, 784, 1046, 1318); beep(65, 0.7, 'sawtooth', 0, 0.25); }, goal: () => tune(659, 784, 1046), wave: () => { beep(98, 0.6, 'sawtooth', 0, 0.2); beep(104, 0.6, 'sawtooth', 0.05, 0.2); }, zone: () => tune(660, 550), round: () => tune(440, 660), eat: () => beep(980, 0.04, 'triangle', 0, 0.08), warn: () => { beep(300, 0.1, 'square', 0, 0.08); beep(300, 0.1, 'square', 0.16, 0.08); }, fin: () => tune(523, 659, 784, 1046), light: () => (e.v === 'red' ? beep(150, 0.35, 'square', 0, 0.22) : e.v === 'green' ? tune(660, 880) : beep(440, 0.12, 'square', 0, 0.12)),
}[e.type]?.());
async function renderArena() {
  const s = state; app.innerHTML = '<div class="kart"><div class="center"><h1>En place…</h1></div></div>';
  const root = $('.kart'), { openArena } = await import('/arena3d.js'); await document.fonts?.ready; await new Promise(r => setTimeout(r, 30));
  if (!root.isConnected || kartView) return;
  kartView = openArena(root, { game: s.round.type, racers: s.racers, map: s.round.map || 0, on: { dash: (d, r) => net.send({ t: 'race', d, r }), end: r => net.send({ t: 'race', r, over: true }), sound: arenaSound } });
  for (const p of s.players) if (!p.online) kartView.pad(p.id, { off: true });
}
async function renderKart() {
  const s = state;
  app.innerHTML = '<div class="kart"><div class="center"><h1>En piste…</h1></div></div>';
  const root = $('.kart'), { openRace } = await import('/kart3d.js');
  await document.fonts?.ready; await new Promise(r => setTimeout(r, 30));
  if (!root.isConnected || kartView) return;
  kartView = openRace(root, { map: s.round.map || 0, racers: s.racers, items: ITEMS, on: { dash: (d, r, f) => net.send({ t: 'race', d, r, f }), end: (r, f) => net.send({ t: 'race', r, f, over: true }), sound: raceSound, engine: engines } });
  for (const p of s.players) if (!p.online) kartView.pad(p.id, { off: true });
  crowdIn();
}

// Ceux qui ne courent pas ont des pièges à lancer ; un retardataire en reçoit aussi
const crowdIn = () => kartView?.watch?.(state.players.filter(p => p.online && !p.bot && !state.racers?.some(r => r.id === p.id)).map(p => ({ id: p.id, name: p.name })));

// Épreuves en plusieurs étapes
function renderStage() {
  if (CREATE[state.st.stage]) return renderCreative();
  const s = state, { st, round: r } = s, k = st.stage, hero = st.hero;
  const done = `<ul id="done" class="done">${s.players.map(chip).join('')}</ul>`, timer = '<div class="timer"><i></i></div><p class="left" id="left"></p>';
  const spot = (title, text = '') => `<div class="spot"><div class="champ">${body(hero.look)}</div><div><p class="kind">${title}</p>${text ? `<h1>${esc(text)}</h1>` : ''}</div></div>`;
  const rule = t => `<p class="rule">${t}</p>`;
  const html = {
    pairWrite: () => `<h1>${esc(r.q)} ___ ou ___ ?</h1>${timer}${rule('Écris tes deux choix sur ton téléphone')}`,
    pairVote: () => `<p class="kind">${st.n + 1} sur ${st.of}</p><h1>${esc(r.q)}…</h1>${timer}<div class="answers">${st.options.map((v,i)=>`<div class="c${i}"><b>${i?'B':'A'}</b><span>${esc(v)}</span></div>`).join('')}</div>`,
    pairResult: seesaw,
    count: () => `<h1>${esc(r.q)}</h1>${timer}${rule('Répondez en secret, puis devinez le total')}`,
    write: () => `<h1>${esc(r.q)}</h1>${timer}${rule({ bluff: 'Inventez une fausse réponse crédible', punch: 'Écrivez la fin la plus drôle, sans pitié' }[r.type] || 'Écrivez votre réponse, elle reste anonyme')}`,
    pick: () => r.type === 'bluff' ? `<h1>${esc(r.q)}</h1>${timer}<div class="answers opts${st.opts.length > 5 ? " three" : ""}">${st.opts.map((o, i) => `<div class="c${i % 4}"><span>${esc(o)}</span></div>`).join('')}</div>` : `<p class="kind">${esc(r.q)}</p><h1 class="quote">« ${esc(st.text)} »</h1>${timer}${rule(`Qui a écrit ça ? Réponse ${st.n + 1} sur ${st.of}`)}`,
    talk: () => `<h1>Décrivez votre mot en un indice</h1>${timer}<ol class="order">${st.order.map(id => chip({ ...player(id), done: false })).join('')}</ol>${rule('Parlez dans cet ordre. Votez quand vous avez un doute.')}`,
    vote: () => `<h1>Qui est l’imposteur ?</h1>${timer}${rule('Votez sur vos téléphones')}`,
    choose: () => `${spot(`${esc(hero.name)} sur la sellette`, 'Vérité ou action ?')}${timer}`,
    do: () => `${spot(`${esc(hero.name)} · ${st.kind === 'truth' ? 'Vérité' : 'Action'}`, st.text)}${timer}${rule('Votez quand c’est terminé')}`,
    ready: () => `${spot(r.type === 'mime' ? 'Mime et imitations' : '7 secondes', `${hero.name}, prépare-toi`)}${timer}${r.type === 'mime' ? rule('Pas un mot, pas un bruit. Les autres devinent à voix haute.') : ''}`,
    go: () => `${spot(esc(hero.name), st.text)}${timer}`,
    judge: () => `${spot(esc(hero.name), 'Trois bonnes réponses ?')}${timer}${rule(esc(st.text))}`,
    read: () => `<p class="kind">Pendant les trois prochaines épreuves</p><h1>${esc(st.text)}</h1>${timer}`,
  }[k]();
  app.innerHTML = `<div class="play">${html}</div>${['talk', 'pairResult'].includes(k) ? '' : done}`;
  if (k === 'pairResult') { tune(...(st.perfect ? [523, 659, 784, 1046] : Math.min(...st.votes) ? [392, 494] : [330, 262])); if (st.perfect) setTimeout(() => $('.seesaw.perfect') && confetti(2400), 700); return; }
  if (k === 'go') beep(880, 0.4, 'square'); else tune(392, 523);
  runTimer(s);
}

// Le verdict du 50/50 : ceux qui ont voté montent sur la planche, qui penche du côté le plus lourd
function seesaw() {
  const { st } = state, [a, b] = st.votes, n = a + b, tilt = n ? (b - a) / n : 0, deg = st.perfect ? 0 : Math.sign(tilt) * (4 + Math.abs(tilt) * 9), size = Math.min(26, 88 / Math.max(3, a, b));
  const side = i => `<ul>${(st.camps?.[i] || []).map((id, k) => `<li style="--k:${k}">${body(player(id).look)}</li>`).join('')}</ul>`;
  return `<h1>${st.perfect ? 'Équilibre parfait !' : n < 3 ? 'Pas assez de votes' : !a || !b ? 'Tous du même côté !' : 'Ça penche…'}</h1><p class="kind">${esc(player(st.author).name)} ${st.points ? `gagne ${nf(st.points * (state.double ? 2 : 1))} points` : 'ne gagne rien'}</p>
    <div class="seesaw ${st.perfect ? 'perfect' : ''}" style="--deg:${deg.toFixed(1)}deg;--size:${size.toFixed(1)}vh"><div class="plank">${side(0)}${side(1)}</div><svg class="cheese" viewBox="0 0 200 120"><path d="M100 4L190 104H10Z" fill="#e7b84a"/><path d="M10 104H190V118H10Z" fill="#b9742f"/><circle cx="82" cy="66" r="9" fill="#c98f2d"/><circle cx="122" cy="84" r="12" fill="#c98f2d"/><circle cx="104" cy="40" r="6" fill="#c98f2d"/><circle cx="52" cy="90" r="7" fill="#c98f2d"/></svg></div>
    <div class="answers sides">${st.options.map((v, i) => `<div class="c${i}"><b>${st.votes[i]}</b><span>${esc(v)}</span></div>`).join('')}</div>`;
}
function renderPlay() {
  if (state.st) return renderStage();
  if (state.round.type === 'kart') return renderKart();
  if (isArena(state.round.type)) return renderArena();
  const s = state, r = s.round, born = performance.now() - s.elapsed;
  const done = `<ul id="done" class="done">${s.players.map(chip).join('')}</ul>`;
  const timer = '<div class="timer"><i></i></div><p class="left" id="left"></p>';
  if (r.type === 'reflex') {
    document.body.dataset.signal = s.go ? 'go' : s.fake ? 'fake' : 'wait';
    app.innerHTML = `<div class="center"><h1 class="huge">${s.go ? 'MAINTENANT !' : s.fake || 'Attendez…'}</h1></div>${done}`; if (s.fake) beep(880, 0.2, 'square');
    if (s.go) beep(1046, 0.4, 'square');
    return;
  }
  if (r.type === 'chrono') {
    app.innerHTML = `<div class="center"><p class="kind">Objectif : ${r.target} secondes</p><h1 class="huge num" id="chr"></h1></div>${done}`;
    const tick = () => { const t = performance.now() - born; $('#chr').textContent = t < 3000 ? (t / 1000).toFixed(1).replace('.', ',') : '?'; };
    tick(); clock = setInterval(tick, 50);
    return;
  }
  if (UNITS[r.type]) {
    live = {};
    app.innerHTML = `<div class="play"><h1>${RULES[r.type][0]}</h1>${timer}<ol class="arena" style="--c:${s.players.length <= 8 ? 4 : 5}">${s.players.map(p => `<li data-id="${esc(p.id)}" class="${p.online ? '' : 'off'}">${face(p.look)}<span>${esc(p.name)}</span><b>0</b></li>`).join('')}</ol></div>`;
  } else if (r.type === 'tap') {
    live = {};
    app.innerHTML = `<div class="play"><h1>Tapotez !</h1>${timer}<ol class="race" style="--n:${s.players.length}">${s.players.map(p => `<li data-id="${esc(p.id)}"><span>${esc(p.name)}</span><div><i>${face(p.look)}</i></div><b>0</b></li>`).join('')}</ol></div>`;
  } else {
    const body = r.type === 'never' ? '<p class="rule">Jamais, déjà fait, ou joker ? Répondez sur vos téléphones</p>' : r.type === 'dilemma'
      ? `<div class="answers n2 ${r.pair ? 'camps' : ''}">${r.choices.map((c, i) => `<div class="c${i ? 0 : 2}">${r.pair ? body(player(r.pair[i]).look) : ''}<span>${esc(c)}</span></div>`).join('')}</div>` : r.type === 'quiz'
      ? `<div class="answers n${r.choices.length}">${r.choices.map((c, i) => `<div class="c${i}"><b>${LETTERS[i]}</b><span>${esc(c)}</span></div>`).join('')}</div>`
      : `<p class="rule">${r.type === 'vote' ? 'Votez sur vos téléphones' : `Entrez votre estimation${r.unit ? ` en ${esc(r.unit)}` : ''} sur vos téléphones`}</p>`;
    app.innerHTML = `<div class="play"><h1>${esc(r.q)}</h1>${timer}${body}</div>${done}`;
  }
  runTimer(s);
}

function runTimer(s) {
  const total = s.elapsed + s.remaining, end = deadline;
  let last = 0;
  const tick = () => {
    const left = Math.max(0, end - performance.now()), n = Math.ceil(left / 1000);
    $('.timer i').style.transform = `scaleX(${left / total})`;
    $('#left').textContent = n;
    if (n !== last && n <= 5 && n > 0) beep(660, 0.08);
    last = n;
  };
  tick(); clock = setInterval(tick, 100);
}

function drawRace(over = []) {
  if (state?.phase === 'play' && UNITS[state.round.type]) {
    const best = Math.max(1, ...Object.values(live));
    app.querySelectorAll('.arena li').forEach(li => {
      const n = live[li.dataset.id] || 0, b = li.querySelector('b');
      if (b.textContent !== nf(n)) { b.textContent = nf(n); li.classList.remove('tick'); void li.offsetWidth; li.classList.add('tick'); }
      li.classList.toggle('lead', n === best); li.classList.toggle('ko', over.includes(li.dataset.id));
    });
    return;
  }
  if (state?.phase !== 'play' || state.round.type !== 'tap') return;
  const max = Math.max(60, ...Object.values(live));
  app.querySelectorAll('.race li').forEach(li => {
    const n = live[li.dataset.id] || 0;
    li.querySelector('div').style.setProperty('--p', n / max);
    li.querySelector('b').textContent = n;
  });
}

function renderReveal() {
  const s = state, r = s.round, res = s.result;
  if (r.type === 'duel') {
    const w = player(res.winner), n = res.right + res.wrong;
    app.innerHTML = `<div class="center"><p class="kind">${DUEL[r.game][0]}</p><h1 class="huge">${esc(w.name)} gagne !</h1>${champion(w.id, '+' + nf(res.rows.find(o => o.id === w.id)?.pts || 0) + ' points')}<p class="rule">${n ? `${res.right} pari${res.right > 1 ? 's' : ''} gagné${res.right > 1 ? 's' : ''} sur ${n}` : 'Personne n’avait parié'}</p>${seriesLine()}</div>`;
    tune(523, 659, 784, 1046); return confetti(2500);
  }
  if (r.type === 'jass' && res.jass) { const w = res.jass.winner, n = res.right + res.wrong; app.innerHTML = `<div class="play"><h1>${w === null || w < 0 ? 'Égalité !' : `${JassUI.pair(s.grid, w)} gagnent !`}</h1>${JassUI.reveal(s.grid, res.jass)}${n ? `<p class="rule">${res.right} pari${res.right > 1 ? 's' : ''} gagné${res.right > 1 ? 's' : ''} sur ${n}</p>` : ''}</div>`; tune(523, 659, 784); return confetti(1600); }
  let html = '';
  if (r.type==='split') {
    html = res.splits.length ? `<ol class="rows duos">${res.splits.slice(0, 7).map(c => `<li>${face(player(c.id).look)}<span>${esc(player(c.id).name)}</span><em>${esc(c.options[0])} <i>ou</i> ${esc(c.options[1])}</em><u>${c.votes.join(' – ')}</u><b>+${nf(res.rows.find(o => o.id === c.id)?.pts || 0)}</b></li>`).join('')}</ol>` : '<p class="rule">Personne n’a rien proposé.</p>';
  } else if ((html = creativeReveal(r, res))) {
  } else if (r.type === 'quiz') {
    html = `<div class="answers n${r.choices.length}">${r.choices.map((c, i) => `<div class="c${i} ${i === res.solution ? 'right' : 'wrong'}"><b>${i === res.solution ? '✓' : LETTERS[i]}</b><span>${esc(c)}</span><em>${res.counts[i]}</em></div>`).join('')}</div>`;
    const fast = res.rows.filter(o => o.ok).sort((a, b) => b.pts - a.pts)[0];
    html += `<p class="rule">${fast ? `Le plus rapide : ${esc(player(fast.id).name)}` : 'Personne n’a trouvé !'}</p>`;
  } else if (r.type === 'never') {
    const who = v => res.rows.filter(o => o.pick === v).map(o => chip(player(o.id))).join('') || '<li class="chip off">Personne</li>';
    html = `<div class="sides"><section><h2>Déjà fait</h2><ul class="done">${who(1)}</ul></section><section><h2>Jamais</h2><ul class="done">${who(0)}</ul></section></div>`;
  } else if (r.type === 'dilemma') {
    const faces = v => `<ul class="camp">${res.rows.filter(o => o.pick === v).map(o => `<li>${face(player(o.id).look)}</li>`).join('')}</ul>`;
    html = `<div class="answers n2 camps">${r.choices.map((c, i) => `<div class="c${i ? 0 : 2} ${res.counts[i] < Math.max(...res.counts) ? 'minor' : ''}">${r.pair ? body(player(r.pair[i]).look) : ''}<span>${esc(c)}${faces(i)}</span><em>${res.counts[i]}</em></div>`).join('')}</div>`;
  } else if (r.type === 'count') {
    const best = res.rows.filter(o => o.rank === 1);
    html = `<p class="solution big">${res.total} sur ${res.of}</p><p class="rule">${best.length ? `Au plus près : ${best.map(o => `${esc(player(o.id).name)} (${o.label})`).join(', ')}` : 'Personne n’a répondu'}</p>`;
  } else if (r.type === 'bluff') {
    const who = ids => ids.map(id => esc(player(id).name)).join(', ');
    html = `<div class="answers opts${res.opts.length > 5 ? " three" : ""}">${res.opts.map((o, i) => `<div class="c${i % 4} ${o.truth ? 'right' : o.picks.length ? '' : 'wrong'}"><span>${esc(o.text)}<small>${o.truth ? 'La vérité' : o.by.length ? `Bluff de ${who(o.by)}` : 'Bluff du jeu'}${o.picks.length ? ` · choisi par ${who(o.picks)}` : ''}</small></span><em>${o.picks.length}</em></div>`).join('')}</div>`;
  } else if (r.type === 'author') {
    html = `<ol class="rows">${res.texts.map(x => `<li>${face(player(x.id).look)}<span>« ${esc(x.text)} »<small>${esc(player(x.id).name)}</small></span><b>${x.right}/${x.of}</b></li>`).join('') || '<li><span>Aucune réponse</span></li>'}</ol>`;
  } else if (r.type === 'spy') {
    html = `<p class="solution">${esc(res.spyName)} ${res.caught ? 'est démasqué !' : 's’en sort !'}</p><div class="champ">${body(player(res.spy).look)}</div><p class="rule">Le mot du groupe : <b>${esc(res.words[0])}</b>. Celui de l’imposteur : <b>${esc(res.words[1])}</b>.</p>`;
  } else if (r.type === 'dare' || r.type === 'seven') {
    html = `<div class="champ">${body(res.hero.look)}</div><p class="solution">${res.pass ? 'Joker !' : res.ok ? 'Validé !' : 'Refusé !'}</p><p class="rule">${esc(res.hero.name)}${res.pass ? ' garde son secret' : ` : ${res.yes} pour, ${res.no} contre`}</p>`;
  } else if (r.type === 'vote') {
    const max = res.tally[0]?.n || 1;
    html = `<p class="solution">${res.solution ? esc(res.solution) : 'Aucun vote'}</p><ol class="rows">${res.tally.slice(0, 5).map(t => `<li>${face(player(t.id).look)}<span>${esc(player(t.id).name)}</span><div class="meter"><i style="width:${t.n / max * 100}%"></i></div><b>${t.n} vote${t.n > 1 ? 's' : ''}</b></li>`).join('')}</ol>`;
  } else {
    const fmt = { estimate: v => amount(v, r.unit), reflex: v => `${v} ms`, tap: v => `${v} coups`, chrono: secs, kart: v => v, bomb: v => v }[r.type] || (isArena(r.type) ? v => v : v => scoreText(r.type, v));
    const sol = { estimate: () => amount(res.solution, r.unit), chrono: () => `Objectif : ${res.solution} s` }[r.type]?.();
    const ranked = res.rows.filter(o => !o.early && !o.bet), early = res.rows.filter(o => o.early);
    html = `${sol ? `<p class="solution">${esc(sol)}</p>` : ''}<ol class="rows">${ranked.slice(0, 8).map(o => `<li><b class="rk">${o.rank}</b>${face(player(o.id).look)}<span>${esc(player(o.id).name)}</span><em>${esc(fmt(o.label))}${o.style ? ` · dérapage +${o.style}` : ''}</em><b>+${nf(o.pts)}</b></li>`).join('') || '<li><span>Aucune réponse</span></li>'}</ol>
      ${res.right + res.wrong ? `<p class="rule">${res.right} pari${res.right > 1 ? 's' : ''} gagné${res.right > 1 ? 's' : ''} sur ${res.right + res.wrong}</p>` : ''}
      ${res.fans?.length ? `<p class="rule">Pièges qui ont fait mouche : ${res.fans.map(f => `${esc(player(f.id).name)} ${f.n}`).join(', ')}</p>` : ''}
      ${early.length ? `<p class="rule">Trop tôt : ${early.map(o => esc(player(o.id).name)).join(', ')}</p>` : ''}`;
  }
  // Épreuves avec un vainqueur : il a droit à son moment
  const top = [...res.rows].filter(o => !o.bet).sort((a, b) => b.pts - a.pts)[0], star = top && top.pts >= 300 && !['split', 'vote', 'never', 'dilemma', 'dare', 'seven', 'spy', 'bomb'].includes(r.type);
  app.innerHTML = `<div class="play"><h1>${esc(r.q || RULES[r.type][0])}</h1>${star ? `<div class="with-star"><div>${html}</div>${champion(top.id, `+${nf(top.pts)} points`)}</div>` : html}${seriesLine()}</div>`;
  if (r.type === 'draw') inkAll($('#ink'), res.ink);
  tune(523, 659, 784); if (star) confetti(1600);
}

// ---------- Classement général ----------
function openHall() {
  const list = state.hall || [], drink = list.some(h => h.sips);
  who.innerHTML = `<h2>Classement général</h2>${list.length ? `<table class="hall"><tr><th></th><th></th><th>Joueur</th><th>Parties</th><th>Victoires</th>${drink ? '<th>Gorgées</th>' : ''}<th>Points</th></tr>${list.slice(0, 20).map((h, i) => `<tr><td class="rk">${i + 1}</td><td>${face(h.look)}</td><td>${esc(h.name)}</td><td>${h.games}</td><td>${h.wins}</td>${drink ? `<td>${h.sips}</td>` : ''}<td><b>${nf(h.points)}</b></td></tr>`).join('')}</table>` : '<p>Il se remplira à la fin de la première partie.</p>'}<div class="row"><button class="main" data-a="">Fermer</button>${list.length ? '<button class="ghost" data-a="new">Nouvelle soirée</button>' : ''}</div>`;
  who.onclick = e => { const b = e.target.closest('button'); if (!b && e.target !== who) return; if (b?.dataset.a === 'new') { if (!confirm('Remettre le classement général à zéro ? C’est définitif.')) return; net.send({ t: 'newnight' }); } who.close(); };
  who.showModal();
}

// Le classement part des anciennes places puis glisse vers les nouvelles.
function renderScores() {
  const before = p => Math.max(0, p.score - p.gain), now = [...state.players].sort((a, b) => b.score - a.score), old = [...now].sort((a, b) => before(b) - before(a));
  const n = now.length, cols = n > 10 ? 2 : 1, perCol = Math.ceil(n / cols);
  const place = i => `left:${cols === 1 ? 0 : Math.floor(i / perCol) * 51}%;top:${(i % perCol) * 100 / perCol}%`;
  app.innerHTML = `<div class="play"><h1>${state.idx < 0 ? 'Prêts ?' : state.total >= 12 ? mots(['Camp de base', 'La montée', 'Dernière ligne droite'], ['Acte I · Échauffement','Acte II · Les dossiers','Acte III · Dernière ligne droite'])[Math.min(2, Math.floor(3 * state.idx / state.total))] : 'Classement'}</h1>${crewBar()}<ol class="board ${cols > 1 ? 'two' : ''}" style="--rows:${perCol}">${now.map(p => `<li data-id="${esc(p.id)}" class="${crewOf(p)} ${p.online ? '' : 'off'}" style="${place(old.indexOf(p))}"><b class="rk">${old.findIndex(o => before(o) === before(p)) + 1}</b>${face(p.look)}<span>${esc(p.name)}${p.immune ? ' <small>🛡️</small>' : ''}${state.settings.drink && p.sips ? ` <small>🍺 ${p.sips}</small>` : ''}</span><em>${p.gain ? `+${nf(p.gain)}` : ''}</em><b class="pts">${nf(before(p))}</b></li>`).join('')}</ol></div>`;
  const items = [...app.querySelectorAll('.board li')];
  setTimeout(() => {
    if (state.phase !== 'scores') return;
    const t0 = performance.now();
    items.forEach((li, i) => { li.style.cssText = place(i); li.querySelector('.rk').textContent = now[i].rank; li.classList.toggle('up', old.indexOf(now[i]) > i); });
    requestAnimationFrame(function count(t) {
      const k = Math.min(1, Math.max(0, (t - t0) / 800));
      items.forEach((li, i) => { li.querySelector('.pts').textContent = nf(Math.round(before(now[i]) + (now[i].score - before(now[i])) * k)); });
      if (k < 1) requestAnimationFrame(count);
    });
  }, 900);
}

// ---------- Barre du bas : le classement, toujours visible ----------
function renderBar() {
  const s = state, canNext = ['teams', 'reveal', 'drinks', 'scores'].includes(s.phase) || (s.phase === 'end' && s.finale && s.finale.step !== 'final'), end = s.phase === 'end';
  bar.hidden = false;
  bar.innerHTML = `<ol class="strip" id="strip"></ol>${s.rule ? `<span class="curse">📜 ${esc(s.rule)}</span>` : ''}
    <span class="grow"></span><span class="joincode">Code <b>${esc(s.code)}</b></span>${soundButton()}
    ${end ? '' : `<label class="check"><input type="checkbox" id="auto" ${s.settings.auto ? 'checked' : ''}> Auto</label>`}
    <button class="ghost" id="stop">${end ? (s.quick ? 'Retour au salon' : 'Rejouer') : 'Arrêter'}</button>${s.phase === 'teams' ? '<button class="ghost" id="mixer">🎲 Mélanger</button>' : ''}${end && s.quick ? `<button class="${s.replay ? 'ghost' : 'main'}" id="again">Encore une</button>` : ''}${s.replay ? `<button class="${end ? 'main' : 'ghost'}" id="rv" ${s.rematch ? 'disabled' : ''}>⚔️ ${s.rematch ? 'Revanche demandée' : 'Revanche'}</button>` : ''}
    ${canNext ? '<button class="main" id="nx">Suite</button>' : ''}`;
  drawStrip();
  $('#stop').onclick = () => { if (end || confirm('Arrêter la partie et revenir à l’accueil ? Les scores seront perdus.')) net.send({ t: 'lobby' }); };
  if ($('#again')) $('#again').onclick = () => net.send({ t: 'quick', ...s.quick });
  if ($('#rv')) $('#rv').onclick = () => net.send({ t: 'rematch' });
  if ($('#mixer')) $('#mixer').onclick = () => net.send({ t: 'shuffle' });
  if ($('#auto')) $('#auto').onchange = e => net.send({ t: 'settings', settings: { auto: e.target.checked } });
  if (canNext) $('#nx').onclick = goNext;
}
// Les premiers et le dernier. Pendant les résultats, les points affichés restent ceux d'avant : le classement les révèle.
function drawStrip() {
  const el = $('#strip'); if (!el) return; if (state.phase === 'end' && ['podium', 'shame', 'teams'].includes(state.finale?.step)) { el.innerHTML = ''; return; } const list = [...state.players].sort((a, b) => b.score - a.score);
  if (!list.some(p => p.score)) { el.innerHTML = ''; return; }
  const li = (p, m) => `<li>${m}${face(p.look)}<span>${esc(p.name)}</span><b>${nf(p.score)}</b></li>`;
  if (state.teams) { el.innerHTML = [0, 1].map(t => `<li class="crew${t}"><span>${CREWS[t]}</span><b>${nf(state.teams[t].score)}</b></li>`).join('') + li(list[0], '<i>🥇</i>') + li(list.at(-1), '<i>🐌</i>'); return; }
  el.innerHTML = list.slice(0, 3).map((p, i) => li(p, `<i>${['🥇', '🥈', '🥉'][i]}</i>`)).join('') + (list.length > 3 ? li(list.at(-1), '<i>🐌</i>') : '');
}
const goNext = () => net.send({ t: 'next', seen: state.seen });
document.addEventListener('keydown', e => {
  if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(e.target.tagName) || editor.open || setupBox.open || who.open || !midnight.hidden || !state) return;
  if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); goNext(); }
});

// ---------- Musique ----------
let arcadeMix = store.get('arcadeMix') === true; const mixName = () => (arcadeMix ? '♫ Arcade' : '♫ Sud');
// Partage de connexion allumé après coup : le QR code suit la nouvelle adresse
if (/^(localhost|127\.)/.test(location.hostname)) setInterval(async () => { if (state?.phase !== 'lobby' || !join) return; try { const n = await (await fetch(`/api/join?c=${state.code}`)).json(); if (n.link === join.link) return; join = n; if ($('.lobby .qr')) { $('.lobby .qr').innerHTML = n.svg; $('.lobby .link').innerHTML = address(); } } catch {} }, 8000);
let music = null, song = '', volume = store.get('volume') ?? 2;
const LOUD = [0, 0.2, 0.42], soundButton = () => `<button class="ghost sound" title="Musique">${!audio || audio.state !== 'running' ? '🔈 Son' : ['🔇', '🔉', '🔊'][volume]}</button>`;
function jukebox(name, o = {}) { song = [name, o]; if (!audio || audio.state !== 'running') return; music ||= Music.create(audio); music.volume(LOUD[volume]); music.play(name, {...o, arcade:arcadeMix}); }
function wakeAudio() { try { audio ||= new AudioContext(); audio.resume().then(() => { if (song) jukebox(...song); document.querySelectorAll('.sound').forEach(b => { b.outerHTML = soundButton(); }); }); } catch {} }
['pointerdown', 'keydown'].forEach(n => document.addEventListener(n, () => { if (!audio || audio.state !== 'running') wakeAudio(); }));
document.addEventListener('click', e => { const b = e.target.closest('.sound'); if (!b) return; if (!b.textContent.includes("🔈")) { volume = (volume + 2) % 3; store.set('volume', volume); music?.volume(LOUD[volume]); b.outerHTML = soundButton(); } });
// Chaque jeu a son morceau, qui porte le nom de l'épreuve ; un moment de la soirée, un morceau
function pickSong(s) {
  if (!midnight.hidden) return jukebox('victoire');
  if (s.phase === 'lobby') return jukebox('lobby');
  if (s.phase === 'scores' || s.phase === 'teams') return jukebox('scores');
  if (s.phase === 'end') { const f = s.finale?.step; return f === 'teams' ? jukebox('victoire') : f === 'podium' ? (song[0] === 'victoire' ? 0 : jukebox('podium')) : f === 'shame' ? jukebox('sante') : jukebox('generique'); }
  if (s.phase === 'drinks') return jukebox(['wheels', 'cups', 'gift'].includes(s.bar?.step) ? 'roue' : 'sante');
  const type = s.round?.type === 'split' ? 'dilemma' : s.round?.type === 'duel' ? (s.round.game === 'draw' ? 'cowboy' : s.round.game) : s.round?.type; if (Music.names.includes(type)) jukebox(type, type === 'kart' && s.phase !== 'play' ? { rate: 0.8 } : {});
}

// ---------- Minuit ----------
let mnClock = null;
function openMidnight() {
  if (!midnight.hidden) return;
  net.send({ t: 'pause' });
  [setupBox, editor, who].forEach(d => d.open && d.close()); setTimeout(() => pickSong(state), 50);
  const target = new Date(); target.setHours(24, 0, 0, 0);
  const newYear = target.getMonth() === 0 && target.getDate() === 1, year = target.getFullYear();
  midnight.hidden = false;
  midnight.innerHTML = `<p>${newYear ? `Avant ${year}` : 'Avant minuit'}</p><h1 id="mnt"></h1><button class="ghost" id="mnx">Revenir au jeu</button>`;
  $('#mnx').onclick = closeMidnight;
  let last = null;
  const tick = () => {
    const left = Math.ceil((target - Date.now()) / 1000);
    if (left === last) return;
    last = left;
    if (left <= 0) {
      clearInterval(mnClock);
      midnight.className = 'boom';
      midnight.querySelector('p').textContent = newYear ? 'Bonne année' : 'Il est';
      $('#mnt').textContent = newYear ? year : 'minuit !';
      confetti(20000); tune(523, 659, 784, 1046, 1318, 1568);
      net.send({ t: 'party', year: newYear ? year : 0 });
      return;
    }
    midnight.className = left <= 10 ? 'final' : '';
    const h = Math.floor(left / 3600), m = Math.floor(left % 3600 / 60), pad = n => String(n).padStart(2, '0');
    $('#mnt').textContent = left <= 60 ? left : (h ? `${h}:` : '') + `${pad(m)}:${pad(left % 60)}`;
    if (left <= 10) beep(left === 1 ? 1046 : 784, 0.25, 'square');
  };
  tick(); mnClock = setInterval(tick, 50);
}
function closeMidnight() { clearInterval(mnClock); midnight.hidden = true; midnight.className = ''; net.send({ t: 'resume' }); }
// Le 31 décembre, le compte à rebours s'ouvre tout seul une minute avant minuit.
setInterval(() => {
  const d = new Date();
  if (!partied && state && d.getMonth() === 11 && d.getDate() === 31 && d.getHours() === 23 && d.getMinutes() === 59) { partied = true; openMidnight(); }
}, 1000);

// ---------- Mes questions ----------
function openEditor() { drawEditor(); editor.showModal(); }
function drawEditor(type = 'quiz') {
  const fields = {
    quiz: `<label>Question<input name="q" maxlength="200" required></label><label>Bonne réponse<input name="c0" maxlength="80" required></label><label>Mauvaise réponse<input name="c1" maxlength="80" required></label><label>Mauvaise réponse (facultatif)<input name="c2" maxlength="80"></label><label>Mauvaise réponse (facultatif)<input name="c3" maxlength="80"></label>`,
    estimate: `<label>Question<input name="q" maxlength="200" required></label><label>Réponse (un nombre)<input name="answer" type="number" step="any" required></label><label>Unité (facultatif)<input name="unit" maxlength="20" placeholder="km, ans, euros…"></label>`,
    vote: `<label>Question<input name="q" maxlength="200" required placeholder="Qui serait capable de… ?"></label>`,
  };
  editor.innerHTML = `<header><h2>Mes questions</h2><button class="ghost" id="ex">Fermer</button></header>
    <p>Elles passent en priorité dans la partie et restent enregistrées dans ce navigateur.</p>
    <form id="ef"><label>Type<select name="type">${['quiz', 'estimate', 'vote'].map(t => `<option value="${t}" ${t === type ? 'selected' : ''}>${RULES[t][0]}</option>`).join('')}</select></label>${fields[type]}<button class="main">Ajouter</button></form>
    <ul>${custom.map((c, i) => `<li><span>${esc(c.q)}</span><button class="ghost" data-del="${i}">Supprimer</button></li>`).join('')}</ul>
    <footer><button class="ghost" id="exp" ${custom.length ? '' : 'disabled'}>Exporter</button><label class="ghost file">Importer<input type="file" accept=".json,application/json" id="imp"></label></footer>`;
  const save = () => { store.set('custom', custom); net.send({ t: 'custom', list: custom }); drawEditor(type); };
  $('#ex').onclick = () => editor.close();
  $('#ef [name=type]').onchange = e => drawEditor(e.target.value);
  $('#ef').onsubmit = e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target)), q = f.q.trim();
    if (!q) return;
    if (type === 'quiz') custom.push({ type, q, choices: [f.c0, f.c1, f.c2, f.c3].map(c => c.trim()).filter(Boolean), answer: 0 });
    if (type === 'estimate') custom.push({ type, q, answer: Number(f.answer), unit: f.unit.trim() });
    if (type === 'vote') custom.push({ type, q });
    save();
    $('#ef [name=q]').focus();
  };
  editor.querySelector('ul').onclick = e => { const i = e.target.dataset.del; if (i !== undefined) { custom.splice(i, 1); save(); } };
  $('#exp').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(custom, null, 2)], { type: 'application/json' }));
    a.download = 'mes-questions.json'; a.click();
  };
  $('#imp').onchange = async e => {
    try {
      const list = JSON.parse(await e.target.files[0].text());
      if (!Array.isArray(list)) throw 0;
      const ok = list.filter(x => x && typeof x.q === 'string' && ['quiz', 'estimate', 'vote'].includes(x.type) && !custom.some(c => c.q === x.q));
      custom.push(...ok); save();
    } catch { alert('Ce fichier ne contient pas de questions exportées depuis le jeu.'); }
  };
}

// Ajuster la typographie après le rendu, sans modifier les surfaces 3D ou les commandes.
let readingFrame = 0;
function resetReading() {
  cancelAnimationFrame(readingFrame);
  app.classList.remove('readable','compact');
  app.style.removeProperty('font-size');
}
function scheduleReading() {
  resetReading();
  const content = app.querySelector(':scope > .center, :scope > .play');
  if (!content || !content.querySelector('h1,.rule,.answers') ||
      content.querySelector('canvas,.arena,.board,.race,.race3d,.studio,.mapshow') || innerWidth <= 800) return;
  readingFrame = requestAnimationFrame(() => {
    if (!content.isConnected) return;
    app.classList.add('readable');
    const fits = () => app.scrollHeight <= app.clientHeight+2 && app.scrollWidth <= app.clientWidth+2;
    if (!fits()) app.classList.add('compact');
    for (let percent=96; percent>=64 && !fits(); percent-=4) app.style.fontSize=percent+'%';
    app.scrollTop=0;
  });
}
addEventListener('resize',scheduleReading);
document.fonts?.ready.then(scheduleReading);
warnScreen();
