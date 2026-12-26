import zipfile,re,subprocess,json
from playwright.sync_api import sync_playwright
ok=lambda n,c,x='':print('OK  ' if c else 'FAIL',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); c=b.new_context(viewport={'width':1366,'height':768}); c.grant_permissions(['clipboard-read','clipboard-write']); g=c.new_page(); J=g.evaluate; U='file://'+__import__('os').path.abspath('../RestyleCV.html')+''
    g.on('pageerror',lambda e:print('ERR',e)); g.on('dialog',lambda d:d.accept()); g.goto(U); g.wait_for_timeout(600); g.click('#demo'); g.wait_for_timeout(400)
    r=J("[$('bigmini').getBoundingClientRect().bottom,$('create').getBoundingClientRect().top,$('create').getBoundingClientRect().bottom,innerHeight]"); ok('button below the CV',r[1]>=r[0] and r[2]<=r[3],r); g.screenshot(path='c1.png')
    H="content().filter(b=>b.className=='h2').map(b=>b.textContent)"
    g.click('#create'); g.wait_for_timeout(300); g.screenshot(path='c2.png')
    J("document.head.append(Object.assign(document.createElement('style'),{textContent:'.tab[hidden]{display:flex!important}.bar.slim:not(.open) .tab{display:none!important}'}))")
    # slim toolbar
    h0=J("document.documentElement.scrollHeight"); g.mouse.move(800,600); g.mouse.wheel(0,900); g.wait_for_timeout(300); r=J("[$('bar').className,$('bar').offsetHeight,document.documentElement.scrollHeight,scrollY]"); ok('toolbar small',r[0]=='bar slim' and r[1]<62 and abs(r[2]-h0)<2,r); g.screenshot(path='c3.png')
    g.click('#stools'); g.wait_for_timeout(100); ok('tools open',J("$('bar').offsetHeight")>150); g.screenshot(path='c4.png'); g.mouse.wheel(0,300); g.wait_for_timeout(300); ok('closes on scroll',J("$('bar').offsetHeight")<60); g.mouse.wheel(0,-3000); g.wait_for_timeout(300); ok('big again on top',J("$('bar').className")=='bar')
    # align
    al=lambda n:(g.wait_for_timeout(250),g.locator(f'#bar [data-a={n}]:visible').first.click())
    g.locator('#doc .b').first.click(); al('right'); g.wait_for_timeout(100); ok('line right',J("content().filter(b=>b.dataset.al=='right').length")==1); ok('button lit',g.get_attribute('#row3 [data-a=right]','aria-pressed')=='true')
    g.locator('#doc [data-sec^=projects].b').first.click(); J("scrollTo(0,0)"); g.wait_for_timeout(200); g.select_option('#alfor','sec'); al('center'); g.wait_for_timeout(100); ok('section only',J("content().every(b=>(b.dataset.al=='center')==(/^projects/.test(b.dataset.sec||'')&&b.className!='h2'))"))
    g.locator('#doc [data-sec^=summary].line').first.click(); al('justify'); g.locator('#doc .contact').click(); g.select_option('#alfor','line'); al('left'); g.wait_for_timeout(100)
    with g.expect_download() as d: (J('scrollTo(0,0)'),g.wait_for_timeout(200),g.click('#word'))
    d.value.save_as('out/al.docx'); g.wait_for_timeout(400); ok('what next',g.is_visible('#after')); g.screenshot(path='c5.png'); g.click('#akeep'); ok('word self-test','all your text' in g.inner_text('#msg'),g.inner_text('#msg'))
    x=zipfile.ZipFile('out/al.docx').read('word/document.xml').decode(); ok('alignment in Word',all(f'<w:jc w:val="{v}"/>' in x for v in('left','center','right','both')))
    subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir','out','out/al.docx'],capture_output=True); subprocess.run(['pdftoppm','-r','70','-png','-f','1','-l','1','-singlefile','out/al.pdf','out/al'])
    g.select_option('#tfmt','sidecolumn'); g.wait_for_timeout(100); ok('alignment kept in other format',J("content().filter(b=>b.dataset.al=='center').length")>3); g.select_option('#tfmt','classic')
    # sections: move, entry; lines: move
    a=J(H); J('scrollTo(0,0)'); g.wait_for_timeout(150); g.get_by_label('Move section up: Education').click(); g.wait_for_timeout(100); z=J(H); ok('section moved',z.index('Education')==a.index('Education')-1,z); g.select_option('#tfmt','ember'); g.wait_for_timeout(100); ok('order kept',J(H)==z)
    g.get_by_label('Add an entry: Experience').click(); g.wait_for_timeout(100); g.keyboard.type('Senior Data Engineer'); g.wait_for_timeout(600); ok('entry added',J("content().find(b=>b.className=='entry').querySelector('b').textContent")=='Senior Data Engineer')
    g.locator('#doc .entry .s').first.click(); ok('bracket selected',J("getSelection().toString()")=='[Company, city]')
    e="content().filter(b=>/^experience/.test(b.dataset.sec)&&b.className=='entry').map(b=>b.querySelector('b').textContent)"; q=J(e); g.locator('#doc .entry').first.click(); J('scrollTo(0,0)'); g.wait_for_timeout(200); g.click('#mdown'); g.wait_for_timeout(100); w=J(e); ok('job moved with its lines',w[1]==q[0] and w[0]==q[1] and J("content()[content().findIndex(b=>b.textContent.startsWith('Senior Data'))+1].textContent").startswith('[What'),w)
    with g.expect_download() as d: (J('scrollTo(0,0)'),g.wait_for_timeout(200),g.click('#word'))
    g.wait_for_timeout(300); ok('bracket note','brackets' in g.inner_text('#afterp'),g.inner_text('#afterp')); g.click('#akeep')
    ok('no More menu',g.locator('#morebtn').count()==0 and [x.strip() for x in g.locator('.head button').all_inner_texts()]==['Save as PDF','Download Word file']); g.set_input_files('#photo','face.png'); g.wait_for_timeout(400)
    # new CV
    J("whatNext('x')"); g.click('#anew'); g.wait_for_timeout(400); ok('new CV: home and empty',g.is_visible('#start') and J("S.cv===null") and not g.is_visible('#resume'))
    g.click('#demo'); g.wait_for_timeout(300); g.click('#create'); g.wait_for_timeout(300)
    J("whatNext('x')"); g.click('#ahome'); g.wait_for_timeout(300); ok('home keeps CV',g.is_visible('#start') and J("!!S.cv") and g.is_visible('#resume'))
    g.click('#way [data-w=text]'); ok('start new is gone',g.locator('#way button').count()==2); g.click('#resume'); g.wait_for_timeout(200)
    # credit
    ok('credit twice',J("[...document.querySelectorAll('.by')].map(x=>x.textContent)")==['Developed by Suyog Kadam 779']*2)
    J("document.querySelectorAll('.by').forEach(x=>x.remove())"); g.wait_for_timeout(50); J("document.querySelector('#edit .by').textContent='Someone'"); J("document.querySelector('#edit .by').style.display='none'"); g.wait_for_timeout(100); ok('credit comes back',J("document.querySelector('#edit .by').offsetHeight>0 && document.querySelector('#edit .by').textContent=='Developed by Suyog Kadam 779'"))
    # themes: contrast
    print(J("""Object.entries(THEMES).map(([k,t])=>{const L=h=>{const a=rgb(h).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]},r=(a,b)=>{const[x,y]=[L(a),L(b)].sort((p,q)=>q-p);return +((x+.05)/(y+.05)).toFixed(1)},c=t.c;return k+' '+[r('#ffffff',c.deep2),r(c.mut,c.deep2),r('#ffffff',c.go),r(c.accink,c.acc),r(c.sub,c.ground),r('#1D2B2A',c.soft),r(c.acc,c.deep),r(c.deep,c.ground)].join(' ')})""")); g.click('#back2'); g.wait_for_timeout(300)
    import os; from PIL import Image; I=[]
    for k in J("Object.keys(THEMES)"): g.click(f'#start .themes [data-t={k}]'); g.wait_for_timeout(60); g.screenshot(path=f'out/th_{k}.png'); I.append(Image.open(f'out/th_{k}.png').convert('RGB').resize((683,384)))
    W=Image.new('RGB',(683*3,384*3),'white'); [W.paste(m,((i%3)*683,(i//3)*384)) for i,m in enumerate(I)]; W.save('/tmp/th.png')
    g.goto(U); g.wait_for_timeout(300); ok('theme remembered',J("store.get('theme')")=='olive'); b.close()
