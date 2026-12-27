// La nature du kart : arbres, herbes, rochers, montagnes, ciel, lac, poussières. Tout est fabriqué par le code.
// Les numéros [1] à [12] renvoient à la liste en tête de film.js.
import * as THREE from '/three.module.js';
import { weld } from '/rides.js';
import { U, textures, cine, pbr, skyGLSL, perlin, fbm, crest, rng, clamp, lerp, smooth } from '/film.js';
const TAU = Math.PI * 2, HP = Math.PI / 2;

// ---------- Planche de feuillages : branche de pin, branche de mélèze, bouquet de feuilles, touffe d'herbe ----------
let leafTex = null;
function foliage() {
  if (leafTex) return leafTex; const n = 1024, c = document.createElement('canvas'), r = rng(33); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.lineCap = 'round';
  const grey = (a, b) => { const v = a + r() * (b - a) | 0; return `rgb(${v},${v},${v})`; }, cell = (x, y, f) => { g.save(); g.beginPath(); g.rect(x * 512 + 4, y * 512 + 4, 504, 504); g.clip(); g.translate(x * 512, y * 512); f(); g.restore(); };
  const line = (x, y, a, l, w, s) => { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); };
  const branch = (twigs, needle) => { line(256, 510, -HP, 480, 8, '#5a5a5a'); for (let i = 0; i < twigs; i++) for (const e of [-1, 1]) { const t = (i + r() * 0.7) / twigs, y = 500 - t * 470, len = (235 * (1 - t * 0.72) + 12) * (0.8 + r() * 0.25) * Math.min(1, 0.45 + t * 4), a = -HP + e * (1.05 - t * 0.35 + r() * 0.12); line(256, y, a, len, 3.2, '#666'); for (let d = 6; d < len; d += needle.step) needle.f(256 + Math.cos(a) * d, y + Math.sin(a) * d, a, d / len); } for (let d = 0; d < 480; d += needle.step) needle.f(256, 505 - d, -HP, d / 480); };
  cell(0, 0, () => branch(15, { step: 5.2, f: (x, y, a, t) => { for (const e of [-1, 1]) line(x, y, a + e * (0.75 + r() * 0.4), 17 + r() * 14, 1.9, grey(95 + t * 60, 200 + t * 55)); } }));
  cell(1, 0, () => branch(13, { step: 15, f: (x, y, a, t) => { for (let i = 0; i < 15; i++) line(x, y, r() * TAU, 10 + r() * 14, 1.8, grey(120 + t * 50, 255)); } }));
  cell(0, 1, () => { for (let i = 0; i < 250; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 205, x = 256 + Math.cos(a) * d, y = 256 + Math.sin(a) * d, s = 22 + r() * 20; g.save(); g.translate(x, y); g.rotate(r() * TAU); g.fillStyle = grey(110 + i * 0.45, 165 + i * 0.36); g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(-s * 0.1, -s * 0.72, s, 0); g.quadraticCurveTo(-s * 0.1, s * 0.72, -s, 0); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s * 0.9, 0); g.stroke(); g.restore(); } });
  cell(1, 1, () => { for (let i = 0; i < 90; i++) { const x = 256 + (r() - 0.5) * 270, h = 200 + r() * 290, b = (x - 256) * 0.7 + (r() - 0.5) * 150, w = 5 + r() * 6; g.fillStyle = grey(110, 255); g.beginPath(); g.moveTo(x - w, 512); g.quadraticCurveTo(x - w * 0.6 + b * 0.2, 512 - h * 0.6, x + b, 512 - h); g.quadraticCurveTo(x + w * 0.6 + b * 0.2, 512 - h * 0.6, x + w, 512); g.fill(); } });
  const im = g.getImageData(0, 0, n, n).data, px = new Uint8Array(im.length); for (let i = 0; i < im.length; i += 4) { const a = im[i + 3]; px[i] = px[i + 1] = px[i + 2] = a > 8 ? im[i] : 150; px[i + 3] = a; } // pas de liseré noir au loin
  leafTex = new THREE.DataTexture(px, n, n, THREE.RGBAFormat); Object.assign(leafTex, { colorSpace: THREE.SRGBColorSpace, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 8 }); leafTex.needsUpdate = true; return leafTex;
}
const PIN = [0, 0], MELEZE = [1, 0], FEUILLE = [0, 1], HERBE = [1, 1];
// [8] La matière des feuilles : bords adoucis, balancement au vent, lumière qui traverse
export const leafMat = ({ leaf = 1, wind = 0.05, map = null, key = '', lod = '', ...o } = {}) => cine(new THREE.MeshStandardMaterial({ map: map || foliage(), vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.32, alphaToCoverage: true, roughness: 0.78, ...o }), {
  key: 'leaf' + key + wind + lod, leaf, over: true, vert: `{ vec3 at = vec3(0.);\n#ifdef USE_INSTANCING\n at = instanceMatrix[3].xyz;\n#endif\n float b = uT * 1.5 + at.x * .21 + at.z * .17; transformed.xz += vec2(sin(b + position.y * .5), cos(b * .8 + position.x)) * ${wind.toFixed(3)} * position.y * .22; ${lod ? `if (distance(at, cameraPosition) ${lod} uLod) transformed *= 0.;` : ''} }`, // lod : de près l'arbre entier, de loin son portrait
  color: '{ vec2 dx = dFdx(vMapUv * 1024.), dy = dFdy(vMapUv * 1024.); float mip = max(0., .5 * log2(max(dot(dx, dx), dot(dy, dy)))); diffuseColor.a *= 1. + mip * .28; vec3 g1 = texture2D(uNoise, vW.xz * .013).rgb; diffuseColor.rgb *= .72 + .55 * g1.g; vec3 fr = texture2D(uNoise, vW.xz * .23 + vW.y * .17).rgb; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80, .86, .95), uFrost * smoothstep(.40, .78, normalize(vWN).y * .75 + (fr.g - .5) * 1.1 + .12)); }' // la neige tient sur le dessus des branches,
});
export const barkMat = () => { const t = textures(); return pbr({ map: t.bark, normalMap: t.barkN, normalScale: new THREE.Vector2(1.3, 1.3), roughness: 0.95 }, { key: 'bark', foot: 1.6, dark: 0.35, over: true, vert: '#ifdef USE_INSTANCING\n if (distance(instanceMatrix[3].xyz, cameraPosition) > uLod) transformed *= 0.;\n#endif' }); };

