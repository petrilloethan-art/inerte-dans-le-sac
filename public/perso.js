// Personnages, squelettes et objets 3D. Modèles KayKit de Kay Lousberg (CC0), allégés ; animations partagées.
// Chaque joueur garde son visage, son chapeau, ses lunettes et ses couleurs, posés sur un corps animé.
import * as THREE from '/three.module.js';
import { GLTFLoader } from '/GLTFLoader.js';
import { clone as cloneRig } from '/SkeletonUtils.js';
import { mergeGeometries } from '/BufferGeometryUtils.js';
import { merge, headParts } from '/rides.js';
import { pbr } from '/film.js';

const loader = new GLTFLoader(), load = f => loader.loadAsync(`/${f}.glb`);
// Les fichiers réunissent plusieurs squelettes : le chargeur numérote les os en double, on leur rend leur nom
const named = g => { g.scene.traverse(o => { if (o.isBone || o.type === 'Object3D' || o.isGroup) o.name = o.name.replace(/_\d+$/, ''); }); return g; };
let K = null;
try { const [heros, os, gestes, tombes, armes] = await Promise.all(['heros', 'squelettes', 'gestes', 'cimetiere', 'armes'].map(load)); [heros, os].forEach(named); K = { heros, os, gestes, tombes, armes, clips: Object.fromEntries(gestes.animations.map(a => [a.name, a])) }; } catch (e) { console.error('modèles 3D absents, personnages simples', e); }
export const ready = !!K;

const HIGH = /^(spine|chest|head|upperarm|lowerarm|wrist|hand|elbow|control-?hand|control-?elbow)/i, parts = new Map();
const part = (name, up) => { const k = name + up; if (!parts.has(k)) { const c = K.clips[name]; parts.set(k, new THREE.AnimationClip(k, c.duration, c.tracks.filter(t => HIGH.test(t.name) === !!up))); } return parts.get(k); };
const pick = (file, name) => file.scene.children.find(o => o.name === name) || file.scene.getObjectByName(name);

// ----- Les vêtements prennent la couleur choisie ; le cuir, le métal et la peau restent -----
const cloth = new Map();
function dyed(map, color, key) {
  const k = key + color; if (cloth.has(k)) return cloth.get(k);
  const c = document.createElement('canvas'), n = 256, g = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = n; g.drawImage(map.image, 0, 0, n, n); const d = g.getImageData(0, 0, n, n), q = d.data, T = new THREE.Color(color).convertLinearToSRGB();
  for (let i = 0; i < q.length; i += 4) { const r = q[i] / 255, v = q[i + 1] / 255, b = q[i + 2] / 255, hi = Math.max(r, v, b), lo = Math.min(r, v, b), s = hi ? (hi - lo) / hi : 0; if (s < 0.22) continue; const h = hi === r ? ((v - b) / (hi - lo) + 6) % 6 : hi === v ? 2 + (b - r) / (hi - lo) : 4 + (r - v) / (hi - lo); if (h > 0.18 && h < 0.86) continue; const l = Math.min(1.25, 0.45 + hi * 0.95); q[i] = T.r * l * 255; q[i + 1] = T.g * l * 255; q[i + 2] = T.b * l * 255; }
  g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; cloth.set(k, t); return t;
}
const BODIES = ['Rogue', 'Hooded', 'Mage', 'Rogue', 'Hooded', 'Mage', 'Rogue', 'Hooded'], joined = new Map();
// Réunit les morceaux d'un corps en deux maillages : le haut et les jambes
function pieces(name) {
  if (joined.has(name)) return joined.get(name); const src = pick(K.heros, name), top = [], low = []; let skin = null, map = null;
  src.traverse(o => { if (!o.isSkinnedMesh) return; skin ||= o; map ||= o.material.map; if (/Body|Arm/.test(o.name)) top.push(o.geometry); else if (/Leg/.test(o.name)) low.push(o.geometry); });
  const out = { src, skin, map, top: mergeGeometries(top), low: mergeGeometries(low) }; joined.set(name, out); return out;
}

