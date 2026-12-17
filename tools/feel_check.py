"""Checks the game-feel and gameplay rules: python tools/feel_check.py
- blocked jutsu chips 10% and never kills; a blocked ultimate costs 80 guard and shoves hard; perfect parry slows time and punches the camera
- Eclipse's jutsu adds two flanking shadow crescents, and a sky strike in phase 2
- the ten Survival cards: leech, quick assist, iron parry, phantom dash, berserker
- best of 3: the end screen counts every round's seconds; dynamic resolution climbs back after smooth frames
- menus: Low graphics drops the blur, entrance stagger, shards badge, pick info, palette purchase, end feats and XP bar, training lab
Exits non-zero on any failure."""
import sys
import pw
from playwright.sync_api import sync_playwright
fail=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c:fail.append(m)
FIGHT="T.S.kind='quick';T.SURV=null;T.startFight({op},0,1);T.G.intro=.001;T.run(.2);T.G.rdy=0;const[A,B]=T.G.f;A.p=[0,0,-1];B.p=[0,0,1];A.yaw=0;B.yaw=Math.PI;B.ai='dummy';"
with sync_playwright() as p:
    b=pw.launch(p);pg=b.new_page(viewport={'width':844,'height':390})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]));pg.on('console',lambda m:m.type=='error' and errs.append(m.text[:300]))
    pg.add_init_script('window.STOP=true');pg.goto(pw.TEST)
    E=lambda j:pg.evaluate('()=>{'+j+'}')
    F=lambda op=1:FIGHT.format(op=op)
    # guard and chip
    r=E(F()+"B.set('guard');B.pw=0;B.hp=5;const r=A.strike(B,{dm:100,ty:'a',jut:1});return [r,B.hp]")
    ok(r[0]==2 and r[1]==1,f'blocked jutsu chips but leaves 1 hp {r}')
    r=E(F()+"B.set('guard');B.pw=0;const h=B.hp;A.strike(B,{dm:100,ty:'a',jut:1});return h-B.hp")
    ok(abs(r-100*.1*1.13)<.01,f'blocked jutsu chips 10% ({r:.2f})')
    r=E(F()+"B.set('guard');B.pw=0;const h=B.hp;A.strike(B,{dm:40,ty:'a'});return h-B.hp")
    ok(r==0,'blocked normal hit deals no damage')
    r=E(F()+"B.ai=null;B.wG=true;B.set('guard');B.pw=0;B.gd=100;A.ck=100;A.act('ult');T.run(1.2);return [B.gd,Math.hypot(B.v[0],B.v[2]),A.st]")
    ok(r[0]<=25 and r[2]!='rush',f'blocked ultimate costs 80 guard {r}')
    r=E(F()+"B.set('guard');B.pw=1;B.t=0;const x=A.strike(B,{dm:40,ty:'a'});return [x,T.G.ts,T.G.tsT,T.G.punch]")
    ok(r[0]==2 and r[1]==.3 and r[2]>.1 and r[3]>=.45,f'perfect parry: slow-mo and camera punch {r}')
    # Eclipse jutsu
    r=E(F(1).replace('T.startFight(1','T.S.me=T.ECL;T.startFight(1')+"A.p=[0,0,-5];B.p=[0,0,5];A.ck=100;T.G.pr.length=0;A.act('jutsu');for(let i=0;i<30&&!T.G.pr.length;i++)T.step(1/60);return T.G.pr.map(q=>q.k+(q.w?'w':'')).sort().join()")
    ok(r=='cresw,cresw,falcon',f'Eclipse jutsu: falcon and two crescents ({r})')
    r=E("T.S.me=0;T.S.kind='quick';T.startFight(T.ECL,0,1,{boss:1});T.G.intro=.001;T.run(.2);T.G.rdy=0;const[A,B]=T.G.f;B.p=[0,0,3];A.p=[0,0,-3];B.ai={...T.G.f[1].ai,ag:0,gu:0,ju:0,ul:0};B.hp=B.d.hp*.4;T.step(1/60);B.ck=100;B.set('idle');T.G.pr.length=0;B.act('jutsu');for(let i=0;i<30&&!T.G.pr.some(q=>q.k==='falcon');i++)T.step(1/60);return [!!T.G.p2,T.G.pr.filter(q=>q.k==='sky').length]")
    ok(r[0] and r[1]==1,f'Eclipse phase 2 jutsu adds a sky strike {r}')
    E("T.S.me=0")
    # survival cards
    ok(E("return T.CARD.length")==10,'ten survival cards')
    E("T.S.kind='surv';T.SURV={n:1,hp:1000,b:{},c:{}};T.cardsUI()")
    ok(pg.locator('#cards .cd').count()==3,'card screen offers three')
    r=E("const S=T.SURV;for(const i of[5,6,7,8,9])T.cardPick(i);T.G.intro=.001;T.run(.2);T.G.rdy=0;const[A,B]=T.G.f;return [JSON.stringify(S.c),A.bf.ls,A.bf.qa,A.bf.ip,A.bf.pd,A.bf.bz,+A.bf.at.toFixed(3),A.d.hp,T.CH[T.S.me].hp]")
    ok(r[0]=='{"5":1,"6":1,"7":1,"8":1,"9":1}',f'cards recorded {r[0]}')
    ok(r[1]==.05 and r[2]==.65 and r[3]==1 and r[4]==1 and r[5]==1,f'card effects on the fighter {r[1:6]}')
    ok(r[6]==1.3 and r[7]==round(r[8]*.85),f'berserker: attack x1.3, max hp x0.85 {r[6:]}')
    r=E("const[A,B]=T.G.f;A.p=[0,0,-1];B.p=[0,0,1];A.yaw=0;B.yaw=Math.PI;B.set('idle');B.inv=0;A.hp=500;A.strike(B,{dm:100,ty:'a'});return A.hp-500")
    ok(r>0,f'leech heals on hit (+{r:.1f})')
    r=E("const[A]=T.G.f;A.set('idle');A.ck=0;A.mx=A.mz=0;const x=A.act('dash');return [x,A.st,A.ck]")
    ok(r[0] and r[1]=='dash' and r[2]==0,f'phantom dash costs no chakra {r}')
    r=E("const[A]=T.G.f;A.set('idle');A.scd=0;T.run(.1);const s=T.G.sup[0];if(s)s.on=false;A.scd=0;T.callSup(A);return A.scd")
    ok(abs(r-15*.65)<.01,f'quick assist cooldown {r}')
    r=E("const[A,B]=T.G.f;T.run(1);A.set('guard');A.pw=1;A.t=0;A.ck=0;A.hp=500;A.yaw=A.angTo();B.yaw=B.angTo();B.inv=0;B.strike(A,{dm:40,ty:'a'});return [A.ck,A.hp]")
    ok(r[0]==45 and r[1]==600,f'iron parry: +30 chakra on top of 15, +100 health {r}')
    ok(E("return !document.getElementById('sv').hidden&&document.querySelectorAll('#sv span').length")==5,'survival HUD shows the five upgrades')
    # fight HUD: guard bar, awakening timer, chakra notches state, combo timer, contextual buttons, readiness ring, phase 2 aura
    r=E("T.S.ctl=0;T.applyCtl();"+F()+"A.gd=30;A.aw=9;A.ck=80;A.cb=5;A.cbT=.75;T.R();const h=document.getElementById('h0').classList,q=s=>document.querySelector(s);return [h.contains('gv'),h.contains('glo'),h.contains('awo'),h.contains('c75'),q('#h0 .gdb i').style.transform,q('#h0 .awt i').style.transform,q('#cb s u').style.transform,q('#b-ul').style.getPropertyValue('--rq'),q('#b-ju').style.getPropertyValue('--rq')]")
    ok(r[:4]==[True,True,True,True],f'HUD states guard/low/awakening/ultimate-ready {r[:4]}')
    ok(r[4:7]==['scaleX(0.3)','scaleX(0.5)','scaleX(0.5)'],f'HUD bars follow guard, awakening and combo timer {r[4:7]}')
    ok(r[7]=='1.00' and r[8]=='1.00',f'readiness rings full at 80 chakra {r[7:]}')
    r=E("T.G.f[0].ck=21;T.G.f[0].aw=0;T.R();return [document.querySelector('#b-ju').style.getPropertyValue('--rq'),document.querySelector('#b-ul').style.getPropertyValue('--rq')]")
    ok(r==['0.75','0.28'],f'readiness rings track chakra toward 28 and 75 {r}')
    r=E("T.IN.g=true;T.R();const a=document.getElementById('b-at'),t=[a.classList.contains('grab'),a.textContent.trim()];T.IN.g=false;T.R();return t.concat([a.classList.contains('grab')])")
    ok(r[0] and r[1]==E("return LANGS.d[T.S.lang][LANGS.k.indexOf('grb')]") and not r[2],f'Attack shows Grab while Guard is held {r}')
    r=E("const A=T.G.f[0];A.set('blown');A.t=.4;A.p[1]=1.2;A.gnd=false;T.R();const j=document.getElementById('b-jp');return [j.classList.contains('rec'),j.textContent.trim()]")
    ok(r[0] and r[1]==E("return LANGS.d[T.S.lang][LANGS.k.indexOf('rcv')]"),f'Jump shows Recover when air recovery is possible {r}')
    r=E("T.startFight(T.ECL,3,1,{boss:1});T.G.intro=.001;T.run(.3);T.G.rdy=0;const B=T.G.f[1];B.hp=B.d.hp*.45;T.step(1/60);T.R();return [!!T.G.p2,document.getElementById('h1').classList.contains('p2'),document.getElementById('h1').classList.contains('awo')]")
    ok(r==[True,True,False],f'phase 2 aura on the boss bar, no timer for its permanent aura {r}')
    E("T.S.ctl=1;T.applyCtl()")
    # best of 3 end screen time
    r=E("T.S.kind='quick';T.SURV=null;T.startFight(1,0,1);T.G.intro=.001;T.run(.2);T.G.tt=60;T.G.rn=2;T.G.time=69;T.G.over={w:T.G.f[0],t:3,r:'ko',rd:0};T.endScreen();return document.querySelector('#e-x div:nth-child(2) b').textContent")
    ok(r=='90',f'end screen counts all rounds ({r}s)')
    # dynamic resolution climbs back
    r=E("window.STOP=false;T.goMenu();T.RES=.5;let t=1000;for(let i=0;i<125;i++){T.frame(t);t+=16}window.STOP=true;return T.RES")
    ok(abs(r-.58)<.001,f'resolution recovers after 120 smooth frames ({r})')
    # Phase 3: menu look, sounds, shards badge, pick info, end feats, training lab
    r=E("T.S.q=0;T.resize();const a=document.getElementById('app').classList.contains('lq'),f=getComputedStyle(document.querySelector('#end .sheet')).backdropFilter;T.S.q=1;T.resize();return [a,f,getComputedStyle(document.querySelector('#end .sheet')).backdropFilter]")
    ok(r==[True,'none','blur(10px)'],f'Low graphics drops the menu blur {r}')
    r=E("T.show(null);T.show('title');return document.getElementById('title').classList.contains('enter')")
    ok(r,'a screen gets the entrance class when it appears')
    pg.wait_for_timeout(900);ok(not E("return document.getElementById('title').classList.contains('enter')"),'and loses it after the stagger')
    ok(E("return ['uiBack','uiFight','uiErr','uiBuy'].every(k=>typeof T.SFX[k]==='function')"),'menu sounds back/fight/error/buy exist')
    r=E("T.S.sd=150;T.S.own=[];T.rkbUI();const m=document.querySelector('#rkb em'),a=[m.textContent,m.classList.contains('af')];T.S.sd=50;T.rkbUI();return a.concat([m.classList.contains('af')])")
    ok(r==['150',True,False],f'title shows Dusk Shards with a dot only when a palette is affordable {r}')
    r=E("T.S.kind='quick';T.S.me=2;T.S.slot='me';T.goPick('quick');T.S.me=2;T.pickUI();const q=s=>[...document.querySelectorAll(s)];return [q('#pk .stt s u').length,q('#pk .sty')[0].textContent,q('#pk .jul span')[0].textContent,q('#pk .jul span')[1].textContent,document.getElementById('pki').innerHTML===document.querySelector('#pk .inf').innerHTML,q('#pk [data-ar] .sgi').length,q('#pk [data-df] .sgi').length]")
    want=E("return [LANGS.d[T.S.lang][LANGS.k.indexOf('sy2')],LANGS.d[T.S.lang][LANGS.k.indexOf('ju')]+T.CH[2].ju,LANGS.d[T.S.lang][LANGS.k.indexOf('ul')]+T.CH[2].ul]")
    ok(r[0]==3 and r[1:4]==want and r[4] and r[5]==4 and r[6]==3,f'pick shows 3 stat bars, style, jutsu and ultimate, and arena/difficulty icons {r}')
    r=E("const i=T.S.sd;T.S.sd=500;T.S.own=[];T.S.me=0;T.skinTap(1);const a=[T.S.sd,T.S.own.includes('0:1')];T.S.sd=0;T.S.own=[];T.skinTap(2);return a.concat([T.S.own.length])")
    ok(r==[380,True,0],f'buying a palette spends shards, a short purse buys nothing {r}')
    r=E("T.S.kind='quick';T.SURV=null;T.startFight(1,0,1);T.G.intro=.001;T.run(.2);const A=T.G.f[0];A.npa=2;A.nct=0;A.ngb=1;A.ncl=0;T.G.flw=1;T.G.ulko=0;T.G.over={w:A,t:3,r:'ko',rd:0};T.endScreen();const x=document.querySelector('#e-g .xb i');return [document.querySelectorAll('#e-g .ft span').length,x.style.width,x.dataset.to]")
    pg.wait_for_timeout(150);w=E("return document.querySelector('#e-g .xb i').style.width")
    ok(r[0]==3 and r[1]!=r[2] and w==r[2],f'end screen: 3 feat badges, XP bar moves from the old value to the new {r} -> {w}')
    r=E("T.S.kind='train';T.G.lab=undefined;T.G.dm=0;T.startFight(2,0,1);T.run(.2);const v=()=>[document.getElementById('tlab').hidden,document.getElementById('tlt').hidden];const a=v();T.G.task=T.TASK.length;T.task();return a.concat(v())")
    ok(r==[True,False,False,False],f'training: lab bar hidden during the tutorial, shown once it is done {r}')
    r=E("document.querySelector('[data-dm=\"1\"]').click();const B=T.G.f[1];T.run(.3);return [T.G.dm,B.wG,B.st,document.querySelector('[data-dm=\"1\"]').classList.contains('sel')]")
    ok(r==[1,True,'guard',True],f'Auto-guard dummy holds guard {r}')
    r=E("document.querySelector('[data-dm=\"3\"]').click();const[A,B]=T.G.f;A.p=[0,0,-1];B.p=[0,0,1];let hit=0,mx=0;T.run(4,()=>{if(B.st==='atk'){hit=1;mx=Math.max(mx,B.step)}});return [T.G.dm,hit,mx]")
    ok(r[0]==3 and r[1] and r[2]>=3,f'Swap drill dummy attacks with long strings {r}')
    r=E("const[A,B]=T.G.f;A.p=[2,0,0];B.p=[-2,0,0];A.ck=60;document.querySelector('#tlab [data-go=\"rpos\"]').click();return [A.p[2],B.p[2],A.ck]")
    ok(r==[-3.2,3.2,60],f'Reset puts both fighters back, keeps chakra {r}')
    r=E("document.getElementById('tlt').click();const a=document.getElementById('tlab').hidden;T.S.kind='quick';T.startFight(1,0,1);return [a,document.getElementById('tlab').hidden,document.getElementById('tlt').hidden]")
    ok(r==[True,True,True],f'sliders button closes the lab; a normal fight hides both {r}')
    b.close()
ok(not errs,f'console errors {errs[:3]}')
print('FAILED' if fail else 'ALL OK',len(fail));sys.exit(1 if fail else 0)
