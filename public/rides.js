// Outils 3D partagés, garage du téléphone et verres. Les véhicules eux-mêmes sont dans vehicules.js.
import * as THREE from '/three.module.js';
import { buildRide, roue, prepare } from '/vehicules.js';
import { paintwork, studio } from '/film.js';
export { buildRide, roue as fineWheel };
const { COLORS, SKINS } = window.Looks;

// Assemble plusieurs formes colorées en une seule, pour garder un affichage fluide.
// Une pièce : [forme, couleur, x, y, z, rx, ry, rz, échelle x, y, z]
export function merge(parts, kind = null) { // kind(couleur, n°) : [rugosité, métal, vernis], seulement pour l'image cinéma
  const pos = [], nor = [], col = [], sur = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
  let no = 0;
  for (const [geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx] of parts) {
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
    c.set(color);
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); }
    for (let i = 0; i < p.length / 3; i++) col.push(c.r, c.g, c.b);
    if (kind) { const k = kind(color, no++); for (let i = 0; i < p.length / 3; i++) sur.push(...k); }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); if (kind) out.setAttribute('pbr', new THREE.Float32BufferAttribute(sur, 3));
  return out;
}
// Lisse les facettes voisines, mais garde un pli au-delà de l'angle donné
export function weld(g, angle = Math.PI) {
  const p = g.attributes.position, n = p.count, face = new Float32Array(n * 3), map = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), lim = Math.cos(angle) - 1e-4, out = new Float32Array(n * 3), key = i => Math.round(p.getX(i) * 400) * 73856093 ^ Math.round(p.getY(i) * 400) * 19349663 ^ Math.round(p.getZ(i) * 400) * 83492791;
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c); for (let j = i; j < i + 3; j++) { face[j * 3] = b.x; face[j * 3 + 1] = b.y; face[j * 3 + 2] = b.z; const k = key(j), l = map.get(k); l ? l.push(j) : map.set(k, [j]); } }
  const len = i => Math.hypot(face[i * 3], face[i * 3 + 1], face[i * 3 + 2]) || 1;
  for (const l of map.values()) for (const i of l) { let x = 0, y = 0, z = 0; const li = len(i); for (const j of l) { const d = (face[i * 3] * face[j * 3] + face[i * 3 + 1] * face[j * 3 + 1] + face[i * 3 + 2] * face[j * 3 + 2]) / (li * len(j)); if (d >= lim) { x += face[j * 3]; y += face[j * 3 + 1]; z += face[j * 3 + 2]; } } const m = Math.hypot(x, y, z) || 1; out[i * 3] = x / m; out[i * 3 + 1] = y / m; out[i * 3 + 2] = z / m; }
  g.setAttribute('normal', new THREE.BufferAttribute(out, 3)); return g;
}
// Règle la finesse de l'image : on la baisse seulement si cela rend vraiment l'affichage plus fluide.
// Une TV branchée en 30 images par seconde n'y gagne rien : dans ce cas on revient en arrière et on n'y touche plus.
export function tuner(levels) {
  let q = 0, n = 0, sum = 0, was = 0, from = 0, calm = 0, done = false, top = 0, skip = 40;
  return { get q() { return q; }, tick(real) {
    if (real > 0.25 || document.hidden || skip-- > 0) return q;
    sum += real; if (++n < 45) return q; const avg = sum / n; n = sum = 0;
    if (was) { if (avg > was * 0.9) { q = from; done = true; } was = 0; calm = 0; skip = 10; return q; }
    if (!done && avg > 0.0215 && q < levels - 1) { if (calm < 0) { top = ++q; calm = 0; skip = 10; return q; } was = avg; from = q; q = Math.min(levels - 1, q + 2); skip = 10; }
    else if (avg < 0.018 && q > top && ++calm > 14) { q--; calm = -3; skip = 10; } // on retente plus fin ; si ça rame, on n’y revient plus
    return q;
  } };
}
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), ball = (r = 1) => new THREE.SphereGeometry(r, 16, 12), tube = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), ring = (r, t, arc) => new THREE.TorusGeometry(r, t, 8, r < 0.4 ? 14 : 20, arc);
const pill = (r, h) => new THREE.CapsuleGeometry(r, h, 4, r < 0.3 ? 10 : 12);
const HALF_PI = Math.PI / 2;
const spin = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * Math.PI * 2));

