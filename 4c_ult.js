// ---------- ultimates ----------
// Every fighter has a scripted ultimate of its own (ULT, keyed by fighter id, 'eclipse' for the boss): a list of shots
// [start, enter, step], the hit time H (a shot starts there), the length D, and K, the shot the skip button jumps to.
// enter(C) puts both fighters, the camera and the sky where the shot needs them, so a skip can land on any shot.
// step(C,q,dt,lt) runs every frame: q is the shot's 0..1 progress, lt its local time. fx(C) adds the meshes to EF.
// Shared: damage and juice at the hit (ultHit), the mash bonus, the ending (ultEnd).
const SKY0=Object.freeze([0,0,0,0]);
// a point in the ultimate's frame: f metres toward the foe, r to the side, height u, from the spot C.c
const UP=(C,f,r,u)=>[C.c[0]+C.d[0]*f+C.s[0]*r,u,C.c[2]+C.d[2]*f+C.s[2]*r];
// a point around the spot: angle an (0 is behind the foe, PI on the attacker's side), radius R, height u
const UA=(C,an,R,u)=>[C.c[0]+Math.sin(C.y+an)*R,u,C.c[2]+Math.cos(C.y+an)*R];
function ucam(e,t,fov,roll){CAM.e=e;CAM.t=t;CAM.fov=fov;CAM.roll=roll||0;CAM.fix=0;CAM.sy=0}
// pose: snap from the windup w (optional) into key k with stiffness st and spin sp
function upo(f,k,st,sp,w){if(w)f.cur.set(PO[w]);f.kf=null;f.seq=[[0,k,st,sp||0]];f.t=0}
function useq(f,s){f.kf=null;f.seq=s;f.t=0}
function uat(f,p,y){f.p=p.slice();if(y!=null)f.yaw=y;f.gnd=p[1]<.05}
// true on the frame the shot's local time passes x
const uev=(C,dt,x)=>{const l=C.t-C.t0;return l>=x&&l-dt<x};
// particles circling the spot: n per call, radius R0..R1, height y0..y1, tangential speed sp, rest of the particle in o
// (none closer than 2.5 m to the camera, where they would blot out the lens)
function spin3(C,n,R0,R1,y0,y1,sp,o,up=1){for(let i=0;i<n;i++){const an=rnd(TAU),R=rnd(R0,R1),p=[C.c[0]+Math.sin(an)*R,rnd(y0,y1),C.c[2]+Math.cos(an)*R];if(V.len(V.sub(p,CAM.e))<2.5)continue;pt(p,Object.assign({v:[Math.cos(an)*sp,rnd(-.4,1.6)*up,-Math.sin(an)*sp]},o))}}
const uring=(p,R,y,c,a,ry=0)=>ef('ring',M.trs(p[0],y,p[2],0,ry,0,[R,R*1.6,R]),c,a);
// the black disc used for the moons, the eclipse and the singularity core (made on first use)
const blk=()=>FXM.black||(FXM.black=(()=>{const m=new MB;m.em=1;m.ell([0,0,0],[1,1,1],0x07020d,{seg:24,rings:16});return m.build()})());
// a ring standing upright, facing along the ultimate's axis (toward the camera when it looks down the axis)
const uringV=(C,p,R,c,a)=>EF.push({m:FXM.ring,x:M.mul(M.trs(p[0],p[1],p[2],0,C.y,0,1),M.trs(0,0,0,Math.PI/2,0,0,[R,R*1.6,R])),a,md:2,c});
const ubh=(p,k)=>V.add(p,V.mul(V.nrm(V.sub(p,CAM.e)),k));
const SAND=[.96,.78,.48],GOLD=[1,.72,.28],CRIM=[1,.12,.2],ICE=[.62,.9,1],VIO=[.62,.36,1];

