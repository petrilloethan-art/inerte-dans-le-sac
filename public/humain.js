// Personnages humains, entièrement calculés : squelette, corps, vêtements, tête, cheveux, chapeaux.
// Chaque morceau est une forme pleine décrite par une distance (voir blob), transformée en surface lisse puis gardée en mémoire.
// Le squelette porte les mêmes noms et les mêmes axes que celui des animations de gestes.glb : elles marchent telles quelles.
// Repère du corps : mètres, y vers le haut, visage vers +z, bras écartés à 40°. Repère de la tête : 2 unités du menton au sommet.
import * as THREE from '/three.module.js';
import { pbr } from '/film.js';

const TAU = Math.PI * 2, HP = Math.PI / 2, { sin, cos, abs, min, max, sqrt, hypot, exp, PI } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, k) => a + (b - a) * k, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const TALL = 1.76, HU = 0.145; // taille d'un adulte, moitié de la hauteur de la tête

// ---------- Squelette ----------
// nom, parent, rotation au repos des animations, place de l'articulation ; les bras et les jambes de droite sont le miroir
const S2 = Math.SQRT1_2, REST = [
  ['root', null, [0, 0, 0, 1], [0, 0, 0]], ['hips', 'root', [0, 0, 0, 1], [0, 0.9, 0]], ['spine', 'hips', [0, 0, 0, 1], [0, 1.02, -0.005]], ['chest', 'spine', [0, 0, 0, 1], [0, 1.17, -0.012]], ['head', 'chest', [0, 0, 0, 1], [0, 1.505, -0.002]],
  ['upperarm', 'chest', [-0.514, -0.485, -0.485, 0.514], [0.166, 1.374, -0.012]], ['lowerarm', 'upperarm', [0, 0, -0.055, 0.998], 0.262], ['wrist', 'lowerarm', [0, 0, 0.027, 1], 0.24], ['hand', 'wrist', [0, 0, 0, 1], 0.045], ['handslot', 'hand', [0, 0, -S2, S2], [0, 0.05, -0.03]],
  ['upperleg', 'hips', [1, 0, 0, 0.017], [0.092, 0.9, 0]], ['lowerleg', 'upperleg', [0.106, 0, 0, 0.994], [0.1, 0.485, 0.012]], ['foot', 'lowerleg', [-0.455, 0, 0, 0.89], [0.102, 0.085, -0.02]], ['toes', 'foot', [0, 0.92, -0.391, 0], [0.108, 0.03, 0.105]],
];
const DROP = 40 * PI / 180, V3 = (...a) => new THREE.Vector3(...a), UP = V3(0, 1, 0);
// Position et orientation de chaque os quand la peau est posée dessus
const BIND = (() => {
  const B = {}, rest = {};
  for (const side of [1, -1]) for (const [n, up, q, at] of REST) {
    const limb = /arm|wrist|hand|leg|foot|toes/.test(n); if (!limb && side < 0) continue; const s = side > 0 ? 'l' : 'r', name = limb ? n + s : n, dad = up && (/arm|wrist|hand|leg|foot|toes/.test(up) ? up + s : up);
    const [x, y, z, w] = q, loc = new THREE.Quaternion(x, side < 0 ? -y : y, side < 0 ? -z : z, w).normalize(), W = dad ? rest[dad].clone().multiply(loc) : loc; rest[name] = W;
    const Q = /arm|wrist|hand/.test(n) ? new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), -side * DROP).multiply(W) : W.clone(), D = dad && B[dad];
    const P = typeof at === 'number' ? D.p.clone().addScaledVector(UP.clone().applyQuaternion(D.q), at) : n === 'handslot' ? V3(...at).applyQuaternion(D.q).add(D.p) : V3(at[0] * (limb ? side : 1), at[1], at[2]);
    B[name] = { name, dad, p: P, q: Q };
  }
  return B;
})();
const NAMES = Object.keys(BIND), ID = Object.fromEntries(NAMES.map((n, i) => [n, i])), ONE = V3(1, 1, 1);
const INVERSE = NAMES.map(n => new THREE.Matrix4().compose(BIND[n].p, BIND[n].q, ONE).invert());
const SOLE = Object.fromEntries(['l', 'r'].flatMap(s => { const k = s === 'l' ? 1 : -1, local = (n, x, y, z) => V3(k * x, y, z).applyMatrix4(INVERSE[ID[n + s]]); return [['foot' + s, [local('foot', 0.1, 0, -0.06)]], ['toes' + s, [local('toes', 0.11, 0, 0.1), local('toes', 0.115, 0, 0.165)]]]; }));
function skeleton() {
  const bones = NAMES.map(n => { const b = new THREE.Bone(), o = BIND[n], d = o.dad && BIND[o.dad]; b.name = n; b.position.copy(o.p); b.quaternion.copy(o.q); if (d) { const k = d.q.clone().invert(); b.position.sub(d.p).applyQuaternion(k); b.quaternion.premultiply(k); } return b; });
  NAMES.forEach((n, i) => { const d = BIND[n].dad; if (d) bones[ID[d]].add(bones[i]); }); return new THREE.Skeleton(bones, INVERSE);
}
// Bras d'adulte : ceux des animations étaient faits pour des figurines trapues, très écartés. En radians :
// swing : vers l'avant ; out : écart du corps ; bend : pli du coude ; cross : main ramenée vers le milieu
function armPose(s, swing, out, bend, cross = 0.15) {
  const k = s === 'l' ? 1 : -1, W = n => BIND[n + s].q, dir = n => UP.clone().applyQuaternion(W(n)), u = V3(k * sin(out), -cos(out) * cos(swing), cos(out) * sin(swing)), n = V3(-k * cross, sin(swing), cos(swing)).addScaledVector(u, -V3(-k * cross, sin(swing), cos(swing)).dot(u)).normalize(), f = u.clone().multiplyScalar(cos(bend)).addScaledVector(n, sin(bend));
  const turn = (a, b, q) => new THREE.Quaternion().setFromUnitVectors(a, b).multiply(q), A = turn(dir('upperarm'), u, W('upperarm')), B = turn(dir('lowerarm'), f, W('lowerarm')); return { ['upperarm' + s]: A, ['lowerarm' + s]: A.clone().invert().multiply(B), ['wrist' + s]: BIND['lowerarm' + s].q.clone().invert().multiply(W('wrist')) };
}
const run = (s, t, big) => { const c = cos(t * TAU) * (s === 'l' ? -1 : 1); return [0.05 + c * big, 0.2, 1.45 + c * 0.3, 0.3]; };
const ARMS = {
  Idle: (s, t) => [0.02 + 0.03 * sin(t * TAU), 0.17 + 0.012 * sin(t * TAU), 0.3, 0.25], Running_A: (s, t) => run(s, t, 0.8), Running_B: (s, t) => run(s, t, 0.95),
  Block: (s, t) => [1.25, 0.12, 0.45 + 0.04 * sin(t * TAU), 0.2], Hit_A: (s, t) => [-0.25, 0.5, 0.9, 0.1],
};
// L'arbalète au repos ou en courant : main droite à la hanche, main gauche vers le fût
const GARDE = (s, t) => (s === 'r' ? [0.42 + 0.04 * sin(t * TAU), 0.2, 1.05, 0.3] : [0.75 + 0.04 * sin(t * TAU), 0.1, 0.95, 0.75]);
// Les animations : seulement les rotations de nos os, et la hauteur du bassin remise à notre échelle
export function retarget(clip, name = clip.name, arme = false) {
  const lie = /^Death|^Lie/.test(clip.name), out = [];
  for (const t of clip.tracks) { const [b, k] = t.name.split('.'); if (ID[b] === undefined) continue;
    if (k === 'quaternion') out.push(t.clone()); else if (b === 'hips' && k === 'position') { const v = Float32Array.from(t.values); for (let i = 0; i < v.length; i += 3) { v[i] *= 2.1; v[i + 1] = lie ? 0.13 + (v[i + 1] - 0.143) * 2.93 : v[i + 1] * 0.9 / 0.406; v[i + 2] *= 2.1; } out.push(new THREE.VectorKeyframeTrack(t.name, t.times, v)); } }
  // En visant, le corps tourne par le bassin : on passe ce quart de tour au dos et aux cuisses, pour que l'arme reste droite quand les jambes courent
  if (/Ranged/.test(clip.name)) { const get = n => out.find(t => t.name === n + '.quaternion'), from = ['root', 'hips'].map(get).filter(Boolean), read = from.map(t => t.createInterpolant(new Float32Array(4))); for (const n of ['spine', 'upperlegl', 'upperlegr']) { const t = get(n), v = t.values = Float32Array.from(t.values), q = new THREE.Quaternion(), W = new THREE.Quaternion(); t.times.forEach((at, i) => { W.identity(); read.forEach(r => W.multiply(q.fromArray(r.evaluate(at)))); W.multiply(q.fromArray(v, i * 4)).toArray(v, i * 4); }); } from.forEach(t => { t.values = Float32Array.from(t.values, (_, i) => (i % 4 === 3 ? 1 : 0)); }); }
  // À terre, des jambes d'adulte s'allongent au lieu de rester pliées
  if (clip.name === 'Death_A') for (const t of out) { const n = t.name.split('.')[0], o = BIND[n]; if (!/leg[lr]$|^hips$|^spine$|^chest$/.test(n) || !t.name.endsWith('quaternion')) continue; const flat = n === 'hips' ? new THREE.Quaternion(-S2, 0, 0, S2) : BIND[o.dad].q.clone().invert().multiply(o.q), v = t.values = Float32Array.from(t.values), q = new THREE.Quaternion(); for (let i = 0; i < v.length; i += 4) q.fromArray(v, i).slerp(flat, smooth(0.3, 0.8, t.times[i / 4] / clip.duration)).toArray(v, i); }
  const arms = arme && !/Ranged|Cheer|Death|Taunt|Interact/.test(clip.name) ? GARDE : ARMS[clip.name]; if (arms) for (const s of 'lr') { const n = 16, times = Float32Array.from({ length: n + 1 }, (_, i) => i / n * clip.duration), all = {}; let last = {}; for (let i = 0; i <= n; i++) for (const [b, q] of Object.entries(armPose(s, ...arms(s, i / n)))) { if (last[b]?.dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w); last[b] = q; (all[b] ||= []).push(...q.toArray()); }
    for (const b in all) { const i = out.findIndex(t => t.name === b + '.quaternion'), t = new THREE.QuaternionKeyframeTrack(b + '.quaternion', times, all[b]); i < 0 ? out.push(t) : out.splice(i, 1, t); } }
  return new THREE.AnimationClip(name, clip.duration, out);
}

