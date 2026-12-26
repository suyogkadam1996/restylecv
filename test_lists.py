import zipfile,re,subprocess,os
from playwright.sync_api import sync_playwright
ok=lambda n,c,x='':print('OK  ' if c else 'FAIL',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=b.new_page(viewport={'width':1366,'height':900}); J=g.evaluate
    g.on('pageerror',lambda e:print('ERR',e)); g.on('dialog',lambda d:d.accept()); g.goto('file://'+os.path.abspath('../RestyleCV.html')); g.wait_for_timeout(400); g.click('#demo'); g.click('#create'); g.wait_for_timeout(300)
    up=lambda:(J('scrollTo(0,0)'),g.wait_for_timeout(200)); g.click('#ttabs [data-tab=text]')
    def sel(sec):  # select all bullets of a section's first entry
        J(f"""(()=>{{const x=content().filter(b=>b.dataset.sec.startsWith('{sec}')&&b.className!='h2'&&b.className!='entry'),i=x.length>3?3:x.length,s=getSelection();D.focus();s.setBaseAndExtent(x[0].firstChild,1,x[i-1].firstChild,2)}})()""".replace("b.dataset.sec.","(b.dataset.sec||'').")); g.wait_for_timeout(100); up()
    sel('experience'); g.click('#row3 [data-l=n]'); g.wait_for_timeout(100); ok('numbers',J("content().filter(b=>b.className=='n').map(b=>b.dataset.no).join()")=='1,2,3'); ok('button lit',g.get_attribute('#row3 [data-l=n]','aria-pressed')=='true'); g.screenshot(path='f1.png')
    J("(()=>{const x=content().filter(b=>b.className=='n')[1];D.focus();getSelection().selectAllChildren(x);getSelection().collapseToEnd()})()"); g.keyboard.press('Enter'); g.keyboard.type('New numbered line'); g.wait_for_timeout(700); ok('new line counts on',J("content().filter(b=>b.className=='n').map(b=>b.dataset.no).join()")=='1,2,3,4')
    sel('projects'); g.click('#row3 [data-l=n]'); g.wait_for_timeout(100); ok('second list starts at 1',J("content().filter(b=>b.className=='n').map(b=>b.dataset.no).join()")=='1,2,3,4,1,2,3')
    sel('summary'); g.click('#row3 [data-l=b]'); g.wait_for_timeout(100); ok('bullet on',J("content().find(b=>(b.dataset.sec||'').startsWith('summary')&&b.className!='h2').className")=='b'); sel('summary'); g.click('#row3 [data-l=b]'); g.wait_for_timeout(100); ok('bullet off',J("content().find(b=>(b.dataset.sec||'').startsWith('summary')&&b.className!='h2').className")=='line')
    for t in ['classic','photocolumn']:
        g.click('#ttabs [data-tab=look]'); g.select_option('#tfmt',t); g.wait_for_timeout(100)
        with g.expect_download() as d: g.click('#word')
        d.value.save_as(f'out/n_{t}.docx'); g.wait_for_timeout(300); ok(t+' self-test','all your text' in g.inner_text('#msg'))
        if t=='classic': g.screenshot(path='f2.png')
        g.click('#akeep'); subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir','out',f'out/n_{t}.docx'],capture_output=True); x=subprocess.run(['pdftotext','-layout',f'out/n_{t}.pdf','-'],capture_output=True,text=True).stdout; ok(t+' numbers in Word',len(re.findall(r'(?<!\d)1\. ',x))==2 and '4. ' in x,re.findall(r'(?<!\d)\d\. +\w+ \w+',x))
    subprocess.run('pdftoppm -r 80 -png -f 1 -l 1 -singlefile out/n_classic.pdf out/n_c',shell=True)
    g.click('#undo'); g.click('#undo'); g.wait_for_timeout(100); ok('undo keeps numbers',J("content().filter(b=>b.className=='n').length")>=4); g.mouse.move(900,600); g.mouse.wheel(0,900); g.wait_for_timeout(300); ok('in the small toolbar',g.is_visible('#squick [data-l=n]') and J("$('bar').offsetHeight")<62); up()
    ims=[]
    for k in ['mint','plum']:
        g.click(f'#edit .themes [data-t={k}]'); J("whatNext('Your Word file is in your downloads.')"); g.wait_for_timeout(80); g.locator('#after').screenshot(path=f'f_{k}.png'); g.click('#akeep')
    ok('name',J("document.querySelector('#edit .by').textContent")=='Developed by Suyog Kadam 779'); g.set_viewport_size({'width':390,'height':800}); J("whatNext('Your Word file is in your downloads.')"); ok('window fits a phone',J("(r=>r.left>=0&&r.right<=innerWidth)($('after').getBoundingClientRect())")); b.close()
