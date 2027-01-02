// L'image « cinéma » de toutes les maps 3D : bruit, matières, lumière et développement du film.
// Tout est fabriqué par le code : aucune photo, aucun modèle 3D importé.
// Les numéros [1] à [12] renvoient aux douze techniques demandées :
//  [1] bruit procédural   [2] cartes de relief   [3] rugosité / PBR   [4] occlusion ambiante   [5] ciel et lumière du soir   [6] ombres douces
//  [7] réflexion planaire [8] translucidité      [9] particules       [10] lumière volumétrique [11] flou de mouvement        [12] étalonnage
import * as THREE from '/three.module.js';
const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const rng = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ---------- [1] BRUIT PROCÉDURAL : bruit de Perlin, ses superpositions et ses crêtes ----------
const PERM = new Uint8Array(512), GX = new Float32Array(16), GY = new Float32Array(16);
{ const r = rng(1815), a = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) PERM[i] = a[i & 255]; for (let i = 0; i < 16; i++) { GX[i] = Math.cos((i + 0.5) / 16 * TAU); GY[i] = Math.sin((i + 0.5) / 16 * TAU); } }
const dot = (i, j, x, y) => { const h = PERM[PERM[i] + j] & 15; return GX[h] * x + GY[h] * y; };
// p : période, pour obtenir une image qui se répète sans couture
export function perlin(x, y, p = 256) {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * a * (a * (a * 6 - 15) + 10), v = b * b * b * (b * (b * 6 - 15) + 10), i0 = ((i % p) + p) % p, i1 = (i0 + 1) % p, j0 = ((j % p) + p) % p, j1 = (j0 + 1) % p;
  const s = dot(i0, j0, a, b), t = dot(i0, j1, a, b - 1); return ((s + (dot(i1, j0, a - 1, b) - s) * u) * (1 - v) + (t + (dot(i1, j1, a - 1, b - 1) - t) * u) * v) * 1.5;
}
export const fbm = (x, z) => perlin(x, z) * 0.56 + perlin(x * 2.1 + 7.3, z * 2.1 + 1.7) * 0.28 + perlin(x * 4.3 + 2.9, z * 4.3 + 3.4) * 0.16;
export const ridge = (x, z) => 1 - Math.abs(fbm(x, z)) * 2;
// Crêtes de montagne : chaque étage de bruit n'agit que là où le précédent a déjà creusé une arête
export function crest(x, z, oct = 5) { const wx = fbm(x * 0.7 + 5.2, z * 0.7) * 0.5, wz = fbm(x * 0.7, z * 0.7 + 9.1) * 0.5; let f = 1, a = 0.5, w = 1, sum = 0; for (let o = 0; o < oct; o++) { let n = 1 - Math.abs(perlin((x + wx) * f + o * 17.3, (z + wz) * f + o * 5.9)); n *= n; sum += n * a * w; w = clamp(n * 1.6, 0, 1); f *= 2.07; a *= 0.5; } return sum; }

