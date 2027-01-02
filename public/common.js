// Outils partagés entre l'écran TV et les téléphones.
const $ = s => document.querySelector(s);
if (SOIR) document.body?.classList.add('soir');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = n => Number(n).toLocaleString('fr-FR');
const amount = (n, unit) => (unit ? `${nf(n)} ${unit}` : String(n)); // sans unité = une année
const secs = ms => (ms / 1000).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' s';
const LETTERS = ['A', 'B', 'C', 'D'];
const RULES = {
  quiz: [mots('Culture générale', 'Quiz'), 'Réponds juste, et vite.'],
  estimate: [mots('Au plus proche', 'Estimation'), 'Le plus proche gagne.'],
  vote: ['Vote', mots('Vote pour quelqu’un.', 'Vote pour quelqu’un. Le plus voté boit.')],
  never: ['Je n’ai jamais', 'Si tu l’as déjà fait, tu bois. Sinon, savoure.'],
  split: ['Tu préfères ? 50/50', 'Écris la fin de la question avec deux choix. Tout le monde vote : plus c’est serré, plus tu gagnes. À nombre impair, une voix d’écart compte comme une égalité.'],
  dilemma: ['Choisis ton camp', mots('Chacun choisit son camp.', 'La majorité est tranquille, la minorité boit.')],
  kart: ['Karts 3D', 'Tout se passe sur la TV. Gauche et droite pour tourner. Tiens « Dérape » dans les virages : le turbo se charge et part quand tu relâches. L’objet se lance devant, ou derrière toi.'],
  dino: ['Dino', 'Touche l’écran pour sauter. Reste appuyé pour sauter plus haut.'],
  fruit: ['Fruits tranchés', 'Glisse ton doigt sur les fruits. Trois bombes et c’est fini.'],
  rocket: ['Fusée', 'Touche l’écran pour monter et passe entre les obstacles.'],
  stack: ['La tour', 'Touche l’écran pour poser chaque bloc bien au-dessus du précédent.'],
  mole: ['Tape-taupe', 'Tape les taupes. Surtout pas les chats !'],
  count: ['Combien d’entre nous ?', 'Réponds en secret, puis devine le total. Personne ne saura qui a dit quoi.'],
  bluff: mots(['Le vrai sens du mot', 'Invente une fausse définition crédible, puis trouve la vraie parmi les mensonges.'], ['Bluff', 'Invente une fausse réponse crédible, puis trouve la vraie parmi les mensonges.']),
  author: ['Qui l’a écrit ?', 'Chacun répond anonymement. À toi de démasquer les auteurs.'],
  spy: ['L’imposteur', 'Vous avez tous le même mot, sauf une personne qui ne le sait pas. Décrivez-le sans trop en dire.'],
  dare: ['Vérité ou action', 'Une personne sur la sellette. Le joker est toujours permis.'],
  seven: ['7 secondes', 'Trois réponses à voix haute en sept secondes. Le groupe juge.'],
  curse: ['Règle maudite', 'Elle s’applique pendant les trois prochaines épreuves.'],
  draw: ['Dessine, on devine', 'Un joueur dessine sur son téléphone. Les autres écrivent la réponse, le plus vite possible.'],
  punch: [mots('Finis la phrase', 'Punchline'), 'Écrivez la fin de la phrase. Les réponses s’affrontent, le groupe vote.'],
  mime: ['Mime et imitations', '50 secondes pour faire deviner un maximum de mots, sans parler.'],
  bomb: ['Patate chaude', 'Touche les cinq cibles, puis refile la bombe à quelqu’un. Elle explose sans prévenir.'],
  snake: ['Serpent', 'Glisse le doigt pour tourner. Ne touche ni les bords ni ta queue.'],
  brick: ['Casse-briques', 'Glisse pour déplacer la raquette. Trois balles, pas une de plus.'],
  catch: mots(['Attrape-sirops', 'Attrape les sirops et les jus. L’eau te fait perdre des points.'], ['Attrape-bières', 'Attrape les bières et les cocktails. L’eau te fait perdre des points.']),
  drunk: [mots('Funambule', 'Marche droit'), 'Il penche à gauche ? Touche à droite. Et inversement.'],
  jump: ['Saute-nuages', 'Glisse pour te diriger et grimpe le plus haut possible.'],
  hoops: ['Basket', 'Glisse vers le haut pour viser. Relâche pour tirer.'],
  sumo: ['Sumo', 'Charge les autres hors du ring, qui rétrécit. Plus on prend de coups, plus on vole loin !', 'Charger'],
  light: ['Feu rouge, feu vert', 'Vert : avance. Orange : lâche le joystick pour freiner. Rouge : si tu bouges encore, tu perds une vie. Le bouton sprinte, mais on freine plus tard.', 'Sprint'],
  tron: ['Tron', 'Ne touche aucune traînée. Enferme les autres. Trois manches. Le bouton accélère.', 'Turbo'],
  heli: ['Combat aérien', 'Vise avec le joystick, tiens le bouton pour tirer. Huit touches et c’est la chute.', 'Tirer'],
  hill: ['Roi de la colline', 'Reste seul dans la zone dorée. Elle se déplace et rétrécit. Le bouton charge.', 'Charger'],
  zombie: ['Nuit des squelettes', 'Tiens le bouton pour tirer. Douze balles, puis ça recharge. Trois cœurs.', 'Tirer'],
  derby: ['Destruction derby', 'Fonce dans les flancs des autres : chaque dégât compte. Épave ? Tu reviens. Le bouton : nitro.', 'Nitro'],
  jass: ['Jass', 'Le chibre à quatre, deux contre deux. Tes cartes sont sur ton téléphone. Le sept de carreau choisit l’atout.'],
  fall: ['Course folle', 'Suis les flèches sur les trois couloirs, jusqu’au damier. Le bouton saute. Une chute te ramène juste avant le trou.', 'Sauter'],
  ice: ['Sol fragile', 'Chaque case tombe après ton passage. Trois étages, puis le vide. Le bouton saute.', 'Sauter'],
  lava: ['Le sol est en lave', 'Quand ta plateforme tremble, saute sur une autre. Trois vies.', 'Sauter'],
  foot: ['Foot turbo', 'Bleus contre Rouges, premier à cinq buts. Le bouton : turbo.', 'Turbo'],
  snakes: ['Snake royale', 'Mange pour grandir. Celui dont la tête touche un autre corps explose. Le bouton accélère.', 'Turbo'],
  archer: ['Guerre des archers', 'Tiens le bouton pour bander l’arc, vise, relâche. Cinq vies.', 'Tenir, viser, lâcher'],
  duel: ['Duel', ''],
  reflex: ['Réflexe', 'Appuie dès que ça passe au vert. Pas avant !'],
  tap: ['Course de pouces', 'Tapote le plus vite possible pendant 10 secondes.'],
  chrono: ['Chrono aveugle', 'Appuie pile au bon moment. Le compteur va disparaître.'],
};

