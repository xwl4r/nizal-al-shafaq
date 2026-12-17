// ---------- extra poses ----------
const both=(a,e,h=0)=>({la:a,le:e,ra:a,re:e,lh:h,rh:h});
Object.assign(PO,{
 wHookR:ps({r:[6,-50,0],s:[4,-30,0],n:[0,68,0],la:[-60,0,16],le:-84,ra:[-80,40,0],re:-30,ll:[-40,10,8],lk:50,rl:[24,0,10],rk:34}),
 hookR:ps({r:[16,56,-8],s:[10,44,0],n:[-8,-84,0],la:[16,0,34],le:-96,ra:[-88,78,0],re:-12,ll:[24,0,10],lk:18,rl:[-52,-30,8],rk:56}),
 wBackR:ps({r:[4,56,0],s:[6,34,0],n:[0,-70,0],la:[-30,0,20],le:-90,ra:[-82,-30,0],re:-112,ll:[-10,0,8],lk:40,rl:[-30,0,8],rk:44}),
 backR:ps({r:[8,-26,8],s:[4,-20,0],n:[-4,44,0],la:[10,0,56],le:-40,ra:[-90,-52,0],re:-2,ll:[-50,20,8],lk:52,rl:[26,0,10],rk:18}),
 kneeR:ps({r:[-14,14,0],s:[18,10,0],n:[-4,-24,0],la:[-30,0,16],le:-76,ra:[-34,0,16],re:-70,ll:[12,0,4],lk:8,lf:34,rl:[-114,8,-4],rk:130,rf:34}),
 wSweepR:ps({r:[24,-60,0],s:[30,-20,0],n:[-30,78,0],la:[-20,0,40],le:-30,ra:[-10,0,50],re:-30,ll:[-95,20,14],lk:128,rl:[-60,10,30],rk:110}),
 sweepR:ps({r:[30,70,0],s:[26,-10,0],n:[-34,-56,0],la:[-30,0,44],le:-10,ra:[40,0,64],re:-20,ll:[-104,-40,16],lk:132,rl:[-97,58,8],rk:2,rf:20}),
 wAxeR:ps({r:[-18,10,0],s:[-6,0,0],n:[14,-10,0],la:[10,0,64],le:-40,ra:[20,0,64],re:-40,ll:[10,0,4],lk:8,lf:26,rl:[-152,0,0],rk:6}),
 axeR:ps({r:[26,0,0],s:[32,0,0],n:[-44,0,0],la:[44,0,54],le:-16,ra:[52,0,54],re:-16,ll:[-34,0,8],lk:58,rl:[-88,0,0],rk:4,rf:20}),
 flipK:ps({r:[-112,0,0],s:[-16,0,0],n:[-24,0,0],...both([-156,0,24],-8),ll:[-6,0,8],lk:66,rl:[-62,0,4],rk:2,rf:34}),
 hsK:ps({r:[166,0,0],s:[-18,0,0],n:[-34,0,0],...both([-176,0,16],0),ll:[-24,0,10],lk:58,rl:[50,0,8],rk:2,rf:36}),
 heli:ps({r:[180,0,0],s:[0,0,0],n:[-44,0,0],...both([-178,0,18],0),ll:[6,0,80],lk:8,lf:34,rl:[-6,0,80],rk:8,rf:34}),
 wButt:ps({r:[-16,0,0],s:[-28,0,0],n:[-26,0,0],...both([-74,14,14],-24),ll:[-30,0,10],lk:38,rl:[18,0,10],rk:40}),
 butt:ps({r:[26,0,0],s:[42,0,0],n:[18,0,0],...both([-40,-6,18],-70),ll:[34,0,8],lk:8,rl:[-62,0,6],rk:64}),
 tackle:ps({r:[34,62,0],s:[10,20,0],n:[0,-78,0],la:[24,0,30],le:-90,ra:[-24,10,4],re:-116,ll:[40,0,6],lk:4,rl:[-72,-50,4],rk:66}),
 wClap:ps({r:[-8,0,0],s:[-18,0,0],n:[10,0,0],...both([-88,70,0],-20),ll:[-30,0,16],lk:44,rl:[10,0,16],rk:40}),
 clap:ps({r:[22,0,0],s:[14,0,0],n:[-30,0,0],...both([-92,-14,0],-4),ll:[34,0,10],lk:12,rl:[-66,0,10],rk:68}),
 palmR:ps({r:[20,34,0],s:[12,36,0],n:[-14,-62,0],la:[58,0,40],le:-8,ra:[-94,62,0],re:-2,rh:-64,ll:[34,0,8],lk:10,rl:[-68,-26,4],rk:68}),
 wStab:ps({r:[8,-58,0],s:[2,-30,0],n:[0,82,0],la:[-84,40,0],le:-8,ra:[-30,40,20],re:-128,rh:70,ll:[-50,10,8],lk:58,rl:[18,0,10],rk:40}),
 stab:ps({r:[20,40,0],s:[12,34,0],n:[-14,-66,0],la:[56,0,36],le:-10,ra:[-92,62,0],re:-2,rh:84,ll:[36,0,8],lk:8,rl:[-70,-26,4],rk:70}),
 spinSl:ps({r:[14,50,0],s:[4,24,0],n:[0,-66,0],la:[-20,0,70],le:-24,ra:[-84,54,0],re:-2,rh:66,ll:[-16,0,16],lk:58,rl:[-46,0,18],rk:64}),
 wThru:ps({r:[34,-50,0],s:[16,-30,0],n:[-32,78,0],la:[-70,20,0],le:-60,ra:[10,20,30],re:-50,rh:60,ll:[-82,0,8],lk:88,rl:[30,0,8],rk:44}),
 thru:ps({r:[24,62,0],s:[12,40,0],n:[-14,-72,0],la:[36,0,56],le:-14,ra:[-72,-42,10],re:-2,rh:72,ll:[34,0,8],lk:12,rl:[-86,-20,6],rk:88}),
 lowSl:ps({r:[34,50,0],s:[24,30,0],n:[-40,-70,0],la:[20,0,56],le:-24,ra:[-44,26,0],re:-2,rh:52,ll:[-96,0,16],lk:120,rl:[-66,-20,20],rk:88}),
 wLowSl:ps({r:[30,-50,0],s:[20,-34,0],n:[-34,82,0],la:[-30,0,40],le:-40,ra:[-70,56,0],re:-40,rh:30,ll:[-80,10,14],lk:104,rl:[-50,0,20],rk:100}),
 hold:ps({r:[-6,0,0],s:[-12,0,0],n:[-20,0,0],...both([-164,-6,8],-8,-70),ll:[-26,0,14],lk:30,rl:[4,0,14],rk:20}),
 pound:ps({r:[40,0,0],s:[44,0,0],n:[-60,0,0],...both([-70,-12,4],-4),ll:[-84,0,18],lk:100,rl:[-30,0,18],rk:96}),
 trip:ps({r:[-44,0,18],s:[20,0,0],n:[26,0,0],...both([-64,0,62],-20),ll:[-86,0,10],lk:20,rl:[-64,0,14],rk:34}),
 hitF:ps({r:[-24,40,10],s:[-30,26,10],n:[-34,34,18],la:[-60,0,80],le:-14,ra:[10,0,74],re:-20,ll:[-50,0,8],lk:18,rl:[16,0,12],rk:24}),
 skid:ps({r:[-16,-22,0],s:[16,0,0],n:[0,22,0],la:[-34,0,54],le:-40,ra:[22,0,54],re:-40,ll:[-56,0,6],lk:26,rl:[6,0,10],rk:72}),
 land:ps({r:[28,0,0],s:[26,0,0],n:[-38,0,0],la:[16,0,44],le:-26,ra:[-34,0,30],re:-40,ll:[-92,0,16],lk:116,rl:[-70,0,16],rk:112}),
 tuck:ps({r:[30,0,0],s:[44,0,0],n:[24,0,0],...both([-74,0,14],-92),ll:[-122,0,8],lk:132,rl:[-122,0,8],rk:132}),
 dashK:ps({r:[-40,24,0],s:[10,0,0],n:[26,-20,0],la:[30,0,60],le:-30,ra:[40,0,70],re:-20,ll:[-60,0,4],lk:112,rl:[-62,0,2],rk:2,rf:30}),
});
for(const n of['wHookR','hookR','wBackR','backR','kneeR','wSweepR','sweepR','wAxeR','axeR','palmR','tackle'])PO[n.slice(0,-1)+'L']=mir(PO[n]);
PO.wElbL=mir(PO.wElb);PO.elbowL=mir(PO.elbow);PO.spinKL=mir(PO.spinK);PO.hitG=mir(PO.hitF);PO.tackleR=PO.tackle;
// ---------- move factory: w windup, s strike, then options ----------
// h hit time, hs extra hits, c cancel, d duration, r reach, dm damage, ty reaction, l limb trail, sp spin dir, hop lift, thru pass through, tp blink behind, fx finisher effect
const mk=(w,s,o={})=>{const h=(o.h||.085)*1.2+.022,m=Object.assign({h,hs:[h],c:h+.105,d:h+.4,r:1.5,dm:15,ty:'a',l:'rh'},o,{h});if(o.hs)m.hs=o.hs.map(x=>x*1.2+.022);if(o.c&&o.c<5)m.c=Math.max(m.hs.at(-1)+.1,o.c*1.2+.04);if(o.d)m.d=o.d*1.15+.05;m.k=[[0,w,o.kw||36],[Math.max(.02,h-.06),s,o.ks||58,o.sp||o.sx?{y:o.sp||0,x:o.sx||0}:0]];if(o.k3)m.k.push([o.k3[0]*1.2+.022,...o.k3.slice(1)]);return m};
const fin=(w,s,o)=>mk(w,s,Object.assign({h:.15,c:9,d:.56,r:1.8,dm:54,ty:'blow',end:1,kw:30,ks:60},o));
Object.assign(MV,{
 jR:mk('wJabR','jabR'),jL:mk('wJabL','jabL',{l:'lh',ty:'b'}),pR:mk('wJabR','palmR',{dm:18,ty:'c'}),pL:mk('wJabL','palmL',{dm:18,ty:'c',l:'lh'}),
 hR:mk('wHookR','hookR',{h:.1,dm:18}),hL:mk('wHookL','hookL',{h:.1,dm:18,ty:'b',l:'lh'}),eR:mk('wElb','elbow',{h:.1,dm:19,ty:'c',r:1.35}),eL:mk('wElbL','elbowL',{h:.1,dm:19,ty:'c',r:1.35,l:'lh'}),
 bR:mk('wBackR','backR',{h:.12,dm:20,ty:'b',sp:-1,ks:26}),bL:mk('wBackL','backL',{h:.12,dm:20,ty:'a',sp:1,ks:26,l:'lh'}),
 nR:mk('wKickR','kneeR',{h:.09,dm:18,ty:'c',r:1.3,l:'rf',hop:.1}),nL:mk('wKickL','kneeL',{h:.09,dm:18,ty:'c',r:1.3,l:'lf',hop:.1}),
 kR:mk('wKickR','kickR',{h:.1,r:1.65,dm:17,l:'rf'}),kL:mk('wKickL','kickL',{h:.1,r:1.65,dm:17,ty:'b',l:'lf'}),
 sR:mk('wSweepR','sweepR',{h:.1,r:1.6,dm:17,ty:'trip',l:'rf',c:.2}),sL:mk('wSweepL','sweepL',{h:.1,r:1.6,dm:17,ty:'trip',l:'lf',c:.2}),
 tR:mk('wKickR','spinK',{h:.13,r:1.75,dm:21,l:'rf',sp:1,ks:22,hop:.35,c:.23,d:.46}),tL:mk('wKickL','spinKL',{h:.13,r:1.75,dm:21,ty:'b',l:'lf',sp:-1,ks:22,hop:.35,c:.23,d:.46}),
 ax:mk('wAxeR','axeR',{h:.14,r:1.7,dm:22,ty:'c',l:'rf',kw:38,c:.25,d:.46}),
 hs2:mk('wSweepR','hsK',{h:.12,hs:[.12,.22],r:1.6,dm:14,l:'rf',c:.31,d:.5,kw:40,k3:[.2,'hsK',30]}),
 he:mk('hsK','heli',{h:.1,hs:[.1,.19,.28],r:1.7,dm:12,l:'rf',sp:1,ks:7,c:.36,d:.54}),
 bt:mk('wButt','butt',{h:.12,dm:24,ty:'c',r:1.25,c:.23}),tk:mk('wElb','tackleR',{h:.12,dm:24,ty:'b',r:1.4,c:.23}),
 st:mk('wSweepL','stomp',{h:.14,dm:20,ty:'trip',r:1.8,l:'lf',sh:1,c:.26,fx:'ice1'}),
 la:mk('wHookR','hookR',{h:.15,dm:24,ty:'a',sp:1,ks:17,r:1.6,c:.27,d:.5}),
 tpR:mk('wKickR','kickR',{h:.1,r:1.65,dm:18,l:'rf',tp:1}),
 // sword
 xR:mk('slR0','slR1',{r:1.95,l:'sw',dm:16}),xL:mk('slL0','slL1',{r:1.95,l:'sw',dm:16,ty:'b'}),xU:mk('slU0','slU1',{h:.1,r:1.95,l:'sw',dm:18,ty:'c'}),xD:mk('slD0','slD1',{h:.11,r:1.95,l:'sw',dm:19,ty:'c'}),
 xT:mk('wStab','stab',{h:.09,r:2.1,l:'sw',dm:17,ty:'c'}),xF:mk('wStab','stab',{h:.08,hs:[.08,.15,.22],r:2.1,l:'sw',dm:11,ty:'c',c:.3,d:.48,k3:[.12,'stab',44]}),
 xS:mk('slR0','spinSl',{h:.13,hs:[.1,.2],r:2,l:'sw',dm:15,sp:1,ks:13,hop:.2,c:.3,d:.5}),xW:mk('wLowSl','lowSl',{h:.1,r:2,l:'sw',dm:17,ty:'trip',c:.2}),
 xP:mk('wThru','thru',{h:.1,r:3,l:'sw',dm:20,ty:'b',thru:1,c:.24,d:.46,fx:'cut'}),
 // launchers
 lift:mk('wUp','upper',{h:.13,c:.2,d:.46,dm:26,ty:'launch',kw:40}),liftK:mk('wUp','flipK',{h:.13,c:.22,d:.56,dm:26,ty:'launch',l:'rf',r:1.6,hop:.75,kw:40,ks:34,k3:[.2,'land',9,{x:-1,y:0}]}),liftS:mk('slU0','slU1',{h:.13,c:.2,d:.46,r:2,dm:26,ty:'launch',l:'sw'}),
 // finishers
 eFal:fin('wThr','thrust',{l:'both',fx:'fal',el:1}),eKick:fin('wKickR','spinK',{l:'rf',sp:1,ks:24,hop:.45,h:.18,el:1}),eFalD:fin('wAxeR','axeR',{l:'rf',h:.2,hop:.5,fx:'fal',el:1,sh:1,ty:'bounce'}),
 eFire:fin('wClap','clap',{l:'both',fx:'fire',el:1}),eWheel:fin('wKickL','spinKL',{l:'lf',sp:-1,ks:20,hop:.6,h:.2,fx:'ring',el:1}),eAxe:fin('wAxeR','axeR',{l:'rf',h:.2,hop:.7,sx:1,ks:20,fx:'fire',el:1,sh:1,ty:'bounce'}),
 eIce:fin('wHam','pound',{l:'both',h:.22,fx:'ice',sh:1,el:1,ty:'bounce',dm:60}),eClap:fin('wClap','clap',{l:'both',h:.19,fx:'ice',el:1,dm:60}),
 eGrab:mk('wClap','hold',{h:.14,c:9,d:.86,r:1.5,dm:14,ty:'hold',end:1,grab:.52,kw:34,ks:30,k3:[.5,'pound',56],fx:'ice'}),
 eCut:fin('wThru','thru',{l:'sw',h:.15,r:3.2,thru:1,fx:'cut3',el:1}),eX:fin('slD0','slD1',{l:'sw',h:.17,r:2.1,hop:.4,fx:'cut3',el:1}),eSpin:fin('slR0','spinSl',{l:'sw',h:.17,hs:[.09,.17],r:2.1,sp:2,ks:12,hop:.4,fx:'cut3',el:1}),
 eBolt:fin('slD0','slD1',{l:'sw',h:.18,r:2.1,hop:.5,fx:'bolt',el:1}),eBoltD:fin('slD0','slD1',{l:'sw',h:.2,r:2.1,hop:.7,fx:'bolt',el:1,sh:1,ty:'bounce'}),eBoltS:fin('slR0','spinSl',{l:'sw',h:.17,hs:[.09,.17],r:2.1,sp:2,ks:12,hop:.4,fx:'bolt',el:1}),
 eWind:fin('wClap','clap',{l:'both',fx:'wind',el:1}),eWindD:fin('wSweepR','heli',{l:'rf',h:.2,hs:[.09,.15,.2],sp:2,ks:9,fx:'wind',el:1}),eWindS:fin('wKickL','spinKL',{l:'lf',sp:-1,ks:20,hop:.6,h:.2,fx:'wind',el:1}),
 // air
 aK:mk('wKickR','airK',{r:1.8,dm:17,ty:'air',l:'rf'}),aL:mk('wKickL','airKL',{r:1.8,dm:17,ty:'air',l:'lf'}),aT:mk('wKickR','spinK',{h:.12,r:1.8,dm:19,ty:'air',l:'rf',sp:1,ks:20,c:.22}),aH:mk('hsK','heli',{h:.1,hs:[.1,.19],r:1.8,dm:13,ty:'air',l:'rf',sp:1,ks:9,c:.28}),
 aP:mk('wHookR','hookR',{r:1.7,dm:18,ty:'air'}),aQ:mk('wHookL','hookL',{r:1.7,dm:18,ty:'air',l:'lh'}),aN:mk('wKickR','kneeR',{r:1.5,dm:18,ty:'air',l:'rf'}),
 aX:mk('slR0','slR1',{r:2,dm:17,ty:'air',l:'sw'}),aY:mk('slL0','slL1',{r:2,dm:17,ty:'air',l:'sw'}),aZ:mk('slR0','spinSl',{h:.11,hs:[.1,.19],r:2,dm:13,ty:'air',l:'sw',sp:1,ks:13,c:.28}),
 zH:fin('wHam','hammer',{h:.17,r:2,dm:50,ty:'slam',el:1}),zA:fin('wAxeR','axeR',{h:.17,r:2,dm:50,ty:'slam',l:'rf',sx:1,ks:22,el:1}),zS:fin('slD0','slD1',{h:.17,r:2.1,dm:50,ty:'slam',l:'sw',sx:1,ks:22,el:1,fx:'cut'}),
 // after a chakra dash
 dK:mk('dash','dashK',{h:.1,r:1.7,dm:24,ty:'c',l:'rf',hop:.45,c:.22,d:.44}),dT:mk('dash','tackleR',{h:.1,r:1.5,dm:28,ty:'b',c:.22}),dS:mk('wThru','stab',{h:.1,r:2.2,dm:24,ty:'c',l:'sw',c:.2}),
});
MV.eGrab.hs=[MV.eGrab.h];MV.eGrab.c=9;
// guard + attack: a short grab that shatters a guard (gb), or throws an open foe
MV.grab=mk('wThr','thrust',{h:.16,r:1.5,dm:30,ty:'blow',l:'both',gb:1,c:.6,d:.62,kw:30,ks:60});
MV.lp=mk('tuck','sweepR',{h:.24,hop:.85,hl:.29,r:1.7,dm:22,ty:'trip',l:'rf',c:.34,d:.5,kw:22});MV.lpL=mk('tuck','sweepL',{h:.24,hop:.85,hl:.29,r:1.7,dm:22,ty:'trip',l:'lf',c:.34,d:.5,kw:22});MV.lpX=mk('tuck','lowSl',{h:.24,hop:.9,hl:.29,r:2,dm:22,ty:'trip',l:'sw',c:.34,d:.5,kw:22});
// n neutral, u stick up (launcher + air string), d stick down, s stick sideways
const KIT={
 haitham:{n:['jR','jL','hR','nL','lpL','kR','bR','pL','eFal'],u:['jR','eL','lift'],d:['sR','hL','lp','nR','tR','ax','eFalD'],s:['tpR','jL','jR','kL','tR','eKick'],air:['aK','aL','aT','zA'],dash:'dK'},
 jamra:{n:['kR','kL','lpL','nR','jL','jR','tR','hs2','eFire'],u:['kL','nR','liftK'],d:['sL','sR','hs2','he','eAxe'],s:['tR','tL','bR','kL','kR','eWheel'],air:['aK','aL','aT','aH','zA'],dash:'dK'},
 ghaith:{n:['jR','hL','eR','hR','bt','bL','eIce'],u:['nR','eL','lift'],d:['st','tk','eGrab'],s:['bR','hL','tk','la','eClap'],air:['aP','aQ','aN','zH'],dash:'dT'},
 layl:{n:['xR','xL','xT','lpX','kL','xU','xS','xL','eCut'],u:['xL','xT','liftS'],d:['xW','xF','xD','xS','eX'],s:['xP','xR','xP','xL','eSpin'],air:['aX','aY','aZ','zS'],dash:'dS'},
 raad:{n:['xT','xL','xR','lpX','xU','kR','xS','xD','eBolt'],u:['xR','xT','liftS'],d:['xW','xF','xD','lpX','xS','eBoltD'],s:['xR','xS','kL','xL','xU','eBoltS'],air:['aX','aY','aZ','zS'],dash:'dS'},
 reem:{n:['hR','hL','bR','lpL','kL','bL','tR','hs2','eWind'],u:['kR','hL','liftK'],d:['sL','he','hR','lp','bL','eWindD'],s:['tL','bR','tR','hL','bL','eWindS'],air:['aP','aK','aH','zA'],dash:'dK'}};