// ---------- Formes pleines : distance à la surface, négative à l'intérieur ----------
const join = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; }, carve = (a, b, k) => -join(-a, b, k), both = (a, b, k) => -join(-a, -b, k);
const egg = (x, y, z, a, b, c) => { const k = hypot(x / a, y / b, z / c); return k * (k - 1) / (hypot(x / (a * a), y / (b * b), z / (c * c)) || 1e-6); };
const rod = (x, y, z, a, b, ra, rb = ra) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], t = clamp(((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / (ux * ux + uy * uy + uz * uz), 0, 1); return hypot(x - a[0] - ux * t, y - a[1] - uy * t, z - a[2] - uz * t) - mix(ra, rb, t); };
// Courbe douce passant par des repères [position, valeur…], lue dans un tableau
const curve = (keys, k) => { const n = 96, a = keys[0][0], b = keys.at(-1)[0], T = new Float32Array(n + 1); for (let i = 0; i <= n; i++) { const y = mix(a, b, i / n); let j = 0; while (j < keys.length - 2 && y > keys[j + 1][0]) j++; const P = q => keys[clamp(q, 0, keys.length - 1)], t = (y - P(j)[0]) / (P(j + 1)[0] - P(j)[0]), h = P(j + 1)[0] - P(j)[0], m = q => (P(q + 1)[k] - P(q - 1)[k]) / ((P(q + 1)[0] - P(q - 1)[0]) || 1) * h; T[i] = (2 * t ** 3 - 3 * t * t + 1) * P(j)[k] + (t ** 3 - 2 * t * t + t) * m(j) + (3 * t * t - 2 * t ** 3) * P(j + 1)[k] + (t ** 3 - t * t) * m(j + 1); } return y => { const u = clamp((y - a) / (b - a), 0, 1) * n, i = min(n - 1, u | 0); return mix(T[i], T[i + 1], u - i); }; };
// Petit bruit lisse pour les plis
const wob = (x, y, z) => sin(x * 1.7 + sin(y * 1.3 + z)) * sin(y * 1.1 + sin(z * 1.9 + x * 0.7)) * cos(z * 1.3 + x * 0.4);

// Du volume à la surface : un sommet par case traversée, ramené exactement sur la forme, avec sa vraie normale.
function blob(f, [x0, y0, z0], [x1, y1, z1], cell, even = true) {
  const [cx, cy, cz] = (Array.isArray(cell) ? cell : [cell, cell, cell]).map(v => v * GROS); if (even) { const n = Math.ceil(x1 / cx); x0 = -n * cx; x1 = n * cx; }
  const nx = Math.round((x1 - x0) / cx) + 1, ny = Math.ceil((y1 - y0) / cy) + 1, nz = Math.ceil((z1 - z0) / cz) + 1, val = new Float32Array(nx * ny * nz), at = (i, j, k) => (k * ny + j) * nx + i;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (even && i < nx >> 1) continue; val[at(i, j, k)] = f(x0 + i * cx, y0 + j * cy, z0 + k * cz); }
  if (even) for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx >> 1; i++) val[at(i, j, k)] = val[at(nx - 1 - i, j, k)];
  const pos = [], nor = [], idx = [], cellOf = new Int32Array(nx * ny * nz).fill(-1), e = 0.003 * (cx > 0.03 ? cx * 20 : 1);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let sx = 0, sy = 0, sz = 0, n = 0; const C = (a, b, c) => val[at(i + a, j + b, k + c)];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { let p = C(0, a, b), q = C(1, a, b); if (p < 0 !== q < 0) { sx += p / (p - q); sy += a; sz += b; n++; } p = C(a, 0, b); q = C(a, 1, b); if (p < 0 !== q < 0) { sx += a; sy += p / (p - q); sz += b; n++; } p = C(a, b, 0); q = C(a, b, 1); if (p < 0 !== q < 0) { sx += a; sy += b; sz += p / (p - q); n++; } }
    if (!n) continue; const ox = x0 + (i + sx / n) * cx, oy = y0 + (j + sy / n) * cy, oz = z0 + (k + sz / n) * cz; let x = ox, y = oy, z = oz, gx = 0, gy = 1, gz = 0;
    for (let r = 0; r < 3; r++) { gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e); const l = hypot(gx, gy, gz) || 1e-9; gx /= l; gy /= l; gz /= l; if (r < 2) { const d = clamp(f(x, y, z), -cx * 0.5, cx * 0.5) / max(0.6, l / (2 * e)); x = clamp(x - gx * d, ox - cx * 0.6, ox + cx * 0.6); y = clamp(y - gy * d, oy - cy * 0.6, oy + cy * 0.6); z = clamp(z - gz * d, oz - cz * 0.6, oz + cz * 0.6); } }
    cellOf[at(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(gx, gy, gz);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const v = val[at(i, j, k)] < 0, c = (a, b, d) => cellOf[at(i - a, j - b, k - d)];
    if (v !== val[at(i + 1, j, k)] < 0) quad(c(0, 1, 1), c(0, 0, 1), c(0, 0, 0), c(0, 1, 0), !v);
    if (v !== val[at(i, j + 1, k)] < 0) quad(c(1, 0, 1), c(1, 0, 0), c(0, 0, 0), c(0, 0, 1), !v);
    if (v !== val[at(i, j, k + 1)] < 0) quad(c(1, 1, 0), c(0, 1, 0), c(0, 0, 0), c(1, 0, 0), !v); }
  return { pos, nor, idx };
}

// ---------- Poids de la peau : ils ne dépendent que de l'endroit, pour que les vêtements superposés bougent ensemble ----------
const J = n => BIND[n].p.toArray(), SH = J('upperarml'), EL = J('lowerarml'), WR = J('wristl'), HA = J('handl'), KN = J('lowerlegl'), dirOf = (a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l]; }, D1 = dirOf(SH, EL), D2 = dirOf(EL, WR), L1 = 0.262, L2 = 0.24;
// Le long du bras : 0 à l'épaule, L1 au coude, L1 + L2 au poignet. r : distance à l'axe
function along(x, y, z) { const a = (x - SH[0]) * D1[0] + (y - SH[1]) * D1[1] + (z - SH[2]) * D1[2], b = (x - EL[0]) * D2[0] + (y - EL[1]) * D2[1] + (z - EL[2]) * D2[2], k = smooth(-0.03, 0.03, b), d = mix(a, L1 + b, k), r = d < L1 ? hypot(x - SH[0] - D1[0] * a, y - SH[1] - D1[1] * a, z - SH[2] - D1[2] * a) : hypot(x - EL[0] - D2[0] * b, y - EL[1] - D2[1] * b, z - EL[2] - D2[2] * b); return [d, r]; }
const armness = (x, y, z) => { const [d, r] = along(x, y, z); return smooth(-0.05, 0.075, d) * smooth(0.17, 0.105, r); };
function weigh(x, y, z, W) {
  const s = x < 0 ? 'r' : 'l', X = abs(x), put = (n, w) => { if (w > 0.002) W.push([ID[n], w]); }; W.length = 0;
  const a = armness(X, y, z), [d] = along(X, y, z), low = smooth(L1 - 0.045, L1 + 0.045, d), wri = smooth(L1 + L2 - 0.02, L1 + L2 + 0.025, d); put('upperarm' + s, a * (1 - low)); put('lowerarm' + s, a * low * (1 - wri)); put('hand' + s, a * low * wri);
  const t = 1 - a, leg = smooth(0.99, 0.8, y + max(0, 0.05 - X) * 0.9), body = t * (1 - leg), knee = smooth(0.545, 0.425, y), ank = smooth(0.13, 0.07, y - max(0, z) * 0.3), toe = smooth(0.07, 0.135, z) * ank;
  const mid = smooth(-0.045, 0.045, x), L = y < 0.72 ? (x > 0 ? 1 : 0) : mid; for (const [q, k] of [['l', L], ['r', 1 - L]]) { const w = t * leg * k; put('upperleg' + q, w * (1 - knee)); put('lowerleg' + q, w * knee * (1 - ank)); put('foot' + q, w * ank * (1 - toe)); put('toes' + q, w * toe); }
  const sp = smooth(0.94, 1.07, y), ch = smooth(1.07, 1.24, y), he = smooth(1.44, 1.53, y); put('hips', body * (1 - sp)); put('spine', body * sp * (1 - ch)); put('chest', body * ch * (1 - he)); put('head', body * he);
  W.sort((p, q) => q[1] - p[1]); W.length = min(4, W.length); const sum = W.reduce((q, o) => q + o[1], 0) || 1; W.forEach(o => { o[1] /= sum; }); return W;
}

// ---------- Morceaux gardés en mémoire ----------
// kind : numéro de matière (voir TISSU) ; bone : os qui porte tout le morceau ; kit : trois nombres de plus pour la matière
// GROS : taille des mailles. 1 de près (duels), plus gros pour les arènes : la lumière suit toujours la forme exacte
let GROS = 1; const cache = new Map(), piece = (key, make) => { const k = key + '|' + GROS; if (!cache.has(k)) cache.set(k, make()); return cache.get(k); };
function dress(m, kind, { bone = null, kit = null } = {}) { // ajoute poids et matière à une surface
  const n = m.pos.length / 3, skinI = new Uint8Array(n * 4), skinW = new Float32Array(n * 4), K = new Float32Array(n * 4), W = [];
  for (let i = 0; i < n; i++) { const x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2]; if (bone) { skinI[i * 4] = ID[bone]; skinW[i * 4] = 1; } else weigh(x, y, z, W).forEach(([b, w], k) => { skinI[i * 4 + k] = b; skinW[i * 4 + k] = w; });
    K[i * 4] = kind; if (kit) kit(K, i * 4, x, y, z); else if (!bone) { const X = abs(x); K[i * 4 + 1] = along(X, y, z)[0]; K[i * 4 + 2] = armness(X, y, z); } }
  return { pos: new Float32Array(m.pos), nor: new Float32Array(m.nor), idx: m.idx, skinI, skinW, kit: K };
}
const headSpace = (m, f = null) => { const h = BIND.head.p, n = m.pos.length; for (let i = 0; i < n; i += 3) { m.pos[i] *= HU; m.pos[i + 1] = (m.pos[i + 1] + CY) * HU + h.y; m.pos[i + 2] = (m.pos[i + 2] + CZ) * HU + h.z; } return m; }, CY = 0.8, CZ = 0.1;
// Assemble des formes toutes faites : [forme, matière, couleur, place, rotation, échelle]
function parts(list, bone = null, head = true) {
  return list.map(([geo, kind, color, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]]) => { const g = geo.clone().applyMatrix4(new THREE.Matrix4().compose(V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), typeof s === 'number' ? V3(s, s, s) : V3(...s))), m = { pos: Array.from(g.attributes.position.array), nor: Array.from(g.attributes.normal.array), idx: g.index ? Array.from(g.index.array) : Array.from({ length: g.attributes.position.count }, (_, i) => i) }; if (head) headSpace(m); return { ...dress(m, kind, { bone: bone || 'head', kit: (K, i, x, y, z) => { K[i + 1] = (x - 0) / HU; K[i + 2] = (y - BIND.head.p.y) / HU - CY; K[i + 3] = (z - BIND.head.p.z) / HU - CZ; } }), color }; });
}

// ---------- Corps ----------
const BUST = [[0.78, 0.12, 0.1, -0.008], [0.84, 0.158, 0.118, -0.012], [0.92, 0.166, 0.12, -0.012], [1.04, 0.148, 0.106, -0.002], [1.14, 0.156, 0.112, 0], [1.26, 0.178, 0.124, 0.002], [1.34, 0.176, 0.117, -0.006], [1.4, 0.14, 0.098, -0.016], [1.45, 0.09, 0.078, -0.016], [1.49, 0.062, 0.064, -0.01], [1.56, 0.06, 0.062, 0]], bustW = curve(BUST, 1), bustD = curve(BUST, 2), bustZ = curve(BUST, 3);
const bust = (x, y, z, o = 0) => { const a = bustW(y) + o, b = bustD(y) + o, q = z - bustZ(y), k = hypot(x / a, q / b) || 1e-6, r = hypot(x / (a * a), q / (b * b)) || 1e-6; return k * (k - 1) / r; };
const armLine = curve([[-0.05, 0.05], [0.05, 0.057], [0.16, 0.05], [0.25, 0.041], [0.32, 0.045], [0.42, 0.035], [0.52, 0.029]], 1);
const legR = curve([[0.05, 0.04], [0.12, 0.041], [0.2, 0.047], [0.33, 0.062], [0.42, 0.054], [0.49, 0.06], [0.6, 0.071], [0.78, 0.092], [0.9, 0.1]], 1), legX = curve([[0.05, 0.102], [0.49, 0.1], [0.75, 0.096], [0.9, 0.088]], 1), legZ = curve([[0.05, -0.022], [0.2, -0.026], [0.33, -0.022], [0.49, 0.004], [0.7, 0.01], [0.9, 0]], 1);
const arm = (X, y, z, o) => { const [d, r] = along(X, y, z), q = clamp(d, 0, 0.5); return hypot(r - 0, max(0, d - 0.5, -d)) - armLine(q) - o; };
const leg = (X, y, z, r) => hypot(X - legX(y), z - legZ(y)) - r;