// Les boutons de la manette, du plus gros au plus petit : [icône, mot court]
const PADS = {
  sumo: [['💥', 'Charge'], ['💨', 'Esquive']], light: [['⚡', 'Sprint'], ['✋', 'Pousse']], tron: [['⚡', 'Turbo'], ['🦘', 'Saut']], heli: [['🎯', 'Tir'], ['💨', 'Esquive'], ['🚀', 'Fusée']], hill: [['💥', 'Charge'], ['💨', 'Esquive']],
  zombie: [['🏹', 'Tir'], ['🤸', 'Roulade'], ['🔄', 'Recharge']], derby: [['🔥', 'Nitro'], ['🌀', 'Frein à main']], fall: [['⬆️', 'Saut'], ['💨', 'Plongeon']], ice: [['⬆️', 'Saut'], ['✋', 'Pousse']], lava: [['⬆️', 'Saut'], ['✋', 'Pousse']],
  foot: [['🔥', 'Turbo'], ['⚽', 'Tir'], ['🌀', 'Frein à main']], snakes: [['⚡', 'Turbo'], ['🛡️', 'Bouclier']], archer: [['🏹', 'Viser'], ['🤸', 'Roulade']],
};
for (const [k, t] of Object.entries({ sumo: 'Esquive : un bond à l’abri des charges.', light: 'Pousse : fais bouger les autres au rouge.', tron: 'Saut : passe par-dessus une traînée.', heli: 'Esquive, et une fusée qui suit sa cible.', hill: 'Esquive : un bond à l’abri des charges.', zombie: 'Roulade pour t’échapper, recharge quand tu veux.', derby: 'Frein à main : demi-tour sur place.', fall: 'Plongeon : un élan vers l’avant.', ice: 'Pousse : fais tomber les autres.', lava: 'Pousse : fais tomber les autres.', foot: 'Tir : frappe fort près du ballon.', snakes: 'Bouclier : une seconde à l’abri, contre trois anneaux.', archer: 'Roulade : évite les flèches.' })) RULES[k][1] += ' ' + t;
const PLAYER_COLORS = ['#ff5a4f', '#45a6ff', '#ffcf3a', '#57d06a', '#b07bff', '#ff9a3c', '#2fd0c0', '#ff86b8', '#c2e04a', '#e2e6ec'];

// Unité affichée pour les jeux à score : [singulier, pluriel]
const UNITS = { snake: ['point', 'points'], brick: ['brique', 'briques'], catch: ['point', 'points'], drunk: ['seconde', 'secondes'], jump: ['étage', 'étages'], hoops: ['point', 'points'], dino: ['m', 'm'], fruit: ['point', 'points'], rocket: ['porte', 'portes'], stack: ['étage', 'étages'], mole: ['taupe', 'taupes'] };
const scoreText = (type, n) => `${nf(n)} ${UNITS[type][n > 1 ? 1 : 0]}`;

