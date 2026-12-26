// Le jass à quatre (chibre), règles valaisannes : deux équipes, 36 cartes, le sept de carreau choisit le premier atout,
// on tourne vers la droite, on peut passer à son partenaire, on ne sous-coupe pas et le bourg n'est jamais obligatoire.
// Une carte est un nombre de 0 à 35 : couleur = c / 9 (cœur, carreau, pique, trèfle), rang = c % 9 (6 7 8 9 10 V D R A).
const { randomInt } = require('crypto');
const SUITS = ['cœur', 'carreau', 'pique', 'trèfle'], RANKS = ['6', '7', '8', '9', '10', 'valet', 'dame', 'roi', 'as'];
const suit = c => (c / 9) | 0, rank = c => c % 9;
const PLAIN = [0, 0, 0, 0, 10, 2, 3, 4, 11], TRUMP = [0, 0, 0, 14, 10, 20, 3, 4, 11], ORDER = [0, 1, 2, 7, 3, 8, 4, 5, 6]; // à l'atout : bourg, nell, as, roi, dame, 10, 8, 7, 6
const points = (c, t) => (suit(c) === t ? TRUMP : PLAIN)[rank(c)];
const force = (c, t, lead) => (suit(c) === t ? 100 + ORDER[rank(c)] : suit(c) === lead ? rank(c) : -1);
const winning = (trick, t) => { let b = 0; const l = suit(trick[0].c); for (let i = 1; i < trick.length; i++) if (force(trick[i].c, t, l) > force(trick[b].c, t, l)) b = i; return b; };
const team = s => s & 1;

// Les cartes qu'on a le droit de poser
function legal(hand, trick, t) {
  if (!trick.length) return hand;
  const lead = suit(trick[0].c), mine = hand.filter(c => suit(c) === t);
  if (lead === t) return !mine.length || (mine.length === 1 && rank(mine[0]) === 5) ? hand : mine; // le bourg seul peut rester en main
  if (mine.length === hand.length) return hand;
  let top = -1; for (const { c } of trick) if (suit(c) === t) top = Math.max(top, ORDER[rank(c)]);
  const follow = hand.some(c => suit(c) === lead), over = c => ORDER[rank(c)] > top;
  return hand.filter(c => (suit(c) === t ? over(c) : !follow || suit(c) === lead));
}

// ---------- Annonces ----------
const SQUARE = { 3: 150, 4: 100, 5: 200, 6: 100, 7: 100, 8: 100 };
function runs(cards) {
  const out = [], has = new Set(cards);
  for (let s = 0; s < 4; s++) for (let r = 0; r < 9; r++) {
    if (!has.has(s * 9 + r)) continue; let e = r; while (e + 1 < 9 && has.has(s * 9 + e + 1)) e++;
    let n = e - r + 1, top = e; if (n >= 8) { out.push({ n: 5, top, suit: s, pts: 100 }); top -= 5; n -= 5; }
    if (n >= 3) out.push({ n, top, suit: s, pts: n === 3 ? 20 : n === 4 ? 50 : 100 }); r = e;
  }
  return out;
}
const squares = cards => Object.keys(SQUARE).map(Number).filter(r => [0, 1, 2, 3].every(s => cards.includes(s * 9 + r))).map(r => ({ square: true, n: 4, top: r, pts: SQUARE[r] }));
const worth = l => l.reduce((a, x) => a + x.pts, 0);
function announces(hand) { // une carte ne sert qu'une fois : on garde la meilleure des deux façons de compter
  const q = squares(hand), a = [...q, ...runs(hand.filter(c => !q.some(x => x.top === rank(c))))], r = runs(hand), used = new Set(r.flatMap(x => Array.from({ length: x.n }, (_, i) => x.suit * 9 + x.top - i))), b = [...r, ...squares(hand.filter(c => !used.has(c)))];
  return (worth(a) >= worth(b) ? a : b).sort((x, y) => y.pts - x.pts || y.n - x.n || y.top - x.top);
}
const better = (x, y, t) => x.pts - y.pts || x.n - y.n || x.top - y.top || (x.suit === t) - (y.suit === t); // > 0 si x l'emporte
const nameOf = a => (a.square ? `Carré de ${['', '', '', '9', '10', 'valets', 'dames', 'rois', 'as'][a.top]}` : `${a.n} cartes à ${SUITS[a.suit]}`);

