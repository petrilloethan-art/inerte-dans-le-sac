const app = $('#app');
const urlCode = (new URLSearchParams(location.search).get('c') || '').toUpperCase().slice(0, 4);
let rank = null; // ma place en direct pendant un mini-jeu
let session = store.get('player') || {};   // { code, token }
let profile = store.get('profile') || {};
profile = { name: profile.name || '', look: profile.look || randomLook() };
if (!SOIR && profile.look.held > 8) profile.look.held = 0;
let catalog = null, panel = null; // panel : « setup » ou « look », ouverts depuis le salon
let drawKart = null; // met à jour l'écran pendant une course
let garage = null;   // présentoir 3D du vestiaire
let state = null, key = '', wanted = null, stopMini = null, retries = 0, clock = null, dead = false;
if (urlCode && session.code !== urlCode) session = {};

const net = connect(() => {
  if (session.token) wanted = { t: 'join', code: session.code, token: session.token };
  if (wanted) net.send({ ...wanted, soir: SOIR }); else showJoin();
}, m => {
  if (dead) return;
  if (m.t === 'joined') {
    session = { code: m.code, token: m.token };
    catalog = m.catalog;
    store.set('player', session);
    wanted = { t: 'join', ...session };
    retries = 0;
    keepAwake();
  } else if (m.t === 'state') { state = m; render(); }
  else if (m.t === 'dash') { if (state) state.kart = m.d; drawKart?.(m.d); }
  else if (m.t === 'nope') nope?.(m.close);
  else if (m.t === 'rank') { rank = m; }
  else if (m.t === 'ailleurs') location.replace(`/jouer?c=${encodeURIComponent(m.code)}`);
  else if (m.t === 'noroom') {
    // Après un redémarrage du serveur, la TV met quelques secondes à restaurer la partie.
    if (session.token && retries++ < 10) {
      if (!state) app.innerHTML = '<div class="center"><h1>On te reconnecte…</h1></div>';
      setTimeout(() => wanted && net.send({ ...wanted, soir: SOIR }), 2000);
    } else { forget(); showJoin('Aucune partie avec ce code. Vérifie celui affiché sur la TV.'); }
  } else if (m.t === 'needname') { forget(); showJoin(); }
  else if (m.t === 'error') { if (state) alert(m.msg); else { forget(); showJoin(m.msg); } }
  else if (m.t === 'kicked') { forget(); finalScreen('Tu as été retiré de la partie', 'Tu peux rejoindre à nouveau si c’était une erreur.'); }
  else if (m.t === 'replaced') finalScreen('Partie ouverte ailleurs', 'Tu joues maintenant dans un autre onglet.');
  else if (m.t === 'party') party(m.year);
});

function forget() { session = {}; panel = null; wanted = null; retries = 0; state = null; key = ''; store.del('player'); }
function finalScreen(title, text) {
  dead = true; net.stop(); clearInterval(clock);
  app.innerHTML = `<div class="center"><h1>${title}</h1><p>${text}</p><button class="main" onclick="location.reload()">Revenir au jeu</button></div>`;
}

function showJoin(error) {
  key = '';
  const code = urlCode || '';
  app.innerHTML = `<form class="join">
    ${SOIR ? `<img class="sac" src="${JEU.logo}" alt=""><p class="logo">${JEU.nom}</p>` : `<img class="sac cordee" src="${JEU.logo}" alt="La Grande Cordée, #jaipastriché">`}<h1>Rejoins la partie</h1>
    ${error ? `<p class="error" role="alert">${esc(error)}</p>` : ''}
    <label>Code affiché sur la TV<input id="code" value="${esc(code)}" maxlength="4" autocapitalize="characters" autocomplete="off" required pattern="[A-Za-z]{4}"></label>
    <label>Ton prénom ou pseudo<input id="name" value="${esc(profile.name)}" maxlength="14" autocomplete="off" required></label>
    <div class="hello">${body(profile.look)}<button type="button" class="ghost" id="dress">Habiller mon personnage</button></div>
    <button class="main">Jouer</button>
  </form>`;
  $('#dress').onclick = () => { profile.name = $('#name').value.trim(); const typed = $('#code').value; wardrobe(() => { showJoin(); $('#code').value = typed; }); };
  $('.join').onsubmit = e => {
    e.preventDefault();
    profile.name = $('#name').value.trim();
    if (!profile.name) return;
    store.set('profile', profile);
    wanted = { t: 'join', code: $('#code').value.toUpperCase(), name: profile.name, look: profile.look };
    net.send({ ...wanted, soir: SOIR });
  };
}

// ---------- Vestiaire ----------
let part = PARTS[0].id;
function wardrobe(done) {
  const p = PARTS.find(x => x.id === part), l = profile.look, pal = p.color ? p.palette || COLORS : [];
  const same = p.garage && garage ? $('.mirror canvas') : null; if (!same) { garage?.stop(); garage = null; } // d'un choix à l'autre, le même garage continue de tourner
  app.innerHTML = `<div class="wardrobe"><div class="mirror">${p.garage ? '<canvas></canvas>' : body(l)}</div>
    <nav class="tabs">${PARTS.map(x => `<button data-p="${x.id}" aria-pressed="${x.id === part}">${x.name}</button>`).join('')}</nav>
    <div class="swatches">${pal.map((c, i) => `<button data-c="${i}" style="--c:${c}" aria-label="Couleur ${i + 1}" aria-pressed="${(l[p.color] | 0) % pal.length === i}"></button>`).join('')}</div>
    <div class="models">${p.options.map((n, i) => `<button data-o="${i}" aria-pressed="${(l[p.id] | 0) === i}">${p.garage ? `<i>${p.icons[i]}</i><span>${n}</span>${p.notes ? `<small>${p.notes[i]}</small>` : ''}</button>` : `${avatarSVG({ ...l, [p.id]: i }, p.id === 'held' ? 'held' : ['hat', 'glasses', 'hair', 'face'].includes(p.id) ? 'head' : 'body')}<span>${n}</span></button>`}`).join('')}</div>
    <div class="foot"><button class="ghost" id="rand">🎲 Au hasard</button><button class="main" id="ok">C’est moi !</button></div></div>`;
  if (same) { $('.mirror canvas').replaceWith(same); garage.set(profile.look); }
  else if (p.garage) import('/rides.js').then(({ showroom }) => { const c = $('.mirror canvas'); if (c && !garage) garage = showroom(c, profile.look); }).catch(() => {});
  const redo = f => { const y = $('.models').scrollTop; f(); wardrobe(done); $('.models').scrollTop = y; };
  $('.tabs [aria-pressed=true]').scrollIntoView({ block: 'nearest', inline: 'center' });
  $('.tabs').onclick = e => { const b = e.target.closest('button'); if (b) { part = b.dataset.p; wardrobe(done); } };
  $('.swatches').onclick = e => { const b = e.target.closest('button'); if (b) redo(() => { l[p.color] = +b.dataset.c; }); };
  $('.models').onclick = e => { const b = e.target.closest('button'); if (b) redo(() => { l[p.id] = +b.dataset.o; if(p.id==='top'&&l.top===7)Object.assign(l,{pants:6,shoes:1,shoesC:9,hat:9,held:0}); }); };
  $('#rand').onclick = () => redo(() => { profile.look = randomLook(); });
  $('#ok').onclick = () => { garage?.stop(); garage = null; store.set('profile', profile); done(); };
}

const answer = v => net.send({ t: 'answer', v });
const buzz = p => navigator.vibrate?.(p);

// Trois gros boutons : gobelet à gauche, au milieu, à droite, ou trois cadeaux. Redessinés une seule fois par étape.
function pickTrio({ bar: b, remaining, elapsed }, top) {
  const cups = b.step === 'cups', mine = cups ? b.mine : b.picked, open = b.stage === 'pick' && !Number.isInteger(mine);
  if ($('.trio')?.dataset.no !== String(b.no)) {
    app.innerHTML = `${top}<p class="q"></p><div class="trio ${b.step}" data-no="${b.no}">${(cups ? ['Gauche', 'Milieu', 'Droite'] : b.gifts).map((t, i) => `<button type="button" class="c${i}" data-v="${i}" disabled>${cups ? CUP : ''}<span>${esc(t)}</span></button>`).join('')}</div><div class="timer trio-time"></div>`;
    $('.trio').onclick = e => { const x = e.target.closest('button'); if (x && !x.disabled) { net.send({ t: b.step, v: +x.dataset.v }); buzz(30); } };
  }
  $('.q').textContent = open ? (cups ? 'Choisis ton gobelet !' : 'Choisis ton cadeau !') : b.stage === 'mix' ? 'Suis les gobelets !' : 'Regarde la TV !';
  document.querySelectorAll('.trio button').forEach((x, i) => { x.disabled = !open; x.classList.toggle('on', i === mine); });
  // Le temps qui reste, juste aussi après un rechargement
  const time = $('.trio-time'); time.innerHTML = open ? '<i></i>' : '';
  if (open) { time.firstChild.animate([{ transform: `scaleX(${remaining / (elapsed + remaining || 1)})` }, { transform: 'scaleX(0)' }], { duration: remaining, fill: 'forwards' }); buzz([100, 60, 100]); }
}