const DUEL = {
  rps: ['Pierre-feuille-ciseaux', 'Deux manches gagnantes.'],
  tug: ['Tir à la corde', 'Tapotez le plus vite possible pour faire tomber l’autre.'],
  draw: ['Duel de cow-boys', 'Dégainez au signal. Trop tôt, et c’est perdu.'],
  penalty: ['Tirs au but', 'Chacun tire et garde à tour de rôle.'],
  pong: ['Pong', 'Premier à trois points.'],
};
const FX = mots({ abricotine: ['🍑', 'Jus d’abricot : turbo !'], williamine: ['🍐', 'Jus de poire : tu es costaud !'], pompette: ['🌀', 'Tournis : ça tangue !'] }, { abricotine: ['🍑', 'Abricotine : turbo !'], williamine: ['🍐', 'Williamine : tu es costaud !'], pompette: ['🥂', 'Pompette : ça tangue !'] });
const ITEMS = { ...mots({ boost: ['🍑', 'Jus d’abricot'], triple: ['🍐', 'Jus de poire'], star: ['🌼', 'Edelweiss'] }, { boost: ['🍑', 'Abricotine'], triple: ['🍐', 'Williamine'], star: ['🌿', 'Génépi'] }), magnet: ['🧀', 'Fil de raclette'], bomb: mots(['🍅', 'Tomate'], ['🥂', 'Verre de fendant']), missile: mots(['🌰', 'Châtaigne'], ['🍾', 'Bouchon']), banana: ['🍌', 'Banane'], beer: mots(['🍓', 'Flaque de sirop'], ['🍺', 'Flaque de bière']), snail: ['🥤', 'Menthe à l’eau'] };
const HANDS = ['✊', '✋', '✌️'], SIDES = ['Gauche', 'Centre', 'Droite'];

const CREWS = ['Bleus', 'Rouges'], crewOf = p => (p?.team === 0 || p?.team === 1 ? `crew${p.team}` : '');
const seriesText = s => (s ? `Manche ${s.n}${s.wins.length ? ` · ${s.wins.slice(0, 5).map(w => `${esc(w.name)} ${w.n}`).join(' · ')}` : ''}` : '');
const sipText = n => `${n} gorgée${n > 1 ? 's' : ''}`;

const store = {
  // Les deux versions ne partagent que le personnage, le volume et l'ambiance : ni scores, ni réglages, ni partie en cours
  nom: k => (SOIR || ['profile', 'volume', 'arcadeMix'].includes(k) ? k : `gc.${k}`),
  get(k) { try { return JSON.parse(localStorage.getItem(this.nom(k))); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(this.nom(k), JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(this.nom(k)); } catch {} },
};

// Connexion qui se rétablit toute seule (téléphone verrouillé, Wi-Fi coupé, serveur redémarré).
function connect(onOpen, onMessage) {
  let ws, stopped = false, last = Date.now(), pinged = 0;
  const open = () => {
    if (stopped) return;
    ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
    ws.onopen = () => { last = Date.now(); $('#offline').hidden = true; onOpen(); };
    ws.onmessage = e => { last = Date.now(); const m = JSON.parse(e.data); if (m.t !== 'pong') onMessage(m); else if (pinged) { const r = performance.now() - pinged; pinged = 0; api.rtt = api.rtt * 0.7 + Math.min(500, r) * 0.3; } };
    ws.onclose = () => { if (!stopped) { $('#offline').hidden = false; setTimeout(open, 1500); } };
  };
  const api = {
    rtt: 60, // aller-retour vers le serveur, en ms
    ping: () => { pinged = performance.now(); api.send({ t: 'ping' }); },
    send: m => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); },
    stop: () => { stopped = true; ws?.close(); },
  };
  // Ce signal régulier évite aussi que l'hébergeur gratuit mette le jeu en veille.
  setInterval(() => { api.send({ t: 'ping' }); if (Date.now() - last > 35e3) ws?.close(); }, 12e3);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) api.send({ t: 'ping' }); });
  open();
  return api;
}

async function keepAwake() {
  try { await navigator.wakeLock?.request('screen'); } catch {}
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) keepAwake(); });

function confetti(duration = 4000) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas');
  c.className = 'confetti';
  document.body.append(c);
  const g = c.getContext('2d');
  c.width = innerWidth; c.height = innerHeight;
  const colors = ['#dcaa56', '#cf7a68', '#92b088', '#90b6c5', '#f1efe8'];
  const bits = Array.from({ length: 160 }, () => ({
    x: Math.random() * c.width, y: -Math.random() * c.height, s: 5 + Math.random() * 9, v: 2 + Math.random() * 4,
    a: Math.random() * 6, w: Math.random() * 0.2 - 0.1, k: colors[Math.floor(Math.random() * colors.length)],
  }));
  const end = performance.now() + duration;
  (function frame(t) {
    g.clearRect(0, 0, c.width, c.height);
    for (const b of bits) {
      b.y += b.v; b.x += Math.sin(b.a); b.a += b.w;
      if (b.y > c.height && t < end) b.y = -20;
      g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.fillStyle = b.k; g.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); g.restore();
    }
    if (t < end + 2500) requestAnimationFrame(frame); else c.remove();
  })(performance.now());
}