const ULT={
// Kael: a sandstorm swallows the arena, sand lifts the foe, a blazing sand falcon climbs into the sky and dives like a meteor
haitham:{D:6.4,H:4.6,K:3.4,s:[
 [0,C=>{const{a,o}=C;uat(a,UP(C,-4.5,0,0),C.y);useq(a,[[0,'seal',30],[.45,'raise',16]]);uat(o,C.c,C.y+Math.PI);upo(o,'guard',20);G.sky=[.98,.72,.38,0];G.dkC=[1,.72,.35];nois(1.6,.4,180,900,.8);SFX.jutsu('haitham')},
  (C,q,dt)=>{const{a}=C,f=a.fwd(),sd=[f[2],0,-f[0]],k=lerp(2.9,2.2,q);G.sky[3]=.7*sm(0,.8,q);G.dark=.35*sm(0,1,q);ucam(V.add(a.p,[f[0]*k+sd[0]*1.2,.45,f[2]*k+sd[2]*1.2]),V.add(a.p,[0,1.45,0]),46,.08);spin3(C,6,1.5,9,0,3.5,13,{t:T.spark,s:rnd(.05,.1),st:.7,l:.5,c:SAND,a:.85});if(Math.random()<.5)spin3(C,1,3,9,0,2,8,{t:T.smoke,s:.6,g:.5,l:.9,c:SAND,a:.3});pt(V.add(a.p,[rnd(-.6,.6),.05,rnd(-.6,.6)]),{t:T.spark,v:[rnd(-1,1),rnd(2,4),rnd(-1,1)],s:.06,st:.5,l:.4,c:SAND})}],
 [1.15,C=>{const{a,o}=C;upo(a,'palmR',40,0,'wThr');useq(o,[[0,'hitC',20],[.4,'jug',10]]);G.sky[3]=.7;G.dark=.35;SFX.boom(.5);nois(1,.35,120,500,.6,'lowpass')},
  (C,q,dt)=>{const{o}=C;o.p=[C.c[0],2.4*sm(0,.8,q),C.c[2]];o.gnd=false;for(let i=0;i<5;i++){const an=rnd(TAU),R=rnd(.7,1.6),y=rnd(0,o.p[1]+1.4);pt([C.c[0]+Math.sin(an)*R,y,C.c[2]+Math.cos(an)*R],Math.random()<.6?{t:T.spark,v:[Math.cos(an)*8,rnd(1,4),-Math.sin(an)*8],s:rnd(.03,.06),st:.6,l:.45,c:[.85,.6,.3]}:{t:T.smoke,v:[Math.cos(an)*6,rnd(1,3),-Math.sin(an)*6],s:rnd(.35,.6),g:.6,l:.6,c:SAND,a:.35})}ucam(UP(C,-1.2,6.6+q*.6,.35),UP(C,-.6,0,1.7),50,-.1)}],
 [2.2,C=>{const{a,o}=C;upo(a,'raise',20);uat(o,[C.c[0],2.4,C.c[2]]);G.sky[3]=.7;G.dark=.35;SFX.jutsu('haitham');setTimeout(()=>SFX.jutsu('haitham'),180);SFX.whoosh(1)},
  (C,q,dt)=>{C.fp=V.add(UP(C,-3.4+q*1.5,0,0),[0,1.2+25*q**1.6,0]);C.fv=V.add(V.mul(C.d,.35),[0,1,0]);ucam(UP(C,-6.6,-2.2,.6),V.mix(UP(C,-3,0,2),C.fp,.75),58,.15);for(let i=0;i<3;i++)pt(V.add(C.fp,rdir(.9)),{t:T.glow,v:[rnd(-1,1),-rnd(2,6),rnd(-1,1)],s:rnd(.25,.5),g:-.5,l:.55,c:pick([[.9,.45,.1],[1,.6,.15],SAND]),a:.8});spin3(C,2,1,3,0,4,7,{t:T.smoke,s:.3,l:.5,c:SAND,a:.6})}],
 [3.4,C=>{const{a,o}=C;uat(a,UP(C,-4.5,0,0),C.y);upo(a,'raise',20);uat(o,[C.c[0],2.4,C.c[2]],C.y+Math.PI);upo(o,'hitC',20);G.sky[3]=.7;G.dark=.35;tone('sawtooth',1500,260,1.2,.1);nois(1.2,.5,400,3200,1.2);G.lines=.8},
  (C,q,dt)=>{const y=lerp(30,1,q**2.2);C.fp=[C.c[0]+C.d[0]*.4,y,C.c[2]+C.d[2]*.4];C.fv=[C.d[0]*.12,-1,C.d[2]*.12];ucam([C.fp[0]-C.d[0]*1.8+C.s[0]*.9,Math.max(y+6.5,10),C.fp[2]-C.d[2]*1.8+C.s[2]*.9],[C.c[0],Math.max(0,y-14),C.c[2]],lerp(58,70,q),q*.35);G.lines=.9;for(let i=0;i<4;i++)pt(V.add(C.fp,rdir(1.2)),{t:T.glow,v:[rnd(-2,2),rnd(4,12),rnd(-2,2)],s:rnd(.3,.6),g:-.4,l:.45,c:pick([[1,.55,.12],[.95,.35,.08],SAND]),a:.85})}],
 [4.6,C=>{const{a,o}=C;G.invC=GOLD;crater(C.c,2.6);burstEl(a,V.add(C.c,[0,.8,0]),1.8);C.bt=0;o.p=[C.c[0],.2,C.c[2]];o.st='blown';o.t=0;useq(o,[[0,'blown',20]]);o.v=V.add(V.mul(C.d,2.5),[0,6.5,0]);C.fall=1;uat(a,UP(C,-6,1.8,0),C.y);upo(a,'raise',14);burst(V.add(C.c,[0,.5,0]),40,()=>({t:pick([T.leaf,T.smoke]),v:V.add(rdir(11),[0,6,0]),s:rnd(.2,.5),gr:6,l:rnd(.8,1.4),c:pick([GOLD,SAND]),vr:8,a:.85}));nois(1.6,.5,600,60,.6,'lowpass')},
  (C,q,dt)=>{C.bt=q;ucam(UP(C,-9-q*1.5,3.6,.7+q*.5),UP(C,0,0,2.2),60,-.06);if(Math.random()<.6)spin3(C,2,3,8,0,1,4,{t:T.smoke,s:.5,l:.9,c:SAND,a:.5})}],
 [5.35,C=>{const{a}=C;uat(a,UP(C,-4.2,0,0),C.y);upo(a,WIN.haitham,10)},
  (C,q,dt)=>{const{a}=C,f=a.fwd(),sd=[f[2],0,-f[0]];G.sky[3]=.7*(1-sm(0,1,q));G.dark=.35*(1-sm(0,1,q));C.bt=1;ucam(V.add(a.p,[-f[0]*2.6+sd[0]*.9,1.7,-f[2]*2.6+sd[2]*.9]),UP(C,0,0,.6+q*.3),50)}]],
 fx(C){const t=C.t;if(t>=2.2&&t<4.6&&C.fp){const s=t<3.4?3.2:lerp(3.4,4.4,(t-3.4)/1.2);const m=aim(C.fp,C.fv,[s,s*(1+Math.sin(t*14)*.18),s]);EF.push({m:FXM.falcon,x:m,a:1,md:0,c:t<3.4?GOLD:[1,.5,.15]});ef('falcon',aim(C.fp,C.fv,[s*1.12,s*1.12*(1+Math.sin(t*14)*.18),s*1.12]),t<3.4?[.85,.5,.12]:[.95,.32,.06],.45)}
  if(C.bt!=null&&t>=4.6){const k=C.bt,f=1-sm(.2,1,k);ef('cyl',M.trs(C.c[0],0,C.c[2],0,t*3,0,[2.4*f+.01,14*f+.01,2.4*f+.01]),GOLD,.9*f);for(let i=0;i<3;i++){const r=1+sm(0,1,k*1.4-i*.15)*9;uring(C.c,r,.08+i*.05,i?SAND:GOLD,(1-sm(.2,.9,k*1.3-i*.12))*.9)}ef('ball',M.trs(C.c[0],0,C.c[2],0,0,0,[4*sm(0,.4,k)+.01,2.2*sm(0,.4,k)+.01,4*sm(0,.4,k)+.01]),SAND,.5*(1-k))}}},

// Kaya: a burning kick dance around the foe leaves a ring of fire that blooms into a crimson lotus and erupts as a pillar
jamra:{D:6.2,H:4.5,K:3.6,s:[
 [0,C=>{const{a,o}=C;uat(a,UP(C,-3.2,0,0),C.y);useq(a,[[0,'idleF',20],[.3,'charge',14]]);uat(o,C.c,C.y+Math.PI);upo(o,'guard',20);G.cbg=[.55,.06,.05];G.cbf=a;G.sky=[.5,.08,.06,0];G.dkC=[1,.3,.15];nois(.8,.5,240,1500,.7);tone('sawtooth',90,240,.6,.12)},
  (C,q,dt)=>{const{a}=C,f=a.fwd(),sd=[f[2],0,-f[0]];a.face=q>.4?2:0;ucam(V.add(a.p,[f[0]*1.9+sd[0]*.8,.9,f[2]*1.9+sd[2]*.8]),V.add(a.p,[0,1.25,0]),40,lerp(.12,.04,q));for(const s of[-1,1])pt(V.add(a.p,[sd[0]*.1*s,.1,sd[2]*.1*s]),{t:T.glow,v:[rnd(-.4,.4),rnd(1.5,3.5),rnd(-.4,.4)],s:rnd(.15,.3),g:-.3,l:.5,c:pick([a.el,[1,.75,.2]])})}],
 [.85,C=>{G.cbg=null;C.n=-1;C.fr=0;G.sky[3]=.45;G.dark=.3},
  (C,q,dt)=>{const{a,o}=C,KK=[['kickR','wKickR',0,'rf'],['spinK',0,1,'rf'],['heli',0,1,'rf'],['axeR','wAxeR',0,'rf'],['kickL','wKickL',0,'lf'],['spinKL',0,-1,'lf'],['hsK',0,0,'rf'],['flipK',0,-1,'rf'],['dashK',0,0,'rf']],n=Math.min(8,Math.floor(q*9));
   o.p=[C.c[0],lerp(.1,.9,q),C.c[2]];o.gnd=false;C.fr=q;
   if(n!==C.n){C.n=n;const an=Math.PI+n*1.45,P=UA(C,an,1.15,o.p[1]+.15+.35*Math.sin(n*2.1));uat(a,P);a.yaw=Math.atan2(C.c[0]-P[0],C.c[2]-P[2]);a.gnd=false;const k=KK[n];a.tr.length=0;a.cm=k[3];upo(a,k[0],k[2]?28:56,k[2]?{y:k[2],x:0}:0,k[1]||(k[3]==='lf'?'wKickL':'wKickR'));useq(o,[[0,['hitA','hitG','hitC','hitF','hitB'][n%5],40]]);o.yaw=a.yaw+Math.PI;o.flash=.55;SFX.hit(n*3,1);SFX.whoosh();nois(.25,.3,300,1800,.8);G.shake=.16;buzz(12);const p=o.chest();burst(p,12,()=>({t:pick([T.spark,T.glow]),v:rdir(9),s:rnd(.12,.3),st:.2,l:.35,c:pick([a.el,[1,.8,.3]])}));pt(p,{t:T.ring,s:.3,g:10,l:.25,c:a.el})}
   const ca=C.y+1.2-q*4.2;ucam([C.c[0]+Math.sin(ca)*3.9,1.1+q*.5,C.c[2]+Math.cos(ca)*3.9],V.add(C.c,[0,1.1+q*.4,0]),52,Math.sin(q*9)*.1);G.lines=.6;
   for(let i=0;i<2;i++){const an=rnd(TAU*Math.min(1,q*1.2));pt(UA(C,an,2.5,.05),{t:T.glow,v:[0,rnd(1,3),0],s:rnd(.15,.3),g:-.3,l:.45,c:pick([a.el,[.9,.3,.05]]),a:.8})}}],
 [2.95,C=>{const{a,o}=C;a.cm=null;C.fr=1;C.p0=a.p.slice();useq(a,[[0,'tuck',30,{x:-1,y:0}],[.5,'land',20],[.72,'seal',18]]);useq(o,[[0,'hunch',14]]);G.sky[3]=.45;G.dark=.3;nois(1,.45,200,900,.7)},
  (C,q,dt)=>{const{a,o}=C,k=sm(0,.55,q),E=UP(C,-5.2,0,0);a.p=[lerp(C.p0[0],E[0],k),Math.max(0,lerp(C.p0[1],0,k)+2.2*Math.sin(Math.PI*Math.min(1,q/.55))),lerp(C.p0[2],E[2],k)];a.gnd=q>.55;a.yaw=C.y;o.p[1]=Math.max(0,o.p[1]-dt*3);o.gnd=o.p[1]<=0;
   ucam(UA(C,.15,5.6,.45),UP(C,-1.6,0,1.1),48,.03);for(let i=0;i<4;i++)pt(UA(C,rnd(TAU),2.5,.05),{t:T.glow,v:[0,rnd(2,5),0],s:rnd(.18,.36),g:-.35,l:.5,c:pick([a.el,[.9,.3,.05],CRIM]),a:.8})}],
 [3.6,C=>{const{a,o}=C;uat(a,UP(C,-5.2,0,0),C.y);useq(a,[[0,'clap',30],[.35,'stomp',24]]);uat(o,C.c,C.y+Math.PI);useq(o,[[0,'hitC',20]]);C.fr=1;C.lo=0;G.sky[3]=.45;G.dark=.3;SFX.jutsu('jamra');tone('sine',80,180,.8,.3)},
  (C,q,dt)=>{const{o}=C;C.lo=q;o.p[1]=.4*q;o.gnd=false;ucam(UP(C,-4.6+q*.8,3.5,6.5-q*1.2),UP(C,0,0,.6),50,0);if(uev(C,dt,.32)){G.shake=.3;SFX.boom(.4)}for(let i=0;i<3;i++)pt(UA(C,rnd(TAU),rnd(.5,2.4),.05),{t:T.glow,v:[0,rnd(2,4),0],s:.3,g:-.3,l:.45,c:CRIM})}],
 [4.5,C=>{const{a,o}=C;G.invC=CRIM;C.pz=0;o.st='blown';o.t=0;useq(o,[[0,'blown',20]]);o.v=V.add(V.mul(C.d,1.2),[0,15,0]);C.fall=1;burst(V.add(C.c,[0,1,0]),30,()=>({t:pick([T.glow,T.spark]),v:V.add(rdir(6),[0,rnd(6,16),0]),s:rnd(.2,.5),st:.25,l:rnd(.5,1),c:pick([CRIM,a.el,[1,.8,.3]])}));nois(1.8,.6,200,2400,.6);SFX.jutsu('jamra')},
  (C,q,dt)=>{C.pz=q;ucam(UP(C,-10-q,4,.4),UP(C,0,0,6.5),62,.08);for(let i=0;i<4;i++)pt(UA(C,rnd(TAU),rnd(.5,2),rnd(0,12)),{t:T.glow,v:[0,rnd(4,9),0],s:rnd(.2,.5),g:-.3,l:.6,c:pick([CRIM,[1,.6,.2]])})}],
 [5.25,C=>{const{a}=C;uat(a,UP(C,-4,0,0),C.y);upo(a,WIN.jamra,10)},
  (C,q,dt)=>{const{a}=C,f=a.fwd(),sd=[f[2],0,-f[0]];C.pz=1+q;G.sky[3]=.45*(1-q);G.dark=.3*(1-q);ucam(V.add(a.p,[-f[0]*2.4+sd[0]*1.2,1.5,-f[2]*2.4+sd[2]*1.2]),V.add(C.c,[0,2+q,0]),50,.04);if(Math.random()<.5)pt(UA(C,rnd(TAU),rnd(0,3),rnd(2,7)),{t:T.glow,v:[0,-rnd(.5,2),0],s:.15,l:1,c:[1,.5,.2]})}]],
 fx(C){const t=C.t,e=C.a.el;if(C.fr>0&&t<4.5){const k=C.fr;uring(C.c,2.5,.06,e,.9*k,t*2);uring(C.c,2.45,.25,CRIM,.5*k,-t*3)}
  if(C.lo!=null&&t>=3.6&&t<4.5){const k=sm(0,1,C.lo);for(let i=0;i<8;i++){const an=i/8*TAU+t*.4;ef('petal',M.mul(M.trs(C.c[0],0,C.c[2],0,an,0,1),M.trs(0,0,-lerp(2.5,.9,k),lerp(-1.2,-.15,k),0,0,1.1+.5*k)),i%2?CRIM:e,.9)}}
  if(C.pz!=null&&t>=4.5){const k=Math.min(1,C.pz),f=C.pz>1?Math.max(0,1-(C.pz-1)*2.2):1;if(f<=0)return;for(let i=0;i<10;i++){const an=i/10*TAU;ef('petal',M.mul(M.trs(C.c[0],0,C.c[2],0,an,0,1),M.trs(0,0,-1.1-k*1.2,-.2-k*1.1,0,0,(1.8+k)*f+.01)),i%2?CRIM:e,.85*f)}ef('cyl',M.trs(C.c[0],0,C.c[2],0,t*3,0,[2.2*f+.01,22*sm(0,.25,k)+.01,2.2*f+.01]),CRIM,.95*f);ef('cyl',M.trs(C.c[0],0,C.c[2],0,-t*4,0,[1.1*f+.01,22*sm(0,.2,k)+.01,1.1*f+.01]),[1,.75,.3],.8*f)}}},

// Torin: a slow overhead slam sends a frost line into the foe, a jagged ice prison rises, one heavy punch shatters it
ghaith:{D:6.5,H:4.75,K:3.0,s:[
 [0,C=>{const{a,o}=C;uat(a,UP(C,-5,0,0),C.y);useq(a,[[0,'idleB',20],[.25,'wHam',7]]);uat(o,C.c,C.y+Math.PI);upo(o,'guard',20);G.sky=[.6,.85,1,0];G.dkC=[.45,.8,1];tone('sine',50,38,1.2,.45);C.ln=0},
  (C,q,dt)=>{const{a}=C,f=a.fwd(),sd=[f[2],0,-f[0]];G.sky[3]=.5*sm(0,1,q);G.dark=.3*sm(0,1,q);ucam(V.add(a.p,[-f[0]*2.2+sd[0]*1.1,.35,-f[2]*2.2+sd[2]*1.1]),V.add(a.p,[f[0]*.5,2+q*.3,f[2]*.5]),50,.05);if(Math.random()<.4)pt(V.add(a.p,[f[0]*.25,1.6,f[2]*.25]),{t:T.smoke,v:V.add(V.mul(f,1.2),[0,.3,0]),s:.15,g:.4,l:.7,c:[.9,.97,1],a:.5})}],
 [1.05,C=>{const{a,o}=C;upo(a,'hammer',60);G.shake=.6;SFX.boom(.9);SFX.ice();G.sky[3]=.5;G.dark=.3;C.ln=0;buzz(40);crater(UP(C,-4.3,0,0),.6)},
  (C,q,dt)=>{const{o}=C;C.ln=q;if(q>.62&&o.seq[0][1]!=='hitC'){useq(o,[[0,'hitC',30]]);o.flash=.6;SFX.ice()}if(Math.random()<.5)SFX.ice();ucam(UP(C,-2.5,7.2,.9),UP(C,-2.3,0,.8),55,-.04);pt(UP(C,-4.3+q*4.3,rnd(-.3,.3),.1),{t:T.smoke,v:[rnd(-1,1),rnd(.5,2),rnd(-1,1)],s:.3,g:.5,l:.6,c:ICE,a:.6})}],
 [1.75,C=>{const{o}=C;C.ln=1;C.pr=0;uat(o,[C.c[0],.25,C.c[2]],C.y+Math.PI);upo(o,'hitC',60);G.sky[3]=.5;G.dark=.3},
  (C,q,dt,lt)=>{C.pr=q;if(Math.floor(lt/.12)!==Math.floor((lt-dt)/.12))SFX.ice();const ca=C.y+.7+q*.9;ucam([C.c[0]+Math.sin(ca)*5.2,1.2+q*.8,C.c[2]+Math.cos(ca)*5.2],V.add(C.c,[0,1.6,0]),48,0);spin3(C,2,.8,2.4,0,.4,1.2,{t:T.smoke,s:.4,g:.3,l:.9,c:[.85,.95,1],a:.45},.3)}],
 [3.0,C=>{const{a,o}=C;C.ln=1;C.pr=1;uat(a,UP(C,-5,0,0),C.y);useq(a,[[0,'idleB',14],[.6,'charge',9],[.85,'wThr',5]]);uat(o,[C.c[0],.25,C.c[2]],C.y+Math.PI);upo(o,'hitC',60);G.sky[3]=.5;G.dark=.3},
  (C,q,dt)=>{const{a}=C,f=a.fwd(),sd=[f[2],0,-f[0]],w=sm(0,.5,q);a.p=UP(C,lerp(-5,-1.85,w),0,0);for(const x of[.12,.27,.42])if(uev(C,dt,x*1.45)){G.shake=.22;SFX.land();play(AU.t2,.5,.6);dust(a.p,5)}
   if(q<.55)ucam(UP(C,-1.4,3.4,1.1),V.add(a.p,[0,1.2,0]),50,-.05);else{const k=(q-.55)/.45;ucam(V.add(a.p,[-sd[0]*1.4+f[0]*(.7-k*.2),1.45,-sd[2]*1.4+f[2]*(.7-k*.2)]),V.add(a.p,[f[0]*.25,1.35,f[2]*.25]),lerp(40,34,k),.04);for(const x of[.62,.77,.9])if(uev(C,dt,x*1.45))tone('sine',62,40,.28,.55)}
   if(q>.5){const h=V.add(a.p,[sd[0]*-.25+f[0]*-.2,1.3,sd[2]*-.25+f[2]*-.2]);for(let i=0;i<3;i++){const s=V.add(h,rdir(1.2));pt(s,{t:T.glow,v:V.mul(V.sub(h,s),3),s:.12,l:.33,c:ICE})}}}],
 [4.45,C=>{const{a}=C;uat(a,UP(C,-1.85,0,0),C.y);upo(a,'thrust',80,0,'wThr');SFX.whoosh(1);C.pr=1},
  (C,q,dt)=>{const{a}=C,f=a.fwd(),sd=[f[2],0,-f[0]];ucam(V.add(a.p,[-f[0]*1.8+sd[0]*1.1,1.7,-f[2]*1.8+sd[2]*1.1]),V.add(C.c,[0,1.3,0]),lerp(44,64,q),0)}],
 [4.75,C=>{const{a,o}=C;G.invC=ICE;C.pr=-1;for(let i=0;i<40;i++){const an=rnd(TAU);G.fx.push({k:'shard',p:V.add(C.c,[Math.sin(an)*rnd(.2,1.2),rnd(.2,3.4),Math.cos(an)*rnd(.2,1.2)]),v:V.add(V.mul(C.d,rnd(3,9)),[Math.sin(an)*rnd(4,10),rnd(2,10),Math.cos(an)*rnd(4,10)]),r:rnd(6),s:rnd(.35,.9),t:0,l:1.6})}SFX.ice();SFX.ice();nois(.8,.65,7000,1800,2);o.st='blown';o.t=0;useq(o,[[0,'blown',20]]);o.v=V.add(V.mul(C.d,9),[0,7,0]);C.fall=1;burst(o.chest(),26,()=>({t:pick([T.spark,T.shard]),v:V.add(rdir(10),V.mul(C.d,4)),s:rnd(.08,.18),st:.2,l:.6,c:pick([ICE,[1,1,1]]),vr:8}))},
  (C,q,dt)=>{ucam(UA(C,.35,5.6+q,1.3),UP(C,-.8,0,1.3),52,-.03)}],
 [5.55,C=>{const{a}=C;upo(a,WIN.ghaith,10)},
  (C,q,dt)=>{const{a}=C,f=a.fwd(),sd=[f[2],0,-f[0]];G.sky[3]=.5*(1-q);G.dark=.3*(1-q);ucam(V.add(a.p,[f[0]*2.3-sd[0]*1.4,.7,f[2]*2.3-sd[2]*1.4]),V.add(a.p,[0,1.3,0]),46,-.04);if(Math.random()<.7)pt(V.add(C.c,[rnd(-3,3),rnd(1,4),rnd(-3,3)]),{t:T.spark,v:[0,-rnd(.3,1),0],s:.07,l:1.2,c:[.9,.98,1]})}]],
 fx(C){const t=C.t;if(C.ln>0&&t<4.75){for(let i=0;i<9;i++){const k=(i+1)/9;if(C.ln<k*.95&&t<1.75)continue;const p=UP(C,-4.3+k*3.6,Math.sin(i*2.7)*.35,0),s=.35+k*.6;EF.push({m:FXM.ice,x:M.trs(p[0],-.05,p[2],Math.sin(i*1.9)*.3,i*1.3,Math.cos(i*1.3)*.3,[s,s*1.4,s]),a:1,md:0,c:ICE})}}
  if(C.pr!=null&&C.pr>=0&&t<4.75){const q=C.pr;for(let i=0;i<12;i++){const n=i<5,an=n?i/5*TAU+.3:(i-5)/7*TAU,r=n?.8:1.4,g=sm(i*.05,i*.05+.25,q),s=n?3.3-i*.14:2.2-(i%3)*.35,w=s*(n?.62:1);EF.push({m:FXM.ice,x:M.trs(C.c[0]+Math.cos(an)*r,-.1,C.c[2]+Math.sin(an)*r,Math.sin(an)*r*.2,an,-Math.cos(an)*r*.2,[w,s*1.2*g+.01,w]),a:1,md:0,c:ICE})}}
  if(t>=4.75){const k=sm(0,.6,t-4.75);uring(C.c,1+k*8,.1,ICE,(1-k)*.9);ef('ball',M.trs(C.c[0],1.4,C.c[2],0,0,0,2.6*sm(0,.15,t-4.75)*(1-k)+.01),ICE,.6*(1-k))}}},

// Vane: night falls under a giant black moon, silent cuts cross the screen, she sheathes her blade and every cut bursts at once
layl:{D:6.6,H:4.95,K:4.35,s:[
 [0,C=>{const{a,o}=C;uat(a,UP(C,-4.2,0,0),C.y);useq(a,[[0,'idleS',20],[.45,'hold',8]]);uat(o,C.c,C.y+Math.PI);upo(o,'guard',20);G.sky=[.015,.005,.03,0];G.dkC=[.55,.35,.9];C.mo=0;C.cuts=[];tone('sine',55,45,1.4,.35);tone('sine',82,70,1.4,.12)},
  (C,q,dt)=>{const{a}=C,f=a.fwd(),sd=[f[2],0,-f[0]];C.mo=sm(0,1,q);G.sky[3]=.96*sm(0,.8,q);G.dark=.92*sm(0,.8,q);ucam(V.add(a.p,[-f[0]*2.4+sd[0]*.9,.7,-f[2]*2.4+sd[2]*.9]),UP(C,6,0,4.5),50,.04)}],
 [1.25,C=>{const{a,o}=C;C.mo=1;C.n=-1;C.cuts=[];G.sky[3]=.96;G.dark=.92;uat(o,[C.c[0],.3,C.c[2]],C.y+Math.PI);upo(o,'hitC',60);a.cm='sw'},
  (C,q,dt)=>{const{a,o}=C,n=Math.min(7,Math.floor(q*8));if(n!==C.n){C.n=n;const sd=n%2?1:-1,an=Math.PI*.5*sd+rnd(-.5,.5),h=rnd(.1,1.4);uat(a,UA(C,an,2.3,h));a.yaw=Math.atan2(C.c[0]-a.p[0],C.c[2]-a.p[2])+Math.PI;a.gnd=h<.05;a.tr.length=0;upo(a,pick(['slR1','slL1','slU1','slD1','spinSl']),70,0,pick(['slR0','slL0','slU0','slD0']));C.cuts.push({y:C.y+an+Math.PI*.5,r:rnd(-1.2,1.2),s:rnd(1.6,2.6),h:rnd(.9,1.9),t:C.t});nois(.06,.07,7000,9500,6);o.flash=.25}
   ucam(UP(C,-7.5,-1.5,1),UP(C,0,0,2.4),55,0);a.glow=.4}],
 [3.0,C=>{const{a,o}=C;C.mo=1;G.sky[3]=.96;G.dark=.92;uat(o,[C.c[0],.3,C.c[2]],C.y+Math.PI);upo(o,'hitC',60);uat(a,UA(C,0,2.6,0),C.y);a.cm=null;useq(a,[[0,'stabB',30],[.3,'hold',3]]);if(!C.cuts.length)for(let i=0;i<8;i++)C.cuts.push({y:C.y+rnd(TAU),r:rnd(-1.2,1.2),s:rnd(1.6,2.6),h:rnd(.9,1.9),t:1.3+i*.2})},
  (C,q,dt)=>{const{a}=C,f=a.fwd(),sd=[f[2],0,-f[0]];a.glow=.2;a.face=0;ucam(V.add(a.p,[sd[0]*1.5+f[0]*.7,1.45,sd[2]*1.5+f[2]*.7]),V.add(a.p,[f[0]*.1,1.25,f[2]*.1]),40,0);if(uev(C,dt,1.25)){play(AU.rim,.9,2.2);tone('triangle',3200,2800,.05,.15)}}],
 [4.35,C=>{const{a,o}=C;C.mo=1;G.sky[3]=.96;G.dark=.92;uat(a,UA(C,0,2.6,0),C.y);upo(a,'hold',20);a.cm=null;uat(o,[C.c[0],.3,C.c[2]],C.y+Math.PI);upo(o,'hitC',60);for(let i=C.cuts.length;i<8;i++)C.cuts.push({y:C.y+rnd(TAU),r:rnd(-1.2,1.2),s:rnd(1.6,2.6),h:rnd(.9,1.9),t:1.3+i*.2});tone('sine',70,50,.4,.5)},
  (C,q,dt)=>{ucam(UP(C,-6.5+q*.8,-3.2,1.2),UP(C,0,0,1.6),46,0)}],
 [4.95,C=>{const{a,o}=C;G.inv=.16;G.invC=[.85,.6,1];for(const k of C.cuts){const p=V.add(C.c,[Math.sin(k.y)*.3,k.h,Math.cos(k.y)*.3]);burst(p,8,()=>({t:pick([T.glow,T.spark]),v:rdir(10),s:rnd(.2,.5),st:.25,l:.5,c:pick([a.el,[1,1,1]])}));pt(p,{t:T.ring,s:.4,g:14,l:.3,c:a.el})}SFX.jutsu('layl');for(let i=0;i<5;i++)nois(.3,.4,3000,400,1,'bandpass',i*.05);o.st='blown';o.t=0;useq(o,[[0,'blown',20]]);o.v=V.add(V.mul(C.d,-3),[0,9,0]);C.fall=1;C.ex=C.t},
  (C,q,dt)=>{ucam(UP(C,-5.5,1.8,.4),UP(C,0,0,2.8),58,.05)}],
 [5.7,C=>{const{a}=C;upo(a,WIN.layl,10)},
  (C,q,dt)=>{const{a}=C,f=a.fwd(),sd=[f[2],0,-f[0]];C.mo=1-q;G.sky[3]=.96*(1-sm(0,1,q));G.dark=.92*(1-sm(0,1,q));ucam(V.add(a.p,[-f[0]*2.4+sd[0]*1,1.6,-f[2]*2.4+sd[2]*1]),V.add(a.p,[f[0]*3,1,f[2]*3]),48,0)}]],
 fx(C){const t=C.t,e=C.a.el;if(C.mo>0){const k=C.mo,p=UP(C,26,0,lerp(4,13,k)),s=7*Math.min(1,k*1.3)+.01;ef('ball',M.trs(...ubh(p,s*.8),0,0,0,s*1.38),e,.7*k);uringV(C,ubh(p,1),s*1.16,[.9,.75,1],.8*k);EF.push({m:blk(),x:M.trs(...p,0,0,0,s),a:1,md:0,c:V.mul(e,2)})}
  if(C.cuts&&t>=1.25){for(const k of C.cuts){const z=t-k.t;if(z<0)continue;const ex=C.ex?t-C.ex:-1,big=z<.12?1:0,pulse=t>=4.35&&ex<0?.5+.5*Math.sin(t*30):0,s=k.s*(big?1.3:1)*(ex>0?1+ex*1.5:1),a=ex>0?Math.max(0,1-ex*3):big?1:.33+pulse*.27;if(a<=0)continue;ef('cres',M.mul(M.mul(M.trs(C.c[0],k.h,C.c[2],0,C.y,k.r,1),M.trs(0,0,0,Math.PI/2,0,0,1)),M.trs(0,0,-s*.25,0,0,0,[s,s,s*(big?.5:.32)])),ex>0?[1,.9,1]:e,a)}}}},

// Zane: the staff is planted, storm clouds gather, lightning falls on an accelerating beat, then a sky-to-earth thunder pillar
raad:{D:6.5,H:4.8,K:3.75,s:[
 [0,C=>{const{a,o}=C;uat(a,UP(C,-4.8,0,0),C.y);useq(a,[[0,'raise',20],[.45,'stabL',40]]);uat(o,C.c,C.y+Math.PI);upo(o,'guard',20);G.sky=[.22,.16,.34,0];G.dkC=[1,.35,.65];nois(1.4,.35,90,300,.6,'lowpass')},
  (C,q,dt)=>{const{a}=C,f=a.fwd(),sd=[f[2],0,-f[0]];G.sky[3]=.85*sm(.2,1,q);G.dark=.55*sm(.2,1,q);if(uev(C,dt,.5)){G.shake=.4;SFX.boom(.5);tone('square',60,900,.25,.1);pt(V.add(a.p,V.mul(f,.8)),{t:T.gring,s:.5,g:14,l:.4,c:a.el});dust(a.p,8)}if(q>.5&&Math.random()<dt*4){G.flk=.4;sky(UP(C,rnd(4,14),rnd(-10,10),0),a.el,.08)}
   ucam(V.add(a.p,[-f[0]*2.5+sd[0],.4,-f[2]*2.5+sd[2]]),V.add(a.p,[f[0]*3,3.5,f[2]*3]),55,.1)}],
 [1.15,C=>{const{a,o}=C;uat(a,UP(C,-4.8,0,0),C.y);upo(a,'stabL',30);uat(o,C.c,C.y+Math.PI);upo(o,'hitC',30);G.sky[3]=.85;G.dark=.55;C.b=[];let x=0,w=.42;while(x<2.45){C.b.push(x);x+=w;w=Math.max(.09,w*.82)}C.n=0},
  (C,q,dt,lt)=>{const{a,o}=C;while(C.n<C.b.length&&lt>=C.b[C.n]){const n=C.n++;sky(n%3===2?UA(C,n*2.2,1.6,0):C.c,a.el,.12+n*.006);G.flk=.8;o.flash=.85;useq(o,[[0,n%2?'hitF':'hitC',60]]);o.p[1]=.18;play(AU.th,.7,1+n*.05);G.shake=.2+n*.015;buzz(15);burst(o.chest(),8,()=>({t:T.spark,v:rdir(8),s:.1,st:.3,l:.3,c:a.el}));C.cv=n}
   o.p[1]=Math.max(0,o.p[1]-dt*1.5);o.gnd=o.p[1]<=0;const cv=C.cv||0;
   if(cv<7){const v=cv%3,E=[UA(C,2.2,6,1),UA(C,-1.9,5,2.6),UP(C,-7,1.3,1.4)][v];ucam(E,V.add(C.c,[0,1,0]),v===1?46:54,[.08,-.1,0][v])}else{const k=sm(.5,1,q);ucam(V.mix(UP(C,-7,2,1.5),UP(C,-3.8,1.2,1.3),k),V.add(C.c,[0,1.1,0]),52,.03)}}],
 [3.75,C=>{const{a,o}=C;uat(a,UP(C,-4.8,0,0),C.y);upo(a,'raise',14);uat(o,C.c,C.y+Math.PI);upo(o,'hitC',40);G.sky[3]=.85;G.dark=.55;C.sp=0;tone('sawtooth',80,900,1,.12);nois(1,.3,1500,6000,2)},
  (C,q,dt)=>{const{a}=C,f=a.fwd(),sd=[f[2],0,-f[0]];C.sp=q;const p=V.add(C.c,[0,11,0]);if(Math.random()<.7)G.bolts.push({a:p,b:V.add(p,rdir(3+q*3)),w:.05,c:a.el,t:0,l:.12});if(Math.random()<dt*6)G.flk=.5;ucam(V.add(a.p,[-f[0]*1.5+sd[0]*1.6,.5,-f[2]*1.5+sd[2]*1.6]),UP(C,0,0,9),62,.12)}],
 [4.8,C=>{const{a,o}=C;G.invC=[1,.4,.7];G.flk=1;for(let i=0;i<6;i++)sky(UA(C,i,rnd(1,3),0),a.el,.35);crater(C.c,2.2);SFX.thunder();setTimeout(()=>SFX.thunder(),120);o.st='blown';o.t=0;useq(o,[[0,'blown',20]]);o.v=V.add(V.mul(C.d,1.5),[0,13,0]);C.fall=1;C.pl=0},
  (C,q,dt)=>{const{a}=C;C.pl=q;if(Math.random()<.6)sky(UA(C,rnd(TAU),rnd(2.5,4),0),a.el,.15);ucam(UP(C,-13,4.5,1.2),UP(C,0,0,7),64,.02)}],
 [5.55,C=>{const{a}=C;upo(a,WIN.raad,10)},
  (C,q,dt)=>{const{a}=C,f=a.fwd(),sd=[f[2],0,-f[0]];C.pl=1+q;G.sky[3]=.85*(1-q);G.dark=.55*(1-q);ucam(V.add(a.p,[f[0]*2.4+sd[0]*1.5,.9,f[2]*2.4+sd[2]*1.5]),V.add(a.p,[0,1.3,0]),46,.04);if(Math.random()<.6)pt(UA(C,rnd(TAU),rnd(0,3),.05),{t:T.spark,v:[rnd(-3,3),rnd(1,3),rnd(-3,3)],s:.08,st:.4,l:.3,c:a.el})}]],
 fx(C){const t=C.t,e=C.a.el;if(C.sp!=null&&t<4.8){const k=C.sp,s=(.4+k*2.2)*(1+.06*Math.sin(t*40)),p=V.add(C.c,[0,11,0]);ef('ball',M.trs(...p,0,t*2,0,s),e,1);ef('ball',M.trs(...p,0,0,0,s*1.7),e,.35)}
  if(C.pl!=null&&t>=4.8){const k=Math.min(1,C.pl),f=C.pl>1?1-(C.pl-1):1,g=sm(0,.12,k);ef('cyl',M.trs(C.c[0],0,C.c[2],0,t*4,0,[2.4*f+.01,30*g+.01,2.4*f+.01]),e,f);ef('cyl',M.trs(C.c[0],0,C.c[2],0,-t*3,0,[1.1*f+.01,30*g+.01,1.1*f+.01]),[1,.9,1],.9*f);uring(C.c,1+k*7,.1,e,(1-k)*.9)}}},

// Mira: a flip kick throws the foe into an emerald cyclone, she spirals up it slicing with both ring blades, then spikes them down
reem:{D:6.4,H:4.8,K:3.95,s:[
 [0,C=>{const{a,o}=C;uat(a,UP(C,-1.6,0,0),C.y);useq(a,[[0,'wKickR',30],[.25,'flipK',40,{x:-1,y:0}]]);uat(o,C.c,C.y+Math.PI);useq(o,[[0,'guard',20],[.28,'jug',30]]);G.sky=[.3,.85,.55,0];G.dkC=[.3,1,.65];C.cy=0},
  (C,q,dt)=>{const{o}=C;o.p=[C.c[0],3*sm(.3,1,q),C.c[2]];o.gnd=o.p[1]<.05;G.sky[3]=.45*sm(0,1,q);G.dark=.3*sm(0,1,q);if(uev(C,dt,.25)){SFX.heavy(8);SFX.whoosh(1);o.flash=.6;burst(o.chest(),12,()=>({t:pick([T.spark,T.leaf]),v:V.add(rdir(6),[0,5,0]),s:.15,st:.2,l:.5,c:pick([C.a.el,[.9,1,.95]]),vr:9}))}ucam(UP(C,-1.2,3.2,.6),UP(C,-.6,0,1.5+q),50,.04)}],
 [.9,C=>{const{a,o}=C;uat(a,UP(C,-1.6,0,0),C.y);useq(a,[[0,'land',20],[.45,'jump',20]]);upo(o,'jug',20);G.sky[3]=.45;G.dark=.3;nois(1.1,.45,300,2200,1.8);SFX.whoosh(1)},
  (C,q,dt)=>{const{o}=C;C.cy=q;const z=G.t*9;o.p=[C.c[0],lerp(3,4.2,q),C.c[2]];o.yaw=z;o.gnd=false;spin3(C,5,.6,3,0,7,14,{t:pick([T.spark,T.spark,T.leaf]),s:rnd(.1,.2),st:.2,l:.4,c:pick([C.a.el,[.9,1,.96]]),vr:9});ucam(UP(C,-3.6,1.4,.3),UP(C,0,0,5),64,.2*q)}],
 [1.75,C=>{const{a,o}=C;C.cy=1;C.n=-1;G.sky[3]=.45;G.dark=.3;a.cm='rh';upo(o,'jug',20)},
  (C,q,dt)=>{const{a,o}=C,h=lerp(4.2,10.5,q),z=G.t*9,n=Math.floor(q*11),am=C.y+q*TAU*2.6;o.p=[C.c[0],h,C.c[2]];o.yaw=z;o.gnd=false;a.p=[C.c[0]+Math.sin(am)*1.5,h-.2,C.c[2]+Math.cos(am)*1.5];a.gnd=false;a.yaw=am+Math.PI;
   if(n!==C.n){C.n=n;const P=[['backR',1],['spinK',1],['palmL',0],['heli',1],['hookR',0],['spinKL',-1],['backL',-1],['hsK',0],['flipK',-1],['tacklL',0],['axeR',0]][n%11];a.tr.length=0;upo(a,P[0],P[1]?28:56,P[1]?{y:P[1],x:0}:0);o.flash=.5;useq(o,[[0,['hitA','hitG','hitC','hitF'][n%4],40]]);SFX.hit(n*2+6,1);SFX.whoosh();buzz(10);burst(o.chest(),10,()=>({t:pick([T.spark,T.leaf]),v:rdir(9),s:.13,st:.25,l:.35,c:pick([a.el,[.9,1,.96]]),vr:9}))}
   const ca=C.y+1-q*TAU*.9;ucam([C.c[0]+Math.sin(ca)*5.2,h+.8,C.c[2]+Math.cos(ca)*5.2],V.add(C.c,[0,h,0]),54,.1*Math.sin(q*7));G.lines=.5;spin3(C,4,.6,3.4,h-4,h+3,15,{t:pick([T.spark,T.leaf]),s:rnd(.1,.2),st:.2,l:.4,c:pick([a.el,[.9,1,.96]]),vr:9})}],
 [3.95,C=>{const{a,o}=C;C.cy=1;a.cm='rf';uat(a,V.add(C.c,[0,12.4,0]),C.y);useq(a,[[0,'wAxeR',30],[.28,'axeR',60],[.4,'dive',20]]);uat(o,V.add(C.c,[0,10.5,0]),C.y+Math.PI);upo(o,'jug',20);G.sky[3]=.45;G.dark=.3},
  (C,q,dt)=>{const{a,o}=C,k=q<.3?0:((q-.3)/.7)**2;o.p=[C.c[0],lerp(10.5,.4,k),C.c[2]];a.p=[C.c[0]-C.d[0]*.4,o.p[1]+1.9-(q<.3?0:.4),C.c[2]-C.d[2]*.4];a.gnd=false;o.gnd=false;if(uev(C,dt,.25)){SFX.heavy(20);o.flash=1;useq(o,[[0,'blown',30]]);G.shake=.3}
   ucam(UP(C,-3.4,2.6,.4),V.add(o.p,[0,.6,0]),60,.08+q*.1);if(k>0)G.lines=.8}],
 [4.8,C=>{const{a,o}=C;G.invC=[.4,1,.7];crater(C.c,2.2);burstEl(a,V.add(C.c,[0,.5,0]),1.4);uat(o,[C.c[0],.1,C.c[2]]);o.st='blown';o.t=0;useq(o,[[0,'blown',20]]);o.v=V.add(V.mul(C.d,1),[0,4,0]);C.fall=1;uat(a,UP(C,-.6,.4,2.4));upo(a,'tuck',20,{x:-1,y:0});C.cy=2;C.bs=C.t},
  (C,q,dt)=>{const{a}=C;a.p=V.add(UP(C,lerp(-.6,-3,q),.4,0),[0,2.4*Math.sin(Math.PI*Math.min(1,.5+q*.6)),0]);ucam(UP(C,-6.5,3.5,.6),UP(C,0,0,1),56,-.04)}],
 [5.5,C=>{const{a}=C;uat(a,UP(C,-3,0,0),C.y);upo(a,WIN.reem,10);C.cy=2},
  (C,q,dt)=>{const{a}=C,f=a.fwd(),sd=[f[2],0,-f[0]];G.sky[3]=.45*(1-q);G.dark=.3*(1-q);ucam(V.add(a.p,[f[0]*2.3+sd[0]*1.3,.8,f[2]*2.3+sd[2]*1.3]),V.add(a.p,[0,1.25,0]),46,.04);if(Math.random()<.6)pt(V.add(C.c,[rnd(-3,3),rnd(2,6),rnd(-3,3)]),{t:T.leaf,v:[rnd(-1,1),-rnd(.5,1.5),rnd(-1,1)],s:.15,l:1.4,c:a.el,vr:4})}]],
 fx(C){const t=C.t,e=C.a.el;if(!C.cy)return;const k=C.cy<2?sm(0,1,C.cy):1,ex=C.cy>=2&&C.bs?t-C.bs:0,f=(ex?Math.max(0,1-ex*1.4):1)*(t>=3.95&&t<4.8?.35:1),R0=ex?1+ex*6:1;if(f<=0)return;for(let i=0;i<15;i++){const y=i*.8,R=(.5+i*.28)*k*R0+.01;ef('cres',M.trs(C.c[0],y,C.c[2],.08*Math.sin(t*3+i),t*(15-i*.5)+i*1.9,.1*Math.cos(t*2+i),[R,R*1.5,R]),i%3?e:[.9,1,.97],.8*f);ef('cres',M.trs(C.c[0],y+.3,C.c[2],0,t*(15-i*.5)+i*1.9+Math.PI,0,[R,R*1.5,R]),e,.55*f)}if(ex)uring(C.c,1+ex*9,.1,e,f)}},

// Eclipse: the moon swallows the sun, shadow clones blitz from every side at once, a violet singularity caves the floor in
eclipse:{D:6.8,H:5.05,K:3.9,s:[
 [0,C=>{const{a,o}=C;uat(a,UP(C,-4.5,0,0),C.y);useq(a,[[0,'seal',30],[.35,'raise',14]]);uat(o,C.c,C.y+Math.PI);upo(o,'guard',20);G.sky=[.05,.01,.1,0];G.dkC=[.55,.33,1];C.ec=0;ultClones(C,0);tone('sawtooth',300,60,1.3,.12);tone('sine',48,40,1.4,.4)},
  (C,q,dt)=>{const{a}=C,f=a.fwd(),sd=[f[2],0,-f[0]];C.ec=sm(.05,.9,q);G.sky[3]=.9*sm(.1,.9,q);G.dark=.75*sm(.1,.9,q);ucam(V.add(a.p,[-f[0]*2.6+sd[0]*1.3,.5,-f[2]*2.6+sd[2]*1.3]),V.add(a.p,[f[0]*6,5.5,f[2]*6]),54,-.08)}],
 [1.35,C=>{const{a,o}=C;C.ec=1;G.sky[3]=.9;G.dark=.75;uat(a,UP(C,-4.5,0,0),C.y);upo(a,'seal1',30);uat(o,C.c,C.y+Math.PI);upo(o,'guard',20);ultClones(C,1);C.cl.forEach((k,i)=>{const P=UA(C,i/C.cl.length*TAU,3.2,i%2?2.2:0);uat(k,P);k.yaw=Math.atan2(C.c[0]-P[0],C.c[2]-P[2])});for(const k of C.cl){burst(V.add(k.p,[0,1,0]),5,()=>({t:T.smoke,v:rdir(3),s:rnd(.3,.5),g:.6,l:.4,c:[.35,.2,.55],a:.5}))}SFX.sub();nois(.5,.4,500,3000,1)},
  (C,q,dt)=>{const ca=C.y+Math.PI+.6+q*.5;ucam([C.c[0]+Math.sin(ca)*5.8,3.4,C.c[2]+Math.cos(ca)*5.8],V.add(C.c,[0,1.1,0]),50,0)}],
 [2.05,C=>{const{a,o}=C;C.ec=1;G.sky[3]=.9;G.dark=.75;ultClones(C,1);C.w=-1;uat(o,[C.c[0],.3,C.c[2]],C.y+Math.PI);upo(o,'hitC',30)},
  (C,q,dt,lt)=>{const{o}=C,w=Math.min(2,Math.floor(lt/.62)),u=(lt-w*.62)/.62,N=C.cl.length;
   if(w!==C.w){C.w=w;for(const k of C.cl)burst(V.add(k.p,[0,1,0]),3,()=>({t:T.smoke,v:rdir(2.5),s:.35,g:.5,l:.35,c:[.35,.2,.55],a:.45}));SFX.sub()}
   C.cl.forEach((k,i)=>{const an=i/N*TAU+w*.9,h=(i+w)%2?2.2:0,R=u<.2?3.2:u<.36?lerp(3.2,.85,(u-.2)/.16):u<.6?.85:lerp(.85,2.8,(u-.6)/.4),P=UA(C,an,R,u>.2&&u<.6?Math.min(h,1.2):h);uat(k,P);k.yaw=Math.atan2(C.c[0]-P[0],C.c[2]-P[2]);k.gnd=P[1]<.05;if(uev(C,dt,w*.62+.12))upo(k,'dashK',40);if(uev(C,dt,w*.62+.23))upo(k,['tackle','kneeR','hsK','elbow','axeR','spinK'][(i+w)%6],60)});
   if(uev(C,dt,w*.62+.23)){o.flash=1;useq(o,[[0,['hitA','hitF','hitC'][w],60]]);G.shake=.35;G.inv=.03;G.invC=VIO;buzz(25);for(let i=0;i<N;i++)setTimeout(()=>SFX.heavy(10+w*6),i*14);burst(o.chest(),24,()=>({t:pick([T.spark,T.glow]),v:rdir(10),s:rnd(.15,.35),st:.25,l:.4,c:pick([VIO,[1,1,1]])}));pt(o.chest(),{t:T.ring,s:.5,g:16,l:.3,c:VIO})}
   o.p=[C.c[0],.3+w*.5+(u>.23?.3*Math.sin(Math.PI*Math.min(1,(u-.23)*2)):0),C.c[2]];o.gnd=false;
   const E=[UA(C,Math.PI*.5,4.4,.4),V.add(C.c,[C.d[0]*-1.2,6.2,C.d[2]*-1.2]),UA(C,-1.2,3.6,1.6)][w];ucam(E,V.add(C.c,[0,1.2,0]),[60,58,48][w],[.06,0,.2][w])}],
 [3.9,C=>{const{a,o}=C;C.ec=1;G.sky[3]=.9;G.dark=.75;for(const k of C.cl)burst(V.add(k.p,[0,1,0]),4,()=>({t:T.smoke,v:rdir(3),s:.4,g:.5,l:.4,c:[.35,.2,.55],a:.5}));ultClones(C,0);uat(a,UP(C,-1.2,0,0),C.y);useq(a,[[0,'tuck',30,{x:-1,y:0}],[.35,'raise',14]]);uat(o,[C.c[0],1.8,C.c[2]],C.y+Math.PI);upo(o,'jug',20);C.orb=0;tone('sine',60,420,1.1,.25);nois(1.1,.3,200,1800,1.4)},
  (C,q,dt)=>{const{a}=C;a.p=V.add(UP(C,-1.2,0,0),[0,6.5*sm(0,.35,q),0]);a.gnd=false;C.orb=q;C.op=V.add(a.p,[0,2.5*a.sc,0]);for(let i=0;i<3;i++){const s=V.add(C.op,rdir(2.5));pt(s,{t:T.glow,v:V.mul(V.sub(C.op,s),2.6),s:.15,l:.38,c:pick([VIO,[.2,.05,.3]])})}ucam(UP(C,-2.6,3.2,.6),V.add(a.p,[0,1,0]),58,-.06)}],
 [4.5,C=>{const{a,o}=C;C.ec=1;G.sky[3]=.9;G.dark=.75;uat(a,V.add(UP(C,-1.2,0,0),[0,6.5,0]),C.y);upo(a,'hammer',60,0,'wHam');uat(o,[C.c[0],1.8,C.c[2]],C.y+Math.PI);upo(o,'jug',20);C.orb=1;C.op=V.add(a.p,[0,2.5*a.sc,0]);C.o0=C.op.slice();C.sg=0;SFX.whoosh(1);tone('sawtooth',400,50,.6,.15)},
  (C,q,dt)=>{const{o}=C,k=sm(0,.35,q);C.op=V.mix(C.o0,[C.c[0],.1,C.c[2]],k);C.sg=sm(.35,1,q);o.p[1]=lerp(1.8,.5,C.sg);for(let i=0;i<5;i++){const an=rnd(TAU),R=rnd(1.5,7),s=[C.c[0]+Math.sin(an)*R,.1,C.c[2]+Math.cos(an)*R];pt(s,{t:pick([T.smoke,T.shard,T.glow]),v:V.add(V.mul(V.sub(C.c,s),1.5*C.sg),[Math.cos(an)*4,rnd(0,1),-Math.sin(an)*4]),s:rnd(.12,.35),l:.5,c:pick([VIO,[.25,.15,.35]]),vr:6,a:.8})}if(q>.35)G.shake=Math.max(G.shake,.15*C.sg);ucam(V.add(C.c,[-C.d[0]*3.5,9,-C.d[2]*3.5]),C.c,56,q*.5)}],
 [5.05,C=>{const{a,o}=C;G.inv=.14;G.invC=[.75,.5,1];C.orb=-1;C.sg=-1;C.im=C.t;crater(C.c,3.2);burst(V.add(C.c,[0,.3,0]),40,()=>({t:pick([T.shard,T.smoke,T.glow]),v:V.add(rdir(9),[0,rnd(4,12),0]),s:rnd(.15,.45),gr:9,l:rnd(.7,1.2),c:pick([VIO,[.3,.2,.4],[1,1,1]]),vr:8,a:.9}));uat(o,[C.c[0],.3,C.c[2]]);o.st='blown';o.t=0;useq(o,[[0,'blown',20]]);o.v=[0,3,0];C.fall=1;uat(a,UP(C,-4,2,0),C.y);upo(a,'land',20);SFX.koHit()},
  (C,q,dt)=>{ucam(UP(C,-8,3.5,1),V.add(C.c,[0,.8,0]),60,-.04)}],
 [5.8,C=>{const{a}=C;uat(a,UP(C,-3.2,0,0),C.y);upo(a,'win',10)},
  (C,q,dt)=>{const{a}=C,f=a.fwd(),sd=[f[2],0,-f[0]];C.ec=1-sm(0,1,q);G.sky[3]=.9*(1-sm(0,1,q));G.dark=.75*(1-sm(0,1,q));ucam(V.add(a.p,[-f[0]*2.5+sd[0]*1.2,1.7,-f[2]*2.5+sd[2]*1.2]),V.add(a.p,[f[0]*5,1.5+q*2,f[2]*5]),50,0)}]],
 fx(C){const t=C.t,e=C.a.el;if(C.ec>0&&C.ec!=null){const sp=UP(C,34,-6,20),k=C.ec,mp=V.add(sp,V.add(V.mul(C.s,lerp(10,0,k)),V.mul(C.d,-.8))),tot=sm(.85,1,k);ef('ball',M.trs(...sp,0,0,0,4),[1,.86,.6],1-.7*tot);ef('ball',M.trs(...ubh(sp,4),0,0,0,8),[1,.8,.5],.3*(1-tot));if(tot>0){ef('ball',M.trs(...ubh(sp,4),0,0,0,6.8),VIO,.55*tot);uringV(C,ubh(sp,1),4.4,[.85,.7,1],.9*tot)}EF.push({m:blk(),x:M.trs(...mp,0,0,0,3.9),a:1,md:0,c:V.mul(e,2)})}
  if(C.orb>0){const s=.15+C.orb*.6;ef('ball',M.trs(...ubh(C.op,s*.9),0,t*3,0,s*1.6),e,.8);EF.push({m:blk(),x:M.trs(...C.op,0,0,0,s*.55),a:1,md:0,c:V.mul(e,2)})}
  if(C.sg>0){const k=C.sg,R=lerp(4.5,.5,k);for(let i=0;i<3;i++)uring(C.c,R*(1+i*.35),.06+i*.04,i%2?[.3,.1,.5]:e,.9,t*(4+i*2));EF.push({m:blk(),x:M.trs(C.c[0],0,C.c[2],0,0,0,[.4+k*1.6,.12+k*.5,.4+k*1.6]),a:1,md:0,c:V.mul(e,2)})}
  if(C.im){const z=t-C.im,k=sm(0,.5,z);if(z<1.2){ef('ball',M.trs(C.c[0],.3,C.c[2],0,0,0,(z<.08?2.5*(1-z/.08):4*k)+.01),z<.08?[1,1,1]:e,.8*(1-k));for(let i=0;i<2;i++)uring(C.c,.5+k*(7+i*3),.1,i?[1,1,1]:e,(1-k)*.9)}}}}};

