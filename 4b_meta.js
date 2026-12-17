// ---------- progression: ninja rank, XP, dusk shards, palettes, missions, survival cards, tournament bracket, Eclipse phase 2, first-match tips ----------
// Everything is saved in S (localStorage 'shafaq'): xp, sd (dusk shards), wins, sk (palette per fighter), own (bought palettes 'fighter:palette'), ms (missions), hn (tips shown).
const hx=i=>'#'+CH[i].el.toString(16).padStart(6,'0');
const LOCK='<svg class="lki" viewBox="0 0 24 24" fill="none" stroke="#fff1da" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',SDI='<i class="sdi"></i>';
// ninja rank: level L needs 80+40(L-1) XP; a new title every 4 levels
const lvNeed=L=>80+40*(L-1),RM={B:1,A:1.25,S:1.5,SS:2};
function lvOf(xp){let L=1;while(xp>=lvNeed(L)){xp-=lvNeed(L);L++}return[L,xp,lvNeed(L)]}
const title=L=>tx('nr'+Math.min(5,(L-1)>>2));
function rkbUI(){const[L,x,n]=lvOf(S.xp||0),e=$('#rkb');e.querySelector('b').textContent=title(L);e.querySelector('small').textContent=tx('lv',L);e.querySelector('u').style.width=(x/n*100).toFixed(1)+'%';const m=e.querySelector('em');m.innerHTML=SDI+S.sd;m.classList.toggle('af',ROST.some(i=>SKN.some((s,k)=>s.p&&!skOwn(i,k)&&S.sd>=s.p)))}
// palettes: a = shader tint (f.alt, see PM), e = aura colour. p = price in shards, l = level needed, t = tournament win (S.un)
const SKN=[{},{a:[.5,.8,1.35,.62],e:0x7fd0ff,p:120},{a:[1.3,.35,.3,.7],e:0xff5a3c,p:200},{a:[1.4,1.05,.4,.7],e:0xffc94a,l:8},{a:[1.15,.12,.2,.86],e:0x8f55ff,t:1}];
const skOwn=(i,k)=>!k||(SKN[k].t?!!S.un:SKN[k].l?lvOf(S.xp)[0]>=SKN[k].l:S.own.includes(i+':'+k)),skOf=i=>CH[i].base!=null?0:S.sk[i]|0;
function skinOn(f,i){const k=skOf(i);if(k&&skOwn(i,k)){f.alt=SKN[k].a;f.el=hex(SKN[k].e)}}
function mirror(A,B){B.alt=A.alt===SKN[1].a?SKN[2].a:SKN[1].a}// a mirror match never shows two identical fighters
function skRow(){const i=S.me,cur=skOf(i);return`<div class="skr"><b>${tx('sk')}</b><span class="sdc">${SDI}${S.sd}</span></div><div class="sks">${SKN.map((s,k)=>{const own=skOwn(i,k),sel=own&&k===cur;
 return`<button data-sk="${k}" class="${sel?'sel':''}${own?'':' no'}" aria-pressed="${sel}"><s style="background:${k?'#'+s.e.toString(16).padStart(6,'0'):hx(i)}"></s><span>${k===4?tx('shadow'):tx('sk'+k)}</span>${own?'':`<small>${s.p?SDI+s.p:s.l?tx('lv',s.l):LOCK}</small>`}</button>`}).join('')}</div>`}