function render() {
  const s = state, me = s.me;
  if (s.phase !== 'lobby' && !(s.phase === 'end' && panel === 'quick')) { panel = null; garage?.stop(); garage = null; }
  if (panel === 'look' || (panel === 'quick' && s.phase === 'end')) return;
  if (panel === 'setup' && s.chef) return drawSetup();
  if (panel === 'quick' && s.chef) return drawQuick();
  panel = null;
  if (s.phase === 'play' && s.jass && !s.paused) { if (key !== 'jass') { key = 'jass'; clearInterval(clock); drawKart = null; stopMini?.(); stopMini = null; document.body.dataset.signal = ''; app.innerHTML = ''; } return JassUI.phone(app, s, { answer, buzz, next: () => net.send({ t: 'next', seen: s.seen }) }); }
  const trio = s.phase === 'drinks' && ['cups', 'gift'].includes(s.bar?.step) && (s.bar.id === me.id || !!s.bar.ids?.includes(me.id)); // c'est à moi de choisir un gobelet ou un cadeau
  const k = [s.phase, trio ? [s.bar.stage, s.bar.mine, s.bar.picked] : s.chef && s.bar?.stage, s.rematch, s.replay, s.phase === 'teams' ? JSON.stringify([me.team, s.crew]) : '', s.idx, s.go, s.fake, JSON.stringify([s.bar?.no, s.finale?.step, s.drink, s.rule, s.st?.stage === 'paint' ? [s.st.stage, s.st.hero.id, s.st.word] : s.st, s.phase === 'bet' ? s.bet : 0, !!s.options]), s.duel ? [s.duel.bet, s.duel.d?.stage, s.duel.d?.n, s.duel.side >= 0 && s.duel.d?.picks[s.duel.side]].join() : '', me.done, s.chef, s.paused, s.phase === 'lobby' || s.phase === 'scores' || s.phase === 'end' ? `${me.rank}/${me.of}/${me.score}/${JSON.stringify(me.look)}` : ''].join('|');
  if (k === key) return;
  key = k;
  clearInterval(clock);
  drawKart = null;
  stopMini?.(); stopMini = null;
  document.body.dataset.signal = '';
  const top = `<header class="me ${crewOf(me)}"><span>${face(me.look)} ${esc(me.name)}</span><b>${s.phase !== 'lobby' && me.of > 1 ? `<small>${me.immune ? '🛡️ ' : ''}${s.drink && me.sips ? `🍺 ${me.sips} · ` : ''}${me.rank}${me.rank === 1 ? 'er' : 'e'}</small> ` : ''}${nf(me.score)}</b></header>${s.rule ? `<p class="curse">📜 ${esc(s.rule)}</p>` : ''}`;
  const center = (h, p = '', extra = '') => { app.innerHTML = `${top}<div class="center"><h1>${h}</h1>${p ? `<p>${p}</p>` : ''}${extra}</div>`; };
  const again = s.chef && !s.paused && s.replay ? `<button class="${s.phase === 'end' ? 'main' : 'ghost'}" id="rv" ${s.rematch ? 'disabled' : ''}>⚔️ ${s.rematch ? 'Revanche demandée' : 'Revanche'}</button>` : '';
  const next = s.chef && !s.paused ? again + '<button class="main" id="next">Suite</button><p class="hint">Tu es chef de partie : c’est toi qui fais avancer le jeu.</p>' : '';

  if (s.paused) center('Tous devant la TV !', 'Le compte à rebours est lancé.');
  else if (s.phase === 'lobby') {
    center('Tu es dans la partie', s.chef ? 'Tu es le meneur : à toi de choisir les jeux.' : 'Regarde la TV, ça démarre bientôt.', `<div class="hero">${body(me.look)}</div><div class="emotes">${EMOTES.map(e => `<button type="button" data-e="${e.id}"><i>${e.icon}</i>${e.name}</button>`).join('')}</div>${s.chef ? '<button class="main" id="prep">Tournoi</button><button class="ghost" id="one">Jeu libre</button>' : ''}<button class="ghost" id="dress">Changer de tenue</button>`);
    if (s.chef) { $('#prep').onclick = () => { panel = 'setup'; drawSetup(); }; $('#one').onclick = () => { panel = 'quick'; drawQuick(); }; }
    $('.emotes').onclick = e => { const b = e.target.closest('button'); if (!b) return; net.send({ t: 'emote', e: b.dataset.e }); playEmote($('.hero'), b.dataset.e); buzz(25); };
    $('#dress').onclick = () => { panel = 'look'; profile.look = { ...me.look }; wardrobe(() => { panel = null; key = ''; net.send({ t: 'look', look: profile.look }); render(); }); };
  }
  else if (s.phase === 'teams') {
    const mine = me.team === 0 || me.team === 1, mates = mine ? s.teams[me.team].ids.length - 1 : 0;
    center(mine ? `Tu joues pour les ${CREWS[me.team]}` : 'Deux équipes', mine ? `Avec ${mates} coéquipier${mates > 1 ? 's' : ''}. Regarde la TV.` : '', `${s.crew ? `<p class="hint">Touche quelqu’un pour le changer de camp.</p><div class="voters crewpick">${s.crew.map(o => `<button data-id="${esc(o.id)}" class="crew${o.team}">${face(o.look)}<span>${esc(o.name)}</span></button>`).join('')}</div><button class="ghost" id="mixer">🎲 Mélanger</button>` : `<div class="hero">${body(me.look)}</div>`}${next}`);
    if (s.crew) { $('.crewpick').onclick = e => { const b = e.target.closest('button'); if (b) { net.send({ t: 'swap', id: b.dataset.id }); buzz(20); } }; $('#mixer').onclick = () => net.send({ t: 'shuffle' }); }
  }
  else if (s.phase === 'intro') {
    if (s.duel) {
      const [name, rule] = DUEL[s.round.game], foe = s.duel.fighters[1 - s.duel.side];
      if (s.duel.side >= 0) { buzz([100, 60, 100]); center('À toi de te battre !', `Contre ${esc(foe.name)}. ${name} : ${rule}`, `${placeTag(s.round)}<div class="hero">${body(foe.look)}</div>`); }
      else center('Duel !', `${esc(s.duel.fighters[0].name)} contre ${esc(s.duel.fighters[1].name)}. Prépare ton pari.`);
    } else {
    const [name, rule] = RULES[s.round.type];
    if (s.round.type === 'kart' && s.racing) { buzz([100, 60, 100]); center('Tu cours !', 'Regarde la TV. Ton téléphone est la manette : gauche et droite pour tourner, « Dérape » dans les virages, et l’objet se lance devant ou derrière.', `${placeTag(s.round)}<div class="hero">${body(me.look)}</div>`); }
    else if (s.round.type === 'jass') { const i = s.grid.findIndex(p => p.id === me.id); if (i >= 0) { buzz([100, 60, 100]); const o = s.grid[(i + 2) % 4]; center(`Tu joues avec ${esc(o.name)}`, `${s.round.goal ? `On part de ${s.round.goal}, les premiers à zéro gagnent.` : 'Une seule donne.'} Contre ${JassUI.pair(s.grid, 1 - (i & 1))}.`, `${placeTag(s.round)}<div class="hero">${body(o.look)}</div>`); } else center(name, `Cette fois, tu paries. À table : ${s.grid.map(g => esc(g.name)).join(', ')}.`); }
    else if (s.grid && s.racing) { buzz([100, 60, 100]); center(name, `${rule} Tout se passe sur la TV : pouce gauche pour bouger, pouce droit sur les boutons.`, `${placeTag(s.round)}<div class="hero">${body(me.look)}</div>`); }
    else if (s.grid) center(name, `Cette fois, tu paries. En piste : ${s.grid.map(g => esc(g.name)).join(', ')}.`);
    else if (s.round.type === 'kart') center('Course de karts', `Tu paries, puis tu lances des pièges. En piste : ${s.grid.map(g => esc(g.name)).join(', ')}.`);
    else { center(name, rule, `${placeTag(s.round)}${s.double ? '<p class="double">Dernière épreuve : points doublés</p>' : ''}${placeOf(s.round) === 'tel' ? '<b class="depart5" id="left"></b>' : ''}`); countIn(s.remaining, n => { if (n === 1) buzz(40); }); }
    }
  }
  else if (s.phase === 'bet') renderBet(s, top, center);
  else if (s.phase === 'play' && s.duel) renderDuel(s, top, center);
  else if (s.phase === 'play') renderPlay(s, top, center);
  else if (s.phase === 'reveal') {
    const o = s.outcome, t = s.round.type;
    let h = `+${nf(me.gain)} points`, p = '';
    if (t === 'duel') { if (o.missed) { h = 'Pas de pari'; p = 'Tente ta chance au prochain duel.'; } else if (o.fighter) p = o.ok ? 'Tu gagnes le duel !' : 'Perdu, mais bien tenté.'; else { if (!o.ok) h = 'Pari perdu'; p = o.ok ? 'Bien vu, pari gagné !' : 'Tu avais misé sur l’autre.'; } }
    else if (o.missed && s.grid) { h = 'Pas de pari'; p = 'Mise sur quelqu’un la prochaine fois.'; }
    else if (o.missed) { h = 'Pas de réponse'; p = 'Trop tard pour celle-ci.'; }
    else if (o.early) { h = 'Trop tôt !'; p = 'Il fallait attendre le vert.'; }
    else if (o.msg) { p = esc(o.msg); if (!me.gain) h = 'Raté'; }
    else if (t === 'quiz') { if (!o.ok) { h = 'Raté'; p = 'La bonne réponse est sur la TV.'; } else p = 'Bonne réponse !'; }
    else if (o.pass) p = 'Joker utilisé, ta réponse reste secrète.';
    else if (t === 'never') p = o.pick === 1 ? 'Tu l’as déjà fait !' : 'Jamais, donc.';
    else if (t === 'dilemma') p = o.ok ? 'Tu es avec la majorité.' : 'Tu es dans la minorité.';
    else if (t === 'vote') p = o.ok ? 'Tu as voté comme la majorité.' : 'La majorité a voté autrement.';
    else if (t === 'estimate') p = `Tu as dit ${esc(amount(o.label, s.round.unit))}. Tu es n° ${o.rank}.`;
    else if (t === 'reflex') p = `${o.label} ms. Tu es n° ${o.rank}.`;
    else if (t === 'chrono') p = `${secs(o.label)} pour un objectif de ${s.round.target} s. Tu es n° ${o.rank}.`;
    else if (t === 'kart' && o.bet) { p = (o.ok ? 'Bien vu, pari gagné !' : o.none ? '' : 'Ton pilote n’a pas gagné.') + (o.hits ? ` Tes pièges ont touché ${o.hits} fois.` : ''); if (!o.ok && !me.gain) h = 'Pari perdu'; }
    else if (t === 'kart') p = `Tu finis n° ${o.rank} (${esc(o.label)}).`;
    else if (t === 'bomb') p = o.rank === 1 ? 'Tu as survécu à toutes les bombes.' : `Tu as ${esc(o.label)}.`;
    else if (s.grid && o.bet) { p = o.ok ? 'Bien vu, pari gagné !' : 'Ton favori n’a pas gagné.'; if (!o.ok) h = 'Pari perdu'; }
    else if (s.round.type === 'jass' && s.grid) { const i = s.grid.findIndex(g => g.id === me.id); if (o.rank > 1) h = 'Perdu…'; p = `Avec ${esc(s.grid[(i + 2) % 4].name)} : ${o.label === 'sortis' ? 'vous êtes sortis les premiers' : esc(o.label.replace('reste', 'il vous restait'))}.`; }
    else if (s.grid) p = `Tu finis n° ${o.rank} : ${esc(o.label)}.`;
    else if (UNITS[t]) p = `${scoreText(t, o.label)}. Tu es n° ${o.rank}.`;
    else if (t === 'tap') p = `${o.label} coups. Tu es n° ${o.rank}.`;
    center(h, p, next);
    buzz(me.gain ? [40, 40, 80] : 150);
  }
  else if (s.phase === 'scores') center(`${me.rank}${me.rank === 1 ? 'er' : 'e'} sur ${me.of}`, `${nf(me.score)} points${me.rank === me.of && me.of > 2 ? '. Réveille-toi.' : ''}`, next);
  else if (s.phase === 'drinks') {
    const b = s.bar || {}, mine = b.step === 'pour' && b.ids.includes(me.id), water = b.water?.includes(me.id);
    if (b.step === 'wheels') { const me2 = b.lose?.ids.includes(me.id) ? 'La roue décide de ton sort…' : b.win?.id === me.id ? 'Ta récompense tourne !' : 'Regarde la TV !'; center(me2, b.win?.id === me.id ? 'Tu as gagné la manche.' : '', `<div class="mini-wheel ${b.lose?.ids.includes(me.id) ? 'lose' : ''}"></div>${next}`); if (b.lose?.ids.includes(me.id) || b.win?.id === me.id) buzz([60, 60, 60]); }
    else if (trio) pickTrio(s, top);
    else if (b.step === 'cups' || b.step === 'gift') center('Regarde la TV !', '', next);
    else if (b.step === 'choose') {
      if (s.options) { app.innerHTML = `${top}<p class="q">${esc(b.title)}</p><div class="voters">${s.options.map(o => `<button data-id="${esc(o.id)}">${face(o.look)}<span>${esc(o.name)}</span></button>`).join('')}</div>`; buzz([100, 60, 100]); $('.voters').onclick = e => { const x = e.target.closest('button'); if (x) { net.send({ t: 'someone', id: x.dataset.id }); buzz(30); } }; }
      else center('Quelqu’un choisit…', 'Fais-toi tout petit.', next);
    } else if (mine) {
      const sec = b.n === 'sec', k = sec ? 4 : b.n;
      app.innerHTML = `<div class="drink-now ${water ? 'water' : ''}"><h1>${water ? 'Verre d’eau' : sec ? 'CUL SEC' : 'BOIS'}</h1><div class="mug" style="--sips:${k}"><i></i></div><p>${water ? 'Tu as déjà bien bu. Celui-là compte aussi.' : sec ? 'Allez, on t’encourage.' : sipText(b.n)}</p>${next}</div>`; buzz(sec ? [200, 80, 200, 80, 400] : [200, 80, 200]);
    } else center('Tu es tranquille', b.ids?.length ? 'Regarde les autres boire.' : 'Personne ne boit, cette fois.', next);
  }
  else if (s.phase === 'end') {
    const f = s.finale, last = f?.last === me.id, w = me.rank === 1;
    if (f?.step === 'teams' && s.teams) { const [a, b] = s.teams.map(t => t.score), won = a === b ? -1 : a > b ? 0 : 1; center(won < 0 ? 'Égalité !' : won === me.team ? 'Ton équipe gagne !' : 'Ton équipe a perdu', `${CREWS[0]} ${nf(a)}, ${CREWS[1]} ${nf(b)}`, next); if (won === me.team) confetti(); }
    else if (f?.step === 'podium') center('Roulement de tambour…', 'Regarde la TV !', next);
    else if (f?.step === 'shame') { center(last ? 'Prix du bon perdant' : 'La cuillère en bois', last ? 'Ton gage arrive sur la TV. Courage.' : 'Applaudis le bon perdant !', `<div class="hero">${body(last ? { ...me.look, hat: 0 } : me.look)}</div>${next}`); if (last) buzz([400, 100, 400]); }
    else {
      center(w ? 'Victoire !' : `Tu finis ${me.rank}e`, `${nf(me.score)} points${me.sips ? `, ${sipText(me.sips)}` : ''}${last ? `. Ton gage : ${esc(f.gages[f.i])}` : ''}`, `<div class="hero ${w ? 'win' : ''}">${body(me.look)}</div>${s.quick && s.chef ? `${again}<button class="${again ? 'ghost' : 'main'}" id="again">Encore une</button>` + '<button class="ghost" id="other">Changer de jeu</button>' : s.chef ? '<button class="main" id="back">Retour au salon</button>' : ''}`);
      if ($('#again')) { $('#again').onclick = () => net.send({ t: 'quick', ...s.quick }); $('#other').onclick = () => { panel = 'quick'; net.send({ t: 'lobby' }); }; }
      if ($('#back')) $('#back').onclick = () => net.send({ t: 'lobby' });
      if (w) confetti();
    }
  }
  if ($('#rv')) $('#rv').onclick = () => { net.send({ t: 'rematch' }); buzz([40, 40, 80]); };
  const n = $('#next');
  if (n) n.onclick = () => net.send({ t: 'next', seen: s.seen });
}

