// ---------- assist fighter ----------
// SUPT: seconds the partner stays in (and is invincible); SUPCD: cooldown before the next call
const SUPT=2.5,SUPCD=15;
function callSup(f){const s=G.sup[f.side];if(!s||s.on||f.scd>0||HURT.has(f.st)||['down','up','ko','cine','rush'].includes(f.st)||G.over||G.cine||G.clash)return false;
 const A=f.angTo(),k=f.side?1:-1;f.scd=SUPCD*(f.bf.qa||1);s.foe=f.foe;s.own=f;s.reset();s.on=true;s.vis=1;s.p=[f.p[0]+Math.cos(A)*1.15*k,0,f.p[2]-Math.sin(A)*1.15*k];const r=Math.hypot(s.p[0],s.p[2]);if(r>RAD-.4)s.p=[s.p[0]*(RAD-.4)/r,0,s.p[2]*(RAD-.4)/r];
 s.yaw=A;s.sT=0;s.ph2=0;s.pt2=0;s.n=0;s.kind=f.dist()>5||Math.random()<.35?'j':'a';s.ck=100;poof(s.p);SFX.sub();G.name(s.d.nm,f,1);if(!f.ai)G.ev('sup',f);return true}
Fi.prototype.leave=function(){if(this.on){poof(this.p);SFX.sub();this.on=false;this.tr.length=0;this.gh.length=0}};
Fi.prototype.supThink=function(dt){const o=this.foe,K=this.kit;this.sT+=dt;this.inv=9;this.ck=100;this.wG=this.wC=false;this.mx=this.mz=0;if(this.sT>SUPT||G.over||G.cine){this.leave();return}
 if(this.st==='atk'){if(this.did&&this.mv&&!this.mv.end&&this.t>=this.mv.c){this.n++;this.step=this.n;this.go(this.n>=4?K.E.n:K.A7[this.n%K.A7.length])}return}
 if(!EARLY.has(this.st)&&this.st!=='air')return;
 if(this.ph2===0){this.ph2=1;this.buf={a:this.kind==='j'?'jutsu':'dash',t:.4}}
 else if(this.ph2===1&&this.kind==='a'&&this.dist()<3.4){this.ph2=2;this.step=0;this.n=0;this.dk='n';this.yaw=this.angTo();this.go(K.A7[0])}
 else{this.pt2+=dt;if(this.pt2>(this.kind==='a'&&this.ph2===1?.8:.22))this.leave()}};
for(const id in KIT)KIT[id].A7=KIT[id].n.filter(n=>!MV[n].end&&!MV[n].hop);
// ---------- leader switch (guard + assist) ----------
// The partner takes over: the two swap who they are, so health (as a share), chakra, swaps and the combo count carry over.
// The new leader blinks in beside the old spot, on the side away from the camera so the smoke stays clear of the screen,
// and dashes at the foe, so mid-combo the dash keeps the combo going.
Fi.prototype.lead=function(){const s=G.sup[this.side],o=this.foe;if(!s||s.on||this.lsc>0||G.over||G.cine||G.clash||G.cut||HURT.has(this.st)||['down','up','ko','cine','rush','cast','throw','evade'].includes(this.st))return false;
 const old=this.p.slice(),q=this.hp/this.d.hp,mid=HURT.has(o.st);for(const n of['ci','d','m','el','alt','sc']){const x=this[n];this[n]=s[n];s[n]=x}
 this.hp=Math.max(1,q*this.d.hp);this.hpL=this.hp;this.cur=PO[IDLE[this.d.id]].slice();this.kf=null;this.rb=null;this.tr.length=0;this.gh.length=0;this.tl=[0,0,0];s.rb=null;s.cur=PO[IDLE[s.d.id]].slice();s.kf=null;
 this.lsc=LSCD;this.scd=Math.max(this.scd,4);poof(old);SFX.sub();const A=this.angTo(),c=Math.cos(A),n=-Math.sin(A),e=CAM.e,kk=(e[0]-old[0])*c+(e[2]-old[2])*n>0?-1:1;this.p=[old[0]+c*1.4*kk,0,old[2]+n*1.4*kk];const r=Math.hypot(this.p[0],this.p[2]);if(r>RAD-.4){this.p[0]*=(RAD-.4)/r;this.p[2]*=(RAD-.4)/r}this.gnd=true;this.v=[0,0,0];this.set('idle');this.yaw=this.angTo();poof(this.p);puff(this.p,this.el);
 if(mid||this.dist()>2.2){this.set('dash',[[0,'dash',40]]);this.bd=false;this.dh=true;this.dc=-kk;this.dy=this.angTo()+this.dc*.5;this.yaw=this.dy;this.ach=(o.st==='jug'||o.st==='blown'||o.st==='wall')&&!o.gnd?1:0;this.inv=.25;this.hov=.9;SFX.dash()}
 if(mid){o.hs=Math.max(o.hs,.12);this.cbT=1.5}G.name(this.d.nm,this,1);G.pop(tx('lsw'),this,'ct');if(G.mode==='fight')hudInit();if(!this.ai){G.fk=.8;CAM.wp=.25}G.ev('switch',this);return true};
