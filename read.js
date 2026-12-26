const ROLE = /(engineer|developer|architect|manager|analyst|consultant|scientist|designer|specialist|lead\b|head of|director|administrator|coordinator|officer|assistant|accountant|teacher|nurse|researcher|founder|c[tefo]o\b|technician|editor|writer|recruiter|advisor|owner|master\b|executive|associate|ingenieur|entwickler|berater|leiter|referent|kauf(mann|frau)|architekt|wissenschaftler|techniker|assistent|sachbearbeiter)/i;
// READ: turns an uploaded Word or PDF file into plain lines, and lines into a structured CV.
const SECTIONS = {
  summary: ['overview','professional overview','career overview','summary','profile','professional summary','professional profile','about','about me','personal statement','objective','career objective','job objective','professional objective','carrier objective','executive summary','career summary','personal profile','profil','kurzprofil','über mich','zusammenfassung'],
  skills: ['skills','technical skills','key skills','core skills','core competencies','competencies','technologies','tech stack','tools','skills and tools','skills & tools','technical expertise','areas of expertise','expertise','professional skills','soft skills','key competencies','skills and technologies','skills & technologies','skills summary','it skills','computer skills','software skills','key strengths','strengths','technical proficiencies','programming skills','kenntnisse','fähigkeiten','it-kenntnisse','kompetenzen','fachkenntnisse','kenntnisse und fähigkeiten','edv-kenntnisse'],
  experience: ['experience','work experience','professional experience','employment','employment history','work history','career history','relevant experience','career','professional background','internships','internship','industrial training','professional summary of experience','employment details','work details','internship experience','industry experience','berufserfahrung','beruflicher werdegang','praxiserfahrung','praktische erfahrung','praktika','werdegang'],
  projects: ['projects','personal projects','selected projects','key projects','academic projects','academic project','project details','projects undertaken','major projects','project work','portfolio','side projects','ai projects','project experience','portfolio projects','relevant projects','professional projects','projekte','ausgewählte projekte','projekterfahrung'],
  education: ['education','academic background','education and training','academic qualifications','academic qualification','educational qualification','educational qualifications','academic details','academic profile','educational background','education details','education & training','academic history','qualifications','ausbildung','bildung','bildungsweg','studium','akademische ausbildung','ausbildung und studium'],
  certificates: ['certificates','certifications','certification','licenses & certifications','licenses and certifications','courses','training','certificates and courses','certifications & training','certifications and training','courses and certifications','professional development','zertifikate','zertifizierungen','weiterbildung','weiterbildungen','kurse'],
  languages: ['languages','language skills','sprachen','sprachkenntnisse'],
  awards: ['awards and achievements','awards & achievements','achievements and awards','awards','honors','honours','achievements','honors & awards','honors and awards','awards and honors','key achievements','accomplishments','selected honors','scholarships','auszeichnungen','stipendien'],
  publications: ['publications','papers','selected publications','patents','talks','invited talks','conferences','publikationen','veröffentlichungen','patente'],
  volunteering: ['volunteering','volunteer experience','volunteer work','volunteer','community','extracurricular activities','activities','leadership','ehrenamt','engagement','ehrenamtliches engagement'],
  interests: ['interests','hobbies','hobbies & interests','hobbies and interests','interests and hobbies','interessen','hobbys'],
  personal: ['personal details','personal information','personal profile details','personal data','personal particulars','persönliche daten','persönliche angaben'],
  declaration: ['declaration'],
  references: ['references','referees','referenzen']
};
const cleanHead = t => t.toLowerCase().replace(/[:：•|_*#–—-]+$/,'').replace(/^[\d.\s•*#–—-]+/,'').replace(/\s+/g,' ').trim();
function sectionType(t) {
  const c = cleanHead(t).replace(/(\b\w) (?=\w\b)/g, '$1');            // also catches "S K I L L S"
  for (const k in SECTIONS) if (SECTIONS[k].includes(c)) return k;
  return null;
}
const MON = '(?:jan(?:uary|uar)?|feb(?:ruary|ruar)?|mar(?:ch)?|märz|mär|apr(?:il)?|may|mai|june?|juni?|july?|juli?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|okt(?:ober)?|nov(?:ember)?|dec(?:ember)?|dez(?:ember)?)\\.?';
const D1 = `(?:(?:${MON}|\\d{1,2}[./]|\\d{1,2}\\.\\d{1,2}\\.)\\s*,?\\s*['’]?)?(?:19|20)\\d\\d(?:[-/](?:0[1-9]|1[0-2])(?!\\d))?|(?:${MON})\\s*['’]\\d\\d`;
const NOW = '(?:present|current(?:ly)?|today|now|ongoing|heute|aktuell|jetzt|laufend)';
const DATE = new RegExp(`(?:(?:since|seit|from|von)\\s+(?:${D1})|(?:${D1})(?:\\s*(?:–|—|-|‐|‑|−|to|until|bis)\\s*(?:${D1}|${NOW}|\\d\\d\\b))?)`, 'i');
const BUL = /^\s*(?:[•●◦○▪▫■□◆◇‣⁃∙·➢➤►▸✓✔✦★*\uf0b7\uf0a7\uf0d8]|[-–—](?=\s)|o(?=\s{2,}|\t))\s*/;
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+\w/, PHONE = /(?:\+|00|\(?0)[\d\s()./-]{7,}\d|\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/;
const URL_RE = /(?:https?:\/\/|www\.)\S+|\b[\w-]{3,}(?:\.[\w-]+)*\.(?:com|de|io|dev|org|net|me|ai|eu|app|co|uk|ch|at|in|tech)(?:\/[^\s|,;]*)?/i;
const tidy = s => s.replace(/[\u00a0\u2002-\u200a\u202f]/g,' ').replace(/[\u200b\u200c\u200d\ufeff\u00ad]/g,'').replace(/[\ue000-\uf0a6\uf0a8-\uf0b6\uf0b8-\uf0d7\uf0d9-\uf8ff]/g,'').replace(/ +/g,' ').trim();

async function readDocx(buf) {
  const pics = [];
  const r = await mammoth.convertToHtml({ arrayBuffer: buf }, { styleMap: ["p[style-name='Title'] => h1:fresh","p[style-name='Subtitle'] => p:fresh"], convertImage: mammoth.images.imgElement(im => im.read('base64').then(b => { if (/jpe?g|png/i.test(im.contentType)) pics.push(`data:${im.contentType};base64,${b}`); return { src: '' }; })) });
  const out = htmlLines(r.value); out.pics = pics; return out;
}
function htmlLines(html) {
  const root = new DOMParser().parseFromString(html, 'text/html').body, out = [];
  const textOf = n => {
    if (n.nodeType === 3) return n.data;
    if (n.nodeName === 'BR') return '\n';
    if (n.nodeName === 'IMG' || n.nodeName === 'SUP') return '';
    let t = [...n.childNodes].map(textOf).join('');
    const h = n.nodeName === 'A' && n.getAttribute('href');
    if (h && /^https?:/i.test(h)) { const bare = h.replace(/^https?:\/\/(www\.)?/i,'').replace(/\/$/,''); if (!t.toLowerCase().includes(bare.toLowerCase().slice(0,14)) && !URL_RE.test(t)) t = bare; }
    return t;
  };
  const push = (el, o) => {
    const own = el.cloneNode(true); own.querySelectorAll('ul,ol,table').forEach(x => x.remove());
    const raw = textOf(own), plain = tidy(raw); if (!plain) return;
    const b = [...own.querySelectorAll('strong,b')].map(x => x.textContent).join('');
    raw.split('\n').forEach(t => { if (tidy(t)) out.push({ text: tidy(t.replace(/\t+/g,' \t ')).replace(/\s*\t\s*/g,'\t'), bold: b.length > plain.length * 0.8, ...o }); });
  };
  const walk = (n) => { for (const el of n.children) {
    const m = /^H([1-6])$/.exec(el.nodeName);
    if (m) push(el, { h: +m[1] });
    else if (el.nodeName === 'P') push(el, {});
    else if (el.nodeName === 'UL' || el.nodeName === 'OL') for (const li of el.children) { push(li, { bullet: true }); walk({ children: [...li.children].filter(x => /^(UL|OL|TABLE)$/.test(x.nodeName)) }); }
    else if (el.nodeName === 'TABLE') for (const tr of el.querySelectorAll('tr')) {
      const start = out.length, cells = [...tr.children]; let date = null;
      for (const c of cells) {                                            // "2020 - 2023 | Job title" layout: put the date behind the title
        const t = tidy(c.textContent);
        if (cells.length > 1 && t.length < 34 && DATE.test(t) && t.replace(DATE,'').replace(/\W/g,'').length < 4) date = t; else walk(c);
      }
      if (date) { if (out[start]) out[start].text += '\t' + date; else out.push({ text: date }); }
    }
    else if (/^(STYLE|SCRIPT|META|LINK|TITLE)$/.test(el.nodeName)) continue;
    else if (![...el.children].some(c => /^(P|DIV|UL|OL|TABLE|H[1-6]|SECTION|ARTICLE|MAIN|HEADER|B|SPAN)$/.test(c.nodeName) && (c.nodeName !== 'SPAN' && c.nodeName !== 'B' || c.querySelector('p,div,ul,ol,table,h1,h2,h3')))) push(el, {});
    else walk(el);
  } };
  walk(root); return out;
}

async function readPdf(buf) {
  const pdf = await pdfjsLib.getDocument({ data: buf, isEvalSupported: false, useSystemFonts: true, disableFontFace: true }).promise;
  const out = [], hidden = []; let sizes = {};
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p), tc = await page.getTextContent(), rows = [];
    for (const it of tc.items) {
      if (!it.str || !it.str.trim()) continue;
      const x = it.transform[4], y = it.transform[5], s = Math.hypot(it.transform[2], it.transform[3]) || it.height || 10;
      let r = rows.find(r => Math.abs(r.y - y) < Math.max(r.s, s) * 0.35);
      if (!r) rows.push(r = { y, s, it: [] });
      r.it.push({ x, w: it.width, s, t: it.str }); r.s = Math.max(r.s, s);
    }
    rows.sort((a, b) => b.y - a.y);
    for (const a of await page.getAnnotations().catch(() => [])) { const u = a.url || a.unsafeUrl; if (p === 1 && u && /linkedin\.com\/|github\.com\/[^/]+\/?$/i.test(u)) hidden.push(u); }   // links hidden behind an icon or a name
    for (const r of rows) {
      r.it.sort((a, b) => a.x - b.x); let t = '', end = null;
      for (const i of r.it) { if (end !== null) { const g = i.x - end; t += g > r.s * 1.8 && !BUL.test(t.slice(-2) + ' ') ? '\t' : g > r.s * 0.12 ? ' ' : ''; } t += i.t; end = i.x + i.w; }
      let text = tidy(t.replace(/\t/g,'\u0001')).replace(/\s*\u0001\s*/g,'\t');
      if (/\s[–-]\s*\d+\s*\/\s*\d+$/.test(text) && text.length < 60) continue;                       // page footer such as "Name – 1/2"
      if (!text || /^(page\s*)?\d+\s*(of|\/|von)?\s*\d*$/i.test(text) || /^last updated/i.test(text)) continue;
      let side = null; text = text.replace(/\t(\d+ years?)?\s*(\d+ months?)?$/, '');                      // "2 years 4 months" next to a job
      if (BUL.test(text)) { const q = text.split('\t'), last = q[q.length - 1]; if (q.length > 1 && last.length < 34 && DATE.test(last) && last.replace(DATE, '').trim().length < 3) { side = last; q.pop(); text = q.join(' '); } }
      const second = r.it.find((i, n) => n && i.x > r.it[0].x + 3), tx = r.it[0].t.trim().length < 3 && second ? second.x : null;
      out.push({ text, side, tx, x: r.it[0].x, end, s: r.s, y: r.y, p }); sizes[Math.round(r.s)] = (sizes[Math.round(r.s)] || 0) + text.length;
    }
  }
  const right = out.map(o => o.end).sort((a, b) => a - b)[Math.floor(out.length * 0.95)] || 500;
  const res = [];
  for (const l of out) {                                                 // glue wrapped lines together again
    const prev = res[res.length - 1], isB = BUL.test(l.text);
    if (prev && !isB && !sectionType(l.text) && !sectionType(prev.text) && !/\t/.test(l.text) && Math.abs(prev.s - l.s) < 0.8 &&
        (l.p !== prev.p || Math.abs(prev.y - l.y) < l.s * 2.1) &&
        ((prev.b && (l.x > prev.x + 1 || /^[a-zäöü(]/.test(l.text)) && prev.end > right * 0.72) || (prev.b && prev.tx && Math.abs(l.x - prev.tx) < 1.5) || (!prev.b && prev.end > right * 0.88 && !DATE.test(prev.text.slice(-24)) && !EMAIL.test(prev.text)))) {
      prev.text = /[a-zäöü]-$/.test(prev.text) && /^[a-zäöü]/.test(l.text) ? prev.text.slice(0, -1) + l.text : prev.text + ' ' + l.text; prev.end = l.end; prev.y = l.y; prev.p = l.p; continue;
    }
    res.push({ ...l, b: isB });
  }
  res.links = hidden;
  return res;
}

// The contact line always has the same order: phone, email, LinkedIn, GitHub, then the rest (city, website).
const CONTACT = [['phone', 'Phone number'], ['email', 'Email'], ['linkedin', 'LinkedIn'], ['github', 'GitHub']];
const contactKind = c => /^\[phone/i.test(c) ? 'phone' : /^\[e-?mail/i.test(c) || EMAIL.test(c) ? 'email' : /linkedin/i.test(c) ? 'linkedin' : /github/i.test(c) ? 'github' : PHONE.test(c) ? 'phone' : 'other';
function sortContact(list) {
  list = [...new Set(list.map(c => c.replace(/^(e-?mail|phone|tel\.?|telefon|mobile|mobil|address|adresse|website|web)\s*:\s*/i, '').replace(/^(linkedin|github)\s*:\s*(?=\S*(linkedin|github)\.com)/i, '').replace(/^https?:\/\/(www\.)?/i, '').replace(/^www\./i, '').replace(/\/$/, '').trim()).filter(Boolean))];
  list = list.filter(c => !(/^(linkedin|github|e-?mail|phone|mobile|telefon|website|portfolio)\s*:$/i.test(c)));
  const names = list.filter(c => /(linkedin|github)\.com\//i.test(c)).map(c => c.split('/').pop().toLowerCase());
  list = list.filter(c => !names.includes(c.toLowerCase()) && !(/^(linkedin|github)$/i.test(c) && names.length));     // "rendercv" next to github.com/rendercv
  const rank = c => { const i = CONTACT.findIndex(k => k[0] === contactKind(c)); return i < 0 ? 9 : i; };
  return list.map((c, i) => [c, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(x => x[0]);
}

// Lines -> CV object { name, title, contact[], sections:[{type,head,entries|lines}] }
const ENTRY = { experience: 1, projects: 1, education: 1, volunteering: 1 };
// True when a date is only mentioned inside a sentence ("Since 2021 responsible for ..."), so the line is not the title of a job.
function inText(t) {
  const m = DATE.exec(t); if (!m || t.includes('\t') || t.split(/\s+/).length < 7) return false;
  const range = /\d\s*(–|—|-|‐|‑|−|to|until|bis)\s/.test(m[0]) || new RegExp(NOW, 'i').test(m[0]), end = m.index + m[0].length > t.length - 3, word = /\b(in|since|by|until|during|of|on|for|from|im|seit|bis|ab)\s*$/i.test(t.slice(0, m.index)) || /^(since|seit|from|von)/i.test(m[0]);
  return !range && (word || (!end && m.index > 0));
}
function linesToCV(lines) {
  const links = lines.links || [];
  lines = lines.map(l => ({ ...l, text: l.text.trim(), bullet: l.bullet || BUL.test(l.text) })).filter(l => l.text);
  lines.forEach(l => { if (BUL.test(l.text) && !sectionType(l.text)) l.text = l.text.replace(BUL, '').trim(); });
  lines = lines.filter(l => l.text);
  const lvl = {}; lines.forEach(l => { if (l.h && sectionType(l.text)) lvl[l.h] = (lvl[l.h] || 0) + 1; });
  const secLevel = +(Object.entries(lvl).sort((a, b) => b[1] - a[1])[0] || [0])[0];
  const cv = { name: '', title: '', contact: [], sections: [] }; let sec = null;
  const secStart = lines.findIndex(l => sectionType(l.text)); lines = lines.filter((l, i) => !(i < (secStart < 0 ? 9 : secStart) && /^(curriculum vitae|lebenslauf|resume|résumé|cv)$/i.test(l.text)));
  lines.forEach((l, i) => {
    const type = !l.bullet || l.h ? sectionType(l.text) : null;
    if (type && !(sec && sec.type === type && !sec.items.length)) return cv.sections.push(sec = { type, head: l.text.replace(/[:\s]+$/, ''), items: [] });
    if (sec && l.h && l.h === secLevel) return cv.sections.push(sec = { type: 'other', head: l.text, items: [] });
    if (sec) return sec.items.push(l);
    if (!cv.name && !EMAIL.test(l.text) && !PHONE.test(l.text) && !/^(curriculum vitae|lebenslauf|resume|cv)$/i.test(l.text)) { const [n, ...r] = l.text.split('\t'); cv.name = n; if (r.length) cv.contact.push(...r); return; }
    if (cv.name && l.text.split(' ').length > 12 && /[.!]$/.test(l.text) && !EMAIL.test(l.text)) { cv.sections.push(sec = { type: 'summary', head: 'Overview', items: [l] }); return; }
    if (EMAIL.test(l.text) || PHONE.test(l.text) || URL_RE.test(l.text) || (/[|•·\t]/.test(l.text) && cv.title) || (/,/.test(l.text) && l.text.length < 60 && cv.title)) {
      const parts = l.text.replace(new RegExp(`(${EMAIL.source})`, 'g'), '\t$1\t').replace(/\s((?:linkedin|github)\.com\/\S+)/gi, '\t$1\t').split(/\s*[|•·●◆\t]\s*|\s{3,}/).filter(x => x && x.trim());
      if (!cv.title && parts.length > 2 && /\s/.test(parts[0]) && !/[,\d@]/.test(parts[0])) cv.title = parts.shift();
      cv.contact.push(...parts); }
    else if (l.text.length > 110 || (/[.!]$/.test(l.text) && l.text.split(' ').length > 6)) { sec = { type: 'summary', head: 'Summary', items: [l] }; cv.sections.push(sec); }
    else if (!cv.title && !/\d/.test(l.text)) cv.title = l.text.replace(/\t/g, ' | ');
    else cv.contact.push(l.text);
  });
  for (const s of cv.sections) {
    if (!ENTRY[s.type]) { s.lines = s.items.map(l => l.text.replace(/\t+/g, s.type === 'skills' ? ' ' : ', ')); if (s.type === 'summary' && s.items.every(l => !l.bullet)) s.lines = s.lines.length ? [s.lines.join(' ')] : []; }
    else {
      s.entries = []; let cur = null; const has = t => DATE.test(t);
      s.items.forEach((l, i) => {
        const next = s.items[i + 1], d = has(l.text), long = l.text.length > 115 || (/[.;]$/.test(l.text) && l.text.length > 60 && !d);
        if (s.type === 'education' && cur && !l.bullet && l.text.length < 60 && /^(cgpa|c\.g\.p\.a|gpa|sgpa|percentage|percent|marks|score|grade|note|aggregate|result|final grade|abschlussnote|\d{1,2}([.,]\d+)?\s?%)/i.test(l.text)) { cur.bullets.length ? cur.bullets.push(l.text) : cur.head.push(l.text); return; }   // a mark belongs to the degree above it
        if (l.bullet || (long && !l.h && !l.bold)) { if (!cur) s.entries.push(cur = { head: [], bullets: [] }); if (l.side && !cur.head.some(has)) cur.head.push(l.side); cur.bullets.push(l.text); return; }
        const curDate = cur && cur.head.some(has), n = l.text.split(/\s+/).length, soon = next && !next.bullet && has(next.text) && !inText(next.text) && next.text.length < 115;
        // A plain line that describes work, written without a bullet sign, belongs to the job above it.
        if (cur && cur.head.length && !l.h && !l.bold && !l.text.includes('\t') && ((d && inText(l.text)) || (!d && (n > 8 || (n > 6 && !soon) || (s.type === 'experience' && curDate && n > 2 && !soon && (cur.head.length > 1 || cur.bullets.length) && !ROLE.test(l.text) && !/^[^,]+, [^,]+$/.test(l.text)))))) { cur.bullets.push(l.text); return; }
        if (!cur || cur.bullets.length || (curDate && (d || l.h || (l.bold && !cur.lastBold) || cur.head.length > 2 || (next && !next.bullet && has(next.text) && next.text.length < 115)))) s.entries.push(cur = { head: [], bullets: [] });
        cur.head.push(l.text); cur.lastBold = l.bold;
      });
      s.entries = s.entries.map(e => {
        let date = ''; const parts = [];
        for (let h of e.head) {
          const m = DATE.exec(h);
          if (m && !date && (/\D\s*(–|—|-|‐|‑|−|to|until|bis)\s/.test(m[0]) || m[0].length > 4 || h.trim().endsWith(m[0]) || /[\t|(]/.test(h[m.index - 1] || '\t'))) { date = m[0]; h = h.replace(m[0], '\t'); }
          parts.push(...h.split(/\s*[\t|]\s*/).map(x => x.replace(/^[\s,;:()–—-]+|[\s,;:(–—-]+$/g, '').replace(/\(\s*\)/g, '').trim()).filter(Boolean));
        }
        return { title: parts[0] || '', sub: parts.slice(1).join(', '), date: date.replace(/\s*(–|—|‐|‑|−|-(?=\s))\s*/, ' – ').trim(), bullets: e.bullets.map(b => b.replace(/\t+/g, ' ')) };
      });
    }
    delete s.items;
  }
  if (!cv.sections.length && cv.name) { const rest = cv.contact.filter(c => contactKind(c) === 'other' && c.length > 40); if (rest.length) { cv.contact = cv.contact.filter(c => !rest.includes(c)); cv.sections.push({ type: 'summary', head: 'About me', lines: rest }); } }
  cv.sections = cv.sections.filter(s => (s.lines || s.entries).length);
  cv.contact = sortContact([...cv.contact, ...links.filter(u => !cv.contact.some(c => contactKind(c) === contactKind(u)))]);
  return cv;
}

// The plain-text version the person can check and correct.
const cvToText = cv => [`Name: ${cv.name}`, `Title: ${cv.title}`, `Contact: ${cv.contact.join(' | ')}`,
  ...cv.sections.flatMap(s => ['', `# ${s.head}`, ...(s.entries ? s.entries.flatMap(e => [`## ${e.title} | ${e.sub} | ${e.date}`, ...e.bullets.map(b => '- ' + b)]) : s.lines)])].join('\n');
function textToCV(txt) {
  const cv = { name: '', title: '', contact: [], sections: [] }; let s = null;
  for (const raw of txt.split('\n')) {
    const l = raw.trim(); let m; if (!l) continue;
    if (!s && (m = /^(name|title|contact)\s*:\s*(.*)$/i.exec(l))) { const k = m[1].toLowerCase(); cv[k] = k === 'contact' ? m[2].split(/\s*\|\s*/).filter(Boolean) : m[2]; }
    else if ((m = /^#(?!#)\s*(.+)$/.exec(l))) { const type = sectionType(m[1]) || 'other'; cv.sections.push(s = { type, head: m[1] }); s[ENTRY[type] ? 'entries' : 'lines'] = []; }
    else if (!s) continue;
    else if ((m = /^##\s*(.*)$/.exec(l))) { const p = m[1].split('|').map(x => x.trim()); if (!s.entries) { s.entries = s.lines.map(t => ({ title: t, sub: '', date: '', bullets: [] })); delete s.lines; } s.entries.push({ title: p[0] || '', sub: p.length > 2 ? p.slice(1, -1).join(' | ') : (p[1] || ''), date: p.length > 2 ? p[p.length - 1] : '', bullets: [] }); }
    else if (s.entries) { if (!s.entries.length) s.entries.push({ title: '', sub: '', date: '', bullets: [] }); s.entries[s.entries.length - 1].bullets.push(l.replace(/^[-•]\s*/, '')); }
    else s.lines.push(l.replace(/^[-•]\s+/, ''));
  }
  return cv;
}
