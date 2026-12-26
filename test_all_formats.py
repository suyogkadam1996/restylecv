import subprocess,sys,re,os
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
im=Image.new('RGB',(600,800),'#9FC2D8'); d=ImageDraw.Draw(im); d.ellipse((190,150,410,410),fill='#C98F6B'); d.ellipse((90,430,510,1100),fill='#2F4858'); d.rectangle((0,0,600,20),fill='#E24B4A'); im.save('face.png')
os.makedirs('out',exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=b.new_page(viewport={'width':1800,'height':1000}); J=g.evaluate
    g.on('pageerror',lambda e:print('ERR',e)); g.on('console',lambda m:print('CON',m.text[:200]) if m.type=='error' else None); g.on('dialog',lambda d:d.accept())
    g.goto('file://'+__import__('os').path.abspath('../RestyleCV.html')+''); g.wait_for_timeout(500); g.click('#demo'); g.wait_for_timeout(300); g.set_input_files('#photo','face.png'); g.wait_for_timeout(600); g.screenshot(path='a1.png')
    g.click('#create'); g.wait_for_timeout(300); g.screenshot(path='a2.png')
    for t in J("TEMPLATES.map(t=>t.id)"):
        J('scrollTo(0,0)'); g.wait_for_timeout(120); g.select_option('#tfmt',t); g.wait_for_timeout(120); n=J("D.children.length")
        with g.expect_download() as d: (g.click('#word'),g.wait_for_timeout(250),g.click('#akeep'))
        o=f'out/{t}.docx'; d.value.save_as(o); g.wait_for_timeout(200); ok='all your text' in g.inner_text('#msg')
        J("$('scale').style.transform='none';document.querySelector('.bar').style.position='static'"); g.locator('#doc .page').first.screenshot(path=f'out/{t}_app.png'); J("rescale()")
        subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir','out',o],capture_output=True); w=re.search(r'Pages:\s+(\d+)',subprocess.run(['pdfinfo',f'out/{t}.pdf'],capture_output=True,text=True).stdout)[1]
        subprocess.run(['pdftoppm','-r','72','-png','-f','1','-l','1','-singlefile',f'out/{t}.pdf',f'out/{t}_word']); print(t,'app',n,'word',w,'text',ok)
    b.close()
