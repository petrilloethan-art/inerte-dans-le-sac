// Affichage de la course sur la TV : une vue par joueur (1 à 4), côte à côte.
// Le moteur 3D et la carte ne sont créés qu'une fois, puis réutilisés à chaque course.
// Image « cinéma » : voir la liste des douze techniques, [1] à [12], en tête de film.js.
import * as THREE from '/three.module.js';
import { merge, buildRide, fineWheel, DRINK, tuner } from '/rides.js';
import { prepare, doucement } from '/vehicules.js';
import { buildWorld, cowParts } from '/valais3d.js';
import { U, stuff, plain, paintwork, cine, makeFilm } from '/film.js';
import { boulder, earth, beam } from '/nature.js';
import { recorder } from '/replay.js';
const C = window.circuit(), K = window.KartRace, TAU = Math.PI * 2, HP = Math.PI / 2;
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (rate, dt) => 1 - Math.exp(-rate * dt);
const DOTS = ['#ff5a4f', '#45a6ff', '#ffcf3a', '#57d06a'];
const LEVELS = [1, 1, 0.84, 0.7, 0.56, 0.45]; // finesse de l'image ; à partir du deuxième niveau, les bords sont lissés après coup, bien moins cher
const fine = tuner(LEVELS.length); let stage = null, quality = 0; // une seule scène en mémoire : celle du circuit en cours

const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), ball = (r = 1) => new THREE.SphereGeometry(r, 14, 10), tube = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);