// ---------- [2] CARTES DE RELIEF, dessinées dans des canvas ----------
const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const texture = (c, o = {}) => Object.assign(new THREE.CanvasTexture(c), { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 8, flipY: false, ...o });
const field = (n, f) => { const h = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) h[y * n + x] = f(x / n, y / n); return h; };
const lumen = (g, n) => { const d = g.getImageData(0, 0, n, n).data, h = new Float32Array(n * n); for (let i = 0; i < h.length; i++) h[i] = d[i * 4] / 255; return h; };
const layers = (u, v, p, oct) => { let a = 0.5, s = 0; for (let o = 0; o < oct; o++) { s += perlin(u * p, v * p, p) * a; p *= 2; a *= 0.5; } return s; };
// Hauteurs → carte de relief. packed : la hauteur prend la place du bleu, une seule lecture suffit alors pour le relief et la couleur.
function normals(h, n, k, packed = false) {
  const [c, g] = canvas(n), im = g.createImageData(n, n), d = im.data;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, a = (h[y * n + (x + n - 1) % n] - h[y * n + (x + 1) % n]) * k, b = (h[((y + n - 1) % n) * n + x] - h[((y + 1) % n) * n + x]) * k, l = 1 / Math.hypot(a, b, 1); d[i * 4] = 127.5 + a * l * 127.5; d[i * 4 + 1] = 127.5 + b * l * 127.5; d[i * 4 + 2] = packed ? clamp(h[i], 0, 1) * 255 : 127.5 + l * 127.5; d[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); return texture(c);
}
// Les textures ne sont calculées qu'une fois, pour les deux circuits, par petites étapes pour ne jamais figer l'écran
let bag = null, brewing = null;
export function* brew() { while (!bag) { const r = (brewing ||= recipe()).next(); if (r.done) bag = r.value; else yield; } }
export function textures() { for (const _ of brew()); return bag; }
function* recipe() {
  const r = rng(7), srgb = { colorSpace: THREE.SRGBColorSpace }, bag = {};
  { // Trois bruits dans une image : larges taches, grain, veines
    const n = 512, [c, g] = canvas(n), im = g.createImageData(n, n), d = im.data;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n, i = (y * n + x) * 4; d[i] = clamp(0.5 + layers(u, v, 4, 5) * 0.72, 0, 1) * 255; d[i + 1] = clamp(0.5 + layers(u + 0.37, v + 0.11, 8, 4) * 0.78, 0, 1) * 255; d[i + 2] = clamp(1 - Math.abs(layers(u + 0.71, v + 0.53, 5, 4)) * 3.2, 0, 1) * 255; d[i + 3] = 255; }
    g.putImageData(im, 0, 0); bag.noise = texture(c);
  }
  yield;
  { // Asphalte : des milliers de gravillons pris dans le goudron
    const n = 512, [, g] = canvas(n); g.fillStyle = '#3c3c3c'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 15000; i++) { const x = r() * n, y = r() * n, s = 1 + r() * r() * 3.4, v = 70 + r() * 160 | 0; g.fillStyle = `rgb(${v},${v},${v})`; for (const ox of x < 6 ? [0, n] : x > n - 6 ? [0, -n] : [0]) for (const oy of y < 6 ? [0, n] : y > n - 6 ? [0, -n] : [0]) { g.beginPath(); g.ellipse(x + ox, y + oy, s, s * (0.65 + r() * 0.35), r() * 3, 0, TAU); g.fill(); } }
    bag.asphalt = normals(lumen(g, n), n, 1.5, true);
  }
  yield;
  // Roche : arêtes, strates et cassures
  bag.rock = normals(field(512, (u, v) => { const w = layers(u + 0.3, v, 4, 3) * 0.16, a = 1 - Math.abs(layers(u + w, v + w * 0.6, 4, 5)) * 2.4, b = 1 - Math.abs(layers(u + 0.5, v * 1 + 0.2, 9, 4)) * 2, s = Math.sin((v + w * 1.6) * TAU * 7) * 0.5 + 0.5; return clamp(a * 0.52 + b * 0.3 + s * 0.18, 0, 1); }), 512, 6.5, true);
  yield;
  { // Sol : brins d'herbe couchés et mottes
    const n = 512, [, g] = canvas(n); g.fillStyle = '#555'; g.fillRect(0, 0, n, n); g.lineCap = 'round';
    for (let i = 0; i < 9000; i++) { const x = r() * n, y = r() * n, a = r() * TAU, l = 5 + r() * 13, v = 50 + r() * 190 | 0; g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 1 + r() * 1.7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + r() * 4 - 2, y + Math.sin(a) * l * 0.5 + r() * 4 - 2, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    const h = lumen(g, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) h[y * n + x] = clamp(h[y * n + x] * 0.72 + 0.14 + layers(x / n, y / n, 6, 3) * 0.5, 0, 1); bag.ground = normals(h, n, 2.4, true);
  }
  yield;
  { // Écorce : longues crevasses verticales
    const n = 256, h = field(n, (u, v) => clamp(1 - Math.abs(perlin(u * 12 + perlin(u * 4, v * 4, 4) * 0.9, v * 3, 12) + perlin(u * 24, v * 8, 24) * 0.4) * 2.2, 0, 1)), [c, g] = canvas(n), im = g.createImageData(n, n);
    for (let i = 0; i < h.length; i++) { const k = 0.35 + h[i] * 0.75; im.data.set([150 * k, 122 * k, 98 * k, 255], i * 4); } g.putImageData(im, 0, 0); bag.bark = texture(c, srgb); bag.barkN = normals(h, n, 5);
  }
  yield;
  { // Mur de pierres sèches
    const n = 512, [c, g] = canvas(n), [, q] = canvas(n); g.fillStyle = '#4a453d'; g.fillRect(0, 0, n, n); q.fillStyle = '#000'; q.fillRect(0, 0, n, n);
    for (let y = 0; y < 8; y++) { const cuts = [0]; while (cuts.at(-1) < n - 90) cuts.push(cuts.at(-1) + 52 + r() * 74); cuts.push(n); const o = (y % 2) * 34; for (let i = 0; i < cuts.length - 1; i++) for (const e of [0, -n]) { const x = cuts[i] + o + e + 3, w = cuts[i + 1] - cuts[i] - 6, v = 128 + ((i * 53 + y * 97) % 71), l = q.createLinearGradient(0, y * 64, 0, y * 64 + 64); if (x > n || x + w < 0) continue; g.fillStyle = `rgb(${v},${v - 9},${v - 24})`; g.beginPath(); g.roundRect(x, y * 64 + 3, w, 58, 15); g.fill(); const k = 150 + v % 60; l.addColorStop(0, `rgb(${k - 70},0,0)`); l.addColorStop(0.3, `rgb(${k + 40},0,0)`); l.addColorStop(0.8, `rgb(${k},0,0)`); l.addColorStop(1, `rgb(${k - 90},0,0)`); q.fillStyle = l; q.beginPath(); q.roundRect(x, y * 64 + 3, w, 58, 15); q.fill(); } }
    const h = lumen(q, n), im = g.getImageData(0, 0, n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, t = layers(x / n, y / n, 16, 4); h[i] = h[i] * 0.75 + t * 0.32; for (let k = 0; k < 3; k++) im.data[i * 4 + k] *= 0.94 + t * 0.55; } g.putImageData(im, 0, 0); bag.stone = texture(c, srgb); bag.stoneN = normals(h, n, 4.2);
  }
  yield;
  // Vagues
  bag.wave = normals(field(256, (u, v) => 0.5 + layers(u + layers(u, v, 4, 2) * 0.12, v, 5, 4) * 0.8), 256, 7);
  yield;
  { // Usure de la route sur toute sa largeur : traces de pneus, fissures, rapiéçages
    const w = 512, h = 1024, [c, g] = canvas(w, h); g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { const v = 150 + r() * 70 | 0; g.fillStyle = `rgba(${v},${v},${v},.55)`; g.fillRect(r() * w * 0.8, r() * h, 30 + r() * 130, 40 + r() * 170); }
    for (const x of [0.27, 0.36, 0.64, 0.73]) { const l = g.createLinearGradient((x - 0.06) * w, 0, (x + 0.06) * w, 0); l.addColorStop(0, 'rgba(38,38,42,0)'); l.addColorStop(0.5, 'rgba(38,38,42,.38)'); l.addColorStop(1, 'rgba(38,38,42,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h); }
    g.lineCap = 'round'; for (let i = 0; i < 26; i++) { let x = r() * w, y = r() * h, a = r() * TAU; g.strokeStyle = `rgba(28,28,30,${0.25 + r() * 0.4})`; g.lineWidth = 0.7 + r() * 1.3; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 14; j++) { a += (r() - 0.5) * 1.1; x += Math.cos(a) * 9; y += Math.sin(a) * 16; g.lineTo(x, y); } g.stroke(); }
    for (const s of [0, 1]) { const l = g.createLinearGradient(s ? w : 0, 0, s ? w * 0.9 : w * 0.1, 0); l.addColorStop(0, 'rgba(120,104,78,.6)'); l.addColorStop(1, 'rgba(120,104,78,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h); }
    bag.wear = texture(c, srgb);
  }
  return bag;
}

// ---------- Réglages partagés par toutes les matières ----------
const vec = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) }), tone = () => ({ value: new THREE.Color() });
export const U = { uT: { value: 0 }, uNet: { value: 0 }, uLod: { value: 90 }, uFrost: { value: 0 }, uStars: { value: 0 }, uAuro: { value: 0 }, uFill: tone(), uSun: vec(0, 1, 0), uSunC: tone(), uAirA: tone(), uAirB: tone(), uAirP: { value: new THREE.Vector4() }, uNoise: { value: null }, uAO: { value: null }, uAOB: { value: new THREE.Vector4(0, 0, 1, 1) }, uLamp: tone(), uHeadP: vec(), uHeadD: vec(0, 0, 1), uHeadC: tone(), uSkyL: tone(), uSkyP: tone(), uSkyM: tone(), uSkyZ: tone(), uCloudL: tone(), uCloudS: tone() };
const HEAD = /* glsl */`
uniform vec3 uFill, uSun, uSunC, uAirA, uAirB, uLamp, uHeadP, uHeadD, uHeadC; uniform vec4 uAirP, uAOB; uniform sampler2D uAO, uNoise; uniform float uT, uFrost, uNet;
// [10] Brume : plus dense en bas, dorée quand on regarde vers le soleil
vec3 air(vec3 c, vec3 w) {
  vec3 d = w - cameraPosition; float l = max(length(d), .001); vec3 v = d / l; float b = uAirP.y, y = v.y * b;
  float f = uAirP.x * exp(-(cameraPosition.y - uAirP.z) * b) * (abs(y * l) > .002 ? (1. - exp(-y * l)) / y : l), s = max(dot(v, uSun), 0.);
  return mix(c, mix(uAirA, uAirB, .06 + .94 * s * s) + uAirB * pow(s, 18.) * .7, min(1. - exp(-f), uAirP.w));
}`;
// [5] CIEL de fin de journée : orange autour du soleil, rose en face, bleu au-dessus, nuages éclairés par en dessous
export const SKY = /* glsl */`
uniform vec3 uSkyL, uSkyP, uSkyM, uSkyZ, uCloudL, uCloudS; uniform float uStars, uAuro;
vec3 sky(vec3 v, float disc) {
  float h = max(v.y, 0.), s = max(dot(v, uSun), 0.), side = dot(normalize(v.xz + 1e-4), normalize(uSun.xz)) * .5 + .5;
  vec3 k = mix(uSkyP, uSkyL, smoothstep(.25, 1., side)); k = mix(k, uSkyM, smoothstep(.02, .27, h)); k = mix(k, uSkyZ, smoothstep(.16, .75, h));
  k += uSunC * (pow(s, 5.) * .016 + pow(s, 40.) * .05 + pow(s, 420.) * .28);
  if (uStars > 0. && v.y > 0.) { vec3 c = v * 150., i = floor(c); float q = fract(sin(dot(i, vec3(12.9898, 78.233, 37.719))) * 43758.5453); k += uStars * step(.9962, q) * smoothstep(.5, .05, length(fract(c) - .5)) * (.55 + .45 * sin(uT * 2.3 + q * 9000.)) * vec3(.9, .95, 1.1) * smoothstep(.02, .3, v.y) * 2.6; } // étoiles
  if (uAuro > 0. && v.y > 0.) { vec2 p = v.xz / (v.y + .3); float n = texture2D(uNoise, vec2(p.x * .10 + uT * .005, p.y * .04 - uT * .002)).r, f = texture2D(uNoise, vec2(p.x * .85 + uT * .015, p.y * .05)).g, b = smoothstep(.13, .0, abs(n - .52)); k += uAuro * b * (.25 + 1.3 * f * f) * mix(vec3(.06, .95, .45), vec3(.50, .16, .95), smoothstep(.22, .68, v.y)) * smoothstep(.03, .22, v.y); } // aurore boréale
  if (v.y > .012) {
    vec2 p = v.xz / (v.y + .16), t = vec2(uT * .0011, uT * .0004), o = normalize(uSun.xz) * .09;
    float a = texture2D(uNoise, p * .075 + t).r * .62 + texture2D(uNoise, p * vec2(.21, .33) - t).g * .38, b = texture2D(uNoise, (p + o * 2.) * .075 + t).r * .62 + texture2D(uNoise, (p + o) * vec2(.21, .33) - t).g * .38;
    float n = smoothstep(.505, .69, a) * smoothstep(.012, .13, v.y), lit = clamp(.62 + (a - b) * 5.5, 0., 1.);
    k = mix(k, mix(uCloudS, uCloudL, lit) * (1. + pow(s, 7.) * 1.7), n * .86);
  }
  k += disc * uSunC * smoothstep(.99955, .99985, s) * 9.;
  return mix(k, uAirA * .8, smoothstep(0., -.06, v.y));
}`;
export const skyGLSL = HEAD + SKY;