// ---------- jutsu clash ----------
const CLS=new Set(['falcon','fire','cres','tor','ice','sky']);
const clsOk=q=>CLS.has(q.k)&&!q.ow.own&&q.t>0&&(q.k!=='sky'||q.n===0)&&(q.k!=='tor'||!q.c);
function clashCheck(){if(G.clash||G.over||G.cine||G.rdy>0)return;for(const q of G.pr)if(clsOk(q))for(const z of G.pr)if(z.ow.side!==q.ow.side&&clsOk(z)&&V.len(V.sub(q.p,z.p))<(q.k==='sky'||z.k==='sky'?2.6:2.1)){startClash(q,z);return}}
function startClash(q,z){const a=G.f[0],b=G.f[1];let m=V.mix(q.p,z.p,.5);const r=Math.hypot(m[0],m[2]);if(r>9)m=V.mul(m,9/r);const d=V.nrm([b.p[0]-a.p[0],0,b.p[2]-a.p[2]]);m=[m[0],1.25,m[2]];G.pr.length=0;G.sup.forEach(s=>s&&s.on&&s.leave());
 for(const[f,k]of[[a,-1],[b,1]]){f.set('cine',[[0,'thrust',30]]);f.p=[m[0]+d[0]*4.3*k,0,m[2]+d[2]*4.3*k];f.yaw=Math.atan2(-d[0]*k,-d[2]*k);f.v=[0,0,0];f.gnd=true;f.hs=0;f.buf=null;f.rb=null;f.tr.length=0}
 G.clash={t:0,p:0,m,d,y:Math.atan2(d[0],d[2])};G.flash=[1,1,1,.85];G.inv=.09;G.invC=a.el;G.shake=.5;G.rad=.18;SFX.boom(1);SFX.ult();G.dec.push([m[0],m[2],3.4,Math.random()*9,G.t]);$('#clash').hidden=false;$('#clash').style.setProperty('--a','#'+a.d.el.toString(16).padStart(6,'0'));$('#clash').style.setProperty('--b','#'+b.d.el.toString(16).padStart(6,'0'));$('#app').classList.add('inclash')}
function clashStep(dt){const C=G.clash,[a,b]=G.f;C.t+=dt;const ds=b.ai==='dummy'?.12:b.ai?[.3,.46,.64][b.ai.lv]??.4:.4;C.p-=ds*dt*(1+C.t*.12);if(a.ai)C.p+=(.3+Math.random()*.36)*dt;C.p=clamp(C.p,-1,1);
 const x=C.p*2.6,m=V.add(C.m,V.mul(C.d,x));C.x=m;G.shake=Math.max(G.shake,.14+.06*Math.abs(C.p));G.rad=Math.max(G.rad,.045);
 for(let i=0;i<2;i++){const f=i%2?a:b;pt(m,{t:T.spark,v:rdir(rnd(6,14)),s:.16,st:.2,l:rnd(.2,.45),c:f.el,dr:2})}if(Math.random()<.07)pt(m,{t:T.ring,s:.4,g:rnd(9,16),l:.3,c:pick([a.el,b.el]),a:.6});if(Math.random()<.4)pt([m[0]+rnd(-2,2),.05,m[2]+rnd(-2,2)],{t:T.shard,v:[rnd(-2,2),rnd(4,9),rnd(-2,2)],s:rnd(.06,.16),l:.8,gr:14,c:V.mul(DUST(),.6),vr:8});
 C.s=(C.s||0)-dt;if(C.s<0){C.s=.09;SFX.beam()}
 for(const f of[a,b]){f.face=2;f.glow=.7;f.t+=dt;f.p[0]+=0;f.anim(dt,dt)}
 const an=C.y+Math.PI/2+Math.sin(C.t*.7)*.2,D=8.2-Math.min(1,C.t)*1.2;CAM.e=[m[0]*.4+C.m[0]*.6+Math.sin(an)*D,1.1,m[2]*.4+C.m[2]*.6+Math.cos(an)*D];CAM.t=[C.m[0],1.35,C.m[2]];CAM.fov=52;CAM.roll=Math.sin(C.t*23)*.006;CAM.sy=ASP<1?.14:0;CAM.sx=0;CAM.fix=0;
 const bar=$('#clash i');bar.style.width=(50+C.p*50).toFixed(1)+'%';
 if(Math.abs(C.p)>=1||C.t>4.2){const w=C.p>=0?a:b,l=w.foe;endClash();G.flash=[1,1,1,.9];G.inv=.1;G.invC=w.el;G.shake=.7;G.rad=.2;G.ts=.35;G.tsT=.4;SFX.ko();w.set('idle');l.set('idle');l.inv=0;burstEl(w,l.chest(),1.5);w.strike(l,{dm:210,ty:'blow',kb:19,un:1,pr:1,jut:1,end:1,el:w.el,at:l.chest()});crater(l.p,1.3);if(w===a)G.ev('clash',a);w.ncl=(w.ncl||0)+1;say(tx(w===a?'clw':'cll'))}}