const face = look => avatarSVG(look, 'head');
const body = look => avatarSVG(look, 'body');
// Le gobelet en étain, retourné, le même sur la TV et sur les téléphones. « up » : le même à l'endroit, visible seulement avant qu'on le retourne.
const CUP = (() => {
  const metal = (id, l) => `<linearGradient id="${id}">${l.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`, ring = (y, r, w = 1.1) => `<path d="M${60 - r} ${y}A${r} ${r / 5} 0 0 0 ${60 + r} ${y}" fill="none" stroke="#1d1e22" stroke-opacity=".6" stroke-width="${w}"/><path d="M${60 - r} ${y + w}A${r} ${r / 5} 0 0 0 ${60 + r} ${y + w}" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="${w * 0.7}"/>`;
  return `<svg viewBox="0 0 120 130"><defs>${metal('cupA', [[0, '#232428'], [0.07, '#5b5f66'], [0.2, '#b9bec4'], [0.27, '#f6f7f8'], [0.35, '#c4c8cd'], [0.52, '#7f848b'], [0.7, '#5a5d64'], [0.86, '#36383d'], [0.95, '#77706a'], [1, '#2a2829']])}${metal('cupB', [[0, '#5d6167'], [0.3, '#e3e6e9'], [0.55, '#a6abb1'], [1, '#55585e']])}${metal('cupC', [[0, '#0e0e11'], [0.5, '#34363b'], [0.85, '#8b9097'], [1, '#4b4e54']])}
    <linearGradient id="cupD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".05"/><stop offset=".6" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#2e1404" stop-opacity=".62"/></linearGradient>
    <radialGradient id="cupE" cx=".4" cy=".35" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></radialGradient><pattern id="cupF" width="9" height="8" patternUnits="userSpaceOnUse"><ellipse cx="4.5" cy="4" rx="4.7" ry="4.2" fill="url(#cupE)"/></pattern></defs>
    <g class="down"><path d="M24 14Q21 66 11 107L9 113A51 10.5 0 0 0 111 113L109 107Q99 66 96 14Z" fill="url(#cupA)"/><path d="M23 30Q20 62 14 92A46 9 0 0 0 106 92Q100 62 97 30A37 7.4 0 0 1 23 30Z" fill="url(#cupF)"/><path d="M24 14Q21 66 11 107L9 113A51 10.5 0 0 0 111 113L109 107Q99 66 96 14Z" fill="url(#cupD)"/>
      ${ring(27, 37)}${ring(31, 37.4)}${ring(92, 46)}${ring(96, 47)}<path d="M10 109.5A50 10 0 0 0 110 109.5L111 113.5A51 10.5 0 0 1 9 113.5Z" fill="url(#cupB)"/><path d="M9 114A51 10.5 0 0 0 111 114" fill="none" stroke="#17120f" stroke-width="1.4"/>
      <ellipse cx="60" cy="14" rx="36" ry="8" fill="url(#cupB)"/><ellipse cx="60" cy="14.6" rx="30.5" ry="6.2" fill="url(#cupC)" opacity=".75"/><ellipse cx="60" cy="15.6" rx="28.5" ry="5.1" fill="url(#cupB)" opacity=".8"/></g>
    <g class="up" opacity="0" transform="rotate(180 60 65)"><path d="M9 17L11 23Q21 64 24 116A36 8 0 0 0 96 116Q99 64 109 23L111 17Z" fill="url(#cupA)"/><path d="M14 38A46 9 0 0 0 106 38Q100 68 97 100A37 7.4 0 0 1 23 100Q20 68 14 38Z" fill="url(#cupF)"/><path d="M9 17L11 23Q21 64 24 116A36 8 0 0 0 96 116Q99 64 109 23L111 17Z" fill="url(#cupD)"/>${ring(34, 46)}${ring(38, 45)}${ring(99, 37.4)}${ring(103, 37)}
      <ellipse cx="60" cy="17" rx="51" ry="10.5" fill="url(#cupB)"/><ellipse cx="60" cy="17.4" rx="47" ry="8.8" fill="url(#cupC)"/></g></svg>`;
})();

