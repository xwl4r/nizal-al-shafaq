// ---------- skeleton ----------
const BIND=[[0,.95,0],[0,1.06,0],[0,1.46,0],[.185,1.385,0],[.185,1.12,0],[.185,.88,0],[-.185,1.385,0],[-.185,1.12,0],[-.185,.88,0],[.09,.93,0],[.09,.51,0],[.09,.09,0],[-.09,.93,0],[-.09,.51,0],[-.09,.09,0],[0,1.7,-.13],[0,1.66,-.33],[0,1.5,-.46]];
const PAR=[-1,0,1,1,3,4,1,6,7,0,9,10,0,12,13,2,15,16];
// ---------- fighters ----------
const CH=[
 {id:'haitham',el:0xffb52e,sc:1,wd:1,hp:1470,sp:10.2,pw:1.13,skin:0xe0a673,eye:'#8a4b12',brow:'#2b1a14',scarf:[[0,.05,-.07,2],7,.13,.11,0x138a86],chain:['jabR','jabL','kickR','elbow','thrust']},
 {id:'jamra',el:0xff5a1c,sc:.96,wd:.88,hp:1360,sp:11.2,pw:1,skin:0xf7cfae,eye:'#c42d12',brow:'#7a1410',scarf:[[0,.07,-.1,0],6,.12,.075,0xffb02e],chain:['jabL','kickR','kickL','spin','thrust']},
 {id:'ghaith',el:0x62d8ff,sc:1.1,wd:1.2,hp:1510,sp:9.2,pw:.98,skin:0x9a6242,eye:'#1a7fb0',brow:'#e8eef2',scarf:null,chain:['jabR','elbow','jabL','hammer','thrust']},
 {id:'layl',el:0xb46cff,sc:1,wd:.95,hp:1410,sp:10.6,pw:1.06,skin:0xe9d2c4,eye:'#8d3be0',brow:'#c9c6d6',scarf:[[0,.36,-.11,1],7,.145,.25,0x3b2260],chain:['slashR','slashL','jabL','spin','slashUp'],sword:1},
 {id:'raad',el:0xff4f9a,sc:1.04,wd:1,hp:1460,sp:10,pw:1.02,skin:0xc98e63,eye:'#c81d62',brow:'#15131c',scarf:[[0,.07,-.11,0],8,.13,.08,0xff4f9a],chain:[],sword:1},
 {id:'reem',el:0x4dffb0,sc:.95,wd:.88,hp:1430,sp:11.4,pw:1.09,skin:0xf0c9a4,eye:'#0f8f66',brow:'#1c2f2d',scarf:[[0,.32,-.11,1],9,.12,.055,0xeafff4],chain:[]}
];
CH.forEach((c,i)=>{for(const[k,s]of[['nm','n'],['ti','t'],['ju','j'],['ul','u'],['ds','d']])Object.defineProperty(c,k,{enumerable:true,get:()=>tx('f'+i+s)})});
// face texture: 3 cells (normal, hurt, shout)
function faceTex(d){const c=document.createElement('canvas');c.width=1024;c.height=256;const g=c.getContext('2d');
 for(let k=0;k<4;k++){g.save();g.translate(k*256,0);g.lineCap='round';g.lineJoin='round';
  const mask=d.id==='layl';
  for(const s of[-1,1]){g.save();g.translate(128+s*47,134);g.scale(s,1);
   if(k===3){g.strokeStyle='#1d0f10';g.lineWidth=6.5;g.beginPath();g.moveTo(-24,0);g.quadraticCurveTo(0,12,27,-2);g.stroke()}
   else if(k===1){g.strokeStyle='#22130f';g.lineWidth=7;g.beginPath();g.moveTo(-18,-8);g.lineTo(14,2);g.lineTo(-18,12);g.stroke()}
   else{const h=k===2?21:d.id==='jamra'||d.id==='reem'?20:16;
    g.beginPath();g.moveTo(-23,4);g.quadraticCurveTo(-12,-h-4,10,-h);g.quadraticCurveTo(25,-h+6,25,0);g.quadraticCurveTo(14,h*.78,-4,h*.74);g.quadraticCurveTo(-18,h*.6,-23,4);g.closePath();g.fillStyle='#fffdf8';g.fill();g.save();g.clip();
    g.fillStyle=d.eye;g.beginPath();g.ellipse(-1,-1,k===2?9:12,k===2?12:h*.98,0,0,TAU);g.fill();g.fillStyle='rgba(20,5,10,.75)';g.beginPath();g.ellipse(-1,-2,5,8,0,0,TAU);g.fill();g.fillStyle='rgba(20,8,12,.35)';g.fillRect(-30,-h-6,60,h*.75);g.fillStyle='#fff';g.beginPath();g.arc(s*4-1,-7,4,0,TAU);g.fill();g.restore();
    g.strokeStyle='#1d0f10';g.lineWidth=6.5;g.beginPath();g.moveTo(-24,3);g.quadraticCurveTo(-12,-h-6,10,-h-1);g.quadraticCurveTo(25,-h+5,29,-5);g.stroke();
    if(d.id==='jamra'||d.id==='reem'){g.beginPath();g.moveTo(25,-8);g.lineTo(35,-14);g.stroke()}
    g.lineWidth=2.5;g.beginPath();g.moveTo(-8,h*.74+1);g.lineTo(16,h*.6);g.stroke()}
   g.strokeStyle=d.brow;g.lineWidth=d.id==='ghaith'?12:7.5;g.beginPath();const b=k===1?[4,-8]:k===2?[10,-12]:[5,-6];g.moveTo(-22,-27+b[0]);g.quadraticCurveTo(0,-36,26,-33+b[1]*.3);g.stroke();g.restore()}
  if(!mask){g.strokeStyle='rgba(120,50,30,.75)';g.lineWidth=3.5;g.beginPath();g.moveTo(130,160);g.lineTo(124,170);g.stroke();
   if(k===2||k===1){g.fillStyle='#6d1418';g.strokeStyle='#2a0d0c';g.lineWidth=4;g.beginPath();g.ellipse(128,198,k===2?17:12,k===2?13:8,0,0,TAU);g.fill();g.stroke();if(k===2){g.fillStyle='#fff';g.fillRect(117,187,22,5)}}
   else{g.strokeStyle='#5a241c';g.lineWidth=4.5;g.beginPath();g.moveTo(113,196);g.quadraticCurveTo(128,d.id==='ghaith'?194:201,143,193);g.stroke()}
   if(d.id==='haitham'){g.strokeStyle='rgba(150,60,40,.8)';g.lineWidth=4;g.beginPath();g.moveTo(186,160);g.lineTo(206,184);g.stroke()}
   if(d.id==='raad'){g.strokeStyle='#ff4f9a';g.lineWidth=5;g.lineJoin='miter';g.beginPath();g.moveTo(70,158);g.lineTo(60,172);g.lineTo(69,172);g.lineTo(58,190);g.stroke()}
   if(d.id==='reem'){g.fillStyle='#2fae84';g.beginPath();g.moveTo(128,78);g.lineTo(135,92);g.lineTo(128,106);g.lineTo(121,92);g.fill()}
   if(d.id==='jamra'){g.fillStyle='#e8401c';for(const s of[-1,1]){g.beginPath();g.moveTo(128+s*62,165);g.lineTo(128+s*70,183);g.lineTo(128+s*55,180);g.fill()}}}
  g.restore()}
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
// rest skeleton per fighter. Bodies are sculpted with arms and legs slightly open, so every bone has an inverse bind matrix.
const ATH=46*D2,APH=8*D2;
const b64=(s,T)=>{const r=atob(s),n=r.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=r.charCodeAt(i);return new T(u.buffer)};
function rig(d){const R=BODIES[d.id],sx=R.sx,k=R.hk,h=p=>[p[0]*k,1.46+(p[1]-1.46)*k,p[2]*k],B=BIND.map(p=>p.slice());for(const s of[1,-1]){const o=s>0?3:6,q=s>0?9:12;B[o]=[s*sx,1.392,0];B[o+1]=[s*sx,1.124,0];B[o+2]=[s*sx,.879,0];B[q]=[s*.092,.93,0];B[q+1]=[s*.092,.51,0];B[q+2]=[s*.092,.09,0]}for(const i of[15,16,17])B[i]=h(BIND[i]);
 if(R.J)for(let i=0;i<NB;i++)B[i]=R.J[i].slice();// real models carry their own joints
 if(d.id==='jamra'&&R.real&&R.ha){const T=jTail(R);B[15]=T;B[16]=[T[0],T[1]-.05,T[2]-.09];B[17]=[T[0],T[1]-.28,T[2]-.13]}// ponytail bones follow the tail
 const W=[],IB=new Float32Array(NB*16);for(let i=0;i<NB;i++){const p=PAR[i]<0?[0,0,0]:B[PAR[i]],t=M.trs(B[i][0]-p[0],B[i][1]-p[1],B[i][2]-p[2],0,0,i===3?ATH:i===6?-ATH:i===9?APH:i===12?-APH:0,1);W[i]=PAR[i]<0?t:M.mul(W[PAR[i]],t);const w=W[i],o=i*16;for(let r=0;r<3;r++)for(let c=0;c<3;c++)IB[o+c*4+r]=w[r*4+c];for(let r=0;r<3;r++)IB[o+12+r]=-(w[r*4]*w[12]+w[r*4+1]*w[13]+w[r*4+2]*w[14]);IB[o+15]=1}
 d.B=B;d.IB=IB;d.BW=W;return R}
function buildFighter(d){const R=rig(d),m=new MB(1.6),w=d.wd,S=d.skin;
 {const p=b64(R.p,Int16Array),n=b64(R.n,Int8Array),c=b64(R.c,Uint8Array),b=b64(R.b,Uint8Array),f=b64(R.f,Uint16Array),uv=R.real&&b64(R.u,Uint16Array);for(let i=0;i<R.nv;i++){const j=i*3,q=i*4;m.v.push(p[j]/12000,p[j+1]/12000,p[j+2]/12000,n[j]/127,n[j+1]/127,n[j+2]/127,c[j]/255,c[j+1]/255,c[j+2]/255,b[q],b[q+1],b[q+2]/255,...(uv?[(b[q+3]?4:2)+uv[i*2]/65535,uv[i*2+1]/65535]:[-1,b[q+3]/255]))}for(let i=0;i<f.length;i++)m.i.push(f[i]);m.n=R.nv}
 // X: places parts drawn around the old straight skeleton onto the new one
 const on=(i,dx=0,dy=0,dz=0,s=1)=>{m.X=M.mul(d.BW[i],M.mul(M.trs(dx,dy,dz,0,0,0,s),M.trs(-BIND[i][0],-BIND[i][1],-BIND[i][2])));m.wf=null;m.b=[i,0,1]},HX=M.mul(M.trs(0,1.46,0,0,0,0,R.hk),M.trs(0,-1.46,0)),sx=R.sx-.185;
 const jb=(y,j,e)=>clamp((y-(j-e))/(2*e),0,1),torW=p=>[1,0,jb(p[1],1.05,.09)];
 const skirt=(L,sp,r0,r1,col,edge,z=.9,h=1.0)=>{m.X=null;m.wf=p=>{const k=clamp((1.0-p[1])*1.2,0,.8);return[p[0]>0?9:12,0,k*clamp(Math.abs(p[0])*9,.3,1)]};m.sheet(30,16,(u,v)=>{const a=(u-.5)*sp-Math.PI/2,y=lerp(h,L,v),fo=.014*v*Math.sin(u*31+v*2),r=lerp(r0,r1,Math.pow(v,.8))+fo;return[Math.cos(a)*r*(1.05+.12*v),y+(Math.abs(u-.5)*2)**3*.07*v,Math.sin(a)*r*z-.012*v]},.006,p=>p[1]<L+.03?edge:col)};
 if(d.id==='haitham'&&!R.real)skirt(.66,3.3,.172,.25,0xf1e6cd,0x138a86,.98);
 if(d.id==='layl'&&!R.real)skirt(.5,3.5,.15,.25,0x2a2036,0x7a5bb0);
 if(d.id==='ghaith'&&!R.real)skirt(.7,2.9,.182,.25,0x1d3358,0xeef3f6);
 if(d.id==='reem'&&!R.real)skirt(.72,5.5,.142,.225,0xeef1ea,0x2fae84);
 if(d.id==='haitham'&&!R.real){m.X=null;m.wf=torW;m.tube([[0,1.395,-.012],[0,1.45,-.008],[0,1.495,0]],[[.128,.108],[.108,.1],[.076,.076]],16,0x138a86);m.tube([[-.03,1.43,.075],[-.045,1.36,.125],[-.055,1.26,.13]],[.038,.042,.012],8,0x0f726f)}
 if(d.id==='layl'&&!R.real){m.X=null;m.wf=torW;m.tube([[0,1.375,-.015],[0,1.44,-.012],[0,1.5,-.006]],[[.178,.128],[.135,.115],[.088,.088]],16,0x3b2260)}
 if(d.id==='raad'){m.X=null;m.wf=torW;for(let i=0;i<17;i++){const a=(i-8)*.39,f=Math.cos(a);m.ell([Math.sin(a)*.122,1.432-Math.max(0,f)*.085,f>0?.035+f*.092:-.01+f*.075],[.0225,.0225,.0225],i%4?0xd8a640:0x8c1f4c,{seg:8,rings:6})}}
 if(d.id==='ghaith')for(const s of[1,-1]){const x=s*.185;on(s>0?4:7);m.tube([[x,1.1,0],[x,1.04,0],[x,.95,0],[x,.87,0]],[.066,.092,.098,.07],8,0x7fd6f5,{flat:true});for(let i=0;i<4;i++)m.spike([x+s*.06,1.08-i*.055,-.03+i*.015],[x+s*(.19-i*.014),1.17-i*.065,-.06],[0,0,0],.034,0xc9f3ff,5,1);on(s>0?5:8);m.ell([x,.815,.004],[.074,.078,.08],0x9be4fb,{seg:8,rings:6,flat:true})}
 // head
 const HR=R.hs?hmap(R.hs,1):HX;m.X=HR;m.wf=null;m.b=[2,0,1];if(!R.real){const hy=[1.478,1.492,1.515,1.55,1.6,1.655,1.71,1.755,1.785],hr=[.028,.052,.08,.104,.125,.132,.12,.085,.03],hz=[.034,.028,.02,.013,.008,.002,-.004,-.006,-.006];
 m.uvf=p=>[.5+Math.atan2(p[0]/R.hk,p[2]/R.hk+.012)/2.86,((p[1]-1.46)/R.hk+1.46-1.47)/.28];m.tube(hy.map((y,i)=>[0,y,hz[i]]),hr.map((r,i)=>[r,r*1.03+(i<3?.008:0)]),20,S);m.uvf=null;
 for(const s of[1,-1])m.ell([s*.129,1.612,-.005],[.016,.032,.024],S,{seg:7,rings:5});}
 const cap=(c,k=1,lo=.12)=>m.ell([0,1.665,-.014],[.15*k,.146*k,.158*k],c,{seg:18,rings:12,warp:q=>(q[2]>.12&&q[1]<.42)||(q[1]<-.28&&q[2]>-.3)?.72:1});
 const H=(a,e,r0,ln,c,r=.045,dr=0,fl=.6)=>{// spike around head: azimuth a, elevation e
  const D=[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)],p=V.add([0,1.665,-.014],V.mul(D,.118)),q=V.add(p,V.add(V.mul(D,ln),[0,dr,0]));m.spike(p,q,[0,ln*.12,0],r,c,6,fl)};
 if(d.id==='haitham'){const c=0x2a1d22,c2=0x3b2a2e;if(!R.real){m.em=2;cap(c);
  for(let i=0;i<9;i++)H(Math.PI+(i-4)*.34,.3-Math.abs(i-4)*.04,0,.16+(i%2)*.05,i%2?c:c2,.056,.01);
  for(let i=0;i<7;i++){const a=Math.PI+(i-3)*.42;m.spike([Math.sin(a)*.05,1.79,Math.cos(a)*.05+.03],[Math.sin(a)*.17,1.885-Math.abs(i-3)*.028,Math.cos(a)*.17-.06],[0,.05,0],.062,i%2?c2:c,6,.6)}
  for(let i=0;i<4;i++){const x=(i-1.5)*.055;m.spike([x,1.77,.06],[x*2.1,1.93-Math.abs(x)*.4+(i%2)*.02,-.01],[0,.02,.02],.046,i%2?c:c2,6,.6)}
  for(let i=0;i<6;i++)H(Math.PI+(i-2.5)*.42,-.15,0,.1,c,.045,-.06);
  for(let i=0;i<5;i++){const x=(i-2)*.05;m.spike([x*.9,1.775,.07],[x*1.5+.02,1.672-Math.abs(i-2)*.012,.15-Math.abs(x)*.35],[0,.035,.05],.028,i%2?c2:c,6,.6)}
  for(const s of[1,-1])m.spike([s*.12,1.7,.05],[s*.135,1.585,.055],[s*.02,0,0],.026,c,5);}
  m.em=0;// falcon on shoulder
  m.X=null;m.b=[1,0,1];m.at(R.sx+.03,1.468,-.03,.25,.6,m=>{m.tube([[0,-.02,.02],[0,.05,.03],[0,.14,.01],[0,.2,.0],[0,.235,0]],[.035,.072,.068,.045,.02],9,p=>p[2]>.04?0xf3e6cf:0x8a5a34);m.ell([0,.245,.015],[.046,.044,.05],0x6b4227,{seg:9,rings:7});m.spike([0,.245,.055],[0,.222,.088],[0,.012,.01],.015,0xffc23a,5,1);for(const s of[1,-1]){m.ell([s*.034,.255,.045],[.011,.012,.01],0x160c08,{seg:6,rings:4});m.spike([s*.062,.17,0],[s*.04,-.1,-.085],[s*.05,0,-.03],.05,0x5c3820,6,.4);m.tube([[s*.025,-.02,.02],[s*.025,-.07,.03]],[.011,.009],5,0xffc23a)}m.spike([0,.02,-.04],[0,-.14,-.1],[0,0,-.02],.045,0x6b4227,6,.4)})}
 if(d.id==='jamra'){const c=0xd32a22,c2=0xee4a2c;m.em=2;if(!R.real){cap(c);
  for(let i=0;i<5;i++){const x=(i-2)*.048;m.spike([x*.8,1.79,.055],[x*1.75,1.655+Math.abs(i-2)*-.012+(i===2?.02:0),.152-Math.abs(x)*.5],[x*.3,.03,.05],.032,i%2?c2:c,6,.55)}
  for(const s of[1,-1]){m.spike([s*.125,1.71,.05],[s*.15,1.46,.07],[s*.035,0,.01],.03,c,6,.6);m.spike([s*.13,1.68,.0],[s*.15,1.53,.0],[s*.03,0,0],.034,c2,6,.6)}
  }if(R.real&&R.ha){// real model: root tucked into the hair, tie on the hair surface, tail hangs close to the head
  const T=jTail(R),A=(x,y,z)=>[T[0]+x,T[1]+y,T[2]+z];m.X=null;
  m.wf=p=>{const s=Math.max(0,T[2]-p[2])+Math.max(0,T[1]-p[1]);return s<.18?[16,15,clamp((s-.06)/.08,0,1)]:[17,16,clamp((s-.28)/.12,0,1)]};
  const tl=(ox,oy,k,cc)=>m.tube([A(0,-.02,.09),A(0,0,0),A(ox*.5,.015+oy*.3,-.045),A(ox,-.035+oy,-.085),A(ox*1.1,-.15+oy,-.115),A(ox*.9,-.31+oy,-.125),A(ox*.5,-.47+oy,-.115),A(0,-.6+oy,-.095)],[.05,.032,.046,.064,.068,.058,.036,.003].map(r=>r*k),8,cc);
  tl(0,0,1,c);tl(.045,.04,.72,c2);tl(-.05,.07,.7,c);m.ell(A(0,0,-.004),[.042,.042,.026],0xffb02e,{seg:10,rings:7});m.wf=null;m.X=HR;m.em=0}
  else{m.ell([0,1.735,-.14],[.05,.05,.04],0xffb02e,{seg:10,rings:7});
  m.wf=p=>{const z=-p[2]/R.hk;return z<.33?[16,15,clamp((z-.22)/.11,0,1)]:[17,16,clamp((z-.4)/.1,0,1)]};
  const tail=(ox,oy,k,cc)=>m.tube([[0,1.735,-.14],[ox*.5,1.77+oy*.4,-.22],[ox,1.72+oy,-.33],[ox*1.2,1.56+oy,-.43],[ox*.9,1.36+oy,-.5],[ox*.5,1.14+oy,-.52],[0,.98+oy,-.5]],[.03,.062,.082,.085,.07,.04,.003].map(r=>r*k),8,cc);
  tail(0,0,1,c);tail(.05,.06,.72,c2);tail(-.055,.1,.7,c);m.wf=null;m.em=0}}
 if(d.id==='ghaith'){const c=0xe2e9ee,c2=0xc9d6df;m.em=2;if(!R.real){cap(c,.99);
  for(let i=0;i<7;i++){const x=(i-3)*.032;m.spike([x,1.79-Math.abs(x)*.25,.075],[x*1.5,1.845-Math.abs(x)*.5,-.09],[0,.055,0],.034,i%2?c:c2,6,.7)}for(let i=0;i<9;i++)H(Math.PI+(i-4)*.4,.25,0,.07,i%2?c:c2,.05,-.02);}
  for(let i=0;i<9;i++){const a=(i-4)*.34;m.spike([Math.sin(a)*.1,1.535+Math.abs(i-4)*.016,Math.cos(a)*.1],[Math.sin(a)*.1,1.44+Math.abs(i-4)*.026,Math.cos(a)*.135],[0,0,.02],.034,i%2?c:c2,6,.7)}m.em=0}
 if(d.id==='layl'){const c=0xcdc9dc,c2=0xe9e6f2,hd=0x3b2260;{if(R.real)m.X=hmap(R.hs,1.12);
  m.ell([0,1.66,-.03],[.178,.178,.185],hd,{seg:20,rings:14,warp:q=>(q[2]>.45&&q[1]<.62&&Math.abs(q[0])<.78)?.62:(q[1]<-.6?.8:1)});
  m.spike([0,1.74,-.13],[0,1.6,-.27],[0,.05,-.02],.1,hd,8,.9);
  for(const s of[1,-1]){m.tube([[0,1.828,.07],[s*.08,1.8,.095],[s*.135,1.73,.1],[s*.148,1.63,.095],[s*.125,1.54,.09],[s*.06,1.48,.08]],[.02,.024,.024,.024,.024,.02],7,0x7a5bb0)}
  m.X=HR;if(!R.real)for(let i=0;i<6;i++){const x=(i-2.4)*.04;m.spike([x*.8,1.785,.08],[x*1.75-.01,1.668-(i%2)*.014-Math.abs(i-2.5)*.008,.152-Math.abs(x)*.5],[0,.03,.04],.03,i%2?c2:c,6,.55)}
  m.tube([[0,1.483,.03],[0,1.5,.024],[0,1.54,.016],[0,1.578,.012]],[.05,.076,.108,.124].map(r=>[r,r*1.05]),18,0x241a30);
  }// curved blade in right hand
  on(8,.018,-.02,0);const bx=-.185*1;m.tube([[bx,.82,-.1],[bx,.82,.1]],[.015,.015],7,0x1b1524);m.ell([bx,.82,.11],[.04,.04,.014],0xe8c46a,{seg:9,rings:5});
  m.part((()=>{const P=[];for(let i=0;i<=9;i++){const t=i/9,z=.12+t*.82,y=.82+t*t*.2,wd=.042*(1-t**4)+.001;P.push([bx,y+wd,z],[bx+.008*(1-t),y,z],[bx,y-wd*.8,z],[bx-.008*(1-t),y,z])}return P})(),(()=>{const I=[];for(let i=0;i<9;i++)for(let k=0;k<4;k++){const a=i*4+k,b=i*4+(k+1)%4;I.push(a,b,a+4,b,b+4,a+4)}return I})(),p=>hex(0xeef0fb),true)}
 if(d.id==='raad'){const c=0x1a1a2c,c2=0x2a2a44,pk=0xff4f9a;if(!R.real){m.em=2;cap(c,.985);
  for(let i=0;i<9;i++)H(Math.PI+(i-4)*.36,.2,0,.07,i%2?c:c2,.045,-.04);
  for(let i=0;i<11;i++){const a=(i-5)*.33,h=i%2;m.spike([Math.sin(a)*.03,1.8,-.085],[Math.sin(a)*(.15+h*.05),1.87+Math.cos(a)*.055-h*.03,-.2-Math.cos(a)*(.06+h*.07)],[0,.075,.01],.05,i%4===1?pk:i%2?c2:c,7,.65)}
  for(let i=0;i<5;i++){const x=(i-2)*.05;m.spike([x*.8,1.785,.06],[x*1.6+.015,1.675+Math.abs(i-2)*-.008,.152-Math.abs(x)*.45],[x*.2,.035,.05],.028,i===3?pk:i%2?c2:c,6,.55)}
  m.em=0;m.tube([[0,1.79,-.06],[0,1.815,-.085]],[.05,.046],10,0xd8a640);
  }on(8,.018,-.02,0);const bx=-.185;m.tube([[bx,.82,-.86],[bx,.82,-.3],[bx,.82,.3],[bx,.82,.94]],[.017,.018,.018,.017],9,0x5b2434);for(const z of[-.86,-.74,.8,.94])m.tube([[bx,.82,z-.035],[bx,.82,z+.035]],[.028,.028],10,0xe0b04a);m.em=1;m.ell([bx,.82,.99],[.032,.032,.05],0xff8fc0,{seg:8,rings:6});m.ell([bx,.82,-.92],[.032,.032,.05],0xff8fc0,{seg:8,rings:6});m.em=0}
 if(d.id==='reem'){const c=0x14302d,c2=0x1f4741,tl=0x39c796;if(!R.real){m.em=2;cap(c);
  for(let i=0;i<13;i++){const a=Math.PI+(i-6)*.34;m.spike([Math.sin(a)*.118,1.69,Math.cos(a)*.12-.014],[Math.sin(a)*.152,1.5+Math.abs(i-6)*.004,Math.cos(a)*.15-.012],[Math.sin(a)*.03,0,Math.cos(a)*.03],.042,i%2?c:c2,6,.6)}
  for(let i=0;i<6;i++){const x=(i-2.5)*.04;m.spike([x*.85,1.79,.06],[x*1.35,1.655-(i%2)*.006,.155-Math.abs(x)*.5],[0,.03,.045],.03,i%2?c2:c,6,.55)}
  for(const s of[1,-1]){m.spike([s*.122,1.72,.045],[s*.15,1.36,.075],[s*.035,0,.015],.032,tl,7,.6);m.ell([s*.1,1.79,-.06],[.055,.052,.055],c2,{seg:10,rings:8});m.tube([[s*.085,1.765,-.05],[s*.095,1.775,-.055]],[.045,.045],10,0xd9a441)}m.em=0;
  }for(const s of[1,-1]){on(s>0?5:8,-s*.018,-.02,0);const cx=s*.185,P=[];for(let i=0;i<=22;i++){const a=i/22*TAU;P.push([cx,.82+Math.sin(a)*.17,.17-Math.cos(a)*.17])}m.tube(P,P.map(()=>[.007,.022]),6,0xdfe9ea,{ref:[1,0,0]});for(let i=0;i<4;i++){const a=i/4*TAU+.8;m.spike([cx,.82+Math.sin(a)*.17,.17-Math.cos(a)*.17],[cx,.82+Math.sin(a+.35)*.25,.17-Math.cos(a+.35)*.25],[0,0,0],.026,0x9fe8cf,4,.35)}}}
 const tex=faceTex(d),mesh=m.build();if(R.atl)tex.atl=atlTex(R.atl);
 if(R.md){const n=R.mn,v=new Float32Array(m.v.slice(R.ml*14,(R.ml+n)*14)),b=new Float32Array(n*3);for(let i=0;i<n;i++)b.set(v.subarray(i*14,i*14+3),i*3);mesh.mor={lo:R.ml,n,v,b,D:b64(R.md,Int16Array),cur:0}}
 return{mesh,tex}}
