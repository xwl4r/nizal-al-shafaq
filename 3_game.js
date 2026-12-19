// ---------- poses (degrees) ----------
// r body, s spine, n head, la/ra upper arms, le/re elbows, ll/rl thighs, lk/rk knees, lf/rf feet offset. Right side mirrors y,z.
const IX={h:0,r:3,s:6,n:9,la:12,le:15,ra:16,re:19,ll:20,lk:23,lf:24,rl:25,rk:28,rf:29,lh:30,rh:31};
const ps=o=>{const a=new Float32Array(32);for(const k in o){const v=o[k],i=IX[k];if(typeof v==='number')a[i]=v*D2;else v.forEach((x,j)=>a[i+j]=k==='h'?x:x*D2)}return a};
const mir=p=>{const o=p.slice();for(const i of[3,6,9]){o[i+1]=-p[i+1];o[i+2]=-p[i+2]}for(const[a,b,n]of[[12,16,4],[20,25,5],[30,31,1]])for(let j=0;j<n;j++){o[a+j]=p[b+j];o[b+j]=p[a+j]}return o};
const PO={
 idle:ps({r:[7,19,-6],s:[6,-6,5],n:[-6,0,6],la:[-23,-29,16],ra:[-17,9,5],ll:[-31,15,8],rl:[-28,18,-6],le:-129,re:-144,lk:69,rk:78}), // mocap
 idleS:ps({r:[8,30,0],s:[8,8,0],n:[-10,-38,0],la:[-20,0,26],le:-70,ra:[-30,10,34],re:-52,rh:38,ll:[8,12,12],lk:34,rl:[-36,4,12],rk:40}),
 idleB:ps({r:[11,-36,-21],s:[3,-9,1],n:[-7,0,2],la:[-69,-64,85],ra:[-2,-5,21],ll:[-47,-15,46],rl:[-20,-1,7],le:-84,re:-78,lk:59,rk:59}), // mocap
 idleF:ps({r:[2,-40,0],s:[2,14,4],n:[-6,26,0],la:[-70,6,18],le:-40,ra:[10,0,34],re:-96,ll:[-46,0,6],lk:40,lf:22,rl:[6,20,8],rk:22}),
 jump:ps({r:[10,0,0],s:[10,0,0],n:[-18,0,0],la:[20,0,48],le:-40,ra:[28,0,52],re:-34,ll:[-72,0,8],lk:92,rl:[-18,0,10],rk:62}),
 fall:ps({r:[4,0,0],s:[4,0,0],n:[6,0,0],la:[-30,0,88],le:-34,ra:[-30,0,88],re:-34,ll:[-34,0,12],lk:40,rl:[-8,0,14],rk:34}),
 dash:ps({r:[52,0,0],s:[10,0,0],n:[-50,0,0],la:[58,0,16],le:-10,ra:[58,0,16],re:-10,ll:[-62,0,4],lk:70,rl:[22,0,4],rk:24}),
 guard:ps({r:[8,-14,0],s:[18,0,0],n:[4,10,0],la:[-78,-34,4],le:-98,ra:[-84,-30,4],re:-94,ll:[-40,0,12],lk:54,rl:[0,6,14],rk:48}),
 charge:ps({r:[0,0,0],s:[10,0,0],n:[-8,0,0],la:[18,0,34],le:-92,ra:[18,0,34],re:-92,ll:[-30,0,30],lk:54,rl:[-30,0,30],rk:54}),
 chargeUp:ps({r:[-6,0,0],s:[-18,0,0],n:[-26,0,0],la:[6,0,58],le:-58,ra:[6,0,58],re:-58,ll:[-22,0,30],lk:40,rl:[-22,0,30],rk:40}),
 wJabR:ps({r:[14,-28,-6],s:[-3,-13,3],n:[5,0,14],la:[-35,-61,41],ra:[-31,-14,23],ll:[-37,-3,20],rl:[-7,-10,11],le:-138,re:-138,lk:41,rk:13}), // mocap
 jabR:ps({r:[14,18,5],s:[-7,2,4],n:[-3,0,13],la:[-33,-66,40],ra:[-80,-2,37],ll:[-60,-3,1],rl:[21,3,12],le:-131,re:-36,lk:52,rk:0}), // mocap
 wKickR:ps({r:[-4,17,-7],s:[4,-7,10],n:[7,0,6],la:[-27,-26,44],ra:[-24,7,31],ll:[-13,-7,0],rl:[-76,-172,-171],le:-133,re:-123,lk:34,rk:126}), // mocap
 kickR:ps({r:[-8,38,-15],s:[12,-8,13],n:[12,0,16],la:[-22,-42,28],ra:[-37,20,37],ll:[-3,-4,5],rl:[-45,-147,177],le:-128,re:-125,lk:34,rk:80}), // mocap
 wElb:ps({r:[6,-60,0],s:[6,-24,0],n:[0,70,0],la:[-40,0,10],le:-90,ra:[10,0,60],re:-130,ll:[-40,20,4],lk:50,rl:[20,0,8],rk:40}),
 elbow:ps({r:[16,58,0],s:[12,30,0],n:[-8,-78,0],la:[20,0,30],le:-70,ra:[-78,52,26],re:-138,ll:[34,0,6],lk:12,rl:[-60,-50,4],rk:58}),
 wThr:ps({r:[-4,-30,0],s:[-8,-30,0],n:[4,54,0],la:[24,0,30],le:-120,ra:[40,0,24],re:-120,ll:[-50,20,6],lk:74,rl:[6,0,8],rk:60}),
 thrust:ps({r:[26,0,0],s:[14,0,0],n:[-32,0,0],la:[-94,-8,8],le:-4,lh:-60,ra:[-94,-8,8],re:-4,rh:-60,ll:[34,0,6],lk:10,rl:[-66,0,6],rk:66}),
 wHam:ps({r:[1,16,0],s:[-4,-8,0],n:[-4,0,-3],la:[-54,-111,120],ra:[-55,-101,145],ll:[-19,-178,-5],rl:[-18,174,-7],le:-94,re:-99,lk:12,rk:20}), // mocap
 hammer:ps({r:[29,27,-5],s:[3,1,-1],n:[-27,0,-2],la:[-54,-40,17],ra:[-50,-19,8],ll:[17,179,-13],rl:[17,-176,1],le:-70,re:-77,lk:20,rk:19}), // mocap
 wUp:ps({r:[11,25,3],s:[5,-2,7],n:[-12,0,-4],la:[-31,14,5],ra:[11,61,8],ll:[-26,4,14],rl:[-30,-15,29],le:-137,re:-61,lk:46,rk:44}), // mocap
 upper:ps({r:[11,71,-5],s:[2,16,-7],n:[-10,0,0],la:[-39,-7,13],ra:[-66,-67,109],ll:[-35,-26,31],rl:[-11,18,5],le:-130,re:-54,lk:40,rk:43}), // mocap
 spinK:ps({r:[-6,78,-34],s:[0,-20,-12],n:[0,-50,26],la:[-10,0,86],le:-30,ra:[30,0,70],re:-24,ll:[4,-40,0],lk:12,rl:[-82,64,20],rk:2,rf:34}),
 airK:ps({r:[-13,100,-19],s:[23,-24,4],n:[17,0,15],la:[-56,-100,107],ra:[-81,-27,93],ll:[-37,7,26],rl:[-42,-121,177],le:-36,re:-19,lk:48,rk:24}), // mocap
 dive:ps({r:[-34,20,0],s:[14,0,0],n:[18,-16,0],la:[20,0,70],le:-40,ra:[30,0,80],re:-30,ll:[-70,0,4],lk:110,rl:[-58,0,2],rk:4,rf:20}),
 slR0:ps({r:[-6,63,7],s:[5,-4,8],n:[-16,0,1],la:[-26,-107,90],ra:[-64,-39,11],ll:[-13,4,-4],rl:[4,2,9],le:-33,re:-66,lk:29,rk:27}), // mocap
 slR1:ps({r:[-9,93,7],s:[5,4,2],n:[-13,0,-1],la:[-35,-96,92],ra:[-65,-64,26],ll:[-17,-8,-10],rl:[10,17,10],le:-24,re:-54,lk:32,rk:25}), // mocap
 slU0:ps({r:[22,155,21],s:[14,7,8],n:[-16,0,-8],la:[-37,-9,29],ra:[-55,72,-39],ll:[-52,54,-53],rl:[-53,-21,50],le:-72,re:-30,lk:73,rk:80}), // mocap
 slU1:ps({r:[1,-171,14],s:[7,22,7],n:[-9,0,-2],la:[-46,-48,73],ra:[-69,-98,76],ll:[-29,-6,-21],rl:[-1,14,23],le:-75,re:-36,lk:46,rk:46}), // mocap
 slD0:ps({r:[-11,-38,1],s:[9,-7,5],n:[-10,0,2],la:[-41,-98,89],ra:[-60,-61,41],ll:[-11,6,7],rl:[9,-4,-1],le:-66,re:-66,lk:35,rk:28}), // mocap
 slD1:ps({r:[6,-20,0],s:[12,-2,1],n:[-11,0,2],la:[-52,-88,74],ra:[-51,-58,27],ll:[-35,-1,4],rl:[-10,6,-3],le:-42,re:-58,lk:35,rk:31}), // mocap
 thr0:ps({r:[10,-25,-1],s:[-2,-3,3],n:[-7,0,-3],la:[11,6,-1],ra:[-52,45,26],ll:[-38,2,8],rl:[9,1,4],le:-55,re:-132,lk:38,rk:0}), // mocap
 thr1:ps({r:[18,10,0],s:[-10,15,0],n:[-11,0,-10],la:[1,-40,9],ra:[-79,29,-10],ll:[-39,-6,0],rl:[-8,6,3],le:-64,re:-106,lk:36,rk:41}), // mocap
 seal:ps({r:[4,0,0],s:[12,0,0],n:[6,0,0],la:[-56,-42,6],le:-82,lh:-20,ra:[-56,-42,6],re:-82,rh:-20,ll:[-30,0,22],lk:50,rl:[-18,0,22],rk:42}),
 power:ps({r:[6,20,0],s:[8,14,0],n:[-6,-30,0],la:[-38,-30,20],le:-96,ra:[-104,30,26],re:-128,ll:[-34,0,14],lk:40,rl:[10,0,14],rk:30}),
 raise:ps({r:[-8,0,0],s:[-16,0,0],n:[-22,0,0],la:[-146,0,30],le:-22,ra:[-146,0,30],re:-22,ll:[-26,0,18],lk:34,rl:[-4,0,18],rk:24}),
 stomp:ps({r:[26,0,0],s:[34,0,0],n:[-46,0,0],la:[-44,0,10],le:-4,ra:[-44,0,10],re:-4,ll:[-78,0,18],lk:100,rl:[-2,0,16],rk:76}),
 hitA:ps({r:[-24,-4,9],s:[3,6,7],n:[-14,0,-4],la:[-55,1,97],ra:[4,6,28],ll:[-8,31,12],rl:[6,16,21],le:-61,re:-69,lk:67,rk:51}), // mocap
 hitC:ps({r:[39,-18,-32],s:[22,-9,-8],n:[-16,0,9],la:[-43,21,45],ra:[15,51,43],ll:[-84,148,-98],rl:[-53,37,-38],le:-34,re:-39,lk:72,rk:39}), // mocap
 blown:ps({r:[-72,0,0],s:[16,0,0],n:[24,0,0],la:[-72,0,34],le:-18,ra:[-60,0,44],re:-24,ll:[-44,0,12],lk:22,rl:[-26,0,16],rk:40}),
 jug:ps({r:[-46,10,0],s:[-22,0,6],n:[-30,0,0],la:[-30,0,74],le:-20,ra:[-14,0,66],re:-26,ll:[-24,0,14],lk:42,rl:[2,0,16],rk:54}),
 down:ps({r:[-82,-88,99],s:[11,1,2],n:[-18,0,8],la:[1,18,68],ra:[2,0,63],ll:[-31,15,9],rl:[-28,39,15],le:-22,re:-26,lk:74,rk:51}), // mocap
 up:ps({r:[25,1,-1],s:[19,-1,-3],n:[-12,0,-1],la:[5,-19,46],ra:[-26,-14,31],ll:[-76,39,-8],rl:[-80,35,-11],le:-76,re:-38,lk:95,rk:96}), // mocap
 gbrk:ps({r:[43,20,30],s:[12,8,-3],n:[-19,0,-6],la:[4,20,42],ra:[-1,44,35],ll:[-39,0,10],rl:[-68,3,29],le:-48,re:-37,lk:5,rk:82}), // mocap
 win:ps({r:[0,-10,0],s:[-4,0,0],n:[-6,10,0],la:[-52,-50,6],le:-104,ra:[-58,-46,4],re:-100,ll:[-4,0,12],lk:4,rl:[2,0,12],rk:2}),
 winS:ps({r:[0,16,0],s:[-4,0,0],n:[-8,-14,0],la:[6,0,30],le:-84,ra:[-24,0,46],re:-12,rh:44,ll:[-6,0,12],lk:6,rl:[6,0,14],rk:4}),
 winUp:ps({r:[0,14,0],s:[-8,0,0],n:[-12,-12,0],la:[10,0,24],le:-84,ra:[-172,0,8],re:-6,ll:[-6,0,12],lk:6,rl:[4,0,12],rk:2}),
};
for(const[a,b]of[['wJabL','wJabR'],['jabL','jabR'],['wKickL','wKickR'],['kickL','kickR'],['airKL','airK'],['hitB','hitA'],['hitD','hitC']])PO[a]=mir(PO[b]);
PO.slL0=PO.slR1.slice();PO.slL1=PO.slR0.slice();PO.slL1[IX.ra]=-84*D2;PO.slL1[IX.ra+1]=70*D2;PO.slL1[IX.re]=-8*D2;
const WIN={haitham:'winUp',jamra:'winUp',ghaith:'win',layl:'winS',raad:'winS',reem:'winUp'},IDLE={raad:'idleS',reem:'idleF',haitham:'idle',jamra:'idleF',ghaith:'idleB',layl:'idleS'};
// moves: d duration, h hit time, c cancel, r reach, dm damage, ty type, l limb, k keys [t,pose,stiffness]
const MV={
 jabR:{d:.4,h:.1,c:.2,r:1.45,dm:26,ty:'a',l:'rh',k:[[0,'wJabR',40],[.05,'jabR',55]]},
 jabL:{d:.4,h:.1,c:.2,r:1.45,dm:26,ty:'b',l:'lh',k:[[0,'wJabL',40],[.05,'jabL',55]]},
 kickR:{d:.48,h:.14,c:.25,r:1.6,dm:32,ty:'a',l:'rf',k:[[0,'wKickR',36],[.08,'kickR',42]]},
 kickL:{d:.46,h:.13,c:.24,r:1.6,dm:32,ty:'b',l:'lf',k:[[0,'wKickL',36],[.07,'kickL',42]]},
 elbow:{d:.48,h:.14,c:.26,r:1.4,dm:36,ty:'c',l:'rh',k:[[0,'wElb',34],[.08,'elbow',50]]},
 spin:{d:.52,h:.17,c:.3,r:1.7,dm:38,ty:'a',l:'rf',sp:1,k:[[0,'wKickR',30],[.05,'spinK',19]]},
 hammer:{d:.6,h:.22,c:.36,r:1.6,dm:46,ty:'c',l:'rh',sh:1,k:[[0,'wHam',24],[.15,'hammer',48]]},
 thrust:{d:.62,h:.18,c:.46,r:1.7,dm:62,ty:'blow',l:'both',k:[[0,'wThr',30],[.12,'thrust',60]]},
 lift:{d:.5,h:.17,c:.26,r:1.6,dm:38,ty:'launch',l:'rh',k:[[0,'wUp',34],[.11,'upper',46]]},
 slashR:{d:.42,h:.12,c:.22,r:1.9,dm:27,ty:'a',l:'sw',k:[[0,'slR0',40],[.07,'slR1',38]]},
 slashL:{d:.42,h:.11,c:.22,r:1.9,dm:27,ty:'b',l:'sw',k:[[0,'slL0',40],[.05,'slL1',38]]},
 slashUp:{d:.6,h:.17,c:.46,r:2,dm:62,ty:'blow',l:'sw',k:[[0,'slD0',32],[.12,'slD1',46]]},
 liftS:{d:.5,h:.17,c:.26,r:1.9,dm:38,ty:'launch',l:'sw',k:[[0,'slU0',36],[.11,'slU1',44]]},
 air1:{d:.42,h:.12,c:.2,r:1.8,dm:30,ty:'air',l:'rf',k:[[0,'wKickR',40],[.06,'airK',44]]},
 air2:{d:.42,h:.12,c:.2,r:1.8,dm:30,ty:'air',l:'lf',k:[[0,'wKickL',40],[.06,'airKL',44]]},
 airS1:{d:.42,h:.12,c:.2,r:2,dm:30,ty:'air',l:'sw',k:[[0,'slR0',40],[.06,'slR1',40]]},
 airS2:{d:.42,h:.12,c:.2,r:2,dm:30,ty:'air',l:'sw',k:[[0,'slL0',40],[.06,'slL1',40]]},
 slam:{d:.6,h:.2,c:.5,r:2,dm:66,ty:'slam',l:'rh',k:[[0,'wHam',28],[.14,'hammer',54]]},
 slamS:{d:.6,h:.2,c:.5,r:2.1,dm:66,ty:'slam',l:'sw',k:[[0,'slD0',28],[.14,'slD1',54]]},
 dive:{d:.7,h:.2,c:.5,r:1.6,dm:44,ty:'c',l:'rf',k:[[0,'jump',30],[.06,'dive',34]]}};