// ---------- Danses et bêtises du salon ----------
// hit : délai avant que le voisin prenne le coup ; prop : ce qui apparaît à côté du personnage
const EMOTES = [
  { id: 'floss', name: 'Floss', icon: '🕺', notes: [523, 659, 523, 784] }, { id: 'dab', name: 'Dab', icon: '😎', notes: [392, 784] },
  { id: 'robot', name: 'Robot', icon: '🤖', notes: [220, 330, 220, 440] }, { id: 'salto', name: 'Salto', icon: '🤸', notes: [440, 660, 880] },
  { id: 'toupie', name: 'Toupie', icon: '🌀', notes: [330, 392, 494, 587, 698] }, { id: 'moonwalk', name: 'Moonwalk', icon: '🌙', notes: [294, 349, 294, 440] },
  { id: 'pied', name: 'Coup de pied', icon: '🦵', notes: [247], hit: 480 }, { id: 'poireau', name: 'Coup de légume', icon: '🥕', notes: [262], hit: 560, prop: '🥕' },
  { id: 'sante', ...mots({ name: 'Bravo', icon: '👏', prop: '👏' }, { name: 'Santé', icon: '🍻', prop: '🍺' }), notes: [659, 784, 988] }, { id: 'inerte', name: mots('Dodo', 'Inerte'), icon: '💤', notes: [440, 330, 220, 147], prop: '💤' },
];
function playEmote(el, id, side = 1, [x, y] = [0, 0]) {
  if (!el) return; clearTimeout(el.emote); el.querySelectorAll('.prop').forEach(p => p.remove()); el.className = el.className.replace(/ ?\bem(-\w+)?\b/g, ''); void el.offsetWidth;
  el.classList.add('em', `em-${id}`); el.style.setProperty('--side', side); el.style.setProperty('--dx', `${x}px`); el.style.setProperty('--dy', `${y}px`);
  const prop = id === 'aie' ? '💥' : EMOTES.find(e => e.id === id)?.prop; if (prop) { const p = document.createElement('i'); p.className = 'prop'; p.textContent = prop; el.append(p); }
  el.emote = setTimeout(() => { el.className = el.className.replace(/ ?\bem(-\w+)?\b/g, ''); el.querySelectorAll('.prop').forEach(p => p.remove()); }, id === 'aie' ? 1100 : id === 'inerte' ? 3600 : 2500);
}

// ---------- Où ça se joue, et sur quelle map ----------
const ARENA_ORDER = ['kart', 'sumo', 'light', 'tron', 'heli', 'hill', 'zombie', 'derby', 'fall', 'ice', 'lava', 'foot', 'snakes', 'archer']; // ordre des images dans maps.webp
const PLACES = { tv: ['📺', 'Joue sur la TV'], tel: ['📱', 'Joue sur ton téléphone'], reel: ['🗣️', 'Joue en vrai, devant tout le monde'] };
const placeOf = r => (ARENA_ORDER.includes(r.type) || r.game === 'pong' ? 'tv' : ['dare', 'seven', 'curse', 'mime', 'spy'].includes(r.type) ? 'reel' : 'tel');
const placeTag = r => { const p = placeOf(r); return `<p class="where sur-${p}"><i>${PLACES[p][0]}</i>${PLACES[p][1]}</p>`; };
const mapPic = (game, map) => `<span class="mappic" style="background-position:${map * 100}% ${ARENA_ORDER.indexOf(game) / (ARENA_ORDER.length - 1) * 100}%"></span>`;
const mapName = (catalog, r) => catalog?.minis.find(m => m.id === r.type)?.maps?.[r.map || 0]?.[0] || '';
const spotTag = id => { const p = placeOf({ type: id, game: id }); return `<em class="on-${p}">${PLACES[p][0]} ${{ tv: 'TV', tel: 'Téléphone', reel: 'En vrai' }[p]}</em>`; };

// L'image de chaque jeu dans les menus : la première map pour ceux de la TV, jeux.webp pour les autres (3 colonnes)
const PICS = ['dino', 'fruit', 'rocket', 'stack', 'mole', 'snake', 'brick', 'catch', 'drunk', 'jump', 'hoops', 'reflex', 'tap', 'bomb', 'chrono', 'rps', 'tug', 'draw', 'penalty', 'pong', 'jass'];
const gamePic = id => { const i = PICS.indexOf(id); return ARENA_ORDER.includes(id) ? mapPic(id, 0) : i < 0 ? '' : `<span class="mappic jeu" style="background-position:${i % 3 * 50}% ${Math.floor(i / 3) / 6 * 100}%"></span>`; };
const gameCard = (g, extra = '') => `<span class="vue">${gamePic(g.id)}${spotTag(g.id)}${extra}</span><i>${g.icon}</i><b>${esc(g.name)}</b><small>${esc(g.desc)}</small>`;

// Les cinq dernières secondes avant le départ, en grand
function countIn(ms, each) {
  const end = performance.now() + ms; let was = 0; clearInterval(clock); if (!ms) return;
  const tick = () => { const el = $('#left'), n = Math.ceil((end - performance.now()) / 1000); if (!el) return clearInterval(clock); if (n === was) return; was = n; el.textContent = n > 0 && n <= 5 ? n : ''; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); if (n > 0 && n <= 5) each(n); };
  clock = setInterval(tick, 100); tick();
}

