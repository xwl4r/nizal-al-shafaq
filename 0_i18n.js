const LX={g:'en',t:{},q:['“','”']};
const tx=(k,...a)=>(LX.t[k]??k).replace(/\[([acjgstdux])\]/g,(_,b)=>LX.q[0]+LX.t[{a:'at',c:'ck',j:'jp',g:'gd',s:'sw',t:'th',d:'ds',u:'ju',x:'ul'}[b]]+LX.q[1]).replace(/\{(\d)\}/g,(_,i)=>a[i]);
const bare=s=>s.replace(/[!！¡]/g,'').trim();
function setLang(g){const W=window.LANGS;if(!W.d[g])g='en';LX.g=g;LX.t=Object.fromEntries(W.k.map((k,i)=>[k,W.d[g][i]]));LX.q={ar:['«','»'],ru:['«','»'],fr:['« ',' »'],de:['„','“'],ja:['「','」'],ko:['‘','’']}[g]||['“','”'];
 const r=g==='ar'||g==='ur',h=document.documentElement;h.lang=g==='zh'?'zh-Hans':g;h.dir=r?'rtl':'ltr';h.style.setProperty('--dir',h.dir);h.classList.toggle('sys',['ru','hi','ja','ko','zh','ur'].includes(g));
 for(const e of document.querySelectorAll('[data-i]'))e.textContent=tx(e.dataset.i);for(const e of document.querySelectorAll('[data-ia]'))e.setAttribute('aria-label',tx(e.dataset.ia))}
const APK=location.hash==='#apk';if(APK)document.documentElement.classList.add('apk');
// English on first launch; afterwards the language saved in Settings (storage key 'shafaq' kept from the first release)
{let g='en';try{g=JSON.parse(localStorage.getItem('shafaq')||'{}').lang||'en'}catch(e){}setLang(g)}
