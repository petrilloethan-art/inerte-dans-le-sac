// Serveur du jeu : sert les pages et garde l'état des parties en mémoire.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const { WebSocketServer } = require('ws');
const QRCode = require('qrcode');

const PORT = process.env.PORT || 3000;
const SPEED = Number(process.env.SPEED) || 1; // > 1 accélère la partie (tests)
const MAX_PLAYERS = 20;
const MAX_ROOMS = 200;
const ROOM_TTL = 3 * 3600e3;

// ---------- Contenu ----------
const content = require('./lib/content');

// Mini-jeux proposés dans le menu du meneur.
const { ARENAS, ARENA_MAX } = require('./lib/arenes');
const MAPS = { kart: require('./public/circuit.js').circuit.MAPS, ...require('./public/arena.js').Arena.MAPS }; // deux maps par jeu sur la TV
const ARENA_IDS = ARENAS.map(a => a.id), onTv = t => t === 'kart' || ARENA_IDS.includes(t); // épreuves calculées par l'écran TV
const MINI_LIST = [
  { id: 'jass', name: 'Jass', icon: '♠️', desc: 'Le chibre à quatre, deux contre deux', cards: true },
  { id: 'kart', name: 'Karts 3D', icon: '🏎️', desc: 'Écran partagé, 4 pilotes, les autres parient' },
  ...ARENAS,
  { id: 'dino', name: 'Dino', icon: '🦖', desc: 'Saute les cactus, cours loin', time: 60 },
  { id: 'fruit', name: 'Fruits tranchés', icon: '🍉', desc: 'Tranche les fruits, évite les bombes', time: 30 },
  { id: 'rocket', name: 'Fusée', icon: '🚀', desc: 'Passe entre les obstacles', time: 50 },
  { id: 'stack', name: 'La tour', icon: '🏗️', desc: 'Empile les blocs bien droit', time: 45 },
  { id: 'mole', name: 'Tape-taupe', icon: '🔨', desc: 'Tape les taupes, pas les chats', time: 25 },
  { id: 'reflex', name: 'Réflexe', icon: '🚦', desc: 'Appuie quand ça passe au vert' },
  { id: 'tap', name: 'Course de pouces', icon: '👍', desc: 'Tapote le plus vite possible' },
  { id: 'bomb', name: 'Patate chaude', icon: '💣', desc: 'Passe la bombe avant qu’elle explose' },
  { id: 'snake', name: 'Serpent', icon: '🐍', desc: 'Mange, grandis, ne te mords pas', time: 60 },
  { id: 'brick', name: 'Casse-briques', icon: '🧱', desc: 'Renvoie la balle, casse tout', time: 60 },
  { id: 'catch', name: 'Attrape-bières', icon: '🍺', desc: 'Attrape les bières, évite l’eau', time: 40 },
  { id: 'drunk', name: 'Marche droit', icon: '🥴', desc: 'Tiens debout le plus longtemps', time: 60 },
  { id: 'jump', name: 'Saute-nuages', icon: '☁️', desc: 'Grimpe le plus haut possible', time: 60 },
  { id: 'hoops', name: 'Basket', icon: '🏀', desc: 'Lance la balle dans le panier', time: 40 },
  { id: 'chrono', name: 'Chrono aveugle', icon: '⏱️', desc: 'Arrête le temps au bon moment' },
];
const { WHEELS, methods } = require('./lib/party');
const { STAGED, methods: stageMethods } = require('./lib/epreuves');
const { makeBots, MAX_BOTS } = require('./lib/bots');
const { Duel, DUELS } = require('./lib/duel');
const { Jass } = require('./lib/jass');
const DUEL_IDS = DUELS.map(d => d.id);
const MINIS = MINI_LIST.map(m => m.id);
const SCORED = Object.fromEntries(MINI_LIST.filter(m => m.time).map(m => [m.id, m.time * 1000])); // le téléphone envoie un score
// Deux versions dans le même programme : La Grande Cordée (par défaut) et la version soirée, sur /tvinerte.
// SITE=famille retire complètement la seconde : ses adresses répondent « Introuvable ».
const ONLY_FAMILY = process.env.SITE === 'famille';
const CALMER = { catch: { name: 'Attrape-sirops', icon: '🧃', desc: 'Attrape les sirops, évite l’eau' }, drunk: { name: 'Funambule', icon: '🤸', desc: 'Tiens en équilibre le plus longtemps' } };
const catalogOf = soir => ({ cats: content.banks[soir ? 'soir' : 'famille'].catalog, minis: MINI_LIST.map(m => ({ ...m, ...(!soir && CALMER[m.id]), ...(MAPS[m.id] && { maps: MAPS[m.id] }) })), duels: DUELS, ...(soir && { wheels: WHEELS, spicy: content.spicyCounts }) });
const CATALOG = { soir: catalogOf(true), famille: catalogOf(false) };

const CAT_IDS = content.catalog.map(c => c.id), FAM_IDS = content.banks.famille.catalog.map(c => c.id), catIds = soir => (soir ? CAT_IDS : FAM_IDS);
const DEFAULTS = { cats: [], minis: MINIS.filter(m => m !== 'jass'), // le jass prend plusieurs minutes : à cocher soi-même
  favorites: [], duels: [...DUEL_IDS], mix: 'mix', count: 12, spicy: 0, auto: false, drink: true, fate: 'cups', teams: false, bots: 5, level: 1 };
const FAM_DEFAULTS = { ...DEFAULTS, drink: false, fate: undefined, cats: FAM_IDS.filter(id => !['dessin', 'mime', 'punch', 'imposteur', 'sept'].includes(id)) }, defaultsOf = soir => (soir ? DEFAULTS : FAM_DEFAULTS);
const NO_BOTS = ['dessin', 'mime', 'imposteur', 'regle']; // épreuves qui n'ont de sens qu'entre humains
const knownOf = soir => ['v14', ...MINIS, ...DUEL_IDS, ...catIds(soir)];
const axis = v => (Number.isFinite(v) && Math.abs(v) <= 1.01 ? Math.round(v * 100) / 100 : undefined);
function cleanSettings(s, soir, old = defaultsOf(soir)) {
  if (!s || typeof s !== 'object') return { ...old };
  const ids = (v, all, prev) => (Array.isArray(v) ? all.filter(id => v.includes(id)) : prev);
  const favorites = ids(s.favorites, [...MINIS,...DUEL_IDS], old.favorites || []);
  return {
    favorites, cats: ids(s.cats, catIds(soir), old.cats), minis: ids(s.minis, MINIS, old.minis), duels: ids(s.duels, DUEL_IDS, old.duels),
    mix: ['questions', 'mix', 'minis'].includes(s.mix) ? s.mix : old.mix,
    count: Number.isInteger(s.count) ? Math.min(40, Math.max(3, s.count)) : old.count,
    spicy: (soir ? [0, 1, 2, 3, 4] : [0, 1, 2, 3]).includes(s.spicy) ? s.spicy : old.spicy, // en famille : la difficulté des quiz
    progressive: typeof s.progressive === 'boolean' ? s.progressive : !!old.progressive,
    auto: typeof s.auto === 'boolean' ? s.auto : old.auto,
    drink: soir && (typeof s.drink === 'boolean' ? s.drink : old.drink), ...(soir && { fate: ['cups', 'wheels'].includes(s.fate) ? s.fate : old.fate || 'cups' }), teams: typeof s.teams === 'boolean' ? s.teams : !!old.teams,
    bots: Number.isInteger(s.bots) ? Math.min(MAX_BOTS, Math.max(0, s.bots)) : old.bots, level: [0, 1, 2].includes(s.level) ? s.level : old.level,
  };
}
const LOOK = ['hat', 'hatC', 'glasses', 'glassesC', 'top', 'topC', 'pants', 'pantsC', 'shoes', 'shoesC', 'held', 'hair', 'hairC', 'face', 'skin', 'ride', 'rideC', 'wheels'];
const cleanLook = l => Object.fromEntries(LOOK.map(k => [k, Number.isInteger(l?.[k]) && l[k] >= 0 && l[k] < 20 ? l[k] : 0]));
const dress = (room, l) => { const look = cleanLook(l); if (!room.soir && look.held > 8) look.held = 0; return look; }; // pas de verre d'alcool en main dans la version normale
const PLAY_TIME = { never: 15e3, dilemma: 15e3, quiz: 14e3, estimate: 25e3, vote: 20e3, tap: 10e3 };

function str(v, max) { return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''; }

