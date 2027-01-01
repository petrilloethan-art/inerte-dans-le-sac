// Banque de questions : les listes sont dans soiree.js et pimente.js, ici on les transforme en épreuves.
const crypto = require('crypto');
const party = { ...require('./soiree'), ...require('./creatif') }, pimente = require('./pimente'), famille = require('./famille');
const rnd = n => crypto.randomInt(n);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const two = l => l.split('|');

const make = {
  split: q => ({ type: 'split', q }),
  dessin: q => ({ type: 'draw', q }), mime: q => ({ type: 'mime', q }), punch: q => ({ type: 'punch', q }),
  probable: q => ({ type: 'vote', q }), nouvelan: q => ({ type: 'vote', q }), jamais: q => ({ type: 'never', q }),
  duo: q => ({ type: 'dilemma', q, duo: true, choices: ['?', '?'] }), // les deux noms sont tirés au sort au moment de jouer
  dilemme: l => ({ type: 'dilemma', q: 'Tu préfères…', choices: two(l) }),
  flag: q => ({ type: 'dilemma', q, choices: ['🟢 Green flag', '🚩 Red flag'] }),
  combien: q => ({ type: 'count', q: `Combien d’entre nous ${q} ?` }),
  auteur: q => ({ type: 'author', q }), defi: l => ({ type: 'dare', q: two(l)[0], action: two(l)[1] }),
  sept: q => ({ type: 'seven', q }), regle: q => ({ type: 'curse', q }),
  bluff: l => { const [q, answer, ...decoys] = two(l); return { type: 'bluff', q, answer, decoys }; },
  imposteur: l => ({ type: 'spy', word: two(l)[0], odd: two(l)[1] }),
  insolite: l => { const [q, good, ...bad] = two(l); return { type: 'quiz', q, good, bad }; },
};
const NAMES = [
  ['split', 'Tu préfères ? 50/50', '⚖️'], ['dessin', 'Dessine, on devine', '🎨'], ['punch', 'Punchline', '🥊'], ['mime', 'Mime et imitations', '🕺'],
  ['probable', 'Qui est le plus probable', '👉'], ['duo', 'Lui ou elle ?', '⚔️'], ['jamais', 'Je n’ai jamais', '🙊'], ['dilemme', 'Tu préfères', '🤔'], ['flag', 'Green flag, red flag', '🚩'],
  ['defi', 'Vérité ou action', '🔥'], ['bluff', 'Bluff', '🎭'], ['imposteur', 'L’imposteur', '🕵️'], ['auteur', 'Qui l’a écrit ?', '✍️'], ['combien', 'Combien d’entre nous ?', '🤫'],
  ['sept', '7 secondes', '⏳'], ['regle', 'Règle maudite', '📜'], ['insolite', 'Culture de comptoir', '🍻'], ['nouvelan', 'Spécial Nouvel An', '🥂'],
];
// ---------- La Grande Cordée : culture générale et jeux, rien de la liste ci-dessous ne vient de la version soirée ----------
const quiz = l => { const [lv, q, good, ...bad] = two(l); return { type: 'quiz', lv: +lv, q, good, bad }; };
const THEMES = [
  ['dessin', 'Dessine, on devine', '🎨'], ['punch', 'Finis la phrase', '✍️'], ['mime', 'Mime et imitations', '🕺'],
  ['suisse', 'Suisse et Valais', '🏔️', quiz], ['geo', 'Géographie', '🌍', quiz], ['histoire', 'Histoire', '🏛️', quiz], ['ecrans', 'Films et livres', '🎬', quiz], ['musique', 'Musique', '🎵', quiz],
  ['sport', 'Sport', '🏅', quiz], ['cuisine', 'Cuisine', '🍳', quiz], ['sciences', 'Sciences', '🔬', quiz], ['nature', 'Nature et animaux', '🦊', quiz],
  ['estime', 'Au plus proche', '📏', l => { const [q, n, unit] = two(l); return { type: 'estimate', q, answer: Number(n), unit: unit || '' }; }], ['bluff', 'Le vrai sens du mot', '🎭'], ['imposteur', 'L’imposteur', '🕵️'], ['sept', '7 secondes', '⏳'],
];
const famCats = Object.fromEntries(THEMES.map(([id, name, icon, f]) => [id, { name, icon, make: ['dessin', 'mime', 'punch'].includes(id), items: famille[id].map(f || make[id]) }]));
const cats = Object.fromEntries(NAMES.map(([id, name, icon]) => [id, { name, icon, make: ['split', 'dessin', 'mime', 'punch'].includes(id), items: party[id].map(make[id]) }]));