// ---------- [3] MATIÈRES PBR : une seule recette de lumière pour tout le décor ----------
const SUNLOOP = /#if \( NUM_DIR_LIGHTS > 0 \) && defined\( RE_Direct \)[\s\S]*?#pragma unroll_loop_end\s*#endif/;
const LIGHTS = THREE.ShaderChunk.lights_fragment_begin.replace(SUNLOOP, /* glsl */`
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
  getDirectionalLightInfo( directionalLights[ 0 ], directLight );
  #if defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 1 )
  // [6] Au kart, deux cartes d'ombre pour un même soleil : le décor (calculé une fois) et tout ce qui bouge (à chaque image)
  if ( receiveShadow ) shade = softShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowBias, vDirectionalShadowCoord[ 0 ] ) * getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, 1., directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] );
  #elif defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 )
  if ( receiveShadow ) shade = softShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowBias, vDirectionalShadowCoord[ 0 ] );
  #endif
  directLight.color *= shade;
  RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`);
const SOFT = /* glsl */`
#if defined( USE_SHADOWMAP ) && defined( SHADOWMAP_TYPE_PCF ) && ( NUM_DIR_LIGHT_SHADOWS > 0 )
// [6] OMBRES DOUCES : dix lectures en spirale, tournées à chaque pixel, avec un bord qui s'estompe
float softShadow( sampler2DShadow m, vec2 size, float bias, vec4 c ) {
  if ( c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1. || c.z > 1. ) return 1.;
  float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2, s = 0.;
  for ( int i = 0; i < 10; i ++ ) s += texture( m, vec3( c.xy + vogelDiskSample( i, 10, phi ) * 4.2 / size, c.z + bias ) );
  return s * .1;
}
#endif
float shade = 1.;
void tilt(inout vec3 n, vec3 w) { n = normalize(n + (viewMatrix * vec4(w, 0.)).xyz); } // [2] relief exprimé dans le repère du monde
#ifdef STANDARD
vec3 bumpy(vec3 n, float h, float k) { vec3 a = dFdx(vViewPosition), b = dFdy(vViewPosition), r = cross(b, n), q = cross(n, a); float d = dot(a, r); return normalize(abs(d) * n - sign(d) * (dFdx(h) * r + dFdy(h) * q) * k); }
#endif
`;
// o : { key, uniforms, pars, vert, vpars, color, rough, normal, glow, foot, over, leaf, kart, noAO }
export function cine(mat, o = {}) {
  const lit = !mat.isMeshBasicMaterial;
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, o.uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW, vL, vWN; uniform float uT, uLod;\n${o.vpars || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vert || ''}`)
      .replace('#include <fog_vertex>', `{ vec4 w = vec4(transformed, 1.); vec3 n = ${lit ? 'objectNormal' : 'vec3(0., 1., 0.)'};\n#ifdef USE_INSTANCING\n w = instanceMatrix * w; n = mat3(instanceMatrix) * n;\n#endif\n vW = (modelMatrix * w).xyz; vWN = mat3(modelMatrix) * n; vL = position; }`);
    let f = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW, vL, vWN;\n${HEAD}\n${o.mirror ? 'uniform sampler2D uMir; uniform mat4 uMirM; uniform vec3 uMirK;' : ''}\n${o.pars || ''}`)
      .replace('#include <opaque_fragment>', `${o.mirror ? `{ // [7] Reflet : la scène vue par en dessous, brouillée par la rugosité du sol
  vec4 m = uMirM * vec4(vW, 1.); vec3 V = normalize(cameraPosition - vW), Nw = (vec4(normal, 0.) * viewMatrix).xyz; float fr = .04 + .96 * pow(1. - saturate(dot(Nw, V)), 5.), wet = ${o.mirror};
  if (uMirK.x > 0.) { float k = saturate(wet * (uMirK.x + fr * uMirK.y)); outgoingLight = outgoingLight * (1. - k * .35) + textureLod(uMir, clamp(m.xy / m.w + Nw.xz * .05, .002, .998), uMirK.z * (1.6 - wet)).rgb * k; }
}\n` : ''}#include <opaque_fragment>\n gl_FragColor.rgb = air(gl_FragColor.rgb, vW);${o.kart ? '\n gl_FragColor.a = uNet; // le pilote reste net dans le flou de vitesse [11]' : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${o.color || ''}`);
    if (lit) f = f.replace('#include <shadowmap_pars_fragment>', `#include <shadowmap_pars_fragment>\n${SOFT}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${o.rough || ''}`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${o.metal || ''}`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>\n${o.leaf ? 'normal = normalize(vNormal); nonPerturbedNormal = normal;' : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${o.normal || ''}`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\n${o.coat || ''}`)
      .replace('#include <lights_fragment_begin>', LIGHTS)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ // [10] Les phares du pilote éclairent la route devant lui
  vec3 q = vW - uHeadP; float d = length(q); q /= d; float a = smoothstep(.84, .985, dot(q, uHeadD)) / (1. + d * d * .0028) * smoothstep(1., 4., d);
  if (a > .002) reflectedLight.directDiffuse += uHeadC * a * (.2 + .8 * saturate(dot(normal, (viewMatrix * vec4(-q, 0.)).xyz))) * diffuseColor.rgb;
}
${o.leaf ? `{ // [8] TRANSLUCIDITÉ : à contre-jour, la feuille laisse passer le soleil et s'allume en vert doré
  vec3 L = (viewMatrix * vec4(uSun, 0.)).xyz; float t = pow(saturate(dot(geometryViewDir, -L)), 4.) * 1.5 + saturate(dot(-normal, L)) * .5;
  reflectedLight.directDiffuse += uSunC * t * mix(.3, 1., shade) * diffuseColor.rgb * vec3(1.25, 1.08, .42) * .3 * ${(o.leaf).toFixed(2)};
}` : ''}`)
      .replace('#include <aomap_fragment>', o.noAO ? '' : /* glsl */`{ // [4] OCCLUSION AMBIANTE : carte du terrain (rouge : creux et pied des objets, vert : halo des lampes, bleu : tunnel)
  vec3 site = texture2D(uAO, clamp((vW.xz - uAOB.xy) * uAOB.zw, .001, .999)).rgb;
  ${o.over ? 'site.r = mix(site.r, 1., site.b); site.g *= 1. - site.b;' : ''}
  float occ = site.r${o.foot ? ` * mix(${(o.dark ?? 0.42).toFixed(2)}, 1., smoothstep(0., ${o.foot.toFixed(2)}, vL.y))` : ''};
  reflectedLight.indirectDiffuse *= occ; reflectedLight.indirectSpecular *= occ; reflectedLight.directDiffuse *= mix(1., occ, .4);
  #ifdef USE_CLEARCOAT
  clearcoatSpecularIndirect *= occ;
  #endif
  totalEmissiveRadiance += diffuseColor.rgb * uLamp * site.g${o.kart || o.foot ? ' * (.16 + .84 * pow(saturate(.5 + .5 * dot(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz)), 1.5))' : ''};
}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${o.glow || ''}`);
    sh.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => 'cine' + (o.key || '') + (o.mirror || '') + [o.foot, o.dark, o.over, o.leaf, o.kart, o.noAO].join();
  return mat;
}
export const pbr = (o, c) => cine(new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...o }), c);
export const plain = (o, c) => cine(new THREE.MeshBasicMaterial(o), { key: 'plain', ...c });

