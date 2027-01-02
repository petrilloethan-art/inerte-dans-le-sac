// Véhicules calculés : chaque modèle, chaque roue et chaque tenue se construisent, tiennent dans les bornes, et le pilote conduit vraiment.
const assert = require('assert'), fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const PUB = path.join(__dirname, '..', 'public'), THREE_DIR = path.join(path.dirname(require.resolve('three')), '..', 'build'), deja = new Map();
// Le navigateur lit « /fichier.js » ; ici on le cherche dans public
const lien = s => { if (s.startsWith('/three.')) return pathToFileURL(path.join(THREE_DIR, s)).href; if (!deja.has(s)) deja.set(s, 'data:text/javascript;base64,' + Buffer.from(fs.readFileSync(path.join(PUB, s), 'utf8').replace(/from '(\/[\w.-]+\.js)'/g, (_, f) => `from '${lien(f)}'`)).toString('base64')); return deja.get(s); };
globalThis.window = {}; new Function('window', fs.readFileSync(path.join(PUB, 'look.js'), 'utf8'))(window);

(async () => {
  const THREE = await import(lien('/three.module.js')), { buildRide, fineWheel } = await import(lien('/rides.js')), V = await import(lien('/vehicules.js')), { buildCopter } = V, mat = new THREE.MeshBasicMaterial(), v = new THREE.Vector3();
  const NOMS = ['kart', 'moto', 'quad', 'cabriolet', 'baignoire'], sain = (g, nom) => { for (const [k, a] of Object.entries(g.attributes)) assert(a.array.every(Number.isFinite), `${nom} : ${k} invalide`); const n = g.attributes.position.count; for (const i of g.index.array) assert(i < n, nom + ' : indice'); return g.index.count / 3; };
  // Une fois tout préparé, une partie s'ouvre vite, même avec dix couples véhicule et couleur jamais vus : à mesurer avant les autres essais, qui les peignent tous
  let pas = 0; for (const _ of V.prepare()) pas++; assert(pas > 30, 'préparation en petites étapes');
  const t = performance.now(), neufs = new Set(); for (let i = 0; i < 10; i++) { const r = buildRide({ ride: i % 5, rideC: i, top: 1 }, mat); neufs.add(r.body.geometry); r.dispose(); } const ms = performance.now() - t; assert.equal(neufs.size, 10); assert(ms < 500, `dix véhicules en ${Math.round(ms)} ms`);
  // Encombrement des anciens véhicules, d'après les règles de la course : environ 4 de large, 6 de long
  const roues = [0, 1, 2, 3, 4].map(i => { const g = fineWheel(i), t = sain(g, 'roue ' + i); g.computeBoundingBox(); const b = g.boundingBox; assert(Math.abs(b.max.y - 1) < 0.09 && Math.abs(b.min.y + 1) < 0.09, `roue ${i} : rayon ${b.max.y}`); assert(b.max.x < 0.48 && Math.abs(b.max.x + b.min.x) < 0.03, `roue ${i} : largeur ${b.max.x}`); assert(t < 1200, `roue ${i} : ${t} triangles`); assert.equal(fineWheel(i), g, 'une seule roue en mémoire'); return t; });
  const tenues = Array.from({ length: 12 }, (_, i) => Object.fromEntries(Object.entries({ hat: 10, glasses: 6, top: 8, pants: 7, shoes: 5, hair: 7, face: 5, skin: 6, topC: 10 }).map(([k, n]) => [k, (i * 7 + k.length * (i + 1)) % n]))); tenues.push({ top: 7, pants: 6, shoes: 1, hat: 9 }, { top: 3, pants: 3, hair: 2, shoes: 4 }, {}, undefined);
  let most = 0; const seul = [];
  for (let ride = 0; ride < 5; ride++) for (let w = 0; w < 5; w++) tenues.forEach((t, n) => {
    if (w && n % 5 !== w) return; const nom = `${NOMS[ride]}, roue ${w}, tenue ${n}`, r = buildRide({ ...t, ride, wheels: w, rideC: n % 10 }, mat), meshes = []; r.g.updateMatrixWorld(true); r.g.traverse(o => { if (o.isMesh) meshes.push(o); });
    assert(meshes.length <= 3, `${nom} : ${meshes.length} maillages`); let tris = roues[w] * r.wheels.length; for (const m of meshes) tris += sain(m.geometry, nom); most = Math.max(most, tris); seul[ride] = Math.max(seul[ride] || 0, tris); assert(tris < 18500, `${nom} : ${tris} triangles`);
    for (const k of ['pbr', 'fini', 'color']) assert(r.body.geometry.attributes[k], k);
    const b = new THREE.Box3().setFromObject(r.body), s = b.getSize(new THREE.Vector3()); assert(s.z > 4.6 && s.z < 6.5, `${nom} : longueur ${s.z}`); assert(s.x > 1.5 && s.x < 4.2, `${nom} : largeur ${s.x}`); assert(b.min.y > 0.2 && b.max.y < 3.6, `${nom} : hauteur ${b.min.y} à ${b.max.y}`);
    const p = new THREE.Box3().setFromObject(r.man); assert(p.max.y > 3.3 && p.max.y < 6.1, `${nom} : sommet du pilote à ${p.max.y}`); assert(p.min.y > 0.3, `${nom} : pied du pilote à ${p.min.y}`); assert(Math.abs(p.min.x) < 1.8 && p.max.x < 1.8 && p.min.z > -2.9 && p.max.z < 2.9, nom + ' : le pilote déborde');
    // Les roues touchent le sol, sans s'y enfoncer
    for (const o of r.wheels) { assert(Math.abs(o.w.position.y - o.r) < 1e-6, nom + ' : roue en l’air'); assert(o.roll.isObject3D && o.w.scale.y === o.r); } assert.equal(r.style, w); assert.equal(r.wheels.length, ride === 1 ? 2 : 4); assert(r.lamps.every(l => l.length === 3));
    // Les mains tiennent le volant ou le guidon : la peau touche la prise, des deux côtés ; les pieds atteignent leur appui
    assert(r.prise.ecart < 0.12, `${nom} : main à ${r.prise.ecart} de la prise`); assert(r.prise.pied < 0.16, `${nom} : pied à ${r.prise.pied} de son appui`);
    const [x, y, z] = r.prise.main, milieu = ride === 3 ? 0.58 : 0, a = r.man.geometry.attributes.position, fer = r.body.geometry.attributes.position; for (const sx of [x, 2 * milieu - x]) { const pres = q => { let d = 9; for (let i = 0; i < q.count; i++) d = Math.min(d, Math.hypot(q.getX(i) - sx, q.getY(i) - y, q.getZ(i) - z)); return d; }; assert(pres(a) < 0.16, `${nom} : main gauche ou droite à ${pres(a)}`); assert(pres(fer) < 0.2, `${nom} : pas de volant sous la main`); }
    const avant = r.body.geometry; let fini = false; avant.addEventListener('dispose', () => { fini = true; }); r.dispose(); assert(!fini, 'la carrosserie partagée reste en mémoire');
  });
  // La couleur choisie se voit, la même couleur ne se calcule qu'une fois ; les choix inconnus ne cassent rien
  const c = i => buildRide({ ride: 0, rideC: i }, mat).body.geometry; assert.equal(c(2), c(2)); assert(c(0).attributes.color.array.some((q, i) => Math.abs(q - c(5).attributes.color.array[i]) > 0.2)); assert.equal(c(0).attributes.position.array, c(5).attributes.position.array, 'formes partagées'); buildRide({ ride: 99, wheels: -3, rideC: 47 }, mat);
  for (const t of tenues) { const h = buildCopter(t, '#45a6ff', mat); let n = 0; h.g.traverse(o => { if (o.isMesh) n += sain(o.geometry, 'hélicoptère'); }); assert(n < 16500, `hélicoptère : ${n} triangles`); assert(h.rotor.isMesh); h.dispose(); }
  console.log(`OK véhicules : ${seul.map((n, i) => `${NOMS[i]} ${Math.round(n)}`).join(', ')} triangles au plus avec pilote et roues ; roues ${roues.join(', ')}`);
})().catch(e => { console.error(e); process.exit(1); });
