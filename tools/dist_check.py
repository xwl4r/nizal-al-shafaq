"""Checks the shipped bundle: python tools/dist_check.py [#apk]
Serves dist/ on localhost, blocks every other host (the game must run offline), opens the title screen,
starts a quick fight, and reports console errors, failed or outside requests, fonts in use, the music tracks
fetched (menu, then a battle track) and the frame.
Writes tmp/dist_title.png and tmp/dist_fight.png."""
import sys,threading,http.server,functools,socketserver
import pw
from playwright.sync_api import sync_playwright
H=sys.argv[1] if len(sys.argv)>1 else ''
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=socketserver.TCPServer(('127.0.0.1',0),functools.partial(Q,directory='dist'));port=srv.server_address[1]
threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{port}/'
bad=[];outside=[];errs=[];aud=[]
with sync_playwright() as p:
    b=pw.launch(p);pg=b.new_page(viewport={'width':844,'height':390},device_scale_factor=1,has_touch=True)
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) or r.request.url.startswith('data:') else (outside.append(r.request.url),r.abort()))
    pg.on('console',lambda m:m.type=='error' and errs.append(m.text[:300]))
    pg.on('pageerror',lambda e:errs.append('PAGE '+str(e)[:300]))
    pg.on('requestfailed',lambda r:bad.append(r.url))
    pg.on('response',lambda r:r.status>=400 and bad.append(f'{r.status} {r.url}'))
    pg.on('response',lambda r:'/audio/' in r.url and r.status==200 and aud.append(r.url.rsplit('/',1)[1]))
    pg.goto(base+'index.html'+H);pg.wait_for_function('()=>!window.ATLW&&document.getElementById("load").hidden',timeout=120000)
    pg.wait_for_timeout(1500)
    fonts=pg.evaluate("()=>[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.weight)")
    pics=pg.evaluate("()=>[...document.querySelectorAll('img')].filter(i=>i.src).map(i=>i.complete&&i.naturalWidth>0)")
    pg.screenshot(path='tmp/dist_title.png')
    pg.click('#m-q');pg.wait_for_timeout(800);pg.click('#pk .go');pg.wait_for_timeout(5000)
    hud=pg.evaluate("()=>[...document.querySelectorAll('#hud img')].map(i=>i.complete&&i.naturalWidth>0)")
    pg.screenshot(path='tmp/dist_fight.png');b.close()
srv.shutdown()
print('console errors',len(errs),errs[:5]);print('failed requests',bad);print('outside requests (blocked)',outside)
print('fonts loaded',sorted(set(fonts)));print('music loaded',aud);print('hud portraits ok',hud,'other imgs ok',pics)
nomus=not('menu.mp3' in aud and any(a.startswith('battle') for a in aud))
if nomus:print('FAIL music tracks not loaded')
sys.exit(1 if errs or bad or outside or nomus else 0)