// Fabrique de plans : chaque branche est une petite carte dont l'éclairage suit la forme de l'arbre
function cards() {
  const A = { position: [], normal: [], uv: [], color: [] };
  const vert = (p, n, u, v, c, s) => { A.position.push(p.x, p.y, p.z); A.normal.push(n.x, n.y, n.z); A.uv.push((c[0] + 0.012 + u * 0.976) / 2, (c[1] + 0.988 - v * 0.976) / 2); A.color.push(s, s, s); };
  return {
    // o : pied ; along : direction et longueur ; side : demi-largeur ; bend : retombée ; norm(p) : éclairage ; shade(p) : ombre propre [4]
    add(o, along, side, cell, norm, shade, bend = 0, seg = 1) { const at = (u, v) => o.clone().addScaledVector(along, v).addScaledVector(side, u * 2 - 1).add(new THREE.Vector3(0, -bend * v * v, 0)); for (let i = 0; i < seg; i++) { const a = i / seg, b = (i + 1) / seg; for (const [u, v] of [[0, a], [1, a], [0, b], [1, a], [1, b], [0, b]]) { const p = at(u, v); vert(p, norm(p), u, v, cell, shade(p)); } } },
    build() { const g = new THREE.BufferGeometry(); for (const k in A) g.setAttribute(k, new THREE.Float32BufferAttribute(A[k], k === 'uv' ? 2 : 3)); return g; },
  };
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function trunk(h, r0, r1, branches = []) { // un tronc un peu tordu et ses grosses branches
  const g = new THREE.CylinderGeometry(r1, r0, h, 9, 5, true).translate(0, h / 2 - 0.4, 0), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + 0.55 * Math.exp(-(y + 0.4) * 1.9); p.setXYZ(i, p.getX(i) * k + Math.sin(y * 0.5) * 0.07, y, p.getZ(i) * k + Math.cos(y * 0.4) * 0.07); uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * h / 2.4); } g.computeVertexNormals();
  const list = [g, ...branches.map(([y, a, l, up]) => { const b = new THREE.CylinderGeometry(r1 * 0.35, r1 * 0.9, l, 6, 1, true).translate(0, l / 2, 0).rotateZ(-up).rotateY(a).translate(0, y, 0); return b; })], out = new THREE.BufferGeometry();
  for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) out.setAttribute(k, new THREE.Float32BufferAttribute(list.flatMap(q => [...q.toNonIndexed().attributes[k].array]), n)); return out;
}
function conifer(cell, H, R, levels, full, r) {
  const c = cards(), wood = [];
  for (let i = 0; i < levels; i++) { const f = i / levels, y = 1.5 + f * (H - 2.2), len = R * Math.pow(1 - f, 0.82) + 0.35, m = Math.round(full - f * 2.2), a0 = i * 2.4; for (let j = 0; j < m; j++) { const a = a0 + (j + r() * 0.5) / m * TAU, d = V(Math.cos(a), 0.12 + f * 0.5 - r() * 0.2, Math.sin(a)), roll = (r() < 0.5 ? -1 : 1) * (0.45 + r() * 0.75), out = V(-Math.sin(a), 0, Math.cos(a)), up = V(0, 1, 0), L = len * (0.82 + r() * 0.36), side = out.multiplyScalar(Math.cos(roll)).addScaledVector(up, Math.sin(roll)).multiplyScalar(L * 0.5);
    c.add(V(d.x * 0.08, y, d.z * 0.08), d.multiplyScalar(L), side, cell, p => V(p.x, 0.55 * Math.hypot(p.x, p.z) + 0.35, p.z).normalize(), p => clamp(0.42 + 0.62 * Math.hypot(p.x, p.z) / (len + 0.2), 0, 1) * (0.8 + 0.2 * p.y / H), len * (0.26 + (1 - f) * 0.14), 2); } }
  for (const a of [0, HP, 0.8]) c.add(V(0, H - 1.9, 0), V(0, 2.3, 0), V(Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62), cell, p => V(p.x, 0.5, p.z).normalize(), () => 0.95);
  return { leaf: c.build(), wood: trunk(H * 0.86, 0.34, 0.07, wood) };
}
function crown(o, n, R, size, cell, r, dark = 0.45) { // un feuillage en boule : des bouquets tournés vers l'extérieur
  const c = cards(); for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 1.75, k = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, q = 0.62 + r() * 0.38, d = V(Math.cos(a) * k, y, Math.sin(a) * k), at = V(d.x * R.x * q, d.y * R.y * q, d.z * R.z * q).add(o), s = size * (0.75 + r() * 0.5), n1 = d.clone().add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(1.1)).normalize(), x = V(0, 1, 0).cross(n1).normalize().multiplyScalar(s / 2), z = n1.clone().cross(x).normalize().multiplyScalar(s);
    c.add(at.clone().addScaledVector(z, -0.5), z, x, cell, p => V((p.x - o.x) / R.x, (p.y - o.y) / R.y + 0.15, (p.z - o.z) / R.z).normalize(), p => clamp(dark + (1 - dark) * (0.55 * Math.hypot((p.x - o.x) / R.x, (p.z - o.z) / R.z) + 0.45 * ((p.y - o.y) / R.y * 0.5 + 0.6)), 0, 1)); }
  return c;
}
export function flora() {
  const r = rng(77), pin = conifer(PIN, 13.4, 3.5, 12, 7, r), larch = conifer(MELEZE, 12.4, 3.1, 11, 7, r), grassy = (n, w, h) => { const c = cards(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI + 0.3; c.add(V(0, -0.05, 0), V(Math.sin(a) * 0.12, h, Math.cos(a) * 0.12), V(Math.cos(a) * w / 2, 0, Math.sin(a) * w / 2), HERBE, () => V(0, 1, 0), p => clamp(0.45 + p.y / h * 0.6, 0, 1)); } return c.build(); };
  return { pin, larch, tree: { leaf: crown(V(0, 4.7, 0), 64, V(2.7, 2.2, 2.7), 2.5, FEUILLE, r).build(), wood: trunk(4.6, 0.36, 0.2, [[2.7, 0.4, 2.1, 0.7], [2.9, 2.5, 2.2, 0.8], [3.1, 4.4, 2, 0.6]]) },
    bush: crown(V(0, 0.55, 0), 15, V(0.95, 0.75, 0.95), 1.35, FEUILLE, r, 0.35).build(), vine: crown(V(0, 1.15, 0), 12, V(0.42, 0.62, 1.25), 1.05, FEUILLE, r, 0.4).build(), grass: grassy(3, 1.5, 0.95) };
}

