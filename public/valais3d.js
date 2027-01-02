// Le décor du circuit : relief, route, lieux et arrière-plan, éclairés comme une fin de journée d'octobre (ou un soir d'hiver).
// Tout est immobile et construit une seule fois. Les numéros [1] à [12] renvoient à la liste en tête de film.js.
import * as THREE from '/three.module.js';
import { merge } from '/rides.js';
import { U, textures, brew, pbr, plain, stuff, perlin, fbm, crest, rng, clamp, lerp, smooth } from '/film.js';
import { flora, leafMat, barkMat, portrait, boulder, earth, skyDome, ambience, water, motes } from '/nature.js';
const C = window.circuit(), { HALF, WALL } = C; let L = C.L;
const HP = Math.PI / 2, TAU = Math.PI * 2; let LAKE = 3.4; // hauteur du lac
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, z) => perlin(x + 0.37, z + 0.61); // [1] bruit de Perlin, partout où la nature n'est pas régulière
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
  y += fbm(x / 62, z / 62) * 9 * wild + fbm(x / 17, z / 17) * 1.7 * smooth(16, 40, d) + noise(x / 8, z / 8) * 0.55 * smooth(17, 34, d);
  // [1] Les versants : des crêtes de bruit empilées, qui se creusent en couloirs et en arêtes
  y += smooth(70, 400, d) * smooth(250, 40, z) * (34 + 215 * crest(x / 330 + 3, z / 330)) * (1 - 0.72 * Math.exp(-(((x - 130) / 120) ** 2)) * smooth(-150, -260, z)) * (1 - 0.72 * smooth(-250, -420, x) * smooth(-160, 10, z));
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

