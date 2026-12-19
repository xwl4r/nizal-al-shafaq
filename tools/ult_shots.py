"""Fires every fighter's ultimate and saves one frame per shot (tmp/ult/<id>_<n>.png, a strip per fighter in
tmp/ult_<id>.png). Checks that each ultimate does damage, ends cleanly and that the skip button lands before the hit.
ULT_SIZE=WxH sets the viewport (default 844x390, a phone in landscape)."""
import os,sys,pw
from playwright.sync_api import sync_playwright
from d2 import grid
W,H=map(int,os.environ.get('ULT_SIZE','844x390').split('x'))
os.makedirs('tmp/ult',exist_ok=True);bad=0
def ok(c,m):
    global bad
    print('ok ' if c else 'BAD',m);bad+=0 if c else 1
with sync_playwright() as p:
    b=pw.launch(p);pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:500]));pg.on('console',lambda m:m.type=='error' and errs.append(m.text[:300]))
    pg.add_init_script('window.STOP=true');pg.goto(pw.TEST);pg.wait_for_function('window.T')
    E=lambda j:pg.evaluate('()=>{'+j+'}')
    E('T.S.us=[];T.S.mash=0')
    def fire(ci):
        E(f"T.S.me={ci};T.S.kind='quick';T.startFight({(ci+1)%6},{ci%4},1);T.G.intro=.001;T.run(.3);const[A,B]=T.G.f;B.ai=null;A.p=[0,0,-2];B.p=[0,0,1];A.yaw=0;B.yaw=Math.PI;A.ck=100;A.set('idle');B.set('idle');A.act('ult');for(let i=0;i<240&&!T.G.cine;i++)T.step(1/60)")
        return E("return T.G.cine?T.G.cine.k:null")
    for ci in range(7):
        k=fire(ci)
        if not k:ok(False,f'{ci} ultimate did not start');continue
        U=E(f"const U=T.ULT['{k}'];return {{D:U.D,H:U.H,K:U.K,s:U.s.map(x=>x[0])}}")
        hp0=E("return T.G.f[1].hp");sk=E("return document.querySelector('#skip').hidden")
        ts=[(U['s'][i]+(U['s'][i+1] if i+1<len(U['s']) else U['D']))/2 for i in range(len(U['s']))]
        # one more frame just after the hit
        ts=sorted(ts+[U['H']+.3]);names=[]
        for n,t in enumerate(ts):
            E(f"for(let i=0;i<2000&&T.G.cine&&T.G.cine.t<{t};i++)T.step(1/60)")
            if not E("return !!T.G.cine"):break
            # the banner and round calls hide on real-time timers, which this fast loop never waits for
            E("for(const s of['#call','#say'])document.querySelector(s).hidden=true;if(T.G.cine.t>1.3)document.querySelector('#ban').hidden=true")
            E('T.R()');nm=f'ult/{k}_{n}';pg.screenshot(path=f'tmp/{nm}.png');names.append(nm)
        E("for(let i=0;i<2000&&T.G.cine;i++)T.step(1/60);T.run(.5)")
        r=E("const[A,B]=T.G.f;return [B.hp,A.st,B.st,T.G.dark,!!T.G.sky,document.querySelector('#app').classList.contains('cine'),A.p[1]]")
        ok(r[0]<hp0-200 and not r[5] and r[3]==0 and not r[4] and r[6]<.01 and sk,f'{k}: damage {hp0-r[0]:.0f}, ends clean {r[1:]}, skip hidden on first view {sk}')
        grid(names,f'tmp/ult_{k}.png',min(4,len(names)),W//2,H//2)
    # second view: the skip button shows and jumps to the shot before the hit
    k=fire(3);E('for(let i=0;i<30;i++)T.step(1/60)')
    sh=E("return !document.querySelector('#skip').hidden")
    E("document.querySelector('#skip').click();T.step(1/60)")
    r=E(f"const C=T.G.cine;return [C.t,T.ULT[C.k].K,T.ULT[C.k].H,C.hit]")
    E("for(let i=0;i<2000&&T.G.cine;i++)T.step(1/60)")
    ok(sh and r[1]<=r[0]<r[2] and not r[3],f'skip shows on replay and jumps to shot K before the hit {sh} {r}')
    ok(not errs,f'console errors {errs[:3]}')
    b.close()
print('ALL OK' if not bad else 'FAILED',bad)
