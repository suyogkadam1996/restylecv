// PAGE: turns the CV into blocks, puts them into the chosen template and breaks it into pages. All text is kept.
const h = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ORDER = ['summary', 'experience', 'projects', 'education', 'skills', 'languages', 'publications', 'volunteering', 'other', 'interests', 'references', 'certificates', 'awards', 'personal', 'declaration'];
const typeOf = sec => String(sec || '').replace(/[-\d].*$/, '');
const rankOf = (sec, t) => { const x = typeOf(sec), o = t && t.order; if (o) { const i = o.indexOf(x); return i < 0 ? 20 + ORDER.indexOf(x) : i; } const i = ORDER.indexOf(x); return i < 0 ? 8 : i; };
// The person's own order (look.order) wins over the order of the template.
const sorter = look => (a, b) => { const o = look.order, i = o ? o.indexOf(a) : -1, j = o ? o.indexOf(b) : -1, t = byId(look.id); return i >= 0 && j >= 0 ? i - j : i >= 0 ? -1 : j >= 0 ? 1 : rankOf(a, t) - rankOf(b, t); };
const LOCKED = ['experience', 'education', 'certificates'];
const sectionList = cv => cv.sections.map((s, i) => ({ ...s, id: s.type + i }));

function blocksFrom(cv) {
  const out = [], add = (html, c, sec) => { const p = document.createElement('p'); p.className = c; p.innerHTML = html; if (sec) p.dataset.sec = sec; out.push(p); return p; };
  add(h(cv.name || 'Your name'), 'name'); if (cv.title) add(h(cv.title), 'headline');
  if (cv.contact.length) add(sortContact(cv.contact).map(c => `<span class="ci">${h(c)}</span>`).join(''), 'contact');
  for (const s of sectionList(cv)) {
    add(h(s.head), 'h2', s.id);
    if (s.entries) for (const e of s.entries) {
      if (e.title || e.date) add(`<span class="l"><b>${h(e.title)}</b>${e.sub ? `<span class="s">${h(e.sub)}</span>` : ''}</span>${e.date ? `<span class="r">${h(e.date)}</span>` : ''}`, 'entry', s.id);
      e.bullets.forEach(b => add(h(b), 'b', s.id));
    } else s.lines.forEach(l => { const m = /^([^:,.]{2,45}):\s*(.+)$/.exec(l), plain = m || s.lines.length === 1 || /^(summary|skills|languages|personal|declaration)$/.test(s.type); add(m ? `<b>${h(m[1])}:</b> ${h(m[2])}` : h(l), plain ? 'line' : 'b', s.id); });
  }
  return out;
}

const EMPTY_PHOTO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 125"><rect width="100" height="125" fill="#D3D1C7"/><circle cx="50" cy="48" r="20" fill="#7A786F"/><ellipse cx="50" cy="118" rx="38" ry="40" fill="#7A786F"/></svg>');
function applyLook(root, look) {
  const t = byId(look.id), P = PAPER[look.paper], v = (k, x) => root.style.setProperty(k, x), A = areaOf(look), m = marginOf(look), ph0 = photoOf(look); root._look = look;
  v('--font', stackOf(look.font)); v('--nfont', stackOf(t.nameFont && look.font === t.font ? t.nameFont : look.font)); v('--size', look.size + 'pt'); v('--lh', look.line); v('--accent', look.accent); v('--area', A.c); v('--onarea', A.text); v('--areah', A.head); v('--onacc', light(look.accent) ? '#1A1A1A' : '#FFFFFF'); v('--soft', mix(look.accent, 0.42)); v('--gap', look.gap || 1);
  v('--align', t.align); v('--ns', t.nameSize + 'pt'); v('--nw', t.nameBold ? 700 : 400); v('--hw', t.headBold ? 700 : 400); v('--ha', t.headCenter ? 'center' : 'left'); v('--caps', t.caps ? 'small-caps' : 'normal'); v('--bul', `'${t.bullet}'`);
  v('--pw', P.w + 'pt'); v('--ph', P.h + 'pt'); v('--m', m + 'pt'); v('--sw', (t.side ? t.side.w : 0) + 'pt'); v('--pp', (ph0 ? Math.min(ph0.w, /side|corner/.test(ph0.at) ? t.side.w - 32 : 999) : 0) + 'pt'); v('--by', (t.hero ? t.hero.y : 0) + 'pt'); v('--py', (t.photo && t.photo.y || 0) + 'pt');
  root.dataset.t = t.id; root.className = root.className.replace(/\bt-\S+/g, '').trim(); const c = (n, x) => root.classList.toggle('t-' + n, !!x);
  root.classList.toggle('us', look.paper === 'us'); c('two', t.two); c('rule-' + t.rule, 1); c('band', t.band); c('cols', t.side); c('right', t.side && t.side.pos === 'right'); c('fill-' + (t.side && t.side.fill || 'none'), t.side); c('timeline', t.timeline); c('line', t.line); c('soft', t.soft); c('upper', t.upper); c('hero', t.hero); c('hero-col', t.hero && t.hero.col); c('ring', t.photo && t.photo.ring);
  const ph = t.photo && !look.nophoto; c('photo-' + (t.photo ? t.photo.at : ''), ph); c('deco-' + t.deco, t.deco && (t.deco !== 'topband' || ph)); if (ph0) c('ph-' + ph0.shape, 1); c('num', look.num);
}
const allBlocks = root => [...root.querySelectorAll('.page > .hd > *, .page > .cols > .col > *')];

