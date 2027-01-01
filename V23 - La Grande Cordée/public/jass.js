// Le jass à l'écran : la table et l'ardoise sur la TV, la main de cartes sur le téléphone. Les règles sont dans lib/jass.js.
(function (root) {
const { card, back, symbol, NAME } = Cartes, pair = (g, k) => `${esc(g[k].name)} & ${esc(g[k + 2].name)}`;
const retrigger = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };

// Un verre de fendant, pour l'équipe qui mène
const FENDANT = '<svg class="fendant" viewBox="0 0 60 100" aria-label="Verre de fendant"><ellipse cx="30" cy="94" rx="19" ry="4.5" fill="#e6eef0" stroke="#33464c" stroke-width="2"/><path d="M30 60V92" stroke="#33464c" stroke-width="7" stroke-linecap="round"/><path d="M30 60V92" stroke="#e6eef0" stroke-width="3.4" stroke-linecap="round"/><path d="M10 6C6 36 12 58 30 61 48 58 54 36 50 6Z" fill="#f4fafb" fill-opacity=".38"/><path class="vin" d="M9 24C8 44 15 57 30 59 45 57 52 44 51 24Z" fill="#efd65c"/><ellipse class="vin" cx="30" cy="24" rx="21" ry="3.6" fill="#fbeb9a"/><path d="M10 6C6 36 12 58 30 61 48 58 54 36 50 6" fill="none" stroke="#33464c" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="30" cy="6" rx="20" ry="3.4" fill="#ffffff55" stroke="#33464c" stroke-width="2"/><path d="M16 14C14 30 16 42 22 50" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/><g fill="#fffbe0"><circle class="bulle" cx="26" cy="52" r="1.6"/><circle class="bulle" cx="36" cy="48" r="1.3"/><circle class="bulle" cx="31" cy="44" r="1.1"/></g></svg>';

const VERRE = mots(FENDANT.replace('Verre de fendant', 'Verre de sirop').replace('#efd65c', '#e0475c').replace('#fbeb9a', '#f58a98'), FENDANT); // en famille, c'est du sirop

// ---------- TV ----------
let V = null;
// Les points à la craie, comme sur l'ardoise : centaines en haut, cinquantaines sur la diagonale, vingtaines en bas
function chalk(n) {
  const h = Math.floor(n / 100), r = n % 100, f = r >= 50 ? 1 : 0, t = Math.floor((r - f * 50) / 20), P = ['M14 18H186L14 74H186']; for (let i = 0; i < Math.min(h, 15); i++) { const x = 24 + i * 9 + Math.floor(i / 5) * 8; P.push(i % 5 === 4 ? `M${x - 42} 26 ${x - 2} 9` : `M${x} 9V27`); }
  if (f) P.push('M92 37 110 55'); for (let i = 0; i < t; i++) P.push(`M${26 + i * 11} 65V83`); return `<svg viewBox="0 0 200 92" class="craie"><path d="${P.join('')}"/></svg>`;
}
function openTv(app, s) {
  const g = s.grid; V = { trick: '', said: s.jass.said.at(-1)?.n || 0, sizes: '', stage: '', turn: '', call: 0, deal: 0, sweep: '' };
  app.innerHTML = `<div class="jass"><div class="felt"><i class="motif"></i><b>JASS</b><div class="pli"></div><div class="donne"></div></div>
    <div class="ardoise"><h3></h3>${[0, 1].map(k => `<section class="e${k}"><span>${pair(g, k)}</span><b>0</b><div></div></section>`).join('')}</div>
    <div class="atout"><span></span><i></i><b></b></div>
    ${g.map((p, i) => `<div class="place p${i} e${i & 1}"><div class="eventail"></div><div class="portrait"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/></svg>${face(p.look)}</div><strong>${esc(p.name)}</strong><div class="verre">${VERRE}</div><em></em></div>`).join('')}
    <div class="milieu"></div></div>`;
  updateTv(app, s);
}
function updateTv(app, s) {
  const j = s.jass, g = s.grid, $$ = q => app.querySelector(q), W = $$('.jass'); if (!W || !V) return openTv(app, s); const sg = j.goal ? '−' : '+';
  W.dataset.stage = j.stage;
  $$('.ardoise h3').textContent = j.goal ? `Donne ${j.n} · départ ${j.goal}` : 'Une donne';
  [0, 1].forEach(k => { const e = $$(`.ardoise .e${k}`), b = e.querySelector('b'), v = String(j.score[k]); if (b.textContent !== v) { b.textContent = v; e.querySelector('div').innerHTML = chalk(j.score[k]); retrigger(b, 'bouge'); } });
  const at = $$('.atout'), t = j.trump === null ? '' : String(j.trump); if (at.dataset.t !== t) { at.dataset.t = t; if (t) { at.children[0].textContent = 'Atout'; at.children[1].innerHTML = symbol(j.trump); at.children[2].textContent = g[j.maker].name; retrigger(at, 'pose'); } }
  // Les quatre joueurs
  const sizes = j.stage === 'deal' ? '0' : j.sizes.join(); if (sizes !== V.sizes) { V.sizes = sizes; g.forEach((_, i) => { const n = j.stage === 'deal' ? 0 : j.sizes[i]; $$(`.p${i} .eventail`).innerHTML = Array.from({ length: n }, (_, c) => `<i style="--a:${(c - (n - 1) / 2) * 7}deg">${back()}</i>`).join(''); }); }
  const turn = `${j.turn}|${j.tricks}|${j.trick.length}|${j.stage}`; if (turn !== V.turn) { V.turn = turn; g.forEach((_, i) => { const p = $$(`.p${i}`), on = j.turn === i, c = p.querySelector('circle'); p.classList.toggle('tour', on); c.style.animation = 'none'; if (on && j.limit > 6000) { void c.getBoundingClientRect(); c.style.animation = `sablier ${j.limit}ms linear ${j.left - j.limit}ms both`; } }); }
  for (const x of j.said) if (x.n > V.said) { V.said = x.n; const e = $$(`.p${x.s} em`); e.textContent = x.text; e.classList.toggle('fort', !!x.big); retrigger(e, 'dit'); if (x.big) tune(523, 659, 784); else beep(620, 0.1, 'triangle', 0, 0.12); }
  // Le fendant est du côté de l'équipe qui mène ; à égalité, personne n'en a
  const [a, b] = j.total, lead = j.winner !== null && j.winner >= 0 ? j.winner : a === b ? -1 : a > b ? 0 : 1; if (lead !== V.lead) { const was = V.lead; V.lead = lead; g.forEach((_, i) => $$(`.p${i}`).classList.toggle('mene', (i & 1) === lead)); if (was !== undefined && lead >= 0) { beep(2093, 0.5, 'sine', 0, 0.12); beep(2794, 0.6, 'sine', 0.05, 0.08); } }
  // La distribution
  if (j.stage === 'deal' && V.deal !== j.n) { V.deal = j.n; V.trick = V.sweep = ''; $$('.pli').innerHTML = ''; $$('.donne').innerHTML = Array.from({ length: 12 }, (_, i) => `<i class="v${(j.first + i) % 4}" style="animation-delay:${i * 0.13}s">${back()}</i>`).join(''); for (let i = 0; i < 12; i++) slap(i * 0.13, 0.12); }
  if (j.stage !== 'deal' && $$('.donne').firstChild) $$('.donne').innerHTML = '';
  // Les cartes posées
  const trick = j.trick.map(x => `${x.s}.${x.c}`), pli = $$('.pli'); if (j.trick.length) { if (V.of !== j.tricks - (j.stage === 'sweep' && j.trick.length === 4 ? 1 : 0) || V.dn !== j.n) { V.of = j.tricks - (j.stage === 'sweep' && j.trick.length === 4 ? 1 : 0); V.dn = j.n; pli.innerHTML = ''; V.trick = ''; } const had = V.trick ? V.trick.split(',') : []; j.trick.slice(had.length).forEach(x => { const d = document.createElement('div'); d.className = `v${x.s}${j.trump === (x.c / 9 | 0) ? ' at' : ''}`; d.innerHTML = card(x.c); pli.append(d); slap(0.12, 0.34); }); V.trick = trick.join(); }
  if (j.stage === 'sweep' && j.last && V.sweep !== `${j.n}.${j.tricks}`) {
    V.sweep = `${j.n}.${j.tricks}`; const { w, v } = j.last, first = j.tricks === 1 && j.call, me = V; setTimeout(() => { pli.querySelector(`.v${w}`)?.classList.add('gagne'); beep(520, 0.12, 'triangle', 0, 0.16); }, 420);
    setTimeout(() => { if (V !== me || !pli.isConnected) return; pli.querySelectorAll('div').forEach(d => d.classList.add('ramasse', `r${w}`)); const p = document.createElement('u'); p.textContent = `${sg}${v}`; $$(`.p${w}`).append(p); setTimeout(() => p.remove(), 1300); slap(0, 0.2); }, 1250);
    if (first) setTimeout(() => { if (V !== me) return; const c = j.call; milieu(`<div class="annonces e${c.team}"><h2>${pair(g, c.team)} <b>${sg}${c.sum}</b></h2>${c.list.map(a => `<section><p><strong>${esc(g[a.s].name)}</strong> ${a.text} <b>${a.pts}</b></p><div>${a.cards.map(x => card(x)).join('')}</div></section>`).join('')}</div>`); tune(659, 784, 988); }, 1500);
  }
  function milieu(h) { const m = $$('.milieu'); if (m.innerHTML !== h) m.innerHTML = h; }
  if (j.stage === 'trump') milieu(`<div class="choix"><h2>${esc(g[j.turn].name)}</h2><p>choisit l’atout</p></div>`);
  else if (j.stage === 'count') {
    const lose = j.match === null ? '' : `<p class="match">MATCH pour ${pair(g, j.match)} !</p>`, end = j.winner !== null, max = j.goal || Math.max(...j.total, 1);
    if (V.stage !== 'count') { milieu(`<div class="compte"><h2>${end ? (j.winner < 0 ? 'Égalité !' : `${pair(g, j.winner)} ${j.goal ? 'sont sortis' : 'gagnent'} !`) : `Donne ${j.n}`}</h2>${lose}${[0, 1].map(k => `<section class="e${k}"><span>${pair(g, k)}</span><div><i style="width:${Math.min(100, j.total[k] / max * 100)}%"></i></div><em>${j.goal ? `−${j.pts[k]}` : ''}</em><b>${j.score[k]}</b></section>`).join('')}</div>`); if (end) { tune(523, 659, 784, 1046); confetti(2600); } else tune(523, 659); }
  } else if (!(j.stage === 'sweep' && j.tricks === 1 && j.call)) milieu('');
  V.stage = j.stage;
}
// Le bruit d'une carte sur la table
function slap(when = 0, vol = 0.3) {
  if (!audio || audio.state !== 'running') return; const n = audio.sampleRate * 0.07 | 0, b = audio.createBuffer(1, n, audio.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  const o = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(); o.buffer = b; f.type = 'lowpass'; f.frequency.value = 2100; g.gain.value = vol; o.connect(f).connect(g).connect(audio.destination); o.start(audio.currentTime + when);
}
const versus = (g, bet) => `<div class="jversus">${[0, 1].map(k => `<div class="e${k}"><div>${body(g[k].look)}${body(g[k + 2].look)}</div><strong>${pair(g, k)}</strong></div>`).join('<h1>contre</h1>')}</div>`;
const reveal = (g, r) => { const w = r.winner; return `${w >= 0 && w !== null ? `<div class="jversus seul"><div class="e${w}"><div>${FENDANT}${body(g[w].look)}${body(g[w + 2].look)}${FENDANT}</div></div></div>` : ''}<div class="compte pose">${[0, 1].sort((a, b) => r.total[b] - r.total[a]).map(k => `<section class="e${k}"><span>${pair(g, k)}</span><div><i style="width:${Math.min(100, r.total[k] / (r.goal || Math.max(1, ...r.total)) * 100)}%"></i></div><em>${r.match[k] ? `${r.match[k]} match${r.match[k] > 1 ? 's' : ''}` : ''}</em><b>${r.score[k]}</b></section>`).join('')}</div>`; };

// ---------- Téléphone ----------
let P = null;
function phone(app, s, { answer, buzz, next }) {
  const j = s.jass, g = s.grid, me = j.seat, sit = me >= 0, $$ = q => app.querySelector(q);
  if (!$$('.jassp')) {
    P = { hand: '', sel: null, turn: '', mid: '' };
    app.innerHTML = `<div class="jassp${sit ? '' : ' public'}"><header><span class="at"></span><div class="jsc"></div></header><div class="jt"></div><p class="jm"></p><div class="jb"><i></i></div><div class="jh"></div></div>`;
    const h = $$('.jh'), box = $$('.jassp'), mat = $$('.jt'); let from = null; const at = e => e.target.closest?.('button[data-c]');
    const play = (c, cls) => { if (P.sent === c) return; P.sent = c; h.querySelector(`[data-c="${c}"]`)?.classList.add(cls); buzz(25); answer({ card: c }); };
    const over = e => e.clientY < h.getBoundingClientRect().top + 6, drop = () => { box.classList.remove('glisse'); mat.classList.remove('cible'); };
    // On prend la carte, elle suit le doigt, on la lâche sur le tapis. Deux touches marchent aussi.
    h.onpointerdown = e => { const b = at(e); if (!b || from) return; const c = +b.dataset.c; if (!P.ok?.includes(c)) { if (P.ok) retrigger(b, 'refus'); return; } from = { x: e.clientX, y: e.clientY, c, b, id: e.pointerId, far: false }; try { b.setPointerCapture(e.pointerId); } catch {} };
    h.onpointermove = e => { const f = from; if (!f || e.pointerId !== f.id || !f.b.isConnected) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; if (!f.far) { if (Math.hypot(dx, dy) < 8) return; f.far = true; f.b.classList.add('tire'); box.classList.add('glisse'); buzz(8); } f.b.style.transform = `translate(${dx}px, ${dy}px) rotate(${Math.max(-10, Math.min(10, dx / 14))}deg) scale(1.14)`; mat.classList.toggle('cible', over(e)); };
    h.onpointerup = e => { const f = from; if (!f || e.pointerId !== f.id) return; from = null; drop(); if (!f.b.isConnected || !P.ok?.includes(f.c)) return; if (f.far) { f.b.classList.remove('tire'); if (over(e)) { P.drop = f.c; return play(f.c, 'posee'); } f.b.style.transform = ''; return; } if (P.sel === f.c) return play(f.c, 'part'); P.sel = f.c; h.querySelectorAll('.sel').forEach(o => o.classList.remove('sel')); f.b.classList.add('sel'); buzz(8); };
    h.onpointercancel = () => { if (from?.b.isConnected) { from.b.classList.remove('tire'); from.b.style.transform = ''; } from = null; drop(); }; h.oncontextmenu = e => e.preventDefault();
    h.onkeydown = e => { const b = at(e); if (b && (e.key === 'Enter' || e.key === ' ') && P.ok?.includes(+b.dataset.c)) { e.preventDefault(); play(+b.dataset.c, 'part'); } };
    $$('.jt').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t !== undefined) { buzz(25); answer({ trump: b.dataset.t === 'pass' ? 'pass' : +b.dataset.t }); } else if (b.id === 'suite') next(); };
  }
  const sg = j.goal ? '−' : '+', us = sit ? me & 1 : 0, my = j.turn === me && sit, mate = sit ? g[(me + 2) % 4].name : '';
  $$('.at').innerHTML = j.trump === null ? '' : `${symbol(j.trump)}<b>Atout</b>`; $$(".jsc").innerHTML = sit ? `<span class="e${us}">Nous <b>${j.score[us]}</b></span><span class="e${1 - us}">Eux <b>${j.score[1 - us]}</b></span>` : [0, 1].map(k => `<span class="e${k}">${pair(g, k)} <b>${j.score[k]}</b></span>`).join('');
  // Le milieu : choix de l'atout, tapis ou décompte
  let mid; const ahead = j.total[0] === j.total[1] ? -1 : j.total[0] > j.total[1] ? 0 : 1;
  if (!sit && j.stage !== 'count') mid = `<div class="jp grand${j.stage === 'sweep' ? ' fin' : ''}">${g.map((p, i) => { const x = j.trick.find(o => o.s === i); return `<div class="q${i} e${i & 1}${j.turn === i ? ' tour' : ''}${j.stage === 'sweep' && j.last?.w === i ? ' gagne' : ''}">${x ? card(x.c) : '<i></i>'}<span>${face(p.look)}${esc(p.name)}${ahead === (i & 1) ? FENDANT : ''}<small>${j.sizes[i]} carte${j.sizes[i] > 1 ? "s" : ""}</small></span></div>`; }).join('')}</div>`;
  else if (j.stage === 'trump' && my) mid = `<div class="ja">${[0, 1, 2, 3].map(t => `<button data-t="${t}">${symbol(t)}<b>${NAME[t]}</b></button>`).join('')}${j.passed ? '' : `<button class="ps" data-t="pass">Passer à ${esc(mate)}</button>`}</div>`;
  else if (j.stage === 'count') mid = `<div class="jc"><h2>${j.winner !== null ? (j.winner < 0 ? 'Égalité' : !sit ? `${pair(g, j.winner)} gagnent` : j.winner === us ? 'Gagné !' : 'Perdu…') : `Donne ${j.n}`}</h2><p>${sit ? `Nous ${sg}${j.pts[us]}, eux ${sg}${j.pts[1 - us]}` : ''}</p>${s.chef && j.winner === null ? '<button class="main" id="suite">Suite</button>' : ''}</div>`;
  else { const cards = j.trick.length ? j.trick : []; mid = `<div class="jp${j.stage === 'sweep' ? ' fin' : ''}">${g.map((p, i) => { const r = sit ? (i - me + 4) % 4 : i, x = cards.find(o => o.s === i); return `<div class="q${r} e${i & 1}${j.turn === i ? ' tour' : ''}${j.stage === 'sweep' && j.last?.w === i ? ' gagne' : ''}">${x ? card(x.c, x.c === P.drop ? 'direct' : '') : '<i></i>'}<span>${i === me ? 'Toi' : esc(p.name)}</span></div>`; }).join('')}</div>`; }
  if (mid !== P.mid) { P.mid = mid; $$('.jt').innerHTML = mid; }
  const w = j.stage === 'sweep' && j.last && j.trick.length === 4 ? j.last : null, said = j.mine?.length && j.stage !== 'count' ? `Annonce : ${j.mine.map(a => `${a.text}, ${a.pts}`).join(' · ')}` : '';
  $$('.jm').textContent = j.stage === 'deal' ? 'On distribue…' : my ? (j.stage === 'trump' ? 'Choisis l’atout' : 'À toi !') : w ? `${w.w === me ? 'Le pli est pour toi' : `Pli pour ${g[w.w].name}`} : ${w.v} points` : said || (j.turn >= 0 ? (j.stage === 'trump' ? `${g[j.turn].name} choisit l’atout` : `Au tour de ${g[j.turn].name}`) : j.stage === 'go' ? `Atout ${NAME[j.trump]}` : '');
  $$('.jassp').classList.toggle('moi', my);
  const turn = `${j.turn}|${j.n}|${j.tricks}|${j.trick.length}|${j.stage}`; if (turn !== P.turn) { P.turn = turn; const b = $$('.jb i'); b.style.animation = 'none'; if (my) { void b.offsetWidth; b.style.animation = `sable ${j.limit}ms linear ${j.left - j.limit}ms both`; buzz(j.stage === 'trump' ? [80, 50, 80] : 70); } }
  if (!sit) { // le dernier pli, l'annonce qui a compté et le pari
    const l = j.prev && j.tricks ? `<div class="dernier"><p>Dernier pli : <b>${esc(g[j.prev.w].name)}</b>, ${j.prev.v} points</p><div>${j.prev.cards.map(x => card(x.c, x.s === j.prev.w ? 'top' : '')).join('')}</div></div>` : '', c = j.call ? `<p class="pari">Annonces : ${pair(g, j.call.team)} ${sg}${j.call.sum}</p>` : '', html = `${l}${c}${s.bet === null || s.bet === undefined ? '' : `<p class="pari">Tu as misé sur ${pair(g, s.bet)}.</p>`}`;
    if (P.pub !== html) { P.pub = html; $$('.jh').innerHTML = html; } return;
  }
  // Ma main : couleurs alternées, l'atout cerclé d'or
  P.ok = j.ok; const hand = j.stage === 'deal' ? [] : [...j.hand].sort((a, b) => [0, 2, 1, 3][a / 9 | 0] - [0, 2, 1, 3][b / 9 | 0] || a - b), sig = JSON.stringify([hand, j.ok, j.trump]);
  if (sig !== P.hand) { P.hand = sig; if (!hand.includes(P.sent) || j.ok) P.sent = null; if (!j.ok?.includes(P.sel)) P.sel = null; const h = $$('.jh'); h.dataset.n = hand.length; h.innerHTML = hand.map(c => `<button type="button" data-c="${c}" class="${j.ok ? (j.ok.includes(c) ? 'ok' : 'non') : ''}${P.sel === c ? ' sel' : ''}${j.trump === (c / 9 | 0) ? ' at' : ''}">${card(c)}</button>`).join(''); }
}
root.JassUI = { openTv, updateTv, phone, versus, reveal, pair, close() { V = null; } };
})(window);