// ---------- Mode pimenté : 1 coquin, 2 chaud, 3 sans filtre, 4 CUCU ----------
const known = new Set(Object.values(cats).flatMap(c => c.items.map(i => i.q))), spicy = pimente.map(p => [
  ...p.jamais.map(q => make.jamais(`Je n’ai jamais ${q}.`)), ...p.vote.map(q => make.probable(`Qui ${q} ?`)), ...p.duo.map(make.dilemme),
  ...p.defi.map(make.defi), ...p.combien.map(make.combien), ...p.auteur.map(make.auteur), ...(p.quiz || []).map(make.insolite),
].filter(i => i.type === 'dilemma' || !known.has(i.q)));

// ---------- Tirage ----------
function resolve(it) {
  if (it.type !== 'quiz') return { ...it };
  const choices = shuffle([it.good, ...it.bad]);
  return { type: 'quiz', q: it.q, choices, answer: choices.indexOf(it.good) };
}
// Empreinte courte, pour retenir les questions déjà jouées d'une soirée à l'autre.
function idOf(it) {
  let h = 2166136261;
  for (const c of (it.q || it.word) + (it.type === 'dilemma' ? it.choices[0] : '')) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return (h >>> 0).toString(36);
}
// Tire n questions en alternant les catégories ; les questions jamais vues passent d'abord.
function draw(n, catIds, level, used, exact = false) { return deal(n, catIds.filter(c => Object.hasOwn(cats, c)).map(c => cats[c].items), level, used, exact); }
// Famille : le niveau filtre les quiz, les autres jeux gardent toutes leurs cartes
function drawFam(n, catIds, level, used) { return deal(n, catIds.filter(c => Object.hasOwn(famCats, c)).map(c => (level ? famCats[c].items.filter(i => !i.lv || i.lv === level) : famCats[c].items)), 0, used, false); }
function deal(n, lists, level, used, exact) {
  const deck = items => { const d = items.map(it => [idOf(it), it]); return [...shuffle(d.filter(([id]) => !used.has(id))), ...shuffle(d.filter(([id]) => used.has(id)))]; };
  const decks = lists.map(deck);
  const hot = deck(exact && level ? spicy[level - 1] : level ? spicy.slice(0, level).flatMap((l, i) => (i === level - 1 ? l : shuffle(l).slice(0, 12))) : []);
  const out = []; let order = [];
  while (out.length < n && (hot.length || decks.some(d => d.length))) {
    if (hot.length && ((level === 4 ? out.length % 4 < 3 : out.length % 2 === 0) || !decks.some(d => d.length))) { out.push(hot.shift()); continue; }
    order = order.filter(d => d.length);
    if (!order.length) order = shuffle(decks.filter(d => d.length));
    out.push(order.pop().shift());
  }
  for (const [id] of out) { used.delete(id); used.add(id); }
  return shuffle(out.map(([, it]) => resolve(it)));
}
const list = o => Object.entries(o).map(([id, c]) => ({ id, name: c.name, icon: c.icon, make: c.make, count: c.items.length })), catalog = list(cats);
// Les deux banques. Une partie n'en reçoit qu'une, choisie à sa création.
const banks = {
  soir: { catalog, draw, gages: party.gages, cucu: pimente[3].gages, spicyCounts: spicy.map(s => s.length), heat: 4 },
  famille: { catalog: list(famCats), draw: drawFam, gages: famille.gages, cucu: famille.gages, heat: 3 },
};
module.exports = { banks, famCats, catalog, draw, shuffle, cats, spicy, idOf, resolve, gages: party.gages, cucu: pimente[3].gages, spicyCounts: spicy.map(s => s.length) };