function drawQuick() {
  key = '';
  if (!app.querySelector('.setup')) app.innerHTML = '<div class="setup"></div>';
  mountQuick($('.setup'), { catalog, humans: state.humans, onClose: () => { panel = null; render(); }, onPlay: m => net.send(m) });
}

function drawSetup() {
  key = '';
  if (!app.querySelector('.setup')) app.innerHTML = '<div class="setup"></div>';
  mountSetup($('.setup'), {
    settings: state.settings, catalog, custom: state.customCount, players: state.count, humans: state.humans,
    onChange: x => net.send({ t: 'settings', settings: x }), onClose: () => { panel = null; render(); }, onStart: () => net.send({ t: 'start' }),
  });
}

function renderBet(s, top, center) {
  if (s.grid) {
    if (s.racing) return center('Prépare-toi !', s.round.type === 'jass' ? 'Les autres parient sur la partie.' : 'Les autres parient sur la course.');
    if (s.round.type === 'jass') { app.innerHTML = `${top}<p class="q">Qui va gagner ?</p><div class="bets">${[0, 1].map(k => `<button class="c${k ? 3 : 1}" data-v="${k}" aria-pressed="${s.bet === k}"><span class="duo">${body(s.grid[k].look)}${body(s.grid[k + 2].look)}</span><b>${JassUI.pair(s.grid, k)}</b></button>`).join('')}</div><p class="hint">${s.bet === null ? 'Touche ton équipe.' : 'Pari enregistré. Tu peux encore changer.'}</p>`; $('.bets').onclick = e => { const b = e.target.closest('button'); if (b) { net.send({ t: 'bet', v: +b.dataset.v }); buzz(30); } }; return; }
    app.innerHTML = `${top}<p class="q">Qui va gagner ?</p><div class="voters">${s.grid.map((f, i) => `<button data-v="${i}" aria-pressed="${s.bet === i}">${face(f.look)}<span>${esc(f.name)}</span></button>`).join('')}</div><p class="hint">${s.bet === null ? 'Touche ton favori.' : 'Pari enregistré. Tu peux encore changer.'}</p>`;
    $('.voters').onclick = e => { const b = e.target.closest('button'); if (b) { net.send({ t: 'bet', v: +b.dataset.v }); buzz(30); } };
    return;
  }
  if (s.duel.side >= 0) return center('Prépare-toi !', 'Les autres parient sur votre duel.');
  app.innerHTML = `${top}<p class="q">Qui va gagner ? Miser sur l’outsider rapporte plus.</p><div class="bets">${s.duel.fighters.map((f, i) => `<button class="c${i ? 0 : 3}" data-v="${i}" aria-pressed="${s.duel.bet === i}">${body(f.look)}<b>${esc(f.name)}</b></button>`).join('')}</div><p class="hint">${s.duel.bet === null ? 'Touche ton favori.' : 'Pari enregistré. Tu peux encore changer.'}</p>`;
  $('.bets').onclick = e => { const b = e.target.closest('button'); if (b) { net.send({ t: 'bet', v: +b.dataset.v }); buzz(30); } };
}