// Hauts. o : aisance ; sleeve : longueur de manche ; hem : bas ; neck : col
const TOPS = [
  { kind: 2, o: 0.012, sleeve: 0.2, loose: 0.016, hem: 0.845, neck: 1.458 }, // t-shirt
  { kind: 3, o: 0.034, sleeve: 0.5, loose: 0.026, hem: 0.865, neck: 1.515, collar: 0.03, puff: 1 }, // doudoune
  { kind: 4, o: 0.024, sleeve: 0.5, loose: 0.02, hem: 0.85, neck: 1.47, hood: 1, fold: 1 }, // sweat à capuche
  { kind: 5, o: 0.018, sleeve: 0.485, loose: 0.013, hem: 0.765, neck: 1.478, collar: 0.006, skirt: 0.016 }, // smoking
  { kind: 6, o: 0.013, sleeve: 0.48, loose: 0.011, hem: 0.845, neck: 1.462 }, // marinière
  { kind: 7, o: 0.022, sleeve: 0.22, loose: 0.026, hem: 0.815, neck: 1.475, collar: 0.008 }, // chemise à fleurs
  { kind: 8, o: 0.016, sleeve: 0.5, loose: 0.014, hem: 0.855, neck: 1.48, collar: 0.006 }, // gilet à paillettes sur chemise
  { kind: 9, o: 0.026, sleeve: 0.5, loose: 0.02, hem: 0.79, neck: 1.49, collar: 0.012, pocket: 1, fold: 1 }, // tenue armée
];
const top = i => piece('haut' + i, () => { const T = TOPS[i], f = (x, y, z) => {
  const X = abs(x), [d, r] = along(X, y, z), belly = smooth(1.12, 0.9, y); let b = bust(X, y, z, T.o + belly * ((T.skirt || 0) + max(0.007, 0.03 - T.o)) + (T.puff ? 0 : smooth(0.99, 0.87, y) * 0.016) - smooth(1.4, 1.47, y) * (T.o - (T.collar || 0) - 0.004));
  b = both(b, T.hem - y, 0.02); b = both(b, y - T.neck - (T.collar ? smooth(0.05, -0.06, z) * 0.01 : smooth(0.03, -0.05, z) * 0.028), 0.016);
  const q = clamp(d, 0, 0.55), cuff = T.sleeve < 0.3 ? 0 : smooth(T.sleeve - 0.07, T.sleeve - 0.01, q) * T.loose * 0.75; let a = hypot(max(0, r), max(0, -d)) - armLine(q) - T.loose - (T.sleeve < 0.3 ? smooth(0.05, T.sleeve, q) * 0.012 : 0) + cuff; a = both(a, d - T.sleeve, 0.012);
  let v = join(a, b, 0.055);
  // Plis au coude, à la taille et sous les bras ; boudins de la doudoune
  const el = exp(-(((d - L1) / 0.07) ** 2)), crease = T.puff ? 0 : (T.fold ? 1 : 0.7); v += crease * (armnessAt(d, r) * (el * 0.0045 + 0.0012) * sin(d * 150 + z * 40) + (1 - armnessAt(d, r)) * 0.0045 * belly * sin(y * 105 + wob(x * 9, y * 9, z * 9) * 4 + X * 24) + 0.0035 * wob(x * 24, y * 15, z * 24));
  if (T.puff) { const A = smooth(0.45, 0.55, armnessAt(d, r)), c = mix(1.5 - y, d + 0.06, A) / 0.072; v -= 0.008 * sqrt(abs(sin(c * PI))) - 0.004 + 0.002 * wob(x * 60, y * 40, z * 60); }
  if (T.hood) { const hx = X / 0.125, hy = (y - 1.435) / 0.06, hz = (z + 0.1) / 0.075; v = join(v, (hypot(hx, hy, hz) - 1) * 0.06, 0.03); const c = hypot(hypot(X * 0.9, z + 0.018) - 0.096, (y - 1.468 + z * 0.35) * 0.85) - 0.025; v = join(v, c, 0.012); }
  if (T.pocket) for (const [px, py, pw, ph] of [[0.085, 1.27, 0.048, 0.05], [0.1, 0.9, 0.05, 0.055]]) { const s = max(abs(X - px) - pw, abs(y - py) - ph, abs(z - 0.13) - 0.06); v = z > 0 ? min(v, max(s, v - 0.01)) : v; }
  return v; }; return dress(blob(f, [0, 0.74, -0.23], [0.64, 1.58, 0.21], [0.0235, 0.0235, 0.0235]), T.kind); });
const armnessAt = (d, r) => smooth(-0.05, 0.075, d) * smooth(0.17, 0.105, r);

// Bas. r : rayon de la jambe selon la hauteur ; hem : bas de jambe
const PANTS = [
  { kind: 10, o: 0.014, hem: 0.085 }, { kind: 2, o: 0.03, hem: 0.5, flare: 0.016 }, { kind: 11, o: 0.026, hem: 0.1, cuff: 1 }, { kind: 2, hem: 0.55, skirt: 1 }, { kind: 12, o: 0.018, hem: 0.085 }, { kind: 10, o: 0.012, hem: 0.035, bell: 1 }, { kind: 9, o: 0.026, hem: 0.1, pocket: 1, cuff: 1 },
];
const pants = i => piece('bas' + i, () => { const P = PANTS[i], f = (x, y, z) => {
  const X = abs(x); let b = bust(X, y, z, 0.004); b = both(b, y - 0.99, 0.01); b = both(b, 0.79 - y, 0.05); if (P.skirt) { const k = smooth(1.0, 0.55, y), a = 0.158 + k * 0.1, c = 0.118 + k * 0.095, t = Math.atan2(z, x), h = hypot(x / a, z / c); return both(both((h - 1) * 0.15 + 0.006 * k * sin(t * 14), P.hem - y, 0.012), y - 1.015, 0.01); }
  let r = legR(y) + P.o * smooth(0.88, 0.7, y) + 0.004 - 0.012 * smooth(0.8, 0.9, y); if (P.flare) r += P.flare * smooth(0.75, 0.5, y); if (P.bell) r += 0.058 * smooth(0.36, 0.05, y) - 0.006 * smooth(0.6, 0.45, y) * smooth(0.3, 0.42, y); else if (y < 0.4) r += 0.012 * smooth(0.4, 0.15, y); if (P.cuff) r -= 0.024 * smooth(0.15, 0.11, y);
  let l = max(leg(X - (P.o + (P.flare || 0)) * 0.35 * smooth(0.88, 0.7, y), y, z, r), smooth(0.79, 0.72, y) * 0.03 - 0.018 - X); l = both(l, P.hem - y, 0.012); let v = join(both(l, y - 0.93, 0.03), b, 0.05);
  const kn = exp(-(((y - 0.485) / 0.06) ** 2)), an = exp(-(((y - 0.16) / 0.06) ** 2)) * (P.bell ? 0.2 : 1), gr = exp(-(((y - 0.83) / 0.05) ** 2)); v += (kn * 0.004 * smooth(0.03, -0.04, z) + an * 0.0042 + gr * 0.003) * sin(y * 130 + x * 40 + z * 30) + 0.003 * wob(x * 26, y * 14, z * 26);
  if (P.pocket) { const s = max(abs(y - 0.63) - 0.065, abs(z - 0) - 0.055, 0.1 - X); v = min(v, max(s, v - 0.014)); } return v; };
  return dress(blob(f, [0, P.hem - 0.04, -0.24], [P.skirt ? 0.3 : 0.24, 1.05, 0.24], [0.0215, 0.032, 0.0215]), P.kind); });

// Chaussures. La semelle se reconnaît à sa hauteur dans la matière.
const shoes = i => piece('pied' + i, () => { const f = (x, y, z) => {
  const X = abs(x), cx = 0.106 + max(0, z) * 0.08, t = clamp(z, -0.045, 0.125), flat = hypot(X - cx, z - t) - 0.046 - smooth(0, 0.11, z) * 0.006;
  const sole = both(both(flat - 0.004, y - (i === 3 ? 0.05 : 0.028), 0.008), -y, 0.006);
  if (i === 4) { const w = 0.05 + smooth(0.05, 0.32, z) * 0.07, fin = both(both(both(abs(X - cx - 0.02 * smooth(0.1, 0.3, z)) - w, abs(z - 0.16) - 0.2, 0.03), abs(y - 0.02) - 0.012 - 0.01 * smooth(0.28, 0.1, z), 0.01), -y, 0.004); return join(fin, upper(X, y, z, 0.004, 0.1), 0.02); }
  if (i === 2) { const strap = both(abs(egg(X - 0.106, y - 0.035, z - 0.06, 0.056, 0.05, 0.11)) - 0.006, max(abs(z - 0.055) - 0.026, 0.02 - y), 0.006); return min(sole, strap); }
  const up = upper(X, y, z, i === 1 ? 0.01 : 0.006, [0.105, 0.2, 0, 0.15][i]); return i === 3 ? max(join(sole, up, 0.01), -hypot(max(0, abs(z - 0.03) - 0.02), max(0, y - 0.012)) * 1 + 0.018 * (abs(z - 0.03) < 0.045 ? 1 : 0)) : join(sole, up, 0.006); };
  const upper = (X, y, z, o, h) => { const toe = egg(X - 0.113, y - 0.036, z - 0.095, 0.048 + o, 0.042 + o, 0.078 + o), heel = egg(X - 0.103, y - 0.05, z + 0.022, 0.041 + o, 0.055 + o, 0.05 + o), neck = rod(X, y, z, [0.108, 0.06, 0.06], [0.102, 0.1, 0.0], 0.036 + o, 0.036 + o), sh = rod(X, y, z, [0.102, 0.08, -0.018], [0.102, h + 0.03, -0.024], 0.04 + o, 0.045 + o); return both(join(join(join(toe, heel, 0.05), neck, 0.04), sh, 0.03), y - h, 0.012); };
  return dress(blob(f, [0, -0.03, -0.12], [i === 4 ? 0.3 : 0.2, [0.13, 0.24, 0.12, 0.19, 0.14][i], i === 4 ? 0.4 : 0.21], i === 4 ? [0.021, 0.014, 0.026] : [0.0165, 0.0165, 0.0185]), i === 4 ? 14 : i === 2 ? 28 : 13, { kit: (K, j) => { K[j + 1] = i; } }); });

// Peau : mains, avant-bras et jambes nus, pieds, cou
const handAt = (() => { const n = [-D2[1], D2[0], 0]; if (n[1] < 0) { n[0] *= -1; n[1] *= -1; } return (x, y, z) => { const dx = x - WR[0], dy = y - WR[1]; return [dx * D2[0] + dy * D2[1], dx * n[0] + dy * n[1], z - WR[2]]; }; })();
const hands = () => { const g = GROS; if (g > 2) GROS = LOIN; const m = paume(); GROS = g; return m; }, paume = () => piece('mains', () => { const G = [-0.03, -0.0105, 0.009, 0.0275], f = (x, y, z) => { const [u, v, w] = handAt(abs(x), y, z); let d = rod(u, v, w, [-0.05, 0, 0], [0.012, 0, 0], 0.027, 0.025); d = join(d, egg(u - 0.05, v, w, 0.052, 0.02, 0.042), 0.03);
  G.forEach((g, i) => { const l = [0.82, 0.95, 1, 0.92][i], a = [0.08, 0.002, g], b = [0.08 + 0.036 * l, -0.006, g * 1.1], c = [0.08 + 0.055 * l, -0.03 * l, g * 1.08], e = [0.08 + 0.05 * l, -0.05 * l, g * 1.02]; d = join(d, min(rod(u, v, w, a, b, 0.0115, 0.0105), rod(u, v, w, b, c, 0.0105, 0.0098), rod(u, v, w, c, e, 0.0098, 0.0088)), 0.009); });
  return join(d, min(rod(u, v, w, [0.024, -0.006, 0.03], [0.056, -0.014, 0.056], 0.0155, 0.0125), rod(u, v, w, [0.056, -0.014, 0.056], [0.085, -0.022, 0.058], 0.0125, 0.0095)), 0.014); };
  return dress(blob(f, [0.44, 0.9, -0.07], [0.66, 1.14, 0.08], [0.0115, 0.0115, 0.0115], false), 0); });
