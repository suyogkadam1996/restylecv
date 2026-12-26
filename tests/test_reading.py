from playwright.sync_api import sync_playwright
ok=lambda n,c,x='':print('OK  ' if c else 'FAIL',n,x)
PASTE="""Ravi Kumar
B.Tech Computer Science Student
+91 98765 43210 | ravi.kumar@example.in | linkedin.com/in/ravikumar-example | Pune, Maharashtra
Date of Birth: 12 May 2004

Career Objective
To start as a software developer and learn from experienced teams.

Educational Qualification
B.Tech Computer Science, Example Institute of Technology, Pune   2022 - 2026
CGPA 8.4/10
Class XII, CBSE, Example School   2022
88%

Technical Skills
Languages: Java, Python, SQL
Tools: Git, Docker

Academic Projects
Library App (Java, MySQL)
- Built search and booking for 3,000 books.
- Wrote unit tests.
Attendance System
- Marks attendance with a QR code.

Internship
Software Intern, Example Soft Pvt Ltd   May 2025 - Jul 2025
- Fixed bugs in a billing app.

Personal Details
Languages known: English, Hindi, Marathi

Declaration
I declare that the information above is true to the best of my knowledge.
"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); c=b.new_context(viewport={'width':1440,'height':1000}); g=c.new_page(); J=g.evaluate; U='file://'+__import__('os').path.abspath('../RestyleCV.html')+''
    g.on('pageerror',lambda e:print('ERR',e)); g.on('dialog',lambda d:d.accept()); g.goto(U); g.wait_for_timeout(500)
    g.click('#create'); ok('asks for a CV','add your CV first' in g.inner_text('#err'))
    g.click('#way [data-w=text]'); g.click('#usetext'); ok('empty paste','paste the text' in g.inner_text('#err').lower()); g.fill('#ptext',PASTE); g.click('#usetext'); g.wait_for_timeout(400); print(J("cvToText(S.cv)"))
    g.click('#tabs >> text=India'); g.wait_for_timeout(300); g.screenshot(path='b1.png'); g.click('#create'); g.wait_for_timeout(300)
    H="content().filter(b=>b.className=='h2').map(b=>b.textContent)"; print(J(H)); ok('education before projects',J(H).index('Educational Qualification')<J(H).index('Academic Projects')); g.screenshot(path='b2.png',full_page=True)
    # every word kept, every template
    import re
    flat=lambda s:sorted(re.findall(r'\w+',s)); src=flat(J("blocksFrom(S.cv).map(b=>[...b.childNodes].map(n=>n.textContent).join(' ')).join(' ')")); bad=[]
    for t in J("TEMPLATES.map(t=>t.id)"):
        g.select_option('#tfmt',t); g.wait_for_timeout(40)
        if flat(J("content().map(b=>[...b.childNodes].map(n=>n.textContent).join(' ')).join(' ')"))!=src: bad.append(t)
    ok('no text lost in 28 templates',not bad,bad)
    # no photo -> no gap, no placeholder in file
    g.select_option('#tfmt','photocolumn'); 
    with g.expect_download() as d: (g.click('#word'),g.wait_for_timeout(300),g.click('#akeep'))
    d.value.save_as('out/nophoto.docx'); g.wait_for_timeout(200); import zipfile; z=zipfile.ZipFile('out/nophoto.docx'); ok('no placeholder in file',not any('media' in n for n in z.namelist())); ok('placeholder back on screen',J("!!D.querySelector('.photo.empty')"))
    g.set_input_files('#photo','face.png'); g.wait_for_timeout(500); ok('photo in editor',J("!D.querySelector('.photo.empty') && !!D.querySelector('.photo')"))
    # typing in both columns, undo, format switch, sections
    g.locator('#doc [data-flow=main] .b').first.click(); g.keyboard.press('End'); g.keyboard.type(' TYPED'); g.keyboard.press('Enter'); g.keyboard.type('new line'); g.wait_for_timeout(700); ok('typing main','TYPED' in J("D.textContent") and J("content().find(b=>b.textContent=='new line').className")=='b')
    g.locator('#doc [data-flow=side] .line').first.click(); g.keyboard.press('End'); g.keyboard.type(', C++'); g.wait_for_timeout(700); ok('typing side','C++' in J("D.querySelector('[data-flow=side]').textContent"))
    g.select_option('#tfmt','classic'); g.wait_for_timeout(100); ok('edits kept',all(x in J("D.textContent") for x in('TYPED','new line','C++')))
    g.click('#undo'); g.wait_for_timeout(100); ok('undo format',J("S.look.id")=='photocolumn'); g.click('#undo'); ok('undo text','C++' not in J("D.textContent"))
    J("document.head.append(Object.assign(document.createElement('style'),{textContent:'.tab[hidden]{display:flex!important}.bar.slim:not(.open) .tab{display:none!important}'}))")
    n=J(H); g.locator('#secs input[data-sec^=declaration]').uncheck(); g.wait_for_timeout(100); ok('section off','Declaration' not in J(H)); g.select_option('#tfmt','bars'); g.wait_for_timeout(80); g.locator('#secs input[data-sec^=declaration]').check(); g.wait_for_timeout(100); ok('section on, in order',J(H)[-1]=='Declaration',J(H))
    g.select_option('#newsec','awards'); g.click('#addsec button'); g.keyboard.type('Hackathon winner'); g.wait_for_timeout(700); ok('section added','Achievements' in J(H) and 'Hackathon winner' in J("D.textContent"))
    g.locator('#doc .b').first.click(click_count=3); g.locator('#sel [aria-label=Bold]').click(); g.locator('#accents [aria-label=Blue]').click(); g.click('#plus'); g.wait_for_timeout(100)
    with g.expect_download() as d: (g.click('#word'),g.wait_for_timeout(300),g.click('#akeep'))
    g.wait_for_timeout(300); ok('word test','all your text' in g.inner_text('#msg'))
    # pdf
    import subprocess; J("window.print=()=>{}"); g.select_option('#tfmt','photocolumn'); (g.click('#pdf'),g.click('#akeep')); g.pdf(path='out/print.pdf',prefer_css_page_size=True,print_background=True); print('pages',J("D.children.length"),subprocess.run("pdfinfo out/print.pdf|grep -E 'Pages|size:'; pdftoppm -r 60 -png -f 1 -l 1 -singlefile out/print.pdf out/print",shell=True,capture_output=True,text=True).stdout)
    g.click('#doc'); g.keyboard.press('Control+a'); g.keyboard.press('Delete'); g.wait_for_timeout(600); g.keyboard.type('Hi'); g.wait_for_timeout(600); ok('delete all','Hi' in J("D.textContent")); g.keyboard.press('Control+z'); g.keyboard.press('Control+z'); g.wait_for_timeout(100); ok('comes back','Hackathon' in J("D.textContent"))
    g.click('#back2'); g.wait_for_timeout(200); ok('back',g.is_visible('#start')); g.click('#resume'); g.wait_for_timeout(200); ok('continue','Hackathon' in J("D.textContent")); g.go_back(); g.wait_for_timeout(200)
    # rich paste (from Word, Docs, a chat)
    J("""(()=>{const d=new DataTransfer();d.setData('text/html','<h1>Lena Test</h1><p>lena@example.com | +49 170 1234567</p><h2>Experience</h2><h3>Engineer, Firm A</h3><p>2020 - 2024</p><ul><li>Built things.</li><li>Fixed things.</li></ul><h2>Education</h2><p><b>BSc Physics</b>, Uni</p>');d.setData('text/plain','x');$('ptext').value='';$('ptext').focus();$('ptext').dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}))})()"""); print(g.input_value('#ptext')); g.click('#usetext'); g.wait_for_timeout(200); print(J("cvToText(S.cv)"))
    # photo from a Word file, long CV, no sideways scroll, network lock
    from docx import Document; from docx.shared import Inches
    d=Document(); d.add_picture('face.png',width=Inches(1)); d.add_heading('Photo Person',0); d.add_paragraph('p@example.com'); d.add_heading('Experience',1); d.add_paragraph('Engineer, Firm 2020 - 2024'); d.save('cvs/E_photo.docx')
    J("S.photo=null"); g.click('#way [data-w=file]'); g.set_input_files('#cv','cvs/E_photo.docx'); g.wait_for_timeout(900); ok('photo found in file',J("!!S.photo"),g.inner_text('#finfo'))
    g.set_input_files('#cv','cvs/A_long.docx'); g.wait_for_timeout(1000); g.click('#tabs >> text=All'); g.wait_for_timeout(1500); g.screenshot(path='b3.png',full_page=True); g.click('#create'); g.wait_for_timeout(300); print('long pages',J("D.children.length"))
    g.set_viewport_size({'width':1100,'height':800}); g.wait_for_timeout(200); ok('no sideways scroll',J("document.documentElement.scrollWidth<=innerWidth")); ok('network blocked',J("fetch('https://example.com').then(()=>0,()=>1)")==1); b.close()
