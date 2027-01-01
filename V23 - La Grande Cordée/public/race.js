// La course : conduite, objets, robots. Elle tourne sur l'écran TV, sans aller-retour avec le serveur,
// donc les karts ne peuvent ni sauter ni se figer. Les téléphones envoient seulement « gauche, droite, objet ».
(function (root) {
const { circuit } = typeof module === 'object' ? require('./circuit.js') : root, C = circuit();
const DT = 1 / 60, { HALF, WALL, LAPS, mod } = C; let L = C.L; // longueur du circuit choisi
const VMAX = 36, INTRO = 9, LIMIT = 240, AFTER_FIRST = 30;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), toward = (v, to, by) => (v < to ? Math.min(to, v + by) : Math.max(to, v - by));
const gap = (a, b) => { const d = mod(a - b, L); return d > L / 2 ? d - L : d; }; // écart signé sur la boucle

// Un petit plus par véhicule : kart, moto, quad, voiture, baignoire
const PERKS = [{ charge: 1.35 }, { turn: 1.1, mass: 0.6 }, { rough: 0.94 }, { mass: 1.8, vmax: 1.01 }, { calm: 0.7 }].map(p => ({ charge: 1, turn: 1, mass: 1, rough: 0.8, vmax: 1, calm: 1, ...p }));
// Ce que lâchent les spectateurs ; « boost » est un cadeau. Le chiffre : combien de fois il sort.
const TRAPS = { cow: 3, banana: 2.4, missile: 2.2, beer: 1.8, boost: 1.4 }, FALL = 1.15, STAY = 5.2; // chute, puis temps passé sur la route (en secondes)
const SAYS = { cow: n => `${n} te lâche une vache !`, banana: n => `${n} te jette des bananes !`, ...(globalThis.JEU?.soir ? { missile: n => `${n} t’envoie un bouchon !`, beer: n => `${n} renverse sa bière !`, boost: n => `${n} t’offre une abricotine !` } : { missile: n => `${n} te lance une châtaigne !`, beer: n => `${n} renverse son sirop !`, boost: n => `${n} t’offre un jus d’abricot !` }) };
const BOT = [{ v: 0.885, wob: 3.6, see: 0.35, wait: [2, 6] }, { v: 0.94, wob: 1.8, see: 0.7, wait: [1, 4] }, { v: 0.985, wob: 0.6, see: 0.97, wait: [0.5, 2] }];

class Race {
  // racers : [{ id, bot, level, look }]
  constructor(racers, { laps = LAPS, rnd = Math.random } = {}) {
    Object.assign(this, { laps, rnd, t: -INTRO, over: false, endAt: null, firstHuman: null, events: [], bananas: [], beers: [], missiles: [], bombs: [], herd: [], fans: [], uid: 0 });
    this.karts = racers.map((r, i) => ({
      i, id: r.id, bot: !!r.bot, level: clamp(r.level | 0, 0, 2), away: false, ...PERKS[mod(r.look?.ride | 0, PERKS.length)],
      s: -7 - Math.floor(i / 2) * 7, x: i % 2 ? 4.2 : -4.2, psi: 0, v: 0, h: 0, vh: 0, dir: 0, st: 0, push: 0, rub: false,
      item: null, slide: false, hold: 0, pts: 0, style: 0, roll: 0, next: null, boost: 0, spin: 0, slick: 0, safe: 0, star: 0, magnet: 0, slow: 0, count: 0, charge: 0, done: null, by: null, rank: i + 1, lane: (rnd() - 0.5) * 7, form: 0.975 + rnd() * 0.045, seed: rnd() * 99, useAt: 0, spared: 0, news: null, p: { s: 0, x: 0, psi: 0, h: 0 },
    }));
    this.karts.forEach(k => this.keep(k));
    this.boxes = C.boxes.map(() => -99); this.barrels = C.barrels.map(() => -99); // heure de retour
  }
  keep(k) { k.p.s = k.s; k.p.x = k.x; k.p.psi = k.psi; k.p.h = k.h; }
  kart(id) { return this.karts.find(k => k.id === id); }
  input(id, { d, item, slide, back } = {}) {
    const k = this.kart(id); if (!k) return;
    if (d === -1 || d === 0 || d === 1) k.dir = d;
    if (typeof slide === 'boolean') k.grab = slide;
    if (back === true) this.use(k, true); else if (item === true) this.use(k);
  }
  // Téléphone déconnecté : un robot tient le volant jusqu'à son retour.
  away(id, off) { const k = this.kart(id); if (k && k.away !== off) { k.away = off; k.dir = 0; k.grab = false; } }
  say(type, k, more) { this.events.push({ type, k: k ? k.i : null, ...more }); }

  ranking() { return [...this.karts].sort((a, b) => (a.done ?? 1e9) - (b.done ?? 1e9) || b.s - a.s); }
  use(k, back = false) { // back : lancé derrière soi
    if (!k.item || this.t < 0 || k.done !== null || k.spin > 0) return;
    const item = k.item, thing = o => ({ id: ++this.uid, by: k.i, t: this.t, s: k.s, x: k.x, ...o });
    if (item === 'triple' && --k.count > 0) k.useAt = 0; else k.item = null; k.useAt = 0;
    const foe = reach => this.karts.filter(o => o !== k && o.done === null && o.s > k.s && o.s - k.s < reach).sort((a, b) => a.s - b.s)[0];
    if (item === 'triple') { k.boost = Math.max(k.boost, 1.3); this.say('boost', k); }
    else if (item === 'star') { k.star = 5.5; k.slow = 0; this.say('star', k); }
    else if (item === 'magnet') { k.magnet = 4; this.say('boost', k); }
    else if (item === 'snail') { this.say('snail', k); for (const o of this.karts) if (o !== k && o.done === null && o.s > k.s) this.slow(o, 3, k.i); }
    else if (item === 'beer') { this.beers.push(thing({ s: k.s - 6 })); this.say('drop', k); if (this.beers.length > 14) this.beers.shift(); }
    else if (item === 'boost') { k.boost = Math.max(k.boost, 2); this.say('boost', k); }
    else if (item === 'banana') { for (const dx of [-3, 0, 3]) this.bananas.push(thing({ s: k.s - 5 - Math.abs(dx) / 2, x: clamp(k.x + dx, -HALF, HALF) })); this.say('drop', k); if (this.bananas.length > 36) this.bananas.splice(0, 3); }
    else if (back && item === 'missile') { this.bananas.push(thing({ s: k.s - 5 })); this.say('drop', k); }
    else if (back && item === 'bomb') { const o = this.karts.filter(o => o !== k && o.done === null && o.s < k.s && k.s - o.s < 75).sort((a, b) => b.s - a.s)[0]; this.bombs.push(thing({ from: k.s, fromX: k.x, to: o ? o.s + o.v * 0.95 : k.s - 16, toX: o ? o.x : k.x, h: 0 })); this.say('fire', k); }
    else if (item === 'missile') { this.missiles.push(thing({ s: k.s + 4, foe: foe(260)?.i ?? null })); this.say('fire', k); }
    else if (item === 'bomb') { const o = foe(110); this.bombs.push(thing({ from: k.s, fromX: k.x, to: o ? o.s + o.v * 0.95 : k.s + k.v + 26, toX: o ? o.x : k.x, h: 0 })); this.say('fire', k); }
  }
  // ----- Les spectateurs : un piège à la fois, tiré au sort, qu'ils lancent sur le pilote de leur choix -----
  watch(list) { for (const { id, name } of list) { const f = this.fans.find(o => o.id === id); if (f) f.name = name; else if (!this.kart(id)) this.fans.push({ fan: true, id, name, trap: null, last: '', at: Math.max(0, this.t) + 2 + this.rnd() * 3, hits: 0 }); } }
  get rest() { return Math.min(26, 5.5 + 1.5 * this.fans.length); } // plus ils sont nombreux, plus chacun attend : la course reste jouable
  deal(f) { const l = Object.entries(TRAPS).filter(([n]) => n !== f.last); let r = this.rnd() * l.reduce((a, [, w]) => a + w, 0); f.last = f.trap = (l.find(([, w]) => (r -= w) <= 0) || l[0])[0]; }
  throw(id, i) {
    const f = this.fans.find(o => o.id === id), k = this.karts[i], t = this.t; if (!f?.trap || !k || t < 0 || k.done !== null || this.endAt !== null) return false;
    const gift = f.trap === 'boost'; if (!gift && k.spared > t) return false; // un pilote qui vient d'être visé souffle un peu
    const kind = f.trap, far = clamp(k.v * 1.65, 26, 60), at = o => ({ id: ++this.uid, by: f, t, land: t + FALL, s: k.s + far, x: clamp(k.x + (this.rnd() - 0.5) * 3, 1.5 - HALF, HALF - 1.5), ...o }); f.trap = null; f.at = t + this.rest; if (!gift) k.spared = t + 3.5;
    if (kind === 'cow') { const o = at({ h: 1 }); o.side = o.x >= 0 ? 1 : -1; this.herd.push(o); if (this.herd.length > 10) this.herd.shift(); }
    else if (kind === 'banana') { for (const dx of [-3, 0, 3]) this.bananas.push(at({ s: k.s + far + Math.abs(dx), x: clamp(k.x + dx, 1 - HALF, HALF - 1) })); if (this.bananas.length > 36) this.bananas.splice(0, 3); }
    else if (kind === 'beer') { this.beers.push(at({})); if (this.beers.length > 14) this.beers.shift(); }
    else if (kind === 'missile') this.missiles.push(at({ s: k.s - 62, x: k.x, foe: i, land: undefined }));
    else { k.boost = Math.max(k.boost, 1.9); k.slow = 0; }
    k.news = { text: SAYS[kind](f.name), until: t + 2 }; this.say('trap', k, { kind, name: f.name }); return true;
  }
  // Une vache tombée du ciel : elle broute un moment, puis quitte la route au trot
  cowAt(o, t = this.t) { const u = t - o.land, go = u - (STAY - 1.5); return { s: o.s, x: o.x + (go > 0 ? o.side * go * 7 : 0), up: u < 0 ? 34 * (u / FALL) ** 2 : 0, walk: go > 0, down: u >= 0, gone: u > STAY }; }
  score(by) { if (by?.fan) by.hits++; }
  slow(k, sec, by = null) { if (k.star > 0 || k.done !== null) return; if (k.slow <= 0) this.say('slow', k); k.slow = Math.max(k.slow, sec); k.boost = 0; k.magnet = 0; k.by = by; this.score(by); }
  hit(k, why, by = null) {
    if (k.safe > 0 || k.done !== null) return false;
    if (k.star > 0) { k.safe = 0.4; this.say('block', k); return true; }
    k.spin = k.calm; k.safe = 2.6; k.boost = 0; k.charge = 0; k.v *= 0.45; k.by = by; this.score(by); this.say('hit', k, { why, by });
    return true;
  }
  // En tête : de quoi se défendre. Derrière : de quoi remonter.
  loot(k) {
    const n = this.karts.length, b = n > 1 ? (k.rank - 1) / (n - 1) : 0.4;
    const w = { banana: 2.6 - 2 * b, beer: 2.4 - 1.6 * b, boost: 1.6 + b, triple: 0.3 + 1.7 * b, star: b > 0.3 ? 1.5 * b : 0, magnet: k.rank > 1 ? 0.6 + b : 0, snail: k.rank > 1 ? 0.5 + 0.7 * b : 0, missile: k.rank > 1 ? 1.2 + b : 0, bomb: k.rank > 1 ? 1.4 + b * 0.6 : 0 };
    let r = this.rnd() * Object.values(w).reduce((a, c) => a + c);
    for (const [name, v] of Object.entries(w)) if ((r -= v) <= 0) return name;
    return 'boost';
  }

  // ----- Robots : ils visent une trajectoire et tournent le volant comme un joueur -----
  brain(k) {
    const B = BOT[k.bot ? k.level : 1], ahead = 13 + k.v * 0.35, bend = C.k(k.s + ahead), t = this.t;
    let aim = clamp(bend * 230, -6, 6) + k.lane * (Math.abs(bend) > 0.01 ? 0.3 : 1) + Math.sin(t * 0.7 + k.seed) * B.wob;
    if (!k.item && !k.roll) { let best = 1e9; C.boxes.forEach((o, i) => { const d = gap(o.s, k.s); if (d > 3 && d < 38 && this.boxes[i] <= t && Math.abs(o.x - k.x) < best) { best = Math.abs(o.x - k.x); aim = o.x; } }); }
    const block = [], see = (o, x) => { const d = gap(o.s, k.s); if (d > 1 && d < 34 && Math.abs(Math.sin(o.s * 7.3 + k.seed)) < B.see) block.push(x); };
    C.barrels.forEach((o, i) => { if (this.barrels[i] <= t) see(o, o.x); }); C.cows.forEach(o => see(o, C.cowX(o, t + gap(o.s, k.s) / Math.max(10, k.v)))); this.bananas.forEach(o => see(o, o.x)); this.beers.forEach(o => see(o, o.x)); this.herd.forEach(o => see(o, this.cowAt(o, t + 0.4).x)); C.slows.forEach(o => see(o, o.x)); C.slicks.forEach(o => see(o, o.x));
    for (const o of C.rocks) { const w = C.rockAt(o, t + 0.5); if (w) see(w, w.x); }
    for (const o of C.rolls) for (const n of [0, 1]) { const w = C.rollAt(o, t, n), d = w && gap(w.s, k.s); if (w && d > 1 && d < 58 && Math.abs(Math.sin(w.s * 0.01 + k.seed)) < B.see) block.push(w.x); }
    if (block.length) { const free = x => Math.min(...block.map(b => Math.abs(b - x))); if (free(aim) < 3.6) aim = [-8, -6, -4, -2, 0, 2, 4, 6, 8].sort((a, b) => Math.min(4.5, free(b)) - Math.min(4.5, free(a)) || Math.abs(a - aim) - Math.abs(b - aim))[0]; }
    aim = clamp(aim, -HALF + 1.5, HALF - 1.5);
    if (k.item && t > 0) { if (!k.useAt) k.useAt = t + B.wait[0] + this.rnd() * (B.wait[1] - B.wait[0]); else if (t > k.useAt) this.use(k); }
    return clamp((Math.atan2(aim - k.x, ahead) - k.psi) * 4 + C.k(k.s + 3) * k.v * 0.36, -1, 1);
  }

  step() {
    const t = (this.t += DT), live = this.karts;
    for (const k of live) this.keep(k);
    if (t < 0) return;
    const order = this.ranking(), lead = order.find(k => k.done === null)?.s ?? 0;
    order.forEach((k, i) => { k.rank = i + 1; });
    for (const f of this.fans) if (!f.trap && t >= f.at && this.endAt === null) this.deal(f);
    this.herd = this.herd.filter(o => !this.cowAt(o, t).gone);
    for (const k of live) {
      for (const c of ['boost', 'spin', 'safe', 'star', 'magnet', 'slow', 'slick']) if (k[c] > 0) k[c] = Math.max(0, k[c] - DT);
      if (k.roll > 0 && (k.roll -= DT) <= 0) { k.roll = 0; k.item = k.next; k.count = 3; this.say('item', k); }
      const auto = k.bot || k.away || k.done !== null, air = k.h > 0 || k.vh > 0, bend = C.k(k.s), off = !air && Math.abs(k.x) > HALF;
      // Vitesse
      let want = VMAX * k.vmax * (1 + clamp((lead - k.s) / 900, 0, 0.09));
      if (k.bot) want *= BOT[k.level].v * k.form;
      if (k.done !== null) want = VMAX * 0.6;
      if (k.boost) want *= 1.36; else if (off) want *= k.rough;
      if (k.star) want *= 1.22; if (k.slow) want *= 0.58;
      if (k.magnet) { // aspiré jusqu'au joueur de devant
        const f = live.filter(o => o !== k && o.done === null && o.s > k.s + 2).sort((a, b) => a.s - b.s)[0]; if (!f || f.s - k.s > 320) k.magnet = Math.min(k.magnet, 0.4); want *= 1.42; }
      if (k.slide) want *= 1.05 + 0.03 * k.charge; // déraper va plus vite que tourner sagement
      if (k.rub && !k.boost) want *= 0.86;
      if (k.spin) want = 13;
      if (!air) k.v = toward(k.v, want, (want > k.v ? (k.boost || k.magnet || k.star ? 42 : 13 + 14 * (1 - k.v / VMAX)) : k.spin ? 60 : 16) * DT);
      // Volant : progressif, avec une aide qui garde le kart dans le sens de la route
      const ask = k.spin ? 0 : auto ? this.brain(k) : k.dir;
      k.st = toward(k.st, ask, (ask === 0 || ask * k.st < 0 ? 13 : 8) * DT); // le volant répond tout de suite
      const grip = air ? 0.35 : k.slick ? 0.28 : 1, sdot = k.v * Math.cos(k.psi) / clamp(1 - bend * k.x, 0.6, 1.5);
      k.psi += (k.st * 1.25 * k.turn * grip * Math.min(1, k.v / 14) - (1 - 0.6) * bend * sdot * (air ? 0.4 : 1) - k.psi * (k.spin ? 6 : k.slick ? 0.5 : ask ? 1.25 : 3)) * DT;
      k.psi = clamp(k.psi, -0.62, 0.62);
      k.x += (k.v * Math.sin(k.psi) + k.push) * DT; k.push = toward(k.push, 0, 26 * DT);
      k.s += sdot * DT;
      // Murets : on glisse le long, on n'y reste jamais collé
      k.rub = false;
      if (Math.abs(k.x) > WALL - 1.6) {
        const side = Math.sign(k.x), blow = side * Math.sin(k.psi) * k.v + side * k.push; k.x = side * (WALL - 1.6);
        if (blow > 0) { if (blow > 7) { this.say('bump', k, { side }); k.v *= 1 - Math.min(0.25, blow / 90); } k.psi = Math.min(0, k.psi * side) * side - side * Math.min(0.1, blow * 0.008); k.push = 0; k.rub = true; }
      }
      // Saut
      if (air) { k.vh -= 25 * DT; k.h += k.vh * DT; if (k.h <= 0) { k.h = 0; k.vh = 0; this.say('land', k); if (!k.spin) k.boost = Math.max(k.boost, 0.45); } }
      // Arrivée
      if (k.done === null && k.s >= this.laps * L) { k.done = t; k.item = null; k.roll = 0; this.say('done', k); if (!k.bot) this.firstHuman ??= t; }
      if (k.done !== null) continue;
      // Virage bien tenu : le petit turbo se charge, il part quand on relâche
      // Le bouton « Dérape » lance la glisse n'importe où et la charge plus vite dans un vrai virage
      const turn = Math.sign(bend) === Math.sign(k.st) && Math.abs(bend) > 0.008, grab = k.grab && k.v > 18, held = !air && !off && !k.spin && Math.abs(k.st) > 0.4 && (turn || grab);
      if (held) { const was = k.charge; k.charge = Math.min(2, k.charge + DT / 1.15 * k.charge0 * (grab ? (turn ? 1.45 : 0.6) : 1)); for (const n of [1, 2]) if (was < n && k.charge >= n) this.say('ready', k, { n }); }
      else if (k.charge >= 1 && (Math.abs(k.st) < 0.4 || (k.was && !k.grab)) && !k.spin) { k.boost = Math.max(k.boost, k.charge >= 2 ? 1.6 : 0.9); k.charge = 0; this.say('mini', k); }
      else if (k.charge > 0) k.charge = k.spin || off ? 0 : Math.max(0, k.charge - DT * 0.7);
      // Dérapage : tenir le virage rapporte des points, encaissés quand on relâche. Toucher le mur ou sortir les fait perdre.
      k.was = k.grab; k.hold = held ? k.hold + DT : 0; k.slide = k.hold > 0.22;
      if (k.slide && turn) k.pts += DT * 13 * (1 + k.charge); else if (k.pts > 0) { if (k.rub || off || k.spin) { if (k.pts > 5) this.say("lost", k); } else if (k.pts >= 3) { const v = Math.round(k.pts); k.style += v; this.say('drift', k, { v }); } k.pts = 0; }
      const touch = (o, len, wide, x = o.x) => Math.abs(gap(o.s, k.s)) < len && Math.abs(x - k.x) < wide;
      C.boxes.forEach((o, i) => { if (this.boxes[i] <= t && k.h < 3 && touch(o, 2, 2.1)) { this.boxes[i] = t + 2.5; this.say('box', k, { i }); if (!k.item && !k.roll) { k.roll = 0.9; k.next = this.loot(k); } } });
      // Aspiration : rester une seconde dans la roue d'un autre donne un élan
      const tow = !air && !off && !k.spin && !k.boost && k.v > 25 && live.some(o => o !== k && o.done === null && Math.abs(o.x - k.x) < 2.3 && gap(o.s, k.s) > 3.5 && gap(o.s, k.s) < 17); k.tow = clamp((k.tow || 0) + (tow ? DT : -DT * 1.6), 0, 1.1); if (k.tow >= 1.1) { k.tow = 0; k.boost = 0.95; this.say('tow', k); }
      if (air) continue;
      if (C.pads.some(o => touch(o, 2.6, 3))) { if (k.boost < 0.6) this.say('boost', k); k.boost = Math.max(k.boost, 1); }
      if (C.slows.some(o => touch(o, 2.6, 2.6))) this.slow(k, 1.1);
      for (const o of this.herd) { const w = this.cowAt(o, t); if (w.down && touch(w, 2.4, 2.7)) this.hit(k, 'herd', o.by); }
      { const i = this.beers.findIndex(o => touch(o, 3, 3) && !(t < o.land) && !(o.by === k.i && t - o.t < 1.5)); if (i >= 0 && !k.star) { const o = this.beers.splice(i, 1)[0]; this.slow(k, 2.4, o.by); k.push += (this.rnd() - 0.5) * 14; } }
      if (C.ramps.some(o => touch(o, 1.6, 4.4))) { k.vh = 10.5; k.h = 1.2; k.v = Math.max(k.v, VMAX * 0.95); this.say('jump', k); continue; }
      C.barrels.forEach((o, i) => {
        if (this.barrels[i] > t || !touch(o, 1.9, 2.3)) return;
        this.barrels[i] = t + 7; this.say('crash', k, { i });
        if (!k.star && !k.boost && !k.safe) k.v *= 0.5;
      });
      if (C.slicks.some(o => touch(o, 5, 3)) && !k.star) { if (!k.slick) { this.say('slip', k); k.psi = clamp(k.psi * 1.5 + (k.st || this.rnd() - 0.5) * 0.12, -0.5, 0.5); } k.slick = 0.5; }
      for (const o of C.rolls) for (const n of [0, 1]) { const w = C.rollAt(o, t, n); if (w && touch(w, 2.5, 2.6)) this.hit(k, 'roll'); }
      for (const o of C.rocks) { const w = C.rockAt(o, t); if (w?.down && w.end < 0.5 && touch(w, 2.2, 2.4)) this.hit(k, 'rock'); }
      for (const o of C.cows) if (touch(o, 2.3, 2.5, C.cowX(o, t))) this.hit(k, 'cow');
      const b = this.bananas.findIndex(o => touch(o, 1.9, 1.9) && !(t < o.land) && !(o.by === k.i && t - o.t < 1));
      if (b >= 0) { const o = this.bananas[b]; if (this.hit(k, 'banana', o.by)) this.bananas.splice(b, 1); }
    }
    // Les karts se poussent en douceur
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const a = live[i], b = live[j], ds = gap(b.s, a.s), dx = b.x - a.x;
      if (Math.abs(ds) > 4.2 || Math.abs(dx) > 3.6 || Math.abs(a.h - b.h) > 2 || a.done !== null || b.done !== null) continue;
      if (a.star && !b.star) this.hit(b, 'star', a.i); else if (b.star && !a.star) this.hit(a, 'star', b.i);
      const m = a.mass + b.mass, side = dx >= 0 ? 1 : -1, f = 3.6 - Math.abs(dx);
      a.push -= side * f * 60 * DT * b.mass / m * 2; b.push += side * f * 60 * DT * a.mass / m * 2;
      a.push = clamp(a.push, -9, 9); b.push = clamp(b.push, -9, 9);
      const back = ds > 0 ? a : b, front = ds > 0 ? b : a; if (Math.abs(dx) < 1.8 && back.v > front.v) { const dv = (back.v - front.v) * 0.12; back.v -= dv; front.v += dv * 0.7; }
    }
    this.missiles = this.missiles.filter(m => {
      m.ps = m.s; m.px = m.x; m.s += 66 * DT;
      const foe = live[m.foe]; if (foe && foe.done === null && Math.abs(gap(foe.s, m.s)) < 70) m.x = toward(m.x, foe.x, 17 * DT); else m.x = toward(m.x, clamp(m.x, -7, 7), 10 * DT);
      const peel = this.bananas.findIndex(o => o.by !== m.by && Math.abs(gap(o.s, m.s)) < 2 && Math.abs(o.x - m.x) < 2.2); if (peel >= 0) { this.bananas.splice(peel, 1); this.say('boom', null, { s: m.s, x: m.x }); return false; } // une banane arrête un missile
      const got = live.find(k => k.i !== m.by && k.done === null && Math.abs(gap(k.s, m.s)) < 2.6 && Math.abs(k.x - m.x) < 2.2 && k.h < 3);
      if (got && this.hit(got, 'missile', m.by)) { this.say('boom', null, { s: m.s, x: m.x }); return false; }
      return t - m.t < 6;
    });
    this.bombs = this.bombs.filter(b => {
      const u = (t - b.t) / 1; b.s = b.from + (b.to - b.from) * u; b.x = b.fromX + (b.toX - b.fromX) * u; b.h = 1 + 40 * u * (1 - u);
      if (u < 1) return true;
      this.say('boom', null, { s: b.to, x: b.toX, big: true });
      for (const k of live) if (k.i !== b.by && Math.abs(gap(k.s, b.to)) < 7.5 && Math.abs(k.x - b.toX) < 5.5) this.hit(k, 'bomb', b.by);
      return false;
    });
    // Fin : tous les humains sont arrivés, ou 30 s après le premier d'entre eux
    const humans = live.filter(k => !k.bot);
    if (this.endAt === null && ((humans.length ? humans : live).every(k => k.done !== null) || t > LIMIT || (this.firstHuman !== null && t - this.firstHuman > AFTER_FIRST))) this.endAt = t + 3.5;
    if (this.endAt !== null && t >= this.endAt) this.over = true;
  }
  lap(k) { return clamp(Math.floor(k.s / L) + 1, 1, this.laps); }
  // Ce que montre la manette
  dash(k) { return { rank: k.rank, of: this.karts.length, item: k.item, n: k.item === 'triple' ? k.count : 0, slow: k.slow > 0, star: k.star > 0, roll: k.roll > 0, spin: k.spin > 0, by: k.spin > 0 || k.slow > 0 ? k.by?.name ?? k.by : null, boost: k.boost > 0, slide: k.slide ? 1 + Math.floor(k.charge) : 0, aim: this.missiles.some(m => m.foe === k.i), done: k.done !== null, go: this.t >= 0 }; }
  // Ce que voit un spectateur : son piège, l'attente, les pilotes à l'abri, ses touches
  fanDash(f) { const t = this.t; return { fan: true, go: t >= 0, trap: f.trap, wait: f.trap ? 0 : Math.max(0, Math.ceil(f.at - Math.max(0, t))), rest: Math.ceil(this.rest), hits: f.hits, safe: this.karts.filter(k => k.spared > t).map(k => k.i), out: this.karts.filter(k => k.done !== null).map(k => k.i), order: this.ranking().map(k => k.i), end: this.endAt !== null }; }
  fanHits() { return this.fans.filter(f => f.hits).map(f => [f.id, f.hits]); }
  results() {
    const time = v => { const d = Math.round(v * 10); return `${Math.floor(d / 600)}:${String(Math.floor(d / 10) % 60).padStart(2, '0')},${d % 10}`; };
    return this.ranking().map((k, i) => ({ id: k.id, place: i, bonus: Math.min(400, k.style), label: k.done !== null ? time(k.done) : `tour ${this.lap(k)}` }));
  }
}
// « charge » sert de jauge : on garde la vitesse de charge du véhicule à part.
const make = (racers, o) => { circuit(o?.map === 1 ? 1 : 0); L = C.L; const r = new Race(racers, o); r.karts.forEach(k => { k.charge0 = PERKS[mod(racers[k.i].look?.ride | 0, PERKS.length)].charge; k.charge = 0; }); return r; };
root.KartRace = { make, DT, INTRO, VMAX, FALL, gap };
})(typeof module === 'object' ? module.exports : window);