// ----- Tête en 3D, d'après la tenue. Rayon 1, visage vers l'avant (+z) -----
const dome = (r, open) => new THREE.SphereGeometry(r, 22, 12, 0, Math.PI * 2, 0, Math.PI * open);
const flat = (draw, d = 0.1) => { const s = new THREE.Shape(); draw(s); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 8 }); };
const heart = () => flat(s => { s.moveTo(0, -0.3); s.bezierCurveTo(-0.45, 0, -0.3, 0.38, 0, 0.14); s.bezierCurveTo(0.3, 0.38, 0.45, 0, 0, -0.3); });
const star = () => flat(s => { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + HALF_PI, q = i % 2 ? 0.16 : 0.36; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } });
export function headParts(look) {
  const { HAIRC } = window.Looks, pick = (l, v) => l[(v | 0) % l.length], skin = pick(SKINS, look?.skin), hair = pick(HAIRC, look?.hairC), hc = pick(COLORS, look?.hatC), gc = pick(COLORS, look?.glassesC), D = '#241a22', W = '#fbf7ee';
  const both = f => [f(1), f(-1)], P = [[ball(1), skin], ...both(s => [ball(0.2), skin, s * 1, -0.05, 0])];
  const hat = (look?.hat | 0) % 10, cap = [dome(1.06, 0.46), hair, 0, 0.02, -0.03, -0.42];
  P.push(...[
    [], [cap], [cap, [ball(1), hair, 0, -0.35, -0.42, 0, 0, 0, 1.1, 1.25, 0.72]],
    spin(9, t => [ball(0.4), hair, Math.cos(t) * 0.82, 0.45 + (Math.round(t * 3) % 2) * 0.12, Math.sin(t) * 0.75 - 0.15]).concat(spin(5, t => [ball(0.42), hair, Math.cos(t) * 0.42, 0.88, Math.sin(t) * 0.42 - 0.1]), [[ball(0.55), hair, 0, 0, -0.75], [ball(0.42), hair, 0.6, -0.1, -0.6], [ball(0.42), hair, -0.6, -0.1, -0.6]]),
    [-0.75, -0.4, 0, 0.4, 0.72].map(z => [new THREE.ConeGeometry(0.24, 0.85, 8), hair, 0, 1.18 - z * z * 0.55, z, z * 0.8]),
    [cap, [ball(0.36), hair, 0, 1.12, -0.45]], [cap, [ball(1), hair, 0, -0.08, -0.28, 0, 0, 0, 1.18, 0.95, 0.9]],
  ][(look?.hair | 0) % 7]);
  const face = look?.face === 'ko' ? 5 : (look?.face | 0) % 5, gl = (look?.glasses | 0) % 6, eye = s => [ball(0.13), D, s * 0.34, 0.08, 0.92, 0, 0, 0, 1, 1.35, 0.5], shine = s => [ball(0.045), W, s * 0.34 + 0.04, 0.14, 0.985], smile = [ring(0.27, 0.035, Math.PI), D, 0, -0.22, 0.93, -0.2, 0, Math.PI];
  P.push(...[
    [...both(eye), ...both(shine), smile], [eye(1), shine(1), [box(0.26, 0.05, 0.06), D, -0.34, 0.08, 0.95], smile],
    [...both(s => [ring(0.13, 0.035, Math.PI), D, s * 0.34, 0.04, 0.94]), [ball(0.27), '#7d1730', 0, -0.36, 0.84, 0, 0, 0, 1.1, 0.75, 0.45]],
    [...both(eye), ...both(s => [box(0.32, 0.1, 0.12), skin, s * 0.34, 0.22, 0.95]), [box(0.36, 0.045, 0.06), D, 0, -0.34, 0.95]],
    [...both(eye), ...both(shine), ...both(s => [pill(0.09, 0.28), HAIRC[0], s * 0.19, -0.24, 0.98, 0, 0, s * 1.25])],
    [...both(s => [box(0.36, 0.085, 0.07), D, s * 0.35, 0.09, 0.95, 0, 0, 0.78]), ...both(s => [box(0.36, 0.085, 0.07), D, s * 0.35, 0.09, 0.95, 0, 0, -0.78]), [ring(0.2, 0.035, Math.PI), D, 0, -0.44, 0.9], [pill(0.1, 0.16), '#e5667c', 0.1, -0.42, 0.98, 0.3]], // inerte
  ][face]);
  P.push(...[
    [], both(s => [ring(0.25, 0.045), gc, s * 0.35, 0.08, 1.02]), [[box(0.62, 0.36, 0.1), D, -0.36, 0.08, 1.02], [box(0.62, 0.36, 0.1), D, 0.36, 0.08, 1.02], [box(1.9, 0.08, 0.08), D, 0, 0.2, 0.9]],
    both(s => [heart(), gc, s * 0.36, 0.08, 0.98]), both(s => [star(), gc, s * 0.38, 0.08, 0.98]), [[box(1.5, 0.46, 0.08), W, 0, 0.08, 1], [box(0.52, 0.28, 0.1), '#ff5d52', -0.37, 0.08, 1.02], [box(0.52, 0.28, 0.1), '#22b8f0', 0.37, 0.08, 1.02]],
  ][gl]);
  P.push(...[
    [], [[dome(1.12, 0.5), hc, 0, 0.18, 0], [tube(0.62, 0.62, 0.09, 18), hc, 0, 0.24, 0.98, 0.12, 0, 0, 1, 1, 1.05], [ball(0.1), hc, 0, 1.3, 0]],
    [[tube(1.42, 1.42, 0.09, 26), D, 0, 0.66, 0], [tube(0.92, 0.84, 1.35, 22), D, 0, 1.35, 0], [tube(0.875, 0.865, 0.24, 22), hc, 0, 0.86, 0]],
    [[new THREE.ConeGeometry(0.76, 1.7, 20), hc, 0, 1.45, 0], [ring(0.52, 0.06), W, 0, 1.2, 0, HALF_PI], [ring(0.3, 0.06), W, 0, 1.68, 0, HALF_PI], [ball(0.2), W, 0, 2.3, 0]],
    [[dome(1.13, 0.5), hc, 0, 0.22, 0], [ring(1.03, 0.17), W, 0, 0.3, 0, HALF_PI], [ball(0.3), W, 0, 1.42, 0]],
    [[tube(1.75, 1.75, 0.08, 28), hc, 0, 0.6, 0, 0, 0, 0, 0.92, 1, 1], ...both(s => [pill(0.1, 1.5), hc, s * 1.5, 0.68, 0, HALF_PI]), [tube(0.7, 0.92, 0.85, 20), hc, 0, 1.02, 0], [ball(0.7), hc, 0, 1.42, 0, 0, 0, 0, 1, 0.3, 1], [tube(0.925, 0.935, 0.16, 20), D, 0, 0.72, 0]],
    [[new THREE.CylinderGeometry(0.98, 0.9, 0.42, 20, 1, true), '#e2b64e', 0, 0.82, 0], ...spin(6, t => [new THREE.ConeGeometry(0.27, 0.6, 4), '#e2b64e', Math.sin(t) * 0.92, 1.28, Math.cos(t) * 0.92]), ...spin(6, t => [ball(0.1), hc, Math.sin(t) * 0.98, 0.84, Math.cos(t) * 0.98])],
    [[new THREE.ConeGeometry(1.02, 1.5, 18), hc, 0.12, 1, 0, 0, 0, -0.18], [new THREE.ConeGeometry(0.42, 1, 12), hc, 0.62, 1.42, 0, 0, 0, -1.5], [ring(1.02, 0.18), W, 0, 0.36, 0, HALF_PI], [ball(0.24), W, 1.15, 1.32, 0]],
    [...both(s => [pill(0.24, 1.15), hc, s * 0.42, 1.65, 0, 0, 0, s * -0.16, 1, 1, 0.6]), ...both(s => [pill(0.12, 0.95), W, s * 0.42, 1.65, 0.12, 0, 0, s * -0.16, 1, 1, 0.4])],
    [[dome(1.16,0.53),'#64714a',0,0.21,0],[tube(1.15,1.18,0.16,24),'#34422d',0,0.32,0],[box(0.26,0.21,0.08),'#d6bb76',0,0.33,1.15]],
  ][hat]);
  return P;
}