const DIF=[{get nm(){return tx('easy')},re:.6,ag:.36,gu:.1,su:.008,cx:[3,8],rc:.25,ju:.3,ul:.3,pa:.04,gb:.08},{get nm(){return tx('mid')},re:.34,ag:.66,gu:.28,su:.024,cx:[5,15],rc:.55,ju:.6,ul:.7,pa:.12,gb:.18},{get nm(){return tx('hard')},re:.2,ag:.88,gu:.48,su:.05,cx:[8,40],rc:.85,ju:.85,ul:1,pa:.24,gb:.3}];DIF.forEach((d,i)=>d.lv=i);
// fighter personalities on top of the difficulty: multipliers, and ps (style) read by think()
const PERS={haitham:{},jamra:{ps:'rush',ag:1.15,gu:.75,re:.85},ghaith:{ps:'def',gu:1.4,gb:2,pa:1.6,ag:.9},layl:{ps:'flank',re:.9},raad:{ps:'range',ju:1.35,ag:.9},reem:{ag:1.05},eclipse:{ag:1.12,gu:1.15,pa:1.3,re:.85}};
function pers(df,ci){const b=DIF[df],m=PERS[CH[ci].key||CH[ci].id]||{},o={lv:df,nm:b.nm,cx:b.cx,ps:m.ps};for(const k of['re','ag','gu','su','rc','ju','ul','pa','gb'])o[k]=k==='re'?b[k]*(m[k]||1):Math.min(.95,b[k]*(m[k]||1));return o}
const RAD=16.2,G={f:[],sup:[],bolts:[],dec:[],rip:[],gray:0,inv:0,rad:0,flk:0,pr:[],fx:[],ar:0,mode:'menu',time:99,ts:1,shake:0,flash:[1,1,1,0],lines:0,dark:0,cine:null,t:0,ev(){}};
// STR/STH: an auto string turns into its finisher after STR moves or STH hits (6-10 hits a string; dashes, jutsu and the partner chain strings up to 30).
// PARRY: guard this soon before a hit for a perfect parry. CTR: counter-hit damage.
const STR=8,STH=8,PARRY=.16,CTR=1.2;
// per-fighter multipliers: chakra charge, jutsu damage, attack, max swaps. Survival upgrade cards and Eclipse's second phase change them.
const BF0={ck:1,ju:1,at:1,sm:4};
const EARLY=new Set(['idle','guard','charge']);const HURT=new Set(['hit','jug','blown','gbreak','held','wall']);
// BUF: seconds a pressed action waits to come out (it waits through an attack's recovery, then this long); LSCD: leader switch cooldown
const BUF=.18,LSCD=12;const GHOST=.2,GHP=[];// ghost trail: Max 7, Balanced 2, Low none; matrices reused from GHP
class Fi{
 constructor(ci,side,ai){this.ci=ci;this.d=CH[ci];this.m=MODELS[ci];this.side=side;this.ai=ai;this.el=hex(this.d.el);if(this.d.alt)this.alt=this.d.alt;this.W=BIND.map(()=>M.id());this.S=new Float32Array(NB*16);this.cur=PO[IDLE[this.d.id]].slice();this.sc=this.d.sc;this.tr=[];this.bf=BF0;this.reset()}
 reset(){const s=this.side?1:-1;this.p=[0,0,3.2*s];this.v=[0,0,0];this.yaw=this.side?Math.PI:0;this.hp=this.d.hp;this.hpL=this.hp;this.ck=35;this.sub=this.bf.sm;this.subT=0;this.gd=100;this.st='idle';this.t=0;this.seq=null;this.hs=0;this.inv=0;this.hov=0;this.gnd=true;this.gk=1;this.cb=0;this.cbT=0;this.cbD=0;this.tk=0;this.aw=0;this.prime=0;this.primeT=0;this.buf=null;this.mx=0;this.mz=0;this.wG=false;this.wC=false;this.ph=0;this.flash=0;this.face=0;this.aura=0;this.dj=0;this.cool=0;this.mv=null;this.step=0;this.best=0;this.vis=1;this.aiT=.6;this.plan='';this.rb=null;this.tl=[0,0,0];this.hold=0;this.chg=0;this.gh=[];this.ght=0;this.kf=null;this.lift=0;this.skid=0;this.scd=3;this.lnd=0;this.ln=0;this.dk='n';this.br=0;this.hi=0;this.ns=0;this.pcd=0;this.pw=0;this.hl=[0,0];this.usedAw=false;this.pinv=0;this.cw=0;this.wsp=0;this.runT=0;this.spr=false;this.ach=0;this.dc=1;this.lsc=4;this.tr.length=0;if(this.foe)this.yaw=this.angTo()}
 angTo(o=this.foe){return Math.atan2(o.p[0]-this.p[0],o.p[2]-this.p[2])}
 dist(o=this.foe){return Math.hypot(o.p[0]-this.p[0],o.p[2]-this.p[2])}
 fwd(y=this.yaw){return[Math.sin(y),0,Math.cos(y)]}
 set(s,seq){if(this.st==='guard'&&s!=='guard')this.pcd=.3;this.st=s;this.t=0;this.seq=seq||null;this.did=false;this.lift=0;if(s!=='atk')this.mv=null;if(s==='idle')this.tk=0;else{this.runT=0;this.spr=false}if(s==='down'||s==='idle')this.wsp=0}
 // wall splat: a hard blow into the arena edge pins the foe there, cracks the wall and keeps the combo alive
 splat(n){const A=this.foe;this.wsp=1;this.wn=n;this.set('wall',[[0,'blown',70],[.07,'hitC',16]]);this.v=[0,0,0];this.gnd=false;this.hov=.2;this.p[1]=Math.max(this.p[1],.3);this.yaw=Math.atan2(-n[0],-n[2]);this.hp=Math.max(1,this.hp-24);this.flash=.65;A.cbT=1.5;
  G.shake=Math.max(G.shake,.4);G.inv=.04;G.invC=A.el;G.punch=Math.max(G.punch||0,.7);if(!CALM)CAM.roll=(Math.random()<.5?-1:1)*.1;G.ts=.4;G.tsT=.12;SFX.heavy();SFX.boom(.8);if(!this.ai||!A.ai)buzz(40);
  const c=V.add(this.chest(),V.mul(n,.3)),u=[-n[2],0,n[0]];pt(c,{t:T.star,s:1.7,g:-2,l:.2,c:[1,.95,.8]});pt(c,{t:T.ring,s:.4,g:12,l:.32,c:A.el});pt(c,{t:T.flare,s:2.4,g:-3,l:.16,c:[1,1,1],r:rnd(-1,1)});
  for(let i=0;i<7;i++){const a=i/7*TAU+rnd(.4),L=rnd(.5,1.3),d=V.add(V.mul(u,Math.cos(a)),[0,Math.sin(a),0]);burst(V.add(c,V.mul(d,L*.4)),3,()=>({t:T.shard,v:V.add(V.mul(d,rnd(2,5)),V.mul(n,-rnd(2,5))),s:rnd(.07,.16),l:rnd(.5,.9),gr:14,c:V.mul(DUST(),.55),vr:9}))}
  burst(c,14,()=>({t:T.smoke,v:V.add(rdir(3),V.mul(n,-2.5)),s:rnd(.2,.4),g:.5,l:.5,c:DUST(),a:.85,dr:3}));G.dec.push([this.p[0],this.p[2],2.2,Math.random()*9,G.t]);if(G.dec.length>14)G.dec.shift();G.pop(tx('wsp'),A,'gb');A.nws=(A.nws||0)+1;G.ev('wall',A)}
 chest(){return[this.p[0],this.p[1]+1.15*this.sc,this.p[2]]}
 spend(n){n*=this.aw>0?.6:1;if(this.ck<n)return false;this.ck-=n;return true}
 // ---- actions ----
 act(a){const s=this.st,o=this.foe;
  if(a==='sub'){if((s==='hit'||s==='jug'||s==='held'||s==='wall'||(s==='blown'&&this.t<.6))&&this.sub>=1&&!this.noSub){this.doSub();return true}return false}
  if(a==='switch')return this.lead();
  if(a==='rec'){if(s==='blown'&&this.t>.28&&this.p[1]>.25){this.set('air');this.v=[this.v[0]*.2,5,this.v[2]*.2];this.inv=.35;this.hov=0;this.seq=[[0,'tuck',17,{x:-1,y:0}],[.27,'back',14]];SFX.jump();burst(this.chest(),8,()=>({t:T.smoke,v:rdir(2),s:.14,g:-.2,l:.35,c:[1,1,1],a:.8}));return true}return false}
  // ev: a ninja move cancels into any action after its first frames
  const ev=s==='evade'&&this.t>.1,free=EARLY.has(s)||ev,conf=s==='atk'&&this.mv&&this.t>this.mv.h+.03,gr=this.gnd&&this.p[1]<.1||ev,up=(o.st==='jug'||o.st==='blown'||o.st==='wall')&&o.p[1]>.5;
  if(a==='atk'){
   if(s==='atk'&&this.mv&&this.t>=this.mv.c)return this.next();
   if(s==='dash'&&o.st==='jug'&&this.dist()<3.5||free&&!o.gnd&&o.st==='jug'&&this.dist()<3.5){this.airA(0);return true}
   if(this.cw>0&&free&&gr){this.cw=0;if(ev)this.grnd();this.step=0;this.br=0;this.ns=1;this.sh0=this.cb;this.dk='n';this.go(this.kit.dash);G.ev('counter',this);return true}// substitution counter
   if((free||s==='dash')&&gr){if(ev)this.grnd();this.step=0;this.br=0;this.ns=1;this.sh0=this.cb;this.dk=this.dirK(1);this.go(s==='dash'?this.kit.dash:this.kit.C[this.dk][0]);return true}
   if(s==='air'&&up&&this.dist()>=3.4&&this.dist()<10){this.chase();return true}// jump + attack flies after a launched or blown foe
   if((s==='air'||s==='dash')&&this.cool<=0){if(o.p[1]>1&&this.dist()<3.4)this.airA(0);else{this.go('dive');this.cool=.5}return true}return false}
  if(a==='grab'){if(!(free||conf)||!gr)return false;if(ev)this.grnd();this.step=0;this.br=0;this.ns=1;this.sh0=this.cb;this.dk='n';this.go('grab');return true}
  if(a==='jump'){if((EARLY.has(s)||conf&&this.gnd||s==='evade'&&this.t>.22)&&gr){const m=Math.hypot(this.mx,this.mz);
    // jump with the stick sideways or back: a ninja move (low hop around the foe, or a back flip)
    if(m>.5){const A=this.angTo(),fw=(this.mx*Math.sin(A)+this.mz*Math.cos(A))/m,lt=(this.mx*Math.cos(A)-this.mz*Math.sin(A))/m;if(fw<-.7||Math.abs(lt)>.6){this.evade(fw<-.7?0:Math.sign(lt));return true}}
    if(s==='evade')this.grnd();this.set('air');this.v[1]=12;this.gnd=false;this.dj=1;SFX.jump();dust(this.p,6);return true}if(s==='air'&&this.dj>0&&this.t>.12){this.dj--;this.v[1]=11;this.t=0;this.seq=[[0,'tuck',20,{x:1,y:0}],[.26,'fall',12]];SFX.jump();burst(this.p,1,()=>({t:T.gring,s:.3,g:3,l:.3,c:this.el,a:.8}));return true}return false}
  if(a==='throw'||a==='cthrow'){if(!(free||s==='air'||conf)||this.cool>0)return false;if(a==='cthrow'&&!this.spend(10)){if(!this.ai)say(tx('nock'));return true}if(ev)this.grnd();const air=!this.gnd;this.set('throw',[[0,'thr0',45],[.09,'thr1',50]]);this.kun=a==='cthrow';this.cool=.42;this.yaw=this.angTo();if(air){this.hov=.3;this.v[1]=1}return true}
  if(a==='jutsu'){if(!(free||conf||s==='air'))return false;if(!this.spend(28)){if(!this.ai)say(tx('nock'));return true}if(ev)this.grnd();
   const ice=this.d.id==='ghaith',sw=this.d.id==='layl',rd=this.d.id==='raad';this.set('cast',[[0,'seal1',70],[.07,'seal2',70],[.14,'seal3',70],[.21,'seal',70],[.3,ice?'stomp':rd?'slD1':sw?'slR1':this.d.id==='haitham'?'jabL':'thrust',48]]);this.yaw=this.angTo();if(!this.gnd){this.hov=.6;this.v=[0,0,0]}SFX.seal();pool(this.p);G.name(this.d.ju,this,.9);G.ev('jutsu0',this);return true}
  if(a==='dash'){if(!(free||conf||s==='air'||s==='throw'||s==='evade'))return false;const cw=this.cw>0;if(!cw&&!this.bf.pd&&!this.spend(8)){if(!this.ai)say(tx('nock'));return true}if(s==='evade')this.grnd();
   const m=Math.hypot(this.mx,this.mz),t=this.angTo(),r=angd(t,Math.atan2(this.mx,this.mz)),d=this.dist();this.cw=0;
   if(m>.3&&Math.abs(r)>2.35&&this.gnd&&this.p[1]<.1&&!conf){// back dash: snaps away from pressure, still facing the foe
    this.set('dash',[[0,'back',46]]);this.bd=true;this.dh=false;this.dy=t+Math.PI;this.yaw=t;this.inv=Math.max(this.inv,.14);this.hov=0;this.ach=0;SFX.dash();dust(this.p,6);burst(V.add(this.p,[0,.4,0]),8,()=>({t:T.spark,v:V.add(rdir(2),[-Math.sin(t)*6,.4,-Math.cos(t)*6]),s:.09,st:.5,l:.2,c:[1,1,1],dr:5}));G.ev('bdash',this);return true}
   // chakra dash: a curved homing arc (bows to the stick side, or alternates), or a straight dash where the stick points
   this.bd=false;this.set('dash',[[0,'dash',40]]);this.dh=m<.3||Math.abs(r)<1.1;this.dc=m>.3&&Math.abs(r)>.12?Math.sign(r):-this.dc;this.dy=this.dh?t+this.dc*.62*clamp((d-1.6)/5,0,1):Math.atan2(this.mx,this.mz);this.yaw=this.dy;
   this.ach=this.dh&&(o.st==='jug'||o.st==='blown'||o.st==='wall')&&!o.gnd?1:0;this.inv=Math.max(this.inv,this.dh?.06:.2);this.hov=.9;if(!this.ai){G.fk=1;G.lines=Math.max(G.lines,.55)}
   G.ev('dash',this);SFX.dash();pool(this.p);burst(this.chest(),12,()=>({t:T.glow,v:rdir(2.5,1),s:rnd(.2,.42),g:-.7,l:rnd(.2,.4),c:CHK}));pt(this.chest(),{t:T.ring,s:.3,g:7,l:.22,c:CHK,a:.8});dust(this.p,8);return true}
  if(a==='ult'){if(!(free||conf))return false;if(!this.spend(75)){if(!this.ai)say(tx('ned'));return true}if(ev)this.grnd();
   this.set('rush',[[0,'seal',40],[.34,'dash',40]]);G.name(this.d.ul,this,1.2);SFX.ult();this.hs=0;G.ts=.35;G.tsT=.3;G.flash=[...this.el,.5];burst(this.chest(),26,()=>({t:T.spark,v:rdir(7),s:.18,st:.22,l:.4,c:this.el}));return true}
  return false}
 get kit(){return KIT[this.d.id]}
 grnd(){this.p[1]=0;this.v[1]=0;this.gnd=true;this.v[0]*=.3;this.v[2]*=.3}
 // ninja move: sd ±1 a low hop that circles the foe to that side, 0 a back flip. Projectiles pass through it (pinv).
 evade(sd){const A=this.angTo();this.set('evade',sd?[[0,'tuck',30,{x:0,y:-sd}],[.2,'land',20]]:[[0,'tuck',26,{x:-1,y:0}],[.22,'back',18]]);this.esd=sd;this.er=this.dist();this.gnd=false;this.p[1]=Math.max(this.p[1],.02);this.v[1]=sd?5.4:6.3;this.pinv=.27;this.inv=Math.max(this.inv,.05);this.yaw=A;this.cw=0;
  SFX.jump();SFX.whoosh(1);dust(this.p,7);const b=sd?[Math.cos(A)*sd,0,-Math.sin(A)*sd]:[-Math.sin(A),0,-Math.cos(A)];burst(V.add(this.p,[0,.55,0]),10,()=>({t:T.spark,v:V.add(rdir(2.4),V.mul(b,-5)),s:.085,st:.6,l:.22,c:[1,1,1],dr:5}));pt([this.p[0],.06,this.p[2]],{t:T.gring,s:.3,g:5,l:.25,c:V.mix(DUST(),[1,1,1],.4),a:.7});G.ev('evade',this)}
 // air chase: a free homing dash at a launched foe that turns straight into the air string on contact
 chase(){this.set('dash',[[0,'dash',40]]);this.bd=false;this.dh=true;this.dc=0;this.dy=this.angTo();this.yaw=this.dy;this.ach=1;this.hov=.9;this.gnd=false;if(!this.ai){G.fk=.8;G.lines=Math.max(G.lines,.7)}SFX.dash();burst(this.chest(),10,()=>({t:T.glow,v:rdir(2.5,1),s:rnd(.2,.4),g:-.7,l:.3,c:this.el}));G.ev('chase',this)}
 dirK(first){if(this.ai){if(first)return pick(['n','n','u','u','d','s']);return Math.random()<.16?pick(['u','d','s']):'n'}return this.dir||'n'}
 go(n){const m=MV[n],o=this.foe;this.set('atk',m.k);this.kf=null;this.mv=m;this.hi=0;this.yaw=this.angTo();const d=this.dist();
  if(m.tp&&d<7&&o.gnd){const a=this.angTo(),old=this.p.slice();puff(old,this.el);this.p=[o.p[0]+Math.sin(a)*1.1,0,o.p[2]+Math.cos(a)*1.1];this.yaw=a+Math.PI;puff(this.p,this.el);this.rb=null;this.tr.length=0;SFX.dash()}
  else if(this.step===0&&this.gnd&&d>1.9&&d<3.8&&m!==MV.dive)this.t=-clamp(d-1.7,0,2.1)/27;
  if(m.thru){const a=this.angTo();this.tx=[o.p[0]+Math.sin(a)*1.9,0,o.p[2]+Math.cos(a)*1.9]}
  SFX.whoosh(m.end)}
 airA(){this.ns=1;this.sh0=this.cb;this.dk='u';this.step=this.br=this.kit.C.u.indexOf(this.kit.air[0]);this.go(this.kit.air[0]);this.gnd=false;this.hov=.5}
 next(){const o=this.foe,m=this.mv,K=this.kit;if(m.end||m.gb||m===MV.dive||this.ai&&this.step>=this.aiMax)return false;this.ns++;
  const k=this.dirK();let C=K.C[this.dk],i=this.step+1,n;if(k!=='n'&&k!==this.dk&&this.step-this.br>=2&&this.cb<40){this.dk=k;C=K.C[k];i=k==='u'&&this.gnd?C.indexOf(K.L):1;this.br=i}
  const up=o.st==='jug'||o.st==='blown';const fin=()=>!this.gnd&&up?K.Z:K.E[this.dk],sh=this.cb-(this.sh0||0);if(this.cb>=44||this.ns>=STR||sh>=STH)n=fin();else{while(isAir(C[i])&&!up)i++;n=C[i]||K.P[i%K.P.length];if(MV[n].fl&&sh+MV[n].hs.length>STH)n=fin()}
  this.step=i;if(isAir(n)){this.gnd=false;this.hov=.5}else if(!this.gnd){this.p[1]=0;this.v[1]=0;this.gnd=true;dust(this.p,5)}
  this.go(n);return true}
 doSub(){const o=this.foe,old=this.p.slice();this.sub-=1;G.fx.push({k:'log',p:[old[0],Math.max(old[1],.1),old[2]],v:[rnd(-1,1),4.5,rnd(-1,1)],r:0,t:0,l:1});poof(old);SFX.sub();
  const b=o.fwd(),q=[o.p[0]-b[0]*1.7,0,o.p[2]-b[2]*1.7],r=Math.hypot(q[0],q[2]);if(r>RAD-.5){q[0]*=(RAD-.5)/r;q[2]*=(RAD-.5)/r}this.p=q;this.v=[0,0,0];this.gnd=true;this.hov=0;this.spk=false;this.inv=.4;this.hs=0;this.set('idle');this.yaw=this.angTo();this.tr.length=0;this.rb=null;o.hs=Math.max(o.hs,.16);poof(this.p);if(o.cb>0)o.cbT=0;if(!o.gnd)o.hov=.1;G.ev('sub',this);if(!this.ai){G.kick=1;CAM.wp=.32}
  // counter window: attack now for a free dash strike, or dash for no chakra
  this.cw=.55;pt([this.p[0],.06,this.p[2]],{t:T.gring,s:.35,g:6,l:.35,c:this.el});pt(this.chest(),{t:T.ring,s:.2,g:6,l:.25,c:this.el,a:.8})}
 // ---- dealing a hit. returns 0 miss, 1 hit, 2 blocked ----
 strike(o,h){const A=this.own||this;if(o.inv>0||h.pr&&o.pinv>0||o.own||o.st==='down'||o.st==='up'||o.st==='ko'||o.st==='cine'||G.over)return 0;
  const dir=V.nrm([o.p[0]-this.p[0],0,o.p[2]-this.p[2]]),at=h.at||V.add(V.mix(this.chest(),o.chest(),.62),[rnd(-.1,.1),rnd(-.1,.15),rnd(-.1,.1)]);
  const gb=h.gb&&o.st==='guard';
  if(o.st==='guard'&&V.dot(o.fwd(),dir)<.35&&!h.un&&!h.gb){
   // perfect parry: guard went up just before the hit
   if(o.pw&&o.t<PARRY){o.pw=0;o.gd=100;o.ck=Math.min(100,o.ck+15+30*(o.bf.ip|0));if(o.bf.ip)o.hp=Math.min(o.d.hp,o.hp+100*o.bf.ip);o.hs=.09;this.hs=h.pr?0:.09;o.v[0]=dir[0]*2;o.v[2]=dir[2]*2;SFX.parry();G.shake=Math.max(G.shake,.16);G.flash=[1,.85,.35,.28];G.ts=.3;G.tsT=.14;G.punch=.45;const g=[1,.82,.3];G.inv=.035;G.invC=g;if(!CALM)CAM.roll=(o.side?-1:1)*.08;pt(at,{t:T.star,s:1.15,g:-2,l:.18,c:[1,.95,.6]});pt(at,{t:T.ring,s:.25,g:9,l:.3,c:g});pt(at,{t:T.ring,s:.4,g:16,l:.36,c:[1,.95,.7],a:.7});pt([o.p[0],.06,o.p[2]],{t:T.gring,s:.6,g:12,l:.4,c:g});burst(at,26,()=>({t:T.spark,v:rdir(11),s:.14,st:.24,l:rnd(.25,.5),c:pick([g,[1,.95,.7]]),dr:2}));
    // the attacker reels: a long stagger the parrier can punish
    if(!h.pr&&!this.own&&this.dist(o)<3.4){this.buf=null;this.mv=null;this.v=[-dir[0]*6,0,-dir[2]*6];this.kf=null;if(this.gnd){this.set('hit',[[0,'gbrk',22],[.3,'hunch',10],[.5,IDLE[this.d.id],8]]);this.dur=.62}else{this.set('jug',[[0,'jug',30]]);this.v[1]=3;this.hov=.2}}
    G.pop(tx('parry'),o,'pa');if(!o.ai||!this.ai)buzz(30);G.ev('parry',o);o.npa=(o.npa||0)+1;return 2}
   // blocked jutsu chips 10% (never the last point of health); a blocked ultimate (gdm, gkb) crushes the guard and shoves hard
   o.gd-=h.gdm||h.dm*(this.d.id==='ghaith'?.62:.4);if(h.jut)o.hp=Math.max(Math.min(o.hp,1),o.hp-h.dm*.1*this.d.pw*this.bf.ju);const gk=h.gkb||4;o.hs=h.gkb?.12:.05;this.hs=h.pr?0:.05;o.v[0]=dir[0]*gk;o.v[2]=dir[2]*gk;SFX.guard();if(h.gkb)SFX.heavy();G.shake=Math.max(G.shake,h.gkb?.3:.06);burst(at,7,()=>({t:T.spark,v:rdir(6),s:.1,st:.25,l:.22,c:[.7,.9,1]}));pt(at,{t:T.ring,s:.15,g:3.5,l:.2,c:[.8,.95,1]});G.ev('block',o);
   if(o.gd<=0){o.gd=60;o.set('gbreak',[[0,'gbrk',24]]);SFX.brk();G.inv=.04;G.invC=[.6,.85,1];G.punch=Math.max(G.punch||0,.6);if(!CALM)CAM.roll=(o.side?1:-1)*.09;say(tx(o.ai?'brko':'brky'));burst(at,14,()=>({t:T.shard,v:rdir(6),s:.13,l:.5,gr:9,c:[.6,.85,1],vr:9}))}return 2}
  if(A.cb>=54&&!h.end&&h.ty!=='blow'&&h.ty!=='slam'&&h.ty!=='hold')h=Object.assign({},h,{ty:'blow',kb:12});
  // counter hit: caught winding up an attack, charging chakra or casting
  const ctr=!G.train&&(o.st==='atk'&&o.mv&&o.t<(o.mv.hs||[o.mv.h])[0]||o.st==='charge'||o.st==='cast'&&!o.did);
  const sc=h.end?Math.max(.85,1-.01*A.cb):Math.max(.38,1-.03*A.cb);let dm=h.dm*sc*this.d.pw*(this.aw>0?1.28:1)*(ctr?CTR:1)*this.bf.at*(h.jut?this.bf.ju:1);if(ctr){G.pop(tx('cnt'),A,'ct');A.nct=(A.nct||0)+1;tone('square',1400,2200,.09,.07)}if(G.train)dm*=.8;o.hp-=dm;if(A.bf.ls)A.hp=Math.min(A.d.hp,A.hp+dm*A.bf.ls);A.cb++;A.cbT=1.5;A.cbD+=dm;A.best=Math.max(A.best,A.cb);A.ck=Math.min(100,A.ck+(h.jut?0:1.1));o.ck=Math.min(100,o.ck+.7);o.tk++;o.nh=(o.nh||0)+1;
  // impact tiers: 0 light, 1 medium, 2 heavy (launch, blow, slam, bounce), 3 finisher. Each step holds longer, flashes and shakes more.
  const big=h.ty==='blow'||h.ty==='slam'||h.ty==='launch'||h.ty==='bounce',tier=h.end?3:big?2:h.ty==='c'||h.ty==='trip'||h.ty==='spike'||h.dm>=20?1:0;const hs=h.fl?.025:h.ty==='spike'?.09:[.055,.075,.12,.19][tier];if(!h.pr)this.hs=hs;o.hs=hs;o.flash=h.fl?.18:[.24,.34,.5,.66][tier];G.shake=Math.max(G.shake,h.fl?.04:[.05,.09,.2,.32][tier]);if(tier>=2&&!CALM)CAM.roll=(Math.random()<.5?-1:1)*(tier>2?.11:.05);
  if(h.jut||h.pr){pt(at,{t:T.star,s:big?.85:.42,g:-1.2,l:big?.16:.11,c:h.el||[1,.85,.4]});burst(at,big?14:6,()=>({t:T.spark,v:V.add(rdir(big?9:6),V.mul(dir,3)),s:big?.15:.11,st:.22,l:rnd(.18,.36),c:h.el||[1,.8,.35],dr:3}))}
  else{const q=h.tip?V.mix(h.tip,V.add(o.chest(),[0,h.ty==='c'?-.12:h.ty==='trip'?-.8:.28,0]),h.cut?.88:.4):at;{const ey=V.nrm(V.sub(CAM.e,q));q[0]+=ey[0]*.35-dir[0]*.18;q[1]+=ey[1]*.35;q[2]+=ey[2]*.35-dir[2]*.18}paint(q,dir,big?1.5:h.fl?.7:1,h.cut);burst([o.p[0],.08,o.p[2]],2,()=>({t:T.smoke,v:[dir[0]*1.5+rnd(-.6,.6),.3,dir[2]*1.5+rnd(-.6,.6)],s:rnd(.09,.16),g:.3,l:.35,c:V.mul(DUST(),.7),a:.6,dr:4}))}
  big?SFX.heavy(A.cb):SFX.hit(A.cb,tier);if(big){G.punch=h.end?1:.5;G.rad=Math.max(G.rad,h.end?.15:.07)}else G.punch=Math.max(G.punch||0,tier?.2:.12);if(h.end&&!h.jut){G.inv=.036;G.invC=A.el;pt(at,{t:T.ring,s:.5,g:18,l:.3,c:A.el,a:.8});burst(at,16,()=>({t:T.spark,v:V.add(rdir(13),V.mul(dir,5)),s:.16,st:.3,l:rnd(.25,.45),c:pick([A.el,[1,1,1]]),dr:3}))}if(A.aw>0&&!h.pr)burst(at,7,()=>({t:T.spark,v:rdir(8),s:.13,st:.2,l:.3,c:A.el,dr:2}));if(!A.ai||!o.ai)buzz(h.end?45:big?30:9);if(G.ar===3)ripple(o.p,big?1:.35);
  o.yaw=Math.atan2(-dir[0],-dir[2]);o.hov=0;o.spk=false;
  if(o.hp<=0&&!G.train){o.hp=0;o.v=[dir[0]*9,7,dir[2]*9];o.gnd=false;o.set('blown',[[0,'blown',26]]);o.dead=true;G.ko(A,o);return 1}if(G.train)o.hp=Math.max(o.hp,40);
  if(gb){o.gd=60;o.v=[dir[0]*3,0,dir[2]*3];o.gnd=true;o.p[1]=0;o.set('gbreak',[[0,'gbrk',24]]);SFX.brk();G.shake=Math.max(G.shake,.22);G.pop(tx('gbk'),A,'gb');pt(o.chest(),{t:T.ring,s:.3,g:11,l:.3,c:[.6,.85,1]});burst(o.chest(),22,()=>({t:T.shard,v:rdir(8),s:.14,l:.55,gr:9,c:pick([[.6,.85,1],[.9,.97,1]]),vr:10}));A.ngb=(A.ngb||0)+1;return 1}
  if(h.ty==='hold'){o.v=[0,0,0];o.holder=this;o.gnd=false;o.set('held',[[0,'jug',30]]);return 1}
  if(h.ty==='bounce'){o.v=[dir[0]*6,-16,dir[2]*6];o.p[1]=Math.max(o.p[1],.5);o.gnd=false;o.slam=true;o.set('blown',[[0,'down',34]])}
  else if(h.ty==='spike'){o.v=[dir[0]*1.5,-23,dir[2]*1.5];o.gnd=false;o.spk=true;o.set('jug',[[0,'down',34]]);this.hov=0;this.v[1]=-20;SFX.heavy();G.shake=Math.max(G.shake,.14);}
  else if(h.ty==='launch'){o.v=[dir[0]*.8,11.6,dir[2]*.8];o.gnd=false;o.set('jug',[[0,'jug',30]]);G.ev('launch',A)}
  else if(h.ty==='blow'){o.v=[dir[0]*(h.kb||17),6,dir[2]*(h.kb||17)];o.gnd=false;o.set('blown',[[0,'blown',30,{x:0,y:h.end?1:0}]])}
  else if(h.ty==='slam'){o.v=[dir[0]*3,-19,dir[2]*3];o.gnd=false;o.slam=true;o.set('blown',[[0,'down',30]]);G.ev('slam',this)}
  else if(!o.gnd&&this.gnd&&!h.pr&&o.p[1]>=.6){o.v=[dir[0]*1.2,-6.5,dir[2]*1.2];o.hov=.25;o.set('jug',[[0,Math.random()<.5?'jug':'hitF',34]])}
  else if((!o.gnd||h.ty==='air')&&!(this.gnd&&!h.pr)){o.v=[dir[0]*.6,2.2,dir[2]*.6];o.hov=.36;o.gnd=false;if(h.ty==='air')this.hov=.36;o.set('jug',[[0,Math.random()<.5?'jug':'hitA',34]])}
  else{o.gnd=true;o.p[1]=0;const k=h.ty==='trip'?'trip':h.ty==='c'?(A.cb%2?'gut':'hunch'):h.ty==='b'?(A.cb%3?'faceB':'duckB'):(A.cb%3?'faceA':'duck'),q=PO[k];for(let i=0;i<32;i++)o.cur[i]=lerp(o.cur[i],q[i]*1.12,.8);o.kf=null;o.set('hit',[[0,k,22],[.15,'hunch',13],[.4,IDLE[o.d.id],9]]);o.dur=h.stun||(h.ty==='trip'?.62:.54);const rk=(h.kb||3.4)*(tier?1.3:1.1);o.v[0]=dir[0]*rk;o.v[2]=dir[2]*rk}
  return 1}
 fxEnd(m,o){const e=this.el,c=o.chest(),y=this.yaw;if(m.el)burstEl(this,c,.62);
  if(m.fx==='fal')G.fx.push({k:'fal',p:V.add(this.chest(),[0,.7,0]),b:V.add(c,V.mul(V.sub(c,this.chest()),2.2)),t:0,l:.32,c:e});
  if(m.fx==='bolt')sky(o.p,e,.22);
  if(m.fx==='wind'){G.fx.push({k:'torf',p:[o.p[0],0,o.p[2]],t:0,l:.55,c:e});SFX.whoosh(1)}
  if(m.fx==='fire'||m.fx==='ring')G.fx.push({k:'petal',p:[o.p[0],m.fx==='ring'?o.p[1]+.5:0,o.p[2]],t:0,l:.45,c:e,ring:m.fx==='ring',y});
  if(m.fx==='ice'||m.fx==='ice1'){const n=m.fx==='ice'?9:4,R=m.fx==='ice'?1.5:.8;for(let i=0;i<n;i++){const a=i/n*TAU;G.fx.push({k:'ice',p:[o.p[0]+Math.cos(a)*R,0,o.p[2]+Math.sin(a)*R],t:-i*.008,l:.7,s:rnd(.8,m.fx==='ice'?1.7:1.1),a:Math.sin(a)*.5,b:-Math.cos(a)*.5})}SFX.ice()}
  if(m.fx==='cut'||m.fx==='cut3')for(let i=0;i<(m.fx==='cut'?1:3);i++)G.fx.push({k:'slash',p:c,t:-i*.06,l:.24,c:e,y:y+rnd(-.5,.5),r:[.6,-.7,1.5][i]+rnd(-.2,.2),s:m.fx==='cut'?1.5:2.1})}