// Valide une épreuve, qu'elle vienne d'un pack, de l'éditeur ou d'une sauvegarde.
function cleanRound(r) {
  if (!r || typeof r !== 'object') return null;
  if (r.type === 'reflex' || r.type === 'tap' || r.type === 'bomb') return { type: r.type };
  if (onTv(r.type)) return { type: r.type, map: r.map === 1 ? 1 : 0 };
  if (r.type === 'jass') return { type: 'jass', goal: [500, 1000, 1500].includes(r.goal) ? r.goal : 0, weis: r.weis !== false };
  if (r.type === 'duel') return DUEL_IDS.includes(r.game) ? { type: 'duel', game: r.game } : null;
  if (Object.hasOwn(SCORED, r.type)) return { type: r.type, seed: Number.isInteger(r.seed) ? Math.abs(r.seed) % 1e9 : 1 };
  if (r.type === 'chrono') return { type: 'chrono', target: Math.min(15, Math.max(5, Math.round(Number(r.target)) || 10)) };
  if (r.type === 'spy') { const word = str(r.word, 40), odd = str(r.odd, 40); return word && odd ? { type: 'spy', word, odd } : null; }
  const q = str(r.q, 200);
  if (!q) return null;
  if (['split', 'count', 'author', 'seven', 'curse', 'draw', 'mime', 'punch'].includes(r.type)) return { type: r.type, q };
  if (r.type === 'dare') { const action = str(r.action, 200); return action ? { type: 'dare', q, action } : null; }
  if (r.type === 'bluff') { const answer = str(r.answer, 80); return answer ? { type: 'bluff', q, answer, decoys: (Array.isArray(r.decoys) ? r.decoys : []).slice(0, 3).map(d => str(d, 80)).filter(Boolean) } : null; }
  if (r.type === 'vote' || r.type === 'never') return { type: r.type, q };
  if (r.type === 'dilemma') {
    if (r.duo === true) return { type: 'dilemma', q, duo: true, choices: ['?', '?'] };
    const choices = Array.isArray(r.choices) ? r.choices.slice(0, 2).map(c => str(c, 80)) : [];
    return choices.length === 2 && choices.every(Boolean) ? { type: 'dilemma', q, choices } : null;
  }
  if (r.type === 'estimate') {
    if (typeof r.answer !== 'number' || !Number.isFinite(r.answer)) return null;
    return { type: 'estimate', q, answer: r.answer, unit: str(r.unit, 20) };
  }
  if (r.type === 'quiz') {
    if (!Array.isArray(r.choices) || r.choices.length < 2 || r.choices.length > 4) return null;
    const choices = r.choices.map(c => str(c, 80));
    if (choices.some(c => !c) || !Number.isInteger(r.answer) || r.answer < 0 || r.answer >= choices.length) return null;
    return { type: 'quiz', q, choices, answer: r.answer };
  }
  return null;
}

const { shuffle } = content;
function shuffleChoices(r) {
  if (r.type !== 'quiz') return r;
  const order = shuffle(r.choices.map((_, i) => i));
  return { ...r, choices: order.map(i => r.choices[i]), answer: order.indexOf(r.answer) };
}

// ---------- Parties ----------
const rooms = new Map();
const send = (ws, msg) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg)); };

function newCode() {
  const abc = 'ABCDEFGHJKLMNPRSTUVWXYZ';
  let c;
  do { c = Array.from({ length: 4 }, () => abc[crypto.randomInt(abc.length)]).join(''); } while (rooms.has(c));
  return c;
}

// Remise à zéro d'un joueur au début d'une partie (la tenue reste).
const fresh = () => ({ score: 0, gain: 0, sips: 0, immune: false, sec: false, team: null });
const isTeam = v => v === 0 || v === 1, CREWS = ['Bleus', 'Rouges'];

// Permutations dans le même acte uniquement. Chaque échange réduit les répétitions.
function spread(rounds, group) {
  const kind = r => r.type === 'duel' ? r.game : r.type;
  const penalty = () => rounds.reduce((p,r,i) => p +
    (i && kind(r) === kind(rounds[i-1]) ? 100 : 0) +
    (i > 1 && kind(r) === kind(rounds[i-2]) ? 1 : 0),0);
  let cost = penalty();
  const swap = (i,j) => { [rounds[i],rounds[j]] = [rounds[j],rounds[i]]; };
  for (let pass=0; pass<rounds.length && cost; pass++) {
    let changed=false;
    for (let i=1;i<rounds.length;i++) {
      if (kind(rounds[i])!==kind(rounds[i-1]) && (i<2 || kind(rounds[i])!==kind(rounds[i-2]))) continue;
      for(let j=0;j<rounds.length;j++) {
        if (kind(rounds[i])===kind(rounds[j]) || group(rounds[i])!==group(rounds[j])) continue;
        swap(i,j); const next=penalty();
        if(next<cost){cost=next;changed=true;break;}
        swap(i,j);
      }
    }
    if(!changed) break;
  }
}
class Room {
  constructor(code, key, soir = false) {
    Object.assign(this, {
      soir, bank: content.banks[soir ? 'soir' : 'famille'],
      code, key, tv: null, players: [], phase: 'lobby', rounds: [], idx: -1, used: new Set(), settings: cleanSettings({}, soir), custom: [], chefId: null, duel: null, race: null, grid: null, jass: null, st: null, rule: null, quick: null, tab: null, bar: null, barN: 0, steps: [], finale: null, maps: new Map(), hall: new Map(), counted: false, squads: null, series: null, rematch: false, played: null, same: null,
      paused: false, go: false, answers: new Map(), result: null, timer: null, liveTimer: null,
      startedAt: 0, endsAt: 0, touched: Date.now(),
    });
  }
  get round() { return this.rounds[this.idx]; }
  get double() { return this.rounds.length > 1 && this.idx === this.rounds.length - 1; }
  get chef() { return this.players.find(p => p.ws && !p.bot && p.id === this.chefId) || this.players.find(p => p.ws && !p.bot); }
  get humans() { return this.players.filter(p => p.ws && !p.bot); }
  get solo() { return this.players.some(p => p.bot); }
  get sober() { return this.solo && !!this.quick && this.humans.length < 2; } // un seul jeu contre des robots : sans gorgées
  get seen() { return `${this.phase}${this.idx}${this.phase === 'drinks' ? '.' + this.barN + (this.bar?.stage || '') : this.phase === 'end' ? this.finale?.step || '' : ''}`; }
  get auto() { return this.settings.auto; }

  setPhase(phase, ms, then) {
    clearTimeout(this.timer);
    this.phase = phase;
    this.startedAt = Date.now();
    this.endsAt = 0;
    if (ms) {
      this.endsAt = Date.now() + ms / SPEED;
      this.timer = setTimeout(then, ms / SPEED);
    }
  }

  // ----- Vues envoyées aux écrans -----
  base() {
    const r = this.round;
    const inRound = r && ['intro', 'bet', 'play', 'reveal'].includes(this.phase);
    return {
      t: 'state', seen: this.seen, bar: this.phase === 'drinks' ? this.barFor(null) : null, finale: this.phase === 'end' ? this.finale : null,
      rule: this.rule && this.idx <= this.rule.until && !['lobby', 'end'].includes(this.phase) && r?.type !== 'curse' ? this.rule.text : null,
      teams: this.teamView(), series: this.seriesView(), rematch: this.rematch || undefined, replay: this.canReplay() || undefined,
      quick: this.quick, humans: this.humans.length, code: this.code, phase: this.phase, paused: this.paused, idx: this.idx, total: this.rounds.length,
      double: this.double, go: this.go, kart: this.rounds.slice(Math.max(0, this.idx)).find(o => o.type === 'kart')?.map ?? null, fake: this.fake || undefined, racers: this.phase === 'play' && this.race ? this.race.racers : undefined, grid: this.gridView(), jass: this.phase === 'play' && this.jass ? this.jass.view() : undefined,
      remaining: this.endsAt && this.st?.stage !== 'hot' ? Math.max(0, this.endsAt - Date.now()) : 0,
      elapsed: Date.now() - this.startedAt,
      // La bonne réponse n'est jamais envoyée ici : elle arrive avec le résultat.
      round: inRound ? { type: r.type, map: r.map, game: r.game, q: ['dare', 'seven', 'curse', 'draw', 'mime'].includes(r.type) ? undefined : r.q, choices: this.phase === 'intro' && !r.duo ? undefined : r.choices, pair: r.pair, unit: r.unit, target: r.target, goal: r.goal, seed: this.phase === 'play' ? r.seed : undefined } : null,
    };
  }
  duelView(p) {
    const d = this.duel;
    if (!d || !['intro', 'bet', 'play', 'reveal'].includes(this.phase)) return null;
    const side = p ? d.ids.indexOf(p.id) : -1;
    return {
      ids: d.ids, side, d: d.eng?.view(side) || null, bets: d.bets.size, bet: p ? d.bets.get(p.id) ?? null : null,
      fighters: d.ids.map(id => { const o = this.players.find(x => x.id === id); return o ? { id, name: o.name, look: o.look } : { id, name: '?', look: {} }; }),
    };
  }
  gridView() { return this.grid && ['intro', 'bet', 'play', 'reveal'].includes(this.phase) ? this.grid.ids.map(id => this.players.find(p => p.id === id) || (this.round?.type === 'jass' ? { id, name: 'Robot', look: {} } : null)).filter(Boolean).map(({ id, name, look }) => ({ id, name, look })) : null; }
  ranking() { return [...this.players].sort((a, b) => b.score - a.score); }
  rankOf(p) { return 1 + this.players.filter(o => o.score > p.score).length; }

