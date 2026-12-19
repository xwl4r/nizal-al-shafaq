"""Checks the Storm-style movement and combat loop: python tools/move_check.py
- ninja move: jump with the stick sideways circles the foe, back flips away, projectiles pass through, it cancels into a dash
- free run: sprint after half a second, hard stop; back dash snaps away; homing chakra dash bows into an arc
- chakra dash cancel from a landed hit, air chase into an air string, wall splat, substitution counter window
- leader switch swaps the fighter (health share, combo) and dashes in; buffered input waits through recovery
Exits non-zero on any failure."""
import sys
import pw
from playwright.sync_api import sync_playwright
fail=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c:fail.append(m)
FIGHT="T.S.kind='quick';T.SURV=null;T.S.sp=4;T.startFight({op},0,1);T.G.intro=.001;T.run(.2);T.G.rdy=0;const[A,B]=T.G.f;A.p=[0,0,-{d}];B.p=[0,0,{d}];A.yaw=0;B.yaw=Math.PI;B.ai='dummy';T.G.dm=0;A.ck=100;A.set('idle');B.set('idle');"
with sync_playwright() as p:
    b=pw.launch(p);pg=b.new_page(viewport={'width':844,'height':390})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]));pg.on('console',lambda m:m.type=='error' and errs.append(m.text[:300]))
    pg.add_init_script('window.STOP=true');pg.goto(pw.TEST)
    E=lambda j:pg.evaluate('()=>{'+j+'}')
    F=lambda op=1,d=2:FIGHT.format(op=op,d=d)
    # ninja move sideways: A at z=-2 facing +z; stick to +x (fighter's left) circles the foe
    r=E(F()+"A.mx=1;A.mz=0;const x=A.act('jump'),s=A.st,a0=Math.atan2(A.p[0]-B.p[0],A.p[2]-B.p[2]);let mh=0,n=0;T.run(.5,()=>{mh=Math.max(mh,A.p[1]);if(A.st==='evade')n++});const a1=Math.atan2(A.p[0]-B.p[0],A.p[2]-B.p[2]);return [x,s,+(a1-a0).toFixed(2),+A.dist().toFixed(2),+mh.toFixed(2),n,A.st]")
    ok(r[0] and r[1]=='evade','jump + sideways stick starts a ninja move')
    ok(abs(r[2])>.7 and abs(r[3]-4)<.5,f'it circles the foe (angle {r[2]}, distance {r[3]})')
    ok(.2<r[4]<.8 and 12<r[5]<26 and r[6]=='idle',f'low snappy arc: peak {r[4]} m, {r[5]} frames, lands to {r[6]}')
    r=E(F()+"A.mx=0;A.mz=-1;A.act('jump');const s=A.st,d0=A.dist();T.run(.25);return [s,A.esd,+(A.dist()-d0).toFixed(2)]")
    ok(r[0]=='evade' and r[1]==0 and r[2]>1.5,f'jump + back stick back flips away {r}')
    r=E(F()+"A.mx=0;A.mz=1;A.act('jump');return A.st")
    ok(r=='air','jump toward the foe is a normal jump')
    r=E(F(1,5)+"A.mx=1;A.mz=0;A.act('jump');const h=B.strike(A,{dm:50,ty:'a',pr:1,jut:1}),m=B.strike(A,{dm:20,ty:'a'});return [h,m]")
    ok(r[0]==0,f'projectiles pass through a ninja move ({r[0]})')
    r=E(F()+"A.mx=1;A.mz=0;A.act('jump');T.run(.13);A.mx=A.mz=0;const x=A.act('dash');return [x,A.st,A.gnd]")
    ok(r[0] and r[1]=='dash',f'ninja move cancels into a chakra dash {r}')
    # free run, sprint, hard stop
    r=E(F(1,8)+"T.IN.x=1;let v0=0,v1=0,s0,s1;T.run(.25,()=>{});v0=Math.hypot(A.v[0],A.v[2]);s0=A.spr;T.run(.6);v1=Math.hypot(A.v[0],A.v[2]);s1=A.spr;T.IN.x=0;T.run(.25);const v2=Math.hypot(A.v[0],A.v[2]);return [+v0.toFixed(1),s0,+v1.toFixed(1),s1,+v2.toFixed(2),+A.d.sp.toFixed(1)]")
    ok(r[0]>=r[5]*.9 and not r[1],f'run reaches full speed in a quarter second ({r[0]} of {r[5]})')
    ok(r[3] and r[2]>r[5]*1.2,f'sprint after half a second ({r[2]})')
    ok(r[4]<1,f'hard stop ({r[4]})')
    # back dash and the homing dash arc
    r=E(F(1,2)+"A.mx=0;A.mz=-1;const d0=A.dist();A.act('dash');const s=A.st,bd=A.bd;T.run(.3);return [s,bd,+(A.dist()-d0).toFixed(2),A.st,+Math.abs(Math.sin(A.yaw)).toFixed(2)]")
    ok(r[0]=='dash' and r[1] and r[2]>2.5 and r[3]=='idle',f'back dash snaps away and recovers {r}')
    r=E(F(1,6)+"A.mx=A.mz=0;A.act('dash');let mx=0;T.run(.6,()=>{if(A.st==='dash')mx=Math.max(mx,Math.abs(A.p[0]))});return [+mx.toFixed(2),A.st,B.st]")
    ok(r[0]>.5,f'homing chakra dash bows out into an arc (side {r[0]} m)')
    ok(r[2] in ('hit','idle') and r[1]!='dash',f'and reaches the foe {r[1:]}')
    # dash cancel from a landed hit, then the dash attack
    r=E(F(1,1.2)+"A.act('atk');let hit=0;T.run(.3,()=>{if(B.st==='hit')hit=1});const cb=A.cb;A.mx=A.mz=0;const x=A.act('dash');return [hit,cb,x,A.st]")
    ok(r[0] and r[1]>=1 and r[2] and r[3]=='dash',f'a landed hit cancels into a chakra dash {r}')
    # combo over 30 hits by chaining strings with dash cancels
    r=E(F(1,1.2)+"B.hp=1e6;B.d=Object.create(B.d);Object.defineProperty(B.d,'hp',{value:1e6});A.ck=100;A.bf=Object.assign({},A.bf,{pd:1});let best=0;for(let i=0;i<60*12;i++){const s=A.st;if(s==='atk'&&A.did&&A.t>=A.mv.c&&!A.mv.end)A.buf={a:'atk',t:.18};else if(s==='atk'&&A.mv.end&&A.did&&A.t>A.mv.h+.05)A.buf={a:'dash',t:.18};else if((s==='idle'||s==='air')&&!A.buf)A.buf={a:'atk',t:.18};T.step(1/60);best=Math.max(best,A.cb)}return best")
    ok(r>=30,f'dash cancels chain strings past 30 hits (best {r})')
    # air chase: a launched foe, dash flies into the air string
    r=E(F(1,3)+"B.gnd=false;B.p[1]=2.2;B.v=[0,4,0];B.set('jug',[[0,'jug',30]]);B.hov=.4;A.mx=A.mz=0;A.act('dash');let air=0,hit=0;T.run(.8,()=>{if(A.st==='atk'&&!A.gnd)air=1;if(B.st==='jug'&&A.cb>0)hit=1});return [air,hit,A.cb]")
    ok(r[0] and r[1],f'dash at a launched foe turns into an air string {r}')
    r=E(F(1,4)+"B.gnd=false;B.p[1]=2;B.v=[0,3,0];B.set('jug',[[0,'jug',30]]);B.hov=.6;A.set('air');A.gnd=false;A.p[1]=1;A.v[1]=2;const x=A.act('atk');return [x,A.st,A.ach]")
    ok(r[0] and r[1]=='dash' and r[2]==1,f'jump + attack chases a launched foe {r}')
    # wall splat
    r=E(F(1,2)+"B.p=[0,0,15.4];A.p=[0,0,13.5];B.yaw=Math.PI;const h0=B.hp;A.strike(B,{dm:40,ty:'blow',kb:17});let w=0;T.run(.5,()=>{if(B.st==='wall')w=1});return [w,B.hp<h0-24,T.G.f[0].nws|0]")
    ok(r[0] and r[1] and r[2]==1,f'a blow into the edge wall-splats {r}')
    # substitution counter window
    r=E(F(1,1.4)+"B.ai='dummy';A.set('hit',[[0,'hunch',20]]);A.dur=.5;A.sub=4;A.act('sub');const cw=A.cw,s0=A.st;T.step(1/60);const x=A.act('atk');return [s0,+cw.toFixed(2),x,A.st,A.mv===T.MV[T.KIT[A.d.id].dash]]")
    ok(r[0]=='idle' and r[1]>.4 and r[2] and r[4],f'substitution then attack: counter dash strike {r}')
    # leader switch
    r=E(F(1,1.4)+"const s=T.G.sup[0],c0=A.ci,s0=s.ci;A.hp=A.d.hp*.5;A.lsc=0;B.set('hit',[[0,'hunch',20]]);B.dur=.6;A.cb=5;A.cbT=1;const x=A.act('switch');return [x,c0,s0,A.ci,s.ci,+(A.hp/A.d.hp).toFixed(2),A.cb,A.st,A.lsc>10]")
    ok(r[0] and r[3]==r[2] and r[4]==r[1],f'leader switch swaps fighter and partner {r[:5]}')
    ok(r[5]==.5 and r[6]==5 and r[7]=='dash' and r[8],f'keeps the health share and combo, dashes in, starts its cooldown {r[5:]}')
    r=E("T.S.ctl=0;T.applyCtl();"+F(1,3)+"T.G.sup[0].on=false;A.lsc=0;T.IN.g=true;T.R();const t=document.querySelector('#b-sp b').textContent;T.press('sp');const st=A.st;T.IN.g=false;T.R();return [t,st,document.querySelector('#b-sp b').textContent]")
    ok(r[1]=='dash' and r[0]!=r[2],f'guard + assist switches; the button reads Switch while guard is held {r}')
    # buffer: an attack pressed early in a string comes out at the cancel point
    r=E(F(1,1.2)+"A.act('atk');T.step(1/60);T.press('at');let st=0;T.run(.5,()=>{if(A.step>=1)st=1});return [st,A.step]")
    ok(r[0],f'attack pressed during recovery comes out ({r})')
    ok(not errs,f'console errors {errs}')
    b.close()
print('ALL OK' if not fail else 'FAILED',len(fail));sys.exit(1 if fail else 0)
