// Duels à deux joueurs. Le camp 0 est à gauche sur la TV, le camp 1 à droite.
const { randomInt } = require('crypto');
const DUELS = [
  { id: 'rps', name: 'Pierre-feuille-ciseaux', icon: '✌️', desc: 'Deux manches gagnantes' },
  { id: 'tug', name: 'Tir à la corde', icon: '🪢', desc: 'Celui qui tapote le plus vite' },
  { id: 'draw', name: 'Duel de cow-boys', icon: '🤠', desc: 'Dégaine au signal, pas avant' },
  { id: 'penalty', name: 'Tirs au but', icon: '⚽', desc: 'Tireur contre gardien' },
  { id: 'four', name: 'Puissance 4', icon: '🔴', desc: 'Aligne quatre jetons' },
  { id: 'pong', name: 'Pong', icon: '🏓', desc: 'Premier à trois points' },
];

const FAKES = ['TIRELIRE !', 'TIRE-BOUCHON !', 'TIROIR !', 'TITANIC !', 'RETIREZ !', 'TISANE !', 'PAN… CAKE !', 'TIRAMISU !'];
class Duel {
  // on.change : l'état a changé ; on.live : image en direct pour la TV ; on.end(gagnant)
  constructor(game, speed, on) {
    Object.assign(this, { game, speed, on, score: [0, 0], n: 0, stage: '', picks: [null, null], info: null, timer: null, loop: null, done: false });
    this.startedAt = Date.now();
    this[game]();
  }
  after(ms, f) { clearTimeout(this.timer); this.until = Date.now() + ms / this.speed; this.timer = setTimeout(f, ms / this.speed); }
  stop() { this.done = true; clearTimeout(this.timer); clearInterval(this.loop); }
  end(w) { if (this.done) return; this.stop(); this.stage = 'end'; this.on.end(w); }
  forfeit(side) { this.end(1 - side); }
  leader() { const [a, b] = this.score; return a === b ? randomInt(2) : a > b ? 0 : 1; }
  // Le choix de l'adversaire reste secret jusqu'à la révélation.
  view(side) {
    const show = this.stage === 'show';
    return {
      board: this.board, turn: this.turn, last: this.last, line: this.line,
      stage: this.stage, n: this.n, score: this.score, info: this.info, left: Math.max(0, this.until - Date.now()),
      picks: show ? this.picks : [0, 1].map(i => (this.picks[i] === null ? null : i === side ? this.picks[i] : true)),
    };
  }
  input(side, v) { if (!this.done) this['on_' + this.game](side, v); }

  // ----- Choix simultanés : pierre-feuille-ciseaux et tirs au but -----
  ask() { this.stage = 'pick'; this.picks = [null, null]; this.info = this.game === 'penalty' ? { shooter: this.n % 2 } : null; this.after(4200, () => this.show()); this.on.change(); }
  pick(side, v) {
    if (this.stage !== 'pick' || this.picks[side] !== null || ![0, 1, 2].includes(v)) return;
    this.picks[side] = v;
    if (this.picks.every(p => p !== null)) this.show(); else this.on.change();
  }
  show() {
    this.picks = this.picks.map(p => (p === null ? randomInt(3) : p));
    const [a, b] = this.picks;
    let win; // null : personne ne marque
    if (this.game === 'rps') win = a === b ? null : (a - b + 3) % 3 === 1 ? 0 : 1; // 0 pierre, 1 feuille, 2 ciseaux
    else win = a !== b ? this.info.shooter : null;
    if (win !== null) this.score[win]++;
    this.info = { ...this.info, win };
    this.n++;
    this.stage = 'show';
    this.after(3000, () => {
      const [x, y] = this.score;
      const over = this.game === 'rps' ? x === 2 || y === 2 || this.n >= 9 : this.n >= 6 && this.n % 2 === 0 && (x !== y || this.n >= 12);
      if (over) this.end(this.leader()); else this.ask();
    });
    this.on.change();
  }
  rps() { this.ask(); } on_rps(s, v) { this.pick(s, v); }
  penalty() { this.ask(); } on_penalty(s, v) { this.pick(s, v); }

  // ----- Cow-boys -----
  draw() {
    this.stage = 'wait'; this.picks = [null, null]; this.info = null; let traps = randomInt(4);
    // Des faux signaux avant le vrai : il faut lire, pas seulement réagir
    const next = () => { if (traps-- > 0) { this.info = { fake: FAKES[randomInt(FAKES.length)] }; this.after(700 + randomInt(1500), next); return this.on.change(); } this.info = null; this.stage = 'go';
      this.after(3000, () => this.shot());
      this.on.change();
    };
    this.after(1800 + randomInt(3200), next);
    this.on.change();
  }
  on_draw(side, v) {
    if (this.picks[side] !== null) return;
    if (v === 'early' && this.stage === 'wait') return this.shot(1 - side, true);
    if (this.stage !== 'go' || typeof v !== 'number' || !(v >= 0)) return;
    this.picks[side] = Math.round(Math.min(3000, Math.max(80, v)));
    // On laisse à l'autre le temps d'arriver : c'est la réaction mesurée sur le téléphone qui compte.
    if (this.picks[1 - side] !== null) this.shot(); else this.after(700, () => this.shot());
  }
  shot(win, early = false) {
    if (win === undefined) { const [a, b] = this.picks.map(p => p ?? 9999); win = a === b ? null : a < b ? 0 : 1; }
    if (win !== null) this.score[win]++;
    this.info = { win, early }; this.n++; this.stage = 'show';
    this.after(2800, () => { if (Math.max(...this.score) >= 2 || this.n >= 7) this.end(this.leader()); else this.draw(); });
    this.on.change();
  }

