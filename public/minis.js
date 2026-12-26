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
function text(g, s, x, y, size, fill = '#fff6df', align = 'center', outline = true, width = 340) {
  g.font = `600 ${size}px "Barlow Condensed", sans-serif`; g.textAlign = align; g.textBaseline = 'middle';
  if (outline) { g.lineWidth = size / 5; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText(s, x, y, width); }
  g.fillStyle = fill; g.fillText(s, x, y, width);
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
        const v = 300 + t * 9;
        dist += v * dt; score(Math.floor(dist / 25));
        if (y > 0) { vy -= (held && vy > 0 ? 1750 : 3000) * dt; y += vy * dt; if (y <= 0) { y = 0; vy = 0; } }
        if (y === 0 && buffer > 0) jump();
        next -= v * dt;
        if (next <= 0) {
          const bird = t > 7 && rnd() < Math.min(0.48, 0.28 + t * 0.005), n = 1 + Math.floor(rnd() * (t > 8 ? 3 : 2)), tall = rnd() < 0.4;
          obs.push(bird ? { x: W + 30, bird, w: 34, h: 22, y: 12 + Math.floor(rnd() * 2) * 14 } : { x: W + 30, w: n * 19, h: tall ? 50 : 36, y: 0, n });
          next = v * (0.86 + rnd() * (0.72 - Math.min(0.34, t * 0.008)));
        }
        for (const o of obs) o.x -= (o.bird ? v * 1.12 : v) * dt;
        obs = obs.filter(o => o.x > -80);
        if (obs.some(o => o.x < 50 + 24 && o.x + o.w > 50 + 8 && y < o.y + o.h - 9 && y + 44 > o.y + 4)) { dead = 0.001; vy = 420; y += 1; burst(66, G - y - 24, '#5ed16a'); }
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
      peek: () => ({ y, v: 300 + t * 9, next: obs.find(o => o.x + o.w > 56) }),
      down() { held = true; buffer = 0.17; }, up() { held = false; },
    };
  },

  rocket({ W, H, rnd, score, over, burst }) {
    let y = H * 0.42, vy = -120, t = 0, x = 0, n = 0, dead = 0, gates = [], next = 230, made = 0, lastC = H * 0.42;
    const stars = Array.from({ length: 50 }, () => [Math.random(), Math.random() * H, Math.random()]), C = ['#ff5d52', '#22b8a6', '#8a63f0', '#ff9f2e'];
    return {
      update(dt) {
        if (dead) { dead += dt; y += (vy += 1100 * dt) * dt; if (dead > 0.8) over(); return; }
        t += dt; const v = Math.min(225, 152 + t * 1.7);
        x += v * dt; next -= v * dt; vy += 1050 * dt; y += vy * dt;
        if (next <= 0) { const gap = Math.max(146, 202 - t * 1.45); lastC = clamp(lastC + (rnd() - 0.5) * 2 * Math.min(124, 68 + made * 5), H * 0.14 + gap / 2, H * 0.88 - gap / 2); gates.push({ x: W + 10, c: lastC, gap, m: made > 12 ? 6 + Math.min(12, made / 2) : 0, y0: lastC, a: rnd() * 6, k: C[made++ % 4] }); next = 228; }
        for (const o of gates) { o.x -= v * dt; if (o.m) o.c = o.y0 + Math.sin(t * 1.6 + o.a) * o.m; if (!o.ok && o.x + 50 < 80) { o.ok = true; score(++n); } }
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
          const n = 1 + Math.floor(rnd() * Math.min(5, 2 + t / 6));
          for (let i = 0; i < n; i++) {
            const x = W * (0.15 + rnd() * 0.7), apex = H * (0.5 + rnd() * 0.32), g = 900, b = rnd(), k = Math.floor(rnd() * F.length), dir = rnd();
            fruits.push({ x, y: H + 40 + i * 45, vx: (W / 2 - x) * 0.5 + (dir - 0.5) * 60, vy: -Math.sqrt(2 * g * apex), g, r: 30, bomb: t > 2 && b < 0.26, k: F[k], a: 0 });
          }
          next = Math.max(0.5, 1.15 - t * 0.024);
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
    const spawn = () => { const n = blocks.length, w = blocks[n - 1].w; cur = { x: n % 2 ? -w * 0.4 : W - w * 0.6, w, v: (Math.min(475, 167 + n * 12)) * (n % 2 ? 1 : -1) }; };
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
        if (Math.abs(d) < (n < 6 ? 10 : 6)) { blocks.push({ x: top.x, w: Math.min(170, top.w + 3) }); pop('Parfait !', W / 2, y + cam - 26); burst(W / 2, y + cam, '#ffd23f'); }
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
    seq.push(Math.floor(rnd() * 4)); add();
    return {
      update(dt) {
        glow = Math.max(0, glow - dt);
        if (end) { end += dt; if (end > 1) over(); return; }
        if (mode !== 'show') return;
        t += dt; const step = Math.max(0.245, 0.51 - seq.length * 0.029), i = Math.floor(t / step);
        if (t >= 0 && i < seq.length) { if (t % step < step * 0.68) { lit = seq[i]; glow = 0.05; } } else if (i >= seq.length) { mode = 'play'; lit = -1; }
      },
      draw(g) {
        sky(g, W, H, '#17265a', '#0d1433');
        text(g, end ? 'Raté !' : mode === 'show' ? 'Regarde…' : 'À toi !', W / 2, top - 44, 34, mode === 'show' ? '#b9c4e6' : '#ffd23f');
        pads.forEach(([x, y], i) => { const on = lit === i && glow > 0; g.globalAlpha = on ? 1 : 0.42; box(g, x - (on ? 4 : 0), y - (on ? 4 : 0), S + (on ? 8 : 0), S + (on ? 8 : 0), 26, C[i], 4); g.globalAlpha = 1; if (on) disc(g, x + S / 2, y + S / 2, S * 0.3, '#fff8', 0); });
        for (let i = 0; i < seq.length; i++) disc(g, W / 2 + (i - (seq.length - 1) / 2) * Math.min(18, 300 / seq.length), top + S * 2 + 44, 5, i < pos ? '#ffd23f' : '#34457c', 0);
      },
      peek: () => ({ next: seq[pos], pads, S, play: mode === 'play' && !end }),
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
          const k = Math.floor(rnd() * 12), cat = rnd() < 0.3, h = holes[k];
          if (h.t < 0) Object.assign(h, { t: 0, hit: 0, cat, life: Math.max(0.48, 0.92 - t * 0.02) });
          next = Math.max(0.2, 0.5 - t * 0.013);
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
        if (h.cat) { stun = 1.4; burst(h.x, h.y - 30, '#ff9f2e'); } else { score(++pts); burst(h.x, h.y - 30, '#ffd23f'); }
      },
    };
  },

  // ----- Serpent : on glisse le doigt pour tourner -----
  snake({ W, H, rnd, score, over, burst }) {
    const N = 15, C = 23, M = Math.min(26, Math.floor((H - 130) / C)), X0 = (W - N * C) / 2, Y0 = 74; let body = [[7, 9], [7, 10], [7, 11]], dir = [0, -1], queue = [], t = 0, clock = 0, n = 0, dead = 0, from = null, food = null, bonus = 0, eaten = 0; const rocks = [], rock = (x, y) => rocks.some(r => r[0] === x && r[1] === y);
    const place = () => { do { food = [Math.floor(rnd() * N), Math.floor(rnd() * M)]; } while (rock(...food) || body.some(b => b[0] === food[0] && b[1] === food[1])); bonus = rnd() < 0.18 ? 1 : 0; }; place();
    const turn = d => { const l = queue.at(-1) || dir; if (queue.length < 2 && l[0] * d[0] + l[1] * d[1] === 0) queue.push(d); };
    return {
      update(dt) {
        if (dead) { dead += dt; if (dead > 0.9) over(); return; }
        t += dt; clock += dt; const step = Math.max(0.088, 0.174 - n * 0.0035); if (clock < step) return; clock -= step;
        if (queue.length) dir = queue.shift(); const h = [body[0][0] + dir[0], body[0][1] + dir[1]];
        if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= M || rock(...h) || body.slice(0, -1).some(b => b[0] === h[0] && b[1] === h[1])) { dead = 0.001; burst(X0 + body[0][0] * C + 11, Y0 + body[0][1] * C + 11, '#5ed16a'); return; }
        body.unshift(h); if (h[0] === food[0] && h[1] === food[1]) { n += bonus ? 3 : 1; score(n); burst(X0 + h[0] * C + 11, Y0 + h[1] * C + 11, bonus ? '#ffd23f' : '#ff5d52'); if (++eaten % 4 === 0 && rocks.length < 16) { let r, k = 0; do { r = [1 + Math.floor(rnd() * (N - 2)), 1 + Math.floor(rnd() * (M - 2))]; } while (++k < 60 && (rock(...r) || Math.abs(r[0] - h[0]) + Math.abs(r[1] - h[1]) < 6 || body.some(b => b[0] === r[0] && b[1] === r[1]))); if (k < 60) rocks.push(r); } place(); } else body.pop();
      },
      draw(g) {
        sky(g, W, H, '#1d3b2f', '#0f221b'); box(g, X0 - 5, Y0 - 5, N * C + 10, M * C + 10, 10, '#28513f', 4);
        for (let y = 0; y < M; y++) for (let x = y % 2; x < N; x += 2) { g.fillStyle = '#ffffff0a'; g.fillRect(X0 + x * C, Y0 + y * C, C, C); }
        const fx = X0 + food[0] * C + C / 2, fy = Y0 + food[1] * C + C / 2, k = 1 + Math.sin(t * 7) * 0.08; if (bonus) text(g, '🍺', fx, fy + 1, 23 * k, '#fff', 'center', false); else { disc(g, fx, fy + 1, 9 * k, '#ff5d52', 2.5); poly(g, [[fx, fy - 8], [fx + 8, fy - 14], [fx + 3, fy - 6]], '#5ed16a', 2); }
        for (const r of rocks) { box(g, X0 + r[0] * C + 1, Y0 + r[1] * C + 1, C - 2, C - 2, 5, '#8a8f94', 2.5); g.fillStyle = '#fff4'; g.fillRect(X0 + r[0] * C + 5, Y0 + r[1] * C + 5, 8, 4); }
        body.forEach((b, i) => { const x = X0 + b[0] * C, y = Y0 + b[1] * C; box(g, x + 1, y + 1, C - 2, C - 2, 8, dead ? '#7d8b80' : i ? (i % 2 ? '#7ddc84' : '#5ed16a') : '#a6f0a0', 2.5); });
        const [hx, hy] = body[0], x = X0 + hx * C + C / 2, y = Y0 + hy * C + C / 2; for (const e of [-1, 1]) { const ex = x + dir[0] * 4 - dir[1] * 5 * e, ey = y + dir[1] * 4 + dir[0] * 5 * e; disc(g, ex, ey, 3.6, '#fff', 1.5); disc(g, ex + dir[0], ey + dir[1], 1.6, INK, 0); }
        if (t < 2.5) text(g, 'Glisse pour tourner', W / 2, Y0 + M * C / 2, 26);
      },
      peek: () => ({ body, dir, food, N, M, rock }), turn,
      down(x, y) { from = [x, y]; }, up() { from = null; },
      move(x, y) { if (!from) return; const dx = x - from[0], dy = y - from[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return; turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]); from = [x, y]; },
    };
  },

  brick({ W, H, rnd, score, over, burst, pop }) {
    const PY = H - 92, B = ['#ff5d52', '#ff9f2e', '#ffd23f', '#5ed16a', '#3f8cff', '#8a63f0']; let px = W / 2, balls = [], bricks = [], drops = [], n = 0, lives = 3, wide = 0, t = 0, end = 0, wave = 0, wait = 1;
    const fill = () => { const rows = Math.min(7, 4 + wave); bricks = []; for (let r = 0; r < rows; r++) for (let c = 0; c < 7; c++) if (wave === 0 || rnd() < 0.86) bricks.push({ x: 13 + c * 48, y: 84 + r * 25, k: B[r % 6] }); wave++; };
    const serve = () => { balls = [{ x: px, y: PY - 12, vx: (rnd() - 0.5) * 160, vy: -(385 + wave * 40) }]; wait = 0.7; }; fill(); serve();
    return {
      update(dt) {
        t += dt; wide = Math.max(0, wide - dt); if (end) { end += dt; if (end > 0.8) over(); return; } if ((wait -= dt) > 0) { balls[0].x = px; return; }
        const w = wide ? 56 : 34;
        for (const b of balls) {
          b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < 9) { b.x = 9; b.vx = Math.abs(b.vx); } if (b.x > W - 9) { b.x = W - 9; b.vx = -Math.abs(b.vx); } if (b.y < 70) { b.y = 70; b.vy = Math.abs(b.vy); }
          if (b.vy > 0 && b.y > PY - 10 && b.y < PY + 12 && Math.abs(b.x - px) < w + 8) { const v = Math.min(760, Math.hypot(b.vx, b.vy) * 1.03), a = (b.x - px) / w * 1.05; b.vx = Math.sin(a) * v; b.vy = -Math.cos(a) * v; b.y = PY - 10; }
          const i = bricks.findIndex(o => b.x > o.x - 8 && b.x < o.x + 54 && b.y > o.y - 8 && b.y < o.y + 30); if (i < 0) continue;
          const o = bricks.splice(i, 1)[0], sx = Math.min(b.x - o.x + 8, o.x + 54 - b.x), sy = Math.min(b.y - o.y + 8, o.y + 30 - b.y); if (sx < sy) b.vx = -b.vx; else b.vy = -b.vy; score(++n); burst(o.x + 23, o.y + 11, o.k); if (rnd() < 0.14) drops.push({ x: o.x + 23, y: o.y, k: rnd() < 0.5 ? '×3' : '↔' });
        }
        for (const d of drops) { d.y += 150 * dt; if (d.y > PY - 14 && d.y < PY + 14 && Math.abs(d.x - px) < w + 12) { d.y = H * 2; pop(d.k === '×3' ? 'Williamine : triple balle !' : 'Abricotine : grande raquette !', px, PY - 50); if (d.k === '↔') wide = 9; else { const b = balls[0]; for (const a of [-1, 1]) balls.push({ x: b.x, y: b.y, vx: b.vx + a * 130, vy: -Math.abs(b.vy) }); } } } drops = drops.filter(d => d.y < H);
        balls = balls.filter(b => b.y < H + 20); if (!balls.length) { if (--lives) serve(); else { end = 0.001; burst(px, PY, '#ff5d52'); } } if (!bricks.length) { fill(); serve(); pop('Niveau suivant !', W / 2, H / 2); }
      },
      draw(g) {
        sky(g, W, H, '#1c2a68', '#0c1038'); for (const o of bricks) { box(g, o.x, o.y, 46, 22, 5, o.k, 2.5); g.fillStyle = '#fff4'; g.fillRect(o.x + 4, o.y + 4, 38, 4); }
        for (const d of drops) { box(g, d.x - 17, d.y - 11, 34, 22, 11, '#fff6df', 2.5); text(g, d.k, d.x, d.y + 1, 15, INK, 'center', false); }
        const w = wide ? 56 : 34; box(g, px - w, PY, w * 2, 15, 7, '#22b8a6'); for (const b of balls) disc(g, b.x, b.y, 8, '#fff6df'); for (let i = 0; i < lives; i++) text(g, '♥', W / 2 + (i - 1) * 24, 40, 22, '#ff5d52'); if (t < 2.5) text(g, 'Glisse pour déplacer la raquette', W / 2, H * 0.62, 20);
      },
      peek: () => ({ ball: balls.reduce((a, b) => (b.vy > 0 && (!a || b.y > a.y) ? b : a), null) || balls[0], px }),
      down(x) { px = clamp(x, 40, W - 40); }, move(x) { px = clamp(x, 40, W - 40); },
    };
  },

  catch({ W, H, rnd, score, burst, pop }) {
    const PY = H - 96, K = [['🍺', 1], ['🍺', 1], ['🍺', 1], ['🥂', 2], ['🍾', 4], ['💧', -3], ['🥤', -3]]; let px = W / 2, fall = [], next = 0.4, t = 0, n = 0, shake = 0, lean = 0;
    return {
      update(dt) {
        t += dt; shake = Math.max(0, shake - dt); lean *= 1 - Math.min(1, dt * 7);
        if ((next -= dt) <= 0) { const r = rnd(), k = K[r < 0.4 ? 0 : r < 0.53 ? 3 : r < 0.58 ? 4 : r < 0.79 ? 5 : 6]; fall.push({ x: 34 + rnd() * (W - 68), y: 50, v: 235 + t * 8 + rnd() * 130, k, a: rnd() * 6, w: rnd() * 40 }); next = Math.max(0.22, 0.56 - t * 0.011); }
        for (const f of fall) { f.y += f.v * dt; f.a += dt * 2; const x = f.x + Math.sin(f.a) * f.w * 0.5; if (f.y > PY - 16 && f.y < PY + 12 && Math.abs(x - px) < 44) { f.y = H * 2; n = Math.max(0, n + f.k[1]); score(n, true); if (f.k[1] > 0) { burst(x, PY - 14, '#ffd23f'); if (f.k[1] > 1) pop(`+${f.k[1]}`, x, PY - 50); } else { shake = 0.4; pop(f.k[0] === '🥤' ? 'Menthe à l’eau… −3' : 'Beurk, de l’eau !', x, PY - 50); } } }
        fall = fall.filter(f => f.y < H + 30);
      },
      draw(g) {
        sky(g, W, H, '#4a2a3c', '#241621'); g.fillStyle = '#6b4327'; g.fillRect(0, H - 40, W, 40); g.fillStyle = '#8a5a35'; g.fillRect(0, H - 44, W, 7); for (let i = 0; i < 6; i++) box(g, 14 + i * 60, 52, 34, 7, 3, '#5d3b4c', 0);
        for (const f of fall) { g.save(); g.translate(f.x + Math.sin(f.a) * f.w * 0.5, f.y); g.rotate(Math.sin(f.a) * 0.25); text(g, f.k[0], 0, 0, 36, '#fff', 'center', false); g.restore(); }
        g.save(); g.translate(px + (shake ? Math.sin(shake * 70) * 6 : 0), PY); g.rotate(clamp(lean, -0.25, 0.25)); box(g, -44, 0, 88, 11, 5, '#c9d0e4'); box(g, -8, 11, 16, 42, 6, '#f7c79c'); text(g, '🍻', 0, -14, 25, '#fff', 'center', false); g.restore(); if (t < 2.5) text(g, 'Glisse le plateau', W / 2, H * 0.5, 26);
      },
      peek: () => ({ px, best: fall.filter(f => f.k[1] > 0 && f.y < PY).sort((a, b) => b.y - a.y)[0] }),
      down(x) { px = clamp(x, 40, W - 40); }, move(x) { lean += (x - px) * 0.012; px = clamp(x, 40, W - 40); },
    };
  },

  // ----- Marche droit : on tient l'équilibre en touchant à gauche ou à droite -----
  drunk({ W, H, rnd, score, over, burst }) {
    let a = 0.02, va = 0, push = 0, t = 0, gust = 0, wind = 0, dead = 0, walk = 0;
    return {
      update(dt) {
        if (dead) { dead += dt; a += Math.sign(a) * dt * 3; if (dead > 0.9) over(); return; }
        t += dt; walk += dt * 5; score(Math.floor(t)); if ((gust -= dt) <= 0) { wind = (rnd() - 0.5) * (1.3 + t * 0.085 + Math.max(0, t - 14) * 0.16); gust = 0.45 + rnd() * 0.8; }
        va += (a * (4.2 + t * 0.06) + wind + push * 5.4) * dt; va *= 1 - dt * 0.6; a += va * dt; if (Math.abs(a) > 1.05) { dead = 0.001; burst(W / 2, H * 0.6, '#ffd23f'); }
      },
      draw(g) {
        sky(g, W, H, '#141a3a', '#3a2a5c'); disc(g, W * 0.8, 120, 30, '#fff1b8', 0); for (let i = 0; i < 6; i++) { const x = ((i * 90 - walk * 16) % (W + 120) + W + 120) % (W + 120) - 60; box(g, x, H * 0.36 + (i % 3) * 22, 66, H, 3, i % 2 ? '#221c46' : '#2a2252', 0); for (let k = 0; k < 5; k++) { g.fillStyle = (i + k) % 3 ? '#ffd97a55' : '#0003'; g.fillRect(x + 12 + (k % 2) * 26, H * 0.4 + (i % 3) * 22 + k * 24, 13, 13); } }
        g.fillStyle = '#4d4a66'; g.fillRect(0, H * 0.78, W, H); g.fillStyle = '#ffd97a'; for (let i = 0; i < 6; i++) g.fillRect(((i * 80 - walk * 60) % (W + 80) + W + 80) % (W + 80) - 40, H * 0.85, 42, 7);
        g.save(); g.translate(W / 2, H * 0.79); g.rotate(a); const s = Math.sin(walk) * 14; g.lineCap = 'round'; g.strokeStyle = INK; for (const [w, c] of [[17, INK], [11, '#3f8cff']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(0, -70); g.lineTo(s, 0); g.moveTo(0, -70); g.lineTo(-s, 0); g.stroke(); }
        box(g, -24, -140, 48, 76, 18, '#ff5d52'); for (const e of [-1, 1]) { for (const [w, c] of [[15, INK], [9, '#f7c79c']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(e * 20, -124); g.lineTo(e * 58, -124 + a * e * 60 - 12); g.stroke(); } } text(g, '🍺', 66, -138 + a * 60, 30, '#fff', 'center', false);
        disc(g, 0, -168, 29, '#f7c79c'); for (const e of [-1, 1]) { text(g, dead ? '×' : '@', e * 11, -172, 15, INK, 'center', false); } g.lineWidth = 3; g.strokeStyle = INK; g.beginPath(); g.arc(3, -156, 7, 0.2, 2.6); g.stroke(); disc(g, 0, -164, 5, '#ff8a80', 2); g.restore();
        for (const [e, c] of [[-1, '◀'], [1, '▶']]) { g.globalAlpha = push === e ? 1 : 0.4; text(g, c, W / 2 + e * 130, H * 0.92, 44); g.globalAlpha = 1; } if (t < 3) text(g, 'Touche à droite s’il tombe à gauche', W / 2, H * 0.24, 20);
      },
      peek: () => ({ a, va }), down(x) { push = x < W / 2 ? -1 : 1; }, move(x) { if (push) push = x < W / 2 ? -1 : 1; }, up() { push = 0; },
    };
  },

  jump({ W, H, rnd, score, over, burst, pop }) {
    let x = W / 2, y = 0, vx = 0, vy = 0, cam = 0, best = 0, to = null, t = 0, dead = 0, top = 0, plats = []; const add = h => plats.push({ x: 30 + rnd() * (W - 130), y: h, w: Math.max(40, 74 - h / 200), v: h > 350 && rnd() < 0.48 ? (rnd() < 0.5 ? -1 : 1) * (55 + rnd() * 75) : 0, spring: rnd() < 0.1, soft: h > 250 && rnd() < 0.28 });
    plats.push({ x: 0, y: 0, w: W, v: 0 }); while (top < H * 1.5) add(top += 62 + rnd() * 30); vy = 620;
    return {
      update(dt) {
        t += dt; if (dead) { dead += dt; if (dead > 0.7) over(); return; }
        if (to !== null) { vx += clamp((to - x) * 9, -340, 340) * dt * 9; } vx *= 1 - Math.min(1, dt * 8); x += vx * dt; if (x < -14) x = W + 14; if (x > W + 14) x = -14; const was = y; vy -= 1250 * dt; y += vy * dt;
        for (const p of plats) { p.x += p.v * dt; if (p.x < 8 || p.x > W - p.w - 8) p.v = -p.v; if (vy < 0 && was >= p.y && y <= p.y && x > p.x - 12 && x < p.x + p.w + 12 && !p.gone) { y = p.y; vy = p.spring ? 1050 : 650; if (p.spring) burst(x, H * 0.72 - (y - cam), '#ffd23f'); if (p.soft) p.gone = true; } }
        cam = Math.max(cam, y - H * 0.25); if (y > best) { best = y; score(Math.floor(best / 40)); } while (top < cam + H * 1.4) add(top += Math.min(126, 76 + top / 80) * (0.8 + rnd() * 0.35)); plats = plats.filter(p => p.y > cam - H * 0.4); if (y < cam - H * 0.32) dead = 0.001;
      },
      draw(g) {
        const Y = h => H * 0.72 - (h - cam), k = Math.min(1, cam / 5000); sky(g, W, H, k > 0.6 ? '#1c2a68' : '#4aa8f5', k > 0.6 ? '#6a5acd' : '#d6f1ff'); for (let i = 0; i < 6; i++) { g.globalAlpha = 0.35; disc(g, (i * 97) % W, ((i * 173 + cam * 0.3) % (H + 80)) - 40, 26 + i * 4, '#fff', 0); g.globalAlpha = 1; }
        for (const p of plats) { if (p.gone) continue; box(g, p.x, Y(p.y), p.w, 14, 7, p.soft ? '#f3f7ff' : p.v ? '#8a63f0' : '#5ed16a'); if (p.spring) box(g, p.x + p.w / 2 - 9, Y(p.y) - 9, 18, 9, 3, '#ff5d52', 2.5); }
        g.save(); g.translate(x, Y(y) - 21); if (dead) g.rotate(dead * 5); disc(g, 0, 0, 19, '#ff9f2e'); for (const e of [-1, 1]) { disc(g, e * 7 + clamp(vx / 60, -3, 3), -4, 5, '#fff', 2); disc(g, e * 7 + clamp(vx / 40, -4, 4), -4, 2, INK, 0); box(g, e * 9 - 5, 15, 10, 8, 3, '#8a5a35', 2.5); } g.restore(); if (t < 2.5) text(g, 'Glisse pour te diriger', W / 2, H * 0.4, 25);
      },
      peek: () => ({ x, y, vy, plats: plats.filter(p => !p.gone) }), down(px) { to = px; }, move(px) { to = px; }, up() { to = null; },
    };
  },

  pairs({ W, H, rnd, score, burst, pop }) {
    const E = ['🍺', '🍕', '🌶️', '🍆', '🍑', '💋', '🔥', '🎲', '🚀', '👑', '🐸', '💀', '🦄', '🌵', '🥨', '🎧'], C = 4, R = 5, w = (W - 50) / C, h = Math.min(w * 1.12, (H - 190) / R), y0 = (H - R * h - 30) / 2 + 24; let cards = [], open = [], wait = 0, n = 0, t = 0, moves = 0;
    const deal = () => { const p = [...E].map(e => [rnd(), e]).sort((a, b) => a[0] - b[0]).slice(0, C * R / 2).map(q => q[1]); cards = [...p, ...p].map(e => [rnd(), e]).sort((a, b) => a[0] - b[0]).map(q => ({ e: q[1], f: 0, up: false, ok: false })); open = []; }; deal();
    const spot = i => [16 + (i % C) * (w + 6), y0 + Math.floor(i / C) * (h + 8)];
    return {
      update(dt) { t += dt; for (const c of cards) c.f += clamp((c.up || c.ok ? 1 : 0) - c.f, -dt * 6, dt * 6); if (wait > 0 && (wait -= dt) <= 0) { const [a, b] = open; if (a.e === b.e) { a.ok = b.ok = true; score(++n); } else a.up = b.up = false; open = []; if (cards.every(c => c.ok)) { pop('Nouvelle donne !', W / 2, H / 2); deal(); } } },
      draw(g) { sky(g, W, H, '#1f6a5b', '#0f3a33'); text(g, 'Retrouve les paires', W / 2, y0 - 26, 22); cards.forEach((c, i) => { const [x, y] = spot(i), s = Math.abs(Math.cos(c.f * Math.PI)), face = c.f > 0.5; g.save(); g.globalAlpha = c.ok ? 0.35 : 1; g.translate(x + w / 2, y + h / 2); g.scale(Math.max(0.05, s), 1); box(g, -w / 2, -h / 2, w, h, 11, face ? '#fff6df' : '#ff9f2e'); if (face) text(g, c.e, 0, 2, 40, '#fff', 'center', false); else { box(g, -w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 7, '#ffb95e', 2); text(g, '#', 0, 2, 32, INK, 'center', false); } g.restore(); }); },
      peek: () => ({ cards, spot, w, h, busy: wait > 0 }),
      down(x, y) { if (wait > 0) return; const i = cards.findIndex((c, k) => { const [a, b] = spot(k); return x > a && x < a + w && y > b && y < b + h; }), c = cards[i]; if (!c || c.up || c.ok) return; c.up = true; open.push(c); if (open.length === 2) { moves++; wait = open[0].e === open[1].e ? 0.28 : 0.5; if (open[0].e === open[1].e) burst(x, y, '#ffd23f'); } },
    };
  },

  // ----- Le videur : glisser à droite pour laisser entrer, à gauche pour virer -----
  bouncer({ W, H, rnd, score, burst, pop }) {
    const HATS = ['rien', 'casquette', 'bonnet', 'couronne'], TOPS = [['rouge', '#ff5d52'], ['bleu', '#3f8cff'], ['vert', '#5ed16a'], ['jaune', '#ffd23f']], SK = ['#ffe0c7', '#dfa06f', '#8a5330'];
    const RULES = [['Pas de casquette', p => p.hat !== 1], ['Pas de lunettes', p => !p.glasses], ['Pas de haut rouge', p => p.top !== 0], ['Moustachus seulement', p => p.tache], ['Haut bleu ou vert seulement', p => p.top === 1 || p.top === 2], ['Pas de moustache', p => !p.tache], ['Pas de bonnet ni couronne', p => p.hat < 2], ['Lunettes obligatoires', p => p.glasses], ['Pas de haut jaune', p => p.top !== 3]];
    const pickRules = k => { for (let z = 0; z < 99; z++) { const l = []; while (l.length < k) { const r = Math.floor(rnd() * RULES.length); if (!l.includes(r)) l.push(r); } let yes = 0; for (let h = 0; h < 4; h++) for (let t = 0; t < 4; t++) for (const g of [0, 1]) for (const m of [0, 1]) if (l.every(r => RULES[r][1]({ hat: h, top: t, glasses: !!g, tache: !!m }))) yes++; if (yes > 7 && yes < 50) return l; } return [0]; };
    let rule = pickRules(1), left = 5, n = 0, t = 0, dx = 0, from = null, fly = null, stun = 0, combo = 0; const make = () => { let p, k = 0; const want = rnd() < 0.5; do { p = { hat: Math.floor(rnd() * 4), top: Math.floor(rnd() * 4), glasses: rnd() < 0.45, tache: rnd() < 0.45, skin: Math.floor(rnd() * 3), in: 0 }; } while (rule.every(r => RULES[r][1](p)) !== want && ++k < 30); return p; }; let who = make();
    const judge = d => { if (fly || stun) return; const ok = rule.every(r => RULES[r][1](who)) === (d > 0); fly = { d, x: dx, ok }; if (ok) { combo++; n += combo > 0 && combo % 5 === 0 ? 2 : 1; score(n); if (combo % 5 === 0) pop('Série ! +2', W / 2, H * 0.3); burst(W / 2 + d * 90, H * 0.5, '#5ed16a'); } else { combo = 0; stun = 1.2; n = Math.max(0, n - 1); score(n, true); } };
    const person = (g, p, x, y, r) => {
      g.save(); g.translate(x, y); g.rotate(r); box(g, -62, 44, 124, 130, 34, TOPS[p.top][1], 4); disc(g, 0, 0, 56, SK[p.skin], 4); for (const e of [-1, 1]) { disc(g, e * 55, 4, 9, SK[p.skin], 3); disc(g, e * 20, -6, 6, INK, 0); } g.lineWidth = 4; g.strokeStyle = INK; g.beginPath(); g.arc(0, 18, 14, 0.3, 2.84); g.stroke();
      if (p.glasses) { box(g, -42, -20, 36, 26, 8, '#1a1230', 3); box(g, 6, -20, 36, 26, 8, '#1a1230', 3); g.fillStyle = INK; g.fillRect(-8, -12, 16, 5); } if (p.tache) { poly(g, [[0, 12], [-30, 22], [-24, 8], [0, 6], [24, 8], [30, 22]], '#4a2c1c', 3); }
      if (p.hat === 1) { box(g, -54, -58, 108, 36, 18, '#22b8a6', 4); box(g, 10, -34, 72, 13, 6, '#22b8a6', 4); } if (p.hat === 2) { box(g, -54, -70, 108, 46, 22, '#8a63f0', 4); box(g, -60, -38, 120, 18, 8, '#fff6df', 4); disc(g, 0, -76, 12, '#fff6df', 4); } if (p.hat === 3) poly(g, [[-46, -36], [-54, -82], [-24, -58], [0, -90], [24, -58], [54, -82], [46, -36]], '#ffd23f', 4); g.restore();
    };
    return {
      update(dt) { t += dt; stun = Math.max(0, stun - dt); who.in = Math.min(1, who.in + dt * 6); if (!from && !fly) dx *= 1 - Math.min(1, dt * 14); if (fly) { fly.x += fly.d * 1500 * dt; if (Math.abs(fly.x) > W) { fly = null; dx = 0; if (--left <= 0) { rule = pickRules(2); left = 5 + Math.floor(rnd() * 3); pop('Nouvelles règles !', W / 2, H * 0.32); } who = make(); } } },
      draw(g) {
        sky(g, W, H, '#2a1440', '#0f0a1e'); for (let i = 0; i < 3; i++) { g.globalAlpha = 0.14; poly(g, [[W * (0.2 + i * 0.3), 0], [W * (0.1 + i * 0.3) + Math.sin(t + i) * 60, H], [W * (0.36 + i * 0.3) + Math.sin(t + i) * 60, H]], ['#ff7ac2', '#3f8cff', '#ffd23f'][i], 0); g.globalAlpha = 1; }
        box(g, 16, 66, W - 32, rule.length > 1 ? 84 : 58, 14, '#fff6df', 4); rule.forEach((r, i) => text(g, RULES[r][0], W / 2, 96 + i * 32, RULES[r][0].length > 22 ? 21 : 25, INK, 'center', false, W - 56)); const x = fly ? fly.x : dx; person(g, who, W / 2 + x, H * 0.46 - (1 - who.in) * 60, x / 700);
        const a = clamp(Math.abs(x) / 70, 0, 1); if (a > 0.05) { g.globalAlpha = a; text(g, x > 0 ? 'ENTRE' : 'DÉGAGE', W / 2 + Math.sign(x) * 60, H * 0.27, 40, x > 0 ? '#5ed16a' : '#ff5d52'); g.globalAlpha = 1; } text(g, '◀ Dégage', 74, H - 60, 24, '#ff8a80'); text(g, 'Entre ▶', W - 70, H - 60, 24, '#7fe08a'); if (stun) text(g, 'Mauvais choix !', W / 2, H * 0.78, 28, '#ffd23f');
      },
      peek: () => ({ good: rule.every(r => RULES[r][1](who)), ready: !fly && !stun }), down(x) { from = x; }, move(x) { if (from !== null && !fly) dx = x - from; }, up() { if (from !== null && Math.abs(dx) > 55) judge(Math.sign(dx)); from = null; }, judge,
    };
  },

  hoops({ W, H, rnd, score, burst, pop }) {
    const BX = W / 2, BY = H - 120; let ball = null, hx = W / 2, hy = H * 0.3, hv = 0, n = 0, t = 0, from = null, trail = [], combo = 0, aim = null; const reset = () => { ball = { x: BX, y: BY, vx: 0, vy: 0, on: false, s: 1, a: 0, t: 0 }; }; reset();
    return {
      update(dt) {
        t += dt; hx += hv * dt; if (hx < 74 || hx > W - 74) hv = -hv; if (!ball.on) return; ball.t += dt; const oy = ball.y; ball.vy += 1500 * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt; ball.a += ball.vx * dt * 0.02; ball.s = Math.max(0.62, ball.s - dt * 0.5);
        if (ball.vy > 0 && oy <= hy && ball.y > hy) { const d = Math.abs(ball.x - hx); if (d < (n < 5 ? 29 : 24)) { combo++; const k = d < 7 ? 3 : 2; n += k; score(n); burst(hx, hy + 14, '#ffd23f'); pop(k === 3 ? 'Swish ! +3' : combo > 2 ? `Série de ${combo} ! +2` : '+2', hx, hy - 60); hv = (rnd() < 0.5 ? -1 : 1) * (26 + Math.min(105, n * 4)); if (n > 1) hy = H * (0.24 + rnd() * 0.12); ball.in = true; } else if (d < 44) { ball.vx = (ball.x > hx ? 1 : -1) * 130; ball.vy = -190; } }
        if (ball.y > H + 40 || ball.t > 2.6) { if (!ball.in) combo = 0; reset(); }
      },
      draw(g) {
        sky(g, W, H, '#ff9f6b', '#7a3b5e'); g.fillStyle = '#b5653a'; g.fillRect(0, H - 70, W, 70); g.fillStyle = '#d98a4e'; g.fillRect(0, H - 74, W, 7); box(g, hx - 56, hy - 84, 112, 76, 8, '#fff6df', 4); box(g, hx - 22, hy - 52, 44, 34, 3, '#fff6df', 3); const behind = ball.on && ball.vy < 0;
        const hoop = () => { g.lineWidth = 7; g.strokeStyle = '#ff5d52'; g.beginPath(); g.ellipse(hx, hy, 34, 9, 0, 0, TAU); g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(hx - 32 + i * 10.6, hy + 5); g.lineTo(hx - 19 + i * 6.4, hy + 42); g.stroke(); } }, B = () => { g.save(); g.translate(ball.x, ball.y); g.rotate(ball.a); disc(g, 0, 0, 30 * ball.s, '#ff9f2e', 3.5); g.lineWidth = 2.5; g.strokeStyle = INK; g.beginPath(); g.moveTo(-30 * ball.s, 0); g.lineTo(30 * ball.s, 0); g.moveTo(0, -30 * ball.s); g.lineTo(0, 30 * ball.s); g.stroke(); g.restore(); };
        if (behind) { hoop(); B(); } else { B(); hoop(); } if (from && aim && !ball.on) { g.globalAlpha = 0.6; for (let i = 1; i < 7; i++) disc(g, BX + aim[0] * i * 0.055, BY + aim[1] * i * 0.055 + 750 * (i * 0.055) ** 2, 5, '#fff', 0); g.globalAlpha = 1; } if (t < 3) text(g, 'Lance vers le panier', W / 2, H * 0.55, 25);
      },
      peek: () => ({ hx, hy, hv, ready: !ball.on, BX, BY }), shoot(vx, vy) { if (!ball.on) { ball.on = true; ball.vx = vx; ball.vy = vy; } },
      down(x, y) { from = [x, y, t]; aim = null; }, move(x, y) { if (!from) return; const dx = x - from[0], dy = y - from[1]; aim = [clamp(dx * 2.6, -420, 420), clamp(dy * 5.2, -1420, -300)]; }, up() { if (from && aim && aim[1] < -500 && !ball.on) { ball.on = true; [ball.vx, ball.vy] = aim; } from = aim = null; },
    };
  },

  stroop: ctx => choices(ctx, rnd => {
    const N = [['ROUGE', '#ff5d52'], ['BLEU', '#3f8cff'], ['VERT', '#5ed16a'], ['JAUNE', '#ffd23f']], w = Math.floor(rnd() * 4), c = rnd() < 0.2 ? w : (w + 1 + Math.floor(rnd() * 3)) % 4;
    const word = rnd() < 0.4, mix = N.map((n, i) => [rnd(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    return { title: word ? 'Quel MOT est écrit ?' : 'Quelle COULEUR vois-tu ?', hue: word ? '#ffd23f' : '#7fdccf', big: N[w][0], color: N[c][1], opts: mix.map(i => N[i][0]), good: mix.indexOf(word ? w : c) };
  }),
  calc: ctx => choices(ctx, (rnd, n) => {
    const r = (a, b) => a + Math.floor(rnd() * (b - a + 1)), k = Math.floor(rnd() * 3), top = Math.min(90, 14 + n * 4);
    let a = r(3, top), b = r(2, top), s, v;
    if (k === 0) { s = `${a} + ${b}`; v = a + b; } else if (k === 1) { if (a < b) [a, b] = [b, a]; s = `${a} − ${b}`; v = a - b; } else { a = r(2, n < 4 ? 6 : 12); b = r(2, 7 + Math.min(5, n >> 2)); s = `${a} × ${b}`; v = a * b; }
    if (n > 5 && rnd() < 0.38) { const c = r(2, 19); if (rnd() < 0.5 && v > c) { s += ` − ${c}`; v -= c; } else { s += ` + ${c}`; v += c; } }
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
      text(g, q.title, W / 2, H * 0.19, q.hue ? 28 : 20, q.hue || '#b9c4e6'); text(g, q.big, W / 2, H * 0.37, (q.big.length > 8 ? 48 : 62) * (1 + bounce * 0.25), q.color);
      if (stun) text(g, 'Raté, attends…', W / 2, H * 0.5, 24, '#ff8a80');
      q.opts.forEach((o, i) => { const x = 16 + (i % 2) * (bw + 12), y = y0 + (i >> 1) * (bh + 14); g.globalAlpha = stun ? 0.4 : 1; g.fillStyle = INK; g.beginPath(); g.roundRect(x, y + 6, bw, bh, 18); g.fill(); box(g, x, y, bw, bh, 18, B[i]); text(g, o, x + bw / 2, y + bh / 2, 30, INK, 'center', false, bw - 18); g.globalAlpha = 1; });
    },
    down(x, y) {
      if (stun || y < y0 || y > y0 + bh * 2 + 14) return;
      const i = (x > W / 2 ? 1 : 0) + (y > y0 + bh + 7 ? 2 : 0);
      if (i === q.good) { score(++pts); bounce = 1; burst(x, y, '#ffd23f'); q = make(rnd, ++n); } else { stun = 1.4; }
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
    peek: () => game.peek?.(), game,
    get total() { return total; }, get done() { return done; },
    update(dt) { if (done) return; game.update(dt); fx.forEach(p => { p.t -= dt; p.x += p.vx * dt; p.y += (p.vy += 500 * dt) * dt; }); fx = fx.filter(p => p.t > 0); pops.forEach(p => { p.t -= dt; p.y -= 50 * dt; }); pops = pops.filter(p => p.t > 0); },
    draw(g) { game.draw(g); fx.forEach(p => disc(g, p.x, p.y, p.r * p.t * 2, p.c, 0)); pops.forEach(p => text(g, p.s, clamp(p.x,112,W-112), p.y, 26, '#ffd23f', 'center', true, 210)); },
    down: (x, y) => !done && game.down?.(x, y), move: (x, y) => !done && game.move?.(x, y), up: () => game.up?.(),
  };
}

// Branche un jeu sur un <canvas> plein écran ; renvoie une fonction d'arrêt.
function start(canvas, type, { seed, duration, score, over, rank }) {
  const g = canvas.getContext('2d'), ratio = Math.min(devicePixelRatio || 1, 2.5), W = 360, H = clamp(Math.round(W * innerHeight / innerWidth), 610, 860);
  canvas.width = Math.round(Math.min(innerWidth, innerHeight * W / H) * ratio);
  canvas.height = Math.round(canvas.width * H / W);
  canvas.style.cssText = 'margin:auto;width:min(100vw,' + (100*W/H) + 'dvh);height:min(100dvh,' + (100*H/W) + 'vw)';
  const k = canvas.width / W, RUSH = duration > 22000 ? 8000 : 0;
  // Dans les huit dernières secondes, chaque point gagné compte double
  let raw = 0, sum = 0, bump = 0, shake = 0, was = null, moved = 0, raf, last = performance.now(), end = last + duration, acc = 0; const left = () => end - performance.now(), rush = () => RUSH && left() < RUSH;
  const game = create(type, W, H, seed, { score: n => { const d = n - raw; raw = n; sum = Math.max(0, sum + (d > 0 && rush() ? d * 2 : d)); if (d > 0) bump = 1; else shake = 1; score(sum); }, over: () => { shake = 1.6; over(sum); }, burst: () => navigator.vibrate?.(15) });
  const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  canvas.onpointerdown = e => { e.preventDefault(); game.down(...at(e)); };
  canvas.onpointermove = e => { for (const p of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) game.move(...at(p)); };
  canvas.onpointerup = canvas.onpointercancel = () => game.up();
  (function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); acc += dt; last = now; bump = Math.max(0, bump - dt * 4); shake = Math.max(0, shake - dt * 3); moved = Math.max(0, moved - dt);
    while (acc >= 1 / 120) { if (now < end) game.update(1 / 120); acc -= 1 / 120; } // pas fixe : même jeu sur tous les écrans
    const j = shake * shake * 5; g.setTransform(k, 0, 0, k, (Math.random() - 0.5) * j * k, (Math.random() - 0.5) * j * k); game.draw(g); g.setTransform(k, 0, 0, k, 0, 0);
    const sec = Math.max(0, Math.ceil((end - now) / 1000)), hot = rush() && sec > 0 && !game.done, beat = 1 - ((end - now) % 1000) / 1000;
    if (hot) { g.strokeStyle = `rgba(255,120,60,${0.9 - beat * 0.6})`; g.lineWidth = 12; g.strokeRect(0, 0, W, H); }
    text(g, String(sum), 18, 40, 38 + bump * 8, bump > 0.3 ? '#ffd23f' : '#fff', 'left', true, 80); text(g, String(sec), W - 18, 40, hot ? 34 + (1 - beat) * 12 : 32, hot ? '#ff7a5a' : '#ffd23f', 'right');
    if (hot && sec > 4) text(g, 'POINTS ×2', W / 2, 53, 17, '#ff9a5a', 'center', true, 145);
    const o = rank?.(); if (o) { if (was !== null && o.r !== was) moved = 1.2; was = o.r; text(g, `${o.r}${o.r === 1 ? 'er' : 'e'}`, W / 2, 24, 24 + moved * 5, o.r === 1 ? '#ffd23f' : '#fff'); if (o.name && !(hot && sec > 4)) text(g, o.first ? (o.gap ? `+${o.gap} sur ${o.name}` : `à égalité avec ${o.name}`) : `${o.gap} derrière ${o.name}`, W / 2, 51, 15, '#ffffff', 'center', true, 148); }
  })(last);
  return () => { cancelAnimationFrame(raf); canvas.onpointerdown = canvas.onpointermove = canvas.onpointerup = null; };
}
root.Minis = { start, create, types: Object.keys(GAMES) };
})(typeof window === 'undefined' ? module.exports : window);

