// UI: connects the buttons on the page with the functions above.
const $ = id => document.getElementById(id), D = $('doc');
const S = { cv: null, file: '', id: 'classic', group: 'Most preferred', paper: 'a4', look: null, hid: {}, photo: null, made: false };
const store = { get: k => { try { return localStorage.getItem('restylecv.' + k); } catch (e) { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem('restylecv.' + k) : localStorage.setItem('restylecv.' + k, v); } catch (e) {} } };

// ---------- photo ----------
let cache = {};
const cut = shape => { const { img, zoom } = S.photo, W = 480, Hh = shape === 'rect' ? 600 : 480, k = Math.max(W / img.naturalWidth, Hh / img.naturalHeight) * zoom; return { W, H: Hh, w: img.naturalWidth * k, h: img.naturalHeight * k }; };
function photo(shape) {                                                    // cuts the photo: round, square or upright
  if (cache[shape]) return cache[shape]; const p = cut(shape), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = p.W; c.height = p.H;
  if (shape === 'round') { g.beginPath(); g.arc(240, 240, 240, 0, 7); g.clip(); } else { g.fillStyle = '#fff'; g.fillRect(0, 0, p.W, p.H); }
  g.drawImage(S.photo.img, (p.W - p.w) * S.photo.x, (p.H - p.h) * S.photo.y, p.w, p.h); return cache[shape] = shape === 'round' ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.9);
}
const photoFn = () => S.photo ? photo : null;
function setPhoto(src) { return new Promise(ok => { const i = new Image(); i.onload = () => { if (!i.naturalWidth) return ok(false); S.photo = { img: i, zoom: 1, y: 0.2, x: 0.5 }; showPhoto(); ok(true); }; i.onerror = () => ok(false); i.src = src; }); }
function showPhoto() {
  cache = {}; $('pprev').src = S.photo ? photo('rect') : EMPTY_PHOTO; $('pdel').hidden = $('padj').hidden = !S.photo; $('plabel').textContent = $('plabel2').textContent = S.photo ? 'Change photo' : 'Choose a photo'; syncPhoto();
  if (!$('edit').hidden) relayout(); else drawFormats();
}
const syncPhoto = () => document.querySelectorAll('[data-ph]').forEach(i => { i.disabled = !S.photo; i.value = S.photo ? S.photo[i.dataset.ph] : i.dataset.ph === 'zoom' ? 1 : 0.5; });
const readURL = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });

// ---------- first page ----------
function mini(box, id) {
  const d = document.createElement('div'); d.className = 'doc'; d.inert = true; box.replaceChildren(d); layout(d, blocksFrom(S.cv || EXAMPLE_CV), lookOf(byId(id), S.paper), photoFn());
  while (d.children.length > 1) d.lastElementChild.remove(); const pg = d.firstElementChild; d.style.transform = `scale(${box.clientWidth / pg.offsetWidth})`;
}
function drawFormats() {
  if ($('start').hidden) return; const list = inGroup(S.group); if (!list.some(t => t.id === S.id)) S.id = list[0].id;
  $('tabs').replaceChildren(...GROUPS.map(g => { const b = document.createElement('button'); b.type = 'button'; b.textContent = g; b.setAttribute('aria-pressed', g === S.group); b.onclick = () => { S.group = g; drawFormats(); }; return b; }));
  $('grid').replaceChildren(...list.map(t => { const b = document.createElement('button'), m = document.createElement('div'), s = document.createElement('span'); b.type = 'button'; b.className = 'th'; b.setAttribute('aria-pressed', S.id === t.id); m.className = 'mini'; s.textContent = t.name; b.append(m, s); b.onclick = () => { S.id = t.id; [...$('grid').children].forEach(x => x.setAttribute('aria-pressed', x === b)); big(); }; return b; }));
  [...$('grid').children].forEach((b, i) => mini(b.firstChild, list[i].id)); big();
}
function big() { mini($('bigmini'), S.id); $('fmtname').textContent = byId(S.id).name; [...$('paper').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.p === S.paper)); }
function describe() {
  const n = t => S.cv.sections.filter(s => s.type === t).reduce((a, s) => a + (s.entries || s.lines).length, 0), b = S.cv.sections.reduce((a, s) => a + (s.entries ? s.entries.reduce((x, e) => x + e.bullets.length, 0) : 0), 0), pl = (x, w) => `${x} ${w}${x === 1 ? '' : 's'}`;
  $('fname').textContent = S.file === 'Pasted text' ? 'Choose a file' : S.file; $('finfo').textContent = `Read: ${pl(S.cv.sections.length, 'section')}, ${pl(n('experience'), 'job')}, ${pl(n('projects'), 'project')}, ${pl(b, 'bullet point')}.`; $('check').hidden = false;
}
function setCV(cv, file) { S.cv = cv; S.file = file; S.hid = {}; $('err').textContent = cv.sections.length ? '' : 'No section titles found. Click "Check what was read" and add lines such as "# Experience".'; describe(); if ($('remember').checked) { store.set('cv', cvToText(cv)); store.set('file', file); } drawFormats(); }
async function openFile(f) {
  $('err').textContent = ''; $('fname').textContent = 'Reading ' + f.name + '…'; const fail = m => { S.cv ? describe() : ($('fname').textContent = 'Choose a file'); $('err').textContent = m; };
  try {
    const ext = f.name.split('.').pop().toLowerCase(), buf = await f.arrayBuffer(); let cv, pics = [];
    if (ext === 'docx') { const l = await readDocx(buf); pics = l.pics || []; cv = linesToCV(l); } else if (ext === 'pdf') cv = linesToCV(await readPdf(new Uint8Array(buf)));
    else if (ext === 'txt' || ext === 'md') cv = fromText(new TextDecoder().decode(buf));
    else return fail(ext === 'doc' ? 'This is an old Word file (.doc). Open it in Word, save it as .docx and try again.' : 'Please choose a Word file (.docx) or a PDF.');
    if (!cv.name && !cv.sections.length) return fail(ext === 'pdf' ? 'No text found in this PDF. It may be a scan. Please use the Word file or paste the text.' : 'No text found in this file.');
    setCV(cv, f.name);
    if (!S.photo) for (const p of pics) { const i = new Image(); i.src = p; await i.decode().catch(() => {}); const q = i.naturalWidth / i.naturalHeight; if (i.naturalWidth >= 80 && q > 0.55 && q < 1.25) { await setPhoto(p); $('finfo').textContent += ' Your photo was taken from the file.'; break; } }
  } catch (e) { console.error(e); fail('This file could not be read. Try saving it again as .docx, or paste the text.'); }
}
const fromText = t => /^#\s/m.test(t) && /^(name|contact)\s*:/im.test(t) ? textToCV(t) : linesToCV(t.replace(/\r/g, '').split('\n').map(x => ({ text: x.replace(/^\s*#{1,4}\s+/, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/^\s*\*\s+/, '• ').replace(/ {4,}/g, '\t'), bold: /^\s*\*\*.+\*\*\s*$/.test(x) })));
function useText() { const t = $('ptext').value; if (t.trim().split(/\s+/).length < 5) return void ($('err').textContent = 'Please paste the text of your CV first.'); setCV(fromText(t), 'Pasted text'); }

