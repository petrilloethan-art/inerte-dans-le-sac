// Mini-jeux joués sur chaque téléphone. Même « graine » pour tous : chacun affronte le même parcours.
// Repère logique : 360 de large, hauteur selon l'écran.
(function (root) {
const INK = '#1a1230';
const TAU = Math.PI * 2;
const rng = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- Dessin ----------
function box(g, x, y, w, h, r, fill, line = 3) {
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill();
  if (line) { g.lineWidth = line; g.strokeStyle = INK; g.stroke(); }
}
function disc(g, x, y, r, fill, line = 3) {
  g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fillStyle = fill; g.fill();
  if (line) { g.lineWidth = line; g.strokeStyle = INK; g.stroke(); }
}
function poly(g, pts, fill, line = 3) {
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
  g.fillStyle = fill; g.fill(); if (line) { g.lineWidth = line; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(); }
}
function text(g, s, x, y, size, fill = '#fff6df', align = 'center', outline = true) {
  g.font = `600 ${size}px "Barlow Condensed", sans-serif`; g.textAlign = align; g.textBaseline = 'middle';
  if (outline) { g.lineWidth = size / 5; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText(s, x, y); }
  g.fillStyle = fill; g.fillText(s, x, y);
}
function sky(g, W, H, a, b) { const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, W, H); }

// ---------- Jeux ----------
const GAMES = {
  dino({ W, H, rnd, score, over, burst }) {
    const G = H * 0.72, stars = Array.from({ length: 24 }, () => [Math.random() * W, Math.random() * G * 0.7, Math.random() * 1.6 + 0.6]);
    let y = 0, vy = 0, held = false, buffer = 0, dist = 0, t = 0, next = 380, dead = 0, obs = [];
    const jump = () => { vy = 760; y = 0.01; buffer = 0; };
    return {
      update(dt) {
        if (dead) { dead += dt; y = Math.max(0, y + (vy -= 1900 * dt) * dt); if (dead > 0.9) over(); return; }
        t += dt; buffer -= dt;
        const v = 250 + t * 7;
        dist += v * dt; score(Math.floor(dist / 25));
        if (y > 0) { vy -= (held && vy > 0 ? 1750 : 3000) * dt; y += vy * dt; if (y <= 0) { y = 0; vy = 0; } }
        if (y === 0 && buffer > 0) jump();
        next -= v * dt;
        if (next <= 0) {
          const bird = t > 12 && rnd() < 0.28, n = 1 + Math.floor(rnd() * (t > 8 ? 3 : 2)), tall = rnd() < 0.4;
          obs.push(bird ? { x: W + 30, bird, w: 34, h: 22, y: 12 + Math.floor(rnd() * 2) * 14 } : { x: W + 30, w: n * 19, h: tall ? 50 : 36, y: 0, n });
          next = v * (0.95 + rnd() * 0.85);
        }
        for (const o of obs) o.x -= (o.bird ? v * 1.12 : v) * dt;
        obs = obs.filter(o => o.x > -80);
        if (obs.some(o => o.x < 50 + 30 && o.x + o.w > 50 + 6 && y < o.y + o.h - 5 && y + 44 > o.y + 4)) { dead = 0.001; vy = 420; y += 1; burst(66, G - y - 24, '#5ed16a'); }
      },
      draw(g) {
        sky(g, W, H, '#1c2a68', '#ff9f6b');
        stars.forEach(([x, sy, r]) => disc(g, x, sy, r, '#fff6df', 0));
        disc(g, W * 0.78, H * 0.2, 34, '#fff1b8', 0);
        for (const [k, c, h] of [[0.12, '#3b2f78', 120], [0.3, '#2a2160', 70]]) {
          g.fillStyle = c; g.beginPath(); g.moveTo(0, G);
          for (let x = 0; x <= W + 20; x += 20) { const u = (x + dist * k) / 60; g.lineTo(x, G - h * (0.55 + 0.3 * Math.sin(u) + 0.15 * Math.sin(u * 2.3))); }
          g.lineTo(W, G); g.fill();
        }
        g.fillStyle = '#c96a4a'; g.fillRect(0, G, W, H - G); g.fillStyle = '#ffd08a'; g.fillRect(0, G, W, 7);
        g.fillStyle = INK; g.fillRect(0, G - 2, W, 3);
        for (let i = 0; i < 9; i++) box(g, W - ((dist + i * 53) % (W + 60)) + 30 - 30, G + 24 + (i * 37) % Math.max(30, H - G - 60), 16 + i % 3 * 8, 5, 3, '#a8513a', 0);
        for (const o of obs) {
          if (o.bird) {
            const f = Math.sin(t * 18) * 10, by = G - o.y - 11;
            poly(g, [[o.x + 10, by], [o.x + 24, by], [o.x + 20, by - 12 - f]], '#e0483f'); disc(g, o.x + 17, by, 11, '#ff6b5e'); poly(g, [[o.x + 2, by - 1], [o.x - 9, by + 3], [o.x + 4, by + 6]], '#ffd23f'); disc(g, o.x + 12, by - 3, 2, INK, 0);
          } else for (let i = 0; i < o.n; i++) {
            const cx = o.x + i * 19 + 9, h = o.h - (i % 2) * 8;
            box(g, cx + 3, G - h * 0.62, 11, 7, 3, '#2f9a4c'); box(g, cx - 13, G - h * 0.45, 11, 7, 3, '#2f9a4c');
            box(g, cx - 6, G - h, 12, h, 6, '#3fbf5e');
          }
        }
        g.save(); g.translate(66, G - y); if (dead) g.rotate(-dead * 1.5);
        const run = y > 0 ? 0 : Math.sin(dist / 14), c = '#5ed16a';
        box(g, -13, -13 + Math.max(0, run) * -6, 9, 14, 3, '#3fae54'); box(g, 0, -13 + Math.max(0, -run) * -6, 9, 14, 3, '#3fae54');
        poly(g, [[-12, -28], [-34, -30 + run * 3], [-10, -12]], c); box(g, -17, -33, 30, 23, 9, c); box(g, -4, -53, 32, 24, 8, c);
        g.fillStyle = '#c9f5b8'; g.fillRect(-6, -18, 14, 6); g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(12, -36); g.lineTo(27, -36); g.stroke();
        box(g, 11, -27, 10, 5, 2, c, 2.5); disc(g, 9, -44, 5, '#fff', 2); disc(g, 10.5, -44, 2, INK, 0);
        poly(g, [[-3, -53], [9, -74], [17, -52]], '#ffd23f'); disc(g, 9, -75, 4, '#ff5d52', 2.5);
        g.restore();
        if (t < 3) text(g, 'Touche pour sauter', W / 2, H * 0.4, 26);
      },
      peek: () => ({ y, v: 250 + t * 7, next: obs.find(o => o.x + o.w > 56) }),
      down() { held = true; buffer = 0.13; }, up() { held = false; },
    };
  },

  rocket({ W, H, rnd, score, over, burst }) {
    let y = H * 0.42, vy = -120, t = 0, x = 0, n = 0, dead = 0, gates = [], next = 230, made = 0, lastC = H * 0.42;
    const stars = Array.from({ length: 50 }, () => [Math.random(), Math.random() * H, Math.random()]), C = ['#ff5d52', '#22b8a6', '#8a63f0', '#ff9f2e'];
    return {
      update(dt) {
        if (dead) { dead += dt; y += (vy += 1100 * dt) * dt; if (dead > 0.8) over(); return; }
        t += dt; const v = Math.min(190, 135 + t * 1.3);
        x += v * dt; next -= v * dt; vy += 1050 * dt; y += vy * dt;
        if (next <= 0) { const gap = Math.max(138, 190 - t * 1.4); lastC = clamp(lastC + (rnd() - 0.5) * 2 * Math.min(170, 90 + made * 8), H * 0.14 + gap / 2, H * 0.88 - gap / 2); gates.push({ x: W + 10, c: lastC, gap, k: C[made++ % 4] }); next = 225; }
        for (const o of gates) { o.x -= v * dt; if (!o.ok && o.x + 50 < 80) { o.ok = true; score(++n); } }
        gates = gates.filter(o => o.x > -70);
        if (y > H - 14 || y < 14 || gates.some(o => o.x < 96 && o.x + 50 > 66 && Math.abs(y - o.c) > o.gap / 2 - 12)) { dead = 0.001; vy = -260; burst(80, y, '#ff9f2e'); }
      },
      draw(g) {
        sky(g, W, H, '#0c1038', '#4a2a86');
        stars.forEach(([a, sy, z]) => disc(g, ((a * W * 3 - x * (0.1 + z * 0.4)) % W + W) % W, sy, 0.7 + z * 1.4, '#fff6df', 0));
        for (const o of gates) for (const [py, h] of [[-20, o.c - o.gap / 2 + 20], [o.c + o.gap / 2, H]]) {
          box(g, o.x, py, 50, h, 8, o.k); g.fillStyle = '#fff4'; g.fillRect(o.x + 8, py + 6, 7, h - 12);
          box(g, o.x - 6, py < 0 ? o.c - o.gap / 2 - 18 : py, 62, 18, 6, o.k);
        }
        g.save(); g.translate(80, y); g.rotate(clamp(vy / 700, -0.5, 1.1) + (dead ? dead * 8 : 0));
        if (vy < 0 && !dead) poly(g, [[-20, -7], [-38 - Math.random() * 12, 0], [-20, 7]], '#ffd23f');
        poly(g, [[-16, -8], [-26, -18], [-4, -12]], '#ff5d52'); poly(g, [[-16, 8], [-26, 18], [-4, 12]], '#ff5d52');
        g.beginPath(); g.moveTo(28, 0); g.quadraticCurveTo(12, -17, -20, -10); g.lineTo(-20, 10); g.quadraticCurveTo(12, 17, 28, 0); g.fillStyle = '#fff6df'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
        disc(g, 5, 0, 6, '#3f8cff'); g.restore();
        if (t < 2.5) text(g, 'Touche pour monter', W / 2, H * 0.6, 26);
      },
      peek: () => ({ y, gate: gates.find(o => o.x + 50 > 66) }),
      down() { if (!dead) vy = -330; },
    };
  },

  fruit({ W, H, rnd, score, over, burst, pop }) {
    const F = [['#ff5d52', '#ffe3c9', 'pomme'], ['#ff9f2e', '#ffd9a0', 'orange'], ['#3fae54', '#ff6b7e', 'pastèque'], ['#ffd23f', '#fff3b8', 'citron'], ['#8a63f0', '#d9c8ff', 'prune'], ['#8fd05a', '#eaffcf', 'kiwi']];
    let t = 0, next = 0.5, fruits = [], halves = [], trail = [], pts = 0, lives = 3, flash = 0, combo = 0, last = null, end = 0;
    const cut = (x1, y1, x2, y2) => {
      for (const f of fruits) {
        const dx = x2 - x1, dy = y2 - y1, k = clamp(((f.x - x1) * dx + (f.y - y1) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        if (f.cut || Math.hypot(x1 + dx * k - f.x, y1 + dy * k - f.y) > f.r + 5) continue;
        f.cut = true;
        if (f.bomb) { lives--; flash = 0.5; burst(f.x, f.y, '#ffd23f'); pop(lives ? 'BOUM !' : 'Éliminé !', f.x, f.y); if (!lives) end = 0.001; continue; }
        combo++; pts += combo >= 3 ? 2 : 1; score(pts); burst(f.x, f.y, f.k[0]);
        if (combo >= 3) pop(`Combo ×${combo}`, f.x, f.y - 20);
        const a = Math.atan2(dy, dx);
        for (const s of [-1, 1]) halves.push({ x: f.x, y: f.y, vx: f.vx + Math.sin(a) * 70 * s, vy: f.vy * 0.4 - Math.cos(a) * 70 * s, a, s, r: f.r, k: f.k, w: 3 * s });
      }
    };
    return {
      update(dt) {
        t += dt; flash = Math.max(0, flash - dt);
        if (end) { end += dt; if (end > 0.8) over(); }
        if ((next -= dt) <= 0) {
          const n = 1 + Math.floor(rnd() * Math.min(4, 1.6 + t / 8));
          for (let i = 0; i < n; i++) {
            const x = W * (0.15 + rnd() * 0.7), apex = H * (0.5 + rnd() * 0.32), g = 900, b = rnd(), k = Math.floor(rnd() * F.length), dir = rnd();
            fruits.push({ x, y: H + 40 + i * 45, vx: (W / 2 - x) * 0.5 + (dir - 0.5) * 60, vy: -Math.sqrt(2 * g * apex), g, r: 30, bomb: t > 4 && b < 0.17, k: F[k], a: 0 });
          }
          next = Math.max(0.65, 1.35 - t * 0.022);
        }
        for (const f of [...fruits, ...halves]) { f.vy += 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += (f.w || 1.6) * dt; }
        fruits = fruits.filter(f => !f.cut && !(f.vy > 0 && f.y > H + 60)); halves = halves.filter(f => f.y < H + 60);
        trail = trail.filter(p => t - p[2] < 0.13);
      },
      draw(g) {
        sky(g, W, H, '#5b3420', '#2f1a12');
        g.strokeStyle = '#0003'; g.lineWidth = 3; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(W * i / 6, 0); g.lineTo(W * i / 6, H); g.stroke(); }
        for (const f of fruits) {
          if (f.bomb) { disc(g, f.x, f.y, 27, '#2b2f45', 4); g.strokeStyle = '#d9b27a'; g.lineWidth = 5; g.beginPath(); g.moveTo(f.x + 14, f.y - 24); g.quadraticCurveTo(f.x + 26, f.y - 40, f.x + 34, f.y - 30); g.stroke(); disc(g, f.x + 34, f.y - 30, 5 + Math.random() * 4, '#ffd23f', 0); text(g, '✕', f.x, f.y + 2, 28, '#ff5d52', 'center', false); continue; }
          g.save(); g.translate(f.x, f.y); g.rotate(f.a);
          disc(g, 0, 0, f.r, f.k[0], 4); disc(g, -10, -11, 6, '#fff7', 0);
          if (f.k[2] === 'pastèque') { g.strokeStyle = '#1f7a37'; g.lineWidth = 5; for (const s of [-14, 0, 14]) { g.beginPath(); g.moveTo(s, -26 + Math.abs(s) * 0.4); g.quadraticCurveTo(s * 1.5, 0, s, 26 - Math.abs(s) * 0.4); g.stroke(); } }
          poly(g, [[0, -f.r + 2], [4, -f.r - 12], [17, -f.r - 10], [9, -f.r]], '#3fae54'); g.restore();
        }
        for (const h of halves) {
          g.save(); g.translate(h.x, h.y); g.rotate(h.a);
          g.beginPath(); g.arc(0, 0, h.r, h.s > 0 ? 0 : Math.PI, h.s > 0 ? Math.PI : TAU); g.closePath(); g.fillStyle = h.k[0]; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
          g.beginPath(); g.ellipse(0, 0, h.r - 3, 8, 0, 0, TAU); g.fillStyle = h.k[1]; g.fill(); g.restore();
        }
        if (trail.length > 1) { g.lineCap = 'round'; for (let i = 1; i < trail.length; i++) { g.lineWidth = 9 * i / trail.length; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(trail[i - 1][0], trail[i - 1][1]); g.lineTo(trail[i][0], trail[i][1]); g.stroke(); } }
        if (flash) { g.fillStyle = `rgba(255,255,255,${flash})`; g.fillRect(0, 0, W, H); }
        for (let i = 0; i < 3; i++) text(g, '♥', W - 24 - i * 28, 76, 26, i < lives ? '#ff5d52' : '#0006');
        if (t < 2.5) text(g, 'Glisse ton doigt !', W / 2, H * 0.4, 28);
      },
      down(x, y) { last = [x, y]; combo = 0; trail = [[x, y, t]]; cut(x, y, x, y); },
      move(x, y) { if (!last || end) return; cut(last[0], last[1], x, y); last = [x, y]; trail.push([x, y, t]); },
      up() { last = null; },
    };
  },

  stack({ W, H, score, over, burst, pop }) {
    const h = 34, base = H * 0.78, C = i => `hsl(${(i * 17 + 10) % 360} 78% 62%)`;
    let blocks = [{ x: W / 2 - 85, w: 170 }], cur = null, cam = 0, falls = [], end = 0, t = 0;
    const spawn = () => { const n = blocks.length, w = blocks[n - 1].w; cur = { x: n % 2 ? -w * 0.4 : W - w * 0.6, w, v: (150 + n * 9) * (n % 2 ? 1 : -1) }; };
    spawn();
    return {
      update(dt) {
        t += dt;
        cam += ((Math.max(0, blocks.length - 6) * h) - cam) * Math.min(1, dt * 6);
        falls.forEach(f => { f.vy += 1400 * dt; f.y += f.vy * dt; f.a += f.s * dt; }); falls = falls.filter(f => f.y < H + 400);
        if (end) { end += dt; if (end > 0.9) over(); return; }
        cur.x += cur.v * dt; if (cur.x < -cur.w * 0.45) cur.v = Math.abs(cur.v); if (cur.x > W - cur.w * 0.55) cur.v = -Math.abs(cur.v);
      },
      draw(g) {
        sky(g, W, H, '#23398f', '#ff9ec2');
        for (let i = 0; i < 7; i++) box(g, i * 58 - 14, H - 130 - (i * 47) % 90 + cam * 0.3, 50, 400, 4, '#3a2f7a', 0);
        const y = i => base - i * h + cam;
        g.fillStyle = '#2a2160'; g.fillRect(0, y(-1), W, H);
        blocks.forEach((b, i) => { box(g, b.x, y(i), b.w, h, 5, C(i)); g.fillStyle = '#fff5'; g.fillRect(b.x + 5, y(i) + 5, Math.max(0, b.w - 10), 5); });
        if (!end) { box(g, cur.x, y(blocks.length), cur.w, h, 5, C(blocks.length)); }
        falls.forEach(f => { g.save(); g.translate(f.x + f.w / 2, f.y + cam); g.rotate(f.a); box(g, -f.w / 2, 0, f.w, h, 5, f.c); g.restore(); });
        if (t < 2.5) text(g, 'Touche pour poser', W / 2, H * 0.3, 27);
      },
      down() {
        if (end) return;
        const top = blocks[blocks.length - 1], n = blocks.length, d = cur.x - top.x, y = base - n * h;
        if (Math.abs(d) >= top.w) { falls.push({ x: cur.x, w: cur.w, y, vy: 0, a: 0, s: 1, c: C(n) }); end = 0.001; return; }
        if (Math.abs(d) < 6) { blocks.push({ x: top.x, w: Math.min(170, top.w + 4) }); pop('Parfait !', W / 2, y + cam - 26); burst(W / 2, y + cam, '#ffd23f'); }
        else {
          const w = top.w - Math.abs(d), x = Math.max(cur.x, top.x);
          falls.push({ x: d > 0 ? x + w : cur.x, w: Math.abs(d), y, vy: 0, a: 0, s: Math.sign(d) * 2, c: C(n) });
          blocks.push({ x, w });
        }
        score(blocks.length - 1); spawn();
      },
    };
  },

  simon({ W, H, rnd, score, over, burst }) {
    const C = ['#ff5d52', '#3f8cff', '#ffd23f', '#5ed16a'], S = (W - 48) / 2, top = H / 2 - S - 2;
    const pads = [0, 1, 2, 3].map(i => [18 + (i % 2) * (S + 12), top + (i >> 1) * (S + 12)]);
    let seq = [], pos = 0, mode = 'show', t = -0.5, lit = -1, glow = 0, end = 0;
    const add = () => { seq.push(Math.floor(rnd() * 4)); mode = 'show'; t = -0.6; pos = 0; };
    add();
    return {
      update(dt) {
        glow = Math.max(0, glow - dt);
        if (end) { end += dt; if (end > 1) over(); return; }
        if (mode !== 'show') return;
        t += dt; const step = Math.max(0.3, 0.6 - seq.length * 0.025), i = Math.floor(t / step);
        if (t >= 0 && i < seq.length) { if (t % step < step * 0.68) { lit = seq[i]; glow = 0.05; } } else if (i >= seq.length) { mode = 'play'; lit = -1; }
      },
      draw(g) {
        sky(g, W, H, '#17265a', '#0d1433');
        text(g, end ? 'Raté !' : mode === 'show' ? 'Regarde…' : 'À toi !', W / 2, top - 44, 34, mode === 'show' ? '#b9c4e6' : '#ffd23f');
        pads.forEach(([x, y], i) => { const on = lit === i && glow > 0; g.globalAlpha = on ? 1 : 0.42; box(g, x - (on ? 4 : 0), y - (on ? 4 : 0), S + (on ? 8 : 0), S + (on ? 8 : 0), 26, C[i], 4); g.globalAlpha = 1; if (on) disc(g, x + S / 2, y + S / 2, S * 0.3, '#fff8', 0); });
        for (let i = 0; i < seq.length; i++) disc(g, W / 2 + (i - (seq.length - 1) / 2) * Math.min(18, 300 / seq.length), top + S * 2 + 44, 5, i < pos ? '#ffd23f' : '#34457c', 0);
      },
      down(x, y) {
        if (mode !== 'play' || end) return;
        const i = pads.findIndex(([px, py]) => x >= px && x <= px + S && y >= py && y <= py + S); if (i < 0) return;
        lit = i; glow = 0.22;
        if (i !== seq[pos]) { end = 0.001; burst(x, y, '#ff5d52'); return; }
        if (++pos === seq.length) { score(seq.length); burst(x, y, C[i]); add(); }
      },
    };
  },

  mole({ W, H, rnd, score, burst, pop }) {
    const cw = W / 3, ch = Math.min(135, (H - 170) / 4), y0 = (H - ch * 4) / 2 + 30, holes = Array.from({ length: 12 }, (_, i) => ({ x: cw * (i % 3 + 0.5), y: y0 + ch * (Math.floor(i / 3) + 0.72), t: -1 }));
    let t = 0, next = 0.4, pts = 0, stun = 0;
    return {
      update(dt) {
        t += dt; stun = Math.max(0, stun - dt);
        if ((next -= dt) <= 0) {
          const k = Math.floor(rnd() * 12), cat = rnd() < 0.18, h = holes[k];
          if (h.t < 0) Object.assign(h, { t: 0, hit: 0, cat, life: Math.max(0.65, 1.15 - t * 0.02) });
          next = Math.max(0.26, 0.62 - t * 0.014);
        }
        for (const h of holes) if (h.t >= 0) { h.t += dt; if (h.t > h.life || (h.hit && (h.hit += dt) > 0.25)) h.t = -1; }
      },
      draw(g) {
        sky(g, W, H, '#8fd05a', '#4d9a3a');
        for (const h of holes) {
          g.beginPath(); g.ellipse(h.x, h.y, 46, 17, 0, 0, TAU); g.fillStyle = '#4a2c1c'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
          if (h.t < 0) continue;
          const up = clamp(Math.min(h.t / 0.1, (h.life - h.t) / 0.1), 0, 1) * (h.hit ? 0.55 : 1), c = h.cat ? '#ff9f2e' : '#a06a45';
          g.save(); g.beginPath(); g.rect(h.x - 60, h.y - 150, 120, 154); g.clip(); g.translate(h.x, h.y + 58 - up * 62);
          if (h.cat) { poly(g, [[-26, -36], [-24, -64], [-6, -46]], c); poly(g, [[26, -36], [24, -64], [6, -46]], c); }
          box(g, -30, -50, 60, 90, 28, c); g.beginPath(); g.ellipse(0, -14, 16, 11, 0, 0, TAU); g.fillStyle = '#ffe0c7'; g.fill();
          disc(g, 0, -20, 6, h.cat ? '#ff7ac2' : '#ff5d52', 2.5);
          if (h.hit) { text(g, '×', -12, -32, 22, INK, 'center', false); text(g, '×', 12, -32, 22, INK, 'center', false); } else { disc(g, -12, -32, 4, INK, 0); disc(g, 12, -32, 4, INK, 0); }
          g.restore();
        }
        text(g, stun ? 'Pas le chat !' : 'Tape les taupes, pas les chats', W / 2, y0 - 14, stun ? 30 : 21, stun ? '#ffd23f' : '#fff');
        if (stun) { g.fillStyle = '#1a123066'; g.fillRect(0, 0, W, H); }
      },
      down(x, y) {
        if (stun) return;
        const h = holes.find(h => h.t >= 0 && !h.hit && Math.abs(x - h.x) < cw / 2 && y > h.y - 78 && y < h.y + 26); if (!h) return;
        h.hit = 0.001;
        if (h.cat) { stun = 1; burst(h.x, h.y - 30, '#ff9f2e'); } else { score(++pts); burst(h.x, h.y - 30, '#ffd23f'); }
      },
    };
  },

  stroop: ctx => choices(ctx, rnd => {
    const N = [['ROUGE', '#ff5d52'], ['BLEU', '#3f8cff'], ['VERT', '#5ed16a'], ['JAUNE', '#ffd23f']], w = Math.floor(rnd() * 4), c = rnd() < 0.2 ? w : (w + 1 + Math.floor(rnd() * 3)) % 4;
    return { title: 'Quelle est la couleur du texte ?', big: N[w][0], color: N[c][1], opts: N.map(n => n[0]), good: c };
  }),
  calc: ctx => choices(ctx, (rnd, n) => {
    const r = (a, b) => a + Math.floor(rnd() * (b - a + 1)), k = Math.floor(rnd() * 3), top = 12 + n * 2;
    let a = r(3, top), b = r(2, top), s, v;
    if (k === 0) { s = `${a} + ${b}`; v = a + b; } else if (k === 1) { if (a < b) [a, b] = [b, a]; s = `${a} − ${b}`; v = a - b; } else { a = r(2, 9); b = r(3, 6 + Math.min(6, n >> 2)); s = `${a} × ${b}`; v = a * b; }
    const set = new Set([v]); while (set.size < 4) { const x = v + [-10, -3, -2, -1, 1, 2, 3, 10][Math.floor(rnd() * 8)]; if (x >= 0) set.add(x); }
    const opts = [...set].map(x => [rnd(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
    return { title: 'Le plus de calculs possible', big: s, color: '#fff6df', opts: opts.map(String), good: opts.indexOf(v) };
  }),
};
// Base commune aux jeux « 4 réponses en rafale »
function choices({ W, H, rnd, score, burst }, make) {
  const bw = (W - 44) / 2, bh = Math.min(110, H * 0.15), y0 = H - bh * 2 - 50, B = ['#ff8a80', '#ffd97a', '#7fdccf', '#a9c9ff'];
  let n = 0, pts = 0, q = make(rnd, 0), stun = 0, bounce = 0;
  return {
    update(dt) { stun = Math.max(0, stun - dt); bounce = Math.max(0, bounce - dt * 5); },
    draw(g) {
      sky(g, W, H, '#29407f', '#0d1433');
      text(g, q.title, W / 2, H * 0.19, 20, '#b9c4e6'); text(g, q.big, W / 2, H * 0.37, 62 * (1 + bounce * 0.25), q.color);
      if (stun) text(g, 'Raté, attends…', W / 2, H * 0.5, 24, '#ff8a80');
      q.opts.forEach((o, i) => { const x = 16 + (i % 2) * (bw + 12), y = y0 + (i >> 1) * (bh + 14); g.globalAlpha = stun ? 0.4 : 1; g.fillStyle = INK; g.beginPath(); g.roundRect(x, y + 6, bw, bh, 18); g.fill(); box(g, x, y, bw, bh, 18, B[i]); text(g, o, x + bw / 2, y + bh / 2, 30, INK, 'center', false); g.globalAlpha = 1; });
    },
    down(x, y) {
      if (stun || y < y0 || y > y0 + bh * 2 + 14) return;
      const i = (x > W / 2 ? 1 : 0) + (y > y0 + bh + 7 ? 2 : 0);
      if (i === q.good) { score(++pts); bounce = 1; burst(x, y, '#ffd23f'); q = make(rnd, ++n); } else { stun = 0.9; }
    },
  };
}

// ---------- Moteur ----------
function create(type, W, H, seed, on) {
  let fx = [], pops = [], total = 0, done = false;
  const env = {
    W, H, rnd: rng(seed),
    score: n => { if (n !== total) { total = n; on.score?.(n); } },
    over: () => { if (!done) { done = true; on.over?.(total); } },
    burst: (x, y, c) => { for (let i = 0; i < 12; i++) { const a = Math.random() * TAU, v = 80 + Math.random() * 180; fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.5, c, r: 3 + Math.random() * 5 }); } on.burst?.(); },
    pop: (s, x, y) => pops.push({ s, x: clamp(x, 80, W - 80), y, t: 0.8 }),
  };
  const game = GAMES[type](env);
  return {
    peek: () => game.peek?.(),
    get total() { return total; }, get done() { return done; },
    update(dt) { if (done) return; game.update(dt); fx.forEach(p => { p.t -= dt; p.x += p.vx * dt; p.y += (p.vy += 500 * dt) * dt; }); fx = fx.filter(p => p.t > 0); pops.forEach(p => { p.t -= dt; p.y -= 50 * dt; }); pops = pops.filter(p => p.t > 0); },
    draw(g) { game.draw(g); fx.forEach(p => disc(g, p.x, p.y, p.r * p.t * 2, p.c, 0)); pops.forEach(p => text(g, p.s, p.x, p.y, 28, '#ffd23f')); },
    down: (x, y) => !done && game.down?.(x, y), move: (x, y) => !done && game.move?.(x, y), up: () => game.up?.(),
  };
}

// Branche un jeu sur un <canvas> plein écran ; renvoie une fonction d'arrêt.
function start(canvas, type, { seed, duration, score, over }) {
  const g = canvas.getContext('2d'), ratio = Math.min(devicePixelRatio || 1, 2.5), W = 360, H = Math.round(W * innerHeight / innerWidth);
  canvas.width = innerWidth * ratio; canvas.height = innerHeight * ratio;
  const k = canvas.width / W, game = create(type, W, H, seed, { score, over, burst: () => navigator.vibrate?.(15) });
  let raf, last = performance.now(), end = last + duration, acc = 0;
  const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  canvas.onpointerdown = e => { e.preventDefault(); game.down(...at(e)); };
  canvas.onpointermove = e => { for (const p of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) game.move(...at(p)); };
  canvas.onpointerup = canvas.onpointercancel = () => game.up();
  (function frame(now) {
    raf = requestAnimationFrame(frame);
    acc += Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now;
    while (acc >= 1 / 120) { if (now < end) game.update(1 / 120); acc -= 1 / 120; } // pas fixe : même jeu sur tous les écrans
    g.setTransform(k, 0, 0, k, 0, 0); game.draw(g);
    text(g, String(game.total), 18, 40, 44, '#fff', 'left'); text(g, String(Math.max(0, Math.ceil((end - now) / 1000))), W - 18, 40, 32, '#ffd23f', 'right');
  })(last);
  return () => { cancelAnimationFrame(raf); canvas.onpointerdown = canvas.onpointermove = canvas.onpointerup = null; };
}
root.Minis = { start, create, types: Object.keys(GAMES) };
})(typeof window === 'undefined' ? module.exports : window);
