import subprocess,os,re
from playwright.sync_api import sync_playwright
ok=lambda n,c,x='':print('OK  ' if c else 'FAIL',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=b.new_page(viewport={'width':1800,'height':1000}); J=g.evaluate
    g.on('pageerror',lambda e:print('ERR',e)); g.on('dialog',lambda d:d.accept()); g.goto('file://'+os.path.abspath('../RestyleCV.html')); g.wait_for_timeout(500)
    ok('icon in the tab',J("(async()=>{const i=new Image();i.src=document.querySelector('link[rel=icon]').href;await i.decode();return i.naturalWidth})()")==64)
    ok('28 formats',J("TEMPLATES.length")==28); g.click('#demo'); g.click('#tabs >> text=With photo'); g.wait_for_timeout(500); ok('in the group With photo',all(n in g.inner_text('#start') for n in('Bright column','Angles','Night column','Milestones'))); g.screenshot(path='h1.png')
    g.set_input_files('#photo','face.png'); g.wait_for_timeout(400); g.click('#create'); g.wait_for_timeout(300)
    J("D.querySelector('.name').textContent='Alexandra Konstantinopoulou-Venkataraman'"); J("done()")
    F="""()=>{const R=e=>e.getBoundingClientRect(),pg=D.children[0],ph=D.querySelector('.photo'),out=[];const bl=[...pg.querySelectorAll('.hd>*,.col>*')].filter(b=>b!==ph);
      if(ph){const a=R(ph.querySelector('img'));for(const x of bl){const r=document.createRange();r.selectNodeContents(x);for(const q of r.getClientRects())if(q.width>1&&q.left<a.right-1&&q.right>a.left+1&&q.top<a.bottom-1&&q.bottom>a.top+1){out.push('over photo: '+x.className);break}}}
      const an=pg.classList&&D.dataset.t=='angles'&&!ph;if(an&&(R(D.querySelector('.name')).top-R(pg).top)/R(pg).height*841.9<140)out.push('name under shape');const nm=D.querySelector('.name');if(D.dataset.t=='angles'&&nm.getClientRects&&(()=>{const r=document.createRange(),tx=nm.firstChild;let i=nm.textContent.indexOf('Konstantinopoulou');if(i<0)return 0;r.setStart(tx,i);r.setEnd(tx,i+17);return r.getClientRects().length>1})())out.push('word broken');const h=pg.querySelector('.hd');if(h&&h.offsetHeight<[...h.children].filter(x=>x!==ph).reduce((a,x)=>Math.max(a,x.offsetTop+x.offsetHeight),0))out.push('name outside band');
      for(const q of D.children){const a=R(q);for(const x of q.querySelectorAll('.hd>*,.col>*')){const r=R(x);if(r.right>a.right+1||r.bottom>a.bottom+1)out.push('outside page: '+x.className);if(x.scrollWidth>x.offsetWidth+2)out.push('too wide: '+x.className+x.scrollWidth+'>'+x.offsetWidth)}}return out}"""
    for t in ['bright','angles','night','milestones']:
        J("scrollTo(0,0)"); g.wait_for_timeout(150); g.select_option('#tfmt',t); bad=[]
        for name,o in {'normal':'{}','big square':"{pw:150,ps:'square'}",'upright':"{pw:150,ps:'rect'}",'small':"{pw:60}",'narrow margin':'{m:.4}','wide margin':'{m:1}','US':"{paper:'us'}",'numbers':'{num:1}','big text':'{size:12}'}.items():
            J(f"setLook({{pw:undefined,ps:undefined,m:undefined,size:9.5,paper:'a4',num:undefined}});setLook({o})"); x=J(F); 
            if x: bad.append((name,x[:3]))
        ok(t+' nothing overlaps',not bad,bad); J("setLook({pw:undefined,ps:undefined,m:undefined,size:9.5,paper:'a4',num:undefined})")
        for v,o in [('long',''),('square',"setLook({ps:'square',m:.4})"),('nophoto',"S.photo=null;setLook({ps:undefined,m:undefined})")]:
            J(o or '0'); n=J("D.children.length")
            with g.expect_download() as d: g.click('#word')
            f=f'out/{t}_{v}'; d.value.save_as(f+'.docx'); g.wait_for_timeout(250); y=J(F) if v=='nophoto' else []; ok(t+' '+v+' layout',not y,y); s='all your text' in g.inner_text('#msg'); g.click('#akeep')
            subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir','out',f+'.docx'],capture_output=True); w=int(re.search(r'Pages:\s+(\d+)',subprocess.run(['pdfinfo',f+'.pdf'],capture_output=True,text=True).stdout)[1]); ok(f'{t} {v} in Word',s and w==n,(s,n,w)); subprocess.run(['pdftoppm','-r','50','-png','-f','1','-l','2',f+'.pdf',f])
        g.set_input_files('#photo','face.png'); g.wait_for_timeout(300); J("setLook({})")
        J("window.print=()=>{}"); g.click('#pdf'); g.click('#akeep'); g.pdf(path=f'out/{t}_print.pdf',prefer_css_page_size=True,print_background=True); subprocess.run(['pdftoppm','-r','50','-png',f'out/{t}_print.pdf',f'out/{t}_print'])
    b.close()