  pushTv() {
    send(this.tv, {
      ...this.base(), bar: this.phase === 'drinks' ? this.bar : null, st: this.stageView(null), settings: this.settings, hall: ['lobby', 'end'].includes(this.phase) ? this.hallView() : null, customCount: this.custom.length, chef: this.chef?.id, duel: this.duelView(null), bets: this.grid?.bets.size, result: this.phase === 'reveal' ? this.result : null,
      players: this.players.map(p => ({
        id: p.id, name: p.name, look: p.look, score: p.score, gain: p.gain, online: !!p.ws, done: this.isDone(p), rank: this.rankOf(p),
        sips: p.sips, immune: p.immune, bot: p.bot, team: p.team ?? undefined,
      })),
    });
  }
  pushPlayer(p) {
    if (!p.ws) return;
    const reveal = this.phase === 'reveal';
    send(p.ws, {
      ...this.base(), bar: this.phase === 'drinks' ? this.barFor(p) : null, st: this.stageView(p), jass: this.phase === 'play' && this.jass ? this.jass.view(this.grid.ids.indexOf(p.id)) : undefined,
      me: { id: p.id, name: p.name, look: p.look, score: p.score, rank: this.rankOf(p), of: this.players.length, done: this.isDone(p), gain: p.gain,
        sips: p.sips, immune: p.immune, team: p.team ?? undefined },
      crew: this.chef === p && this.phase === 'teams' ? this.players.filter(o => isTeam(o.team)).map(o => ({ id: o.id, name: o.name, look: o.look, team: o.team })) : undefined,
      drink: this.settings.drink,
      chef: this.chef === p, duel: this.duelView(p), kart: this.phase === 'play' ? this.race?.dash.get(p.id) || null : null, racing: !!this.grid?.ids.includes(p.id), bet: this.grid?.bets.get(p.id) ?? null, bets: this.grid?.bets.size,
      settings: this.chef === p && this.phase === 'lobby' ? this.settings : null, customCount: this.custom.length, count: this.players.length,
      outcome: reveal ? (this.result.rows.find(r => r.id === p.id) || { missed: true }) : null,
      solution: reveal ? this.result.solution : null,
      options: this.phase === 'drinks' && this.bar?.step === 'choose' && this.bar.id === p.id ? this.active().filter(o => o !== p).map(o => ({ id: o.id, name: o.name, look: o.look })) : this.phase === 'play' && (this.round.type === 'vote' || this.st?.stage === 'vote' || this.st?.stage === 'hot' || (this.round.type === 'author' && this.st?.stage === 'pick')) ? this.players.filter(o => this.st?.stage === 'hot' ? !this.st.out.includes(o.id) && o.ws && (this.st.holder !== p.id || (o !== p && (o.id !== this.st.from || this.alive().length < 3))) : this.st?.stage !== 'vote' || o !== p).map(o => ({ id: o.id, name: o.name, look: o.look })) : null,
    });
  }
  push() { this.touched = Date.now(); this.pushTv(); this.players.forEach(p => this.pushPlayer(p)); }

  // Sauvegarde gardée par la TV : permet de reprendre si l'hébergeur redémarre le serveur.
  save() {
    send(this.tv, {
      t: 'snapshot', data: {
        code: this.code, soir: this.soir, rule: this.rule, rounds: this.rounds, idx: this.idx, settings: this.settings, known: knownOf(this.soir), chefId: this.chefId, ended: this.phase === 'end', counted: this.counted, hall: this.hallView(),
        quick: this.quick, bots: this.quick ? [] : this.players.filter(p => p.bot && !p.temp).map(({ name, look, score, sips, level, team }) => ({ name, look, score, sips, level, team })), squads: this.squads, players: this.players.filter(p => !p.bot).map(({ id, token, name, look, score, sips, team }) => ({ id, token, name, look, score, sips, team })),
      },
    });
  }

  // ----- Déroulé -----
  start(by) {
    if (this.phase !== 'lobby' || !this.players.length) return;
    const { duels, mix, count, spicy, drink, bots, level } = this.settings, minis = this.settings.minis.filter(id => !this.flat || id !== 'kart'), withBots = this.humans.length === 1 && bots > 0;
    const cats = this.settings.cats.filter(c => (drink || c !== 'regle') && !(withBots && NO_BOTS.includes(c))); // les règles maudites se paient en gorgées
    const wantQ = mix !== 'minis' && cats.length + this.custom.length + (this.soir ? spicy : 0) > 0, wantM = mix !== 'questions' && minis.length + duels.length > 0;
    if (!wantQ && !wantM) return send(by, { t: 'error', msg: withBots && this.settings.cats.length ? 'Ces questions se jouent sans robots. Ajoute un jeu ou une autre catégorie.' : 'Choisis au moins un type de question ou un mini-jeu.' });

    const fav = this.settings.favorites;
    const fm = minis.filter(x => fav.includes(x)), fd = duels.filter(x => fav.includes(x));
    const required = fm.length + fd.length;
    if (wantM && required > count - Number(wantQ)) return send(by, {t:'error',msg:'Trop de favoris. Ajoute des manches ou retire une étoile.'});
    if (withBots) this.players.push(...makeBots(this, bots, level, SPEED, fresh));
    const nbMinis = wantM ? (wantQ ? Math.max(required, Math.round(count * 0.45)) : count) : 0;
    const mine = wantQ ? shuffle(this.custom).slice(0, count - nbMinis).map(shuffleChoices) : [];
    const remaining = count - nbMinis - mine.length;
    let questions = []; const groups = new Map();
    if (wantQ && this.settings.progressive && spicy) {
      for (let i = 0; i < 3; i++) {
        const size = Math.floor(remaining * (i + 1) / 3) - Math.floor(remaining * i / 3);
        const batch = this.bank.draw(size, cats, [1, Math.min(2, spicy), spicy][i], this.used, true);
        batch.forEach(q => groups.set(q, i)); questions.push(...batch);
      }
      for (const q of mine) questions.splice(crypto.randomInt(questions.length + 1), 0, q);
      questions.reverse(); // Les questions sont ensuite dépilées.
    } else if (wantQ) questions = shuffle([...mine, ...this.bank.draw(remaining, cats, spicy, this.used)]);
    send(this.tv, { t: 'used', ids: [...this.used].slice(-3000) });

    // Chaque mini-jeu choisi passe une fois avant qu'un autre ne revienne.
    const priority = (all, selected) => [...shuffle(all.filter(id => !selected.includes(id))), ...shuffle(selected)];
    let deck = priority(minis, fm), duelDeck = priority(duels, fd);
    const nbDuels = !duels.length ? 0 : !minis.length ? nbMinis : Math.min(nbMinis - fm.length, Math.max(fd.length, nbMinis > 1 ? 1 : 0, Math.round(nbMinis * 0.35)));
    const kinds = shuffle(Array.from({ length: nbMinis }, (_, i) => i < nbDuels));
    const games = kinds.map(duel => {
      if (duel) {
        if (!duelDeck.length) duelDeck = shuffle(duels);
        return { type: 'duel', game: duelDeck.pop() };
      }
      if (!deck.length) deck = shuffle(minis);
      const type = deck.pop(); return cleanRound({ type, map: this.anyMap(type), target: 7 + crypto.randomInt(6), seed: crypto.randomInt(1e9) });
    });
    this.rounds = [];
    const total = questions.length + games.length, ratio = games.length / total;
    for (let i = 0, g = 0; i < total; i++) {
      const wantGame = !questions.length || (games.length && g < Math.floor((i + 1) * ratio + 0.001));
      if (wantGame) { this.rounds.push(games.pop()); g++; } else this.rounds.push(questions.pop());
    }
    const isGame = r => MINIS.includes(r.type) || r.type === 'duel';
    spread(this.rounds, r => isGame(r) ? 'game' : groups.get(r) ?? 'cards');
    // Une règle maudite doit pouvoir durer : on ne finit pas dessus.
    for (let i = total - 1; i > 0 && i >= total - 2; i--) if (this.rounds[i].type === 'curse') { const j = this.rounds.findIndex((r, k) => k < total - 2 && r.type !== 'curse'); if (j >= 0) [this.rounds[i], this.rounds[j]] = [this.rounds[j], this.rounds[i]]; }
    this.begin();
  }