function renderDuel(s, top, center) {
  const { side, d, fighters } = s.duel, game = s.round.game;
  if (side < 0) return center('Duel en cours', 'Tout se passe sur la TV.');
  const foe = fighters[1 - side], mine = d.picks[side], sc = `<p class="sc">${d.score[side]} – ${d.score[1 - side]}</p>`;
  if (game === 'rps' || game === 'penalty') {
    const shooter = d.info?.shooter === side, label = game === 'rps' ? ['Pierre', 'Feuille', 'Ciseaux'] : SIDES;
    if (d.stage === 'show') { const w = d.info.win; return center(w === null ? (game === 'rps' ? 'Égalité' : 'Arrêté !') : w === side ? 'Point pour toi !' : `Point pour ${esc(foe.name)}`, '', sc); }
    if (mine !== null) return center('C’est joué', `On attend ${esc(foe.name)}.`, sc);
    app.innerHTML = `${top}${sc}<p class="q">${game === 'rps' ? 'Choisis en secret' : shooter ? 'Tu tires : où ça ?' : 'Tu gardes le but : où plonges-tu ?'}</p><div class="picks">${label.map((l, i) => `<button data-v="${i}" class="c${[0, 1, 2][i]}"><i>${game === 'rps' ? HANDS[i] : ['⬅️', '⬆️', '➡️'][i]}</i>${l}</button>`).join('')}</div>`;
    $('.picks').onclick = e => { const b = e.target.closest('button'); if (b) { answer(+b.dataset.v); buzz(30); } };
  } else if (game === 'draw') {
    if (d.stage === 'show') return center(d.info.win === null ? 'Égalité' : d.info.win === side ? 'Touché !' : 'Tu es touché…', d.info.early ? (d.info.win === side ? `${esc(foe.name)} a tiré trop tôt.` : 'Tu as tiré trop tôt.') : mine !== null ? `${mine} ms` : '', sc);
    const go = d.stage === 'go';
    document.body.dataset.signal = go ? 'go' : 'wait';
    app.innerHTML = `<button class="pad">${go ? 'TIRE !' : 'Attends…'}</button>`;
    let shown = performance.now(); if (go) { requestAnimationFrame(() => { shown = performance.now(); }); buzz(60); }
    $('.pad').addEventListener('pointerdown', () => answer(go ? performance.now() - shown : 'early'), { once: true });
  } else if (game === 'tug') {
    let n = 0, sent = 0;
    app.innerHTML = '<button class="pad tap"><b>TIRE !</b><span>Tapote le plus vite possible</span></button>';
    $('.pad').addEventListener('pointerdown', () => { n++; });
    clock = setInterval(() => { if (n !== sent) answer(sent = n); }, 80);
  } else {
    app.innerHTML = `<div class="slide"><p>Glisse ton doigt de haut en bas</p><i></i></div>`;
    const el = $('.slide'), bar = el.querySelector('i'); let v = 0.5, sent = null;
    const move = e => { v = Math.min(1, Math.max(0, (e.clientY - innerHeight * 0.18) / (innerHeight * 0.64))); bar.style.top = `${18 + v * 64}%`; };
    el.onpointerdown = el.onpointermove = move;
    clock = setInterval(() => { if (v !== sent) answer(sent = v); }, 50);
  }
}

// Spectateur d'une course : un piège à la fois, à lancer sur le pilote de son choix
const GEAR = { cow: ['🐄', 'Une vache'], banana: ['🍌', 'Des bananes'], ...mots({ missile: ['🌰', 'Une châtaigne'], beer: ['🍓', 'Du sirop'], boost: ['🍑', 'Un jus d’abricot'] }, { missile: ['🍾', 'Un bouchon'], beer: ['🍺', 'Une bière'], boost: ['🍑', 'Une abricotine'] }) };
function renderFan(s) {
  app.innerHTML = `<div class="fanpad"><div class="gear"><i></i><div><b></b><span></span></div><u></u></div><div class="victims">${s.grid.map((g, i) => `<button data-i="${i}">${face(g.look)}<span>${esc(g.name)}${s.bet === i ? '<small>ton pari</small>' : ''}</span><em></em></button>`).join('')}</div><p class="tally"></p></div>`;
  const box = $('.fanpad'), gear = box.querySelector('.gear'), all = [...box.querySelectorAll('.victims button')]; let now = {}, until = 0;
  box.querySelector('.victims').onclick = e => { const b = e.target.closest('button'); if (!b || !now.trap || b.disabled) return; answer({ throw: +b.dataset.i }); buzz(40); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); };
  drawKart = d => {
    const g = GEAR[d.trap], gift = d.trap === 'boost'; if (d.trap && !now.trap) buzz([30, 30, 30]); if (d.hits > (now.hits || 0)) buzz([60, 40, 120]);
    if (!d.trap && d.wait) until = Date.now() + d.wait * 1000; gear.classList.toggle('full', !!g); gear.classList.toggle('gift', gift);
    gear.querySelector('i').textContent = g ? g[0] : '⏳'; gear.querySelector('b').textContent = d.end ? 'Course finie' : !d.go ? 'Prépare tes pièges' : g ? g[1] : 'Prochain piège'; gear.querySelector('span').textContent = d.end || !d.go ? '' : g ? (gift ? 'Pour qui ?' : 'Sur qui ?') : `dans ${d.wait} s`; gear.querySelector('u').style.transform = `scaleX(${g ? 1 : d.rest ? 1 - Math.min(1, d.wait / d.rest) : 0})`;
    all.forEach((b, i) => { const out = d.out?.includes(i), safe = !gift && d.safe?.includes(i), rk = (d.order?.indexOf(i) ?? -1) + 1; b.disabled = !g || out || safe || d.end; b.classList.toggle('safe', !!safe && !out); b.querySelector('em').textContent = out ? '🏁' : rk ? `${rk}${rk === 1 ? 'er' : 'e'}` : ''; });
    box.querySelector('.tally').textContent = d.hits ? `${d.hits} touche${d.hits > 1 ? 's' : ''}` : ''; now = d;
  };
  drawKart(s.kart?.fan ? s.kart : { go: false });
}