// Bois, crépi, pierre, tôle : un grain et un léger relief, selon la couleur de la pièce
const STUFF = {
  color: /* glsl */`vec3 raw = diffuseColor.rgb, an = abs(vWN), lq = vL * 1.; vec2 sv = abs(an.y) > .7 ? lq.xz : (an.x > an.z ? lq.zy : lq.xy); float hi = max(raw.r, max(raw.g, raw.b)), sat = (hi - min(raw.r, min(raw.g, raw.b))) / max(hi, .001);
float wood = smoothstep(.62, .8, sat) * smoothstep(.62, .3, hi) * step(raw.g, raw.r) * step(raw.b, raw.g); vec3 g1 = texture2D(uNoise, sv * .09).rgb, g2 = texture2D(uNoise, sv * mix(vec2(.55), vec2(.06, .55), wood)).rgb;
float lamp = step(.93, raw.r) * smoothstep(.56, .63, raw.g) * smoothstep(.90, .84, raw.g) * smoothstep(.13, .18, raw.b) * smoothstep(.56, .49, raw.b); // les fenêtres et les lampes, reconnues à leur jaune diffuseColor.rgb *= .82 + .32 * (g1.r - .5) + .34 * (g2.g - .5) + .12;`,
  rough: 'roughnessFactor = clamp(roughnessFactor - .12 + .34 * (g2.r - .3), .2, 1.);',
  normal: 'normal = bumpy(normal, g2.g, .09 / (1. + length(vViewPosition) * .03));',
  glow: 'totalEmissiveRadiance += vec3(1., .5, .17) * 2.6 * lamp;',
};
export const stuff = (o = {}, c = {}) => pbr({ vertexColors: true, side: THREE.DoubleSide, ...o }, { key: 'stuff', ...STUFF, ...c });