  // Map au hasard ; si le même jeu revient dans la soirée, on prend l'autre.
  anyMap(type) { const last = this.maps.get(type), m = last === undefined ? crypto.randomInt(2) : 1 - last; this.maps.set(type, m); return m; }
  // Jeu libre. Si le joueur est seul, des robots complètent la partie.
  startQuick(by, m) {
    if (!['lobby', 'end'].includes(this.phase) || this.paused) return;
    const duel = DUEL_IDS.includes(m.game);
    const category = typeof m.game === 'string' && m.game.startsWith('cat/') && m.game.slice(4);
    const heat = this.soir && typeof m.game === 'string' && /^hot[1-4]$/.test(m.game) ? Number(m.game[3]) : 0;
    const art = catIds(this.soir).includes(category) || heat || ['dessin', 'punch', 'mime'].includes(m.game);
    const minimum = ['punch','cat/split','cat/imposteur','cat/auteur','cat/duo'].includes(m.game) ? 3 : 2;
    if (category === 'regle' && !this.settings.drink) return send(by, { t:'error', msg:'Active le mode à boire pour les règles maudites.' }); if (!duel && !art && !MINIS.includes(m.game)) return;
    if (art && this.humans.length < minimum) return send(by, { t: 'error', msg: `Il faut être au moins ${minimum} pour ce jeu.` });
    if (this.flat && m.game === 'kart') return send(by, { t: 'error', msg: 'L’écran de la TV ne peut pas afficher la course. Ouvre la partie sur un ordinateur branché en HDMI.' });
    if (!this.humans.length) return send(by, { t: 'error', msg: 'Rejoins d’abord la partie avec un téléphone.' });
    if (this.phase === 'end') this.clear();
    const bots = Math.min(MAX_BOTS, Math.max(1, Math.round(Number(m.bots)) || 1)), level = [0, 1, 2].includes(m.level) ? m.level : 1;
    const goal = [500, 1000, 1500].includes(m.goal) ? m.goal : 0, weis = m.weis !== false, pick = [0, 1].includes(m.map) ? m.map : -1; this.quick = { game: m.game, bots, level, ...(m.game === 'jass' && { goal, weis }), ...(onTv(m.game) && { map: pick }) };
    if (m.game === 'jass') this.players.push(...makeBots(this, Math.max(0, 4 - this.humans.length), this.humans.length > 1 ? 2 : level, SPEED, fresh)); // des robots prennent les chaises vides
    else if (this.humans.length === 1) this.players.push(...makeBots(this, bots, level, SPEED, fresh));
    this.rounds = art ? this.bank.draw(category === "split" ? 1 : Math.min(5, Math.max(3, this.humans.length)), heat ? [] : [category || m.game], heat, this.used, true) : [duel ? { type: 'duel', game: m.game } : cleanRound({ type: m.game, map: pick < 0 && onTv(m.game) ? this.anyMap(m.game) : pick, goal, weis, target: 7 + crypto.randomInt(6), seed: crypto.randomInt(1e9) })];
    if (art) spread(this.rounds, () => 'cards');
    this.begin();
  }
  // Revanche : même jeu, même map, mêmes joueurs en piste. Les gorgées dues se boivent d'abord, le podium attendra.
  canReplay() { return !!this.quick && !!this.played && ['reveal', 'drinks', 'end'].includes(this.phase); }
  askRematch() {
    if (!this.canReplay() || this.paused || this.rematch) return;
    this.rematch = true; if (this.phase === 'end') return this.restart();
    if (this.phase === 'reveal') return this.drinks();
    this.push();
  }
  restart() {
    const q = this.quick, { type, map, ids } = this.played; this.record(); this.rematch = false; clearTimeout(this.timer); this.phase = 'end'; this.same = ids;
    this.startQuick(null, { ...q, ...(onTv(type) && { map }) }); if (this.quick && onTv(type)) this.quick.map = q.map; this.same = null; if (this.phase === 'end') this.lobby(); else { this.push(); this.save(); }
  }
  // Ceux qui jouent : les mêmes qu'avant pour une revanche, sinon ceux qui ont le moins joué ; en équipes, moitié-moitié
  choose4(list, max) {
    if (this.same) list = [...list].sort((a, b) => this.same.includes(b.id) - this.same.includes(a.id));
    if (!this.squads) return list.slice(0, max); const n = [0, 0], out = list.filter(p => isTeam(p.team) && n[p.team] < max / 2 && ++n[p.team]); return [...out, ...list.filter(p => !out.includes(p))].slice(0, max);
  }
  seriesView() { const s = this.series; return this.quick && s?.n ? { n: s.n + (['intro', 'bet', 'play'].includes(this.phase) ? 1 : 0), wins: [...s.wins].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n) } : null; }
  // Compte les manches gagnées tant qu'on relance le même jeu
  countWin(rows) {
    if (!this.quick || !(this.round.type === 'duel' || MINIS.includes(this.round.type))) return; const game = this.quick.game; if (this.series?.game !== game) this.series = { game, n: 0, wins: new Map() }; this.series.n++;
    const best = rows.filter(r => !r.bet && !r.early && (r.fighter ? r.ok : r.rank === 1)); for (const name of new Set(best.map(r => this.players.find(p => p.id === r.id)).filter(Boolean).map(p => (p.bot ? 'Les robots' : p.name)))) this.series.wins.set(name, (this.series.wins.get(name) || 0) + 1);
  }

  // ----- Tournoi par équipes : les Bleus contre les Rouges -----
  teamView() { const s = this.squads; if (!s) return null; return [0, 1].map(t => { const l = this.players.filter(p => p.team === t); return { ids: l.map(p => p.id), score: l.length ? Math.round(l.reduce((a, p) => a + p.score, 0) / l.length) : 0 }; }); } // la moyenne : une équipe plus nombreuse n'est pas avantagée
  draft() { let k = crypto.randomInt(2); this.squads = { base: [0, 0] }; for (const p of [...shuffle(this.players.filter(p => !p.bot)), ...shuffle(this.players.filter(p => p.bot))]) p.team = k++ % 2; }
  smaller() { const n = [0, 1].map(t => this.players.filter(p => p.team === t).length); return n[0] <= n[1] ? 0 : 1; }
  swap(id) { const p = this.players.find(p => p.id === id); if (this.phase !== 'teams' || !p || !isTeam(p.team) || this.players.filter(o => o.team === p.team).length < 2) return; p.team = 1 - p.team; this.gather(); }
  gather() { this.setPhase('teams', 20000, () => this.nextRound()); this.push(); this.save(); }

  begin() {
    this.idx = -1; this.rule = null;
    this.players.forEach(p => { Object.assign(p, fresh(), { turns: 0 }); });
    this.counted = false;
    this.bar = this.tab = this.finale = null; this.steps = []; this.squads = null; this.rematch = false; this.played = null;
    if (!this.quick && this.settings.teams && this.active().length > 3) { this.draft(); return this.gather(); }
    this.nextRound();
  }
  // Les robots et les joueurs partis s'en vont
  clear() {
    this.players.forEach(p => { if (p.bot) p.ws.close(); });
    this.players = this.players.filter(p => p.ws && !p.bot);
    this.players.forEach(p => Object.assign(p, fresh()));
    this.rounds = []; this.idx = -1; this.paused = false; this.quick = null; this.squads = null; this.played = null; this.rematch = false;
  }

  configure(s) {
    const auto = this.auto;
    this.settings = cleanSettings(s, this.soir, this.settings);
    this.push();
    this.save();
    if (this.auto && !auto && !this.paused && ['reveal', 'scores'].includes(this.phase)) this.next(this.seen);
  }
  setCustom(list) {
    this.custom = Array.isArray(list) ? list.slice(0, 100).map(cleanRound).filter(r => r && ['quiz', 'estimate', 'vote'].includes(r.type)) : [];
  }

  nextRound() {
    this.idx++;
    this.answers = new Map();
    this.result = null;
    this.go = false; this.fake = null;
    this.players.forEach(p => { p.gain = 0; });
    this.stopDuel(); this.players = this.players.filter(p => !p.temp);
    if (this.round?.duo) { // deux noms au hasard
      const pair = shuffle(this.active()).slice(0, 2); this.rounds[this.idx] = pair.length < 2 ? { type: 'reflex' } : { ...this.round, choices: pair.map(p => p.name), pair: pair.map(p => p.id) };
    }
    if (this.idx >= this.rounds.length) return this.finish();
    if (this.players.filter(p => p.ws).length < (STAGED[this.round.type] || 0)) this.rounds[this.idx] = { type: 'reflex' };
    if (this.round.type === 'duel') {
      // Priorité à ceux qui se sont le moins battus.
      const two = this.choose4(shuffle(this.players.filter(p => p.ws)).sort((a, b) => !!a.bot - !!b.bot || (a.fights || 0) - (b.fights || 0)), 2);
      if (two.length < 2) this.rounds[this.idx] = { type: 'reflex' };
      else {
        two.forEach(p => { p.fights = (p.fights || 0) + 1; });
        this.duel = { ids: two.map(p => p.id), bets: new Map(), eng: null };
        this.setPhase('intro', 5000, () => this.openBets());
        return this.push();
      }
    }
    if (this.round.type === 'jass') { // quatre chaises : ceux qui ont le moins joué, puis des robots s'il en manque
      const people = this.choose4(shuffle(this.humans).sort((a, b) => (a.jassSeats || 0) - (b.jassSeats || 0)), 4), need = 4 - people.length, bots = shuffle(this.players.filter(p => p.bot)).slice(0, need);
      if (!people.length) this.rounds[this.idx] = { type: 'reflex' };
      else {
        if (bots.length < need) { const more = makeBots(this, need - bots.length, 2, SPEED, () => ({ ...fresh(), temp: true })); this.players.push(...more); bots.push(...more); }
        if (this.humans.length > 4) people.forEach(p => { p.jassSeats = (p.jassSeats || 0) + 1; });
        const crew = t => people.filter(p => p.team === t), ally = id => this.same.indexOf(id);
        const four = this.same && people.length === 4 && people.every(p => this.same.includes(p.id)) ? [...people].sort((a, b) => ally(a.id) - ally(b.id)) : this.squads && crew(0).length === 2 && crew(1).length === 2 ? [crew(0)[0], crew(1)[0], crew(0)[1], crew(1)[1]] : people.length === 2 ? [people[0], bots[0], people[1], bots[1]] : shuffle([...people, ...bots]); // à deux, on joue ensemble contre les robots
        this.grid = { ids: four.map(p => p.id), bets: new Map() }; this.setPhase('intro', 7000, () => this.openBets()); return this.push();
      }
    }
    if (this.flat && this.round.type === 'kart') this.rounds[this.idx] = { type: 'reflex' };
    if (onTv(this.round.type)) {
      // Quatre pilotes ou dix combattants au plus : ceux qui ont le moins joué. Seul, on affronte tous les robots.
      const max = this.round.type === 'kart' ? 4 : ARENA_MAX, people = this.choose4(shuffle(this.humans).sort((a, b) => (a.races || 0) - (b.races || 0)), max), four = this.solo ? [...people, ...this.active().filter(p => p.bot)].slice(0, ARENA_MAX) : people;
      if (four.length < (max === 4 ? 1 : 2)) this.rounds[this.idx] = { type: 'reflex' };
      else { if (this.humans.length > max) four.forEach(p => { p.races = (p.races || 0) + 1; }); this.grid = { ids: four.map(p => p.id), bets: new Map() }; this.setPhase('intro', 6000, () => this.openBets()); return this.push(); }
    }
    this.setPhase('intro', MINIS.includes(this.round.type) ? 6000 : 4000, () => this.play());
    this.push();
  }

  stopDuel() { this.duel?.eng?.stop(); this.duel = null; clearInterval(this.race?.watch); this.race = null; this.jass?.stop(); this.jass = null; this.grid = null; this.st = null; }
  get stakes() { return this.duel || this.grid; }
  bettors() { return this.players.filter(p => p.ws && !this.stakes.ids.includes(p.id)); }
  openBets() {
    if (!this.bettors().length) return this.play();
    this.setPhase('bet', 12000, () => this.play());
    this.push();
  }
  bet(p, v) {
    if (this.phase !== 'bet' || this.paused || !this.stakes || this.stakes.ids.includes(p.id) || !Number.isInteger(v) || v < 0 || v >= (this.round.type === 'jass' ? 2 : this.stakes.ids.length)) return;
    this.stakes.bets.set(p.id, v);
    if (this.bettors().every(o => this.stakes.bets.has(o.id))) return this.play();
    this.pushTv();
    this.pushPlayer(p);
  }

  play() {
    if (this.round.type === 'duel') {
      this.setPhase('play');
      const duel = this.duel;
      let ready = false;
      duel.eng = new Duel(this.round.game, SPEED, {
        change: () => { if (ready && this.duel === duel) this.push(); },
        live: d => send(this.tv, { t: 'duel', ...d }),
        end: w => { duel.winner = w; this.reveal(); },
      });
      ready = true;
      return this.push();
    }
    const type = this.round.type;
    if (type === 'jass') { // calculé ici : la TV ne connaît la main de personne
      const who = id => this.players.find(p => p.id === id), seats = this.grid.ids.map(id => ({ id, bot: !who(id) || !!who(id).bot, level: who(id)?.level ?? 1 }));
      const j = this.jass = new Jass(seats, { speed: SPEED, goal: this.round.goal, weis: this.round.weis, on: { here: id => !!who(id)?.ws, change: () => { if (this.jass === j) this.push(); }, end: () => { if (this.jass === j) this.reveal(); } } });
      this.setPhase('play'); return j.deal();
    }
    if (STAGED[type]) return this.playStaged();
    if (onTv(type)) {
      const racers = this.grid.ids.map(id => this.players.find(p => p.id === id)).filter(Boolean).map(p => ({ id: p.id, name: p.name, look: p.look, bot: !!p.bot, level: p.level | 0, ...(isTeam(p.team) && { team: p.team }) }));
      this.race = { racers, dash: new Map(), fans: new Map(), seen: Date.now(), results: racers.map((r, i) => ({ id: r.id, place: i, label: '' })) };
      // Si la TV disparaît pour de bon, la soirée continue sans attendre.
      this.race.watch = setInterval(() => { if (!this.paused && Date.now() - this.race.seen > 45e3 / SPEED) this.reveal(); }, 1000);
      this.setPhase('play', 330e3, () => this.reveal());
      this.push();
      this.players.filter(p => !p.ws && this.grid.ids.includes(p.id)).forEach(p => send(this.tv, { t: 'pad', id: p.id, off: true }));
      return;
    }
    if (type === 'reflex') {
      // Jusqu'à trois faux départs orange avant le vrai vert
      let traps = crypto.randomInt(4); const next = () => {
        if (traps > 0 && !this.fake) { traps--; this.fake = ['ORANGE !', 'PRESQUE !', 'MAINTENU !', 'PAS ENCORE !'][crypto.randomInt(4)]; this.setPhase('play', 650, next); this.endsAt = 0; return this.push(); }
        if (this.fake && traps >= 0) { this.fake = null; this.setPhase('play', 700 + crypto.randomInt(1800), next); this.endsAt = 0; return this.push(); }
        this.go = true;
        this.setPhase('play', 3000, () => this.reveal());
        this.push();
      };
      this.setPhase('play', 1800 + crypto.randomInt(3200), next);
      this.endsAt = 0; // ne pas trahir le moment du signal
    } else {
      this.setPhase('play', type === 'chrono' ? (this.round.target + 5) * 1000 : SCORED[type] ? SCORED[type] + 800 : PLAY_TIME[type], () => this.reveal());
    }
    if (type === 'tap' || SCORED[type]) {
      clearInterval(this.liveTimer);
      let beat = 0; const standing = () => { // une fois par seconde, chaque téléphone sait où il en est
        const l = this.players.filter(p => p.ws).map(p => { const a = this.answers.get(p.id); return { p, n: a?.s ?? a ?? 0 }; }).sort((a, b) => b.n - a.n); if (l.length < 2) return;
        l.forEach(({ p, n }) => { const up = l.filter(o => o.n > n).at(-1), next = l.find(o => o.p !== p && o.n <= n); if (!p.bot) send(p.ws, { t: 'rank', r: 1 + l.filter(o => o.n > n).length, name: (up || next)?.p.name, gap: up ? up.n - n : next ? n - next.n : 0, first: !up }); });
      };
      this.liveTimer = setInterval(() => (++beat % 5 === 0 && standing(), send(this.tv, { t: 'live', taps: Object.fromEntries([...this.answers].map(([id, a]) => [id, a.s ?? a])), over: [...this.answers].filter(([, a]) => a.over).map(([id]) => id) })), 200);
    }
    this.push();
  }

  // Nouvelles de la course, envoyées par la TV
  raceNews(m) {
    if (!this.race || this.phase !== 'play' || this.paused) return;
    this.race.seen = Date.now();
    if (Array.isArray(m.d)) for (const [id, d] of m.d.slice(0, 24)) { const p = this.players.find(o => o.id === id); if (p && d && typeof d === 'object') { this.race.dash.set(id, d); send(p.ws, { t: 'dash', d }); } }
    if (Array.isArray(m.r)) { const r = m.r.filter(o => o && this.grid.ids.includes(o.id)).map((o, i) => ({ id: o.id, place: Number.isInteger(o.place) && o.place >= 0 && o.place <= i ? o.place : i, label: str(o.label, 30), bonus: Math.min(400, num(o.bonus)) })); if (r.length) this.race.results = r; }
    if (Array.isArray(m.f) && this.round.type === 'kart') for (const f of m.f.slice(0, MAX_PLAYERS)) if (Array.isArray(f) && !this.grid.ids.includes(f[0]) && this.players.some(p => p.id === f[0])) this.race.fans.set(f[0], Math.min(99, num(f[1]))); // touches des spectateurs
    if (m.over === true) this.reveal();
  }

  isDone(p) {
    if (this.phase !== 'play' || this.round.type === 'tap') return false;
    if (this.jass) return false;
    if (this.race) return !!this.race.dash.get(p.id)?.done;
    if (this.st) return this.stageDone(p);
    const a = this.answers.get(p.id);
    return SCORED[this.round.type] ? !!a?.over : !!a;
  }

  answer(p, v) {
    if (this.phase !== 'play' || this.paused) return;
    if (this.round.type === 'duel') { const side = this.duel.ids.indexOf(p.id); if (side >= 0) this.duel.eng.input(side, v); return; }
    if (this.jass) return this.jass.input(this.grid.ids.indexOf(p.id), v);
    if (this.race) { // la TV calcule la course, on lui passe la manette
      if (this.grid.ids.includes(p.id) && v && typeof v === 'object') send(this.tv, { t: 'pad', id: p.id, d: [-1, 0, 1].includes(v.d) ? v.d : undefined, item: v.item === true || undefined, x: axis(v.x), y: axis(v.y), b: typeof v.b === 'boolean' ? v.b : undefined, c: typeof v.c === 'boolean' ? v.c : undefined, e: typeof v.e === 'boolean' ? v.e : undefined, slide: typeof v.slide === 'boolean' ? v.slide : undefined, back: v.back === true || undefined });
      else if (this.round.type === 'kart' && Number.isInteger(v?.throw) && v.throw >= 0 && v.throw < this.grid.ids.length) send(this.tv, { t: 'pad', id: p.id, throw: v.throw }); // un spectateur lance son piège
      return;
    }
    if (this.st) return this.stageAnswer(p, v);
    const r = this.round, elapsed = Date.now() - this.startedAt;
    if (r.type === 'tap') {
      const cap = Math.ceil(elapsed / 1000 * 25 * SPEED) + 5;
      if (Number.isInteger(v) && v >= 0) this.answers.set(p.id, Math.max(this.answers.get(p.id) || 0, Math.min(v, cap)));
      return;
    }
    if (SCORED[r.type]) {
      const old = this.answers.get(p.id) || { s: 0, over: false };
      if (old.over || !v || !Number.isInteger(v.s) || v.s < 0) return;
      const cap = Math.ceil(elapsed / 1000 * 30 * SPEED) + 5;
      this.answers.set(p.id, { s: Math.max(old.s, Math.min(v.s, cap)), over: v.over === true });
      if (!v.over) return;
      if (this.players.filter(o => o.ws).every(o => this.isDone(o))) return this.reveal();
      this.pushTv();
      return this.pushPlayer(p);
    }
    if (this.answers.has(p.id)) return;
    if (r.type === 'quiz') {
      if (!Number.isInteger(v) || v < 0 || v >= r.choices.length) return;
      this.answers.set(p.id, { v, at: elapsed * SPEED });
    } else if (r.type === 'never' || r.type === 'dilemma') {
      if (v !== 0 && v !== 1 && v !== 'pass') return;
      this.answers.set(p.id, { v });
    } else if (r.type === 'vote') {
      if (v !== 'pass' && !this.players.some(o => o.id === v)) return;
      this.answers.set(p.id, { v });
    } else if (r.type === 'estimate') {
      if (typeof v !== 'number' || !Number.isFinite(v)) return;
      this.answers.set(p.id, { v });
    } else if (r.type === 'reflex') {
      if (v === 'early') { if (this.go) return; this.answers.set(p.id, { v: null }); }
      else {
        if (!this.go || typeof v !== 'number' || !(v >= 0)) return;
        // Le téléphone mesure la réaction : la latence du réseau ne compte donc pas.
        this.answers.set(p.id, { v: Math.round(Math.min(3000, Math.max(80, v))) });
      }
    } else if (r.type === 'chrono') {
      if (typeof v !== 'number' || !(v >= 0) || v > 60e3) return;
      this.answers.set(p.id, { v: Math.round(v) });
    }
    if (this.players.filter(o => o.ws).every(o => this.answers.has(o.id)) && (r.type !== 'reflex' || this.go || [...this.answers.values()].every(a => a.v === null))) return this.reveal();
    this.pushTv();
    this.pushPlayer(p);
  }

  reveal() {
    clearInterval(this.liveTimer); clearInterval(this.race?.watch);
    const r = this.round, A = this.answers;
    const rows = [];
    const result = { rows, solution: null };
    // Barème au rang : 1000 pour le premier, 200 pour le dernier, égalités comprises.
    const byRank = (entries, dist, label) => {
      entries.sort((a, b) => dist(a) - dist(b));
      entries.forEach(e => {
        const better = entries.filter(o => dist(o) < dist(e)).length;
        rows.push({ id: e.id, label: label(e), pts: Math.round(1000 - 800 * better / Math.max(1, entries.length - 1)), rank: better + 1 });
      });
    };
    const list = [...A].filter(([id]) => this.players.some(p => p.id === id)).map(([id, a]) => ({ id, a }));

    if (r.type === 'duel') {
      const { ids, bets, winner, eng } = this.duel;
      Object.assign(result, { winner: ids[winner], score: eng.score, right: 0, wrong: 0 });
      const good = [...bets.values()].filter(b => b === winner).length;
      ids.forEach((id, i) => { if (this.players.some(p => p.id === id)) rows.push({ id, fighter: true, ok: i === winner, pts: i === winner ? 1000 : 300 }); });
      // Cote : plus le gagnant était boudé, plus le pari rapporte.
      for (const [id, b] of bets) {
        if (!this.players.some(p => p.id === id)) continue;
        const ok = b === winner;
        result[ok ? 'right' : 'wrong']++;
        rows.push({ id, bet: true, ok, pts: ok ? Math.round((300 + 500 * (1 - good / bets.size)) * (this.quick ? 0.3 : 1)) : 0 }); // un seul duel : les duellistes restent devant
      }
    } else if (onTv(r.type) || r.type === 'jass') {
      if (this.jass) result.jass = { total: this.jass.total, score: this.jass.score, goal: this.jass.goal, winner: this.jass.winner, match: this.jass.matches, deals: this.jass.n, ids: this.grid.ids };
      const { ids, bets } = this.grid, order = (this.jass ? this.jass.results() : this.race.results).filter(o => this.players.some(p => p.id === o.id));
      const last = Math.max(0, ...order.map(o => o.place)); // une équipe entière peut être dernière
      byRank(order, e => e.place, e => e.label);
      rows.forEach(o => { o.due = !this.sober && order.length > 1 && last && order.find(q => q.id === o.id)?.place === last ? 2 : 0; o.style = order.find(q => q.id === o.id)?.bonus || 0; o.pts += o.style; });
      const wins = order.filter(o => o.place === 0).map(o => ids.indexOf(o.id)), good = [...bets.values()].filter(b => wins.includes(b)).length;
      Object.assign(result, { winner: order[0]?.id, right: 0, wrong: 0 });
      for (const [id, b] of bets) {
        if (!this.players.some(p => p.id === id)) continue;
        const ok = wins.includes(b); result[ok ? 'right' : 'wrong']++;
        rows.push({ id, bet: true, ok, due: ok ? 0 : 1, pts: ok ? Math.round(300 + 500 * (1 - good / bets.size)) : 0 });
      }
      // Les pièges des spectateurs : 50 points par touche, 200 au plus
      if (this.race?.fans.size) for (const [id, n] of this.race.fans) { if (!n || !this.players.some(p => p.id === id)) continue; let row = rows.find(o => o.id === id); if (!row) rows.push(row = { id, bet: true, none: true, ok: false, pts: 0 }); row.hits = n; row.pts += Math.min(200, n * 50); (result.fans ||= []).push({ id, n }); }
      result.fans?.sort((a, b) => b.n - a.n);
    } else if (r.type === 'quiz') {
      result.solution = r.answer;
      result.counts = r.choices.map((_, i) => list.filter(e => e.a.v === i).length);
      for (const { id, a } of list) {
        const ok = a.v === r.answer;
        rows.push({ id, ok, pick: a.v, pts: ok ? Math.round(500 + 500 * Math.max(0, 1 - a.at / PLAY_TIME.quiz)) : 0 });
      }
    } else if (r.type === 'vote') {
      const tally = this.players.map(p => ({ id: p.id, n: list.filter(e => e.a.v === p.id).length }));
      const max = Math.max(0, ...tally.map(t => t.n));
      result.tally = tally.filter(t => t.n).sort((a, b) => b.n - a.n);
      result.solution = max ? tally.filter(t => t.n === max).map(t => this.players.find(p => p.id === t.id).name).join(' & ') : null;
      for (const { id, a } of list) {
        const ok = a.v !== 'pass' && tally.find(t => t.id === a.v)?.n === max;
        rows.push({ id, ok, pass: a.v === 'pass', pts: ok ? 600 : 100 });
      }
    } else if (r.type === 'never') {
      // Le joker rapporte autant que la réponse : personne n'est poussé à se dévoiler.
      for (const { id, a } of list) rows.push({ id, pick: a.v, pass: a.v === 'pass', pts: 300 });
    } else if (r.type === 'dilemma') {
      result.counts = [0, 1].map(i => list.filter(e => e.a.v === i).length);
      const max = Math.max(...result.counts);
      for (const { id, a } of list) {
        const ok = a.v !== 'pass' && result.counts[a.v] === max;
        rows.push({ id, pick: a.v, ok, pass: a.v === 'pass', pts: ok ? 500 : 200 });
      }
    } else if (r.type === 'estimate') {
      result.solution = r.answer;
      byRank(list, e => Math.abs(e.a.v - r.answer), e => e.a.v);
    } else if (r.type === 'chrono') {
      result.solution = r.target;
      byRank(list, e => Math.abs(e.a.v - r.target * 1000), e => e.a.v);
    } else if (r.type === 'reflex') {
      byRank(list.filter(e => e.a.v !== null), e => e.a.v, e => e.a.v);
      list.filter(e => e.a.v === null).forEach(e => rows.push({ id: e.id, early: true, pts: 0 }));
    } else if (r.type === 'tap') {
      byRank(list.filter(e => e.a > 0), e => -e.a, e => e.a);
    } else if (STAGED[r.type]) {
      this.stageReveal(result, rows, list, byRank);
    } else if (SCORED[r.type]) {
      byRank(list, e => -e.a.s, e => e.a.s);
    }
    if (this.quick && (r.type === 'duel' || MINIS.includes(r.type))) this.played = { type: r.type, map: r.map ?? 0, ids: this.stakes?.ids || [] };
    this.countWin(rows);
    for (const row of rows) {
      const p = this.players.find(p => p.id === row.id);
      if (this.double) row.pts *= 2;
      p.gain = row.pts;
      p.score += row.pts;
    }
    this.result = result;
    this.consequences();
    this.setPhase('reveal', this.auto && 8000, () => this.drinks());
    this.push();
    this.save();
  }

  scores() {
    this.players = this.players.filter(p => !p.temp); // les robots venus dépanner s'en vont
    if (this.idx >= this.rounds.length - 1) return this.finish();
    this.setPhase('scores', this.auto && 6000, () => this.nextRound());
    this.push();
    this.save();
  }
  next(seen) {
    // « seen » évite de sauter une étape si la TV et le chef appuient en même temps.
    if (this.paused || seen !== this.seen) return;
    if (this.phase === 'reveal') this.drinks();
    else if (this.phase === 'play' && this.jass) this.jass.skip();
    else if (this.phase === 'drinks') this.skipStep();
    else if (this.phase === 'scores' || this.phase === 'teams') this.nextRound();
    else if (this.phase === 'end') this.nextFinale();
  }
  lobby() {
    clearInterval(this.liveTimer); this.series = null;
    this.stopDuel();
    this.setPhase('lobby');
    this.clear();
    this.push();
    this.save();
  }
  // Compte à rebours de minuit : l'épreuve en cours est annulée et sera rejouée.
  pause() {
    if (this.paused) return;
    this.paused = true;
    clearTimeout(this.timer);
    clearInterval(this.liveTimer);
    if (['intro', 'bet', 'play'].includes(this.phase)) { this.stopDuel(); this.idx--; this.go = false; this.setPhase('scores'); }
    this.push();
  }
  resume() {
    if (!this.paused) return;
    this.paused = false;
    if (this.auto && this.phase === 'reveal') this.setPhase('reveal', 3000, () => this.drinks());
    if (this.phase === 'drinks') this.resumeStep();
    if (this.phase === 'teams') this.setPhase('teams', 12000, () => this.nextRound());
    if (this.auto && this.phase === 'scores') this.setPhase('scores', 5000, () => this.nextRound());
    this.push();
  }

  // ----- Joueurs -----
  join(ws, m) {
    let p = this.players.find(p => m.token && p.token === m.token);
    if (!p) {
      const name = str(m.name, 14);
      if (!name) return send(ws, { t: 'needname', code: this.code });
      if (this.players.length >= MAX_PLAYERS) return send(ws, { t: 'error', msg: `La partie est complète (${MAX_PLAYERS} joueurs).` });
      let unique = name, n = 2;
      while (this.players.some(o => o.name.toLowerCase() === unique.toLowerCase())) unique = `${name.slice(0, 12)} ${n++}`;
      p = { id: crypto.randomBytes(4).toString('hex'), token: crypto.randomUUID(), name: unique, look: dress(this, m.look), ...fresh(), ws: null };
      if (this.squads) p.team = this.smaller(); // un retardataire renforce la plus petite équipe
      this.players.push(p);
    }
    if (p.ws && p.ws !== ws) { send(p.ws, { t: 'replaced' }); p.ws.ctx = null; p.ws.close(); }
    p.ws = ws;
    if (this.grid?.ids.includes(p.id)) send(this.tv, { t: 'pad', id: p.id, off: false });
    this.chefId ||= p.id;
    ws.ctx = { room: this, player: p };
    send(ws, { t: 'joined', code: this.code, token: p.token, catalog: CATALOG[this.soir ? 'soir' : 'famille'] });
    this.pushTv();
    this.players.forEach(o => this.pushPlayer(o));
    this.save();
  }
  kick(id) {
    const p = this.players.find(p => p.id === id);
    if (!p) return;
    const side = this.duel?.ids.indexOf(id) ?? -1;
    if (side >= 0 && this.phase === 'play') this.duel.eng.forfeit(side);
    if (this.grid?.ids.includes(id)) send(this.tv, { t: 'pad', id, off: true });
    this.players = this.players.filter(o => o !== p); this.jass?.nudge(); this.leftTrio(id);
    this.answers.delete(id);
    if (this.st && this.phase === 'play' && !this.paused && this.st.hero?.id === id) { this.st.kind = 'pass'; this.reveal(); } else this.stageOver();
    if (p.ws) { send(p.ws, { t: 'kicked' }); p.ws.ctx = null; p.ws.close(); }
    this.push();
    this.save();
  }
}