// real models: old head space (centre y 1.655, radius .132) onto the measured face: centre behind the face front by its half width; k widens it (hood over hair)
function jTail(R){const h=R.ha,y=h[1]+.5*h[4];return[h[0],y,h[2]-h[5]*Math.sqrt(.75)-.012]}// ponytail root on the back of the real hair
function hmap(b,k){const r=b[3],c=[0,b[1],b[2]+b[5]-r];return M.mul(M.trs(c[0],c[1],c[2],0,0,0,r/.132*k),M.trs(0,-1.655,0))}
// real models: face states 1-3 are baked vertex offsets, written into the face's vertex range when the state changes
function morph(m,s){const q=m.mor;if(!q||q.cur===s)return;q.cur=s;for(let i=0;i<q.n;i++)for(let k=0;k<3;k++)q.v[i*14+k]=q.b[i*3+k]+(s?q.D[((s-1)*q.n+i)*3+k]/12000:0);gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bufferSubData(gl.ARRAY_BUFFER,q.lo*56,q.v)}
// albedo atlas of a real model; decoded async, ATLW counts the ones still loading
function atlTex(src){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));const im=new Image();window.ATLW=(window.ATLW||0)+1;
 im.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);window.ATLW--};im.src=src;return t}
// ---------- effect meshes ----------
const FXM={};
{let m=new MB;m.ell([0,0,0],[1,1,1],[.22,.22,.22],{seg:26,rings:18});FXM.ball=m.build();
 m=new MB;m.tube([[0,0,0],[0,.5,0],[0,1,0]],[1,.96,1],26,[.25,.25,.25]);FXM.cyl=m.build();
 m=new MB;m.tube([[0,0,0],[0,.55,0],[0,1,0]],[.2,.16,.004],6,(p)=>V.mix(hex(0x56b9e6),hex(0xe4faff),clamp(p[1]*1.1,0,1)),{flat:true});FXM.ice=m.build();
 m=new MB;m.at(0,0,0,0,1,m=>{for(let i=0;i<4;i++)m.at(0,0,0,0,1,m=>m.part([[0,0,.05],[.075,.075,0],[0,.34,0],[-.075,.075,0],[0,0,-.05]],[0,1,2,0,2,3,4,2,1,4,3,2],0x8d97a8,true),0,i*Math.PI/2)});m.ell([0,0,0],[.06,.06,.055],0x3c4352,{seg:8,rings:5});FXM.star=m.build();
 m=new MB;m.tube([[0,0,0],[0,.5,0],[0,1.1,0]],[.2,.185,.19],10,0x8a5a38);m.tube([[.15,.6,0],[.36,.82,.02]],[.05,.04],7,0x7a4c2e);m.tube([[0,1.09,0],[0,1.105,0]],[.165,.16],10,0xe6bd85);FXM.log=m.build();
 // crescent blade wave
 m=new MB;{const P=[],I=[],N=20;for(let i=0;i<=N;i++){const a=(i/N-.5)*2.5,w=.42*Math.cos(a*1.22)**.7||0,r=1;P.push([Math.sin(a)*r,.03,Math.cos(a)*r],[Math.sin(a)*(r-w*.55),0,Math.cos(a)*(r-w*.55)-.0],[Math.sin(a)*r,-.03,Math.cos(a)*r])}for(let i=0;i<N;i++)for(let k=0;k<3;k++){const a=i*3+k,b=i*3+(k+1)%3;I.push(a,b,a+3,b,b+3,a+3)}m.part(P,I,[.5,.5,.5])}FXM.cres=m.build();
 // falcon, flying
 m=new MB;{const f1=[.12,.12,.12],f2=[.3,.3,.3],f3=[.75,.75,.75];m.tube([[0,0,-.55],[0,0,-.3],[0,.0,0],[0,.03,.3],[0,.05,.46],[0,.0,.64]],[[.02,.02],[.1,.08],[.17,.15],[.12,.12],[.09,.09],[.012,.02]],10,p=>p[2]>.2?f3:f2);
 for(const s of[1,-1]){m.tube([[s*.08,.04,.06],[s*.5,.2,.22],[s*.95,.26,.12],[s*1.35,.24,-.04]],[[.05,.16],[.045,.13],[.035,.09],[.01,.03]],7,f2,{ref:[0,1,0]});
  for(let i=0;i<9;i++){const u=i/8,x=.16+u*1.16,y=.06+Math.sin(u*2.1)*.2,z=.1+Math.sin(u*2.8)*.1-u*.1,a=lerp(.1,1.15,u*u*.5+u*.5),L=lerp(.5,.82,u);m.spike([s*x,y,z],[s*(x+Math.sin(a)*L),y-.02+u*.05,z-Math.cos(a)*L],[0,.05,0],.1,i%2?f1:f2,5,.22)}}
 for(let i=0;i<5;i++)m.spike([0,0,-.35],[(i-2)*.16,0,-1.0+Math.abs(i-2)*.05],[0,0,0],.1,i%2?f1:f2,5,.2)}FXM.falcon=m.build();
 // flame petal
 m=new MB;m.sheet(6,10,(u,v)=>{const w=Math.sin(Math.min(1,v*1.02)*3.05)**.75*.42;return[(u-.5)*2*w,v*1.9,.5*Math.sin(v*2.4)-(Math.abs(u-.5)*2)**2*-.16]},.02,p=>p[1]<.5?[.9,.9,.9]:p[1]<1.2?[.45,.45,.45]:[.1,.1,.1]);FXM.petal=m.build();
}
// ---------- arenas ----------
const AR=[
 {get nm(){return tx('ar0')},kind:0,top:0x33284a,mid:0x94505a,hor:0xe09b6c,sun:V.nrm([-.35,.16,1]),sunC:0xffe2b0,L:V.nrm([-.72,.62,.5]),sh:[.46,.38,.52],fog:0xb07c70,fd:.0135,rim:[.4,.24,.14],out:0x1a0b12},
 {get nm(){return tx('ar1')},kind:1,top:0x0c1a30,mid:0x1d3f5a,hor:0x4a7688,sun:V.nrm([.4,.42,1]),sunC:0xfff3cf,L:V.nrm([.72,.64,.45]),sh:[.36,.42,.62],fog:0x34617a,fd:.0135,rim:[.16,.26,.36],out:0x060c18},
 {get nm(){return tx('ar2')},kind:2,top:0x58789a,mid:0x93b2c8,hor:0xd3dee4,sun:V.nrm([.5,.45,.8]),sunC:0xffffff,L:V.nrm([.74,.66,.3]),sh:[.46,.56,.76],fog:0xb9ccd8,fd:.0125,rim:[.18,.2,.24],out:0x14233a,tint:[.99,1.,1.02]},
 {get nm(){return tx('ar3')},kind:3,top:0x0a0f2c,mid:0x2c2a5e,hor:0x75608f,sun:V.nrm([-.22,.3,1]),sunC:0xf6eeff,L:V.nrm([-.5,.6,.62]),sh:[.36,.37,.62],fog:0x514d80,fd:.0125,rim:[.4,.38,.62],out:0x070a1c,tint:[.99,.98,1.06]}];
