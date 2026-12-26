// TEMPLATES: every look the app offers. The nine "Simple" ones are based on the theme files of
// RenderCV (MIT License, Copyright (c) 2023 Sina Atalay and contributors), rebuilt with fonts that Word has. All others are our own.
//   rule  full = line under a title, top = line above, bar = title on a colored bar, none
//   two   job title and company on two lines        head  top = across the page, main = inside the wide column
//   hero  band in the title color behind the name: y = where it starts, col = it starts beside the column
//   area  first color of the column, if it is not made from the title color
//   side  narrow column: which sections, width in points, side of the page, fill (tint, accent, or empty)
const NARROW = ['skills', 'languages', 'certificates', 'awards', 'interests', 'personal', 'references'];
const BASE = { font: 'Calibri', accent: '#004F90', align: 'left', nameSize: 26, nameBold: 1, headBold: 1, rule: 'none', bullet: '•', m: 0.65, size: 10.5, head: 'top' };
const T = (id, name, group, o) => ({ ...BASE, id, name, group, ...o });
const EDU_FIRST = ['summary', 'education', 'skills', 'projects', 'experience', 'certificates', 'awards'];
const TEMPLATES = [
  T('classic', 'Classic', 'Simple', { align: 'center', nameSize: 28, rule: 'full', top: 1 }),
  T('harvard', 'Harvard', 'Simple', { font: 'Cambria', accent: '#000000', align: 'center', nameSize: 25, headCenter: 1, rule: 'full', m: 0.55, top: 1 }),
  T('engineeringresumes', 'Engineering Resumes', 'Simple', { font: 'Cambria', accent: '#000000', align: 'center', nameSize: 25, nameBold: 0, rule: 'full' }),
  T('sb2nov', 'Sb2nov', 'Simple', { font: 'Times New Roman', accent: '#000000', align: 'center', nameSize: 28, rule: 'full', bullet: '◦', two: 1 }),
  T('moderncv', 'ModernCV', 'Simple', { font: 'Candara', nameSize: 25, nameBold: 0, headBold: 0, rule: 'top' }),
  T('engineeringclassic', 'Engineering Classic', 'Simple', { font: 'Segoe UI', nameSize: 27, nameBold: 0, headBold: 0, rule: 'full', size: 10 }),
  T('ink', 'Ink', 'Simple', { font: 'Garamond', accent: '#2A1852', nameSize: 30, caps: 1, two: 1, m: 0.6, size: 11.5 }),
  T('opal', 'Opal', 'Simple', { accent: '#00645A', align: 'center', headBold: 0, headCenter: 1, bullet: '◦', two: 1 }),
  T('ember', 'Ember', 'Simple', { nameFont: 'Cambria', accent: '#9B2319', align: 'center', nameSize: 28, headBold: 0, headCenter: 1, caps: 1, bullet: '◆', two: 1, m: 0.6 }),

  T('header', 'Color header', 'Modern', { accent: '#0F6E56', band: 'accent', nameSize: 28, two: 1, top: 1 }),
  T('sidecolumn', 'Side column', 'Modern', { font: 'Segoe UI', accent: '#0C447C', size: 9.5, nameSize: 26, head: 'main', two: 1, side: { types: NARROW, w: 178, pos: 'left', fill: 'tint', contact: 1 }, top: 1 }),
  T('timeline', 'Timeline', 'Modern', { accent: '#993556', nameSize: 28, two: 1, timeline: 1 }),
  T('halves', 'Two halves', 'Modern', { font: 'Segoe UI', accent: '#534AB7', size: 9.5, nameSize: 28, two: 1, headline: 1, line: 1, side: { types: [...NARROW, 'education', 'volunteering', 'publications'], w: 215, pos: 'right' } }),

  T('german', 'German style', 'With photo', { accent: '#444441', nameSize: 26, rule: 'full', photo: { at: 'right', w: 88, shape: 'rect' } }),
  T('photocolumn', 'Photo column', 'With photo', { font: 'Segoe UI', accent: '#0C447C', size: 9.5, nameSize: 27, head: 'main', two: 1, photo: { at: 'side', w: 112, shape: 'round' }, side: { types: NARROW, w: 182, pos: 'left', fill: 'accent', contact: 1 }, top: 1 }),
  T('photoband', 'Photo on top', 'With photo', { accent: '#993C1D', align: 'center', nameSize: 27, two: 1, photo: { at: 'top', w: 92, shape: 'round' }, deco: 'topband' }),
  T('roundlight', 'Round and light', 'With photo', { font: 'Segoe UI', accent: '#0F6E56', size: 9.5, nameSize: 26, two: 1, photo: { at: 'left', w: 78, shape: 'round' }, side: { types: NARROW, w: 172, pos: 'right', fill: 'tint', contact: 1 } }),

  T('bright', 'Bright column', 'With photo', { font: 'Segoe UI', accent: '#1C1B19', area: '#F6C445', size: 9.5, nameSize: 27, rule: 'thick', upper: 1, two: 1, hero: { y: 26, col: 1 }, photo: { at: 'corner', y: 22, w: 112, shape: 'round' }, side: { types: ['summary', ...NARROW], w: 176, pos: 'left', fill: 'tint', contact: 1 } }),
  T('angles', 'Angles', 'With photo', { font: 'Segoe UI', accent: '#14524A', area: '#FCEBDD', align: 'center', size: 9.5, nameSize: 21, head: 'side', two: 1, deco: 'angles', photo: { at: 'side', w: 116, shape: 'round', ring: 1 }, side: { types: ['summary', ...NARROW], w: 184, pos: 'left', fill: 'tint', contact: 1 } }),
  T('night', 'Night column', 'With photo', { font: 'Segoe UI', accent: '#2C7A8C', area: '#1F2A3C', size: 9.5, nameSize: 27, rule: 'full', upper: 1, two: 1, hero: { y: 18 }, photo: { at: 'edge', y: 12, w: 104, shape: 'round', ring: 1 }, side: { types: NARROW, w: 184, pos: 'left', fill: 'tint', contact: 1 } }),
  T('milestones', 'Milestones', 'With photo', { font: 'Segoe UI', accent: '#2E3A55', area: '#E9EAEE', size: 9.5, nameSize: 28, upper: 1, two: 1, timeline: 1, hero: { y: 0 }, photo: { at: 'corner', y: 34, w: 116, shape: 'round', ring: 1 }, side: { types: NARROW, w: 180, pos: 'left', fill: 'tint', contact: 1 } }),

  T('bigname', 'Big name', 'Creative', { font: 'Arial', accent: '#C2410C', size: 10, nameSize: 44, two: 1, line: 1 }),
  T('bars', 'Color bars', 'Creative', { accent: '#854F0B', nameSize: 30, rule: 'bar', two: 1 }),
  T('darksplit', 'Dark split', 'Creative', { font: 'Segoe UI', accent: '#26215C', size: 9.5, nameSize: 29, two: 1, band: 'accent', photo: { at: 'right', w: 82, shape: 'round' }, side: { types: NARROW, w: 165, pos: 'right' } }),
  T('pastel', 'Soft pastel', 'Creative', { accent: '#993556', nameSize: 30, two: 1, deco: 'circles' }),

  T('indiafresher', 'India Fresher', 'India', { accent: '#1F3864', nameSize: 24, align: 'center', rule: 'bar', soft: 1, order: EDU_FIRST }),
  T('indiaprofessional', 'India Professional', 'India', { accent: '#1F4E79', nameSize: 26, rule: 'full', upper: 1, two: 1, top: 1 }),
  T('indiacampus', 'India Campus', 'India', { font: 'Times New Roman', accent: '#1A1A1A', nameSize: 22, size: 10.5, align: 'center', rule: 'bar', soft: 1, upper: 1, m: 0.55, order: EDU_FIRST })
];
const GROUPS = ['Most preferred', 'Simple', 'Modern', 'With photo', 'Creative', 'India', 'All'];
const inGroup = g => TEMPLATES.filter(t => g === 'All' || (g === 'Most preferred' ? t.top : t.group === g));
const byId = id => TEMPLATES.find(t => t.id === id);
const FALLBACK = { 'Calibri': 'Carlito', 'Cambria': 'Caladea', 'Garamond': "'EB Garamond','Apple Garamond'", 'Times New Roman': "'Liberation Serif'", 'Arial': "'Liberation Sans',Helvetica", 'Georgia': 'Gelasio', 'Candara': "Optima,'Trebuchet MS'", 'Segoe UI': "'Helvetica Neue',Roboto" };
const SERIF = ['Cambria', 'Garamond', 'Times New Roman', 'Georgia'];
const stackOf = f => `'${f}',${FALLBACK[f] || 'Arial'},${SERIF.includes(f) ? 'serif' : 'sans-serif'}`;
const PAPER = { a4: { w: 595.3, h: 841.9, css: 'A4' }, us: { w: 612, h: 792, css: 'letter' } };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (h, p) => '#' + rgb(h).map(v => Math.round(v * p + 255 * (1 - p)).toString(16).padStart(2, '0')).join('');   // the color, made lighter
const light = h => { const [r, g, b] = rgb(h).map(v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.2; };
const ratio = (a, b) => { const L = x => { const [r, g, c] = rgb(x).map(v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * c; }, [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// The colored area of a template (column, header, bars or background): its name, its color, and text colors that stay readable on it.
const areaName = t => t.side && t.side.fill ? 'Column color' : t.band ? 'Header color' : t.rule === 'bar' ? 'Bar color' : t.deco ? 'Background color' : '';
function areaOf(look) { const t = byId(look.id), strong = t.band || (t.side && t.side.fill === 'accent') || (t.rule === 'bar' && !t.soft), c = look.col || t.area || (strong ? look.accent : mix(look.accent, 0.12)), dark = !light(c), text = dark ? '#FFFFFF' : '#1A1A1A'; return { c, text, head: dark ? '#FFFFFF' : ratio(look.accent, c) >= 3.5 ? look.accent : '#1A1A1A' }; }
const marginOf = look => (look.m || byId(look.id).m) * 72;
const photoOf = look => { const t = byId(look.id); return t.photo && { ...t.photo, w: look.pw || t.photo.w, shape: look.ps || t.photo.shape }; };
const lookOf = (t, paper) => ({ id: t.id, paper, font: t.font, size: t.size, line: 1.25, accent: t.accent });