// ---------- Jeu libre ----------
function mountQuick(el, o) {
  const q = { bots: 3, level: 1, depart: 1500, weis: true, ...(store.get('quick') || {}) }, alone = o.humans < 2, scroll = el.dataset.at || el.querySelector('.setup-body')?.scrollTop || 0, play = (g, map) => o.onPlay({ t: 'quick', game: g, map, bots: q.bots, level: q.level, goal: q.depart, weis: q.weis });
  const chosen = o.catalog.minis.find(m => m.maps && m.id === el.dataset.pick);
  if (chosen) { // le jeu est choisi : reste la map
    el.innerHTML = `<div class="setup-head"><h2>${esc(chosen.name)}</h2><button type="button" class="ghost" data-act="back">Retour</button></div><div class="setup-body"><section><h3>Choisis la map</h3><div class="mapcards">${chosen.maps.map(([n, d], i) => `<button type="button" data-map="${i}">${mapPic(chosen.id, i)}<b>${esc(n)}</b><small>${esc(d)}</small></button>`).join('')}</div><button type="button" class="ghost" data-map="-1">🎲 Au hasard</button></section></div>`;
    el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.map) { const g = chosen.id; delete el.dataset.pick; delete el.dataset.at; return play(g, +b.dataset.map); } if (b.dataset.act) { delete el.dataset.pick; mountQuick(el, o); delete el.dataset.at; } };
    return;
  }
  const grid = list => `<div class="cards">${list.map(g => (gamePic(g.id) ? `<button type="button" class="card go pic" data-g="${g.id}">${gameCard(g)}</button>` : `<button type="button" class="card go" data-g="${g.id}"><i>${g.icon}</i><b>${esc(g.name)}</b><small>${esc(g.desc)}</small></button>`)).join('')}</div>`;
  const robots = `<section><h3>Combien de robots ?</h3><div class="step-in"><button type="button" data-n="-1" aria-label="Moins" ${q.bots <= 1 ? 'disabled' : ''}>−</button><output>${q.bots}</output><button type="button" data-n="1" aria-label="Plus" ${q.bots >= 9 ? 'disabled' : ''}>+</button></div></section>
    <section><h3>Leur niveau</h3><div class="seg">${['Facile', 'Moyen', 'Fort'].map((n, i) => `<button type="button" data-l="${i}" aria-pressed="${q.level === i}"><b>${n}</b></button>`).join('')}</div></section>`;
  el.innerHTML = `<div class="setup-head"><h2>Jeu libre</h2><button type="button" class="ghost" data-act="close">Fermer</button></div>
    <div class="setup-body">${o.humans ? alone ? `<div class="solo">${robots}</div>` : `<p class="hint">Vous êtes ${o.humans} : vous jouez entre vous, sans robots.</p>` : '<p class="hint">Rejoins d’abord la partie avec ton téléphone.</p>'}
      ${o.humans > 1 ? `<section><h3>À vous de créer</h3>${grid(o.catalog.cats.filter(c => c.make).map(c => ({ ...c, id: c.id === 'split' ? 'cat/split' : c.id, desc: { split: 'Vise le vote le plus serré, à partir de 3', dessin: 'Dessine sur ton téléphone', punch: 'À partir de 3 joueurs', mime: 'Fais deviner sans parler' }[c.id] })))}</section>` : ''}
      <section class="cartes"><h3>Jeu de cartes</h3><div class="seg">${[[0, 'Une donne', '3 minutes'], [500, '500 points', '15 minutes'], [1000, '1000 points', '30 minutes'], [1500, '1500 points', '45 minutes']].map(([v, n, d]) => `<button type="button" data-goal="${v}" aria-pressed="${q.depart === v}"><b>${n}</b><small>${d}</small></button>`).join('')}</div><div class="seg">${[[1, 'Avec annonces'], [0, 'Sans annonces']].map(([v, n]) => `<button type="button" data-weis="${v}" aria-pressed="${+q.weis === v}"><b>${n}</b></button>`).join('')}</div>${grid(o.catalog.minis.filter(m => m.cards))}${o.humans > 0 && o.humans < 4 ? `<p class="hint">${o.humans === 3 ? 'Un robot prend la chaise vide.' : 'Des robots prennent les chaises vides.'}</p>` : ''}</section>
      <section><h3>Tous ensemble sur la TV</h3>${grid(o.catalog.minis.filter(m => m.maps))}</section>
      <section><h3>Chacun sur son téléphone</h3>${grid(o.catalog.minis.filter(m => !m.maps && !m.cards))}</section>
      ${!alone ? `<section><h3>Questions à la carte · une série</h3>${grid(o.catalog.cats.filter(c => !c.make).map(c => ({ ...c, id: 'cat/' + c.id, desc: c.count + ' cartes' })))}</section>
      ${SOIR ? `<section><h3>Caliente · niveau fixe</h3>${grid(SPICY.slice(1).map(([name,desc],i) => ({id:'hot'+(i+1),name,desc,icon:['🌶️','🔥','😈','🍑'][i]})))}</section>` : ''}` : ''}
      <section><h3>Duels</h3>${alone ? '<p class="hint">Tu affrontes un robot. Les autres parient.</p>' : ''}${grid(o.catalog.duels)}</section></div>`;
  el.querySelector('.setup-body').scrollTop = scroll;
  if (!o.humans) el.querySelectorAll('.go').forEach(b => { b.disabled = true; });
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.act) return o.onClose();
    if (/^hot[1-4]$/.test(d.g) && !adults()) return;
    if (d.g) { if (!o.catalog.minis.find(m => m.id === d.g)?.maps) return play(d.g); el.dataset.pick = d.g; el.dataset.at = el.querySelector('.setup-body').scrollTop; return mountQuick(el, o); }
    if (d.n) q.bots = Math.min(9, Math.max(1, q.bots + +d.n)); else if (d.l) q.level = +d.l; else if (d.goal) q.depart = +d.goal; else if (d.weis) q.weis = d.weis === '1'; else return;
    store.set('quick', q); mountQuick(el, o);
  };
}