// ---------- Robots ----------
// Ce qu'un joueur sait : sa main, les cartes tombées, les couleurs que chacun n'a plus.
function choose(hand, ok, trick, t, gone, seat, voids, maker) {
  if (ok.length === 1) return ok[0];
  const boss = c => { const s = suit(c), f = force(c, t, s); for (let r = 0; r < 9; r++) { const o = s * 9 + r; if (o !== c && !gone[o] && !hand.includes(o) && force(o, t, s) > f) return false; } return true; };
  const min = (l, f) => l.reduce((a, c) => (f(c) < f(a) ? c : a)), cheap = c => points(c, t) + (suit(c) === t ? 14 + ORDER[rank(c)] : 0) + (boss(c) ? 7 : 0) + rank(c) * 0.05;
  let left = 0; for (let r = 0; r < 9; r++) { const o = t * 9 + r; if (!gone[o] && !hand.includes(o)) left++; }
  const foes = [(seat + 1) % 4, (seat + 3) % 4], mate = (seat + 2) % 4, foesTrump = left > 0 && foes.some(f => !voids[f][t]);
  if (!trick.length) {
    const tr = ok.filter(c => suit(c) === t), bt = tr.filter(boss);
    if (foesTrump && bt.length && (team(maker) === team(seat) || tr.length >= 4)) return bt[0]; // on tire les atouts
    if (foesTrump && maker === mate && tr.length && !bt.length && gone.count < 8) return min(tr, c => points(c, t) + ORDER[rank(c)]);
    const sure = ok.filter(c => suit(c) !== t && boss(c) && !(foesTrump && foes.some(f => voids[f][suit(c)]))); if (sure.length) return min(sure, c => -points(c, t));
    const low = ok.filter(c => suit(c) !== t && points(c, t) < 10); if (low.length) return min(low, c => points(c, t) + (hand.some(o => suit(o) === suit(c) && rank(o) === 8) ? 3 : 0) + (voids[mate][suit(c)] && !voids[mate][t] ? -5 : 0));
    return min(ok, cheap);
  }
  const lead = suit(trick[0].c), b = winning(trick, t), top = trick[b], ours = team(top.s) === team(seat), last = trick.length === 3, pot = trick.reduce((a, x) => a + points(x.c, t), 0);
  const wins = ok.filter(c => force(c, t, lead) > force(top.c, t, lead)), safe = last || (boss(top.c) && !(foesTrump && suit(top.c) !== t && voids[(seat + 1) % 4][lead]));
  if (ours && safe) return min(ok, c => -points(c, t) + (suit(c) === t ? 26 : 0) + (boss(c) && !last ? 4 : 0)); // on charge le pli du partenaire
  const plain = wins.filter(c => suit(c) !== t), sureW = plain.filter(c => last || boss(c)); if (sureW.length) return min(sureW, c => (last ? -points(c, t) : -rank(c)));
  if (!ours) { const cut = wins.filter(c => suit(c) === t); if (cut.length && (lead === t ? true : pot >= (last ? 6 : 9) || hand.length < 4)) { const good = lead === t ? cut.filter(c => last || boss(c)) : cut; if (good.length) return min(good, c => (last ? points(c, t) * 0.2 : 0) + ORDER[rank(c)] + (rank(c) === 5 ? 6 : 0)); } if (last && plain.length) return min(plain, c => -points(c, t)); }
  return min(ok, cheap);
}
// Termine la donne avec le même raisonnement pour tous ; renvoie les points de l'équipe de « seat »
function playout(hands, trick, turn, t, gone, voids, maker, seat) {
  let pts = 0; trick = trick.slice(); let left = hands.reduce((a, h) => a + h.length, 0);
  while (left) {
    const h = hands[turn], c = choose(h, legal(h, trick, t), trick, t, gone, turn, voids, maker); h.splice(h.indexOf(c), 1); left--; if (trick.length && suit(c) !== suit(trick[0].c) && suit(trick[0].c) !== t) voids[turn][suit(trick[0].c)] = true; trick.push({ s: turn, c }); gone[c] = 1; gone.count++;
    if (trick.length < 4) { turn = (turn + 1) % 4; continue; } const w = trick[winning(trick, t)].s, v = trick.reduce((a, x) => a + points(x.c, t), 0) + (left ? 0 : 5); if (team(w) === team(seat)) pts += v; turn = w; trick = [];
  }
  return pts;
}
// Invente des mains possibles pour les autres, compatibles avec ce qu'on a vu
function imagine(seat, hand, sizes, gone, voids, trick, rnd) {
  const rest = []; for (let c = 0; c < 36; c++) if (!gone[c] && !hand.includes(c)) rest.push(c);
  for (let k = 0; k < 12; k++) {
    for (let i = rest.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [rest[i], rest[j]] = [rest[j], rest[i]]; }
    const h = [[], [], [], []]; h[seat] = hand.slice(); let ok = true;
    for (const c of rest.slice().sort((a, b) => voids.filter(v => v[suit(b)]).length - voids.filter(v => v[suit(a)]).length)) { const l = [1, 2, 3].map(i => (seat + i) % 4).filter(s => h[s].length < sizes[s] && (k > 9 || !voids[s][suit(c)])); if (!l.length) { ok = false; break; } l.sort((a, b) => (sizes[b] - h[b].length) - (sizes[a] - h[a].length) + (rnd() - 0.5) * 2.2); h[l[0]].push(c); }
    if (ok) return h;
  }
  return null;
}
const copyV = v => v.map(x => x.slice()), copyG = g => { const o = g.slice(); o.count = g.count; return o; };
const strength = (hand, t) => { const h = hand.filter(c => suit(c) === t), has = r => h.includes(t * 9 + r); return h.length * 9 + (has(5) ? 27 : 0) + (has(3) ? (has(5) || h.length > 2 ? 17 : 6) : 0) + (has(8) ? 9 : 0) + hand.filter(c => suit(c) !== t && rank(c) === 8).length * 11 + hand.filter(c => suit(c) !== t && rank(c) === 7 && hand.includes(c + 1)).length * 6; };