Object.assign(Room.prototype, methods, stageMethods, { speed: SPEED, toTv(m) { send(this.tv, m); }, tellClose(p, close) { send(p.ws, { t: 'nope', close }); }, tell(p, msg) { send(p.ws, { t: 'error', msg }); } });

const num = v => Math.max(0, Math.round(Number(v)) || 0);
function restoreRoom(d, key, soir) {
  if (!d || !/^[A-Z]{4}$/.test(d.code) || !Array.isArray(d.players) || !Array.isArray(d.rounds)) return null;
  if (soir ? d.soir === false : d.soir !== false) return null; // jamais d'une version à l'autre
  const room = new Room(d.code, key, soir);
  room.players = d.players.slice(0, MAX_PLAYERS).filter(p => p && str(p.token, 40) && str(p.id, 8) && str(p.name, 14)).map(p => ({
    id: str(p.id, 8), token: str(p.token, 40), name: str(p.name, 14), look: dress(room, p.look), ...fresh(), score: num(p.score), sips: num(p.sips), team: d.squads && isTeam(p.team) ? p.team : null,
    ws: null,
  }));
  room.counted = !!d.counted;
  if (d.squads) room.squads = { base: [0, 1].map(i => num(d.squads.base?.[i])) };
  if (d.quick && [...MINIS, ...DUEL_IDS, 'dessin', 'punch', 'mime', ...catIds(soir).map(id => 'cat/' + id), ...(soir ? ['hot1','hot2','hot3','hot4'] : [])].includes(d.quick.game)) room.quick = { game: d.quick.game, bots: num(d.quick.bots), level: num(d.quick.level), goal: num(d.quick.goal), weis: d.quick.weis !== false, ...(onTv(d.quick.game) && { map: [0, 1].includes(d.quick.map) ? d.quick.map : -1 }) };
  if (soir && d.rule && str(d.rule.text, 200)) room.rule = { text: str(d.rule.text, 200), until: num(d.rule.until) };
  if (Array.isArray(d.hall)) for (const h of d.hall.slice(0, 60)) if (h && str(h.name, 14)) room.hall.set(str(h.name, 14), { look: cleanLook(h.look), games: num(h.games), wins: num(h.wins), points: num(h.points), sips: num(h.sips) });
  room.rounds = d.rounds.slice(0, 40).map(cleanRound).filter(Boolean);
  room.settings = cleanSettings(d.settings, soir);
  // Les jeux ajoutés depuis la dernière visite sont cochés d'office
  for (const [k, all] of [['minis', MINIS], ['duels', DUEL_IDS], ['cats', catIds(soir)]]) room.settings[k] = all.filter(id => room.settings[k].includes(id) || (k !== 'cats' && id !== 'jass' && (Array.isArray(d.known) ? !d.known.includes(id) : true)));
  if (!d.known?.includes?.('v14')) room.settings.cats = []; // avant, toutes les questions étaient cochées d'office
  if (Array.isArray(d.bots) && d.bots.length) room.players.push(...makeBots(room, Math.min(MAX_BOTS, d.bots.length), 1, SPEED, fresh).map((p, i) => { const o = d.bots[i] || {}; return Object.assign(p, { name: str(o.name, 14) || p.name, look: cleanLook(o.look), score: num(o.score), sips: num(o.sips), team: d.squads && isTeam(o.team) ? o.team : null, level: [0, 1, 2].includes(o.level) ? o.level : 1 }); }));
  room.chefId = str(d.chefId, 8) || null;
  if (room.rounds.length) {
    room.idx = Math.min(room.rounds.length - 1, Math.max(-1, Math.round(Number(d.idx)) || 0));
    room.phase = d.ended || room.idx === room.rounds.length - 1 ? 'end' : 'scores';
  }
  return room;
}

