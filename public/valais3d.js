// Le décor du circuit : relief, route, lieux et arrière-plan. Tout est immobile et construit une seule fois.
import * as THREE from '/three.module.js';
import { merge } from '/rides.js';
const C = window.circuit(), { HALF, WALL } = C; let L = C.L;
const HP = Math.PI / 2, TAU = Math.PI * 2; let LAKE = 3.4; // hauteur du lac
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rng = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = smooth(0, 1, x - i), v = smooth(0, 1, z - j); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v) * 2 - 1; };
const fbm = (x, z) => noise(x, z) * 0.55 + noise(x * 2.1 + 7, z * 2.1) * 0.28 + noise(x * 4.3, z * 4.3 + 3) * 0.17;
const ridge = (x, z) => 1 - Math.abs(fbm(x, z)) * 2;
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), tube = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), ball = (r = 1, a = 10, b = 7) => new THREE.SphereGeometry(r, a, b);

// ---------- Relief ----------
const ROAD = [], CASTLE = [0, 0]; let MID, BT; // la route tous les 4 m, le château, le milieu du pont
function survey() {
  L = C.L; LAKE = C.lake[4]; ROAD.length = 0; CASTLE.splice(0, 2, ...C.castle);
  for (let s = 0; s < L; s += 4) { const p = C.pos(s); ROAD.push({ s, x: p.x, y: p.y, z: p.z, tun: s > C.tunnel[0] && s < C.tunnel[1], bri: s > C.bridge[0] - 2 && s < C.bridge[1] + 2 }); }
  MID = C.pos((C.bridge[0] + C.bridge[1]) / 2); BT = [Math.sin(MID.a), Math.cos(MID.a)];
}
// Point de route le plus proche : distance, place sur le circuit, hauteur de la route
function near(x, z, skipBridge = false) {
  let best = 1e12, bi = 0, w = 0, h = 0;
  for (let i = 0; i < ROAD.length; i++) { const p = ROAD[i], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < best && !(skipBridge && p.bri)) { best = d; bi = i; } if (!p.bri) { const k = 1 / ((d + 150) * (d + 150)); w += k; h += k * p.y; } }
  const a = ROAD[bi]; let out = { d: Math.sqrt(best), s: a.s, y: a.y };
  for (const o of [-1, 1]) {
    const b = ROAD[(bi + o + ROAD.length) % ROAD.length], ex = b.x - a.x, ez = b.z - a.z, t = clamp(((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez), 0, 1), d = Math.hypot(a.x + ex * t - x, a.z + ez * t - z);
    if (t > 0 && d <= out.d) out = { d, s: a.s + o * 4 * t, y: lerp(a.y, b.y, t) };
  }
  out.base = h / w; return out;
}
const lakeAt = (x, z) => Math.hypot((x - C.lake[0]) / C.lake[2], (z - C.lake[1]) / C.lake[3]);
const inVines = (x, z) => { const v = C.vines; return smooth(v[0], v[1], x) * smooth(v[3], v[2], x) * smooth(v[4], v[5], z) * smooth(v[7], v[6], z); };
function relief(x, z) {
  const n = near(x, z, true), { d, s } = n, wild = smooth(20, 100, d); let y = n.base;
  y += fbm(x / 62, z / 62) * 9 * wild + fbm(x / 17, z / 17) * 1.6 * smooth(16, 40, d);
  y += smooth(70, 400, d) * smooth(250, 40, z) * (60 + 130 * clamp(ridge(x / 210 + 3, z / 210), 0, 1)) * (1 - 0.72 * Math.exp(-(((x - 130) / 120) ** 2)) * smooth(-150, -260, z));
  y = lerp(y, 4.6 + fbm(x / 70, z / 70) * 1.4, smooth(222, 262, z)); // plaine du Rhône
  y = lerp(y, Math.max(y, 41 + fbm(x / 9, z / 9) * 2), smooth(48, 14, Math.hypot(x - CASTLE[0], z - CASTLE[1])));
  const v = inVines(x, z) * smooth(16, 24, d); if (v > 0) { const q = y / 3, f = Math.floor(q); y = lerp(y, (f + smooth(0.72, 1, q - f)) * 3, v); }
  const e = lakeAt(x, z); if (e < 1.35) y = Math.min(y, lerp(LAKE - 6.4, Math.max(y, LAKE + 0.5), smooth(0.72, 1.35, e)));
  const du = Math.abs((x - MID.x) * BT[0] + (z - MID.z) * BT[1]), dv = (x - MID.x) * -BT[1] + (z - MID.z) * BT[0];
  y -= 38 * smooth(21, 8, du) * smooth(-92, -60, dv) * smooth(74, 50, dv);
  // La montagne passe par-dessus le tunnel
  const [ta, tb] = C.tunnel, side = 28 * smooth(14, 32, d), cover = s > ta - side - 1 && s < tb + side + 1 ? smooth(ta - side, ta - side + 5, s) * smooth(tb + side, tb + side - 5, s) * smooth(74, 22, d) : 0;
  const tunnel = s > ta && s < tb, flat = tunnel ? 0 : 1 - smooth(16.5, 38, d);
  y = lerp(y, n.y - 0.55, flat);
  if (Math.hypot(x - MID.x, z - MID.z) < 62) { const b = near(x, z); if (b.s > C.bridge[0] - 3 && b.s < C.bridge[1] + 3) y = Math.min(y, lerp(b.y - 2.6, y, smooth(17, 26, b.d))); }
  if (cover > 0) y = Math.max(y, lerp(y, n.y + 17 + fbm(x / 20, z / 20) * 5, cover * (tunnel ? 1 : smooth(15, 24, d))));
  return { y, d, s, road: n.y };
}

const paint = (w, h, f, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; Object.assign(t, o); return t; };
const REP = { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping };

