// Vérifie le tracé : longueur, virages assez larges, pentes douces, deux bouts de route jamais collés, rien au même endroit.
const assert = require('assert'), { circuit } = require('../public/circuit.js');
assert.equal(circuit.MAPS.length, 2);
for (const map of [0, 1]) {
const C = circuit(map); assert.equal(C.map, map);
const near = (a, b) => { const d = Math.abs(C.mod(a, C.L) - C.mod(b, C.L)); return Math.min(d, C.L - d); };
let kmax = 0, slope = 0, close = 1e9;
for (let i = 0; i < C.N; i++) {
  kmax = Math.max(kmax, Math.abs(C.K[i])); slope = Math.max(slope, Math.abs(C.Y[(i + 1) % C.N] - C.Y[i]) / C.step);
  for (let j = i + 1; j < C.N; j += 3) if (near(i * C.step, j * C.step) > 90) close = Math.min(close, Math.hypot(C.X[i] - C.X[j], C.Z[i] - C.Z[j]));
}
console.log(`   ${Math.round(C.L)} m, virage le plus serré ${(1 / kmax).toFixed(0)} m, pente max ${(slope * 100).toFixed(0)} %, routes à ${close.toFixed(0)} m au plus près`);
console.log('   ' + C.places.map(p => `${p.name} ${Math.round(p.from)}`).join(' · ') + ` | tunnel ${C.tunnel.map(Math.round)} | pont ${C.bridge.map(Math.round)}`);
assert(C.L > 1500 && 1 / kmax > C.WALL + 8 && slope < 0.25 && close > 45, 'tracé');
for (const r of C.ramps) for (const o of [...C.barrels, ...C.cows, ...C.pads, ...C.boxes]) assert(near(r.s + 14, o.s) > 13, 'obstacle à la réception du saut ' + Math.round(o.s) + ' / ' + Math.round(r.s));
for (const [a, b] of [[C.boxes, C.barrels], [C.pads, C.barrels], [C.boxes, C.pads], [C.pads, C.slows], [C.boxes, C.slows], [C.barrels, C.slows]]) for (const o of a) for (const q of b) assert(near(o.s, q.s) > 7 || Math.abs(o.x - q.x) > 5, `trop proches : ${Math.round(o.s)} et ${Math.round(q.s)}`);
const [lx, lz, a, b] = C.lake; for (let i = 0; i < C.N; i += 4) { assert(Math.hypot((C.X[i] - lx) / (a + 13), (C.Z[i] - lz) / (b + 13)) > 1, 'route dans le lac'); assert(Math.hypot(C.X[i] - C.castle[0], C.Z[i] - C.castle[1]) > 40, 'route dans le château'); }
}
console.log('OK circuits');