// ---------- second page ----------
let H = [], hi = -1, timer = 0; const isOn = id => !S.hid[id];
function show(v) { $('start').hidden = v !== 'start'; $('edit').hidden = v !== 'edit'; if (v === 'start') { $('resume').hidden = !S.made; drawFormats(); } scrollTo(0, 0); bar(); }
function create() {
  if (!S.cv) return void ($('err').textContent = 'Please add your CV first: upload a file or paste the text.', $('err').scrollIntoView({ block: 'center' }));
  $('err').textContent = ''; S.look = lookOf(byId(S.id), S.paper); S.hid = {}; show('edit'); try { if (location.hash !== '#edit') history.pushState(null, '', '#edit'); } catch (e) {}
  layout(D, blocksFrom(S.cv), S.look, photoFn()); H = []; hi = -1; S.made = true; $('msg').textContent = ''; refresh(); snap();
}
const content = () => allBlocks(D).filter(b => !b.classList.contains('photo'));
function relayout() { if (!S.look) return; layout(D, content(), S.look, photoFn()); refresh(); }
const state = () => JSON.stringify({ d: content().map(b => b.outerHTML).join(''), l: S.look, h: S.hid });
function snap() { const s = state(); if (H[hi] === s) return; H = H.slice(0, hi + 1); H.push(s); if (H.length > 80) H.shift(); hi = H.length - 1; undoBtns(); }
function go(d) { clearTimeout(timer); if (d < 0) snap(); if (!H[hi + d]) return; hi += d; const s = JSON.parse(H[hi]), t = document.createElement('template'); t.innerHTML = s.d; S.look = s.l; S.hid = s.h; layout(D, [...t.content.children], S.look, photoFn()); refresh(); undoBtns(); }
const undoBtns = () => { $('undo').disabled = hi <= 0; $('redo').disabled = hi >= H.length - 1; $('sundo').disabled = $('undo').disabled; $('sredo').disabled = $('redo').disabled; };
const done = () => { clearTimeout(timer); paginate(D); refresh(); snap(); }, later = () => { clearTimeout(timer); timer = setTimeout(done, 450); };
function rescale() { const w = $('stage').clientWidth, dw = $('scale').offsetWidth, s = Math.min(1.15, w / (dw || 1)); $('scale').style.transform = `scale(${s})`; $('scale').style.marginLeft = Math.max(0, (w - dw * s) / 2) + 'px'; $('stage').style.height = $('scale').offsetHeight * s + 40 + 'px'; }
const setLook = o => { Object.assign(S.look, o); layout(D, content(), S.look, photoFn()); refresh(); snap(); };
function refresh() {
  const L = S.look, t = byId(L.id); $('tfmt').value = L.id; $('tfont').value = L.font; $('osize').textContent = L.size + ' pt'; $('tline').value = L.line; $('custom').value = L.accent; [...$('accents').querySelectorAll('button')].forEach(b => b.setAttribute('aria-pressed', b.dataset.c === L.accent));
  $('acclab').textContent = t.hero ? 'Title and header color' : t.deco === 'angles' ? 'Title and shape color' : 'Title color';
  const an = areaName(t), A = areaOf(L); $('areabox').hidden = !an; $('arealab').textContent = an; [...$('areas').querySelectorAll('button')].forEach(b => b.setAttribute('aria-pressed', b.dataset.c.toLowerCase() === A.c.toLowerCase())); $('acustom').value = A.c;
  $('pmar').value = L.m || ''; $('pgap').value = L.gap || 1; $('ppap').value = L.paper; $('pnum').checked = !!L.num; const ph = photoOf(L); $('phtools').hidden = !ph; $('phint').textContent = !ph ? 'This format has no photo. Choose a format from "With photo" or "Dark split" to use one.' : S.photo ? 'Tip: you can also drag the photo on the page.' : 'Without a photo, its place is left out of the file.'; if (ph) { $('psize').max = /side|corner/.test(ph.at) ? t.side.w - 32 : 150; $('psize').value = ph.w; $('pshape').value = ph.shape; } $('pdel2').hidden = !S.photo;
  $('count').textContent = `${D.children.length} page${D.children.length === 1 ? '' : 's'}, ${(D.innerText.match(/[\p{L}\p{N}][^\s]*/gu) || []).length} words`; drawSections(); rescale();
}
function drawSections() {
  const here = [], bl = content(); bl.forEach(b => { if (b.dataset.sec && b.classList.contains('h2') && !here.some(x => x.id === b.dataset.sec)) here.push({ id: b.dataset.sec, head: b.textContent }); });
  const known = [...here, ...Object.entries(S.hid).map(([id, x]) => { const d = document.createElement('template'); d.innerHTML = x.join(''); return { id, head: d.content.querySelector('.h2')?.textContent || typeOf(id), off: 1 }; })].sort((a, b) => sorter(S.look)(a.id, b.id));
  $('secs').replaceChildren(...known.map(s => {
    const row = document.createElement('div'), l = document.createElement('label'), i = document.createElement('input'), n = document.createElement('span'), lock = LOCKED.includes(typeOf(s.id)) && !/-new/.test(s.id); row.className = 'secrow'; l.className = 'chk'; i.type = 'checkbox'; i.checked = !s.off; i.disabled = lock; if (lock) l.title = 'This section always stays in'; i.dataset.sec = s.id; n.textContent = s.head; l.append(i, n); i.onchange = () => toggle(s.id, i.checked); row.append(l);
    if (!s.off) { const bt = (t, name, f, off) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.title = name; b.setAttribute('aria-label', `${name}: ${s.head}`); b.disabled = !!off; b.onclick = f; row.append(b); };
      if (ENTRY[typeOf(s.id)]) bt('+', 'Add an entry', () => addEntry(s.id)); bt('↑', 'Move section up', () => moveSection(s.id, -1), !neighbour(s.id, -1)); bt('↓', 'Move section down', () => moveSection(s.id, 1), !neighbour(s.id, 1)); }
    return row; }));
  $('newsec').innerHTML = '<option value="">Add another section…</option>' + NEWSEC.filter(x => x[0] === 'other' || !known.some(s => typeOf(s.id) === x[0])).map(x => `<option value="${x[0]}">${x[1]}</option>`).join('');
}
function toggle(id, on) {
  let bl = content(); if (!on) { S.hid[id] = bl.filter(b => b.dataset.sec === id).map(b => b.outerHTML); bl = bl.filter(b => b.dataset.sec !== id); } else { const t = document.createElement('template'); t.innerHTML = S.hid[id].join(''); bl.push(...t.content.children); delete S.hid[id]; }
  layout(D, bl, S.look, photoFn()); refresh(); snap();
}
const shown = () => [...new Set(content().map(b => b.dataset.sec).filter(Boolean))].sort(sorter(S.look)), column = id => { const t = byId(S.look.id); return t.side && t.side.types.includes(typeOf(id)) ? 'side' : 'main'; };
const neighbour = (id, d) => { const l = shown().filter(x => column(x) === column(id)); return l[l.indexOf(id) + d]; };
function moveSection(id, d) { const other = neighbour(id, d); if (!other) return; const o = shown(), a = o.indexOf(id), b = o.indexOf(other); [o[a], o[b]] = [o[b], o[a]]; setLook({ order: o }); }
const mkP = (c, html, sec) => { const p = document.createElement('p'); p.className = c; p.innerHTML = html; p.dataset.sec = sec; return p; };
function addEntry(id) {                                                    // a new job, project or degree, at the top of its section
  const bl = content(), i = bl.findIndex(b => b.dataset.sec === id && b.classList.contains('h2')), x = { experience: ['[Job title]', '[Company, city]'], projects: ['[Project name]', '[Tools or topic]'], education: ['[Degree]', '[University, city]'] }[typeOf(id)] || ['[Role]', '[Organization]'];
  const e = mkP('entry', `<span class="l"><b>${x[0]}</b><span class="s">${x[1]}</span></span><span class="r">[Start – end]</span>`, id), b = mkP('b', '[What you did and what came out of it]', id); bl.splice(i + 1, 0, e, b); layout(D, bl, S.look, photoFn()); refresh(); snap(); D.focus({ preventScroll: true }); getSelection().selectAllChildren(e.querySelector('b')); e.scrollIntoView({ block: 'center' });
}
const NEWSEC = [['summary', 'Overview'], ['skills', 'IT Skills'], ['languages', 'Languages'], ['certificates', 'Certifications'], ['awards', 'Achievements'], ['projects', 'Projects'], ['volunteering', 'Volunteering'], ['interests', 'Interests'], ['personal', 'Personal Details'], ['declaration', 'Declaration'], ['other', 'Your own title']];
const caretIn = el => { D.focus({ preventScroll: true }); getSelection().collapse(el, 0); el.scrollIntoView({ block: 'center' }); };
function addSection(type) {
  const id = `${type}-new${Date.now() % 1e6}`, mk = (c, t) => { const p = document.createElement('p'); p.className = c; p.dataset.sec = id; if (t) p.textContent = t; else p.innerHTML = '<br>'; return p; }, a = mk('h2', NEWSEC.find(x => x[0] === type)[1]), b = mk(/summary|skills|languages|personal|declaration/.test(type) ? 'line' : 'b');
  layout(D, [...content(), a, b], S.look, photoFn()); refresh(); snap(); if (type === 'other') { D.focus({ preventScroll: true }); getSelection().selectAllChildren(a); a.scrollIntoView({ block: 'center' }); } else caretIn(b);
}

