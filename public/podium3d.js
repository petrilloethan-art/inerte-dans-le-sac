// La remise des prix : la place du village, la nuit, sous le Cervin.
// Le podium se dévoile de la 3e à la 1re place, puis le bon perdant finit inerte dans le sac.
import * as THREE from '/three.module.js';
import { merge, headParts, DRINK, tuner } from '/rides.js';
import { preload } from '/arena3d.js';
const { COLORS, SKINS } = window.Looks, TAU = Math.PI * 2, HP = Math.PI / 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ease = (r, dt) => 1 - Math.exp(-r * dt), soft = u => u * u * (3 - 2 * u);
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), ball = (r = 1, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b), tube = (a, b, h, n = 18) => new THREE.CylinderGeometry(a, b, h, n), pill = (r, h) => new THREE.CapsuleGeometry(r, h, 6, 14), cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), ring = (r, t, arc = TAU) => new THREE.TorusGeometry(r, t, 10, 28, arc);
const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const METAL = { 1: '#f2c14b', 2: '#cfd9e0', 3: '#c98a55' }, HIGH = { 1: 3.7, 2: 2.5, 3: 1.6 }, SPOT = { 1: 0, 2: -6.4, 3: 6.4 };
const LV = [1, 0.8, 0.65, 0.5], fine = tuner(LV.length); let dice = 7; const rnd = () => ((dice = (dice * 16807) % 2147483647) / 2147483647); // toujours le même village