// L'arbre lointain : une photo du vrai modèle, prise au démarrage, posée sur deux plans croisés
export function portrait(renderer, { leaf, wood }, H, R) {
  const rt = new THREE.WebGLRenderTarget(256, 384, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-R, R, H, -0.4, 0, 60), t = textures(), old = renderer.getClearColor(new THREE.Color()), oldA = renderer.getClearAlpha();
  const a = new THREE.MeshBasicMaterial({ map: foliage(), vertexColors: true, alphaTest: 0.3, side: THREE.DoubleSide, toneMapped: false }), b = new THREE.MeshBasicMaterial({ map: t.bark, toneMapped: false }); if (leaf) scene.add(new THREE.Mesh(leaf, a)); if (wood) scene.add(new THREE.Mesh(wood, b)); cam.position.set(0, 0, 30);
  renderer.setRenderTarget(rt); renderer.setClearColor('#7a7a7a', 0); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null); renderer.setClearColor(old, oldA); a.dispose(); b.dispose();
  const pos = [], nor = [], uv = [], col = []; for (const q of [0, HP]) for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) { const x = (u * 2 - 1) * R; pos.push(Math.cos(q) * x, lerp(-0.4, H, v), Math.sin(q) * x); const n = V(Math.cos(q) * x / R, 0.45, Math.sin(q) * x / R).normalize(); nor.push(n.x, n.y, n.z); uv.push(u, v); col.push(1, 1, 1); }
  const g = new THREE.BufferGeometry(); for (const [k, l, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(l, n)); return { geo: g, map: rt.texture, rt };
}

