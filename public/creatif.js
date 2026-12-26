// Écrans TV des épreuves créatives : dessin en direct, punchlines, mime, et la patate chaude.
const INKS = ['#1c2528', '#d9483b', '#f08c2e', '#f2c230', '#4fa85a', '#3f86d9', '#8a5bc7', '#f191b5', '#8a5a35', '#ffffff'];
function inkLine(g, s, size) { const k = size / 1000; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INKS[s[0]] || INKS[0]; g.lineWidth = Math.max(1, s[1] * k); g.beginPath(); g.moveTo(s[2] * k, s[3] * k); for (let i = 4; i < s.length; i += 2) g.lineTo(s[i] * k, s[i + 1] * k); if (s.length === 4) g.lineTo(s[2] * k + 0.1, s[3] * k); g.stroke(); }
function inkAll(canvas, list) { const g = canvas.getContext('2d'), n = canvas.width = canvas.height = 1000; g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, n, n); (list || []).forEach(s => inkLine(g, s, n)); return g; }
const masked = m => `<p class="mask">${[...m].map(c => (c === '_' ? '<i></i>' : c === ' ' ? '<s></s>' : `<b>${esc(c)}</b>`)).join('')}</p>`;

const CREATE = {
  word: (s, st) => `${spotOf(st.hero, `${esc(st.hero.name)} choisit son mot`, 'Préparez vos doigts, il faudra deviner vite.')}${TIMER}`,
  paint: (s, st) => `<div class="studio"><canvas id="ink"></canvas><div><p class="kind">${esc(st.hero.name)} dessine</p><div id="mask">${masked(st.mask)}</div>${TIMER}<ul class="done" id="found"></ul><ul class="said" id="said"></ul></div></div>`,
  act: (s, st) => `${spotOf(st.hero, `${esc(st.hero.name)} mime`, 'Criez vos réponses !')}<p class="solution big" id="acts">${st.count}</p><p class="rule">mots devinés</p>${TIMER}`,
  versus: (s, st) => `<p class="kind">Duel ${st.n + 1} sur ${st.of}</p><h1>${gap(s.round.q)}</h1><div class="punches n${st.duel.length}">${st.duel.map((d, i) => `<div class="c${[3, 0, 2][i]}"><span>${esc(d.text)}</span></div>`).join('<b class="vs">VS</b>')}</div>${TIMER}<p class="rule">Votez pour la plus drôle</p>`,
  clash: (s, st) => { const top = Math.max(...st.duel.map(d => d.votes.length)); return `<p class="kind">Duel ${st.n + 1} sur ${st.of}</p><h1>${gap(s.round.q)}</h1><div class="punches shown n${st.duel.length}">${st.duel.map((d, i) => `<div class="c${[3, 0, 2][i]} ${top && d.votes.length === top ? 'best' : 'lost'}"><span>${esc(d.text)}</span><footer>${face(player(d.id).look)}${esc(player(d.id).name)}<em>${d.votes.length}</em></footer><ul class="camp">${d.votes.map(id => `<li>${face(player(id).look)}</li>`).join('')}</ul></div>`).join('')}</div>`; },
  hot: (s, st) => ring(s, st), boom: (s, st) => ring(s, st),
};
const TIMER = '<div class="timer"><i></i></div><p class="left" id="left"></p>', gap = q => esc(q).replace('___', '<u>………</u>');
const spotOf = (hero, title, text) => `<div class="spot"><div class="champ">${body(hero.look)}</div><div><p class="kind">${title}</p><h1>${esc(text)}</h1></div></div>`;
function ring(s, st) {
  const all = s.players.filter(p => p.online || st.out.includes(p.id));
  return `<div class="hotseat">${all.map((p, i) => { const a = i / all.length * Math.PI * 2 - Math.PI / 2; return `<div class="seat ${st.out.includes(p.id) ? 'burnt' : ''}" data-id="${esc(p.id)}" style="left:${50 + Math.cos(a) * 40}%;top:${53 + Math.sin(a) * 35}%">${body(p.look)}<strong>${esc(p.name)}</strong></div>`; }).join('')}<div class="thebomb" id="bomb">💣<i>✨</i></div>${st.stage === 'boom' ? `<div class="blast">💥</div><h1 class="slam">BOUM ! ${esc(player(st.holder).name)}</h1>` : `<p class="rule">${st.out.length ? `Explosion n° ${st.out.length + 1}` : 'Passe-la vite !'}</p>`}</div>`;
}
let fuse = 0;
function moveBomb() { const st = state.st, seat = app.querySelector(`.seat[data-id="${st.holder}"]`), b = $('#bomb'); if (!seat || !b) return; b.style.left = seat.style.left; b.style.top = seat.style.top; app.querySelectorAll('.seat').forEach(e => e.classList.toggle('hot', e === seat)); if (st.stage === 'hot' && b.dataset.h !== st.holder) { b.dataset.h = st.holder; beep(660, 0.08, 'square', 0, 0.12); } }
function renderCreative() {
  const s = state, st = s.st, k = st.stage; clearTimeout(fuse);
  const chips = ['versus'].includes(k) ? `<ul id="done" class="done">${s.players.map(chip).join('')}</ul>` : '';
  app.innerHTML = `<div class="play st-${k}">${CREATE[k](s, st)}</div>${chips}`;
  if (k === 'paint') { ink = inkAll($('#ink'), st.ink); drawFound(); }
  if (k === 'hot') { moveBomb(); const key0 = key, born = performance.now(); (function tick() { if (key !== key0) return; beep(1100, 0.03, 'square', 0, 0.09); fuse = setTimeout(tick, Math.max(130, 720 - (performance.now() - born) / 26)); })(); return; } // le tic-tac accélère
  if (k === 'boom') { moveBomb(); beep(60, 0.9, 'sawtooth', 0, 0.4); beep(42, 1.1, 'square', 0.05, 0.25); return; }
  if (k === 'clash') { tune(392, 523, 659); return; }
  tune(392, 523); runTimer(s);
}
let ink = null;
function drawFound() { const el = $('#found'), st = state.st; if (!el) return; el.innerHTML = st.found.map((id, i) => `<li class="chip done">${i ? '' : '🥇'}${face(player(id).look)}${esc(player(id).name)}</li>`).join(''); $('#mask').innerHTML = masked(st.mask); }
function updateCreative() { const k = state.st?.stage; if (k === 'paint') drawFound(); else if (k === 'hot') moveBomb(); else if (k === 'act') { const a = $('#acts'); if (a && a.textContent !== String(state.st.count)) { a.textContent = state.st.count; a.classList.remove('bump'); void a.offsetWidth; a.classList.add('bump'); tune(784, 1046); } } else updateDone(); }
function inkLive(m) { if (state?.st?.stage !== 'paint' || !ink) return; if (m.clear) { ink.fillStyle = '#fbf8ef'; ink.fillRect(0, 0, 1000, 1000); } else inkLine(ink, m.s, 1000); }
function saidLive(m) { const el = $('#said'); if (!el) return; const li = document.createElement('li'); li.innerHTML = m.ok ? `<b>${esc(m.name)}</b> a trouvé !` : `<b>${esc(m.name)}</b> ${esc(m.text)}`; if (m.ok) { li.className = 'ok'; tune(659, 988); } el.prepend(li); while (el.children.length > 7) el.lastChild.remove(); }