export function openPodium(root, { list, sound = () => {}, fast = false }) {
  const E = preload(); if (!E) return null; dice = 7;
  root.innerHTML = '<div class="fin3d"><p class="fin-call"></p><div class="fin-names"></div><section class="fin-gage" hidden></section></div>';
  const wrap = root.firstElementChild, call = wrap.querySelector('.fin-call'), names = wrap.querySelector('.fin-names'), panel = wrap.querySelector('.fin-gage'); wrap.prepend(E.canvas); E.canvas.className = 'view';
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 16 / 9, 0.5, 600), junk = [], keep = o => (junk.push(o), o);
  const lam = keep(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), rock = keep(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })), shiny = keep(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 90, specular: '#8a8a90', side: THREE.DoubleSide }));
  const add = (parts, mat = lam, to = scene, cast = true) => { const m = new THREE.Mesh(keep(Array.isArray(parts) ? merge(parts) : parts), mat); m.castShadow = cast; m.receiveShadow = true; to.add(m); return m; };

  // ---------- Le ciel et la lumière ----------
  scene.background = keep(paint(8, 512, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); [[0, '#071122'], [0.42, '#14294a'], [0.66, '#35507a'], [0.8, '#7c7f9c'], [1, '#c79a86']].forEach(([a, c]) => l.addColorStop(a, c)); g.fillStyle = l; g.fillRect(0, 0, w, h); }));
  scene.fog = new THREE.Fog('#2b4063', 70, 420);
  const hemi = new THREE.HemisphereLight('#a9c4f0', '#4a4258', 1.25), moon = new THREE.DirectionalLight('#c4d6ff', 1.15), lamp = new THREE.SpotLight('#ffeed6', 1500, 80, 0.42, 0.55, 1.7); moon.position.set(-26, 44, 26); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -34, right: 34, top: 30, bottom: -14, near: 5, far: 120 }); moon.shadow.bias = -0.0006; moon.shadow.normalBias = 0.06; lamp.position.set(4, 24, 24); scene.add(hemi, moon, lamp, lamp.target);
  for (const [x, z] of [[-17, 3], [17, 3], [0, -9]]) { const p = new THREE.PointLight('#ffb45e', 160, 34, 1.8); p.position.set(x, 7, z); scene.add(p); }
  const starG = keep(new THREE.BufferGeometry()); starG.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 420 }, () => { const a = rnd() * TAU, y = 40 + rnd() * 190; return [Math.cos(a) * 260, y, -Math.abs(Math.sin(a)) * 260]; }).flat(), 3)); scene.add(new THREE.Points(starG, keep(new THREE.PointsMaterial({ color: '#eaf1ff', size: 1.5, transparent: true, opacity: 0.85, fog: false }))));

  // ---------- Les montagnes ----------
  // Un sommet fait d'anneaux de plus en plus serrés ; la neige tient sur les faces couchées et en haut
  function peak(rings, x, z, s, snow, tint) {
    const N = rings[0].r.length, P = [], C = [], c = new THREE.Color(), pt = (k, i) => { const q = rings[k], a = (i % N) / N * TAU + 0.35, r = q.r[i % N]; return new THREE.Vector3((Math.cos(a) * r + q.x) * s + x, q.h * s, Math.sin(a) * r * s + z); };
    const tri = (a, b, d) => { const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a)).normalize(), h = (a.y + b.y + d.y) / 3 / s; c.set(h > snow && (n.x > -0.25 || n.y > 0.55) ? '#eef4fb' : n.y > 0.62 ? '#dbe5f0' : tint[Math.floor(rnd() * tint.length)]); for (const v of [a, b, d]) { P.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); } };
    for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < N; i++) { const a = pt(k, i), b = pt(k, i + 1), d = pt(k + 1, i), e = pt(k + 1, i + 1); tri(a, d, b); tri(b, d, e); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); const m = add(g, rock, scene, false); m.receiveShadow = false; return m;
  }
  const wob = (r, n = 9) => Array.from({ length: n }, () => r * (0.78 + rnd() * 0.44)), GREY = ['#4c5a72', '#566680', '#43506a', '#5f6e88'];
  peak([{ h: 0, r: [60, 52, 58, 64, 60, 50, 56, 62, 58], x: 0 }, { h: 26, r: [30, 25, 29, 33, 27, 24, 28, 31, 29], x: -1 }, { h: 46, r: [15, 12, 15, 18, 13, 11, 13, 16, 14], x: 0 }, { h: 64, r: [8, 6.4, 7.6, 9, 6.6, 5.4, 6.6, 8.4, 7.4], x: 2.5 }, { h: 77, r: [3.6, 2.6, 3, 4, 3.4, 2.4, 2.8, 4, 3.4], x: 5.2 }, { h: 84, r: Array(9).fill(0.15), x: 7.4 }], 30, -190, 1.12, 40, GREY);
  for (const [x, z, h, r] of [[-120, -200, 46, 60], [-70, -230, 58, 58], [128, -215, 52, 66], [185, -170, 40, 60], [-185, -150, 44, 66], [-28, -245, 44, 50]]) peak([{ h: 0, r: wob(r), x: 0 }, { h: h * 0.45, r: wob(r * 0.5), x: 2 }, { h: h * 0.8, r: wob(r * 0.18), x: 4 }, { h, r: wob(0.4), x: 5 }], x, z, 1, h * 0.55, ['#3c4964', '#46546f', '#35425b']);
  for (const [x, z, h, r] of [[-70, -92, 17, 46], [74, -96, 15, 50], [0, -120, 12, 60]]) peak([{ h: -2, r: wob(r), x: 0 }, { h: h * 0.7, r: wob(r * 0.55), x: 0 }, { h, r: wob(r * 0.12), x: 0 }], x, z, 1, 99, ['#25364a', '#2a3d52', '#223246']);

  // ---------- La place ----------
  const ground = add(new THREE.CircleGeometry(150, 64).rotateX(-HP), keep(new THREE.MeshLambertMaterial({ map: keep(paint(1024, 1024, (g, w) => { g.fillStyle = '#e4ecf6'; g.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() < 0.5 ? '#cfdcec' : '#f6faff'; g.globalAlpha = 0.35; const r = 2 + rnd() * 9; g.beginPath(); g.ellipse(rnd() * w, rnd() * w, r, r * 0.5, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; })) })), scene, false); ground.material.map.wrapS = ground.material.map.wrapT = THREE.RepeatWrapping; ground.material.map.repeat.set(7, 7);
  const F = [], G = []; // F : tout ce qui est fixe ; G : ce qui brille
  const at = (x, z, ry, s, parts, out = F) => { const M = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z).multiply(new THREE.Matrix4().makeScale(s, s, s)); for (const [geo, col, px = 0, py = 0, pz = 0, rx = 0, y = 0, rz = 0, sx = 1, sy = 1, sz = 1] of parts) { const g = geo.clone(); g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(px, py, pz), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, y, rz)), new THREE.Vector3(sx, sy, sz))); g.applyMatrix4(M); out.push([g, col]); } };
  function chalet(x, z, ry, s) {
    const wood = ['#6d4527', '#7b4f2c', '#5d3b22'][Math.floor(rnd() * 3)], roof = [-1, 1].flatMap(k => [[box(6.1, 0.35, 10), '#4a3021', k * 2.55, 7.75, 0, 0, 0, -k * 0.5], [box(6.3, 0.55, 10.2), '#f2f7fd', k * 2.6, 8.15, 0, 0, 0, -k * 0.5]]);
    at(x, z, ry, s, [[box(8, 2.6, 8), '#cdc5ba', 0, 1.3], [box(8.3, 3.6, 8.3), wood, 0, 4.4], [new THREE.CylinderGeometry(0.1, 4.6, 2.5, 4, 1).rotateY(HP / 2), wood, 0, 7.2, 0, 0, 0, 0, 1.25, 1, 1.25], ...roof, [box(8.8, 0.25, 1.5), '#3f291b', 0, 2.75, 4.7], [box(8.8, 0.9, 0.16), '#8a5c36', 0, 3.4, 5.35], [box(1.1, 2.6, 1.1), '#b9b0a4', 2.3, 9.2, -1.8], [box(1.4, 0.4, 1.4), '#f2f7fd', 2.3, 10.6, -1.8], [box(1.5, 2.2, 0.15), '#4a2f1d', 0, 1.1, 4.05]]);
    at(x, z, ry, s, [-2.5, 0, 2.5].flatMap(u => [[box(1.25, 1.35, 0.1), rnd() < 0.8 ? '#ffcf72' : '#7a5a3a', u, 4.7, 4.2]]).concat([-2.6, 2.6].map(u => [box(1.15, 1.1, 0.1), '#ffc25e', u, 1.4, 4.05])), G);
  }
  for (const [x, z, ry, s] of [[-26, -13, 0.62, 1.15], [-13.5, -21, 0.25, 1.05], [14, -21, -0.25, 1.1], [27, -13, -0.62, 1.15], [-37, 2, 1.1, 1.1], [38, 2, -1.1, 1.1], [0.5, -34, 0, 1.25]]) chalet(x, z, ry, s);
  for (let i = 0; i < 62; i++) { const a = -Math.PI * (0.02 + rnd() * 0.96), r = 40 + rnd() * 52, x = Math.cos(a) * r, z = Math.sin(a) * r * 0.9, s = 1 + rnd() * 1.1; at(x, z, rnd() * 6, s, [[tube(0.25, 0.35, 1.2, 6), '#4a3324', 0, 0.6], ...[0, 1, 2].flatMap(k => [[cone(2.1 - k * 0.5, 2.7, 7), '#1f4038', 0, 2.1 + k * 1.55], [cone(1.75 - k * 0.45, 1.7, 7), '#e8f1fa', 0, 2.75 + k * 1.55]])]); }
  // Deux mâts, la banderole et les guirlandes
  for (const x of [-12, 12]) at(x, -3.4, 0, 1, [[tube(0.24, 0.32, 18.6, 10), '#4a3324', 0, 9.3], [ball(0.45), '#d9b25a', 0, 18.9]]);
  const flag = add(new THREE.PlaneGeometry(20, 3.6, 40, 1), keep(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: keep(paint(1600, 288, (g, w, h) => { g.fillStyle = '#8f342d'; g.fillRect(0, 0, w, h); g.fillStyle = '#f1efe8'; g.fillRect(0, 14, w, 7); g.fillRect(0, h - 21, w, 7); g.font = '600 190px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('#inertedanslesac', w / 2, h / 2 + 8, w - 90); })) }))); flag.position.set(0, 16.5, -3.4); const cloth = flag.geometry.attributes.position, flat0 = cloth.array.slice();
  const bulbs = ['#ffd27a', '#ff8a6a', '#8fd0ff', '#a6e39a'], strings = [[-12, 16.8, -3.4, -27, 9, -6], [12, 16.8, -3.4, 27, 9, -6], [-12, 16.8, -3.4, -22, 8, 10], [12, 16.8, -3.4, 22, 8, 10]];
  strings.forEach(([x0, y0, z0, x1, y1, z1]) => { for (let i = 1; i < 15; i++) { const u = i / 15; G.push([ball(0.2, 8, 6), bulbs[i % 4], lerp(x0, x1, u), lerp(y0, y1, u) - Math.sin(u * Math.PI) * 2.6, lerp(z0, z1, u)]); } });
  for (const x of [-22, 22]) at(x, 10, 0, 1, [[tube(0.16, 0.22, 8.2, 8), '#4a3324', 0, 4.1]]);
  // Le podium : gros madriers, dessus rouge, chiffre peint
  const count = r => list.filter(p => p.rank === r).length, wide = r => Math.max(5.6, count(r) * 2.7), cx = r => (r === 1 ? 0 : r === 2 ? -(wide(1) + wide(2)) / 2 - 0.25 : (wide(1) + wide(3)) / 2 + 0.25);
  for (const r of [1, 2, 3]) {
    const w = wide(r), h = HIGH[r]; for (let k = 0, n = Math.round(h / 0.62); k < n; k++) F.push([box(w, h / n - 0.05, 4.4), ['#6f4a2e', '#614026', '#785234'][(k + r) % 3], cx(r), (k + 0.5) * h / n, 0]);
    F.push([box(w + 0.35, 0.22, 4.75), '#8a322b', cx(r), h + 0.08, 0], [box(w + 0.5, 0.34, 0.4), '#f2f7fd', cx(r), 0.1, 2.35]);
    const tag = add(new THREE.PlaneGeometry(1.9, 1.9), keep(new THREE.MeshLambertMaterial({ transparent: true, map: keep(paint(256, 256, g => { g.fillStyle = METAL[r]; g.beginPath(); g.arc(128, 128, 122, 0, TAU); g.fill(); g.lineWidth = 9; g.strokeStyle = '#0000002e'; g.beginPath(); g.arc(128, 128, 100, 0, TAU); g.stroke(); g.fillStyle = '#1c2528'; g.font = '600 190px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(r, 128, 138); })) })), scene, false); tag.scale.setScalar(Math.min(1, (h - 0.2) / 1.9)); tag.position.set(cx(r), h / 2, 2.26);
  }
  add(F); add(G, E.glow, scene, false);

  // ---------- Les personnages ----------
  function person(look, s = 1.2) {
    const g = new THREE.Group(), army = look?.top === 7, jacket = army ? '#65734a' : COLORS[(look?.topC | 0) % 10], pants = look?.pants === 6 ? '#53603f' : COLORS[(look?.pantsC | 0) % 10], skin = SKINS[(look?.skin | 0) % 6];
    const body = add([[pill(0.56, 0.6), jacket, 0, 1.45], [tube(0.5, 0.52, 0.2, 14), '#2b2f35', 0, 1.02], ...(army ? [[box(0.34, 0.32, 0.16), '#8d925f', -0.23, 1.6, 0.46], [box(0.34, 0.32, 0.16), '#8d925f', 0.23, 1.6, 0.46]] : [])], lam, g), h = add(headParts(look), lam, g); h.scale.setScalar(0.82); h.position.y = 2.8;
    const limb = (parts, x, y) => { const q = new THREE.Group(); q.position.set(x, y, 0); add(parts, lam, q); g.add(q); return q; };
    const legs = [-0.29, 0.29].map(x => limb([[pill(0.22, 0.55), pants, 0, -0.42], [box(0.38, 0.22, 0.66), '#2b2f35', 0, -0.88, 0.1]], x, 0.99)), arms = [-0.7, 0.7].map(x => limb([[pill(0.18, 0.52), jacket, 0, -0.33], [ball(0.22), skin, 0, -0.74]], x, 1.85));
    g.scale.setScalar(s); scene.add(g); return { g, body, h, legs, arms, look, seed: rnd() * 9, s };
  }
  const medal = (p, r) => add([[box(0.12, 0.62, 0.05), '#a93f36', -0.17, 1.78, 0.53, 0.05, 0, 0.32], [box(0.12, 0.62, 0.05), '#a93f36', 0.17, 1.78, 0.53, 0.05, 0, -0.32], [tube(0.29, 0.29, 0.1, 22), METAL[r], 0, 1.42, 0.62, HP], [tube(0.2, 0.2, 0.12, 22), '#ffffff', 0, 1.42, 0.62, HP]].map(q => q), shiny, p.g);
  // La channe, le pot en étain qu'on gagne en Valais
  const channe = () => { const g = new THREE.Group(), pts = [[0, 0], [0.62, 0], [0.66, 0.08], [0.5, 0.2], [0.62, 0.5], [0.72, 0.85], [0.6, 1.2], [0.38, 1.5], [0.36, 1.75], [0.46, 1.95], [0.44, 2.02], [0, 2.1]].map(([x, y]) => new THREE.Vector2(x, y)); add([[new THREE.LatheGeometry(pts, 26), '#9fabb5'], [ring(0.52, 0.085, Math.PI), '#aeb8c1', -0.52, 1.12, 0, 0, 0, HP], [cone(0.2, 0.6, 12), '#9fabb5', 0.5, 1.72, 0, 0, 0, -1.05], [ball(0.14), '#aeb8c1', 0, 2.18]], shiny, g); return g; };

  const LAST = list.at(-1), stars = list.filter(p => p.rank <= 3), rest = list.filter(p => p.rank > 3), cast = new Map(), t3 = fast ? 0.7 : 1.5, t2 = fast ? 1.7 : 4, t1 = fast ? 3 : 7.2, WHEN = { 3: t3, 2: t2, 1: t1 };
  for (const r of [1, 2, 3]) stars.filter(p => p.rank === r).forEach((p, i, l) => { const o = person(p.look, l.length > 3 ? 1.02 : 1.25), gap = Math.min(2.6, (wide(r) - 1.6) / Math.max(1, l.length - 1)); Object.assign(o, { p, rank: r, x: cx(r) + (i - (l.length - 1) / 2) * gap, y: HIGH[r] + 0.2, z: 0, at: WHEN[r] + i * 0.12, on: false }); medal(o, r); if (r === 1 && i === 0) { o.cup = channe(); o.cup.position.set(0, 4.15, 0); o.cup.scale.setScalar(0.92); o.g.add(o.cup); } o.g.visible = false; cast.set(p.id, o); });
  rest.slice(0, 17).forEach((p, i) => { const side = i % 2 ? -1 : 1, k = i >> 1, o = person(p.look, 1.12), a = side * ((wide(1) + wide(side < 0 ? 2 : 3) * 2) / 2 + 2.6 + (k % 3) * 2.5), z = 2.4 + Math.floor(k / 3) * -3.2 + (k % 3) * 0.9; Object.assign(o, { p, x: a, y: 0, z, at: -1, on: true, crowd: true }); o.g.position.set(a, 0, z); o.g.rotation.y = -side * 0.75; cast.set(p.id, o); });
  const label = (o, big) => { const d = document.createElement('div'); d.className = 'fin-name' + (o.rank ? ' r' + o.rank : ''); d.innerHTML = `<b>${esc(o.p.name)}</b>${big ? `<span>${nf(o.p.score)} points</span>` : ''}`; names.append(d); o.tag = d; };
  cast.forEach(o => label(o, !!o.rank));

  // ---------- Neige, confettis, feux d'artifice, mousse ----------
  const MAX = 2600, parts = Array.from({ length: MAX }, () => ({ t: 0 })), pg = keep(new THREE.BufferGeometry()), pos = new Float32Array(MAX * 3), col = new Float32Array(MAX * 4), size = new Float32Array(MAX), Cl = new THREE.Color(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('tint', new THREE.BufferAttribute(col, 4)); pg.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const cloud = new THREE.Points(pg, keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { px: { value: 900 } }, vertexShader: 'attribute vec4 tint; attribute float size; uniform float px; varying vec4 c; void main(){ c = tint; vec4 v = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; gl_PointSize = min(90., size * px / max(1., -v.z)); }', fragmentShader: 'varying vec4 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = c.a * smoothstep(1., .25, d); if (a < .01) discard; gl_FragColor = vec4(c.rgb, a);\n#include <colorspace_fragment>\n}' }))); cloud.frustumCulled = false; scene.add(cloud); let ph = 0;
  const spark = (x, y, z, c, o) => { const p = parts[ph]; ph = (ph + 1) % MAX; Cl.set(c); Object.assign(p, { x, y, z, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, s: 0.3, t: 1, r: Cl.r, gg: Cl.g, b: Cl.b, a: 1 }, o); p.l = p.t; };
  const puff = (x, y, z, c, n, v, s) => { for (let i = 0; i < n; i++) spark(x, y, z, c, { vx: (Math.random() - 0.5) * v * 2, vy: Math.random() * v, vz: (Math.random() - 0.5) * v * 2, s: s * (0.6 + Math.random()), t: 0.5 + Math.random() * 0.6, g: 5, a: 0.8 }); };
  const FIRE = ['#ffd45e', '#ff7a5c', '#8fd0ff', '#a9ec8f', '#ff9ad0', '#fff3cf']; let flash = 0, nextFire = 1e9, spray = 0;
  const burst = () => { const x = (Math.random() - 0.5) * 78, y = 34 + Math.random() * 20, z = -62 - Math.random() * 20, c = FIRE[Math.random() * 6 | 0], two = Math.random() < 0.4 ? FIRE[Math.random() * 6 | 0] : c, n = 84; for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, a = Math.random() * TAU, q = Math.sqrt(1 - u * u), v = 15 + Math.random() * 4; spark(x, y, z, i % 2 ? c : two, { vx: Math.cos(a) * q * v, vy: u * v, vz: Math.sin(a) * q * v, drag: 1.25, g: 5, s: 1.25, t: 1.3 + Math.random() * 0.8 }); } flash = 0.9; sound('fire'); };
  const flow = dt => { let n = 0; for (const p of parts) { if (p.t <= 0) continue; p.t -= dt; const k = 1 - Math.min(0.9, p.drag * dt); p.vx *= k; p.vy = p.vy * k - p.g * dt; p.vz *= k; p.x += p.vx * dt; p.y = Math.max(0.05, p.y + p.vy * dt); p.z += p.vz * dt; pos.set([p.x, p.y, p.z], n * 3); col.set([p.r, p.gg, p.b, p.a * Math.min(1, p.t / p.l * 1.6)], n * 4); size[n++] = p.s; } pg.setDrawRange(0, n); for (const k of ['position', 'tint', 'size']) pg.attributes[k].needsUpdate = true; };
  const NC = 260, conf = new THREE.InstancedMesh(keep(new THREE.PlaneGeometry(0.34, 0.2)), keep(new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), NC), bits = Array.from({ length: NC }, (_, i) => { conf.setColorAt(i, Cl.set(['#dcaa56', '#cf5a48', '#92b088', '#90b6c5', '#f1efe8'][i % 5])); return { y: -9 }; }), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Eu = new THREE.Euler(), V = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1); conf.frustumCulled = false; scene.add(conf);
  const throwBits = (x, z, w) => bits.forEach(b => Object.assign(b, { x: x + (Math.random() - 0.5) * w, y: 13 + Math.random() * 14, z: z + (Math.random() - 0.5) * 11, a: Math.random() * 9, w: 2 + Math.random() * 5, v: 2.6 + Math.random() * 2 }));

  // ---------- Le bon perdant et son sac ----------
  let sleeper = null;
  function shame({ id, line, reel }) {
    if (sleeper) return; clock = Math.max(clock, t1 + 6); cast.forEach(o => { if (o.rank && !o.on) { o.on = true; o.g.visible = true; o.jump = 1; } });
    const o = cast.get(id) || [...cast.values()].at(-1), X = 15.6, Z = 9.4; cast.forEach(q => { if (q !== o && q.crowd && Math.hypot(q.x - X, q.z - Z) < 5.5) { q.x = X + 3.2 + rnd() * 5; q.z = Z - 6.5 - rnd() * 3; q.g.position.set(q.x, 0, q.z); } });
    Object.assign(o, { crowd: false, rank: 0, x: X, y: 0, z: Z, loser: true, on: true }); if (o.cup) o.cup.visible = false; o.g.visible = true; o.g.position.set(X, 0, Z); o.g.rotation.set(0, 0.1, 0);
    const bag = new THREE.Group(), stripes = [0.9, 1.7, 2.5].map(y => [ring(1.04, 0.045), '#8d2f29', 0, y, 0, HP]); add([[pill(1.02, 1.9), '#c4493d', 0, 1.95], ...stripes, [ring(0.86, 0.2), '#7c2a25', 0, 3.42, 0, HP], ...[0.8, 1.15, 1.5, 1.85, 2.2, 2.55, 2.9].map(y => [box(0.16, 0.12, 0.08), '#f0cf7a', 0, y, 1.03])], lam, bag); bag.position.y = 30; scene.add(bag);
    const ko = add(headParts({ ...o.look, hat: 0, glasses: 0, face: 'ko' }), lam, o.g); ko.scale.setScalar(0.92); ko.position.y = 3.5; ko.visible = false;
    const glass = add(DRINK.fendant(), lam); glass.scale.setScalar(0.62); glass.position.set(X - 0.6, 0.38, Z + 3); glass.rotation.set(0, 0.6, 1.52); glass.visible = false;
    const Zs = [0, 1, 2].map(i => { const m = new THREE.Sprite(keep(new THREE.SpriteMaterial({ transparent: true, map: keep(paint(128, 128, g => { g.font = '700 110px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f1efe8'; g.fillText('Z', 64, 70); })) }))); m.visible = false; scene.add(m); return m; });
    sleeper = { o, bag, ko, glass, Zs, t: 0, X, Z }; names.innerHTML = ''; call.textContent = ''; wrap.classList.add('shame');
    panel.hidden = false; panel.innerHTML = `<p class="kind">Le bon perdant</p><h1>${esc(o.p.name)}</h1><p class="rule">${esc(line)}</p><h2>Son gage</h2><div class="reel"><ol>${reel.map(g => `<li>${esc(g)}</li>`).join('')}</ol></div>`;
    const ol = panel.querySelector('ol'); setTimeout(() => { const h = ol.firstElementChild?.offsetHeight; if (h) ol.style.transform = `translateY(${-h * (reel.length - 1)}px)`; }, 3600); setTimeout(() => { panel.querySelector('.reel').classList.add('done'); sound('gage'); }, 8700);
  }
  function sleep(dt) {
    const s = sleeper, { o, bag, X, Z } = s, was = s.t; s.t += dt; const t = s.t, hit = a => was < a && t >= a;
    if (t < 1.5) { o.arms[0].rotation.x = o.arms[1].rotation.x = -0.35 + Math.sin(t * 7) * 0.12; o.arms[0].rotation.z = -0.5; o.arms[1].rotation.z = 0.5; o.h.rotation.x = t > 0.9 ? -0.55 * soft(clamp((t - 0.9) / 0.35, 0, 1)) : 0.2; o.h.rotation.y = t < 0.9 ? Math.sin(t * 5) * 0.4 : 0; }
    const fall = clamp((t - 1.15) / 0.42, 0, 1); bag.position.set(X, 30 * (1 - fall * fall), Z); bag.visible = t > 1.1;
    if (hit(1.57)) { puff(X, 0.4, Z, '#ffffff', 34, 6, 0.8); sound('bag'); s.squash = 1; for (const q of [o.body, o.h, ...o.arms, ...o.legs]) q.visible = false; s.ko.visible = true; o.g.children.forEach(c => { if (c !== s.ko) c.visible = false; }); s.ko.scale.setScalar(0.92 / o.s * 1.25); s.ko.position.y = 4.1 / o.s; }
    if (t >= 1.57) {
      const u = clamp((t - 2.05) / 0.62, 0, 1), k = u < 1 ? u * u : 1, bounce = u >= 1 ? Math.max(0, Math.sin((t - 2.67) * 13) * Math.exp(-(t - 2.67) * 5) * 0.12) : 0, tilt = -(HP - 0.06) * k + bounce, sway = u > 0 ? 0 : Math.sin((t - 1.57) * 15) * 0.09, lift = 1 * k; s.squash = Math.max(0, (s.squash || 0) - dt * 3); const q = 1 - s.squash * 0.22;
      const breath = u >= 1 ? 1 + Math.sin(t * 1.9) * 0.022 : 1; for (const g of [bag, o.g]) { g.position.set(X - 1.6 * k, lift, Z); g.rotation.set(0, 0, tilt + sway); } o.g.rotation.x = 0; bag.scale.set(1.05 / q * breath, 1.05 * q, 1.05 / q * breath); s.ko.rotation.y = -0.42 * k; s.ko.rotation.z = 0.22 * k;
      if (hit(2.67)) { puff(X + 1, 0.3, Z, '#ffffff', 46, 7, 0.9); sound('thud'); s.glass.visible = true; }
      if (hit(3)) throwBits(X, Z - 2, 16);
      s.Zs.forEach((z, i) => { const w = ((t - 3 + i * 0.9) % 2.7) / 2.7; z.visible = t > 3 + (i ? 0 : 0) && w >= 0; z.position.set(X + 3 + w * 2.2 + Math.sin(w * 7) * 0.3, 2.6 + w * 4.4, Z); z.scale.setScalar(0.7 + w * 1.5); z.material.opacity = Math.sin(w * Math.PI) * 0.95; });
    }
  }

  // ---------- Le film ----------
  let raf = 0, stopped = false, last = performance.now(), clock = 0, said = ''; const eye = new THREE.Vector3(-16, 21, 66), aim = new THREE.Vector3(6, 26, -60), E1 = new THREE.Vector3(), A1 = new THREE.Vector3();
  const words = t => (t < t3 - 0.6 ? '' : !fast && t < t3 && count(3) ? 'Troisième…' : t > t3 + 1.3 && t < t2 && count(2) ? 'Deuxième…' : t > t2 + 1.2 && t < t1 ? 'Et le vainqueur est…' : t >= t1 + 0.4 ? (count(1) > 1 ? 'Victoire partagée !' : `${list[0].name} remporte la channe !`) : '');
  function cameraTo(dt) {
    let r = 2.4; const t = clock;
    if (sleeper) { E1.set(sleeper.X + 4.6, 4.6, sleeper.Z + 15); A1.set(sleeper.X + 5, 2.7, sleeper.Z - 2); r = 2.2; }
    else if (t < t3 - 0.9) { E1.set(-4, 11, 40); A1.set(0, 9, -10); r = 1.5; }
    else if (t < t3 + 1.5 && count(3) && !fast) { E1.set(cx(3) + 3.4, 5.4, 15); A1.set(cx(3), 4, 0); }
    else if (t < t2 + 1.6 && t >= t3 + 1.5 && count(2) && !fast) { E1.set(cx(2) - 3.4, 6, 15.5); A1.set(cx(2), 4.8, 0); }
    else if (t < t1 && !fast) { E1.set(0, 6.6, 18 - (t - t2 - 1.6) * 1.1); A1.set(0, 5.9, 0); }
    else { const a = Math.sin((t - t1) * 0.22) * 0.3; E1.set(Math.sin(a) * 32, 8, Math.cos(a) * 32); A1.set(0, 6.3, 0); r = 1.7; }
    eye.lerp(E1, ease(r, dt)); aim.lerp(A1, ease(r * 1.15, dt)); cam.position.copy(eye); cam.lookAt(aim);
  }
  function step(dt) {
    const was = clock; clock += dt; const t = clock, w = words(t); if (!sleeper && w !== said) { said = w; call.textContent = w; call.classList.remove('pop'); void call.offsetWidth; call.classList.add('pop'); }
    if (!fast) for (let i = 0; i < 22; i++) { const a = t2 + 1.7 + i * (t1 - t2 - 1.8) / 22; if (was < a && t >= a) sound('roll', i); }
    cast.forEach(o => {
      if (o.loser) return;
      if (o.rank) {
        if (!o.on && t >= o.at) { o.on = true; o.jump = 0; o.g.visible = true; sound('place', o.rank); if (o.rank === 1 && !o.cheer) { nextFire = t + 0.05; throwBits(0, 1, 26); spray = 5; } }
        if (!o.on) return; o.jump = Math.min(1, o.jump + dt / 0.75); const u = o.jump, k = 1 - u, y = u < 1 ? lerp(o.y, o.y, u) + Math.sin(u * Math.PI) * 5.2 - k * k * (o.y + 5) : o.y + Math.abs(Math.sin((t - o.at) * (o.rank === 1 ? 5.2 : 3.6) + o.seed)) * (o.rank === 1 ? 0.75 : 0.28); o.g.position.set(o.x, y, o.z - k * 5); if (was - o.at < 0.75 && t - o.at >= 0.75) puff(o.x, o.y + 0.2, o.z, '#ffffff', 14, 3.5, 0.5);
        const up = o.cup ? -3.05 : -2.55; o.arms.forEach((a, i) => { a.rotation.x = up + (o.cup ? 0 : Math.sin(t * 9 + i * 2 + o.seed) * 0.35); a.rotation.z = (i ? -1 : 1) * (o.cup ? -0.28 : 0.35); }); o.legs.forEach((l, i) => { l.rotation.x = u < 1 ? (i ? -0.8 : 0.6) : 0; }); o.h.rotation.z = Math.sin(t * 3 + o.seed) * 0.1;
      } else { const joy = t > t1 ? 1 : 0.4, c = Math.sin(t * 11 + o.seed * 3); o.g.position.set(o.x, Math.abs(Math.sin(t * 4.2 + o.seed)) * 0.55 * joy, o.z); o.arms.forEach((a, i) => { a.rotation.x = -1.45 + c * 0.1; a.rotation.z = (i ? -1 : 1) * (0.28 + c * 0.24); }); o.h.rotation.z = Math.sin(t * 2.3 + o.seed) * 0.08; }
    });
    // La mousse du vainqueur
    if (spray > 0 && !sleeper) { spray -= dt; const c = [...cast.values()].find(o => o.cup); if (c) for (let i = 0; i < 5; i++) spark(c.x + 0.6, c.g.position.y + 7.4, c.z, i % 3 ? '#fff6dc' : '#f3dd84', { vx: 3 + Math.random() * 5.5, vy: 6 + Math.random() * 4, vz: 2 + Math.random() * 4, g: 13, s: 0.24 + Math.random() * 0.2, t: 1.1 + Math.random() * 0.5 }); }
    if (t >= nextFire) { burst(); nextFire = t + (sleeper ? 1.5 : 0.3) + Math.random() * 0.7; }
    if (sleeper) sleep(dt);
    if (Math.random() < 0.75) spark((Math.random() - 0.5) * 70, 26, (Math.random() - 0.5) * 60 + 8, '#ffffff', { vx: 0.6, vy: -2.4, s: 0.17, t: 9, a: 0.7 });
    flash = Math.max(0, flash - dt * 2.2); hemi.intensity = 1.25 + flash * 0.7;
    const tx = sleeper ? sleeper.X : t < t3 - 0.4 ? Math.sin(t * 2.4) * 8 : t < t3 + 1.6 ? cx(3) : t < t2 + 1.4 ? cx(2) : t < t1 ? Math.sin(t * 5) * 7 : 0; lamp.target.position.x += (tx - lamp.target.position.x) * ease(6, dt); lamp.target.position.y = sleeper ? 1 : 3; lamp.target.position.z += ((sleeper ? sleeper.Z : 0) - lamp.target.position.z) * ease(4, dt); lamp.position.x = lamp.target.position.x * 0.8 + 4; lamp.angle = t >= t1 && !sleeper ? 0.62 : 0.3;
    for (let i = 0; i < cloth.count; i++) cloth.array[i * 3 + 2] = Math.sin(flat0[i * 3] * 0.6 + t * 2.6) * 0.22 * (1 - Math.abs(flat0[i * 3]) / 10.5); cloth.needsUpdate = true;
    bits.forEach((b, i) => { if (b.y > 0) { b.y -= b.v * dt; b.a += b.w * dt; b.x += Math.sin(b.a) * dt; } conf.setMatrixAt(i, M4.compose(V.set(b.x || 0, Math.max(b.y, b.y < -5 ? -9 : 0.06), b.z || 0), Q.setFromEuler(Eu.set(b.y > 0 ? b.a : HP, b.a * 0.7, 0)), ONE)); }); conf.instanceMatrix.needsUpdate = true;
    flow(dt); cameraTo(dt);
  }
  function tags(w, h) { cast.forEach(o => { if (!o.tag?.isConnected) return; const show = o.on && (!o.rank || o.jump >= 0.7) && (o.rank ? clock < t1 ? true : true : clock > t1 + 0.6); V.set(o.x, (o.rank ? o.y : 0) + (o.cup ? 8 : 5.6) * (o.s / 1.25), o.z).project(cam); o.tag.style.opacity = show && V.z < 1 ? 1 : 0; o.tag.style.transform = `translate(${(V.x * 0.5 + 0.5) * w}px, ${(-V.y * 0.5 + 0.5) * h}px) translate(-50%, -100%)`; }); }
  function render(now) {
    const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return; const px = Math.min(devicePixelRatio || 1, Math.sqrt(1920 * 1080 / (w * h)), 1.75) * LV[fine.q]; if (E.canvas.dataset.s !== `${w}x${h}x${px}`) { E.canvas.dataset.s = `${w}x${h}x${px}`; E.renderer.setPixelRatio(px); E.renderer.setSize(w, h, false); }
    cam.aspect = w / h; cam.fov = clamp(38 * (16 / 9) / cam.aspect, 34, 58); cam.updateProjectionMatrix(); cloud.material.uniforms.px.value = h * px * 0.9; E.renderer.setScissorTest?.(false); E.renderer.setViewport(0, 0, w, h); E.renderer.render(scene, cam); tags(w, h);
  }
  function frame(now) { if (stopped) return; raf = requestAnimationFrame(frame); const real = (now - last) / 1000, dt = clamp(real, 0, 0.05); last = now; fine.tick(real); step(dt); render(now); }
  raf = requestAnimationFrame(frame);
  return { shame, step, draw: render, get t() { return clock; }, stop() { stopped = true; cancelAnimationFrame(raf); E.canvas.remove(); delete E.canvas.dataset.s; junk.forEach(o => o.dispose?.()); conf.dispose(); } };
}
