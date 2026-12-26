// Grandes scènes de l'écran TV : les deux roues, ceux qui boivent, le champion, le dernier des derniers.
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

let spinning = 0;
function renderDrinks() {
  const b = state.bar; cancelAnimationFrame(spinning); if (!b) return;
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
function renderEnd() {
  const f = state.finale, list = [...state.players].sort((a, b) => b.score - a.score);
  if (f?.step === 'podium') {
    const spot = (i, d) => (list[i] ? `<div class="p${i + 1}" style="--w:${d}s">${i ? '' : '<b class="rays"></b><div class="crown">👑</div>'}${body(list[i].look)}<strong>${esc(list[i].name)}</strong><em>${nf(list[i].score)}</em><i>${list[i].rank}</i></div>` : '');
    app.innerHTML = `<div class="play grand"><h1>Et le podium est…</h1><div class="podium">${spot(1, 2.4)}${spot(0, 4.8)}${spot(2, 0.6)}</div></div>`;
    for (let i = 0; i < 26; i++) beep(150, 0.05, 'square', 2.6 + i * 0.08, 0.05 + i * 0.004);
    beep(196, 0.3, 'square', 0.6, 0.14); beep(262, 0.3, 'square', 2.4, 0.14); const k = key;
    setTimeout(() => { if (key !== k) return; confetti(8000); fireworks(); jukebox('victoire'); }, 4900); return;
  }
  if (f?.step === 'shame') {
    const p = player(f.last), reel = [...f.gages, ...f.gages, ...f.gages, ...f.gages.slice(0, f.i + 1)];
    app.innerHTML = `<div class="play shame"><div class="rain">${Array.from({ length: 46 }, (_, i) => `<i style="left:${i * 2.2 + (i * 37 % 7) * 0.3}%;animation-delay:-${(i * 0.37) % 1.1}s"></i>`).join('')}</div><div class="loser"><div class="cloud">🌧️</div><div class="dunce"></div>${body({ ...p.look, hat: 0, held: 0 })}</div><div class="sentence"><p class="kind">Le dernier des derniers</p><h1>${esc(p.name)}</h1><p class="rule">${nf(p.score)} points. Une honte.</p><div class="reel"><ol>${reel.map(g => `<li>${esc(g)}</li>`).join('')}</ol></div><p class="rule order">Ton gage</p></div></div>`;
    const ol = $('.reel ol'), k = key; requestAnimationFrame(() => setTimeout(() => { if (key !== k) return; const h = ol.firstElementChild.offsetHeight; ol.style.transform = `translateY(${-h * (reel.length - 1)}px)`; }, 2600));
    for (let i = 0; i < 24; i++) beep(700, 0.03, 'square', 2.7 + 4.6 * (1 - (1 - i / 24) ** 0.42), 0.06);
    setTimeout(() => { if (key === k) { $('.reel').classList.add('done'); tune(392, 330, 262); } }, 7700); return;
  }
  const hall = state.hall || [], sips = [...state.players].filter(p => p.sips).sort((a, b) => b.sips - a.sips)[0];
  const row = (rk, look, name, pts, extra = '') => `<li><b class="rk">${rk}</b>${face(look)}<span>${esc(name)}${extra}</span><b>${nf(pts)}</b></li>`;
  app.innerHTML = `<div class="play totals"><section><h2>Cette partie</h2><ol class="rows ${list.length > 10 ? 'many' : ''}">${list.map(p => row(p.rank, p.look, p.name, p.score, p.sips ? ` <small>🍺 ${p.sips}</small>` : '')).join('')}</ol></section>${hall.length ? `<section><h2>Toute la soirée</h2><ol class="rows ${hall.length > 10 ? 'many' : ''}">${hall.slice(0, 20).map((h, i) => row(i + 1, h.look, h.name, h.points, ` <small>${h.wins ? `🏆 ${h.wins} · ` : ''}${h.games} partie${h.games > 1 ? 's' : ''}</small>`)).join('')}</ol></section>` : ''}${sips ? `<p class="rule">Plus grosse descente : ${esc(sips.name)}, ${sipText(sips.sips)}.</p>` : ''}</div>`;
}
function fireworks() {
  const box = document.createElement('div'); box.className = 'fireworks'; box.innerHTML = Array.from({ length: 9 }, (_, i) => `<b style="left:${8 + (i * 41) % 84}%;top:${8 + (i * 23) % 40}%;--c:${['#dcaa56', '#cf7a68', '#92b088', '#90b6c5'][i % 4]};animation-delay:${i * 0.42}s">${Array.from({ length: 14 }, (_, k) => `<i style="--a:${k * 360 / 14}deg"></i>`).join('')}</b>`).join('');
  document.body.append(box); for (let i = 0; i < 9; i++) { beep(90, 0.25, 'triangle', i * 0.42, 0.22); beep(1400, 0.12, 'square', i * 0.42 + 0.05, 0.03); } setTimeout(() => box.remove(), 6500);
}