 // ---- per-frame ----
 upd(dt){this.flash=Math.max(0,this.flash-dt*13);if(this.hs>0){this.hs-=dt;this.anim(0,dt);return}
  this.inv=Math.max(0,this.inv-dt);if(this.pinv>0)this.pinv-=dt;if(this.cw>0){this.cw-=dt;if(Math.random()<.5)pt(V.add(this.p,[rnd(-.4,.4),rnd(.2,1.6),rnd(-.4,.4)]),{t:T.glow,v:[0,1.5,0],s:.14,g:-.3,l:.25,c:this.el})}if(this.lsc>0)this.lsc-=dt;if(this.scd>0)this.scd-=dt;if(this.pcd>0)this.pcd-=dt;this.cool-=dt;if(this.cbT>0){this.cbT-=dt;if(this.cbT<=0||(!HURT.has(this.foe.st)&&this.cbT<1.05&&this.foe.st!=='ko')){this.cb=0;this.cbD=0;this.cbT=0}}
  if(this.sub<this.bf.sm){this.subT+=dt;if(this.subT>8){this.subT=0;this.sub++}}if(this.st!=='guard')this.gd=Math.min(100,this.gd+dt*14);
  if(this.primeT>0){this.primeT-=dt;if(this.primeT<=0)this.prime=0}
  if(this.aw>0){this.aw-=dt;if(this.aw<=0&&!this.ai)say(tx('awend'))}
  if(this.ai&&!G.over)this.think(dt);
  // buffered input: it keeps waiting while an attack has not reached its cancel point, then lives BUF more seconds
  if(this.buf){if(!(this.st==='atk'&&this.mv&&!this.mv.end&&this.t<this.mv.c))this.buf.t-=dt;if(this.act(this.buf.a)||this.buf.t<=0)this.buf=null}
  const hot=this.aw>0?1.18:1;this.t+=dt*(this.st==='atk'?hot:1);const o=this.foe,s=this.st,mm=Math.hypot(this.mx,this.mz);this.hov-=dt;let fr=10;this.face=0;
  if(EARLY.has(s)){
   if(this.wC&&this.ck<100||this.wC&&this.canAw()){if(s!=='charge'){this.set('charge',[[0,'charge',16],[.3,'chargeUp',6]]);this.chg=0}
    this.ck=Math.min(100,this.ck+dt*30*this.bf.ck);this.chg+=dt;this.face=2;SFX.charge(dt);if(Math.random()<dt*40){const a=rnd(TAU);pt([this.p[0]+Math.cos(a)*.6,.05,this.p[2]+Math.sin(a)*.6],{t:T.glow,v:[0,rnd(2.5,5.5),0],s:rnd(.16,.34),g:-.3,l:.45,c:CHK})}if(!G.pool||G.pool.t>.12)pool(this.p,.8);
    if(this.canAw()&&this.chg>.9){this.awaken();return}if(this.ck>=100)G.ev('full',this)}
   else if(this.wG){if(s!=='guard'){this.pw=this.pcd<=0&&(!this.ai||Math.random()<(this.ai.pa||0));this.set('guard',[[0,'guard',36]])}this.yaw+=angd(this.yaw,this.angTo())*Math.min(1,dt*14);if(mm>.3){this.v[0]=this.mx*1.8;this.v[2]=this.mz*1.8}}
   else{if(s!=='idle')this.set('idle');
    // free run: snaps to speed, banks into turns, breaks into a sprint after half a second (not when close), skids to a hard stop
    if(mm>.15){const a=Math.atan2(this.mx,this.mz),o=this.angTo(),r=angd(o,a);this.str=this.dist()<8&&Math.abs(r)>1.1?r:0;this.runT+=dt;this.spr=this.runT>.5&&!this.str&&this.dist()>3.4&&mm>.6;const sp=this.d.sp*hot*Math.min(1,mm)*(this.spr?1.32:1),tn=angd(this.yaw,a);this.ln=lerp(this.ln,this.str?-Math.sin(r)*.12:clamp(tn*-1.15,-.62,.62),dt*12);this.run=.12;this.v[0]=lerp(this.v[0],this.mx/mm*sp,Math.min(1,dt*22));this.v[2]=lerp(this.v[2],this.mz/mm*sp,Math.min(1,dt*22));this.yaw+=angd(this.yaw,this.str?o:a)*Math.min(1,dt*18);fr=0;const q=this.ph;this.ph+=dt*Math.hypot(this.v[0],this.v[2])*1.5;
     if(Math.floor(q/Math.PI)!==Math.floor(this.ph/Math.PI)){pt([this.p[0],.08,this.p[2]],{t:T.smoke,s:this.spr?.17:.1,g:this.spr?.9:.5,l:this.spr?.42:.3,c:DUST(),a:.65,v:[-this.v[0]*.12,.6,-this.v[2]*.12]});if(this.spr){burst([this.p[0],.1,this.p[2]],2,()=>({t:T.smoke,v:[-this.v[0]*.2+rnd(-.6,.6),rnd(.4,1),-this.v[2]*.2+rnd(-.6,.6)],s:rnd(.08,.14),g:.6,l:.35,c:DUST(),a:.6,dr:3}));if(Math.abs(tn)>.5)dust(this.p,3)}ripple(this.p,.5);if(!this.ai)SFX.step()}}
    else{if(this.run>0){this.run=0;const v=Math.hypot(this.v[0],this.v[2]);if(v>6.5){this.skid=.15;dust(this.p,this.spr?7:4);if(!this.ai)SFX.step()}else{this.v[0]*=.3;this.v[2]*=.3}}this.runT=0;this.spr=false;this.skid-=dt;if(this.skid>0)fr=16;else this.yaw+=angd(this.yaw,this.angTo())*Math.min(1,dt*13)}this.lnd-=dt}}
  // ninja move: rv holds the starting distance, so a side hop orbits the foe
  else if(s==='evade'){fr=0;const A=this.angTo(),e=this.esd;this.yaw+=angd(this.yaw,A)*Math.min(1,dt*20);if(e){const sp=12.5*(1-.35*sm(.14,.32,this.t)),rv=clamp((this.er-this.dist())*8,-5,5)+.4;this.v[0]=Math.cos(A)*e*sp-Math.sin(A)*rv;this.v[2]=-Math.sin(A)*e*sp-Math.cos(A)*rv}else{const sp=11.5*(1-.45*sm(.12,.32,this.t));this.v[0]=-Math.sin(A)*sp;this.v[2]=-Math.cos(A)*sp}
   if(Math.random()<.6)pt(V.add(this.p,[0,rnd(.1,.9),0]),{t:T.smoke,v:V.mul(this.v,-.15),s:rnd(.08,.15),g:.5,l:.25,c:V.mix(DUST(),[1,1,1],.5),a:.45,dr:4})}
  else if(s==='wall'){fr=0;this.face=1;this.v=[0,0,0];this.hov=.1;if(this.t>.55){this.set('jug',[[0,'jug',22]]);this.v=[-this.wn[0]*2.6,1.5,-this.wn[2]*2.6];this.hov=0}}
  else if(s==='air'){if(mm>.15){const sp=this.d.sp*.9;this.v[0]=lerp(this.v[0],this.mx*sp,dt*4);this.v[2]=lerp(this.v[2],this.mz*sp,dt*4)}fr=.5;this.yaw+=angd(this.yaw,mm>.3?Math.atan2(this.mx,this.mz):this.angTo())*Math.min(1,dt*8)}
  else if(s==='atk'){const m=this.mv,dv=m===MV.dive,air=!this.gnd||dv,d=this.dist(),H=m.hs||[m.h];fr=12;this.lift=m.hop&&!air?m.hop*Math.sin(Math.PI*clamp(this.t/(m.hl||m.d*.85),0,1)):0;if(m.end)this.face=2;
   if(this.t<H[0]){fr=0;const left=Math.max(.025,H[0]-this.t);
    if(m.thru&&d<8){const q=Math.max(.03,left+.03);this.v[0]=clamp((this.tx[0]-this.p[0])/q,-42,42);this.v[2]=clamp((this.tx[2]-this.p[2])/q,-42,42)}
    else if(d<(this.step===0&&!air?3.6:8)){const w=Math.max(.74,m.r-.72),a=this.angTo(),v=clamp((d-w)/left,-5,dv?19:30);this.v[0]=Math.sin(a)*v;this.v[2]=Math.cos(a)*v;this.yaw=a}else{const f=this.fwd();this.v[0]=f[0]*8;this.v[2]=f[2]*8}
    if(air){const ty=dv?o.p[1]:o.p[1]+(m.ty==='slam'?.35:0);this.v[1]=clamp((ty-this.p[1])/Math.max(.035,left),-22,20);this.hov=.2}}
   while(this.hi<H.length&&this.t>=H[this.hi]){const last=this.hi===H.length-1;this.hi++;this.did=true;if(!m.thru){this.v[0]*=.15;this.v[2]*=.15}else{this.v[0]*=.35;this.v[2]*=.35}if(!this.gnd)this.v[1]=1;
    if(this.dist()<m.r+.4&&Math.abs(o.p[1]-this.p[1])<1.6&&(m.sp||m.thru||m.tp||m.fl||m.grab||this.dist()<.7||V.dot(this.fwd(),V.nrm([o.p[0]-this.p[0],0,o.p[2]-this.p[2]]))>.25)){const ty=last?m.ty:m.ty==='air'?'air':this.hi%2?'a':'b',r=this.strike(o,{dm:last?m.dm:Math.min(m.dm,14),ty,end:m.end&&last,kb:ty==='blow'?17:ty==='launch'?0:m.thru?.6:m.fl?1.2:2.1,tip:this.limb(m.l)[0],cut:m.l==='sw',fl:m.fl,gb:m.gb,el:m.l==='sw'||m.el||this.d.id==='ghaith'?this.el:0});
     if(r===1&&last){if((m.fx||m.el)&&m.ty!=='hold')this.fxEnd(m,o);if(m.end&&m.ty!=='hold'){G.name(this.kit.nm[this.dk],this,1);G.ev('c'+this.dk,this)}if(m.end){G.ts=.35;G.tsT=.09}}}
    if(last&&(m.sh||m.end)){dust(this.p,6);if(m.sh){G.shake=Math.max(G.shake,.22);SFX.boom(.35)}}}
   if(m.grab&&o.st==='held'){const f=this.fwd();if(this.t<m.grab){o.p=[this.p[0]+f[0]*.1,1.32*this.sc*sm(.14,.26,this.t),this.p[2]+f[2]*.1];o.yaw=this.yaw+Math.PI/2;o.seq=[[0,'down',20]]}else{o.p=[this.p[0]+f[0]*1.3,.8,this.p[2]+f[2]*1.3];if(this.strike(o,{dm:58,ty:'bounce',end:1,el:this.el,un:1})===1){this.fxEnd(m,o);burstEl(this,o.chest(),.8);G.name(this.kit.nm.d,this,1);G.ev('cd',this);dust(this.p,8)}}}
   if(this.t>m.d){this.gnd?this.set('idle'):this.set('air')}}
  else if(s==='held'){fr=0;this.face=1;this.v=[0,0,0];this.hov=.1;if(!o.mv||!o.mv.grab){this.set('jug',[[0,'jug',30]])}}
  else if(s==='throw'){if(!this.did&&this.t>.12){this.did=true;shoot(this,this.kun)}if(this.t>.34)this.gnd?this.set('idle'):this.set('air')}
  else if(s==='cast'){this.face=2;if(this.t<.3&&Math.random()<.5)pt(V.add(this.chest(),rdir(.5)),{t:T.glow,s:.16,l:.25,c:this.el,v:rdir(1)});if(!this.did){this.yaw=this.angTo();if(this.t>.36){this.did=true;jutsu(this)}}if(this.t>.8)this.gnd?this.set('idle'):this.set('air')}
  else if(s==='dash'){fr=0;if(this.bd){const a=this.dy,sp=26*(1-.6*sm(.08,.2,this.t));this.v=[Math.sin(a)*sp,0,Math.cos(a)*sp];this.yaw+=angd(this.yaw,this.angTo())*Math.min(1,dt*20);if(Math.random()<.7)pt(V.add(this.p,[0,.1,0]),{t:T.smoke,v:[rnd(-.5,.5),.4,rnd(-.5,.5)],s:.12,g:.5,l:.3,c:DUST(),a:.6});if(this.t>.2){this.v=V.mul(this.v,.2);this.set('idle');this.skid=.08}}
   else{if(this.dh&&o.p[1]>.6)this.gnd=false;if(this.dh)this.yaw+=clamp(angd(this.yaw,this.angTo())*(this.t<.1?5:9),-10,10)*dt;const a=this.dh?this.yaw:this.dy;const sp=this.dh?(this.t<.08?40:34):27;this.v=[Math.sin(a)*sp,this.dh?clamp((o.p[1]+(this.ach?.1:0)-this.p[1])*11,-20,20):0,Math.cos(a)*sp];this.hov=.1;for(let i=0;i<2;i++)pt(V.add(this.chest(),rdir(.35)),{t:T.glow,s:.4,g:-.9,l:.3,c:this.ach?this.el:CHK,a:.8,v:[0,1.5,0]});if(!this.ai)G.lines=Math.max(G.lines,.35);
   if(this.dh&&this.dist()<1.35&&Math.abs(o.p[1]-this.p[1])<1.2){if(o.st==='dash'&&o.dh){clash(this,o)}else{this.v=[0,0,0];
     // air chase: reaching a launched, blown or wall-stuck foe goes straight into the air string
     if((o.st==='jug'||o.st==='blown'||o.st==='wall')&&o.p[1]>.35&&o.inv<=0){this.p[1]=Math.max(this.p[1],o.p[1]-.1);this.airA();o.v=[o.v[0]*.15,Math.max(o.v[1],1.5),o.v[2]*.15];o.hov=.3;if(o.st==='blown'){o.set('jug',[[0,'jug',30]])}if(!this.ai){G.punch=Math.max(G.punch||0,.3)}burst(this.chest(),12,()=>({t:T.spark,v:rdir(7),s:.12,st:.3,l:.25,c:this.el,dr:3}));G.ev('chase',this);return this.anim(dt,dt)}
     if(o.st!=='guard'&&this.strike(o,{dm:14,ty:o.gnd?'a':'air',kb:1,stun:.5}))G.ev('dash',this);this.gnd=this.p[1]<.05;this.gnd?this.set('idle'):this.set('air');this.step=0}}
   else if(this.t>(this.dh?.6:.2)){this.v=V.mul(this.v,.3);this.gnd=this.p[1]<.05;this.gnd?this.set('idle'):this.set('air')}}}
  else if(s==='rush'){this.face=2;if(this.t<.34){this.v=[0,0,0];this.yaw=this.angTo();this.inv=.1}else{fr=0;this.yaw+=clamp(angd(this.yaw,this.angTo()),-4.5*dt,4.5*dt);const a=this.yaw,sp=28;this.v=[Math.sin(a)*sp,0,Math.cos(a)*sp];pt(V.add(this.chest(),rdir(.3)),{t:T.glow,s:.5,g:-1,l:.32,c:this.el});G.lines=Math.max(G.lines,.5);
    if(this.dist()<1.25&&o.p[1]<1.6&&this.st==='rush'){if(o.inv>0||o.st==='down'||o.st==='up'){}else if(o.st==='guard'){this.strike(o,{dm:130,ty:'a',gdm:80,gkb:15});this.set('idle');this.v=V.mul(this.v,-.4);say(tx('blku'))}else{startCine(this,o);return}}
    if(this.t>1.35)this.set('idle')}}
  else if(s==='hit'){fr=7;this.face=1;if(this.t>this.dur)this.set('idle')}
  else if(s==='gbreak'){fr=7;this.face=1;if(this.t>1.25)this.set('idle')}
  else if(s==='jug'||s==='blown'){fr=s==='jug'?1:.35;this.face=1;if(Math.random()<.4&&s==='blown'&&V.len(this.v)>7)pt(this.chest(),{t:T.smoke,s:.14,g:.4,l:.32,c:DUST(),a:.6})}
  else if(s==='down'){fr=6;this.face=1;if(this.t>(this.dead?99:.5)){this.set('up',[[0,'tuck',20],[.1,'land',16]]);this.inv=.65}}
  else if(s==='up'){if(this.t>.28)this.set('idle')}
  // physics
  if(this.gnd){this.v[1]=0;this.p[1]=0}else{if(this.hov<=0)this.v[1]-=(s==='jug'?25:34)*dt;else if(s==='jug'||s==='atk'&&this.did)this.v[1]*=Math.exp(-8*dt)}
  if(fr){const k=Math.exp(-fr*dt);this.v[0]*=k;this.v[2]*=k}
  for(let j=0;j<3;j++)this.p[j]+=this.v[j]*dt;
  if(this.p[1]<=0&&!this.gnd&&this.v[1]<=0||this.p[1]<0){const vy=this.v[1];this.p[1]=0;
   if(s==='blown'||s==='jug'){if(this.spk){this.spk=false;crater(this.p,.45);this.v=[0,8.6,0];this.set('jug',[[0,'jug',20]])}else if(this.slam||vy<-9){const b=this.slam;this.slam=false;crater(this.p,b?1:.6);this.v[1]=b?5.5:3.6;this.v[0]*=.6;this.v[2]*=.6;this.set('blown',[[0,'blown',18]]);this.t=.5;if(!b)this.bn=(this.bn||0)+1}else{this.gnd=true;this.v[1]=0;dust(this.p,7);SFX.land();this.set('down',[[0,'down',22]])}}
   else{this.gnd=true;this.v[1]=0;this.dj=0;if(s==='air'){this.set('idle');this.lnd=.11;dust(this.p,5);SFX.land()}else if(s==='evade'){this.set('idle');this.lnd=.05;this.v[0]*=.35;this.v[2]*=.35;dust(this.p,4);SFX.land()}}}
  const r=Math.hypot(this.p[0],this.p[2]);if(r>RAD){const n=[this.p[0]/r,0,this.p[2]/r],vn=V.dot(this.v,n);this.p[0]=n[0]*RAD;this.p[2]=n[2]*RAD;if(vn>0){if(s==='blown'&&vn>7.5&&!this.wsp&&!this.dead){this.splat(n)}else if(s==='blown'&&vn>6){G.shake=.28;SFX.heavy();const c=this.chest();burst(c,14,()=>({t:T.smoke,v:V.add(rdir(4),V.mul(n,-3)),s:.25,g:.5,l:.5,c:DUST(),a:.9}));pt(c,{t:T.star,s:1,g:-1,l:.16,c:[1,.95,.8]});this.hp=Math.max(this.dead?0:1,this.hp-18);this.v=[n[0]*-3,4,n[2]*-3]}else{this.v[0]-=n[0]*vn;this.v[2]-=n[2]*vn}}}
  this.anim(dt,dt)}
 canAw(){return this.hp<this.d.hp*.42&&this.ck>=99.5&&this.aw<=0&&!this.usedAw}
 awaken(){startCut(this)}
 // ---- animation + FK ----
 tgt(){const id=IDLE[this.d.id];if(this.seq){let k=this.seq[0];for(const q of this.seq)if(this.t>=q[0])k=q;return[PO[k[1]],k[2]]}
  const s=this.st;if(s==='air')return[this.v[1]>0?PO.jump:PO.fall,14];
  if(s==='idle'){const sp=Math.hypot(this.v[0],this.v[2]);this.lift=0;if(this.lnd>0)return[PO.land,34];if(this.skid>0)return[PO.skid,30];if(sp>1.5&&Math.hypot(this.mx,this.mz)>.15){const a=TMP,p=this.ph,big=this.d.id==='ghaith',L=(q,i,K)=>{const s=Math.sin(q),c=Math.cos(q);a[i]=(-32-60*s)*D2;a[i+2]=3*D2;a[K]=(14+98*Math.max(0,c)+16*Math.max(0,-s)*Math.max(0,-c))*D2;a[K+1]=(s<0?22*-s:-8*s)*D2};a.fill(0);a[3]=(big?8:13)*D2;a[5]=this.ln;a[6]=(big?18:36)*D2;a[9]=(big?-20:-44)*D2;const r=this.str||0,bk=Math.abs(r)>2.3,hy=bk?(r-Math.sign(r)*Math.PI)*.5:clamp(r,-1.2,1.2),q=bk?-p:p;a[4]=-9*Math.sin(p)*D2+hy;L(q,20,23);L(q+Math.PI,25,28);
     if(big){a[12]=44*Math.sin(p)*D2;a[16]=-44*Math.sin(p)*D2;a[14]=a[18]=16*D2;a[15]=a[19]=-88*D2;a[7]=-14*Math.sin(p)*D2}else{a[12]=(40+5*Math.sin(p*2))*D2;a[16]=(40-5*Math.sin(p*2))*D2;a[14]=a[18]=11*D2;a[15]=a[19]=-4*D2;a[30]=a[31]=18*D2;a[7]=13*Math.sin(p)*D2;if(this.d.id==='layl')a[31]=60*D2}
     // sprint: deep forward lean, arms swept back, head up
     if(this.spr&&!r){a[3]=(big?20:30)*D2;a[6]=(big?22:30)*D2;a[9]=(big?-34:-52)*D2;if(!big){a[12]=(74+4*Math.sin(p*2))*D2;a[16]=(74-4*Math.sin(p*2))*D2;a[14]=a[18]=13*D2;a[15]=a[19]=-6*D2;a[30]=a[31]=0;if(this.d.id==='layl')a[31]=40*D2}}
     if(r){a.set(PO[id].subarray(12,20),12);a[7]-=hy*.7;a[10]-=hy*.3;a[6]*=bk?.3:.6;a[9]*=bk?.3:.6;a[3]*=bk?.3:.7}this.lift=.11*Math.abs(Math.cos(p));return[a,this.spr?22:26]}this.lift=0;
   const a=TMP;a.set(PO[id]);const b=Math.sin(G.t*5.2+this.side*2);a[6]+=b*.05;a[12]+=b*.07;a[16]-=b*.07;a[23]+=b*.075;a[28]+=b*.075;a[20]-=b*.037;a[25]-=b*.037;return[a,10]}
  return[PO[id],10]}
 anim(dt,rt){const c=this.cur;if(dt>0){
   if(this.seq){let i=0;for(let j=0;j<this.seq.length;j++)if(this.t>=this.seq[j][0])i=j;const q=this.seq[i],t=PO[q[1]];
    if(!this.kf||this.kf.q!==q){const f=c.slice(),s=q[3];wrap(f,t);if(s){f[3]-=(s.x||0)*TAU;f[4]-=(s.y||0)*TAU}this.kf={q,f,t:0}}
    // anime timing on attacks: the windup key eases in and pulls past its pose (anticipation), the strike key snaps in
    // (quintic ease-out), overshoots and settles (follow-through); after the last hit the body drifts back toward its stance
    const k=this.kf;k.t+=dt*(this.aw>0?1.15:1);const D=2.5/q[2],u=k.t/D,w=D<.09?1:.35,m=this.st==='atk'&&this.mv&&!this.mv.fl?this.mv:null,wk=m&&i===0,sk=m&&i===1,ov=sk?.17*Math.sin(Math.PI*clamp((k.t-D*.7)/(D*3.2),0,1)):0,dr=q[3]?0:.11*(1-Math.exp(-Math.max(0,k.t-D*1.4)*14));
    for(let j=0;j<32;j++){const x=clamp(u-LG[j]*w,0,1),e=q[3]&&j<6?1-(1-x)*(1-x):wk?x*x*(3-2*x)*1.13:sk?1-(1-x)**5:1-(1-x)**3;c[j]=k.f[j]+(t[j]-k.f[j])*(e+(j<3?0:dr+(q[3]&&j<6?0:ov)))}
    if(m&&this.hs<=0){const H=(m.hs||[m.h]).at(-1)+.09;if(this.t>H&&m.d>H){const P=PO[IDLE[this.d.id]],g=sm(H,m.d+.05,this.t)*.5;for(let j=6;j<32;j++)c[j]+=(P[j]-c[j])*g}}}
   else{this.kf=null;const[t,k]=this.tgt(),q=1-Math.exp(-k*dt);wrap(c,t);for(let i=0;i<32;i++)c[i]+=(t[i]-c[i])*q}}
  this.look(rt);
  this.gk=lerp(this.gk,this.gnd?1:0,Math.min(1,rt*22));this.fk(this.hs>0&&this.flash>0?Math.sin(G.t*90)*.045:0);this.cloth(rt);this.trail(rt);
  for(const h of this.gh)h.k-=rt;while(this.gh.length&&this.gh[0].k<=0)GHP.push(this.gh.shift());this.ght-=rt;const vv=Math.hypot(this.v[0],this.v[2]);if(this.hs<=0&&this.ght<=0&&(this.st==='dash'||this.st==='evade'||this.spr&&vv>9||this.st==='rush'&&this.t>.34||this.st==='atk'&&(vv>11||this.mv&&this.mv.fl)||this.aw>0&&vv>6||this.cm)){this.ght=.03;if(this.gh.length<[0,2,7][S.q]){const g=GHP.pop()||{S:new Float32Array(this.S.length),k:0};g.S.set(this.S);g.k=GHOST;this.gh.push(g)}}}
 // head turns toward the foe while standing, guarding or strafing (yaw up to 25°, pitch up to 18°)
 look(rt){const o=this.foe,c=this.cur,h=this.hl,on=G.mode==='fight'&&!this.own&&o&&o.vis!==0&&(this.st==='idle'||this.st==='guard');let y=0,x=0;
  if(on){const run=Math.hypot(this.v[0],this.v[2])>1.5&&!this.str,w=run?.4:1,f=M.dir(this.W[2],[0,0,1]);y=clamp(h[1]+angd(Math.atan2(f[0],f[2]),this.angTo()),-.436,.436)*w;x=clamp(-Math.atan2(o.p[1]+1.5*o.sc-this.p[1]-1.5*this.sc,Math.max(.5,this.dist())),-.314,.314)*w}
  const k=Math.min(1,rt*7);h[0]+=(x-h[0])*k;h[1]+=(y-h[1])*k}
 fk(jit=0){const c=this.cur,W=this.W,s=this.sc,BB=this.d.B,IB=this.d.IB,R=(i,x,y,z)=>{const b=BB[i],p=BB[PAR[i]];M.trs(b[0]-p[0],b[1]-p[1],b[2]-p[2],x,y,z,1,MT);M.mul(W[PAR[i]],MT,W[i])};
  const bw=this.d.wd>1?1.14:1;M.trs(this.p[0]+jit,this.p[1],this.p[2]+jit,0,this.yaw,0,s,MR);M.trs(c[0],.95+c[1],c[2],c[3],c[4],c[5],1,MT);M.mul(MR,MT,W[0]);
  const sx=this.stretch(),sl=sx>.02?(this.mv.l||'rh'):'',ST=(i,y,k)=>{const w=W[i];for(let a=0;a<3;a++){w[a]*=k;w[4+a]*=k*y;w[8+a]*=k}};R(1,c[6],c[7],c[8]);R(2,c[9]+this.hl[0],c[10]+this.hl[1],c[11]);R(3,c[12],c[13],c[14]);R(4,c[15],0,0);if(sl==='lh'||sl==='both')ST(4,1+.24*sx,1);R(5,c[30],0,0);if(sl==='lh'||sl==='both')ST(5,1-.12*sx,1+.22*sx);R(6,c[16],-c[17],-c[18]);R(7,c[19],0,0);if(sl==='rh'||sl==='both')ST(7,1+.24*sx,1);R(8,c[31],0,0);if(sl==='rh'||sl==='both'||sl==='sw')ST(8,1-.1*sx,1+.18*sx);
  const lv=-(c[3]+c[20]+c[23]),rv=-(c[3]+c[25]+c[28]),g=this.gk;R(9,c[20],c[21],c[22]);R(10,c[23],0,0);if(sl==='lf')ST(10,1+.2*sx,1);R(11,lerp(.5,clamp(lv,-.7,.7),g)+c[24],0,0);R(12,c[25],-c[26],-c[27]);R(13,c[28],0,0);if(sl==='rf')ST(13,1+.2*sx,1);R(14,lerp(.5,clamp(rv,-.7,.7),g)+c[29],0,0);
  R(15,this.tl[0],0,0);R(16,this.tl[1],0,0);R(17,this.tl[2],0,0);
  // settle lowest point on the ground
  let mn=9;for(const[i,r]of GP)mn=Math.min(mn,W[i][13]-this.p[1]-r*s);const dy=-mn*g+(this.lift||0)*s;for(let i=0;i<NB;i++){const w=W[i],o=i*16,S=this.S;w[13]+=dy;for(let c=0;c<4;c++)for(let r=0;r<3;r++){S[o+c*4+r]=w[r]*IB[o+c*4]+w[4+r]*IB[o+c*4+1]+w[8+r]*IB[o+c*4+2]+(c===3?w[12+r]:0)}S[o+15]=1;S[o+3]=S[o+7]=S[o+11]=0}}
 pt(i,l){return M.pt(this.W[i],l)}
 limb(n){return n==='rh'||n==='both'?[this.pt(8,[0,-.14,0]),this.pt(7,[0,-.02,0])]:n==='lh'?[this.pt(5,[0,-.14,0]),this.pt(4,[0,-.02,0])]:n==='rf'?[this.pt(14,[0,-.08,.14]),this.pt(13,[0,-.12,0])]:n==='lf'?[this.pt(11,[0,-.08,.14]),this.pt(10,[0,-.12,0])]:[this.pt(8,[0,.14,.94]),this.pt(8,[0,-.05,.2])]}
 stretch(){const m=this.mv;if(this.st!=='atk'||!m||m.grab)return 0;let s=0;for(const h of m.hs||[m.h]){const x=(this.t-h+.005)/.045;s=Math.max(s,Math.exp(-x*x))}return s*(m.end?1.25:1)}
 // heavier moves leave wider trails
 trail(dt){for(const q of this.tr)q.k-=dt;while(this.tr.length&&this.tr[0].k<=0)this.tr.shift();const m=this.mv||(this.cm&&{l:this.cm,h:.1,d:1});if(m&&(this.st==='atk'&&this.t>(m.hs||[m.h])[0]-.08&&this.t<(m.hs||[m.h]).at(-1)+.08||this.cm)&&this.hs<=0){const[a,b0]=this.limb(m.l),w=m.end?1.9:m.ty==='launch'||m.ty==='blow'||m.ty==='slam'?1.5:1,b=w>1?V.add(a,V.mul(V.sub(b0,a),w)):b0;this.tr.push({a,b,k:.19})}else if(this.tr.length&&!this.tr[this.tr.length-1].gap&&this.st!=='atk')this.tr.push({gap:1,k:.19})}
 cloth(dt){const wind=[Math.sin(G.t*1.7)*1.2+.8,.3+Math.sin(G.t*3.1)*.5,Math.cos(G.t*1.3)*1.1];
  const f=this.fwd(),lv=V.dot(this.v,f),up=this.v[1];const tt=clamp(lv*.06+(-up)*.06,-.3,.72)+Math.sin(G.t*2.2)*.06;this.tl[0]+=(tt-.02-this.tl[0])*Math.min(1,dt*9);this.tl[1]+=(tt*.55-this.tl[1])*Math.min(1,dt*6);this.tl[2]+=(tt*.4+Math.sin(G.t*5)*.08-this.tl[2])*Math.min(1,dt*5);
  const k=this.d.scarf;if(!k)return;const A=this.pt(k[0][3],k[0].slice(0,3)),n=k[1],L=k[2]*this.sc;if(!this.rb||V.len(V.sub(this.rb.p[0],A))>2.2){const b=V.mul(f,-1);this.rb={p:[],o:[]};for(let i=0;i<n;i++){const q=[A[0]+b[0]*i*L*.6,A[1]-i*L*.7,A[2]+b[2]*i*L*.6];this.rb.p.push(q);this.rb.o.push(q.slice())}}
  const P=this.rb.p,O=this.rb.o,h=Math.min(dt,.033);P[0]=A;if(h>0){for(let i=1;i<n;i++)for(let j=0;j<3;j++){const v=(P[i][j]-O[i][j])*.93;O[i][j]=P[i][j];P[i][j]+=v+((j===1?-9:0)+wind[j]*(1+i*.35)*(1+.5*Math.sin(G.t*6+i)))*h*h}
   const hip=[this.W[0][12],0,this.W[0][14]],sd=V.nrm(V.mul(M.dir(this.W[1],[0,0,1]),-1));
   for(let it=0;it<3;it++)for(let i=1;i<n;i++){const d=V.sub(P[i],P[i-1]),l=V.len(d)||1e-4,q=(l-L)/l,w=i===1?1:.5;for(let j=0;j<3;j++){P[i][j]-=d[j]*q*w;if(i>1)P[i-1][j]+=d[j]*q*.5}
     const dx=P[i][0]-hip[0],dz=P[i][2]-hip[2],r=Math.hypot(dx,dz),mr=(.17+(k[3]>.2?.06:0))*this.sc;if(r<mr&&P[i][1]>.3&&P[i][1]<1.5+this.p[1]){P[i][0]+=sd[0]*(mr-r);P[i][2]+=sd[2]*(mr-r)}if(P[i][1]<.04)P[i][1]=.04}}
  this.rside=V.nrm(M.dir(this.W[k[0][3]],[1,0,0]))}
 // ---- AI ----
 think(dt){if(this.own){this.supThink(dt);return}if(this.scd<=0&&this.ai!=='dummy'&&this.dist()<8&&Math.random()<dt*.35*this.ai.ag)callSup(this);const o=this.foe,p=this.ai,d=this.dist();this.wG=false;this.wC=false;this.mx=this.mz=0;if(p==='dummy'){this.dummy(dt);return}
  if(HURT.has(this.st)){if((this.nh||0)!==this.lnh){this.lnh=this.nh;if(this.tk>=2&&Math.random()<p.su*(this.hp<this.d.hp*.35?1.5:1))this.buf={a:'sub',t:.2}}if(this.st==='blown'&&this.t>.3&&!this.rr){this.rr=1;if(Math.random()<p.rc)this.buf={a:'rec',t:.3}}return}this.rr=0;
  this.aiT-=dt;const mv=(a,s=1)=>{this.mx=Math.sin(a)*s;this.mz=Math.cos(a)*s},A=this.angTo();
  // reactions
  // reactions: guard, a ninja move around the attack, or a back dash out of it (more of the last two on higher levels)
  const ev=()=>{this.plan='evade';this.sd=Math.random()<.5?1:-1;this.aiT=.4;this.once=0};
  if(!this.rx&&(o.st==='atk'&&d<2.8||o.st==='rush'&&d<7||o.st==='dash'&&o.dh&&d<5)&&EARLY.has(this.st)){this.rx=1;const k=o.st==='rush'?1.6:1,r=Math.random();if(r<p.gu*k){this.plan='guard';this.aiT=rnd(.45,.8)}else if(r<p.gu*k+p.gu*.5*p.lv){Math.random()<.6?ev():(this.plan='bdash',this.aiT=.3,this.once=0)}else if(Math.random()<p.gu*.3){this.buf={a:'jump',t:.2}}}
  if(o.st!=='atk'&&o.st!=='rush'&&o.st!=='dash')this.rx=0;
  for(const q of G.pr)if(CLS.has(q.k)&&q.ow===o&&!q.seen&&this.ck>=30&&EARLY.has(this.st)&&Math.hypot(q.p[0]-this.p[0],q.p[2]-this.p[2])>2.6&&Math.random()<p.ju*.9){q.seen=1;this.buf={a:'jutsu',t:.2}}else if((q.ow===o||q.ow.own===o)&&!q.seen&&Math.hypot(q.p[0]-this.p[0],q.p[2]-this.p[2])<5){q.seen=1;if(Math.random()<p.gu*1.2){if(Math.random()<.35+.2*p.lv&&EARLY.has(this.st))ev();else{this.plan='guard';this.aiT=.45}}}
  // after a substitution: punish from behind
  if(this.cw>0&&EARLY.has(this.st)&&Math.random()<.4+p.ag*.5){this.buf={a:'atk',t:.15};this.cw=0}
  if(this.st==='atk'){if(this.step===0&&!this.did)this.aiMax=p.cx[0]+(Math.random()*(p.cx[1]-p.cx[0])|0);
   // chakra dash cancel: chase a finisher's blowback (or cut a string short) to keep the combo going
   const m=this.mv;if(this.did&&this.dcm!==m&&this.t>m.h+.04&&HURT.has(o.st)&&this.ck>24&&p.lv>0){this.dcm=m;if(m.end&&o.st!=='held'&&Math.random()<p.ag*.45*p.lv||!m.end&&this.step>=3&&Math.random()<p.ag*.06*p.lv){this.buf={a:'dash',t:.15};return}
    if(G.sup[this.side]&&!G.sup[this.side].on&&this.lsc<=0&&this.step>=3&&p.lv>1&&Math.random()<.05){this.buf={a:'switch',t:.15};return}}
   if(this.did&&this.t>=m.c&&(HURT.has(o.st)||Math.random()<.3)&&Math.random()<.35+p.ag*.6){if(HURT.has(o.st)&&this.step>=2&&this.ck>45&&Math.random()<p.ju*.12)this.buf={a:'jutsu',t:.15};else this.buf={a:'atk',t:.15}}return}
  if(!EARLY.has(this.st)&&this.st!=='air')return;
  if(this.aiT<=0){this.aiT=p.re*rnd(.7,1.5);const r=Math.random();
   if(o.st==='down'||o.st==='up'||o.st==='ko')this.plan=this.ck<80?'charge':r<.5?'strafe':'back';
   else if(this.canAw()||this.hp<this.d.hp*.42&&this.ck>70&&!this.usedAw&&d>5)this.plan='charge';
   else if(this.ck>=80&&d<8&&d>2&&Math.random()<p.ul*.3&&EARLY.has(this.st)&&o.st!=='guard')this.plan='ult';
   else if(d<2.6)this.plan=o.st==='guard'&&r<p.gb?'grab':o.st==='guard'&&r<.3+p.gb?'back':r<p.ag?'atk':r<p.ag+.15?'guard':r<.95?'strafe':'back';
   else if(d<7)this.plan=r<p.ag*.55?'go':r<p.ag*.55+.14?'dash':r<p.ag*.55+.26&&this.ck>40&&Math.random()<p.ju?'jutsu':r<.82?'throw':'strafe';
   else this.plan=this.ck<55&&r<.62?'charge':r<.72?'dash':r<.84&&this.ck>40?'jutsu':r<.92?'throw':'go';
   const P=p.ps,r2=Math.random();if(P&&!['charge','ult','grab'].includes(this.plan)&&o.st!=='down'&&o.st!=='up'&&o.st!=='ko'){
    if(P==='rush'){if(d>=2.6&&r2<.75)this.plan=d<5.5?'go':'dash';else if(this.plan==='back'||this.plan==='strafe')this.plan='go'}
    else if(P==='range'){if(d<3.2&&r2<.5)this.plan=r2<.2?'jback':'back';else if(d>=3.2&&d<10&&r2<.6)this.plan=this.ck>40&&r2<.24?'jutsu':'throw'}
    else if(P==='flank'){if(d>=2&&d<8&&r2<.6)this.plan='flank'}
    else if(P==='def'&&d<2.8&&o.st!=='guard'&&(o.st==='atk'||r2<.3))this.plan='guard'}
   // a player-like rival: ninja moves instead of plain strafes, back dashes instead of walking off
   if(p.lv&&d<9&&o.st!=='down'&&o.st!=='up'){if(this.plan==='strafe'&&Math.random()<.22*p.lv)this.plan='evade';else if(this.plan==='back'&&d<4&&Math.random()<.3*p.lv)this.plan='bdash'}
   this.sd=Math.random()<.5?1:-1;if(this.plan==='charge')this.aiT=rnd(.7,1.5);if(this.plan==='go')this.aiT=rnd(.4,.9);this.once=0}
  const once=a=>{if(!this.once){this.once=1;this.buf={a,t:.25}}};
  switch(this.plan){case'atk':once('atk');break;case'go':mv(A);if(d<2.2)once('atk');break;case'guard':this.wG=true;break;case'strafe':mv(A+this.sd*1.4,.85);break;case'back':mv(A+Math.PI+this.sd*.5);break;
   case'charge':if(d>2.8||HURT.has(o.st)||o.st==='down'){this.wC=true}else{this.plan='atk';this.once=0}break;case'dash':mv(A);once('dash');if(this.once&&d<2)this.buf={a:'atk',t:.2};break;case'jutsu':once('jutsu');break;case'throw':mv(A+this.sd*1.2,.8);once(this.ck>60&&Math.random()<.4?'cthrow':'throw');break;case'ult':once('ult');break;case'grab':mv(A);if(d<1.5)once('grab');break;case'flank':mv(A+this.sd*(d>3.2?1.1:.55));if(d<2.3)once('atk');break;case'jback':mv(A+Math.PI);once('jump');break;case'evade':mv(A+this.sd*Math.PI/2);if(this.gnd&&EARLY.has(this.st))once('jump');break;case'bdash':mv(A+Math.PI);if(EARLY.has(this.st))once('dash');break}}
 dummy(dt){this.hp=Math.min(this.d.hp,this.hp+dt*120);const m=Math.max(G.need?2:0,G.dm|0);if(m===1){this.wG=true;return}if(m<2)return;if(!EARLY.has(this.st)){if(this.st==='atk'&&this.did&&this.t>=this.mv.c&&this.step<(m===3?7:3)&&(this.aiMax=4))this.buf={a:'atk',t:.1};return}this.aiT-=dt;const d=this.dist();if(d>2.4){const a=this.angTo();this.mx=Math.sin(a)*.8;this.mz=Math.cos(a)*.8}else if(this.aiT<=0){this.aiT=m===3?.8:1.6;this.buf={a:'atk',t:.2}}}
}
// shortest-angle blend on every rotational channel (3..31; 0..2 are hip offsets)
const wrap=(f,t)=>{for(let j=3;j<32;j++){while(f[j]-t[j]>Math.PI)f[j]-=TAU;while(f[j]-t[j]<-Math.PI)f[j]+=TAU}};
const TMP=new Float32Array(32),MT=M.id(),MR=M.id(),GP=[[11,.09],[14,.09],[10,.07],[13,.07],[0,.12],[1,.13],[2,.0],[5,.06],[8,.06]];
const CHK=[.1,.42,1];
const DUST=()=>[[.86,.72,.62],[.66,.6,.62],[.95,.98,1],[.6,.78,.95]][G.ar];
function paint(p,dir,k,cut){const W=[[.97,.96,.98],[.97,.96,.98],[.8,.8,.88]];burst(p,k>1.2?9:k<1?3:5,()=>({t:T.paint,v:V.add(rdir(2.1*k),V.add(V.mul(dir,1.3),[0,.7,0])),s:rnd(.13,.3)*k,g:-.35,l:rnd(.18,.34),c:pick(W),dr:5,vr:rnd(-7,7),st:rnd(.4,.95)}));burst(p,k>1.2?7:3,()=>({t:T.spark,v:V.add(rdir(6*k),V.mul(dir,2)),s:.075*k,st:.14,l:rnd(.12,.22),c:[1,1,1],dr:4}));if(cut||k>1.2)pt(p,{t:T.flare,s:(k>1.2?1.7:.75),g:-2,l:k>1.2?.16:.1,c:[1,1,1],r:cut?rnd(-1,1):rnd(.4,1)})}
function pool(p,a=1){G.pool={p:[p[0],p[2]],a,t:0}}
function dust(p,n){if(G.ar===3){ripple(p,.45);burst([p[0],.05,p[2]],n*2,()=>({t:T.spark,v:[rnd(-2.4,2.4),rnd(1.8,4.6),rnd(-2.4,2.4)],s:rnd(.05,.1),st:.4,l:rnd(.3,.55),gr:13,c:[.55,.8,1]}));return}burst([p[0],.08,p[2]],n,i=>{const a=i/n*TAU+rnd(.5);return{t:T.smoke,v:[Math.cos(a)*rnd(1.5,3),rnd(.3,1),Math.sin(a)*rnd(1.5,3)],s:rnd(.1,.18),g:.35,l:rnd(.3,.5),c:DUST(),a:.85,dr:4}})}
function puff(p,c){burst([p[0],p[1]+.9,p[2]],12,()=>({t:T.smoke,v:rdir(3),s:rnd(.16,.32),g:.2,l:rnd(.22,.4),c:V.mix(c,[1,1,1],.35),dr:4}));burst([p[0],p[1]+.9,p[2]],8,()=>({t:T.spark,v:rdir(7),s:.12,st:.2,l:.25,c}))}
function poof(p){burst([p[0],p[1]+.8,p[2]],16,()=>({t:T.smoke,v:rdir(2.6,.6),s:rnd(.25,.42),g:.3,l:rnd(.35,.6),c:[1,1,1],a:1,dr:3}))}
function crater(p,k){const q=[p[0],.05,p[2]];G.dec.push([p[0],p[2],1.1+k*1.5,Math.random()*9,G.t]);if(G.dec.length>14)G.dec.shift();ripple(p,1.3*k+.4);G.rad=Math.max(G.rad,.08*k);G.shake=Math.max(G.shake,.3*k);SFX.boom(k);dust(p,14);pt(q,{t:T.gring,s:.5,g:9*k,l:.35,c:[1,.95,.85]});burst(q,16*k|0,()=>({t:T.shard,v:[rnd(-5,5)*k,rnd(4,10)*k,rnd(-5,5)*k],s:rnd(.08,.2),l:rnd(.6,1),gr:20,c:V.mul(DUST(),.62),vr:8}))}
function clash(a,b){SFX.heavy();SFX.guard();const m=V.mix(a.chest(),b.chest(),.5);pt(m,{t:T.star,s:1.6,g:-2,l:.2,c:[1,1,.8]});pt(m,{t:T.ring,s:.3,g:14,l:.35,c:[1,1,1]});burst(m,30,()=>({t:T.spark,v:rdir(12),s:.16,st:.2,l:.4,c:pick([a.el,b.el])}));G.shake=.35;G.flash=[1,1,1,.5];G.lines=1;for(const f of[a,b]){const k=f===a?b:a,d=V.nrm([f.p[0]-k.p[0],0,f.p[2]-k.p[2]]);f.set('idle');f.v=[d[0]*13,0,d[2]*13];f.p[1]=0;f.gnd=true;f.hs=.12;f.inv=.2}}
// ---------- projectiles ----------
function shoot(f,big){SFX.throw();const o=f.foe,s=f.pt(8,[0,-.1,.1]),n=big?1:f.gnd?1:3;for(let i=0;i<n;i++){const t=V.add(o.chest(),[0,-.1,0]);let d=V.nrm(V.sub(t,s));if(n>1){const a=(i-1)*.16;d=[d[0]*Math.cos(a)-d[2]*Math.sin(a),d[1],d[0]*Math.sin(a)+d[2]*Math.cos(a)]}G.pr.push({k:big?'kstar':'star',ow:f,p:s.slice(),v:V.mul(d,big?31:27),l:1.3,t:0,r:0})}}
function jutsu(f){const o=f.foe,y=f.yaw,F=f.fwd(),c=V.add(f.chest(),V.mul(F,.6));G.shake=Math.max(G.shake,.12);SFX.jutsu(f.d.id);
 burst(c,14,()=>({t:T.spark,v:V.add(rdir(5),V.mul(F,4)),s:.15,st:.25,l:.35,c:f.el}));
 const A=f.aw>0,n=A?3:1;
 if(f.d.id==='haitham')for(let i=0;i<n;i++){const z=y+(n>1?(i-1)*.7:0);G.pr.push({k:'falcon',ow:f,p:c.slice(),v:[Math.sin(z)*16.5,n>1?1.5:0,Math.cos(z)*16.5],l:1.8,t:-i*.12,w:n>1&&i<2})}
 // Eclipse (Kael underneath): two fast shadow crescents close in from the flanks; phase 2 or a real awakening (not the boss's permanent aura) adds a sky strike
 if(f.ci===ECL){const t=o.chest();for(const s of[-1,1]){const p=V.add(c,[F[2]*s*1.1,0,-F[0]*s*1.1]),d=V.nrm([t[0]-p[0],0,t[2]-p[2]]);G.pr.push({k:'cres',ow:f,p,v:V.mul(d,32),l:.55,t:0,y:Math.atan2(d[0],d[2]),w:1})}
  if(G.p2&&G.f[1]===f||f.aw>0&&f.aw<99)G.pr.push({k:'sky',ow:f,p:o.p.slice(),v:[0,0,0],l:.9,t:0,n:0,m:1})}
 if(f.d.id==='jamra')for(let i=0;i<(A?6:3);i++)G.pr.push({k:'fire',ow:f,p:c.slice(),v:[Math.sin(y+(i%3-1)*.5)*16.5,1.2,Math.cos(y+(i%3-1)*.5)*16.5],l:1.8,t:-i*.11,i:A?(i===5?2:0):i});
 if(f.d.id==='ghaith')for(let i=0;i<n;i++){const z=y+(n>1?(i-1)*.4:0),D=[Math.sin(z),0,Math.cos(z)];G.pr.push({k:'ice',ow:f,p:[f.p[0]+D[0],0,f.p[2]+D[2]],v:V.mul(D,19),l:.9,t:0,n:0})}
 if(f.d.id==='layl')for(let i=0;i<(A?3:1);i++)G.pr.push({k:'cres',ow:f,p:c.slice(),v:V.mul(F,27),l:.72,t:-i*.17,y,w:A&&i<2});
 if(f.d.id==='raad')G.pr.push({k:'sky',ow:f,p:o.p.slice(),v:[0,0,0],l:A?1.5:.9,t:0,n:0,m:A?6:3});
 if(f.d.id==='reem')G.pr.push({k:'tor',ow:f,p:[f.p[0]+F[0]*1.2,0,f.p[2]+F[2]*1.2],v:V.mul(F,A?15:12),l:A?2.6:2,t:0,n:0})}
