// La remise des prix sans écran : ordre et moments d'entrée, places, chemins, égalités, mode rapide, et des gestes où rien ne se traverse.
const assert = require('assert'), fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const PUB = path.join(__dirname, '..', 'public'), THREE_DIR = path.join(path.dirname(require.resolve('three')), '..', 'build');
const lien = s => (s.startsWith('/three.') ? pathToFileURL(path.join(THREE_DIR, s)).href : 'data:text/javascript;base64,' + Buffer.from(fs.readFileSync(path.join(PUB, s), 'utf8').replace(/from '(\/[\w.-]+\.js)'/g, (_, f) => `from '${lien(f)}'`)).toString('base64'));
globalThis.window = {}; new Function('window', fs.readFileSync(path.join(PUB, 'look.js'), 'utf8'))(window);
const liste = rangs => rangs.map((rank, i) => ({ id: 'j' + i, name: 'N' + i, rank, score: 100 - rank })), suite = n => liste(Array.from({ length: n }, (_, i) => i + 1));

(async () => {
  const F = await import(lien('/fin.js')), cas = [...Array.from({ length: 20 }, (_, i) => [`${i + 1} joueurs`, suite(i + 1)]),
    ['deux premiers', liste([1, 1, 3, 4])], ['trois premiers', liste([1, 1, 1, 4, 5])], ['deux deuxièmes', liste([1, 2, 2, 4])], ['trois troisièmes', liste([1, 2, 3, 3, 3, 6])], ['tous premiers', liste(Array(20).fill(1))], ['dix-neuf deuxièmes', liste([1, ...Array(19).fill(2)])], ['dix-huit troisièmes', liste([1, 2, ...Array(18).fill(3)])]];
  for (const fast of [false, true]) { const T = F.moments(fast);
    assert(T[3] < T[2] && T[2] < T[1], 'du 3e au 1er'); assert(Math.abs(T[1] - (fast ? 3 : 7.2)) < 0.01, 'le premier garde son moment'); assert(T[3] + 0.2 < T[2] - T.d + 1.2, 'le 2e attend son tour');
    for (const [nom, l] of cas) { const S = F.scene(l), E = F.entrees(S, fast), dit = `${nom}${fast ? ', rapide' : ''}`; assert.equal(S.gens.length, l.length, dit); assert.equal(new Set(S.gens.map(g => g.id)).size, l.length, dit);
      // Personne n'est sur la place d'un autre, ni sur un escalier, et chacun est posé sur quelque chose
      S.gens.forEach((a, i) => { S.gens.slice(i + 1).forEach(b => { const d = Math.hypot(a.x - b.x, a.z - b.z); assert(d > 2, `${dit} : ${a.id} et ${b.id} à ${d.toFixed(2)}`); }); assert(Math.abs(F.sol(S, a.x, a.z) - a.y) < 1e-6, `${dit} : ${a.id} flotte`); assert(Math.abs(a.x) + 1 <= S.demi, `${dit} : ${a.id} hors du cadre`);
        if (a.foule) { for (const b of Object.values(S.blocs)) assert(Math.abs(a.x - b.x) > b.w / 2 + (b.cote && Math.sign(a.x) === b.cote ? b.n * F.MARCHE.l : 0) + 1, `${dit} : ${a.id} dans le podium`); } });
      const B = Object.values(S.blocs); B.forEach((a, i) => B.slice(i + 1).forEach(b => assert(Math.abs(a.x - b.x) >= (a.w + b.w) / 2, `${dit} : blocs qui se touchent`)));
      // Arrivées dans l'ordre, dans des délais tenus
      const fin = r => S.gens.filter(g => g.rank === r).map(g => E.get(g.id)), der = L => Math.max(...L.map(e => e.la)), pre = L => Math.min(...L.map(e => e.la));
      for (const [a, b] of [[3, 2], [2, 1], [3, 1]]) if (fin(a).length && fin(b).length) assert(der(fin(a)) < pre(fin(b)), `${dit} : le ${a}e avant le ${b}e`);
      assert(der(fin(1)) < T[1] + (fast ? 0.9 : 1.7), `${dit} : vainqueur trop lent`); for (const r of [1, 2, 3]) for (const e of fin(r)) assert(e.part >= 0, `${dit} : entrée avant le début`);
      // Le chemin : pas de saut, pas de trou, et personne ne se marche dessus
      let avant = null; const dt = 1 / 60; for (let t = 0; t < T[1] + 3; t += dt) { const P = S.gens.map(g => F.marche(S, E, g, t)); for (const p of P) assert([p.x, p.y, p.z, p.ry, p.v].every(Number.isFinite), dit);
        if (avant) P.forEach((p, i) => { if (!p.vu || !avant[i].vu) return; const d = Math.hypot(p.x - avant[i].x, p.z - avant[i].z), h = Math.abs(p.y - avant[i].y); assert(d / dt < (fast ? 17 : 12.5), `${dit} : ${S.gens[i].id} file à ${(d / dt).toFixed(1)}`); assert(h < 0.43, `${dit} : ${S.gens[i].id} saute de ${h.toFixed(2)} à ${t.toFixed(2)} s`); });
        const vus = P.map((p, i) => [p, S.gens[i]]).filter(([p, g]) => p.vu && !g.foule); if (vus.length < 8 || Math.round(t * 60) % 6 === 0) vus.forEach(([a, x], i) => vus.slice(i + 1).forEach(([b, y]) => { const d = Math.hypot(a.x - b.x, a.z - b.z); assert(d > 0.95, `${dit} : ${x.id} et ${y.id} se touchent (${d.toFixed(2)}) à ${t.toFixed(2)} s`); })); S.gens.forEach((g, i) => { if (!g.foule && P[i].vu) S.gens.forEach(q => q.foule && assert(Math.hypot(P[i].x - q.x, P[i].z - q.z) > 1.2, `${dit} : ${g.id} bouscule ${q.id}`)); }); avant = P; }
      S.gens.forEach((g, i) => assert(avant[i].la && Math.hypot(avant[i].x - g.x, avant[i].z - g.z, avant[i].y - g.y) < 1e-6 && Math.abs(avant[i].ry - g.ry) < 1e-6, `${dit} : ${g.id} n'est pas arrivé`));
      // Les textes : jamais le nom du vainqueur avant son arrivée, rien sur une place vide
      for (let t = 0; t < 12; t += 0.05) { const m = F.annonce(l, t, fast); if (t < T[1]) assert(!/remporte|partagée/.test(m), dit); if (!l.some(p => p.rank === 3)) assert(!/Troisième/.test(m), dit); if (!l.some(p => p.rank === 2)) assert(!/Deuxième/.test(m), dit); } assert.equal(F.annonce(l, 20, fast), l.filter(p => p.rank === 1).length > 1 ? 'Victoire partagée !' : 'N0 remporte la channe !'); } }

  // Les gestes, posés sur le vrai squelette
  const THREE = await import(lien('/three.module.js')), H = await import(lien('/humain.js')), G = await import(lien('/gestes.js')), h = H.humain({}), v = new THREE.Vector3(), at = n => h.bones[n].getWorldPosition(v).clone();
  const voir = (p, nom) => { G.poser(h.bones, p, h.sole); h.mesh.updateMatrixWorld(true); for (const b of h.skeleton.bones) assert(b.getWorldPosition(v).toArray().every(Number.isFinite), nom);
    const bas = Math.min(...['l', 'r'].flatMap(s => [at('foot' + s).y - 0.085, at('toes' + s).y - 0.03])); assert(bas > -0.07 && bas < 0.09, `${nom} : pied à ${bas.toFixed(3)} du sol`);
    const inv = h.bones.chest.matrixWorld.clone().multiply(new THREE.Matrix4().makeTranslation(...H.BIND.chest.p.clone().negate().toArray())).invert(), m = ['l', 'r'].map(s => at('hand' + s).applyMatrix4(inv)); for (const q of m) { assert(Math.hypot(q.x / 0.2, q.z / 0.17) > 0.95 || q.y > 1.5, `${nom} : main dans le ventre ${q.toArray().map(a => a.toFixed(2))}`); assert(Math.hypot(q.x / 0.13, (q.y - 1.64) / 0.19, q.z / 0.14) > 0.95, `${nom} : main dans la tête`); } assert(m[0].x > 0 && m[1].x < 0, `${nom} : bras croisés`); return m; };
  const noms = Object.keys(G.GESTES); for (const n of noms) for (let t = 0; t < 6; t += 0.07) voir(G.GESTES[n](t), n); for (const [k, s] of [[1, 0], [0, 1], [1, 1]]) for (let t = 0; t < 6.3; t += 0.2) voir(G.GESTES.marche(t, k, s), 'course');
  for (const a of noms) for (const b of noms) for (const k of [0.25, 0.5, 0.75]) voir(G.meler(G.GESTES[a](1.3), G.GESTES[b](2.1), k), `${a} vers ${b}`);
  { const m = voir(G.GESTES.channe(1), 'channe'); assert(m.every(q => q.y > 1.82 && q.z < 0.2) && Math.abs(m[0].y - m[1].y) < 0.03 && m[0].x - m[1].x > 0.24 && m[0].x - m[1].x < 0.36, 'la channe est tenue à deux mains au-dessus de la tête'); }
  for (let t = 0; t < 30; t += 1.7) { const L = Array.from({ length: 20 }, (_, i) => G.fete(i, t)); assert(new Set(L).size >= 5, 'des gestes variés'); assert(L.filter((g, i) => i && g === L[i - 1]).length <= 5, `voisins pareils : ${L}`); }
  console.log(`OK fin : ${cas.length} classements, lent et rapide, ${noms.length} gestes et leurs passages`);
})().catch(e => { console.error(e); process.exit(1); });