  // ----- Corde -----
  tug() {
    const t0 = Date.now(); this.stage = 'live'; this.taps = [0, 0]; this.pos = 0;
    this.after(15000, () => this.end(this.pos === 0 ? randomInt(2) : this.pos < 0 ? 0 : 1));
    this.loop = setInterval(() => {
      const cap = (Date.now() - t0) / 1000 * 22 * this.speed + 5, [a, b] = this.taps.map(n => Math.min(n, cap));
      this.score = [Math.round(a), Math.round(b)]; this.pos = (b - a) / 28;
      this.on.live({ pos: Math.max(-1, Math.min(1, this.pos)) });
      if (Math.abs(this.pos) >= 1) this.end(this.pos < 0 ? 0 : 1);
    }, 80);
    this.on.change();
  }
  on_tug(side, v) { if (Number.isInteger(v) && v > this.taps[side]) this.taps[side] = v; }

  // ----- Puissance 4 : 7 colonnes, 6 lignes, 7 secondes par coup -----
  four() { this.board = Array(42).fill(-1); this.turn = randomInt(2); this.fourTurn(); }
  fourTurn() { this.stage = 'turn'; this.after(7000, () => { const free = [0, 1, 2, 3, 4, 5, 6].filter(c => this.board[c] < 0); this.drop(this.turn, free[randomInt(free.length)]); }); this.on.change(); }
  on_four(side, c) { if (this.stage === 'turn' && side === this.turn && Number.isInteger(c) && c >= 0 && c < 7 && this.board[c] < 0) this.drop(side, c); }
  drop(side, c) {
    let r = 5; while (this.board[r * 7 + c] >= 0) r--; this.last = r * 7 + c; this.board[this.last] = side; this.n++;
    this.line = fourLine(this.board, side);
    if (this.line || this.n >= 42) { this.stage = 'show'; this.info = { win: this.line ? side : null }; if (this.line) this.score[side]++; this.after(3200, () => this.end(this.line ? side : randomInt(2))); return this.on.change(); }
    this.turn = 1 - side; this.fourTurn();
  }

  // ----- Pong : terrain de 160 × 90 -----
  pong() {
    this.stage = 'live'; this.pad = [45, 45]; this.want = [45, 45]; this.serve(randomInt(2) ? 1 : -1);
    this.after(60000, () => this.end(this.leader()));
    let last = Date.now();
    this.loop = setInterval(() => {
      const now = Date.now(); let dt = Math.min(0.2, (now - last) / 1000) * this.speed; last = now;
      for (; dt > 0 && !this.done; dt -= 1 / 60) this.pongStep(1 / 60);
      if (!this.done) this.on.live({ x: +this.ball.x.toFixed(1), y: +this.ball.y.toFixed(1), pad: this.pad.map(p => +p.toFixed(1)) });
    }, 30);
    this.on.change();
  }
  serve(dir) { this.ball = { x: 80, y: 45, vx: (92 + Math.min(30, this.n * 6)) * dir, vy: (randomInt(2) ? 1 : -1) * (25 + randomInt(45)), wait: 0.9 }; }
  pongStep(dt) {
    const b = this.ball;
    this.pad = this.pad.map((p, i) => p + Math.max(-210 * dt, Math.min(210 * dt, this.want[i] - p)));
    if (b.wait > 0) { b.wait -= dt; return; }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y < 3) { b.y = 3; b.vy = Math.abs(b.vy); } if (b.y > 87) { b.y = 87; b.vy = -Math.abs(b.vy); }
    for (const i of [0, 1]) {
      const px = i ? 151 : 9, toward = i ? b.vx > 0 : b.vx < 0;
      if (toward && Math.abs(b.x - px) < 4 && Math.abs(b.y - this.pad[i]) < 10.8) {
        const v = Math.min(215, Math.abs(b.vx) * 1.09);
        b.vx = i ? -v : v; b.vy = (b.y - this.pad[i]) * 9;
      }
    }
    if (b.x < -4 || b.x > 164) {
      const w = b.x < 0 ? 1 : 0; this.score[w]++; this.n++;
      if (this.score[w] >= 3) return this.end(w);
      this.serve(w ? -1 : 1); this.on.change();
    }
  }
  on_pong(side, v) { if (typeof v === 'number' && v >= 0 && v <= 1) this.want[side] = 12 + v * 66; }
}
// Quatre jetons alignés du même camp, ou null
function fourLine(b, s) { for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const l = [0, 1, 2, 3].map(k => [r + dr * k, c + dc * k]); if (l.every(([y, x]) => y < 6 && x >= 0 && x < 7 && b[y * 7 + x] === s)) return l.map(([y, x]) => y * 7 + x); } return null; }
module.exports = { Duel, DUELS, fourLine };
