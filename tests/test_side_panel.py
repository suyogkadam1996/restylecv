from playwright.sync_api import sync_playwright
ok=lambda n,c,x='':print('OK  ' if c else 'FAIL',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=b.new_page(viewport={'width':1366,'height':768}); J=g.evaluate
    g.on('pageerror',lambda e:print('ERR',e)); g.on('dialog',lambda d:d.accept()); g.goto('file://'+__import__('os').path.abspath('../RestyleCV.html')); g.wait_for_timeout(500); g.click('#demo'); g.click('#tabs >> text=All'); g.wait_for_timeout(1200)
    g.click('#way [data-w=text]'); top=lambda q:J(f"document.querySelector('{q}').getBoundingClientRect().top"); a=top('#ptext'); g.mouse.move(800,500); g.mouse.wheel(0,1200); g.wait_for_timeout(300); ok('first page: left side stays',J('scrollY')>900 and top('#ptext')==a,[J('scrollY'),a]); g.screenshot(path='d1.png')
    J('scrollTo(0,0)'); g.click('#create'); g.wait_for_timeout(300); a=top('#secs'); g.mouse.move(900,500); g.mouse.wheel(0,1300); g.wait_for_timeout(300); y=J('scrollY'); ok('CV page: left side stays',y>900 and top('#secs')==a,[y,a]); ok('credit in view',J("(r=>r.bottom<=innerHeight+1&&r.top>0)(document.querySelector('#edit .by').getBoundingClientRect())")); g.screenshot(path='d2.png')
    g.mouse.move(150,400); g.mouse.wheel(0,2000); g.wait_for_timeout(300); s=J("document.querySelector('#edit .side').scrollTop"); ok('left side scrolls alone',s>0 and J('scrollY')==y,s); ok('app colors reachable',top('#edit .themes')<768); g.screenshot(path='d3.png')
    g.locator('#secs input[data-sec^=interests]').uncheck(); g.wait_for_timeout(200); ok('use it while scrolled down','Football' not in J('D.textContent') and J('scrollY')>800,J('scrollY'))
    g.set_viewport_size({'width':800,'height':900}); ok('small screens: normal',J("getComputedStyle(document.querySelector('#edit .side')).position")=='static'); b.close()
