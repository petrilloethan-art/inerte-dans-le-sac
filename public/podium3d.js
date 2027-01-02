// La remise des prix : la place du village au soleil couchant, sous le Cervin.
// Le 3e, le 2e puis le 1er entrent en courant, montent et saluent ; le vainqueur soulève la channe ; le bon perdant finit inerte dans le sac.
// Places, moments et chemins : fin.js. Gestes : gestes.js. Décor : place3d.js.
import * as THREE from '/three.module.js';
import { merge, DRINK, tuner } from '/rides.js';
import { preload } from '/arena3d.js';
import { humain, tete, spectateur } from '/humain.js';
import { U, stuff } from '/film.js';
import * as D from '/decor.js';
import * as F from '/fin.js';
import { GESTES, fete, poser, jeu } from '/gestes.js';
import { heure, avancer, village } from '/place3d.js';
const TAU = Math.PI * 2, HP = Math.PI / 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ease = (r, dt) => 1 - Math.exp(-r * dt), soft = u => u * u * (3 - 2 * u), smooth = (a, b, v) => soft(clamp((v - a) / (b - a), 0, 1));
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), ball = (r = 1, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b), tube = (a, b, h, n = 18) => new THREE.CylinderGeometry(a, b, h, n), cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), ring = (r, t, arc = TAU) => new THREE.TorusGeometry(r, t, 10, 28, arc);
const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const METAL = { 1: '#f2c14b', 2: '#cfd9e0', 3: '#c98a55' }, TAILLE = 1.96, CHANNE = 0.2; // un mètre du corps, à l'échelle de la scène ; la channe, à l'échelle du corps
const LV = [1, 1, 0.84, 0.7, 0.55], fine = tuner(LV.length);

// ---------- Matières gardées d'une cérémonie à l'autre ----------
let G = null;
// Une fusée : elle monte, éclate, et chaque étoile laisse une traîne. Tout est calculé par la carte graphique à partir de son âge.
const ETOILES = 84, TRAINE = 11;
const fusee = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uO: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uC: { value: new THREE.Color() }, uD: { value: new THREE.Color() }, uAge: { value: -9 }, uL: { value: 2 }, uV: { value: 30 }, uS: { value: 0 }, uPx: { value: 900 } },
  vertexShader: /* glsl */`attribute vec2 k; uniform vec3 uO, uB, uC, uD; uniform float uAge, uL, uV, uS, uPx; varying vec4 vC;
void main() { vec3 p; float s, a; vec3 c;
  if (uAge < 0.) { float u = clamp(1. + (uAge - k.x * .22) / .9, 0., 1.); p = mix(uB, uO, 1. - (1. - u) * (1. - u)) + position * k.x * .5; a = step(k.y, .12) * (1. - k.x) * smoothstep(0., .15, u) * .7; s = .7; c = vec3(1., .62, .28); }
  else { float t = max(0., uAge - k.x * mix(.3, .8, uS)), d = mix(1.9, 1.15, uS), v = uV * (.82 + .25 * k.y); p = uO + position * v * (1. - exp(-t * d)) / d; p.y -= mix(2.6, 4.6, uS) * t * t / (1. + t * .35); float q = uAge / uL;
    a = (1. - smoothstep(.45, 1., q)) * pow(1. - k.x, 1.6) * step(k.x * .25, uAge) * mix(1., step(.45, fract(sin(floor(uAge * 16.) * 7.3 + k.y * 91.) * 437.)), smoothstep(.5, .75, q)); s = mix(1.7, .75, k.x) * (1.15 - q * .5); c = mix(mix(vec3(1.5, 1.35, 1.1), uC, smoothstep(0., .14, uAge)), uD, smoothstep(.3, .85, q + k.x * .35)); }
  vC = vec4(c * 3.2, a); vec4 w = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * w; gl_PointSize = a < .004 ? 0. : clamp(s * uPx / max(1., -w.z), 1.5, 40.); }`,
  fragmentShader: 'varying vec4 vC; void main(){ float d = length(gl_PointCoord - .5) * 2., a = vC.a * (smoothstep(1., 0., d) * .55 + smoothstep(.45, 0., d)); if (a < .004) discard; gl_FragColor = vec4(vC.rgb * a, a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
function matieres() {
  if (G) return G; const pos = [], k = [], g = new THREE.BufferGeometry(); for (let i = 0; i < ETOILES; i++) { const y = 1 - (i + 0.5) / ETOILES * 2, a = i * 2.39996, q = Math.sqrt(1 - y * y), h = (i * 0.618) % 1; for (let j = 0; j < TRAINE; j++) { pos.push(Math.cos(a) * q, y, Math.sin(a) * q); k.push(j / TRAINE, h); } } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(k, 2));
  return (G = { feu: g, fusees: Array.from({ length: 7 }, fusee), etain: stuff({ roughness: 0.4, metalness: 0.9 }), neige: new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { px: { value: 900 } }, vertexShader: 'attribute vec4 tint; attribute float size; uniform float px; varying vec4 c; void main(){ c = tint; vec4 v = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; gl_PointSize = min(160., size * px / max(1., -v.z)); }', fragmentShader: 'varying vec4 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = c.a * smoothstep(1., .25, d); if (a < .01) discard; gl_FragColor = vec4(c.rgb, a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }) });
}
// Préparé pendant les pauses, comme les arènes : formes du décor, puis une première image qui compile les matières
let pret = false, encours = null;
export const warm = calm => (pret ? Promise.resolve() : (encours ||= chauffe(calm).finally(() => { encours = null; })));
async function chauffe(calm = () => true) {
  const souffle = ms => new Promise(ok => setTimeout(ok, ms)); while (!pret) { if (!calm()) { await souffle(400); continue; } if (!avancer()) { await souffle(25); continue; }
    const E = preload(); if (!E) return; const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 16 / 9, 0.5, 1700), junk = [], keep = o => (junk.push(o), o), L = D.lighting(E.renderer, scene, heure(0.5), { w: 44, h: 32 }); cam.position.set(0, 9, 40); cam.layers.enable(1); village({ kit: E.kit, mood: heure(0), keep, scene }); matieres(); G.fusees.forEach(m => scene.add(new THREE.Points(G.feu, m))); { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)); g.setAttribute('tint', new THREE.Float32BufferAttribute([0, 0, 0, 0], 4)); g.setAttribute('size', new THREE.Float32BufferAttribute([1], 1)); scene.add(new THREE.Points(keep(g), G.neige)); }
    const libre = () => { L.dispose(); junk.forEach(o => o.dispose?.()); scene.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); };
    await souffle(30); if (!calm()) { libre(); continue; } E.renderer.setRenderTarget(E.film.rt); const fait = E.renderer.compileAsync(scene, cam); E.renderer.setRenderTarget(null); await fait; libre(); pret = true; }
}