const mirror = m => { const r = { ...m, pos: m.pos.slice(), nor: m.nor.slice(), skinI: m.skinI.map(b => ID[NAMES[b].replace(/l$/, 'r')] ?? b), idx: [] }; for (let i = 0; i < r.pos.length; i += 3) { r.pos[i] *= -1; r.nor[i] *= -1; } for (let i = 0; i < m.idx.length; i += 3) r.idx.push(m.idx[i], m.idx[i + 2], m.idx[i + 1]); return r; };
const neck = () => piece('cou', () => dress(blob((x, y, z) => { const bas = GROS > 2 ? 0.05 : 0; let d = both(both(rod(x, y, z, [0, 1.38, -0.022], [0, 1.6, 0.012], 0.066, 0.058), 1.36 + bas - y, 0.01), y - 1.58, 0.01); d = join(d, rod(abs(x), y, z, [0.02, 1.44, 0.03], [0.05, 1.54, -0.02], 0.016, 0.02), 0.02); return join(d, both(bust(x, y, z, 0.003 - bas * 0.2), 1.4 + bas * 0.9 - y, 0.01), 0.03); }, [0, 1.34, -0.12], [0.2, 1.6, 0.1], 0.021), 0));
const bareArms = () => piece('bras nus', () => dress(blob((x, y, z) => { const [d, r] = along(abs(x), y, z), q = clamp(d, 0.1, 0.5); return hypot(r, max(0, d - 0.5, 0.1 - d)) - armLine(q); }, [0, 1.02, -0.08], [0.6, 1.4, 0.08], [0.022, 0.022, 0.017]), 0));
const bareLegs = () => piece('jambes nues', () => dress(blob((x, y, z) => { const X = abs(x); let d = both(both(leg(X, y, z, legR(y)), y - 0.72, 0.02), 0.05 - y, 0.02); d = join(d, egg(X - 0.1, y - 0.49, z - 0.04, 0.036, 0.045, 0.03), 0.02); return d; }, [0, 0.03, -0.12], [0.2, 0.76, 0.12], [0.0205, 0.034, 0.0205]), 0));
const bareFeet = () => piece('pieds nus', () => dress(blob((x, y, z) => { const X = abs(x); let d = join(egg(X - 0.112, y - 0.045, z - 0.085, 0.042, 0.02, 0.065), egg(X - 0.103, y - 0.055, z + 0.02, 0.034, 0.034, 0.042), 0.05); d = join(d, rod(X, y, z, [0.108, 0.055, 0.05], [0.102, 0.12, -0.015], 0.028, 0.036), 0.04); for (let t = 0; t < 4; t++) d = join(d, rod(X, y, z, [0.09 + t * 0.016, 0.04, 0.13], [0.09 + t * 0.017, 0.036, 0.158 - t * 0.008 - (t ? 0 : 0)], t ? 0.0085 : 0.012), 0.008); return d; }, [0, 0.01, -0.09], [0.18, 0.16, 0.2], 0.0155), 0));

// ---------- Tête : des rayons partent du centre du crâne, plus serrés sur le visage ----------
// e : expression. 0 sourire, 1 clin d'œil, 2 grand rire, 3 blasé, 4 moustache, 5 endormi
export function faceShape(x, y, z, e = 0) {
  const X = abs(x), up = [0.05, 0.05, 0.075, -0.012, 0.02, -0.02][e];
  let d = egg(x, y - 0.3, z + 0.12, 0.665, 0.7, 0.8); d = join(d, egg(x, y + 0.24, z - 0.14, 0.525, 0.64, 0.58), 0.3); d = join(d, egg(X - 0.2, y + 0.64, z - 0.16, 0.235, 0.24, 0.37), 0.24); d = join(d, egg(x, y + 0.86, z - 0.48, 0.17, 0.13, 0.13), 0.2);
  d = join(d, egg(X - 0.36, y + 0.22 - up * 0.5, z - 0.5, 0.17, 0.13, 0.13), 0.2); // pommettes
  d = join(d, rod(X, y, z, [0.1, 0.1, 0.665], [0.42, 0.11, 0.49], 0.075, 0.06), 0.13); // arcades
  d = carve(d, egg(X - 0.265, y + 0.045, z - 0.83, 0.16, 0.1, 0.15), 0.16); d = join(d, egg(X - 0.265, y + 0.05, z - 0.545, 0.15, 0.13, 0.135), 0.05); // orbites et globes
  let n = rod(x, y, z, [0, 0.03, 0.665], [0, -0.28, 0.82], 0.05, 0.072); n = join(n, egg(x, y + 0.315, z - 0.825, 0.086, 0.075, 0.09), 0.06); n = join(n, egg(X - 0.088, y + 0.345, z - 0.735, 0.058, 0.056, 0.075), 0.05); d = join(d, n, 0.085);
  d = carve(d, egg(X - 0.045, y + 0.405, z - 0.79, 0.026, 0.022, 0.035), 0.02); // narines
  d = join(d, egg(x, y + 0.58, z - 0.5, 0.27, 0.2, 0.2), 0.16); const open = e === 2 ? 0.085 : 0, my = -0.565 + up * (X / 0.24) ** 2 * 1.6, w = 0.235 + max(0, up) * 0.4, zl = 0.695 - X * X * 1.6;
  d = join(d, egg(X - 0.06, y - my - 0.04 - open * 0.3, z - zl, w * 0.72, 0.036, 0.042), 0.05); d = join(d, egg(x, y - my + 0.045 + open, z - zl + 0.008, w * 0.72, 0.046, 0.046), 0.05);
  if (open) d = join(d, egg(x, y - my + 0.03, z - zl + 0.02, w * 0.7, 0.09, 0.05), 0.04); else d = carve(d, egg(x, y - my, z - zl - 0.045, w, 0.01, 0.045), 0.03);
  if (up > 0.03) d += 0.02 * exp(-(((X - 0.3 - (y + 0.45) * -0.25) / 0.035) ** 2)) * smooth(-0.7, -0.5, y) * smooth(-0.28, -0.42, y) * smooth(0.3, 0.5, z); // pli du sourire
  return d;
}
const visage = e => piece('visage' + e, () => {
  const SEG = GROS > 2 ? 28 : GROS > 1 ? 42 : 60, RINGS = GROS > 2 ? 21 : GROS > 1 ? 30 : 46, pos = [], nor = [], idx = [], O = [0, -0.12, 0.05], f = (x, y, z) => faceShape(x, y, z, e);
  for (let j = 0; j <= RINGS; j++) { const v = j / RINGS * 2 - 1, la = (v * 0.55 + v ** 3 * 0.45) * (HP - 0.001) - 0.16 * (1 - v * v); for (let i = 0; i <= SEG; i++) { const u = i / SEG * 2 - 1, lo = (u * 0.36 + u ** 3 * 0.64) * PI, dx = sin(lo) * cos(la), dy = sin(la), dz = cos(lo) * cos(la); let t = 1.35; for (let k = 0; k < 40; k++) { const d = f(O[0] + dx * t, O[1] + dy * t, O[2] + dz * t); t -= d * 0.75; if (abs(d) < 2e-4) break; }
    const x = O[0] + dx * t, y = O[1] + dy * t, z = O[2] + dz * t, h = 0.011, gx = f(x + h, y, z) - f(x - h, y, z), gy = f(x, y + h, z) - f(x, y - h, z), gz = f(x, y, z + h) - f(x, y, z - h), l = hypot(gx, gy, gz) || 1; pos.push(x, y, z); nor.push(gx / l, gy / l, gz / l); if (i < SEG && j < RINGS) { const a = j * (SEG + 1) + i, b = a + SEG + 1; idx.push(a, a + 1, b + 1, a, b + 1, b); } } }
  return dress(headSpace({ pos, nor, idx }), 30 + e, { bone: 'head' });
});
const ears = () => piece('oreilles', () => dress(headSpace(blob((x, y, z) => { const X = abs(x) - 0.63, a = z + 0.1, q = X * 0.94 - a * -0.34, t = X * 0.34 + a * 0.94; let d = egg(q - 0.05, y + 0.1 - t * 0.2, t, 0.05, 0.205 + 0.03 * (y > -0.1 ? 1 : 0), 0.125); d = carve(d, egg(q - 0.1, y + 0.08, t - 0.01, 0.05, 0.13, 0.07), 0.04); return d; }, [0, -0.4, -0.35], [0.85, 0.2, 0.15], [0.05, 0.058, 0.05])), 19, { bone: 'head' }));

// ---------- Cheveux ----------
const skull = (x, y, z) => join(egg(x, y - 0.3, z + 0.12, 0.665, 0.7, 0.8), egg(x, y + 0.24, z - 0.14, 0.525, 0.64, 0.58), 0.3);
// Naissance des cheveux : négatif là où ils poussent
const hairline = (X, y, z, low = -0.34) => { const front = 0.5 - 0.14 * smooth(0.25, 0.5, X) + 0.03 * sin(X * 26), side = -0.02, back = low; const a = z > 0.3 ? mix(side, front, smooth(0.3, 0.5, z)) : z > -0.05 ? mix(back * 0.35, side, smooth(-0.05, 0.3, z)) : mix(back, back * 0.35, smooth(-0.35, -0.05, z)); return a - y; };
const strand = (X, y, z, k = 1) => 0.02 * k * sin(Math.atan2(X, z + 0.1) * 17 + y * 3 + wob(X * 4, y * 3, z * 4) * 3) + 0.006 * k * sin(Math.atan2(X, z) * 41 + y * 5);
const HAIR = [null,
  (x, y, z) => { const X = abs(x), q = x + 0.14, lift = 0.05 + 0.1 * smooth(0.45, 0.85, y) + 0.07 * smooth(0.2, 0.6, z) * smooth(0.45, 0.62, y); return both(skull(x, y, z) - lift - strand(q, y, z, 1.4) - 0.03 * smooth(0.5, 0.9, y) * wob(x * 9, y * 7, z * 9), hairline(X, y, z), 0.06); },
  (x, y, z) => { const X = abs(x), fall = smooth(0.2, -0.3, y), cap = both(skull(x, y, z) - 0.1 - 0.03 * smooth(0.4, 0.9, y), hairline(X, y, z, -0.5), 0.07), w = 0.62 - 0.1 * smooth(-0.9, -1.7, y) + 0.05 * sin(y * 4), c = both(both(egg(x, 0, z + 0.38 - fall * 0.06 , w + 0.12, 1, 0.38), y - 0.35, 0.3), -1.62 - y + 0.12 * X, 0.14); let d = join(cap, c, 0.2); d = max(d, -(both(egg(x, y + 0.42, z - 0.42, 0.56, 1.1, 0.62), -3, 0.01))); const lock = rod(X, y, z, [0.6, 0.2, 0.18], [0.66, -1.05, 0.2], 0.12, 0.09); return join(d, lock, 0.1) - strand(x, y * 0.4, z, 1.5); },
  (x, y, z) => { const X = abs(x), g = 7.2, cell = (a, b, c) => { const i = Math.round(a), j = Math.round(b), k = Math.round(c); let m = 9; for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) for (let r = -1; r < 2; r++) { const I = i + p, K = j + q, L = k + r, h = s => { const v = sin(I * 127.1 + K * 311.7 + L * 74.7 + s) * 43758.5; return (v - Math.floor(v) - 0.5) * 0.7; }; m = min(m, hypot(a - I - h(1), b - K - h(2), c - L - h(3))); } return m; }; const base = skull(x, y, z) - 0.24 - 0.08 * smooth(0.3, 0.9, y); return abs(base) > 0.3 ? base : both(base + (cell(X * g, y * g, z * g) - 0.45) * 0.15, hairline(X, y, z, -0.55) + 0.1, 0.15); },
  (x, y, z) => { const ridge = skull(0, y, z), c = Math.atan2(y - 0.25, z + 0.1), h = 0.36 + 0.07 * sin(c * 19) + 0.05 * sin(c * 33 + 1), q = both(abs(x + 0.02 * sin(c * 24)) - 0.135 * (1 - clamp(ridge / 0.5, 0, 0.8)), ridge - h, 0.06); return both(q, hairline(0, y, z, -0.3) - 0.02, 0.06) - strand(x * 3, y, z, 0.6); },
  (x, y, z) => { const X = abs(x), cap = both(skull(x, y, z) - 0.055 - 0.02 * sin(Math.atan2(X, y - 0.3) * 30), hairline(X, y, z, -0.38), 0.05), bun = egg(x, y - 0.78, z + 0.72, 0.27, 0.25, 0.25) - 0.02 * sin(Math.atan2(y - 0.78, x) * 9 + z * 20), band = hypot(hypot(x, (y - 0.66) * 0.8 + (z + 0.6) * 0.55) - 0.15, (z + 0.6) * 0.8 - (y - 0.66) * 0.55) - 0.03; return join(join(cap, bun, 0.06), band, 0.03); },
  (x, y, z) => { const X = abs(x), cap = both(skull(x, y, z) - 0.12 - 0.05 * smooth(0.3, 0.8, y), z > 0.28 ? mix(-9, 0.24 - y, smooth(0.28, 0.34, z)) * 1 : -1, 0.03), s = both(both(egg(x, y + 0.1, z + 0.12, 0.84, 1.1, 0.86), y - 0.5, 0.3), -0.72 - y - 0.1 * (z + 0.1), 0.06); let d = join(cap, s, 0.16); d = carve(d, egg(x, y + 0.5, z - 0.62, 0.55, 0.78, 0.62), 0.05); return d - strand(x, y * 0.3, z, 1.2); },
];
const COVER = { 1: 0.2, 2: 0.44, 4: 0.16, 5: 0.34, 7: 0.16, 9: 0.2 }; // chapeaux qui couvrent le crâne : hauteur du bord
const hair = (i, hat) => { const c = COVER[hat]; return piece(`cheveux${i}-${c ?? ''}`, () => { const g = HAIR[i], f = c === undefined ? g : (x, y, z) => { const lid = skull(x, y, z) - 0.008, v = g(x, y, z), k = smooth(c - 0.12, c + 0.04, y + 0.1 * z); return mix(v, max(v, lid), k); }; const tall = i === 4 && c === undefined, long = i === 2;
  return dress(headSpace(blob(f, [0, long ? -1.8 : i === 6 ? -0.95 : -0.75, -1.25], [i === 3 ? 1.1 : 0.95, tall ? 1.55 : i === 3 ? 1.45 : 1.3, i === 4 ? 1.2 : 0.95], long ? [0.098, 0.13, 0.098] : i === 6 ? [0.098, 0.105, 0.098] : i === 3 ? [0.098, 0.098, 0.098] : i === 4 ? [0.05, 0.09, 0.09] : [0.088, 0.088, 0.088])), 15, { bone: 'head', kit: (K, j, x, y, z) => { K[j + 1] = i; } }); }); };
