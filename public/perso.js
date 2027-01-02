// Personnages, squelettes et objets 3D. Modèles KayKit de Kay Lousberg (CC0), allégés ; animations partagées.
// Les joueurs, eux, sont calculés dans humain.js : on ne prend ici que les animations.
import * as THREE from '/three.module.js';
import { GLTFLoader } from '/GLTFLoader.js';
import { clone as cloneRig } from '/SkeletonUtils.js';
import { mergeGeometries } from '/BufferGeometryUtils.js';
import { humain, retarget, TALL } from '/humain.js';
import { pbr } from '/film.js';

const loader = new GLTFLoader(), load = f => loader.loadAsync(`/${f}.glb`);
// Les fichiers réunissent plusieurs squelettes : le chargeur numérote les os en double, on leur rend leur nom
const named = g => { g.scene.traverse(o => { if (o.isBone || o.type === 'Object3D' || o.isGroup) o.name = o.name.replace(/_\d+$/, ''); }); return g; };
let K = null;
try { const [os, gestes, tombes, armes] = await Promise.all(['squelettes', 'gestes', 'cimetiere', 'armes'].map(load)); named(os); K = { os, gestes, tombes, armes, clips: Object.fromEntries(gestes.animations.map(a => [a.name, a])) }; } catch (e) { console.error('modèles 3D absents, personnages simples', e); }
export const ready = !!K;

const HIGH = /^(spine|chest|head|upperarm|lowerarm|wrist|hand|elbow|control-?hand|control-?elbow)/i, parts = new Map();
const part = (name, up, arme) => { const k = name + up + arme; if (!parts.has(k)) { const c = retarget(K.clips[name], name, arme); parts.set(k, new THREE.AnimationClip(k, c.duration, c.tracks.filter(t => HIGH.test(t.name) === !!up))); } return parts.get(k); };
const pick = (file, name) => file.scene.children.find(o => o.name === name) || file.scene.getObjectByName(name);

/** Un joueur. size : taille à l'écran ; weapon : 'crossbow' ou rien ; fin : mailles serrées, pour les gros plans ;
 *  large : carrure, un peu forcée quand la caméra est loin ; medaille : couleur du métal. */
export function hero(look, { size = 1, weapon = null, shadow = true, fin = false, large = 1, medaille = null } = {}) {
  const g = new THREE.Group(), rig = new THREE.Group(), { mesh, bones, sole, hold } = humain(look, { shadow, fin, medaille }), junk = [mesh.geometry, mesh.skeleton], bone = n => bones[n.replace('.', '')], head = bones.head;
  let w = null; if (weapon) {
    w = pick(K.armes, weapon).clone(true); w.traverse(o => { if (o.isMesh) { o.material = armMat(o.material); o.castShadow = shadow; } }); w.position.set(0, 0, 0); w.rotation.y = Math.PI / 2; w.scale.setScalar(0.62); bones.handslotr.add(w); }
  rig.add(mesh); rig.scale.setScalar(size * 2.3 / TALL); rig.scale.x *= large; rig.scale.z *= large; g.add(rig);
  const mix = new THREE.AnimationMixer(mesh), acts = new Map(), act = (n, up) => { const k = n + up; if (!acts.has(k)) { const a = mix.clipAction(part(n, up, !!weapon)); acts.set(k, a); } return acts.get(k); };
  const now = { 0: null, 1: null }, set = (n, up, fade = 0.14, once = false) => { const a = act(n, up); if (now[up] === a) return a; a.reset().setEffectiveWeight(1); a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = once; a.fadeIn(fade).play(); now[up]?.fadeOut(fade); now[up] = a; return a; };
  let shot = 0, hitAt = 0; set('Idle', 0); set('Idle', 1);
  return { g, rig, head, bone, mix, height: 2.55 * size, junk,
    // v : vitesse ; air, dash, fall, dance, aim : ce que fait le joueur
    update(dt, { v = 0, air = false, fall = false, dash = false, dance = false, aim = false, push = false, sit = false, pose = null, once = false } = {}) {
      if (pose) { set(pose, 0, 0.12, once); set(pose, 1, 0.12, once); mix.update(dt); if (w) { if (/Ranged|Idle/.test(pose)) hold(w, pose !== 'Idle', dt); else w.quaternion.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, Math.PI / 2); } return sole(!/^(Death|Taunt|Jump)/.test(pose)); }
      const base = sit ? 'Sit_Chair_Idle' : dance ? 'Cheer' : fall || air ? 'Jump_Idle' : dash ? 'Running_B' : v > 0.9 ? 'Running_A' : 'Idle', a = set(base, 0); a.timeScale = base.startsWith('Run') ? Math.min(2, Math.max(0.7, v / (4.5 * rig.scale.z))) : dance ? 1.3 : 1;
      shot = Math.max(0, shot - dt); hitAt = Math.max(0, hitAt - dt); const up = hitAt ? 'Hit_A' : aim ? (shot ? '1H_Ranged_Shoot' : '1H_Ranged_Aiming') : dash || push ? 'Block' : base, u = set(up, 1, 0.1); if (up === base) u.timeScale = a.timeScale; if (u !== a && up === base) u.time = a.time; mix.update(dt); if (w) hold(w, aim, dt); sole(!(sit || fall || air), base.startsWith('Run') ? 0.07 : 0); },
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
