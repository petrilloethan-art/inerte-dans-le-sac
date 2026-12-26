// Épreuves de soirée en plusieurs étapes. Ces méthodes sont ajoutées à la classe Room.
const { randomInt } = require('crypto');
const { shuffle } = require('./content');

// Nombre de joueurs minimum pour que l'épreuve ait un sens
const STAGED = { count: 3, bluff: 2, author: 3, spy: 3, dare: 2, seven: 2, curse: 2 };
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^(de l|de la|du|des|de|d|le|la|les|l|un|une)[ '’]+/, '').replace(/[^a-z0-9]/g, '');
const tidy = (v, max) => { const s = typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max).replace(/[.\s]+$/, '') : ''; return s; };

module.exports = {
  STAGED,
  methods: {
    active() { return this.players.filter(p => p.ws); },
    stage(name, ms, then) {
      Object.assign(this.st, { stage: name });
      this.answers = new Map();
      this.setPhase('play', ms, then);
      this.push();
    },
    // Celui qui est passé le moins souvent
    pickHero() {
      const p = shuffle(this.active()).sort((a, b) => (a.turns || 0) - (b.turns || 0))[0];
      p.turns = (p.turns || 0) + 1;
      return { id: p.id, name: p.name, look: p.look };
    },

    playStaged() {
      const r = this.round, st = this.st = {};
      if (r.type === 'count') this.stage('count', 40e3, () => this.reveal());
      else if (r.type === 'bluff') this.stage('write', 60e3, () => this.bluffPick());
      else if (r.type === 'author') this.stage('write', 60e3, () => this.authorPick());
      else if (r.type === 'spy') {
        const all = shuffle(this.active()), swap = randomInt(2);
        Object.assign(st, { spy: all[randomInt(all.length)].id, words: swap ? [r.odd, r.word] : [r.word, r.odd], order: shuffle(all).map(p => p.id) });
        this.stage('talk', (30 + 15 * all.length) * 1000, () => this.stage('vote', 30e3, () => this.reveal()));
      } else if (r.type === 'dare') { st.hero = this.pickHero(); this.stage('choose', 25e3, () => { st.kind = 'pass'; this.reveal(); }); }
      else if (r.type === 'seven') { st.hero = this.pickHero(); this.stage('ready', 20e3, () => this.sevenGo()); }
      else if (r.type === 'curse') {
        const [a, b] = shuffle(this.active());
        this.rule = { text: r.q.replaceAll('{A}', a.name).replaceAll('{B}', b.name), until: this.idx + 3 };
        this.stage('read', 15e3, () => this.nextRound());
      }
    },
    sevenGo() { this.stage('go', 7000, () => this.stage('judge', 20e3, () => this.reveal())); },
    bluffPick() {
      const r = this.round, map = new Map([[plain(r.answer), { text: r.answer, truth: true, by: [] }]]);
      for (const [id, a] of this.answers) { const k = plain(a.v); if (map.has(k)) map.get(k).by.push(id); else map.set(k, { text: a.v, by: [id] }); }
      for (const d of shuffle(r.decoys)) if (map.size < 4 && !map.has(plain(d))) map.set(plain(d), { text: d, by: [] });
      this.st.opts = shuffle([...map.values()]);
      this.stage('pick', 35e3, () => this.reveal());
    },
    authorPick() {
      const st = this.st;
      if (!st.texts) {
        st.texts = shuffle([...this.answers].map(([id, a]) => ({ id, text: a.v }))).slice(0, 3); st.n = 0; st.picks = [];
      } else { st.picks.push(this.answers); st.n++; }
      if (st.n >= st.texts.length) return this.reveal();
      this.stage('pick', 25e3, () => this.authorPick());
    },

    stageDone(p) {
      const { stage, hero } = this.st;
      if (hero) { const mine = hero.id === p.id; if (stage === 'go' || ['do', 'judge'].includes(stage) === mine) return true; }
      return this.answers.has(p.id);
    },
    stageAnswer(p, v) {
      const { st } = this, r = this.round, s = st.stage;
      if (this.stageDone(p)) return;
      let val = v;
      if (s === 'count') { if (!v || ![0, 1].includes(v.y) || !Number.isInteger(v.n) || v.n < 0 || v.n > this.players.length) return; val = { y: v.y, n: v.n }; }
      else if (s === 'write') {
        val = tidy(v, 70); if (!val) return;
        if (r.type === 'bluff') {
          if (plain(val) === plain(r.answer) || !plain(val)) return this.tell(p, 'Oups, c’est trop proche de la vraie réponse ! Invente autre chose.');
          val = val[0].toLowerCase() + val.slice(1);
        }
      } else if (s === 'pick' && r.type === 'bluff') { const o = st.opts[v]; if (!Number.isInteger(v) || !o || (o.by.includes(p.id) && !o.truth)) return; }
      else if (s === 'vote' || s === 'pick') { if (!this.players.some(o => o.id === v) || (s === 'vote' && v === p.id)) return; }
      else if (s === 'choose') { if (!['truth', 'action', 'pass'].includes(v)) return; st.kind = v; if (v === 'pass') return this.reveal(); return this.stage('do', 90e3, () => this.reveal()); }
      else if (s === 'ready') return this.sevenGo();
      else if (s === 'do' || s === 'judge') { if (v !== 0 && v !== 1) return; }
      else if (s === 'talk' || s === 'read') val = 1;
      else return;
      this.answers.set(p.id, { v: val });
      if (this.stageOver()) return;
      this.pushTv(); this.pushPlayer(p);
    },
    // Passe à la suite dès que tout le monde a répondu. Renvoie vrai si l'étape a changé.
    stageOver() {
      const on = this.active(), { st } = this, s = st?.stage;
      if (this.phase !== 'play' || !st || this.paused || !on.length || s === 'go' || s === 'ready' || s === 'choose') return false;
      if (s === 'talk' ? on.filter(p => this.answers.has(p.id)).length <= on.length / 2 : !on.every(p => this.stageDone(p))) return false;
      if (s === 'talk') this.stage('vote', 30e3, () => this.reveal());
      else if (s === 'read') this.nextRound();
      else if (s === 'write') this.round.type === 'bluff' ? this.bluffPick() : this.authorPick();
      else if (s === 'pick' && this.round.type === 'author') this.authorPick();
      else this.reveal();
      return true;
    },

    // Ce que chaque écran a le droit de voir (p = null pour la TV)
    stageView(p) {
      const { st } = this, r = this.round;
      if (!st?.stage || this.phase !== 'play') return null;
      const s = st.stage, o = { stage: s, n: st.n, hero: st.hero, kind: st.kind };
      if (r.type === 'bluff' && s === 'pick') { o.opts = st.opts.map(x => x.text); if (p) o.mine = st.opts.findIndex(x => x.by.includes(p.id) && !x.truth); }
      if (r.type === 'author' && s === 'pick') { o.text = st.texts[st.n].text; o.of = st.texts.length; if (p) o.mine = st.texts[st.n].id === p.id; }
      if (r.type === 'spy') { o.order = st.order; if (p) o.word = st.words[p.id === st.spy ? 1 : 0]; }
      if (r.type === 'dare' && s === 'do') o.text = st.kind === 'truth' ? r.q : r.action;
      if (r.type === 'seven' && (s === 'go' || s === 'judge')) o.text = r.q;
      if (r.type === 'curse') o.text = this.rule?.text;
      return o;
    },

    stageReveal(result, rows, list, byRank) {
      const { st } = this, r = this.round, add = (id, pts, msg, due = 0) => { if (this.players.some(p => p.id === id)) rows.push({ id, pts, msg, due }); };
      const name = id => this.players.find(p => p.id === id)?.name || '?';
      if (r.type === 'count') {
        result.total = list.filter(e => e.a.v.y).length; result.of = list.length;
        byRank(list, e => Math.abs(e.a.v.n - result.total), e => e.a.v.n);
        rows.forEach(o => { o.msg = `Tu avais dit ${o.label}, la réponse était ${result.total}.`; });
      } else if (r.type === 'bluff') {
        const picks = new Map(list.map(e => [e.id, e.a.v])), opts = st.opts || [];
        result.opts = opts.map((o, i) => ({ text: o.text, truth: !!o.truth, by: o.by, picks: [...picks].filter(([, v]) => v === i).map(([id]) => id) }));
        for (const p of this.players) {
          const pick = opts[picks.get(p.id)], fooled = result.opts.filter(o => !o.truth && o.by.includes(p.id)).reduce((n, o) => n + o.picks.length, 0);
          if (!pick && !fooled) continue;
          add(p.id, (pick?.truth ? 700 : 0) + fooled * 250, `${pick?.truth ? 'Tu as trouvé la vérité.' : pick ? 'Tu t’es fait avoir.' : 'Tu n’as pas voté.'}${fooled ? ` Ton bluff a piégé ${fooled} personne${fooled > 1 ? 's' : ''} !` : ''}`, pick?.truth ? 0 : 1);
        }
      } else if (r.type === 'author') {
        const good = new Map(), fooled = new Map();
        result.texts = (st.texts || []).map((t, i) => {
          const votes = [...(st.picks?.[i] || [])].filter(([id]) => id !== t.id), right = votes.filter(([, a]) => a.v === t.id);
          right.forEach(([id]) => good.set(id, (good.get(id) || 0) + 1)); fooled.set(t.id, votes.length - right.length);
          return { ...t, right: right.length, of: votes.length };
        });
        const n = result.texts.length;
        for (const p of this.players) {
          const g = good.get(p.id) || 0, f = fooled.get(p.id) || 0, voted = st.picks?.some(m => m.has(p.id));
          if (voted || f) add(p.id, g * 300 + f * 100, `${g} auteur${g > 1 ? 's' : ''} démasqué${g > 1 ? 's' : ''} sur ${n}.${f ? ` ${f} personne${f > 1 ? 's ne t’ont' : ' ne t’a'} pas reconnu.` : ''}`, g ? 0 : 1);
        }
      } else if (r.type === 'spy') {
        const tally = this.players.map(p => ({ id: p.id, n: list.filter(e => e.a.v === p.id).length })).filter(t => t.n).sort((a, b) => b.n - a.n);
        const caught = tally[0]?.id === st.spy && tally[0].n !== tally[1]?.n;
        Object.assign(result, { spy: st.spy, spyName: name(st.spy), words: st.words, caught, tally });
        for (const { id, a } of list) if (id !== st.spy) add(id, a.v === st.spy ? 700 : 0, a.v === st.spy ? 'Bien vu, tu l’avais repéré !' : `C’était ${name(st.spy)}.`, a.v === st.spy ? 0 : 1);
        add(st.spy, caught ? 100 : 1000, caught ? 'Tu étais l’imposteur… et tu es démasqué.' : 'Tu étais l’imposteur, et personne ne l’a prouvé !', caught ? 3 : 0);
      } else if (r.type === 'dare' || r.type === 'seven') {
        const yes = list.filter(e => e.a.v === 1).length, pass = st.kind === 'pass', ok = !pass && yes * 2 >= list.length;
        Object.assign(result, { hero: st.hero, pass, ok, yes, no: list.length - yes, text: pass ? '' : st.kind === 'action' ? r.action : r.q });
        add(st.hero.id, ok ? 1000 : 100, pass ? 'Joker ! Ton secret est bien gardé.' : ok ? 'Le groupe valide !' : 'Le groupe n’est pas convaincu.', ok ? 0 : 2);
        for (const { id } of list) if (id !== st.hero.id) add(id, 150, 'Merci pour ton verdict.');
      }
    },
  },
};
