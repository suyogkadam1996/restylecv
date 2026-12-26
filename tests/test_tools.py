import zipfile,re,subprocess,os
from playwright.sync_api import sync_playwright
ok=lambda n,c,x='':print('OK  ' if c else 'FAIL',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=b.new_page(viewport={'width':1366,'height':900}); J=g.evaluate
    g.on('pageerror',lambda e:print('ERR',e)); g.on('dialog',lambda d:d.accept()); g.goto('file://'+os.path.abspath('../RestyleCV.html')); g.wait_for_timeout(500)
    tab=lambda t:(J('scrollTo(0,0)'),g.wait_for_timeout(150),g.click(f'#ttabs [data-tab={t}]'))
    def word(n):
        J('scrollTo(0,0)'); g.wait_for_timeout(150)
        with g.expect_download() as d: g.click('#word')
        d.value.save_as(f'out/{n}.docx'); g.wait_for_timeout(300); g.click('#akeep'); subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir','out',f'out/{n}.docx'],capture_output=True); subprocess.run(['pdftoppm','-r','72','-png','-f','1','-l','1','-singlefile',f'out/{n}.pdf',f'out/{n}']); pg=int(re.search(r'Pages:\s+(\d+)',subprocess.run(['pdfinfo',f'out/{n}.pdf'],capture_output=True,text=True).stdout)[1]); return zipfile.ZipFile(f'out/{n}.docx'),pg,'all your text' in g.inner_text('#msg')
    g.click('#demo'); g.wait_for_timeout(300); g.set_input_files('#photo','face.png'); g.wait_for_timeout(400); g.click('#create'); g.wait_for_timeout(300)
    ok('no area color in Classic',not g.is_visible('#areabox')); print('names',J("TEMPLATES.map(t=>areaName(t)&&t.id+':'+areaName(t)).filter(Boolean).join(', ')"))
    # column color + photo
    g.select_option('#tfmt','photocolumn'); g.wait_for_timeout(200); ok('column color offered',g.inner_text('#arealab')=='Column color'); g.screenshot(path='e1.png'); g.click('#areas [aria-label="Area: Peach"]'); g.wait_for_timeout(200)
    ok('dark text on light column',J("getComputedStyle(D.querySelector('[data-flow=side] .line')).color")=='rgb(26, 26, 26)'); ok('text color unchanged',J("getComputedStyle(D.querySelector('.name')).color")=='rgb(12, 68, 124)')
    tab('phototab'); g.screenshot(path='e2.png'); im=J("D.querySelector('.photo img').src"); 
    J("(e=>{e.value=2;e.dispatchEvent(new Event('input'))})(document.querySelector('#phototab [data-ph=zoom]'))"); g.wait_for_timeout(100); i2=J("D.querySelector('.photo img').src"); ok('zoom on the right',im!=i2); J("(e=>{e.value=0.1;e.dispatchEvent(new Event('input'))})(document.querySelector('#phototab [data-ph=x]'))"); ok('left/right',i2!=J("D.querySelector('.photo img').src")); ok('same on first page',J("document.querySelector('#padj [data-ph=zoom]').value")=='2')
    bx=g.locator('#doc .photo img').bounding_box(); v=J("[S.photo.x,S.photo.y]"); g.mouse.move(bx['x']+50,bx['y']+50); g.mouse.down(); g.mouse.move(bx['x']+30,bx['y']+30,steps=4); g.mouse.up(); g.wait_for_timeout(200); w=J("[S.photo.x,S.photo.y]"); ok('drag photo',w[0]>v[0] and w[1]>v[1],[v,w])
    g.select_option('#pshape','square'); J("(e=>{e.value=140;e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))})($('psize'))"); g.wait_for_timeout(200); ok('shape and size',J("(i=>i.offsetWidth==i.offsetHeight&&i.offsetWidth>180)(D.querySelector('.photo img'))")); g.screenshot(path='e3.png')
    z,n,t=word('w1'); ok('Word: color, photo',t and n==J("D.children.length") and 'FBE3CF' in z.read('word/header1.xml').decode() and any(x.endswith('photo.jpeg') for x in z.namelist()),n)
    # page tab
    tab('look'); g.select_option('#tfmt','classic'); tab('pagetab'); g.screenshot(path='e4.png'); g.select_option('#pmar','0.5'); g.select_option('#pgap','1.5'); g.check('#pnum'); g.select_option('#ppap','us'); g.wait_for_timeout(200); ok('page settings',J("[S.look.m,S.look.gap,S.look.num,S.look.paper].join()")=='0.5,1.5,true,us'); print(g.inner_text('#count')); app=J("D.children.length"); z,n,t=word('w2'); ok('Word: pages, numbers',t and n==app and 'word/footer1.xml' in z.namelist(),[app,n]); print(subprocess.run("pdftotext -layout out/w2.pdf - | grep -E '^ +[0-9] +/|/ [0-9]$'",shell=True,capture_output=True,text=True).stdout)
    tab('look'); g.select_option('#tfmt','sidecolumn'); ok('page settings kept',J("[S.look.m,S.look.gap,S.look.num].join()")=='0.5,1.5,true'); z,n,t=word('w3'); ok('Word: column format with settings',t and n==J("D.children.length"),n)
    tab('pagetab'); g.select_option('#pmar',''); g.select_option('#pgap','1'); tab('look'); g.select_option('#tfmt','classic')
    # text tab
    tab('text'); g.screenshot(path='e5.png'); H="content().filter(b=>b.className=='h2').map(b=>b.textContent)"
    g.locator('#doc .b',has_text='Built search').count(); L=g.locator('#doc .b').nth(3); L.click(); g.wait_for_timeout(200); ok('style shown',J("$('tstyle').value")=='b'); J('scrollTo(0,0)'); g.wait_for_timeout(200); q=J("content().filter(b=>b.className=='b')[3].textContent"); g.select_option('#tstyle','h2'); g.wait_for_timeout(200); ok('line became a section title',q in J(H),J(H)[:4]); g.click('#undo'); g.wait_for_timeout(100); ok('undone',q not in J(H))
    g.locator('#doc .b').first.click(click_count=3); J('scrollTo(0,0)'); g.wait_for_timeout(200); g.click('#sel [aria-label=Link]'); g.fill('#linkurl','example.com/work'); g.click('#linkok'); g.wait_for_timeout(200); ok('link set',J("D.querySelector('.b a')?.getAttribute('href')")=='https://example.com/work')
    z,n,t=word('w4'); ok('link in Word',t and 'https://example.com/work' in z.read('word/_rels/document.xml.rels').decode() and z.read('word/document.xml').decode().count('<w:hyperlink')>=4)
    g.locator('#doc .b').first.click(click_count=3); g.wait_for_timeout(100); J('scrollTo(0,0)'); g.wait_for_timeout(200); g.click('#sel [aria-label=Bold]'); g.click('#sel [aria-label="Remove bold, colors and sizes"]'); g.wait_for_timeout(200); ok('cleared',J("D.querySelector('.b').querySelectorAll('a,b,[style]').length")==0,J("D.querySelector('.b').innerHTML"))
    # find
    tab('find'); g.fill('#ffind','python'); g.click('#fnext'); ok('find',J("getSelection().toString()").lower()=='python',g.inner_text('#fmsg')); g.wait_for_timeout(200); J('scrollTo(0,0)'); g.wait_for_timeout(200); c0=J("D.textContent.match(/python/gi).length"); g.fill('#frep','Rust'); g.click('#fone'); g.wait_for_timeout(100); ok('replace one',J("D.textContent.match(/python/gi).length")==c0-1); J('scrollTo(0,0)'); g.wait_for_timeout(200); g.click('#fall'); ok('replace all',J("!/python/i.test(D.textContent)"),g.inner_text('#fmsg')); g.screenshot(path='e6.png')
    # all areas readable, all shapes in all photo formats
    bad=J("""TEMPLATES.filter(areaName).flatMap(t=>['#0C447C','#4A1D4F','#DCE9F5','#FBE3CF','#EBEBE8','#777777','#C8401B','#FFD400'].map(c=>{const a=areaOf({...lookOf(t,'a4'),col:c});return [t.id,c,ratio(a.text,c).toFixed(1),ratio(a.head,c).toFixed(1)]})).filter(x=>x[2]<4||x[3]<3.4)"""); ok('readable on every color',not bad,bad)
    tab('look')
    for t in ['german','photoband','roundlight','darksplit']:
        for s in ['round','square','rect']:
            J(f"S.look=lookOf(byId('{t}'),'a4');S.look.ps='{s}';S.look.pw=110;relayout()"); r=J("""(()=>{const i=D.querySelector('.photo img').getBoundingClientRect(),o=[...D.querySelectorAll('.page.first p:not(.photo)')].filter(p=>{const r=document.createRange();r.selectNodeContents(p);return [...r.getClientRects()].some(q=>q.width&&q.left<i.right-1&&q.right>i.left+1&&q.top<i.bottom-1&&q.bottom>i.top+1)}).map(p=>p.textContent.slice(0,30));return o})()"""); 
            if r: ok(f'{t} {s} overlap',False,r)
    z,n,t=word('w5'); ok('dark split upright in Word',t,n)
    b.close()