// rapid strings: many hits inside one move
const tweak=(n,f)=>{const a=PO[n].slice();for(const k in f){const i=IX[k];if(typeof f[k]==='number')a[i]+=f[k]*D2;else f[k].forEach((x,j)=>a[i+j]+=x*D2)}return a};
Object.assign(PO,{jabRh:tweak('jabR',{ra:[-16,0,0],s:[-6,0,0]}),jabLh:tweak('jabL',{la:[-16,0,0],s:[-6,0,0]}),jabRl:tweak('jabR',{ra:[22,0,0],s:[10,0,0]}),jabLl:tweak('jabL',{la:[22,0,0],s:[10,0,0]}),
 kickRh:tweak('kickR',{rl:[-30,0,0],r:[-8,0,0]}),kickRl:tweak('kickR',{rl:[30,0,0],r:[8,0,0]}),stabH:tweak('stab',{ra:[-20,0,0],s:[-8,0,0]}),stabL:tweak('stab',{ra:[24,0,0],s:[10,0,0]}),stabB:tweak('stab',{ra:[30,-20,10],re:-96,s:[-8,-30,0]}),
 seal1:tweak('seal',{la:[-16,0,0],ra:[10,0,0],lh:40,rh:-30}),seal2:tweak('seal',{la:[12,0,0],ra:[-18,0,0],lh:-50,rh:30,n:[-6,0,0]}),seal3:tweak('seal',{la:[-22,6,0],ra:[-22,6,0],le:-14,re:-14,s:[-8,0,0]}),
 back:ps({r:[-18,-16,0],s:[14,0,0],n:[6,16,0],la:[-50,0,60],le:-30,ra:[-10,0,60],re:-40,ll:[-70,0,8],lk:60,rl:[-20,0,10],rk:80})});