// ---------- [1] Rochers sculptés au bruit ----------
export function boulder(detail = 5, seed = 0, flat = 0.8) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = perlin(x * 1.3 + seed + y, z * 1.3 - y * 0.8 + seed) * 0.34 + (1 - Math.abs(perlin(x * 2.6 + y * 1.7 + seed, z * 2.6 + y))) * 0.24 + perlin(x * 7 + y * 5, z * 7 - y * 4 + seed) * 0.05, k = 0.8 + n; p.setXYZ(i, x * k * 1.15, y * k * flat, z * k); }
  return weld(g);
}

// ---------- [1][2] Terre, herbe, roche et neige : une matière qui change avec la pente, l'altitude et le bruit ----------
export function earth({ scale = 1, snow = [9e3, 9.1e3, 0], stone = '#8d857a', soil = '#7d6a4c', rocky = 1, all = 0, side, props, ...c } = {}) {
  const t = textures(), col = v => ({ value: new THREE.Color(v) });
  return pbr({ vertexColors: true, ...(side ? { side } : {}), ...props }, {
    key: 'earth', uniforms: { uRock: { value: t.rock }, uGround: { value: t.ground }, uScale: { value: scale }, uSnow: { value: new THREE.Vector3(...snow) }, uStone: col(stone), uSoil: col(soil), uRocky: { value: new THREE.Vector2(rocky, all) } }, vpars: 'attribute vec2 bio; varying vec2 vBio;', vert: 'vBio = bio;',
    pars: 'uniform sampler2D uRock, uGround; uniform float uScale; uniform vec3 uSnow, uStone, uSoil; uniform vec2 uRocky; varying vec2 vBio;',
    color: /* glsl */`vec3 gn = normalize(vWN), wp = vW / uScale;
#ifdef DOUBLE_SIDED
gn *= gl_FrontFacing ? 1. : -1.;
#endif
vec3 m1 = texture2D(uNoise, wp.xz * .0061).rgb, m2 = texture2D(uNoise, wp.xz * .043 + wp.y * .01).rgb, m3 = texture2D(uNoise, wp.xz * .29).rgb;
vec3 tw = abs(gn); tw *= tw; tw *= tw; tw /= tw.x + tw.y + tw.z; vec3 ra = texture2D(uRock, wp.zy * .07).rgb, rb = texture2D(uRock, wp.xz * .07).rgb, rc = texture2D(uRock, wp.xy * .07).rgb, gd = texture2D(uGround, wp.xz * .19).rgb; float rh = dot(tw, vec3(ra.b, rb.b, rc.b));
float steep = 1. - gn.y + (m2.r - .5) * .20 + (m3.r - .5) * .10 + (rh - .5) * .10, rock = max(smoothstep(.17, .29, steep) * (1. - vBio.y * .7) * uRocky.x, uRocky.y);
vec3 base = diffuseColor.rgb * (.50 + .62 * m1.g + .55 * (m2.g - .5) + .62 * (gd.b - .5)); base = mix(base, base * vec3(1.22, .98, .55), smoothstep(.35, .8, m2.b) * .55);
base = mix(base, uSoil * (.55 + .8 * gd.b), smoothstep(.09, .18, steep) * .65 * uRocky.x); vec3 stony = uStone * (.22 + 1.25 * rh * rh + .25 * rh) * (.72 + .55 * m1.r); stony = mix(stony, stony * vec3(1.12, .96, .78), m2.b * .6);
float snow = max(smoothstep(uSnow.x, uSnow.y, vW.y + (m1.r - .5) * uSnow.z + (m2.r - .5) * uSnow.z * .5), vBio.x) * smoothstep(.60, .30, steep - (m3.g - .5) * .16);
diffuseColor.rgb = mix(mix(base, stony, rock), vec3(.70, .755, .84) * (.93 + .1 * gd.b), snow);`,
    rough: 'roughnessFactor = mix(mix(.97, .80 + .15 * rh, rock), .74 + .2 * m3.g, snow);',
    normal: 'tilt(normal, (vec3(gd.r - .5, 0., gd.g - .5) * .7 * (1. - rock) + (vec3(0., ra.g - .5, ra.r - .5) * tw.x + vec3(rb.r - .5, 0., rb.g - .5) * tw.y + vec3(rc.r - .5, rc.g - .5, 0.) * tw.z) * rock * 2.4) * (1. - snow * .72));',
    ...c });
}