class Jass {
  // seats : [{ id, bot, level }] dans l'ordre du jeu ; goal : 0 pour une seule donne, sinon les points à atteindre
  constructor(seats, { speed = 1, goal = 0, weis = true, rnd, on = {} } = {}) {
    Object.assign(this, { seats, speed, goal, weis, on, rnd: rnd || (() => randomInt(1 << 24) / (1 << 24)), n: 0, base: [0, 0], stage: '', timer: null, done: false, said: [], sayN: 0, first: 0, winner: null, matches: [0, 0] });
  }
  after(ms, f) { clearTimeout(this.timer); this.until = Date.now() + ms / this.speed; this.timer = setTimeout(() => { if (!this.done) f(); }, ms / this.speed); }
  stop() { this.done = true; clearTimeout(this.timer); }
  change() { this.on.change?.(); }
  say(s, text, big) { this.said.push({ n: ++this.sayN, s, text, big: big || undefined }); if (this.said.length > 6) this.said.shift(); }
  get total() { return [this.base[0] + this.pts[0], this.base[1] + this.pts[1]]; }

  deal() {
    const d = Array.from({ length: 36 }, (_, i) => i); for (let i = 35; i > 0; i--) { const j = (this.rnd() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
    this.hands = [0, 1, 2, 3].map(s => d.slice(s * 9, s * 9 + 9).sort((a, b) => a - b));
    this.first = this.n++ ? (this.first + 1) % 4 : this.hands.findIndex(h => h.includes(10)); // le sept de carreau
    Object.assign(this, { stage: 'deal', trump: null, maker: null, passed: false, trick: [], took: [0, 0], pts: [0, 0], tricks: 0, lastTrick: null, weisBy: null, shown: [], calls: null, stock: null, turn: this.first, gone: Object.assign(new Array(36).fill(0), { count: 0 }), voids: [0, 1, 2, 3].map(() => [false, false, false, false]), match: null, detail: null });
    this.after(2200, () => { this.stage = 'trump'; this.ask(); }); this.change();
  }
  // Un humain a le temps de réfléchir ; un robot ou un absent répond vite
  auto(s) { return this.seats[s].bot || this.on.here?.(this.seats[s].id) === false; }
  ask() { const s = this.turn; this.limit = this.auto(s) ? 1000 + this.rnd() * 1300 : 40000; this.after(this.limit, () => this.chooseTrump(s, this.brainTrump(s))); this.change(); }
  arm() { const s = this.turn, h = this.hands[s]; this.limit = h.length === 1 ? 650 : this.auto(s) ? 750 + this.rnd() * 900 : 35000; this.after(this.limit, () => this.play(s, this.brain(s))); this.change(); }
  // Quelqu'un perd la connexion pendant son tour : on ne fait pas attendre la table
  nudge() { if (this.done || !['trump', 'play'].includes(this.stage) || !this.auto(this.turn) || this.until - Date.now() < 2500 / this.speed) return; if (this.stage === 'trump') this.ask(); else this.arm(); }

  input(seat, v) {
    if (this.done || seat !== this.turn || !v || typeof v !== 'object') return;
    if (this.stage === 'trump') this.chooseTrump(seat, v.trump); else if (this.stage === 'play' && Number.isInteger(v.card)) this.play(seat, v.card);
  }
  chooseTrump(s, t) {
    if (this.stage !== 'trump' || s !== this.turn) return;
    if (t === 'pass') { if (this.passed) return; this.passed = true; this.say(s, 'Je passe'); this.turn = (s + 2) % 4; return this.ask(); }
    if (![0, 1, 2, 3].includes(t)) return;
    this.trump = t; this.maker = s; this.say(s, `Atout ${SUITS[t]} !`, true); this.calls = this.hands.map(announces);
    for (const h of this.hands) h.sort((a, b) => a - b); this.stage = 'go'; this.turn = this.first; // celui qui a passé commence quand même
    this.after(1900, () => { this.stage = 'play'; this.arm(); }); this.change();
  }
  play(s, c) {
    if (this.stage !== 'play' || s !== this.turn) return; const h = this.hands[s], t = this.trump; if (!h.includes(c) || !legal(h, this.trick, t).includes(c)) return;
    h.splice(h.indexOf(c), 1); this.trick.push({ s, c }); this.gone[c] = 1; this.gone.count++;
    const lead = suit(this.trick[0].c); if (suit(c) !== lead && !(lead === t)) { if (suit(c) !== t) this.voids[s][lead] = true; } else if (lead === t && suit(c) !== t) this.voids[s][t] = true;
    if (this.weis) {
      if (!this.tricks) { const a = this.calls[s][0]; if (a) { this.say(s, `J’annonce ${a.pts} !`); this.shown.push(s); } }
      if (suit(c) === t && (rank(c) === 6 || rank(c) === 7)) { const o = c === t * 9 + 6 ? c + 1 : c - 1; if (this.gone[o] && this.kq?.[1] === s && this.kq[0] === this.n) { this.stock = s; this.pts[team(s)] += 20; this.say(s, 'Stöck ! +20', true); if (this.reached(team(s))) return; } this.kq = [this.n, s]; }
    }
    if (this.trick.length < 4) { this.turn = (s + 1) % 4; return this.arm(); }
    this.sweep();
  }
  sweep() {
    const w = this.trick[winning(this.trick, this.trump)].s, k = team(w); this.tricks++; this.took[k]++; let wait = 1900;
    const v = this.trick.reduce((a, x) => a + points(x.c, this.trump), 0) + (this.tricks === 9 ? 5 : 0); this.lastTrick = { w, v, cards: this.trick.slice() };
    if (this.tricks === 1 && this.weis && this.shown.length) { this.settle(); wait = 4600; }
    this.stage = 'sweep'; this.turn = w; if (this.winner === null) { this.pts[k] += v; if (this.tricks === 9 && this.took[k] === 9) { this.pts[k] += 100; this.match = k; this.matches[k]++; this.say(w, 'MATCH ! +100', true); wait = 3000; } }
    const over = this.winner !== null || (this.goal && this.total[k] >= this.goal); if (over && this.winner === null) this.winner = k;
    this.after(wait, () => { this.trick = []; if (this.tricks === 9 || over) return this.count(); this.stage = 'play'; this.arm(); }); this.change();
  }
  // La meilleure annonce fait marquer toutes celles de son équipe ; l'autre équipe ne marque rien
  settle() {
    let best = null; for (let i = 0; i < 4; i++) { const s = (this.first + i) % 4, a = this.calls[s][0]; if (a && (!best || better(a, best.a, this.trump) > 0)) best = { s, a }; }
    const k = team(best.s), mine = [best.s, (best.s + 2) % 4], sum = mine.reduce((n, s) => n + worth(this.calls[s]), 0); this.weisBy = { team: k, sum, list: mine.flatMap(s => this.calls[s].map(a => ({ s, text: nameOf(a), pts: a.pts, cards: a.square ? [0, 1, 2, 3].map(i => i * 9 + a.top) : Array.from({ length: a.n }, (_, i) => a.suit * 9 + a.top - a.n + 1 + i) }))) };
    this.pts[k] += sum; if (this.goal && this.total[k] >= this.goal) this.winner = k;
  }
  reached(k) { if (!this.goal || this.total[k] < this.goal) return false; this.winner = k; this.after(2200, () => this.count()); this.stage = 'sweep'; this.change(); return true; }
  count() {
    this.stage = 'count'; const [a, b] = this.total, end = !this.goal || this.winner !== null; if (end && this.winner === null) this.winner = a === b ? -1 : a > b ? 0 : 1;
    this.after(end ? 5200 : 6500, () => { if (end) { this.stop(); this.stage = 'end'; return this.on.end?.(); } this.base = this.total; this.pts = [0, 0]; this.deal(); }); this.change();
  }
  // Suite du décompte sans attendre
  skip() { if (this.stage === 'count' && !this.done && this.winner === null) { this.base = this.total; this.pts = [0, 0]; this.deal(); } }
  results() { const [a, b] = this.pts ? this.total : [0, 0], w = this.winner ?? (a === b ? -1 : a > b ? 0 : 1); return [0, 1, 2, 3].sort((x, y) => (team(x) !== w) - (team(y) !== w)).map(s => ({ id: this.seats[s].id, team: team(s), place: w < 0 || team(s) === w ? 0 : 2, label: `${[a, b][team(s)]} points` })); }

  // ----- Réflexion des robots -----
  brainTrump(s) {
    const h = this.hands[s], q = this.seats[s].level ?? 1, l = [0, 1, 2, 3].map(t => [t, strength(h, t) + (q ? 0 : this.rnd() * 26)]).sort((a, b) => b[1] - a[1]);
    if (!this.passed && l[0][1] < 58) return 'pass'; return l[0][0];
  }
  brain(s) {
    const h = this.hands[s], t = this.trump, ok = legal(h, this.trick, t), q = this.seats[s].level ?? 1; if (ok.length === 1) return ok[0];
    if (q === 0 && this.rnd() < 0.3) return ok[(this.rnd() * ok.length) | 0];
    const plain = choose(h, ok, this.trick, t, this.gone, s, this.voids, this.maker); if (q < 2) return plain;
    // Le robot fort imagine des donnes possibles et essaie chaque carte
    const sizes = this.hands.map(x => x.length), sum = new Map(ok.map(c => [c, c === plain ? 0.6 : 0])), N = h.length > 6 ? 14 : 22;
    for (let k = 0; k < N; k++) {
      const w = imagine(s, h, sizes, this.gone, this.voids, this.trick, this.rnd); if (!w) break;
      for (const c of ok) { const hs = w.map(x => x.slice()), g = copyG(this.gone), tr = [...this.trick, { s, c }]; hs[s].splice(hs[s].indexOf(c), 1); g[c] = 1; g.count++; let turn = (s + 1) % 4, bonus = 0, cur = tr; if (tr.length === 4) { turn = tr[winning(tr, t)].s; if (team(turn) === team(s)) bonus = tr.reduce((a, x) => a + points(x.c, t), 0) + (hs.some(x => x.length) ? 0 : 5); cur = []; } sum.set(c, sum.get(c) + (bonus + playout(hs, cur, turn, t, g, copyV(this.voids), this.maker, s)) / N); }
    }
    return [...sum].sort((a, b) => b[1] - a[1])[0][0];
  }

  // Ce que chaque écran a le droit de voir : jamais la main des autres
  view(seat = -1) {
    const mine = seat >= 0 && this.hands ? this.hands[seat] : null, my = seat === this.turn && !this.done;
    return {
      stage: this.stage, n: this.n, goal: this.goal, weis: this.weis, turn: ['trump', 'play'].includes(this.stage) ? this.turn : -1, first: this.first, trump: this.trump, maker: this.maker, passed: this.passed, trick: this.trick, tricks: this.tricks, took: this.took, last: this.stage === 'sweep' ? this.lastTrick : null,
      left: Math.max(0, this.until - Date.now()), limit: this.limit / this.speed, total: this.total, base: this.base, pts: this.pts, sizes: this.hands.map(h => h.length), said: this.said, call: this.tricks < 2 ? this.weisBy : null, match: this.match, winner: this.stage === 'count' || this.stage === 'end' ? this.winner : null,
      seat, hand: mine, ok: mine && my && this.stage === 'play' ? legal(mine, this.trick, this.trump) : null, mine: mine && this.calls && this.weis && this.tricks === 0 ? this.calls[seat].map(a => ({ text: nameOf(a), pts: a.pts })) : null,
    };
  }
}
module.exports = { Jass, legal, points, winning, announces, better, choose, suit, rank, SUITS, RANKS };