// ---------- HTTP ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.glb': 'model/gltf-binary' };
const FILES = new Map(fs.readdirSync(path.join(__dirname, 'public')).map(f => [`/${f}`, path.join(__dirname, 'public', f)]));
// L'adresse du site ouvre le salon sur grand écran ; le QR code mène à la page des téléphones
// Les pages reçoivent le nom et le logo de leur version ; la version normale ne dit rien de l'autre
const HOME = { '/': 'tv', '/tv': 'tv', '/jouer': 'index', '/musiques': 'musiques', ...(!ONLY_FAMILY && { '/tvinerte': 'tv' }) };
for (const p of ['tv', 'index', 'musiques']) FILES.delete(`/${p}.html`);
if (ONLY_FAMILY) for (const f of ['/logo.svg', '/jeux-soir.webp']) FILES.delete(f);
const LABEL = { soir: { soir: true, nom: '#inertedanslesac', logo: '/logo.svg', icone: '/logo.svg' }, famille: { nom: 'La Grande Cordée', mot: '#jaipastriché', logo: '/cordee.svg', icone: '/icone.svg' } };
const PAGES = Object.fromEntries(['tv', 'index', 'musiques'].flatMap(f => { const html = fs.readFileSync(path.join(__dirname, 'public', f + '.html'), 'utf8'); return Object.entries(LABEL).map(([k, v]) => [f + k, zlib.gzipSync(html.replaceAll('{{NOM}}', v.nom).replaceAll('{{ICONE}}', v.icone).replace('{{JEU}}', JSON.stringify(v)))]); }));
// Moteur 3D des karts et du garage.
const THREE_DIR = path.dirname(require.resolve('three'));
for (const f of ['three.module.js', 'three.core.js']) FILES.set(`/${f}`, path.join(THREE_DIR, f));
// Le chargeur de modèles 3D fourni avec three, avec des adresses que la page comprend
const ADDONS = Object.fromEntries(['loaders/GLTFLoader', 'utils/SkeletonUtils', 'utils/BufferGeometryUtils'].map(f => [`/${path.basename(f)}.js`, zlib.gzipSync(fs.readFileSync(path.join(THREE_DIR, '..', 'examples', 'jsm', f + '.js'), 'utf8').replace(/from 'three'/g, "from '/three.module.js'").replace(/from '\.\.?\/(?:utils\/)?(\w+\.js)'/g, "from '/$1'"))]));

