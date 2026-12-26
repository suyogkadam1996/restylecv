// CREDIT: RestyleCV is developed by Suyog Kadam 779.
// The license (see LICENSE) requires that this credit stays visible in every copy and every changed version.
const AUTHOR = String.fromCharCode(83, 117, 121, 111, 103, 32, 75, 97, 100, 97, 109, 32, 55, 55, 57), CREDIT = 'Developed by ' + AUTHOR;
function credit() {
  const put = () => document.querySelectorAll('aside.side').forEach(a => {
    let c = a.querySelector(':scope > .by'); if (c && c.textContent === CREDIT && c === a.lastElementChild && !c.hidden && !c.getAttribute('style')) return;
    if (!c) { c = document.createElement('div'); c.className = 'by'; } c.removeAttribute('style'); c.hidden = false; c.textContent = CREDIT; a.append(c);
  });
  put(); new MutationObserver(put).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'hidden', 'class'] });
  console.info('RestyleCV. ' + CREDIT);
}
// THEMES: color combinations for the app
const theme = (name, deep, deep2, mut, dash, ground, panel, soft, soft2, line, edge, go, goh, acc, acc2, accink, sub, note) => ({ name, c: { deep, deep2, mut, dash, ground, panel, soft, soft2, line, edge, go, goh, acc, acc2, accink, sub, note } });
const THEMES = {
  green: theme('Green and apricot', '#0E4F4A', '#14625B', '#CDE5DF', '#7FBFB2', '#FDE7D0', '#FFF6EC', '#F8CFA6', '#FBDDBB', '#F3D3B0', '#D9A877', '#C8401B', '#A93414', '#FFC145', '#FFD070', '#0A3835', '#4A4038', '#FFE3A3'),
  ocean: theme('Navy and sky', '#12355B', '#1B4673', '#D2E2F1', '#8DB4D8', '#DFEEF8', '#F6FBFE', '#B9DAF0', '#CFE6F5', '#C0DCEC', '#7FA9C4', '#B5451B', '#943612', '#FFC857', '#FFD982', '#12263A', '#3B4A57', '#FFE7AE'),
  plum: theme('Plum and rose', '#4A1D4F', '#5E2A64', '#EBD5EC', '#C296C6', '#FBE2EB', '#FFF5F8', '#F5C2D3', '#F9D5E1', '#F1C9D7', '#D08FA9', '#A8275A', '#861D47', '#FFC145', '#FFD070', '#36123A', '#54404A', '#FFE3A3'),
  brick: theme('Brick and butter', '#6B2A1C', '#7D3626', '#F5D9CF', '#D99A86', '#FFF1CF', '#FFFBEF', '#FADB91', '#FDE7B2', '#F3DDA6', '#CFA95A', '#0F6E66', '#0B554F', '#FFCB57', '#FFD982', '#4A1B10', '#54452E', '#D9F0E4'),
  mint: theme('Slate and mint', '#263238', '#35454D', '#D5E0E4', '#8FB0AC', '#DAF2E8', '#F3FBF8', '#B0E1CE', '#C8EBDD', '#BCE0D2', '#7DB7A3', '#B93649', '#97293A', '#FFD166', '#FFDD8C', '#263238', '#3D4A48', '#FFE9B3'),
  lavender: theme('Indigo and lavender', '#2D2A6B', '#3B3884', '#DAD8F3', '#A3A0DC', '#EAE5FB', '#F9F7FF', '#D0C7F5', '#DED7F9', '#D5CCF4', '#A297D6', '#B83280', '#952567', '#FFC145', '#FFD070', '#1F1C52', '#464257', '#FFE3A3'),
  olive: theme('Olive and lemon', '#33491F', '#41592A', '#DDE8D0', '#A3C085', '#F6F3CC', '#FDFCEB', '#E3E29A', '#ECEBB6', '#DFDEA9', '#B1B066', '#AD4317', '#8C340F', '#FFD24A', '#FFDF7E', '#26360F', '#4A4A33', '#FFE8AA')
};