let sd=7;const sr=(a=0,b=1)=>{sd=(sd*16807)%2147483647;return a+(b-a)*(sd/2147483647)};
function buildArena(a){const m=new MB;sd=77+a.kind*13;
 // mountains
 const mc=[[0x7c4b58,0x634058,0x8f5a58],[0x1f4157,0x18324a,0x2b5064],[0x9dc4df,0x86b2d4,0xb9d8ea],[0x2e2d58,0x25264c,0x3a3766]][a.kind];
 for(let i=0;i<34;i++){const t=i/34*TAU+sr(-.08,.08),far=i%2,r=far?sr(108,125):sr(74,90),h=(far?sr(22,42):sr(9,20))*(a.kind===1?.62:1),w=sr(15,25)*(far?1.35:1);const x=Math.sin(t)*r,z=Math.cos(t)*r;
  if(a.kind===1&&!far)m.tube([[x,-1,z],[x,h*.75,z],[x,h*.95,z],[x,h,z]],[w,w*.72,w*.66,w*.55],8,mc[i%3],{flat:true});
  else m.tube([[x,-2,z],[x+sr(-2,2),h*.5,z],[x+sr(-2,2),h*.72,z],[x,h,z]],[w,w*.5,w*.27,.3],7,a.kind===2?(p=>p[1]>h*.45?0xf4fbff:mc[i%3]):mc[i%3],{flat:true})}
 const rock=(x,z,s,c)=>m.at(x,0,z,sr(0,6),s,m=>m.ell([0,.25,0],[1,.8,.85],c,{seg:7,rings:5,flat:true,warp:d=>.8+.3*Math.abs(Math.sin(d[0]*9+d[2]*7+x))}));
 if(a.kind===0){
  const gate=(t,r,s)=>m.at(Math.sin(t)*r,0,Math.cos(t)*r,t,s,m=>{const c=0xc2331f,k=0x3a1a22;for(const q of[-1,1]){m.tube([[q*3.1,0,0],[q*3,3,0],[q*2.85,5.6,0]],[.3,.27,.25],10,c);m.tube([[q*3.1,0,0],[q*3.1,.55,0]],[.42,.36],10,k)}m.box([0,4.5,0],[7,.36,.34],c);m.box([0,5.1,0],[.5,.9,.3],k);
   m.sheet(12,1,(u,v)=>[(u-.5)*8.8,5.75+((u-.5)*2)**2*.5,(v-.5)*.8],.2,k);m.sheet(12,1,(u,v)=>[(u-.5)*8,5.42+((u-.5)*2)**2*.4,(v-.5)*.5],.16,c)});
  gate(0,25,1.25);gate(Math.PI,25,1.1);gate(Math.PI/2,27,1);gate(-Math.PI/2,27,1);
  for(let i=0;i<12;i++){const t=(i+.5)/12*TAU;m.at(Math.sin(t)*18.4,0,Math.cos(t)*18.4,t,1,m=>{const s=0x8d7d84;m.tube([[0,0,0],[0,.22,0]],[.42,.36],6,s,{flat:true});m.tube([[0,.2,0],[0,1.1,0]],[.15,.13],8,s);m.box([0,1.22,0],[.62,.16,.62],s);m.em=1;m.box([0,1.48,0],[.36,.38,.36],0xffd27a);m.em=0;m.tube([[0,1.66,0],[0,1.78,0],[0,2.05,0]],[.56,.4,.05],4,0x5d4c58,{flat:true,tw:Math.PI/4})})}
  const tree=(x,z,s,i)=>m.at(x,0,z,sr(0,6),s,m=>{m.tube([[0,0,0],[.12,1,.05],[-.08,2.1,0],[.18,3.1,.1]],[.3,.2,.16,.08],7,0x4a2a2c);m.tube([[0,1.8,0],[.8,2.6,.3]],[.1,.05],6,0x4a2a2c);const C=[0x9c3a2a,0xb05230,0x84302c];for(const[q,w,e,r]of[[0,3.4,0,1.15],[.95,2.9,.35,.85],[-.85,2.95,-.2,.9],[.1,3.1,-.85,.8],[0,4.1,.1,.75]])m.ell([q,w,e],[r*1.15,r*.75,r*1.1],C[(i+(q*9|0)+9)%3],{seg:10,rings:7,warp:d=>.9+.14*Math.sin(d[0]*8+i)*Math.cos(d[2]*9)})});
  for(let i=0;i<26;i++){const t=i/26*TAU+sr(-.09,.09);if([0,Math.PI/2,Math.PI,Math.PI*1.5,TAU].some(g=>Math.abs(t-g)<.2))continue;tree(Math.sin(t)*sr(24,40),Math.cos(t)*sr(24,40),sr(1.05,1.7),i)}
  m.at(0,0,52,Math.PI,1.6,m=>{for(let k=0;k<4;k++){const y=k*3.1,w=8-k*1.5;m.box([0,y+1.2,0],[w*.72,2.4,w*.62],0xead2b4);for(let q=-1;q<=1;q++){m.em=1;m.box([q*w*.2,y+1.1,w*.315],[w*.1,1.1,.08],0xffc76a);m.em=0}m.tube([[0,y+2.3,0],[0,y+2.6,0],[0,y+3.5,0]],[w*.82,w*.72,w*.35],4,0x4a2438,{flat:true,tw:Math.PI/4})}m.tube([[0,12.6,0],[0,15.5,0]],[.16,.03],6,0xffc76a)});
  for(let i=0;i<10;i++)rock(Math.sin(i*2.4)*sr(20,30),Math.cos(i*2.4)*sr(20,30),sr(.4,.9),0x7a5c62)}
 if(a.kind===1){const S=[0x8a6566,0x9b7168,0x775a66];
  for(let i=0;i<22;i++){const t=i/22*TAU+sr(-.1,.1),r=sr(23,46),h=sr(3,10),w=sr(1.4,3.2);m.at(Math.sin(t)*r,0,Math.cos(t)*r,sr(0,6),1,m=>m.tube([[0,-.2,0],[sr(-.3,.3),h*.4,0],[sr(-.4,.4),h*.62,0],[sr(-.4,.4),h*.85,0],[0,h,0]],[w,w*.72,w*.86,w*.74,w*.4],7,S[i%3],{flat:true}))}
  const arch=(t,r,s)=>m.at(Math.sin(t)*r,0,Math.cos(t)*r,t,s,m=>m.tube([0,1,2,3,4,5,6,7,8].map(i=>{const a=i/8*Math.PI;return[Math.cos(a)*5,Math.sin(a)*5.6-.4,Math.sin(i*2)*.3]}),[1.9,1.35,1.2,1.15,1.25,1.1,1.15,1.4,2.1],7,S[0],{flat:true,ref:[0,0,1]}));arch(.25,36,1.5);arch(2.6,38,1.3);arch(4.4,34,1.1);
  const palm=(x,z,s)=>m.at(x,0,z,sr(0,6),s,m=>{m.tube([[0,0,0],[.15,1.4,0],[.45,2.8,0],[.95,4.1,0]],[.24,.17,.14,.12],7,0x5a4246);for(let i=0;i<8;i++){const t=i/8*TAU;m.spike([.95,4.1,0],[.95+Math.cos(t)*1.9,3.5+(i%2)*.35,Math.sin(t)*1.9],[0,1,0],.26,i%2?0x2f6a5c:0x3a7d66,5,.3)}m.ell([.95,3.95,.12],[.2,.2,.2],0x9b5a2e,{seg:7,rings:5})});
  for(let i=0;i<9;i++){const t=i*2.1+.4,r=sr(20.5,27);palm(Math.sin(t)*r,Math.cos(t)*r,sr(.9,1.35))}
  for(let i=0;i<10;i++){const t=(i+.5)/10*TAU;m.at(Math.sin(t)*17.9,0,Math.cos(t)*17.9,t,1,m=>{m.tube([[0,0,0],[0,1.7,0]],[.07,.05],6,0x3e2c30);m.tube([[0,1.62,0],[0,1.72,0],[0,2.0,0]],[.1,.26,.3],8,0x5f4038);m.em=1;m.spike([0,1.95,0],[0,2.6,0],[.08,0,0],.22,0xffa63c,6,1);m.spike([0,1.98,0],[0,2.35,0],[0,0,0],.13,0xfff0b0,6,1);m.em=0})}
  for(let i=0;i<14;i++)rock(Math.sin(i*1.9)*sr(18.5,28),Math.cos(i*1.9)*sr(18.5,28),sr(.4,1.1),S[i%3])}
 if(a.kind===2){
  const pine=(x,z,s)=>m.at(x,0,z,sr(0,6),s,m=>{m.tube([[0,0,0],[0,1,0]],[.2,.16],6,0x5b4339);for(let k=0;k<4;k++){const y=.7+k*.85,r=1.35-k*.28;m.tube([[0,y,0],[0,y+.2,0],[0,y+1.25,0]],[r,r*.82,.04],8,p=>0x2c6670,{flat:true});m.tube([[0,y+.32,0],[0,y+.5,0],[0,y+1.32,0]],[r*.8,r*.66,.03],8,0xf7fcff,{flat:true})}});
  for(let i=0;i<34;i++){const t=i/34*TAU+sr(-.08,.08),r=sr(22,44);pine(Math.sin(t)*r,Math.cos(t)*r,sr(1,1.9))}
  for(let i=0;i<13;i++){const t=i/13*TAU+.2;m.at(Math.sin(t)*sr(18.4,20.5),-.1,Math.cos(t)*sr(18.4,20.5),sr(0,6),1,m=>{for(let k=0;k<4;k++){const q=k*1.6;m.spike([Math.cos(q)*.25,0,Math.sin(q)*.25],[Math.cos(q)*.85,sr(1.1,2.5),Math.sin(q)*.85],[0,0,0],sr(.22,.36),k%2?0x8fdcf4:0xbdeefb,5,1)}})}
  for(let i=0;i<9;i++)rock(Math.sin(i*2.3)*sr(20,28),Math.cos(i*2.3)*sr(20,28),sr(.7,1.5),0xe4f2fa)}
 if(a.kind===3)lake(m,rock);
 return m.build()}
