// Les jeux d'arène : règles, physique et robots. Tout est calculé par l'écran TV ; les téléphones envoient un joystick et un bouton.
// Repère : x vers la droite, z vers le bas de l'écran, h la hauteur. Une unité vaut à peu près un demi-personnage.
(function (root) {
const DT = 1 / 60, TAU = Math.PI * 2, W = 33, H = 18.5, K = W / 26; // demi-largeur et demi-hauteur du terrain
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), hyp = Math.hypot, lerp = (a, b, k) => a + (b - a) * k;
const turnTo = (a, to, by) => { let d = ((to - a) % TAU + TAU * 1.5) % TAU - Math.PI; return a + clamp(d, -by, by); };
const angle = (a, b) => ((b - a) % TAU + TAU * 1.5) % TAU - Math.PI;
const SKILL = [0.35, 0.65, 0.95];
// Les verres du Valais, qui apparaissent sur le terrain
const DRINKS = { abricotine: 5, williamine: 7, fendant: 3.2, menthe: 0 }; // durée de l'effet, en secondes
const BAR = ['sumo', 'hill', 'heli', 'zombie', 'derby', 'foot', 'archer'];

class Arena {
  constructor(game, racers, { rnd = Math.random } = {}) {
    const G = GAMES[game]; Object.assign(this, { game, G, rnd, t: -6, over: false, endAt: null, events: [], P: [], drinks: [], pourAt: 5 + rnd() * 3, uid: 0, round: 1, time: G.time });
    this.P = racers.map((r, i) => ({ i, id: r.id, bot: !!r.bot, q: SKILL[clamp(r.level | 0, 0, 2)], away: false, x: 0, z: 0, vx: 0, vz: 0, a: 0, h: 0, vh: 0, r: G.r || 1, jx: 0, jz: 0, btn: false, was: false, tap: false, rel: false, alive: true, wait: 0, lives: G.lives || 1, out: null, inv: ['archer', 'heli', 'snakes'].includes(game) ? 4 : 0, cd: 0, dash: 0, fast: 0, big: 0, tipsy: 0, slip: 0, dmg: 0, fx: '', score: 0, stun: 0, think: rnd() * 0.3, seed: rnd() * 99, done: null, p: {} }));
    G.init(this); this.P.forEach(p => { if (!G.keepAngle) p.a = Math.atan2(-p.x, -p.z); this.keep(p); });
  }
  keep(p) { p.p.x = p.x; p.p.z = p.z; p.p.h = p.h; p.p.a = p.a; }
  get live() { return this.P.filter(p => p.alive); }
  get on() { return this.P.filter(p => p.alive && !p.wait); }
  player(id) { return this.P.find(p => p.id === id); }
  input(id, { x, y, b } = {}) { const p = this.player(id); if (!p) return; if (Number.isFinite(x) && Number.isFinite(y)) { const n = Math.max(1, hyp(x, y)); p.jx = x / n; p.jz = y / n; } if (typeof b === 'boolean') p.btn = b; }
  away(id, off) { const p = this.player(id); if (p) { p.away = off; p.jx = p.jz = 0; p.btn = false; } }
  say(type, p, more) { this.events.push({ type, k: p ? p.i : null, x: p?.x, z: p?.z, h: p?.h, ...more }); }
  circle(R, off = 0) { this.P.forEach((p, i) => { const a = i / this.P.length * TAU + off; p.x = Math.sin(a) * R; p.z = Math.cos(a) * R; }); }

  // ----- Gestes communs -----
  run(p, acc, fric) { // on pousse le joystick, le sol freine
    if (p.slip) { acc *= 0.3; fric *= 0.55; } // sonné par une charge : on glisse sans pouvoir freiner
    if (p.fast) acc *= 1.42; if (!p.stun) { p.vx += p.jx * acc * DT; p.vz += p.jz * acc * DT; }
    const f = Math.exp(-fric * DT); p.vx *= f; p.vz *= f; p.x += p.vx * DT; p.z += p.vz * DT; if (hyp(p.jx, p.jz) > 0.25) p.a = turnTo(p.a, Math.atan2(p.jx, p.jz), 14 * DT);
  }
  drive(p, max, acc, turn, grip) { // une voiture : elle tourne vers le joystick et glisse un peu
    if (p.fast) { max *= 1.32; acc *= 1.4; } const m = hyp(p.jx, p.jz), v = hyp(p.vx, p.vz); if (m > 0.2 && !p.stun) { p.a = turnTo(p.a, Math.atan2(p.jx, p.jz), turn * (0.45 + 0.55 * Math.min(1, v / 8)) * DT); const k = Math.max(0.15, Math.cos(angle(p.a, Math.atan2(p.jx, p.jz)))); p.vx += Math.sin(p.a) * acc * m * k * DT; p.vz += Math.cos(p.a) * acc * m * k * DT; }
    const fx = Math.sin(p.a), fz = Math.cos(p.a), f = p.vx * fx + p.vz * fz, s = p.vx * fz - p.vz * fx, ks = Math.exp(-grip * DT), kf = Math.exp(-(m > 0.2 ? 0.35 : 1.6) * DT), nf = f * kf, ns = s * ks; p.vx = fx * nf + fz * ns; p.vz = fz * nf - fx * ns; const n = hyp(p.vx, p.vz); if (n > max) { const c = lerp(1, max / n, 0.12); p.vx *= c; p.vz *= c; } p.x += p.vx * DT; p.z += p.vz * DT;
  }
  lunge(p, power, cd) { if (!p.tap || p.cd > 0 || p.stun) return false; const m = hyp(p.jx, p.jz), dx = m > 0.2 ? p.jx / m : Math.sin(p.a), dz = m > 0.2 ? p.jz / m : Math.cos(p.a); p.vx += dx * power; p.vz += dz * power; p.cd = cd; p.dash = 0.28; p.a = Math.atan2(dx, dz); this.say('dash', p); return true; }
  fly(p, floor, g = 30) { p.vh -= g * DT; p.h += p.vh * DT; if (floor !== null && p.h <= floor && p.vh <= 0) { if (p.vh < -9) this.say('land', p); p.h = floor; p.vh = 0; return true; } return false; }
  bump(list, { rest = 0.6, knock = 0, tall = 1.6, on } = {}) {
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j], dx = b.x - a.x, dz = b.z - a.z, d = hyp(dx, dz) || 0.01, min = a.r + b.r; if (d >= min || Math.abs(a.h - b.h) > tall) continue;
      const nx = dx / d, nz = dz / d, ma = (a.m || 1) * (a.big ? 2.6 : 1), mb = (b.m || 1) * (b.big ? 2.6 : 1), o = (min - d) / (ma + mb), v = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; a.x -= nx * o * mb; a.z -= nz * o * mb; b.x += nx * o * ma; b.z += nz * o * ma;
      if (v > 0) { const k = v * (1 + rest) / (ma + mb); a.vx -= nx * k * mb; a.vz -= nz * k * mb; b.vx += nx * k * ma; b.vz += nz * k * ma; on?.(a, b, v, nx, nz); if (v > 5) this.say('hit', null, { x: a.x + nx * a.r, z: a.z + nz * a.r, h: a.h + 1, v }); }
      const KA = a.big ? 1.45 : b.big ? 0.5 : 1, KB = b.big ? 1.45 : a.big ? 0.5 : 1; if (knock) { if (a.dash > 0 && b.dash <= 0 && !b.inv) { const f = this.punch(b, knock * KA, a); b.vx += nx * f; b.vz += nz * f; b.by = a.i; a.dash = 0; this.say('smash', b); } else if (b.dash > 0 && a.dash <= 0 && !a.inv) { const f = this.punch(a, knock * KB, b); a.vx -= nx * f; a.vz -= nz * f; a.by = b.i; b.dash = 0; this.say('smash', a); } }
    }
  }
  punch(p, k, by) { const f = k * (1 + p.dmg / 100); p.slip = 0.55 + Math.min(0.35, p.dmg / 500); p.dmg = Math.min(200, p.dmg + (by.big ? 40 : 25)); p.by = by.i; if (this.game === 'sumo') by.score++; return f; } // chaque coup reçu fait voler plus loin que le précédent
  walls(p, w = W, h = H, rest = 0.4) { let v = 0; if (Math.abs(p.x) > w - p.r) { v = Math.abs(p.vx); p.x = Math.sign(p.x) * (w - p.r); p.vx *= -rest; } if (Math.abs(p.z) > h - p.r) { v = Math.max(v, Math.abs(p.vz)); p.z = Math.sign(p.z) * (h - p.r); p.vz *= -rest; } return v; }
  block(p, list, rest = 0.3) { let hit = false; for (const o of list) { const dx = p.x - o.x, dz = p.z - o.z, d = hyp(dx, dz) || 0.01, min = p.r + o.r; if (d < min) { const nx = dx / d, nz = dz / d, v = p.vx * nx + p.vz * nz; p.x = o.x + nx * min; p.z = o.z + nz * min; if (v < 0) { p.vx -= nx * v * (1 + rest); p.vz -= nz * v * (1 + rest); } hit = true; } } return hit; }
  lose(p, back) { // une vie en moins ; back : où revenir
    p.lives--; this.say('ko', p, { last: p.lives <= 0 }); if (p.lives <= 0) return this.kill(p); p.wait = 1.4; p.back = back;
  }
  kill(p) { p.alive = false; p.out = this.t; p.lives = 0; }
  revive(p) { const [x, z] = p.back(p); Object.assign(p, { x, z, vx: 0, vz: 0, h: this.G.spawnH ?? 4, vh: 0, inv: 2.4, cd: 0, stun: 0, slip: 0, dmg: 0, fall: false, btn: false }); this.keep(p); this.say('back', p); }
  near(p, list, max = 1e9) { let b = null, m = max; for (const o of list) { if (o === p) continue; const d = hyp(o.x - p.x, o.z - p.z); if (d < m) { m = d; b = o; } } return b; }
  go(p, x, z, k = 1) { const d = hyp(x - p.x, z - p.z) || 1; p.jx = (x - p.x) / d * k; p.jz = (z - p.z) / d * k; }
  spot(w = W - 3, h = H - 3) { return [(this.rnd() * 2 - 1) * w, (this.rnd() * 2 - 1) * h]; }

  step() {
    const t = (this.t += DT), { G, P, game } = this; for (const p of P) this.keep(p); if (t < 0) { G.idle?.(this); return; }
    if (this.endAt === null) for (const p of P) {
      for (const c of ['inv', 'cd', 'dash', 'stun', 'fast', 'big', 'tipsy', 'slip']) if (p[c] > 0) p[c] = Math.max(0, p[c] - DT);
      if (p.wait > 0 && p.alive && (p.wait -= DT) <= 0) { p.wait = 0; if (p.back) this.revive(p); }
      if ((p.bot || p.away) && p.alive && !p.wait && (p.think -= DT) <= 0) { p.think = lerp(0.34, 0.09, p.q) * (0.7 + this.rnd() * 0.6); G.ai(this, p); const d = this.drinks.length && this.near(p, this.drinks, 9); if (d && this.rnd() < 0.35 + p.q * 0.4 && !(game === 'sumo' && hyp(d.x, d.z) > this.R * 0.75)) this.go(p, d.x, d.z); }
      p.tap = p.btn && !p.was; p.rel = !p.btn && p.was; p.was = p.btn;
      // Un coup de fendant : on ne marche plus vraiment droit
      if (p.tipsy > 0 && !p.swirl) p.swirl = true; if (p.tipsy > 0) { const a = Math.sin(t * 3.1 + p.seed) * 1.25, x = p.jx, z = p.jz; p.rx = x; p.rz = z; p.jx = x * Math.cos(a) - z * Math.sin(a); p.jz = x * Math.sin(a) + z * Math.cos(a); }
      const R = G.r || 1; p.r = p.big ? R * 1.35 : R;
    }
    if (this.endAt === null && BAR.includes(game)) this.serve();
    G.step(this, DT);
    for (const p of P) if (p.swirl) { p.jx = p.rx; p.jz = p.rz; p.swirl = false; }
    if (this.endAt === null && (t >= this.time || (G.last ? this.live.length <= (P.length > 1 ? 1 : 0) : G.ended?.(this)))) { this.endAt = t + 2.6; this.say('fin', this.ranking()[0]); }
    if (this.endAt !== null && t >= this.endAt) this.over = true;
  }
  serve() { // le bar : un verre toutes les six secondes environ
    if (this.t > this.pourAt) { this.pourAt = this.t + 4.5 + this.rnd() * 3.5; if (this.drinks.length < 3) { let x, z, k = 0; do { if (this.R) { const a = this.rnd() * TAU, r = this.rnd() * this.R * 0.7; x = Math.sin(a) * r; z = Math.cos(a) * r; } else [x, z] = this.spot(); } while (++k < 30 && (this.boxes || this.rocks || []).some(b => hyp(b.x - x, b.z - z) < b.r + 1.6)); const names = Object.keys(DRINKS); this.drinks.push({ x, z, id: ++this.uid, name: names[this.rnd() * names.length | 0] }); this.say('serve', null, { x, z, h: 1 }); } }
    this.drinks = this.drinks.filter(d => { if (this.R && hyp(d.x, d.z) > this.R - 0.5) return false; const p = this.on.find(o => o.h < 2.5 && hyp(o.x - d.x, o.z - d.z) < o.r + 1.1); if (p) this.drink(p, d.name); return !p; });
  }
  drink(p, name) {
    const sec = DRINKS[name]; this.say('drink', p, { name }); p.fx = name;
    if (name === 'abricotine') { p.fast = sec; if (p.energy !== undefined) p.energy = 1; }
    else if (name === 'williamine') p.big = sec;
    else if (name === 'fendant') { for (const o of this.on) if (o !== p && (p.team === undefined || o.team !== p.team)) { o.tipsy = sec; o.fx = 'pompette'; } }
    else { p.tipsy = 0; p.reload = 0; if (p.ammo !== undefined) p.ammo = 12; const top = this.G.lives || 1; if (this.game === 'derby') p.hp = Math.min(100, p.hp + 30); else if (p.hp !== undefined) p.hp = Math.min(this.game === 'zombie' ? 3 : 8, p.hp + 3); else if (this.G.lives && p.lives < top) p.lives++; else p.inv = Math.max(p.inv, 2.5); }
  }
  // Classement : une liste de critères par joueur, du plus important au moins important
  key(p) { return this.G.key ? this.G.key(this, p) : [p.alive ? 1 : 0, p.out ?? 0, p.lives, p.score]; }
  ranking() { return [...this.P].map(p => [p, this.key(p)]).sort((a, b) => { for (let i = 0; i < a[1].length; i++) if (a[1][i] !== b[1][i]) return b[1][i] - a[1][i]; return 0; }).map(x => x[0]); }
  results() { const l = this.ranking(); let place = 0; return l.map((p, i) => { if (i && JSON.stringify(this.key(p)) !== JSON.stringify(this.key(l[i - 1]))) place = i; return { id: p.id, place, label: this.G.label(this, p) }; }); }
  // Un conseil court pour ce joueur, au moment utile
  cue(p) { if (!p.alive || p.wait > 0 || this.t < 0 || this.endAt !== null) return null; const f = CUES[this.game]; return f ? f(this, p) : null; }
  dash(p) { return { cue: this.cue(p), why: p.whyAt !== undefined && this.t - p.whyAt < 2.2 ? p.why : null, rank: this.ranking().indexOf(p) + 1, of: this.P.length, lives: this.G.lives ? p.lives : null, hp: p.hp === undefined ? null : Math.ceil(p.hp), out: !p.alive, light: this.light && this.t >= 0 && p.done === null ? this.light : null, caught: p.caught !== undefined && this.t - p.caught < 1.6, fx: p.tipsy > 0 ? 'pompette' : p.fast > 0 ? 'abricotine' : p.big > 0 ? 'williamine' : '', wait: p.wait > 0, ready: p.cd <= 0, go: this.t >= 0, done: this.endAt !== null, team: p.team ?? null, hint: this.G.hint?.(this, p) ?? null }; }
}