// ---------- Menu du meneur (identique sur la TV et sur son téléphone) ----------
// Demandé une seule fois par appareil
const adults = () => !!store.get('majeurs') || (confirm('Questions sur le sexe et les relations : tous les joueurs sont-ils majeurs et d’accord ?') && (store.set('majeurs', true), true));
const SPICY = [['Aucun', 'Sans paquet caliente'], ['Coquin', 'Flirt et relations'], ['Chaud', 'Vie intime'], ['Très cru', 'Sans filtre'], ['CUCU', 'La sélection du patron']];
function mountSetup(el, o) {
  const s = o.settings, on = (list, id) => list.includes(id), scroll = el.querySelector('.setup-body')?.scrollTop || 0;
  const fav = s.favorites || [], star = id => `<u class="star ${fav.includes(id) ? 'on' : ''}" data-star="${id}" title="Passe à coup sûr">★</u>`;
  const seg = (key, opts) => `<div class="seg" data-key="${key}">${opts.map(([v, n, d]) => `<button type="button" data-v='${JSON.stringify(v)}' aria-pressed="${s[key] === v}"><b>${n}</b>${d ? `<small>${d}</small>` : ''}</button>`).join('')}</div>`;
  const grid = (key, items) => `<div class="cards" data-list="${key}">${items.map(i => `<button type="button" class="card ${key === 'cats' ? '' : 'pic'}" data-id="${i.id}" aria-pressed="${on(s[key], i.id)}">${key === 'cats' ? `<i>${i.icon}</i><b>${esc(i.name)}</b><small>${i.count} questions</small>` : gameCard(i, on(s[key], i.id) ? star(i.id) : '')}</button>`).join('')}</div>`;
  const head = (t, key, items) => `<header><h3>${t}</h3><button type="button" class="link" data-all="${key}" data-ids="${items.map(i => i.id).join()}">${items.every(i => on(s[key], i.id)) ? 'Tout retirer' : 'Tout choisir'}</button></header>`;
  el.innerHTML = `<div class="setup-head"><h2>Tournoi</h2><button type="button" class="ghost" data-act="close">Fermer</button></div>
    <div class="setup-body">
      <section><h3>${mots('Soirée toute prête', 'Tout prêt pour le réveillon')}</h3><div class="seg">${[[36, 'La grande tournée', '36 épreuves, environ 1 heure'], [12, 'La prolongation', '12 épreuves, environ 20 minutes']].map(([n, t, d]) => `<button type="button" data-night="${n}" aria-pressed="${s.count === n && !!s.progressive && s.auto}"><b>${t}</b><small>${d}</small></button>`).join('')}</div></section>
      <section><h3>Au programme</h3>${seg('mix', [['mix', 'Mélange', 'Jeux et questions'], ['minis', 'Jeux', 'Mini-jeux et duels'], ['questions', 'Questions', 'Uniquement']])}</section>
      ${s.mix !== 'questions' ? '<p class="hint">★ Touche l’étoile d’un jeu pour qu’il passe à coup sûr.</p>' : ''}
      ${o.humans === 1 ? `<section class="two"><div><h3>Robots</h3><div class="step-in"><button type="button" data-bots="-1" aria-label="Moins de robots" ${s.bots <= 0 ? 'disabled' : ''}>−</button><output>${s.bots}</output><button type="button" data-bots="1" aria-label="Plus de robots" ${s.bots >= 9 ? 'disabled' : ''}>+</button></div></div><div><h3>Leur niveau</h3>${seg('level', [[0, 'Facile'], [1, 'Moyen'], [2, 'Fort']])}</div></section>` : ''}
      ${s.mix === 'questions' ? '' : `<section>${head('Jeu de cartes', 'minis', o.catalog.minis.filter(m => m.cards))}${grid('minis', o.catalog.minis.filter(m => m.cards))}</section><section>${head('Tous ensemble sur la TV, map au hasard', 'minis', o.catalog.minis.filter(m => m.maps))}${grid('minis', o.catalog.minis.filter(m => m.maps))}</section><section>${head('Chacun sur son téléphone', 'minis', o.catalog.minis.filter(m => !m.maps && !m.cards))}${grid('minis', o.catalog.minis.filter(m => !m.maps && !m.cards))}</section><section>${head('Duels avec paris', 'duels', o.catalog.duels)}${grid('duels', o.catalog.duels)}</section>`}
      ${s.mix === 'minis' ? '' : `${s.mix === 'mix' && !s.cats.length && !s.spicy && !o.custom ? '<p class="hint">Aucune question choisie : il n’y aura que des jeux.</p>' : ''}<section>${head('À vous de créer', 'cats', o.catalog.cats.filter(c => c.make))}${grid('cats', o.catalog.cats.filter(c => c.make))}</section><section>${head('Questions', 'cats', o.catalog.cats.filter(c => !c.make))}${grid('cats', o.catalog.cats.filter(c => !c.make))}${o.onEdit ? `<button type="button" class="ghost" data-act="edit">✏️ Mes questions (${o.custom})</button>` : ''}</section>
      ${SOIR ? '' : `<section><h3>Difficulté du quiz</h3>${seg('spicy', [[0, 'Mélange', 'Un peu de tout'], [1, 'Facile', ''], [2, 'Moyen', ''], [3, 'Difficile', '']])}</section>`}${!SOIR ? '' : `<section><h3>Questions pimentées</h3>${seg('progressive', [[false, 'D’un coup', 'Le niveau choisi dès le début'], [true, 'Ça monte', 'Le plus cru à la fin']])}${seg('spicy', SPICY.map(([n, d], i) => [i, (i === 4 ? '🍑 ' : i ? '🌶️'.repeat(i) + ' ' : '') + n, d]))}</section>`}`}
      ${SOIR ? `<section><h3>Mode à boire</h3>${seg('drink', [[true, '🍺 Avec', 'La minorité boit, le sort fait le reste'], [false, 'Sans', 'Juste des points']])}${s.drink ? seg('fate', [['cups', '🥤 Gobelets', 'Suis le bon, choisis ton cadeau'], ['wheels', '🎡 Roues', 'Le hasard décide']]) : ''}</section>` : ''}
      <section><h3>Équipes</h3>${seg('teams', [[false, 'Chacun pour soi', 'Le classement habituel'], [true, '🔵 Bleus contre 🔴 Rouges', s.drink ? 'Le camp qui perd boit, dès 4 joueurs' : 'Deux camps, dès 4 joueurs']])}</section>
      <section class="two"><div><h3>Nombre d’épreuves</h3><div class="step-in"><button type="button" data-step="-3" aria-label="Moins">−</button><output>${s.count}</output><button type="button" data-step="3" aria-label="Plus">+</button></div></div>
        <div><h3>Rythme</h3>${seg('auto', [[false, 'Manuel', 'Le meneur avance'], [true, 'Auto', 'Tout s’enchaîne']])}</div></section>
    </div>
    <div class="setup-foot"><button type="button" class="main" data-act="start" ${o.players ? '' : 'disabled'}>${o.players ? 'Lancer le tournoi' : 'En attente de joueurs'}</button></div>`;
  el.querySelector('.setup-body').scrollTop = scroll;
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const list = b.closest('[data-list]')?.dataset.list, key = b.closest('[data-key]')?.dataset.key;
    const pin = e.target.closest('[data-star]')?.dataset.star; if (pin) return o.onChange({ favorites: fav.includes(pin) ? fav.filter(x => x !== pin) : [...fav, pin] });
    if (b.dataset.night) {
      if (!SOIR) return o.onChange({ count: Number(b.dataset.night), mix: 'mix', auto: true, progressive: true, spicy: 3, cats: o.catalog.cats.map(c => c.id), minis: o.catalog.minis.filter(m => !m.cards).map(m => m.id), duels: o.catalog.duels.map(d => d.id) });
      if (!adults()) return;
      return o.onChange({count:Number(b.dataset.night), mix:'mix', auto:true, progressive:true, spicy:Math.max(2, s.spicy),
        cats:['split','nouvelan','imposteur','combien','auteur','punch','bluff','dessin','mime','sept'],
        minis:o.catalog.minis.filter(m=>!m.cards).map(m=>m.id), duels:o.catalog.duels.map(d=>d.id)});
    }
    if (list) o.onChange({ [list]: on(s[list], b.dataset.id) ? s[list].filter(x => x !== b.dataset.id) : [...s[list], b.dataset.id] });
    else if (key) {
      const v = JSON.parse(b.dataset.v);
      if (SOIR && key === 'spicy' && v && !adults()) return;
      if (!SOIR && key === 'spicy') return o.onChange({ spicy: v, progressive: false });
      o.onChange({ [key]: v });
    } else if (b.dataset.all) { const k = b.dataset.all, ids = b.dataset.ids.split(','), rest = s[k].filter(x => !ids.includes(x)); o.onChange({ [k]: ids.every(x => s[k].includes(x)) ? rest : [...rest, ...ids] }); }
    else if (b.dataset.bots) o.onChange({ bots: Math.min(9, Math.max(0, s.bots + Number(b.dataset.bots))) });
    else if (b.dataset.step) o.onChange({ count: Math.min(40, Math.max(3, s.count + Number(b.dataset.step))) });
    else o['on' + { close: 'Close', edit: 'Edit', start: 'Start' }[b.dataset.act]]?.();
  };
}