// Résultats de ces épreuves ; null pour les autres
function creativeReveal(r, res) {
  if (r.type === 'draw') return `<div class="studio"><canvas id="ink"></canvas><div><p class="kind">C’était</p><p class="solution">${esc(res.word || '…')}</p><p class="rule">Dessin de ${esc(res.hero.name)}</p>${res.found.length ? `<ul class="done">${res.found.map((id, i) => `<li class="chip done">${i ? '' : '🥇'}${face(player(id).look)}${esc(player(id).name)}</li>`).join('')}</ul>` : '<p class="rule">Personne n’a trouvé. Du grand art.</p>'}</div></div>`;
  if (r.type === 'mime') return `<div class="spot"><div class="champ">${body(res.hero.look)}</div><div><p class="kind">${esc(res.hero.name)}</p><p class="solution">${res.words.length} mot${res.words.length > 1 ? 's' : ''} en 50 secondes</p><p class="rule">${res.words.map(esc).join(' · ') || 'Le néant.'}</p></div></div>`;
  if (r.type === 'punch') return `<ol class="rows">${res.lines.slice(0, 7).map(l => `<li class="${l.win ? 'won' : ''}">${face(player(l.id).look)}<span>« ${esc(l.text)} »<small>${esc(player(l.id).name)}</small></span><b>${l.n}/${l.tot}</b></li>`).join('') || '<li><span>Personne n’a rien écrit.</span></li>'}</ol>`;
  return null;
}

// ----- Puissance 4 -----
const fourBoard = d => `<div class="four">${d.board.map((v, i) => `<i class="${v < 0 ? '' : 'p' + v} ${i === d.last ? 'fresh' : ''} ${d.line?.includes(i) ? 'line' : ''}" style="--r:${Math.floor(i / 7) + 1}"></i>`).join('')}</div>`;
