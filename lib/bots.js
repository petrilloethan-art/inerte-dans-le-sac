// Robots : de faux joueurs qui vivent dans le serveur et jouent quand on est seul.
// Chacun reçoit les mêmes messages qu'un téléphone et répond par les mêmes commandes.
const crypto = require('crypto');
const rnd = n => crypto.randomInt(n), any = a => a[rnd(a.length)];
const between = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const bell = () => Math.random() + Math.random() + Math.random() - 1.5; // autour de 0, entre -1,5 et 1,5
const NAMES = ['Farinet', 'Heidi', 'Barry', 'Marmotte', 'Bouquetin', 'Fendant', 'Raclette', 'Edelweiss', 'Gotthard'];
const { fourLine } = require('./duel');
// Ce qu'ils écrivent quand il faut inventer une réponse
const LINES = ['Demande à ma mère', 'Un kebab à 4 h du matin', 'Mon ex, évidemment', 'Une raclette sans fromage', 'Le voisin en slip', 'Trois bières et on en reparle', 'La carte bleue de papa', 'Un pigeon alcoolique', 'Le karaoké de trop', 'Une sieste de douze heures', 'Mon banquier en pleurs', 'Un tatouage raté', 'Le fendant de grand-papa', 'Une vache en trottinette', 'Mon horoscope m’avait prévenu', 'Un slip dans le frigo', 'La police, encore', 'Un message vocal de huit minutes'];
const SKILL = [0.2, 0.55, 0.9]; // facile, moyen, fort
const MAX_BOTS = NAMES.length;

// Score d'un robot après t secondes de mini-jeu, selon son adresse q (0 à 1). « die » : moment où il perd.
const PLANS = {
  dino: q => ({ die: 7 + q * between(25, 55), at: t => (300 * t + 4.5 * t * t) / 25 }),
  rocket: q => ({ die: 6 + q * between(20, 45), at: t => (t - 2.4) / 1.3 }),
  stack: q => ({ die: 7 + q * between(18, 38), at: t => t / 1.15 }),
  simon: q => { const max = Math.round(3 + q * 8 + bell()), need = n => n * (n + 1) / 2 * 0.95 + n * 0.7; return { die: need(max + 1), at: t => { let n = 0; while (n < max && need(n + 1) <= t) n++; return n; } }; },
  fruit: q => { const v = 0.45 + q * 1.1; return { die: q < 0.35 ? between(18, 40) : Infinity, at: t => (t - 1.5) * v }; },
  mole: q => { const v = 0.4 + q * 0.95; return { die: Infinity, at: t => (t - 0.8) * v }; },
  stroop: q => { const v = 0.3 + q * 0.55; return { die: Infinity, at: t => (t - 0.5) * v }; },
  snake: q => ({ die: 8 + q * between(20, 50), at: t => t / 2.6 }), brick: q => ({ die: 12 + q * between(20, 50), at: t => (t - 1.5) * 0.75 }), drunk: q => ({ die: 4 + q * between(8, 30), at: t => t }), jump: q => ({ die: 7 + q * between(18, 50), at: t => t * (2 + q) }),
  catch: q => { const v = 0.5 + q * 0.75; return { die: Infinity, at: t => (t - 1) * v }; }, pairs: q => { const v = 0.1 + q * 0.16; return { die: Infinity, at: t => (t - 2) * v }; }, bouncer: q => { const v = 0.35 + q * 0.5; return { die: Infinity, at: t => (t - 1) * v }; }, hoops: q => { const v = 0.1 + q * 0.26; return { die: Infinity, at: t => (t - 1) * v }; },
  calc: q => { const v = 0.1 + q * 0.27; return { die: Infinity, at: t => (t - 1) * v }; },
};