// shadow clones for the Eclipse ultimate: plain fighters drawn by render(), made once and reused
let ECLN=null;
function ultClones(C,on){const{a,o}=C;if(on&&!ECLN){ECLN=[];for(let i=0;i<6;i++)ECLN.push(new Fi(a.ci,a.side,null))}if(!ECLN)return;const n=S.q===0?3:6;C.cl=on?ECLN.slice(0,n):[];
 for(const k of ECLN){k.vis=0}for(const k of C.cl){if(k.st!=='cine'){k.set('cine');k.foe=o}k.vis=1;k.alt=a.alt;k.glow=1;k.face=2;k.gh.length=0;k.tr.length=0;k.rb=null;upo(k,'seal',30)}}

function startCine(a,o){const d=V.nrm([o.p[0]-a.p[0],0,o.p[2]-a.p[2]]);let c=[o.p[0],0,o.p[2]];const r=Math.hypot(c[0],c[2]);if(r>6.5)c=V.mul(c,6.5/r);const k=a.ci===ECL?'eclipse':a.d.id;
 G.cine={a,o,k,t:0,i:-1,d,c,s:[d[2],0,-d[0]],y:Math.atan2(d[0],d[2]),hit:0,cl:[]};G.pr.length=0;G.fx.length=0;parts.length=0;G.bolts.length=0;
 for(const f of[a,o]){f.set('cine');f.v=[0,0,0];f.hs=0;f.gnd=true;f.tr.length=0;f.gh.length=0;f.prime=0;f.rb=null}a.cm=null;
 if(a.ai)G.cine.m=6;else if(!S.mash)G.cine.m=8;G.sup.forEach(s=>s&&s.on&&s.leave());SFX.ult();banner(a.d.ul,a,undefined,1.25);$('#app').classList.add('cine');G.flash=[1,1,1,.8];G.lines=0;
 // the skip button shows from the second time this ultimate is seen
 if(!S.us)S.us=[];const sn=S.us.includes(k);$('#skip').hidden=!sn;if(!sn){S.us.push(k);save()}}
