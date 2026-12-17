"""Checks the Android layout and back handling in a desktop browser: python tools/inset_check.py
Opens the page as the app does (#apk), sets the inset variables MainActivity writes (a 48 px notch on the
left, a 20 px gesture bar at the bottom), screenshots title, settings, pick, fight, pause and the result
screen, and walks the back button: document.title must be ShafaqHome only on the title screen.
Writes tmp/ins_*.png."""
import pw
from playwright.sync_api import sync_playwright
INS="(s=>{s.setProperty(SIDE,'48px')})(document.documentElement.style)"
import sys
SIDE=sys.argv[1] if len(sys.argv)>1 else '--al'
INS=INS.replace('SIDE',repr(SIDE))
with sync_playwright() as p:
    b=pw.launch(p);pg=b.new_page(viewport={'width':844,'height':390},device_scale_factor=1,has_touch=True)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]));pg.on('console',lambda m:m.type=='error' and errs.append(m.text[:300]))
    pg.add_init_script('window.STOP=true');pg.goto(pw.TEST+'#apk')
    E=lambda j:pg.evaluate('()=>{'+j+'}')
    E(INS+";T.run(1)")
    def shot(n):E('T.R()');pg.screenshot(path=f'tmp/ins_{n}.png')
    back=[]
    def bk(tag):E('onBack()');back.append((tag,E('return document.title')))
    back.append(('title',E('return document.title')));shot('title')
    pg.tap('#title [data-go=set]');shot('set');bk('set>back')
    pg.tap('#m-q');E('T.run(.4)');shot('pick');back.append(('pick',E('return document.title')));bk('pick>back')
    pg.tap('#m-q');E('T.run(.3)');pg.tap('#pk .go');E('T.run(4)');shot('fight');bk('fight>back');shot('pause');bk('pause>back')
    E("T.G.intro=.001;T.run(.2);for(let k=0;k<3&&document.querySelector('#end').hidden;k++){T.G.f[1].hp=5;T.G.f[1].inv=0;T.G.f[1].set('idle');T.G.f[0].strike(T.G.f[1],{dm:99,ty:'blow'});T.run(7)}");shot('end');bk('end>back')
    b.close()
print('back:',back);print('errors',errs)
ok=all((t=='ShafaqHome')==(n in('title','set>back','pick>back','end>back')) for n,t in back)
print('back OK' if ok else 'back WRONG')