// ---------- Mise en place, une seule fois ----------
let work = null;
function start(map) {
  window.circuit(map);
  if (stage && stage.map !== C.map) { const old = stage; stage = null; plan = null; old.canvas.remove(); old.world.drop(); old.film?.dispose(); old.scene.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); }); old.renderer.dispose(); old.renderer.forceContextLoss(); }
  if (work && work.map !== C.map) { work.renderer?.dispose(); work.renderer?.forceContextLoss(); work = null; }
  if (!stage) work ||= { map: C.map, steps: createStage() };
}
// Tout de suite, sans rendre la main : au départ d'une course
export function preload(map = 0) { try { start(map); while (work) { const r = work.steps.next(); if (r.done) { stage = r.value; work = null; } } } catch (e) { console.error(e); work = null; return null; } return stage; }
// En douceur, par petites étapes : pendant le salon et les pauses, jamais pendant une épreuve
export async function warm(map = 0, calm = () => true) { try { start(map); const mine = work; while (work && work === mine) { if (!calm()) { await new Promise(ok => setTimeout(ok, 400)); continue; } const r = work.steps.next(); if (r.done) { stage = r.value; work = null; } else await (r.value || new Promise(ok => setTimeout(ok, 16))); } await doucement(prepare(), calm); } catch (e) { console.error(e); work = null; } }
function* createStage() {
  const canvas = document.createElement('canvas'), renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  if (work) work.renderer = renderer; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.setScissorTest(true); // [6] PCF adouci : l'ancien « PCFSoft » de Three.js porte maintenant ce nom
  const film = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float') ? makeFilm(renderer) : null; if (!film) renderer.toneMapping = THREE.ACESFilmicToneMapping; // très vieux PC : même décor, sans le développement
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { world.bake(); world.relight(); });
  const world = yield* buildWorld(renderer), { scene } = world, solid = stuff({ roughness: 0.75 }, { foot: 1.5, dark: 0.45 }), P = {}, prop = stuff({ roughness: 0.75 }, { foot: 1.5, dark: 0.45 });
  // [3] Une seule matière pour les véhicules : carrosserie vernie, chrome, pneus mats, peau, tissus et lampes
  const paint3 = paintwork(2.4), tyre = paintwork(0);
  const bright = k => new THREE.Color(k, k, k);
  const lay = (o, s, x, y = 0) => { const p = C.pos(s, x, y, P); o.position.set(p.x, p.y, p.z); o.rotation.set(-p.slope, p.a, 0, 'YXZ'); return o; };
  const pool = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; m.frustumCulled = false; m.receiveShadow = m.castShadow = !mat.isMeshBasicMaterial; m.layers.set(1); m.layers.enable(3); scene.add(m); return m; }; // couche 1 : absent du reflet du lac ; couche 3 : ombre mobile

  const wheels = [0, 1, 2, 3, 4].map(i => pool(fineWheel(i), tyre, 48)); // toutes les roues du même modèle en un seul dessin
  // Plaques turbo et tremplins
  const arrows = paint(256, 256, (g, w) => { g.fillStyle = '#d98a35'; g.fillRect(0, 0, w, w); g.fillStyle = '#fff3d2'; for (const y of [30, 110, 190]) { g.beginPath(); g.moveTo(w / 2, y - 26); g.lineTo(w - 28, y + 34); g.lineTo(w - 28, y + 62); g.lineTo(w / 2, y + 6); g.lineTo(28, y + 62); g.lineTo(28, y + 34); g.fill(); } });
  const padM = plain({ map: arrows, color: bright(1.7), polygonOffset: true, polygonOffsetFactor: -2 }), padG = new THREE.PlaneGeometry(5.6, 5.6).rotateX(-HP).rotateY(Math.PI);
  const flat = (list, geo, mat, y) => { const m = new THREE.InstancedMesh(geo, mat, list.length), g = new THREE.Object3D(); list.forEach((o, i) => { lay(g, o.s, o.x, y).updateMatrix(); m.setMatrixAt(i, g.matrix); }); m.frustumCulled = false; m.receiveShadow = true; m.layers.set(1); scene.add(m); }; // plaques posées sur la route, en un seul dessin
  flat(C.pads, padG, padM, 0.13);
  C.ramps.forEach(o => { const w = 9, sh = new THREE.Shape([[-3.4, 0], [2.6, 1.55], [2.6, 0]].map(q => new THREE.Vector2(...q))), g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(-HP), m = new THREE.Mesh(g, stuff({ vertexColors: false, color: '#a97a4a' })), top = new THREE.Mesh(new THREE.PlaneGeometry(w - 1, 5.9).rotateX(-HP).rotateY(Math.PI), padM), G = new THREE.Group(); top.position.set(0, 0.83, -0.4); top.rotation.x = -0.253; m.castShadow = m.receiveShadow = true; m.layers.enable(2); G.add(m, top); scene.add(lay(G, o.s, o.x, 0.02)); });

  // Plaques pièges : chevrons à l'envers, violet sombre
  const trap = paint(256, 256, (g, w) => { g.fillStyle = '#5b3f7a'; g.fillRect(0, 0, w, w); g.fillStyle = '#e8c7ff'; for (const y of [18, 98, 178]) { g.beginPath(); g.moveTo(w / 2, y + 62); g.lineTo(w - 28, y + 2); g.lineTo(w - 28, y - 26 + 56); g.lineTo(w / 2, y + 62 + 28 - 56 + 56); g.lineTo(28, y + 30); g.lineTo(28, y + 2); g.fill(); } }), trapM = plain({ map: trap, color: bright(1.5), polygonOffset: true, polygonOffsetFactor: -2 }), trapG = new THREE.PlaneGeometry(4.8, 5.4).rotateX(-HP).rotateY(Math.PI);
  flat(C.slows, trapG, trapM, 0.13);
  // Caisses à objets, tonneaux, vaches
  const q = paint(128, 128, g => { const l = g.createLinearGradient(0, 0, 128, 128); l.addColorStop(0, '#6fb2d6'); l.addColorStop(0.5, '#9a86c9'); l.addColorStop(1, '#d98fa8'); g.fillStyle = l; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#fffaf0'; g.lineWidth = 9; g.strokeRect(5, 5, 118, 118); g.fillStyle = '#fffaf0'; g.font = '700 92px "Barlow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 64, 70); });
  const boxes = pool(box(2.3, 2.3, 2.3), plain({ map: q, transparent: true, opacity: 0.94, color: bright(1.5) }), C.boxes.length);
  const barrels = pool(merge([[new THREE.LatheGeometry([[0.98, 0], [1.1, 0.45], [1.2, 0.95], [1.2, 1.55], [1.1, 2.05], [0.98, 2.5]].map(p => new THREE.Vector2(...p)), 32), '#8a5a30', 0, 0], ...[[0.32, 1.09], [0.85, 1.2], [1.65, 1.2], [2.18, 1.09]].map(([y, r]) => [tube(r, r, 0.15, 32), '#4b4f54', 0, y]), [tube(0.96, 0.96, 0.06, 32), '#b98a55', 0, 2.48]]), solid, C.barrels.length);
  // Pièges qui bougent : meules ou boules de neige, pierres et leur ombre, plaques glissantes
  const W = C.winter, rolls = pool(merge(W ? [[new THREE.IcosahedronGeometry(1.75, 5), '#f3f8fd'], ...[0, 1, 2, 3, 4, 5, 6].map(i => [ball(0.5), ['#dfeaf4', '#ffffff'][i % 2], Math.sin(i * 2.4) * 1.45, Math.cos(i * 1.7) * 1.4, Math.sin(i * 1.1 + 1) * 1.3])] : [[tube(1.75, 1.75, 1.15, 30), '#c88a3c', 0, 0, 0, 0, 0, HP], [tube(1.62, 1.62, 1.2, 30), '#eec25a', 0, 0, 0, 0, 0, HP], [tube(1.1, 1.1, 1.23, 26), '#b8752e', 0, 0, 0, 0, 0, HP], [tube(0.98, 0.98, 1.26, 26), '#eec25a', 0, 0, 0, 0, 0, HP], ...[0, 1, 2].map(i => [box(1.28, 0.24, 0.5), '#a4642a', 0, Math.sin(i * TAU / 3) * 0.55, Math.cos(i * TAU / 3) * 0.55, -i * TAU / 3])]), solid, 8);
  const rocks = pool(boulder(7, 8.4, 0.95).scale(1.75, 1.75, 1.75), earth({ scale: 0.5, all: 1, rocky: 1, stone: W ? '#9aa2ad' : '#a39583' }), 8), herd = pool(merge(cowParts()), prop, 12);
  const shades = pool(new THREE.PlaneGeometry(5.4, 5.4).rotateX(-HP), plain({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, map: paint(128, 128, g => { const l = g.createRadialGradient(64, 64, 4, 64, 64, 46); l.addColorStop(0, 'rgba(16,12,16,.8)'); l.addColorStop(1, 'rgba(16,12,16,.35)'); g.fillStyle = l; g.beginPath(); g.arc(64, 64, 48, 0, TAU); g.fill(); g.lineWidth = 9; g.strokeStyle = '#ff5533'; g.beginPath(); g.arc(64, 64, 55, 0, TAU); g.stroke(); }) }), 20);
  { const m = cine(new THREE.MeshStandardMaterial({ roughness: W ? 0.06 : 0.16, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, map: paint(256, 384, (g, w, h) => { const blob = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU, r = 1 + Math.sin(t * 3 + a) * 0.06 + Math.sin(t * 5 + b) * 0.05; g.lineTo(x + Math.cos(t) * a * r, y + Math.sin(t) * b * r); } g.fill(); }; blob(128, 192, 112, 172, W ? '#9fd0ea' : '#4a3423'); blob(128, 192, 98, 156, W ? '#c4e6f6' : '#5e432d'); g.lineCap = 'round'; g.lineWidth = 7; g.strokeStyle = W ? '#ffffffd0' : '#8a6a4880'; for (const [x, y, d] of [[78, 110, 70], [150, 90, 50], [110, 210, 90], [170, 250, 44], [84, 290, 50]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + d * 0.6, y - d * 0.5); g.stroke(); } }) }), { key: 'slick' }), g0 = new THREE.PlaneGeometry(6.6, 10.4).rotateX(-HP); flat(C.slicks, g0, m, 0.12); }
  const cows = C.cows.map(() => { const m = new THREE.Mesh(merge(cowParts()), prop); m.receiveShadow = m.castShadow = true; m.layers.set(1); m.layers.enable(3); scene.add(m); return m; });
  // Objets lancés
  const bananas = pool(merge([[new THREE.TorusGeometry(0.75, 0.27, 8, 12, 2.5), '#f0c437', 0, 0.25, 0, 0, 0, 0.32], [ball(0.17), '#5f4520', 0.72, 0.5], [ball(0.17), '#5f4520', -0.78, 0.46]]), solid, 40);
  const beers = pool(merge([[tube(3, 3, 0.08, 26), mots('#d8394f', '#e0a336'), 0, 0.06], [tube(2, 2, 0.08, 20), mots('#ee6273', '#ecb84e'), 0.9, 0.08, 1.5], [tube(1.5, 1.5, 0.08, 18), mots('#d8394f', '#e0a336'), -1.9, 0.07, -1.4], ...[[0.4, 0.3], [-1, 0.9], [1.4, -0.8], [-0.5, -1.5], [1.1, 1.9]].map(([x, z]) => [ball(0.42), '#fff8ea', x, 0.12, z, 0, 0, 0, 1, 0.35, 1])]), solid, 16);
  // Un bouchon de champagne et un verre de fendant volant
  const missiles = pool(merge(!SOIR ? [[ball(0.95), '#7a3f22', 0, 0, 0, 0, 0, 0, 1, 0.85, 1], [ball(0.6), '#d9b68a', 0, -0.1, -0.5], [new THREE.ConeGeometry(0.2, 0.5, 8), '#4f2714', 0, 0, 1.05, HP]] : [[tube(0.5, 0.62, 1.1, 14), '#c9a06a', 0, 0, -0.1, HP], [tube(0.72, 0.72, 0.5, 14), '#b98d56', 0, 0, 0.6, HP], [ball(0.7), '#c9a06a', 0, 0, 0.8, 0, 0, 0, 1, 1, 0.6], [tube(0.64, 0.64, 0.14, 14), '#e2b64e', 0, 0, 0.1, HP]]), solid, 12);
  const bombs = pool(!SOIR ? merge([[ball(1.15), '#e23b2e', 0, 0, 0, 0, 0, 0, 1, 0.86, 1], [tube(0.08, 0.1, 0.4, 6), '#4f8a3a', 0, 1.1], ...[0, 1, 2, 3, 4].map(i => [box(0.24, 0.07, 0.8), '#4f8a3a', Math.sin(i * 1.257) * 0.4, 1, Math.cos(i * 1.257) * 0.4, 0, i * 1.257])]) : merge(DRINK.fendant().map(p => { const z = [...p]; z[3] = (z[3] || 0) - 1.1; return z; })).scale(1.5, 1.5, 1.5), solid, 12);

  // [9] PARTICULES : poussière, neige, flammes, étincelles, confettis. La poussière est éclairée par le soleil et rougeoie à contre-jour.
  const MAX = 1500, pg = new THREE.BufferGeometry(), pos = new Float32Array(MAX * 3), colr = new Float32Array(MAX * 4), size = new Float32Array(MAX), fx = new Float32Array(MAX * 2), parts = Array.from({ length: MAX }, () => ({ t: 0 }));
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('tint', new THREE.BufferAttribute(colr, 4)); pg.setAttribute('size', new THREE.BufferAttribute(size, 1)); pg.setAttribute('fx', new THREE.BufferAttribute(fx, 2));
  const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, px: { value: 500 } }, vertexShader: 'attribute vec4 tint; attribute float size; attribute vec2 fx; uniform float px; uniform vec3 uSun, uSunC, uSkyM, uSkyZ; varying vec4 c; varying vec2 k; void main(){ vec4 v = modelViewMatrix * vec4(position, 1.); float s = pow(max(dot(normalize(position - cameraPosition), uSun), 0.), 4.); c = vec4(tint.rgb * mix(uSkyM * .5 + uSkyZ * .4 + uSunC * (.10 + s * .24), vec3(1. + fx.y * 2.6), step(.01, fx.y)), tint.a * smoothstep(1.2, 4., -v.z)); k = fx; gl_Position = projectionMatrix * v; gl_PointSize = min(420., size * px / max(1., -v.z)); }', fragmentShader: 'uniform sampler2D uNoise; varying vec4 c; varying vec2 k; void main(){ vec2 p = gl_PointCoord - .5; float d = length(p) * 2., a; if (k.y > .01) a = smoothstep(1., .35, d); else { float n = cos(k.x), m = sin(k.x); a = smoothstep(1., .05, d + (texture2D(uNoise, mat2(n, m, -m, n) * p * .42 + k.x * .37).r - .5) * 1.5) * .8 * smoothstep(1., .6, d); } a *= c.a; if (a < .008) discard; gl_FragColor = vec4(c.rgb, a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const cloud = new THREE.Points(pg, pm); cloud.frustumCulled = false; cloud.renderOrder = 5; cloud.layers.set(1); scene.add(cloud);
  let head = 0; const tone = {};
  const puff = (x, y, z, { c = '#d8d2c6', n = 1, v = 1, up = 1, s = 1, life = 0.6, a = 0.7, g = 0, grow = 1.5, vx = 0, vy = 0, vz = 0, e = 0 } = {}) => { const k = (tone[c] ||= new THREE.Color(c)); for (let i = 0; i < n; i++) { const p = parts[head]; head = (head + 1) % MAX; Object.assign(p, { t: life * (0.7 + Math.random() * 0.6), x, y, z, vx: vx + (Math.random() - 0.5) * v * 2, vy: vy + Math.random() * up, vz: vz + (Math.random() - 0.5) * v * 2, s: s * (0.7 + Math.random() * 0.6), r: k.r, gr: k.g, b: k.b, a, g, grow, e, q: Math.random() * 6.28 }); p.life = p.t; } }; // e : lumière propre (feu, étincelles)
  const flow = dt => { let n = 0; for (const p of parts) { if (p.t <= 0) continue; p.t -= dt; if (p.t <= 0) continue; p.vy -= p.g * dt; if (!p.g && !p.e) { const f = Math.exp(-1.6 * dt); p.vx *= f; p.vz *= f; p.vy = p.vy * f + 0.5 * dt; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.s += p.grow * dt; pos[n * 3] = p.x; pos[n * 3 + 1] = p.y; pos[n * 3 + 2] = p.z; colr[n * 4] = p.r; colr[n * 4 + 1] = p.gr; colr[n * 4 + 2] = p.b; colr[n * 4 + 3] = p.a * Math.min(1, p.t / p.life * 1.6) * (p.e ? 1 : Math.min(1, (p.life - p.t) * 9)); fx[n * 2] = p.q; fx[n * 2 + 1] = p.e; size[n++] = p.s; } pg.setDrawRange(0, n); for (const k of ['position', 'tint', 'size', 'fx']) pg.attributes[k].needsUpdate = true; };
  const blobT = paint(128, 128, g => { const l = g.createRadialGradient(64, 64, 8, 64, 64, 62); l.addColorStop(0, 'rgba(20,18,24,.62)'); l.addColorStop(0.6, 'rgba(20,18,24,.42)'); l.addColorStop(1, 'rgba(20,18,24,0)'); g.fillStyle = l; g.fillRect(0, 0, 128, 128); });
  // [4] Ombre de contact sous chaque véhicule : il colle à la route
  const blobM = new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), blobG = new THREE.PlaneGeometry(5, 7.4).rotateX(-HP), blobs = pool(blobG, blobM, 24), bubbleM = new THREE.MeshStandardMaterial({ color: '#8fd0ea', transparent: true, opacity: 0.3, roughness: 0.05, depthWrite: false }), bubbleG = ball(3.1);

  // Positions du décor calculées une fois par image, pas une fois par joueur
  // Le tracé en rouge, visible seulement pendant la vue d'ensemble avant le départ
  const trail = (() => { const pos = [], idx = [], n = Math.round(C.L / 5), q = {}; for (let i = 0; i <= n; i++) { for (const x of [-9, 9]) { C.pos(i / n * C.L, x, 3, q); pos.push(q.x, q.y, q.z); } if (i < n) { const b = i * 2; idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#e8402f', side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthTest: false, fog: false })); m.renderOrder = 5; m.visible = false; scene.add(m); return m; })();
  scene.updateMatrixWorld(true); scene.traverse(o => { if (o.isInstancedMesh || (o.isMesh && !o.parent?.parent)) o.matrixAutoUpdate = o.matrixAutoUpdate && !o.isInstancedMesh; }); scene.matrixWorldAutoUpdate = false;
  const cam = new THREE.PerspectiveCamera(60, 16 / 9, 0.5, 2600); cam.layers.enable(1);
  // Une première image cachée : les matières et les ombres sont prêtes avant le départ, donc pas d'à-coup
  { const p = C.pos(-20, 0, 6); cam.position.set(p.x, p.y, p.z); const o = C.pos(20, 0, 3); cam.lookAt(o.x, o.y, o.z); cam.updateMatrixWorld(); renderer.setSize(320, 180, false); renderer.setViewport(0, 0, 320, 180); renderer.setScissor(0, 0, 320, 180); for (const m of [boxes, barrels, rolls, rocks, herd, shades, bananas, beers, missiles, bombs, blobs, ...wheels]) m.count = 1; const all = [], pose = buildRide({ ride: 3, wheels: 2, rideC: 1 }, paint3), lamp = beam(); pose.g.position.set(o.x, o.y - 3, o.z); pose.g.add(lamp); pose.g.traverse(q => { if (q.isMesh) { q.receiveShadow = q.castShadow = true; q.layers.enable(3); } }); scene.add(pose.g); pose.g.updateMatrixWorld(true); puff(o.x, o.y, o.z, { n: 3 }); flow(0.001); world.follow(o.x, o.y, o.z); scene.traverse(q => { if (q.frustumCulled && q.isMesh) { q.frustumCulled = false; all.push(q); } }); yield; if (film) { renderer.setRenderTarget(film.rt); yield renderer.compileAsync(scene, cam); } film ? film.shot(scene, cam, {}, [0, 0, 320, 180]) : renderer.render(scene, cam); yield; world.cull(cam.position); world.mirror(cam, true); yield; film ? film.shot(scene, cam, {}, [0, 0, 320, 180]) : renderer.render(scene, cam); all.forEach(q => { q.frustumCulled = true; }); scene.remove(pose.g); pose.dispose(); parts.forEach(p => { p.t = 0; }); }
  return { map: C.map, trail, canvas, renderer, film, paint3, wheels, world, scene, cam, lay, solid, boxes, barrels, cows, herd, rolls, rocks, shades, bananas, beers, missiles, bombs, blobs, puff, flow, pm, parts, bubbleM, bubbleG, P };
}

function nameTag(text, color = '#ffd25e') {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 384; c.height = 80;
  g.font = '800 44px "Barlow", sans-serif'; const w = Math.min(376, g.measureText(text).width + 52); g.fillStyle = color; g.strokeStyle = 'rgba(20,18,38,.9)'; g.lineWidth = 7; g.beginPath(); g.roundRect((384 - w) / 2 + 4, 10, w - 8, 58, 29); g.stroke(); g.fill(); g.fillStyle = '#14121f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 192, 41, 350);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: new THREE.Color(1.5, 1.5, 1.5), transparent: true, depthWrite: false, fog: false })); s.scale.set(6.4, 1.33, 1); s.layers.set(1); return s;
}

// Plan du circuit, dessiné une fois puis réutilisé dans chaque vue
let plan = null;
const fit = w => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < C.N; i += 5) { x0 = Math.min(x0, C.X[i]); x1 = Math.max(x1, C.X[i]); z0 = Math.min(z0, C.Z[i]); z1 = Math.max(z1, C.Z[i]); } const k = (w - 28) / (x1 - x0); return { k, h: Math.ceil((z1 - z0) * k + 28), X: x => (x - x0) * k + 14, Z: z => (z - z0) * k + 14 }; };
function map(w = 260) {
  if (plan) return plan;
  const f = fit(w), c = document.createElement('canvas'); c.width = w; c.height = f.h; const g = c.getContext('2d');
  const trace = (width, color) => { g.lineWidth = width; g.strokeStyle = color; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= C.N; i += 6) { const j = i % C.N; i ? g.lineTo(f.X(C.X[j]), f.Z(C.Z[j])) : g.moveTo(f.X(C.X[j]), f.Z(C.Z[j])); } g.closePath(); g.stroke(); };
  trace(13, 'rgba(28,37,40,.75)'); trace(6.5, '#f1efe8'); g.fillStyle = '#c2503f'; g.fillRect(f.X(C.X[0]) - 2, f.Z(C.Z[0]) - 8, 4, 16);
  return (plan = { ...f, w, img: c });
}
function drawMap(cv, race, racers, colorOf, me) {
  const m = map(); if (cv.width !== m.w) { cv.width = m.w; cv.height = m.h; }
  const g = cv.getContext('2d'), P = {}; g.clearRect(0, 0, m.w, m.h); g.drawImage(m.img, 0, 0);
  for (const k of [...race.karts].sort((a, b) => (a.i === me) - (b.i === me) || !a.bot - !b.bot)) { C.pos(k.s, k.x, 0, P); g.beginPath(); g.arc(m.X(P.x), m.Z(P.z), k.i === me ? 9.5 : k.bot ? 5 : 7.5, 0, TAU); g.fillStyle = colorOf(k); g.fill(); g.lineWidth = k.i === me ? 3.5 : 2; g.strokeStyle = k.i === me ? '#fff' : '#1c2528'; g.stroke(); }
}

