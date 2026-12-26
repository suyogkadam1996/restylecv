# Puts everything into ONE file, RestyleCV.html, so nothing has to be installed.
import base64, pathlib
r=pathlib.Path(__file__).parent; s=r/'src'; n=r/'node_modules'; t=lambda p:(s/p).read_text()
b64=lambda p:base64.b64encode((n/p).read_bytes()).decode()
fonts=''.join(f"@font-face{{font-family:'{f}';font-weight:200 900;src:url(data:font/woff2;base64,{b64(p)}) format('woff2')}}\n" for f,p in [('Figtree','@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2'),('Bricolage Grotesque','@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2')])
logo='<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><rect x="3" y="2" width="20" height="27" rx="3" style="fill:var(--c-acc)"/><path d="M8 10h10M8 15h10M8 20h6" style="stroke:var(--c-deep)" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="24" r="9" style="fill:var(--c-go)"/><path d="M20 24l3 3 5-6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
safe=lambda j:j.replace('</script','<\\/script').replace('<!--','<\\!--')
libs=[(n/p).read_text() for p in ['mammoth/mammoth.browser.min.js','pdfjs-dist/legacy/build/pdf.worker.min.js','pdfjs-dist/legacy/build/pdf.min.js']]
own='\n'.join(t(f) for f in ['credit.js','read.js','templates.js','page.js','word.js','example.js','ui.js'])
lic=(r/'THIRD_PARTY_LICENSES.txt').read_text().replace('--','- -')
own_lic='RestyleCV. Copyright (C) 2026 Suyog Kadam 779. Developed by Suyog Kadam 779.\nLicense: GNU AGPL, version 3, with one additional term: the credit "Developed by Suyog Kadam 779" must stay visible. Full text: LICENSE file, https://www.gnu.org/licenses/agpl-3.0.html'
scripts=f'<!--\n{own_lic}\n-->\n<!--\n{lic}\n-->\n<!-- Free libraries: mammoth (BSD-2-Clause) reads Word files, pdf.js (Apache-2.0) reads PDF files -->\n'+''.join(f'<script>{safe(j)}</script>\n' for j in libs)+'<script>\n'+safe(own)+'\n</script>'
h=t('index.html').replace('/*FONTS*/',fonts).replace('/*ICON*/',base64.b64encode((s/'icon.png').read_bytes()).decode()).replace('/*CSS*/',t('app.css')).replace('<!--LOGO-->',logo).replace('/*SCRIPTS*/',scripts)
(r/'RestyleCV.html').write_text(h); print(len(h)//1024,'KB')
