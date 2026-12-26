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
const K = { cutLast: 6, cut: 9, trump: 14, boss: 7, ace: 3, load: 26, pull: 4, under: 0, ten: 0, risk: 0, single: 0, early: 8, mateVoid: 5, foeVoid: 0, bigCut: 0 };
function choose(hand, ok, trick, t, gone, seat, voids, maker) {
  if (ok.length === 1) return ok[0];
  const boss = c => { const s = suit(c), f = force(c, t, s); for (let r = 0; r < 9; r++) { const o = s * 9 + r; if (o !== c && !gone[o] && force(o, t, s) > f && !hand.includes(o)) return false; } return true; };
  const pick = (l, f) => { let b = l[0], v = f(b); for (let i = 1; i < l.length; i++) { const x = f(l[i]); if (x < v) { v = x; b = l[i]; } } return b; }, count = s => { let n = 0; for (const c of hand) if (suit(c) === s) n++; return n; };
  // Se défausser : le moins de points, sans gâcher un atout, une carte maîtresse ni découvrir un dix
  const cheap = c => points(c, t) + (suit(c) === t ? K.trump + ORDER[rank(c)] : (boss(c) ? K.boss : 0) + (K.ten && rank(c) < 4 && hand.includes(suit(c) * 9 + 4) && count(suit(c)) === 2 ? K.ten : 0) - (count(suit(c)) === 1 && hand.some(o => suit(o) === t) ? K.single : 0)) + rank(c) * 0.05;
  let left = 0; for (let r = 0; r < 9; r++) { const o = t * 9 + r; if (!gone[o] && !hand.includes(o)) left++; }
  const f1 = (seat + 1) % 4, f2 = (seat + 3) % 4, mate = (seat + 2) % 4, foesTrump = left > 0 && !(voids[f1][t] && voids[f2][t]), ourTrump = team(maker) === team(seat);
  if (!trick.length) {
    const tr = ok.filter(c => suit(c) === t), bt = tr.filter(boss);
    if (foesTrump && bt.length && (ourTrump || tr.length >= K.pull)) return pick(bt, c => ORDER[rank(c)]); // on tire les atouts
    if (foesTrump && maker === mate && tr.length && !bt.length && gone.count < K.early) return pick(tr, c => points(c, t) + ORDER[rank(c)]);
    const ruff = q => foesTrump && ((voids[f1][q] && !voids[f1][t]) || (voids[f2][q] && !voids[f2][t]));
    const sure = ok.filter(c => suit(c) !== t && boss(c) && !ruff(suit(c))); if (sure.length) return pick(sure, c => -points(c, t));
    const low = ok.filter(c => suit(c) !== t && points(c, t) < 10); if (low.length) return pick(low, c => points(c, t) + (hand.includes(suit(c) * 9 + 8) ? K.ace : 0) + (hand.includes(suit(c) * 9 + 4) ? K.under : 0) - (voids[mate][suit(c)] && !voids[mate][t] ? K.mateVoid : 0) + (ruff(suit(c)) ? K.foeVoid : 0) - (count(suit(c)) === 1 && tr.length ? K.single : 0));
    return pick(ok, cheap);
  }
  const lead = suit(trick[0].c), b = winning(trick, t), top = trick[b], ours = team(top.s) === team(seat), last = trick.length === 3, pot = trick.reduce((a, x) => a + points(x.c, t), 0), next = f1, nextCuts = !last && lead !== t && left > 0 && voids[next][lead] && !voids[next][t];
  const wins = ok.filter(c => force(c, t, lead) > force(top.c, t, lead)), safe = last || (boss(top.c) && !(suit(top.c) !== t && nextCuts));
  if (ours && (safe || (K.risk && trick.length === 2 && force(top.c, t, lead) >= K.risk && !nextCuts))) return pick(ok, c => -points(c, t) + (suit(c) === t ? K.load : 0) + (boss(c) && !last ? 4 : 0)); // on charge le pli du partenaire
  const plain = wins.filter(c => suit(c) !== t), sureW = plain.filter(c => last || (boss(c) && !nextCuts)); if (sureW.length) return pick(sureW, c => (last ? -points(c, t) : -rank(c)));
  if (!ours) {
    const cut = wins.filter(c => suit(c) === t);
    if (cut.length && (lead === t || pot >= (last ? K.cutLast : K.cut) || hand.length < 4)) { const good = lead === t ? cut.filter(c => last || boss(c)) : cut; if (good.length) return pick(good, c => (last ? points(c, t) * 0.2 : 0) + ORDER[rank(c)] * (nextCuts ? -K.bigCut || 1 : 1) + (rank(c) === 5 ? 6 : 0)); }
    if (last && plain.length) return pick(plain, c => -points(c, t));
  }
  return pick(ok, cheap);
}
// Termine la donne avec le même raisonnement pour tous ; renvoie l'avance de l'équipe de « seat », match compris
function playout(hands, trick, turn, t, gone, voids, maker, seat, took, deep = 8) {
  let diff = 0, left = hands.reduce((a, h) => a + h.length, 0); const k = team(seat), won = took.slice(); trick = trick.slice();
  while (left) {
    if (!trick.length && left <= deep) { diff += solve(hands, trick, turn, t, k, won, -999, 999); return diff; }
    const h = hands[turn], c = choose(h, legal(h, trick, t), trick, t, gone, turn, voids, maker); h.splice(h.indexOf(c), 1); left--; if (trick.length && suit(c) !== suit(trick[0].c) && (suit(trick[0].c) === t || suit(c) !== t)) voids[turn][suit(trick[0].c)] = true; trick.push({ s: turn, c }); gone[c] = 1; gone.count++;
    if (trick.length < 4) { turn = (turn + 1) % 4; continue; } const w = trick[winning(trick, t)].s, v = trick.reduce((a, x) => a + points(x.c, t), 0) + (left ? 0 : 5); won[team(w)]++; diff += team(w) === k ? v : -v; turn = w; trick = [];
  }
  return diff + (won[1 - k] ? 0 : 100) - (won[k] ? 0 : 100);
}
// Les trois derniers plis, joués à la perfection par les quatre joueurs
function solve(hands, trick, turn, t, k, won, a, b) {
  const h = hands[turn]; if (!h.length) return (won[1 - k] ? 0 : 100) - (won[k] ? 0 : 100);
  const max = team(turn) === k, ok = legal(h, trick, t); let best = max ? -999 : 999;
  for (let i = 0; i < ok.length; i++) {
    const c = ok[i], at = h.indexOf(c); h.splice(at, 1); trick.push({ s: turn, c }); let v;
    if (trick.length < 4) v = solve(hands, trick, (turn + 1) % 4, t, k, won, a, b);
    else { const w = trick[winning(trick, t)].s; let p = h.length || hands.some(x => x.length) ? 0 : 5; for (const x of trick) p += points(x.c, t); if (team(w) !== k) p = -p; won[team(w)]++; v = p + solve(hands, [], w, t, k, won, a - p, b - p); won[team(w)]--; }
    trick.pop(); h.splice(at, 0, c); if (max ? v > best : v < best) best = v; if (max) { if (v > a) a = v; } else if (v < b) b = v; if (a >= b) break;
  }
  return best;
}
// Invente des mains possibles pour les autres, compatibles avec tout ce qu'on a vu : couleurs coupées, annonces montrées
function imagine(seat, hand, sizes, gone, voids, known, t, rnd) {
  const rest = [], fixed = [[], [], [], []]; for (let c = 0; c < 36; c++) if (!gone[c] && !hand.includes(c)) { if (known[c] >= 0 && known[c] !== seat) fixed[known[c]].push(c); else rest.push(c); }
  const free = (s, c) => !voids[s][suit(c)] || (suit(c) === t && rank(c) === 5); // le bourg peut toujours se cacher
  for (let k = 0; k < 14; k++) {
    const h = fixed.map(x => x.slice()); h[seat] = hand.slice(); let ok = true; const l = rest.map(c => [c, [1, 2, 3].map(i => (seat + i) % 4).filter(s => k > 11 || free(s, c)), rnd()]).sort((a, b) => a[1].length - b[1].length || a[2] - b[2]);
    for (const [c, who] of l) { let n = 0; for (const s of who) n += sizes[s] - h[s].length; if (n <= 0) { ok = false; break; } let x = rnd() * n, to = -1; for (const s of who) { x -= sizes[s] - h[s].length; if (x < 0) { to = s; break; } } if (to < 0) { ok = false; break; } h[to].push(c); }
    if (ok) return h;
  }
  return null;
}
const copyV = v => v.map(x => x.slice()), copyG = g => { const o = g.slice(); o.count = g.count; return o; };
const strength = (hand, t) => { const h = hand.filter(c => suit(c) === t), has = r => h.includes(t * 9 + r); return h.length * 9 + (has(5) ? 27 : 0) + (has(3) ? (has(5) || h.length > 2 ? 17 : 6) : 0) + (has(8) ? 9 : 0) + hand.filter(c => suit(c) !== t && rank(c) === 8).length * 11 + hand.filter(c => suit(c) !== t && rank(c) === 7 && hand.includes(c + 1)).length * 6; };