// Puts a list of blocks into the template: heading area, wide column, narrow column.
function layout(root, blocks, look, photo) {
  const t = byId(look.id); applyLook(root, look);
  const seen = []; blocks.forEach(b => { if (b.dataset.sec && !seen.includes(b.dataset.sec)) seen.push(b.dataset.sec); });
  const place = b => ['name', 'headline', 'contact'].indexOf(b.className) + 1 || 9, top = blocks.filter(b => !b.dataset.sec && !b.classList.contains('photo')).map((b, i) => [b, i]).sort((a, b) => place(a[0]) - place(b[0]) || a[1] - b[1]).map(x => x[0]), secs = seen.map((s, i) => [s, i]).sort((a, b) => sorter(look)(a[0], b[0]) || a[1] - b[1]).map(x => x[0]);
  const flow = { hd: [], main: [], side: [] }, S = t.side; let pic = null;
  if (t.photo && !look.nophoto) { pic = document.createElement('p'); pic.className = 'photo' + (photo ? '' : ' empty'); pic.contentEditable = 'false'; const i = new Image(); i.src = photo ? photo(photoOf(look).shape) : EMPTY_PHOTO; i.alt = ''; i.draggable = false; pic.append(i); }
  if (pic) (t.photo.at === 'side' ? flow.side : flow.hd).push(pic);
  top.forEach(b => (S && S.contact && b.classList.contains('contact') || t.head === 'side' ? flow.side : t.head === 'main' ? flow.main : flow.hd).push(b));
  secs.forEach(s => { const x = blocks.filter(b => b.dataset.sec === s); flow[S && S.types.includes(typeOf(s)) ? 'side' : 'main'].push(...x); });
  if (S && !flow.main.some(b => b.dataset.sec)) { flow.main.push(...flow.side.filter(b => b.dataset.sec)); flow.side = flow.side.filter(b => !b.dataset.sec); }
  const pg = newPage(t, 1); for (const k in flow) { const c = pg.querySelector('[data-flow=' + k + ']'); if (c) c.append(...flow[k]); }
  root.replaceChildren(pg); return paginate(root);
}
function newPage(t, first) {
  const p = document.createElement('div'); p.className = 'page' + (first ? ' first' : ''); const mk = (c, f) => { const d = document.createElement('div'); d.className = c; if (f) d.dataset.flow = f; return d; };
  if (first && t.head === 'top') p.append(mk('hd', 'hd')); const cols = mk('cols'), main = mk('col', 'main'); cols.append(main);
  if (t.side) t.side.pos === 'left' ? cols.prepend(mk('col', 'side')) : cols.append(mk('col', 'side')); p.append(cols); return p;
}
// Breaks each column into pages. A title never stays alone at the bottom of a page.
function paginate(root) {
  const t = byId(root.dataset.t), flows = { hd: [], main: [], side: [] };
  for (const n of [...root.childNodes]) if (!(n.classList && n.classList.contains('page'))) { if (n.textContent.trim()) { const p = document.createElement('p'); p.className = 'line'; p.append(n); flows.main.push(p); } else n.remove(); }
  root.querySelectorAll('.page').forEach(pg => { if (!pg.querySelector('.cols')) { const x = [...pg.childNodes].filter(n => n.textContent.trim()); const np = newPage(t, pg === root.firstElementChild); np.querySelector('[data-flow=main]').append(...x); pg.replaceWith(np); } });
  root.querySelectorAll('[data-flow]').forEach(c => { for (const n of [...c.childNodes]) { let e = n; if (n.nodeType === 3 || !/^(P|DIV)$/.test(n.nodeName)) { if (!n.textContent.trim()) { n.remove(); continue; } e = document.createElement('p'); e.className = 'line'; n.replaceWith(e); e.append(n); } if (!e.className) e.className = 'line'; flows[c.dataset.flow].push(e); } });
  if (!root.children.length || !root.firstElementChild.classList.contains('page')) root.prepend(newPage(t, 1));
  const one = root.firstElementChild, s = getSelection(), keep = s.rangeCount && root.contains(s.anchorNode) ? [s.anchorNode, s.anchorOffset, s.focusNode, s.focusOffset] : null; one.classList.add('first');
  const cols = one.querySelector('.cols'), hd = one.querySelector('.hd'), cs = getComputedStyle(cols), PT = 4 / 3, P = PAPER[root.classList.contains('us') ? 'us' : 'a4'], H = P.h * PT, gap = root._look.gap || 1, m = marginOf(root._look) * PT, plan = {};
  // a name in the narrow column gets smaller when a long word would not fit
  if (t.head === 'side') { const nm = one.querySelector('.name'), len = Math.max(1, ...(nm ? nm.textContent : '').split(/[\s-]+/).map(w => w.length + 1)); root.style.setProperty('--ns', Math.min(t.nameSize, Math.max(11, (t.side.w - 32) / (0.62 * len))).toFixed(1) + 'pt'); }
  // a photo that hangs over the edge of the band: the column below it starts lower
  const pic = hd && hd.querySelector('.photo'), under = t.photo && { corner: 'side', edge: 'main' }[t.photo.at];
  if (under) { const c = one.querySelector(`[data-flow=${under}]`); if (c) c.style.paddingTop = (pic ? Math.max(0, pic.offsetTop + pic.offsetHeight + 12 * PT - hd.offsetHeight - parseFloat(cs.paddingTop)) : 0) + 'px'; }
  const down = f => { const c = one.querySelector(`[data-flow=${f}]`); return c ? parseFloat(getComputedStyle(c).paddingTop) : 0; };
  const first = H - m - (hd ? hd.offsetHeight : 0) - parseFloat(cs.paddingTop), next = H - 2 * m;
  for (const f of ['main', 'side']) {
    const firstF = first - down(f), L = flows[f], g = L.map(b => [b.offsetHeight, parseFloat(getComputedStyle(b).getPropertyValue('--mt')) * gap * PT || 0]), pages = [[]]; let used = 0;
    L.forEach((b, i) => { let cur = pages[pages.length - 1]; const need = g[i][0] + (cur.length ? g[i][1] : 0), max = pages.length === 1 ? firstF : next;
      if (cur.length && used + need > max + 0.5) { const mv = []; while (cur.length > 1 && /^(h2|entry)$/.test(L[cur[cur.length - 1]].className)) mv.unshift(cur.pop()); pages.push(cur = mv); used = mv.reduce((a, j, x) => a + g[j][0] + (x ? g[j][1] : 0), 0) + (mv.length ? g[i][1] : 0) + g[i][0]; } else used += need;
      cur.push(i); });
    plan[f] = pages.map(p => p.map(i => L[i]));
  }
  // numbers its lists: every group of numbered lines that follow each other starts at 1
  for (const f of ['main', 'side']) { let k = 0; flows[f].forEach(b => { if (b.className === 'n') b.dataset.no = ++k; else { k = 0; if (b.dataset.no) delete b.dataset.no; } }); }
  const n = Math.max(plan.main.length, plan.side.length); let moved = false;
  for (let i = 0; i < n; i++) { let pg = root.children[i]; if (!pg) root.append(pg = newPage(t, 0)); for (const f of ['main', 'side']) { const c = pg.querySelector(`[data-flow=${f}]`), want = plan[f][i] || []; if (c && (c.children.length !== want.length || want.some((b, x) => c.children[x] !== b))) { moved = true; want.forEach(b => c.append(b)); } } }
  while (root.children.length > n) root.lastElementChild.remove();
  [...root.children].forEach((p, i) => p.dataset.no = `${i + 1} / ${n}`);
  if (moved && keep && keep[0].isConnected && keep[2].isConnected) try { s.setBaseAndExtent(...keep); } catch (e) {}
  return n;
}