// ---------- [5] Ciel ----------
export function skyDome(radius = 1700) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...U, uDisc: { value: 1 } }, vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `${skyGLSL}\nuniform float uDisc; varying vec3 v; void main(){ gl_FragColor = vec4(sky(normalize(v), uDisc), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
  m.renderOrder = -1; m.frustumCulled = false; return m;
}
// L'éclairage d'ambiance vient du ciel lui-même, comme une photo HDRI prise sur place
export function ambience(renderer, scene, ground = '#5d5340') {
  const env = new THREE.Scene(), dome = skyDome(40), g = new THREE.Mesh(new THREE.CircleGeometry(39, 32).rotateX(-HP), new THREE.MeshBasicMaterial({ color: ground, toneMapped: false })); dome.material.uniforms.uDisc.value = 0; g.position.y = -1.2; env.add(dome, g);
  const p = new THREE.PMREMGenerator(renderer), rt = p.fromScene(env, 0.02, 0.1, 100); scene.environment?.dispose(); scene.environment = rt.texture; scene.environmentIntensity = 1.25; p.dispose(); dome.geometry.dispose(); dome.material.dispose(); g.geometry.dispose(); g.material.dispose(); return rt;
}

// Une deuxième caméra, de l'autre côté du miroir, filme la scène à l'envers
function reflector(rt, M, y, layer) {
  const eye = new THREE.PerspectiveCamera(), fr = new THREE.Frustum(), pm = new THREE.Matrix4(), plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4(), dir = new THREE.Vector3(), tgt = new THREE.Vector3(); eye.layers.set(layer);
  return {
    sees: (cam, ball) => fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)).intersectsSphere(ball),
    shoot(renderer, scene, cam) {
      cam.getWorldDirection(dir); tgt.copy(cam.position).add(dir); eye.position.set(cam.position.x, 2 * y - cam.position.y, cam.position.z); tgt.y = 2 * y - tgt.y; eye.up.set(0, -1, 0); eye.lookAt(tgt); eye.updateMatrixWorld(); eye.projectionMatrix.copy(cam.projectionMatrix);
      M.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
      plane.setFromNormalAndCoplanarPoint(dir.set(0, 1, 0), tgt.set(0, y, 0)).applyMatrix4(eye.matrixWorldInverse); clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const e = eye.projectionMatrix.elements; q.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); clip.multiplyScalar(2 / clip.dot(q)); e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;
      renderer.setRenderTarget(rt); renderer.render(scene, eye);
    },
  };
}
// Un sol qui reflète : à donner à une matière avec { mirror: '…', uniforms: gloss.uniforms }
export function gloss(y = 0, [k, fresnel, blur] = [0.3, 0.7, 1.5], layer = 4) {
  const rt = new THREE.WebGLRenderTarget(960, 540, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), M = new THREE.Matrix4(), g = reflector(rt, M, y, layer), K = { value: new THREE.Vector3(0, fresnel, blur) };
  return { uniforms: { uMir: { value: rt.texture }, uMirM: { value: M }, uMirK: K }, shoot(renderer, scene, cam, on) { K.value.x = on ? k : 0; if (on) g.shoot(renderer, scene, cam); }, dispose() { rt.dispose(); } };
}

// ---------- [7] RÉFLEXION PLANAIRE : le lac est un miroir déformé par les vagues ----------
export function water({ geo, x, y, z, bed, box, deep = '#0f3d48', shallow = '#3f7f78', ice = false, planar = true }) {
  const rt = planar ? new THREE.WebGLRenderTarget(640, 360, { type: THREE.HalfFloatType, generateMipmaps: ice, minFilter: ice ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter }) : null, M = new THREE.Matrix4(), col = v => ({ value: new THREE.Color(v) });
  const mat = new THREE.ShaderMaterial({ transparent: true, uniforms: { ...U, uWave: { value: textures().wave }, uRefl: { value: rt?.texture || null }, uReflM: { value: M }, uPlanar: { value: 0 }, uBed: { value: bed }, uBox: { value: new THREE.Vector4(...box) }, uDeep: col(deep), uShallow: col(shallow), uIce: { value: ice ? 1 : 0 }, uY: { value: y } },
    vertexShader: 'uniform mat4 uReflM; varying vec4 vR; varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vR = uReflM * w; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */`${skyGLSL}