// buttons for the selected text
let range = null; document.addEventListener('selectionchange', () => { const s = getSelection(); if (s.rangeCount && D.contains(s.anchorNode)) range = s.getRangeAt(0).cloneRange(); });
function format(fn) { D.focus({ preventScroll: true }); if (range) { const s = getSelection(); s.removeAllRanges(); s.addRange(range); } fn(); done(); }
const cmd = (c, v) => () => format(() => { document.execCommand('styleWithCSS', false, true); document.execCommand(c, false, v); });
function resize(f) { format(() => { const s = getSelection(); if (!s.rangeCount || s.isCollapsed) return; document.execCommand('styleWithCSS', false, false); const now = parseFloat(getComputedStyle(s.getRangeAt(0).startContainer.parentElement).fontSize) * 0.75; document.execCommand('fontSize', false, '7'); const size = Math.min(60, Math.max(7, Math.round((now + f) * 2) / 2)) + 'pt'; let a, z; D.querySelectorAll('font[size="7"]').forEach(x => { const e = document.createElement('span'); e.style.fontSize = size; e.append(...x.childNodes); e.querySelectorAll('[style*=font-size]').forEach(y => y.style.fontSize = ''); x.replaceWith(e); a = a || e; z = e; }); if (a) { const r = document.createRange(); r.setStart(a, 0); r.setEnd(z, z.childNodes.length); s.removeAllRanges(); s.addRange(r); } }); }
function setStyle(v) {                                                     // normal text, bullet point or section title
  const x = picked().filter(b => b.dataset.sec && !b.classList.contains('photo')); if (!x.length) return void ($('msg').textContent = 'Click into a line below your contact details first.');
  let bl = content(); for (const p of x) {
    if (v === 'h2') { if (p.className === 'h2') continue; const old = p.dataset.sec, id = `other-new${Date.now() % 1e6 + bl.indexOf(p)}`, rest = bl.filter(b => b.dataset.sec === old); p.className = 'h2'; p.textContent = p.textContent.replace(/\s+/g, ' ').trim(); const o = shown(); rest.slice(rest.indexOf(p)).forEach(b => b.dataset.sec = id); o.splice(o.indexOf(old) + 1, 0, id); S.look.order = o; }   // the lines below it become its section
    else if (p.className === 'h2') { const o = shown(), i = o.indexOf(p.dataset.sec), up = o[i - 1]; if (!up) continue; bl.filter(b => b.dataset.sec === p.dataset.sec).forEach(b => b.dataset.sec = up); p.className = v; S.look.order = o.filter((_, k) => k !== i); }
    else p.className = v;
  }
  layout(D, content(), S.look, photoFn()); refresh(); snap();
}
// The two list buttons: on for all chosen lines, or off again if they already have it.
const list = v => { const x = picked().filter(b => /^(b|n|line)$/.test(b.className) && b.dataset.sec); if (!x.length) return void ($('msg').textContent = 'Click into a text line below a section title first.'); const off = x.every(b => b.className === v); x.forEach(b => b.className = off ? 'line' : v); done(); showAlign(); };
function clearFormat() { format(() => { const s = getSelection(); if (s.isCollapsed && picked()[0]) s.selectAllChildren(picked()[0]); document.execCommand('removeFormat'); document.execCommand('unlink'); const r = s.rangeCount && s.getRangeAt(0); if (r) content().filter(b => r.intersectsNode(b)).forEach(b => { delete b.dataset.al; b.querySelectorAll('[style]').forEach(x => x.removeAttribute('style')); }); }); }
function setLink(on) {
  let u = $('linkurl').value.trim(); if (!range || (range.collapsed && !range.startContainer.parentElement.closest('a'))) return void ($('msg').textContent = 'Select the words for the link in your CV first.');
  if (on) { if (!u) return $('linkurl').focus(); u = EMAIL.test(u) && !/^https?:/i.test(u) ? 'mailto:' + u.replace(/^mailto:/i, '') : /^https?:\/\//i.test(u) ? u : 'https://' + u; }
  format(() => { const s = getSelection(); if (s.isCollapsed) { const a = range.startContainer.parentElement.closest('a'); if (a) s.selectAllChildren(a); } document.execCommand(on ? 'createLink' : 'unlink', false, u); }); $('linkrow').hidden = true; $('linkurl').value = '';
}
[['Bold', 'B', 'font-weight:800', cmd('bold')], ['Italic', 'I', 'font-style:italic', cmd('italic')], ['Underline', 'U', 'text-decoration:underline', cmd('underline')], ['Smaller selected text', 'A−', '', () => resize(-1)], ['Bigger selected text', 'A+', '', () => resize(1)], ['Black text', 'A', 'color:#1A1A1A;text-decoration:underline 3px', cmd('foreColor', '#1A1A1A')], ['Blue text', 'A', 'color:#004F90;text-decoration:underline 3px', cmd('foreColor', '#004F90')], ['Green text', 'A', 'color:#0E6B4F;text-decoration:underline 3px', cmd('foreColor', '#0E6B4F')], ['Rust text', 'A', 'color:#A63A14;text-decoration:underline 3px', cmd('foreColor', '#A63A14')], ['Link', 'Link', '', () => { $('linkrow').hidden = !$('linkrow').hidden; if (!$('linkrow').hidden) $('linkurl').focus(); }], ['Remove bold, colors and sizes', 'Clear', '', () => clearFormat()]]
  .forEach(([n, t, st, fn, id]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.style.cssText = st; b.title = n; b.setAttribute('aria-label', n); if (id) b.id = id; b.onmousedown = e => e.preventDefault(); b.onclick = fn; $('sel').append(b); });
$('sel').querySelector('[aria-label="Rust text"]').after(Object.assign(document.createElement('input'), { type: 'color', id: 'anycol', value: '#6B2D5C', title: 'Any text color', ariaLabel: 'Any text color', onchange: e => cmd('foreColor', e.target.value)() }));
$('tstyle').onchange = e => setStyle(e.target.value); $('linkok').onclick = () => setLink(true); $('linkno').onclick = () => setLink(false); $('linkurl').onkeydown = e => { if (e.key === 'Enter') setLink(true); };
$('undo').onclick = () => go(-1); $('redo').onclick = () => go(1);
const picked = () => range ? content().filter(b => range.intersectsNode(b)) : [];
function align(v) {
  let x = picked(); if (!x.length) return void ($('msg').textContent = 'Click into the CV first, then choose the alignment.');
  if ($('alfor').value === 'sec') { const ids = x.map(b => b.dataset.sec || ''); x = content().filter(b => ids.includes(b.dataset.sec || '') && !b.classList.contains('h2')); }   // the whole section, without its title
  x.forEach(b => b.dataset.al = v); done(); showAlign();
}
function showAlign() { const b = picked()[0], v = b ? getComputedStyle(b).textAlign.replace('start', 'left').replace('end', 'right') : ''; if (b && /^(b|n|line|h2)$/.test(b.className)) $('tstyle').value = b.className; document.querySelectorAll('#bar [data-l]').forEach(x => x.setAttribute('aria-pressed', !!b && b.className === x.dataset.l)); document.querySelectorAll('#bar [data-a]').forEach(x => x.setAttribute('aria-pressed', x.dataset.a === v)); }
[['left', 'Left', 'M2 4h16M2 8h10M2 12h16M2 16h10'], ['center', 'Center', 'M2 4h16M5 8h10M2 12h16M5 16h10'], ['right', 'Right', 'M2 4h16M8 8h10M2 12h16M8 16h10'], ['justify', 'Justify', 'M2 4h16M2 8h16M2 12h16M2 16h16']].forEach(([v, n, d]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.a = v; b.title = n; b.setAttribute('aria-label', 'Align: ' + n); b.innerHTML = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`; b.onmousedown = e => e.preventDefault(); b.onclick = () => align(v); $('alspot').before(b); const c = b.cloneNode(true); c.onmousedown = b.onmousedown; c.onclick = b.onclick; $('squick').append(c); });
[['Bold', 'B', 'font-weight:800', 'bold'], ['Italic', 'I', 'font-style:italic', 'italic']].reverse().forEach(([n, t, st, c]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.style.cssText = st; b.title = n; b.setAttribute('aria-label', n + ' (small toolbar)'); b.onmousedown = e => e.preventDefault(); b.onclick = cmd(c); $('squick').prepend(b); });
function moveLine(d) {                                                     // a line moves inside its section; a job moves together with its bullet points
  const bl = content(), p = picked()[0]; if (!p || !p.dataset.sec || p.classList.contains('h2')) return void ($('msg').textContent = 'Click into a line below a section title first.');
  const sec = bl.filter(b => b.dataset.sec === p.dataset.sec), group = i => { let e = i + 1; if (sec[i].classList.contains('entry')) while (e < sec.length && !sec[e].classList.contains('entry')) e++; return sec.slice(i, e); };
  const i = sec.indexOf(p), g = group(i), job = p.classList.contains('entry'); let ref;
  if (d < 0) { let k = i - 1; if (job) while (k > 0 && !sec[k].classList.contains('entry')) k--; if (k < 1) return; ref = sec[k]; g.forEach(b => bl.splice(bl.indexOf(b), 1)); bl.splice(bl.indexOf(ref), 0, ...g); }
  else { const n = sec[i + g.length]; if (!n) return; const ng = job ? group(i + g.length) : [n]; ref = ng[ng.length - 1]; g.forEach(b => bl.splice(bl.indexOf(b), 1)); bl.splice(bl.indexOf(ref) + 1, 0, ...g); }
  const keep = [range.startContainer, range.startOffset]; layout(D, bl, S.look, photoFn()); refresh(); snap(); D.focus({ preventScroll: true }); if (keep[0].isConnected) getSelection().collapse(...keep);
}
[['b', 'Bullet points', 'M7 4.5h11M7 10h11M7 15.5h11', '<circle cx="2.5" cy="4.5" r="1.6"/><circle cx="2.5" cy="10" r="1.6"/><circle cx="2.5" cy="15.5" r="1.6"/>'], ['n', 'Numbers', 'M8 4.5h10M8 10h10M8 15.5h10', '<text x="0" y="7" font-size="7.5" font-weight="700">1</text><text x="0" y="13" font-size="7.5" font-weight="700">2</text><text x="0" y="19" font-size="7.5" font-weight="700">3</text>']].forEach(([v, n, d, x]) => {
  const mk = big => { const b = document.createElement('button'); b.type = 'button'; b.dataset.l = v; b.title = n; b.setAttribute('aria-label', n + (big ? '' : ' (small toolbar)')); b.innerHTML = `<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><g fill="currentColor">${x}</g></svg>${big ? `<span>${n}</span>` : ''}`; b.onmousedown = e => e.preventDefault(); b.onclick = () => list(v); return b; };
  $('lspot').before(mk(true)); $('squick').append(mk(false)); });
$('mup').onmousedown = $('mdown').onmousedown = e => e.preventDefault(); $('mup').onclick = () => moveLine(-1); $('mdown').onclick = () => moveLine(1);
document.addEventListener('selectionchange', () => { if (!$('edit').hidden && D.contains(getSelection().anchorNode)) showAlign(); });
// One click on a place in [brackets] selects it, so that typing replaces it.
D.addEventListener('click', () => { const s = getSelection(), n = s.anchorNode; if (!s.isCollapsed || !n || n.nodeType !== 3) return; for (const m of n.data.matchAll(/\[[^\]]*\]/g)) if (s.anchorOffset > m.index && s.anchorOffset < m.index + m[0].length) s.setBaseAndExtent(n, m.index, n, m.index + m[0].length); });
$('accents').append(...[['Blue', '#004F90'], ['Green', '#0F6E56'], ['Plum', '#6B2D5C'], ['Rust', '#A63A14'], ['Navy', '#26215C'], ['Black', '#1A1A1A']].map(([n, c]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.c = c; b.title = n; b.setAttribute('aria-label', n); b.innerHTML = `<i style="background:${c}"></i>`; b.onclick = () => setLook({ accent: c }); return b; }), Object.assign(document.createElement('input'), { type: 'color', id: 'custom', title: 'Any color', ariaLabel: 'Any color', onchange: e => setLook({ accent: e.target.value }) }));
$('areas').append(...[['Navy', '#0C447C'], ['Dark green', '#0E4F4A'], ['Plum', '#4A1D4F'], ['Charcoal', '#33383D'], ['Light blue', '#DCE9F5'], ['Mint', '#DDF0E8'], ['Peach', '#FBE3CF'], ['Light gray', '#EBEBE8']].map(([n, c]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.c = c; b.title = n; b.setAttribute('aria-label', 'Area: ' + n); b.innerHTML = `<i style="background:${c};box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)"></i>`; b.onclick = () => setLook({ col: c }); return b; }), Object.assign(document.createElement('input'), { type: 'color', id: 'acustom', title: 'Any color', ariaLabel: 'Any color for this area', onchange: e => setLook({ col: e.target.value }) }));
$('pmar').onchange = e => setLook({ m: +e.target.value || undefined }); $('pgap').onchange = e => setLook({ gap: +e.target.value }); $('ppap').onchange = e => { S.paper = e.target.value; setLook({ paper: e.target.value }); }; $('pnum').onchange = e => setLook({ num: e.target.checked });
function openTab(id) { $('ttabs').querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === id)); document.querySelectorAll('.tab').forEach(t => t.hidden = t.id !== id); if (slim && !opened) { opened = true; lastY = scrollY; $('bar').classList.add('open'); tell(); } }
$('ttabs').querySelectorAll('[data-tab]').forEach(b => { b.onmousedown = e => e.preventDefault(); b.onclick = () => openTab(b.dataset.tab); });
// find and replace, inside the lines of the CV
let at = -1; const found = () => { const q = $('ffind').value.toLowerCase(), o = []; if (!q) return o; for (const p of content()) { const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.data.toLowerCase(); let i = -1; while ((i = t.indexOf(q, i + 1)) >= 0) { o.push([n, i]); i += q.length - 1; } } } return o; };
function findNext() { const f = found(); if (!f.length) { at = -1; return void ($('fmsg').textContent = $('ffind').value ? 'Not found' : 'Type a word first'); } at = (at + 1) % f.length; const [n, i] = f[at]; D.focus({ preventScroll: true }); getSelection().setBaseAndExtent(n, i, n, i + $('ffind').value.length); n.parentElement.scrollIntoView({ block: 'center' }); $('fmsg').textContent = `${at + 1} of ${f.length}`; }
const swap = (n, i) => { n.data = n.data.slice(0, i) + $('frep').value + n.data.slice(i + $('ffind').value.length); };
$('fnext').onclick = findNext; $('ffind').onkeydown = e => { if (e.key === 'Enter') findNext(); }; $('ffind').oninput = () => { at = -1; $('fmsg').textContent = ''; };
$('fone').onclick = () => { const f = found(); if (!f.length) return findNext(); if (at < 0 || !f[at]) return findNext(); swap(...f[at]); at--; done(); findNext(); };
$('fall').onclick = () => { const f = found(); f.reverse().forEach(x => swap(...x)); at = -1; if (f.length) done(); $('fmsg').textContent = f.length ? `${f.length} replaced` : 'Not found'; };
$('tfmt').innerHTML = GROUPS.slice(1, -1).map(g => `<optgroup label="${g}">${inGroup(g).map(t => `<option value="${t.id}">${t.name}</option>`).join('')}</optgroup>`).join(''); $('tfont').innerHTML = Object.keys(FALLBACK).map(f => `<option>${f}</option>`).join('');
$('tfmt').onchange = e => { S.id = e.target.value; const g = byId(S.id); if (!inGroup(S.group).includes(g)) S.group = g.group; const o = S.look; S.look = { ...lookOf(g, o.paper), order: o.order, m: o.m, gap: o.gap, num: o.num }; setLook({}); };
$('tfont').onchange = e => setLook({ font: e.target.value }); $('tline').onchange = e => setLook({ line: +e.target.value }); $('minus').onclick = () => setLook({ size: Math.max(8, S.look.size - 0.5) }); $('plus').onclick = () => setLook({ size: Math.min(14, S.look.size + 0.5) });
D.addEventListener('input', later); D.addEventListener('drop', e => e.preventDefault());
D.addEventListener('paste', e => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\s*\n\s*/g, ' ')); });
D.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key)) { e.preventDefault(); go(e.key.toLowerCase() === 'y' || e.shiftKey ? 1 : -1); }
  if (e.key === 'Enter' && !e.shiftKey) setTimeout(() => { let n = getSelection().anchorNode; while (n && n.parentNode && !(n.parentNode.dataset && n.parentNode.dataset.flow)) n = n.parentNode; if (n && /name|headline|contact|h2|entry/.test(n.className) && !n.textContent.trim()) { n.className = n.className === 'entry' ? 'b' : 'line'; n.innerHTML = '<br>'; getSelection().collapse(n, 0); } });
});

// ---------- toolbar that gets small while you scroll ----------
let slim = false, opened = false;
function bar() {
  const box = $('barbox'), b = $('bar'); if ($('edit').hidden) return; const r = box.getBoundingClientRect(), now = r.top + (slim ? box._h || 0 : b.offsetHeight) < 40;
  if (now !== slim) { if (now) box.style.height = (box._h = b.offsetHeight) + 'px'; slim = now; opened = false; b.classList.toggle('slim', slim); b.classList.remove('open'); if (!slim) { box.style.height = ''; b.style.left = b.style.width = ''; } tell(); }
  if (slim) { b.style.left = r.left + 'px'; b.style.width = r.width + 'px'; }
}
const tell = () => { $('stools').textContent = opened ? 'Hide tools' : 'Show tools'; $('stools').setAttribute('aria-expanded', opened); };
let lastY = 0; addEventListener('scroll', () => { bar(); if (opened && Math.abs(scrollY - lastY) > 120) { opened = false; $('bar').classList.remove('open'); tell(); } }, { passive: true });
$('stools').onmousedown = e => e.preventDefault(); $('stools').onclick = () => { opened = !opened; lastY = scrollY; $('bar').classList.toggle('open', opened); tell(); };
$('sundo').onclick = () => go(-1); $('sredo').onclick = () => go(1); $('sword').onclick = () => word();

// ---------- downloads ----------
const fileName = () => ((D.querySelector('.name')?.textContent || 'My').replace(/[^\p{L}\p{N} -]/gu, '').trim() || 'My').replace(/\s+/g, '_') + '_CV';
function tidyUp() { content().forEach(b => { if (!b.textContent.trim()) b.remove(); }); content().forEach((b, i, a) => { if (/-new/.test(b.dataset.sec || '') && b.classList.contains('h2') && (!a[i + 1] || a[i + 1].dataset.sec !== b.dataset.sec)) b.remove(); }); done(); }
// Without a photo, its place must not appear in the file: lay the page out without it, write the file, and put it back.
function withoutEmptyPhoto(fn) { const t = byId(S.look.id), no = t.photo && !S.photo; if (no) layout(D, content(), { ...S.look, nophoto: 1 }, null); fn(); if (no) layout(D, content(), S.look, null); }
async function word() {
  tidyUp(); let blob, want; const flat = s => s.replace(/[\s,|]+/g, '');
  withoutEmptyPhoto(() => { blob = toWord(D, S.look); const cols = [...D.firstElementChild.querySelectorAll('.col')].map(c => c.dataset.flow); want = ['hd', ...cols].map(f => [...D.querySelectorAll(`[data-flow=${f}] > :not(.photo)`)].map(b => { const s = b.querySelector('.s'), r = b.querySelector('.r'); return s && r && byId(S.look.id).two && getComputedStyle(b).display === 'flex' ? b.textContent.replace(s.textContent, '') + s.textContent : b.textContent; }).join('')).join(''); });
  let good = false; try { const back = await mammoth.extractRawText({ arrayBuffer: await blob.arrayBuffer() }); S.back = back.value; S.want = want; good = flat(back.value) === flat(want); } catch (e) { console.error(e); }   // self-test: open the new file again and compare the text
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileName() + '.docx'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); whatNext('Your Word file is in your downloads.');
  $('msg').textContent = good ? 'Word file downloaded. The app opened it again as a test: all your text is there.' : 'Word file downloaded, but the test found a difference to the page on screen. Please compare them.';
}
$('word').onclick = word;
$('pdf').onclick = () => { tidyUp(); const t = document.title; document.title = fileName(); const st = $('pgs') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'pgs' })); st.textContent = `@page{size:${PAPER[S.look.paper].css};margin:0}`; withoutEmptyPhoto(() => print()); document.title = t; whatNext('If you chose "Save as PDF" in the print window, your PDF is saved.'); };
function whatNext(t) { const left = [...new Set(content().map(b => b.textContent).join(' ').match(/\[[^\]]{2,60}\]/g) || [])]; $('afterp').textContent = t + (left.length ? ` Please note: ${left.length === 1 ? 'one place' : left.length + ' places'} in brackets still ${left.length === 1 ? 'needs' : 'need'} your text, for example ${left[0]}.` : ''); $('after').showModal(); }
$('akeep').onclick = () => $('after').close(); $('ahome').onclick = () => { $('after').close(); goBack(); };
$('anew').onclick = () => { $('after').close(); S.cv = null; S.photo = null; S.made = false; S.look = null; S.hid = {}; H = []; hi = -1; range = null; S.file = ''; $('ptext').value = ''; $('fname').textContent = 'Choose a file'; $('finfo').textContent = $('err').textContent = ''; $('check').hidden = true; D.replaceChildren(); goBack(); showPhoto(); };

// ---------- start-up ----------
$('create').onclick = create; const goBack = () => { if (location.hash === '#edit') history.back(); else show('start'); }; $('back2').onclick = goBack; $('resume').onclick = () => { try { history.pushState(null, '', '#edit'); } catch (e) {} show('edit'); relayout(); };
addEventListener('popstate', () => { if (location.hash === '#edit' && S.made) { show('edit'); relayout(); } else show('start'); });
[...$('way').children].forEach(b => b.onclick = () => { [...$('way').children].forEach(x => x.setAttribute('aria-pressed', x === b)); $('wfile').hidden = b.dataset.w !== 'file'; $('wtext').hidden = b.dataset.w !== 'text'; $('err').textContent = ''; });
$('cv').onchange = e => { if (e.target.files[0]) openFile(e.target.files[0]); e.target.value = ''; }; $('usetext').onclick = useText;
$('ptext').addEventListener('paste', e => { const html = e.clipboardData.getData('text/html'); if (!html) return; const l = htmlLines(html); if (l.length < 4) return; e.preventDefault(); document.execCommand('insertText', false, l.map(x => (x.bullet ? '• ' : x.h || x.bold ? '**' : '') + x.text + (!x.bullet && (x.h || x.bold) ? '**' : '')).join('\n')); });   // keeps bullets and bold titles from Word, Google Docs or a chat
['dragover', 'dragleave', 'drop'].forEach(t => $('drop').addEventListener(t, e => { e.preventDefault(); $('drop').classList.toggle('on', t === 'dragover'); if (t === 'drop' && e.dataTransfer.files[0]) openFile(e.dataTransfer.files[0]); }));
$('photo').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f && !(await setPhoto(await readURL(f)))) ($('edit').hidden ? $('err') : $('msg')).textContent = 'This picture could not be opened. Please use a JPG or PNG file.'; };
$('pdel').onclick = $('pdel2').onclick = () => { S.photo = null; showPhoto(); }; document.querySelectorAll('[data-ph]').forEach(i => i.oninput = e => { if (!S.photo) return; S.photo[i.dataset.ph] = +e.target.value; showPhoto(); });
$('psize').oninput = e => { S.look.pw = +e.target.value; relayout(); }; $('psize').onchange = () => snap(); $('pshape').onchange = e => setLook({ ps: e.target.value });
// Drag the photo on the page to choose the part that is shown. A click on it opens the photo tools.
D.addEventListener('pointerdown', e => {
  const im = e.target.closest('.photo img'); if (!im) return; e.preventDefault(); openTab('phototab'); if (!S.photo) return void $('photo').click();
  const shape = photoOf(S.look).shape, p = cut(shape), f = p.W / im.getBoundingClientRect().width, a = [e.clientX, e.clientY, S.photo.x, S.photo.y], put = (v, d, o) => o < 1 ? v : Math.min(1, Math.max(0, v - d * f / o));
  const mv = q => { S.photo.x = put(a[2], q.clientX - a[0], p.w - p.W); S.photo.y = put(a[3], q.clientY - a[1], p.h - p.H); cache = {}; D.querySelectorAll('.photo img').forEach(x => x.src = photo(shape)); }, up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); showPhoto(); }; addEventListener('pointermove', mv); addEventListener('pointerup', up);
});
$('addsec').onsubmit = e => { e.preventDefault(); if ($('newsec').value) addSection($('newsec').value); };
$('check').onclick = () => { $('mtext').value = cvToText(S.cv); $('dlg').showModal(); $('mtext').scrollTop = 0; }; $('dcancel').onclick = () => $('dlg').close(); $('dsave').onclick = () => { $('dlg').close(); setCV(textToCV($('mtext').value), S.file); };
[...$('paper').children].forEach(b => b.onclick = () => { S.paper = b.dataset.p; drawFormats(); });
$('remember').onchange = e => { const on = e.target.checked && S.cv; store.set('cv', on ? cvToText(S.cv) : null); store.set('file', on ? S.file : null); };
$('demo').onclick = () => setCV(textToCV(EXAMPLE_TEXT), 'Example_CV.docx (made up)');
addEventListener('resize', () => { if (!$('edit').hidden) { rescale(); bar(); } }); addEventListener('beforeunload', e => { if (S.made && hi > 0) e.preventDefault(); });
if (location.hash === '#edit') try { history.replaceState(null, '', location.href.split('#')[0]); } catch (e) {}
const EXAMPLE_CV = textToCV(EXAMPLE_TEXT); { const c = store.get('cv'); if (c) { $('remember').checked = true; S.cv = textToCV(c); S.file = store.get('file') || 'Saved CV'; describe(); } }
// colors of the app itself (not of the CV)
const setTheme = id => { const t = THEMES[id] || THEMES.green; for (const k in t.c) document.documentElement.style.setProperty('--c-' + k, t.c[k]); document.querySelectorAll('.themes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === id)); store.set('theme', id); };
document.querySelectorAll('.foot').forEach(f => { const l = document.createElement('div'), w = document.createElement('div'); l.className = 'hint'; l.textContent = 'App colors'; w.className = 'themes'; Object.entries(THEMES).forEach(([id, t]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.t = id; b.title = t.name; b.setAttribute('aria-label', 'App colors: ' + t.name); b.innerHTML = `<i style="background:linear-gradient(90deg,${t.c.deep} 50%,${t.c.ground} 50%)"></i>`; b.onclick = () => setTheme(id); w.append(b); }); f.append(l, w); });
setTheme(THEMES[store.get('theme')] ? store.get('theme') : 'green'); credit();
showPhoto(); document.fonts && document.fonts.ready.then(drawFormats);
