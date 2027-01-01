// Personnages : chaque tenue est une petite liste de nombres, dessinée en SVG.
// Quelle version est ouverte ? La page le dit (voir PAGES dans server.js). mots(normale, soirée) choisit le bon texte.
const JEU = window.JEU || { nom: 'La Grande Cordée', logo: '/cordee.svg' }, SOIR = !!JEU.soir, mots = (normale, soir) => (SOIR ? soir : normale);
const COLORS = ['#e8483f', '#ff8f2e', '#ffc92e', '#5cc24a', '#18b3a4', '#2f8fe8', '#8a5ce0', '#ff7bab', '#f7f5ee', '#2d3446'];
const SKINS = ['#ffe0c7', '#f7c79c', '#dfa06f', '#b97745', '#8a5330', '#5c3621'];
const HAIRC = ['#2a1c16', '#6b3f22', '#b8722e', '#f0c659', '#d9482b', '#b9bcc9', '#ff7ac2', '#3f8cff'];
const PARTS = [
  { id: 'hat', name: 'Chapeau', color: 'hatC', options: ['Aucun', 'Casquette', 'Haut-de-forme', 'Cône de fête', 'Bonnet', 'Cow-boy', 'Couronne', 'Bonnet de Noël', 'Oreilles de lapin','Casque militaire'] },
  { id: 'glasses', name: 'Lunettes', color: 'glassesC', options: ['Aucune', 'Rondes', 'Soleil', 'Cœurs', 'Étoiles', 'Lunettes 3D'] },
  { id: 'top', name: 'Veste', color: 'topC', options: ['T-shirt', 'Blouson', 'Sweat à capuche', 'Smoking', 'Marinière', 'Chemise à fleurs', 'Gilet à paillettes','Tenue armée'] },
  { id: 'pants', name: 'Pantalon', color: 'pantsC', options: ['Jean', 'Short', 'Jogging', 'Jupe', 'À carreaux', 'Pattes d’eph','Treillis'] },
  { id: 'shoes', name: 'Chaussures', color: 'shoesC', options: ['Baskets', 'Bottes', 'Claquettes', 'Talons', 'Palmes'] },
  { id: 'held', name: 'En main', options: ['Rien', 'Carotte', 'Chou', 'Poireau', 'Aubergine', 'Brocoli', 'Maïs', 'Piment', 'Radis', ...mots([], ['Bière', 'Champagne'])] },
  { id: 'hair', name: 'Cheveux', color: 'hairC', palette: HAIRC, options: ['Aucun', 'Courts', 'Longs', 'Frisés', 'Crête', 'Chignon', 'Carré'] },
  { id: 'face', name: 'Visage', color: 'skin', palette: SKINS, options: ['Sourire', 'Clin d’œil', 'Grand rire', 'Blasé', 'Moustache'] },
  { id: 'ride', name: 'Véhicule', color: 'rideC', garage: true, icons: ['🏎️', '🏍️', '🛞', '🚗', '🛁'], options: ['Kart', 'Moto', 'Quad', 'Voiture', 'Baignoire'], notes: ['Glisse et turbo plus rapides', 'Tourne mieux, mais légère', 'À l’aise hors de la route', 'Lourde, pousse les autres', 'Se remet vite d’un choc'] },
  { id: 'wheels', name: 'Roues', garage: true, icons: ['⚙️', '⛰️', '✨', '🪵', '🍩'], options: ['Classiques', 'Tout-terrain', 'Néon', 'En bois', 'Donuts'] },
];
function randomLook() {
  const l = {};
  for (const p of PARTS) { l[p.id] = Math.floor(Math.random() * p.options.length); if (p.color) l[p.color] = Math.floor(Math.random() * (p.palette || COLORS).length); }
  return l;
}