const flur=(w,ps,n,dt,o)=>{dt*=1.22;const hs=[];for(let i=0;i<n;i++)hs.push(.075+i*dt);const m=mk(w,ps[0],Object.assign({r:1.6,dm:9,ty:'c',fl:1},o));m.hs=hs;m.h=hs[0];m.c=hs[n-1]+.1;m.d=hs[n-1]+.4;m.k=[[0,w,64]];hs.forEach((h,i)=>m.k.push([h-dt*.8,ps[i%ps.length],2.3/dt]));return m};
Object.assign(MV,{flJab:flur('wJabR',['jabR','jabLh','jabRl','jabL','jabRh','jabLl'],8,.056,{l:'both'}),flKick:flur('wKickR',['kickRh','kickRl','kickR'],8,.058,{l:'rf',r:1.7}),flHook:flur('wHookR',['hookR','hookL'],6,.078,{dm:11,l:'both'}),flRing:flur('wHookR',['hookR','hookL','backR','backL'],8,.062,{l:'both'}),flStab:flur('wStab',['stab','stabB','stabH','stabB','stabL','stabB'],8,.054,{l:'sw',r:2.1})});
// every route runs to 30 hits: ground string, flurry, launcher, air string, ground bounce, then the finisher
for(const[id,fl]of[['haitham','flJab'],['jamra','flKick'],['ghaith','flHook'],['layl','flStab'],['raad','flStab'],['reem','flRing']]){const K=KIT[id],A={},Z=K.air.at(-1),SP='sp_'+id;for(const q of'nuds')A[q]=K[q].slice(0,-1);K.L=K.u.at(-1);K.Z=Z;K.E={n:K.n.at(-1),u:K.n.at(-1),d:K.d.at(-1),s:K.s.at(-1)};
 MV[SP]=Object.assign({},MV[Z],{ty:'spike',end:0,el:0,fx:0,dm:22,c:MV[Z].h+.17,d:MV[Z].h+.4});const air=[...K.air.slice(0,-1),SP];K.P=A.n;K.air=air;
 K.C={n:[...A.n,fl,K.L,...air,...A.s.slice(1),fl],u:[...A.u,K.L,...air,fl,...A.n.slice(3),K.L,...air],d:[...A.d,fl,...A.n.slice(2,5),K.L,...air,...A.d],s:[...A.s,...A.n.slice(3),fl,K.L,...air,...A.s]}}