function skinTap(k){const i=S.me,s=SKN[k];if(!skOwn(i,k)){if(s.t){SFX.uiErr();say(tx('lkt'));return}if(s.l){SFX.uiErr();say(tx('lkl',s.l));return}if(S.sd<s.p){SFX.uiErr();say(tx('nosd'));return}S.sd-=s.p;S.own.push(i+':'+k);SFX.uiBuy()}else SFX.ui();S.sk[i]=k;save();pickFi();pickUI()}
// missions: [stat, goal, reward]; best:1 keeps the best single match instead of adding up
const MS=[['pa',3,40],['ct',5,40],['gb',3,40],['cb',20,50,1],['win',3,50],['rk',1,45],['ul',1,40],['cl',2,45],['fl',1,50],['sv',3,50]];
function misInit(){S.ms=(Array.isArray(S.ms)?S.ms:[]).filter(m=>Array.isArray(m)&&MS[m[0]]).slice(0,3);while(S.ms.length<3){const have=S.ms.map(m=>m[0]);S.ms.push([pick(MS.map((_,i)=>i).filter(i=>!have.includes(i))),0])}}
function misStep(st){misInit();const done=[];S.ms=S.ms.map(m=>{const[s,n,r,b]=MS[m[0]];m[1]=b?Math.max(m[1],Math.min(n,st[s])):Math.min(n,m[1]+st[s]);if(m[1]>=n){done.push(r);S.sd+=r;return null}return m}).filter(Boolean);misInit();return done}
// rewards after every match (not training): rank multiplier and longest combo
function award(me,rk,last){const p=G.f[0],rm=RM[rk]||1,b=Math.min(40,p.best),xp=Math.round((me?60:20)*rm+b*1.5),sd=Math.round((me?12:4)*rm+b/4)+(last?60:0),[L0,x0,n0]=lvOf(S.xp);
 S.xp+=xp;S.sd+=sd;if(me)S.wins++;const L1=lvOf(S.xp)[0],done=misStep({pa:p.npa||0,ct:p.nct||0,gb:p.ngb||0,cb:p.best,win:me?1:0,rk:me&&rk[0]==='S'?1:0,ul:G.ulko?1:0,cl:p.ncl||0,fl:G.flw?1:0,sv:SURV&&me?1:0});save();
 const[,x,n]=lvOf(S.xp);if(L1>L0)SFX.rank(3);return`<div class="gn"><b>${tx('gxp',xp)}</b><b>${SDI}${tx('gsd',sd)}</b></div><div class="xb"><i style="width:${L1>L0?0:(x0/n0*100).toFixed(1)}%" data-to="${(x/n*100).toFixed(1)}%"></i></div>${L1>L0?`<div class="up">${tx('lvup',L1)}${(L1-1)>>2!==(L0-1)>>2?' · '+title(L1):''}</div>`:''}${done.map(r=>`<div class="md">${tx('mdone',r)}</div>`).join('')}`}
function profUI(){const[L,x,n]=lvOf(S.xp);misInit();$('#pfx').innerHTML=`<div class="pr"><b>${title(L)}</b><span>${tx('lv',L)}</span></div><div class="xb"><i style="width:${(x/n*100).toFixed(1)}%"></i></div><p class="xn">${x} / ${n} ${tx('xpn')}</p>
 <div class="pst"><div><b>${SDI}${S.sd}</b><span>${tx('sdn')}</span></div><div><b>${S.wins}</b><span>${tx('wins','').replace(/[\s:：]+$/,'').trim()}</span></div><div><b>${S.best}</b><span>${tx('surv')}</span></div></div><h3>${tx('mis')}</h3>
 ${S.ms.map(([id,pr])=>{const[,n2,r]=MS[id];return`<div class="ms"><span>${tx('m'+id,n2)}</span><b>${pr}/${n2}</b><em>${SDI}${r}</em></div>`}).join('')}`;save()}
// survival: after each win, pick 1 of 3 upgrades. They last until the run ends.
const CARD=[['ck',1.25,'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 4v2M12 18v2M4 12h2M18 12h2"/>'],['ju',1.3,'<path d="M12 3l2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4z"/>'],['hp',.6,'<path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"/>'],['sm',1,'<path d="M5 12a7 7 0 0 1 12-5M19 12a7 7 0 0 1-12 5M17 3v4h-4M7 21v-4h4"/>'],['at',1.15,'<path d="M5 19L17 7l1-3 3-1-1 3-3 1L5 19zM7 13l4 4M4 20l1-1"/>'],
 // 5 leech: heal 5% of damage dealt, 6 assist cooldown x0.65, 7 parry +30 chakra +100 health, 8 free dash, 9 berserker +30% attack, max health x0.85
 ['ls',.05,'<path d="M12 3c3 4.500 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 3-6.500 6-11z"/><path d="M9.500 14.500A2.500 2.500 0 0 0 12 17"/>'],['qa',.65,'<circle cx="12" cy="13.500" r="7"/><path d="M12 10v3.500l2.500 2M10 2.500h4M12 2.500v4"/>'],
 ['ip',1,'<path d="M12 3l7.500 2.800V11c0 5-3.300 8.200-7.500 10-4.200-1.800-7.500-5-7.500-10V5.800z"/><path d="M12 8l1.200 2.800L16 12l-2.800 1.200L12 16l-1.200-2.800L8 12l2.800-1.200z"/>'],['pd',1,'<path d="M9 6l6 6-6 6M14 6l6 6-6 6M2.500 9h4M1.500 12h5M2.500 15h4"/>'],['bz',1.3,'<path d="M4 4l4 5h8l4-5M7 9v5c0 3 2.200 6 5 6s5-3 5-6V9M9.500 14l2.500 1.500 2.500-1.500"/>']];
