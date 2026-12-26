// Les deux circuits du Valais. Même fichier pour l'écran TV, les téléphones et les tests.
// Un point de la route se repère par s (mètres depuis le départ) et x (écart au milieu, positif à droite).
(function (root) {
// [x, z, hauteur, lieu qui commence ici]
const AUTUMN = [
  [-120, 192, 6, 'village'], [0, 198, 6], [110, 190, 7], [200, 164, 10, 'vignes'], [250, 112, 18], [224, 64, 26], [168, 52, 33], [122, 40, 37], [104, 10, 41], [122, -20, 46], [172, -34, 52], [230, -34, 58],
  [278, -58, 64, 'foret'], [290, -106, 70], [250, -144, 76], [170, -156, 84], [92, -138, 91], [20, -162, 97, 'col'], [-70, -186, 99], [-146, -166, 95], [-190, -128, 88], [-196, -88, 80], [-162, -56, 72, 'tunnel'], [-92, -50, 59, 'gorge'],
  [-34, -38, 50, 'alpage'], [-6, -2, 44], [-32, 38, 37], [-108, 50, 28, 'lac'], [-182, 26, 20], [-248, 48, 14], [-282, 112, 9, 'verger'], [-226, 170, 6],
];
const WINTER = [ // un M : on longe la montagne par l'ouest, on redescend au milieu, puis une deuxième boucle à l'est
  [130, 194, 7, 'village'], [20, 198, 6], [-90, 196, 7], [-192, 182, 11, 'lac'], [-262, 134, 17], [-284, 60, 26], [-270, -20, 37, 'foret'], [-288, -98, 50], [-240, -164, 63],
  [-150, -184, 75, 'col'], [-70, -152, 83], [-42, -88, 80, 'tunnel'], [-58, -16, 67, 'gorge'], [-66, 44, 55, 'alpage'], [-34, 98, 46], [34, 104, 40], [82, 54, 36], [84, -22, 36],
  [104, -96, 38, 'vignes'], [168, -146, 36], [240, -126, 30], [262, -62, 23], [230, -4, 18], [216, 56, 15, 'verger'], [246, 106, 11], [250, 160, 8], [196, 193, 7],
];
const B0 = [['village', 0.52], ['vignes', 0.5], ['foret', 0.2], ['col', 0.3], ['alpage', 0.2], ['verger', 0.15]];
// lac : centre et rayons ; vines : bords x puis z, flous ; castle : le château ; lift : départ et arrivée de la télécabine
const MAPS = [
  { name: 'La boucle d’automne', desc: 'Vignes dorées, tunnel et grand lac', P: AUTUMN, lake: [-118, 116, 84, 34, 3.4], vines: [105, 135, 320, 345, -20, 0, 150, 168], castle: [48, 116], lift: [[178, 236], [-30, -226]], boxes: B0,
    pads: [['village', 0.8, 4], ['vignes', 0.24, -4], ['vignes', 0.86, 4.5], ['foret', 0.55, 0], ['tunnel', 0.5, 0], ['lac', 0.42, -4.5], ['verger', 0.75, 4]], ramps: [['foret', 0.86, 0], ['col', 0.62, 0], ['lac', 0.72, 0]],
    slows: [['village', 0.8, -3.5], ['vignes', 0.24, 3], ['vignes', 0.59, -6], ['foret', 0.55, 6.8], ['foret', 0.55, -6.8], ['col', 0.42, 3.5], ['tunnel', 0.5, 6.8], ['tunnel', 0.5, -6.8], ['lac', 0.42, 3], ['verger', 0.75, -3.5]],
    barrels: [['vignes', 0.12, 5], ['vignes', 0.135, -5.5], ['vignes', 0.66, 0], ['foret', 0.4, -5], ['foret', 0.42, 5.5], ['foret', 0.68, 1], ['col', 0.13, 5], ['col', 0.15, -4], ['alpage', 0.62, -6], ['lac', 0.2, 4], ['lac', 0.215, -1], ['verger', 0.42, 6], ['verger', 0.44, -5.5]],
    cows: [['alpage', 0.42, 3.3, 0], ['alpage', 0.8, 4, 2], ['lac', 0.56, 3.6, 4], ['vignes', 0.4, 4.4, 1], ['verger', 0.58, 3.8, 3]] },
  { name: 'La vallée blanche', desc: 'Neige partout et lac gelé', winter: true, P: WINTER, lake: [-172, 72, 54, 46, 14], vines: [104, 118, 196, 210, -84, -70, 60, 74], castle: [10, 12], lift: [[-30, 240], [-110, -232]], boxes: [['village', 0.55], ['lac', 0.5], ['foret', 0.3], ['col', 0.25], ['alpage', 0.25], ['vignes', 0.45], ['verger', 0.3]],
    pads: [['village', 0.8, -4], ['lac', 0.2, 4], ['lac', 0.72, -4.5], ['foret', 0.6, 4], ['col', 0.42, 0], ['tunnel', 0.5, 0], ['vignes', 0.2, -4], ['verger', 0.75, -4]], ramps: [['lac', 0.88, 0], ['col', 0.68, 0], ['vignes', 0.72, 0]],
    slows: [['village', 0.8, 3.5], ['lac', 0.2, -3.5], ['lac', 0.72, 3], ['foret', 0.6, -3.5], ['col', 0.42, 6.8], ['col', 0.42, -6.8], ['tunnel', 0.5, 6.8], ['tunnel', 0.5, -6.8], ['vignes', 0.2, 3.5], ['verger', 0.75, 3.5]],
    barrels: [['lac', 0.34, 5], ['lac', 0.36, -5], ['lac', 0.6, 0], ['foret', 0.14, -5], ['foret', 0.44, 5.5], ['foret', 0.46, -1], ['foret', 0.8, -5], ['foret', 0.82, 5], ['col', 0.12, 4], ['col', 0.52, -5], ['col', 0.54, 5], ['alpage', 0.6, 5], ['vignes', 0.32, 0], ['verger', 0.52, -5]],
    cows: [['alpage', 0.42, 3.4, 0], ['alpage', 0.82, 3.9, 2], ['lac', 0.08, 3.7, 4], ['foret', 0.7, 4.2, 1], ['verger', 0.1, 3.8, 3]] },
];
const HALF = 10, WALL = 12.6, LAPS = 2; // demi-largeur de la route, position des murets, nombre de tours

const mod = (a, n) => ((a % n) + n) % n;
function build(map) {
  const M = MAPS[map], P = M.P, n = P.length, raw = [], mark = [];
  // Courbe qui passe par tous les points
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map(o => P[mod(i + o, n)]);
    mark.push(raw.length);
    for (let j = 0; j < 40; j++) {
      const t = j / 40, t2 = t * t, t3 = t2 * t;
      raw.push([0, 1, 2].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t3)));
    }
  }
  const even = (pts, want) => { // points à égale distance
    const m = pts.length, acc = [0];
    for (let i = 0; i < m; i++) { const a = pts[i], b = pts[(i + 1) % m]; acc.push(acc[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const total = acc[m], N = want || Math.round(total), out = []; let k = 0;
    for (let i = 0; i < N; i++) { const s = i / N * total; while (acc[k + 1] < s) k++; const f = (s - acc[k]) / (acc[k + 1] - acc[k]), a = pts[k], b = pts[(k + 1) % m]; out.push([0, 1, 2].map(j => a[j] + (b[j] - a[j]) * f)); }
    return { out, acc, total };
  };
  const first = even(raw), smooth = (pts, r, dims) => { const w = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-(((i - r) / r) ** 2) * 2.5)), sum = w.reduce((a, b) => a + b); return pts.map((p, i) => p.map((v, d) => (dims.includes(d) ? w.reduce((a, u, j) => a + u * pts[mod(i + j - r, pts.length)][d], 0) / sum : v))); };
  const ring = even(smooth(smooth(first.out, 14, [0, 1]), 34, [2])), pts = ring.out, N = pts.length, L = ring.total, step = L / N;
  const X = new Float64Array(N), Y = new Float64Array(N), Z = new Float64Array(N), TX = new Float64Array(N), TZ = new Float64Array(N), SL = new Float64Array(N), K = new Float64Array(N);
  pts.forEach((p, i) => { X[i] = p[0]; Z[i] = p[1]; Y[i] = p[2]; });
  for (let i = 0; i < N; i++) { const a = mod(i - 1, N), b = (i + 1) % N, l = Math.hypot(X[b] - X[a], Z[b] - Z[a]); TX[i] = (X[b] - X[a]) / l; TZ[i] = (Z[b] - Z[a]) / l; SL[i] = (Y[b] - Y[a]) / l; }
  for (let i = 0; i < N; i++) { let k = 0; for (let o = -4; o <= 4; o++) { const a = mod(i + o - 2, N), b = mod(i + o + 2, N); k += ((TX[b] - TX[a]) * -TZ[i] + (TZ[b] - TZ[a]) * TX[i]) / (4 * step); } K[i] = k / 9; }
  const look = (A, s) => { const u = mod(s, L) / step, i = Math.floor(u) % N, f = u - Math.floor(u); return A[i] + (A[(i + 1) % N] - A[i]) * f; };
  const k = s => look(K, s), y = s => look(Y, s);
  // Position dans le monde. a : cap de la route ; slope : pente.
  const pos = (s, x = 0, h = 0, out = {}) => { const tx = look(TX, s), tz = look(TZ, s); out.x = look(X, s) - tz * x; out.z = look(Z, s) + tx * x; out.y = look(Y, s) + h; out.a = Math.atan2(tx, tz); out.slope = Math.atan(look(SL, s)); return out; };

  // Lieux
  const spot = i => first.acc[mark[i]] / first.total * L, places = [];
  P.forEach((p, i) => { if (p[3]) places.push({ name: p[3], from: spot(i) }); });
  places.forEach((p, i) => { p.to = i + 1 < places.length ? places[i + 1].from : L; });
  const place = s => { const u = mod(s, L); return places.find(p => u >= p.from && u < p.to)?.name || 'village'; };
  const span = name => places.find(p => p.name === name), inside = (name, f) => { const p = span(name); return p.from + (p.to - p.from) * f; };
  const tunnel = [inside('tunnel', 0.02), inside('tunnel', 0.86)], bridge = [inside('gorge', 0.12), inside('gorge', 0.8)];

  // Ce qu'on trouve sur la route
  const row = (s, xs) => xs.map(x => ({ s, x }));
  const boxes = M.boxes.flatMap(([p, f]) => row(inside(p, f), [-7.2, -2.4, 2.4, 7.2]));
  // Plaques pièges : elles ralentissent, souvent juste à côté d'une plaque turbo
  const at = list => list.map(([p, f, x]) => ({ s: inside(p, f), x })), pads = at(M.pads), ramps = at(M.ramps), slows = at(M.slows), barrels = at(M.barrels);
  const cows = M.cows.map(([p, f, period, phase]) => ({ s: inside(p, f), period, phase }));
  // Slaloms dans les portions dégagées. Laisser libres la grille et les réceptions.
  const occupied = [...boxes, ...pads, ...ramps, ...slows, ...barrels, ...cows];
  for (let i = 0; i < 5; i++) {
    let best = 26, start = 0;
    for (let s = 85; s < L - 75; s += 3) {
      const gap = Math.min(...occupied.map(o => Math.abs(o.s - s)));
      if (gap > best) { best = gap; start = s; }
    }
    if (!start) break;
    const sign = (map + i) % 2 ? 1 : -1;
    const first = { s:start - 9, x:3.6 * sign }, second = { s:start + 10, x:-2.2 * sign };
    if (ramps.some(r => Math.abs(first.s - r.s - 14) <= 13)) { occupied.push(first); continue; }
    barrels.push(first);
    (i % 2 ? barrels : slows).push(second);
    occupied.push(first, second);
  }
  const cowX = (c, t) => Math.sin(t * 2 * Math.PI / c.period + c.phase) * 8;
  return { map, name: M.name, winter: !!M.winter, lake: M.lake, vines: M.vines, castle: M.castle, lift: M.lift, L, N, step, X, Y, Z, K, TX, TZ, k, y, pos, HALF, WALL, LAPS, places, place, span, inside, tunnel, bridge, boxes, pads, slows, ramps, barrels, cows, cowX, mod };
}
// Un seul circuit en service à la fois : circuit(1) passe tout le monde sur la deuxième map.
const cache = [], C = {};
root.circuit = map => { const m = map === undefined ? C.map ?? 0 : map === 1 ? 1 : 0; if (C.map !== m) Object.assign(C, cache[m] ||= build(m)); return C; };
root.circuit.MAPS = MAPS.map(({ name, desc }) => [name, desc]);
})(typeof module === 'object' ? module.exports : window);