function updProj(dt){for(let i=G.pr.length-1;i>=0;i--){const q=G.pr[i],f=q.ow,o=f.foe;q.t+=dt;if(q.t<0){q.p=V.add(f.chest(),V.mul(f.fwd(),.6));continue}if(q.t>q.l||Math.hypot(q.p[0],q.p[2])>24){G.pr.splice(i,1);continue}
  const tc=o.chest(),home=k=>{const sp=V.len(q.v),d=V.nrm(V.sub(tc,q.p));q.v=V.mul(V.nrm(V.add(V.mul(V.nrm(q.v),1),V.mul(d,k*dt))),sp)};
  if(q.k==='falcon'&&o.st!=='down')home(6.6);if(q.k==='fire')home(5.6);if(q.k==='ice'){const d=V.nrm([o.p[0]-q.p[0],0,o.p[2]-q.p[2]]);q.v=V.mul(V.nrm(V.add(V.nrm(q.v),V.mul(d,3.2*dt))),19)}if(q.k==='kstar')home(1.2);
  for(let j=0;j<3;j++)q.p[j]+=q.v[j]*dt;
  if(q.k==='sky'){const T0=.2+q.n*.2;if(q.n<q.m){if(q.t<T0-.1)q.p=[o.p[0]+o.v[0]*.1,0,o.p[2]+o.v[2]*.1];if(Math.random()<.5)pt([q.p[0],.06,q.p[2]],{t:T.gring,s:1.1,g:-2.5,l:.2,c:f.el,a:.6});if(q.t>=T0){q.n++;sky(q.p,f.el);if(Math.hypot(o.p[0]-q.p[0],o.p[2]-q.p[2])<1.25&&o.p[1]<2.6){const z=q.n===q.m,r=f.strike(o,{dm:z?58:40,ty:z?'blow':'a',kb:z?10:.4,stun:.55,el:f.el,jut:1,pr:1,at:o.chest()});if(r===1)G.ev('jutsu',f)}}}continue}
  if(q.k==='tor'){q.p[1]=0;const d=Math.hypot(o.p[0]-q.p[0],o.p[2]-q.p[2]);if(!q.c){const D=V.nrm([o.p[0]-q.p[0],0,o.p[2]-q.p[2]]),s=V.len(q.v);q.v=V.mul(V.nrm(V.add(V.nrm(q.v),V.mul(D,3.4*dt))),s)}for(let i=0;i<3;i++){const a=rnd(TAU),y=rnd(0,3.4),w=.35+y*.35;pt([q.p[0]+Math.cos(a)*w,y,q.p[2]+Math.sin(a)*w],{t:i?T.spark:T.smoke,v:[-Math.sin(a)*8,rnd(.5,2),Math.cos(a)*8],s:i?.1:.16,st:.25,l:.25,c:i?f.el:DUST(),a:.8})}if(Math.random()<dt*9)SFX.whoosh(1);
   if(q.c){q.v=V.mul(q.v,Math.exp(-3*dt));if(o.st==='jug'||o.st==='hit'){o.hov=.2;o.v=[0,0,0];o.gnd=false;const a=G.t*15;o.p=[q.p[0]+Math.cos(a)*.45,lerp(o.p[1],1.5+Math.sin(G.t*6)*.3,dt*8),q.p[2]+Math.sin(a)*.45]}else if(q.c>1){G.pr.splice(i,1);continue}q.n-=dt;if(q.n<=0){q.n=.12;q.c++;const z=q.c>(f.aw>0?10:7),r=f.strike(o,{dm:z?46:17,ty:z?'blow':'air',kb:11,el:f.el,jut:1,pr:1,at:o.chest()});if(z||r!==1){burstEl(f,o.chest(),.9);if(r===1)G.ev('jutsu',f);G.pr.splice(i,1)}}}
   else if(d<1.15&&o.p[1]<2.4){const r=f.strike(o,{dm:20,ty:'launch',el:f.el,jut:1,pr:1,at:o.chest()});if(r===1){o.v=[0,3,0];q.c=1;q.n=.1;q.l=q.t+2.2}else if(r===2)G.pr.splice(i,1)}continue}
  let R=.7,h=null;
  if(q.k==='star'){h={dm:15,ty:'b',kb:1.4,stun:.28};R=.55;if(q.p[1]<.05){G.pr.splice(i,1);continue}}
  if(q.k==='kstar'){h={dm:56,ty:'blow',kb:9,el:f.el};R=.8;pt(q.p,{t:T.glow,s:.3,g:-.8,l:.25,c:f.el})}
  if(q.k==='falcon'){h={dm:q.w?62:138,ty:q.w?'a':'blow',kb:q.w?1:16,stun:.5,el:f.el,jut:1};R=1.05;if(q.p[1]<.5)q.p[1]=.5;for(let k=0;k<2;k++)pt(V.add(q.p,rdir(.4)),{t:k?T.smoke:T.glow,s:rnd(.15,.3),g:.1,l:.4,c:k?[.98,.82,.5]:f.el,a:.8,v:rdir(.8)})}
  if(q.k==='fire'){h={dm:50,ty:q.i===2?'blow':'a',kb:q.i===2?11:1.5,stun:.55,el:f.el,jut:1};R=.75;pt(V.add(q.p,rdir(.12)),{t:T.glow,s:.4,g:-.7,l:.32,c:pick([[1,.35,.05],[1,.7,.2]]),v:rdir(.6)});if(q.p[1]<.35)q.p[1]=.35}
  if(q.k==='cres'){h={dm:q.w?52:124,ty:q.w?'b':'blow',kb:q.w?.6:16,stun:.5,el:f.el,jut:1};R=1.35;for(const s of[-1,1])pt([q.p[0]+Math.cos(q.y)*s*1.2,q.p[1]+rnd(-.1,.1),q.p[2]-Math.sin(q.y)*s*1.2],{t:T.glow,s:.2,l:.22,c:f.el});if(Math.abs(o.p[1]+1-q.p[1])>1.1)h=null}
  if(q.k==='ice'){h={dm:130,ty:'launch',el:f.el,jut:1};R=.95;q.n-=dt;if(q.n<=0){q.n=.038;const s=q.p;G.fx.push({k:'ice',p:[s[0]+rnd(-.25,.25),0,s[2]+rnd(-.25,.25)],t:0,l:.95,s:rnd(.9,1.6),a:rnd(-.3,.3),b:rnd(-.3,.3)});SFX.ice();burst(s,4,()=>({t:T.shard,v:[rnd(-2,2),rnd(3,6),rnd(-2,2)],s:.09,l:.5,gr:14,c:[.75,.95,1],vr:9}))}if(o.p[1]>.9)h=null}
  if(h){const d=q.k==='ice'?Math.hypot(o.p[0]-q.p[0],o.p[2]-q.p[2]):V.len(V.sub(tc,q.p));if(d<R){const r=f.strike(o,Object.assign(h,{pr:1,at:q.k==='ice'?o.chest():V.mix(q.p,tc,.5)}));if(r){if(h.jut||q.k==='kstar'){burstEl(f,q.k==='ice'?o.chest():q.p,r===1?1:.5);if(r===1)G.ev('jutsu',f)}G.pr.splice(i,1)}}}}
 clashCheck();
 for(let i=G.fx.length-1;i>=0;i--){const q=G.fx[i];q.t+=dt;if(q.t>q.l){G.fx.splice(i,1);continue}if(q.k==='log'){q.v[1]-=16*dt;for(let j=0;j<3;j++)q.p[j]+=q.v[j]*dt;q.r+=dt*7;if(q.p[1]<.2){q.p[1]=.2;q.v=[0,0,0];q.r=Math.PI/2}}}}