// Course : le téléphone est une manette, l'image est sur la TV.
function renderKart(s, center) {
  if (!s.racing) return renderFan(s);
  const mine = ['#ff5a4f', '#45a6ff', '#ffcf3a', '#57d06a'][s.grid.findIndex(g => g.id === s.me.id)] || PLAYER_COLORS[0];
  app.innerHTML = `<div class="gamepad" style="--me:${mine}"><button class="side" data-d="-1" aria-label="Gauche"><i>◀</i></button><div class="mid"><b id="krank"></b><button id="kitem" aria-label="Lancer l’objet devant"><i></i><span></span></button><button id="kback" aria-label="Lancer l’objet derrière"><i>⤵</i><span>Derrière</span></button><p id="kmsg"></p></div><button id="kdrift" aria-label="Déraper"><u></u><i>🔥</i><span>Dérape</span></button><button class="side" data-d="1" aria-label="Droite"><i>▶</i></button></div>`;
  const pad = $('.gamepad'), sides = [...pad.querySelectorAll('.side')], grab = $('#kdrift'); let sent = 0, old = {}, keys = 0, beat = 0, sliding = false;
  const steer = d => { sides.forEach(b => b.classList.toggle('on', +b.dataset.d === d)); if (d !== sent) { answer({ d: sent = d }); beat = Date.now(); if (d) buzz(8); } };
  const slide = on => { if (on === sliding) return; sliding = on; grab.classList.toggle('on', on); answer({ slide: on }); if (on) buzz(14); };
  const fire = back => { if (old.item) { answer(back ? { back: true } : { item: true }); buzz(40); } };
  // On relit tous les doigts posés à chaque geste : un doigt « oublié » par le téléphone ne peut pas bloquer le volant.
  const under = (x, y, q) => document.elementFromPoint(x, y)?.closest?.(q), sideOf = (x, y) => { const el = under(x, y, '.side'); return el ? +el.dataset.d : 0; };
  const touch = e => { e.preventDefault(); if (e.type === 'touchstart') for (const t of e.changedTouches) { if (under(t.clientX, t.clientY, '#kitem')) fire(); else if (under(t.clientX, t.clientY, '#kback')) fire(true); } let d = 0, g = false; for (const t of e.touches) { d = sideOf(t.clientX, t.clientY) || d; g ||= !!under(t.clientX, t.clientY, '#kdrift'); } steer(d); slide(g); };
  ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(n => pad.addEventListener(n, touch, { passive: false }));
  pad.oncontextmenu = e => e.preventDefault();
  // Souris et clavier, pour la manette ouverte sur un ordinateur
  pad.onmousedown = e => (e.target.closest('#kitem') ? fire() : e.target.closest('#kback') ? fire(true) : e.target.closest('#kdrift') ? slide(true) : steer(sideOf(e.clientX, e.clientY)));
  const up = () => { steer(0); slide(false); }, key = e => { if (e.key === 'Shift') return slide(e.type === 'keydown'); if (e.key === 'ArrowDown') { e.preventDefault(); if (e.type === 'keydown' && !e.repeat) fire(true); return; } const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); if (e.type === 'keydown') keys = d; else if (keys === d) keys = 0; steer(keys); } else if (e.key === ' ') { e.preventDefault(); if (e.type === 'keydown' && !e.repeat) fire(); } };
  const listen = [['mouseup', up], ['blur', up], ['keydown', key], ['keyup', key]]; listen.forEach(([n, f]) => addEventListener(n, f));
  stopMini = () => listen.forEach(([n, f]) => removeEventListener(n, f));
  clock = setInterval(() => { if (Date.now() - beat > 250) { answer({ d: sent, slide: sliding }); beat = Date.now(); } }, 250); // rattrape un message perdu
  drawKart = d => {
    $('#krank').innerHTML = d.done ? `Arrivé ${d.rank}${d.rank === 1 ? 'er' : 'e'}` : `${d.rank}<small>${d.rank === 1 ? 'er' : 'e'}</small>`;
    const it = $('#kitem'); it.classList.toggle('full', !!d.item); it.classList.toggle('roll', !!d.roll); it.querySelector('i').textContent = d.item ? ITEMS[d.item][0] + (d.n > 1 ? `×${d.n}` : '') : d.roll ? '…' : ''; it.querySelector('span').textContent = d.item ? ITEMS[d.item][1] : d.roll ? '' : 'Objet'; $('#kback').classList.toggle('full', d.item === 'bomb' || d.item === 'missile'); grab.dataset.n = d.slide || 0;
    const by = typeof d.by === 'string' ? d.by : s.racers?.[d.by]?.name;
    $('#kmsg').textContent = d.done ? 'Regarde la fin sur la TV' : !d.go ? 'Regarde la TV' : d.spin ? (by ? `${by} t’a eu !` : 'Aïe !') : d.star ? 'INVINCIBLE ! Fonce dedans !' : d.slow ? (by ? `Ralenti par ${by} !` : 'Ralenti…') : d.aim ? 'Un bouchon te poursuit !' : d.slide ? ['', 'Tu dérapes…', 'Turbo prêt : relâche !', 'Super turbo : relâche !'][d.slide] : '';
    pad.classList.toggle('hurt', !!d.spin); pad.classList.toggle('slowed', !!d.slow); pad.classList.toggle('starry', !!d.star); if (d.slow && !old.slow) buzz([40, 40, 40, 40]);
    if (d.slide > (old.slide || 0)) buzz(d.slide > 1 ? 45 : 12); if (d.spin && !old.spin) buzz([120, 60, 120]); if (d.item && !old.item) buzz(40); if (d.aim && !old.aim) buzz([40, 40, 40]); if (d.go && old.go === false) buzz(200);
    old = d;
  };
  drawKart(s.kart || { rank: '–', go: false });
}

// ----- Dessin : la feuille du dessinateur -----
const INKS = ['#1c2528', '#d9483b', '#f08c2e', '#f2c230', '#4fa85a', '#3f86d9', '#8a5bc7', '#f191b5', '#8a5a35', '#ffffff'];
let nope = null, sketch = [];
function drawPad(s) {
  app.innerHTML = `<div class="sketch"><p>Dessine : <b>${esc(s.st.word)}</b></p><canvas></canvas><div class="inks">${INKS.map((c, i) => `<button data-c="${i}" style="--c:${c}" aria-label="${i === 9 ? 'Gomme' : 'Couleur ' + (i + 1)}">${i === 9 ? '🧽' : ''}</button>`).join('')}</div><div class="tools"><button data-w="9">●</button><button data-w="22">●</button><button data-w="60">●</button><button class="ghost" id="wipe">Tout effacer</button></div></div>`;
  const cv = $('.sketch canvas'), size = cv.clientWidth, k = Math.min(3, devicePixelRatio || 1); cv.width = cv.height = size * k; const g = cv.getContext('2d'); g.scale(k, k); let color = 0, width = 9, pts = null, out = null;
  const paper = () => { g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, size, size); }, line = q => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INKS[q[0]]; g.lineWidth = Math.max(1, q[1] * size / 1000); g.beginPath(); g.moveTo(q[2] * size / 1000, q[3] * size / 1000); for (let i = 4; i < q.length; i += 2) g.lineTo(q[i] * size / 1000, q[i + 1] * size / 1000); if (q.length === 4) g.lineTo(q[2] * size / 1000 + 0.1, q[3] * size / 1000); g.stroke(); }, tools = () => { app.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.c === color)); app.querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.w === width)); };
  paper(); sketch.forEach(line); tools();
  const at = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 1000, (e.clientY - b.top) / b.height * 1000].map(v => Math.round(Math.min(1000, Math.max(0, v)))); };
  const flush = () => { if (!out) return; const q = [color, color === 9 ? width * 2.2 : width, ...out]; sketch.push(q); net.send({ t: 'ink', s: q }); out = pts ? out.slice(-2) : null; };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); pts = at(e); out = [...pts]; line([color, color === 9 ? width * 2.2 : width, ...pts]); };
  cv.onpointermove = e => { if (!pts) return; for (const v of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = at(v); if (Math.hypot(p[0] - pts[0], p[1] - pts[1]) < 5) continue; line([color, color === 9 ? width * 2.2 : width, ...pts, ...p]); pts = p; out.push(...p); if (out.length > 300) flush(); } };
  cv.onpointerup = cv.onpointercancel = () => { pts = null; flush(); };
  clock = setInterval(() => { if (pts && out?.length > 2) flush(); }, 60); // la TV suit le trait en direct
  app.querySelector('.inks').onclick = e => { const b = e.target.closest('button'); if (b) { color = +b.dataset.c; tools(); } };
  app.querySelector('.tools').onclick = e => { const b = e.target.closest('button'); if (b?.dataset.w) { width = +b.dataset.w; tools(); } else if (b?.id === 'wipe') { sketch = []; paper(); net.send({ t: 'ink', clear: true }); } };
}
// ----- Patate chaude : trois cibles à toucher avant de pouvoir la passer -----
function holdBomb(s) {
  buzz([60, 40, 60, 40, 200]); let left = 5; const list = s.grid2; app.innerHTML = '<div class="holding"><h1>TU AS LA BOMBE</h1><button class="target">5</button></div>'; const b = $('.target'), move = () => { b.style.left = `${12 + Math.random() * 62}%`; b.style.top = `${24 + Math.random() * 56}%`; b.textContent = left; }; move();
  b.onpointerdown = () => { buzz(20); if (--left) return move(); app.innerHTML = `<div class="holding pass"><h1>Refile-la !</h1><div class="voters">${list.map(o => `<button data-id="${esc(o.id)}">${face(o.look)}<span>${esc(o.name)}</span></button>`).join('')}</div></div>`; app.querySelector('.voters').onclick = e => { const q = e.target.closest('button'); if (q) answer(q.dataset.id); }; };
}

