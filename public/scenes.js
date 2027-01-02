// Grandes scènes de l'écran TV : les gobelets, le cadeau, les deux roues, ceux qui boivent, le champion, le dernier des derniers.
const SPIN = 5200; // durée de rotation des roues, en ms
const WHEEL_TEXT = { lose: ['1', '2', 'Sauvé !', '3', 'À deux', '1', 'Cul sec', 'Tous !'], win: ['Offre 2', 'Offre 1', 'Tournée', 'Offre 3', 'Immunité', 'Offre 2', 'Offre\u00a0un cul sec', '+300 pts'] };
const WHEEL_COLOR = { lose: ['#b8574a', '#7f3b3f', '#6f8f66', '#97443f', '#b8574a', '#7f3b3f', '#4b2a35', '#97443f'], win: ['#dcaa56', '#92b088', '#90b6c5', '#c9903f', '#f1efe8', '#92b088', '#c9903f', '#90b6c5'] };
const beer = look => ({ ...look, held: 9 }), firstNames = ids => { const l = ids.map(id => esc(player(id).name)); return l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l.at(-1)}` : l[0] || ''; };

function wheelSVG(side) {
  const pt = (a, r) => [Math.sin(a) * r, -Math.cos(a) * r].map(v => v.toFixed(2)).join(' ');
  return `<svg class="wheel-disc" viewBox="-104 -104 208 208"><circle r="103" fill="#172023"/>${WHEEL_TEXT[side].map((t, i) => { const a = i * Math.PI / 4, b = a + Math.PI / 4, mid = i * 45 + 22.5, dark = side === 'win'; return `<path d="M0 0L${pt(a, 98)}A98 98 0 0 1 ${pt(b, 98)}Z" fill="${WHEEL_COLOR[side][i]}" stroke="#172023" stroke-width="1.5"/><g transform="rotate(${mid}) translate(0 -64)"><text text-anchor="middle" dominant-baseline="middle" fill="${dark ? '#1c2528' : '#f1efe8'}" font-size="${/^\d$/.test(t) ? 34 : t.length > 9 ? 11 : 14}">${t.length > 9 ? `<tspan x="0" dy="-6">${t.split(/ (?!un)/)[0]}</tspan><tspan x="0" dy="13">${t.split(/ (?!un)/).slice(1).join(' ')}</tspan>` : t}</text></g>`; }).join('')}<circle r="17" fill="#f1efe8"/><circle r="10" fill="#172023"/></svg>`;
}
function pint(cls = '') {
  return `<svg class="pint ${cls}" viewBox="0 0 100 130"><defs><clipPath id="pc"><path d="M20 12H72L68 120H24Z"/></clipPath></defs><path d="M71 34H84Q96 34 96 50V74Q96 90 82 90H69" fill="none" stroke="#dfe9ea" stroke-width="7"/><g clip-path="url(#pc)"><rect x="10" y="10" width="80" height="115" fill="#ffffff22"/><g class="liquid"><rect x="10" y="22" width="80" height="110" fill="${cls.includes('water') ? '#90c4d8' : '#e0a336'}"/><path d="M10 22Q20 12 30 20T50 18T70 20T90 18V32H10Z" fill="#fff8ea"/></g>${[30, 42, 55, 62].map((x, i) => `<circle class="bub" cx="${x}" cy="112" r="${2 + i % 2}" fill="#fff9" style="animation-delay:${i * 0.35}s"/>`).join('')}</g><path d="M20 12H72L68 120H24Z" fill="none" stroke="#dfe9ea" stroke-width="5" stroke-linejoin="round"/></svg>`;
}

let spinning = 0, trioView = null; // trioView : met à jour l'étape affichée sans la redessiner
function renderDrinks() {
  const b = state.bar; cancelAnimationFrame(spinning); trioView = null; if (!b) return;
  if (b.step === 'cups') return renderCups(b);
  if (b.step === 'gift') return renderGift(b);
  if (b.step === 'wheels') return renderWheels(b);
  if (b.step === 'choose') { const p = player(b.id); app.innerHTML = `<div class="play chooser"><div class="champ">${body(p.look)}</div><h1>${esc(p.name)}</h1><p class="solution">${esc(b.title)}</p><p class="rule">Choisis sur ton téléphone, vite !</p><div class="timer"><i></i></div></div>`; tune(440, 554, 659); return barTimer(); }
  const n = b.ids.length, sip = b.n === 'sec' ? 4 : b.n, gift = b.by ? (n === 1 ? `Cadeau de ${esc(player(b.by).name)}` : `${esc(player(b.by).name)} régale`) : '';
  app.innerHTML = `<div class="play pour ${b.n === 'sec' ? 'sec' : ''} ${n ? '' : 'none'}"><p class="kind">${b.title ? esc(b.title) : gift}</p>
    ${n ? `<div class="round-table"><ul class="drinkers m${n > 6 ? 3 : n > 3 ? 2 : 1}">${b.ids.map((id, i) => { const p = player(id), w = b.water.includes(id); return `<li class="sip" style="--k:${i % 5}">${body(w ? { ...p.look, held: 0 } : beer(p.look))}<strong>${esc(p.name)}${w ? ' 💧' : ''}</strong></li>`; }).join('')}</ul>${pint()}</div>
    <h1 class="slam">${n > 4 ? `Buvez ${esc(sipText(b.n))} !` : `${firstNames(b.ids)} ${esc(b.text)}${b.n === 'sec' ? ' !' : ''}`}</h1>${b.water.length ? `<p class="rule">Pour ${firstNames(b.water)}, le jeu sert de l’eau.</p>` : ''}` : '<h1 class="slam">Santé quand même !</h1>'}
    ${b.safe.length ? `<div class="spared"><span>Tranquilles</span><ul class="done">${b.safe.map(id => chip({ ...player(id), done: false })).join('')}</ul></div>` : ''}</div>`;
  if (n) { beep(110, 0.3, 'square', 0.35, 0.2); for (let i = 0; i < Math.min(4, sip); i++) { beep(520, 0.09, 'sine', 1.5 + i * 0.75, 0.2); beep(390, 0.12, 'sine', 1.62 + i * 0.75, 0.2); } if (b.n === 'sec') tune(392, 440, 494, 523, 587, 659); }
  app.querySelector('.pour').style.setProperty('--sips', Math.min(4, sip) || 1);
}
const barTimer = () => { const total = state.elapsed + state.remaining, end = deadline; clock = setInterval(() => { const i = $('.timer i'); if (i) i.style.transform = `scaleX(${Math.max(0, end - performance.now()) / total})`; }, 100); };

// Trois gobelets identiques (CUP, common.js) sur trois places de couleur. Le serveur donne le contenu, les échanges et le temps écoulé.
// Les distances sont en « --u », un centième de la hauteur de l'écran (style.css).
const dose = n => (n === 'sec' ? 'Cul sec' : n ? sipText(n) : 'Sauvé'), soft = u => (u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2), part = (t, from, ms) => Math.min(1, Math.max(0, (t - from) / ms));
const guarded = ids => (ids.length ? `<p class="rule">🛡️ ${firstNames(ids)} : immunité !</p>` : '');
function renderCups(b) {
  const head = id => `<li data-id="${esc(id)}">${face(player(id).look)}<strong class="${player(id).name.length > 7 ? 'long' : ''}">${esc(player(id).name)}</strong></li>`;
  app.innerHTML = `<div class="play cups"><div class="tavern"><i></i></div><h1></h1>${b.saved.length > 2 ? `<p class="rule">🛡️ ${b.saved.length} joueurs : immunité !</p>` : guarded(b.saved)}<div class="timer"><i></i></div><ul class="waiting ${b.ids.length > 9 ? 'many' : ''}" style="--n:${b.ids.length}">${b.ids.map(head).join('')}</ul>
    <div class="cup-table">${[0, 1, 2].map(i => `<i class="mat c${i}"></i><b class="dose"></b>`).join('')}${'<i class="shade"></i>'.repeat(3)}${`<div class="cup">${CUP}</div>`.repeat(3)}</div><div class="unders">${[0, 1, 2].map(i => `<ul class="c${i}"></ul>`).join('')}</div></div>`;
  const el = app.querySelector('.cups'), cups = [...el.querySelectorAll('.cup')], shades = [...el.querySelectorAll('.shade')], doses = [...el.querySelectorAll('.dose')], unders = [...el.querySelectorAll('.unders ul')], u = v => `calc(${v.toFixed(3)} * var(--u))`;
  let stage = '', t0 = 0, k = 1, heard = 0;
  const label = list => doses.forEach((d, i) => { d.textContent = dose(list[i]); d.classList.toggle('safe', !list[i]); });
  const draw = now => {
    if (!el.isConnected || state.bar?.no !== b.no) return;
    const t = (now - t0) * k, T = stage === 'mix' ? t : Infinity, down = soft(part(T, b.flip, 600)), up = stage === 'show' ? soft(part(t, 700, 450)) : 0, at = [0, 1, 2], x = [], deep = [0, 0, 0], far = [0, 0, 0];
    for (const [a, c, from, ms] of b.swaps) { const u = soft(part(T, from, ms)), i = at.indexOf(a), j = at.indexOf(c); if (u >= 1) { at[i] = c; at[j] = a; } else if (u > 0) { x[i] = a + (c - a) * u; x[j] = c + (a - c) * u; deep[i] = Math.sin(Math.PI * u); deep[j] = -deep[i]; far[i] = far[j] = Math.abs(a - c) - 1; } }
    // L'un passe devant, plus bas et plus grand ; l'autre derrière, plus haut et plus petit. Le grand échange contourne aussi le gobelet du milieu.
    cups.forEach((c, i) => {
      const d = deep[i], px = ((x[i] ?? at[i]) - 1) * 50, py = d * (d > 0 ? 14 + 7 * far[i] : 13 + 5 * far[i]), size = 1 + d * (d > 0 ? 0.15 + 0.08 * far[i] : 0.2 + 0.08 * far[i]), high = 8.5 * (1 - down) + Math.sin(Math.PI * down) * 5 + 17 * up;
      c.style.transform = `translate(${u(px)}, ${u(py - high)}) scale(${size}) translateY(-50%) rotate(${180 * (1 - down)}deg) translateY(50%)`; c.style.zIndex = 3 + Math.round(d * 2);
      c.querySelector('.up').style.opacity = down < 0.5 ? 1 : 0; c.querySelector('.down').style.opacity = down < 0.5 ? 0 : 1;
      shades[i].style.transform = `translate(${u(px + high * 0.35)}, ${u(py + high * 0.08)}) scale(${size * (1 - high * 0.012)})`; shades[i].style.opacity = 1 - high * 0.032;
    });
    doses.forEach((d, i) => { const s = stage === 'show' ? up : 1 - down; d.style.transform = `translate(${u((i - 1) * 50)}) scale(${s})`; d.style.opacity = s; });
    const n = stage === 'mix' ? (t > b.flip + 500) + b.swaps.filter(s => t > s[2]).length : stage === 'show' && t > 700 ? 99 : 0;
    if (n > heard && !state.paused) { if (stage === 'show') { const r = Object.values(state.bar.picks).some(v => state.bar.end[v]); if (r) { beep(130, 0.5, 'sawtooth', 0.1, 0.16); tune(330, 262); } else tune(659, 784, 1046); } else if (n === 1) beep(150, 0.18, 'triangle', 0, 0.3); else beep(300 + n * 45, 0.11, 'sine', 0, 0.14); }
    heard = Math.max(heard, n);
    if (!state.paused && (stage === 'mix' ? t < b.mix : stage === 'show' && t < 1300)) spinning = requestAnimationFrame(draw);
  };
  trioView = v => {
    if (v?.no !== b.no || !el.isConnected) return;
    if (v.stage !== stage) {
      const all = state.elapsed + state.remaining; stage = v.stage; cancelAnimationFrame(spinning);
      t0 = performance.now() - state.elapsed; k = all ? { mix: b.mix, pick: 1000, show: 3400 }[stage] / all : 1; // le jeu accéléré des tests garde le même rythme
      heard = stage === 'mix' ? b.swaps.filter(s => state.elapsed * k > s[2]).length : 0;
      el.dataset.stage = stage; el.querySelector('h1').textContent = { mix: 'Suis les gobelets !', pick: 'Quel gobelet ?', show: 'Alors ?' }[stage]; label(stage === 'show' ? v.end : v.cups);
      clearInterval(clock); if (stage === 'pick' && !state.paused) { tune(440, 659); barTimer(); } draw(performance.now());
    }
    // La tête de chacun se pose sous le gobelet choisi
    for (const li of el.querySelectorAll('.waiting > li')) li.hidden = Object.hasOwn(v.picks, li.dataset.id) || !v.ids.includes(li.dataset.id);
    const sizes = unders.map((ul, i) => v.ids.filter(id => v.picks[id] === i).length), crowd = sizes.some(n => n > 12); el.querySelector('.unders').style.gridTemplateColumns = sizes.map(n => u(n > 12 ? 82 : crowd ? 43 : 50)).join(' ');
    unders.forEach((ul, i) => {
      const ids = v.ids.filter(id => v.picks[id] === i), old = [...ul.children];
      old.forEach(li => { if (!ids.includes(li.dataset.id)) li.remove(); });
      ids.forEach(id => { if (old.some(li => li.dataset.id === id)) return; ul.insertAdjacentHTML('beforeend', head(id)); if (stage === 'pick') beep(620, 0.08, 'triangle', 0, 0.18); });
      const cols = ids.length < 6 ? 3 : ids.length < 13 ? 4 : 7; ul.style.setProperty('--cols', cols); ul.style.setProperty('--rows', Math.ceil(ids.length / cols) || 1); ul.classList.toggle('many', ids.length > 5);
    });
  };
  trioView(b);
}
// Le gagnant devant ses trois cadeaux
function renderGift(b) {
  const p = player(b.id), icon = t => (/cul sec/.test(t) ? '🥃' : t[0] === 'O' ? '🍺' : t[0] === 'T' ? '🍻' : t[0] === 'I' ? '🛡️' : '⭐');
  app.innerHTML = `<div class="play gifts"><div class="champ">${body(p.look)}</div><h1>${esc(p.name)} choisit son cadeau</h1>${guarded(b.saved)}<ul class="gift-row">${b.gifts.map((t, i) => `<li class="c${i}"><i>${icon(t)}</i><b>${esc(t)}</b></li>`).join('')}</ul><div class="timer"><i></i></div></div>`;
  const el = app.querySelector('.gifts'); let shown = false;
  trioView = v => { if (v?.no !== b.no || v.stage !== 'show' || shown || !el.isConnected) return; shown = true; el.classList.add('done'); clearInterval(clock); el.querySelectorAll('li').forEach((li, i) => li.classList.toggle('on', i === v.picked)); tune(659, 784, 1046); };
  if (b.stage === 'pick') { tune(523, 659, 784); if (!state.paused) barTimer(); }
  trioView(b);
}

function renderWheels(b) {
  const col = (side, ids, i) => `<section class="spinner ${side}"><h2>${side === 'lose' ? (ids.length > 1 ? 'Les perdants' : 'Le perdant') : 'Le gagnant'}</h2><div class="who-spins">${ids.slice(0, 6).map(id => `<div>${body(player(id).look)}<strong>${esc(player(id).name)}</strong></div>`).join('')}${ids.length > 6 ? `<em>+${ids.length - 6}</em>` : ''}</div><div class="wheel-box"><b class="pin"></b>${wheelSVG(side)}</div><p class="fate" data-i="${i}">&nbsp;</p></section>`;
  app.innerHTML = `<div class="play wheels ${b.lose && b.win ? 'both' : ''}">${b.lose ? col('lose', b.lose.ids, b.lose.i) : ''}${b.win ? col('win', [b.win.id], b.win.i) : ''}${b.saved.length ? `<p class="rule saved">🛡️ ${firstNames(b.saved)} utilise son immunité</p>` : ''}</div>`;
  const discs = [...app.querySelectorAll('.wheel-disc')], t0 = performance.now(), key0 = key, jit = Math.random() * 26 - 13;
  // Départ vif, long ralenti : la case gagnante s'arrête sous la flèche.
  const goals = discs.map((d, k) => 360 * (6 + k) - (+d.closest('section').querySelector('.fate').dataset.i * 45 + 22.5) + jit), seen = discs.map(() => 0);
  (function turn(now) {
    if (key !== key0) return; const u = Math.min(1, Math.max(0, (now - t0 - 500) / SPIN)), e = 1 - (1 - u) ** 3.4;
    discs.forEach((d, k) => { const a = goals[k] * e; d.style.transform = `rotate(${a}deg)`; const s = Math.floor(a / 45); if (s !== seen[k]) { seen[k] = s; if (k === 0) beep(900, 0.03, 'square', 0, 0.07); d.previousElementSibling.classList.toggle('tock'); } });
    if (u < 1) { spinning = requestAnimationFrame(turn); return; }
    app.querySelectorAll('.spinner').forEach(s => { const side = s.classList.contains('lose') ? 'lose' : 'win', f = s.querySelector('.fate'); f.textContent = catalog.wheels[side][+f.dataset.i]; s.classList.add('done'); });
    if (b.win) tune(659, 784, 1046); else tune(330, 262); if (b.lose) beep(130, 0.5, 'sawtooth', 0.35, 0.16);
  })(t0);
}

// Un champion qui saute sous les projecteurs
const champion = (id, label) => `<aside class="champion"><i class="rays"></i><div class="crown">👑</div>${body(player(id).look)}<strong>${esc(player(id).name)}</strong><span>${label}</span></aside>`;

// ---------- Fin de partie ----------
let endView = null; const stopEnd = () => { endView?.stop(); endView = null; };
const endSound = (type, n) => ({ place: () => { n === 1 ? tune(523, 659, 784, 1046, 1318) : tune(...(n === 2 ? [330, 440, 554] : [262, 349, 440])); if (n === 1) jukebox('victoire'); }, roll: () => beep(120 + n * 3, 0.05, 'square', 0, 0.05 + n * 0.004), fire: () => beep(80 + Math.random() * 30, 0.3, 'triangle', 0, 0.12), bag: () => { beep(420, 0.1, 'triangle', 0, 0.2); beep(95, 0.3, 'square', 0.02, 0.2); }, thud: () => beep(62, 0.4, 'triangle', 0, 0.4), gage: () => tune(392, 330, 262) }[type]?.());
async function ceremony(f, list) {
  const p = f.last && player(f.last), ahead = p && list.filter(q => q.score > p.score).at(-1), open = () => state.phase === 'end' && state.finale?.step === f.step;
  const reel = [...f.gages, ...f.gages, ...f.gages, ...f.gages.slice(0, f.i + 1)], line = !p ? '' : list.filter(q => q.score === p.score).length > 1 ? 'Dernière place partagée, le sort a choisi' : `Il lui manquait ${nf(ahead.score - p.score)} points`;
  if (!endView) {
    app.innerHTML = '<div class="fin3d"></div>'; let made = null;
    try { const { openPodium } = await import('/podium3d.js'); await document.fonts?.load('600 40px "Barlow Condensed"'); if (!open()) return; if (!endView) made = openPodium(app, { list, sound: endSound, fast: !!state.quick }); } catch (e) { console.error(e); }
    if (made) endView = made;
  }
  if (endView) { if (f.step === 'shame') endView.shame({ id: f.last, line, reel }); return; }
  // Sans 3D : la version simple
  const spot = q => (q ? `<div class="p${q.rank}">${body(q.look)}<strong>${esc(q.name)}</strong><em>${nf(q.score)}</em><i>${q.rank}</i></div>` : '');
  app.innerHTML = f.step === 'podium' ? `<div class="play"><h1>Le podium</h1><div class="podium">${spot(list[1])}${spot(list[0])}${spot(list[2])}</div></div>` : `<div class="play"><p class="kind">Le bon perdant</p><h1>${esc(p.name)}</h1><p class="solution">${esc(f.gages[f.i])}</p></div>`;
}
// Le camp vainqueur danse, l'autre regarde
function crewEnd() {
  const v = state.teams, [a, b] = v.map(t => t.score), w = a === b ? -1 : a > b ? 0 : 1, side = t => `<section class="crew${t} ${w === t ? 'win' : w < 0 ? '' : 'lose'}"><h2>${CREWS[t]}</h2><p class="num">${nf(v[t].score)}</p><div class="starters ${v[t].ids.length > 3 ? 'many' : ''}">${v[t].ids.map(player).map(p => `<div>${body(p.look)}<strong>${esc(p.name)}</strong></div>`).join('')}</div></section>`;
  app.innerHTML = `<div class="play"><h1>${w < 0 ? 'Égalité parfaite !' : `Les ${CREWS[w]} gagnent !`}</h1><div class="crews over">${side(0)}${side(1)}</div></div>`; tune(523, 659, 784, 1046, 1318); if (w >= 0) confetti(5000);
}
function renderEnd() {
  const f = state.finale, list = [...state.players].sort((a, b) => b.score - a.score);
  if (f?.step === 'teams' && state.teams) return crewEnd();
  if (f?.step === 'podium' || f?.step === 'shame') return ceremony(f, list);
  const hall = state.hall || [], sips = [...state.players].filter(p => p.sips).sort((a, b) => b.sips - a.sips)[0];
  const row = (rk, look, name, pts, extra = '') => `<li><b class="rk">${rk}</b>${face(look)}<span>${esc(name)}${extra}</span><b>${nf(pts)}</b></li>`;
  app.innerHTML = `<div class="play totals">${crewBar()}${seriesLine()}<section><h2>Cette partie</h2><ol class="rows ${list.length > 10 ? 'many' : ''}">${list.map(p => row(p.rank, p.look, p.name, p.score, p.sips ? ` <small>🍺 ${p.sips}</small>` : '')).join('')}</ol></section>${hall.length ? `<section><h2>Toute la soirée</h2><ol class="rows ${hall.length > 10 ? 'many' : ''}">${hall.slice(0, 20).map((h, i) => row(i + 1, h.look, h.name, h.points, ` <small>${h.wins ? `🏆 ${h.wins} · ` : ''}${h.games} partie${h.games > 1 ? 's' : ''}</small>`)).join('')}</ol></section>` : ''}${sips ? `<p class="rule">Plus grosse descente : ${esc(sips.name)}, ${sipText(sips.sips)}.</p>` : ''}</div>`;
}
function fireworks() {
  const box = document.createElement('div'); box.className = 'fireworks'; box.innerHTML = Array.from({ length: 9 }, (_, i) => `<b style="left:${8 + (i * 41) % 84}%;top:${8 + (i * 23) % 40}%;--c:${['#dcaa56', '#cf7a68', '#92b088', '#90b6c5'][i % 4]};animation-delay:${i * 0.42}s">${Array.from({ length: 14 }, (_, k) => `<i style="--a:${k * 360 / 14}deg"></i>`).join('')}</b>`).join('');
  document.body.append(box); for (let i = 0; i < 9; i++) { beep(90, 0.25, 'triangle', i * 0.42, 0.22); beep(1400, 0.12, 'square', i * 0.42 + 0.05, 0.03); } setTimeout(() => box.remove(), 6500);
}