uniform sampler2D uWave, uRefl, uBed; uniform float uPlanar, uIce, uY; uniform vec4 uBox; uniform vec3 uDeep, uShallow; varying vec4 vR; varying vec3 vP;
void main() {
  vec3 V = cameraPosition - vP; float far = length(V); V /= far; vec2 p = vP.xz; float t = uT * (1. - uIce), depth = uY - texture2D(uBed, (p - uBox.xy) * uBox.zw).r, calm = 1. / (1. + far * .006);
  vec3 a = texture2D(uWave, p * .021 + t * vec2(.008, .005)).rgb, b = texture2D(uWave, p.yx * .057 - t * vec2(.011, .006)).rgb, c = texture2D(uWave, p * .19 + t * vec2(.03, -.02)).rgb; vec3 n1 = texture2D(uNoise, p * .02).rgb, n2 = texture2D(uNoise, p * .13).rgb;
  float w0 = 1. / (1. + far * .0035); vec2 w = w0 * ((a.xy - .5) * .9 + (b.xy - .5) * .8 + (c.xy - .5) * .55 * calm) * mix(.30, .05, uIce); vec3 N = normalize(vec3(w.x, 1., w.y)); float nv = max(dot(N, V), 0.), fres = .025 + .975 * pow(1. - nv, 5.);
  vec3 refl = sky(normalize(reflect(-V, N) * vec3(1., 1., 1.) + vec3(0., .02, 0.)), 0.); if (uPlanar > .5) refl = textureLod(uRefl, clamp(vR.xy / vR.w + w * vec2(.10, .16), .002, .998), uIce * (1.2 + n2.r * 2.)).rgb;
  vec3 body = mix(uShallow, uDeep, 1. - exp(-max(depth, 0.) * .55)) * (uSkyZ * .5 + uSkyM * .5 + uSunC * .05);
  if (uIce > .5) { float crack = smoothstep(.93, .99, n2.b) * .5 + smoothstep(.95, 1., texture2D(uNoise, p * .045).b) * .6, dust = smoothstep(.46, .66, n1.r * .6 + n2.g * .4); body = mix(vec3(.23, .42, .52), vec3(.8, .9, .98), crack) * (uSkyZ * .5 + uSkyM * .6 + uSunC * .05); fres = mix(max(fres, .13), .02, dust); body = mix(body, vec3(.82, .88, .96) * (uSkyM * .55 + uSkyZ * .4 + uSunC * .07), dust * .85); }
  vec3 k = mix(body, refl, fres);
  // Chemin de lumière du soleil sur l'eau
  vec3 g = normalize(vec3((a.xy - .5).x * .5 + (b.x - .5) * .5 + (c.x - .5) * 1.1, 1.9, (a.y - .5) * .5 + (b.y - .5) * .5 + (c.y - .5) * 1.1)), h = normalize(V + uSun); k += uSunC * pow(max(dot(g, h), 0.), mix(260., 900., uIce)) * mix(1.5, .5, uIce);
  // Écume qui va et vient au bord
  float shore = 0.; if (uIce < .5) { float d = depth + (n2.r - .5) * .7; shore = smoothstep(.62, .05, d) * smoothstep(.35, .62, n2.g + .12 * sin(d * 13. - uT * 1.6)) + smoothstep(.10, .0, abs(d - .95 - .28 * sin(uT * .7 + n1.r * 9.))) * smoothstep(.42, .62, n2.g) * .7; k = mix(k, (uSkyM * .7 + uSunC * .13) * vec3(1., .97, .92), clamp(shore, 0., 1.) * .85); }
  gl_FragColor = vec4(air(k, vP), max(smoothstep(.0, .32, depth), clamp(shore, 0., 1.) * step(.0, depth)));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
  const mesh = new THREE.Mesh(geo, mat); mesh.position.set(x, y, z); mesh.layers.set(1); geo.computeBoundingSphere();
  const ball = new THREE.Sphere(), under = rt ? reflector(rt, M, y - 0.25, 4) : null;
  mesh.userData.mirror = (renderer, scene, cam, on) => {
    mat.uniforms.uPlanar.value = 0; if (!on || !rt || cam.position.y < y + 0.5) return false; ball.copy(geo.boundingSphere).translate(mesh.position); if (ball.distanceToPoint(cam.position) > 120 || !under.sees(cam, ball)) return false;
    under.shoot(renderer, scene, cam); mat.uniforms.uPlanar.value = 1; return true;
  };
  return mesh;
}

