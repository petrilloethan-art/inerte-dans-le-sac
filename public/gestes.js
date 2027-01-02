// Les gestes de la remise des prix : marcher, saluer, applaudir, sauter, soulever la channe… Calculés, donc jamais deux pareils au même moment.
// Une pose est une liste de nombres, qu'on peut mélanger. Mains en mètres, dans le repère du buste, x vers l'extérieur.
import * as THREE from '/three.module.js';
import { BIND } from '/humain.js';
const { sin, cos, abs, max, min, hypot, PI } = Math, TAU = PI * 2, clamp = (v, a, b) => min(b, max(a, v)), mix = (a, b, k) => a + (b - a) * k;
// 0-2 main gauche, 3-5 main droite, 6 7 cuisse et genou gauches, 8 9 droits, 10 dos (penché, tourné, de côté), 13 tête (baissée, tournée, de côté), 16 saut en mètres, 17 18 pieds, 19-21 paume gauche, 22-24 paume droite
const DEDANS = [-1, 0, 0.2], DEVANT = [0, 0.15, 1], pose = ({ g, d = g, jg = [0.03, 0.07], jd = jg, dos = [0, 0, 0], tete = [0, 0, 0], saut = 0, pg = 0, pd = 0, mg = DEDANS, md = mg }) => [...g, ...d, ...jg, ...jd, ...dos, ...tete, saut, pg, pd, ...mg, ...md];
const BAS = [0.27, 0.87, 0.07], plie = k => [k, k * 2], rebond = (t, w) => abs(sin(t * w));
export const GESTES = {
  repos: t => { const o = sin(t * 1.9) * 0.006, q = sin(t * 0.7) * 0.03; return pose({ g: [0.27, 0.87 + o, 0.07], jg: plie(0.04 + max(0, q)), jd: plie(0.04 + max(0, -q)), dos: [0, q, q * 0.6], tete: [0, sin(t * 0.53) * 0.35, 0] }); },
  // t : phase du pas ; k : 0 on marche, 1 on court ; monte : 1 dans un escalier
  marche: (t, k = 0, monte = 0) => { const A = mix(0.44, 0.72, k), B = mix(0.85, 1.45, k), s = sin(t), c = cos(t), j = (a, b) => [A * a + 0.05 + 0.1 * k + monte * (0.16 + max(0, a) * 0.45), 0.12 + 0.12 * k + B * max(0, b) + monte * (0.25 + max(0, a) * 0.75)], m = a => [0.25, mix(0.92, 1.1, k) + max(0, -a) * mix(0.06, 0.16, k), mix(0.07, 0.16, k) - a * mix(0.2, 0.24, k)];
    return pose({ g: m(s), d: m(-s), jg: j(s, c), jd: j(-s, -c), dos: [mix(0.04, 0.14, k) + monte * 0.08, -s * 0.13, 0], tete: [-0.05, s * 0.08, 0], pg: max(0, -s) * 0.45 * (c > 0 ? 1 : 0.4), pd: max(0, s) * 0.45 * (c < 0 ? 1 : 0.4) }); },
  saluer: t => { const w = sin(t * 8.5); return pose({ g: [0.26, 0.9, 0.1], d: [0.34 + w * 0.1, 1.8 - abs(w) * 0.02, 0.1], jg: plie(0.05), dos: [0, sin(t * 0.9) * 0.22, 0.05], tete: [-0.04, sin(t * 0.9) * 0.35, -0.06], mg: DEDANS, md: DEVANT }); },
  coucou: t => { const w = sin(t * 9); return pose({ g: [0.33 + w * 0.09, 1.79, 0.12], d: [0.33 - w * 0.09, 1.79, 0.12], jg: plie(0.05 + rebond(t, 4.5) * 0.06), dos: [0, sin(t * 1.1) * 0.15, w * 0.03], tete: [-0.06, sin(t * 1.1) * 0.25, 0], mg: DEVANT }); },
  applaudir: t => { const c = abs(sin(t * 6.5)), h = 1.2 + sin(t * 0.8) * 0.05; return pose({ g: [0.03 + 0.15 * c, h, 0.37], d: [0.03 + 0.15 * c, h + 0.02, 0.37], jg: plie(0.05 + 0.03 * c), dos: [0.03, sin(t * 0.9) * 0.1, 0], tete: [0, sin(t * 0.7) * 0.2, sin(t * 1.7) * 0.05], mg: [-1, 0.1, 0] }); },
  bravo: t => { const c = abs(sin(t * 6)); return pose({ g: [0.035 + 0.14 * c, 1.83, 0.22], jg: plie(0.05 + 0.05 * c), dos: [-0.04, sin(t * 0.8) * 0.12, 0], tete: [-0.16, 0, 0], mg: [-1, 0, 0.1] }); },
  bras: t => { const b = rebond(t, 3.6); return pose({ g: [0.36, 1.76 + b * 0.05, 0.1], d: [0.36, 1.76 + b * 0.05, 0.1], jg: plie(0.24 * (1 - b)), dos: [-0.05, sin(t * 1.3) * 0.15, 0], tete: [-0.14, sin(t * 1.3) * 0.2, 0], mg: DEVANT }); },
  poing: t => { const b = sin(t * 7.5), k = max(0, b); return pose({ g: [0.27, 0.98, 0.16], d: [0.25, 1.66 + 0.17 * k, 0.2 - 0.06 * k], jg: plie(0.1 + 0.12 * (1 - k)), dos: [0.02, 0.18 + b * 0.05, 0], tete: [-0.08, -0.12, 0.05], md: [-0.4, 0, -1] }); },
  sauter: t => { const u = (t * 1.35) % 1, air = u > 0.42, q = air ? (u - 0.42) / 0.58 : 0, h = 4 * q * (1 - q), c = air ? 0.1 + 0.35 * max(0, 1 - h * 2.2) * 0.6 : 0.31 + 0.25 * sin(u / 0.42 * PI); return pose({ g: [0.34, 1.6 + 0.2 * h, 0.14], d: [0.34, 1.6 + 0.2 * h, 0.14], jg: plie(c), jd: plie(c * 0.95), dos: [0.05 - h * 0.1, 0, 0], tete: [-0.1, 0, 0], saut: h * 0.24, pg: h * 0.6, pd: h * 0.6, mg: DEVANT }); },
  danser: t => { const s = sin(t * 5), c = cos(t * 5); return pose({ g: [0.3, 1.25 + s * 0.2, 0.3], d: [0.3, 1.25 - s * 0.2, 0.3], jg: plie(0.16 + 0.12 * s), jd: plie(0.16 - 0.12 * s), dos: [0.04, s * 0.22, c * 0.05], tete: [0, -s * 0.15, s * 0.1] }); },
  attendre: t => pose({ g: [0.05, 0.98, 0.25], jg: plie(0.05), dos: [0.03, 0, sin(t * 0.8) * 0.03], tete: [0.02, sin(t * 0.9) * 0.15, 0] }), // les mains jointes, pendant le suspense
  channe: t => { const b = sin(t * 3.2); return pose({ g: [0.135, 1.86 + b * 0.015, 0.13], jg: plie(0.06 + 0.05 * (1 + b)), dos: [-0.05, sin(t * 0.8) * 0.14, sin(t * 1.6) * 0.03], tete: [-0.14, 0, 0], mg: [-1, 0.25, 0] }); },
  prendre: () => pose({ g: [0.135, 1.06, 0.45], jg: plie(0.45), dos: [0.8, 0, 0], tete: [0.1, 0, 0], mg: [-1, 0.25, 0] }), // penché sur le billot, avant de soulever la channe
  surpris: t => pose({ g: [0.36, 1.12, 0.2], jg: plie(0.1), dos: [0, sin(t * 3) * 0.12, 0], tete: [0, sin(t * 5) * 0.45, 0], mg: [0, 1, 0.3] }),
  abri: t => pose({ g: [0.14, 1.78, 0.22], jg: plie(0.42 + sin(t * 30) * 0.02), dos: [-0.1, 0, 0], tete: [-0.5, 0, 0], mg: [0, 1, 0.2] }),
};
export const FETES = ['applaudir', 'bras', 'saluer', 'sauter', 'bravo', 'poing', 'danser', 'coucou'];
/** Le geste de la fête pour la personne n° i : il change toutes les quelques secondes, et pas comme ses voisins. */
export const fete = (i, t) => FETES[(i * 3 + Math.floor((t + i * 1.37) / (3.1 + (i % 4) * 0.45))) % FETES.length];
export const meler = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
/** Une main ne traverse jamais le buste ni la tête, même entre deux gestes. */
export function libre([x, y, z]) {
  x = max(0.02, x); if (y < 1.52) { const a = 0.235, b = 0.215, q = hypot(x / a, z / b); if (q < 1) { const m = z < 0.02 ? [1, 0] : [x, z + 0.05]; const k = hypot(m[0] / a, m[1] / b); x = m[0] / k; z = m[1] / k; } }
  else { const q = hypot(x / 0.17, (y - 1.64) / 0.24, (z - 0.02) / 0.19); if (q < 1) { const e = 1 / max(q, 0.05); x = max(0.02, x * e); z = 0.02 + max(0.02, z - 0.02) * e; y = 1.64 + (y - 1.64) * e; } } return [x, y, z];
}
const V = () => new THREE.Vector3(), Qn = () => new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), AX = new THREE.Vector3(1, 0, 0), E = new THREE.Euler();
const INV = n => BIND[n].q.clone().invert(), axe = n => UP.clone().applyQuaternion(BIND[n].q);
const OS = Object.fromEntries(['l', 'r'].map(s => { const k = s === 'l' ? 1 : -1, S = BIND['upperarm' + s].p, C = BIND['lowerarm' + s].p, H = BIND['hand' + s].p; return [s, { k, S, L1: S.distanceTo(C), L2: C.distanceTo(H), u: C.clone().sub(S).normalize(), f: H.clone().sub(C).normalize(), paume: V().set(-k * 0.643, -0.766, 0) }]; }));
export const BRAS = OS.l.L1 + OS.l.L2;
const T = V(), D = V(), N = V(), U = V(), F = V(), P = V(), W = V(), q0 = Qn(), q1 = Qn(), q2 = Qn(), q3 = Qn(), local = (b, dad, w) => b.quaternion.copy(dad).invert().multiply(w);
/** Pose le squelette. ground : hauteur sous les pieds réglée par sole(). */
export function poser(bones, p, sole) {
  const os = (n, x, y, z, k) => bones[n].quaternion.setFromEuler(E.set(x * k, y * k, z * k, 'YXZ')); bones.hips.position.copy(BIND.hips.p); bones.hips.quaternion.identity(); os('spine', p[10], p[11], p[12], 0.5); os('chest', p[10], p[11], p[12], 0.5); os('head', p[13], p[14], p[15], 1);
  ['l', 'r'].forEach((s, i) => { const o = OS[s], k = o.k, h = libre(p.slice(i * 3, i * 3 + 3)); T.set(h[0] * k, h[1], h[2]); D.copy(T).sub(o.S); let d = D.length(); D.divideScalar(d || 1); d = clamp(d, 0.14, BRAS * 0.995);
    const a = Math.acos(clamp((o.L1 ** 2 + d * d - o.L2 ** 2) / (2 * o.L1 * d), -1, 1)); N.set(k * 0.75, h[1] > 1.45 ? -0.25 : -1, h[1] > 1.45 ? 0.1 : -0.35); N.addScaledVector(D, -N.dot(D)).normalize(); // le coude pointe vers le bas et l'extérieur
    U.copy(D).multiplyScalar(cos(a)).addScaledVector(N, sin(a)); F.copy(D).multiplyScalar(d).addScaledVector(U, -o.L1).normalize();
    q1.setFromUnitVectors(o.u, U).multiply(BIND['upperarm' + s].q); q0.copy(bones['upperarm' + s].quaternion); bones['upperarm' + s].quaternion.copy(q1);
    q2.setFromUnitVectors(o.f, F); P.copy(o.paume).applyQuaternion(q2); W.set(p[19 + i * 3] * k, p[20 + i * 3], p[21 + i * 3]); W.addScaledVector(F, -W.dot(F)); let tw = 0; if (W.lengthSq() > 1e-4) { W.normalize(); P.addScaledVector(F, -P.dot(F)).normalize(); tw = clamp(Math.atan2(N.copy(P).cross(W).dot(F), P.dot(W)), -2.2, 2.2); }
    q3.setFromAxisAngle(F, tw * 0.5).multiply(q2).multiply(BIND['lowerarm' + s].q); local(bones['lowerarm' + s], q1, q3); q1.setFromAxisAngle(F, tw).multiply(q2).multiply(BIND['wrist' + s].q); local(bones['wrist' + s], q3, q1);
    const t = p[6 + i * 2], g = t - p[7 + i * 2], world = (q, n, r) => q.setFromAxisAngle(AX, -r).multiply(BIND[n + s].q); world(q1, 'upperleg', t); bones['upperleg' + s].quaternion.copy(q1); world(q2, 'lowerleg', g); local(bones['lowerleg' + s], q1, q2); world(q3, 'foot', -p[17 + i]); local(bones['foot' + s], q2, q3); });
  sole?.(true);
}
/** Une personne qui passe d'un geste à l'autre en douceur. */
export function jeu(depart = GESTES.repos(0)) { let p = depart; return { get p() { return p; }, vers(q, dt, r = 9) { p = meler(p, q, 1 - Math.exp(-r * dt)); return p; }, net(q) { return (p = q); } }; }