// Adresse donnée aux téléphones : le partage de connexion de ce PC s'il est allumé, sinon la carte qui va sur Internet,
// sinon le vrai Wi-Fi ou le câble. Jamais une carte de machine virtuelle (VMware, WSL…), même sans Internet.
const VIRTUAL = /vmware|vmnet|virtual|vethernet|hyper-v|wsl|docker|tailscale|zerotier|vpn|tunnel|bluetooth/i;
let outIp = null;
function findOut() { // demande à Windows quelle carte il utiliserait, sans rien envoyer
  const probe = require('dgram').createSocket('udp4'), end = () => { try { probe.close(); } catch {} };
  probe.on('error', () => { outIp = null; end(); });
  probe.connect(53, '8.8.8.8', err => { if (!err) { outIp = probe.address().address; end(); } });
}
if (!process.env.RENDER) { findOut(); setInterval(findOut, 8000).unref(); }
const netCards = () => Object.entries(os.networkInterfaces()).flatMap(([name, l]) => l.filter(i => i.family === 'IPv4' && !i.internal && !i.address.startsWith('169.254.')).map(i => ({ name, ip: i.address })));
function pickIp(all, out) {
  const real = all.filter(c => !VIRTUAL.test(c.name)), wifi = c => /wi-?fi|wlan|sans fil|wireless/i.test(c.name);
  return (real.find(c => c.ip === '192.168.137.1') || real.find(c => c.ip === out) || real.find(wifi) || real[0] || all[0])?.ip;
}