function avatarSVG(look, mode = 'body') {
  const L = {};
  for (const p of PARTS) {
    L[p.id] = (look?.[p.id] | 0) % p.options.length;
    if (!p.color) continue;
    const pal = p.palette || COLORS; L[p.color] = pal[(look?.[p.color] | 0) % pal.length];
  }
  const ink = '#1a1230', S = `stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const skin = L.skin, limb = (d, c, w = 11) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w + 5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const both = f => f(1) + `<g transform="matrix(-1 0 0 1 120 0)">${f(-1)}</g>`;

  // Jambes et chaussures : un groupe par côté, pour pouvoir donner des coups de pied
  const pair = f => `<g class="av-kr">${f(1)}</g><g transform="matrix(-1 0 0 1 120 0)"><g class="av-kl">${f(-1)}</g></g>`;
  const c = L.pantsC, legs = [
    () => pair(() => limb('M69 128L71 164', c, 13)),
    () => pair(() => limb('M69 128L71 164', skin, 9) + limb('M69 128L70 141', c, 14)),
    () => pair(() => limb('M69 128L71 164', c, 13) + '<path d="M75 128L77 162" stroke="#fff" stroke-width="3"/>'),
    () => pair(() => limb('M69 128L71 164', skin, 9)) + `<path d="M42 122H78L88 150Q60 158 32 150Z" fill="${c}" ${S}/>`,
    () => pair(() => limb('M69 128L71 164', c, 13) + '<path d="M66 134H76M66 144H77M67 154H78M71 128V166" stroke="#0004" stroke-width="2.5"/>'),
    () => pair(() => `<path d="M62 126H78L85 168H64Z" fill="${c}" ${S}/>`),
    () => pair(() => limb('M69 128L71 162','#606846',15)+'<path d="M63 137l12 -4 2 8 -13 5zM65 152l10 -3 2 6 -12 3z" fill="#353e30"/><rect x="67" y="140" width="12" height="10" rx="2" fill="#938859" stroke="#303626" stroke-width="2"/>'),
  ][L.pants]();

  const k = L.shoesC, shoes = pair(() => [
    `<path d="M63 166H77Q90 170 90 178H62Z" fill="${k}" ${S}/><path d="M62 178H90" stroke="#fff" stroke-width="4"/>`,
    `<path d="M62 152H80V168Q92 171 91 180H62Z" fill="${k}" ${S}/>`,
    `<path d="M64 168H76Q88 171 88 177H63Z" fill="${skin}" ${S}/><path d="M61 180H91" stroke="${ink}" stroke-width="7" stroke-linecap="round"/><path d="M61 180H91M72 170Q80 169 84 177" fill="none" stroke="${k}" stroke-width="4" stroke-linecap="round"/>`,
    `<path d="M63 164H76L91 180H79L70 172L68 181H64Z" fill="${k}" ${S}/>`,
    `<path d="M64 166H77L106 178Q104 183 98 182H63Z" fill="${k}" ${S}/><path d="M80 173L98 180M75 174L88 181" stroke="${ink}" stroke-width="2"/>`,
  ][L.shoes]).replace(/undefined/g, '');

  const t = L.topC, torsoD = 'M42 90Q60 82 78 90L81 128Q60 135 39 128Z', torso = (fill, extra = '') => `<path d="${torsoD}" fill="${fill}" ${S}/>${extra}`;
  const body = [
    () => torso(t),
    () => torso('#f7f3ea', `<path d="M42 90L54 86L56 131Q46 131 39 128ZM78 90L66 86L64 131Q74 131 81 128Z" fill="${t}" ${S}/><path d="M54 87L49 99L56 104M66 87L71 99L64 104" fill="none" ${S}/>`),
    () => torso(t, `<path d="M46 88Q60 104 74 88" fill="none" stroke="${ink}" stroke-width="7"/><path d="M46 87Q60 101 74 87" fill="none" stroke="${t}" stroke-width="4"/><path d="M55 98V108M65 98V108" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><path d="M48 115H72L75 126H45Z" fill="#0002" stroke="${ink}" stroke-width="2"/>`),
    () => torso(t, `<path d="M53 86L60 118L67 86Z" fill="#fff" ${S}/><path d="M51 90L60 95L69 90V101L60 96L51 101Z" fill="${ink}"/>`),
    () => torso('#f7f3ea', `<path d="M42 98Q60 103 78 98M41 108Q60 113 79 108M40 118Q60 123 80 118" fill="none" stroke="${t}" stroke-width="5"/><path d="${torsoD}" fill="none" ${S}/>`),
    () => torso(t, `<g fill="#fff">${[[49, 100], [66, 96], [57, 114], [73, 111], [46, 121], [68, 125]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6"/><circle cx="${x}" cy="${y}" r="1.4" fill="#ffd23f"/>`).join('')}</g><path d="M53 86L60 95L67 86" fill="${skin}" ${S}/>`),
    () => torso('#f7f3ea', `<path d="M42 90L55 86L58 130Q46 131 39 128ZM78 90L65 86L62 130Q74 131 81 128Z" fill="${t}" ${S}/><g fill="#fff">${[[46, 97], [51, 106], [45, 115], [52, 122], [73, 97], [69, 106], [75, 115], [68, 122]].map(([x, y]) => `<path d="M${x} ${y - 3}l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>`).join('')}</g>`),
    () => torso('#646e45','<path fill="#36452d" d="M43 94l9 -4 8 8 -8 12 -10 -1zM62 110l15 -11 2 17 -8 6zM41 120l10 -4 10 13 -19 -2z"/><path d="M44 114l6 -10 9 4 -4 7zM66 90l11 3 -6 9 -8 -2z" fill="#b09d6c"/><path d="M60 92v36M42 122h37" stroke="#242b22" stroke-width="4"/><path d="M44 103h12v12H44zM64 103h12v12H64z" fill="#849062" stroke="#252c22" stroke-width="2"/><path fill="#dace91" d="M56 120h8v5h-8z"/>'),
  ][L.top]();
  const sleeve = L.top === 7 ? '#59663f' : L.top === 4 ? '#f7f3ea' : L.top === 6 ? '#f7f3ea' : t, short = L.top === 0 || L.top === 5;
  const arm = `<circle cx="93" cy="119" r="6.5" fill="${skin}" ${S}/>${limb('M77 96Q90 103 92 114', short ? skin : sleeve, 9)}${short ? limb('M77 96Q83 98 86 102', t, 11) : ''}`;

  // Objets tenus, dessinés autour de la main (0, 0)
  const leaf = (d, f = '#3fae54') => `<path d="${d}" fill="${f}" ${S}/>`;
  const held = ['',
    leaf('M-3 -24Q-14 -38 -8 -42Q-2 -38 0 -28Q0 -44 6 -44Q10 -38 4 -24Z') + leaf('M-9 -22Q0 -30 9 -22Q8 4 0 20Q-8 4 -9 -22Z', '#ff8a2a') + '<path d="M-6 -12H1M0 -3H6M-3 6H2" stroke="#c95d10" stroke-width="2.5" stroke-linecap="round"/>',
    leaf('M-4 0H4V10H-4Z', '#e8f3c8') + leaf('M0 -38Q-14 -42 -19 -30Q-26 -18 -16 -6Q-6 4 0 2Q6 4 16 -6Q26 -18 19 -30Q14 -42 0 -38Z', '#8fd05a') + '<path d="M0 0V-28M0 -10Q-9 -14 -12 -24M0 -10Q9 -14 12 -24M-17 -14Q-10 -36 4 -36" fill="none" stroke="#dff2b0" stroke-width="3" stroke-linecap="round"/>',
    leaf('M-5 -14L-16 -46L-3 -34L0 -50L5 -34L17 -44L5 -14Z', '#2f9a4c') + leaf('M-5 -16H5V18Q0 23 -5 18Z', '#f3f7df') + '<path d="M-4 -14H4V-4H-4Z" fill="#a9d878"/><path d="M-3 23V28M1 23V29M4 21L6 27" stroke="#f3f7df" stroke-width="2"/>',
    leaf('M-7 -22Q-14 2 -8 12Q0 22 9 12Q15 -2 6 -22Z', '#6b3fa0') + leaf('M-11 -20Q0 -34 11 -20Q4 -14 0 -19Q-5 -14 -11 -20ZM-2 -27L1 -37H6L4 -27Z') + '<path d="M-5 -8Q-7 2 -4 8" fill="none" stroke="#b48ae0" stroke-width="3" stroke-linecap="round"/>',
    leaf('M-5 -12H5L4 14H-4Z', '#a9d878') + `<g fill="#2f9a4c" ${S}><circle cx="-12" cy="-18" r="9"/><circle cx="12" cy="-18" r="9"/><circle cx="0" cy="-28" r="12"/><circle cx="0" cy="-15" r="9"/></g><path d="M-5 -31h1M4 -26h1M-13 -20h1M12 -20h1" stroke="#8fe08f" stroke-width="3" stroke-linecap="round"/>`,
    leaf('M-8 -8Q-10 -38 0 -44Q10 -38 8 -8Z', '#ffd23f') + '<path d="M-7 -16H7M-8 -24H8M-6 -32H6M-3 -42V-10M3 -42V-10" stroke="#d99a12" stroke-width="2"/>' + leaf('M0 16Q-16 2 -13 -22Q-3 -14 0 0Q3 -14 13 -22Q16 2 0 16Z', '#6cc04a'),
    leaf('M-8 -22Q0 -28 8 -22Q12 0 -4 20Q-10 24 -10 19Q-2 8 -8 -22Z', '#e8322b') + leaf('M-9 -21Q0 -31 9 -21Q0 -17 -9 -21ZM-1 -26Q0 -36 7 -38L9 -34Q4 -32 3 -26Z'),
    leaf('M-2 -20Q-18 -34 -11 -44Q-3 -40 0 -30Q3 -44 12 -43Q17 -32 3 -20Z') + leaf('M0 -22Q14 -22 13 -8Q11 4 2 8L0 20L-2 8Q-11 4 -13 -8Q-14 -22 0 -22Z', '#f0386b') + '<path d="M-7 4Q0 9 7 4L2 8L0 18L-2 8Z" fill="#fff"/>',
    `<path d="M11 -20H20Q24 -20 24 -14V-4Q24 2 18 2H11" fill="none" stroke="${ink}" stroke-width="8"/><path d="M11 -20H20Q24 -20 24 -14V-4Q24 2 18 2H11" fill="none" stroke="#dff1ff" stroke-width="3"/>` + leaf('M-13 -28H13L11 12H-11Z', '#ffb52e') + '<path d="M-5 -18V4M4 -18V4" stroke="#ffe08a" stroke-width="4" stroke-linecap="round"/>' + leaf('M-14 -24Q-19 -34 -10 -36Q-6 -44 1 -38Q10 -44 13 -35Q20 -30 13 -23Q8 -18 5 -24Q0 -16 -4 -24Q-9 -18 -14 -24Z', '#fff'),
    leaf('M-8 -42H8Q10 -14 0 -10Q-10 -14 -8 -42Z', '#eaf6ff') + '<path d="M-7 -32H7Q7 -15 0 -12Q-7 -15 -7 -32Z" fill="#ffd76a"/><path d="M-2 -20h.1M3 -26h.1M-3 -28h.1" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' + `<path d="M0 -10V14M-7 15H7" ${S}/>`,
  ][L.held];

  const h = L.hairC, back = [
    '', '', `<path d="M27 42Q22 84 30 92Q60 100 90 92Q98 84 93 42Z" fill="${h}" ${S}/>`,
    `<g fill="${h}" ${S}>${[[28, 44], [30, 28], [44, 17], [60, 13], [76, 17], [90, 28], [92, 44], [27, 58], [93, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11"/>`).join('')}</g>`,
    '', `<circle cx="60" cy="10" r="11" fill="${h}" ${S}/>`, `<path d="M26 42Q24 70 28 78H92Q96 70 94 42Z" fill="${h}" ${S}/>`,
  ][L.hair];
  const fringe = `<path d="M28 46Q26 16 60 15Q94 16 92 46Q84 31 66 31Q46 32 28 46Z" fill="${h}" ${S}/>`;
  const front = ['', fringe, fringe, `<path d="M29 42Q32 17 60 17Q88 17 91 42Q80 33 60 33Q40 33 29 42Z" fill="${h}" ${S}/>`,
    `<path d="M50 24L46 4L56 10L60 -2L65 10L75 4L70 24Z" fill="${h}" ${S}/>`, fringe,
    `<path d="M27 50Q26 15 60 15Q94 15 93 50L88 40H32Z" fill="${h}" ${S}/>`][L.hair];

  const eye = x => `<ellipse cx="${x}" cy="51" rx="4.4" ry="5.6" fill="${ink}"/><circle cx="${x + 1.6}" cy="49" r="1.6" fill="#fff"/>`;
  const smile = `<path d="M50 63Q60 73 70 63" fill="none" ${S}/>`;
  const face = [
    eye(47) + eye(73) + smile,
    eye(47) + `<path d="M67 52Q73 46 79 52" fill="none" ${S}/>` + smile,
    `<path d="M41 52Q47 45 53 52M67 52Q73 45 79 52" fill="none" ${S}/><path d="M47 61H73Q71 76 60 76Q49 76 47 61Z" fill="#7d1730" ${S}/><path d="M52 71Q60 66 68 71Q65 75 60 75Q55 75 52 71Z" fill="#ff7a8a"/>`,
    eye(47) + eye(73) + `<path d="M40 45H54V50H40ZM66 45H80V50H66Z" fill="${skin}"/><path d="M41 49H53M67 49H79M52 67H68" fill="none" ${S}/>`,
    eye(47) + eye(73) + `<path d="M60 62Q50 57 42 67Q52 71 60 66Q68 71 78 67Q70 57 60 62Z" fill="${HAIRC[0]}"/><path d="M55 72Q60 75 65 72" fill="none" ${S}/>`,
  ][L.face] + `<ellipse cx="38" cy="61" rx="5" ry="3.4" fill="#ff5d52" opacity=".35"/><ellipse cx="82" cy="61" rx="5" ry="3.4" fill="#ff5d52" opacity=".35"/>`;

  const g = L.glassesC, star = x => `<path d="M${x} 39l3.6 7.6 8.2 1-6 5.8 1.6 8.2-7.4-4-7.4 4 1.6-8.2-6-5.8 8.2-1z" fill="${g}" ${S}/>`, heart = x => `<path d="M${x} 62L${x - 11} 51Q${x - 13} 42 ${x - 6} 41Q${x - 1} 41 ${x} 46Q${x + 1} 41 ${x + 6} 41Q${x + 13} 42 ${x + 11} 51Z" fill="${g}" ${S}/>`;
  const glasses = ['',
    `<g fill="#ffffff55" stroke="${ink}" stroke-width="7"><circle cx="47" cy="51" r="10"/><circle cx="73" cy="51" r="10"/></g><g fill="none" stroke="${g}" stroke-width="3"><circle cx="47" cy="51" r="10"/><circle cx="73" cy="51" r="10"/><path d="M57 50Q60 47 63 50"/></g>`,
    `<path d="M33 44H87L84 57Q81 62 74 62Q65 62 63 51H57Q55 62 46 62Q39 62 36 57Z" fill="${ink}" ${S}/><path d="M39 48H52L43 57ZM68 48H81L72 57Z" fill="${g}" opacity=".75"/>`,
    `<path d="M57 48H63" ${S}/>` + heart(47) + heart(73), `<path d="M57 48H63" ${S}/>` + star(46) + star(74),
    `<path d="M32 42H88V60H66L60 53L54 60H32Z" fill="#fff" ${S}/><path d="M37 46H54V56H37Z" fill="#ff5d52"/><path d="M66 46H83V56H66Z" fill="#22b8f0"/>`][L.glasses];

  const q = L.hatC, hat = ['',
    `<path d="M29 32Q30 6 60 6Q90 6 91 32Z" fill="${q}" ${S}/><path d="M56 32Q88 24 110 34Q108 40 90 38H56Z" fill="${q}" ${S}/><circle cx="60" cy="6" r="3.5" fill="${q}" ${S}/>`,
    `<path d="M38 26L34 -16H86L82 26Z" fill="${ink}" ${S}/><path d="M37 14H83L82 26H38Z" fill="${q}"/><ellipse cx="60" cy="27" rx="42" ry="6.5" fill="${ink}" ${S}/>`,
    `<path d="M38 26L60 -20L82 26Q60 34 38 26Z" fill="${q}" ${S}/><path d="M46 10L72 6M42 20L79 17M52 -3L65 -8" stroke="#fff" stroke-width="4"/><circle cx="60" cy="-20" r="6" fill="#fff" ${S}/>`,
    `<path d="M28 34Q28 2 60 2Q92 2 92 34Z" fill="${q}" ${S}/><path d="M27 26H93V38H27Z" fill="#f7f3ea" ${S}/><circle cx="60" cy="1" r="8" fill="#f7f3ea" ${S}/>`,
    `<path d="M36 24Q38 -10 52 -6Q60 0 68 -6Q82 -10 84 24Z" fill="${q}" ${S}/><path d="M8 18Q30 34 60 31Q90 34 112 18Q104 40 60 40Q16 40 8 18Z" fill="${q}" ${S}/><path d="M37 20Q60 28 83 20" fill="none" stroke="${ink}" stroke-width="4"/>`,
    `<path d="M34 28L30 -4L46 10L60 -10L74 10L90 -4L86 28Q60 34 34 28Z" fill="#ffd23f" ${S}/><circle cx="60" cy="17" r="4.5" fill="${q}" ${S}/><circle cx="44" cy="19" r="3" fill="${q}"/><circle cx="76" cy="19" r="3" fill="${q}"/>`,
    `<path d="M30 30Q34 -6 68 -4Q96 0 102 30Q90 14 84 20L88 30Z" fill="${q}" ${S}/><path d="M26 24H94V37H26Z" rx="6" fill="#fff" ${S}/><circle cx="102" cy="33" r="7.5" fill="#fff" ${S}/>`,
    `<path d="M46 22Q28 -24 42 -26Q56 -24 54 20ZM74 22Q92 -24 78 -26Q64 -24 66 20Z" fill="${q}" ${S}/><path d="M47 10Q38 -14 42 -18Q49 -14 50 10ZM73 10Q82 -14 78 -18Q71 -14 70 10Z" fill="#fff8"/>`, '<path d="M25 35Q23 2 60 2T95 35Z" fill="#66714a" stroke="#1a2330" stroke-width="3"/><path d="M29 21L49 9l10 9 -9 13H31zM74 8l14 10 -7 15 -13 -6z" fill="#374932"/><rect x="23" y="29" width="74" height="9" rx="4" fill="#303d29" stroke="#192120" stroke-width="3"/><rect x="55" y="28" width="10" height="10" rx="2" fill="#d6bb76"/>'][L.hat];

  const head = `<g class="av-head">${back}<circle cx="27" cy="53" r="6" fill="${skin}" ${S}/><circle cx="93" cy="53" r="6" fill="${skin}" ${S}/><ellipse cx="60" cy="50" rx="33" ry="33" fill="${skin}" ${S}/>${face}${front}${glasses}${hat}</g>`;
  // De dos : la nuque et le chapeau, sans le visage
  if (mode === 'back') return `<svg xmlns="http://www.w3.org/2000/svg" class="av" viewBox="4 -28 112 116" aria-hidden="true">${back}<circle cx="27" cy="53" r="6" fill="${skin}" ${S}/><circle cx="93" cy="53" r="6" fill="${skin}" ${S}/><ellipse cx="60" cy="50" rx="33" ry="33" fill="${L.hair ? L.hairC : skin}" ${S}/>${hat}</svg>`;
  if (mode === 'head') return `<svg xmlns="http://www.w3.org/2000/svg" class="av" viewBox="4 -28 112 116" aria-hidden="true">${head}</svg>`;
  const box = mode === 'held' ? '38 40 98 98' : '4 -30 112 218';
  return `<svg xmlns="http://www.w3.org/2000/svg" class="av" viewBox="${box}" aria-hidden="true">${legs}${shoes}<g class="av-up"><g class="av-l"><g transform="matrix(-1 0 0 1 120 0)">${arm}</g></g><g class="av-r">${arm}${held && `<g transform="translate(97 116) rotate(8) scale(1.45)">${held}</g><path d="M89 121Q96 127 103 119" fill="none" stroke="${ink}" stroke-width="10" stroke-linecap="round"/><path d="M89 121Q96 127 103 119" fill="none" stroke="${skin}" stroke-width="5.5" stroke-linecap="round"/>`}</g>${body}${head}</g></svg>`;
}

window.Looks = { COLORS, SKINS, HAIRC, avatarSVG };
