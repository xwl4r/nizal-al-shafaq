"""Checks the game-feel and gameplay rules: python tools/feel_check.py
- blocked jutsu chips 10% and never kills; a blocked ultimate costs 80 guard and shoves hard; perfect parry slows time and punches the camera
- Eclipse's jutsu adds two flanking shadow crescents, and a sky strike in phase 2
- the ten Survival cards: leech, quick assist, iron parry, phantom dash, berserker
- best of 3: the end screen counts every round's seconds; dynamic resolution climbs back after smooth frames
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
    # best of 3 end screen time
    r=E("T.S.kind='quick';T.SURV=null;T.startFight(1,0,1);T.G.intro=.001;T.run(.2);T.G.tt=60;T.G.rn=2;T.G.time=69;T.G.over={w:T.G.f[0],t:3,r:'ko',rd:0};T.endScreen();return document.querySelector('#e-x div:nth-child(2) b').textContent")
    ok(r=='90',f'end screen counts all rounds ({r}s)')
    # dynamic resolution climbs back
    r=E("window.STOP=false;T.goMenu();T.RES=.5;let t=1000;for(let i=0;i<125;i++){T.frame(t);t+=16}window.STOP=true;return T.RES")
    ok(abs(r-.58)<.001,f'resolution recovers after 120 smooth frames ({r})')
    b.close()
ok(not errs,f'console errors {errs[:3]}')
print('FAILED' if fail else 'ALL OK',len(fail));sys.exit(1 if fail else 0)
