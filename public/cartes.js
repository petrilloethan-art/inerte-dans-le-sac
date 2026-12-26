// Le jeu de 36 cartes. Une carte est un nombre : couleur = c / 9 (cœur, carreau, pique, trèfle), rang = c % 9.
// Figures : « English pattern playing cards » de Dmitry Fomin, domaine public (CC0), Wikimedia Commons. Elles sont réunies dans figures.webp.
(function (root) {
const RED = '#d8141f', BLACK = '#14181a', PAPER = '#ffffff';
const LABEL = ['6', '7', '8', '9', '10', 'V', 'D', 'R', 'A'], NAME = ['cœur', 'carreau', 'pique', 'trèfle'];
const SHAPE = [
  '<path d="M0 .46C-.62 .04-.52-.44-.24-.44-.09-.44 0-.31 0-.2 0-.31 .09-.44 .24-.44 .52-.44 .62 .04 0 .46Z"/>',
  '<path d="M0-.52 .37 0 0 .52-.37 0Z"/>',
  '<path d="M0-.5C.1-.26 .48-.07 .45 .17 .41 .37 .15 .36 .05 .2 .06 .34 .11 .43 .18 .48H-.18C-.11 .43-.06 .34-.05 .2-.15 .36-.41 .37-.45 .17-.48-.07-.1-.26 0-.5Z"/>',
  '<circle cy="-.25" r=".215"/><circle cx="-.245" cy=".09" r=".215"/><circle cx=".245" cy=".09" r=".215"/><path d="M-.06-.06H.06C.05 .28 .1 .42 .18 .48H-.18C-.1 .42-.05 .28-.06-.06Z"/>',
];
const tint = s => (s < 2 ? RED : BLACK);
const pip = (s, x, y, k, flip) => `<g transform="translate(${x} ${y}) scale(${k}${flip ? ` ${-k}` : ''})">${SHAPE[s]}</g>`;
const L = 33.5, R = 66.5, PIPS = { 0: [[L, 34], [R, 34], [L, 75], [R, 75], [L, 116], [R, 116]], 1: [[L, 34], [R, 34], [L, 75], [R, 75], [L, 116], [R, 116], [50, 54.5]], 2: [[L, 34], [R, 34], [L, 75], [R, 75], [L, 116], [R, 116], [50, 54.5], [50, 95.5]], 3: [[L, 30], [R, 30], [L, 60], [R, 60], [L, 90], [R, 90], [L, 120], [R, 120], [50, 75]], 4: [[L, 30], [R, 30], [L, 60], [R, 60], [L, 90], [R, 90], [L, 120], [R, 120], [50, 45], [50, 105]] };
const cache = new Map();
function card(c, cls = '') {
  if (!cache.has(c)) {
    const s = (c / 9) | 0, r = c % 9, col = tint(s), face = r >= 5 && r < 8;
    // De très grands signes dans les coins : on lit la carte même petite, tenue en éventail
    const corner = `<text x="${r === 4 ? 13.4 : 12.5}" y="33" text-anchor="middle" font-family="'Barlow Condensed',sans-serif" font-weight="600" font-size="${r === 4 ? 36 : 42}"${r === 4 ? ' letter-spacing="-2.6"' : ''}>${LABEL[r]}</text>${face ? pip(s, 29.5, 26.5, 17) : pip(s, 12.5, 45, 17)}`;
    const mid = r < 5 ? PIPS[r].map(([x, y]) => pip(s, x, y, r < 3 ? 21 : 18.5, y > 76)).join('') : r === 8 ? pip(s, 50, 75, 56) : `<svg x="1.5" y="1.5" width="97" height="147" viewBox="${s * 100 + 1.5} ${(r - 5) * 150 + 1.5} 97 147"><image href="/figures.webp" width="400" height="450" preserveAspectRatio="none"/></svg>`;
    cache.set(c, `viewBox="0 0 100 150" aria-label="${['six', 'sept', 'huit', 'neuf', 'dix', 'valet', 'dame', 'roi', 'as'][r]} de ${NAME[s]}"><rect x=".8" y=".8" width="98.4" height="148.4" rx="8.5" fill="${PAPER}" stroke="#c9c2ae" stroke-width="1.2"/>${mid.startsWith('<svg') ? mid : `<g fill="${col}">${mid}</g>`}<g fill="${col}">${corner}<g transform="rotate(180 50 75)">${corner}</g></g>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" class="carte ${cls}" ${cache.get(c)}</svg>`;
}
// Le dos : moitié blanche, moitié rouge, avec des étoiles
const star = (x, y, r) => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.42 : r; return `${i ? 'L' : 'M'}${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`; }).join('')}Z"/>`;
const BACK = `<svg xmlns="http://www.w3.org/2000/svg" class="carte dos" viewBox="0 0 100 150" aria-hidden="true"><rect x=".8" y=".8" width="98.4" height="148.4" rx="8.5" fill="${PAPER}" stroke="#c9c2ae" stroke-width="1.2"/><path d="M12 7H50V143H12Q7 143 7 138V12Q7 7 12 7Z" fill="#f4efe2"/><path d="M50 7H88Q93 7 93 12V138Q93 143 88 143H50Z" fill="#b8352b"/><g fill="#b8352b">${[[18, 30], [18, 60], [18, 90], [18, 120], [34, 45], [34, 105]].map(([x, y]) => star(x, y, 7)).join('')}</g><g fill="#f4efe2">${[[82, 30], [82, 60], [82, 90], [82, 120], [66, 45], [66, 105]].map(([x, y]) => star(x, y, 7)).join('')}</g><g transform="translate(50 75)"><circle r="17" fill="${PAPER}" stroke="#26323a" stroke-width="1.6"/><path d="M-12 9-4-4 0 0 4-10 8-3 12 9Z" fill="#33464c"/><path d="M4-10 1.4-3.4 4-5 6-3 8-3Z" fill="#fff"/></g><rect x="7" y="7" width="86" height="136" rx="5" fill="none" stroke="#26323a" stroke-width="1.2"/></svg>`;
const symbol = s => `<svg class="enseigne" viewBox="-.55 -.55 1.1 1.1" fill="${tint(s)}" role="img" aria-label="${NAME[s]}">${SHAPE[s]}</svg>`;
root.Cartes = { card, back: () => BACK, symbol, NAME, LABEL, tint };
})(window);