function ultHit(C){const{a,o}=C;C.hit=1;$('#mash').hidden=true;$('#skip').hidden=true;const dm=335*a.d.pw*a.bf.at*(a.aw>0?1.2:1)*(1+.016*Math.min(20,C.m||0));o.hp=Math.max(G.train?60:0,o.hp-dm);if(o.hp<=0&&!a.ai)G.ulko=1;a.cb+=1;a.cbT=1.5;a.cbD+=dm;o.ck=Math.min(100,o.ck+12);if(o.hp<=0){o.dead=true;C.kill=1}
 G.flash=[1,1,1,.95];G.inv=.12;G.invC=a.el;G.shake=.85;G.lines=1;G.punch=.5;G.ts=.35;G.tsT=.32;SFX.boom(1.25);SFX.ko();buzz(60);G.ev('ult',a)}
// skip: jump to shot K, a beat before the hit; the damage and the finish still play
function ultSkip(){const C=G.cine;if(!C||C.hit||C.i<0||$('#skip').hidden)return;const U=ULT[C.k];$('#skip').hidden=true;if(C.t>=U.K)return;C.t=U.K;C.i=-1;if(C.m==null||C.m<6)C.m=Math.max(C.m||0,6);parts.length=0;G.bolts.length=0;SFX.uiBack()}
function cineStep(dt){const C=G.cine,U=ULT[C.k],{a,o}=C;C.t+=dt;const t=C.t;let i=Math.max(0,C.i);while(i+1<U.s.length&&t>=U.s[i+1][0])i++;
 if(i!==C.i){C.i=i;C.t0=U.s[i][0];C.t1=i+1<U.s.length?U.s[i+1][0]:U.D;G.cbg=null;a.face=2;o.face=1;a.glow=.8;if(!C.hit&&C.t0>=U.H)ultHit(C);U.s[i][1](C)}
 if(!a.ai&&S.mash&&!C.hit&&t>.5&&t<U.H-.2&&$('#mash').hidden){$('#mash').hidden=false;$('#mash b').textContent='+'+Math.round((C.m||0)*1.6)+'%'}
 U.s[i][2](C,clamp((t-C.t0)/(C.t1-C.t0),0,1),dt,t-C.t0);
 for(let j=G.fx.length-1;j>=0;j--){const q=G.fx[j];if(q.k!=='shard')continue;q.t+=dt;q.v[1]-=14*dt;for(let k=0;k<3;k++)q.p[k]+=q.v[k]*dt;q.r+=dt*6;if(q.p[1]<.1){q.p[1]=.1;q.v=[0,0,0]}if(q.t>q.l)G.fx.splice(j,1)}
 for(const f of[a,o,...C.cl]){f.flash=Math.max(0,f.flash-dt*8);f.t+=dt;if(f===o&&C.fall)o.upd2(dt);f.anim(dt,dt)}
 if(t>=U.D)ultEnd(C)}
function ultEnd(C){const{a,o}=C,k=C.kill;ultClones(C,0);G.cine=null;a.glow=0;a.cm=null;a.set('idle');a.p[1]=0;a.gnd=true;a.inv=.3;if(o.st==='cine'){o.p[1]=0;o.gnd=true;o.set('down',[[0,'down',22]])}G.dark=0;G.dkC=null;G.sky=null;G.cbg=null;CAM.roll=0;CAM.cut=1;CAM.yaw=G.f[0].angTo();$('#app').classList.remove('cine');$('#skip').hidden=true;$('#mash').hidden=true;if(k)G.ko(a,o)}
Fi.prototype.upd2=function(dt){if(this.st==='blown'){this.v[1]-=26*dt;for(let j=0;j<3;j++)this.p[j]+=this.v[j]*dt;const r=Math.hypot(this.p[0],this.p[2]);if(r>RAD-.3){this.p[0]*=(RAD-.3)/r;this.p[2]*=(RAD-.3)/r}if(this.p[1]<=0){this.p[1]=0;this.gnd=true;this.v=[0,0,0];dust(this.p,8);SFX.land();this.set('down',[[0,'down',22]]);}}};
function cineFx(C){ULT[C.k].fx(C)}