// Petit présentoir tournant du garage, sur le téléphone : les mêmes véhicules que sur la TV, éclairés comme dans un studio
export function showroom(canvas, look) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { return { set() {}, stop() {} }; }
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; studio();
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60); cam.position.set(0, 5, 12.8); cam.lookAt(0, 2.1, 0);
  // Un studio à trois panneaux lumineux, que la peinture et le chrome reflètent
  const env = new THREE.Scene(), lit = (w, h, x, y, z, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); }; env.background = new THREE.Color('#2b3350'); lit(9, 5, 0, 9, 1, 9); lit(3, 7, -9, 3, 3, 6); lit(3, 7, 9, 3, 2, 4); lit(30, 30, 0, -4, 0, 0.16);
  const P = new THREE.PMREMGenerator(renderer), air = P.fromScene(env, 0.02, 0.1, 50); P.dispose(); env.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); scene.environment = air.texture;
  const sun = new THREE.DirectionalLight('#fff3d6', 2.6); sun.position.set(5, 9, 7); scene.add(sun);
  const plate = new THREE.Mesh(tube(3.9, 4.1, 0.3, 48), new THREE.MeshStandardMaterial({ color: '#39415c', roughness: 0.35, metalness: 0.4 })); plate.position.y = -0.15; scene.add(plate);
  const paint = paintwork(1.6), tyre = paintwork(0); let ride = null, raf = 0, want = look, stopped = false, last = '', ready = false; // ready : les matières sont compilées, sans figer la page
  // Les vêtements du pilote se préparent par petites étapes : le téléphone ne se fige jamais longtemps
  const set = l => { want = l; if (!steps && !stopped) build(); }, build = () => { if (ride) { scene.remove(ride.g); ride.dispose(); } ride = buildRide(want, paint); ride.wheels.forEach(w => w.roll.add(new THREE.Mesh(roue(ride.style), tyre))); scene.add(ride.g); };
  let steps = prepare(false); (function next() { if (stopped) return; const t = performance.now(); while (steps && performance.now() - t < 12) if (steps.next().done) { steps = null; build(); renderer.compileAsync(scene, cam).then(() => { ready = true; }); } if (steps) setTimeout(next, 0); })();
  (function frame(t) {
    raf = requestAnimationFrame(frame);
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !ready) return;
    const r = Math.min(devicePixelRatio, 2), sig = [w, h, r].join(); if (sig !== last) { last = sig; renderer.setPixelRatio(r); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    ride.g.rotation.y = (t || 0) / 1400 + 0.6; ride.wheels.forEach(o => { o.roll.rotation.x += 0.06; });
    renderer.render(scene, cam);
  })(0);
  return { set, stop() { stopped = true; cancelAnimationFrame(raf); ride?.dispose(); paint.dispose(); tyre.dispose(); air.dispose(); renderer.dispose(); renderer.forceContextLoss(); } };
}