function joinUrl(req, code) {
  let host = req.headers.host || `localhost:${PORT}`;
  const proto = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0];
  // En local, « localhost » est inutilisable depuis un téléphone : on donne l'adresse Wi-Fi.
  if (/^(localhost|127\.0\.0\.1)/.test(host)) {
    const ip = pickIp(netCards(), outIp); if (ip) host = `${ip}:${port}`;
  }
  return `${proto}://${host}/jouer?c=${code}`;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/health') return res.end('ok');
    if (url.pathname === '/api/join') {
      const code = url.searchParams.get('c') || '';
      if (!/^[A-Z]{4}$/.test(code)) { res.statusCode = 400; return res.end(); }
      const link = joinUrl(req, code);
      const svg = await QRCode.toString(link, { type: 'svg', margin: 1, errorCorrectionLevel: 'M' });
      res.setHeader('content-type', 'application/json');
      return res.end(JSON.stringify({ link, svg }));
    }
    // Un téléphone qui ouvre l'adresse du site, ou un ancien lien avec un code, va directement à la manette
    if (url.pathname === '/' && (url.searchParams.has('c') || /iPhone|Android.+Mobile/.test(req.headers['user-agent'] || ''))) { res.writeHead(302, { location: '/jouer' + url.search, 'cache-control': 'no-store' }); return res.end(); }
    if (Object.hasOwn(HOME, url.pathname)) {
      const soir = url.pathname === '/tvinerte' || (url.pathname === '/jouer' && !!rooms.get(str(url.searchParams.get('c'), 4).toUpperCase())?.soir), page = PAGES[HOME[url.pathname] + (soir ? 'soir' : 'famille')];
      res.setHeader('content-type', TYPES['.html']); res.setHeader('cache-control', 'no-store'); if (soir) res.setHeader('x-robots-tag', 'noindex');
      if (/gzip/.test(req.headers['accept-encoding'] || '')) { res.setHeader('content-encoding', 'gzip'); return res.end(page); }
      return res.end(zlib.gunzipSync(page));
    }
    if (Object.hasOwn(ADDONS, url.pathname)) { const z = /gzip/.test(req.headers['accept-encoding'] || ''); res.setHeader('content-type', TYPES['.js']); res.setHeader('cache-control', 'public, max-age=604800'); if (z) res.setHeader('content-encoding', 'gzip'); return res.end(z ? ADDONS[url.pathname] : zlib.gunzipSync(ADDONS[url.pathname])); }
    const file = FILES.get(url.pathname);
    if (!file) { res.statusCode = 404; return res.end('Introuvable'); }
    res.setHeader('content-type', TYPES[path.extname(file)] || 'application/octet-stream');
    res.setHeader('cache-control', url.pathname.startsWith('/three.') ? 'public, max-age=604800' : 'no-cache');
    if (/gzip/.test(req.headers['accept-encoding'] || '')) { res.setHeader('content-encoding', 'gzip'); return fs.createReadStream(file).pipe(zlib.createGzip()).pipe(res); }
    fs.createReadStream(file).pipe(res);
  } catch { res.statusCode = 400; res.end(); }
});

// ---------- WebSocket ----------
const wss = new WebSocketServer({ server, maxPayload: 128 * 1024 });
wss.on('error', () => {}); // port déjà pris : géré plus bas
wss.on('connection', ws => {
  ws.alive = true;
  ws.ctx = null;
  ws.budget = 120;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('error', () => {});
  ws.on('message', raw => {
    if (--ws.budget < 0) return;
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'ping') return send(ws, { t: 'pong' });
    if (m.t === 'tv') return connectTv(ws, m);
    if (m.t === 'join') {
      if (ws.ctx) return;
      const room = rooms.get(str(m.code, 4).toUpperCase());
      if (room && typeof m.soir === 'boolean' && m.soir !== room.soir) return send(ws, { t: 'ailleurs', code: room.code }); // la page du téléphone se recharge dans la bonne version
      return room ? room.join(ws, m) : send(ws, { t: 'noroom' });
    }
    const { room, player } = ws.ctx || {};
    if (!room) return;
    if (player) {
      if (m.t === 'answer') room.answer(player, m.v);
      else if (m.t === 'ink') room.ink(player, m);
      else if (m.t === 'bet') room.bet(player, m.v);
      else if (m.t === 'emote') { const now = Date.now(); if (room.phase === 'lobby' && /^[a-z]{2,10}$/.test(m.e) && now - (player.emoteAt || 0) > 350) { player.emoteAt = now; send(room.tv, { t: 'emote', id: player.id, e: m.e }); } }
      else if (m.t === 'someone') room.pickSomeone(player, m.id);
      else if (m.t === 'cups' || m.t === 'gift') room.pickTrio(player, m.t, m.v);
      else if (m.t === 'look' && room.phase === 'lobby') { player.look = dress(room, m.look); room.pushTv(); room.pushPlayer(player); room.save(); }
      else if (room.chef !== player) return;
      else if (m.t === 'next') room.next(m.seen);
      else if (m.t === 'settings') room.configure(m.settings);
      else if (m.t === 'start') room.start(ws);
      else if (m.t === 'quick') room.startQuick(ws, m);
      else if (m.t === 'rematch') room.askRematch();
      else if (m.t === 'swap') room.swap(m.id);
      else if (m.t === 'shuffle' && room.phase === 'teams') { room.draft(); room.gather(); }
      else if (m.t === 'lobby' && room.phase === 'end') room.lobby();
      return;
    }
    if (m.t === 'race') room.raceNews(m);
    else if (m.t === 'start') room.start(ws);
    else if (m.t === 'quick') room.startQuick(ws, m);
    else if (m.t === 'rematch') room.askRematch();
    else if (m.t === 'swap') room.swap(m.id);
    else if (m.t === 'shuffle' && room.phase === 'teams') { room.draft(); room.gather(); }
    else if (m.t === 'settings') room.configure(m.settings);
    else if (m.t === 'custom') { room.setCustom(m.list); room.push(); }
    else if (m.t === 'chef' && room.players.some(p => p.id === m.id)) { room.chefId = m.id; room.push(); room.save(); }
    else if (m.t === 'next') room.next(m.seen);
    else if (m.t === 'kick') room.kick(m.id);
    else if (m.t === 'lobby') room.lobby();
    else if (m.t === 'newnight') { if (room.phase === 'lobby' || room.phase === 'end') { room.hall.clear(); room.players.forEach(p => {p.fights = p.races = p.jassSeats = 0;}); room.push(); room.save(); } }
    else if (m.t === 'pause') room.pause();
    else if (m.t === 'resume') room.resume();
    else if (m.t === 'party') room.players.forEach(p => send(p.ws, { t: 'party', year: Math.round(Number(m.year)) || 0 }));
  });
  ws.on('close', () => {
    const { room, player } = ws.ctx || {};
    if (!room) return;
    if (!player) { if (room.tv === ws) room.tv = null; return; }
    if (player.ws !== ws) return;
    player.ws = null;
    if (room.grid?.ids.includes(player.id)) send(room.tv, { t: 'pad', id: player.id, off: true });
    if (room.stageOver()) return; room.jass?.nudge();
    room.pushTv();
    if (room.chef) room.pushPlayer(room.chef);
  });
});

function connectTv(ws, m) {
  if (ws.ctx) return;
  const key = str(m.key, 40), soir = m.soir === true;
  if (key.length < 16 || (soir && ONLY_FAMILY)) return;
  let room = m.code && rooms.get(str(m.code, 4));
  if (room && (room.key !== key || room.soir !== soir)) room = null;
  if (!room) {
    if (rooms.size >= MAX_ROOMS) return send(ws, { t: 'error', msg: 'Trop de parties en cours, réessaie plus tard.' });
    if (m.snapshot && !rooms.has(m.snapshot.code)) room = restoreRoom(m.snapshot, key, soir);
    room ||= new Room(newCode(), key, soir);
    rooms.set(room.code, room);
  }
  if (room.tv && room.tv !== ws) { send(room.tv, { t: 'replaced' }); room.tv.ctx = null; room.tv.close(); }
  if (Array.isArray(m.used)) room.used = new Set(m.used.slice(-3000).filter(x => typeof x === 'string' && x.length < 9));
  room.tv = ws; room.flat = m.flat === true; // écran sans 3D : pas de karts
  ws.ctx = { room };
  room.setCustom(m.custom);
  send(ws, { t: 'welcome', code: room.code, catalog: CATALOG[soir ? 'soir' : 'famille'] });
  room.pushTv();
  room.save();
}

setInterval(() => wss.clients.forEach(ws => { ws.budget = 120; }), 1000);
setInterval(() => {
  wss.clients.forEach(ws => {
    if (!ws.alive) return ws.terminate();
    ws.alive = false;
    ws.ping();
  });
  for (const [code, r] of rooms) {
    if (r.tv || r.chef) r.touched = Date.now();
    else if (Date.now() - r.touched > ROOM_TTL) { clearTimeout(r.timer); clearInterval(r.liveTimer); rooms.delete(code); }
  }
}, 25e3);

// Une erreur imprévue est notée, mais ne coupe pas la soirée de tout le monde.
process.on('uncaughtException', e => console.error(e));

// En local, si le port est pris (autre version ouverte), on essaie le suivant.
let port = Number(PORT);
server.on('error', e => {
  if (e.code === 'EADDRINUSE' && !process.env.PORT && port < 3020) return server.listen(++port);
  console.error(e.message); process.exit(1);
});
server.on('listening', () => {
  console.log(`Jeu prêt : http://localhost:${port}/tv`);
  if (!process.env.RENDER) setTimeout(() => console.log(`Téléphones, sur le même Wi-Fi : http://${pickIp(netCards(), outIp)}:${port}/jouer`), 400);
  if (process.argv.includes('--open')) require('child_process').exec(`start "" http://localhost:${port}/tv`);
});
server.listen(port);