// Construction par étapes : chaque « yield » rend la main à l'écran
export function* buildWorld(renderer) {
  yield* brew(); survey(); const ICE = C.winter, KIT = textures(); yield; // la vallée blanche : même Valais, sous la neige
  const scene = new THREE.Scene(), rand = rng(1815), col = (c, k = 1) => new THREE.Color(c).multiplyScalar(k), moving = [], small = [], lods = [];
  // [5] Grand soleil et ciel bleu : on voit loin, les couleurs claquent. L'ambiance vient du ciel.
  const E = ICE ? { sun: [-0.62, 0.48, 0.58], sunC: ['#fff0dc', 4.2], L: ['#d4ecff', 0.95], P: ['#bcdcfa', 0.8], M: ['#8cc2f6', 0.85], Z: ['#2a78d8', 0.85], cl: ['#ffffff', 1.3], cs: ['#a6bde0', 0.66], a: ['#bcd8f4', 0.62], b: ['#ffe9cc', 0.7], air: [0.0005, 0.0045, 0, 0.9], lamp: 0.7 }
    : { sun: [-0.60, 0.50, 0.60], sunC: ['#fff0cf', 5.4], L: ['#cfe8ff', 1.1], P: ['#b4dafa', 0.95], M: ['#7cbcf8', 1.0], Z: ['#1f74e0', 1.0], cl: ['#ffffff', 1.55], cs: ['#a4bde2', 0.75], a: ['#b2d4f4', 0.66], b: ['#ffeaba', 0.75], air: [0.00044, 0.0048, 0, 0.9], lamp: 0.5 };
  const dress = () => { U.uSun.value.set(...E.sun).normalize(); for (const [k, v] of [['uSunC', E.sunC], ['uSkyL', E.L], ['uSkyP', E.P], ['uSkyM', E.M], ['uSkyZ', E.Z], ['uCloudL', E.cl], ['uCloudS', E.cs], ['uAirA', E.a], ['uAirB', E.b], ['uLamp', ['#ff9440', E.lamp]]]) U[k].value.copy(col(...v)); U.uAirP.value.set(...E.air); U.uNoise.value = KIT.noise; U.uFrost.value = ICE ? 1 : 0; U.uFill.value.setScalar(0.2); }; dress(); // uFill : sans ce réglage, la course gardait l'appoint de la dernière arène, ou du blanc pur
  // [6] Un soleil, deux cartes d'ombre : 4096 points pour la vallée entière, calculée une fois ; 1024 points autour du pilote, à chaque image
  const sun = new THREE.DirectionalLight(E.sunC[0], E.sunC[1]), sun2 = sun.clone(), dir = U.uSun.value; for (const l of [sun, sun2]) { l.castShadow = true; scene.add(l, l.target); l.shadow.autoUpdate = false; }
  sun.position.copy(dir).multiplyScalar(900).add(new THREE.Vector3(0, 40, -30)); sun.target.position.set(0, 40, -30); sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -470, right: 470, top: 215, bottom: -215, near: 120, far: 1700 }); sun.shadow.bias = -0.0007; sun.shadow.normalBias = 0.5; sun.shadow.camera.layers.set(2);
  sun2.shadow.mapSize.set(1024, 1024); Object.assign(sun2.shadow.camera, { left: -34, right: 34, top: 24, bottom: -24, near: 10, far: 260 }); sun2.shadow.bias = -0.0012; sun2.shadow.normalBias = 0.05; sun2.shadow.radius = 2.6; sun2.shadow.camera.layers.set(3);

  // [3] Les matières, toutes en rendu physique (PBR)
  const DS = { side: THREE.DoubleSide }, solid = stuff({}, { over: true, foot: 2.2, dark: 0.45 }), loose = stuff({}, { over: true }), many = stuff({}, { over: true }), inner = stuff({}, { foot: 1.2, dark: 0.6 });
  const roadM = pbr({ map: KIT.wear, vertexColors: true, ...DS }, { key: 'road', uniforms: { uAsph: { value: KIT.asphalt } }, pars: 'uniform sampler2D uAsph;', // [2][3] grain de l'asphalte, visible en lumière rasante, plus lisse là où passent les pneus
    color: 'vec3 as = texture2D(uAsph, vW.xz * .34).rgb, n1 = texture2D(uNoise, vW.xz * .017).rgb, n2 = texture2D(uNoise, vW.xz * .16).rgb; float worn = 1. - texture2D(map, vMapUv).r; diffuseColor.rgb *= (.78 + .66 * as.b) * (.86 + .34 * n1.r) * (.88 + .24 * n2.g); { float e = abs(vMapUv.x - .5) * 2.; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.74, .80, .90), uFrost * smoothstep(.0, .22, e - .80 + (n2.r - .5) * .62 + (n1.g - .5) * .5)); }', // en hiver, la neige mord sur les bords
    rough: 'roughnessFactor = clamp(.96 - worn * .34 - (n1.b - .4) * .16 + (as.b - .5) * .2, .5, 1.);', normal: 'tilt(normal, vec3(as.r - .5, 0., as.g - .5) * 1.5);' });
  const lineM = pbr({ vertexColors: true, roughness: 0.6, ...DS }, { key: 'line', color: 'float wr = texture2D(uNoise, vW.xz * .41).g; diffuseColor.rgb *= mix(.34, .92, smoothstep(.30, .47, wr));' });
  const snowy = ICE ? [-900, -899, 0] : [90, 97, 26], EARTH = { snow: snowy, stone: ICE ? '#8d8f98' : '#978b7c', soil: ICE ? '#a39a8c' : '#80694a' };
  const vergeM = earth({ ...EARTH, snow: ICE ? snowy : [9e3, 9.1e3, 0], rocky: 0.25, side: THREE.DoubleSide }), stoneO = { map: KIT.stone, normalMap: KIT.stoneN, normalScale: new THREE.Vector2(1.1, 1.1), vertexColors: true, roughness: 0.93, ...DS }, wallM = pbr(stoneO, { key: 'wall' }), plankM = stuff({}, { key: 'stuff' }), chalk = pbr({ vertexColors: true, roughness: 0.62, ...DS }, { key: 'chalk', color: 'vec3 sn = texture2D(uNoise, vW.xz * .23 + vW.y * .1).rgb; diffuseColor.rgb *= .84 + .2 * sn.g;', normal: 'normal = bumpy(normal, sn.g, .05);' });
  // [4] Tout ce qui doit assombrir le sol à son pied, et les lampes qui l'éclairent : peint à la fin dans une carte de la vallée
  const spots = [], lamps = [], mark = (x, z, r, a = 0.6) => spots.push([x, z, r, a]), light = (x, z, r, a = 0.8) => lamps.push([x, z, r, a]);

  // ----- Terrain, en morceaux pour n'afficher que ce qui est visible -----
  const X0 = -560, Z0 = -560, ST = 4, NX = 280, NZ = 258, W = NX + 1, H = new Float32Array(W * (NZ + 1)), D = new Float32Array(W * (NZ + 1)), S = new Float32Array(W * (NZ + 1)), RY = new Float32Array(W * (NZ + 1));
  for (let j = 0; j <= NZ; j++) { if (j % 40 === 39) yield; for (let i = 0; i <= NX; i++) { const k = j * W + i, r = relief(X0 + i * ST, Z0 + j * ST); H[k] = r.y; D[k] = r.d; S[k] = r.s; RY[k] = r.road; } }
  const hAt = (x, z) => { const u = clamp((x - X0) / ST, 0, NX - 0.001), v = clamp((z - Z0) / ST, 0, NZ - 0.001), i = Math.floor(u), j = Math.floor(v), k = j * W + i, a = u - i, b = v - j; return lerp(lerp(H[k], H[k + 1], a), lerp(H[k + W], H[k + W + 1], a), b); };
  const dAt = (x, z) => { const i = clamp(Math.round((x - X0) / ST), 0, NX), j = clamp(Math.round((z - Z0) / ST), 0, NZ), k = j * W + i; return { d: D[k], s: S[k] }; };
  const PAL = Object.fromEntries(Object.entries(ICE ? { grass: '#e9eef3', dry: '#dbe3ea', wood: '#c9d2d6', soil: '#d8d6cf', rock: '#9a9ea6', rock2: '#7d828c', snow: '#f6f9fc', field: '#e6ecf1', wheat: '#dfe6ea', shore: '#eef4f8' } : { grass: '#6f9440', dry: '#a99a48', wood: '#6f6636', soil: '#a78f62', rock: '#92918b', rock2: '#77787a', snow: '#f3f6f8', field: '#a9b36a', wheat: '#d2bb77', shore: '#b5a988' }).map(([k, v]) => [k, col(v)]));
  yield; const tint = new THREE.Color(), nrm = new THREE.Vector3();
  const NOR = new Float32Array(W * (NZ + 1) * 3), COL = new Float32Array(W * (NZ + 1) * 3), BIO = new Float32Array(W * (NZ + 1) * 2);
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const k = j * W + i, x = X0 + i * ST, z = Z0 + j * ST, y = H[k], l = H[k - (i > 0)], r = H[k + (i < NX)], u = H[k - (j > 0 ? W : 0)], d = H[k + (j < NZ ? W : 0)];
    nrm.set(l - r, 2 * ST, u - d).normalize(); NOR.set([nrm.x, nrm.y, nrm.z], k * 3);
    const n = fbm(x / 26, z / 26), steep = 1 - nrm.y, v = inVines(x, z), place = C.place(S[k]);
    tint.copy(PAL.grass).lerp(PAL.dry, clamp(0.35 + n * 0.7 + y / 160, 0, 1));
    if (place === 'foret' || place === 'tunnel') tint.lerp(PAL.wood, 0.6 * smooth(12, 30, D[k]));
    if (v > 0) tint.lerp(PAL.soil, v * 0.8);
    if (z > 226) { const f = hash(Math.floor((x + z * 0.12) / 46), Math.floor(z / 62)); tint.lerp(f < 0.4 ? PAL.field : f < 0.7 ? PAL.wheat : PAL.grass, smooth(226, 250, z) * 0.85); }
    if (lakeAt(x, z) < 1.2) tint.lerp(PAL.shore, smooth(LAKE + 3, LAKE, y));
    COL.set([tint.r, tint.g, tint.b], k * 3); BIO.set([place === 'col' ? smooth(46, 12, D[k]) * 0.95 : 0, v], k * 2);
  }
  const ground = earth({ ...EARTH, over: true }); ground.shadowSide = THREE.DoubleSide;
  for (let cj = 0; cj < NZ; cj += 43) for (let ci = 0; ci < NX; ci += 40) {
    const w = Math.min(40, NX - ci), h = Math.min(43, NZ - cj), pos = [], nor = [], c = [], bio = [], idx = [];
    for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) { const k = (cj + j) * W + ci + i, x = X0 + (ci + i) * ST, z = Z0 + (cj + j) * ST; pos.push(x, H[k], z); nor.push(NOR[k * 3], NOR[k * 3 + 1], NOR[k * 3 + 2]); c.push(COL[k * 3], COL[k * 3 + 1], COL[k * 3 + 2]); bio.push(BIO[k * 2], BIO[k * 2 + 1]); }
    // Aux entrées du tunnel, on retire la paroi de terre qui boucherait la route.
    const hole = (...v) => { let lo = 1e9, hi = -1e9, dm = 0; for (const [i, j] of v) { const k = (cj + j) * W + ci + i; if (D[k] < 15.5) hi = Math.max(hi, H[k] - RY[k]); lo = Math.min(lo, Math.abs(S[k] - C.tunnel[0]), Math.abs(S[k] - C.tunnel[1])); dm = Math.max(dm, D[k]); } return hi > 0.2 && dm < 21 && lo < 9; };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = j * (w + 1) + i, b = a + 1, e = a + w + 1, f = e + 1; if (!hole([i, j], [i, j + 1], [i + 1, j])) idx.push(a, e, b); if (!hole([i + 1, j], [i, j + 1], [i + 1, j + 1])) idx.push(b, e, f); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('bio', new THREE.Float32BufferAttribute(bio, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, ground); m.receiveShadow = m.castShadow = true; scene.add(m);
  }
  const tone = (x, z) => { const i = clamp(Math.round((x - X0) / ST), 0, NX), j = clamp(Math.round((z - Z0) / ST), 0, NZ), k = (j * W + i) * 3; return mix3.setRGB(COL[k], COL[k + 1], COL[k + 2]); }, mix3 = new THREE.Color();

  yield; let site = null; const waters = [];
  // ----- Rubans le long de la route : une coupe [x, hauteur] étirée de s0 à s1 -----
  // Tous les rubans d'une même matière ne font qu'une pièce : beaucoup moins d'éléments à dessiner.
  const P = {}, Q = {}, bins = new Map();
  const pack = (g, material, s, cast, tinted) => {
    const n = g.attributes.position.count; if (!g.attributes.color) { const a = new Float32Array(n * 3), k = col(tinted || '#ffffff'); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
    const key = material.uuid; if (!bins.has(key)) bins.set(key, { material, cast: false, list: [] }); const b = bins.get(key); b.list.push(g); b.cast ||= cast;
  };
  const unpack = () => { for (const b of bins.values()) {
    const pos = [], nor = [], uv = [], co = [], idx = []; for (const g of b.list) { const base = pos.length / 3, A = g.attributes, push = (to, from) => { for (let i = 0; i < from.length; i++) to.push(from[i]); }; push(pos, A.position.array); push(nor, A.normal.array); A.uv ? push(uv, A.uv.array) : uv.push(...new Array(A.position.count * 2).fill(0)); push(co, A.color.array); if (g.index) for (const i of g.index.array) idx.push(i + base); else for (let i = 0; i < A.position.count; i++) idx.push(i + base); }
    const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', co, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(idx);
    const m = new THREE.Mesh(g, b.material); m.receiveShadow = true; m.castShadow = b.cast; m.userData.road = true; scene.add(m);
  } };
  function sweep(profile, s0, s1, material, { color, tint: hue, hard = false, v = 16, step = 2, cast = false, uAcross = true, flip = false } = {}) {
    const n = Math.max(1, Math.round((s1 - s0) / step)), CH = Math.max(1, Math.round(120 / step));
    for (let c0 = 0; c0 < n; c0 += CH) {
      const c1 = Math.min(n, c0 + CH), pos = [], uv = [], co = [], idx = [];
      for (let q = 0; q < profile.length - 1; q++) {
        const [xa, ya] = profile[q], [xb, yb] = profile[q + 1];
        for (let i = c0; i <= c1; i++) for (let twice = hard && i > c0 && i < c1 ? 0 : 1; twice < 2; twice++) {
          const s = s0 + (s1 - s0) * i / n, base = pos.length / 3; C.pos(s, xa, ya, P); C.pos(s, xb, yb, Q);
          pos.push(P.x, P.y, P.z, Q.x, Q.y, Q.z); uv.push(uAcross ? q / (profile.length - 1) : 0, s / v, uAcross ? (q + 1) / (profile.length - 1) : 1, s / v);
          if (color) for (const x of [xa, xb]) { tint.set(hard ? color(i - (twice === 0 || i === c1 ? 1 : 0)) : color(s, q, x, x === xa ? P : Q)); co.push(tint.r, tint.g, tint.b); }
          if (i < c1 && twice === 1) flip ? idx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3) : idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
        }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); if (co.length) g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3)); g.setIndex(idx); g.computeVertexNormals();
      pack(g, material, s0 + (s1 - s0) * c0 / n, cast, hue);
    }
  }
  // Couleur du sol selon le lieu, avec un passage progressif de l'un à l'autre
  const SURF = ICE ? { village: '#8e949d', vignes: '#959ba4', foret: '#a4acb6', col: '#ccd6df', tunnel: '#6b6c72', gorge: '#9aa1aa', alpage: '#a9b1bb', lac: '#a1a9b3', verger: '#969ca5' } : { village: '#8a8b8f', vignes: '#8c8a88', foret: '#77767a', col: '#c3cdd6', tunnel: '#6b6c72', gorge: '#86837e', alpage: '#7d7d80', lac: '#7a7e85', verger: '#7f8084' }, blend = new THREE.Color(), mix2 = new THREE.Color();
  const surface = s => { blend.set(0); for (let o = -24; o <= 24; o += 12) blend.add(mix2.set(SURF[C.place(s + o)])); return blend.multiplyScalar(0.2); };
  sweep([[-HALF, 0.06], [HALF, 0.06]], 0, L, roadM, { color: surface, flip: true });
  const line = (x, w, s0, s1, c, step) => sweep([[x - w / 2, 0.085], [x + w / 2, 0.085]], s0, s1, lineM, { tint: c, step, flip: true });
  line(-HALF + 1.15, 0.28, 0, L, '#f4f2ea', 2); line(HALF - 1.15, 0.28, 0, L, '#f4f2ea', 2);
  { // Pointillés du milieu, en une seule pièce
    const pos = [], idx = []; for (let s = 4; s < L - 6; s += 11) for (let i = 0; i < 2; i++) { const b = pos.length / 3; for (const [ds, x] of [[0, -0.16], [0, 0.16], [2.5, -0.16], [2.5, 0.16]]) { C.pos(s + i * 2.5 + ds, x, 0.085, P); pos.push(P.x, P.y, P.z); } idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(pos.length).fill(0.9), 3)); const m = new THREE.Mesh(g, lineM); m.receiveShadow = true; scene.add(m);
  }
  // Accotement et talus, qui cachent la jonction avec le terrain
  const VERGE = ICE ? { village: '#dfe5ea', vignes: '#e6ebf0', foret: '#e2e8ec', col: '#eef2f5', tunnel: '#8d9096', gorge: '#cfd6dc', alpage: '#edf1f5', lac: '#e6edf2', verger: '#e8edf1' } : { village: '#a8a08e', vignes: '#b3a27a', foret: '#8b8156', col: '#eef2f5', tunnel: '#6f6d6a', gorge: '#9b958a', alpage: '#93a05f', lac: '#a79f86', verger: '#95a35d' };
  for (const e of [-1, 1]) {
    // Le gravier du bord se fond dans la couleur du terrain
    const open = [[0, C.tunnel[0]], [C.tunnel[1], C.bridge[0]], [C.bridge[1], L]], soft = (s, q, x, p) => { const k = smooth(WALL + 0.5, WALL + 5, Math.abs(x)); blend.set(VERGE[C.place(s)]).multiplyScalar(0.85); return k > 0 ? blend.lerp(tone(p.x, p.z), k) : blend; };
    sweep([[e * HALF, 0.05], [e * (WALL + 1.6), 0.04]], 0, L, vergeM, { color: soft, flip: e > 0, v: 11 });
    for (const [a, b] of open) sweep([[e * (WALL + 1.6), 0.04], [e * (WALL + 4), -0.95], [e * (WALL + 6.5), -2.6]], a, b, vergeM, { color: soft, flip: e > 0, v: 11 });
  }
  // Vibreurs rouge et blanc à l'intérieur et à la sortie des virages
  { const bend = s => { let m = 0; for (let o = -18; o <= 18; o += 6) m = Math.max(m, Math.abs(C.k(s + o))); return m > 0.0125; }; let a = null;
    for (let s = 0; s <= L; s += 2) { const on = s < L && bend(s) && !(s > C.tunnel[0] - 4 && s < C.bridge[1] + 4); if (on && a === null) a = s; if (!on && a !== null) { for (const e of [-1, 1]) sweep([[e * (HALF - 0.55), 0.07], [e * (HALF + 0.35), 0.2], [e * (HALF + 0.9), 0.05]], a, s, chalk, { hard: true, color: i => (i % 2 ? '#c2503f' : '#f4f1e8'), step: 2.4, flip: e > 0 }); a = null; } } }

  // ----- Bords de route, selon le lieu -----
  const instance = (parts, list, { mat = solid, cast = true, tints = null, cell = 420, far = 0, layer = 0 } = {}) => {
    // Regroupés par carrés de terrain : les groupes hors champ ne coûtent rien.
    const geo = parts.isBufferGeometry ? parts : merge(parts), cells = new Map(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), out = [];
    list.forEach(o => { const k = Math.floor(o.x / cell) + '|' + Math.floor(o.z / cell); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(o); });
    for (const group of cells.values()) {
      const im = new THREE.InstancedMesh(geo, mat, group.length); im.castShadow = cast; im.receiveShadow = true; im.layers.set(layer); // couche 1 : détails que le reflet du lac n'a pas besoin de montrer
      group.forEach((o, i) => { im.setMatrixAt(i, m4.compose(new THREE.Vector3(o.x, o.y, o.z), q.setFromEuler(e.set(o.rx || 0, o.a || 0, o.rz || 0, 'YXZ')), new THREE.Vector3(o.w || o.k || 1, o.h || o.k || 1, o.w || o.k || 1))); if (tints) im.setColorAt(i, tint.set(tints[Math.floor(rand() * tints.length)]).offsetHSL((rand() - 0.5) * 0.02, 0, (rand() - 0.5) * 0.07)); });
      im.computeBoundingSphere(); scene.add(im); out.push(im); if (far) small.push({ m: im, c: im.boundingSphere.center, r: im.boundingSphere.radius + far });
    }
    return out;
  };
  // [4] Au pied des arbres, des rochers et des maisons
  const forest = (list, kind, H, R, tints, cell = 80) => { // de près un arbre entier, de loin son portrait : même forme, même couleur
    const cells = new Map(), wide = new Map(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), far = portrait(renderer, kind, H, R), farM = leafMat({ map: far.map, leaf: 0.8, wind: 0, key: 'far', lod: '<=', alphaTest: 0.4 }); shots.push(far.rt);
    const into = (map, o, c) => { const k = Math.floor(o.x / c) + '|' + Math.floor(o.z / c); if (!map.has(k)) map.set(k, []); map.get(k).push(o); }, make = (g, m, n, cast) => { const im = new THREE.InstancedMesh(g, m, n); im.castShadow = cast; im.receiveShadow = true; return im; };
    list.forEach(o => { o.m = m4.compose(new THREE.Vector3(o.x, o.y, o.z), q.setFromEuler(e.set(0, o.a || 0, 0)), new THREE.Vector3(o.k, o.k * (0.9 + rand() * 0.25), o.k)).clone(); o.c = tint.set(tints[Math.floor(rand() * tints.length)]).offsetHSL((rand() - 0.5) * 0.02, 0, (rand() - 0.5) * 0.08).clone(); into(cells, o, cell); into(wide, o, 400); mark(o.x, o.z, R * 1.15 * (o.k || 1), 0.75); });
    for (const l of wide.values()) { const im = make(far.geo, farM, l.length, false); l.forEach((o, i) => { im.setMatrixAt(i, o.m); im.setColorAt(i, o.c); }); im.computeBoundingSphere(); scene.add(im); }
    for (const l of cells.values()) {
      const near = [make(kind.leaf, leaves, l.length, true), make(kind.wood, bark, l.length, true)];
      l.forEach((o, i) => { near[0].setMatrixAt(i, o.m); near[1].setMatrixAt(i, o.m); near[0].setColorAt(i, o.c); }); for (const im of near) { im.computeBoundingSphere(); scene.add(im); } lods.push({ near, c: near[0].boundingSphere.center, r: near[0].boundingSphere.radius });
    }
  }, shots = [], leaves = leafMat({ leaf: 1, lod: '>' }), bark = barkMat(), low = leafMat({ leaf: 0.9, wind: 0.12, key: 'low' }), FLORA = flora();
  const ZONE = ICE ? { vignes: 'snow', foret: 'wood', col: 'snow', gorge: 'stone', alpage: 'snow', lac: 'wood', verger: 'snow', village: 'block' } : { vignes: 'stone', foret: 'wood', col: 'snow', gorge: 'stone', alpage: 'wood', lac: 'stone', verger: 'wood', village: 'block' }, posts = [];
  for (const p of C.places) for (const e of [-1, 1]) {
    const kind = ZONE[p.name], a = p.from, b = p.to, x = e * WALL; if (!kind) continue;
    if (kind === 'stone') sweep([[x, 0], [x, 1.25], [x + e * 0.8, 1.25], [x + e * 0.8, -1.5]], a, b, wallM, { cast: true, uAcross: false, v: 5, flip: e < 0 });
    if (kind === 'snow') sweep([[x - e * 0.2, 0], [x + e * 0.2, 0.9], [x + e * 1.1, 1.35], [x + e * 2.2, 1], [x + e * 3.2, -0.6]], a, b, chalk, { tint: '#eef3fa', cast: true, flip: e < 0 });
    if (kind === 'wood') { for (const y of [0.62, 1.22]) sweep([[x, y - 0.13], [x, y + 0.13], [x + e * 0.12, y + 0.13]], a, b, plankM, { tint: '#7d5a38', cast: true, flip: e < 0 }); for (let s = a; s < b; s += 4) { const o = C.pos(s, x + e * 0.2); posts.push({ x: o.x, y: o.y, z: o.z, a: o.a }); } }
    if (kind === 'block') sweep([[x, 0], [x + e * 0.1, 1.05], [x + e * 0.7, 1.05], [x + e * 0.8, -0.6]], a, b, chalk, { cast: true, hard: true, step: 4, color: i => (i % 2 ? '#b8493a' : '#f1ede2'), flip: e < 0 });
  }
  instance([[box(0.3, 1.9, 0.3), '#73532f', 0, 0.6]], posts, { cast: false, far: 150 });

  yield; // ----- Pont sur la gorge -----
  { const [a, b] = C.bridge; sweep([[-WALL - 1.6, 0.02], [-WALL - 1.6, -2.2], [WALL + 1.6, -2.2], [WALL + 1.6, 0.02]], a - 3, b + 3, wallM, { cast: true, uAcross: false, v: 6 });
    for (const f of [0.2, 0.8]) { const o = C.pos(lerp(a, b, f)), m = new THREE.Mesh(merge([[box(24, 44, 4), '#a39c8c', 0, -24], [box(26, 2, 5.5), '#8f8879', 0, -3]]), solid); m.position.set(o.x, o.y, o.z); m.rotation.y = o.a; m.castShadow = m.receiveShadow = true; scene.add(m); }
    const river = water({ geo: new THREE.PlaneGeometry(15, 150).rotateX(-HP), x: MID.x, y: MID.y - 34, z: MID.z, bed: null, box: [0, 0, 1, 1], planar: false }); river.rotation.y = Math.atan2(-BT[1], BT[0]); scene.add(river); waters.push(river); }

  // ----- Tunnel -----
  { const [a, b] = C.tunnel, arch = Array.from({ length: 13 }, (_, i) => { const t = i / 12 * Math.PI; return [-Math.cos(t) * (WALL + 0.4), i === 0 || i === 12 ? 0 : 2.4 + Math.sin(t) * 6.6]; });
    // Béton éclairé par les lampes : la lumière chaude vient de la carte d'ambiance [4]
    sweep(arch, a - 0.5, b + 0.5, pbr({ vertexColors: true, roughness: 0.78, ...DS }, { key: 'tunnel', color: 'vec3 cn = texture2D(uNoise, vec2(vW.x + vW.z, vW.y * 1.3) * .06).rgb; diffuseColor.rgb *= .84 + .3 * (cn.r - .5) + .12 * (cn.b - .5);' }), { step: 2, tint: '#a59a8a' });
    const spotsT = []; for (let s = a + 7; s < b; s += 14) for (const x of [-3.4, 3.4]) { const o = C.pos(s, x, 8.3); spotsT.push({ x: o.x, y: o.y, z: o.z, a: o.a }); if (x > 0) { const c = C.pos(s); light(c.x, c.z, 15, 0.95); } }
    instance([[box(1.1, 0.18, 2.6), '#ffd9a0']], spotsT, { mat: plain({ vertexColors: true, color: new THREE.Color(7, 7, 7) }), cast: false });
    const portalM = pbr({ ...stoneO, vertexColors: false }, { key: 'wall', over: true });
    for (const [s, back] of [[a, 1], [b, -1]]) {
      const sh = new THREE.Shape([[-34, -4], [34, -4], [34, 12], [22, 21], [-22, 21], [-34, 12]].map(q => new THREE.Vector2(...q))), hole = new THREE.Path(); hole.moveTo(-WALL - 0.4, -4); arch.forEach(([x, y]) => hole.lineTo(x, y)); hole.lineTo(WALL + 0.4, -4); hole.closePath(); sh.holes.push(hole);
      const g = new THREE.ExtrudeGeometry(sh, { depth: 9, bevelEnabled: false }), m = new THREE.Mesh(g, portalM), o = C.pos(s); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 7, uv.getY(i) / 7);
      m.position.set(o.x, o.y, o.z); m.rotation.y = o.a + (back > 0 ? 0 : Math.PI); m.castShadow = m.receiveShadow = true; scene.add(m);
      const rim = new THREE.Mesh(merge(arch.slice(1, -1).map(([x, y]) => [box(2.7, 1.7, 0.8), '#d8d0bd', x * 1.05, y + 0.4, -0.25, 0, 0, -Math.atan2(x / 169, Math.max(0.001, y - 2.4) / 43.5)])), inner); rim.position.copy(m.position); rim.rotation.y = m.rotation.y; rim.castShadow = true; scene.add(rim);
    } }

  // ----- Lac : [7] miroir déformé par les vagues, écume au bord -----
  const bedT = new THREE.DataTexture(Uint16Array.from(H, v => THREE.DataUtils.toHalfFloat(v)), W, NZ + 1, THREE.RedFormat, THREE.HalfFloatType); Object.assign(bedT, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); bedT.needsUpdate = true; const BOX = [X0 - ST / 2, Z0 - ST / 2, 1 / (W * ST), 1 / ((NZ + 1) * ST)];
  const lake = water({ geo: new THREE.CircleGeometry(1, 64).rotateX(-HP).scale(C.lake[2] * 1.286, 1, C.lake[3] * 1.32), x: C.lake[0], y: LAKE, z: C.lake[1], bed: bedT, box: BOX, ice: ICE, ...(ICE ? { deep: '#2f5566', shallow: '#7fa9b8' } : {}) }); scene.add(lake); waters.forEach(r => { r.material.uniforms.uBed.value = bedT; r.material.uniforms.uBox.value.set(...BOX); });
  // [10] Nappes de brume au ras de l'eau, au loin
  if (!ICE) { const sheets = [], m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...U }, vertexShader: 'varying vec3 vP; varying vec2 vQ; void main(){ vQ = uv; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'uniform sampler2D uNoise; uniform float uT; uniform vec3 uSun, uSunC, uAirA, uAirB; varying vec3 vP; varying vec2 vQ; void main(){ vec3 v = vP - cameraPosition; float l = length(v), s = pow(max(dot(v / l, uSun), 0.), 5.); float n = texture2D(uNoise, vQ * vec2(1.1, .25) + vec2(uT * .004, vP.z * .01)).r; float e = smoothstep(0., .3, vQ.x) * smoothstep(1., .7, vQ.x) * pow(clamp(1. - vQ.y, 0., 1.), 1.6) * smoothstep(0., .06, vQ.y); gl_FragColor = vec4(mix(uAirA * 1.3, uAirB, .35 + s) + uSunC * s * .06, e * smoothstep(.34, .7, n) * .5 * smoothstep(25., 90., l)); }' }); for (let i = 0; i < 6; i++) { sheets.push(new THREE.PlaneGeometry(C.lake[2] * 1.5, 7.5).translate(C.lake[0] + (i % 3 - 1) * 14, LAKE + 3.4, C.lake[1] - C.lake[3] * 0.7 + i * C.lake[3] * 0.28).toNonIndexed()); } const g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['uv', 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(sheets.flatMap(s => [...s.attributes[k].array]), n)); const q = new THREE.Mesh(g, m); q.layers.set(1); q.renderOrder = 4; scene.add(q); }
  if (ICE) { const skaters = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(merge([[new THREE.CapsuleGeometry(0.5, 1, 3, 8), ['#c2503f', '#4b7fae', '#e2b13f', '#5a9a68'][i % 4], 0, 1.2], [ball(0.42), '#f0c9a6', 0, 2.5], [ball(0.44), ['#2e3a42', '#f1ede2', '#83709f'][i % 3], 0, 2.7, -0.06]]), loose); scene.add(m); return m; }); moving.push(t => skaters.forEach((m, i) => { const a = t * (0.16 + (i % 5) * 0.03) + i * 0.9, r = 0.3 + (i % 4) * 0.15; m.position.set(C.lake[0] + Math.cos(a) * C.lake[2] * r, LAKE, C.lake[1] + Math.sin(a) * C.lake[3] * r); m.rotation.set(0, Math.atan2(-Math.sin(a) * C.lake[2], Math.cos(a) * C.lake[3]), Math.sin(t * 3 + i) * 0.16); })); }
  else [[-150, 112, 0.6], [-88, 122, 2.2]].forEach(([x, z, a], i) => { const m = new THREE.Mesh(merge([[ball(1), '#8a4a36', 0, 0.1, 0, 0, 0, 0, 1.5, 0.9, 4], [tube(0.1, 0.12, 9), '#7a5a38', 0, 4.6, 0.4], [new THREE.CylinderGeometry(0.05, 3.2, 7, 3, 1), '#f6f1e4', 0, 5.2, -1, 0, HP, 0, 0.9, 1, 0.08]]), loose); m.rotation.y = a; scene.add(m); moving.push(t => { m.position.set(x + Math.sin(t * 0.05 + i) * 6, LAKE, z + Math.cos(t * 0.04 + i) * 3); m.rotation.z = Math.sin(t * 0.9 + i) * 0.05; }); });

  // ----- Arbres -----
  const free = (x, z, min) => dAt(x, z).d > min && lakeAt(x, z) > 1.18 && Math.hypot(x - CASTLE[0], z - CASTLE[1]) > 30, inGorge = (x, z) => Math.abs((x - MID.x) * BT[0] + (z - MID.z) * BT[1]) < 24 && Math.abs((x - MID.x) * -BT[1] + (z - MID.z) * BT[0]) < 95;
  const larch = [], fir = [], round = [], bush = [], flat = (x, z) => Math.hypot(hAt(x + 3, z) - hAt(x - 3, z), hAt(x, z + 3) - hAt(x, z - 3)) / 6;
  for (let i = 0; i < 9000; i++) {
    const x = lerp(-470, 470, rand()), z = lerp(-450, 215, rand()), y = hAt(x, z), n = fbm(x / 70 + 9, z / 70); if (y > 104 + n * 14 || y < 9 || !free(x, z, 18.5) || inGorge(x, z) || inVines(x, z) > 0.1 || flat(x, z) > 0.95 || (lakeAt(x, z) < 2.3 && rand() < 0.8)) continue; // on garde la vue sur le lac
    const { d, s } = dAt(x, z), pl = C.place(s), dense = pl === 'foret' ? 1 : pl === 'tunnel' ? 0.8 : pl === 'col' ? 0.28 : pl === 'gorge' ? 0.7 : 0.3; if (rand() > (d < 60 ? dense : 0.42) * (0.62 + n) || larch.length + fir.length > 1500) continue;
    const o = { x, y: y - 0.3, z, a: rand() * 6, k: 0.85 + rand() * 0.75 }; (rand() < (y > 45 ? 0.66 : 0.3) ? larch : fir).push(o);
  }
  // [8] Mélèzes d'or, pins et sapins : la lumière du soir traverse les branches
  forest(larch, FLORA.larch, 12.6, 3.5, ICE ? ['#b9b0a4', '#cfc9c2', '#a89a88', '#d9dde3'] : ['#d99a2c', '#cf8a26', '#c9a03a', '#dfae48', '#b97f2a']);
  forest(fir, FLORA.pin, 13.6, 3.9, ICE ? ['#7c958c', '#65807a', '#a9bcbd', '#c5d2d8', '#56736b'] : ['#54733c', '#4a6836', '#647f42', '#3f5d36', '#6f8440']);
  // Verger d'abricotiers et arbres du village
  const VER = C.span('verger'); for (let s = VER.from + 10; s < VER.to + 40; s += 8.5) for (const x of [-46, -37.5, -29, -20.5, 20.5, 29, 37.5]) { const o = C.pos(s, x); if (dAt(o.x, o.z).d > 18 && lakeAt(o.x, o.z) > 1.25) round.push({ x: o.x, y: hAt(o.x, o.z), z: o.z, k: 0.8 + rand() * 0.3, a: rand() * 6 }); }
  for (let i = 0; i < 120; i++) { const x = lerp(-330, 420, rand()), z = lerp(232, 330, rand()); if (free(x, z, 60)) round.push({ x, y: hAt(x, z), z, k: 1 + rand() * 0.7, a: rand() * 6 }); }
  const blob = new THREE.IcosahedronGeometry(1, 1);
  forest(round, FLORA.tree, 7.4, 3.6, ICE ? ['#cdd3da', '#b3a79a', '#dfe5ec'] : ['#a99a35', '#c98a2e', '#8c9640', '#cf7226', '#b85a24'], 100);
  for (let i = 0; i < 1500; i++) { const s = rand() * L, e = rand() < 0.5 ? -1 : 1, o = C.pos(s, e * (17 + rand() * rand() * 26)), pl = C.place(s); if (pl === 'col' || pl === 'tunnel' || !free(o.x, o.z, 16.5) || inGorge(o.x, o.z) || (pl === 'village' && rand() < 0.75)) continue; bush.push({ x: o.x, y: hAt(o.x, o.z), z: o.z, k: 0.4 + rand() * 0.75, h: 0.35 + rand() * 0.5, a: rand() * 6 }); }
  instance(FLORA.bush, bush, { mat: low, tints: ICE ? ['#c9cfd6', '#a5988a', '#b9c0c4', '#e2e7ec'] : ['#7d8a35', '#b0832f', '#a54f22', '#64762f', '#c29a38'], cast: true, far: 190, layer: 1 }); bush.forEach(o => mark(o.x, o.z, o.k * 1.5, 0.5));
  // Herbes hautes au bord de la route
  { const l = []; for (let i = 0; i < (ICE ? 5200 : 21000); i++) { const s = rand() * L, e = rand() < 0.5 ? -1 : 1, d = 14.1 + rand() * rand() * 25, pl = C.place(s); if (pl === 'tunnel' || (pl === 'col' && rand() < 0.93) || (pl === 'village' && rand() < 0.6) || (s > C.bridge[0] - 4 && s < C.bridge[1] + 4)) continue; const o = C.pos(s, e * d); if (fbm(o.x / 9, o.z / 9) < -0.22 + rand() * 0.2 || dAt(o.x, o.z).d < 12 || lakeAt(o.x, o.z) < 1.13) continue; const y = Math.max(hAt(o.x, o.z), o.y - (d < 14.2 ? 0 : (d - 14.2) * 0.53)); l.push({ x: o.x, y: y - 0.05, z: o.z, a: rand() * 6, w: 0.55 + rand() * 0.7, h: (ICE ? 0.6 : 0.55) + rand() * rand() * 1.1 }); } instance(FLORA.grass, l, { mat: low, tints: ICE ? ['#b79f73', '#cbb78f', '#a08a66'] : ['#a08f3e', '#b99a45', '#7f8a3a', '#c4a552', '#6f8038'], cast: false, cell: 62, far: 92, layer: 1 }); }
  const rocks = []; for (let i = 0; i < 520; i++) { const x = lerp(-420, 420, rand()), z = lerp(-400, 200, rand()), y = hAt(x, z); if (free(x, z, 18) && (y > 60 || flat(x, z) > 0.5)) { rocks.push({ x, y, z, k: 0.7 + rand() * rand() * 3.4, a: rand() * 6, rx: rand() * 0.6 }); mark(x, z, rocks.at(-1).k * 1.7, 0.7); } }
  // [1][2] Rochers sculptés, même roche que les falaises
  instance(boulder(3, 3.1), rocks, { mat: earth({ ...EARTH, scale: 0.55, all: 0.92, key: 'earth' }), cast: true, far: 230, cell: 150 });

  yield; // ----- Vignes : des rangs de ceps sur les terrasses -----
  const vines = []; for (let x = C.vines[0]; x < C.vines[3]; x += 5.2) for (let z = C.vines[4]; z < C.vines[7]; z += 2.7) { const { d } = dAt(x, z); if (d > 19 && inVines(x, z) > 0.55 && hash(x, z) > 0.06) vines.push({ x: x + rand() * 0.3, y: hAt(x, z), z, k: 0.85 + rand() * 0.3 }); } vines.forEach((o, i) => i % 2 && mark(o.x, o.z, 1.7, 0.45));
  instance(FLORA.vine, vines, { mat: low, tints: ICE ? ['#a08c72', '#8f7b63', '#c9c6c4', '#b5a894'] : ['#c99a2c', '#b39332', '#8b9038', '#c97c28', '#a85f28'], cell: 120, far: 240, layer: 1 });
  instance([[tube(0.06, 0.08, 2.1, 5), '#6d5238', 0, 0.9]], vines, { mat: many, cell: 120, far: 60, cast: false, layer: 1 });

  // ----- Maisons -----
  const WD = ['#6b4529', '#7c5233', '#59381f'], roofed = (w, d, h, roof, y) => [...(ICE ? [-1, 1].map(e => [box(0.45, Math.hypot(w / 2 + 1, h) - 0.3, d + 1.7), '#f6f9fc', e * (w / 4 + 0.5), y + h / 2 + 0.36, 0, 0, 0, e * Math.atan2(w / 2 + 1, h)]) : []), [box(0.35, Math.hypot(w / 2 + 1, h) + 0.2, d + 2.2), roof, -(w / 4 + 0.35), y + h / 2, 0, 0, 0, -Math.atan2(w / 2 + 1, h)], [box(0.35, Math.hypot(w / 2 + 1, h) + 0.2, d + 2.2), roof, w / 4 + 0.35, y + h / 2, 0, 0, 0, Math.atan2(w / 2 + 1, h)]];
  const gable = (w, d, h, c, y) => { const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]); return [new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), c, 0, y]; };
  const win = (x, y, z, w = 1, h = 1.2, c = '#ffe2a0') => [[box(w + 0.35, h + 0.35, 0.16), '#f3ece0', x, y, z], [box(w, h, 0.22), c, x, y, z]];
  const chalet = (wood, roof, base = '#e6dfd0') => [[box(9, 3.6, 8), base, 0, 1.3], [box(9.5, 3.8, 8.5), wood, 0, 4.9], gable(9.5, 8.5, 3.6, wood, 6.8), ...roofed(9.5, 8.5, 3.6, roof, 6.9), [box(9.6, 0.25, 1.7), '#8a6240', 0, 3.4, 4.9], [box(9.6, 0.9, 0.14), '#8a6240', 0, 4.1, 5.7], [box(9.2, 0.35, 0.5), '#c2503f', 0, 4.7, 5.75], ...[-3, 0, 3].flatMap(x => win(x, 5.4, 4.3)), ...win(0, 8, 4.3, 0.9, 1), ...[-2.6, 2.6].flatMap(x => win(x, 1.7, 4.02)), [box(1.4, 2.4, 0.2), '#5a3b24', 0, 1.2, 4.05], [box(1, 2.6, 1), '#a59d90', 2.6, 9.6, -1.8], ...[-2.4, 2.4].flatMap(z => [[box(0.2, 1.3, 1.1), '#ffe2a0', 4.8, 5.3, z], [box(0.2, 1.3, 1.1), '#ffe2a0', -4.8, 5.3, z]])];
  const house = (c, roof) => [[box(8.5, 7.4, 8), c, 0, 3], gable(8.5, 8, 3.2, c, 6.7), ...roofed(8.5, 8, 3.2, roof, 6.8), ...[-2.6, 0, 2.6].flatMap(x => win(x, 5, 4.02)), ...[-2.6, 2.6].flatMap(x => win(x, 1.9, 4.02)), [box(1.5, 2.6, 0.2), '#6b4a30', 0, 1.2, 4.05], [box(1, 2.4, 1), '#a59d90', -2.2, 9.2, 1], ...[-2, 2].flatMap(z => [[box(0.2, 1.3, 1), '#ffe2a0', 4.28, 4.8, z], [box(0.2, 1.3, 1), '#ffe2a0', -4.28, 4.8, z]])];
  const SLATE = '#6d747b', homes = [[chalet(WD[0], SLATE), []], [chalet(WD[1], '#7d6a5c'), []], [house('#efe6d2', '#9a6a52'), []], [house('#e3cfae', SLATE), []], [house('#d9b9a0', '#8a5f4c'), []]];
  const put = (kind, s, x, k = 1, da = 0) => { const o = C.pos(s, x), a = o.a + (x > 0 ? HP : -HP) + da; homes[kind][1].push({ x: o.x, y: hAt(o.x, o.z) - 0.3, z: o.z, a, k }); mark(o.x, o.z, 10.5 * k, 0.8); light(o.x + Math.sin(a) * 7, o.z + Math.cos(a) * 7, 8, 0.34); };
  for (let i = 0; i < 17; i++) { const s = -96 + i * 14.5 + rand() * 2; if (!(s > -26 && s < 44)) put((i * 3) % 5, s, 25 + rand() * 3, 1 + rand() * 0.15); if (!(s > -26 && s < 44)) put((i * 2 + 1) % 5, s + 4, -25 - rand() * 3, 1 + rand() * 0.15); put((i * 3 + 2) % 5, s + 3, 45 + rand() * 8, 1.05, rand() * 0.3); if (s < 20) put((i + 3) % 5, s + 2, -43 - rand() * 5, 1, rand() * 0.3); }
  [['vignes', 0.36, 27], ['vignes', 0.75, 28], ['foret', 0.15, 26], ['foret', 0.7, -25], ['alpage', 0.35, 26], ['alpage', 0.72, 27], ['lac', 0.12, -25], ['lac', 0.62, 26], ['lac', 0.88, 27], ['verger', 0.55, 24]].forEach(([p, f, x], i) => put(i % 2, C.inside(p, f), x, 1.05));
  homes.forEach(([g, l]) => instance(g, l, { cell: 480 }));
  // Raccards : greniers en bois sur leurs pierres rondes
  const racc = [], raccard = [...[-2, 2].flatMap(x => [-2, 2].flatMap(z => [[tube(0.22, 0.34, 1.4, 6), '#8b7355', x, 0.6, z], [tube(0.85, 0.85, 0.22, 12), '#a8a49a', x, 1.4, z]])), [box(5.6, 3.6, 5.6), '#5d3b22', 0, 3.3], ...[0, 1, 2, 3].map(i => [box(5.9, 0.12, 5.9), '#46290f', 0, 2 + i * 0.85]), gable(5.6, 5.6, 2.1, '#5d3b22', 5.1), ...roofed(5.6, 5.6, 2.1, '#8d8f8c', 5.1), [box(1.2, 1.8, 0.2), '#3a2413', 0, 2.8, 2.85]];
  [['foret', 0.08, 24], ['foret', 0.32, 23], ['foret', 0.36, 27], ['foret', 0.5, -24], ['foret', 0.93, 24], ['col', 0.2, 24], ['col', 0.25, 29], ['alpage', 0.1, -24], ['alpage', 0.25, -28], ['alpage', 0.55, 24], ['lac', 0.4, -23], ['vignes', 0.55, -25]].forEach(([p, f, x]) => { const o = C.pos(C.inside(p, f), x); if (dAt(o.x, o.z).d > 18) racc.push({ x: o.x, y: hAt(o.x, o.z) - 0.4, z: o.z, a: o.a + rand() * 0.8 - 0.4 + HP, k: 1.1 }); }); racc.forEach(o => mark(o.x, o.z, 6, 0.8));
  instance(raccard, racc);
  const group = (parts, x, y, z, a = 0, k = 1, mat = loose, still = true) => { const m = new THREE.Mesh(merge(parts), mat); m.position.set(x, y, z); m.rotation.y = a; m.scale.setScalar(k); if (still) { m.updateMatrix(); const q = m.geometry.applyMatrix4(m.matrix); pack(q, foot0, 0, true); return m; } m.castShadow = m.receiveShadow = true; scene.add(m); return m; }, foot0 = stuff({}, { over: true });
  { const o = C.pos(66, 33), y = hAt(o.x, o.z); // Église
    group([[box(9, 9, 17), '#f1eadb', 0, 3.8, -3], gable(9, 17, 5, '#f1eadb', 8.2), ...roofed(9, 17, 5, SLATE, 8.3).map(p => { const q = [...p]; q[4] = -3; return q; }), [box(5.6, 21, 5.6), '#f6f0e2', 0, 10, 8], [box(6.3, 0.6, 6.3), '#cfc5b0', 0, 20.6, 8], [cone(4.6, 13, 4), SLATE, 0, 27.2, 8, 0, Math.PI / 4], [box(0.25, 2.6, 0.25), '#d9b45a', 0, 34.8, 8], [box(1.5, 0.25, 0.25), '#d9b45a', 0, 35.2, 8], [tube(1.5, 1.5, 0.3, 20), '#fdfaf0', 0, 16.6, 10.9, HP], [box(0.18, 1.2, 0.1), '#333', 0, 17, 11.1], [box(0.9, 0.18, 0.1), '#333', 0.35, 16.6, 11.1], ...[-1, 1].map(s => [box(0.9, 2.4, 0.2), '#4a4038', s * 1.2, 19, 10.85]), [box(2.2, 3.6, 0.3), '#6b4a30', 0, 1.3, 10.9]].map(p => p), o.x, y, o.z, o.a - HP); }
  { const [x, z] = CASTLE, y = hAt(x, z) - 1; // Château sur son rocher
    const S1 = '#cdbf9f', S2 = '#bfb08f', cren = (r, y0, n, cx, cz) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [box(1, 1.3, 1), S2, cx + Math.sin(a) * r, y0, cz + Math.cos(a) * r, 0, a]; });
    group([[box(19, 9, 11), S1, 0, 4], gable(11, 19, 5, S1, 8.5), ...roofed(11, 19, 5, '#7f5f4c', 8.6), [tube(4, 4.5, 20, 16), S1, -13, 9, 2], ...cren(3.8, 19.6, 10, -13, 2), [tube(3, 3.4, 13, 14), S2, 13, 6, -5], [cone(3.9, 6, 14), '#7f5f4c', 13, 15.4, -5], [box(6, 24, 6), S2, 8, 11, 5], [cone(5, 8, 4), '#7f5f4c', 8, 27, 5, 0, Math.PI / 4], [box(34, 4, 1.4), S2, 0, 1, 11], ...Array.from({ length: 11 }, (_, i) => [box(1.4, 1.2, 1.4), S2, -16 + i * 3.2, 3.6, 11]), ...[-5, 0, 5].map(q => [box(1.1, 2.6, 0.3), '#4a4038', q, 5.4, 5.6]), [box(1.1, 2, 0.3), '#4a4038', 8, 15, 8.1]], x, y, z, 0.35); }

  // ----- Départ : arche, damier, tribunes, drapeaux -----
  { const o = C.pos(0), y = o.y; group([...[-1, 1].flatMap(s => [[box(1.8, 13, 1.8), '#7a5537', s * (WALL + 1.4), 6], [box(2.8, 1.6, 2.8), '#a59d90', s * (WALL + 1.4), 0.6], [box(1, 6, 1), '#7a5537', s * (WALL - 0.6), 10.4, 0, 0, 0, s * 0.7]]), [box(30, 0.8, 2.6), '#7a5537', 0, 12.8], [box(31, 0.5, 4), SLATE, 0, 13.6]], o.x, y, o.z, o.a);
    const sign = paint(1024, 160, (g, w, h) => { g.fillStyle = '#c2503f'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10); g.font = '600 118px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ICE ? 'LA VALLÉE BLANCHE' : 'GRAND PRIX DU VALAIS', w / 2, h / 2 + 8); });
    for (const f of [0, Math.PI]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(22, 3.4), plain({ map: sign, color: new THREE.Color(1.1, 1.1, 1.1) })); m.position.set(o.x, y + 10.6, o.z); m.rotation.y = o.a + f; m.translateZ(0.3); scene.add(m); }
    const chk = paint(256, 64, g => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#22262b' : '#f6f3ea'; g.fillRect(i * 16, j * 16, 16, 16); } }); sweep([[-HALF, 0.1], [HALF, 0.1]], -2, 2, pbr({ map: chk, vertexColors: true, roughness: 0.7, ...DS }, { key: 'chk' }), { v: 4, flip: true });
    const seats = [], fans = []; for (const e of [-1, 1]) for (const s0 of [-14, 14]) { const q = C.pos(s0, e * 22); seats.push({ x: q.x, y: q.y - 0.4, z: q.z, a: q.a + (e > 0 ? HP : -HP) }); mark(q.x, q.z, 15, 0.7); for (let r = 0; r < 5; r++) for (let i = 0; i < 15; i++) if (rand() < 0.86) { const p = C.pos(s0 - 11 + i * 1.6, e * (18.8 + r * 1.75)); fans.push({ x: p.x, y: p.y + 0.55 + r * 1.05, z: p.z, a: p.a + (e > 0 ? HP : -HP), k: 0.9 + rand() * 0.2 }); } }
    instance([...[0, 1, 2, 3, 4].map(r => [box(25, 1.05 * (r + 1), 1.75), r % 2 ? '#b9b2a4' : '#a8a194', 0, 0.52 * (r + 1), 3.2 - r * 1.75]), [box(26, 0.3, 10.5), '#c2503f', 0, 10.2, -0.6, 0.08], ...[-12, 0, 12].map(x => [box(0.4, 10, 0.4), '#7a5537', x, 5, -5])], seats, { cell: 400 });
    // Spectateurs le long du tracé
    for (const [p, f, x] of [['vignes', 0.3, 16.5], ['vignes', 0.62, 17], ['foret', 0.86, 17], ['foret', 0.92, -17], ['col', 0.5, 17.5], ['col', 0.66, -17.5], ['alpage', 0.5, -17], ['lac', 0.72, 17], ['lac', 0.76, -17], ['verger', 0.8, 17]]) for (let i = 0; i < 16; i++) { const q = C.pos(C.inside(p, f) + (rand() - 0.5) * 26, x + Math.sign(x) * rand() * 2.6); fans.push({ x: q.x, y: Math.max(hAt(q.x, q.z), q.y - 1.6), z: q.z, a: q.a + (x > 0 ? HP : -HP), k: 0.95 + rand() * 0.2 }); }
    const fanM = stuff({ side: THREE.FrontSide }, { key: 'fan', over: true, foot: 1, vert: 'transformed.y += max(0., sin(uT * 7. + instanceMatrix[3][0] * 5.3 + instanceMatrix[3][2] * 3.1)) * .45;' });
    instance([[new THREE.CapsuleGeometry(0.42, 0.8, 3, 9), '#ffffff', 0, 0.9], [ball(0.34, 10, 7), '#c99a78', 0, 2.05], [box(0.2, 0.9, 0.2), '#f0f0f0', 0.5, 1.7, 0, 0, 0, -0.5], [box(0.2, 0.9, 0.2), '#f0f0f0', -0.5, 1.7, 0, 0, 0, 0.5]], fans, { mat: fanM, cast: false, layer: 1, tints: ['#c65b4e', '#d58a45', '#dfb757', '#86a673', '#4f938b', '#5587ab', '#83709f', '#f1efe8', '#c98f9d'], cell: 120, far: 230 });
    // Drapeau valaisan : moitié blanche, moitié rouge, treize étoiles
    const flag = paint(192, 192, (g, w) => { g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, w / 2, w); g.fillStyle = '#c8382f'; g.fillRect(w / 2, 0, w / 2, w); const st = (x, y) => { for (const [cl, c] of [[[0, 96], '#c8382f'], [[96, 192], '#f7f4ec']]) { g.save(); g.beginPath(); g.rect(cl[0], 0, 96, w); g.clip(); g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - HP, r = i % 2 ? 7 : 17; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); g.restore(); } }; [[96, 24], [96, 60], [96, 96], [96, 132], [96, 168], [52, 42], [52, 78], [52, 114], [52, 150], [140, 42], [140, 78], [140, 114], [140, 150]].forEach(q => st(...q)); });
    const cloth = new THREE.PlaneGeometry(4.4, 4.4, 14, 4).translate(2.2, 0, 0), flagM = pbr({ map: flag, roughness: 0.7, ...DS }, { key: 'flag', over: true, vert: 'transformed.z += sin(uT * 4. + position.x * 1.7 + position.y * .4) * .11 * position.x;' });
    const poles = [], cloths = []; for (const s of [-34, -26, 28, 36, 44]) for (const e of [-1, 1]) { const q = C.pos(s, e * 16.2); poles.push({ x: q.x, y: q.y - 0.5, z: q.z }); cloths.push({ x: q.x, y: q.y + 8.6, z: q.z, a: q.a + HP }); }
    instance([[tube(0.12, 0.16, 11.5, 6), '#e8e4d8', 0, 5.7], [ball(0.28), '#d9b45a', 0, 11.6]], poles); instance(cloth, cloths, { mat: flagM, cast: false }); }
  // Lampadaires du village, déjà allumés
  { const l = []; for (let s = -90; s < 130; s += 22) for (const e of [-1, 1]) { const q = C.pos(s, e * 15.4), h = C.pos(s, e * 13.6); l.push({ x: q.x, y: q.y - 0.4, z: q.z, a: q.a + (e > 0 ? Math.PI : 0) }); light(h.x, h.z, 10, 0.85); mark(q.x, q.z, 1.1, 0.5); } instance([[tube(0.1, 0.16, 6, 10), '#3d4247', 0, 3], [box(1.6, 0.12, 0.12), '#3d4247', 0.75, 5.9], [ball(0.36, 14, 10), '#ffe6b0', 1.5, 5.6]], l, { far: 260 }); }
  // Panneaux à chevrons dans les virages serrés
  { const tex = paint(256, 96, (g, w, h) => { g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c2503f'; for (let i = 0; i < 4; i++) { g.beginPath(); const x = i * 64 + 6; g.moveTo(x, 8); g.lineTo(x + 26, 8); g.lineTo(x + 54, h / 2); g.lineTo(x + 26, h - 8); g.lineTo(x, h - 8); g.lineTo(x + 28, h / 2); g.fill(); } }), m = pbr({ map: tex, roughness: 0.45, ...DS }, { key: 'sign', over: true, glow: 'totalEmissiveRadiance += diffuseColor.rgb * .22;' }), left = [], right = [], legs = [];
    for (let s = 0; s < L; s += 9) { const k = C.k(s); if (Math.abs(k) < 1 / 58 || (s > C.tunnel[0] - 30 && s < C.bridge[1] + 5)) continue; const e = -Math.sign(k), q = C.pos(s, e * (WALL + 1.6)), a = q.a + (e > 0 ? -HP : HP); (k > 0 ? right : left).push({ x: q.x, y: q.y + 2.5, z: q.z, a: a }); legs.push({ x: q.x, y: q.y, z: q.z, a }); }
    const plane = new THREE.PlaneGeometry(4.6, 1.7), back = plane.clone(); const uv = back.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    if (right.length) instance(plane, right, { mat: m, cast: false }); if (left.length) instance(back, left, { mat: m, cast: false }); instance([[box(0.16, 3.4, 0.16), '#6b5a45', -1.7, 0.9], [box(0.16, 3.4, 0.16), '#6b5a45', 1.7, 0.9]], legs, { cast: false, far: 200 }); }
  // Croix du col et panneaux jaunes de randonnée
  { const o = C.pos(C.inside('col', 0.42), 21); group([[box(0.6, 9, 0.6), '#7a5537', 0, 4], [box(4.6, 0.6, 0.6), '#7a5537', 0, 6.4], [new THREE.DodecahedronGeometry(1.6), '#9a9993', 0, 0]], o.x, hAt(o.x, o.z), o.z, o.a + HP);
    const l = [['foret', 0.03, 16.6], ['col', 0.1, -17], ['alpage', 0.05, 16.8], ['lac', 0.05, 17], ['vignes', 0.02, -16.6]].map(([p, f, x]) => { const q = C.pos(C.inside(p, f), x); return { x: q.x, y: q.y - 0.8, z: q.z, a: q.a + 0.5 }; }); instance([[tube(0.1, 0.1, 4.2, 6), '#9a9da0', 0, 2], [box(2.6, 0.5, 0.1), '#eec33c', 0.9, 3.7, 0.1], [box(2.2, 0.5, 0.1), '#eec33c', -0.7, 3.1, 0.1, 0, 0.4]], l, { far: 160 }); }
  // Vaches d'Hérens au pré
  { const l = []; for (let i = 0; i < 26; i++) { const p = i % 2 ? 'alpage' : 'lac', q = C.pos(C.inside(p, rand()), (rand() < 0.5 ? -1 : 1) * (20 + rand() * 18)); if (free(q.x, q.z, 18) && !inGorge(q.x, q.z)) l.push({ x: q.x, y: hAt(q.x, q.z), z: q.z, a: rand() * 6, k: 0.95 }); } instance(cowParts(), l, { far: 260 }); }

  yield; // ----- Télécabine : du village au col -----
  { const [A, B] = C.lift, ya = hAt(...A) + 11, yb = hAt(...B) + 12, n = 5, pts = Array.from({ length: n }, (_, i) => { const x = lerp(A[0], B[0], i / (n - 1)), z = lerp(A[1], B[1], i / (n - 1)); return new THREE.Vector3(x, Math.max(lerp(ya, yb, i / (n - 1)), hAt(x, z) + 24), z); }), dir = Math.atan2(B[0] - A[0], B[1] - A[1]);
    const sag = (i, f) => { const p = pts[i].clone().lerp(pts[i + 1], f); p.y -= Math.sin(f * Math.PI) * 6; return p; }, at = u => { const v = clamp(u, 0, 0.9999) * (n - 1), i = Math.floor(v); return sag(i, v - i); }, sx = Math.cos(dir) * 3, sz = -Math.sin(dir) * 3;
    pts.forEach(p => { const y = hAt(p.x, p.z), h = p.y - y; group([[tube(0.6, 1.1, h, 8), '#8d959b', 0, h / 2], [box(8, 0.7, 0.9), '#8d959b', 0, h + 0.3]], p.x, y, p.z, dir); });
    for (const e of [-1, 1]) { const g = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 90 }, (_, i) => { const p = at(i / 89); p.x += sx * e; p.z += sz * e; return p; })); scene.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#2a2a30' }))); }
    const cab = merge([[box(2.6, 2.7, 2.6), '#c2503f', 0, -3.6], [box(2.7, 1.2, 2.7), '#2e3a42', 0, -3.2], [box(0.2, 2.4, 0.2), '#3d4247', 0, -1.1], [box(2.8, 0.25, 2.8), '#f1ede2', 0, -2.2]]);
    { const m = new THREE.InstancedMesh(cab, many, 10), m4 = new THREE.Matrix4().makeRotationY(dir); m.frustumCulled = false; m.receiveShadow = true; scene.add(m); moving.push(t => { for (let i = 0; i < 10; i++) { const e = i % 2 ? 1 : -1, u = ((t * 0.012 + i / 10) % 1), p = at(e > 0 ? u : 1 - u); m.setMatrixAt(i, m4.setPosition(p.x + sx * e, p.y, p.z + sz * e)); } m.instanceMatrix.needsUpdate = true; }); }
    group([[box(12, 8, 16), '#d9d2c4', 0, 3.6], [box(13.5, 0.8, 18), SLATE, 0, 8], [box(8, 4.5, 0.4), '#2e3a42', 0, 3.6, -8.1]], A[0], hAt(...A), A[1] + 2, dir); }

  // ----- Au loin : [1] deux chaînes de montagnes, le Cervin, la plaine et le ciel -----
  const peaks = (R, base, amp, seed, snow, c0, c1) => {
    const n = 384, m = 26, pos = [], co = [], idx = [], a0 = col(c0), a1 = col(c1);
    for (let i = 0; i <= n; i++) { const a = i / n * TAU, cx = Math.cos(a), cz = Math.sin(a), south = smooth(0.35, 0.95, cz), open = 1 - 0.78 * Math.exp(-(((a - 4.9) / 0.27) ** 2)), west = 1 - 0.55 * Math.exp(-(((a - 2.43) / 0.5) ** 2)), top = base + amp * (0.3 + 1.05 * crest(cx * 1.9 + seed, cz * 1.9)) * (1 - south * 0.45) * open * west; // une échancrure à l'ouest, là où le soleil se couche
      for (let j = 0; j <= m; j++) { const f = j / m, r = R + (m - j) * -11.2, c = crest(cx * r / 170 + seed, cz * r / 170, 4) - 0.45, y = -30 + (top + 30) * Math.pow(f, 0.9) + c * 95 * Math.sin(Math.min(1, f * 1.15) * Math.PI * 0.86); pos.push(cx * (r + noise(i * 0.31, j * 0.4 + seed) * 12), y, cz * (r + noise(i * 0.31, j * 0.4 + seed) * 12) - 40); tint.copy(a0).lerp(a1, clamp(f * 1.6 + c, 0, 1)); co.push(tint.r, tint.g, tint.b); if (i < n && j < m) { const k = i * (m + 1) + j; idx.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1); } } }
    const all = new THREE.BufferGeometry(), mat = earth({ ...EARTH, scale: 9, snow, noAO: true, side: THREE.DoubleSide }), P3 = new THREE.Float32BufferAttribute(pos, 3), C3 = new THREE.Float32BufferAttribute(co, 3); all.setAttribute('position', P3); all.setIndex(idx); all.computeVertexNormals();
    for (let k = 0, q = idx.length / 12; k < 12; k++) { const g = new THREE.BufferGeometry(), part = idx.slice(k * q, k * q + q), lo = part.reduce((a, b) => Math.min(a, b)), hi = part.reduce((a, b) => Math.max(a, b)) + 1; for (const [name, a] of [['position', P3], ['normal', all.attributes.normal], ['color', C3]]) g.setAttribute(name, new THREE.BufferAttribute(a.array.slice(lo * 3, hi * 3), 3)); g.setIndex(part.map(i => i - lo)); scene.add(new THREE.Mesh(g, mat)); } // douze quartiers : ceux qu'on ne regarde pas ne coûtent rien
  };
  if (ICE) { peaks(860, 90, 240, 7, [-20, 60, 70], '#76808c', '#9aa3ae'); peaks(1180, 170, 360, 5, [40, 130, 90], '#8d97a6', '#aab3c0'); } else { peaks(860, 90, 240, 3, [170, 250, 90], '#4d6338', '#7d7a50'); peaks(1180, 170, 360, 11, [210, 300, 120], '#6d705c', '#8d8878'); }
  { // Le Cervin : quatre arêtes tordues, faces ravinées, neige sur les replats
    const n = 136, g = new THREE.PlaneGeometry(760, 760, n, n).rotateX(-HP), p = g.attributes.position, co = new Float32Array(p.count * 3).fill(0.3);
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); const wx = x + fbm(x / 90 + 4, z / 90) * 26, wz = z + fbm(x / 90, z / 90 + 8) * 26, u = (wx * 0.82 + wz * 0.57) / 330, v = (-wx * 0.57 + wz * 0.82) / 330, q = Math.pow(Math.pow(Math.abs(u), 1.15) + Math.pow(Math.abs(v), 1.15), 1 / 1.15), h = Math.pow(clamp(1 - q, 0, 1), 1.55), sh = Math.exp(-(((u - 0.2) / 0.09) ** 2) - (v / 0.16) ** 2) * 0.05, rough = crest(x / 105 + 2, z / 105, 6) - 0.45; p.setXYZ(i, x - h * h * 46, (h + sh) * 610 + (h > 0 ? rough * 92 * Math.min(1, (1 - h) * 1.5 + 0.1) * Math.min(1, h * 7) : 0), z); }
    g.setAttribute('color', new THREE.BufferAttribute(co, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, earth({ ...EARTH, stone: ICE ? '#8a8790' : '#8f8078', scale: 8, snow: [105, 190, 70], all: 0.95, noAO: true })); m.position.set(150, 45, -900); m.scale.set(1.12, 0.8, 1.05); scene.add(m); }
  { const g = new THREE.CircleGeometry(1300, 60).rotateX(-HP), c = col(ICE ? '#dfe6ee' : '#a39a4e'), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) a.set([c.r, c.g, c.b], i); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); const f = new THREE.Mesh(g, earth({ ...EARTH, scale: 3, noAO: true })); f.position.y = 2.2; scene.add(f); }
  yield; const dome = skyDome(); scene.add(dome); ambience(renderer, scene, ICE ? '#9aa3b8' : '#6b5a3c');
  const air = motes(ICE); scene.add(air); // [9] pollen, feuilles mortes ou flocons autour de la caméra
  // Montgolfières
  [['#c2503f', 60, 150, -40], ['#dcaa56', -260, 170, -20], ['#5587ab', 330, 160, 60]].forEach(([c, x, y, z], i) => { const m = group([[new THREE.SphereGeometry(8, 40, 28), c], [new THREE.SphereGeometry(8.06, 24, 28, 0.3, 0.5), '#f1ede2'], [new THREE.SphereGeometry(8.06, 24, 28, 2.4, 0.5), '#f1ede2'], [new THREE.SphereGeometry(8.06, 24, 28, 4.5, 0.5), '#f1ede2'], [cone(6.2, 7, 20), c, 0, -7.6, 0, Math.PI], [box(2, 1.6, 2), '#8a6240', 0, -14], ...[-0.9, 0.9].flatMap(a => [-0.9, 0.9].map(b => [box(0.08, 3.4, 0.08), '#5a4632', a, -12, b]))], x, y, z, 0, 1, loose, false); m.castShadow = false; moving.push(t => { m.position.set(x + Math.sin(t * 0.03 + i) * 30, y + Math.sin(t * 0.2 + i * 2) * 4, z + Math.cos(t * 0.025 + i) * 24); }); });

  unpack();
  yield; // ----- [4] Carte d'ambiance de la vallée : creux du terrain, pied des objets, murets, lampes, tunnel -----
  { const cw = 2048, ch = Math.round(cw * (NZ * ST) / (NX * ST)), c = document.createElement('canvas'), g = c.getContext('2d'), kx = cw / (NX * ST); c.width = cw; c.height = ch;
    const sm = document.createElement('canvas'), sg = sm.getContext('2d'), im = sg.createImageData(W, NZ + 1); sm.width = W; sm.height = NZ + 1; const h = (i, j) => H[clamp(j, 0, NZ) * W + clamp(i, 0, NX)];
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const o = h(i, j); let s = 0; for (const [a, b, r] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [3, 0, 3], [-3, 0, 3], [0, 3, 3], [0, -3, 3], [2, 2, 2.8], [-2, 2, 2.8], [2, -2, 2.8], [-2, -2, 2.8], [6, 0, 6], [-6, 0, 6], [0, 6, 6], [0, -6, 6]]) s += clamp((h(i + a, j + b) - o) / (r * ST), 0, 1.2); im.data.set([255 * clamp(1.03 - s / 16 * 1.7, 0.25, 1), 0, 0, 255], (j * W + i) * 4); }
    sg.putImageData(im, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(sm, 0, 0, cw, ch);
    const dab = (rgb, a) => { const b = document.createElement('canvas'), q = b.getContext('2d'); b.width = b.height = 64; const l = q.createRadialGradient(32, 32, 0, 32, 32, 32); l.addColorStop(0, `rgba(${rgb},${a})`); l.addColorStop(0.45, `rgba(${rgb},${a * 0.62})`); l.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = l; q.fillRect(0, 0, 64, 64); return b; }, dark = dab('0,255,255', 1), glow = dab('0,255,0', 1), stamp = (b, x, z, r, a) => { g.globalAlpha = a; g.drawImage(b, (x - X0 - r) * kx, (z - Z0 - r) * kx, 2 * r * kx, 2 * r * kx); };
    g.globalCompositeOperation = 'multiply'; for (const [x, z, r, a] of spots) stamp(dark, x, z, r, a); g.globalAlpha = 1;
    const trace = (x, from, to, w, style) => { g.lineWidth = w * kx; g.strokeStyle = style; g.lineJoin = 'round'; g.beginPath(); for (let s = from; s <= to; s += 3) { C.pos(s, x, 0, P); g.lineTo((P.x - X0) * kx, (P.z - Z0) * kx); } g.stroke(); };
    for (const x of [-WALL, WALL]) for (const w of [3.4, 2.2, 1.2]) trace(x, 0, L, w, 'rgba(0,255,255,.20)'); const [ta, tb] = C.tunnel; for (const [i, w] of [30, 28, 27].entries()) trace(0, ta + 1 + i * 6, tb - 1 - i * 6, w, 'rgba(0,255,255,.52)');
    g.globalCompositeOperation = 'lighter'; trace(0, ta, tb, 30, 'rgb(0,0,255)'); for (const [x, z, r, a] of lamps) stamp(glow, x, z, r, a); g.globalAlpha = 1;
    site = new THREE.CanvasTexture(c); Object.assign(site, { flipY: false, anisotropy: 4 }); }
  const wear = () => { dress(); U.uAO.value = site; U.uAOB.value.set(X0, Z0, 1 / (NX * ST), 1 / (NZ * ST)); }; wear(); // réglages partagés : remis en place à chaque course

  yield; sun.layers.enableAll(); sun2.layers.enableAll(); scene.traverse(o => { if (o.isMesh && o.castShadow) o.layers.enable(2); if (o.isMesh && o.layers.isEnabled(0) && !o.userData.road) o.layers.enable(4); }); // couche 2 : ombre du décor ; couche 4 : ce que le lac reflète
  // Les petits détails lointains ne sont pas dessinés ; au loin, les arbres deviennent des portraits
  const cull = (p, k = 1) => { for (const o of small) o.m.visible = (o.c.x - p.x) ** 2 + (o.c.z - p.z) ** 2 < o.r * o.r * k * k; const R = U.uLod.value = (k < 0.9 ? 62 : 92); for (const o of lods) o.near[0].visible = o.near[1].visible = Math.hypot(o.c.x - p.x, o.c.z - p.z) < R + o.r};
  // L'ombre des véhicules suit le pilote
  const follow = (x, y, z, tight) => { const c = sun2.shadow.camera, w = tight ? 19 : 34; if (c.right !== w) { Object.assign(c, { left: -w, right: w, top: w * 0.72, bottom: -w * 0.72 }); c.updateProjectionMatrix(); } sun2.target.position.set(x, y, z); sun2.position.copy(dir).multiplyScalar(130).add(sun2.target.position); sun2.updateMatrixWorld(); sun2.target.updateMatrixWorld(); sun2.shadow.needsUpdate = true; };
  const bake = () => { sun.shadow.needsUpdate = true; for (const o of lods) { o.near[0].visible = o.near[1].visible = true; } for (const o of small) o.m.visible = true; };
  bake(); return { scene, hAt, cull, follow, bake, dome, air, lake, relight: () => ambience(renderer, scene, ICE ? '#9aa3b8' : '#6b5a3c'), mirror: (cam, on) => lake.userData.mirror(renderer, scene, cam, on), drop: () => { shots.forEach(r => r.dispose()); site.dispose(); }, wear, update: t => { U.uT.value = t; moving.forEach(f => f(t)); } };
}

