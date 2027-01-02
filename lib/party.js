// Mode à boire : la minorité boit, ou bien le perdant suit un gobelet et le gagnant choisit son cadeau (ou deux roues, au choix).
// Puis la fin de partie : podium, dernier des derniers et classement. Méthodes ajoutées à la classe Room.
const { randomInt } = require('crypto');
const { shuffle } = require('./content');
// Les huit cases de chaque roue. n : gorgées ; 'sec' : cul sec.
const LOSE = [
  { t: '1 gorgée', n: 1 }, { t: '2 gorgées', n: 2 }, { t: 'Sauvé !', n: 0 }, { t: '3 gorgées', n: 3 },
  { t: 'Tu choisis qui boit avec toi', n: 2, pal: true }, { t: '1 gorgée', n: 1 }, { t: 'Cul sec', n: 'sec' }, { t: 'Tout le monde boit', n: 1, all: true },
];
const WIN = [
  { t: 'Offre 2 gorgées', give: 2 }, { t: 'Offre 1 gorgée', give: 1 }, { t: 'Tournée générale', others: 1 }, { t: 'Offre 3 gorgées', give: 3 },
  { t: 'Immunité', immune: true }, { t: 'Offre 2 gorgées', give: 2 }, { t: 'Offre un cul sec', give: 'sec' }, { t: '+300 points', points: 300 },
];
// Les gobelets : contenu visible, retournés à FLIP, puis un échange par durée de PACE (ms), de plus en plus vite.
const FLIP = 2000, PACE = [1050, 920, 800, 690, 600, 520], PAIRS = [[0, 1], [1, 2], [0, 2]], isTrio = b => b?.step === 'cups' || b?.step === 'gift';
const GIFTS = WIN.filter((w, i) => WIN.findIndex(o => o.t === w.t) === i), offers = w => !!(w.give || w.others);
const SOFT = 14; // au-delà, le jeu sert de l'eau à ce joueur
const amount = n => (n === 'sec' ? 'cul sec' : `${n} gorgée${n > 1 ? 's' : ''}`);
const verb = (ids, n) => (n === 'sec' ? (ids.length > 1 ? 'font cul sec' : 'fait cul sec') : `${ids.length > 1 ? 'boivent' : 'boit'} ${amount(n)}`);

