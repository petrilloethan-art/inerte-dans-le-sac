// La remise des prix, sans affichage : qui se place où, qui arrive quand et par quel chemin. Testé dans test/fin.js.
// x vers la droite, z vers la caméra, y vers le haut. Un mètre vaut environ 2,45.
export const HAUT = { 1: 3.8, 2: 2.5, 3: 1.6 }, PROF = 4.4, MARCHE = { h: 0.42, l: 0.56 }; // hauteur des trois blocs, leur profondeur, une marche
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const COLS = 3, PAS = 2.5, RANG = 3.1, GRADIN = 2.5;

/** Les moments forts : arrivée en haut du 3e, du 2e, apparition du 1er. d : durée d'une entrée. */
export const moments = fast => (fast ? { 3: 0.9, 2: 1.8, 1: 3, d: 0.8, ouvre: 0.3 } : { 3: 3.1, 2: 5, 1: 7.2, d: 1.55, ouvre: 1.5 });

/** Les blocs et la place de chacun. list : { id, rank }, déjà triée. */
export function scene(list) {
  const nb = r => list.filter(p => p.rank === r).length, large = r => Math.max(5.6, nb(r) * 2.7), blocs = {};
  for (const r of [1, 2, 3]) { const w = large(r), x = r === 1 ? 0 : r === 2 ? -(large(1) + w) / 2 - 0.1 : (large(1) + w) / 2 + 0.1, h = HAUT[r], n = Math.round(h / MARCHE.h); blocs[r] = { r, x, w, h, n, marche: h / n, cote: r === 1 || nb(r) > 2 ? 0 : r === 2 ? -1 : 1 }; } // cote : escalier sur le côté, ou derrière (0)
  const gens = [], bord = s => { const b = blocs[s < 0 ? 2 : 3]; return Math.abs(b.x) + b.w / 2 + (b.cote ? b.n * MARCHE.l : 0) + 1.9; };
  for (const r of [1, 2, 3]) { const b = blocs[r], l = list.filter(p => p.rank === r), gap = Math.min(2.6, (b.w - 1.6) / Math.max(1, l.length - 1)); l.forEach((p, i) => gens.push({ id: p.id, rank: r, i, n: l.length, x: b.x + (i - (l.length - 1) / 2) * gap, y: b.h + 0.2, z: 0, ry: 0, s: l.length > 3 ? 1.02 : 1.25, ordre: b.cote ? (b.cote < 0 ? l.length - 1 - i : i) : Math.abs(i - (l.length - 1) / 2) })); }
  // Les autres joueurs, de part et d'autre, sur des gradins : chaque rang est plus haut et décalé d'un demi-pas
  list.filter(p => !(p.rank <= 3)).forEach((p, i) => { const s = i % 2 ? -1 : 1, k = i >> 1, rang = Math.floor(k / COLS), c = k % COLS, x = s * (bord(s) + c * PAS + (rang % 2) * PAS / 2); gens.push({ id: p.id, rank: 0, i, foule: true, x, y: rang * GRADIN, z: 2.4 - rang * RANG, ry: -s * 0.5, s: 1.12 }); });
  const demi = Math.max(11, ...gens.map(g => Math.abs(g.x) + 1.7), ...[2, 3].map(r => Math.abs(blocs[r].x) + blocs[r].w / 2)), rangs = s => Math.ceil(gens.filter(g => g.foule && Math.sign(g.x) === s).length / COLS);
  const gradins = [-1, 1].flatMap(s => Array.from({ length: Math.max(0, rangs(s) - 1) }, (_, k) => ({ x: s * (bord(s) + PAS * 1.25), z: 2.4 - (k + 1) * RANG, w: PAS * COLS + 0.55, h: GRADIN * (k + 1), d: RANG })));
  return { blocs, gens, demi, gradins };
}
/** Hauteur de ce sur quoi on marche : escaliers, blocs, gradins, sinon la neige. */
export function sol(S, x, z) {
  let y = 0;
  for (const b of Object.values(S.blocs)) {
    const dx = Math.abs(x - b.x) - b.w / 2, dz = Math.abs(z) - PROF / 2, pas = u => { const q = u / MARCHE.l, n = Math.floor(q); return q < 0 || q >= b.n ? 0 : b.h - b.marche * (n + smooth(0.62, 1, q - n)); }; // au bord d'une marche, le pied passe en douceur à la suivante
    if (dx <= 0 && dz <= 0) y = Math.max(y, b.h + 0.2);
    else if (b.cote && Math.sign(x - b.x) === b.cote && dz <= 0) y = Math.max(y, pas(dx));
    else if (!b.cote && dx <= 0 && z < 0) y = Math.max(y, pas(dz));
  }
  for (const g of S.gradins) if (Math.abs(x - g.x) < g.w / 2 && Math.abs(z - g.z) < g.d / 2) y = Math.max(y, g.h);
  return y;
}
/** L'entrée de chacun : départ, arrivée, chemin. Ceux du public sont déjà là. */
export function entrees(S, fast = false) {
  const T = moments(fast), out = new Map();
  for (const g of S.gens) {
    if (g.foule) { out.set(g.id, { part: -1, la: -1, pts: [[g.x, g.z]], long: [0] }); continue; }
    const b = S.blocs[g.rank], ecart = Math.min(fast ? 0.1 : 0.3, (fast ? 0.3 : 0.7) / Math.max(1, g.n - 1)) * g.ordre, la = T[g.rank] + ecart + (g.rank === 1 ? T.d * 0.55 : 0), part = la - T.d;
    let pts; if (b.cote) { const e = b.x + b.cote * (b.w / 2 + b.n * MARCHE.l); pts = [...(fast ? [] : [[e + b.cote * 3.4, 8]]), [e + b.cote * 0.1, fast ? 3 : 4.4], [e + b.cote * 0.1, 0.7], [e - b.cote * 0.4, 0], [g.x, g.z]]; }
    else { const f = -PROF / 2 - b.n * MARCHE.l; pts = [[g.x, f - (fast ? 0.4 : 1.6)], [g.x, g.z]]; }
    const long = [0]; for (let i = 1; i < pts.length; i++) long.push(long[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    out.set(g.id, { part, la, pts, long });
  }
  return out;
}
const tour = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Où est-il à l'instant t ? v : vitesse, pas : distance parcourue, arrive : depuis combien de temps il est en place. */
export function marche(S, E, g, t) {
  const e = E.get(g.id), D = e.long.at(-1); if (t >= e.la || !D) return { x: g.x, y: g.y, z: g.z, ry: g.ry + (D ? tour(cap(e, D) - g.ry) * (1 - smooth(0, 0.35, t - e.la)) : 0), v: 0, pas: D, la: true, vu: true, arrive: t - e.la };
  const d = e.la - e.part, k = clamp((t - e.part) / d, 0, 1), f = u => u < 0.8 ? u / 0.9 : (0.8 + (u - 0.8) - (u - 0.8) ** 2 / 0.4) / 0.9, s = D * f(k), v = D / d * (k < 0.8 ? 1 : 1 - (k - 0.8) / 0.2) / 0.9; // allure régulière, puis il ralentit
  const [x, z] = point(e, s); return { x, z, y: sol(S, x, z), ry: cap(e, s), v, pas: s, la: false, vu: t >= e.part, arrive: -1 };
}
function point(e, s) { let i = 1; while (i < e.long.length - 1 && s > e.long[i]) i++; const k = clamp((s - e.long[i - 1]) / (e.long[i] - e.long[i - 1]), 0, 1), a = e.pts[i - 1], b = e.pts[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
function cap(e, s) { const a = point(e, Math.max(0, s - 0.7)), b = point(e, Math.min(e.long.at(-1), s + 0.7)); return Math.atan2(b[0] - a[0], b[1] - a[1]); } // il tourne un peu avant le virage
/** Le texte en bas de l'image. */
export function annonce(list, t, fast) {
  const T = moments(fast), nb = r => list.some(p => p.rank === r);
  return t >= T[1] + 0.4 ? (list.filter(p => p.rank === 1).length > 1 ? 'Victoire partagée !' : `${list[0].name} remporte la channe !`) : t > T[2] + 0.6 ? 'Et le vainqueur est…' : fast ? (t > T[3] + 0.4 && t < T[2] && nb(2) ? 'Deuxième…' : '') : t > T[3] + 0.4 ? (t < T[2] && nb(2) ? 'Deuxième…' : '') : t > T[3] - T.d && t < T[3] && nb(3) ? 'Troisième…' : '';
}