const moustache = () => piece('moustache', () => dress(headSpace(blob((x, y, z) => { const X = abs(x); return join(rod(X, y, z, [0.03, -0.45, 0.76], [0.19, -0.5, 0.66], 0.052, 0.04), rod(X, y, z, [0.19, -0.5, 0.66], [0.3, -0.585, 0.53], 0.04, 0.018), 0.04) + 0.008 * sin(X * 90 + y * 30); }, [0, -0.66, 0.44], [0.36, -0.36, 0.86], [0.035, 0.035, 0.035])), 15, { bone: 'head' }));

// ---------- Chapeaux et lunettes ----------
const lathe = (pts, n = 24) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n), ball = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b), tube = (a, b, h, n = 14, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open), ring = (r, t, n = 24, m = 6) => new THREE.TorusGeometry(r, t, m, n), box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const around = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * TAU)), sides = f => [f(1), f(-1)], LEAN = -0.13; // les chapeaux penchent un peu en arrière
const OVAL = [0.94, 1, 1.13]; // un crâne est plus long que large
const shape = (draw, d = 0.03) => { const s = new THREE.Shape(); draw(s); return s.holes, new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 8 }); };
const heartOn = (k, s) => { s.moveTo(0, -0.17 * k); s.bezierCurveTo(-0.28 * k, 0.02 * k, -0.18 * k, 0.22 * k, 0, 0.09 * k); s.bezierCurveTo(0.18 * k, 0.22 * k, 0.28 * k, 0.02 * k, 0, -0.17 * k); }, starOn = (k, s) => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + HP, q = (i % 2 ? 0.1 : 0.21) * k; s[i ? 'lineTo' : 'moveTo'](cos(a) * q, sin(a) * q); } s.closePath(); };
// La visière suit le bord de la calotte (même repère qu'elle), puis avance en descendant
const visor = () => { const g = new THREE.PlaneGeometry(1, 1, 18, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) + 0.5, a = u * 1.12, r = mix(0.72, 1.16 - 0.24 * u * u, v); p.setXYZ(i, sin(a) * r, 0.2 - 0.07 * u * u * v - 0.17 * v, cos(a) * r * 1.19); } g.computeVertexNormals(); return g; };
const brim = (r0, r1, curl) => { const g = new THREE.RingGeometry(r0, r1, 40, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), q = (hypot(x, y) - r0) / (r1 - r0), s = abs(x) / hypot(x, y); p.setXYZ(i, x * 0.94, curl * q * q * s * s - 0.05 * q * (1 - s * s), -y * 1.12); } g.computeVertexNormals(); return g; };
const turned = (g, inside) => { const q = g.clone(); if (inside) { const n = q.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); } return q; };
const INK = '#1d1f24', WHITE = '#efece4', GOLD = '#d9a441';
// null dans la couleur : la couleur choisie par le joueur
const HATS = [() => [],
  () => [[lathe([[0.74, 0.16], [0.745, 0.3], [0.72, 0.5], [0.62, 0.74], [0.42, 0.92], [0.16, 1.01], [0.001, 1.02]]), 16, null, [0, 0, -0.07], [LEAN, 0, 0], [1, 1.04, 1.19]], [visor(), 16, null, [0, 0, -0.07], [LEAN, 0, 0]], [ball(0.05, 10, 6), 16, null, [0, 1.08, -0.21], [0, 0, 0], [1, 0.6, 1]], [ring(0.735, 0.022, 30, 5), 16, null, [0, 0.2, -0.07], [HP + LEAN, 0, 0], [1, 1.19, 1]]],
  () => [[lathe([[0.71, 0.4], [0.68, 0.8], [0.7, 1.25], [0.75, 1.6], [0.73, 1.63], [0.001, 1.64]], 36), 17, INK, [0, 0, -0.14], [LEAN, 0, 0], OVAL], [lathe([[0.7, 0.42], [1.02, 0.44], [1.09, 0.5], [1.05, 0.47], [0.7, 0.46]], 36), 17, INK, [0, 0, -0.14], [LEAN, 0, 0], OVAL], [lathe([[0.715, 0.46], [0.712, 0.5], [0.695, 0.7], [0.685, 0.7]], 36), 17, null, [0, 0, -0.14], [LEAN, 0, 0], OVAL]],
  () => [[new THREE.ConeGeometry(0.44, 1.05, 26, 3, true), 27, null, [0, 1.42, -0.12], [LEAN, 0, 0]], [ring(0.44, 0.035, 26, 6), 18, WHITE, [0, 0.91, -0.05], [HP + LEAN, 0, 0]], [ball(0.12, 12, 8), 18, WHITE, [0, 1.95, -0.19]]],
  () => [[lathe([[0.77, 0.2], [0.77, 0.42], [0.73, 0.62], [0.62, 0.86], [0.4, 1.06], [0.14, 1.15], [0.001, 1.16]]), 18, null, [0, 0, -0.1], [LEAN, 0, 0], OVAL], [lathe([[0.75, 0.1], [0.8, 0.11], [0.825, 0.2], [0.82, 0.34], [0.79, 0.4], [0.74, 0.4]]), 18, null, [0, 0, -0.1], [LEAN, 0, 0], OVAL], [ball(0.19, 14, 10), 26, WHITE, [0, 1.26, -0.28]]],
  () => [[lathe([[0.74, 0.34], [0.72, 0.6], [0.66, 0.9], [0.58, 1.08], [0.4, 1.13], [0.001, 1.04]], 32), 17, null, [0, 0, -0.12], [LEAN, 0, 0], [0.9, 1, 1.14]], [brim(0.7, 1.32, 0.42), 17, null, [0, 0.4, -0.12], [LEAN * 0.6, 0, 0]], [lathe([[0.752, 0.38], [0.752, 0.48], [0.735, 0.5]], 32), 13, INK, [0, 0, -0.12], [LEAN, 0, 0], [0.9, 1, 1.14]]],
  () => [[lathe([[0.63, 0.62], [0.655, 0.62], [0.69, 0.9], [0.67, 0.9], [0.63, 0.62]], 36), 25, GOLD, [0, 0, -0.12], [LEAN, 0, 0], OVAL], ...around(8, a => [new THREE.ConeGeometry(0.155, 0.36, 4, 1), 25, GOLD, [sin(a) * 0.645, 1.05 + cos(a) * 0.085, cos(a) * 0.77 - 0.23], [LEAN, a, 0], [1, 1, 0.28]]), ...around(8, a => [ball(0.045, 6, 4), 25, GOLD, [sin(a) * 0.645, 1.25 + cos(a) * 0.085, cos(a) * 0.77 - 0.25]]), ...around(8, a => [ball(0.055, 6, 4), 24, null, [sin(a) * 0.66, 0.75 + cos(a) * 0.09, cos(a) * 0.79 - 0.21]])],
  () => [[lathe([[0.77, 0.16], [0.76, 0.42], [0.7, 0.7], [0.52, 0.98], [0.34, 1.14], [0.3, 1.18]]), 26.5, null, [0, 0, -0.1], [LEAN, 0, 0], OVAL], ...[[0, 1.14, -0.25, 0.33], [0.14, 1.24, -0.28, 0.28], [0.32, 1.24, -0.32, 0.23], [0.5, 1.13, -0.34, 0.18], [0.64, 0.96, -0.35, 0.14], [0.73, 0.78, -0.34, 0.11]].map(([x, y, z, r]) => [ball(r, 10, 6), 26.5, null, [x, y, z]]), [ball(0.17, 12, 8), 26, WHITE, [0.79, 0.6, -0.33]], [ring(0.77, 0.115, 30, 8), 26, WHITE, [0, 0.19, -0.1], [HP + LEAN, 0, 0], [0.95, 1.12, 1]]],
  () => [[new THREE.TorusGeometry(0.73, 0.035, 6, 24, PI), 24, INK, [0, 0.28, -0.1], [-0.1, 0, 0], [1, 1, 1.3]], ...sides(s => [new THREE.CapsuleGeometry(0.17, 0.72, 6, 14), 26.5, null, [s * 0.34, 1.52, -0.16], [-0.12, 0, s * -0.17], [1, 1, 0.42]]), ...sides(s => [new THREE.CapsuleGeometry(0.095, 0.62, 5, 12), 26.5, '#f0c3c0', [s * 0.345, 1.5, -0.08], [-0.12, 0, s * -0.17], [1, 1, 0.3]])],
  () => [[lathe([[0.79, 0.16], [0.79, 0.36], [0.75, 0.62], [0.62, 0.86], [0.4, 1.02], [0.14, 1.08], [0.001, 1.085]]), 9, '#64714a', [0, 0, -0.11], [LEAN, 0, 0], OVAL], [lathe([[0.77, 0.14], [0.825, 0.15], [0.83, 0.22], [0.79, 0.25]]), 17, '#34422d', [0, 0, -0.11], [LEAN, 0, 0], OVAL], ...sides(s => [tube(0.018, 0.018, 1.05, 6), 13, INK, [s * 0.6, -0.34, 0.12], [-0.28, 0, s * -0.33]]), [box(0.2, 0.16, 0.04), 24, '#d6bb76', [0, 0.36, 0.79], [LEAN - 0.15, 0, 0]]],
];
const GLASS = (() => { const y = -0.045, z = 0.735, temple = (c, k = 24) => sides(s => [box(0.022, 0.035, 0.78), k, c, [s * 0.585, y + 0.03, 0.27], [0, s * 0.09, 0]]), bridge = c => [box(0.16, 0.022, 0.022), 24, c, [0, y + 0.025, z + 0.045]], hinge = (c, dz = 0) => sides(s => [box(0.16, 0.03, 0.022), 24, c, [s * 0.515, y + 0.035, 0.668 + dz], [0, s * 0.35, 0]]), lens = (g, c, k, dx = 0.262) => sides(s => [g, k, c, [s * dx, y, z - 0.035], [0, s * 0.2, 0]]);
  return [() => [], () => [...lens(ring(0.165, 0.02, 28, 6), null, 24), bridge(null), ...hinge(null), ...temple(null)],
    () => [...lens(shape(s => { s.moveTo(-0.2, 0.1); s.lineTo(0.2, 0.1); s.quadraticCurveTo(0.215, -0.13, 0.02, -0.15); s.quadraticCurveTo(-0.19, -0.14, -0.2, 0.1); }), '#15161b', 24), [box(0.16, 0.035, 0.03), 24, null, [0, y + 0.07, z + 0.02]], ...hinge(null), ...temple(null), ...sides(s => [box(0.4, 0.026, 0.034), 24, null, [s * 0.27, y + 0.112, z - 0.005], [0, s * 0.2, 0]])],
    () => [...lens(shape(s => heartOn(1.15, s)), null, 24), bridge(null), ...hinge(null), ...temple(null)], () => [...lens(shape(s => starOn(1.2, s)), null, 24), bridge(null), ...hinge(null), ...temple(null)],
    () => [...lens(shape(s => { s.moveTo(-0.24, -0.15); s.lineTo(0.24, -0.15); s.lineTo(0.24, 0.15); s.lineTo(-0.24, 0.15); }, 0.02), WHITE, 24), [box(0.16, 0.13, 0.03), 24, WHITE, [0, y + 0.06, z]], ...sides(s => [box(0.35, 0.18, 0.03), 24, s < 0 ? '#e03a30' : '#1b8fe0', [s * 0.27, y, z + 0.005], [0, s * 0.2, 0]]), ...hinge(WHITE), ...temple(WHITE)]]; })();