function lake(m,rock){const S=0x6d6a86;
 for(let i=0;i<12;i++){const t=(i+.5)/12*TAU;m.at(Math.sin(t)*17.9,-.35,Math.cos(t)*17.9,t,1,m=>{m.tube([[0,0,0],[0,.5,0]],[.4,.34],6,S,{flat:true});m.tube([[0,.45,0],[0,1.25,0]],[.15,.13],8,S);m.box([0,1.36,0],[.6,.15,.6],S);m.em=1;m.box([0,1.62,0],[.35,.38,.35],0xffc98a);m.em=0;m.tube([[0,1.8,0],[0,1.92,0],[0,2.2,0]],[.55,.4,.05],4,0x3d3a58,{flat:true,tw:Math.PI/4})})}
 for(let i=0;i<46;i++){const t=sr(0,TAU),q=sr(17.2,34),x=Math.sin(t)*q,z=Math.cos(t)*q,s=sr(.35,.95);m.tube([[x,.015,z],[x,.04,z]],[s,s*.94],9,i%3?0x2c5a4a:0x3a6d52);if(i%3===0){for(let k=0;k<8;k++){const b=k/8*TAU;m.spike([x,.06,z],[x+Math.cos(b)*s*.42,.3+.06*(k%2),z+Math.sin(b)*s*.42],[0,-.04,0],.1,k%2?0xf2b4d8:0xffd6ec,5,.5)}m.em=1;m.ell([x,.14,z],[.07,.07,.07],0xffe7a0,{seg:6,rings:5});m.em=0}}
 for(let i=0;i<30;i++){const t=sr(0,TAU),q=sr(19,52),x=Math.sin(t)*q,z=Math.cos(t)*q;m.box([x,.06,z],[.55,.1,.55],0x4a3430);m.em=1;m.box([x,.36,z],[.38,.5,.38],i%4?0xffb86a:0xff8f9c,.82);m.em=0}
 const willow=(x,z,s,ry)=>m.at(x,0,z,ry,s,m=>{m.ell([0,-.2,0],[3,.9,2.6],0x3c4a4e,{seg:11,rings:7,flat:true,warp:d=>.85+.25*Math.abs(Math.sin(d[0]*7+d[2]*5+x))});m.tube([[0,.4,0],[.25,1.6,.1],[-.1,2.9,0],[.5,4.2,.2]],[.42,.28,.22,.14],8,0x2c2430);for(let i=0;i<26;i++){const b=i*2.4,q=.6+(i%5)*.36,tx=.4+Math.cos(b)*q,tz=.2+Math.sin(b)*q,h=4.5-q*.35;m.spike([.4,4.1,.15],[tx*1.35,1.2+(i%4)*.35,tz*1.35],[Math.cos(b)*.8,h*.34,Math.sin(b)*.8],.17,i%2?0x2f6a5e:0x3d8070,5,.35)}});
 for(const[t,q,s]of[[.7,27,1.25],[2.2,30,1.5],[3.9,26,1.1],[5.4,31,1.45],[1.45,36,1.6],[4.6,38,1.7]])willow(Math.sin(t)*q,Math.cos(t)*q,s,t*2);
 m.at(Math.sin(3.02)*27,0,Math.cos(3.02)*27,3.02,1.15,m=>{const P=[];for(let i=0;i<=28;i++){const b=i/28*TAU;P.push([Math.cos(b)*4.1,3.3+Math.sin(b)*4.1,0])}m.tube(P,P.map(()=>.42),8,S,{ref:[0,0,1]});m.tube(P,P.map(()=>.2).map((v,i)=>[.5,.1]),6,0xb9963f,{ref:[0,0,1]});m.box([0,.2,0],[7.5,.6,2.2],S)});
 m.at(Math.sin(.05)*55,0,Math.cos(.05)*55,Math.PI,1.5,m=>{for(let k=0;k<4;k++){const y=k*3.1,w=8-k*1.5;m.box([0,y+1.2,0],[w*.72,2.4,w*.62],0x6a6288);for(let q=-1;q<=1;q++){m.em=1;m.box([q*w*.2,y+1.1,w*.315],[w*.1,1.1,.08],0xffc76a);m.em=0}m.tube([[0,y+2.3,0],[0,y+2.6,0],[0,y+3.5,0]],[w*.82,w*.72,w*.35],4,0x2c2750,{flat:true,tw:Math.PI/4})}});
 for(let i=0;i<9;i++)rock(Math.sin(i*2.5)*sr(19,30),Math.cos(i*2.5)*sr(19,30),sr(.6,1.3),0x55546e)}