class Bot {
  constructor(room, level, speed) {
    Object.assign(this, { room, level, speed, seen: '', timer: null, loop: null, foePicks: [], readyState: 1, bufferedAmount: 0 });
    this.q = clamp(SKILL[level] + bell() * 0.16, 0.05, 1);
  }
  // Interface d'une connexion
  send(msg) { if (msg.startsWith('{"t":"kart"') || !msg.slice(0, 300).includes('"t":"state"')) return; const m = JSON.parse(msg); setImmediate(() => { if (this.readyState === 1) this.see(m); }); }
  close() { this.readyState = 3; this.rest(); }
  rest() { clearTimeout(this.timer); clearInterval(this.loop); this.timer = this.loop = null; }
  later(ms, f) { clearTimeout(this.timer); this.timer = setTimeout(f, ms / this.speed); }
  every(ms, f) { clearInterval(this.loop); this.loop = setInterval(f, ms / this.speed); }
  answer(v) { this.room.answer(this.player, v); }
  reaction() { return clamp(520 - this.q * 260 + bell() * 70, 170, 900); }

  see(m) {
    const { room } = this;
    if (m.idx !== room.idx || m.phase !== room.phase) return; // message déjà dépassé
    const key = [m.phase, m.idx, m.go, m.duel?.d?.stage, m.duel?.d?.n, m.st?.stage, m.st?.holder, m.st?.n, m.bar?.no].join('|');
    if (key === this.seen) return;
    this.seen = key; this.rest();
    if (m.phase === 'bet') return m.duel ? (m.duel.side < 0 ? this.later(between(600, 2500), () => room.bet(this.player, rnd(2))) : undefined) : m.round.type === 'jass' && !m.racing ? this.later(between(600, 2500), () => room.bet(this.player, rnd(2))) : undefined;
    if (m.phase === 'drinks' && m.bar?.step === 'choose' && m.bar.id === this.player.id) return this.later(between(1800, 3800), () => room.pickSomeone(this.player, this.other()));
    if (m.phase !== 'play') return;
    if (m.duel) return m.duel.side >= 0 ? this.fight(m.round.game, m.duel) : undefined;
    const { type, target } = m.round;
    if (type === 'bomb') { if (m.st?.stage === 'hot' && m.st.holder === this.player.id) { const l = m.st.alive.filter(id => id !== this.player.id && (id !== m.st.from || m.st.alive.length < 3)); this.later(between(1500, 4200 - this.q * 2200), () => this.answer(any(l))); } return; }
    if (m.st) return this.party(m);
    if (['quiz', 'never', 'dilemma', 'vote', 'estimate'].includes(type)) { const good = room.round.answer, v = type === 'vote' ? this.other() : type === 'quiz' ? (Math.random() < 0.3 + this.q * 0.5 ? good : rnd(room.round.choices.length)) : type === 'estimate' ? Math.round(good * (1 + bell() * 0.5 * (1.2 - this.q))) : rnd(2); return this.later(between(1800, 7000), () => this.answer(v)); }
    if (type === 'kart') return; // sur la piste, c'est la TV qui les conduit
    if (type === 'reflex') { if (m.go) { const v = this.reaction(); this.later(v, () => this.answer(v)); } }
    else if (type === 'chrono') { const v = target * 1000 + bell() * (2200 - this.q * 2000); this.later(v, () => this.answer(v)); }
    else if (type === 'tap') { const v = 4 + this.q * 6, t0 = Date.now(); this.every(150, () => this.answer(Math.floor((Date.now() - t0) / 1000 * this.speed * v))); }
    else if (PLANS[type]) {
      const plan = PLANS[type](this.q), t0 = Date.now(); let best = 0;
      this.every(250, () => {
        const t = (Date.now() - t0) / 1000 * this.speed, over = t >= plan.die;
        best = Math.max(best, Math.floor(plan.at(Math.min(t, plan.die))));
        this.answer({ s: best, over }); if (over) this.rest();
      });
    }
  }

  other() { return any(this.room.active().filter(p => p !== this.player)).id; }
  // ----- Épreuves en plusieurs étapes : ils écrivent, votent et jugent -----
  party({ st: s, round: { type } }) {
    const { room } = this, st = room.st, hero = s.hero?.id === this.player.id, say = (v, a = 2500, b = 8000) => this.later(between(a, b), () => this.answer(v));
    if (s.stage === 'count') return say({ y: rnd(2), n: rnd(room.players.length + 1) });
    if (s.stage === 'write') return say(type === 'bluff' && room.round.decoys.length && Math.random() < 0.7 ? any(room.round.decoys) : any(LINES), 4000, 12000);
    if (s.stage === 'pick' && type === 'bluff') { const o = st.opts.map((_, i) => i).filter(i => i !== s.mine), truth = st.opts.findIndex(x => x.truth); return say(Math.random() < this.q * 0.6 ? truth : any(o)); }
    if (s.stage === 'versus') return say(any(st.duels[st.n].map((_, i) => i)));
    if (s.stage === 'pick' || s.stage === 'vote') return say(this.other());
    if (s.stage === 'choose' && hero) return say(any(['truth', 'action']));
    if (s.stage === 'ready' && hero) return say(1);
    if ((s.stage === 'do' || s.stage === 'judge') && !hero) return say(Math.random() < 0.75 ? 1 : 0, 9000, 15000);
    if (s.stage === 'talk' || s.stage === 'read') return say(1);
  }