export function openPodium(root, { list, sound = () => {}, fast = false }) {
  const E = preload(); if (!E) return null; const g0 = matieres(); let dice = 7; const rnd = () => ((dice = (dice * 16807) % 2147483647) / 2147483647);
  root.innerHTML = '<div class="fin3d"><p class="fin-call"></p><div class="fin-names"></div><section class="fin-gage" hidden></section></div>';
  const wrap = root.firstElementChild, call = wrap.querySelector('.fin-call'), names = wrap.querySelector('.fin-names'), panel = wrap.querySelector('.fin-gage'); wrap.prepend(E.canvas); E.canvas.className = 'view';
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 16 / 9, 0.5, 1700), junk = [], keep = o => (junk.push(o), o);
  const add = (parts, mat = E.solid, to = scene, cast = true) => { const m = new THREE.Mesh(keep(Array.isArray(parts) ? merge(parts) : parts), mat); m.castShadow = cast; m.receiveShadow = true; to.add(m); return m; };
  const S = F.scene(list), T = F.moments(fast), IN = F.entrees(S, fast), t1 = T[1], B = S.blocs;

  // ---------- Le ciel, la lumière, le village ----------
  let mood = heure(0.55); const L0 = keep(D.lighting(E.renderer, scene, mood, { w: 44, h: 32, ground: '#9a9aae' })), ctx = { kit: E.kit, mood, keep, scene }; cam.layers.enable(1);
  const lamp = { position: new THREE.Vector3(4, 24, 24), target: new THREE.Vector3(0, 3, 0) }, fond = L0.lamp('#ffb066', 260, 30, 0, 7, -8.6); // la poursuite, et la lueur d'où surgit le vainqueur
  for (const x of [-1, 1]) L0.lamp('#ffa552', 330, 40, x * (S.demi + 1), 7.6, 6.5); const bourg = village(ctx);
  const air = D.motes(true, 420, { size: [90, 34, 70], grow: 1.3 }); air.material.uniforms.uCam.value.set(0, 12, 6); scene.add(air);

  // ---------- Le podium en rondins ----------
  const P = [], BR = ['#7a5233', '#6b462b', '#84593a', '#714b2f'], lum = [], rondin = (l, r, x, y, z, a, c) => { P.push([tube(r, r, l, 12), c, x, y, z, a ? HP : 0, 0, a ? 0 : HP]); for (const s of [-1, 1]) P.push([tube(r * 0.82, r * 0.82, 0.03, 12), '#c79b68', x + (a ? 0 : s * (l / 2 + 0.01)), y, z + (a ? s * (l / 2 + 0.01) : 0), a ? HP : 0, 0, a ? 0 : HP]); };
  for (const r of [1, 2, 3]) {
    const b = B[r], n = Math.round(b.h / 0.5), e = b.h / n; P.push([box(b.w - 0.5, b.h, F.PROF - 0.5), '#2a1a10', b.x, b.h / 2, 0]);
    for (let i = 0; i < n; i++) { const y = (i + 0.5) * e, c = BR[(i * 3 + r) % 4]; rondin(b.w + (i % 2 ? 0.1 : -0.3), e / 2, b.x, y, F.PROF / 2 - e / 2, 0, c); rondin(b.w - 0.3, e / 2, b.x, y, -F.PROF / 2 + e / 2, 0, c); for (const s of [-1, 1]) if (r === 1 || s === (r === 2 ? -1 : 1)) P.push([tube(e / 2, e / 2, F.PROF - 1, 12), BR[(i + r) % 4], b.x + s * (b.w / 2 - e / 2), y, 0, HP]); }
    for (let i = 0, m = Math.round(b.w / 0.7); i < m; i++) P.push([box(b.w / m - 0.04, 0.16, F.PROF + 0.2), BR[(i * 5 + r) % 4], b.x + ((i + 0.5) / m - 0.5) * b.w, b.h + 0.08, 0]); P.push([box(b.w - 1, 0.05, F.PROF - 0.7), '#7d2a25', b.x, b.h + 0.175, 0]);
    for (let i = 0; i < b.n; i++) { const h = b.h - b.marche * i, d = (i + 0.5) * F.MARCHE.l; if (b.cote) P.push([box(F.MARCHE.l, h, 3.2), BR[i % 2], b.x + b.cote * (b.w / 2 + d), h / 2, 0], [box(F.MARCHE.l + 0.08, 0.1, 3.4), '#8f6441', b.x + b.cote * (b.w / 2 + d), h, 0]); else P.push([box(b.w - 0.6, h, F.MARCHE.l), BR[i % 2], b.x, h / 2, -F.PROF / 2 - d], [box(b.w - 0.4, 0.1, F.MARCHE.l + 0.08), '#8f6441', b.x, h, -F.PROF / 2 - d]); }
    const tag = add(new THREE.CircleGeometry(0.95, 40), keep(D.pbr({ roughness: 0.35, metalness: 0.2, map: keep(paint(256, 256, g => { g.fillStyle = METAL[r]; g.fillRect(0, 0, 256, 256); g.lineWidth = 9; g.strokeStyle = '#0000002e'; g.beginPath(); g.arc(128, 128, 104, 0, TAU); g.stroke(); g.fillStyle = '#1c2528'; g.font = '600 190px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(r, 128, 138); })) }, { key: 'flat' })), scene, false); tag.scale.setScalar(Math.min(1, (b.h - 0.3) / 1.9)); tag.position.set(b.x, b.h / 2, F.PROF / 2 + 0.06); P.push([tube(1.02, 1.02, 0.08, 40), '#4a3120', b.x, b.h / 2, F.PROF / 2, HP, 0, 0, tag.scale.x]);
  }
  for (const g of S.gradins) { const n = Math.round(g.w / 1.1); for (let i = 0; i < n; i++) P.push([box(g.w / n - 0.05, 0.12, g.d), BR[i % 4], g.x + ((i + 0.5) / n - 0.5) * g.w, g.h - 0.06, g.z]); P.push([box(g.w, 0.34, 0.16), '#5a3b24', g.x, g.h - 0.2, g.z + g.d / 2 - 0.08]); for (const s of [-1, -0.33, 0.33, 1]) P.push([box(0.26, g.h, 0.26), '#4a3120', g.x + s * (g.w / 2 - 0.2), g.h / 2, g.z + g.d / 2 - 0.25], [box(0.26, g.h, 0.26), '#4a3120', g.x + s * (g.w / 2 - 0.2), g.h / 2, g.z - g.d / 2 + 0.25]); }
  // Le portique et sa banderole, les lanternes, les guirlandes
  const px = B[1].w / 2 + 6.5, pz = -3.7; for (const s of [-1, 1]) { P.push([tube(0.3, 0.4, 18.4, 12), '#5b3c25', s * px, 9.2, pz], [cone(0.62, 0.8, 12), '#4a3120', s * px, 18.9, pz]); rondin(3.4, 0.2, s * (px - 1), 17.8, pz, 0, '#5b3c25'); } rondin(px * 2 + 1.6, 0.27, 0, 18.1, pz, 0, '#6b462b');
  const large = Math.min(px * 2 - 1, 12.4), flag = add(new THREE.PlaneGeometry(large, 2.2, 40, 4), keep(D.pbr({ side: THREE.DoubleSide, roughness: 0.85, map: keep(paint(1600, Math.round(1600 * 2.2 / large), (g, w, h) => { g.fillStyle = '#7f2c26'; g.fillRect(0, 0, w, h); g.fillStyle = '#efe8da'; g.fillRect(0, 12, w, 5); g.fillRect(0, h - 17, w, 5); g.font = `600 ${h * 0.66}px "Barlow Condensed", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(JEU.nom, w / 2, h / 2 + 8, w - 90); })) }, { key: 'flat' }))); flag.position.set(0, 16.7, pz); const cloth = flag.geometry.attributes.position, flat0 = cloth.array.slice();
  const lanternes = [-1, 1].flatMap(s => [[s * (S.demi + 1), 6.5], [s * (S.demi + 2.4), -8.5]]); for (const [x, z] of lanternes) { P.push([tube(0.13, 0.19, 7.6, 10), '#2c2a29', x, 3.8, z], [tube(0.36, 0.44, 0.3, 10), '#2c2a29', x, 0.15, z], [cone(0.62, 0.5, 6), '#2c2a29', x, 8.7, z], [tube(0.42, 0.3, 0.1, 6), '#2c2a29', x, 7.6, z]); for (let i = 0; i < 6; i++) P.push([box(0.05, 0.85, 0.05), '#2c2a29', x + Math.cos(i / 6 * TAU) * 0.38, 8.05, z + Math.sin(i / 6 * TAU) * 0.38]); lum.push([ball(0.2, 10, 8), '#ffc27a', x, 8, z]); }
  const fil = (a, b, creux, n) => { let q = null; for (let i = 0; i <= n; i++) { const u = i / n, p = new THREE.Vector3(...a).lerp(new THREE.Vector3(...b), u); p.y -= Math.sin(u * Math.PI) * creux; if (i && i < n) lum.push([ball(0.1, 8, 6), '#ffcf8a', p.x, p.y - 0.14, p.z]); if (q) { const d = p.clone().sub(q), m = p.clone().add(q).multiplyScalar(0.5); P.push([tube(0.025, 0.025, d.length(), 4).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())), '#1d1a18', m.x, m.y, m.z]); } q = p; } };
  lanternes.forEach(([x, z]) => fil([Math.sign(x) * px, 18, pz], [x, 8.9, z], 1.6, 16));
  // Le billot où attend la channe : écorce irrégulière, cernes sur la coupe
  const but = S.gens.find(g => g.rank === 1), bx = but.x + 0.98, bz = 0.5, by = B[1].h + 0.2, BILLOT = 1.5, bosse = a => 0.56 + 0.022 * Math.sin(a * 5 + 1) + 0.014 * Math.sin(a * 13);
  { const g = new THREE.CylinderGeometry(1, 1, BILLOT, 64, 6, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i), r = bosse(a) + 0.012 * Math.sin(a * 31 + y * 2) + 0.1 * Math.max(0, -y / BILLOT - 0.2); p.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r); } g.computeVertexNormals(); P.push([g, '#4b382a', bx, by + BILLOT / 2, bz]);
    const d = new THREE.CircleGeometry(1, 64), q = d.attributes.position; for (let i = 1; i < q.count; i++) { const a = Math.atan2(-q.getY(i), q.getX(i)), r = bosse(a); q.setXY(i, q.getX(i) * r, q.getY(i) * r); } const m = add(d.rotateX(-HP), keep(D.pbr({ roughness: 0.85, map: keep(paint(256, 256, c => { c.fillStyle = '#c99f6c'; c.fillRect(0, 0, 256, 256); for (let k = 1; k < 15; k++) { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, r = k * 8.6 + Math.sin(a * 3 + k * 0.3) * 2.4 + Math.sin(a * 7) * 1.2; c[i ? 'lineTo' : 'moveTo'](124 + Math.cos(a) * r, 131 + Math.sin(a) * r); } c.lineWidth = k > 13 ? 7 : 1.6 + (k % 3) * 0.7; c.strokeStyle = k > 13 ? '#4b382a' : '#8a5a30'; c.stroke(); } c.lineWidth = 2; c.strokeStyle = '#6b4424'; for (const a of [0.4, 2.3, 4.1]) { c.beginPath(); c.moveTo(124, 131); c.lineTo(124 + Math.cos(a) * 74, 131 + Math.sin(a) * 74); c.stroke(); } })) }, { key: 'flat' }))); m.position.set(bx, by + BILLOT + 0.004, bz); }
  add(P); add(lum, E.glow, scene, false);

  // ---------- Le public, derrière ses barrières ----------
  const PUBLIC = [], TEINTES = ['#b5443b', '#3f6f9f', '#d1a03a', '#4f8560', '#7a5a92', '#c9c3b6', '#2f3a4c', '#9c5f3a', '#556b3c', '#c77f95'], barres = [], foule = (x, z, ry, y = 0) => PUBLIC.push({ x: x + (rnd() - 0.5) * 0.5, y, z: z + (rnd() - 0.5) * 0.5, ry: ry + (rnd() - 0.5) * 0.3, k: TAILLE * 1.25 / 1.42 * (0.9 + rnd() * 0.13), f: rnd() * TAU, v: 3.6 + rnd() * 2, saut: rnd() < 0.35 });
  const LARG = S.demi + 1; for (let k = 0; k < 3; k++) for (let x = -LARG + (k % 2) * 0.95; x <= LARG; x += 1.9) if (rnd() < 0.9) foule(x, -13 - k * 2, -x * 0.012, k * 0.9); for (const s of [-1, 1]) for (let k = 0; k < 2; k++) for (let z = -10; z < 5; z += 1.9) if (rnd() < 0.88) foule(s * (S.demi + 4.6 + k * 1.9), z + k * 0.9, -s * 1.15);
  const gr = []; for (const k of [1, 2]) gr.push([box(LARG * 2 + 2, 0.14, 2), '#6b462b', 0, k * 0.9 - 0.07, -13 - k * 2], [box(LARG * 2 + 2, 0.9, 0.14), '#4a3120', 0, k * 0.9 - 0.5, -12 - k * 2]); add(gr);
  const [fanG, fanM] = spectateur(), fans = new THREE.InstancedMesh(fanG, fanM, PUBLIC.length); PUBLIC.forEach((_, i) => fans.setColorAt(i, new THREE.Color(TEINTES[i * 7 % 10]).multiplyScalar(0.55))); fans.castShadow = fans.receiveShadow = true; fans.frustumCulled = false; scene.add(fans);
  for (let x = -LARG; x < LARG; x += 4) barres.push([x + 2, -11.4, 0]); for (const s of [-1, 1]) for (let z = -9.5; z < 5; z += 4) barres.push([s * (S.demi + 3.5), z + 1.5, HP]);
  { const l = [[box(4, 0.16, 0.12), '#7a5233', 0, 2.3, 0], [box(4, 0.16, 0.12), '#7a5233', 0, 1.3, 0], ...[-1.7, 0, 1.7].map(x => [tube(0.11, 0.13, 2.7, 8), '#5b3c25', x, 1.35, 0])], im = new THREE.InstancedMesh(keep(merge(l)), E.solid, barres.length), m = new THREE.Matrix4(); barres.forEach(([x, z, a], i) => im.setMatrixAt(i, m.makeRotationY(a).setPosition(x, 0, z))); im.castShadow = im.receiveShadow = true; scene.add(im); }

  // ---------- Les personnages ----------
  // La channe, le pot en étain qu'on gagne en Valais
  const channe = () => { const g = new THREE.Group(), pts = [[0, 0], [0.62, 0], [0.66, 0.08], [0.5, 0.2], [0.62, 0.5], [0.72, 0.85], [0.6, 1.2], [0.38, 1.5], [0.36, 1.75], [0.46, 1.95], [0.44, 2.02], [0, 2.1]].map(([x, y]) => new THREE.Vector2(x, y)), c = new THREE.SplineCurve(pts.slice(2, 10)).getPoints(30); add([[new THREE.LatheGeometry([pts[0], pts[1], ...c, pts[10], pts[11]], 40), '#6d757b'], ...[0.3, 1.32, 1.8].map(y => [ring(y === 0.3 ? 0.56 : y > 1.5 ? 0.37 : 0.52, 0.028), '#8a9298', 0, y, 0, HP]), [ring(0.52, 0.08, Math.PI), '#757d83', -0.48, 1.15, 0, 0, 0, HP], [cone(0.2, 0.6, 12), '#6d757b', 0.5, 1.72, 0, 0, 0, -1.05], [ball(0.14), '#8a9298', 0, 2.18]], g0.etain, g); return g; };
  const cast = new Map(), stars = S.gens.filter(g => !g.foule).length; let coupe = null;
  S.gens.forEach((o, i) => {
    const p = list.find(q => q.id === o.id), h = humain(p.look, { medaille: o.rank ? METAL[o.rank] : null, fin: !!o.rank && stars <= 4 }), g = new THREE.Group(), k = TAILLE * o.s; h.mesh.scale.setScalar(k); g.add(h.mesh); scene.add(g); keep(h.mesh.geometry); keep(h.skeleton); g.visible = !!o.foule;
    Object.assign(o, { no: i, p, h, g, k, anim: jeu(), tag: null, on: !!o.foule, seed: rnd() * 9 }); cast.set(o.id, o);
    if (o === but) { o.cup = coupe = channe(); coupe.scale.setScalar(CHANNE * k); coupe.position.set(bx, by + BILLOT, bz); coupe.rotation.y = -0.9; scene.add(coupe); }
    const d = document.createElement('div'); d.className = 'fin-name' + (o.rank ? ' r' + o.rank : ''); d.innerHTML = `<b>${esc(p.name)}</b>${o.rank ? `<span>${nf(p.score)} points</span>` : ''}`; if (o.rank && o.n > 6) d.style.fontSize = '2.1vh'; names.append(d); o.tag = d;
  });

  // ---------- Neige, confettis, mousse, feux d'artifice ----------
  const MAX = 1200, parts = Array.from({ length: MAX }, () => ({ t: 0 })), pg = keep(new THREE.BufferGeometry()), pos = new Float32Array(MAX * 3), col = new Float32Array(MAX * 4), size = new Float32Array(MAX), Cl = new THREE.Color(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('tint', new THREE.BufferAttribute(col, 4)); pg.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const cloud = new THREE.Points(pg, g0.neige); cloud.frustumCulled = false; scene.add(cloud); let ph = 0;
  const spark = (x, y, z, c, o) => { const p = parts[ph]; ph = (ph + 1) % MAX; Cl.set(c).multiplyScalar(0.62); Object.assign(p, { x, y, z, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, s: 0.3, gros: 0, t: 1, r: Cl.r, gg: Cl.g, b: Cl.b, a: 1 }, o); p.l = p.t; };
  const puff = (x, y, z, c, n, v, s) => { for (let i = 0; i < n; i++) spark(x, y, z, c, { vx: (Math.random() - 0.5) * v * 2, vy: Math.random() * v, vz: (Math.random() - 0.5) * v * 2, s: s * (0.6 + Math.random()), t: 0.5 + Math.random() * 0.6, g: 5, a: 0.7 }); };
  const flow = dt => { let n = 0; for (const p of parts) { if (p.t <= 0) continue; p.t -= dt; const k = 1 - Math.min(0.9, p.drag * dt); p.vx *= k; p.vy = p.vy * k - p.g * dt; p.vz *= k; p.x += p.vx * dt; p.y = Math.max(0.05, p.y + p.vy * dt); p.z += p.vz * dt; p.s += p.gros * dt; pos.set([p.x, p.y, p.z], n * 3); col.set([p.r, p.gg, p.b, p.a * Math.min(1, p.t / p.l * 1.6) * Math.min(1, (p.l - p.t) * 8)], n * 4); size[n++] = p.s; } pg.setDrawRange(0, n); for (const k of ['position', 'tint', 'size']) pg.attributes[k].needsUpdate = true; };
  const FEU = [['#ffb13d', '#ff5a1c'], ['#ff5a48', '#c42a1a'], ['#7fc4ff', '#3a62d8'], ['#ffe2a8', '#ff9a3c'], ['#9fe88a', '#d8a63a'], ['#ff8ac0', '#a03aa0']], feux = g0.fusees.map(m => { const o = new THREE.Points(g0.feu, m); o.frustumCulled = false; o.visible = false; scene.add(o); return { o, u: m.uniforms, age: 9 }; }); let flash = 0, nextFire = t1 - 0.5;
  const tirer = () => { const f = feux.find(q => q.age > q.u.uL.value); if (!f) return; const d = 190 + Math.random() * 90, a = -0.5 + Math.random() * 0.86, x = Math.sin(a) * d, saule = Math.random() < 0.3, [c, e] = FEU[saule ? 3 : Math.random() * 6 | 0]; f.age = -0.9; f.u.uO.value.set(x, 62 + Math.random() * 26 + (d - 190) * 0.18, 30 - Math.cos(a) * d); f.u.uB.value.set(x * 0.94, 12, 30 - Math.cos(a) * d); f.u.uC.value.set(c); f.u.uD.value.set(e); f.u.uS.value = saule ? 1 : 0; f.u.uV.value = (saule ? 25 : 34) + Math.random() * 10; f.u.uL.value = saule ? 3.2 : 1.9 + Math.random() * 0.5; };
  const feu = dt => { for (const f of feux) { const avant = f.age; f.age += dt; f.o.visible = f.age < f.u.uL.value; f.u.uAge.value = f.age; if (avant < 0 && f.age >= 0) { flash = 1; L0.flash.color.copy(f.u.uC.value); L0.flash.position.set(clamp(f.u.uO.value.x * 0.25, -24, 24), 24, -22); sound('fire'); } } };
  const NC = 420, conf = new THREE.InstancedMesh(keep(new THREE.PlaneGeometry(0.2, 0.13)), keep(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide })), NC), bits = Array.from({ length: NC }, (_, i) => { conf.setColorAt(i, Cl.set(['#dcaa56', '#cf5a48', '#92b088', '#90b6c5', '#f1efe8'][i % 5])); return { y: -9, sol: 0 }; }), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Eu = new THREE.Euler(), V = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1); conf.frustumCulled = false; scene.add(conf);
  const throwBits = (x, z, w) => bits.forEach(b => Object.assign(b, { x: x + (Math.random() - 0.5) * w, y: 11 + Math.random() * 15, z: z + (Math.random() - 0.5) * 11, a: Math.random() * 9, w: 2 + Math.random() * 5, v: 2.4 + Math.random() * 2, pose: false }));

  // ---------- Le bon perdant et son sac ----------
  let sleeper = null;
  function shame({ id, line, reel }) {
    if (sleeper) return; const coupeDirecte = clock < t1; clock = Math.max(clock, t1 + 6);
    const o = cast.get(id) || [...cast.values()].at(-1), X = 15.6, Z = 10.4; Object.assign(o, { foule: false, rank: 0, x: X, y: 0, z: Z, ry: 0.1, loser: true, on: true }); if (o.cup) o.cup.visible = false; o.g.visible = true; o.g.position.set(X, 0, Z); o.g.rotation.set(0, 0.1, 0);
    // Le sac : une housse matelassée, resserrée aux pieds, ouverte autour du visage
    const bag = new THREE.Group(), prof = []; for (let i = 0; i <= 60; i++) { const u = i / 60, y = u * 3.75, r = 0.5 + 0.42 * smooth(0, 0.55, u) - 0.16 * smooth(0.78, 1, u); prof.push(new THREE.Vector2((i ? r : 0.02) * (0.93 + 0.09 * Math.abs(Math.sin(y * 3.9))) * (u < 0.06 ? 0.55 + u * 7.5 : 1), y)); }
    add([[new THREE.LatheGeometry(prof, 40), '#a83c32', 0, 0, 0, 0, 0, 0, 1.04, 1, 0.86], [ring(0.6, 0.17), '#7c2a25', 0, 3.78, 0, HP, 0, 0, 1.06, 0.9, 1], [new THREE.SphereGeometry(0.86, 24, 14, 0, Math.PI, 0, Math.PI), '#8d312a', 0, 4.3, -0.02, 0, Math.PI, 0, 0.92, 1, 0.9], [ball(0.5, 14, 10), '#d8d2c4', 0, 4.2, -0.42, 0, 0, 0, 1.1, 1.1, 0.5], ...Array.from({ length: 16 }, (_, i) => [box(0.07, 0.1, 0.05), '#d9b862', 0, 0.9 + i * 0.17, lerp(0.66, 0.8, Math.min(1, i / 8))])], E.solid, bag); bag.position.y = 30; scene.add(bag);
    const ko = keep(tete({ ...o.p.look, hat: 0, glasses: 0, face: 'ko' })); ko.scale.setScalar(0.52); ko.position.set(0, 4.32, 0.1); bag.add(ko);
    const glass = add(DRINK.fendant(), E.solid); glass.scale.setScalar(0.36); glass.position.set(X - 0.3, 0.22, Z + 1.9); glass.rotation.set(0, 0.6, 1.52); glass.visible = false;
    const Zs = [0, 1, 2].map(() => { const m = new THREE.Sprite(keep(new THREE.SpriteMaterial({ transparent: true, map: keep(paint(128, 128, g => { g.font = '700 110px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f1efe8'; g.fillText('Z', 64, 70); })) }))); m.visible = false; scene.add(m); return m; });
    if (coupeDirecte) { eye.set(X + 1, 5.5, Z + 15); aim.set(X + 3, 2, Z - 1); } // TV rechargée à ce moment : la caméra est déjà là
    sleeper = { o, bag, ko, glass, Zs, t: 0, X, Z }; names.innerHTML = ''; call.textContent = ''; wrap.classList.add('shame');
    panel.hidden = false; panel.innerHTML = `<p class="kind">Le bon perdant</p><h1>${esc(o.p.name)}</h1><p class="rule">${esc(line)}</p><h2>Son gage</h2><div class="reel"><ol>${reel.map(g => `<li>${esc(g)}</li>`).join('')}</ol></div>`;
    const ol = panel.querySelector('ol'); setTimeout(() => { const h = ol.firstElementChild?.offsetHeight; if (h) ol.style.transform = `translateY(${-h * (reel.length - 1)}px)`; }, 3600); setTimeout(() => { if (stopped) return; panel.querySelector('.reel').classList.add('done'); sound('gage'); }, 8700);
  }
  function sleep(dt) {
    const s = sleeper, { o, bag, X, Z } = s, was = s.t; s.t += dt; const t = s.t, hit = a => was < a && t >= a;
    if (t < 1.57) poser(o.h.bones, o.anim.vers(t < 0.85 ? GESTES.surpris(t) : GESTES.abri(t), dt, 11), o.h.sole); // il cherche d'où ça vient, lève la tête… trop tard
    const fall = clamp((t - 1.15) / 0.42, 0, 1); bag.position.set(X, 30 * (1 - fall * fall), Z); bag.visible = t > 1.1;
    if (hit(1.57)) { puff(X, 0.4, Z, '#ffffff', 34, 5, 0.6); sound('bag'); s.squash = 1; o.g.visible = false; }
    if (t >= 1.57) {
      const u = clamp((t - 2.05) / 0.62, 0, 1), k = u < 1 ? u * u : 1, bounce = u >= 1 ? Math.max(0, Math.sin((t - 2.67) * 13) * Math.exp(-(t - 2.67) * 5) * 0.1) : 0, tilt = -(HP - 0.085) * k + bounce, sway = u > 0 ? 0 : Math.sin((t - 1.57) * 15) * 0.08; s.squash = Math.max(0, (s.squash || 0) - dt * 3); const q = 1 - s.squash * 0.2, breath = u >= 1 ? 1 + Math.sin(t * 1.9) * 0.018 : 1;
      bag.position.set(X - 1.6 * k, 0.64 * k, Z); bag.rotation.set(0, 0, tilt + sway); bag.scale.set(breath / q, q, breath / q); s.ko.rotation.set(0, 0.25 * k, 0.16 * k);
      if (hit(2.67)) { puff(X + 1, 0.3, Z, '#ffffff', 46, 6, 0.7); sound('thud'); s.glass.visible = SOIR; }
      if (hit(3)) throwBits(X, Z - 8, 16); // derrière lui : aucun confetti ne se colle sur son visage
      s.Zs.forEach((z, i) => { const w = ((t - 3 + i * 0.9) % 2.7) / 2.7; z.visible = t > 3 && w >= 0; z.position.set(X + 2.7 + w * 1.2 + Math.sin(w * 7) * 0.2, 1.9 + w * 2.6, Z); z.scale.setScalar(0.45 + w * 0.8); z.material.opacity = Math.sin(w * Math.PI) * 0.95; });
    }
  }

  // ---------- Le film ----------
  const view = {}; let raf = 0, stopped = false, last = performance.now(), clock = 0, said = '', jour = -1, mise = [70, 600, 0.0015]; const eye = new THREE.Vector3(-5, 8, 29), aim = new THREE.Vector3(6, 7, -14), E1 = new THREE.Vector3(), A1 = new THREE.Vector3();
  const recul = () => { const half = Math.tan(cam.fov * Math.PI / 360) * cam.aspect; return clamp((S.demi + 0.3) / half + 1.5, 37, 96); };
  function cameraTo(dt) {
    let r = 3; const t = clock, k = B[3], d = B[2], R = recul(), pas = T.d, suit = (b, s) => { const g = S.gens.find(q => q.rank === b.r), m = F.marche(S, IN, g, t); const w = clamp(b.w / 7, 1, 2.6); E1.set(b.x + s * 4.6 * w, 4.6, 13.5 * w); A1.set(lerp(m.x, b.x, 0.45), Math.max(3.6, m.y + 2.9), m.z * 0.5); mise = [26 * w, 190, 0.004]; };
    if (sleeper) { E1.set(sleeper.X + 3.6, 3.7, sleeper.Z + 10.2); A1.set(sleeper.X + 4, 1.75, sleeper.Z - 1); r = 2.4; mise = [18, 120, 0.004]; }
    else if (!fast && t < T.ouvre + 0.25) { const u = soft(clamp(t / (T.ouvre + 0.5), 0, 1)); eye.set(lerp(-30, -5, u), lerp(33, 8, u), lerp(76, 29, u)); aim.set(lerp(60, 6, u), lerp(52, 7, u), lerp(-330, -14, u)); mise = [400, 2000, 0]; cam.position.copy(eye); cam.lookAt(aim); return; }
    else if (!fast && t < T[3] + 0.95 && S.gens.some(g => g.rank === 3)) suit(k, 1);
    else if (!fast && t < T[2] + 0.75 && S.gens.some(g => g.rank === 2)) suit(d, -1);
    else if (!fast && t < t1 + 0.25) { const w = Math.max(1, B[1].w / 8); E1.set(-1.2, 5.4, (17 - (t - T[2]) * 1.3) * Math.min(w, 2.2)); A1.set(but.n > 1 ? 0 : 0.3, 6.1, 0); r = 2.6; mise = [24 * w, 190, 0.0045]; }
    else if (!fast && t < t1 + 2.5 && B[1].w < 15) { const w = Math.max(1, B[1].w / 8), u = (t - t1) / 2.5, a = lerp(0.5, -0.42, soft(clamp(u, 0, 1))), q = lerp(12.4, 14.5, u) * w; E1.set(Math.sin(a) * q, lerp(5, 6.1, u), Math.cos(a) * q); A1.set(0, 7.6, 0); r = 3.4; mise = [22 * w, 330, 0.0026]; }
    else { const a = Math.sin((t - t1 - 3) * 0.2) * 0.13 - 0.03; E1.set(Math.sin(a) * R, 6.6 + R * 0.03, Math.cos(a) * R); A1.set(0, 4.5 + R * 0.05, 0); r = fast ? 1.9 : 2.4; mise = [R * 1.5, 420, 0.0018]; }
    eye.lerp(E1, ease(r, dt)); aim.lerp(A1, ease(r * 1.15, dt)); cam.position.copy(eye); cam.lookAt(aim);
  }
  if (fast) { eye.set(-6, 12, 44); aim.set(0, 9, -10); }
  function step(dt) {
    const was = clock; clock += dt; const t = clock, w = F.annonce(list, t, fast); if (!sleeper && w !== said) { said = w; call.textContent = w; call.classList.remove('pop'); void call.offsetWidth; call.classList.add('pop'); }
    if (!fast) for (let i = 0; i < 22; i++) { const a = T[2] + 0.7 + i * (t1 - T[2] - 0.8) / 22; if (was < a && t >= a) sound('roll', i); }
    for (const r of [3, 2, 1]) if (was < T[r] && t >= T[r] && S.gens.some(g => g.rank === r)) sound('place', r);
    if (was < t1 + 0.1 && t >= t1 + 0.1) throwBits(0, 1, Math.max(24, B[1].w + 12));
    const joie = t >= t1 ? 1 : Math.max(0, ...[3, 2].map(r => 1 - Math.abs(t - T[r] - 0.3) / 1.1)) * 0.7, attend = t > T[2] + 0.9 && t < t1;
    cast.forEach(o => {
      if (o.loser) return; const m = F.marche(S, IN, o, t), x = t + o.seed; o.m = m; o.g.visible = o.on = m.vu || !!o.foule; if (!o.g.visible) return; let q, r = 9;
      if (!m.la) { const v = m.v / o.k, court = smooth(1.7, 3, v), A = lerp(0.44, 0.72, court), monte = m.y > 0.1 && m.y < o.y - 0.05 ? 1 : 0; q = GESTES.marche(m.pas / o.k / (0.87 * A) * 1.25 + o.seed, court, monte); r = 20; }
      else if (o.foule) q = attend ? GESTES.attendre(x) : joie > 0.15 ? GESTES[t < t1 ? 'applaudir' : fete(o.no, t)](x) : GESTES[o.no % 3 ? 'repos' : 'applaudir'](x);
      else if (o === but && !fast && m.arrive < 0.5 || o === but && m.arrive < 0.3) { q = GESTES.prendre(); q[11] = 0.85; r = 13; } else if (o === but) { q = GESTES.channe(x); r = 7; }
      else if (o.rank === 1) q = GESTES[fete(o.no * 3 + 1, t)](x); else q = t < t1 ? GESTES[m.arrive < 1.9 ? (o.rank === 3 ? 'saluer' : 'coucou') : attend ? 'attendre' : 'applaudir'](x) : GESTES[fete(o.no * 2 + 1, t)](x);
      const p = o.anim.vers(q, dt, r); poser(o.h.bones, p, o.h.sole); o.g.position.set(m.x, m.y + p[16] * o.k, m.z); o.g.rotation.y = m.ry + (o === but ? 0.5 * (p[11] / 0.85) * (o.prise ? 1 - o.prise : 1) * (m.la ? 1 : 0) : 0);
      if (o.cup) { if (m.la && m.arrive > (fast ? 0.18 : 0.34)) { o.g.updateMatrixWorld(true); const a = o.h.bones.handl.getWorldPosition(V).clone(), b = o.h.bones.handr.getWorldPosition(V); a.add(b).multiplyScalar(0.5); a.y -= 0.36 * CHANNE * o.k; o.prise = Math.min(1, (o.prise || 0) + dt * 7); o.cup.position.lerpVectors(o.pose0 ||= o.cup.position.clone(), a, soft(o.prise)); o.cup.rotation.y = -0.9 + Math.sin(t * 0.8) * 0.12 * o.prise; } }
    });
    // Le public saute ou se balance, et retombe toujours sur ses pieds
    PUBLIC.forEach((o, i) => { const e = 0.25 + 0.75 * joie, a = Math.sin(t * o.v * (0.6 + 0.4 * e) + o.f); fans.setMatrixAt(i, M4.compose(V.set(o.x, o.y + (o.saut ? Math.max(0, a) * 0.55 * joie : 0), o.z), Q.setFromEuler(Eu.set(0, o.ry + a * 0.08, o.saut ? 0 : a * 0.05 * e, 'YXZ')), ONE.setScalar(o.k))); }); ONE.setScalar(1); fans.instanceMatrix.needsUpdate = true;
    if (t >= nextFire) { tirer(); if (t < t1 + 0.5) tirer(); nextFire = t + (sleeper ? 1.6 : 0.42) + Math.random() * 0.75; } feu(dt);
    if (sleeper) sleep(dt);
    bourg.fumees.forEach(([x, y, z], i) => { if (Math.random() < dt * 2.2) spark(x, y, z, '#b9b4c4', { vx: 0.9 + Math.random() * 0.4, vy: 1.5, vz: -0.2, s: 1.1, gros: 0.85, t: 5, a: 0.13 }); });
    // Le soir tombe pendant la cérémonie
    const k = smooth(T.ouvre, t1 + 0.4, t); if (k !== jour) { jour = k; mood = heure(k); D.dress(mood); L0.sun.color.copy(mood.C[0]); L0.sun.intensity = mood.C[1]; U.uAirP.value.set(0.00085, 0.005, 0, 0.82); }
    flash = Math.max(0, flash - dt * 2.4); scene.environmentIntensity = mood.env * (1 + flash * 0.25); L0.flash.intensity = flash * flash * 1500; L0.flash.distance = 80; if (fond) fond.intensity = 110 + 380 * smooth(T[2] + 0.5, t1, t) * (1 - 0.6 * smooth(t1 + 1, t1 + 3, t));
    const g = [3, 2, 1].map(r => S.gens.find(q => q.rank === r && q.m && q.m.vu && !(q.m.arrive > 1.6))).find(Boolean), c = sleeper ? [sleeper.X, 1, sleeper.Z] : g ? [g.m.x, g.m.y + 2.6, g.m.z] : t < t1 ? [attend ? Math.sin(t * 5) * 6 : 0, 5, 0] : [0, 5, 0]; lamp.target.lerp(V.set(...c), ease(6, dt)); lamp.position.set(lamp.target.x * 0.8 + 4, 24, lamp.target.z + 24);
    for (let i = 0; i < cloth.count; i++) cloth.array[i * 3 + 2] = Math.sin(flat0[i * 3] * 0.8 + t * 2.1) * 0.12 * (1 - Math.abs(flat0[i * 3]) / large * 1.9) * (1.2 - flat0[i * 3 + 1] * 0.5); cloth.needsUpdate = true;
    bits.forEach((b, i) => { if (b.y > -5 && !b.pose) { b.y -= b.v * dt; b.a += b.w * dt; b.x += Math.sin(b.a) * dt; const s = F.sol(S, b.x, b.z) + 0.04; if (b.y <= s) { b.y = s; b.pose = true; } } conf.setMatrixAt(i, M4.compose(V.set(b.x || 0, b.y, b.z || 0), Q.setFromEuler(Eu.set(b.pose ? HP : b.a, b.pose ? 0 : b.a * 0.7, b.pose ? b.a : 0)), ONE)); }); conf.instanceMatrix.needsUpdate = true;
    flow(dt); cameraTo(dt);
  }
  // Les noms : ceux qui se chevauchent montent d'un cran, aucun ne cache un visage ni la channe, ni ne sort de l'image
  function tags(w, h) {
    const seen = [], put = [], ecran = (x, y, z) => { V.set(x, y, z).project(cam); return [(V.x * 0.5 + 0.5) * w, (-V.y * 0.5 + 0.5) * h, V.z]; };
    cast.forEach(o => { if (!o.tag?.isConnected || !o.m) return; const show = o.on && o.m.la && (o.foule ? clock > t1 + (fast ? 0.6 : 2.6) && Math.abs(ecran(o.m.x, 3, o.m.z)[0] / w - 0.5) < 0.5 : o.m.arrive > 0.15), haut = o.m.y + o.k * (o.cup && o.prise ? 2.44 : 2.02), [x, y, z] = ecran(o.m.x, haut, o.m.z); if (o.foule && z < 1) { const [, b0] = ecran(o.m.x, o.m.y + o.k * 1.47, o.m.z), [, h0] = ecran(o.m.x, o.m.y + o.k * 1.82, o.m.z); put.push({ x, a: (b0 - h0) * 0.45, y: b0, b: b0 - h0, o }); } if (o.rank && o.on && z < 1) { const [, bas] = ecran(o.m.x, o.m.y + o.k * 1.35, o.m.z); put.push({ x, a: (bas - y) * 0.3, y: bas, b: bas - y, o }); } o.tag.style.opacity = show && z < 1 ? 1 : 0; if (!show || z >= 1) return; const a = o.tag.offsetWidth / 2 + 3; seen.push({ o, a, b: o.tag.offsetHeight + 3, x: clamp(x, a, w - a), y: Math.max(y, o.tag.offsetHeight + 8) }); });
    seen.sort((p, q) => q.y - p.y).forEach(t => { for (let n = 0; n < 24; n++) { const hit = put.find(q => q.o !== t.o && Math.abs(q.x - t.x) < q.a + t.a && t.y > q.y - q.b && t.y - t.b < q.y); if (!hit) break; t.y = hit.y - hit.b - 1; } if (t.y - t.b < 0) { t.o.tag.style.opacity = 0; return; } put.push({ ...t, o: null }); t.o.tag.style.transform = `translate(${t.x}px, ${t.y}px) translate(-50%, -100%)`; });
  }
  function render() {
    const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return; const px = Math.min(devicePixelRatio || 1, Math.sqrt(1920 * 1080 / (w * h)), 1.75) * LV[fine.q]; if (E.canvas.dataset.s !== `${w}x${h}x${px}`) { E.canvas.dataset.s = `${w}x${h}x${px}`; E.renderer.setPixelRatio(px); E.renderer.setSize(w, h, false); }
    cam.aspect = w / h; cam.fov = clamp(38 * (16 / 9) / cam.aspect, 34, 58); cam.updateProjectionMatrix(); cloud.material.uniforms.px.value = air.material.uniforms.uPx.value = h * px * 0.9; for (const f of feux) f.u.uPx.value = h * px * 0.9; cam.updateMatrixWorld(); L0.dome.position.set(cam.position.x, 0, cam.position.z);
    U.uT.value = clock; U.uHeadP.value.copy(lamp.position); U.uHeadD.value.copy(lamp.target).sub(lamp.position).normalize(); U.uHeadC.value.set(1, 0.88, 0.7).multiplyScalar(lerp(0.5, 1.7, Math.max(0, jour))); E.renderer.shadowMap.needsUpdate = true; E.film.print.uniforms.uExp.value = mood.exp;
    E.film.shot(scene, cam, view, [0, 0, w, h], { ratio: px, quality: fine.q, contact: fine.q < 4 ? 0.8 : 0, focus: mise }); tags(w, h);
  }
  function frame(now) { if (stopped) return; raf = requestAnimationFrame(frame); const real = (now - last) / 1000, dt = clamp(real, 0, 0.05); last = now; fine.tick(real); step(dt); render(); }
  raf = requestAnimationFrame(frame);
  return { shame, step, draw: render, info: () => ({ ...E.renderer.info.render, q: fine.q }), get t() { return clock; }, stop() { stopped = true; cancelAnimationFrame(raf); E.canvas.remove(); delete E.canvas.dataset.s; junk.forEach(o => o.dispose?.()); g0.feu.dispose(); scene.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); } };
}