// ----- Arènes : un joystick qui apparaît sous le pouce gauche, un gros bouton à droite -----
function renderArena(s, center) {
  if (!s.racing) return center('Ça joue !', s.bet !== null && s.grid[s.bet] ? `Tu as misé sur ${esc(s.grid[s.bet].name)}. Encourage sur la TV !` : 'Regarde la TV, tu seras de la prochaine.');
  const acts = PADS[s.round.type], mine = PLAYER_COLORS[Math.max(0, s.grid.findIndex(g => g.id === s.me.id)) % 10];
  app.innerHTML = `<div class="stickpad n${acts.length}" style="--me:${mine}"><p id="amsg"></p><div class="zone"><p class="feutel"></p><div class="stick"><i></i></div></div><div class="right">${acts.map(([i, t], n) => `<button class="act a${n + 1}" id="${['act', 'act2', 'act3'][n]}" data-n="${n}"><u></u><i>${i}</i><span>${esc(t)}</span></button>`).join('')}</div></div>`;
  const pad = $('.stickpad'), zone = $('.zone'), stick = $('.stick'), knob = stick.firstElementChild, act = $('#act'), all = [...pad.querySelectorAll('.act')], hold = [false, false, false]; let x = 0, y = 0, sent = '', at = 0, id = null, o = null, old = {}; const keys = new Set();
  const push = force => { const m = { x: Math.round(x * 25) / 25, y: Math.round(y * 25) / 25, b: hold[0], c: hold[1], e: hold[2] }, k = JSON.stringify(m), now = Date.now(); if (k === sent && !force) return; if (!force && now - at < 33) return; sent = k; at = now; answer(m); };
  const set = (on, n = 0) => { if (hold[n] === on || !all[n]) return; hold[n] = on; all[n].classList.toggle('on', on); if (on) buzz(all[n].classList.contains('wait') ? 4 : 14); push(true); }, each = f => all.forEach((_, n) => set(f(n), n));
  const home = () => { const r = zone.getBoundingClientRect(); stick.style.left = `${r.width / 2}px`; stick.style.top = `${r.height / 2}px`; knob.style.transform = ''; stick.classList.remove('on'); }; home();
  const R = 58, move = t => { let dx = t.clientX - o[0], dy = t.clientY - o[1]; const d = Math.hypot(dx, dy); if (d > R) { o[0] += dx / d * (d - R); o[1] += dy / d * (d - R); dx *= R / d; dy *= R / d; place(); } x = Math.abs(dx) < 7 && Math.abs(dy) < 7 ? 0 : dx / R; y = x === 0 && Math.abs(dy) < 7 ? 0 : dy / R; knob.style.transform = `translate(${dx}px, ${dy}px)`; push(); }, place = () => { const r = zone.getBoundingClientRect(); stick.style.left = `${o[0] - r.left}px`; stick.style.top = `${o[1] - r.top}px`; }, free = () => { id = null; x = y = 0; home(); push(true); };
  const touch = e => {
    e.preventDefault();
    if (e.type === 'touchstart') for (const t of e.changedTouches) if (id === null && t.target.closest?.('.zone')) { id = t.identifier; o = [t.clientX, t.clientY]; place(); stick.classList.add('on'); buzz(6); }
    const l = [...e.touches], mine = l.find(t => t.identifier === id); if (mine) move(mine); else if (id !== null) free(); each(n => l.some(t => t.identifier !== id && +document.elementFromPoint(t.clientX, t.clientY)?.closest?.('.act')?.dataset.n === n));
  };
  ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(n => pad.addEventListener(n, touch, { passive: false })); pad.oncontextmenu = e => e.preventDefault();
  // Souris et clavier (flèches ou ZQSD, espace), pour la manette ouverte sur un ordinateur
  let mouse = false; pad.onmousedown = e => { const a = e.target.closest('.act'); if (a) return set(true, +a.dataset.n); if (!e.target.closest('.zone')) return; mouse = true; o = [e.clientX, e.clientY]; place(); stick.classList.add('on'); };
  const mm = e => { if (mouse) move(e); }, mu = () => { if (mouse) { mouse = false; free(); } each(() => false); }, DIR = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], q: [-1, 0], a: [-1, 0], d: [1, 0], z: [0, -1], w: [0, -1], s: [0, 1] };
  const key = e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (k === ' ') { e.preventDefault(); return set(e.type === 'keydown'); } if (k === 'Shift' || k === 'e') return set(e.type === 'keydown', 1); if (k === 'Control' || k === 'r') { e.preventDefault(); return set(e.type === 'keydown', 2); } if (!DIR[k]) return; e.preventDefault(); keys[e.type === 'keydown' ? 'add' : 'delete'](k); x = y = 0; for (const q of keys) { x += DIR[q][0]; y += DIR[q][1]; } const n = Math.max(1, Math.hypot(x, y)); x /= n; y /= n; push(true); }, off = () => { keys.clear(); if (id === null) { x = y = 0; } each(() => false); push(true); };
  const listen = [['mousemove', mm], ['mouseup', mu], ['keydown', key], ['keyup', key], ['blur', off], ['resize', () => id === null && home()]]; listen.forEach(([n, f]) => addEventListener(n, f)); stopMini = () => listen.forEach(([n, f]) => removeEventListener(n, f));
  clock = setInterval(() => push(Date.now() - at > 260), 30); // dernier état toujours transmis, même si un message se perd
  drawKart = d => {
    const hearts = d.lives !== null && d.lives !== undefined ? '♥'.repeat(Math.max(0, d.lives)) : d.hp !== null && d.hp !== undefined ? (d.hp > 9 ? `${d.hp} %` : '♥'.repeat(Math.max(0, d.hp))) : '', team = d.team === null || d.team === undefined ? '' : `<b class="t${d.team}">${['Bleu', 'Rouge'][d.team]}</b>`;
    $('#amsg').innerHTML = `${team}<span>${d.rank}${d.rank === 1 ? 'er' : 'e'}</span> ${d.done ? 'Terminé !' : d.out ? 'Éliminé' : d.wait ? 'Tu reviens…' : `${d.fx ? `<em class="fx">${FX[d.fx][0]} ${FX[d.fx][1]}</em>` : hearts}${d.hint && !d.fx ? ` <em>${esc(d.hint)}</em>` : ''}`}`; pad.classList.toggle('dead', !!d.out && !d.done);
    // Feu rouge, feu vert : tout l'écran prend la couleur du feu
    pad.dataset.light = d.out || d.done ? '' : d.caught ? 'caught' : d.light || ''; $('.feutel').textContent = pad.dataset.light === 'caught' ? 'Tu as bougé' : d.done ? '' : d.why || ''; if (d.light && d.light !== old.light) buzz(d.light === 'green' ? 60 : d.light === 'orange' ? [50, 40, 50] : 220); act.classList.toggle('cool', !d.ready); [[all[1], d.r2, d.m2, old.r2], [all[2], d.r3, d.m3, old.r3]].forEach(([el, r, m, was]) => { if (!el) return; el.classList.toggle('wait', r > 0); if (r > 0 && !(was > 0)) { el.style.setProperty('--t', `${r}s`); const u = el.firstElementChild; u.style.animation = 'none'; void u.offsetWidth; u.style.animation = ''; } if (!r && was > 0) buzz(10); });
    // Touché : l'écran rougit et le téléphone vibre fort ; j'ai touché : petite vibration et bouton qui s'allume
    const blink = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); }; if (d.ouch > old.ouch) { blink(pad, 'ouch'); buzz(130); } if (d.hits > old.hits) { blink(act, 'touch'); buzz(22); }
    if (d.go && old.go === false) buzz(150); if (d.wait && !old.wait) buzz([160, 60, 160]); if (d.out && !old.out) buzz(500); if (d.hp < old.hp) buzz(90); if (d.fx && d.fx !== old.fx) buzz(d.fx === 'pompette' ? [70, 50, 70, 50, 70] : [40, 30, 90]); pad.classList.toggle('pompette', d.fx === 'pompette'); old = d;
  };
  drawKart(s.kart || { rank: 1, go: false, ready: true });
}