// [3] Carrosserie vernie, chrome et pneus dans une seule matière : chaque sommet porte sa rugosité, son métal et son vernis
// Une rugosité négative veut dire « lampe allumée » : phares, néons
// « fini » ajoute le détail : x dit la matière (voir vehicules.js), yz une place dans la planche de décalcomanies ou un rang de couture
const DECAL = { value: null }; export const decals = t => { DECAL.value = t; };
const FINI = /* glsl */`varying vec3 vPbr, vFini; uniform sampler2D uDecal; float fR, fB, fM;
float trait(float v, float w) { float a = fwidth(v); return (1. - smoothstep(w, w + a + .004, abs(v))) * min(1., w * 2.5 / (a + .0001)); }
float cadre(vec2 p, vec2 h, float r) { vec2 q = abs(p) - h + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void finition(inout vec3 c) {
  float k = vFini.x; vec3 p = vL; vec4 dec = texture2D(uDecal, vFini.yz); fR = fB = fM = 0.;
  float n = texture2D(uNoise, p.zy * .31 + p.x * .23).r - .5, g = texture2D(uNoise, p.zy * 2.3 + p.xx * 1.7).g - .5, near = 1. / (1. + length(vViewPosition) * .06);
  if (k < .5) {} else if (k < 1.5 || k > 9.5 && k < 10.5) { // peinture : paillettes, un peu de poussière en bas, et les jointures de la voiture
    c *= 1. + g * .10; float dust = smoothstep(1.25, .45, p.y) * (.35 + n); c = mix(c, vec3(.30, .25, .18), .30 * clamp(dust, 0., 1.)); fR = .35 * clamp(dust, 0., 1.) + g * .05;
    if (k > 5.) { float s = trait(cadre(vec2(p.z + .24, p.y - 1.30), vec2(.80, .66), .16), .011) * step(1.25, abs(p.x)) * step(p.y, 1.75);
      s = max(s, trait(cadre(vec2(p.x, p.z - 1.92), vec2(1.0 - .10 * (p.z - 1.), 1.0), .22), .011) * step(1.12, p.y)); s = max(s, trait(cadre(vec2(p.x, p.z + 2.38), vec2(.98, .62), .2), .011) * step(1.0, p.y)); c *= 1. - .86 * s; fB -= s * .010; } }
  else if (k < 2.5) { // pneu de route : rainures, flanc à anneaux et lettres moulées
    float r = length(p.yz), a = atan(p.y, p.z) / 6.2832, t = smoothstep(.95, .975, r), ax = abs(p.x); c *= 1. + n * .3; float h = max(trait(ax - .11, .022), trait(ax - .005, .016)); h = max(h, smoothstep(.34, .42, abs(fract(a * 34. + ax * 2.2) - .5)) * smoothstep(.13, .16, ax)); c *= 1. - .62 * h * t; fB -= h * t * .02;
    float s = 1. - t, l = step(.69, r) * step(r, .80) * step(.5, fract(a * 2.)) ; vec2 q = vec2(a * 46., 0.); float le = l * step(.24, fract(q.x)) * step(.18, fract(sin(floor(q.x) * 12.9) * 43758.5)) ; c = mix(c, c * 1.75 + .012, le * s * .8); fB += s * (le * .006 + .005 * step(.5, fract(r * 26.)) * step(.83, r)); c = mix(c, vec3(.17, .15, .12), .22 * t); }
  else if (k < 3.5) { c *= 1. + n * .5 + g * .3; c = mix(c, vec3(.16, .115, .07), .45 * smoothstep(-.05, .25, n + g * .4)); fB = g * .012; }   // pneu à crampons, terreux
  else if (k < 4.5) { float u = fract(vFini.y), s = min(u, 1. - u); c *= 1. + g * .16; if (vFini.y > .001) { c *= .62 + .38 * smoothstep(0., .13, s); fB += .022 * sqrt(clamp(s * 4., 0., 1.)); } fB += g * .0035; fR = g * .12; }        // cuir, plis rembourrés
  else if (k < 5.5) { float v = texture2D(uNoise, vec2(vFini.y * .35, vFini.z * 2.4)).g, w = texture2D(uNoise, vec2(vFini.y * .9, vFini.z * 7.)).b; c *= .55 + v * .75 + (w - .5) * .25; fB = v * .008; }                                       // bois
  else if (k < 6.5) { c = mix(c, dec.rgb, dec.a); }                                                                                             // plaque, cadrans, numéros
  else if (k < 7.5) { vec2 q = p.xz * 9. + n * 3.; float b = texture2D(uNoise, q * .11).g, d = texture2D(uNoise, p.xy * .9 + p.z).g; c *= .86 + .26 * d; fB = (b + d) * .03; fR = (b - .5) * .3; }                                           // mousse
  else if (k < 8.5) { vec2 q = abs(fract(vFini.yz) - .5); float s = smoothstep(.30, .40, max(q.x, q.y * .9)); c = mix(c * .10, c, s); fB = s * .012; fM = -.5 * (1. - s); }                                                                                  // radiateur, grille
  else if (k < 9.5) { c *= 1. + n * .22 + g * .2; fR = g * .22 + n * .1; fB = g * .005; }                                                          // fonte d'alu, plastique grainé
  else if (k < 11.5) { c = mix(c, vec3(.93, .72, .40), smoothstep(.10, .0, abs(p.x)) * .8 * smoothstep(.9, 1., length(p.yz))); c *= 1. + n * .35 + g * .1; fB = g * .012; }                                                                 // pâte du donut
  else if (k < 12.5) { fB = (n * .6 + g * .1) * .02; }                                                                                              // glaçage
  else if (k < 13.5) { vec2 q = vec2(p.x + p.z, p.y + p.z) * 22.; float w = sin(q.x * 6.2832) * sin(q.y * 6.2832); c *= .9 + .12 * w + n * .25; fB = w * .002; }                                                                                       // toile
  fB *= near; fR *= step(0., vPbr.x);
}`;
export const paintwork = foot => cine(new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: 0.05 }), {
  key: 'kart', kart: true, foot, dark: 0.3, vpars: 'attribute vec3 pbr, fini; varying vec3 vPbr, vFini;', vert: 'vPbr = pbr; vFini = fini;', pars: FINI, uniforms: { uDecal: DECAL }, color: 'finition(diffuseColor.rgb);', normal: 'normal = bumpy(normal, fB, 1.); nonPerturbedNormal = normal;',
  rough: 'roughnessFactor = clamp(vPbr.x + fR, .05, 1.);', glow: 'totalEmissiveRadiance += diffuseColor.rgb * (vPbr.x < 0. ? vec3(-5. * vPbr.x) : uFill);', metal: 'metalnessFactor = clamp(vPbr.y + fM, 0., 1.);', coat: 'material.clearcoat *= vPbr.z;',
});