module.exports = {
  WHEELS: { lose: LOSE.map(s => s.t), win: WIN.map(s => s.t) },
  methods: {
    // Après chaque épreuve : qui boit, et comment on l'annonce
    consequences() {
      this.tab = null;
      if (!this.soir || !this.settings.drink || this.sober) return;
      const { type } = this.round, { result } = this, { rows } = result, on = this.players.filter(p => p.ws), row = p => rows.find(r => r.id === p.id), ids = f => on.filter(f).map(p => p.id);
      if (on.length < 2) return;
      const group = (title, list, n, safe) => { this.tab = { group: true, title, ids: list, n, safe }; };
      if (type === 'dilemma') {
        const [a, b] = result.counts, side = v => ids(p => row(p)?.pick === v), all = [...side(0), ...side(1)];
        if (!all.length) return;
        if (a === b) group('Égalité : tout le monde trinque', all, 1);
        else if (!a || !b) group('Tous d’accord : personne ne boit', [], 0, all);
        else group('La minorité boit', side(a < b ? 0 : 1), 1, side(a < b ? 1 : 0));
      } else if (type === 'never') { const did = ids(p => row(p)?.pick === 1); group(did.length ? 'Ceux qui l’ont déjà fait boivent' : 'Personne ne l’a fait : vous êtes sages', did, did.length ? 1 : 0, ids(p => row(p)?.pick === 0)); }
      else if (type === 'vote') { const max = result.tally[0]?.n, top = result.tally.filter(t => t.n === max).map(t => t.id); if (top.length) group(top.length > 1 ? 'Le groupe a parlé : ils boivent' : 'Le groupe a parlé', top, 2); }
      else {
        // Un gagnant et un ou plusieurs perdants : les roues décident.
        const scored = rows.filter(r => !r.bet && r.pts > 0 && on.some(p => p.id === r.id)).sort((x, y) => y.pts - x.pts), best = scored.filter(r => r.pts === scored[0].pts);
        const win = best.length && best[0].pts >= 300 ? best[randomInt(best.length)].id : null;
        let lose;
        if (rows.some(r => r.due !== undefined)) { const max = Math.max(0, ...rows.map(r => r.due || 0)); lose = max ? ids(p => row(p)?.due === max) : []; }
        else if (type === 'duel') lose = ids(p => { const r = row(p); return r?.fighter && !r.ok; });
        else if (type === 'quiz') lose = ids(p => !row(p)?.ok);
        else { const rank = p => (row(p) && !row(p).early ? row(p).rank : 999), worst = Math.max(...on.map(rank)); lose = worst > Math.min(...on.map(rank)) ? ids(p => rank(p) === worst) : []; }
        lose = lose.filter(id => id !== win);
        if (win || lose.length) this.tab = { win, lose };
      }
    },

    // ----- Déroulé, étape par étape. Tout avance seul ; « Suite » passe à l'étape d'après. -----
    drinks() {
      const t = this.tab, crew = this.teamStep(); this.tab = null; this.steps = [];
      if (!t && !crew) return this.scores();
      if (!t || t.group) { if (t) this.steps.push(() => this.pour(t)); if (crew) this.steps.push(crew); return this.nextStep(); }
      const lose = t.lose.filter(id => { const p = this.byId(id); if (p?.immune) { p.immune = false; (t.saved ||= []).push(id); return false; } return p; });
      if (this.settings.fate !== 'wheels') {
        const saved = t.saved || [];
        if (lose.length) this.steps.push(() => this.cups(lose, saved));
        else if (saved.length && !t.win) this.steps.push(() => this.pour({ title: `🛡️ ${saved.map(id => this.byId(id)?.name).filter(Boolean).join(', ')} : immunité !`, ids: [], n: 0 }));
        if (t.win) this.steps.push(() => this.gift(t.win, lose.length ? [] : saved));
        if (crew) this.steps.push(crew);
        return this.nextStep();
      }
      const pick = (wheel, bad) => { let i; do { i = randomInt(wheel.length); } while (bad(wheel[i])); return i; };
      const li = lose.length ? pick(LOSE, s => (s.n === 'sec' && (lose.length > 2 || lose.some(id => this.byId(id).sec))) || (s.pal && lose.length > 1)) : null, wi = t.win ? pick(WIN, () => false) : null, L = LOSE[li], W = WIN[wi];
      this.steps.push(() => this.showStep({ step: 'wheels', lose: li === null ? null : { ids: lose, i: li }, win: wi === null ? null : { id: t.win, i: wi }, saved: t.saved || [] }, 8200));
      if (L) {
        if (L.all) this.steps.push(() => this.pour({ title: 'Tout le monde boit', ids: this.active().map(p => p.id), n: 1 }));
        else if (L.pal) this.steps.push(() => this.choose(lose[0], 'Qui boit avec toi ?', id => this.pour({ title: 'À deux, c’est mieux', ids: [lose[0], id], n: L.n })));
        else if (L.n) this.steps.push(() => this.pour({ ids: lose, n: L.n }));
      }
      if (W) {
        if (offers(W)) this.steps.push(() => this.reward(t.win, W));
        else this.steps.unshift(this.steps.shift(), () => this.reward(t.win, W)); // seulement quand la roue s'est arrêtée
      }
      if (crew) this.steps.push(crew);
      this.nextStep();
    },
    // Ce que le gagnant a reçu, de la roue ou de son choix
    reward(id, W) {
      if (W.give) return this.choose(id, `Tu offres ${W.give === 'sec' ? 'un cul sec' : amount(W.give)} : à qui ?`, to => this.pour({ ids: [to], n: W.give, by: id }));
      if (W.others) return this.pour({ title: 'Tournée générale !', ids: this.active().filter(p => p.id !== id).map(p => p.id), n: 1, by: id });
      const p = this.byId(id); if (p && W.immune) p.immune = true; if (p && W.points) p.score += W.points; this.nextStep();
    },

    // ----- Trois gobelets pour les perdants, trois cadeaux pour le gagnant : on choisit 0, 1 ou 2 sur son téléphone -----
    // stage : mix (on mélange), pick (on choisit), show (on découvre)
    cups(ids, saved = []) {
      ids = ids.filter(id => this.byId(id)); if (!ids.length) return this.nextStep();
      const sec = ids.length < 3 && !ids.some(id => this.byId(id).sec) && !randomInt(4), swaps = []; let at = FLIP + 900, last = null;
      for (const ms of PACE) { let s; do { s = PAIRS[randomInt(3)]; } while (s === last); last = s; swaps.push([...s, at, ms]); at += ms + 50; }
      this.bar = { step: 'cups', stage: 'mix', ids, saved, cups: shuffle([0, 1, sec ? 'sec' : 3]), swaps, flip: FLIP, mix: at + 300, picks: {}, no: ++this.barN };
      this.openTrio();
    },
    gift(id, saved = []) {
      if (!this.byId(id)) return this.nextStep();
      const good = shuffle(GIFTS.filter(offers)), three = shuffle([good[0], good[1], shuffle([...good.slice(2), ...GIFTS.filter(w => !offers(w))])[0]]);
      this.bar = { step: 'gift', stage: 'pick', id, saved, gifts: three.map(w => w.t), no: ++this.barN };
      this.openTrio();
    },
    openTrio() {
      const b = this.bar;
      if (b.stage === 'mix') this.setPhase('drinks', b.mix, () => this.startPick());
      else this.setPhase('drinks', b.step === 'cups' ? 8000 : 10000, () => this.closeTrio());
      this.push();
    },
    startPick() { this.bar.stage = 'pick'; this.openTrio(); },
    pickTrio(p, step, v) {
      const b = this.bar; if (this.phase !== 'drinks' || this.paused || b?.step !== step || b.stage !== 'pick' || ![0, 1, 2].includes(v)) return;
      if (step === 'gift') { if (b.id === p.id) { b.picked = v; this.closeTrio(); } return; }
      if (!b.ids.includes(p.id) || Object.hasOwn(b.picks, p.id)) return;
      b.picks[p.id] = v; if (this.allPicked()) this.closeTrio(); else this.push();
    },
    allPicked() { return this.bar.ids.every(id => Object.hasOwn(this.bar.picks, id)); },
    // On découvre. Ceux qui n'ont rien choisi prennent au hasard.
    closeTrio() {
      const b = this.bar; b.stage = 'show';
      if (b.step === 'gift') {
        b.picked ??= randomInt(3); const W = GIFTS.find(w => w.t === b.gifts[b.picked]);
        this.steps.unshift(() => (this.byId(b.id) ? this.reward(b.id, W) : this.nextStep()));
      } else {
        b.end = [...b.cups]; for (const [x, y] of b.swaps) [b.end[x], b.end[y]] = [b.end[y], b.end[x]];
        for (const id of b.ids) if (!Object.hasOwn(b.picks, id)) b.picks[id] = randomInt(3);
        const who = n => b.ids.filter(id => b.end[b.picks[id]] === n && this.byId(id));
        this.steps.unshift(...[1, 3, 'sec'].filter(n => who(n).length).map(n => () => (who(n).length ? this.pour({ ids: who(n), n }) : this.nextStep())));
      }
      this.setPhase('drinks', b.step === 'cups' ? 3400 : 1800, () => this.nextStep()); this.push();
    },
    // Après une pause : on remélange depuis le début, ou on redonne tout le temps de choisir
    resumeStep() {
      const b = this.bar; if (!isTrio(b) || b.stage === 'show' || (b.step === 'cups' ? !b.ids.length : !this.byId(b.id))) return this.nextStep();
      b.no = ++this.barN; if (b.step === 'cups' && b.stage === 'pick' && this.allPicked()) this.closeTrio(); else this.openTrio();
    },
    // Un joueur est retiré de la partie
    leftTrio(id) {
      const b = this.bar; if (this.phase !== 'drinks' || !isTrio(b)) return;
      if (b.step === 'cups') b.ids = b.ids.filter(o => o !== id);
      if (this.paused || b.stage === 'show') return;
      if (b.step === 'gift' ? b.id === id : !b.ids.length) this.nextStep(); else if (b.step === 'cups' && b.stage === 'pick' && this.allPicked()) this.closeTrio();
    },
    // Ce qu'un téléphone a le droit de savoir : ni le contenu des gobelets, ni les échanges
    barFor(p) {
      if (this.bar?.step !== 'cups') return this.bar;
      const { step, stage, ids, no, picks } = this.bar; return { step, stage, ids, no, mine: p ? picks[p.id] : undefined };
    },

    // Par équipes : toutes les quatre épreuves, le camp qui a le moins marqué boit ; à la fin, c'est le camp perdant
    teamStep() {
      const v = this.teamView(), last = this.idx >= this.rounds.length - 1; if (!v || !v.every(o => o.ids.length) || (!last && (this.idx + 1) % 4)) return null;
      const won = v.map((o, i) => (last ? o.score : o.score - this.squads.base[i])), name = ['Bleus', 'Rouges']; this.squads.base = v.map(o => o.score);
      if (!this.soir || !this.settings.drink || won[0] === won[1]) return null; const low = won[0] < won[1] ? 0 : 1;
      return () => this.pour({ title: last ? `Les ${name[1 - low]} gagnent, les ${name[low]} boivent` : `Point équipes : les ${name[1 - low]} dominent, les ${name[low]} boivent`, ids: this.active().filter(p => p.team === low).map(p => p.id), n: last ? 2 : 1 });
    },
    byId(id) { return this.players.find(p => p.id === id); },
    nextStep() { const f = this.steps.shift(); if (f) f(); else { this.bar = null; this.scores(); } },
    showStep(bar, ms) { this.bar = { ...bar, no: ++this.barN }; /* no : numéro de l'étape ; n : gorgées */ this.setPhase('drinks', ms, () => this.nextStep()); this.push(); },
    // Une scène : ces joueurs boivent
    pour({ title, ids, n, safe = [], by = null }) {
      ids = ids.filter(id => this.byId(id));
      const water = n ? ids.filter(id => this.byId(id).sips >= SOFT) : [];
      for (const id of ids) { const p = this.byId(id); if (n && !water.includes(id)) { p.sips += n === 'sec' ? 4 : n; if (n === 'sec') p.sec = true; } }
      this.showStep({ step: 'pour', title: title || null, ids, n, safe, by, water, text: ids.length && n ? verb(ids, n) : '' }, ids.length ? 6200 : 3800);
    },
    choose(id, title, then) {
      if (!this.byId(id)?.ws) return then(this.anyone(id));
      this.then = then; this.showStep({ step: 'choose', id, title }, 15000);
      this.setPhase('drinks', 15000, () => then(this.anyone(id))); this.push();
    },
    anyone(but) { const l = this.active().filter(p => p.id !== but); return (l.length ? l[randomInt(l.length)] : this.byId(but)).id; },
    pickSomeone(p, id) { if (this.phase !== 'drinks' || this.paused || this.bar?.step !== 'choose' || this.bar.id !== p.id || id === p.id || !this.byId(id)) return; this.then(id); },
    skipStep() { if (isTrio(this.bar) && this.bar.stage === 'mix') this.startPick(); else if (this.bar?.step === 'cups' && this.bar.stage === 'pick' && Date.now() - this.startedAt < 700 / this.speed) return; /* double appui : le choix vient de s’ouvrir */ else if (isTrio(this.bar) && this.bar.stage !== 'show') this.closeTrio(); else if (this.bar?.step === 'choose') this.then(this.anyone(this.bar.id)); else this.nextStep(); },

    // ----- Fin de partie : podium, puis le dernier et son gage, puis les classements -----
    finish() {
      this.idx = this.rounds.length - 1; this.bar = null;
      this.record(); if (this.rematch) return this.restart();
      const real = this.players.filter(p => p.ws && !(p.bot && this.quick)), low = Math.min(...real.map(p => p.score)), last = real.filter(p => p.score === low);
      this.finale = { step: this.squads ? 'teams' : 'podium', last: !this.quick && !this.sober && real.length > 2 && last.length < real.length ? last[randomInt(last.length)].id : null, gages: shuffle((this.quick ? this.quick.game === 'hot4' : this.settings.spicy === 4) ? this.bank.cucu : this.bank.gages).slice(0, 8), i: randomInt(8) };
      this.setPhase('end', this.squads ? 9000 : 13000, () => this.nextFinale());
      this.push(); this.save();
    },
    nextFinale() {
      const f = this.finale; if (!f || f.step === 'final') return;
      if (f.step === 'teams') { f.step = 'podium'; this.setPhase('end', 13000, () => this.nextFinale()); return this.push(); }
      f.step = f.step === 'podium' && f.last && !this.quick && this.byId(f.last) ? 'shame' : 'final';
      this.setPhase('end', f.step === 'shame' ? 24000 : 0, () => this.nextFinale()); this.push();
    },

    // ----- Classement général de la soirée, partie après partie -----
    record() {
      if (this.counted || this.idx < 0 || this.solo) return; // battre des robots ne compte pas
      this.counted = true;
      const max = Math.max(...this.players.map(p => p.score));
      for (const p of this.players) {
        const h = this.hall.get(p.name) || { games: 0, wins: 0, points: 0, sips: 0 };
        this.hall.set(p.name, { look: p.look, games: h.games + 1, wins: h.wins + (p.score === max && max > 0 ? 1 : 0), points: h.points + p.score, sips: h.sips + p.sips });
      }
    },
    hallView() { return [...this.hall].map(([name, h]) => ({ name, ...h })).sort((a, b) => b.points - a.points).slice(0, 30); },
  },
};