// Facile joue proprement mais sans calculer ; moyen et fort imaginent des dizaines de donnes avant chaque carte
const LEVELS = [{ fuzzy: true }, { play: 36, trump: 30, ms: 25 }, { play: 160, trump: 80, ms: 45 }];

class Jass {
  // seats : [{ id, bot, level }] dans l'ordre du jeu ; goal : 0 pour une seule donne, sinon les points de départ, à ramener à zéro
  constructor(seats, { speed = 1, goal = 0, weis = true, rnd, on = {} } = {}) {
    Object.assign(this, { seats, speed, goal, weis, on, rnd: rnd || (() => randomInt(1 << 24) / (1 << 24)), n: 0, base: [0, 0], stage: '', timer: null, done: false, said: [], sayN: 0, first: 0, winner: null, matches: [0, 0] });
  }
  after(ms, f) { clearTimeout(this.timer); this.until = Date.now() + ms / this.speed; this.timer = setTimeout(() => { if (!this.done) f(); }, ms / this.speed); }
  stop() { this.done = true; clearTimeout(this.timer); }
  change() { this.on.change?.(); }
  say(s, text, big) { this.said.push({ n: ++this.sayN, s, text, big: big || undefined }); if (this.said.length > 6) this.said.shift(); }
  // On part de 1500 et on descend à zéro ; pour une seule donne, on compte simplement ses points
  get score() { return this.goal ? this.total.map(v => Math.max(0, this.goal - v)) : this.total; }
  get sign() { return this.goal ? '−' : '+'; }
  get total() { return [this.base[0] + this.pts[0], this.base[1] + this.pts[1]]; }