const isAir=n=>n&&(MV[n].ty==='air'||MV[n].ty==='spike'||MV[n].ty==='slam');
// joints follow each other: hips, spine, shoulder, elbow, hand
Object.assign(PO,{hunch:ps({r:[20,8,0],s:[46,8,4],n:[26,0,6],la:[-34,0,12],le:-46,ra:[-22,0,20],re:-36,ll:[-46,0,12],lk:64,rl:[-4,0,14],rk:62}),
 gut:ps({r:[26,0,0],s:[58,0,0],n:[30,0,0],la:[-84,0,16],le:-16,ra:[-78,0,22],re:-20,ll:[-52,0,12],lk:54,rl:[-20,0,14],rk:60}),
 faceA:ps({r:[-10,38,10],s:[-8,40,16],n:[10,40,24],la:[-30,0,66],le:-20,ra:[30,0,50],re:-40,ll:[-46,0,10],lk:46,rl:[14,0,14],rk:56}),
 duck:ps({r:[30,-22,-6],s:[40,-26,-12],n:[34,-20,-10],la:[-10,0,50],le:-30,ra:[-60,0,30],re:-24,ll:[-54,0,14],lk:80,rl:[-14,0,14],rk:82})});PO.faceB=mir(PO.faceA);PO.duckB=mir(PO.duck);
const LG=new Float32Array(32);[[6,9,.12],[9,12,.26],[12,15,.2],[15,16,.4],[16,19,.2],[19,20,.4],[20,23,.06],[23,24,.36],[24,25,.4],[25,28,.06],[28,29,.36],[29,30,.4],[30,32,.5]].forEach(([a,b,v])=>LG.fill(v,a,b));
Object.values(KIT).forEach((k,i)=>{k.nm={};for(const q of'nuds')Object.defineProperty(k.nm,q,{get:()=>tx('c'+i+q)})});