export function buildWorld() {
  survey(); const ICE = C.winter; // la vallée blanche : même Valais, sous la neige
  const scene = new THREE.Scene(), rand = rng(1815), HAZE = ICE ? '#dfe6f0' : '#cfdbe0', col = c => new THREE.Color(c), moving = [];
  scene.fog = new THREE.Fog(HAZE, 220, 2300);
  scene.add(new THREE.HemisphereLight(ICE ? '#dbe6fb' : '#e4eff8', ICE ? '#a9b2c4' : '#8f8262', ICE ? 1.55 : 1.75));
  const sun = new THREE.DirectionalLight(ICE ? '#ffd9b8' : '#ffe2b0', ICE ? 2.1 : 2.7); sun.position.set(-300, 330, 260); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -390, right: 390, top: 330, bottom: -330, near: 60, far: 1000 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.35; sun.shadow.radius = 2.5; scene.add(sun, sun.target);

  const small = [], lam = o => new THREE.MeshLambertMaterial(o), solid = lam({ vertexColors: true, side: THREE.DoubleSide });
  const speck = paint(256, 256, (g, w) => { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, w); for (let i = 0; i < 5200; i++) { const v = 200 + rand() * 55 | 0; g.fillStyle = `rgba(${v},${v},${v},.55)`; const r = 1 + rand() * 4; g.beginPath(); g.ellipse(rand() * w, rand() * w, r, r * 0.6, rand() * 3, 0, TAU); g.fill(); } for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(90,90,80,${rand() * 0.22})`; g.fillRect(rand() * w, rand() * w, 1.5, 3 + rand() * 4); } }, REP);

  // ----- Terrain, en morceaux pour n'afficher que ce qui est visible -----
  const X0 = -560, Z0 = -560, ST = 4, NX = 280, NZ = 258, W = NX + 1, H = new Float32Array(W * (NZ + 1)), D = new Float32Array(W * (NZ + 1)), S = new Float32Array(W * (NZ + 1)), RY = new Float32Array(W * (NZ + 1));
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const k = j * W + i, r = relief(X0 + i * ST, Z0 + j * ST); H[k] = r.y; D[k] = r.d; S[k] = r.s; RY[k] = r.road; }
  const hAt = (x, z) => { const u = clamp((x - X0) / ST, 0, NX - 0.001), v = clamp((z - Z0) / ST, 0, NZ - 0.001), i = Math.floor(u), j = Math.floor(v), k = j * W + i, a = u - i, b = v - j; return lerp(lerp(H[k], H[k + 1], a), lerp(H[k + W], H[k + W + 1], a), b); };
  const dAt = (x, z) => { const i = clamp(Math.round((x - X0) / ST), 0, NX), j = clamp(Math.round((z - Z0) / ST), 0, NZ), k = j * W + i; return { d: D[k], s: S[k] }; };
  const PAL = Object.fromEntries(Object.entries(ICE ? { grass: '#e9eef3', dry: '#dbe3ea', wood: '#c9d2d6', soil: '#d8d6cf', rock: '#9a9ea6', rock2: '#7d828c', snow: '#f6f9fc', field: '#e6ecf1', wheat: '#dfe6ea', shore: '#eef4f8' } : { grass: '#8c9f58', dry: '#b9a865', wood: '#7b7547', soil: '#b19f74', rock: '#92918b', rock2: '#77787a', snow: '#f3f6f8', field: '#a9b36a', wheat: '#d2bb77', shore: '#b5a988' }).map(([k, v]) => [k, col(v)]));
  const tint = new THREE.Color(), nrm = new THREE.Vector3();
  const NOR = new Float32Array(W * (NZ + 1) * 3), COL = new Float32Array(W * (NZ + 1) * 3);
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const k = j * W + i, x = X0 + i * ST, z = Z0 + j * ST, y = H[k], l = H[k - (i > 0)], r = H[k + (i < NX)], u = H[k - (j > 0 ? W : 0)], d = H[k + (j < NZ ? W : 0)];
    nrm.set(l - r, 2 * ST, u - d).normalize(); NOR.set([nrm.x, nrm.y, nrm.z], k * 3);
    const n = fbm(x / 26, z / 26), steep = 1 - nrm.y, v = inVines(x, z), place = C.place(S[k]);
    tint.copy(PAL.grass).lerp(PAL.dry, clamp(0.35 + n * 0.7 + y / 160, 0, 1));
    if (place === 'foret' || place === 'tunnel') tint.lerp(PAL.wood, 0.6 * smooth(12, 30, D[k]));
    if (v > 0) tint.lerp(PAL.soil, v * 0.8);
    if (z > 226) { const f = hash(Math.floor((x + z * 0.12) / 46), Math.floor(z / 62)); tint.lerp(f < 0.4 ? PAL.field : f < 0.7 ? PAL.wheat : PAL.grass, smooth(226, 250, z) * 0.85); }
    tint.lerp(PAL.rock, smooth(0.16, 0.36, steep + n * 0.05) * (1 - v * 0.6)); tint.lerp(PAL.rock2, smooth(0.4, 0.7, steep) * 0.7);
    if (lakeAt(x, z) < 1.2) tint.lerp(PAL.shore, smooth(LAKE + 3, LAKE, y));
    tint.lerp(PAL.snow, smooth(88, 95, y + n * 9) * smooth(0.62, 0.34, steep)); if (place === 'col') tint.lerp(PAL.snow, smooth(46, 12, D[k]) * 0.9);
    COL.set([tint.r, tint.g, tint.b], k * 3);
  }
  const ground = lam({ vertexColors: true, map: speck });
  for (let cj = 0; cj < NZ; cj += 43) for (let ci = 0; ci < NX; ci += 40) {
    const w = Math.min(40, NX - ci), h = Math.min(43, NZ - cj), pos = [], nor = [], c = [], uv = [], idx = [];
    for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) { const k = (cj + j) * W + ci + i, x = X0 + (ci + i) * ST, z = Z0 + (cj + j) * ST; pos.push(x, H[k], z); nor.push(NOR[k * 3], NOR[k * 3 + 1], NOR[k * 3 + 2]); c.push(COL[k * 3], COL[k * 3 + 1], COL[k * 3 + 2]); uv.push(x / 11, z / 11); }
    // Aux entrées du tunnel, on retire la paroi de terre qui boucherait la route.
    const hole = (...v) => { let lo = 1e9, hi = -1e9, dm = 0; for (const [i, j] of v) { const k = (cj + j) * W + ci + i; if (D[k] < 15.5) hi = Math.max(hi, H[k] - RY[k]); lo = Math.min(lo, Math.abs(S[k] - C.tunnel[0]), Math.abs(S[k] - C.tunnel[1])); dm = Math.max(dm, D[k]); } return hi > 0.2 && dm < 21 && lo < 9; };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = j * (w + 1) + i, b = a + 1, e = a + w + 1, f = e + 1; if (!hole([i, j], [i, j + 1], [i + 1, j])) idx.push(a, e, b); if (!hole([i + 1, j], [i, j + 1], [i + 1, j + 1])) idx.push(b, e, f); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, ground); m.receiveShadow = m.castShadow = true; scene.add(m);
  }

  // ----- Rubans le long de la route : une coupe [x, hauteur] étirée de s0 à s1 -----
  // Les rubans de même matière sont regroupés par tronçon de 150 m : beaucoup moins d'éléments à dessiner.
  const P = {}, Q = {}, bins = new Map();
  const pack = (g, material, s, cast) => {
    if (material.isMeshBasicMaterial) { const m = new THREE.Mesh(g, material); scene.add(m); return; }
    const n = g.attributes.position.count; if (!g.attributes.color) { const a = new Float32Array(n * 3), k = material.map ? { r: 1, g: 1, b: 1 } : material.color; for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
    const key = (material.map?.uuid || 'uni') + Math.floor(s / 150); if (!bins.has(key)) bins.set(key, { map: material.map, cast: false, list: [] }); const b = bins.get(key); b.list.push(g); b.cast ||= cast;
  };
  const unpack = () => { const mats = new Map(); for (const b of bins.values()) {
    const pos = [], nor = [], uv = [], co = [], idx = []; for (const g of b.list) { const base = pos.length / 3, A = g.attributes, push = (to, from) => { for (let i = 0; i < from.length; i++) to.push(from[i]); }; push(pos, A.position.array); push(nor, A.normal.array); push(uv, A.uv.array); push(co, A.color.array); for (const i of g.index.array) idx.push(i + base); }
    const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', co, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(idx);
    if (!mats.has(b.map)) mats.set(b.map, lam({ side: THREE.DoubleSide, vertexColors: true, map: b.map || null })); const m = new THREE.Mesh(g, mats.get(b.map)); m.receiveShadow = true; m.castShadow = b.cast; scene.add(m);
  } };
  function sweep(profile, s0, s1, material, { color, hard = false, v = 16, step = 2, cast = false, uAcross = true, flip = false } = {}) {
    const n = Math.max(1, Math.round((s1 - s0) / step)), CH = Math.max(1, Math.round(120 / step));
    for (let c0 = 0; c0 < n; c0 += CH) {
      const c1 = Math.min(n, c0 + CH), pos = [], uv = [], co = [], idx = [];
      for (let q = 0; q < profile.length - 1; q++) {
        const [xa, ya] = profile[q], [xb, yb] = profile[q + 1];
        for (let i = c0; i <= c1; i++) for (let twice = hard && i > c0 && i < c1 ? 0 : 1; twice < 2; twice++) {
          const s = s0 + (s1 - s0) * i / n, base = pos.length / 3; C.pos(s, xa, ya, P); C.pos(s, xb, yb, Q);
          pos.push(P.x, P.y, P.z, Q.x, Q.y, Q.z); uv.push(uAcross ? q / (profile.length - 1) : 0, s / v, uAcross ? (q + 1) / (profile.length - 1) : 1, s / v);
          if (color) { const k = hard ? color(i - (twice === 0 || i === c1 ? 1 : 0)) : color(s, q); tint.set(k); co.push(tint.r, tint.g, tint.b, tint.r, tint.g, tint.b); }
          if (i < c1 && twice === 1) flip ? idx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3) : idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
        }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); if (co.length) g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3)); g.setIndex(idx); g.computeVertexNormals();
      pack(g, material, s0 + (s1 - s0) * c0 / n, cast);
    }
  }
  const two = o => lam({ side: THREE.DoubleSide, ...o });
  const asphalt = paint(512, 1024, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 15000; i++) { const v = 150 + rand() * 105 | 0; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(rand() * w, rand() * h, 1 + rand() * 2.4, 1 + rand() * 2.4); }
    for (const x of [0.3, 0.7]) { const l = g.createLinearGradient((x - 0.09) * w, 0, (x + 0.09) * w, 0); l.addColorStop(0, 'rgba(60,60,66,0)'); l.addColorStop(0.5, 'rgba(60,60,66,.2)'); l.addColorStop(1, 'rgba(60,60,66,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h); }
  }, REP);
  // Couleur du sol selon le lieu, avec un passage progressif de l'un à l'autre
  const SURF = ICE ? { village: '#8e949d', vignes: '#959ba4', foret: '#a4acb6', col: '#ccd6df', tunnel: '#6b6c72', gorge: '#9aa1aa', alpage: '#a9b1bb', lac: '#a1a9b3', verger: '#969ca5' } : { village: '#7d8086', vignes: '#808186', foret: '#77767a', col: '#c3cdd6', tunnel: '#6b6c72', gorge: '#86837e', alpage: '#7d7d80', lac: '#7a7e85', verger: '#7f8084' }, blend = new THREE.Color(), mix2 = new THREE.Color();
  const surface = s => { blend.set(0); for (let o = -24; o <= 24; o += 12) blend.add(mix2.set(SURF[C.place(s + o)])); return blend.multiplyScalar(0.2); };
  sweep([[-HALF, 0.06], [HALF, 0.06]], 0, L, two({ map: asphalt, vertexColors: true }), { color: surface, flip: true });
  const line = (x, w, s0, s1, c, step) => sweep([[x - w / 2, 0.085], [x + w / 2, 0.085]], s0, s1, two({ color: c }), { step, flip: true });
  line(-HALF + 1.15, 0.28, 0, L, '#f4f2ea', 2); line(HALF - 1.15, 0.28, 0, L, '#f4f2ea', 2);
  { // Pointillés du milieu, en une seule pièce
    const pos = [], idx = []; for (let s = 4; s < L - 6; s += 11) for (let i = 0; i < 2; i++) { const b = pos.length / 3; for (const [ds, x] of [[0, -0.16], [0, 0.16], [2.5, -0.16], [2.5, 0.16]]) { C.pos(s + i * 2.5 + ds, x, 0.085, P); pos.push(P.x, P.y, P.z); } idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, two({ color: '#f4f2ea' })); m.receiveShadow = true; scene.add(m);
  }
  // Accotement et talus, qui cachent la jonction avec le terrain
  const VERGE = ICE ? { village: '#dfe5ea', vignes: '#e6ebf0', foret: '#e2e8ec', col: '#eef2f5', tunnel: '#8d9096', gorge: '#cfd6dc', alpage: '#edf1f5', lac: '#e6edf2', verger: '#e8edf1' } : { village: '#a8a08e', vignes: '#b3a27a', foret: '#8b8156', col: '#eef2f5', tunnel: '#6f6d6a', gorge: '#9b958a', alpage: '#93a05f', lac: '#a79f86', verger: '#95a35d' };
  for (const e of [-1, 1]) {
    const vergeM = two({ map: speck, vertexColors: true }), open = [[0, C.tunnel[0]], [C.tunnel[1], C.bridge[0]], [C.bridge[1], L]];
    sweep([[e * HALF, 0.05], [e * (WALL + 1.6), 0.04]], 0, L, vergeM, { color: s => VERGE[C.place(s)], flip: e > 0, v: 11 });
    for (const [a, b] of open) sweep([[e * (WALL + 1.6), 0.04], [e * (WALL + 6.5), -2.6]], a, b, vergeM, { color: s => VERGE[C.place(s)], flip: e > 0, v: 11 });
  }
  // Vibreurs rouge et blanc à l'intérieur et à la sortie des virages
  { const bend = s => { let m = 0; for (let o = -18; o <= 18; o += 6) m = Math.max(m, Math.abs(C.k(s + o))); return m > 0.0125; }; let a = null;
    for (let s = 0; s <= L; s += 2) { const on = s < L && bend(s) && !(s > C.tunnel[0] - 4 && s < C.bridge[1] + 4); if (on && a === null) a = s; if (!on && a !== null) { for (const e of [-1, 1]) sweep([[e * (HALF - 0.55), 0.07], [e * (HALF + 0.35), 0.2], [e * (HALF + 0.9), 0.05]], a, s, two({ vertexColors: true }), { hard: true, color: i => (i % 2 ? '#c2503f' : '#f4f1e8'), step: 2.4, flip: e > 0 }); a = null; } } }

  // ----- Bords de route, selon le lieu -----
  const stoneTex = paint(256, 256, (g, w) => { g.fillStyle = '#6f695e'; g.fillRect(0, 0, w, w); for (let y = 0; y < 8; y++) { let x = -(y % 2) * 20; while (x < w) { const l = 26 + rand() * 40, v = 150 + rand() * 60 | 0; g.fillStyle = `rgb(${v},${v - 8},${v - 24})`; g.beginPath(); g.roundRect(x + 2, y * 32 + 2, l - 4, 28, 7); g.fill(); x += l; } } }, REP);
  const instance = (parts, list, { mat = solid, cast = true, tints = null, cell = 230, far = 0 } = {}) => {
    // Regroupés par carrés de terrain : les groupes hors champ ne coûtent rien.
    const geo = parts.isBufferGeometry ? parts : merge(parts), cells = new Map(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), out = [];
    list.forEach(o => { const k = Math.floor(o.x / cell) + '|' + Math.floor(o.z / cell); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(o); });
    for (const group of cells.values()) {
      const im = new THREE.InstancedMesh(geo, mat, group.length); im.castShadow = cast; im.receiveShadow = true;
      group.forEach((o, i) => { im.setMatrixAt(i, m4.compose(new THREE.Vector3(o.x, o.y, o.z), q.setFromEuler(e.set(o.rx || 0, o.a || 0, o.rz || 0, 'YXZ')), new THREE.Vector3(o.w || o.k || 1, o.h || o.k || 1, o.w || o.k || 1))); if (tints) im.setColorAt(i, tint.set(tints[Math.floor(rand() * tints.length)]).offsetHSL((rand() - 0.5) * 0.02, 0, (rand() - 0.5) * 0.07)); });
      im.computeBoundingSphere(); scene.add(im); out.push(im); if (far) small.push({ m: im, c: im.boundingSphere.center, r: im.boundingSphere.radius + far });
    }
    return out;
  };
  const wallM = two({ map: stoneTex }), woodM = two({ color: '#8a6844' }), snowM = two({ color: '#f5f8fa' }), ZONE = ICE ? { vignes: 'snow', foret: 'wood', col: 'snow', gorge: 'stone', alpage: 'snow', lac: 'wood', verger: 'snow', village: 'block' } : { vignes: 'stone', foret: 'wood', col: 'snow', gorge: 'stone', alpage: 'wood', lac: 'stone', verger: 'wood', village: 'block' }, posts = [];
  for (const p of C.places) for (const e of [-1, 1]) {
    const kind = ZONE[p.name], a = p.from, b = p.to, x = e * WALL; if (!kind) continue;
    if (kind === 'stone') sweep([[x, 0], [x, 1.25], [x + e * 0.8, 1.25], [x + e * 0.8, -1.5]], a, b, wallM, { cast: true, uAcross: false, v: 5, flip: e < 0 });
    if (kind === 'snow') sweep([[x - e * 0.2, 0], [x + e * 0.2, 0.9], [x + e * 1.1, 1.35], [x + e * 2.2, 1], [x + e * 3.2, -0.6]], a, b, snowM, { cast: true, flip: e < 0 });
    if (kind === 'wood') { for (const y of [0.62, 1.22]) sweep([[x, y - 0.13], [x, y + 0.13], [x + e * 0.12, y + 0.13]], a, b, woodM, { cast: true, flip: e < 0 }); for (let s = a; s < b; s += 4) { const o = C.pos(s, x + e * 0.2); posts.push({ x: o.x, y: o.y, z: o.z, a: o.a }); } }
    if (kind === 'block') sweep([[x, 0], [x + e * 0.1, 1.05], [x + e * 0.7, 1.05], [x + e * 0.8, -0.6]], a, b, two({ vertexColors: true }), { cast: true, hard: true, step: 4, color: i => (i % 2 ? '#b8493a' : '#f1ede2'), flip: e < 0 });
  }
  instance([[box(0.3, 1.9, 0.3), '#73532f', 0, 0.6]], posts, { cast: false, far: 150 });

  // ----- Pont sur la gorge -----
  { const [a, b] = C.bridge; sweep([[-WALL - 1.6, 0.02], [-WALL - 1.6, -2.2], [WALL + 1.6, -2.2], [WALL + 1.6, 0.02]], a - 3, b + 3, wallM, { cast: true, uAcross: false, v: 6 });
    for (const f of [0.2, 0.8]) { const o = C.pos(lerp(a, b, f)), m = new THREE.Mesh(merge([[box(24, 44, 4), '#a39c8c', 0, -24], [box(26, 2, 5.5), '#8f8879', 0, -3]]), solid); m.position.set(o.x, o.y, o.z); m.rotation.y = o.a; m.castShadow = m.receiveShadow = true; scene.add(m); }
    const riverM = new THREE.MeshPhongMaterial({ color: '#8fc3cf', shininess: 90, specular: '#ffffff' }), river = new THREE.Mesh(new THREE.PlaneGeometry(15, 150).rotateX(-HP), riverM); river.position.set(MID.x, MID.y - 34, MID.z); river.rotation.y = Math.atan2(-BT[1], BT[0]); scene.add(river); }

  // ----- Tunnel -----
  { const [a, b] = C.tunnel, arch = Array.from({ length: 13 }, (_, i) => { const t = i / 12 * Math.PI; return [-Math.cos(t) * (WALL + 0.4), i === 0 || i === 12 ? 0 : 2.4 + Math.sin(t) * 6.6]; });
    const tubeM = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });
    sweep(arch, a - 0.5, b + 0.5, tubeM, { step: 2, color: (s, q) => { const lamp = Math.max(0, 1 - Math.abs((((s - a) % 14) + 14) % 14 - 7) / 7), day = Math.max(smooth(16, 0, s - a), smooth(16, 0, b - s)); return blend.set('#4b4642').lerp(mix2.set('#c79a5d'), lamp * (q > 3 && q < 8 ? 0.85 : 0.45)).lerp(mix2.set('#b9b4a8'), day * 0.6); } });
    const lamps = []; for (let s = a + 7; s < b; s += 14) for (const x of [-3.4, 3.4]) { const o = C.pos(s, x, 8.3); lamps.push({ x: o.x, y: o.y, z: o.z, a: o.a }); }
    instance([[box(1.1, 0.18, 2.6), '#fff1cf']], lamps, { mat: new THREE.MeshBasicMaterial({ vertexColors: true }), cast: false });
    for (const [s, back] of [[a, 1], [b, -1]]) {
      const sh = new THREE.Shape([[-34, -4], [34, -4], [34, 12], [22, 21], [-22, 21], [-34, 12]].map(q => new THREE.Vector2(...q))), hole = new THREE.Path(); hole.moveTo(-WALL - 0.4, -4); arch.forEach(([x, y]) => hole.lineTo(x, y)); hole.lineTo(WALL + 0.4, -4); hole.closePath(); sh.holes.push(hole);
      const g = new THREE.ExtrudeGeometry(sh, { depth: 9, bevelEnabled: false }), m = new THREE.Mesh(g, two({ map: stoneTex })), o = C.pos(s); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 7, uv.getY(i) / 7);
      m.position.set(o.x, o.y, o.z); m.rotation.y = o.a + (back > 0 ? 0 : Math.PI); m.castShadow = m.receiveShadow = true; scene.add(m);
      const rim = new THREE.Mesh(merge(arch.slice(1, -1).map(([x, y]) => [box(2.7, 1.7, 0.8), '#d8d0bd', x * 1.05, y + 0.4, -0.25, 0, 0, -Math.atan2(x / 169, Math.max(0.001, y - 2.4) / 43.5)])), solid); rim.position.copy(m.position); rim.rotation.y = m.rotation.y; rim.castShadow = true; scene.add(rim);
    } }

  // ----- Lac -----
  const ripple = paint(256, 256, (g, w) => { g.fillStyle = ICE ? '#cfe6f0' : '#5f9fb0'; g.fillRect(0, 0, w, w); for (let i = 0; i < (ICE ? 90 : 340); i++) { g.strokeStyle = `rgba(255,255,255,${rand() * 0.22})`; g.lineWidth = 1 + rand() * 1.6; g.beginPath(); const x = rand() * w, y = rand() * w, l = 10 + rand() * 26; g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 4, x + l, y); g.stroke(); } }, REP); ripple.repeat.set(9, 4);
  const lake = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-HP).scale(C.lake[2] * 1.286, 1, C.lake[3] * 1.32), new THREE.MeshPhongMaterial({ map: ripple, color: ICE ? '#f4fbff' : '#dcecee', shininess: 120, specular: '#fff4dc', transparent: true, opacity: 0.93 })); lake.position.set(C.lake[0], LAKE, C.lake[1]); lake.receiveShadow = true; scene.add(lake);
  if (!ICE) moving.push(t => { ripple.offset.set(t * 0.008, Math.sin(t * 0.2) * 0.02); });
  if (ICE) { const skaters = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(merge([[new THREE.CapsuleGeometry(0.5, 1, 3, 8), ['#c2503f', '#4b7fae', '#e2b13f', '#5a9a68'][i % 4], 0, 1.2], [ball(0.42), '#f0c9a6', 0, 2.5], [ball(0.44), ['#2e3a42', '#f1ede2', '#83709f'][i % 3], 0, 2.7, -0.06]]), solid); m.castShadow = true; scene.add(m); return m; }); moving.push(t => skaters.forEach((m, i) => { const a = t * (0.16 + (i % 5) * 0.03) + i * 0.9, r = 0.3 + (i % 4) * 0.15; m.position.set(C.lake[0] + Math.cos(a) * C.lake[2] * r, LAKE, C.lake[1] + Math.sin(a) * C.lake[3] * r); m.rotation.set(0, Math.atan2(-Math.sin(a) * C.lake[2], Math.cos(a) * C.lake[3]), Math.sin(t * 3 + i) * 0.16); })); }
  else [[-150, 112, 0.6], [-88, 122, 2.2]].forEach(([x, z, a], i) => { const m = new THREE.Mesh(merge([[ball(1), '#8a4a36', 0, 0.1, 0, 0, 0, 0, 1.5, 0.9, 4], [tube(0.1, 0.12, 9), '#7a5a38', 0, 4.6, 0.4], [new THREE.CylinderGeometry(0.05, 3.2, 7, 3, 1), '#f6f1e4', 0, 5.2, -1, 0, HP, 0, 0.9, 1, 0.08]]), solid); m.rotation.y = a; scene.add(m); moving.push(t => { m.position.set(x + Math.sin(t * 0.05 + i) * 6, LAKE, z + Math.cos(t * 0.04 + i) * 3); m.rotation.z = Math.sin(t * 0.9 + i) * 0.05; }); });

  // ----- Arbres -----
  const free = (x, z, min) => dAt(x, z).d > min && lakeAt(x, z) > 1.18 && Math.hypot(x - CASTLE[0], z - CASTLE[1]) > 30, inGorge = (x, z) => Math.abs((x - MID.x) * BT[0] + (z - MID.z) * BT[1]) < 24 && Math.abs((x - MID.x) * -BT[1] + (z - MID.z) * BT[0]) < 95;
  const larch = [], fir = [], round = [], bush = [], flat = (x, z) => Math.hypot(hAt(x + 3, z) - hAt(x - 3, z), hAt(x, z + 3) - hAt(x, z - 3)) / 6;
  for (let i = 0; i < 9000; i++) {
    const x = lerp(-470, 470, rand()), z = lerp(-450, 215, rand()), y = hAt(x, z), n = fbm(x / 70 + 9, z / 70); if (y > 104 + n * 14 || y < 9 || !free(x, z, 18.5) || inGorge(x, z) || inVines(x, z) > 0.1 || flat(x, z) > 0.95) continue;
    const { d, s } = dAt(x, z), pl = C.place(s), dense = pl === 'foret' ? 1 : pl === 'tunnel' ? 0.8 : pl === 'col' ? 0.28 : pl === 'gorge' ? 0.7 : 0.3; if (rand() > (d < 60 ? dense : 0.42) * (0.62 + n) || larch.length + fir.length > 1500) continue;
    const o = { x, y: y - 0.3, z, a: rand() * 6, k: 0.85 + rand() * 0.75 }; (rand() < (y > 45 ? 0.66 : 0.3) ? larch : fir).push(o);
  }
  const conifer = (w, h, c, tiers = 4) => [[tube(0.22, 0.42, 3, 6), '#6b4c34', 0, 1.2], ...Array.from({ length: tiers }, (_, i) => [cone(w * (1 - i / (tiers + 0.7)), h * 0.42, 8), c, 0, 2.6 + i * h * 0.19 + h * 0.12, 0, 0, i * 0.7])];
  instance(conifer(2.5, 10.5, '#ffffff', 4).map((p, i) => (i ? p : [p[0], '#9a7a58', ...p.slice(2)])), larch, { tints: ICE ? ['#dfe8ee', '#cfdce4', '#e9f0f4', '#c4d2d8'] : ['#d9a23e', '#cf9238', '#c9a84a', '#dcb257', '#b98a36'] });
  instance(conifer(2.7, 12, '#ffffff', 5).map((p, i) => (i ? p : [p[0], '#8a7a68', ...p.slice(2)])), fir, { tints: ICE ? ['#86a093', '#6f8d80', '#9db3a8', '#5f7f73'] : ['#4f6f4a', '#456646', '#5a7a4e', '#3f5f45'] });
  // Verger d'abricotiers et arbres du village
  const VER = C.span('verger'); for (let s = VER.from + 10; s < VER.to + 40; s += 8.5) for (const x of [-46, -37.5, -29, -20.5, 20.5, 29, 37.5]) { const o = C.pos(s, x); if (dAt(o.x, o.z).d > 18 && lakeAt(o.x, o.z) > 1.25) round.push({ x: o.x, y: hAt(o.x, o.z), z: o.z, k: 0.8 + rand() * 0.3, a: rand() * 6 }); }
  for (let i = 0; i < 120; i++) { const x = lerp(-330, 420, rand()), z = lerp(232, 330, rand()); if (free(x, z, 60)) round.push({ x, y: hAt(x, z), z, k: 1 + rand() * 0.7, a: rand() * 6 }); }
  const blob = new THREE.IcosahedronGeometry(1, 1);
  instance([[tube(0.25, 0.4, 2.6, 6), '#8a6a4a', 0, 1.2], [blob, '#ffffff', 0, 4, 0, 0, 0, 0, 2.3, 1.9, 2.2], [blob, '#f0f0e6', 1.1, 4.7, 0.5, 0, 0, 0, 1.4], [blob, '#f4f4ea', -1, 4.5, -0.6, 0, 0, 0, 1.5]], round, { tints: ICE ? ['#e6edf2', '#d6e0e7', '#f0f4f7'] : ['#a8ab4e', '#c79a45', '#8fa052', '#d08a44'] });
  for (let i = 0; i < 1500; i++) { const s = rand() * L, e = rand() < 0.5 ? -1 : 1, o = C.pos(s, e * (17 + rand() * rand() * 26)), pl = C.place(s); if (pl === 'col' || pl === 'tunnel' || !free(o.x, o.z, 16.5) || inGorge(o.x, o.z) || (pl === 'village' && rand() < 0.75)) continue; bush.push({ x: o.x, y: hAt(o.x, o.z), z: o.z, k: 0.4 + rand() * 0.75, h: 0.35 + rand() * 0.5, a: rand() * 6 }); }
  instance([[blob, '#ffffff', 0, 0.5], [new THREE.IcosahedronGeometry(1, 0), '#f2f2ea', 0.9, 0.35, 0.3, 0, 0, 0, 0.7]], bush, { tints: ICE ? ['#e4ebf0', '#d3dde4', '#b9c6c4', '#f2f6f9'] : ['#8a9a4c', '#b08f45', '#a5653f', '#73894a', '#c2a650'], cast: false, far: 190 });
  const rocks = []; for (let i = 0; i < 520; i++) { const x = lerp(-420, 420, rand()), z = lerp(-400, 200, rand()), y = hAt(x, z); if (free(x, z, 18) && (y > 60 || flat(x, z) > 0.5)) rocks.push({ x, y, z, k: 0.8 + rand() * 2.4, a: rand() * 6, rx: rand() }); }
  instance([[new THREE.DodecahedronGeometry(1), '#ffffff', 0, 0.2, 0, 0.4, 0.3, 0, 1.2, 0.8, 1]], rocks, { tints: ['#9a9993', '#86868a', '#a8a396'], cast: false, far: 330 });

  // ----- Vignes : des rangs de ceps sur les terrasses -----
  const vines = []; for (let x = C.vines[0]; x < C.vines[3]; x += 5.2) for (let z = C.vines[4]; z < C.vines[7]; z += 2.7) { const { d } = dAt(x, z); if (d > 19 && inVines(x, z) > 0.55 && hash(x, z) > 0.06) vines.push({ x: x + rand() * 0.3, y: hAt(x, z), z, k: 0.85 + rand() * 0.3 }); }
  instance([[tube(0.07, 0.1, 1.9, 4), '#6d5238', 0, 0.8], [new THREE.IcosahedronGeometry(1, 0), '#ffffff', 0, 1.3, -0.35, 0, 0.4, 0, 0.62, 0.8, 0.95], [new THREE.IcosahedronGeometry(1, 0), '#f2f1e4', 0.05, 1.2, 0.55, 0.3, 0, 0, 0.55, 0.62, 0.8]], vines, { tints: ICE ? ['#b9a78f', '#a5937c', '#e3e9ed', '#cfc6ba'] : ['#c9a63f', '#b7a344', '#97a046', '#c98c3c', '#a8743a'], cell: 140, far: 330 });

  // ----- Maisons -----
  const WD = ['#6b4529', '#7c5233', '#59381f'], roofed = (w, d, h, roof, y) => [...(ICE ? [-1, 1].map(e => [box(0.45, Math.hypot(w / 2 + 1, h) - 0.3, d + 1.7), '#f6f9fc', e * (w / 4 + 0.5), y + h / 2 + 0.36, 0, 0, 0, e * Math.atan2(w / 2 + 1, h)]) : []), [box(0.35, Math.hypot(w / 2 + 1, h) + 0.2, d + 2.2), roof, -(w / 4 + 0.35), y + h / 2, 0, 0, 0, -Math.atan2(w / 2 + 1, h)], [box(0.35, Math.hypot(w / 2 + 1, h) + 0.2, d + 2.2), roof, w / 4 + 0.35, y + h / 2, 0, 0, 0, Math.atan2(w / 2 + 1, h)]];
  const gable = (w, d, h, c, y) => { const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]); return [new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), c, 0, y]; };
  const win = (x, y, z, w = 1, h = 1.2, c = '#ffe2a0') => [[box(w + 0.35, h + 0.35, 0.16), '#f3ece0', x, y, z], [box(w, h, 0.22), c, x, y, z]];
  const chalet = (wood, roof, base = '#e6dfd0') => [[box(9, 3.6, 8), base, 0, 1.3], [box(9.5, 3.8, 8.5), wood, 0, 4.9], gable(9.5, 8.5, 3.6, wood, 6.8), ...roofed(9.5, 8.5, 3.6, roof, 6.9), [box(9.6, 0.25, 1.7), '#8a6240', 0, 3.4, 4.9], [box(9.6, 0.9, 0.14), '#8a6240', 0, 4.1, 5.7], [box(9.2, 0.35, 0.5), '#c2503f', 0, 4.7, 5.75], ...[-3, 0, 3].flatMap(x => win(x, 5.4, 4.3)), ...win(0, 8, 4.3, 0.9, 1), ...[-2.6, 2.6].flatMap(x => win(x, 1.7, 4.02)), [box(1.4, 2.4, 0.2), '#5a3b24', 0, 1.2, 4.05], [box(1, 2.6, 1), '#a59d90', 2.6, 9.6, -1.8], ...[-2.4, 2.4].flatMap(z => [[box(0.2, 1.3, 1.1), '#ffe2a0', 4.8, 5.3, z], [box(0.2, 1.3, 1.1), '#ffe2a0', -4.8, 5.3, z]])];
  const house = (c, roof) => [[box(8.5, 7.4, 8), c, 0, 3], gable(8.5, 8, 3.2, c, 6.7), ...roofed(8.5, 8, 3.2, roof, 6.8), ...[-2.6, 0, 2.6].flatMap(x => win(x, 5, 4.02)), ...[-2.6, 2.6].flatMap(x => win(x, 1.9, 4.02)), [box(1.5, 2.6, 0.2), '#6b4a30', 0, 1.2, 4.05], [box(1, 2.4, 1), '#a59d90', -2.2, 9.2, 1], ...[-2, 2].flatMap(z => [[box(0.2, 1.3, 1), '#ffe2a0', 4.28, 4.8, z], [box(0.2, 1.3, 1), '#ffe2a0', -4.28, 4.8, z]])];
  const SLATE = '#6d747b', homes = [[chalet(WD[0], SLATE), []], [chalet(WD[1], '#7d6a5c'), []], [house('#efe6d2', '#9a6a52'), []], [house('#e3cfae', SLATE), []], [house('#d9b9a0', '#8a5f4c'), []]];
  const put = (kind, s, x, k = 1, da = 0) => { const o = C.pos(s, x); homes[kind][1].push({ x: o.x, y: hAt(o.x, o.z) - 0.3, z: o.z, a: o.a + (x > 0 ? HP : -HP) + da, k }); };
  for (let i = 0; i < 17; i++) { const s = -96 + i * 14.5 + rand() * 2; if (!(s > -26 && s < 44)) put((i * 3) % 5, s, 25 + rand() * 3, 1 + rand() * 0.15); if (!(s > -26 && s < 44)) put((i * 2 + 1) % 5, s + 4, -25 - rand() * 3, 1 + rand() * 0.15); put((i * 3 + 2) % 5, s + 3, 45 + rand() * 8, 1.05, rand() * 0.3); if (s < 20) put((i + 3) % 5, s + 2, -43 - rand() * 5, 1, rand() * 0.3); }
  [['vignes', 0.36, 27], ['vignes', 0.75, 28], ['foret', 0.15, 26], ['foret', 0.7, -25], ['alpage', 0.35, 26], ['alpage', 0.72, 27], ['lac', 0.12, -25], ['lac', 0.62, 26], ['lac', 0.88, 27], ['verger', 0.55, 24]].forEach(([p, f, x], i) => put(i % 2, C.inside(p, f), x, 1.05));
  homes.forEach(([g, l]) => instance(g, l, { cell: 200 }));
  // Raccards : greniers en bois sur leurs pierres rondes
  const racc = [], raccard = [...[-2, 2].flatMap(x => [-2, 2].flatMap(z => [[tube(0.22, 0.34, 1.4, 6), '#8b7355', x, 0.6, z], [tube(0.85, 0.85, 0.22, 12), '#a8a49a', x, 1.4, z]])), [box(5.6, 3.6, 5.6), '#5d3b22', 0, 3.3], ...[0, 1, 2, 3].map(i => [box(5.9, 0.12, 5.9), '#46290f', 0, 2 + i * 0.85]), gable(5.6, 5.6, 2.1, '#5d3b22', 5.1), ...roofed(5.6, 5.6, 2.1, '#8d8f8c', 5.1), [box(1.2, 1.8, 0.2), '#3a2413', 0, 2.8, 2.85]];
  [['foret', 0.08, 24], ['foret', 0.32, 23], ['foret', 0.36, 27], ['foret', 0.5, -24], ['foret', 0.93, 24], ['col', 0.2, 24], ['col', 0.25, 29], ['alpage', 0.1, -24], ['alpage', 0.25, -28], ['alpage', 0.55, 24], ['lac', 0.4, -23], ['vignes', 0.55, -25]].forEach(([p, f, x]) => { const o = C.pos(C.inside(p, f), x); if (dAt(o.x, o.z).d > 18) racc.push({ x: o.x, y: hAt(o.x, o.z) - 0.4, z: o.z, a: o.a + rand() * 0.8 - 0.4 + HP, k: 1.1 }); });
  instance(raccard, racc);
  const group = (parts, x, y, z, a = 0, k = 1) => { const m = new THREE.Mesh(merge(parts), solid); m.position.set(x, y, z); m.rotation.y = a; m.scale.setScalar(k); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  { const o = C.pos(66, 33), y = hAt(o.x, o.z); // Église
    group([[box(9, 9, 17), '#f1eadb', 0, 3.8, -3], gable(9, 17, 5, '#f1eadb', 8.2), ...roofed(9, 17, 5, SLATE, 8.3).map(p => { const q = [...p]; q[4] = -3; return q; }), [box(5.6, 21, 5.6), '#f6f0e2', 0, 10, 8], [box(6.3, 0.6, 6.3), '#cfc5b0', 0, 20.6, 8], [cone(4.6, 13, 4), SLATE, 0, 27.2, 8, 0, Math.PI / 4], [box(0.25, 2.6, 0.25), '#d9b45a', 0, 34.8, 8], [box(1.5, 0.25, 0.25), '#d9b45a', 0, 35.2, 8], [tube(1.5, 1.5, 0.3, 20), '#fdfaf0', 0, 16.6, 10.9, HP], [box(0.18, 1.2, 0.1), '#333', 0, 17, 11.1], [box(0.9, 0.18, 0.1), '#333', 0.35, 16.6, 11.1], ...[-1, 1].map(s => [box(0.9, 2.4, 0.2), '#4a4038', s * 1.2, 19, 10.85]), [box(2.2, 3.6, 0.3), '#6b4a30', 0, 1.3, 10.9]].map(p => p), o.x, y, o.z, o.a - HP); }
  { const [x, z] = CASTLE, y = hAt(x, z) - 1; // Château sur son rocher
    const S1 = '#cdbf9f', S2 = '#bfb08f', cren = (r, y0, n, cx, cz) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [box(1, 1.3, 1), S2, cx + Math.sin(a) * r, y0, cz + Math.cos(a) * r, 0, a]; });
    group([[box(19, 9, 11), S1, 0, 4], gable(11, 19, 5, S1, 8.5), ...roofed(11, 19, 5, '#7f5f4c', 8.6), [tube(4, 4.5, 20, 16), S1, -13, 9, 2], ...cren(3.8, 19.6, 10, -13, 2), [tube(3, 3.4, 13, 14), S2, 13, 6, -5], [cone(3.9, 6, 14), '#7f5f4c', 13, 15.4, -5], [box(6, 24, 6), S2, 8, 11, 5], [cone(5, 8, 4), '#7f5f4c', 8, 27, 5, 0, Math.PI / 4], [box(34, 4, 1.4), S2, 0, 1, 11], ...Array.from({ length: 11 }, (_, i) => [box(1.4, 1.2, 1.4), S2, -16 + i * 3.2, 3.6, 11]), ...[-5, 0, 5].map(q => [box(1.1, 2.6, 0.3), '#4a4038', q, 5.4, 5.6]), [box(1.1, 2, 0.3), '#4a4038', 8, 15, 8.1]], x, y, z, 0.35); }

  // ----- Départ : arche, damier, tribunes, drapeaux -----
  { const o = C.pos(0), y = o.y; group([...[-1, 1].flatMap(s => [[box(1.8, 13, 1.8), '#7a5537', s * (WALL + 1.4), 6], [box(2.8, 1.6, 2.8), '#a59d90', s * (WALL + 1.4), 0.6], [box(1, 6, 1), '#7a5537', s * (WALL - 0.6), 10.4, 0, 0, 0, s * 0.7]]), [box(30, 0.8, 2.6), '#7a5537', 0, 12.8], [box(31, 0.5, 4), SLATE, 0, 13.6]], o.x, y, o.z, o.a);
    const sign = paint(1024, 160, (g, w, h) => { g.fillStyle = '#c2503f'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10); g.font = '600 118px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ICE ? 'LA VALLÉE BLANCHE' : 'GRAND PRIX DU VALAIS', w / 2, h / 2 + 8); });
    for (const f of [0, Math.PI]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(22, 3.4), new THREE.MeshBasicMaterial({ map: sign })); m.position.set(o.x, y + 10.6, o.z); m.rotation.y = o.a + f; m.translateZ(0.3); scene.add(m); }
    const chk = paint(256, 64, g => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#22262b' : '#f6f3ea'; g.fillRect(i * 16, j * 16, 16, 16); } }); sweep([[-HALF, 0.1], [HALF, 0.1]], -2, 2, two({ map: chk }), { v: 4, flip: true });
    const seats = [], fans = []; for (const e of [-1, 1]) for (const s0 of [-14, 14]) { const q = C.pos(s0, e * 22); seats.push({ x: q.x, y: q.y - 0.4, z: q.z, a: q.a + (e > 0 ? HP : -HP) }); for (let r = 0; r < 5; r++) for (let i = 0; i < 15; i++) if (rand() < 0.86) { const p = C.pos(s0 - 11 + i * 1.6, e * (18.8 + r * 1.75)); fans.push({ x: p.x, y: p.y + 0.55 + r * 1.05, z: p.z, a: p.a + (e > 0 ? HP : -HP), k: 0.9 + rand() * 0.2 }); } }
    instance([...[0, 1, 2, 3, 4].map(r => [box(25, 1.05 * (r + 1), 1.75), r % 2 ? '#b9b2a4' : '#a8a194', 0, 0.52 * (r + 1), 3.2 - r * 1.75]), [box(26, 0.3, 10.5), '#c2503f', 0, 10.2, -0.6, 0.08], ...[-12, 0, 12].map(x => [box(0.4, 10, 0.4), '#7a5537', x, 5, -5])], seats, { cell: 400 });
    // Spectateurs le long du tracé
    for (const [p, f, x] of [['vignes', 0.3, 16.5], ['vignes', 0.62, 17], ['foret', 0.86, 17], ['foret', 0.92, -17], ['col', 0.5, 17.5], ['col', 0.66, -17.5], ['alpage', 0.5, -17], ['lac', 0.72, 17], ['lac', 0.76, -17], ['verger', 0.8, 17]]) for (let i = 0; i < 16; i++) { const q = C.pos(C.inside(p, f) + (rand() - 0.5) * 26, x + Math.sign(x) * rand() * 2.6); fans.push({ x: q.x, y: Math.max(hAt(q.x, q.z), q.y - 1.6), z: q.z, a: q.a + (x > 0 ? HP : -HP), k: 0.95 + rand() * 0.2 }); }
    const jump = { value: 0 }, fanM = lam({ vertexColors: true }); fanM.onBeforeCompile = sh => { sh.uniforms.uT = jump; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.y += max(0., sin(uT * 7. + instanceMatrix[3][0] * 5.3 + instanceMatrix[3][2] * 3.1)) * .45;'); }; moving.push(t => { jump.value = t; });
    instance([[new THREE.CapsuleGeometry(0.42, 0.8, 3, 7), '#ffffff', 0, 0.9], [ball(0.34, 8, 6), '#c99a78', 0, 2.05], [box(0.2, 0.9, 0.2), '#f0f0f0', 0.5, 1.7, 0, 0, 0, -0.5], [box(0.2, 0.9, 0.2), '#f0f0f0', -0.5, 1.7, 0, 0, 0, 0.5]], fans, { mat: fanM, cast: false, tints: ['#c65b4e', '#d58a45', '#dfb757', '#86a673', '#4f938b', '#5587ab', '#83709f', '#f1efe8', '#c98f9d'], cell: 120, far: 230 });
    // Drapeau valaisan : moitié blanche, moitié rouge, treize étoiles
    const flag = paint(192, 192, (g, w) => { g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, w / 2, w); g.fillStyle = '#c8382f'; g.fillRect(w / 2, 0, w / 2, w); const st = (x, y) => { for (const [cl, c] of [[[0, 96], '#c8382f'], [[96, 192], '#f7f4ec']]) { g.save(); g.beginPath(); g.rect(cl[0], 0, 96, w); g.clip(); g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - HP, r = i % 2 ? 7 : 17; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); g.restore(); } }; [[96, 24], [96, 60], [96, 96], [96, 132], [96, 168], [52, 42], [52, 78], [52, 114], [52, 150], [140, 42], [140, 78], [140, 114], [140, 150]].forEach(q => st(...q)); });
    const cloth = new THREE.PlaneGeometry(4.4, 4.4, 8, 1).translate(2.2, 0, 0), wave = { value: 0 }, flagM = two({ map: flag }); flagM.onBeforeCompile = sh => { sh.uniforms.uT = wave; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.z += sin(uT * 4. + position.x * 1.7) * .11 * position.x;'); }; moving.push(t => { wave.value = t; });
    const poles = [], cloths = []; for (const s of [-34, -26, 28, 36, 44]) for (const e of [-1, 1]) { const q = C.pos(s, e * 16.2); poles.push({ x: q.x, y: q.y - 0.5, z: q.z }); cloths.push({ x: q.x, y: q.y + 8.6, z: q.z, a: q.a + HP }); }
    instance([[tube(0.12, 0.16, 11.5, 6), '#e8e4d8', 0, 5.7], [ball(0.28), '#d9b45a', 0, 11.6]], poles); instance(cloth, cloths, { mat: flagM, cast: false }); }
  // Lampadaires du village
  { const l = []; for (let s = -90; s < 130; s += 22) for (const e of [-1, 1]) { const q = C.pos(s, e * 15.4); l.push({ x: q.x, y: q.y - 0.4, z: q.z, a: q.a + (e > 0 ? Math.PI : 0) }); } instance([[tube(0.1, 0.16, 6, 6), '#3d4247', 0, 3], [box(1.6, 0.12, 0.12), '#3d4247', 0.75, 5.9], [ball(0.36), '#ffe6b0', 1.5, 5.6]], l, { far: 260 }); }
  // Panneaux à chevrons dans les virages serrés
  { const tex = paint(256, 96, (g, w, h) => { g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c2503f'; for (let i = 0; i < 4; i++) { g.beginPath(); const x = i * 64 + 6; g.moveTo(x, 8); g.lineTo(x + 26, 8); g.lineTo(x + 54, h / 2); g.lineTo(x + 26, h - 8); g.lineTo(x, h - 8); g.lineTo(x + 28, h / 2); g.fill(); } }), m = two({ map: tex }), left = [], right = [], legs = [];
    for (let s = 0; s < L; s += 9) { const k = C.k(s); if (Math.abs(k) < 1 / 58 || (s > C.tunnel[0] - 30 && s < C.bridge[1] + 5)) continue; const e = -Math.sign(k), q = C.pos(s, e * (WALL + 1.6)), a = q.a + (e > 0 ? -HP : HP); (k > 0 ? right : left).push({ x: q.x, y: q.y + 2.5, z: q.z, a: a }); legs.push({ x: q.x, y: q.y, z: q.z, a }); }
    const plane = new THREE.PlaneGeometry(4.6, 1.7), back = plane.clone(); const uv = back.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    if (right.length) instance(plane, right, { mat: m, cast: false }); if (left.length) instance(back, left, { mat: m, cast: false }); instance([[box(0.16, 3.4, 0.16), '#6b5a45', -1.7, 0.9], [box(0.16, 3.4, 0.16), '#6b5a45', 1.7, 0.9]], legs, { cast: false, far: 200 }); }
  // Croix du col et panneaux jaunes de randonnée
  { const o = C.pos(C.inside('col', 0.42), 21); group([[box(0.6, 9, 0.6), '#7a5537', 0, 4], [box(4.6, 0.6, 0.6), '#7a5537', 0, 6.4], [new THREE.DodecahedronGeometry(1.6), '#9a9993', 0, 0]], o.x, hAt(o.x, o.z), o.z, o.a + HP);
    const l = [['foret', 0.03, 16.6], ['col', 0.1, -17], ['alpage', 0.05, 16.8], ['lac', 0.05, 17], ['vignes', 0.02, -16.6]].map(([p, f, x]) => { const q = C.pos(C.inside(p, f), x); return { x: q.x, y: q.y - 0.8, z: q.z, a: q.a + 0.5 }; }); instance([[tube(0.1, 0.1, 4.2, 6), '#9a9da0', 0, 2], [box(2.6, 0.5, 0.1), '#eec33c', 0.9, 3.7, 0.1], [box(2.2, 0.5, 0.1), '#eec33c', -0.7, 3.1, 0.1, 0, 0.4]], l, { far: 160 }); }
  // Vaches d'Hérens au pré
  { const l = []; for (let i = 0; i < 26; i++) { const p = i % 2 ? 'alpage' : 'lac', q = C.pos(C.inside(p, rand()), (rand() < 0.5 ? -1 : 1) * (20 + rand() * 18)); if (free(q.x, q.z, 18) && !inGorge(q.x, q.z)) l.push({ x: q.x, y: hAt(q.x, q.z), z: q.z, a: rand() * 6, k: 0.95 }); } instance(cowParts(), l, { far: 260 }); }

  // ----- Télécabine : du village au col -----
  { const [A, B] = C.lift, ya = hAt(...A) + 11, yb = hAt(...B) + 12, n = 5, pts = Array.from({ length: n }, (_, i) => { const x = lerp(A[0], B[0], i / (n - 1)), z = lerp(A[1], B[1], i / (n - 1)); return new THREE.Vector3(x, Math.max(lerp(ya, yb, i / (n - 1)), hAt(x, z) + 24), z); }), dir = Math.atan2(B[0] - A[0], B[1] - A[1]);
    const sag = (i, f) => { const p = pts[i].clone().lerp(pts[i + 1], f); p.y -= Math.sin(f * Math.PI) * 6; return p; }, at = u => { const v = clamp(u, 0, 0.9999) * (n - 1), i = Math.floor(v); return sag(i, v - i); }, sx = Math.cos(dir) * 3, sz = -Math.sin(dir) * 3;
    pts.forEach(p => { const y = hAt(p.x, p.z), h = p.y - y; group([[tube(0.6, 1.1, h, 8), '#8d959b', 0, h / 2], [box(8, 0.7, 0.9), '#8d959b', 0, h + 0.3]], p.x, y, p.z, dir); });
    for (const e of [-1, 1]) { const g = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 90 }, (_, i) => { const p = at(i / 89); p.x += sx * e; p.z += sz * e; return p; })); scene.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#3d4247' }))); }
    const cab = merge([[box(2.6, 2.7, 2.6), '#c2503f', 0, -3.6], [box(2.7, 1.2, 2.7), '#2e3a42', 0, -3.2], [box(0.2, 2.4, 0.2), '#3d4247', 0, -1.1], [box(2.8, 0.25, 2.8), '#f1ede2', 0, -2.2]]);
    for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(cab, solid), e = i % 2 ? 1 : -1; scene.add(m); moving.push(t => { const u = ((t * 0.012 + i / 10) % 1), p = at(e > 0 ? u : 1 - u); m.position.set(p.x + sx * e, p.y, p.z + sz * e); m.rotation.y = dir; }); }
    group([[box(12, 8, 16), '#d9d2c4', 0, 3.6], [box(13.5, 0.8, 18), SLATE, 0, 8], [box(8, 4.5, 0.4), '#2e3a42', 0, 3.6, -8.1]], A[0], hAt(...A), A[1] + 2, dir); }

  // ----- Au loin : la chaîne, le Cervin, le ciel -----
  const peaks = (R, base, amp, seed, snow, c0, c1) => {
    const n = 210, m = 12, pos = [], co = [], idx = [], a0 = col(c0), a1 = col(c1), sn = col('#eef3f6');
    for (let i = 0; i <= n; i++) { const a = i / n * TAU, cx = Math.cos(a), cz = Math.sin(a), south = smooth(0.35, 0.95, cz), top = base + amp * (0.35 + 0.65 * clamp(ridge(cx * 2.6 + seed, cz * 2.6), 0, 1) + 0.25 * Math.abs(noise(a * 9 + seed, 1))) * (1 - south * 0.45) * (1 - 0.78 * Math.exp(-(((a - 4.9) / 0.27) ** 2)));
      for (let j = 0; j <= m; j++) { const f = j / m, y = -30 + (top + 30) * f, r = R + (m - j) * -20 + noise(i * 0.5 + seed, j * 0.6) * 24; pos.push(cx * r, y, cz * r - 40); tint.copy(a0).lerp(a1, f).lerp(sn, smooth(snow, snow + 60, y + noise(i * 0.9, j) * 45)); co.push(tint.r, tint.g, tint.b); if (i < n && j < m) { const k = i * (m + 1) + j; idx.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1); } } }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals(); scene.add(new THREE.Mesh(g, lam({ vertexColors: true, side: THREE.DoubleSide })));
  };
  ICE ? peaks(860, 90, 260, 7, 20, '#a9b4c0', '#c3ccd6') : peaks(860, 90, 260, 3, 190, '#6f7f63', '#8c8f8c'); ICE ? peaks(1180, 170, 380, 5, 90, '#9aa6b8', '#c0c9d6') : peaks(1180, 170, 380, 11, 260, '#7f8d8d', '#a3abb0');
  { // Le Cervin : quatre arêtes, faces raides, neige sur les replats
    const n = 64, g0 = new THREE.PlaneGeometry(760, 760, n, n).rotateX(-HP), p = g0.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); const u = (x * 0.82 + z * 0.57) / 330, v = (-x * 0.57 + z * 0.82) / 330, q = Math.pow(Math.pow(Math.abs(u), 1.15) + Math.pow(Math.abs(v), 1.15), 1 / 1.15), h = Math.pow(clamp(1 - q, 0, 1), 1.55), sh = Math.exp(-(((u - 0.2) / 0.09) ** 2) - (v / 0.16) ** 2) * 0.05; p.setXYZ(i, x - h * h * 46, (h + sh) * 610 + (h > 0 ? fbm(x / 60, z / 60) * 34 * (1 - h) + noise(x / 14, z / 14) * 8 * (1 - h * 0.6) : 0), z); }
    const g = g0.toNonIndexed(); g.computeVertexNormals(); const N = g.attributes.normal, q = g.attributes.position, co = []; const a = col('#7e8286'), b = col('#f4f7f9'), c = col('#6a6d72');
    for (let i = 0; i < q.count; i += 3) { const y = (q.getY(i) + q.getY(i + 1) + q.getY(i + 2)) / 3, up = N.getY(i); tint.copy(a).lerp(c, hash(i, 1) * 0.6).lerp(b, smooth(0.36, 0.58, up + hash(i, 2) * 0.14) * smooth(60, 170, y)); for (let j = 0; j < 3; j++) co.push(tint.r, tint.g, tint.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3)); const m = new THREE.Mesh(g, lam({ vertexColors: true })); m.position.set(150, 45, -900); m.scale.set(1.12, 0.8, 1.05); scene.add(m); }
  { const plain = new THREE.Mesh(new THREE.CircleGeometry(1300, 40).rotateX(-HP), lam({ color: ICE ? '#e3e9ee' : '#a3a56a' })); plain.position.y = 2.2; scene.add(plain); }
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1700, 32, 18), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: col(ICE ? '#6f93c4' : '#4f8fc0') }, b: { value: col(ICE ? '#b9c8e2' : '#a9cbdc') }, c: { value: col(ICE ? '#f6dcd2' : '#f1e6cf') }, s: { value: sun.position.clone().normalize() } }, vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 a, b, c, s; varying vec3 v; void main(){ float h = clamp(v.y, 0., 1.); vec3 k = mix(c, b, smoothstep(0., .2, h)); k = mix(k, a, smoothstep(.12, .75, h)); float d = max(dot(normalize(v), s), 0.); k += vec3(1., .85, .6) * (pow(d, 350.) * 1.4 + pow(d, 14.) * .22); gl_FragColor = vec4(k, 1.);\n#include <colorspace_fragment>\n}' })); sky.renderOrder = -1; scene.add(sky);
  { const puff = paint(256, 128, (g, w, h) => { for (let i = 0; i < 26; i++) { const x = w * (0.2 + rand() * 0.6), y = h * (0.45 + rand() * 0.22), r = 14 + rand() * 24, l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, 'rgba(255,253,247,.55)'); l.addColorStop(1, 'rgba(255,253,247,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h); } }), m = new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, fog: false, opacity: 0.9 });
    for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(m), a = lerp(-0.9, 3.9, rand()), r = 700 + rand() * 600, k = 260 + rand() * 320; s.position.set(Math.cos(a) * r, 330 + rand() * 260, Math.sin(a) * r); s.scale.set(k, k * 0.42, 1); scene.add(s); const y = s.position.y; moving.push(t => { const b = a + t * 0.0012; s.position.set(Math.cos(b) * r, y, Math.sin(b) * r); }); } }
  // Montgolfières
  [['#c2503f', 60, 150, -40], ['#dcaa56', -260, 170, -20], ['#5587ab', 330, 160, 60]].forEach(([c, x, y, z], i) => { const m = group([[new THREE.SphereGeometry(8, 20, 14), c], [new THREE.SphereGeometry(8.06, 20, 14, 0.3, 0.5), '#f1ede2'], [new THREE.SphereGeometry(8.06, 20, 14, 2.4, 0.5), '#f1ede2'], [new THREE.SphereGeometry(8.06, 20, 14, 4.5, 0.5), '#f1ede2'], [cone(6.2, 7, 20), c, 0, -7.6, 0, Math.PI], [box(2, 1.6, 2), '#8a6240', 0, -14], ...[-0.9, 0.9].flatMap(a => [-0.9, 0.9].map(b => [box(0.08, 3.4, 0.08), '#5a4632', a, -12, b]))], x, y, z); m.castShadow = false; moving.push(t => { m.position.set(x + Math.sin(t * 0.03 + i) * 30, y + Math.sin(t * 0.2 + i * 2) * 4, z + Math.cos(t * 0.025 + i) * 24); }); });

  unpack();
  // Les petits détails lointains ne sont pas dessinés
  const cull = (p, k = 1) => { for (const o of small) o.m.visible = (o.c.x - p.x) ** 2 + (o.c.z - p.z) ** 2 < o.r * o.r * k * k; };
  return { scene, hAt, cull, update: t => moving.forEach(f => f(t)) };
}

export const cowParts = () => { const B = '#4a3024', K = '#2f1e18', H = '#e8dcc0'; return [[box(1.9, 1.7, 3.2), B, 0, 2.1], [ball(1), B, 0, 2.2, 1.4, 0, 0, 0, 1.05, 1, 0.9], [ball(1), B, 0, 2.2, -1.4, 0, 0, 0, 1, 0.95, 0.8], [box(1.1, 1.1, 1.5), K, 0, 2.9, 2.6, 0.25], [box(0.85, 0.6, 0.5), '#8f7263', 0, 2.55, 3.4], [cone(0.16, 0.9, 6), H, -0.75, 3.7, 2.4, 0, 0, 0.8], [cone(0.16, 0.9, 6), H, 0.75, 3.7, 2.4, 0, 0, -0.8], ...[-0.65, 0.65].flatMap(x => [-1.2, 1.2].map(z => [box(0.45, 1.7, 0.45), K, x, 0.75, z])), [box(0.12, 1.4, 0.12), K, 0, 2, -1.95, 0.15], [ball(0.32), '#dcaa56', 0, 1.9, 2.3]]; };