  deal() {
    const d = Array.from({ length: 36 }, (_, i) => i); for (let i = 35; i > 0; i--) { const j = (this.rnd() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
    this.hands = [0, 1, 2, 3].map(s => d.slice(s * 9, s * 9 + 9).sort((a, b) => a - b));
    this.first = this.n++ ? (this.first + 1) % 4 : this.hands.findIndex(h => h.includes(10)); // le sept de carreau
    Object.assign(this, { known: new Array(36).fill(-1), log: [[], [], [], []], stage: 'deal', trump: null, maker: null, passed: false, trick: [], took: [0, 0], pts: [0, 0], tricks: 0, lastTrick: null, weisBy: null, shown: [], calls: null, stock: null, turn: this.first, gone: Object.assign(new Array(36).fill(0), { count: 0 }), voids: [0, 1, 2, 3].map(() => [false, false, false, false]), match: null, detail: null });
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
    h.splice(h.indexOf(c), 1); this.trick.push({ s, c }); this.gone[c] = 1; this.gone.count++; this.log[s].push(c);
    const lead = suit(this.trick[0].c); if (suit(c) !== lead && !(lead === t)) { if (suit(c) !== t) this.voids[s][lead] = true; } else if (lead === t && suit(c) !== t) this.voids[s][t] = true;
    if (this.weis) {
      if (!this.tricks) { const a = this.calls[s][0]; if (a) { this.say(s, `J’annonce ${a.pts} !`); this.shown.push(s); } }
      if (suit(c) === t && (rank(c) === 6 || rank(c) === 7)) { const o = c === t * 9 + 6 ? c + 1 : c - 1; if (this.gone[o] && this.kq?.[1] === s && this.kq[0] === this.n) { this.stock = s; this.pts[team(s)] += 20; this.say(s, `Stöck ! ${this.sign}20`, true); if (this.reached(team(s))) return; } this.kq = [this.n, s]; }
    }
    if (this.trick.length < 4) { this.turn = (s + 1) % 4; return this.arm(); }
    this.sweep();
  }
  sweep() {
    const w = this.trick[winning(this.trick, this.trump)].s, k = team(w); this.tricks++; this.took[k]++; let wait = 1900;
    const v = this.trick.reduce((a, x) => a + points(x.c, this.trump), 0) + (this.tricks === 9 ? 5 : 0); this.lastTrick = { w, v, cards: this.trick.slice() };
    if (this.tricks === 1 && this.weis && this.shown.length) { this.settle(); wait = 4600; }
    this.stage = 'sweep'; this.turn = w; if (this.winner === null) { this.pts[k] += v; if (this.tricks === 9 && this.took[k] === 9) { this.pts[k] += 100; this.match = k; this.matches[k]++; this.say(w, `MATCH ! ${this.sign}100`, true); wait = 3000; } }
    const over = this.winner !== null || (this.goal && this.total[k] >= this.goal); if (over && this.winner === null) this.winner = k;
    this.after(wait, () => { this.trick = []; if (this.tricks === 9 || over) return this.count(); this.stage = 'play'; this.arm(); }); this.change();
  }
  // La meilleure annonce fait marquer toutes celles de son équipe ; l'autre équipe ne marque rien
  settle() {
    let best = null; for (let i = 0; i < 4; i++) { const s = (this.first + i) % 4, a = this.calls[s][0]; if (a && (!best || better(a, best.a, this.trump) > 0)) best = { s, a }; }
    const k = team(best.s), mine = [best.s, (best.s + 2) % 4], sum = mine.reduce((n, s) => n + worth(this.calls[s]), 0); this.weisBy = { team: k, sum, list: mine.flatMap(s => this.calls[s].map(a => ({ s, text: nameOf(a), pts: a.pts, cards: a.square ? [0, 1, 2, 3].map(i => i * 9 + a.top) : Array.from({ length: a.n }, (_, i) => a.suit * 9 + a.top - a.n + 1 + i) }))) };
    for (const a of this.weisBy.list) for (const c of a.cards) if (!this.gone[c]) this.known[c] = a.s; // tout le monde a vu ces cartes
    this.pts[k] += sum; if (this.goal && this.total[k] >= this.goal) this.winner = k;
  }
  reached(k) { if (!this.goal || this.total[k] < this.goal) return false; this.winner = k; this.after(2200, () => this.count()); this.stage = 'sweep'; this.change(); return true; }
  count() {
    this.stage = 'count'; const [a, b] = this.total, end = !this.goal || this.winner !== null; if (end && this.winner === null) this.winner = a === b ? -1 : a > b ? 0 : 1;
    this.after(end ? 5200 : 6500, () => { if (end) { this.stop(); this.stage = 'end'; return this.on.end?.(); } this.base = this.total; this.pts = [0, 0]; this.deal(); }); this.change();
  }
  // Suite du décompte sans attendre
  skip() { if (this.stage === 'count' && !this.done && this.winner === null) { this.base = this.total; this.pts = [0, 0]; this.deal(); } }
  results() { const [a, b] = this.pts ? this.total : [0, 0], w = this.winner ?? (a === b ? -1 : a > b ? 0 : 1); return [0, 1, 2, 3].sort((x, y) => (team(x) !== w) - (team(y) !== w)).map(s => ({ id: this.seats[s].id, team: team(s), place: w < 0 || team(s) === w ? 0 : 2, label: !this.goal ? `${[a, b][team(s)]} points` : team(s) === w ? 'sortis' : `reste ${this.pts ? this.score[team(s)] : this.goal} points` })); }

  // ----- Réflexion des robots -----
  // Une donne imaginée est-elle crédible ? Celui qui a fait atout avait de quoi, celui qui a passé non.
  likely(h, me) {
    const t = this.trump, m = this.maker, f = this.first, was = s => [...h[s], ...this.log[s]]; let p = 1;
    if (this.passed && f !== me && !(m === null && f === me)) { const x = was(f); if (Math.max(...[0, 1, 2, 3].map(q => strength(x, q))) > 64) p *= 0.12; }
    if (m !== null && m !== me) { const x = was(m), v = strength(x, t); if ([0, 1, 2, 3].some(q => strength(x, q) > v + 8)) p *= 0.12; if (!this.passed && v < 46) p *= 0.2; }
    return p;
  }
  dream(s) { const sizes = this.hands.map(x => x.length); let w = null; for (let i = 0; i < 6; i++) { w = imagine(s, this.hands[s], sizes, this.gone, this.voids, this.known, this.trump, this.rnd); if (!w || this.rnd() < this.likely(w, s)) break; } return w; }
  brainTrump(s) {
    const h = this.hands[s], L = this.seats[s].cfg || LEVELS[this.seats[s].level ?? 1], l = [0, 1, 2, 3].map(t => [t, strength(h, t) + (L.fuzzy ? this.rnd() * 26 : 0)]).sort((a, b) => b[1] - a[1]);
    if (!L.trump) return !this.passed && l[0][1] < 58 ? 'pass' : l[0][0];
    // Essaie chaque atout, et le choix probable du partenaire, sur beaucoup de donnes possibles
    const sum = [0, 0, 0, 0, 0], mate = (s + 2) % 4, run = (w, t, maker) => playout(w.map(x => x.slice()), [], this.first, t, Object.assign(new Array(36).fill(0), { count: 0 }), [0, 1, 2, 3].map(() => [false, false, false, false]), maker, s, [0, 0]) + ([0, 1, 2, 3].reduce((a, q) => a + (w[q].includes(t * 9 + 6) && w[q].includes(t * 9 + 7) ? (team(q) === team(s) ? 20 : -20) : 0), 0));
    const end = performance.now() + (L.ms || 1e9) * 2; for (let k = 0; k < L.trump && (k < 12 || performance.now() < end); k++) { const w = this.dream(s); if (!w) break; for (let t = 0; t < 4; t++) if (l[0][1] - strength(h, t) < 30) sum[t] += run(w, t, s); else sum[t] = -1e9; if (!this.passed) { const t = [0, 1, 2, 3].map(q => [q, strength(w[mate], q)]).sort((a, b) => b[1] - a[1])[0][0]; sum[4] += run(w, t, mate); } }
    if (this.passed) sum[4] = -1e9; const b = sum.indexOf(Math.max(...sum)); return b === 4 ? 'pass' : b;
  }
  brain(s) {
    const h = this.hands[s], t = this.trump, ok = legal(h, this.trick, t), L = this.seats[s].cfg || LEVELS[this.seats[s].level ?? 1]; if (ok.length === 1) return ok[0];
    const plain = choose(h, ok, this.trick, t, this.gone, s, this.voids, this.maker); if (!L.play) return plain;
    // Imagine beaucoup de donnes possibles et essaie chaque carte dans chacune
    const sum = ok.map(c => (c === plain ? 0.5 * L.play : 0)), end = performance.now() + (L.ms || 1e9), deep = L.deep ?? (h.length <= 4 ? 12 : 8);
    for (let k = 0; k < L.play && (k < 12 || performance.now() < end); k++) { // le temps est compté : un petit serveur imagine moins de donnes
      const w = this.dream(s); if (!w) break;
      ok.forEach((c, i) => {
        const hs = w.map(x => x.slice()), g = copyG(this.gone), tr = [...this.trick, { s, c }], took = this.took.slice(); hs[s].splice(hs[s].indexOf(c), 1); g[c] = 1; g.count++; let turn = (s + 1) % 4, bonus = 0, cur = tr;
        if (tr.length === 4) { turn = tr[winning(tr, t)].s; bonus = tr.reduce((a, x) => a + points(x.c, t), 0) + (hs.some(x => x.length) ? 0 : 5); took[team(turn)]++; if (team(turn) !== team(s)) bonus = -bonus; cur = []; }
        sum[i] += bonus + playout(hs, cur, turn, t, g, copyV(this.voids), this.maker, s, took, deep);
      });
    }
    return ok[sum.indexOf(Math.max(...sum))];
  }

  // Ce que chaque écran a le droit de voir : jamais la main des autres
  view(seat = -1) {
    const mine = seat >= 0 && this.hands ? this.hands[seat] : null, my = seat === this.turn && !this.done;
    return {
      stage: this.stage, n: this.n, goal: this.goal, weis: this.weis, turn: ['trump', 'play'].includes(this.stage) ? this.turn : -1, first: this.first, trump: this.trump, maker: this.maker, passed: this.passed, trick: this.trick, tricks: this.tricks, took: this.took, last: this.stage === 'sweep' ? this.lastTrick : null,
      left: Math.max(0, this.until - Date.now()), limit: this.limit / this.speed, total: this.total, score: this.score, base: this.base, prev: seat < 0 && this.lastTrick ? this.lastTrick : undefined, pts: this.pts, sizes: this.hands.map(h => h.length), said: this.said, call: this.tricks < 2 ? this.weisBy : null, match: this.match, winner: this.stage === 'count' || this.stage === 'end' ? this.winner : null,
      seat, hand: mine, ok: mine && my && this.stage === 'play' ? legal(mine, this.trick, this.trump) : null, mine: mine && this.calls && this.weis && this.tricks === 0 ? this.calls[seat].map(a => ({ text: nameOf(a), pts: a.pts })) : null,
    };
  }
}
module.exports = { K, Jass, legal, points, winning, announces, better, choose, suit, rank, SUITS, RANKS };