// Épreuves en plusieurs étapes
function renderStage(s, top, center) {
  const { st, me, round: r } = s, hero = st.hero, mine = hero?.id === me.id, k = st.stage; nope = null;
  if (k === 'word') { sketch = []; if (!mine) return center(`${esc(hero.name)} choisit un mot`, 'Prépare-toi à deviner.', `<div class="hero">${body(hero.look)}</div>`); buzz([100, 60, 100]); app.innerHTML = `${top}<p class="q">Tu dessines ! Choisis ton mot.</p><div class="answers n3">${st.words.map((w, i) => `<button class="c${[1, 2, 3][i]}" data-v="${i}"><span>${esc(w)}</span></button>`).join('')}</div>`; $('.answers').onclick = e => { const b = e.target.closest('button'); if (b) answer(+b.dataset.v); }; return; }
  if (k === 'paint') {
    if (mine) return drawPad(s);
    if (me.done) return center('Trouvé !', `C’était bien « ${esc(st.word)} ». Chut, ne dis rien.`);
    app.innerHTML = `${top}<form class="estimate"><p class="q">Que dessine ${esc(hero.name)} ?</p><input id="val" maxlength="40" autocomplete="off" autocapitalize="none" enterkeyhint="send" placeholder="Ta réponse"><button class="main">Proposer</button><p class="hint" id="tip">Essaie autant de fois que tu veux.</p></form>`;
    const f = $('.estimate'), i = $('#val'); i.focus(); f.onsubmit = e => { e.preventDefault(); const v = i.value.trim(); if (v) { answer(v); i.value = ''; } i.focus(); };
    nope = close => { const t = $('#tip'); if (!t) return; t.textContent = close ? 'Tu chauffes !' : 'Non, essaie encore.'; f.classList.remove('no'); void f.offsetWidth; f.classList.add('no'); buzz(30); }; return;
  }
  if (k === 'act') { if (!mine) return center('Devine à voix haute !', `${esc(hero.name)} mime. ${st.count} mot${st.count > 1 ? 's' : ''} pour l’instant.`); app.innerHTML = `<div class="actor"><p>${st.count} trouvé${st.count > 1 ? 's' : ''}</p><h1>${esc(st.word)}</h1><div><button class="c0" data-v="0">Passer</button><button class="c2" data-v="1">Trouvé !</button></div></div>`; app.querySelector('.actor').onclick = e => { const b = e.target.closest('button'); if (b) { answer(+b.dataset.v); buzz(40); } }; return; }
  if (k === 'versus') { if (st.mine >= 0) return center('C’est ta punchline !', 'Garde un visage neutre pendant qu’ils votent.'); if (me.done) return center('A voté !', 'On attend les autres.'); app.innerHTML = `${top}<p class="q">${esc(r.q)}</p><div class="answers n${st.duel.length}">${st.duel.map((d, i) => `<button class="c${[3, 0, 2][i]}" data-v="${i}"><span>${esc(d.text)}</span></button>`).join('')}</div>`; $('.answers').onclick = e => { const b = e.target.closest('button'); if (b) { answer(+b.dataset.v); buzz(30); } }; return; }
  if (k === 'clash') { const d = st.duel.find(o => o.id === me.id), top2 = Math.max(...st.duel.map(o => o.votes.length)); return center(d ? (d.votes.length === top2 && top2 ? 'Tu gagnes ce duel !' : 'Aïe, perdu.') : 'Résultat sur la TV', d ? `${d.votes.length} vote${d.votes.length > 1 ? 's' : ''} pour toi.` : ''); }
  if (k === 'hot') { if (st.out.includes(me.id)) return center('Boum.', 'Tu as déjà explosé. Regarde les autres paniquer.'); if (st.holder === me.id) return holdBomb({ grid2: s.options || [] }); const o = s.options?.find(q => q.id === st.holder); return center('Ouf !', `${esc(o?.name || 'Quelqu’un')} a la bombe. Reste prêt.`); }
  if (k === 'boom') { const b = st.holder === me.id; if (b) buzz([600]); return center(b ? '💥 BOUM' : '💥', b ? 'C’est pour toi.' : 'Pas toi, cette fois.'); }
  const show = html => { app.innerHTML = top + html; };
  const people = head => { show(`${head}<div class="voters">${(s.options || []).map(o => `<button data-id="${esc(o.id)}">${face(o.look)}<span>${esc(o.name)}</span></button>`).join('')}</div>`); $('.voters').onclick = e => { const b = e.target.closest('button'); if (b) { answer(b.dataset.id); buzz(30); } }; };
  const choose = (head, list) => { show(`${head}<div class="answers n${list.length}">${list.map(([v, l, c], i) => `<button class="c${c ?? i % 4}" data-v='${JSON.stringify(v)}' ${v === st.mine ? 'disabled' : ''}><span>${esc(l)}${v === st.mine ? ' (ton bluff)' : ''}</span></button>`).join('')}</div>`); $('.answers').onclick = e => { const b = e.target.closest('button'); if (b) { answer(JSON.parse(b.dataset.v)); buzz(30); } }; };
  if(k==='pairResult') return center(st.votes.join(' – '), st.perfect?'Équilibre parfait !':st.votes[0]+st.votes[1]<3?'Pas assez de votes':'+'+st.points+' pts pour la proposition');
  if(k==='pairWrite' || k==='pairVote'){
    if(me.done)return center(k==='pairWrite'?'Proposition envoyée':'Vote enregistré','Regarde la TV.');
    if(k==='pairWrite'){
      show(`<form class="pairForm"><p class="q">${esc(r.q)}…</p><label>A<input maxlength="48" required autocomplete="off" placeholder="Premier choix"></label><label>ou B<input maxlength="48" required autocomplete="off" placeholder="Deuxième choix"></label><button class="main">Envoyer mes choix</button><p class="hint"></p></form>`);
      $('.pairForm').onsubmit=e=>{ e.preventDefault(); const options=[...e.target.querySelectorAll('input')].map(i=>i.value.trim().replace(/\s+/g,' '));
        if(!options.every(Boolean)||!options[0].localeCompare(options[1],'fr',{sensitivity:'base'})){e.target.querySelector('.hint').textContent='Écris deux choix différents.';return;}
        answer(options);
      };return;
    }
    return choose(`<p>Proposition ${st.n+1} / ${st.of}</p><p class="q">${esc(r.q)}…</p>`,st.options.map((label,choice)=>[{n:st.n,choice},label,choice]));
  }
  if (k === 'talk') {
    show(`<div class="center"><p>Ton mot secret</p><h1 class="secret">${esc(st.word)}</h1><p>Chacun son tour, dis un indice à voix haute. Si ton mot semble différent, c’est peut-être toi l’imposteur…</p>${me.done ? '<p class="hint">Vote demandé. On attend la majorité.</p>' : '<button class="ghost" id="go">On peut voter</button>'}</div>`);
    if ($('#go')) $('#go').onclick = () => answer(1);
    return;
  }
  if (mine) {
    if (k === 'choose') { buzz([100, 60, 100]); return choose('<p class="q">C’est ton tour. Tu choisis quoi ?</p>', [['truth', 'Vérité', 1], ['action', 'Action', 0], ['pass', 'Joker (2 gorgées si vous jouez à boire)', 2]]); }
    if (k === 'ready' && r.type === 'mime') { buzz([100, 60, 100]); center('Tu mimes !', 'Lève-toi. Ton téléphone affiche un mot, tu le mimes sans parler. Touche « Trouvé » dès qu’ils ont la réponse.', '<button class="main" id="go">C’est parti</button>'); $('#go').onclick = () => answer(1); return; }
    if (k === 'ready') { buzz([100, 60, 100]); center('C’est ton tour !', 'La consigne s’affiche dès que tu touches le bouton. Tu auras 7 secondes pour répondre à voix haute.', '<button class="main" id="go">Je suis prêt</button>'); $('#go').onclick = () => answer(1); return; }
    if (k === 'go') { buzz(200); return center(esc(st.text), 'Vite, à voix haute !'); }
    if (k === 'do') { app.innerHTML = `${top}<div class="center defi ${st.kind === 'truth' ? 'v' : 'a'}"><p>${st.kind === 'truth' ? 'Vérité' : 'Action'}</p><h1>${esc(st.text)}</h1><small>${st.kind === 'truth' ? 'Réponds à voix haute' : 'Fais-le devant tout le monde'}, puis les autres votent.</small></div>`; return buzz([100, 60, 100]); }
    return center('Verdict…', 'Le groupe décide.');
  }
  if (k === 'choose' || k === 'ready') return center(`Au tour de ${esc(hero.name)}`, 'Regarde la TV.', `<div class="hero">${body(hero.look)}</div>`);
  if (k === 'go') return center(esc(st.text), `${esc(hero.name)} a 7 secondes. Compte ses réponses !`);
  if (me.done) return center(k === 'read' ? 'À vous de jouer' : 'C’est noté', 'On attend les autres.');
  if (k === 'do') return choose(`<p class="q">${esc(hero.name)} : ${esc(st.text)}</p><p class="hint">Vote quand c’est terminé.</p>`, [[1, '👍 Validé', 2], [0, '👎 Pas convaincu', 0]]);
  if (k === 'judge') return choose(`<p class="q">${esc(hero.name)} a donné 3 bonnes réponses ?</p><p class="hint">${esc(st.text)}</p>`, [[1, '👍 Oui', 2], [0, '👎 Non', 0]]);
  if (k === 'read') { center('Règle maudite', esc(st.text), '<button class="main" id="go">Compris</button>'); $('#go').onclick = () => answer(1); return; }
  if (k === 'vote') return people(`<p class="q">Qui est l’imposteur ?</p><p class="hint">Ton mot : ${esc(st.word)}</p>`);
  if (k === 'pick' && r.type === 'author') return people(`<p class="q">« ${esc(st.text)} »</p><p class="hint">${st.mine ? 'C’est ta réponse ! Vote au hasard pour brouiller les pistes.' : 'Qui a écrit ça ?'}</p>`);
  if (k === 'pick') return choose(`<p class="q">${esc(r.q)}</p>`, st.opts.map((o, i) => [i, o]));
  if (k === 'write') {
    show(`<form class="estimate"><p class="q">${esc(r.q)}</p><label>${{ bluff: 'Ton mensonge crédible', punch: mots('Ta fin de phrase', 'Ta punchline') }[r.type] || 'Ta réponse, anonyme pour l’instant'}<input id="val" maxlength="${r.type === 'bluff' ? 60 : 70}" autocomplete="off" required></label><button class="main">Envoyer</button></form>`);
    $('.estimate').onsubmit = e => { e.preventDefault(); const v = $('#val').value.trim(); if (v) answer(v); };
    $('#val').focus();
    return;
  }
  if (k === 'count') {
    let y = null, n = Math.round(s.me.of / 2);
    show(`<p class="q">${esc(r.q)}</p><p class="hint">Et toi ? Ta réponse reste secrète.</p><div class="seg yn"><button data-y="1">Oui, moi</button><button data-y="0">Non, pas moi</button></div><p class="hint">À ton avis, combien en tout ?</p><div class="step-in"><button data-s="-1" aria-label="Moins">−</button><output>${n}</output><button data-s="1" aria-label="Plus">+</button></div><button class="main" id="go" disabled>Valider</button>`);
    app.onclick = e => {
      const b = e.target.closest('button'); if (!b || !$('.yn')) return;
      if (b.dataset.y) { y = +b.dataset.y; app.querySelectorAll('.yn button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#go').disabled = false; }
      else if (b.dataset.s) { n = Math.min(s.me.of, Math.max(0, n + +b.dataset.s)); $('.step-in output').textContent = n; }
      else if (b.id === 'go' && y !== null) answer({ y, n });
    };
    stopMini = () => { app.onclick = null; };
  }
}

