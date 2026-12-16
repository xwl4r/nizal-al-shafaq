const LX={g:'ar',t:{},q:['“','”']};
const tx=(k,...a)=>(LX.t[k]??k).replace(/\[([acjgst])\]/g,(_,b)=>LX.q[0]+LX.t[{a:'at',c:'ck',j:'jp',g:'gd',s:'sw',t:'th'}[b]]+LX.q[1]).replace(/\{(\d)\}/g,(_,i)=>a[i]);
const bare=s=>s.replace(/[!！¡]/g,'').trim();
function setLang(g){const W=window.LANGS;if(!W.d[g])g='ar';LX.g=g;LX.t=Object.fromEntries(W.k.map((k,i)=>[k,W.d[g][i]]));LX.q={ar:['«','»'],ru:['«','»'],fr:['« ',' »'],de:['„','“'],ja:['「','」'],ko:['‘','’']}[g]||['“','”'];
 const r=g==='ar'||g==='ur',h=document.documentElement;h.lang=g==='zh'?'zh-Hans':g;h.dir=r?'rtl':'ltr';h.style.setProperty('--dir',h.dir);h.classList.toggle('sys',['ru','hi','ja','ko','zh','ur'].includes(g));
 for(const e of document.querySelectorAll('[data-i]'))e.textContent=tx(e.dataset.i);for(const e of document.querySelectorAll('[data-ia]'))e.setAttribute('aria-label',tx(e.dataset.ia))}
const APK=location.hash==='#apk';if(APK)document.documentElement.classList.add('apk');
{let g='ar';try{g=JSON.parse(localStorage.getItem('shafaq')||'{}').lang||'ar'}catch(e){}setLang(g)}