function burstEl(f,p,k=1){const e=f.el,id=f.d.id;SFX.boom(.7*k);G.shake=Math.max(G.shake,.25*k);pt(p,{t:T.ring,s:.4,g:13*k,l:.35,c:e});pt(p,{t:T.glow,s:2.4*k,g:-3,l:.35,c:e});
 burst(p,26*k|0,()=>({t:T.spark,v:rdir(10*k),s:.17,st:.22,l:rnd(.3,.6),c:e,dr:2}));
 if(id==='haitham')burst(p,22*k|0,()=>({t:T.smoke,v:rdir(5),s:rnd(.2,.45),g:.5,l:rnd(.4,.8),c:pick([[.98,.8,.46],[.9,.66,.34]]),dr:3}));
 if(id==='jamra')burst(p,26*k|0,()=>({t:T.glow,v:rdir(5,2),s:rnd(.3,.8),g:-.6,l:rnd(.35,.7),c:pick([[1,.3,.04],[1,.62,.14]]),dr:3}));
 if(id==='ghaith')burst(p,26*k|0,()=>({t:T.shard,v:rdir(7,3),s:rnd(.1,.26),l:rnd(.5,1),gr:15,c:pick([[.7,.93,1],[.95,1,1]]),vr:10}));
 if(id==='layl')burst(p,18*k|0,()=>({t:T.smoke,v:rdir(4),s:rnd(.2,.4),g:.3,l:rnd(.4,.7),c:pick([[.24,.1,.4],[.5,.25,.8]]),dr:3}));
 if(id==='raad'){for(let i=0;i<5;i++)G.bolts.push({a:p.slice(),b:V.add(p,rdir(2.8*k,.6)),w:.06,c:e,t:0,l:rnd(.14,.28)});G.flk=.4;SFX.thunder()}
 if(id==='reem')burst(p,30*k|0,()=>{const a=rnd(TAU),s=rnd(4,10);return{t:pick([T.spark,T.leaf]),v:[Math.cos(a)*s,rnd(0,6),Math.sin(a)*s],s:rnd(.08,.16),st:.22,l:rnd(.4,.9),c:pick([e,[.85,1,.95]]),dr:2,vr:8}})}