// Vache d'Hérens : corps musclé, encolure épaisse, cornes claires, cloche au cou
export const cowParts = () => { const B = '#5a382a', K = '#33201a', H = '#eadfc6', pill = (r, h) => new THREE.CapsuleGeometry(r, h, 6, 14), egg = (n = 1) => new THREE.SphereGeometry(1, 18 * n, 13 * n); return [[pill(0.98, 1.7), B, 0, 2.15, -0.05, HP, 0, 0, 1.02, 1, 1.06], [egg(), B, 0, 2.35, 1.15, 0.2, 0, 0, 1.02, 1.08, 0.95], [egg(), B, 0, 2.3, -1.25, 0, 0, 0, 0.98, 0.98, 0.78], [pill(0.6, 0.8), B, 0, 2.7, 1.95, 1.05], [egg(), K, 0, 3, 2.65, 0.45, 0, 0, 0.56, 0.6, 0.82], [egg(), '#a58674', 0, 2.68, 3.28, 0, 0, 0, 0.4, 0.33, 0.3], ...[-1, 1].flatMap(e => [[egg(0.6), '#120c0a', e * 0.44, 3.12, 2.98, 0, 0, 0, 0.09], [egg(0.6), K, e * 0.72, 3.12, 2.35, 0, 0, e * 0.4, 0.34, 0.13, 0.2], [new THREE.TorusGeometry(0.52, 0.1, 8, 12, 1.9), H, e * 0.72, 3.45, 2.35, 0, e > 0 ? 0.3 : Math.PI - 0.3, 0.2]]), ...[-0.55, 0.55].flatMap(x => [-1.3, 1.15].flatMap(z => [[new THREE.CylinderGeometry(0.3, 0.2, 1.7, 10), K, x, 0.95, z], [new THREE.CylinderGeometry(0.22, 0.25, 0.24, 10), '#15100e', x, 0.12, z]])), [new THREE.CylinderGeometry(0.07, 0.05, 1.5, 6), K, 0, 1.9, -2.05, 0.16], [egg(0.6), K, 0, 1.15, -2.18, 0, 0, 0, 0.13, 0.26, 0.13], [new THREE.CylinderGeometry(0.2, 0.33, 0.5, 14), '#d9a548', 0, 1.82, 2.25], [new THREE.TorusGeometry(0.66, 0.06, 6, 18), '#8a3a2a', 0, 2.55, 1.95, -0.5]]; };
