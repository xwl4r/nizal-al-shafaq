"""Screenshots of the menus and the fight HUD for a visual check: python tools/ui_shots.py [land|port]
Set UI_LANG=ar (or any language code) to shoot another language; files then end in _ar.
Writes tmp/ui_<orientation>_<name>.png: title, pick, hud (guard, combo, awakening, chakra), grab, recover,
boss (Eclipse phase 2), cards (Survival), end, train (lab bar)."""
import sys,os
LG=os.environ.get('UI_LANG','')
import pw
from playwright.sync_api import sync_playwright
VP={'land':(844,390),'port':(390,844)}
with sync_playwright() as p:
    b=pw.launch(p)
    for o in sys.argv[1:] or ['land','port']:
        w,h=VP[o];pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1.5,has_touch=True)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]));pg.on('console',lambda m:m.type=='error' and errs.append(m.text[:300]))
        pg.add_init_script('window.STOP=true'+(";localStorage.setItem('shafaq',JSON.stringify({lang:'%s'}))"%LG if LG else ''));pg.goto(pw.TEST)
        E=lambda j:pg.evaluate('()=>{'+j+'}')
        def snap(n):print(n,flush=True);pg.screenshot(path=f'tmp/ui_{o}_{n}{"_"+LG if LG else ""}.png',animations='disabled',timeout=90000)
        def shot(n,t=.6):E(f'T.run({t});T.R()');pg.wait_for_timeout(450);snap(n)
        E("T.S.sd=260;T.S.xp=500;T.S.ctl=0;T.applyCtl();T.goMenu()");shot('title')
        pg.tap('#m-q');shot('pick')
        FIGHT="T.S.kind='quick';T.S.me=0;T.startFight(1,0,1);T.G.intro=.001;T.run(.3);T.G.rdy=0;T.run(.1);const[A,B]=T.G.f;B.ai='dummy';A.p=[0,0,-1.6];B.p=[0,0,1.6];"
        E(FIGHT+"A.gd=30;B.gd=72;A.ck=82;B.ck=40;A.aw=11;A.hp=A.d.hp*.38;A.cb=14;A.cbT=.9;A.cbD=420;A.sub=2;A.subT=4.5")
        E('T.R()');pg.wait_for_timeout(450);snap('hud')
        E("T.IN.g=true;T.R()");pg.wait_for_timeout(200);snap('grab');E("T.IN.g=false")
        E("const A=T.G.f[0];A.set('blown');A.t=.4;A.p[1]=1.4;A.gnd=false;T.R()");pg.wait_for_timeout(200);snap('recover')
        E("T.startFight(T.ECL,3,1,{boss:1});T.G.intro=.001;T.run(.3);T.G.rdy=0;const B=T.G.f[1];B.hp=B.d.hp*.45;T.step(1/60);T.run(1.6)");E('T.R()');pg.wait_for_timeout(450);snap('boss')
        E("T.S.kind='surv';T.SURV={n:2,hp:900,b:{},c:{5:1,9:2}};T.G.over=null;T.cardsUI()");shot('cards',.1)
        E("T.S.kind='quick';T.SURV=null;T.startFight(1,0,1);T.G.intro=.001;T.run(.2);const A=T.G.f[0];A.npa=2;A.nct=3;A.ngb=1;A.ncl=1;A.best=23;T.G.flw=1;T.G.ulko=1;T.G.over={w:A,t:3,r:'ko',rd:0};T.endScreen()");shot('end',1.5)
        E("T.goMenu();T.S.kind='train';T.startFight(2,0,1);T.run(.3);T.G.task=10;T.task();T.run(1.6);T.G.f[1].hp*=.6;document.querySelector('#call').hidden=true");shot('train',.1)
        print(o,'errors',errs)
        pg.close()
    b.close()