/** Un joueur. size : taille à l'écran ; weapon : 'crossbow' ou rien. */
export function hero(look, { size = 1, weapon = null, headMat, shadow = true } = {}) {
  const { COLORS } = window.Looks, at = i => COLORS[(i | 0) % COLORS.length], name = BODIES[(look?.top | 0) % BODIES.length], P = pieces(name), g = new THREE.Group(), rig = cloneRig(P.src), junk = [], gone = []; let bones = null;
  rig.traverse(o => { if (o.isSkinnedMesh) bones ||= o.skeleton; if (o.isMesh) gone.push(o); }); gone.forEach(o => o.removeFromParent());
  // Casque, visage et morceaux du modèle sont retirés : on remet un corps en deux pièces et la tête du joueur
  for (const [geo, col, k] of [[P.top, at(look?.topC), 'haut'], [P.low, at(look?.pantsC), 'bas']]) { const mat = pbr({ map: dyed(P.map, col, name + k), roughness: 0.78 }, { key: 'flat' }), m = new THREE.SkinnedMesh(geo, mat); m.bind(bones, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = shadow; rig.add(m); junk.push(mat); }
  const bone = n => bones.bones.find(b => b.name === n), head = new THREE.Mesh(merge(headParts(look)), headMat); head.scale.setScalar(0.56); head.position.set(0, 0.5, 0.03); head.castShadow = head.receiveShadow = shadow; bone('head').add(head); junk.push(head.geometry);
  const held = bone('handslotr') || bone('handslot.r') || bone('handr'); if (weapon && held) { const w = pick(K.armes, weapon).clone(true); w.traverse(o => { if (o.isMesh) { o.material = armMat(o.material); o.castShadow = shadow; } }); w.position.set(0, 0, 0); held.add(w); }
  rig.scale.setScalar(size); g.add(rig);
  const mix = new THREE.AnimationMixer(rig), acts = new Map(), act = (n, up) => { const k = n + up; if (!acts.has(k)) { const a = mix.clipAction(part(n, up)); acts.set(k, a); } return acts.get(k); };
  const now = { 0: null, 1: null }, set = (n, up, fade = 0.14, once = false) => { const a = act(n, up); if (now[up] === a) return a; a.reset().setEffectiveWeight(1); a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = once; a.fadeIn(fade).play(); now[up]?.fadeOut(fade); now[up] = a; return a; };
  let shot = 0, hitAt = 0; set('Idle', 0); set('Idle', 1);
  return { g, rig, head, bone, mix, height: 2.55 * size, junk,
    // v : vitesse ; air, dash, fall, dance, aim : ce que fait le joueur
    update(dt, { v = 0, air = false, fall = false, dash = false, dance = false, aim = false, push = false, sit = false, pose = null, once = false } = {}) {
      if (pose) { set(pose, 0, 0.12, once); set(pose, 1, 0.12, once); return mix.update(dt); }
      const base = sit ? 'Sit_Chair_Idle' : dance ? 'Cheer' : fall || air ? 'Jump_Idle' : dash ? 'Running_B' : v > 0.9 ? 'Running_A' : 'Idle', a = set(base, 0); a.timeScale = base.startsWith('Run') ? Math.min(2, Math.max(0.7, v / 7.5)) : dance ? 1.3 : 1;
      shot = Math.max(0, shot - dt); hitAt = Math.max(0, hitAt - dt); const up = hitAt ? 'Hit_A' : aim ? (shot ? '1H_Ranged_Shoot' : '1H_Ranged_Aiming') : dash || push ? 'Block' : base, u = set(up, 1, 0.1); if (up === base) u.timeScale = a.timeScale; if (u !== a && up === base) u.time = a.time; mix.update(dt); },
    shoot() { shot = 0.3; const a = act('1H_Ranged_Shoot', 1); a.reset().setEffectiveWeight(1).play(); a.time = 0.08; }, hit() { hitAt = 0.35; },
    dispose() { mix.stopAllAction(); junk.forEach(o => o.dispose?.()); } };
}
const mats = new Map(), armMat = m => { if (!mats.has(m.uuid)) mats.set(m.uuid, pbr({ map: m.map, roughness: 0.75 }, { key: 'flat' })); return mats.get(m.uuid); };

// ----- Foules animées : on fige quelques poses de la marche, puis on dessine tout le monde d'un coup -----
const crowds = new Map();
/** Poses figées d'un squelette : [géométries], à utiliser dans des InstancedMesh. */
export function poses(name, clip = 'Walking_D_Skeletons', n = 10) {
  const k = name + clip; if (crowds.has(k)) return crowds.get(k); const rig = cloneRig(pick(K.os, name)), mix = new THREE.AnimationMixer(rig), c = K.clips[clip], meshes = [], v = new THREE.Vector3(); let map = null; mix.clipAction(c).play(); rig.traverse(o => { if (o.isSkinnedMesh) { meshes.push(o); map ||= o.material.map; } });
  const out = Array.from({ length: n }, (_, f) => { mix.setTime(f / n * c.duration); rig.updateMatrixWorld(true); meshes.forEach(m => m.skeleton.update());
    const g = mergeGeometries(meshes.map(m => { const s = m.geometry, q = new THREE.BufferGeometry(), p = new Float32Array(s.attributes.position.count * 3); for (let i = 0; i < s.attributes.position.count; i++) { m.getVertexPosition(i, v); v.toArray(p, i * 3); } q.setAttribute('position', new THREE.BufferAttribute(p, 3)); const n = s.attributes.position.count, uv = new Float32Array(n * 2), U = s.attributes.uv; if (U) for (let i = 0; i < n; i++) { uv[i * 2] = U.getX(i); uv[i * 2 + 1] = U.getY(i); } q.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); q.setIndex(s.index ? Array.from(s.index.array) : Array.from({ length: n }, (_, i) => i)); return q; })); g.computeVertexNormals(); return g; });
  const r = { frames: out, map, time: c.duration, n }; crowds.set(k, r); return r;
}
export const skinOf = (map, o = {}) => pbr({ map, roughness: 0.8, ...o }, { key: 'flat' });

// ----- Objets du décor : chaque modèle répété est dessiné en une fois -----
/** place(scene, { grave_A: [[x, z, angle, taille, y]] }) */
export function place(scene, list, { mat = null, layers = [4], shadow = true } = {}) {
  const all = [], M = new THREE.Matrix4(), T = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
  for (const [name, at] of Object.entries(list)) { const src = pick(K.tombes, name); if (!src || !at.length) continue; src.updateMatrixWorld(true); const home = new THREE.Matrix4().copy(src.parent.matrixWorld).invert();
    src.traverse(o => { if (!o.isMesh) return; const im = new THREE.InstancedMesh(o.geometry, mat || armMat(o.material), at.length), L = new THREE.Matrix4().multiplyMatrices(home, o.matrixWorld); at.forEach(([x, z, a = 0, s = 1, y = 0], i) => im.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), Q.setFromAxisAngle(UP, a), new THREE.Vector3(s, s, s)).multiply(T.copy(L)))); im.castShadow = im.receiveShadow = shadow; im.frustumCulled = false; layers.forEach(l => im.layers.enable(l)); scene.add(im); all.push(im); }); }
  return { all, dispose() { all.forEach(o => o.dispose()); } };
}