// Sans décor autour (garage du téléphone) : un petit bruit, pas d'occlusion, pas de brume, une lumière d'appoint neutre
export function studio() {
  if (!U.uNoise.value) { const n = 128, d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n, i = (y * n + x) * 4; d[i] = clamp(0.5 + layers(u, v, 4, 4) * 0.72, 0, 1) * 255; d[i + 1] = clamp(0.5 + layers(u + 0.37, v + 0.11, 8, 3) * 0.78, 0, 1) * 255; d[i + 2] = clamp(1 - Math.abs(layers(u + 0.71, v + 0.53, 5, 3)) * 3.2, 0, 1) * 255; d[i + 3] = 255; } U.uNoise.value = Object.assign(new THREE.DataTexture(d, n, n), { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, needsUpdate: true }); }
  if (!U.uAO.value) U.uAO.value = Object.assign(new THREE.DataTexture(new Uint8Array([255, 0, 0, 255]), 1, 1), { needsUpdate: true }); U.uFill.value.set(0.05, 0.05, 0.06); U.uNet.value = 1; // pas de flou de vitesse ici : la transparence sert à voir la page derrière
}

// ---------- Développement du film : ce que voit la caméra → l'image à l'écran ----------
const TRI = new THREE.BufferGeometry(); TRI.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const pass = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `varying vec2 vUv;\n${fragmentShader}` });
export function makeFilm(renderer) {
  const F = THREE.HalfFloatType, rt = new THREE.WebGLRenderTarget(4, 4, { type: F, samples: 4 }); rt.depthTexture = new THREE.DepthTexture(4, 4);
  const amb = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), q = new THREE.WebGLRenderTarget(4, 4, { type: F, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), r = new THREE.WebGLRenderTarget(4, 4, { type: F, depthBuffer: false });
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene = new THREE.Scene(), quad = new THREE.Mesh(TRI); quad.frustumCulled = false; scene.add(quad);
  const V2 = () => ({ value: new THREE.Vector2() }), uSunP = { value: new THREE.Vector3() }, uAsp = { value: 1 };
  // Quart de taille : ce qui éblouit (couleur) et le ciel visible près du soleil (alpha)
  const bright = pass({ tC: { value: rt.texture }, tD: { value: rt.depthTexture }, uPx: V2(), uSunP, uAsp }, /* glsl */`uniform sampler2D tC, tD; uniform vec2 uPx; uniform vec3 uSunP; uniform float uAsp;
    void main() { vec3 c = vec3(0.); for (int i = 0; i < 4; i++) c += min(texture2D(tC, vUv + (vec2(float(i & 1), float(i >> 1)) * 2. - 1.) * uPx).rgb, vec3(24.)); c *= .25; float l = max(c.r, max(c.g, c.b));
      vec2 d = (vUv - uSunP.xy) * vec2(uAsp, 1.); gl_FragColor = vec4(c * smoothstep(1.1, 3.6, l), step(.99999, texture2D(tD, vUv).r) * exp(-dot(d, d) * 5.)); }`);
  // [10] RAYONS DE SOLEIL entre les arbres, et halo doux des lumières vives
  const glow = pass({ tQ: { value: q.texture }, uSunP, uPx: V2() }, /* glsl */`uniform sampler2D tQ; uniform vec3 uSunP; uniform vec2 uPx;
    vec3 blur(float l) { vec2 o = uPx * exp2(l) * .75; return (textureLod(tQ, vUv + o, l).rgb + textureLod(tQ, vUv - o, l).rgb + textureLod(tQ, vUv + vec2(o.x, -o.y), l).rgb + textureLod(tQ, vUv + vec2(-o.x, o.y), l).rgb) * .25; }
    void main() { vec3 b = blur(1.) * .34 + blur(2.) * .26 + blur(3.) * .2 + blur(4.) * .13 + blur(5.) * .07; float ray = 0.;
      if (uSunP.z > .001) { vec2 d = (uSunP.xy - vUv) / 26., p = vUv + d * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); float w = 1.; for (int i = 0; i < 26; i++) { ray += textureLod(tQ, p, 0.).a * w; w *= .965; p += d; } ray *= uSunP.z / 17.; }
      gl_FragColor = vec4(b, ray); }`);
  // [4] Occlusion ambiante d'écran, pour les arènes : tout objet posé assombrit son pied, même s'il bouge
  const contact = pass({ tD: { value: rt.depthTexture }, uIP: { value: new THREE.Matrix4() }, uR: { value: V2().value.set(1.3, 1) }, uAsp }, /* glsl */`uniform sampler2D tD; uniform mat4 uIP; uniform vec2 uR; uniform float uAsp;
    vec3 at(vec2 u) { vec4 p = uIP * vec4(vec3(u, texture2D(tD, u).r) * 2. - 1., 1.); return p.xyz / p.w; }
    void main() { if (texture2D(tD, vUv).r > .99999) { gl_FragColor = vec4(1.); return; } vec3 p = at(vUv), n = normalize(cross(dFdx(p), dFdy(p))); float r = uR.x * uR.y / -p.z, a = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, o = 0.;
      for (int i = 0; i < 10; i++) { float t = (float(i) + .5) / 10., g = a + float(i) * 2.39996; vec3 q = at(vUv + vec2(cos(g) / uAsp, sin(g)) * r * t) - p; float l = length(q); o += max(0., dot(q, n) / (l + .01) - .10) * smoothstep(uR.x * 1.7, uR.x * .2, l); }
      gl_FragColor = vec4(clamp(1. - o * .19, 0., 1.)); }`);
  const print = pass({ tA: { value: amb.texture }, uAmb: { value: 0 }, uDof: { value: new THREE.Vector4() }, uNF: V2(), uPx: V2(), tC: { value: rt.texture }, tD: { value: rt.depthTexture }, tG: { value: r.texture }, uInv: { value: new THREE.Matrix4() }, uPrev: { value: new THREE.Matrix4() }, uBlur: { value: 0 }, uRush: { value: 0 }, uExp: { value: 1.35 }, uSunC: U.uSunC, uT: U.uT, uCold: { value: 0 }, uAsp }, /* glsl */`uniform sampler2D tC, tD, tG; uniform mat4 uInv, uPrev; uniform sampler2D tA; uniform float uBlur, uRush, uExp, uT, uCold, uAsp, uAmb; uniform vec2 uPx, uNF; uniform vec4 uDof; uniform vec3 uSunC;
    vec3 aces(vec3 c) { // [12] courbe ACES
      c = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777) * c; c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .432951) + .238081);
      return clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * c, 0., 1.); }
    float dice(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float lum(vec3 c) { float l = dot(c, vec3(.299, .587, .114)); return sqrt(l / (l + .35)); }
    void main() {
      vec4 c0 = texture2D(tC, vUv);
      { // Lissage des bords en escalier, après coup : bien moins cher que huit fois plus de points
        float m = lum(c0.rgb), a = lum(texture2D(tC, vUv + vec2(-uPx.x, uPx.y)).rgb), b = lum(texture2D(tC, vUv + uPx).rgb), c = lum(texture2D(tC, vUv - uPx).rgb), d = lum(texture2D(tC, vUv + vec2(uPx.x, -uPx.y)).rgb), lo = min(m, min(min(a, b), min(c, d))), hi = max(m, max(max(a, b), max(c, d)));
        if (hi - lo > max(.035, hi * .09)) { vec2 g = vec2((c + d) - (a + b), (a + c) - (b + d)); g = clamp(g / (min(abs(g.x), abs(g.y)) + max((a + b + c + d) * .03, .008)), -6., 6.) * uPx; vec3 u = .5 * (min(texture2D(tC, vUv - g * .1667).rgb, vec3(12.)) + min(texture2D(tC, vUv + g * .1667).rgb, vec3(12.))), v = u * .5 + .25 * (min(texture2D(tC, vUv - g * .5).rgb, vec3(12.)) + min(texture2D(tC, vUv + g * .5).rgb, vec3(12.))); float q = lum(v); c0.rgb = q < lo || q > hi ? u : v; } }
      vec2 e = vUv - .5; float edge = dot(e, e);
      // [11] FLOU DE MOUVEMENT : chaque pixel est étiré selon son vrai déplacement depuis l'image précédente
      vec2 v = vec2(0.); if (uBlur > 0.) { vec4 w = uInv * vec4(vec3(vUv, texture2D(tD, vUv).r) * 2. - 1., 1.); vec4 p = uPrev * (w / w.w); if (p.w > 0.) v = (vUv - (p.xy / p.w * .5 + .5)) * uBlur; }
      v += e * smoothstep(.10, .5, edge) * uRush; float l = length(v); v *= min(1., .05 / max(l, 1e-5)) * c0.a * smoothstep(.0, .05, edge);
      vec3 c = c0.rgb; if (dot(v, v) > 1e-7) { float n = 1., j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); for (int i = 0; i < 8; i++) { vec4 s = textureLod(tC, clamp(vUv + v * ((float(i) + j) / 8. - .5), .001, .999), 0.); float k = .02 + s.a; c += min(s.rgb, vec3(30.)) * k; n += k; } c /= n; }
      if (uDof.w > 0.) { // Mise au point : le fond de la map devient doux, comme avec un vrai objectif
        float d = 2. * uNF.x * uNF.y / (uNF.y + uNF.x - (2. * texture2D(tD, vUv).r - 1.) * (uNF.y - uNF.x)), k = smoothstep(uDof.y, uDof.z, d) * uDof.w; if (k > .0004) { float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, n = 1.; for (int i = 0; i < 12; i++) { float a = j + float(i) * 2.39996, t = sqrt((float(i) + .5) / 12.); vec2 u = clamp(vUv + vec2(cos(a) / uAsp, sin(a)) * t * k, .001, .999); float z = 2. * uNF.x * uNF.y / (uNF.y + uNF.x - (2. * textureLod(tD, u, 0.).r - 1.) * (uNF.y - uNF.x)), w = .04 + smoothstep(uDof.y, uDof.z, z); c += min(textureLod(tC, u, 0.).rgb, vec3(14.)) * w; n += w; } c /= n; } }
      if (uAmb > 0.) { vec2 o = uPx * 1.6; float a = (texture2D(tA, vUv + o).r + texture2D(tA, vUv - o).r + texture2D(tA, vUv + vec2(o.x, -o.y)).r + texture2D(tA, vUv + vec2(-o.x, o.y)).r) * .25; c *= mix(1., a, uAmb * (1. - smoothstep(1.2, 3.5, max(c.r, c.g)))); }
      vec4 g = texture2D(tG, vUv); c += g.rgb * .85 + uSunC * vec3(1., .82, .6) * g.a * .085;
      c = aces(c * uExp);
      // [12] ÉTALONNAGE : ombres légèrement froides, lumières chaudes, couleurs denses, vignettage et grain très fin
      float y = dot(c, vec3(.2126, .7152, .0722)); c += mix(vec3(-.004, .002, .014), mix(vec3(.022, .006, -.020), vec3(.010, .002, .004), uCold), smoothstep(.05, .75, y)); c = mix(vec3(y), c, 1.17); c = mix(c, c * c * (3. - 2. * c), .16);
      c *= 1. - smoothstep(.14, .62, edge) * .28; c = pow(max(c, 0.), vec3(1. / 2.2)); c += (dice(gl_FragCoord.xy + fract(uT) * 61.7) - .5) * .024;
      gl_FragColor = vec4(c, 1.); }`);
  const draw = (m, target) => { quad.material = m; renderer.setRenderTarget(target); renderer.render(scene, cam); };
  let size = '', samples = 4; const vp = new THREE.Matrix4(), s = new THREE.Vector3(), f = new THREE.Vector3();
  return {
    rt, print, dispose() { for (const t of [rt, q, r, amb]) t.dispose(); rt.depthTexture.dispose(); for (const m of [bright, glow, contact, print]) m.dispose(); },
    // view : garde la caméra de l'image précédente ; box : place sur l'écran ; o : { ratio, dt, speed, quality }
    shot(world, camera, view, [x, y, w, h], { ratio = 1, dt = 1 / 60, speed = 0, still = false, quality = 0, fine: samples0 = 2, contact: ao = 0, focus = null } = {}) {
      const W = Math.max(8, Math.round(w * ratio)), H = Math.max(8, Math.round(h * ratio)), n = quality > 0 ? 0 : samples0, sig = W + 'x' + H + 'x' + n;
      if (sig !== size) { size = sig; if (n !== samples) { samples = n; rt.samples = n; rt.dispose(); } rt.setSize(W, H); q.setSize(W >> 2, H >> 2); r.setSize(W >> 2, H >> 2); amb.setSize(W >> 1, H >> 1); bright.uniforms.uPx.value.set(1 / W, 1 / H); glow.uniforms.uPx.value.set(4 / W, 4 / H); print.uniforms.uPx.value.set(1 / W, 1 / H); }
      uAsp.value = W / H; renderer.setRenderTarget(rt); renderer.render(world, camera);
      // Où est le soleil dans l'image, et le voit-on ?
      s.copy(U.uSun.value).multiplyScalar(1500).add(camera.position).project(camera); camera.getWorldDirection(f); const face = f.dot(U.uSun.value), out = Math.max(Math.abs(s.x), Math.abs(s.y));
      uSunP.value.set(s.x * 0.5 + 0.5, s.y * 0.5 + 0.5, face > 0 ? smooth(0.15, 0.6, face) * smooth(1.9, 1.05, out) : 0);
      draw(bright, q); draw(glow, r); print.uniforms.uAmb.value = ao; if (ao) { contact.uniforms.uIP.value.copy(camera.projectionMatrixInverse); contact.uniforms.uR.value.y = camera.projectionMatrix.elements[5] * 0.5; draw(contact, amb); }
      print.uniforms.uNF.value.set(camera.near, camera.far); focus ? print.uniforms.uDof.value.set(0, ...focus) : print.uniforms.uDof.value.set(0, 0, 0, 0);
      vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); const film = (view.film ||= { prev: new THREE.Matrix4(), at: new THREE.Vector3(1e9, 0, 0) }), cut = film.at.distanceTo(camera.position) > 12;
      print.uniforms.uInv.value.copy(vp).invert(); print.uniforms.uPrev.value.copy(film.prev); print.uniforms.uBlur.value = cut || still ? 0 : Math.min(1.6, 1.25 / 60 / Math.max(dt, 0.004)); print.uniforms.uRush.value = still ? 0 : 0.075 * smooth(0.55, 1.35, speed); film.prev.copy(vp); film.at.copy(camera.position);
      renderer.setRenderTarget(null); renderer.setViewport(x, y, w, h); renderer.setScissor(x, y, w, h); draw(print, null);
    },
  };
}
