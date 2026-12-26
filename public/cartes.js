// Le jeu de 36 cartes, dessiné ici. Une carte est un nombre : couleur = c / 9 (cœur, carreau, pique, trèfle), rang = c % 9.
(function (root) {
const RED = '#c23a2e', BLACK = '#1f2b2f', GOLD = '#dba94b', PAPER = '#fffdf6', SKIN = '#f3cfa8', INK = '#26323a';
const LABEL = ['6', '7', '8', '9', '10', 'V', 'D', 'R', 'A'], NAME = ['cœur', 'carreau', 'pique', 'trèfle'];
const SHAPE = [
  '<path d="M0 .46C-.62 .04-.52-.44-.24-.44-.09-.44 0-.31 0-.2 0-.31 .09-.44 .24-.44 .52-.44 .62 .04 0 .46Z"/>',
  '<path d="M0-.52 .37 0 0 .52-.37 0Z"/>',
  '<path d="M0-.5C.1-.26 .48-.07 .45 .17 .41 .37 .15 .36 .05 .2 .06 .34 .11 .43 .18 .48H-.18C-.11 .43-.06 .34-.05 .2-.15 .36-.41 .37-.45 .17-.48-.07-.1-.26 0-.5Z"/>',
  '<circle cy="-.25" r=".215"/><circle cx="-.245" cy=".09" r=".215"/><circle cx=".245" cy=".09" r=".215"/><path d="M-.06-.06H.06C.05 .28 .1 .42 .18 .48H-.18C-.1 .42-.05 .28-.06-.06Z"/>',
];
const tint = s => (s < 2 ? RED : BLACK);
const pip = (s, x, y, k, flip) => `<g transform="translate(${x} ${y}) scale(${k}${flip ? ` ${-k}` : ''})">${SHAPE[s]}</g>`;
const PIPS = { 0: [[36, 36], [65, 36], [36, 75], [65, 75], [36, 114], [65, 114]], 1: [[36, 36], [65, 36], [36, 75], [65, 75], [36, 114], [65, 114], [50.5, 55]], 2: [[36, 36], [65, 36], [36, 75], [65, 75], [36, 114], [65, 114], [50.5, 55], [50.5, 95]], 3: [[36, 33], [65, 33], [36, 61], [65, 61], [36, 89], [65, 89], [36, 117], [65, 117], [50.5, 75]], 4: [[36, 33], [65, 33], [36, 61], [65, 61], [36, 89], [65, 89], [36, 117], [65, 117], [50.5, 47], [50.5, 103]] };

// Moitié haute d'une figure ; l'autre moitié est la même, retournée
function half(r, s) {
  const red = s < 2, A = red ? '#b8443a' : '#2f5561', B = red ? '#e6b659' : '#93b7a6', C = red ? '#7d2a26' : '#1d3740', hair = ['#5b3a26', '#c98f3d', '#2c2523', '#8a4a2c'][s], L = `stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"`;
  const coat = `<path d="M21 75V68C22 57 31 52 42 50H58C69 52 78 57 79 68V75Z" fill="${A}" ${L}/>`, neck = `<path d="M45 42H55V51Q50 55 45 51Z" fill="${SKIN}" ${L}/>`, face = `<path d="M39.5 31Q39.5 20 50 20T60.5 31Q60.5 46 50 46T39.5 31Z" fill="${SKIN}" ${L}/>`;
  const eyes = `<g fill="${INK}"><circle cx="45.4" cy="33" r="1.25"/><circle cx="54.6" cy="33" r="1.25"/></g><path d="M50 33.5 49 38H51" fill="none" ${L} stroke-width="1"/>`, cheeks = `<g fill="#e08a70" opacity=".55"><circle cx="43" cy="37.6" r="2.1"/><circle cx="57" cy="37.6" r="2.1"/></g>`;
  if (r === 5) return `<path d="M39 34C36 24 40 18 50 18S64 24 61 34L61 40Q63 30 59 26H41Q37 30 39 40Z" fill="${hair}" ${L}/>${coat}${neck}${face}<path d="M40 30Q41 23 50 23T60 30Q55 26 50 27T40 30Z" fill="${hair}"/>${eyes}${cheeks}<path d="M46.5 41Q50 43.6 53.5 41" fill="none" ${L}/>
    <path d="M33 24Q36 12 51 11T68 21Q60 25 50 24T33 24Z" fill="${C}" ${L}/><path d="M34 24Q50 28 67 21.6" fill="none" stroke="${B}" stroke-width="2.4"/><path d="M62 19Q70 6 77 9 73 17 63 21Z" fill="${B}" ${L}/>
    <path d="M42 50 50 60 58 50 61 54 50 68 39 54Z" fill="${B}" ${L}/><path d="M50 66V75" ${L}/><g fill="${GOLD}"><circle cx="46.5" cy="71" r="1.3"/><circle cx="53.5" cy="71" r="1.3"/></g>
    <path d="M24 75 27 63Q31 58 34 62L33 75Z" fill="${C}" ${L}/><path d="M25.5 47H35.5Q35 55.5 30.5 56.5T25.5 47Z" fill="#fff" ${L}/><path d="M26 50H35Q34 55.5 30.5 55.8T26 50Z" fill="${red ? '#8f2136' : '#efd76a'}"/><path d="M30.5 56.5V62M27.5 62.5H33.5" ${L} fill="none"/>`;
  if (r === 6) return `<path d="M37 30C35 18 42 15 50 15S65 18 63 30C64 40 68 46 66 54H34C32 46 36 40 37 30Z" fill="${hair}" ${L}/>${coat}${neck}${face}<path d="M39.6 31Q41 22 50 22T60.4 31Q56 28 52 24 46 30 39.6 31Z" fill="${hair}"/>${eyes}${cheeks}<path d="M43.4 30.6 47 30.2M53 30.2 56.6 30.6" ${L} fill="none" stroke-width="1"/><path d="M47 40.6Q50 43.4 53 40.6 50 39.4 47 40.6Z" fill="#b8343a"/>
    <path d="M33 21Q34 10 50 9T67 21Q50 14 33 21Z" fill="${C}" ${L}/><path d="M30 22Q50 11 70 22 50 17 30 22Z" fill="${B}" ${L}/><path d="M35.5 21 32 36 36.5 33 39 37 39.6 22Z" fill="${B}" ${L}/>
    <path d="M38 52Q50 66 62 52L66 55Q50 78 34 55Z" fill="#fffdf6" ${L}/><path d="M41 57.5Q50 65 59 57.5" fill="none" stroke="${B}" stroke-width="1.6" stroke-dasharray="1.4 2.2" stroke-linecap="round"/><circle cx="50" cy="65.5" r="2.4" fill="${GOLD}" ${L}/>
    <path d="M67 75 66 65Q69 60 73 64L76 75Z" fill="${C}" ${L}/><path d="M70 63V50" stroke="#4d8558" stroke-width="1.8" fill="none"/><path d="M70 58Q75 57 76 53 71 53 70 58Z" fill="#4d8558"/><g fill="#fffdf6" ${L} stroke-width=".9">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="70" cy="43" rx="2.3" ry="3.7" transform="rotate(${a} 70 47)"/>`).join('')}</g><circle cx="70" cy="47" r="2" fill="${GOLD}"/>`;
  return `<path d="M38 34C35 24 40 19 50 19S65 24 62 34L64 46Q60 50 57 47L43 47Q40 50 36 46Z" fill="${hair}" ${L}/>${coat}${neck}${face}<path d="M39.6 33Q40 40 43 41 45 37.6 50 38T57 41Q60 40 60.4 33 63 48 56 53 50 57 44 53 37 48 39.6 33Z" fill="${hair}" ${L}/>${eyes}<path d="M47 42.6Q50 44.6 53 42.6" fill="none" stroke="#b8343a" stroke-width="1.8" stroke-linecap="round"/><path d="M43 29.6 47.4 30.4M52.6 30.4 57 29.6" ${L} fill="none" stroke-width="1.6"/>
    <path d="M37 24 34.5 9 42.5 15 50 6 57.5 15 65.5 9 63 24Q50 20 37 24Z" fill="${GOLD}" ${L}/><path d="M37.4 21Q50 17.4 62.6 21" fill="none" stroke="${C}" stroke-width="2"/><g fill="${A}" ${L} stroke-width=".8"><circle cx="34.5" cy="8.6" r="1.9"/><circle cx="50" cy="5.6" r="2.1"/><circle cx="65.5" cy="8.6" r="1.9"/></g>
    <path d="M30 54Q50 66 70 54L73 60Q50 74 27 60Z" fill="#fffdf6" ${L}/><g fill="${INK}"><circle cx="35" cy="60" r="1"/><circle cx="43" cy="63.6" r="1"/><circle cx="50" cy="64.6" r="1"/><circle cx="57" cy="63.6" r="1"/><circle cx="65" cy="60" r="1"/></g><path d="M50 68V75" ${L}/>
    <path d="M24 75 26 64Q30 59 34 63L33 75Z" fill="${C}" ${L}/><path d="M30 64V36" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/><path d="M30 64V36" stroke="${INK}" stroke-width=".7"/><g fill="${red ? '#7a2f57' : '#5d7f3c'}" ${L} stroke-width=".8">${[[27, 30], [33, 30], [30, 33.6], [27.2, 25.6], [32.8, 25.6], [30, 28.4], [30, 23]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5"/>`).join('')}</g>`;
}
const cache = new Map();
function card(c, cls = '') {
  if (!cache.has(c)) {
    const s = (c / 9) | 0, r = c % 9, col = tint(s), corner = `<text x="13" y="24" text-anchor="middle" font-family="'Barlow Condensed',sans-serif" font-weight="600" font-size="${r === 4 ? 22 : 25}"${r === 4 ? ' letter-spacing="-1.6"' : ''}>${LABEL[r]}</text>${pip(s, 13, 35.5, 14)}`;
    let mid; if (r < 5) mid = PIPS[r].map(([x, y]) => pip(s, x, y, 18, y > 76)).join('');
    else if (r === 8) mid = `<circle cx="50" cy="75" r="30" fill="none" stroke="${GOLD}" stroke-width="1.2"/><circle cx="50" cy="75" r="33" fill="none" stroke="${GOLD}" stroke-width=".6" stroke-dasharray="1 3"/>${pip(s, 50, 75, 42)}`;
    else { const h = half(r, s); mid = `<rect x="21" y="7" width="58" height="136" rx="3" fill="${s < 2 ? '#fbf1df' : '#eef3ee'}" stroke="none"/><g>${h}</g><g transform="rotate(180 50 75)">${h}</g><path d="M21 75H79" stroke="${INK}" stroke-width="1.3"/><rect x="21" y="7" width="58" height="136" rx="3" fill="none" stroke="${col}" stroke-width="1"/><g fill="${col}">${pip(s, r === 7 ? 71 : 28.5, 16, 10)}<g transform="rotate(180 50 75)">${pip(s, r === 7 ? 71 : 28.5, 16, 10)}</g></g>`; }
    cache.set(c, `viewBox="0 0 100 150" aria-label="${['six', 'sept', 'huit', 'neuf', 'dix', 'valet', 'dame', 'roi', 'as'][r]} de ${NAME[s]}"><rect x=".8" y=".8" width="98.4" height="148.4" rx="8.5" fill="${PAPER}" stroke="#c9c2ae" stroke-width="1.2"/><g fill="${col}">${r < 5 || r === 8 ? mid : ''}</g>${r >= 5 && r < 8 ? mid : ''}<g fill="${col}">${corner}<g transform="rotate(180 50 75)">${corner}</g></g>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" class="carte ${cls}" ${cache.get(c)}</svg>`;
}
// Le dos : moitié blanche, moitié rouge, avec des étoiles
const star = (x, y, r) => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.42 : r; return `${i ? 'L' : 'M'}${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`; }).join('')}Z"/>`;
const BACK = `<svg xmlns="http://www.w3.org/2000/svg" class="carte dos" viewBox="0 0 100 150" aria-hidden="true"><rect x=".8" y=".8" width="98.4" height="148.4" rx="8.5" fill="${PAPER}" stroke="#c9c2ae" stroke-width="1.2"/><path d="M12 7H50V143H12Q7 143 7 138V12Q7 7 12 7Z" fill="#f4efe2"/><path d="M50 7H88Q93 7 93 12V138Q93 143 88 143H50Z" fill="#b8352b"/><g fill="#b8352b">${[[18, 30], [18, 60], [18, 90], [18, 120], [34, 45], [34, 105]].map(([x, y]) => star(x, y, 7)).join('')}</g><g fill="#f4efe2">${[[82, 30], [82, 60], [82, 90], [82, 120], [66, 45], [66, 105]].map(([x, y]) => star(x, y, 7)).join('')}</g><g transform="translate(50 75)"><circle r="17" fill="${PAPER}" stroke="#26323a" stroke-width="1.6"/><path d="M-12 9-4-4 0 0 4-10 8-3 12 9Z" fill="#33464c"/><path d="M4-10 1.4-3.4 4-5 6-3 8-3Z" fill="#fff"/></g><rect x="7" y="7" width="86" height="136" rx="5" fill="none" stroke="#26323a" stroke-width="1.2"/></svg>`;
const symbol = s => `<svg class="enseigne" viewBox="-.55 -.55 1.1 1.1" fill="${tint(s)}" role="img" aria-label="${NAME[s]}">${SHAPE[s]}</svg>`;
root.Cartes = { card, back: () => BACK, symbol, NAME, LABEL, tint };
})(window);