// ---------- Une course ----------
// racers : [{ id, name, look, bot, level }]. on.dash(liste) : à envoyer aux manettes ; on.end(classement) ; on.sound(événement)
export function openRace(root, { racers, items, on, map: circuitNo = 0 }) {
  window.circuit(circuitNo);
  const race = K.make(racers, { map: circuitNo }), L = C.L, people = race.karts.filter(k => !k.bot).slice(0, 4), views = (people.length ? people : [null]).map((k, i) => ({ k, i })), n = views.length;
  root.innerHTML = `<div class="race3d n${n}"><div class="cells">${views.map((v, i) => `<section style="--dot:${DOTS[i]}">${v.k ? `<header><b></b><span></span></header><div class="slot"><i></i></div><strong>${esc(racers[v.k.i].name)}</strong><em class="drift"></em><u class="style"></u>` : ''}<canvas></canvas><p></p></section>`).join('')}</div>${n === 1 ? '<ol class="order"></ol>' : ''}<h1 class="call"></h1><div class="title"><h1>${esc(C.name)}</h1><p>📺 Joue sur la TV, ${C.LAPS} tours de ${(L / 1000).toFixed(1).replace('.', ',')} km</p></div></div>`;
  const wrap = root.firstElementChild, cells = [...wrap.querySelectorAll('section')], call = wrap.querySelector('.call'), order = wrap.querySelector('.order');
  const colorOf = k => { const v = views.find(o => o.k === k); return v ? DOTS[v.i] : '#d5dade'; };
  const S = preload(circuitNo); S?.world.wear(); let raf = 0, stopped = false, before = performance.now(), acc = 0, clock = 0, sent = new Map(), sendAt = 0, hudAt = 0, count = null, ended = false;
  if (S) { wrap.prepend(S.canvas); S.canvas.className = 'view'; } else wrap.classList.add('flat');

  const rigs = !S ? [] : race.karts.map(k => {
    const ride = buildRide(racers[k.i].look, S.paint3), G = new THREE.Group(), blob = new THREE.Object3D(), tag = nameTag(racers[k.i].name, colorOf(k)), bubble = new THREE.Mesh(S.bubbleG, S.bubbleM);
    ride.g.rotation.order = 'YXZ'; ride.g.scale.setScalar(1.1); bubble.position.y = 2.6; tag.position.y = 7.6; blob.position.y = 0.12; bubble.visible = false; G.rotation.order = 'YXZ';
    G.add(ride.g, bubble, tag, blob); S.scene.add(G);
    ride.g.traverse(o => { if (o.isMesh) { o.receiveShadow = o.castShadow = !o.userData.verre; o.layers.set(1); o.layers.enable(3); } }); // [6] ombre portée mobile
    const lamps = ride.lamps.map(([x, y, z]) => { const b = beam(); b.position.set(x, y, z); b.rotation.x = 0.05; ride.tilt.add(b); return b; }); // [10] phares
    bubble.layers.set(1); return { ride, G, blob, lamps, dust: 0, tag, bubble, yaw: 0, lean: 0, pitch: 0, roll: 0 };
  });
  views.forEach(v => { v.x = 0; v.look = 0; v.fov = 0; v.shake = 0; v.dist = 10; v.pos = new THREE.Vector3(); });

  // État affiché : entre deux pas de calcul, pour un mouvement parfaitement continu
  const fell = new Set(), sky = (o, t) => (t < o.land ? 26 * ((o.land - t) / K.FALL) ** 2 : 0); // ce que jettent les spectateurs arrive d'en haut
  const drops = [], P = {}, Q = {}, mid = (k, a, f) => lerp(k.p[f], k[f], a), v1 = new THREE.Vector3(), m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), eu = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
  const spotAt = (mesh, i, s, x, y, ry = 0, rx = 0) => { C.pos(s, x, y, Q); mesh.setMatrixAt(i, m4.compose(v1.set(Q.x, Q.y, Q.z), qt.setFromEuler(eu.set(-Q.slope + rx, Q.a + ry, 0, 'YXZ')), one)); };
  function draw(a, dt) {
    const t = race.t + (a - 1) * K.DT;
    race.karts.forEach(k => {
      const r = rigs[k.i], s = mid(k, a, 's'), x = mid(k, a, 'x'), psi = mid(k, a, 'psi'), h = mid(k, a, 'h'), e = ease(12, dt);
      C.pos(s, x, h, P); r.G.position.set(P.x, P.y, P.z); r.G.rotation.set(-P.slope, P.a, 0); r.w = { s, x, psi, h, px: P.x, py: P.y, pz: P.z, a: P.a };
      const slide = k.spin ? 0 : k.st * (k.slide ? 0.34 + k.charge * 0.13 : 0.14);
      r.yaw = lerp(r.yaw, -psi - slide, e); r.lean = lerp(r.lean, -k.st * r.ride.lean * 1.3 * Math.min(1, k.v / 20), e); r.pitch = lerp(r.pitch, h > 0 ? clamp(-k.vh * 0.03, -0.35, 0.35) : 0, ease(7, dt));
      r.ride.g.rotation.set(r.pitch, r.yaw + (k.spin ? (1 - k.spin / k.calm) * TAU * 2 : 0), 0); r.ride.tilt.rotation.z = r.lean; r.ride.tilt.position.y = h > 0 ? 0 : Math.sin(clock * 31 + k.i) * 0.025 * Math.min(1, k.v / 20);
      r.roll += k.v * dt; r.ride.wheels.forEach(w => { w.roll.rotation.x = r.roll / w.r; if (w.front) w.w.rotation.y = -k.st * 0.38; });
      r.blob.position.y = 0.12 - h; r.blob.rotation.y = r.yaw; r.blob.scale.setScalar(1 + h * 0.06); r.bubble.visible = k.star > 0 && (k.star > 1.2 || Math.sin(clock * 26) > 0); if (r.bubble.visible) { S.bubbleM.color.setHSL((clock * 1.4) % 1, 0.9, 0.6); r.bubble.scale.setScalar(1 + Math.sin(clock * 12) * 0.04); }
      // Effets
      r.dust = Math.max(0, r.dust - dt * 0.7); const dark = P.y > 0 && C.place(s) === 'tunnel' ? 1 : 0; r.shine = lerp(r.shine || 0, 0.045 + dark * 0.30 + Math.min(1, r.dust) * 0.22, ease(5, dt)); r.lamps.forEach(b => { b.material.uniforms.uK.value = r.shine; b.visible = r.shine > 0.06; });
      const sin = Math.sin(P.a + r.yaw), cos = Math.cos(P.a + r.yaw), rear = (side, back, y, o) => S.puff(P.x - sin * back + cos * side, P.y + y, P.z - cos * back - sin * side, o), chance = f => Math.random() < f * dt;
      if (k.boost > 0 && race.t > 0) for (const e of [-0.6, 0.6]) { if (chance(70)) rear(e, 3, 1.1, { c: '#ff8a2a', e: 1.4, s: 1.1, life: 0.22, v: 1, up: 1, a: 0.95, grow: -2 }); if (chance(40)) rear(e, 3.3, 1.1, { c: '#ffdf90', e: 2, s: 0.7, life: 0.16, v: 0.5, a: 1, grow: -1 }); }
      if (k.star && chance(60)) rear((Math.random() - 0.5) * 4, Math.random() * 3 - 1, 0.6 + Math.random() * 3, { c: ['#ffe08a', '#ff9ad0', '#9fe0ff', '#b8ffb0'][Math.random() * 4 | 0], e: 0.8, s: 0.6, life: 0.5, v: 1.5, up: 2, a: 1, grow: -0.4 });
      if (k.magnet && chance(60)) for (const e of [-1.2, 1.2]) rear(e, 3, 1.2, { c: '#6fc0ff', e: 1, s: 0.9, life: 0.3, v: 0.6, up: 0.5, a: 0.9, grow: -1.5 });
      if (k.slow && chance(30)) rear((Math.random() - 0.5) * 3, 0, 3.4, { c: '#b48ae0', e: 0.3, s: 0.8, life: 0.7, v: 0.8, up: 0.4, a: 0.7, g: 5, grow: 0.3 });
      const snow = C.winter || C.place(s) === 'col', off = Math.abs(x) > C.HALF;
      // [9] La poussière monte derrière les roues, traîne dans l'air et se dissipe : beaucoup hors de la route et en virage, à peine en ligne droite
      if (!h && k.v > 12 && (off || snow) && chance(off ? 46 : 26)) { rear((Math.random() - 0.5) * 3, 2.6, 0.4, { c: snow ? '#f4f7ff' : '#b99a68', s: 1.5, life: off ? 1.5 : 0.8, v: 1.5, up: 1.9, a: 0.42, grow: 3.6 }); r.dust = Math.min(1.5, r.dust + 0.12); }
      if (!h && !off && k.v > 15 && chance(4 + Math.abs(k.st) * 16)) { rear((Math.random() < 0.5 ? -1 : 1) * 1.5, 2.3, 0.25, { c: snow ? '#eef3ff' : '#c4ac84', s: 0.8, life: 1, v: 0.7, up: 0.8, a: 0.16 + Math.abs(k.st) * 0.10, grow: 2.6 }); r.dust = Math.min(1, r.dust + 0.03); }
      if (k.slick && !h) for (const e of [-1.5, 1.5]) if (chance(40)) rear(e, 2, 0.3, { c: C.winter ? '#dff2fb' : '#5e432d', s: 0.7, life: 0.5, v: 2.6, up: 4, a: 0.9, g: 12, grow: 0.4 });
      if (k.slide && !h) for (const e of [-1.5, 1.5]) if (chance(30)) { rear(e, 2.1, 0.3, { c: snow ? '#f4f7ff' : '#d8cbb4', s: 1.1, life: 1.2, v: 1.2, up: 1.2, a: 0.36, grow: 3.4 }); r.dust = Math.min(1.5, r.dust + 0.06); }
      if ((k.slide || k.charge > 0.5) && !h) for (const e of [-1.5, 1.5]) { const c = k.charge >= 2 ? '#c05cff' : k.charge >= 1 ? '#ff9d2e' : '#4fc3ff'; if (chance(95)) rear(e, 2.2, 0.25, { c, e: 2.2, s: 0.5 + k.charge * 0.16, life: 0.34, v: 4.2, up: 5, a: 1, g: 13, grow: 0 }); if (chance(50)) rear(e, 2, 0.35, { c, e: 1.4, s: 1.3 + k.charge * 0.4, life: 0.13, v: 0.3, up: 0.2, a: 0.75, grow: -2 }); } // étincelles bleues, puis orange, puis violettes
      if (k.spin && chance(30)) rear(0, 0, 0.4, { c: '#dcd6ca', s: 1.4, life: 0.5, v: 2.5, up: 1, a: 0.5, grow: 3 });
    });
    C.boxes.forEach((o, i) => { const on = race.boxes[i] <= race.t, k = on ? Math.min(1, (race.t - race.boxes[i]) * 4) : 0; C.pos(o.s, o.x, 1.9 + Math.sin(clock * 2.2 + i) * 0.18, Q); S.boxes.setMatrixAt(i, m4.compose(v1.set(Q.x, Q.y, Q.z), qt.setFromEuler(eu.set(0.5, clock * 1.3 + i, 0.35, 'YXZ')), new THREE.Vector3(k, k, k))); }); S.boxes.count = C.boxes.length; S.boxes.instanceMatrix.needsUpdate = true;
    let nb = 0; C.barrels.forEach((o, i) => { if (race.barrels[i] <= race.t) spotAt(S.barrels, nb++, o.s, o.x, 0, i); }); S.barrels.count = nb; S.barrels.instanceMatrix.needsUpdate = true;
    S.cows.forEach((m, i) => { const o = C.cows[i], x = C.cowX(o, t), dir = Math.sign(C.cowX(o, t + 0.05) - x); S.lay(m, o.s, x, Math.abs(Math.sin(t * 13 + i)) * 0.42); m.rotation.y += -dir * HP; m.rotation.x += Math.sin(t * 13 + i) * 0.13; if (Math.random() < 0.25) { C.pos(o.s, x - dir * 1.8, 0.3, Q); S.puff(Q.x, Q.y, Q.z, { c: '#cbb48e', s: 1.1, life: 0.5, v: 1, up: 1.2, a: 0.5, grow: 2 }); } });
    let nr = 0; C.rolls.forEach(o => { for (const n of [0, 1]) { const w = C.rollAt(o, t, n); if (!w) continue; spotAt(S.rolls, nr++, w.s, w.x, 1.72, n ? 0.55 : -0.55, -(o.s + o.len - w.s) / 1.75); if (Math.random() < 0.5) { C.pos(w.s + 1.4, w.x, 0.3, Q); S.puff(Q.x, Q.y, Q.z, { c: C.winter ? '#ffffff' : '#cbb48e', s: 1.1, life: 0.6, v: 1.4, up: 2, a: 0.5, grow: 2.6 }); } } }); S.rolls.count = nr; S.rolls.instanceMatrix.needsUpdate = true;
    let nk = 0, ns = 0; C.rocks.forEach((o, i) => { const w = C.rockAt(o, t); if (!w) { drops[i] = 0; return; } const f = w.fall; if (!w.down) { C.pos(w.s, w.x, 0.14, Q); S.shades.setMatrixAt(ns++, m4.compose(v1.set(Q.x, Q.y, Q.z), qt.setFromEuler(eu.set(-Q.slope, Q.a, 0, 'YXZ')), new THREE.Vector3().setScalar((0.55 + 0.45 * f) * (1 + Math.sin(clock * 20) * 0.05)))); } if (f > 0.35) spotAt(S.rocks, nk++, w.s, w.x, 1.35 + 42 * (1 - f) ** 2 * (w.down ? 0 : 1) - w.end * 3.4, w.id, w.down ? w.id : f * 5); if (w.down && drops[i] !== w.id) { drops[i] = w.id; C.pos(w.s, w.x, 0.6, Q); S.puff(Q.x, Q.y, Q.z, { c: C.winter ? '#f2f7fc' : '#b3a898', n: 22, s: 1.5, life: 0.7, v: 7, up: 5, a: 0.7, g: 6, grow: 3 }); if (t > 0 && race.karts.some(k => !k.bot && Math.abs(K.gap(w.s, k.s)) < 60)) on.sound({ type: 'rock' }); } }); // Les vaches lâchées par les spectateurs : elles tombent, broutent, puis s'en vont
    let nh = 0; race.herd.forEach(o => { const w = race.cowAt(o, t), f = clamp(1 - (o.land - t) / K.FALL, 0, 1); if (w.gone || nh >= 12) return; if (!w.down) { C.pos(w.s, w.x, 0.14, Q); S.shades.setMatrixAt(ns++, m4.compose(v1.set(Q.x, Q.y, Q.z), qt.setFromEuler(eu.set(-Q.slope, Q.a, 0, 'YXZ')), new THREE.Vector3().setScalar((0.6 + 0.5 * f) * (1 + Math.sin(clock * 20) * 0.05)))); }
      spotAt(S.herd, nh++, w.s, w.x, w.up + (w.walk ? Math.abs(Math.sin(t * 11)) * 0.4 : 0), w.walk ? -o.side * HP : o.id * 1.3, w.down ? (w.walk ? Math.sin(t * 11) * 0.1 : 0) : (1 - f) * 2.2);
      if (w.down && !fell.has(o.id)) { fell.add(o.id); C.pos(w.s, w.x, 0.5, Q); S.puff(Q.x, Q.y, Q.z, { c: C.winter ? '#f2f7fc' : '#cbb48e', n: 26, s: 1.6, life: 0.8, v: 8, up: 5, a: 0.7, g: 6, grow: 3 }); if (race.karts.some(k => !k.bot && Math.abs(K.gap(w.s, k.s)) < 80)) on.sound({ type: 'moo' }); } }); S.herd.count = nh; S.herd.instanceMatrix.needsUpdate = true;
    S.rocks.count = nk; S.shades.count = ns; S.rocks.instanceMatrix.needsUpdate = S.shades.instanceMatrix.needsUpdate = true;
    const fill = (mesh, list, f) => { list.slice(0, mesh.instanceMatrix.count).forEach((o, i) => f(o, i)); mesh.count = Math.min(list.length, mesh.instanceMatrix.count); mesh.instanceMatrix.needsUpdate = true; };
    fill(S.bananas, race.bananas, (o, i) => spotAt(S.bananas, i, o.s, o.x, 0.15 + sky(o, t), o.id + sky(o, t) * 0.4));
    fill(S.beers, race.beers, (o, i) => spotAt(S.beers, i, o.s, o.x, 0.02 + sky(o, t), o.id));
    fill(S.missiles, race.missiles, (o, i) => { spotAt(S.missiles, i, o.s, o.x, 1.2); if (Math.random() < 0.7) { C.pos(o.s - 1.6, o.x, 1.2, Q); S.puff(Q.x, Q.y, Q.z, { c: '#e9e4d8', s: 0.8, life: 0.4, v: 0.4, up: 0.4, a: 0.6 }); } });
    fill(S.bombs, race.bombs, (o, i) => spotAt(S.bombs, i, o.s, o.x, o.h || 0, 0, race.t * 6));
    // Quand un pilote roule dans la poussière d'un autre, ses phares y dessinent leurs faisceaux
    for (const k of race.karts) for (const o of race.karts) if (o !== k && rigs[o.i].dust > 0.3) { const g = K.gap(o.s, k.s); if (g > 0 && g < 22) rigs[k.i].dust = Math.min(1.2, rigs[k.i].dust + dt * 2); }
    S.flow(dt); S.world.update(clock); S.scene.updateMatrixWorld();
  }

  // ----- Caméras -----
  const LOOP = 3.4, ta = new THREE.Vector3(), look = new THREE.Vector3();
  function aim(view, a, dt, w, h) {
    const { cam } = S, k = view.k ?? race.karts.find(o => o.rank === 1), r = rigs[k.i].w; cam.aspect = w / h; cam.up.set(0, 1, 0);
    if (k.done !== null) { const o = clock * 0.5 + view.i, y = r.py + 4.4; cam.position.set(r.px + Math.sin(o) * 11, y, r.pz + Math.cos(o) * 11); look.set(r.px, r.py + 2.4, r.pz); view.fov = 55; view.speed = 0; }
    else {
      // La caméra roule sur le circuit, juste derrière : elle ne traverse jamais un mur ni une montagne.
      const back = 11.6 + (k.boost ? 1.6 : 0) + k.v * 0.028; view.dist = lerp(view.dist, back, ease(4, dt)); view.x = lerp(view.x, r.x * 0.9, ease(9, dt)); view.look = lerp(view.look, r.psi, ease(8, dt)); view.shake = Math.max(0, view.shake - dt * 1.8);
      C.pos(r.s - view.dist, clamp(view.x - view.look * 2.6, -11, 11), 0, P); C.pos(r.s + 11, view.x + view.look * 9, 0, Q); const own = r.py - r.h, sh = view.shake * view.shake * 0.7;
      cam.position.set(P.x + (Math.random() - 0.5) * sh, lerp(P.y, own, 0.35) + 6.9 + r.h * 0.55 + (Math.random() - 0.5) * sh, P.z); look.set(Q.x, lerp(Q.y, own, 0.4) + 1.9 + r.h * 0.5, Q.z);
      // [11] VITESSE : le champ s'élargit, la caméra vibre et se penche un peu dans les virages
      const speed = view.speed = clamp(k.v / 36, 0, 1.5), base = [56, 64, 72, 59][n - 1]; view.fov = lerp(view.fov || base, base + speed * speed * 6 + (k.boost ? 9 : 0), ease(4, dt)); view.roll = lerp(view.roll || 0, k.st * 0.028 * Math.min(1, speed), ease(4, dt)); cam.up.set(Math.cos(r.a) * -view.roll, 1, Math.sin(r.a) * view.roll);
      const rough = (Math.abs(r.x) > C.HALF && !r.h ? 0.075 : 0) + Math.max(0, speed - 0.6) ** 2 * 0.06 + (k.boost ? 0.03 : 0); cam.position.y += (Math.sin(clock * 47) + Math.sin(clock * 31.7 + 1)) * 0.5 * rough; cam.position.x += Math.sin(clock * 39.3 + 2) * 0.5 * rough;
    }
    cam.fov = view.fov; cam.lookAt(look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); S.world.cull(cam.position, (n > 2 ? 0.7 : 1) * (quality > 2 ? 0.7 : 1));
    const c = Math.cos(r.a), s = Math.sin(r.a); U.uHeadP.value.set(r.px + s * 2.4, r.py + 1.5, r.pz + c * 2.4); U.uHeadD.value.set(s, -0.10 - Math.tan(P.slope || 0) * -1, c).normalize(); U.uHeadC.value.set(1, 0.78, 0.48).multiplyScalar(rigs[k.i].lamps.length ? 1.15 : 0.35);
    S.world.follow(r.px + s * (n > 2 ? 4 : 9), r.py, r.pz + c * (n > 2 ? 4 : 9), n > 2); S.world.dome.position.set(cam.position.x, 0, cam.position.z); S.world.dome.updateMatrixWorld(); S.world.air.material.uniforms.uCam.value.copy(cam.position);
  }
  const grid = (i, W, H) => (n === 1 ? [0, 0, W, H] : n < 4 ? [Math.round(i * W / n), 0, Math.round((i + 1) * W / n) - Math.round(i * W / n), H] : [(i % 2) * Math.floor(W / 2), i < 2 ? Math.floor(H / 2) : 0, Math.floor(W / 2), Math.floor(H / 2)]);
  const pools = [S?.boxes, S?.barrels, S?.rolls, S?.rocks, S?.herd, S?.shades, S?.bananas, S?.beers, S?.missiles, S?.bombs];
  const spin = () => { const n = [0, 0, 0, 0, 0]; let b = 0; for (const m of pools) m.visible = m.count > 0; rigs.forEach(r => { if (!r.G.visible) return; if (b < 24) S.blobs.setMatrixAt(b++, r.blob.matrixWorld); const j = r.ride.style; for (const w of r.ride.wheels) if (n[j] < 48) S.wheels[j].setMatrixAt(n[j]++, w.roll.matrixWorld); }); S.wheels.forEach((m, j) => { m.count = n[j]; m.visible = n[j] > 0; m.instanceMatrix.needsUpdate = true; }); S.blobs.count = b; S.blobs.instanceMatrix.needsUpdate = true; };
  let sizeSig = '';
  const shoot = (cam, view, box, ratio, dt, o) => { if (S.film) return S.film.shot(S.scene, cam, view, box, { ratio, dt, quality, fine: n > 1 ? 0 : 2, ...o }); S.renderer.setRenderTarget(null); S.renderer.setViewport(...box); S.renderer.setScissor(...box); S.renderer.render(S.scene, cam); };
  function render(a, dt) {
    const { renderer, cam, scene } = S, W = wrap.clientWidth, H = wrap.clientHeight; if (!W || !H) return; renderer.info.autoReset = false; renderer.info.reset();
    const ratio = Math.min(devicePixelRatio || 1, Math.sqrt(1920 * 1080 / (W * H)), 2) * LEVELS[quality], sig = [W, H, ratio].join(); if (sig !== sizeSig) { sizeSig = sig; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); }
    S.trail.visible = race.t < -LOOP;
    if (race.t < -LOOP) { // le circuit entier vu du ciel, puis on descend sur la grille
      const u = clamp((race.t + K.INTRO) / (K.INTRO - LOOP), 0, 1), e = u * u * (3 - 2 * u), far = clamp(1.55 / (W / H), 1, 1.7);
      cam.position.copy(ta.set(lerp(170, -90, e), lerp(470, 420, e), lerp(500, 430, e)).multiplyScalar(far)); look.set(0, 20, 14); cam.fov = 50; cam.aspect = W / H; cam.lookAt(look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); S.world.cull(cam.position, 0.6);
      rigs.forEach(r => { r.tag.visible = false; }); spin(); S.pm.uniforms.px.value = H * ratio; S.world.air.visible = false; U.uHeadC.value.set(0, 0, 0); S.world.dome.position.set(cam.position.x, 0, cam.position.z); S.world.dome.updateMatrixWorld(); return shoot(cam, {}, [0, 0, W, H], ratio, dt, { still: true });
    }
    views.forEach(view => {
      const [x, y, w, h] = grid(view.i, W, H); aim(view, a, dt, w, h);
      rigs.forEach((r, i) => { const d = r.G.position.distanceTo(cam.position); r.tag.visible = race.karts[i] !== view.k && d > 12 && d < (n > 2 ? 75 : 110); const s = clamp(d / 36, 0.5, 2); r.tag.scale.set(6.4 * s, 1.33 * s, 1); if (r.tag.visible) r.tag.updateMatrixWorld(); const me = view.k ? rigs[view.k.i].w : null; r.G.visible = race.karts[i] === view.k || !me || d > 11 || r.w.s > me.s - 3 || (d > 5 && Math.abs(r.w.x - view.x) > 3.6); });
      S.pm.uniforms.px.value = S.world.air.material.uniforms.uPx.value = h * ratio / (2 * Math.tan(cam.fov * Math.PI / 360)); S.world.air.visible = quality < 4; spin();
      S.world.mirror(cam, quality < 4 && n < 3); shoot(cam, view, [x, y, w, h], ratio, dt, { speed: view.speed });
    });
    rigs.forEach(r => { r.G.visible = true; });
  }

  // ----- Informations à l'écran -----
  const NAMES = Object.fromEntries(Object.entries(items).map(([k, v]) => [k, v[0]])), ROLL = Object.values(NAMES);
  const nameOf = by => by?.name ?? racers[by]?.name;
  const set = (el, v) => { if (el && el.dataset.v !== String(v)) { el.dataset.v = v; return true; } };
  function hud() {
    views.forEach((v, i) => {
      const c = cells[i]; if (clock >= (v.nextMap || 0)) { v.nextMap = clock + (n > 2 ? 0.12 : 0.075); drawMap(c.querySelector('canvas'), race, racers, colorOf, v.k?.i); } if (!v.k) return;
      const k = v.k, [b, sp, slot, msg] = [c.querySelector('header b'), c.querySelector('header span'), c.querySelector('.slot'), c.querySelector('p')];
      if (set(b, k.rank)) { b.innerHTML = `${k.rank}<small>${k.rank === 1 ? 'er' : 'e'}</small>`; b.classList.remove('bump'); requestAnimationFrame(() => b.classList.add('bump')); }
      const lap = race.lap(k); if (set(sp, lap)) sp.textContent = lap === race.laps ? 'Dernier tour' : `Tour ${lap} / ${race.laps}`;
      const it = k.roll > 0 ? 'roll' + Math.floor(clock * 14) : k.item || ''; if (set(slot, it + (k.item === 'triple' ? k.count : ''))) { slot.firstChild.textContent = k.roll > 0 ? ROLL[Math.floor(clock * 14) % ROLL.length] : it ? NAMES[it] : ''; slot.dataset.n = k.item === 'triple' && k.count > 1 ? k.count : ''; slot.classList.toggle('full', !!k.item); }
      const by = nameOf(k.by), m = k.done !== null ? `Arrivé ${k.rank}${k.rank === 1 ? 'er' : 'e'} !` : k.away ? 'Téléphone déconnecté : un robot conduit' : k.spin ? (by ? `${by} t’a eu !` : 'Aïe !') : k.star ? 'INVINCIBLE !' : k.slow ? (by ? `Ralenti par ${by}` : 'Ralenti…') : race.t < k.news?.until ? k.news.text : race.missiles.some(o => o.foe === k.i) ? 'Un bouchon te poursuit !' : '';
      if (set(msg, m)) msg.textContent = m;
      const dr = c.querySelector('.drift'), hot = k.slide && k.pts > 2, dv = hot ? `+${Math.round(k.pts)}` : v.flash && clock < v.flash.t ? v.flash.v : ''; if (set(dr, dv)) dr.textContent = dv; dr.classList.toggle('hot', hot); dr.dataset.n = Math.floor(k.charge); dr.classList.toggle('bad', !hot && v.flash?.bad === true); const sty = c.querySelector('.style'); if (set(sty, k.style)) sty.textContent = k.style ? `Dérapage ${k.style}` : ''; c.classList.toggle('done', k.done !== null);
    });
    if (order) { const list = race.ranking(), sig = list.map(k => k.i + (k.done !== null ? 'f' : '')).join(); if (set(order, sig)) order.innerHTML = list.map((k, i) => `<li class="${k.bot ? '' : 'me'}"><b>${i + 1}</b>${face(racers[k.i].look)}<span>${esc(racers[k.i].name)}</span>${k.done !== null ? '🏁' : ''}</li>`).join(''); }
    wrap.classList.toggle('intro', race.t < -LOOP);
    const c = race.t < 0 ? Math.ceil(-race.t) : race.t < 1 ? 0 : -1;
    if (c !== count) { count = c; call.textContent = c > 0 && c <= 5 ? c : c === 0 ? 'Partez !' : ''; if (c >= 0 && c <= 5) { call.classList.remove('pop'); void call.offsetWidth; call.classList.add('pop'); on.sound({ type: c ? 'beep' : 'go' }); } }
  }
  // Ce que doivent savoir les manettes, envoyé seulement quand ça change
  function tell(now) {
    const out = []; race.karts.forEach(k => { if (k.bot) return; const d = race.dash(k), s = JSON.stringify(d); if (sent.get(k.id) !== s) { sent.set(k.id, s); out.push([k.id, d]); } });
    for (const f of race.fans) { const d = race.fanDash(f), s = JSON.stringify(d); if (sent.get(f.id) !== s) { sent.set(f.id, s); out.push([f.id, d]); } }
    if (out.length || now > sendAt) { sendAt = now + 2000; on.dash(out, race.results(), race.fanHits()); }
  }
  // ----- Le beau moment de la course, rejoué au ralenti juste après l'arrivée -----
  const rec = S ? recorder(race) : null; let replay = null, results = null, leader = null;
  const human = i => race.karts[i] && !race.karts[i].bot, last = k => (race.lap(k) === race.laps ? 1 : 0);
  const TALE = { missile: (a, b) => mots(`${b} met une châtaigne à ${a}`, `${b} met un bouchon dans ${a}`), bomb: (a, b) => mots(`${a} prend la tomate de ${b} en pleine tête`, `${a} prend le fendant de ${b} en pleine tête`), banana: (a, b) => `${a} glisse sur la banane de ${b}`, star: (a, b) => `${b}, invincible, renverse ${a}`, cow: a => `${a} fonce dans une vache`, herd: (a, b) => `${a} percute la vache de ${b}`, roll: a => `${a} passe sous ${C.winter ? 'une boule de neige' : 'une meule de raclette'}`, rock: a => `${a} prend un rocher sur la tête` };
  function judge(e) {
    const k = race.karts[e.k]; if (!k || !rec) return;
    if (e.type === 'hit' && TALE[e.why] && (human(e.k) || human(e.by) || e.by?.fan)) { const by = nameOf(e.by); if (!by && ['missile', 'bomb', 'banana', 'star', 'herd'].includes(e.why)) return; rec.mark({ herd: 6.8, cow: 6, roll: 6.2, missile: 5.8, bomb: 6, rock: 5.5, star: 5.3, banana: 4.8 }[e.why] + (human(e.k) ? 0.8 : 0) + (e.by !== null && (e.by?.fan || human(e.by)) ? 0.9 : 0) + (k.rank === 1 ? 1 : 0) + last(k) * 0.7 + Math.random() * 0.6, { kind: 'hit', k: e.k, text: TALE[e.why](racers[e.k].name, by) }); }
    if (e.type === 'done') { const ahead = race.karts.filter(o => o !== k && o.done !== null && k.done - o.done < 0.45 && k.done >= o.done).sort((a, b) => b.done - a.done)[0]; if (ahead && (human(k.i) || human(ahead.i))) rec.mark((race.karts.filter(o => o.done !== null && o.done < ahead.done).length ? 5.6 : 9.5) - (k.done - ahead.done), { kind: 'finish', k: ahead.i, k2: k.i, text: `${racers[ahead.i].name} devance ${racers[k.i].name} de ${Math.max(1, Math.round((k.done - ahead.done) * 100))} centième${Math.round((k.done - ahead.done) * 100) > 1 ? 's' : ''}` }); }
  }
  // Un changement de premier dans le dernier tour : plus c'est tard, plus c'est beau
  function overtake() { const a = race.ranking()[0]; if (!a || a.done !== null) return; if (leader !== null && leader !== a.i && race.t > 6) { const b = race.karts[leader]; if (b.done === null && last(a) && (human(a.i) || human(b.i)) && a.s - b.s < 12) rec.mark(4.6 + 3.6 * clamp(a.s / L - race.laps + 1, 0, 1), { kind: 'pass', k: a.i, k2: b.i, text: `${racers[a.i].name} passe devant ${racers[b.i].name}` }); } leader = a.i; }
  const slow = { x: 0, fov: 40, side: 1 }, eye = new THREE.Vector3();
  function begin() { // vrai s'il y a quelque chose à revoir
    replay = rec?.play(); if (!replay) return false; fell.clear(); drops.length = 0; S.parts.forEach(p => { p.t = 0; }); race.karts.forEach(k => { rigs[k.i].dust = 0; }); wrap.classList.add('replay'); wrap.insertAdjacentHTML('beforeend', `<div class="slowmo"><b>Ralenti</b><p>${esc(replay.info.text)}</p></div>`); on.engine?.([]); on.sound({ type: 'replay' });
    const k = race.karts[replay.info.k]; slow.side = k.x > 0 ? -1 : 1; slow.v = {}; slow.at = null; return true;
  }
  // Caméra posée au bord de la route, comme à la télé ; elle roule avec les karts pour un dépassement
  function direct(near, dt) {
    const { cam, renderer } = S, W = wrap.clientWidth, H = wrap.clientHeight, kind = replay.info.kind, r = rigs[replay.info.k].w; if (!W || !H) return; renderer.info.autoReset = false; renderer.info.reset();
    const ratio = Math.min(devicePixelRatio || 1, Math.sqrt(1920 * 1080 / (W * H)), 2) * LEVELS[quality], sig = [W, H, ratio].join(); if (sig !== sizeSig) { sizeSig = sig; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); }
    if (slow.at === null) slow.at = kind === 'finish' ? race.laps * L + 9 : race.karts[replay.info.k].s + (replay.hit - replay.t) * 33 + 13;
    const s = kind === 'pass' ? r.s + 15 - near * 3 : slow.at; C.pos(s, slow.side * 9.4, kind === 'pass' ? 3.2 : 2.7, P); eye.set(P.x, P.y, P.z); cam.position.copy(eye); look.set(r.px, r.py + 2.1, r.pz); let wide = 0; const o = rigs[replay.info.k2]?.w; if (o) { const q = Math.hypot(o.px - r.px, o.pz - r.pz), m = q < 16 ? 0.4 : Math.max(0, 0.4 - (q - 16) * 0.05); look.x += (o.px - r.px) * m; look.z += (o.pz - r.pz) * m; wide = Math.min(q, 16) * m * 0.9; } const d = Math.max(4, cam.position.distanceTo(look));
    slow.fov = lerp(slow.fov, clamp(Math.atan((7.5 + wide) / d) * 360 / Math.PI, 20, 66), ease(6, dt)); cam.up.set(0, 1, 0); cam.fov = slow.fov; cam.aspect = W / H; cam.lookAt(look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    S.world.cull(cam.position, quality > 2 ? 0.7 : 1); U.uHeadC.value.set(0, 0, 0); S.world.follow(r.px, r.py, r.pz, false); S.world.dome.position.set(cam.position.x, 0, cam.position.z); S.world.dome.updateMatrixWorld(); S.world.air.material.uniforms.uCam.value.copy(cam.position);
    rigs.forEach((q, i) => { const far = q.G.position.distanceTo(cam.position); q.tag.visible = far > 7 && far < 60; const z = clamp(far / 36, 0.35, 1.4) * cam.fov / 55; q.tag.scale.set(6.4 * z, 1.33 * z, 1); q.tag.updateMatrixWorld(); q.G.visible = true; });
    S.pm.uniforms.px.value = S.world.air.material.uniforms.uPx.value = H * ratio / (2 * Math.tan(cam.fov * Math.PI / 360)); S.world.air.visible = quality < 4; S.trail.visible = false; spin(); S.world.mirror(cam, quality < 4); shoot(cam, slow.v, [0, 0, W, H], ratio, dt, { speed: 0.25, fine: 2, focus: [d + 14, d + 90, 0.005] });
  }
  function react(e) {
    const view = views.find(v => v.k && v.k.i === e.k); if (view && e.type === 'drift') view.flash = { v: `Dérapage +${e.v}`, t: clock + 1.3 }; if (view && e.type === 'tow') view.flash = { v: 'Aspiration !', t: clock + 1.1 }; if (view && e.type === 'lost') view.flash = { v: 'Perdu !', t: clock + 1.1, bad: true }; if (view && ['hit', 'bump', 'crash', 'land', 'slip'].includes(e.type)) view.shake = Math.max(view.shake, { hit: 1, crash: 0.8, bump: 0.5, land: 0.35, slip: 0.3 }[e.type]);
    if (S) {
      const at = (s, x, y) => C.pos(s, x, y, Q), w = e.k !== null && e.k !== undefined ? rigs[e.k]?.w : null;
      if (e.type === 'boom') { at(e.s, e.x, 1); const b = e.big ? 1.5 : 1; S.puff(Q.x, Q.y, Q.z, { c: e.big ? '#f2d25a' : '#ff7a2a', e: 1.3, n: 26 * b, s: 2.6 * b, life: 0.5, v: 8 * b, up: 9, a: 0.95, grow: 3 }); S.puff(Q.x, Q.y, Q.z, { c: '#ffe08a', e: 2, n: 14, s: 1.8, life: 0.32, v: 10, up: 8, a: 1 }); S.puff(Q.x, Q.y, Q.z, { c: e.big ? '#dcecf2' : '#5b5650', n: 16, s: 2.8, life: 1.2, v: 4, up: 6, a: 0.5, grow: 4 }); }
      else if (e.type === 'crash') { const o = C.barrels[e.i]; at(o.s, o.x, 1.2); S.puff(Q.x, Q.y, Q.z, { c: '#a87545', n: 20, s: 0.8, life: 0.8, v: 8, up: 11, a: 1, g: 24, grow: 0 }); }
      else if (e.type === 'box') { const o = C.boxes[e.i]; at(o.s, o.x, 2); for (const c of ['#6fb2d6', '#d98fa8', '#fffaf0']) S.puff(Q.x, Q.y, Q.z, { c, e: 0.5, n: 7, s: 0.6, life: 0.5, v: 7, up: 6, a: 1, g: 12, grow: 0 }); }
      else if (w && e.type === 'bump') S.puff(w.px, w.py + 0.8, w.pz, { c: '#ffd27a', e: 2, n: 10, s: 0.4, life: 0.3, v: 6, up: 5, a: 1, g: 14, grow: 0 });
      else if (w && e.type === 'tow') S.puff(w.px, w.py + 1.2, w.pz, { c: '#e8f6ff', e: 0.4, n: 18, s: 0.8, life: 0.45, v: 8, up: 4, a: 0.9, grow: 1 });
      else if (w && e.type === 'land') S.puff(w.px, w.py + 0.3, w.pz, { c: '#d8d2c6', n: 10, s: 1.4, life: 0.5, v: 4, up: 1, a: 0.5, grow: 3 });
      else if (w && e.type === 'done') for (const c of DOTS) S.puff(w.px, w.py + 4, w.pz, { c, e: 0.4, n: 22, s: 0.6, life: 1.8, v: 9, up: 13, a: 1, g: 9, grow: 0 });
    }
    if (e.k === null || e.k === undefined || views.some(v => v.k?.i === e.k) || !people.length) on.sound(e);
  }

  function frame(now) {
    if (stopped) return; raf = requestAnimationFrame(frame);
    const real = (now - before) / 1000; before = now; const dt = clamp(real, 0, 0.1);
    if (replay) { const f = replay.step(dt); clock += f.dt; f.events.filter(e => ['boom', 'crash', 'box', 'bump', 'hit', 'land', 'done', 'moo'].includes(e.type)).forEach(react); draw(1, f.dt); direct(f.near, f.dt); quality = fine.tick(real); if (f.done) { replay = null; on.end(results, race.fanHits()); } return; }
    if (ended) { if (S && !rec.shown) { draw(1, dt); render(1, dt); } return; } // après le ralenti, la dernière image reste figée
    clock += dt; acc += dt;
    while (acc >= K.DT && !race.over) { race.step(); rec?.tick(); acc -= K.DT; }
    if (race.events.length) race.events.splice(0).forEach(e => { rec?.event(e); judge(e); react(e); }); if (rec) overtake();
    if (S) { draw(clamp(acc / K.DT, 0, 1), dt); render(clamp(acc / K.DT, 0, 1), dt); }
    if (now > hudAt) { hudAt = now + 50; hud(); tell(now); }
    on.engine?.(race.t < -3.6 ? [] : people);
    // Si le PC peine, on baisse un peu la finesse de l'image plutôt que la fluidité.
    quality = fine.tick(real);
    if (race.over && !ended) { ended = true; results = race.results(); if (begin()) rec.shown = true; else on.end(results, race.fanHits()); }
  }
  raf = requestAnimationFrame(t => { before = t; frame(t); });
  return {
    race, info: () => ({ quality, calls: S?.renderer.info.render.calls, triangles: S?.renderer.info.render.triangles, views: n, t: race.t }),
    pad(id, m) { if (m.off !== undefined) race.away(id, m.off); else if (m.throw !== undefined) race.throw(id, m.throw); else race.input(id, m); },
    watch(list) { race.watch(list); }, rec, replaying: () => !!replay,
    stop() { stopped = true; cancelAnimationFrame(raf); on.engine?.([]); if (!S) return; rigs.forEach(r => { S.scene.remove(r.G); r.ride.dispose(); r.lamps.forEach(b => b.material.dispose()); r.tag.material.map.dispose(); r.tag.material.dispose(); }); S.parts.forEach(p => { p.t = 0; }); S.canvas.remove(); },
    frame, // pour les vérifications
  };
}