const fixed = (key, list) => piece(key, () => parts(list()));
const bow = () => piece('nœud', () => parts([...sides(s => [ball(0.03, 10, 8), 17, INK, [s * 0.027, 1.437, 0.082], [0, 0, s * 0.25], [1, 0.62, 0.45]]), [ball(0.012, 8, 6), 17, INK, [0, 1.437, 0.089]]], 'chest', false));
const belt = () => piece('ceinture', () => parts([[lathe([[0.168, 0], [0.172, 0.006], [0.172, 0.036], [0.168, 0.042]], 30), 13, '#2a3024', [0, 1.0, -0.005], [0, 0, 0], [1.03, 1, 0.8]], [box(0.05, 0.045, 0.012), 25, '#b9a468', [0, 1.02, 0.137]]], 'spine', false));
const medal = color => parts([[tube(0.045, 0.045, 0.012, 22), 25, color, [0, 1.19, 0.165], [HP - 0.1, 0, 0]], [ring(0.036, 0.004, 22, 5), 25, color, [0, 1.1905, 0.173], [-0.1, 0, 0]], ...sides(s => [box(0.022, 0.2, 0.005), 2, '#a93f36', [s * 0.045, 1.305, 0.15], [-0.12, 0, s * -0.42]])], 'chest', false);

// ---------- Une seule matière pour tout : peau, yeux, tissus, cuir, cheveux. kit.x dit laquelle ----------
const TISSU = /* glsl */`
varying vec4 vKit; varying vec3 vRest; float hR, hM, hB; 
float line(float v, float w) { float a = fwidth(v); return 1. - smoothstep(w, w + a + .0006, abs(v)); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 camo(vec3 p) { float a = texture2D(uNoise, p.xy * 1.1 + p.z * .7).r, b = texture2D(uNoise, p.yx * 1.6 + p.z + .4).r; vec3 c = vec3(.155, .185, .085); c = mix(c, vec3(.05, .075, .035), smoothstep(.52, .55, a)); c = mix(c, vec3(.33, .27, .15), smoothstep(.57, .6, b)); return mix(c, vec3(.022, .026, .02), smoothstep(.6, .63, texture2D(uNoise, p.xy * 1.9 + .7).r)); }
void tissu(inout vec3 c) {
  float k = vKit.x; vec3 p = vRest; float n = texture2D(uNoise, p.xy * 2.3 + p.z * 1.7).r - .5, fine = texture2D(uNoise, (p.xy + p.zx) * 6.).g - .5, near = 1. / (1. + length(vViewPosition) * .05), A = smoothstep(.47, .53, vKit.z), run = mix(1.5 - p.y, vKit.y, A), front = smoothstep(.0, .03, p.z) * (1. - A), seam = line(vKit.z - .5, .012);
  hR = .86; hM = 0.; hB = fine * .0007;
  if (k < 1.) { c *= 1. + n * .12; hR = .52; hB = fine * .0003; if (p.y < 1.2) c = mix(c, c * vec3(1.06, .84, .8), .25 + n * .4); }                          // peau
  else if (k > 18.9 && k < 19.5) { c *= vec3(1.04, .82, .78) * (1. + n * .1); hR = .5; }                                                  // oreilles
  else if (k < 2.5) { c *= 1. + n * .14; if (p.y > 1.4) c *= 1. - .25 * line(length(vec2(p.x, p.z + .016)) - .083, .0012); }
  else if (k < 3.5) { float t = fract((run + mix(0., .06, A)) / .072); hB = pow(abs(sin(t * PI)), .5) * .006 + n * .003; c *= .72 + .34 * smoothstep(0., .22, min(t, 1. - t)); c *= 1. + n * .16; hR = .42; float z = line(p.x, .0045) * front; c = mix(c, vec3(.62), z * step(.35, fract(p.y * 130.))); hM = z * .8; hB -= line(p.x, .012) * front * .002; }   // doudoune
  else if (k < 4.5) { c *= 1. + n * .16 + fine * .14; hR = .95; float pk = max(abs(p.x) - .088, abs(p.y - .965) - .05 + max(0., abs(p.x) - .05) * .9); c *= 1. - .42 * line(pk, .0016) * front; c *= 1. - .16 * smoothstep(.895, .885, p.y) * (1. - A) * (.6 + .4 * sin(atan(p.x, p.z) * 90.)); float s = line(abs(p.x) - .032 - (1.43 - p.y) * .05, .0035) * front * step(1.27, p.y) * step(p.y, 1.43); c = mix(c, vec3(.85), s); hB += s * .003; c *= 1. - .3 * line(vKit.y - .46, .0015) * A; } // sweat
  else if (k < 5.5) { c *= 1. + fine * .1; hR = .62; float v = smoothstep(1.09, 1.44, p.y) * .062, open = (1. - smoothstep(v - .002, v, abs(p.x))) * front * step(1.09, p.y), lap = (1. - smoothstep(v + .03, v + .032, abs(p.x) + .012 * step(1.33, p.y) * step(p.y, 1.345))) * front * step(1.09, p.y); vec3 sat = c * .55; c = mix(c, sat, lap); hR = mix(hR, .3, lap); hB += lap * .004; c = mix(c, vec3(.82, .81, .78), open); hR = mix(hR, .8, open); hB -= open * .004; c *= 1. - .5 * line(p.x, .0012) * front * step(p.y, 1.09); c = mix(c, vec3(.02), (1. - smoothstep(.006, .008, length(vec2(p.x - .012, mod(p.y, .07) - .035)))) * front * step(p.y, 1.09) * step(.93, p.y)); c = mix(c, vec3(.01), (1. - smoothstep(.0035, .005, length(vec2(p.x, mod(p.y, .06) - .03)))) * open); } // smoking
  else if (k < 6.5) { float t = abs(fract(run / .05) - .5); vec3 w = vec3(.80, .77, .70); c = mix(w, c, smoothstep(.27, .285, t) * step(.06, run) ); c *= 1. + n * .12; }              // marinière
  else if (k < 7.5) { vec2 q = mix(vec2(atan(p.x, p.z) * .16, p.y), vec2(p.z * 1.1, vKit.y), step(.5, A)) * 15.; vec2 g = floor(q), f = fract(q) - .5 - (vec2(hash2(g), hash2(g + 7.)) - .5) * .35; float a = atan(f.y, f.x) + hash2(g) * 6., r = length(f), pet = .25 + .1 * cos(a * 5.); float d = fwidth(r) + .01; vec3 base = c; c = mix(c, base * .45 + vec3(0., .035, .01), smoothstep(.44 + d, .44 - d, r) * step(.6, hash2(g + 3.)) * .5); c = mix(c, vec3(.88, .85, .8), smoothstep(pet + d, pet - d, r)); c = mix(c, vec3(.9, .55, .08), smoothstep(.09 + d, .09 - d, r)); c *= 1. + n * .12; c *= 1. - .45 * line(p.x, .0012) * front; float b = (1. - smoothstep(.0045, .006, length(vec2(p.x - .006, mod(p.y, .085) - .04)))) * front; c = mix(c, vec3(.9), b); } // chemise à fleurs
  else if (k < 8.5) { float arm = A, v = .012 + smoothstep(1.16, 1.43, p.y) * .07, shirt = max(arm, (1. - smoothstep(v - .002, v, abs(p.x))) * front); vec2 q = vec2(atan(p.x, p.z) * .17, p.y) * 150.; vec2 g = floor(q); float h = hash2(g), tw = pow(.5 + .5 * sin(h * 60. + uT * (1.5 + h * 2.) + dot(cameraPosition, vec3(.5))), 14.); vec3 s = c * (.55 + .75 * h) + tw * vec3(.9); c = mix(s, vec3(.80, .78, .72) * (1. + n * .1), shirt); hR = mix(.28, .85, shirt); hM = mix(.45, 0., shirt); hB = mix(h * .002, hB, shirt); c *= 1. - .4 * line(abs(p.x) - v, .002) * front * (1. - arm); c = mix(c, vec3(.3), (1. - smoothstep(.0035, .005, length(vec2(p.x, mod(p.y, .07) - .03)))) * front); } // gilet à paillettes
  else if (k < 9.5) { c = camo(p * 1.25); c *= 1. + fine * .15; c *= 1. - .4 * line(p.x - .004, .0014) * front * step(1., p.y) * step(p.y, 1.5); } // camouflage
  else if (k < 10.5) { c *= .9 + n * .3 + fine * .18; c = mix(c, c * 1.35 + .03, smoothstep(.12, .0, abs(p.y - .58)) * smoothstep(.0, .08, p.z) * .45); float s = line(abs(p.x) - .11 - (1. - p.y) * .25, .0013) * step(.9, p.y) * step(0., p.z); c = mix(c, vec3(.55, .35, .12), min(s, 1.) * .5 * step(.9, p.y)); hR = .9; } // jean
  else if (k < 11.5) { float s = smoothstep(.009, .007, abs(abs(p.z + .004) - .014)) * step(.1, abs(p.x)); c = mix(c * (1. + n * .15), vec3(.85), s * step(.16, p.y)); hR = .72; }                                                            // jogging
  else if (k < 12.5) { vec2 q = vec2(atan(p.x - sign(p.x) * .1, p.z) * .09 + .5, p.y) / .062; vec2 f = abs(fract(q) - .5); float a = smoothstep(.3, .32, f.x), b = smoothstep(.3, .32, f.y); c *= 1. - .38 * a - .38 * b; c = mix(c, vec3(.85, .8, .65), (smoothstep(.03, .015, f.x) + smoothstep(.03, .015, f.y)) * .55); hB += fine * .001; } // carreaux
  else if (k < 13.5) { float sole = smoothstep(.030, .028, p.y) * step(p.y, .4), lace = 0.; c *= .9 + n * .35 + fine * .12; hB = fine * .0009 + n * .002; hR = .55; if (p.y < .3) { float w = abs(abs(p.x) - .108 - p.z * .06); lace = smoothstep(.024, .021, w) * smoothstep(.045, .055, p.z + (p.y - .08) * .6) * step(.055, p.y) * smoothstep(.115, .105, p.z); c = mix(c, c * .6, lace); c = mix(c, vec3(.8), lace * smoothstep(.55, .7, abs(sin((p.y * 1.2 - p.z * .5) * 190.))) * smoothstep(.022, .016, w)); c *= 1. - .35 * line(p.y - .052 + p.z * .05, .0015) * (1. - lace); c = mix(c, vKit.y < .5 ? vec3(.72, .71, .67) : vec3(.035, .033, .032), sole); hR = mix(hR, .9, sole); hB += sole * step(.5, fract(p.z * 45.)) * .003; } } // cuir, semelles, lacets
  else if (k < 14.5) { hR = .35; if (p.z > .14) { hB = abs(sin(p.x * 130.)) * .004; c *= .8 + .2 * abs(sin(p.x * 130.)); } }                                            // palmes
  else if (k < 15.5) { float a = atan(p.x, p.z + .02), s = texture2D(uNoise, vec2(a * 4.6, p.y * .7)).g, t = texture2D(uNoise, vec2(a * 11.3, p.y * 1.6 + .3)).g; if (abs(vKit.y - 3.) < .5) { s = texture2D(uNoise, p.xy * 7. + p.z * 5.).g; t = s; } c *= .58 + s * .6 + (t - .5) * .5; hB = (s + t) * .0014; hR = .62 + (t - .5) * .3; } // cheveux
  else if (k > 27.5) { c = mix(c, vec3(.03), .5 * step(p.y, .03)); hR = .7; }                                                                        // claquettes
  else if (k < 16.5) { c *= 1. + n * .1; hB += sin(atan(vKit.y, vKit.w) * 3.) * .0; c *= 1. - .28 * line(fract(atan(vKit.y, vKit.w + .1) / 6.2832 * 6. + .25) - .5, .004) * step(.25, vKit.z); hR = .84; }       // casquette
  else if (k < 17.5) { c *= 1. + fine * .22 + n * .1; hR = .9; hB = fine * .0012; }                                                                                          // feutre
  else if (k < 18.5) { float a = atan(vKit.y, vKit.w + .1) * 26.; float r = sin(a), q = sin(vKit.z * 90. + step(0., r) * 1.57); hB = abs(r) * .0018 + q * .0004; c *= .74 + .3 * abs(r) + q * .04; hR = .97; } // tricot
  else if (k < 24.5) { c *= 1. + n * .04; hR = .13; hB = 0.; }                                                                           // verre et plastique
  else if (k < 25.5) { hR = .22; hM = .95; hB = n * .001; }                                                                              // métal
  else if (k < 26.2) { hB = fine * .005; c *= .86 + fine * .5; hR = 1.; }                                                                 // fourrure
  else if (k < 26.9) { hB = fine * .0015; c *= .95 + fine * .3; hR = .95; }                                                                // velours
  else { float s = smoothstep(-.12, .0, sin((vKit.z * 1.6 + atan(vKit.y, vKit.w + .12) * .32) * 12.)); c = mix(vec3(.85), c, s); hR = .4; hB = 0.; }                       // chapeau de fête
  if (k > 1.9 && k < 14.5) { float l = dot(c, vec3(.3, .59, .11)); c = max(vec3(0.), mix(vec3(l), c, 1. + .4 * smoothstep(28., 55., length(vViewPosition)))); } // couleurs plus franches de loin
  if (k > 1.9 && k < 9.5) { c *= 1. - .22 * seam; hB -= .0015 * seam; }
  hB *= near;
}
// Le visage, dessiné dans le repère de la tête : sourcils, yeux, lèvres, rougeurs
void visage(inout vec3 c, vec3 q, float e, vec3 poil, float ras) {
  float X = abs(q.x), s = sign(q.x), n = texture2D(uNoise, q.xy * .9 + q.z * .4).r - .5, pore = texture2D(uNoise, q.xy * 5.).g - .5; vec3 skin = c; hR = .5; hM = 0.; hB = pore * .00022; float fr = smoothstep(.25, .45, q.z);
  c *= 1. + n * .1 + pore * .06; c = mix(c, c * vec3(1.1, .72, .68), fr * (.55 * exp(-dot(vec2(X - .36, q.y + .26), vec2(X - .36, q.y + .26)) * 26.) + .5 * exp(-dot(vec2(q.x, q.y + .33), vec2(q.x, q.y + .33)) * 60.)));
  c *= 1. - fr * .22 * exp(-pow((X - .265) / .17, 2.) - pow((q.y + .03) / .1, 2.)); if (ras > .2) c = mix(c, poil * .6 + skin * .25, .45 * smoothstep(-.12, .05, q.y - .42 * smoothstep(.25, .5, q.z) - .1));
  // Sourcils
  float bx = (X - .27) / .165, by = q.y - (e == 3. ? .085 : .125) - .03 * (1. - bx * bx) - (e == 2. ? .03 : 0.) + (e == 1. && s < 0. ? .03 : 0.), bw = .030 * (1. - .55 * smoothstep(-.2, 1., bx)); float br = smoothstep(bw + .014, bw - .008, abs(by)) * smoothstep(1.06, .85, abs(bx)) * fr; c = mix(c, poil * .55, br * (.78 + .5 * (texture2D(uNoise, vec2(q.x * 9. + q.y * 7., q.y * 2.)).g - .5)));
  // Yeux
  vec2 u = vec2((X - .265) / .128, q.y + .045 - (X - .265) * .07); float shut = e == 5. || (e == 1. && s < 0.) ? 1. : 0., lid = e == 3. ? .024 : e == 2. ? .040 : .058, w = max(0., 1. - u.x * u.x), hi = lid * pow(w, .7), lo = -(e == 2. ? .028 : .043) * pow(w, .9), a = fwidth(q.y) + .002, inn = smoothstep(-a, a, hi - u.y) * smoothstep(-a, a, u.y - lo) * step(abs(u.x), 1.) * fr * (1. - shut);
  vec3 iris = mix(vec3(.10, .045, .018), vec3(.09, .2, .28), step(.52, fract(poil.r * 37. + skin.g * 11.))); float r = length(vec2(X - .265 - s * .0, u.y - .004)); vec3 eye = vec3(.62, .58, .55) * (1. - .35 * smoothstep(.7, 1., abs(u.x))); eye = mix(eye, iris * (.55 + 1.3 * smoothstep(.02, .05, r)), smoothstep(.060 + a, .060 - a, r)); eye = mix(eye, iris * .18, smoothstep(.012, .0, abs(r - .058))); eye = mix(eye, vec3(.006), smoothstep(.026 + a, .026 - a, r)); eye *= .45 + .55 * smoothstep(0., .035, hi - u.y); eye += vec3(1.1) * smoothstep(.013 + a, .013 - a, length(vec2(q.x - s * .265 - .02, u.y - .024)));
  c = mix(c, eye, inn); hR = mix(hR, .12, inn); hB *= 1. - inn;
  float lash = smoothstep(.011 + a, .003, abs(u.y - (shut > .5 ? lo * .55 : hi))) * smoothstep(1.06, .96, abs(u.x)) * fr; c = mix(c, vec3(.018, .012, .01), lash * .88); c *= 1. - .25 * smoothstep(.014, .002, abs(u.y - lo)) * smoothstep(1., .85, abs(u.x)) * fr * (1. - shut); c *= 1. - .22 * smoothstep(.016, .002, abs(u.y - hi - .034)) * smoothstep(1.1, .8, abs(u.x)) * fr;
  // Bouche
  float up = e < 2. ? .05 : e == 2. ? .075 : e == 3. ? -.012 : .02, ww = .235 + max(0., up) * .4, my = -.565 + up * pow(X / .24, 2.) * 1.6, m = X / ww, my2 = q.y - my, edge = max(0., 1. - m * m), cup = .012 * exp(-pow(X / .03, 2.)), op = e == 2. ? 1. : 0., top = (.066 - cup) * pow(edge, .75) + op * .03, bot = -.088 * pow(edge, .7) - op * .095; float lips = smoothstep(.01, -.006, my2 - top) * smoothstep(-.014, .006, my2 - bot) * step(m, 1.) * fr; c = mix(c, skin * vec3(.80, .40, .38), lips * .72); hR = mix(hR, .36, lips);
  float cut = smoothstep(.011 + a, .002, abs(my2 + .002)) * smoothstep(1.06, .9, m) * fr * (1. - op); c = mix(c, skin * vec3(.16, .05, .05), cut * .85);
  if (op > .5) { float ho = smoothstep(.004, -.004, my2 - .035 * edge) * smoothstep(-.004, .004, my2 + .1 * pow(edge, .8)) * step(m, .96) * fr; vec3 in_ = vec3(.045, .008, .01); in_ = mix(in_, vec3(.35, .09, .09), smoothstep(-.05, -.085, my2) * smoothstep(.7, .3, m)); in_ = mix(in_, vec3(.60, .57, .51) * (1. - .25 * line(fract(q.x * 15.) - .5, .03)), smoothstep(-.038, -.03, my2)); c = mix(c, in_, ho); hR = mix(hR, .25, ho); }
  c *= 1. - .6 * smoothstep(.03, .012, length(vec2((X - .046) * .8, q.y + .392))) * smoothstep(.6, .7, q.z);
}
`;
// fige : pour un corps posé une fois pour toutes (pilotes), dont la place d'origine est gardée dans « rest »
const shared = [];
export const skin = (fige = false) => (shared[+fige] ||= pbr({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }, {
  key: fige ? 'humain figé' : 'humain', kart: true, vpars: `attribute vec4 kit; ${fige ? 'attribute vec3 rest; ' : ''}varying vec4 vKit; varying vec3 vRest;`, vert: `vKit = kit; vRest = ${fige ? 'rest' : 'position'};`, pars: TISSU,
  color: `if (vKit.x > 29.5) { float e = floor(vKit.x - 29.9); vec3 q = vec3(vRest.x, vRest.y - ${BIND.head.p.y.toFixed(4)}, vRest.z - ${BIND.head.p.z.toFixed(4)}) / ${HU} - vec3(0., ${CY}, ${CZ}); visage(diffuseColor.rgb, q, e, vKit.yzw, fract(vKit.x + .1)); } else tissu(diffuseColor.rgb);`,
  rough: 'roughnessFactor = hR;', metal: 'metalnessFactor = hM;', normal: 'normal = bumpy(normal, hB, 2.2);', glow: `totalEmissiveRadiance += diffuseColor.rgb * uFill;
  { // Vus de loin, les joueurs se détachent du décor : liseré clair, et un peu plus de lumière la nuit
    float far = smoothstep(28., 55., length(vViewPosition)), night = smoothstep(.24, .5, max(uFill.r, max(uFill.g, uFill.b))), rim = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.2);
    ${fige ? 'far *= 1. - .85 * smoothstep(.3, .7, dot(diffuseColor.rgb, vec3(.3, .59, .11)));' : ''} // au volant, les tissus clairs ressortent déjà assez
    totalEmissiveRadiance += far * (diffuseColor.rgb * (.1 + .4 * night) + mix(diffuseColor.rgb, vec3(1.), .55) * rim * (.75 + .35 * night)); }`,
}));

