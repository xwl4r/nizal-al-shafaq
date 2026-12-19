import pw
from playwright.sync_api import sync_playwright
from d2 import grid
def shot(pg,n):pg.evaluate('()=>T.R()');pg.screenshot(path=f'tmp/{n}.png')
with sync_playwright() as p:
    b=pw.launch(p)
    pg=b.new_page(viewport={'width':390,'height':760},device_scale_factor=1.3,has_touch=True);pg.on('pageerror',lambda e:print('ERR',str(e)[:900]));pg.add_init_script('window.STOP=true');pg.goto(pw.TEST)
    E=lambda j:pg.evaluate('()=>{'+j+'}')
    tk=lambda l:print(l,E("return [T.G.task,T.G.f[0].st,T.G.f[1].st,Math.round(T.G.f[0].ck),T.G.f[0].best].join()"))
    def tap(x):E(f"T.press('{x}');T.release('{x}')")
    E('T.S.ctl=1;T.applyCtl();T.run(1)');shot(pg,'w0');pg.tap('#m-q');E('T.run(1)');shot(pg,'w1');pg.tap('[data-slot=sp]');pg.tap('[data-c="5"]');shot(pg,'w2');pg.tap('#pk [data-go=back]')
    pg.tap('#m-r');E('T.run(.5)');pg.tap('#pk .go');E('T.run(.3)');tk('start')
    for x,y,nm in [(0,0,'cn'),(0,1,'cu'),(0,-1,'cd'),(1,0,'cs')]:
        E("T.G.f[0].p=[0,0,-1.5];T.G.f[1].p=[0,0,1];T.run(.4)");E(f"T.IN.x={x};T.IN.y={y}")
        n=0;t0=E("return T.G.task")
        while E("return T.G.task")==t0 and n<170:tap('at');E('T.run(.07)');n+=1
        if nm=='cn':shot(pg,'w3')
        E("T.IN.x=T.IN.y=0");tk(nm+f' {n*.07:.2f}s');E('T.run(2)')
    tap('ck');tap('jp');E('T.run(1)');tk('dash')
    E("T.press('ck');T.run(3.4);T.release('ck');T.run(.2)");tk('full')
    E("T.G.f[0].p=[0,0,-3];T.G.f[1].p=[0,0,2];T.run(.3)");tap('ck');tap('at');E('T.run(1.8)');tk('jutsu')
    for i in range(500):
        E('T.run(.05)')
        if E("return T.G.f[0].st==='hit'"):break
    shot(pg,'w4');tap('gd');E('T.run(.1)');tk('sub')
    E("T.run(1);T.G.f[0].scd=0;T.press('sp');T.run(.8)");shot(pg,'w5');tk('sup');E('T.run(4)')
    E("T.G.f[0].ck=100;T.G.f[0].st='idle';T.G.f[0].p=[0,0,-2];T.G.f[1].p=[0,0,1]");tap('ck');tap('ck');tap('at');E('T.run(1.9);for(let i=0;i<9;i++)T.press("at")');shot(pg,'w6');E('T.run(1);for(let i=0;i<900&&T.G.cine;i++)T.step(1/60);T.run(.5)');tk('ult')
    pg.tap('#pz');shot(pg,'w7');pg.tap('#pause [data-go=how]');shot(pg,'w8');pg.tap('#how .go');pg.tap('#pause [data-go=menu]');E('T.run(.3)')
    win="T.G.intro=.001;T.run(.2);for(let k=0;k<3&&document.querySelector('#end').hidden;k++){T.G.f[1].hp=5;T.G.f[1].inv=0;T.G.f[1].set('idle');T.G.f[0].strike(T.G.f[1],{dm:99,ty:'blow'});T.run(7)}"
    pg.tap('#m-t');E('T.run(.4)');pg.tap('#pk .go')
    for i in range(4):
        if i in(0,3):shot(pg,'w17' if i==0 else 'w18')
        pg.tap('#brk [data-go=tgo]')
        E("T.run(.5)");print('tour',i,E("return T.G.f[1].d.nm+' ar'+T.G.ar+' boss'+T.G.boss"))
        if i==3:E("T.run(2.4);T.run(1.5)");shot(pg,'w9')
        E(win);print(E("return document.querySelector('#e-t').textContent+' '+document.querySelector('#e-s').textContent"))
        if i==3:shot(pg,'w10')
        else:pg.tap('#e-go')
    pg.tap('#end [data-go=menu]');pg.tap('#m-s');E('T.run(.3)');pg.tap('#pk .go')
    for i in range(3):
        E("T.run(.5)");E(win);print(E("return document.querySelector('#e-s').textContent"))
        if i<2:
            pg.tap('#e-go')
            if i==0:shot(pg,'w19')
            pg.tap('#cards .cd >> nth=0');print('card',E("return JSON.stringify(T.SURV.b)+' hp'+Math.round(T.SURV.hp)"))
    shot(pg,'w11');pg.tap('#e-go');pg.tap('#cards .cd >> nth=0');E("T.run(3);const[a,b]=T.G.f;T.G.sup.forEach(s=>s&&(s.on=false));a.set('idle');b.set('idle');a.p=[0,0,-5];b.p=[0,0,5];a.ck=b.ck=100;T.S.me;")
    E("T.goMenu();T.S.me=0;T.S.op=1;T.S.kind='quick';T.startFight(1,3,1);T.run(2.6);const[a,b]=T.G.f;b.ai='dummy';a.ck=b.ck=100;a.p=[0,0,-5];b.p=[0,0,5];T.run(.2);a.act('jutsu');b.act('jutsu');T.run(1.5);T.press('at')");shot(pg,'w12');print('clash',E("return !!T.G.clash"))
    E("T.G.clash&&0;let n=0;while(T.G.clash&&n++<900)T.step(1/60);T.run(.5);T.startFight(0,2,1);T.run(2.6);T.G.f[0].hp=300;T.G.f[0].ck=100;T.G.f[1].ai='dummy';T.press('ck');T.run(2.2);T.release('ck');T.run(.6)");shot(pg,'w13')
    r=pg.evaluate("()=>{const r=document.querySelector('#b-at').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}");pg.touchscreen.tap(*r);E('T.run(.1)');print('pad',E("return T.G.f[0].st"))
    E("T.S.ctl=0;T.applyCtl();T.goMenu();T.S.kind='train';T.startFight(2,0,1);T.run(.3);T.G.task=4;T.G.f[0].p=[0,0,-2];T.G.f[1].p=[0,0,1]");tap('th');E('T.run(1)');tk('simple dash')
    E("T.G.task=6;T.G.f[0].ck=100;T.G.f[0].set('idle');T.G.f[0].p=[0,0,-3];T.G.f[1].p=[0,0,2];T.run(.2)");tap('ju');E('T.run(1.8)');tk('simple jutsu')
    E("T.G.task=9;T.G.f[0].ck=100;T.G.f[0].set('idle');T.G.f[1].set('idle');T.G.f[0].p=[0,0,-2];T.G.f[1].p=[0,0,1];T.run(.2)");tap('ul');E('T.run(1.9)');shot(pg,'w14');E('T.run(1);for(let i=0;i<900&&T.G.cine;i++)T.step(1/60);T.run(.5)');tk('simple ult')
    E("T.goMenu();T.S.kind='quick';T.startFight(3,1,1);T.run(2.4)");shot(pg,'w15');E('T.run(1.4)');shot(pg,'w16');E('T.S.ctl=1;T.applyCtl()')
    b.close()
grid([f'w{i}' for i in range(20)],'tmp/g.png',5,390,760)