const secs = v => `${Math.floor(v)} s`, plural = (n, a) => `${n} ${a}${n > 1 ? 's' : ''}`, lasted = (S, p) => (p.alive ? 'survivant' : `tombé à ${secs(p.out)}`);
const wander = (S, p, w = W - 5, h = H - 4) => { if (!p.goal || hyp(p.goal[0] - p.x, p.goal[1] - p.z) < 2 || S.rnd() < 0.06) p.goal = S.spot(w, h); S.go(p, ...p.goal); };

// Ce qui vient d'arriver au joueur, affiché sur son téléphone
const this_why = (S, p, text, by = null) => { p.why = [text, by === undefined || by === p.i ? null : by]; p.whyAt = S.t; };
const GAMES = {
  // ----- Sumo : le ring rétrécit, le bouton charge -----
  sumo: {
    time: 95, lives: 2, last: true, init(S) { S.R = 19; S.circle(12); }, label: lasted,
    step(S) {
      S.R = S.t < 6 ? 19 : Math.max(2.4, 19 - (S.t - 6) * 0.25); const home = () => { const a = S.rnd() * TAU; return [Math.sin(a) * S.R * 0.4, Math.cos(a) * S.R * 0.4]; };
      for (const p of S.on) { if (p.fall) { p.vh -= 34 * DT; p.h += p.vh * DT; p.x += p.vx * DT; p.z += p.vz * DT; if (p.h < -14) S.lose(p, home); continue; } S.run(p, 66, 4.6); S.lunge(p, 19, 1); if (p.h > 0 || p.vh) S.fly(p, 0); if (hyp(p.x, p.z) > S.R + 0.3 && p.h <= 0.1) { p.fall = true; this_why(S, p, p.slip > 0 && p.by != null ? 'Éjecté par' : 'Sorti du ring', p.slip > 0 ? p.by : null); S.say('fall', p); } }
      S.bump(S.on.filter(p => !p.fall), { rest: 0.6, knock: 13 });
    },
    ai(S, p) { const d = hyp(p.x, p.z), foe = S.near(p, S.on.filter(o => !o.fall)); p.btn = false; if (d > S.R * (0.5 + p.q * 0.18)) { S.go(p, 0, 0); if (d > S.R * 0.85 && p.cd <= 0 && S.rnd() < p.q) p.btn = true; return; } if (!foe) return S.go(p, 0, 0, 0.4); const f = hyp(foe.x, foe.z) || 1, b = p.q * 1.6; S.go(p, foe.x - foe.x / f * b, foe.z - foe.z / f * b); if (p.cd <= 0 && hyp(foe.x - p.x, foe.z - p.z) < 5 && S.rnd() < p.q * 0.6) p.btn = true; },
  },
  // ----- Feu rouge, feu vert : on glisse en s'arrêtant -----
  light: {
    time: 100, lives: 3, keepAngle: true, r: 0.9, init(S) { S.light = 'red'; S.next = 0; S.P.forEach((p, i) => { p.x = 3 - W; p.z = lerp(-H + 2, H - 2, (i + 0.5) / S.P.length); p.home = p.z; p.a = Math.PI / 2; }); }, ended: S => S.P.every(p => p.done !== null || !p.alive) || S.P.some(p => p.done !== null && S.t - p.done > 22),
    key: (S, p) => [p.done !== null ? 1 : 0, p.done !== null ? -p.done : 0, p.alive ? 1 : 0, Math.round(p.x)], label: (S, p) => (p.done !== null ? `arrivé en ${secs(p.done)}` : p.alive ? `${Math.max(0, Math.round((p.x + W - 3) / (W * 2 - 6) * 100))} % du chemin` : 'éliminé'),
    step(S) {
      if (S.t > S.next) { const o = { green: 'orange', orange: 'red', red: 'green' }[S.light]; S.light = o; S.since = S.t; S.turns = (S.turns || 0) + (o === 'green' ? 1 : 0); const lead = Math.max(...S.P.map(q => (q.done === null ? (q.x + W) / (W * 2) : 0))), easy = clamp(1 - Math.max((S.turns - 1) / 6, lead * 1.45 - 0.3), 0, 1); // les premiers feux laissent le temps de comprendre
        S.next = S.t + (o === 'green' ? 0.9 + easy * 1.4 + S.rnd() * 2.2 : o === 'orange' ? 0.31 + easy * 0.6 + S.rnd() * 0.24 : 1.3 + S.rnd() * 1.7); S.say('light', null, { v: o }); }
      for (const p of S.on) {
        if (p.done !== null) { S.run(p, 0, 5); continue; } const still = hyp(p.jx, p.jz) < 0.2; S.run(p, p.btn ? 23 : 16, still ? (hyp(p.vx, p.vz) > 4.7 ? 2.1 : 8) : 3.3); if (p.h > 0) S.fly(p, 0); p.moving = hyp(p.vx, p.vz) > 1.1; p.z = clamp(p.z, -H + 1, H - 1); p.x = Math.max(2 - W, p.x);
        if (p.x > W - 3) { p.done = S.t; S.say('goal', p); continue; } if (S.light === 'red' && S.t - S.since > 0.24 && p.moving && !p.inv && p.x > 4 - W) { p.vx = p.vz = 0; p.caught = S.t; const x = Math.max(3 - W, p.x - 14); S.lose(p, q => [x, q.z]); }
      }
      S.bump(S.on.filter(p => p.done === null), { rest: 0.3 });
    },
    ai(S, p) { const r = 0.05 + (1 - p.q) * 0.33; p.btn = S.rnd() < 0.25 && p.q > 0.5; if (p.done !== null || S.light === 'red' || (S.light === 'orange' && S.t - S.since > r)) { p.jx = p.jz = 0; p.btn = false; if (hyp(p.vx, p.vz) > 1 && S.light !== 'green') { p.jx = -Math.sign(p.vx) * p.q; } return; } p.jx = 1; p.jz = Math.sin(S.t + p.seed) * 0.12; },
  },
  // ----- Tron : trois manches, traînées mortelles -----
  tron: {
    time: 120, r: 0.6, keepAngle: true,
    init(S) { S.start = () => { const n = S.P.length; S.P.forEach((p, i) => { const a = i / n * TAU + S.round; p.x = Math.sin(a) * 24.5; p.z = Math.cos(a) * 12.5; const d = Math.abs(p.x) > Math.abs(p.z) * 1.6 ? [-Math.sign(p.x), 0] : [0, -Math.sign(p.z)]; Object.assign(p, { dir: d, trail: [[p.x, p.z]], alive: true, out: null, energy: 1, a: Math.atan2(d[0], d[1]), jx: 0, jz: 0 }); S.keep(p); }); S.pause = S.t < 0 ? 0 : S.t + 1; }; S.start(); },
    key: (S, p) => [p.score, p.alive ? 1 : 0, p.out ?? 0], label: (S, p) => plural(p.score, 'point'), ended: S => S.closed, hint: (S, p) => `Manche ${S.round}/3`,
    step(S) {
      if (S.wait4) { if (S.t > S.wait4) { S.wait4 = 0; if (S.round >= 3) { S.closed = true; return; } S.round++; S.start(); S.say('round'); } return; } if (S.t < S.pause) return;
      for (const p of S.on) {
        const ax = Math.abs(p.jx), az = Math.abs(p.jz); if (Math.max(ax, az) > 0.35) { const d = ax > az ? [Math.sign(p.jx), 0] : [0, Math.sign(p.jz)]; const l = p.trail.at(-1); if ((d[0] !== 0) !== (p.dir[0] !== 0) && hyp(p.x - l[0], p.z - l[1]) > 0.8) { p.trail.push([p.x, p.z]); p.dir = d; } }
        const fast = p.btn && p.energy > 0; p.energy = clamp(p.energy + (fast ? -0.7 : 0.16) * DT, 0, 1); const v = (10.5 + S.round * 1.7 + Math.min(3, (S.t - (S.pause || 0)) * 0.12)) * (fast ? 1.55 : 1); p.x += p.dir[0] * v * DT; p.z += p.dir[1] * v * DT; p.vx = p.dir[0] * v; p.vz = p.dir[1] * v; p.a = turnTo(p.a, Math.atan2(p.dir[0], p.dir[1]), 18 * DT);
      }
      for (const p of S.on) if (Math.abs(p.x) > W - 0.4 || Math.abs(p.z) > H - 0.4 || GAMES.tron.blocked(S, p.x + p.dir[0] * 0.5, p.z + p.dir[1] * 0.5, p, 0.42)) { p.alive = false; p.out = S.t; const o = GAMES.tron.hitBy; this_why(S, p, Math.abs(p.x) > W - 0.4 || Math.abs(p.z) > H - 0.4 || o == null ? 'Dans le mur' : o === p.i ? 'Dans ta propre traînée' : 'Traînée de', o); S.say('ko', p, { last: true }); S.P.forEach(o => { if (o.alive) o.score++; }); }
      if (S.live.length <= (S.P.length > 1 ? 1 : 0)) { if (S.live[0]) S.live[0].score++; S.wait4 = S.t + 1.8; }
    },
    blocked(S, x, z, me, w) { for (const q of S.P) { const pts = q.alive ? [...q.trail, [q.x, q.z]] : q.trail; if (!q.alive && S.t - q.out > 1.2) continue; const n = pts.length - 1 - (q === me ? 1 : 0); for (let i = 0; i < n; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1]; if (x > Math.min(a, c) - w && x < Math.max(a, c) + w && z > Math.min(b, d) - w && z < Math.max(b, d) + w) { this.hitBy = q.i; return true; } } } this.hitBy = null; return false; },
    ai(S, p) {
      const free = d => { let k = 1; const max = 5 + p.q * 16; while (k < max) { const x = p.x + d[0] * k, z = p.z + d[1] * k; if (Math.abs(x) > W - 0.8 || Math.abs(z) > H - 0.8 || GAMES.tron.blocked(S, x, z, p, 0.6)) break; k += 0.8; } return k; };
      const side = p.dir[0] ? [[0, 1], [0, -1]] : [[1, 0], [-1, 0]], f = free(p.dir), a = free(side[0]), b = free(side[1]); p.jx = p.jz = 0; p.btn = f > 12 && S.rnd() < 0.1; if (f < 3.6 + (1 - p.q) * 1.5 * S.rnd() || (S.rnd() < 0.05 && Math.max(a, b) > 8)) { const d = a > b ? side[0] : side[1]; if (Math.max(a, b) > f * 0.8 || f < 3.5) { p.jx = d[0]; p.jz = d[1]; } }
    },
  },
  // ----- Combat aérien -----
  heli: {
    time: 80, r: 1.35, spawnH: 0, init(S) { S.shots = []; S.rocks = [[-13, -5, 2.6], [12, 6, 2.8], [0, 0, 2.2], [-9, 8, 1.8], [10, -8, 2]].map(([x, z, r]) => ({ x: x * K, z: z * K, r: r * 1.12 })); S.circle(15); S.P.forEach(p => { p.hp = 8; }); },
    key: (S, p) => [p.score, p.hp], label: (S, p) => `${plural(p.score, 'hélico')} abattu${p.score > 1 ? 's' : ''}`,
    step(S) {
      for (const p of S.on) { S.run(p, 64, 3.3); S.block(p, S.rocks, 0.8); S.walls(p, W, H, 0.7); if (p.btn && p.cd <= 0) { p.cd = 0.32; S.shots.push({ x: p.x + Math.sin(p.a) * 1.8, z: p.z + Math.cos(p.a) * 1.8, vx: Math.sin(p.a) * 27 + p.vx * 0.35, vz: Math.cos(p.a) * 27 + p.vz * 0.35, by: p.i, t: S.t, id: ++S.uid, a: p.a }); S.say('shoot', p); } }
      S.bump(S.on, { rest: 0.9 }); GAMES.shots(S, S.rocks, (p, s) => { p.hp--; p.vx += s.vx * 0.16; p.vz += s.vz * 0.16; S.say('hurt', p); if (p.hp > 0) return; const k = S.P[s.by]; k.score++; S.say('boom', p, { by: s.by }); this_why(S, p, 'Abattu par', s.by); p.wait = 2; p.hp = 8; p.back = () => S.far(); });
    },
    ai(S, p) { const foe = S.near(p, S.on), kit = p.hp < 3 && S.near(p, S.drinks.filter(d => d.name === 'menthe'), 14); if (kit) { S.go(p, kit.x, kit.z); } else if (foe) { const d = hyp(foe.x - p.x, foe.z - p.z), lead = d / 27 * p.q, ax = foe.x + foe.vx * lead, az = foe.z + foe.vz * lead; S.go(p, ax, az, d < 6 ? 0.45 : 0.9); if (S.rnd() < 0.25) { p.jx += (S.rnd() - 0.5) * 1.4; p.jz += (S.rnd() - 0.5) * 1.4; } p.btn = d < 17 && Math.abs(angle(p.a, Math.atan2(ax - p.x, az - p.z))) < 0.12 + (1 - p.q) * 0.35 && S.rnd() < 0.35 + p.q * 0.6; } else { wander(S, p); p.btn = false; } for (const r of S.rocks) { const d = hyp(p.x - r.x, p.z - r.z); if (d < r.r + 2.6) { p.jx += (p.x - r.x) / d; p.jz += (p.z - r.z) / d; } } const n = Math.max(1, hyp(p.jx, p.jz)); p.jx /= n; p.jz /= n; },
  },
  // ----- Roi de la colline -----
  hill: {
    time: 80, spawnH: 5, init(S) { S.zone = { x: 0, z: 0, r: 5.2 }; S.move = 14; S.circle(15); }, key: (S, p) => [Math.round(p.score * 10)], label: (S, p) => `${p.score.toFixed(1).replace('.', ',')} s sur le trône`,
    step(S) {
      const z = S.zone; if (S.t > S.move) { S.move = S.t + 10 + S.rnd() * 3; [z.tx, z.tz] = S.spot(W - 8, H - 6); S.say('zone'); } if (z.tx !== undefined) { z.x = lerp(z.x, z.tx, 0.03); z.z = lerp(z.z, z.tz, 0.03); } z.r = Math.max(4, 5.2 + S.P.length * 0.14 - S.t * 0.022);
      for (const p of S.on) { S.run(p, 66, 4.6); S.lunge(p, 21, 1.1); if (p.h > 0) S.fly(p, 0); S.walls(p); } S.bump(S.on, { rest: 0.7, knock: 17 });
      const inside = S.on.filter(p => hyp(p.x - z.x, p.z - z.z) < z.r); S.king = inside.length === 1 ? inside[0].i : null; S.fight = inside.length > 1; inside.forEach(p => { p.score += DT / inside.length; }); // plus on est nombreux dedans, moins ça rapporte
    },
    ai(S, p) { const z = S.zone, home = hyp(p.x - z.x, p.z - z.z), foe = S.near(p, S.on.filter(o => hyp(o.x - z.x, o.z - z.z) < z.r + 1.5), 6); p.btn = false; if (S.rnd() > 0.3 + p.q * 0.7) return; if (foe && home < z.r + 2) { const fx = foe.x - z.x, fz = foe.z - z.z, out = (foe.x - p.x) * fx + (foe.z - p.z) * fz > 0; S.go(p, foe.x - fx * 0.2 * p.q, foe.z - fz * 0.2 * p.q, home > z.r * 0.8 ? 1 : 0.7); if (home > z.r * 0.85) S.go(p, z.x, z.z); else if (out && p.cd <= 0 && hyp(foe.x - p.x, foe.z - p.z) < 4.5 && S.rnd() < p.q) { S.go(p, foe.x, foe.z); p.btn = true; } } else S.go(p, z.x, z.z, home < z.r * 0.4 ? 0.15 : 1); },
  },
  // ----- Zombies : douze balles par chargeur -----
  zombie: {
    time: 110, r: 0.9, init(S) { S.Z = []; S.shots = []; S.wave = 0; S.waveAt = 1; S.boxes = [[-10, -4], [9, 5], [-4, 7], [6, -8], [18, -3], [-19, 4]].map(([x, z]) => ({ x: x * K, z: z * K, r: 1.6 })); S.circle(5); S.P.forEach(p => { p.hp = 3; p.ammo = 12; }); }, ended: S => !S.live.length,
    key: (S, p) => [p.alive ? 1 : 0, p.alive ? 0 : Math.floor(p.out / 5), p.score], label: (S, p) => `${plural(p.score, 'zombie')}${p.alive ? ', vivant' : `, mordu à ${secs(p.out)}`}`, hint: (S, p) => (p.reload > 0 ? 'Recharge…' : `Balles : ${p.ammo}`),
    step(S) {
      if (S.t > S.waveAt) { S.wave++; S.waveAt = S.t + 11; const n = Math.round((4 + S.wave * 2.6) * (0.55 + S.P.length * 0.16)); for (let i = 0; i < n && S.Z.length < 70; i++) { const s = S.rnd() * 4 | 0, u = S.rnd() * 2 - 1, k = S.rnd(), type = S.wave > 2 && k < 0.12 ? 2 : S.wave > 1 && k < 0.42 ? 1 : 0; S.Z.push({ id: ++S.uid, type, x: s < 2 ? (s ? 1 : -1) * (W + 2 + S.rnd() * 5) : u * W, z: s < 2 ? u * H : (s === 2 ? 1 : -1) * (H + 2 + S.rnd() * 5), vx: 0, vz: 0, h: 0, r: [0.85, 0.75, 1.6][type], m: [1, 0.7, 4][type], hp: [2, 1, 10][type], v: [3.1, 6, 2.3][type] + S.wave * 0.22, seed: S.rnd() * 9, a: 0 }); } S.say('wave', null, { v: S.wave }); }
      for (const p of S.on) {
        S.run(p, 46, 5); S.walls(p); S.block(p, S.boxes); if (p.reload > 0 && (p.reload -= DT) <= 0) { p.ammo = 12; S.say('ready', p); }
        if (p.btn && p.cd <= 0 && !(p.reload > 0)) { let a = p.a, best = 0.55; for (const z of S.Z) { const d = hyp(z.x - p.x, z.z - p.z); if (d > 17) continue; const q = Math.abs(angle(p.a, Math.atan2(z.x - p.x, z.z - p.z))) + d * 0.012; if (q < best) { best = q; a = Math.atan2(z.x - p.x, z.z - p.z); } } p.cd = 0.2; S.shots.push({ x: p.x, z: p.z, vx: Math.sin(a) * 34, vz: Math.cos(a) * 34, by: p.i, t: S.t, id: ++S.uid, a }); S.say('shoot', p); if (--p.ammo <= 0) p.reload = 1.25; }
      }
      for (const z of S.Z) { const p = S.near(z, S.on); if (!p) { z.vx *= 0.9; z.vz *= 0.9; continue; } const a = Math.atan2(p.x - z.x, p.z - z.z) + Math.sin(S.t * 2 + z.seed) * 0.35; z.a = turnTo(z.a, a, 5 * DT); z.vx = lerp(z.vx, Math.sin(z.a) * z.v, 0.12); z.vz = lerp(z.vz, Math.cos(z.a) * z.v, 0.12); z.x += z.vx * DT; z.z += z.vz * DT; S.block(z, S.boxes); if (hyp(p.x - z.x, p.z - z.z) < p.r + z.r && !p.inv) { p.hp -= z.type === 2 ? 2 : 1; p.inv = 1.3; p.vx += Math.sin(z.a) * 16; p.vz += Math.cos(z.a) * 16; S.say('hurt', p); this_why(S, p, 'Mordu par un zombie'); if (p.hp <= 0) { S.say('ko', p, { last: true }); S.kill(p); } } }
      S.bump(S.Z, { rest: 0 }); S.bump(S.on, { rest: 0.2 });
      S.shots = S.shots.filter(s => { s.x += s.vx * DT; s.z += s.vz * DT; if (S.t - s.t > 0.75 || S.boxes.some(b => hyp(b.x - s.x, b.z - s.z) < b.r)) return false; const z = S.Z.find(o => hyp(o.x - s.x, o.z - s.z) < o.r + 0.3); if (!z) return true; z.hp--; z.vx += s.vx * 0.2 / z.m; z.vz += s.vz * 0.2 / z.m; if (z.hp <= 0) { S.P[s.by].score += z.type === 2 ? 5 : 1; S.say('splat', null, { x: z.x, z: z.z, h: 1 }); S.Z.splice(S.Z.indexOf(z), 1); } return false; });
    },
    ai(S, p) { const z = S.near(p, S.Z), kit = p.hp < 3 && S.near(p, S.drinks.filter(d => d.name === 'menthe'), 15); p.btn = false; let fx = 0, fz = 0; for (const o of S.Z) { const d = hyp(o.x - p.x, o.z - p.z); if (d < 7) { fx += (p.x - o.x) / d / d * 7; fz += (p.z - o.z) / d / d * 7; } } fx -= p.x / W * 0.8; fz -= p.z / H * 0.8; const flee = hyp(fx, fz); if (z && hyp(z.x - p.x, z.z - p.z) < 4.2 - p.q || p.reload > 0) { const n = Math.max(1, flee); p.jx = fx / n; p.jz = fz / n; if (S.rnd() < p.q * 0.4) p.btn = true; } else if (kit) S.go(p, kit.x, kit.z); else if (z) { S.go(p, z.x, z.z, 0.3); p.btn = S.rnd() < 0.3 + p.q * 0.65; } else S.go(p, 0, 0, 0.3); },
  },
  // ----- Destruction derby -----
  derby: {
    time: 75, r: 1.7, spawnH: 5, init(S) { S.circle(15.5); S.P.forEach(p => { p.hp = 100; p.energy = 1; }); }, key: (S, p) => [Math.round(p.score)], label: (S, p) => `${Math.round(p.score)} dégâts${p.wrecks ? `, détruit ${p.wrecks} fois` : ', intact'}`, // cogner rapporte plus que se cacher
    step(S) {
      const rage = 1.25;
      for (const p of S.on) { const fast = p.btn && p.energy > 0.02; p.energy = clamp(p.energy + (fast ? -0.75 : 0.2) * DT, 0, 1); p.nitro = fast; if (p.h > 0) S.fly(p, 0); S.drive(p, fast ? 24 : 15, fast ? 62 : 36, 4.4, 4.2); const v = S.walls(p, W, H, 0.45); if (v > 15) GAMES.derby.hurt(S, p, (v - 15) * 0.6, null); }
      S.bump(S.on, { rest: 0.75, on(a, b, v, nx, nz) { if (v < 4.5) return; const fa = Math.sin(a.a) * nx + Math.cos(a.a) * nz, fb = -(Math.sin(b.a) * nx + Math.cos(b.a) * nz), d = (v - 3.5) * 0.95 * rage; GAMES.derby.hurt(S, b, d * (fa > 0.7 ? 1.4 : 0.5) * (fb > 0.7 ? 0.4 : 1), a); GAMES.derby.hurt(S, a, d * (fb > 0.7 ? 1.4 : 0.5) * (fa > 0.7 ? 0.22 : 1), b); /* l'avant encaisse, les flancs souffrent */ } });
    },
    hurt(S, p, d, by) { if (!p.alive || d <= 0) return; if (by?.bot) d *= 0.2 + by.q * 1.05; if (by) by.score += Math.min(d, p.hp); p.hp -= d; if (d > 7) S.say('hurt', p); if (p.hp <= 0) { p.hp = 0; if (by) by.score += 25; S.say('boom', p); p.wrecks = (p.wrecks || 0) + 1; this_why(S, p, by ? 'Détruit par' : 'Écrasé contre le mur', by?.i); p.wait = 2.6; p.back = () => S.far(); } },
    revived(S, p) { p.hp = 100; p.energy = 1; },
    ai(S, p) { const kit = p.hp < 45 && S.near(p, S.drinks.filter(d => d.name === 'menthe')), foe = S.on.filter(o => o !== p).sort((a, b) => (a.hp * 0.12 + hyp(a.x - p.x, a.z - p.z)) - (b.hp * 0.12 + hyp(b.x - p.x, b.z - p.z)))[0]; p.btn = false; if (kit) return S.go(p, kit.x, kit.z); if (!foe) return S.go(p, 0, 0); const d = hyp(foe.x - p.x, foe.z - p.z); if (d < 4 && hyp(p.vx, p.vz) < 6) { if (S.rnd() < 0.4) p.goal = S.spot(); if (p.goal) return S.go(p, ...p.goal); } S.go(p, foe.x + foe.vx * d / 20 * p.q, foe.z + foe.vz * d / 20 * p.q, 0.35 + p.q * 0.65); const face = Math.cos(angle(foe.a, Math.atan2(p.x - foe.x, p.z - foe.z))); if (face > 0.6 && d < 9 && d > 3.5 && S.rnd() < p.q * 0.9) { const n = Math.atan2(foe.x - p.x, foe.z - p.z) + (Math.sin(p.seed + S.t * 0.4) > 0 ? 0.9 : -0.9); p.jx = Math.sin(n); p.jz = Math.cos(n); return; } p.btn = face < 0.5 && p.energy > 0.35 && d > 4 && d < 14 && Math.abs(angle(p.a, Math.atan2(foe.x - p.x, foe.z - p.z))) < 0.35 && S.rnd() < p.q; },
  },
  // ----- Course à obstacles : le parcours avance vers la droite -----
  fall: {
    // Le parcours tient sur un écran : trois couloirs repliés. u : distance dans le couloir, v : écart à son axe ; un couloir sur deux va vers la gauche.
    time: 110, r: 0.85, keepAngle: true, spawnH: 3, LEN: 66, HALF: 5, TURN: 11.4, C: [-12.4, 0, 12.4],
    dir: l => (l === 1 ? -1 : 1), wx: (l, u) => (l === 1 ? W - u : u - W), lane: z => (z < -6.2 ? 0 : z < 6.2 ? 1 : 2), u: p => (GAMES.fall.lane(p.z) === 1 ? W - p.x : p.x + W), prog: p => GAMES.fall.lane(p.z) * 66 + clamp(GAMES.fall.u(p), 0, 66),
    init(S) {
      const G = GAMES.fall, { LEN: L, HALF, C, TURN: T } = G; S.floor = []; S.bars = []; S.doors = []; S.bumps = []; S.hammers = []; S.way = [[], [], []]; S.len = 2 * L + 60; S.fences = [[-W, W - T, -6.2], [-W + T, W, 6.2]];
      const rect = (l, u0, u1, v0 = -HALF, v1 = HALF, o = {}) => { const a = G.wx(l, u0), b = G.wx(l, u1), f = { x0: Math.min(a, b), x1: Math.max(a, b), z0: C[l] + v0, z1: C[l] + v1, ...o }; S.floor.push(f); S.way[l].push({ u0, u1, v0, v1, f }); }, turn = (l) => { const s = G.dir(l), f = { x0: s > 0 ? W - T : -W, x1: s > 0 ? W : -W + T, z0: C[l] - HALF, z1: C[l + 1] + HALF, turn: l }; S.floor.push(f); S.way[l].push({ u0: L - T, u1: L, v0: -HALF, v1: HALF, f }); S.way[l + 1].push({ u0: 0, u1: T, v0: -HALF, v1: HALF, f }); };
      const bar = (l, u, v, k, w) => S.bars.push({ x: G.wx(l, u), z: C[l] + v, l: k, w }), at = (l, u, v, o) => ({ x: G.wx(l, u), z: C[l] + v, l, u, ...o });
      rect(0, 0, 20); S.bumps.push(at(0, 12, -2.6, { r: 1.3 }), at(0, 12, 2.6, { r: 1.3 }), at(0, 15.6, 0, { r: 1.3 })); rect(0, 24.2, 38); bar(0, 31, 0, 4.6, 1.9); rect(0, 41, 45, -4.3, -0.5); rect(0, 47.6, 51.6, 0.5, 4.3); turn(0);
      rect(1, T, 18); S.doors.push(at(1, 15, 0, { ph: 0 })); rect(1, 21, 26, -2.1, 2.1, { amp: 2.8, w: 1.15, ph: 0 }); rect(1, 28.6, 33.6, -2.1, 2.1, { amp: 2.8, w: 1.35, ph: 2.2 }); rect(1, 36.6, 51); S.hammers.push(at(1, 40.5, 0, { ph: 0 }), at(1, 46.2, 0, { ph: 1.6 })); turn(1);
      rect(2, T, 23); S.doors.push(at(2, 14.5, 0, { ph: 0 }), at(2, 20, 0, { ph: 1.7 })); rect(2, 26.6, 47); bar(2, 30.6, -2.4, 3, -2.5); bar(2, 36.4, 2.4, 3, 2.7); bar(2, 42.4, 0, 4.6, -2.2); rect(2, 51.2, L);
      S.way.forEach(w => w.sort((a, b) => a.u0 - b.u0)); S.P.forEach((p, i) => { p.x = -W + 2 + (i % 2) * 2.4; p.z = C[0] + lerp(-3.8, 3.8, S.P.length > 1 ? i / (S.P.length - 1) : 0.5); p.a = Math.PI / 2; p.safe = [p.x, p.z]; p.far = G.prog(p); });
    },
    ended: S => S.P.every(p => p.done !== null) || S.P.some(p => p.done !== null && S.t - p.done > 28), key: (S, p) => [p.done !== null ? 1 : 0, p.done !== null ? -p.done : Math.round(p.far)], label: (S, p) => (p.done !== null ? `arrivé en ${p.done.toFixed(1).replace('.', ',')} s` : `${Math.round(clamp(p.far / S.len, 0, 1) * 100)} % du parcours`),
    off: (f, t) => (f.amp ? Math.sin(t * f.w + f.ph) * f.amp : 0), ham: (m, t) => m.z + Math.sin(t * 2.3 + m.ph) * 4.2, gate: (d, t) => d.z + Math.sin(t * 1.5 + d.ph) * 2.9, // position de l'ouverture
    step(S) {
      const G = GAMES.fall, t = S.t; for (const p of S.on) {
        if (p.done !== null) { S.run(p, 0, 5); continue; } const on = S.floor.find(f => { const o = G.off(f, t); return p.x > f.x0 - 0.35 && p.x < f.x1 + 0.35 && p.z > f.z0 + o - 0.3 && p.z < f.z1 + o + 0.3; }), ground = on && p.h > -0.8 ? 0 : null; S.run(p, p.h > 0.05 ? 34 : 62, p.h > 0.05 ? 2.7 : 6.2); if (on?.amp && p.h <= 0.05) p.z += (G.off(on, t) - G.off(on, t - DT));
        if (p.fresh) { p.vx = p.vz = 0; p.x = p.p.x; p.z = p.moving ? (p.moving.z0 + p.moving.z1) / 2 + G.off(p.moving, t) : p.p.z; } // on retombe pile à sa place avant de pouvoir bouger
        const stand = S.fly(p, ground, 32); if (stand) p.fresh = false; if (stand && on) p.moving = on.amp ? on : null; if (stand && on && !on.amp) p.safe = [clamp(p.x, on.x0 + Math.min(3.4, (on.x1 - on.x0) / 2), on.x1 - Math.min(3.4, (on.x1 - on.x0) / 2)), clamp(p.z, on.z0 + 1.3, on.z1 - 1.3)]; if (p.tap && stand && p.cd <= 0) { p.vh = 12; p.h = 0.06; p.cd = 0.15; S.say('jump', p); }
        for (const [x0, x1, z] of S.fences) if (p.x > x0 && p.x < x1 && Math.abs(p.z - z) < p.r + 0.2) { const s = Math.sign(p.p.z - z) || 1; p.z = z + s * (p.r + 0.2); if (p.vz * s < 0) p.vz *= -0.3; }
        for (const b of S.bars) { const a = t * b.w, dx = p.x - b.x, dz = p.z - b.z, u = dx * Math.cos(a) + dz * Math.sin(a), v = -dx * Math.sin(a) + dz * Math.cos(a); if (p.h < 1.5 && Math.abs(u) < b.l && Math.abs(v) < p.r + 0.35 && !p.inv) { const s = Math.sign(v) || 1, k = 6 + Math.abs(u * b.w) * 1.5; p.vx += -Math.sin(a) * s * k; p.vz += Math.cos(a) * s * k; p.vh = 6; p.inv = 0.45; this_why(S, p, 'Balayé !'); S.say('smash', p); } }
        for (const m of S.hammers) { const z = G.ham(m, t); if (Math.abs(p.x - m.x) < 1.4 && Math.abs(p.z - z) < 1.9 && p.h < 3 && !p.inv) { p.vz += Math.cos(t * 2.3 + m.ph) * 24; p.vh = 7; p.inv = 0.6; this_why(S, p, 'Marteau !'); S.say('smash', p); } }
        for (const d of S.doors) { const z = G.gate(d, t); if (Math.abs(p.x - d.x) < p.r + 0.4 && Math.abs(p.z - z) > 1.9 - p.r * 0.35 && Math.abs(p.z - d.z) < 5.6) { p.x = d.x + Math.sign(p.p.x - d.x) * (p.r + 0.4); p.vx *= -0.3; } }
        if (S.block(p, p.h < 1.6 ? S.bumps : [], 2.2)) S.say('bump', p); if (p.h < -9) { this_why(S, p, 'Tombé dans le vide'); p.wait = 0.9; p.back = q => { q.fresh = true; const f = q.moving; return f ? [(f.x0 + f.x1) / 2, (f.z0 + f.z1) / 2 + G.off(f, S.t)] : q.safe; }; S.say('ko', p); }
        p.far = Math.max(p.far, G.prog(p)); if (G.prog(p) > S.len && p.h > -0.5) { p.done = t; S.say('goal', p); }
      }
      S.bump(S.on.filter(p => p.done === null), { rest: 0.4 });
    },
    ai(S, p) {
      const G = GAMES.fall, t = S.t; p.btn = false; if (p.done !== null) return; const l = G.lane(p.z), s = G.dir(l), c = G.C[l], u = G.u(p), v = p.z - c, way = S.way[l], f = way.find(o => u >= o.u0 - 0.4 && u <= o.u1 + 0.4 && (o.f.turn === undefined || o.u0 > 0 || u < 11)) || way.find(o => u >= o.u0 - 0.4 && u <= o.u1 + 0.4), next = way.find(o => o.u0 > u + 0.2 && o !== f), off = (o, d = 0) => G.off(o.f, t + d);
      if (l < 2 && u > 56.5) return S.go(p, G.wx(l, 61 + Math.sin(p.seed) * 2.5), G.C[l + 1]);
      let w = Math.sin(p.seed) * 3, k = 1; const nar = o => o && (o.f.amp || o.v1 - o.v0 < 6); if (nar(next) && (!nar(f) || f.u1 - u < 2.6)) w = (next.v0 + next.v1) / 2 + off(next, 0.4); else if (nar(f)) w = (f.v0 + f.v1) / 2 + off(f);
      if (f && p.h < 0.1 && f.u1 - u > 0.9) w = clamp(w, f.v0 + off(f) + 0.7, f.v1 + off(f) - 0.7); // rester sur sa plateforme jusqu'au bord
      const door = S.doors.find(d => d.l === l && d.u > u && d.u - u < 6); if (door) { w = G.gate(door, t + 0.45) - c; if (Math.abs(v - w) > 1.6 && door.u - u < 2) k = 0.1; } for (const b of S.bumps) if (b.l === l && b.u > u - 0.5 && b.u - u < 4 && Math.abs(b.z - p.z) < 2.2) w = clamp(b.z - c + (p.z > b.z ? 2.6 : -2.6), -4.2, 4.2);
      const ham = S.hammers.find(m => m.l === l && m.u > u && m.u - u < 3.4); if (ham && Math.abs(G.ham(ham, t + 0.3) - p.z) < 3 && S.rnd() < p.q) k = -0.2; S.go(p, p.x + s * 5, c + w); p.jx *= k;
      const edge = f ? f.u1 - u : 9; if (f && next && next.u0 - f.u1 > 0.5 && edge < 1.3) { if (Math.abs((next.v0 + next.v1) / 2 + off(next, 0.4) - v) < (next.v1 - next.v0) / 2 + 1.6) p.btn = S.rnd() < 0.78 + p.q * 0.22; else p.jx = -0.15 * s; } if (S.bars.some(b => hyp(b.x - p.x, b.z - p.z) < b.l + 1 && Math.abs(-(p.x - b.x) * Math.sin(t * b.w + b.w * 0.22) + (p.z - b.z) * Math.cos(t * b.w + b.w * 0.22)) < 1.5) && S.rnd() < p.q * 0.9) p.btn = true;
    },
  },
  // ----- Sol fragile : deux étages de cases -----
  ice: {
    time: 100, r: 0.8, last: true, C: 23, R: 13, S: 2.6, init(S) { const { C, R } = GAMES.ice; S.tiles = [0, 1, 2].map(() => new Float64Array(C * R).fill(0)); S.circle(12); S.P.forEach(p => { p.lv = 0; }); }, label: lasted,
    at: (x, z) => { const { C, R, S: s } = GAMES.ice, c = Math.floor(x / s + C / 2), r = Math.floor(z / s + R / 2); return c < 0 || r < 0 || c >= C || r >= R ? -1 : r * C + c; },
    solid: (S, l, i) => i >= 0 && l < 3 && (S.tiles[l][i] === 0 || S.t < S.tiles[l][i]),
    step(S) {
      const G = GAMES.ice, fuse = Math.max(0.32, 0.85 - S.t * 0.009); for (const p of S.on) {
        S.run(p, 56, 6); const i = G.at(p.x, p.z), y = -p.lv * 8, ok = G.solid(S, p.lv, i), stand = S.fly(p, ok && p.h > y - 0.7 ? y : null, 32); if (stand) { if (!S.tiles[p.lv][i]) { S.tiles[p.lv][i] = S.t + fuse; } if (p.tap && p.cd <= 0) { p.vh = 10.5; p.cd = 0.25; S.say('jump', p); } } if (p.h < y - 1.2) { p.lv++; S.say('fall', p); } if (p.h < -28) { this_why(S, p, 'Tombé dans l’eau'); S.say('ko', p, { last: true }); S.kill(p); }
      } if (S.t > 40 && Math.floor(S.t * 6) !== Math.floor((S.t - DT) * 6)) { const l = S.rnd() * 3 | 0, i = S.rnd() * S.tiles[l].length | 0; if (!S.tiles[l][i]) S.tiles[l][i] = S.t + 0.9; } S.bump(S.on, { rest: 0.9, tall: 2 });
    },
    ai(S, p) { const G = GAMES.ice, s = G.S; let best = -1e9, dir = [0, 0]; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, dx = Math.sin(a), dz = Math.cos(a); let v = 0; for (const [m, w] of [[1, 3], [2, 2], [3, 1.4], [4, 1]]) { const i = G.at(p.x + dx * s * m, p.z + dz * s * m); v += G.solid(S, p.lv, i) ? (S.tiles[p.lv][i] ? 0.3 : 1) * w : -w * (m === 1 ? 1.6 : 0.5); } v += (dx * p.jx + dz * p.jz) * 0.9 - hyp(p.x + dx * 4, p.z + dz * 4) * 0.02 + S.rnd() * (1 - p.q) * 11; if (v > best) { best = v; dir = [dx, dz]; } } p.jx = dir[0]; p.jz = dir[1]; const here = G.at(p.x, p.z), left = here >= 0 && p.lv < 3 && S.tiles[p.lv][here] ? S.tiles[p.lv][here] - S.t : 9; if (left > 0.42 && S.rnd() < p.q * 0.9) { p.jx *= 0.12; p.jz *= 0.12; p.btn = false; return; } const i = G.at(p.x + dir[0] * s, p.z + dir[1] * s); p.btn = !G.solid(S, p.lv, i) && S.rnd() < p.q; },
  },
  // ----- Le sol est en lave : les plateformes coulent -----
  lava: {
    time: 100, lives: 3, last: true, r: 0.85, spawnH: 6,
    init(S) { S.pads = []; let n = 0; while (S.pads.length < 28 && n++ < 2600) { const r = 2.2 + S.rnd() * 1.1, x = (S.rnd() * 2 - 1) * (W - 5), z = (S.rnd() * 2 - 1) * (H - 3.4); if (S.pads.every(p => hyp(p.x - x, p.z - z) > p.r + r + 0.9)) S.pads.push({ x, z, r, h: 0, warn: 0, down: 0 }); } S.cycle = 5; S.P.forEach((p, i) => { const q = S.pads[i % S.pads.length]; p.x = q.x; p.z = q.z + (i >= S.pads.length ? 1 : 0); }); }, label: (S, p) => (p.alive ? `${plural(p.lives, 'vie')} restante${p.lives > 1 ? 's' : ''}` : lasted(S, p)),
    step(S) {
      if (S.t > S.cycle) { S.cycle = S.t + Math.max(2.7, 4.6 - S.t * 0.025); const up = S.pads.filter(q => !q.down && !q.warn), n = Math.min(up.length - 2, Math.round(S.pads.length * Math.min(0.72, 0.42 + S.t * 0.005))); for (let i = 0; i < n; i++) up.splice(S.rnd() * up.length | 0, 1)[0].warn = S.t + Math.max(0.85, 1.6 - S.t * 0.01); S.say('warn'); }
      for (const q of S.pads) { if (q.warn && S.t > q.warn) { q.warn = 0; q.down = S.t + 3.4; } if (q.down && S.t > q.down) q.down = 0; q.h = lerp(q.h, q.down ? -4 : 0, 0.09); }
      const home = () => { const q = S.pads.filter(o => !o.down && !o.warn).sort(() => S.rnd() - 0.5)[0] || S.pads[0]; return [q.x, q.z]; };
      for (const p of S.on) { S.run(p, p.h > 0.1 ? 42 : 60, p.h > 0.1 ? 3.2 : 6); const q = S.pads.find(o => hyp(o.x - p.x, o.z - p.z) < o.r + 0.3), stand = S.fly(p, q && p.h > q.h - 0.9 ? q.h : null, 32); if (stand && p.tap) { p.vh = 14; S.say('jump', p); } if (p.h < -2.1) { this_why(S, p, 'Grillé dans la lave'); S.say('burn', p); S.lose(p, home); } }
      S.bump(S.on, { rest: 1, tall: 2 });
    },
    ai(S, p) { const here = S.pads.find(o => hyp(o.x - p.x, o.z - p.z) < o.r + 0.4), bad = !here || here.warn || here.down; p.btn = false; if (p.h > 0.3 && p.to && !p.to.down) { S.go(p, p.to.x, p.to.z, hyp(p.to.x - p.x, p.to.z - p.z) < 1.2 ? 0.1 : 1); return; } if (!bad) { S.go(p, here.x, here.z, hyp(here.x - p.x, here.z - p.z) > 0.8 ? 0.6 : 0); return; } if (S.rnd() > 0.25 + p.q * 0.75) return; const to = S.pads.filter(o => o !== here && !o.warn && !o.down && o.h > -0.5).sort((a, b) => hyp(a.x - p.x, a.z - p.z) - a.r - hyp(b.x - p.x, b.z - p.z) + b.r)[0]; if (!to) return; p.to = to; S.go(p, to.x, to.z); if (here && hyp(p.x - here.x, p.z - here.z) > here.r - 1.1 && (p.x - here.x) * p.jx + (p.z - here.z) * p.jz > 0) p.btn = true; },
  },
  // ----- Foot en voitures : deux équipes -----
  foot: {
    time: 100, r: 1.5, keepAngle: true, GOAL: 5.2, spawnH: 0,
    init(S) { S.goals = [0, 0]; S.ball = { x: 0, z: 0, vx: 0, vz: 0, r: 1.7, h: 0, m: 0.3, a: 0, p: { x: 0, z: 0 } }; const o = S.P.map((p, i) => [S.rnd(), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]); o.forEach((i, k) => { S.P[i].team = k % 2; S.P[i].energy = 1; }); S.kick = () => { const n = [0, 0]; for (const p of S.P) { const s = p.team ? 1 : -1, k = n[p.team]++, side = S.P.filter(q => q.team === p.team).length; Object.assign(p, { x: s * (12 + (k % 2) * 8), z: side > 1 ? lerp(-11, 11, k / (side - 1)) : 0, vx: 0, vz: 0, a: -s * Math.PI / 2 }); S.keep(p); } Object.assign(S.ball, { x: 0, z: (S.rnd() - 0.5) * 3, vx: 0, vz: (S.rnd() - 0.5) * 8 }); }; S.kick(); },
    ended: S => Math.max(...S.goals) >= 5, key: (S, p) => [S.goals[p.team] - S.goals[1 - p.team]], label: (S, p) => `${['Bleus', 'Rouges'][p.team]} ${S.goals[p.team]}–${S.goals[1 - p.team]}${p.score ? `, ${plural(p.score, 'but')}` : ''}`,
    step(S) {
      const b = S.ball, G = GAMES.foot; b.p.x = b.x; b.p.z = b.z; if (S.frozen) { if (S.t > S.frozen) { S.frozen = 0; S.kick(); S.say('round'); } return; }
      for (const p of S.on) { const fast = p.btn && p.energy > 0.02; p.nitro = fast; p.energy = clamp(p.energy + (fast ? -0.6 : 0.24) * DT, 0, 1); S.drive(p, fast ? 23 : 14.5, fast ? 60 : 38, 4.8, 5); S.walls(p); }
      S.bump(S.on, { rest: 0.7 }); b.x += b.vx * DT; b.z += b.vz * DT; const f = Math.exp(-0.42 * DT); b.vx *= f; b.vz *= f;
      for (const p of S.on) { const dx = b.x - p.x, dz = b.z - p.z, d = hyp(dx, dz) || 0.01, min = b.r + p.r; if (d < min) { const nx = dx / d, nz = dz / d, v = (p.vx - b.vx) * nx + (p.vz - b.vz) * nz; b.x = p.x + nx * min; b.z = p.z + nz * min; if (v > 0) { b.vx += nx * v * 1.5; b.vz += nz * v * 1.5; p.vx -= nx * v * 0.22; p.vz -= nz * v * 0.22; b.by = p.i; if (v > 4) S.say('kick', null, { x: b.x, z: b.z, h: 1.5, v }); } } }
      const n = hyp(b.vx, b.vz); if (n > 40) { b.vx *= 40 / n; b.vz *= 40 / n; } if (Math.abs(b.z) > H - b.r) { b.z = Math.sign(b.z) * (H - b.r); b.vz *= -0.85; } if (Math.abs(b.x) > W - b.r) { if (Math.abs(b.z) < G.GOAL) { if (Math.abs(b.x) > W + 0.6) { const team = b.x > 0 ? 0 : 1; S.goals[team]++; const by = S.P[b.by]; if (by && by.team === team) by.score++; S.frozen = S.t + 2.2; S.say('but', by || null, { x: b.x, z: b.z, team }); if (S.time - S.t < 3) S.time = S.t + 3; } } else { b.x = Math.sign(b.x) * (W - b.r); b.vx *= -0.85; } }
      if (S.t > S.time - 0.05 && S.goals[0] === S.goals[1] && S.time < 125) S.time += 5; // but en or
    },
    ai(S, p) { const b = S.ball, s = p.team ? -1 : 1, k = 0.25 * p.q, bx = b.x + b.vx * k, bz = b.z + b.vz * k, mates = S.P.filter(q => q.team === p.team).sort((a, c) => hyp(a.x - bx, a.z - bz) - hyp(c.x - bx, c.z - bz)); p.btn = false; if (mates[0] !== p && mates.length > 1 && mates.indexOf(p) > mates.length * 0.6) { S.go(p, -s * (W - 6), clamp(b.z, -4, 4), 0.8); return; } const gx = s * W, d = hyp(gx - bx, -bz), ax = bx - (gx - bx) / d * 2.8, az = bz + bz / d * 2.8, behind = (bx - p.x) * s > 0.6; if (behind || hyp(ax - p.x, az - p.z) < 2) { S.go(p, bx, bz); p.btn = p.energy > 0.3 && S.rnd() < p.q * 0.7; } else S.go(p, ax - s * 2, az + (p.z > bz ? 3.4 : -3.4)); },
  },
  // ----- Snake royale -----
  snakes: {
    time: 85, r: 0.75, keepAngle: true, spawnH: 0, init(S) { S.food = []; S.circle(15); S.P.forEach(p => { p.a = Math.atan2(-p.x, -p.z); GAMES.snakes.born(p); }); for (let i = 0; i < 95; i++) GAMES.snakes.feed(S); }, key: (S, p) => [Math.floor(p.score), p.len || 0], label: (S, p) => `${Math.floor(p.score)} de long`,
    born(p) { p.len = 7; p.path = []; for (let i = 0; i < 16; i++) p.path.push([p.x - Math.sin(p.a) * i * 0.5, p.z - Math.cos(p.a) * i * 0.5]); }, feed(S, x, z, v = 1) { if (x === undefined) [x, z] = S.spot(W - 1.5, H - 1.5); if (S.food.length < 260) S.food.push({ x, z, v, id: ++S.uid }); },
    step(S) {
      const G = GAMES.snakes; for (const p of S.on) {
        if (hyp(p.jx, p.jz) > 0.25) p.a = turnTo(p.a, Math.atan2(p.jx, p.jz), 5.2 * DT); const fast = p.btn && p.len > 6; p.nitro = fast; if (fast) { p.len -= 2 * DT; if (S.rnd() < 0.05) { const e = p.path.at(-1); G.feed(S, e[0], e[1], 1); } } const v = fast ? 16 : 9.8; p.x += Math.sin(p.a) * v * DT; p.z += Math.cos(p.a) * v * DT; const h = p.path[0]; if (hyp(p.x - h[0], p.z - h[1]) >= 0.5) p.path.unshift([p.x, p.z]); while (p.path.length > Math.max(4, p.len * 1.7)) p.path.pop();
        S.food = S.food.filter(f => { if (hyp(f.x - p.x, f.z - p.z) > 1.35) return true; p.len += f.v * 0.7; if (S.rnd() < 0.4) S.say('eat', p); return false; }); p.score = Math.max(p.score, p.len);
      }
      for (const p of S.on) { if (p.inv) continue; const hit = Math.abs(p.x) > W - 0.5 || Math.abs(p.z) > H - 0.5 ; const eater = S.on.find(o => o !== p && o.path.some(q => hyp(q[0] - p.x, q[1] - p.z) < 0.95)); if (hit || eater) { this_why(S, p, eater ? 'Tu as percuté' : 'Dans le mur', eater?.i); p.path.forEach((q, i) => { if (i % 2 === 0) G.feed(S, clamp(q[0], -W + 1, W - 1), clamp(q[1], -H + 1, H - 1), 1.5); }); S.say('boom', p); p.wait = 2.2; p.path = []; p.len = 0; p.back = () => S.far(); } }
      if (S.food.length < 95) G.feed(S);
    },
    revived(S, p) { p.a = Math.atan2(-p.x, -p.z); GAMES.snakes.born(p); p.h = 0; },
    ai(S, p) { const f = S.food.map(o => [o, hyp(o.x - p.x, o.z - p.z) / o.v]).sort((a, b) => a[1] - b[1])[0]?.[0]; if (f) S.go(p, f.x, f.z); p.btn = false; const danger = a => { for (let d = 1; d < 3 + p.q * 4; d += 0.8) { const x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (Math.abs(x) > W - 1 || Math.abs(z) > H - 1 || S.on.some(o => o !== p && o.path.some(q => hyp(q[0] - x, q[1] - z) < 1.25))) return d; } return 99; }; const want = Math.atan2(p.jx, p.jz); let a = want, best = danger(want); if (best < 90) for (const o of [0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4]) { const d = danger(p.a + o); if (d > best) { best = d; a = p.a + o; } } p.jx = Math.sin(a); p.jz = Math.cos(a); if (p.len > 16 && S.rnd() < 0.05 * p.q) p.btn = true; },
  },
  // ----- Archers : tenir pour bander l'arc, lâcher pour tirer -----
  archer: {
    time: 90, lives: 5, last: true, r: 0.9, spawnH: 5, init(S) { S.shots = []; S.boxes = [[-12, -6], [-12, 6], [12, -6], [12, 6], [0, -8], [0, 8], [-5, 0], [5, 0], [20, 0], [-20, 0]].map(([x, z]) => ({ x: x * K, z: z * K, r: 1.7 })); S.circle(14.5, 0.3); S.P.forEach(p => { p.draw = 0; }); }, key: (S, p) => [p.score + (p.alive ? 1 : 0), p.alive ? 999 : p.out], label: (S, p) => `${plural(p.score, 'touche')}${p.alive ? ', debout' : `, sorti à ${secs(p.out)}`}`,
    step(S) {
      for (const p of S.on) { if (p.btn && p.cd <= 0) p.draw = Math.min(1, p.draw + DT / 0.85); S.run(p, p.draw ? 26 : 52, 5.6); S.walls(p); S.block(p, S.boxes); if (p.h > 0) S.fly(p, 0); if (p.rel && p.draw > 0) { const k = p.draw; p.draw = 0; if (k > 0.18) { p.cd = 0.3; let a = p.a; const foe = S.on.filter(o => o !== p).map(o => [o, angle(p.a, Math.atan2(o.x - p.x, o.z - p.z))]).filter(o => Math.abs(o[1]) < (p.bot ? 0.05 : 0.15)).sort((c, d) => Math.abs(c[1]) - Math.abs(d[1]))[0]; if (foe) a += foe[1] * 0.7; const v = 15 + k * 21; S.shots.push({ x: p.x + Math.sin(a) * 1.2, z: p.z + Math.cos(a) * 1.2, vx: Math.sin(a) * v, vz: Math.cos(a) * v, by: p.i, t: S.t, id: ++S.uid, a, k }); S.say('shoot', p); } } }
      S.bump(S.on, { rest: 0.3 }); GAMES.shots(S, S.boxes, (p, s) => { S.P[s.by].score++; p.draw = 0; this_why(S, p, 'Flèche de', s.by); S.lose(p, () => S.far()); }, 1.5);
    },
    ai(S, p) { const foe = S.near(p, S.on); let ax = 0, az = 0; for (const s of S.shots) { if (s.by === p.i) continue; const dx = p.x - s.x, dz = p.z - s.z, v = hyp(s.vx, s.vz), al = (dx * s.vx + dz * s.vz) / v, off = (dx * s.vz - dz * s.vx) / v; if (al > 0 && al < 14 && Math.abs(off) < 2) { ax += s.vz / v * (Math.sign(off) || 1); az -= s.vx / v * (Math.sign(off) || 1); } } if (!foe) return; const d = hyp(foe.x - p.x, foe.z - p.z), clear = !S.boxes.some(b => { const u = clamp(((b.x - p.x) * (foe.x - p.x) + (b.z - p.z) * (foe.z - p.z)) / d / d, 0, 1); return hyp(p.x + (foe.x - p.x) * u - b.x, p.z + (foe.z - p.z) * u - b.z) < b.r + 0.3; }); if ((ax || az) && S.rnd() < p.q) { const n = hyp(ax, az); p.jx = ax / n; p.jz = az / n; return; } if (d < 6.5 && S.rnd() < p.q) { const a = Math.atan2(p.x - foe.x - p.x * 0.3, p.z - foe.z - p.z * 0.4); p.jx = Math.sin(a); p.jz = Math.cos(a); return; } if (clear && d < 19) { const v = 15 + p.draw * 21, k = d / v * p.q, off = (S.rnd() - 0.5) * (1 - p.q) * d * 1.5, tx = foe.x + foe.vx * k + off, tz = foe.z + foe.vz * k - off; S.go(p, tx, tz, 0.35); const e = Math.abs(angle(p.a, Math.atan2(tx - p.x, tz - p.z))); p.btn = !(p.draw > 0.62 - p.q * 0.1 && e < 0.09 + (1 - p.q) * 0.4); } else { p.btn = p.draw > 0 && S.rnd() < 0.8; const a = Math.atan2(foe.x - p.x, foe.z - p.z) + Math.sin(S.t * 0.5 + p.seed) * 0.9; p.jx = Math.sin(a); p.jz = Math.cos(a); } },
  },
};
const CUES = {
  sumo: (S, p) => (p.fall ? null : hyp(p.x, p.z) > S.R * 0.8 ? ['REVIENS AU CENTRE !', 'danger'] : p.cd <= 0 && S.near(p, S.on, 5.5) ? ['CHARGE !', 'go'] : null),
  tron: (S, p) => (!p.alive ? null : [2, 3.5, 5].some(d => { const x = p.x + p.dir[0] * d, z = p.z + p.dir[1] * d; return Math.abs(x) > W - 0.5 || Math.abs(z) > H - 0.5 || GAMES.tron.blocked(S, x, z, p, 0.45); }) ? ['TOURNE !', 'danger'] : null),
  heli: (S, p) => (p.hp <= 3 ? [S.drinks.some(d => d.name === 'menthe') ? 'MENTHE À L’EAU : SOIGNE-TOI !' : 'PRESQUE ABATTU !', 'danger'] : S.t < 5 ? ['TIENS LE BOUTON POUR TIRER', 'info'] : null),
  hill: (S, p) => (hyp(p.x - S.zone.x, p.z - S.zone.z) > S.zone.r ? ['VA DANS LA ZONE DORÉE', 'info'] : S.fight ? ['POUSSE-LES DEHORS !', 'danger'] : ['TU MARQUES !', 'go']),
  zombie: (S, p) => (p.reload > 0 ? ['TU RECHARGES : FUIS !', 'danger'] : p.hp === 1 ? ['DERNIER CŒUR !', 'danger'] : S.t < 6 ? ['TOURNE-TOI VERS EUX ET TIRE', 'info'] : null),
  derby: (S, p) => (p.hp < 30 ? ['CARROSSERIE FICHUE : ÉLOIGNE-TOI !', 'danger'] : S.t < 6 ? ['VISE LEURS FLANCS', 'info'] : p.energy < 0.05 ? ['NITRO VIDE', 'info'] : null),
  fall: (S, p) => { if (p.done !== null) return null; const G = GAMES.fall, l = G.lane(p.z), u = G.u(p), f = S.way[l].find(o => u >= o.u0 && u <= o.u1 && o.u1 - u < 4), n = f && S.way[l].find(o => o.u0 > f.u1 + 0.5); return f && n && !S.way[l].some(o => o.u0 <= f.u1 + 0.1 && o.u1 > f.u1 + 0.1) && p.h < 0.1 ? ['SAUTE !', 'go'] : l < 2 && u > 56 ? ['DESCENDS ↓', 'info'] : u < 9 && (l || S.t < 4) ? [l === 1 ? '← VERS LA GAUCHE' : 'VERS LA DROITE →', 'info'] : null; },
  ice: (S, p) => (S.t < 7 ? ['LES CASES ORANGE TOMBENT : BOUGE !', 'info'] : p.lv >= 2 ? ['DERNIER ÉTAGE !', 'danger'] : null),
  lava: (S, p) => (S.pads.some(o => o.warn && hyp(o.x - p.x, o.z - p.z) < o.r + 0.4) ? ['ELLE COULE : SAUTE AILLEURS !', 'danger'] : null),
  foot: (S, p) => (S.t < 7 ? [p.team ? '← MARQUE À GAUCHE' : 'MARQUE À DROITE →', 'info'] : p.energy < 0.05 ? ['TURBO VIDE', 'info'] : null),
  snakes: (S, p) => (S.t < 6 ? ['MANGE, ET NE TOUCHE PERSONNE', 'info'] : null),
  archer: (S, p) => (p.draw >= 1 ? ['LÂCHE !', 'go'] : S.t < 7 && !p.draw ? ['TIENS LE BOUTON POUR BANDER L’ARC', 'info'] : null),
};
// Projectiles communs
GAMES.shots = (S, blocks, hit, life = 1.25) => { S.shots = S.shots.filter(s => { s.x += s.vx * DT; s.z += s.vz * DT; if (S.t - s.t > life || Math.abs(s.x) > W || Math.abs(s.z) > H || blocks.some(b => hyp(b.x - s.x, b.z - s.z) < b.r)) { S.say('spark', null, { x: s.x, z: s.z, h: 1.2 }); return false; } const p = S.on.find(o => o.i !== s.by && !o.inv && o.h < 3 && hyp(o.x - s.x, o.z - s.z) < o.r + 0.35); if (!p) return true; hit(p, s); return false; }); };
// Le point le plus loin de tout le monde, pour revenir sans se faire cueillir
Arena.prototype.far = function () { let best = [0, 0], m = -1; for (let i = 0; i < 14; i++) { const [x, z] = this.spot(W - 4, H - 4), d = Math.min(...this.on.map(p => hyp(p.x - x, p.z - z)), ...(this.boxes || this.rocks || []).map(b => hyp(b.x - x, b.z - z) * 2.2)); if (d > m) { m = d; best = [x, z]; } } return best; };
const revive = Arena.prototype.revive; Arena.prototype.revive = function (p) { revive.call(this, p); this.G.revived?.(this, p); };

root.Arena = { make: (g, r, o) => new Arena(g, r, o), GAMES, IDS: Object.keys(GAMES).filter(k => k !== 'shots'), DT, W, H };
})(typeof module === 'object' ? module.exports : window);