// ----- Les verres du Valais, en 3D (environ 2 unités de haut) -----
const GLASS = '#e4f0f4', stem = (c, y = 0.95) => [[tube(0.5, 0.55, 0.07, 18), GLASS, 0, 0.04], [tube(0.06, 0.08, y, 8), GLASS, 0, y / 2]];
export const DRINK = {
  fendant: () => [...stem(), [new THREE.SphereGeometry(0.62, 18, 12, 0, Math.PI * 2, HALF_PI * 0.75, HALF_PI * 1.25), '#eedc6a', 0, 1.5, 0, 0, 0, 0, 1, 1.05, 1], [tube(0.57, 0.6, 0.06, 20), '#f7ec9a', 0, 1.68], [ring(0.52, 0.035), '#ffffff', 0, 2.12, 0, HALF_PI], [new THREE.CylinderGeometry(0.52, 0.61, 0.5, 20, 1, true), GLASS, 0, 1.88]],
  abricotine: () => [...stem('', 0.5), [new THREE.SphereGeometry(0.66, 18, 12), '#f08a2c', 0, 1.02, 0, 0, 0, 0, 1, 0.8, 1], [new THREE.CylinderGeometry(0.36, 0.58, 0.75, 18, 1, true), GLASS, 0, 1.6], [ring(0.36, 0.04), '#ffffff', 0, 1.97, 0, HALF_PI], [ball(0.36), '#f6a640', 0.62, 0.42, 0.35], [ball(0.3), '#ec7c3c', 0.86, 0.36, -0.1], [box(0.3, 0.05, 0.16), '#5f9a50', 0.62, 0.8, 0.35, 0, 0.5, 0.3]],
  williamine: () => [[tube(0.5, 0.52, 1.35, 18), '#e6f2dc', 0, 0.7], [tube(0.2, 0.48, 0.45, 18), '#e6f2dc', 0, 1.58], [tube(0.17, 0.17, 0.55, 14), '#e6f2dc', 0, 2.02], [tube(0.2, 0.2, 0.24, 14), '#8a6240', 0, 2.36], [ball(0.34), '#b9cf4a', 0, 0.55, 0.3, 0, 0, 0, 1, 1.05, 0.9], [ball(0.21), '#b9cf4a', 0, 0.95, 0.32], [box(0.9, 0.46, 0.06), '#f6f1e4', 0, 1.22, 0.49]],
  menthe: () => [[tube(0.52, 0.42, 1.55, 18), '#36c98a', 0, 0.8], [tube(0.53, 0.53, 0.06, 18), '#a6f0cf', 0, 1.58], [new THREE.CylinderGeometry(0.55, 0.53, 0.35, 18, 1, true), GLASS, 0, 1.75], [box(0.34, 0.34, 0.34), '#eafcf5', 0.14, 1.6, 0.1, 0.4, 0.5, 0], [box(0.3, 0.3, 0.3), '#eafcf5', -0.18, 1.62, -0.1, 0.2, 0.9, 0.3], [tube(0.055, 0.055, 1.9, 8), '#d9483b', 0.22, 1.85, -0.08, 0, 0, -0.24], [box(0.3, 0.05, 0.2), '#4fa85a', -0.32, 1.86, 0.2, 0.4, 0.4, 0.4], [box(0.26, 0.05, 0.18), '#5fb36c', -0.42, 1.95, 0.02, 0, 1.2, 0.5]],
};