function endClash(){G.clash=null;$('#clash').hidden=true;$('#app').classList.remove('inclash');G.f.forEach(f=>f.glow=0);G.flk=0;CAM.cut=1;CAM.yaw=G.f[0].angTo()+1.2}
function clashFx(C){const[a,b]=G.f,m=C.x||C.m;for(const f of[a,b]){const s=V.add(f.chest(),V.mul(f.fwd(),.65)),d=V.sub(m,s),L=V.len(d),w=.24+.04*Math.sin(G.t*50+f.side);ef('cyl',M.mul(aim(s,d,1),M.trs(0,0,0,Math.PI/2,0,0,[w,L,w])),f.el,.75);ef('cyl',M.mul(aim(s,d,1),M.trs(0,0,0,Math.PI/2,G.t*9,0,[w*1.8,L,w*1.8])),f.el,.14);ef('ball',M.trs(...s,0,0,0,.3+.04*Math.sin(G.t*44)),f.el,.7);if(Math.random()<.35)G.bolts.push({a:s,b:V.add(m,rdir(.5)),w:.035,c:f.el,t:0,l:.09})}
 const k=.62+.08*Math.sin(G.t*38)+C.t*.06;ef('ball',M.trs(...m,0,G.t*4,0,k),C.p>0?a.el:b.el,.75);ef('ball',M.trs(...m,0,0,0,k*1.5),C.p>0?b.el:a.el,.16)}
// ---------- awakening cut-in ----------
function startCut(f){G.cut={f,t:0};G.f.forEach(q=>{q.hs=0});f.seq=[[0,'seal',30],[.35,'power',26]];f.st='cine';f.t=0;f.did=false;f.mv=null;f.kf=null;f.v=[0,0,0];$('#app').classList.add('cine');banner(bare(tx('aw')),f,f.d.nm,1);SFX.ult();G.flash=[1,1,1,.8]}
function cutStep(dt){const C=G.cut,f=C.f;C.t+=dt;G.cbg=f.el;G.cbf=f;f.face=C.t>.4?2:0;f.glow=1;f.t+=dt;f.anim(dt,dt);const h=V.add(f.p,[0,1.6*f.sc,0]),w=f.fwd(),s=[w[2],0,-w[0]],k=C.t/1.05;CAM.e=V.add(V.add(h,V.mul(w,lerp(1.7,1,k))),V.add(V.mul(s,lerp(-.5,.12,k)),[0,-.1,0]));CAM.t=V.add(h,[0,-.02,0]);CAM.fov=40;CAM.roll=lerp(-.14,.03,k);CAM.sy=CAM.sx=0;
 if(C.t>1.05){G.cut=null;G.cbg=null;f.glow=0;$('#app').classList.remove('cine');CAM.cut=1;CAM.roll=0;f.set('idle');G.inv=.12;G.invC=f.el;f.awaken2()}}
Fi.prototype.awaken2=function(){this.aw=18;this.usedAw=!G.train;this.inv=.5;G.flash=[...this.el,.7];G.shake=.4;G.rad=.2;G.lines=1;G.ts=.3;G.tsT=.35;crater(this.p,1.1);burst(this.chest(),70,()=>({t:T.spark,v:rdir(13),s:.22,st:.2,l:.7,c:this.el,dr:2}));if(this.dist()<3.6)this.strike(this.foe,{dm:30,ty:'blow',un:1,pr:1,el:this.el});G.ev('awaken',this)};
// ---------- sky bolts ----------
function sky(p,c,w=.17){const t=[p[0]+rnd(-2,2),15,p[2]+rnd(-2,2)];for(let i=0;i<2;i++)G.bolts.push({a:t,b:[p[0],.05,p[2]],w:w*(1-i*.4),c,t:0,l:.26+i*.08});G.flk=.75;pt([p[0],.06,p[2]],{t:T.gring,s:.5,g:13,l:.35,c});pt([p[0],.5,p[2]],{t:T.glow,s:2.2,g:-5,l:.28,c});burst([p[0],.2,p[2]],22,()=>({t:T.spark,v:rdir(11,4),s:.14,st:.18,l:rnd(.25,.55),c,dr:2}));G.dec.push([p[0],p[2],1.5,Math.random()*9,G.t]);SFX.thunder()}
function ripple(p,a=.6){if(G.ar===3){G.rip.push([p[0],p[2],a,G.t]);if(G.rip.length>14)G.rip.shift()}}
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