  // ----- Duels -----
  fight(game, { side, d }) {
    if (game === 'rps' || game === 'penalty') {
      if (d.stage === 'show') { this.foePicks.push(d.picks[1 - side]); return; }
      if (d.stage !== 'pick') return;
      // Un bon robot repère les habitudes de son adversaire.
      const n = [0, 1, 2].map(i => this.foePicks.filter(p => p === i).length), habit = n.indexOf(Math.max(...n));
      let v = rnd(3);
      if (this.foePicks.length > 1 && Math.random() < (this.q - 0.3) * 0.7) v = game === 'rps' ? (habit + 1) % 3 : d.info.shooter === side ? (habit + 1 + rnd(2)) % 3 : habit;
      this.later(between(900, 2600), () => this.answer(v));
    } else if (game === 'draw') {
      if (d.stage === 'wait' && Math.random() < 0.1 - this.q * 0.09) this.later(between(1500, 2400), () => this.answer('early'));
      if (d.stage === 'go') { const v = this.reaction(); this.later(v, () => this.answer(v)); }
    } else if (game === 'four') {
      if (d.stage !== 'turn' || d.turn !== side) return;
      const free = [3, 2, 4, 1, 5, 0, 6].filter(c => d.board[c] < 0), wins = (c, s) => { const b = [...d.board]; let r = 5; while (b[r * 7 + c] >= 0) r--; b[r * 7 + c] = s; return fourLine(b, s); };
      const c = (Math.random() < 0.3 + this.q * 0.7 && free.find(x => wins(x, side))) ?? undefined, block = Math.random() < this.q ? free.find(x => wins(x, 1 - side)) : undefined;
      this.later(between(800, 2200), () => this.answer(Number.isInteger(c) ? c : block ?? (Math.random() < this.q ? free[0] : any(free))));
    } else if (game === 'tug') {
      const v = 3.5 + this.q * 5.5, t0 = Date.now();
      this.every(120, () => this.answer(Math.floor((Date.now() - t0) / 1000 * this.speed * v)));
    } else if (game === 'pong') {
      let coming = null, miss = 0;
      this.every(60, () => {
        const b = this.room.duel?.eng?.ball; if (!b) return;
        const toward = side ? b.vx > 0 : b.vx < 0;
        if (toward !== coming) { coming = toward; miss = bell() * (22 - this.q * 13); }
        // Il ne suit la balle que lorsqu'elle approche, et vise un peu à côté.
        const near = side ? b.x > 60 : b.x < 100;
        this.answer(clamp(((toward && near ? b.y + miss : 45) - 12) / 66, 0, 1));
      });
    }
  }

}

function makeBots(room, n, level, speed, base) {
  return NAMES.slice().sort(() => Math.random() - 0.5).slice(0, n).map((name, i) => {
    const ws = new Bot(room, level, speed);
    const look = { hat: rnd(9), hatC: rnd(10), glasses: rnd(6), glassesC: rnd(10), top: rnd(7), topC: rnd(10), pants: rnd(6), pantsC: rnd(10), shoes: rnd(5), shoesC: rnd(10), held: rnd(11), hair: rnd(7), hairC: rnd(8), face: rnd(5), skin: rnd(6), ride: i % 5, rideC: rnd(10), wheels: rnd(5) };
    return (ws.player = { id: crypto.randomBytes(4).toString('hex'), token: crypto.randomUUID(), name: `🤖 ${name}`, look, ...base(), bot: true, level, ws });
  });
}
module.exports = { makeBots, MAX_BOTS };