function cardsUI(){const b=SURV.b,mx=CH[S.me].hp*.85**(b.bz|0),o=CARD.map((_,i)=>i).filter(i=>i===3?(b.sm||4)<7:i===2?SURV.hp<mx*.9:i===8?!b.pd:i===9?(b.bz|0)<2:true).sort(()=>Math.random()-.5).slice(0,3);$('#cdx').innerHTML=o.map(i=>`<button class="cd" data-cd="${i}"><svg viewBox="0 0 24 24" aria-hidden="true">${CARD[i][2]}</svg><b>${tx('cd'+i)}</b><span>${tx('cd'+i+'d')}</span></button>`).join('');show('cards')}
function cardPick(i){const b=SURV.b,[k,v]=CARD[i];SURV.c[i]=(SURV.c[i]|0)+1;if(k==='hp')SURV.hp+=CH[S.me].hp*v;else if(k==='sm')b.sm=(b.sm||4)+1;else if(k==='ls')b.ls=(b.ls||0)+v;else if(k==='ip'||k==='pd'||k==='bz')b[k]=(b[k]|0)+1;else b[k]=(b[k]||1)*v;if(k==='bz')b.at=(b.at||1)*v;SFX.seal();survNext()}
// survival HUD: one icon per upgrade taken, with its count
function svUI(){const e=$('#sv');e.hidden=!SURV||!Object.keys(SURV.c).length;$('#app').classList.toggle('sv',!e.hidden);if(e.hidden)return;e.innerHTML=Object.entries(SURV.c).map(([i,n])=>`<span><svg viewBox="0 0 24 24" aria-hidden="true">${CARD[i][2]}</svg>${n>1?'×'+n:''}</span>`).join('')}
// tournament bracket: three opponents, then Eclipse, then the trophy
function brkUI(){const T0=TOUR,ck='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#c8f59a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
 $('#bkx').innerHTML=T0.o.map((c,i)=>`<div class="bk${i<T0.i?' dn':i===T0.i?' cur':''}${i===3?' bs':''}" style="--el:${hx(c)}"><img src="${PICS[c]}" alt=""><span><i>${i<3?tx('bt',i+1):tx('rfin')}</i><b>${CH[c].nm}</b></span>${i<T0.i?ck:''}</div>`).join('')+
 `<div class="bk tr"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="var(--gold)" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 20h8"/></svg><span><b>${tx('champ')}</b></span></div>`}
// Eclipse (AI) gets a second phase below half health, once per round
function p2Check(){const B=G.f[1];if(G.p2||G.over||!B.ai||B.ci!==ECL||B.hp<=0||B.hp>=B.d.hp*.5)return;G.p2={ai:B.ai,bf:B.bf};B.ai=Object.assign({},B.ai,{re:B.ai.re*.7,ag:Math.min(.97,B.ai.ag*1.12),gu:Math.min(.9,B.ai.gu*1.25)});B.bf=Object.assign({},B.bf,{at:B.bf.at*1.15});B.ck=Math.max(B.ck,80);
 banner(tx('ph2'),B,tx('ph2d'),1.4);SFX.ult();G.flash=[.55,.2,1,.55];G.shake=Math.max(G.shake,.4);burstEl(B,B.chest(),1.2);pt([B.p[0],.06,B.p[2]],{t:T.gring,s:.5,g:10,l:.5,c:B.el})}
function p2Reset(){if(G.p2&&G.p2.ai){const B=G.f[1];B.ai=G.p2.ai;B.bf=G.p2.bf}G.p2=0}
// first-match tips, each shown once: parry at the first fight, jutsu at 30% chakra, awakening when it is ready
function hintStep(dt){const p=G.f[0];if(G.train||G.over||G.cine||G.cut||G.clash||G.intro>0||G.rdy>0)return;if(G.hnT>0){G.hnT-=dt;if(G.hnT<=0)$('#hint').hidden=true;return}
 const tip=(bit,a,b)=>{S.hn|=bit;save();const e=$('#hint');e.innerHTML=`<b>${bare(tx(a))}</b>${tx(b)}`;e.hidden=false;G.hnT=6};
 if(99-G.time<1.5)return;if(!(S.hn&1))tip(1,'h_pa','h_pad');else if(!(S.hn&2)&&p.ck>=30)tip(2,'ju',simple()?'sh_jud':'h_jud');else if(!(S.hn&4)&&p.canAw())tip(4,'aw','h_awd')}
setLang(S.lang);resize();setUI();goMenu();$('#load').hidden=true;requestAnimationFrame(frame);