function renderPlay(s, top, center) {
  if (s.round.type === 'kart') return renderKart(s, center);
  if (s.grid) return renderArena(s, center);
  if (s.st) return renderStage(s, top, center);
  const r = s.round, born = performance.now() - s.elapsed;
  if (UNITS[r.type]) {
    if (s.me.done) return center('Terminé !', 'Regarde la TV pour suivre les autres.');
    app.innerHTML = '<canvas class="mini"></canvas>';
    let sent = 0, now = 0;
    clock = setInterval(() => { if (now !== sent) answer({ s: sent = now }); }, 200);
    rank = null; stopMini = Minis.start($('.mini'), r.type, { rank: () => rank, seed: r.seed, duration: Math.max(500, s.remaining - 600), score: n => { now = n; }, over: n => { answer({ s: n, over: true }); buzz([80, 40, 80]); } });
    return;
  }
  if (s.me.done) return center(r.type === 'vote' ? 'A voté !' : 'C’est noté', 'On attend les autres.');

  if (r.type === 'quiz') {
    app.innerHTML = `${top}<p class="q">${esc(r.q)}</p><div class="answers n${r.choices.length}">${r.choices.map((c, i) => `<button class="c${i}" data-i="${i}"><b>${LETTERS[i]}</b><span>${esc(c)}</span></button>`).join('')}</div>`;
    $('.answers').onclick = e => { const b = e.target.closest('button'); if (b) { answer(+b.dataset.i); buzz(30); } };
  } else if (r.type === 'never' || r.type === 'dilemma') {
    const c = r.type === 'never' ? ['Jamais', 'Déjà fait'] : r.choices;
    app.innerHTML = `${top}<p class="q">${esc(r.q)}</p><div class="answers n2">${c.map((x, i) => `<button class="c${i ? 0 : 2}" data-v="${i}"><span>${esc(x)}</span></button>`).join('')}</div><button class="ghost" id="pass">Joker : je ne réponds pas</button>`;
    $('.answers').onclick = e => { const b = e.target.closest('button'); if (b) { answer(+b.dataset.v); buzz(30); } };
    $('#pass').onclick = () => answer('pass');
  } else if (r.type === 'vote') {
    app.innerHTML = `${top}<p class="q">${esc(r.q)}</p><div class="voters">${s.options.map(o => `<button data-id="${esc(o.id)}">${face(o.look)}<span>${esc(o.name)}</span></button>`).join('')}</div><button class="ghost" id="pass">Joker : je ne vote pas</button>`;
    $('#pass').onclick = () => answer('pass');
    $('.voters').onclick = e => { const b = e.target.closest('button'); if (b) { answer(b.dataset.id); buzz(30); } };
  } else if (r.type === 'estimate') {
    app.innerHTML = `${top}<form class="estimate"><p class="q">${esc(r.q)}</p><label>Ta réponse${r.unit ? ` (${esc(r.unit)})` : ''}<input id="val" inputmode="decimal" autocomplete="off" required></label><p class="error" role="alert" hidden>Écris un nombre, par exemple 1500.</p><button class="main">Valider</button></form>`;
    $('.estimate').onsubmit = e => {
      e.preventDefault();
      const txt = $('#val').value.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
      const v = Number(txt);
      if (!txt || !Number.isFinite(v)) { $('.error').hidden = false; return; }
      answer(v);
    };
    $('#val').focus();
  } else if (r.type === 'reflex') {
    document.body.dataset.signal = s.go ? 'go' : s.fake ? 'fake' : 'wait';
    app.innerHTML = `<button class="pad">${s.go ? 'APPUIE !' : s.fake || 'Attends le vert…'}</button>`;
    let shown = performance.now();
    if (s.go) requestAnimationFrame(() => { shown = performance.now(); });
    $('.pad').addEventListener('pointerdown', () => answer(s.go ? performance.now() - shown : 'early'), { once: true });
  } else if (r.type === 'tap') {
    let n = 0, sent = 0;
    app.innerHTML = '<button class="pad tap"><b>0</b><span>Tapote !</span></button>';
    $('.pad').addEventListener('pointerdown', () => { $('.pad b').textContent = ++n; });
    clock = setInterval(() => { if (n !== sent) answer(sent = n); }, 120);
  } else if (r.type === 'chrono') {
    app.innerHTML = `<button class="pad tap"><b></b><span>Appuie à ${r.target} secondes pile</span></button>`;
    const tick = () => { const t = performance.now() - born; $('.pad b').textContent = t < 3000 ? (t / 1000).toFixed(1).replace('.', ',') : '?'; };
    tick(); clock = setInterval(tick, 50);
    $('.pad').addEventListener('pointerdown', () => { answer(performance.now() - born); buzz(30); }, { once: true });
  }
}

function party(year) {
  const d = document.createElement('div');
  d.className = 'party';
  d.innerHTML = `<h1>Bonne année${year ? ` ${year}` : ''} !</h1>`;
  document.body.append(d);
  confetti(9000); buzz([200, 100, 200, 100, 400]);
  setTimeout(() => d.remove(), 12000);
}
