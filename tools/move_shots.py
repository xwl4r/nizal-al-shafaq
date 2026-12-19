"""Screenshots of the fight moments for a visual check: ninja move, homing chakra dash, a 30+ hit chain, air chase,
wall splat, leader switch, perfect parry, the skip button on a replayed ultimate and the gamepad focus on the title.
Writes tmp/mv_<name>.png at 844x390 (a phone in landscape), scale 2."""
import pw
from playwright.sync_api import sync_playwright
FIGHT="T.S.kind='quick';T.SURV=null;T.S.sp=4;T.startFight({op},{ar},1);T.G.intro=.001;T.run(.2);T.G.rdy=0;for(const s of['#call','#say','#ban'])document.querySelector(s).hidden=true;const[A,B]=T.G.f;A.p=[0,0,-{d}];B.p=[0,0,{d}];A.yaw=0;B.yaw=Math.PI;B.ai='dummy';T.G.dm=0;A.ck=100;A.set('idle');B.set('idle');T.run(.4);"
STUB="window.__gp={connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[window.__gp];"
with sync_playwright() as p:
    b=pw.launch(p);pg=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2,has_touch=True);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]));pg.on('console',lambda m:m.type=='error' and errs.append(m.text[:300]))
    pg.add_init_script('window.STOP=true;'+STUB);pg.goto(pw.TEST);pg.wait_for_function('window.T')
    E=lambda j:pg.evaluate('()=>{'+j+'}')
    F=lambda op=1,d=2,ar=0:FIGHT.format(op=op,d=d,ar=ar)
    def shot(n):
        E("for(const s of['#call','#say'])document.querySelector(s).hidden=true;T.R()");pg.screenshot(path=f'tmp/mv_{n}.png');print(n)
    E('T.S.hn=99;T.S.ctl=0;T.applyCtl()')
    E(F(1,2,0)+"A.mx=1;A.mz=0;A.act('jump');T.run(.13)");shot('ninja')
    E(F(2,6,1)+"A.mx=A.mz=0;A.act('dash');T.run(.16)");shot('dash')
    E(F(3,1.2,2)+"B.hp=1e6;B.d=Object.create(B.d);Object.defineProperty(B.d,'hp',{value:1e6});A.bf=Object.assign({},A.bf,{pd:1});for(let i=0;i<60*14&&A.cb<34;i++){const s=A.st;if(s==='atk'&&A.did&&A.t>=A.mv.c&&!A.mv.end)A.buf={a:'atk',t:.18};else if(s==='atk'&&A.mv.end&&A.did&&A.t>A.mv.h+.05)A.buf={a:'dash',t:.18};else if((s==='idle'||s==='air')&&!A.buf)A.buf={a:'atk',t:.18};T.step(1/60)}T.run(.05)")
    shot('combo')
    E(F(4,3,3)+"B.gnd=false;B.p[1]=2.2;B.v=[0,4,0];B.set('jug',[[0,'jug',30]]);B.hov=.4;A.mx=A.mz=0;A.act('dash');for(let i=0;i<60&&!(A.st==='atk'&&!A.gnd);i++)T.step(1/60);T.run(.06)");shot('chase')
    E(F(5,2,0)+"B.p=[0,0,14.6];A.p=[0,0,12.6];B.yaw=Math.PI;T.run(.8);A.strike(B,{dm:40,ty:'blow',kb:17});for(let i=0;i<60&&B.st!=='wall';i++)T.step(1/60);T.run(.04)");shot('wall')
    E(F(1,1.6,1)+"A.lsc=0;B.set('hit',[[0,'hunch',20]]);B.dur=.6;A.cb=6;A.cbT=1;A.act('switch');T.run(.12)");shot('switch')
    E(F(2,1,2)+"B.set('guard');B.pw=1;B.t=0;window.__px=A.strike(B,{dm:40,ty:'a'});T.run(.1)");shot('parry')
    # replayed ultimate: the skip button shows
    E("T.S.us=['layl'];T.S.me=3;"+F(1,2,3)+"A.ck=100;A.act('ult');for(let i=0;i<240&&!T.G.cine;i++)T.step(1/60);for(let i=0;i<400&&T.G.cine.t<2.2;i++)T.step(1/60);document.querySelector('#ban').hidden=true");shot('skip')
    for i in range(30):E('for(let i=0;i<20&&T.G.cine;i++)T.step(1/60)')
    E("T.S.me=0;T.goMenu();T.run(.4)")
    def btn(i,f=3):E(f"__gp.buttons[{i}].pressed=true;for(let k=0;k<{f};k++){{T.pad(1/60);T.step(1/60)}}__gp.buttons[{i}].pressed=false;T.pad(1/60);T.step(1/60)")
    btn(13);pg.wait_for_timeout(50);btn(13);pg.wait_for_timeout(300)
    print('focus',E("const e=document.querySelector('.gpf');return [document.querySelector('#app').className,e&&(e.id||e.textContent)]"))
    E("document.querySelector('#say').hidden=true;T.R()");pg.screenshot(path='tmp/mv_padfocus.png');print('padfocus')
    print('errors',errs)
    b.close()