// ---------- Assemblage ----------
const LOIN = 1.66;
const pickIn = (l, v) => l[(v | 0) % l.length], Cl = new THREE.Color();
const CLAIR = { '#ffe0c7': '#eebb9c' }; // la peau la plus claire virait à la craie sous le soleil du jeu
// Morceaux d'un joueur : [morceau, couleur]
function wardrobe(look = {}, face = null) {
  const { COLORS, SKINS, HAIRC } = window.Looks, n = (k, m) => ((look?.[k] | 0) % m + m) % m, col = k => pickIn(COLORS, look?.[k]), peau = CLAIR[pickIn(SKINS, look?.skin)] || pickIn(SKINS, look?.skin), poil = pickIn(HAIRC, look?.hairC);
  const e = face ?? (look?.face === 'ko' ? 5 : n('face', 5)), t = n('top', 8), p = n('pants', 7), s = n('shoes', 5), h = n('hair', 7), c = n('hat', 10), body = [], head = [[visage(e), peau, { face: 1, poil: h ? poil : HAIRC[1], ras: h > 0 }], [ears(), peau]], put = (L, list, color) => list.forEach(m => L.push([m, m.color ?? color]));
  if (h) head.push([hair(h, c), poil]); if (e === 4) head.push([moustache(), h ? poil : HAIRC[0]]); put(head, fixed('chapeau' + c, HATS[c]), col('hatC')); put(head, fixed('lunettes' + n('glasses', 6), GLASS[n('glasses', 6)]), col('glassesC'));
  body.push([neck(), peau], [hands(), peau], [piece('main droite', () => mirror(hands())), peau], [top(t), t === 7 ? '#64714a' : col('topC')], [pants(p), p === 6 ? '#53603f' : col('pantsC')], [shoes(s), col('shoesC')]);
  if (t === 0 || t === 5) body.push([bareArms(), peau]); if (p === 1 || p === 3) body.push([bareLegs(), peau]); if (s === 2) body.push([bareFeet(), peau]); if (t === 3) put(body, bow()); if (t === 7) put(body, belt());
  return { body, head };
}
function sew(list) { // coud les morceaux en une seule surface
  let n = 0, m = 0; for (const [q] of list) { n += q.pos.length / 3; m += q.idx.length; } const G = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), kit = new Float32Array(n * 4), sw = new Float32Array(n * 4), si = new Uint8Array(n * 4), idx = new (n > 65535 ? Uint32Array : Uint16Array)(m); let a = 0, b = 0;
  for (const [q, c, o] of list) { const k = q.pos.length / 3; pos.set(q.pos, a * 3); nor.set(q.nor, a * 3); kit.set(q.kit, a * 4); sw.set(q.skinW, a * 4); si.set(q.skinI, a * 4); for (let i = 0; i < q.idx.length; i++) idx[b + i] = q.idx[i] + a; if (o?.face) { Cl.set(o.poil); for (let i = a; i < a + k; i++) { kit[i * 4] += o.ras ? 0.3 : 0; kit[i * 4 + 1] = Cl.r; kit[i * 4 + 2] = Cl.g; kit[i * 4 + 3] = Cl.b; } } Cl.set(c); for (let i = a; i < a + k; i++) Cl.toArray(col, i * 3); a += k; b += q.idx.length; }
  for (const [k, v, s] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['kit', kit, 4], ['skinWeight', sw, 4]]) G.setAttribute(k, new THREE.BufferAttribute(v, s)); G.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); G.setIndex(new THREE.BufferAttribute(idx, 1)); return G;
}
/** Un adulte habillé : { mesh, bones }. Un seul maillage, une seule matière partagée. extra : morceaux en plus (médaille…) */
export function humain(look, { shadow = true, medaille = null, fin = false } = {}) {
  GROS = fin ? 1 : LOIN;   const w = wardrobe(look), G = sew([...w.body, ...w.head, ...(medaille ? medal(medaille).map(m => [m, m.color]) : [])]), sk = skeleton(), mesh = new THREE.SkinnedMesh(G, skin()); mesh.add(sk.bones[0]); mesh.bind(sk, new THREE.Matrix4()); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = shadow;
  const bones = Object.fromEntries(sk.bones.map(b => [b.name, b])), M = new THREE.Matrix4(), T = new THREE.Matrix4(), P = V3();
  // Après chaque image d'animation : les semelles se posent au sol. lift : hauteur laissée entre deux foulées.
  // Le lecteur n'écrit que ce qui change : on repart de sa dernière valeur, jamais de la nôtre.
  let raw = 0, ours = NaN; const sole = (ground, lift = 0) => {
    const o = bones.hips.position; if (o.y !== ours) raw = o.y; o.y = raw;
    bones.hips.updateMatrix(); let m = 9; for (const s of 'lr') { M.copy(bones.hips.matrix); for (const n of ['upperleg', 'lowerleg', 'foot', 'toes']) { const b = bones[n + s]; b.updateMatrix(); M.multiply(b.matrix); if (SOLE[n + s]) for (const q of SOLE[n + s]) m = min(m, P.copy(q).applyMatrix4(M).y); } }
    if (m < 0 || ground) o.y -= m < 0 ? m : max(0, m - lift); ours = o.y; return m;
  };
  // L'arme garde le canon devant le joueur, quels que soient le geste et le fondu en cours : penchée vers le bas au repos, à plat en visant
  let tilt = 0.28; const all = new THREE.Quaternion(), front = new THREE.Quaternion(), X = V3(1, 0, 0); const hold = (arm, aim, dt = 1 / 60) => { tilt += ((aim ? 0 : 0.28) - tilt) * (1 - exp(-14 * dt)); all.identity(); for (let b = arm.parent; b?.isBone; b = b.parent) all.premultiply(b.quaternion); arm.quaternion.copy(all.invert()).multiply(front.setFromAxisAngle(X, tilt)); };
  return { mesh, skeleton: sk, bones, sole, hold };
}
/** La tête seule, centrée, haute de 2 unités : pour un casque, un sac de couchage, un véhicule. */
export function tete(look, face = null) {
  GROS = 1;   const G = sew(wardrobe(look, face).head), h = BIND.head.p, m = new THREE.Mesh(G, skin()), g = new THREE.Group(); G.deleteAttribute('skinIndex'); G.deleteAttribute('skinWeight'); m.castShadow = m.receiveShadow = true; m.scale.setScalar(1 / HU); m.position.set(0, -h.y / HU - CY, -h.z / HU - CZ); g.add(m); g.dispose = () => G.dispose(); return g; // la matière lit les places d'origine : on déplace l'objet, pas la surface
}
// ---------- Le public : un seul petit personnage, répété, avec trois poses de bras et un visage dessiné sans forme en plus. teinte : 0 fixe, 1 couleur de l'exemplaire, 2 peau, 3 cheveux, 4 pantalon ----------
let fan = null, fanMat = null;
export function spectateur() {
  if (fan) return [fan, fanMat]; GROS = 1; const S = 1.42, pos = [], nor = [], idx = [], col = [], tint = [], add = (m, c, t) => { const a = pos.length / 3; Cl.set(c); for (let i = 0; i < m.pos.length; i += 3) { pos.push(m.pos[i] * S, m.pos[i + 1] * S, m.pos[i + 2] * S); nor.push(m.nor[i], m.nor[i + 1], m.nor[i + 2]); col.push(Cl.r, Cl.g, Cl.b); tint.push(t); } m.idx.forEach(i => idx.push(i + a)); };
  const solid = (g, x, y, z, sx = 1, sy = sx, sz = sx) => { g.scale(sx, sy, sz).translate(x, y, z); return { pos: Array.from(g.attributes.position.array), nor: Array.from(g.attributes.normal.array), idx: Array.from(g.index.array) }; };
  add(blob((x, y, z) => { const X = abs(x); return join(both(both(bust(X, y, z, 0.035), 0.84 - y, 0.03), y - 1.48, 0.03), min(rod(X, y, z, [0.17, 1.37, 0], [0.34, 1.5, 0.06], 0.068, 0.058), rod(X, y, z, [0.34, 1.5, 0.06], [0.38, 1.74, 0.1], 0.058, 0.046)), 0.05); }, [0, 0.76, -0.24], [0.5, 1.84, 0.24], [0.078, 0.078, 0.078]), '#ffffff', 1);
  add(blob((x, y, z) => { const X = abs(x); return both(both(join(max(leg(X, y, z, legR(y) + 0.025), 0.01 - X), both(bust(X, y, z, 0.01), 0.78 - y, 0.04), 0.03), y - 0.96, 0.02), 0.05 - y, 0.02); }, [0, -0.02, -0.22], [0.24, 1.04, 0.22], [0.072, 0.13, 0.072]), '#ffffff', 4);
  add(solid(ball(1, 12, 9), 0, 1.62, 0.01, 0.092, 0.14, 0.108), '#ffffff', 2); add(solid(tube(0.055, 0.06, 0.1, 8, true), 0, 1.49, -0.005), '#ffffff', 2); add(solid(ball(1, 10, 5), 0, 1.665, -0.018, 0.104, 0.115, 0.116), '#ffffff', 3); add(solid(ball(1, 5, 4), 0, 1.605, 0.116, 0.016, 0.03, 0.02), '#ffffff', 2);
  for (const s of [-1, 1]) { add(solid(ball(1, 7, 5), s * 0.385, 1.79, 0.105, 0.042, 0.058, 0.035), '#ffffff', 2); add(solid(ball(1, 7, 5), s * 0.105, 0.045, 0.04, 0.055, 0.05, 0.13), '#2b2624', 0); }
  // Les bras sont modelés en l'air ; on note aussi où va chaque point s'ils pendent (bas) ou s'ils applaudissent (clap)
  const A = V3(0.17, 1.37, 0), C = V3(0.34, 1.5, 0.06), H = V3(0.38, 1.74, 0.1), P = V3(), N = V3(), Q1 = V3(), Q2 = V3(), tourne = (a, b) => new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize()), plus = [];
  for (const [nom, c, h] of [['bas', V3(0.25, 1.14, -0.01), V3(0.275, 0.92, 0.06)], ['clap', V3(0.26, 1.16, 0.06), V3(0.06, 1.25, 0.28)]]) { const a = tourne(C.clone().sub(A), c.clone().sub(A)), b = tourne(H.clone().sub(C), h.clone().sub(c)), p = pos.slice(), n = nor.slice();
    for (let i = 0; i < pos.length; i += 3) { const s = pos[i] < 0 ? -1 : 1, x = abs(pos[i]) / S, y = pos[i + 1] / S, z = pos[i + 2] / S; if (y < 1.28 || x < 0.13) continue; const k = smooth(0.17, 0.25, x + (y - 1.37) * 0.25), q = smooth(1.46, 1.56, y + (x - 0.34) * 0.5); N.set(nor[i] * s, nor[i + 1], nor[i + 2]);
      P.set(x, y, z); Q1.copy(P).sub(A).applyQuaternion(a).add(A); Q2.copy(P).sub(C).applyQuaternion(b).add(c); P.lerp(Q1.lerp(Q2, q), k); p[i] = P.x * s * S; p[i + 1] = P.y * S; p[i + 2] = P.z * S; Q1.copy(N).applyQuaternion(a); Q2.copy(N).applyQuaternion(b); N.lerp(Q1.lerp(Q2, q), k).normalize(); n[i] = N.x * s; n[i + 1] = N.y; n[i + 2] = N.z; } plus.push([nom, p, 3], [nom + 'N', n, 3]); }
  fan = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['teinte', tint, 1], ...plus]) fan.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); fan.setIndex(idx);
  fanMat = pbr({ vertexColors: true, roughness: 0.85 }, { key: 'public', vpars: 'attribute float teinte; attribute vec3 bas, basN, clap, clapN; varying vec2 vFan;', pars: 'varying vec2 vFan;',
    // Le visage : sourcils, yeux, nez, joues et bouche, dessinés sur la tête
    color: `if (vFan.x > 1.5 && vFan.x < 2.5 && vL.z > .05) { vec2 q = vec2(abs(vL.x), vL.y) / 1.42 - vec2(0., 1.6); float oeil = smoothstep(.0125, .0085, length((q - vec2(.035, .022)) * vec2(.8, 1.))), cil = smoothstep(.006, .003, abs(q.y - .049 + abs(q.x - .036) * .25)) * smoothstep(.026, .02, abs(q.x - .036)), rire = step(.45, vFan.y), b = q.y + .062 - q.x * q.x * 9., bouche = smoothstep(.034, .029, q.x) * smoothstep(.0065 + rire * .007, .004 + rire * .006, abs(b)), nez = smoothstep(.02, .006, length((q - vec2(0., -.026)) * vec2(1., .8))), joue = smoothstep(.03, .006, length(q - vec2(.05, -.022)));
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.06, .7, .66), max(nez * .5, joue * .55)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.03, .018, .014), max(oeil, cil * .75)); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.3, .07, .06), vec3(.1, .015, .015), rire), bouche * .9); }`,
    vert: `{ float g = fract(sin(float(gl_InstanceID) * 78.233) * 9731.7); vFan = vec2(teinte, fract(g * 31.)); bool leve = g < .36 || (g < .54 && position.x > 0.) || (g > .54 && g < .7 && position.x < 0.); if (!leve) { transformed = g < .7 ? bas : clap; objectNormal = g < .7 ? basN : clapN; vec3 nn = objectNormal;
#ifdef USE_INSTANCING
 nn = mat3(instanceMatrix) * nn;
#endif
 vNormal = normalize(normalMatrix * nn); } }
  { float h = fract(sin(float(gl_InstanceID) * 12.9898) * 43758.5), j = fract(h * 57.); vec3 peau = h < .4 ? vec3(.85, .5, .33) : h < .7 ? vec3(.66, .36, .21) : h < .88 ? vec3(.36, .17, .085) : vec3(.15, .065, .035), poil = j < .4 ? vec3(.03, .017, .012) : j < .7 ? vec3(.13, .05, .02) : j < .88 ? vec3(.55, .32, .1) : vec3(.4, .4, .42), bas = j < .45 ? vec3(.035, .06, .13) : j < .75 ? vec3(.05) : vec3(.2, .15, .09);
  vColor.rgb = teinte < .5 ? color.rgb : teinte < 1.5 ? vColor.rgb * .8 : teinte < 2.5 ? peau : teinte < 3.5 ? poil : bas; }` });
  return [fan, fanMat];
}
/** Prépare d'avance les morceaux, un par un, pour ne pas figer l'image au début d'une partie. gros : finesse (1 : duels, 2.1 : pilotes) */
export function* prepare(gros = LOIN) { const go = () => { GROS = gros; }; go(); for (let i = 0; i < 8; i++) { top(i); yield; go(); } for (let i = 0; i < 7; i++) { pants(i); yield; go(); } for (let i = 0; i < 5; i++) { shoes(i); visage(i); yield; go(); } for (let i = 1; i < 7; i++) { hair(i, 0); yield; go(); } hands(); yield; go(); neck(); ears(); bareArms(); yield; go(); bareLegs(); bareFeet(); moustache(); yield; go(); }
// ---------- Pour les pilotes et les véhicules (vehicules.js) ----------
/** Tous les morceaux d'une tenue, à la finesse voulue, puis cousus en une surface (encore debout, avec ses poids). */
export const habits = (look, gros) => { GROS = gros; const w = wardrobe(look); return sew([...w.body, ...w.head]); };
/** Une surface lisse à partir d'une distance, sans tenir compte de la finesse en cours. */
export const forme = (...a) => { const g = GROS; GROS = 1; const m = blob(...a); GROS = g; return m; };
export { BIND, NAMES, join, carve, both, egg, rod, smooth };