// ---------- [9] Dans l'air : pollen doré et feuilles mortes, ou flocons ----------
// box : taille du nuage ; fire : lucioles
export function motes(snowy, n = 460, { size = [64, 26, 64], fire = 0, grow = 1, leaves = 0.3 } = {}) {
  const r = rng(5), a = new Float32Array(n * 3), k = new Float32Array(n * 2); for (let i = 0; i < n; i++) { a.set([r(), r(), r()], i * 3); k.set([r(), snowy ? 0 : r() < leaves ? 1 : 0], i * 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('kind', new THREE.BufferAttribute(k, 2));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, uCam: { value: new THREE.Vector3() }, uPx: { value: 500 }, uSnowy: { value: snowy ? 1 : 0 }, uB: { value: new THREE.Vector3(...size) }, uFire: { value: fire }, uGrow: { value: grow } },
    vertexShader: /* glsl */`uniform vec3 uCam, uSun, uSunC, uSkyM; uniform vec3 uB; uniform float uPx, uT, uSnowy, uFire, uGrow; attribute vec2 kind; varying vec4 vC; varying vec3 vK;
void main() { vec3 B = uB; float r = kind.x * 40.; vec3 p = position * B + mix(vec3(.9, .10, .5), vec3(1.6, -2.4, .7), uSnowy) * uT * (1. - uFire * .7) - vec3(0., kind.y * uT * .9, 0.) + vec3(sin(uT * .9 + r), sin(uT * .7 + r * 2.), cos(uT * .8 + r)) * (.5 + kind.y);
  p = mod(p - uCam + B * .5, B) - B * .5; float d = length(p); vec3 w = p + uCam; vec4 v = viewMatrix * vec4(w, 1.); gl_Position = projectionMatrix * v; gl_PointSize = min(34., (kind.y > .5 ? .34 : mix(.10, .16, uSnowy)) * uGrow * (.7 + kind.x * .6) * uPx / max(.6, -v.z));
  float s = pow(max(dot(p / max(d, .01), uSun), 0.), 6.); vK = vec3(kind.y, uT * (1.5 + kind.x * 2.) + r, 0.); vec3 c = kind.y > .5 ? mix(vec3(.78, .36, .06), vec3(.80, .58, .08), fract(r)) : mix(vec3(1., .84, .5), vec3(1.), uSnowy);
  vC = vec4(c * (uSkyM * .55 + uSunC * (.09 + s * .55)), smoothstep(uB.x * .5, uB.x * .32, d) * smoothstep(1.2, 4., -v.z) * (kind.y > .5 ? .95 : mix(.30 + s * .5, .8, uSnowy))); if (uFire > .5) { float b = pow(max(0., sin(uT * (.7 + kind.x) + r * 3.)), 3.); vC = vec4(vec3(1.4, 2.6, .35) * b * 2., vC.a * 3. * b); } }`,
    fragmentShader: 'varying vec4 vC; varying vec3 vK; void main(){ vec2 p = gl_PointCoord * 2. - 1.; float a; if (vK.x > .5) { float c = cos(vK.y), s = sin(vK.y); p = mat2(c, s, -s, c) * p; p.y /= max(.18, abs(sin(vK.y * 1.7))); a = smoothstep(1., .75, abs(p.y) * 1.9 + p.x * p.x); } else a = smoothstep(1., 0., length(p)); if (a * vC.a < .01) discard; gl_FragColor = vec4(vC.rgb, a * vC.a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  m.frustumCulled = false; m.renderOrder = 6; m.layers.set(1); return m;
}

// ---------- [10] Faisceaux de phares, visibles surtout dans la poussière et à l'ombre ----------
let coneG = null;
export function beam() {
  coneG ||= new THREE.CylinderGeometry(2.5, 0.14, 15, 24, 1, true).rotateX(HP).translate(0, 0, 7.5);
  const m = new THREE.Mesh(coneG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0.1 }, uNoise: U.uNoise, uT: U.uT }, vertexShader: 'varying vec3 vP, vN, vV; void main(){ vP = position; vec4 v = modelViewMatrix * vec4(position, 1.); vV = -v.xyz; vN = normalMatrix * vec3(normal.xy, 0.); gl_Position = projectionMatrix * v; }', fragmentShader: 'uniform float uK, uT; uniform sampler2D uNoise; varying vec3 vP, vN, vV; void main(){ float l = clamp(vP.z / 15., 0., 1.), e = clamp(abs(dot(normalize(vN), normalize(vV))), 0., 1.), n = texture2D(uNoise, vP.xz * .06 + vec2(0., -uT * .12)).r * .7 + texture2D(uNoise, vP.yz * .13 - vec2(uT * .05, uT * .2)).g * .6; gl_FragColor = vec4(vec3(1., .82, .52) * uK, pow(1. - l, 1.8) * pow(e, 1.6) * smoothstep(0., .04, l) * n * smoothstep(.4, 2.5, length(vV)));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  m.layers.set(1); m.renderOrder = 7; return m;
}
export { crest, perlin, clamp, lerp, smooth };

