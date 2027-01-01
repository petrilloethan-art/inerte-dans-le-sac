// Épreuves de soirée en plusieurs étapes. Ces méthodes sont ajoutées à la classe Room.
const { randomInt } = require('crypto');
const { shuffle, cats, famCats } = require('./content');
const cards = room => (room.soir ? cats : famCats); // chaque version pioche dans ses propres mots

// Nombre de joueurs minimum pour que l'épreuve ait un sens
const STAGED = { split: 3, count: 3, bluff: 2, author: 3, spy: 3, dare: 2, seven: 2, curse: 2, draw: 2, mime: 2, punch: 3, bomb: 2 };
const PAINT = 80e3, MIME = 50e3; // durées du dessin et du mime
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
      const p = shuffle(this.active()).sort((a, b) => !!a.bot - !!b.bot || (a.turns || 0) - (b.turns || 0))[0];
      p.turns = (p.turns || 0) + 1;
      return { id: p.id, name: p.name, look: p.look };
    },

    playStaged() {
      const r = this.round, st = this.st = {};
      if (r.type === 'split') this.stage('pairWrite', 55000, () => this.splitStart());
      else if (r.type === 'count') this.stage('count', 40e3, () => this.reveal());
      else if (r.type === 'bluff') this.stage('write', 60e3, () => this.bluffPick());
      else if (r.type === 'author') this.stage('write', 60e3, () => this.authorPick());
      else if (r.type === 'spy') {
        const all = shuffle(this.active()), swap = randomInt(2);
        Object.assign(st, { spy: all[randomInt(all.length)].id, words: swap ? [r.odd, r.word] : [r.word, r.odd], order: shuffle(all).map(p => p.id) });
        this.stage('talk', (30 + 15 * all.length) * 1000, () => this.stage('vote', 30e3, () => this.reveal()));
      } else if (r.type === 'dare') { st.hero = this.pickHero(); this.stage('choose', 25e3, () => { st.kind = 'pass'; this.reveal(); }); }
      else if (r.type === 'seven') { st.hero = this.pickHero(); this.stage('ready', 20e3, () => this.sevenGo()); }
      else if (r.type === 'draw') {
        st.hero = this.pickHero(); st.found = []; st.said = []; st.ink = [];
        st.words = shuffle([r.q, ...shuffle(cards(this).dessin.items.map(i => i.q).filter(q => q !== r.q)).slice(0, 2)]); this.stage('word', 14e3, () => this.paint(st.words[0]));
      } else if (r.type === 'mime') { st.hero = this.pickHero(); st.deck = [r.q, ...shuffle(cards(this).mime.items.map(i => i.q).filter(q => q !== r.q)).slice(0, 30)]; st.i = 0; st.ok = []; this.stage('ready', 25e3, () => this.mimeGo()); }
      else if (r.type === 'punch') this.stage('write', 75e3, () => this.punchPairs());
      else if (r.type === 'bomb') { st.out = []; st.n = 0; this.lightBomb(); }
      else if (r.type === 'curse') {
        const [a, b] = shuffle(this.active());
        this.rule = { text: r.q.replaceAll('{A}', a.name).replaceAll('{B}', b.name), until: this.idx + 3 };
        this.stage('read', 15e3, () => this.nextRound());
      }
    },
    // ----- Dessin : le dessinateur envoie ses traits, la TV les affiche en direct -----
    paint(word) {
      const { st } = this; st.word = word; st.hint = new Set(); this.stage('paint', PAINT, () => this.reveal());
      // Une lettre offerte à mi-temps, puis une autre
      for (const f of [0.45, 0.72]) setTimeout(() => { if (this.st !== st || st.stage !== 'paint' || this.paused) return; const free = [...st.word].map((c, i) => i).filter(i => /[a-zà-ÿœ]/i.test(st.word[i]) && !st.hint.has(i)); if (free.length > 2) { st.hint.add(st.hint.size ? free[randomInt(free.length)] : free[0]); this.pushTv(); } }, PAINT * f / this.speed);
    },
    ink(p, m) { // un morceau de trait : [couleur, épaisseur, x, y, x, y…] ; « clear » efface tout
      const { st } = this; if (st?.stage !== 'paint' || st.hero.id !== p.id || this.paused) return;
      if (m.clear) st.ink = [];
      else { if (!Array.isArray(m.s) || m.s.length < 4 || m.s.length > 400 || st.ink.length > 3000 || !m.s.every(v => Number.isFinite(v) && v >= 0 && v <= 1000)) return; st.ink.push(m.s.map(Math.round)); }
      this.toTv({ t: 'ink', clear: !!m.clear, s: m.clear ? undefined : st.ink.at(-1) });
    },
    guess(p, v) {
      const { st } = this, text = tidy(v, 40), a = plain(text), b = plain(st.word); if (!a || st.hero.id === p.id || st.found.includes(p.id)) return;
      const near = (x, y) => { if (Math.abs(x.length - y.length) > 1) return false; let i = 0; while (i < x.length && x[i] === y[i]) i++; const rest = (u, w) => u.slice(i) === w.slice(i); return rest(x, y) || x.slice(i + 1) === y.slice(i + 1) || x.slice(i + 1) === y.slice(i) || x.slice(i) === y.slice(i + 1); };
      if (a === b || (b.length > 4 && near(a, b))) {
        st.found.push(p.id); if (this.active().every(o => o.id === st.hero.id || st.found.includes(o.id))) return this.reveal();
        this.toTv({ t: 'said', name: p.name, ok: true }); this.pushTv(); return this.pushPlayer(p);
      }
      this.toTv({ t: 'said', name: p.name, text }); this.tellClose(p, b.length > 5 && (b.includes(a) || a.includes(b)) && a.length > 3);
    },
    // ----- Mime : le héros fait défiler les mots, le groupe devine à voix haute -----
    mimeGo() { this.stage('act', MIME, () => this.reveal()); },
    mimeNext(ok) { const { st } = this; if (ok) st.ok.push(st.deck[st.i]); st.i++; if (st.i >= st.deck.length) return this.reveal(); this.push(); },
    // ----- Punchline : les réponses s'affrontent deux par deux -----
    punchPairs() {
      const all = shuffle([...this.answers].map(([id, a]) => ({ id, text: a.v, votes: [] }))), { st } = this; st.duels = [];
      while (all.length > 1) st.duels.push(all.length === 3 ? all.splice(0, 3) : all.splice(0, 2)); st.duels = st.duels.slice(0, 6); st.n = -1; this.punchNext();
    },
    punchNext() { const { st } = this; if (++st.n >= st.duels.length) return this.reveal(); this.stage('versus', 18e3, () => this.punchShow()); },
    punchShow() { const { st } = this, d = st.duels[st.n]; for (const [id, a] of this.answers) d[a.v].votes.push(id); this.stage('clash', 5200, () => this.punchNext()); },
    // ----- Patate chaude : la bombe passe de main en main et explose sans prévenir -----
    lightBomb() {
      const { st } = this, alive = this.alive(); st.n++;
      if (alive.length < 2 || st.out.length >= 3) return this.reveal();
      st.holder = alive[randomInt(alive.length)].id; st.from = null; st.since = Date.now(); this.stage('hot', Math.max(9, 24 - st.n * 3 + randomInt(9)) * 1000, () => this.explode()); this.endsAt = 0; this.push(); // personne ne sait quand
    },
    alive() { return this.active().filter(p => !this.st.out.includes(p.id)); },
    explode() { const { st } = this; st.out.push(st.holder); this.stage('boom', 3600, () => this.lightBomb()); },
    passBomb(p, id) { const { st } = this; if (st.stage !== 'hot' || st.holder !== p.id || id === p.id || !this.alive().some(o => o.id === id) || (id === st.from && this.alive().length > 2) || Date.now() - st.since < 500 / this.speed) return; st.from = p.id; st.holder = id; st.since = Date.now(); this.push(); },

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

    splitStart() {
      this.st.pairs=shuffle([...this.answers].map(([id,a])=>({id,options:a.v})));
      this.st.n=-1;
      this.splitNext();
    },
    splitNext() {
      const st=this.st;
      if(++st.n>=st.pairs.length) return this.reveal();
      this.stage('pairVote',14000,()=>this.splitTally());
    },
    splitTally() {
      const card=this.st.pairs[this.st.n], votes=[0,0]; card.camps=[[],[]];
      for(const [id,a] of this.answers) { votes[a.v]++; card.camps[a.v].push(id); }
      const total=votes[0]+votes[1], best=Math.floor(total/2);
      card.votes=votes;
      card.perfect=total>=3 && Math.min(...votes)===best;
      card.points=total<3?0:Math.round(1000*Math.min(...votes)/best);
      this.stage('pairResult',6000,()=>this.splitNext());
    },
    stageDone(p) {
      const { stage, hero, found } = this.st;
      if (stage === 'paint') return hero.id === p.id || found.includes(p.id);
      if (['pairResult', 'act', 'hot', 'boom', 'clash'].includes(stage)) return false;
      if (stage === 'versus') return this.answers.has(p.id) || this.st.duels[this.st.n].some(o => o.id === p.id);
      if (stage === 'word') return hero.id !== p.id;
      if (hero) { const mine = hero.id === p.id; if (stage === 'go' || ['do', 'judge'].includes(stage) === mine) return true; }
      return this.answers.has(p.id);
    },
    stageAnswer(p, v) {
      const { st } = this, r = this.round, s = st.stage;
      if (s === 'paint') return this.guess(p, v);
      if (s === 'hot') return this.passBomb(p, v);
      if (s === 'act') { if (st.hero.id === p.id && (v === 1 || v === 0)) this.mimeNext(v === 1); return; }
      if (this.stageDone(p)) return;
      if (s === 'word') { if ([0, 1, 2].includes(v)) this.paint(st.words[v]); return; }
      let val = v;
      if (s === 'pairWrite') {
        if(!Array.isArray(v)||v.length!==2||v.some(x=>typeof x!=='string'||x.length>48))return;
        val=v.map(x=>x.trim().replace(/\s+/g,' '));
        if(!val.every(Boolean)||val[0].localeCompare(val[1],'fr',{sensitivity:'base'})===0)return;
      } else if(s==='pairVote'){
        if(!v || v.n!==st.n || ![0,1].includes(v.choice))return;
        val=v.choice;
      } else if (s === 'count') { if (!v || ![0, 1].includes(v.y) || !Number.isInteger(v.n) || v.n < 0 || v.n > this.players.length) return; val = { y: v.y, n: v.n }; }
      else if (s === 'write') {
        val = tidy(v, 70); if (!val) return;
        if (r.type === 'bluff') {
          if (plain(val) === plain(r.answer) || !plain(val)) return this.tell(p, 'Oups, c’est trop proche de la vraie réponse ! Invente autre chose.');
          val = val[0].toLowerCase() + val.slice(1);
        }
      } else if (s === 'pick' && r.type === 'bluff') { const o = st.opts[v]; if (!Number.isInteger(v) || !o || (o.by.includes(p.id) && !o.truth)) return; }
      else if (s === 'vote' || s === 'pick') { if (!this.players.some(o => o.id === v) || (s === 'vote' && v === p.id)) return; }
      else if (s === 'choose') { if (!['truth', 'action', 'pass'].includes(v)) return; st.kind = v; if (v === 'pass') return this.reveal(); return this.stage('do', 90e3, () => this.reveal()); }
      else if (s === 'versus') { if (!st.duels[st.n][v]) return; }
      else if (s === 'ready') return r.type === 'mime' ? this.mimeGo() : this.sevenGo();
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
      if (this.phase !== 'play' || !st || this.paused || !on.length || ['go', 'ready', 'choose', 'word', 'act', 'hot', 'boom', 'clash', 'paint'].includes(s)) return false;
      if (s === 'talk' ? on.filter(p => this.answers.has(p.id)).length <= on.length / 2 : !on.every(p => this.stageDone(p))) return false;
      if (s === 'pairWrite') this.splitStart();
      else if (s === 'pairVote') this.splitTally();
      else if (s === 'talk') this.stage('vote', 30e3, () => this.reveal());
      else if (s === 'read') this.nextRound();
      else if (s === 'write') ({ bluff: () => this.bluffPick(), author: () => this.authorPick(), punch: () => this.punchPairs() })[this.round.type]();
      else if (s === 'versus') this.punchShow();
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
      if (r.type === 'draw') {
        const mine = p && st.hero.id === p.id;
        if (s === 'word' && mine) o.words = st.words;
        if (s === 'paint') { o.found = st.found; if (mine || (p && st.found.includes(p.id))) o.word = st.word; o.mask = [...st.word].map((c, i) => (/[a-zà-ÿœ0-9]/i.test(c) && !st.hint.has(i) ? '_' : c)).join(''); if (!p) o.ink = st.ink; }
      }
      if (r.type === 'mime' && s === 'act') { o.count = st.ok.length; o.i = st.i; if (p && st.hero.id === p.id) o.word = st.deck[st.i]; }
      if (r.type === 'punch' && st.duels && st.n >= 0) { o.duel = st.duels[st.n].map(d => (s === 'clash' ? d : { text: d.text })); o.of = st.duels.length; if (p) o.mine = st.duels[st.n].findIndex(d => d.id === p.id); }
      if (r.type==='split' && st.pairs?.[st.n]) {
        const card=st.pairs[st.n];o.options=card.options;o.of=st.pairs.length;
        if(s==='pairResult')Object.assign(o,{author:card.id,votes:card.votes,camps:card.camps,perfect:card.perfect,points:card.points});
      }
      if (r.type === 'bomb') Object.assign(o, { holder: st.holder, from: st.from, out: st.out, alive: this.alive().map(q => q.id) });
      return o;
    },

    stageReveal(result, rows, list, byRank) {
      const { st } = this, r = this.round, add = (id, pts, msg, due = 0) => { if (this.players.some(p => p.id === id)) rows.push({ id, pts, msg, due }); };
      const name = id => this.players.find(p => p.id === id)?.name || '?';
      if (r.type==='split') {
        result.splits=(st.pairs||[]).filter(x=>x.votes).sort((a,b)=>b.points-a.points);
        for(const card of result.splits) add(card.id,card.points,card.votes.join(' / ')+(card.perfect?' · Équilibre parfait !':''));
      } else if (r.type === 'count') {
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
      } else if (r.type === 'draw') {
        const n = st.found?.length || 0, others = this.active().filter(p => p.id !== st.hero.id);
        Object.assign(result, { hero: st.hero, word: st.word, ink: st.ink, found: st.found });
        (st.found || []).forEach((id, i) => add(id, Math.max(400, 1000 - i * 150), i ? 'Trouvé !' : 'Trouvé en premier !'));
        add(st.hero.id, n ? Math.min(950, 250 + 700 * n / Math.max(1, others.length)) | 0 : 0, n ? `${n} personne${n > 1 ? 's ont' : ' a'} trouvé ton dessin.` : 'Personne n’a trouvé. Un vrai Picasso.', n ? 0 : 3);
        others.filter(p => !st.found?.includes(p.id)).forEach(p => add(p.id, 0, `C’était « ${st.word || '…'} ».`, n ? 1 : 0));
      } else if (r.type === 'mime') {
        const n = st.ok.length; Object.assign(result, { hero: st.hero, words: st.ok });
        add(st.hero.id, Math.min(1000, n * 200), n ? `${n} mot${n > 1 ? 's' : ''} deviné${n > 1 ? 's' : ''} !` : 'Zéro. Rien. Même pas un.', n < 3 ? 2 : 0);
        this.active().filter(p => p.id !== st.hero.id).forEach(p => add(p.id, Math.min(250, n * 50), 'Merci d’avoir deviné.'));
      } else if (r.type === 'punch') {
        const all = (st.duels || []).flatMap(d => { const tot = d.reduce((a, o) => a + o.votes.length, 0), top = Math.max(...d.map(o => o.votes.length)); return d.map(o => ({ ...o, tot, share: tot ? o.votes.length / tot : 0, win: tot > 0 && o.votes.length === top })); }).sort((a, b) => b.share - a.share || b.votes.length - a.votes.length);
        result.lines = all.map(o => ({ id: o.id, text: o.text, n: o.votes.length, tot: o.tot, win: o.win })); const low = Math.min(1, ...all.map(o => o.share));
        all.forEach((o, i) => add(o.id, Math.round(o.share * 700) + (o.win ? 300 : 0) - (i && o.share === all[0].share ? 1 : 0), o.win ? 'Ta punchline a gagné son duel !' : 'Ta punchline n’a pas pris.', o.share === low && !o.win ? 1 : 0));
      } else if (r.type === 'bomb') {
        const all = this.players.filter(p => st.out.includes(p.id) || p.ws); result.out = st.out;
        byRank(all.map(p => ({ id: p.id, o: st.out.indexOf(p.id) })), e => (e.o < 0 ? 0 : 9 - e.o), e => (e.o < 0 ? 'survivant' : `explosé n° ${e.o + 1}`));
      } else if (r.type === 'dare' || r.type === 'seven') {
        const yes = list.filter(e => e.a.v === 1).length, pass = st.kind === 'pass', ok = !pass && yes * 2 >= list.length;
        Object.assign(result, { hero: st.hero, pass, ok, yes, no: list.length - yes, text: pass ? '' : st.kind === 'action' ? r.action : r.q });
        add(st.hero.id, ok ? 1000 : 100, pass ? 'Joker ! Ton secret est bien gardé.' : ok ? 'Le groupe valide !' : 'Le groupe n’est pas convaincu.', ok ? 0 : 2);
        for (const { id } of list) if (id !== st.hero.id) add(id, 150, 'Merci pour ton verdict.');
      }
    },
  },
};
