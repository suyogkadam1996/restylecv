import subprocess,sys,os
from playwright.sync_api import sync_playwright
from PIL import Image
CV="""Rahul Sharma
Senior Data Analyst | Business Intelligence | Data Engineering
+91 90000 00000 | rahul.sharma@example.com | LinkedIn: linkedin.com/in/example-rahul-sharma | GitHub: github.com/example-rahul | Pune, Maharashtra, India

PROFESSIONAL SUMMARY
Results-driven Senior Data Analyst with 6+ years of experience in data analytics, business intelligence and process automation.

PROFESSIONAL EXPERIENCE
Senior Data Analyst, Nexora Technologies Pvt. Ltd., Pune, India   April 2023 - Present
- Developed and maintained 25+ interactive dashboards.

EDUCATION
BSc Statistics, Example University   2015 - 2018
"""
def side_lines(png,rects):  # is there ink at the outer edges of a title, above its line?
    m=Image.open(png).convert('L'); k=200/96; n=0
    for l,t,r,b,c in rects:
        for x0 in [r*k]+([l*k] if c else []):
            n+=any(m.getpixel((min(m.width-1,int(x0)+dx),int(y)))<250 for dx in range(-3,4) for y in range(int(t*k)+5,int(b*k)-8))
    return n
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=b.new_page(viewport={'width':1366,'height':900}); J=g.evaluate
    g.on('dialog',lambda d:d.accept()); g.goto('file://'+os.path.abspath(sys.argv[1])); g.wait_for_timeout(400); g.click('#way [data-w=text]'); g.fill('#ptext',CV); g.click('#usetext'); g.wait_for_timeout(200); g.click('#create'); g.wait_for_timeout(200); J("window.print=()=>{}"); print(J("D.querySelector('.contact').innerText"))
    for t in J("TEMPLATES.filter(t=>t.rule!='bar').map(t=>t.id)"):
        J(f"S.look=lookOf(byId('{t}'),'a4');relayout();0"); g.click('#pdf'); g.click('#akeep'); g.pdf(path='out/l.pdf',prefer_css_page_size=True,print_background=True); R=J("[...D.firstElementChild.querySelectorAll('.col[data-flow=main] .h2')].map(h=>{const p=h.closest('.page').getBoundingClientRect(),r=h.getBoundingClientRect(),z=p.width/D.firstElementChild.offsetWidth;return [(r.left-p.left)/z,(r.top-p.top)/z,(r.right-p.left)/z,(r.bottom-p.top)/z,getComputedStyle(h).textAlign=='center']})"); subprocess.run('pdftoppm -r 200 -png -f 1 -l 1 -singlefile out/l.pdf out/l_'+t,shell=True,stderr=subprocess.DEVNULL); print(t,side_lines(f'out/l_{t}.png',R),end=' | ')
    b.close()