// ---------- Pluie : des traits fins qui tombent en boucle dans la scène ----------
export function rain(n = 900, size = [96, 30, 64]) {
  const r = rng(11), g = new THREE.InstancedBufferGeometry(), at = new Float32Array(n * 3); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); for (let i = 0; i < n * 3; i++) at[i] = r(); g.setAttribute('at', new THREE.InstancedBufferAttribute(at, 3)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...U, uB: { value: new THREE.Vector3(...size) } }, vertexShader: 'attribute vec3 at; uniform vec3 uB; uniform float uT; varying float vA; void main(){ vec3 p = vec3((at.x - .5) * uB.x, fract(at.y - uT * (1.15 + at.z * .3)) * uB.y, (at.z - .5) * uB.z); vec4 v = viewMatrix * vec4(p + vec3(-.08, 1., 0.) * position.y * 1.5, 1.); v.x += position.x * .018 * max(1., -v.z / 60.); vA = 1. - position.y; gl_Position = projectionMatrix * v; }', fragmentShader: 'uniform vec3 uSkyM, uSunC; varying float vA; void main(){ gl_FragColor = vec4(uSkyM * 1.2 + uSunC * .12 + .05, vA * .34);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  m.frustumCulled = false; m.renderOrder = 6; m.layers.set(1); return m;
}
// ---------- Une couronne de montagnes et un Cervin, à l'échelle des arènes ----------
export function massif({ R = 122, deep = 74, base = 16, amp = 46, y = -4, seed = 3, n = 240, m = 20, gap = null } = {}) {
  const pos = [], co = [], idx = [];
  for (let i = 0; i <= n; i++) { const a = i / n * TAU, cx = Math.cos(a), cz = Math.sin(a), hole = gap ? 1 - 0.7 * Math.exp(-(((a - gap) / 0.35) ** 2)) : 1, top = (base + amp * crest(cx * 2.1 + seed, cz * 2.1)) * hole;
    for (let j = 0; j <= m; j++) { const f = j / m, r = R + f * deep, c = crest(cx * r / 34 + seed, cz * r / 34, 4) - 0.45, h = Math.sin(Math.min(1, f * 1.5) * Math.PI / 2) * (1 - 0.35 * Math.max(0, f - 0.7) / 0.3); pos.push(cx * r, y - 2 + (top + c * 26) * h, cz * r); const k = 0.75 + c * 0.5; co.push(k, k, k); if (i < n && j < m) { const q = i * (m + 1) + j; idx.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function matterhorn(H = 96, w = 118, n = 96) {
  const g = new THREE.PlaneGeometry(w, w, n, n).rotateX(-HP), p = g.attributes.position, k = 760 / w;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) * k, z = p.getZ(i) * k, wx = x + fbm(x / 90 + 4, z / 90) * 26, wz = z + fbm(x / 90, z / 90 + 8) * 26, u = (wx * 0.82 + wz * 0.57) / 330, v = (-wx * 0.57 + wz * 0.82) / 330, q = Math.pow(Math.pow(Math.abs(u), 1.15) + Math.pow(Math.abs(v), 1.15), 1 / 1.15), h = Math.pow(clamp(1 - q, 0, 1), 1.55), sh = Math.exp(-(((u - 0.2) / 0.09) ** 2) - (v / 0.16) ** 2) * 0.05, rough = crest(x / 105 + 2, z / 105, 5) - 0.45; p.setXYZ(i, (x - h * h * 46) / k, ((h + sh) * 610 + (h > 0 ? rough * 92 * Math.min(1, (1 - h) * 1.5 + 0.1) * Math.min(1, h * 7) : 0)) * H / 610, z / k); }
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3).fill(0.6), 3)); g.computeVertexNormals(); return g;
}
