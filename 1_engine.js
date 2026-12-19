// ---------- helpers ----------
const $=s=>document.querySelector(s),D2=Math.PI/180,TAU=Math.PI*2;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const angd=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
const V={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
 dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 len:a=>Math.hypot(a[0],a[1],a[2]),nrm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},mix:(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]};
const M={
 id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
 mul(a,b,o=new Float32Array(16)){for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
 // T * Ry * Rx * Rz * S
 trs(x,y,z,rx=0,ry=0,rz=0,s=1,o=new Float32Array(16)){const S=typeof s==='number'?[s,s,s]:s,cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz);
  o[0]=(cy*cz+sy*sx*sz)*S[0];o[1]=cx*sz*S[0];o[2]=(-sy*cz+cy*sx*sz)*S[0];o[3]=0;
  o[4]=(-cy*sz+sy*sx*cz)*S[1];o[5]=cx*cz*S[1];o[6]=(sy*sz+cy*sx*cz)*S[1];o[7]=0;
  o[8]=sy*cx*S[2];o[9]=-sx*S[2];o[10]=cy*cx*S[2];o[11]=0;o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o},
 pt:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],
 dir:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]],
 persp(f,asp,n,r,sx,sy,o=new Float32Array(16)){o.fill(0);const k=1/Math.tan(f/2);o[0]=k/asp;o[5]=k;o[8]=-sx;o[9]=-sy;o[10]=(r+n)/(n-r);o[11]=-1;o[14]=2*r*n/(n-r);return o},
 look(e,t,roll=0,v=new Float32Array(16)){const z=V.nrm(V.sub(e,t));let x=V.nrm(V.cross([Math.sin(roll),Math.cos(roll),0],z)),y=V.cross(z,x);
  v.set([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1]);return{v,x,y,z}}
};
// ---------- GL ----------
const cv=$('#gl'),gl=cv.getContext('webgl2',{antialias:false,stencil:false,depth:false,alpha:false,powerPreference:'high-performance'});
if(!gl){$('#nogl').hidden=false;throw new Error('WebGL2 unavailable')}
const HDR=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
const GLR=[];// re-creates every GPU object in place after a lost WebGL context (glRestore in 4_main.js)
function prog0(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2DShadow;\n#define HD '+(HDR?'1.4':'1.0')+'\n'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h),s);gl.attachShader(p,h)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');u[k]=gl.getUniformLocation(p,a.name)}gl.useProgram(p);for(const[k,v]of[['uN',1],['uS1',2],['uS2',3],['uRf',4],['uSc',5],['uBl',6],['uAtl',7]])if(u[k])gl.uniform1i(u[k],v);return{p,u}}
function prog(vs,fs){const o=prog0(vs,fs);GLR.push(()=>{const n=prog0(vs,fs);o.p=n.p;Object.assign(o.u,n.u)});return o}
const NB=18;
// tiling value noise, baked once (cheap on phones)
function noiseTex(){const N=256,C=64,L=new Float32Array(C*C).map(()=>Math.random()),d=new Uint8Array(N*N),s=x=>x*x*(3-2*x);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/4,v=y/4,i=u|0,j=v|0,f=s(u-i),q=s(v-j),i2=(i+1)%C,j2=(j+1)%C;d[y*N+x]=255*((L[j*C+i]*(1-f)+L[j*C+i2]*f)*(1-q)+(L[j2*C+i]*(1-f)+L[j2*C+i2]*f)*q)}
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,N,N,0,gl.RED,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.activeTexture(gl.TEXTURE0)}noiseTex();GLR.push(noiseTex);
const NOISE=`float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
uniform sampler2D uN;
float vn(vec2 p){return texture(uN,p/64.).r;}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17;}
vec3 gr(vec3 c){return c;}`;
const SHD=`uniform sampler2DShadow uS1,uS2;uniform mat4 uM1,uM2;
float shq(sampler2DShadow s,mat4 m,vec3 w,float e,float b){vec3 c=(m*vec4(w,1.)).xyz*.5+.5;if(any(lessThan(c,vec3(0.)))||any(greaterThan(c,vec3(1.))))return 1.;float k=0.;for(int i=0;i<4;i++)k+=textureLod(s,vec3(c.xy+e*vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.),c.z-b),0.);return k*.25;}
float sD(vec3 w){return shq(uS1,uM1,w,.0005,.0012);}
float sE(vec3 w){return shq(uS2,uM2,w,.0003,.0016);}`;
const PM=prog(`uniform mat4 VP;uniform mat4 B[${NB}];uniform vec3 uCam,uL;uniform float uOut,uT;uniform int uMode;
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 c;layout(location=3)in vec3 b;layout(location=4)in vec2 t;
out vec3 vN,vC,vW;out vec2 vT;out float vZ;
void main(){mat4 m=B[int(b.x)]*b.z+B[int(b.y)]*(1.-b.z);vec4 w=m*vec4(p,1.);vec3 N=normalize(mat3(m)*n);float d=distance(w.xyz,uCam);
 if(uMode==1)w.xyz+=N*uOut*(.45+.13*d);
 if(uMode==4)w.xyz+=N*uOut*(1.+.55*sin(uT*21.+w.y*9.+w.x*7.))+vec3(0.,uOut*.6*max(0.,N.y),0.);
 vN=N;vC=c;vW=w.xyz;vT=t;vZ=n.z;gl_Position=VP*w;}`,
`uniform int uMode;uniform vec3 uL,uSh,uFog,uRim,uCol,uCam;uniform float uFogD,uFlash,uAl,uT,uFace,uNear,uPaint,uMask;uniform vec4 uAlt;uniform sampler2D uTex,uAtl;
in vec3 vN,vC,vW;in vec2 vT;in float vZ;out vec4 o;${NOISE}${SHD}
void main(){if(uMode==5){o=vec4(1.);return;}
 float d=distance(vW,uCam),fg=1.-exp(-pow(d*uFogD,2.));
 if(uNear>0.&&d<uNear&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<1.)discard;
 if(uNear>0.&&d<uNear*.6)discard;
 if(uMode==1){if(vT.x>3.5||vT.x>1.5&&texture(uAtl,vec2(vT.x-2.,vT.y)).a<.5)discard;o=vec4(mix(vC*.16+uCol,uFog,fg),uMask);return;}
 if(uMode==4){o=vec4(uCol*uAl*(HD*.8),0.);return;}
 vec3 N=normalize(vN),Q=normalize(uCam-vW);
 if(uMode==2){float f=pow(1.-abs(dot(N,Q)),1.3);float s=fb(vW.xy*2.4+vec2(vW.z,-uT*5.));float k=clamp(f*1.2+s*.9-.25,0.,1.);o=vec4(mix(mix(uCol*1.25+.06,vec3(1.,.98,.92),vC.r),uCol,smoothstep(.25,.6,k))*uAl*HD*(1.-.35*smoothstep(.7,1.,k)),uAl*.55);return;}
 vec3 c=vC;if(uAlt.w>0.){float lm=dot(c,vec3(.3,.59,.11));c=mix(c,uAlt.rgb*(lm*1.5+.05),uAlt.w);}
 if(vT.x>1.5){vec4 a=texture(uAtl,vec2(vT.x-(vT.x>3.5?4.:2.),vT.y));if(a.a<.5)discard;c*=a.rgb;}
 else if(vT.x>-.5&&vZ>0.){vec4 f=texture(uTex,vec2((clamp(vT.x,.01,.99)+uFace)/4.,vT.y));c=c*(1.-f.a)+f.rgb;}
 if(vT.x<-1.5&&vT.x>-2.5){o=vec4(mix(mix(c*1.1*HD,uFog,fg*.5),vec3(1.),uFlash),uMask);return;}
 if(uPaint>0.){float fs=1./(1.+max(0.,d-14.)*.05);vec2 q1=vec2(vW.x*.8+vW.z*.75,vW.y*1.25)*fs,q2=vec2(vW.x*2.3-vW.z*2.1+vW.y*.6,vW.y*4.6+vW.x*.5)*fs;float a1=fb(q1),a2=fb(q2+a1*1.6),a3=vn(q2*3.7);
  N=normalize(N+(vec3(a1,a2,a3)-.5)*.85);float w=smoothstep(-.5,.9,dot(N,uL)+(a2-.5)*.5)*mix(.3,1.,sE(vW+N*.12))*mix(.45,1.,sD(vW));c*=.66+.5*a1+.3*(a2-.5)+.12*(a3-.5);c=mix(c,c*vec3(.74,.8,1.06),smoothstep(.48,.68,a2)*.4);
  vec3 k=mix(c*uSh*.72,c*1.1,w);k*=mix(.72,1.,smoothstep(-.1,1.2,vW.y));float rr=pow(1.-max(dot(N,Q),0.),3.);k+=uRim*rr*.5*w;o=vec4(mix(k,uFog,fg),0.);return;}
 float l=dot(N,uL);if(vT.x<-.5&&vT.x>-1.5)l-=vT.y*.62;float a=fwidth(l)*.8+.008,s=smoothstep(-a-.03,a+.03,l-.12)*smoothstep(.2,.8,sD(vW+N*.035))*mix(.25,1.,sE(vW+N*.05));
 vec3 k=mix(c*uSh,c,s);
 if(vT.x<-2.5){vec3 H=normalize(uL+Q);float h=dot(N,H)+.05*sin(atan(vW.x,vW.z)*60.)*.4;k+=c*.55*smoothstep(.86,.9,h)*s+vec3(.06)*smoothstep(.86,.9,h);}
 k*=.93+.07*smoothstep(0.,1.6,vW.y);
 float r=1.-max(dot(N,Q),0.);k+=uRim*.6*smoothstep(.66,.74,r)*(.15+.85*s);
 k=mix(k,uFog,fg);o=vec4(mix(k,vec3(1.),uFlash),uMask);}`);
const PS=prog(`out vec2 q;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;q=p;gl_Position=vec4(p,.9999,1.);}`,
`in vec2 q;out vec4 o;uniform vec3 X,Y,Z,uTop,uMid,uHor,uSun,uSunC,uCol;uniform vec4 uLens,uSky;uniform float uT,uKind,uCine,uDark,uFlip,uFlk;${NOISE}
void main(){vec3 r=normalize(X*(q.x+uLens.z)*uLens.x+Y*(q.y+uLens.w)*uLens.y-Z);r.y*=uFlip;
 if(uCine>0.){vec2 p=vec2(q.x*uLens.x/uLens.y,q.y);float a=atan(p.y,p.x),R=length(p);float n=h1(vec2(floor(a*38.),floor(uT*18.))),m=h1(vec2(floor(a*90.)+9.,floor(uT*18.)));
  vec3 c=mix(uCol*.22,uCol*.75,smoothstep(1.6,.1,R));c=mix(c,uCol*1.15+.12,step(.72,n)*smoothstep(.35,1.1,R));c=mix(c,vec3(1.35),step(.93,m)*smoothstep(.55,1.2,R));o=vec4(c,1.);return;}
 float y=r.y;vec3 c=mix(uHor,uMid,smoothstep(0.,.22,y));c=mix(c,uTop,smoothstep(.15,.75,y));
 float s=dot(r,uSun);
 if(uKind>.5&&uKind<1.5){vec3 k=normalize(uSun+vec3(.045,.03,0.));float mo=smoothstep(.9945,.995,s)*(1.-smoothstep(.9935,.9942,dot(r,k)));c=mix(c,uSunC*.9,mo);
  vec2 g=vec2(atan(r.x,r.z)*22.,r.y*26.);float st=h1(floor(g));vec2 f=fract(g)-.5;c+=step(.9,st)*smoothstep(.16,.02,length(f))*(.5+.5*sin(uT*2.+st*90.))*smoothstep(.05,.3,y);}
 else if(uKind>2.5){float m=smoothstep(.978,.9792,s);vec3 mx=normalize(cross(uSun,vec3(0.,1.,0.))),my=cross(mx,uSun);vec2 mu=vec2(dot(r,mx),dot(r,my))*16.;c=mix(c,uSunC*(.62+.4*fb(mu+4.)),m);
  vec2 g=vec2(atan(r.x,r.z)*26.,r.y*30.);float st=h1(floor(g));vec2 f=fract(g)-.5;c+=step(.88,st)*smoothstep(.15,.02,length(f))*(.5+.5*sin(uT*2.+st*90.))*smoothstep(.05,.3,y)*(1.-m);}
 c*=.86+.26*fb(vec2(atan(r.x,r.z)*5.,y*9.));
 if(y>.02){vec2 p=r.xz/(y+.22)*1.5+vec2(uT*.012,0.);p=vec2(p.x*.7,p.y*1.5);float n=fb(p*1.15)+(vn(p*9.)-.5)*.1;float k=smoothstep(.44,.6,n),e=smoothstep(.54,.72,n);vec3 cl=uKind<.5?mix(vec3(.42,.27,.36),vec3(.93,.62,.46),e):uKind>2.5?mix(vec3(.10,.11,.24),vec3(.24,.22,.42),e):uKind<1.5?mix(vec3(.1,.17,.27),vec3(.14,.23,.34),e):mix(vec3(.6,.69,.78),vec3(.9,.93,.95),e);c=mix(c,cl,k*smoothstep(.03,.2,y)*(uKind<.5?.75:.8));}
 c=mix(c,uSky.rgb*(.7+.6*fb(vec2(atan(r.x,r.z)*4.+uT*.5,y*6.-uT*.3))),uSky.a);c=mix(c,uCol*.1,uDark);c+=uFlk*vec3(.75,.7,1.)*(.35+.65*fb(r.xz*3.));o=vec4(c,0.);}`);
const PG=prog(`uniform mat4 VP;layout(location=0)in vec2 p;out vec3 w;void main(){w=vec3(p.x,0.,p.y);gl_Position=VP*vec4(w,1.);}`,
`in vec3 w;out vec4 o;uniform vec3 uCam,uFog,uCol;uniform float uFogD,uKind,uDark,uT;uniform vec4 uPool;uniform vec3 uPoolC,uSun,uSunC,uSh;uniform vec4 uDec[14];uniform sampler2D uRf;uniform vec2 uRes;uniform vec4 uRg[2];uniform vec3 uRgC[2];${NOISE}${SHD}
float star(vec2 p,float r){vec2 a=abs(p);float s1=max(a.x,a.y);vec2 q=vec2(p.x+p.y,p.x-p.y)*.7071;a=abs(q);return min(s1,max(a.x,a.y))-r;}
// fighter rings (x, z, radius, strength): the player's is dashed and turning with a soft fill, the opponent's a plain thin ring
vec3 rings(vec3 c,vec2 p){for(int i=0;i<2;i++){vec4 r=uRg[i];if(r.w<=0.)continue;vec2 d=p-r.xy;float L=length(d),e=fwidth(L)+.004,th=i==0?.05:.032,rim=smoothstep(th+e,th-e*.5,abs(L-r.z));
  if(i==0)rim*=.45+.55*step(.42,fract(atan(d.y,d.x)*1.9099+uT*.35));float fl=i==0?smoothstep(r.z,r.z*.3,L)*.16:0.;c=mix(c,uRgC[i]*1.3+.08,clamp(rim+fl,0.,1.)*r.w);}return c;}
void main(){vec2 p=w.xz;float R=length(p),d=distance(w,uCam),n=fb(p*.6);vec3 c;float e=fwidth(R)+.012;
 if(uKind>2.5){vec2 g=vec2(vn(p*.9+uT*.35)-vn(p*.9-uT*.3+9.),vn(p*1.1+vec2(4.,uT*.4))-vn(p*1.1-uT*.33+2.))+.55*vec2(vn(p*3.1+uT)-.5,vn(p*3.3-uT*.9)-.5);float crest=0.;
  for(int i=0;i<14;i++){vec4 z=uDec[i];if(z.z<=0.)continue;vec2 dd=p-z.xy;float L=length(dd),T=z.w,x=L-T*3.4,wv=sin(x*8.)*exp(-abs(x)*2.)*z.z*exp(-T*1.5);g+=dd/max(L,.06)*wv*2.2;crest+=max(0.,wv);}
  vec3 Q=normalize(uCam-w);float fr=pow(1.-max(Q.y,0.),2.5);vec2 uv=gl_FragCoord.xy/uRes+g*vec2(.03,.055)/(1.+d*.05);vec3 rf=texture(uRf,uv).rgb;
  vec3 deep=mix(vec3(.02,.06,.13),vec3(.05,.17,.26),fb(p*.2+g*.2));float shw=sD(w);c=mix(deep*(.55+.45*shw),rf,clamp(.3+fr*.65,0.,.93));vec3 N=normalize(vec3(g.x*.55,1.,g.y*.55));c+=uSunC*pow(max(dot(reflect(-Q,N),uSun),0.),150.)*.45;c+=vec3(.5,.75,.9)*crest*.55;
  if(uPool.w>0.){float q=distance(p,uPool.xy)/uPool.z;c+=uPoolC*.8*smoothstep(1.,.2,q+g.x*.4)*uPool.w;}
  c=rings(c,p);float fg=1.-exp(-pow(d*uFogD,2.));c=mix(c,uFog,fg);c=mix(c,c*(uCol*.5+.12),uDark);o=vec4(c,0.);return;}
 if(uKind<.5){float ring=floor(R/2.2),f=fract(R/2.2);float cnt=max(6.,floor(ring*7.));float a=atan(p.y,p.x)/6.28318*cnt+ring*.5;float ff=abs(fract(a)-.5),lw=.5-.035*cnt/max(R,.5)*.5;float t=h1(vec2(floor(a),ring+3.));
  c=mix(vec3(.80,.66,.58),vec3(.88,.75,.65),t);c=mix(c,vec3(.74,.58,.53),smoothstep(.5,.52,fb(p*1.7+4.))*.45);
  float ln=max(smoothstep(lw-e*.4,lw+e*.4,ff),max(smoothstep(.985-e*.4,.985,f),smoothstep(.03,.03-e*.4,f)));c=mix(c,vec3(.45,.31,.35),ln*.85);
  if(R<4.4){vec3 c0=c;c=mix(vec3(.52,.24,.21),vec3(.58,.28,.23),step(.5,fb(p*2.)));float s=star(p,2.45),s2=star(p,1.7);c=mix(c,vec3(.98,.82,.55),smoothstep(e,-e,abs(s)-.09));c=mix(c,vec3(.98,.82,.55),smoothstep(e,-e,s2));c=mix(c,vec3(.74,.25,.2),smoothstep(e,-e,R-.95));c=mix(c,vec3(.98,.82,.55),smoothstep(e,-e,abs(R-4.1)-.1));c=mix(c,c0*.95,.3+.5*smoothstep(.42,.62,fb(p*1.3+20.)));}
  float g=smoothstep(17.35-e,17.35+e,R);vec3 gr=mix(vec3(.46,.37,.27),vec3(.56,.44,.29),step(.48,n));gr=mix(gr,vec3(.38,.33,.25),step(.62,fb(p*1.1+9.)));c=mix(c,gr,g);c=mix(c,vec3(.36,.24,.28),smoothstep(e,-e,abs(R-17.35)-.14));}
 else if(uKind<1.5){float r=sin((p.x*.8+p.y*.45)*3.4+fb(p*.35)*14.);c=mix(vec3(.50,.45,.50),vec3(.60,.53,.54),smoothstep(-.1,.0,r));c=mix(c,vec3(.68,.61,.58),smoothstep(.86,.93,r));c=mix(c,vec3(.43,.40,.48),smoothstep(.56,.58,fb(p*.16+5.))*.6);
  float b=smoothstep(e,-e,abs(R-16.6)-.07)+smoothstep(e,-e,abs(R-5.)-.05)*.7;float s=star(p,3.1);b+=smoothstep(e,-e,abs(s)-.05)*.7;c=mix(c,vec3(.85,.76,.62),min(b,1.)*.75);}
 else{c=mix(vec3(.80,.88,.96),vec3(.95,.98,1.),smoothstep(.42,.46,n));float ic=smoothstep(8.3+n*2.4+e,8.3+n*2.4-e,R);vec3 i=mix(vec3(.52,.77,.9),vec3(.63,.85,.95),step(.5,fb(p*.9+2.)));float cr=abs(fb(p*.8+11.)-.5);i=mix(i,vec3(.9,.98,1.),smoothstep(.018,.008,cr));c=mix(c,i,ic);c=mix(c,vec3(.4,.6,.78),smoothstep(e,-e,abs(R-8.3-n*2.4)-.05));c=mix(c,texture(uRf,gl_FragCoord.xy/uRes+(vec2(fb(p*2.),fb(p*2.+5.))-.5)*.03).rgb,ic*.42*(1.-.5*smoothstep(.0,.6,normalize(uCam-w).y)));c=mix(c,vec3(.5,.68,.84),smoothstep(e,-e,abs(R-16.6)-.07));}
 {float b1=fb(p*.33+3.),b2=fb(vec2(p.x*1.1+p.y*.4,p.y*2.6)),b3=vn(p*7.);c*=.62+.5*b1+.34*(b2-.5)+.14*(b3-.5);c=mix(c,c*vec3(.66,.64,.74),smoothstep(.5,.72,b2)*.5);c*=.94;}
 for(int i=0;i<14;i++){vec4 z=uDec[i];if(z.z<=0.)continue;vec2 dd=p-z.xy;float L=length(dd)/z.z;if(L>1.)continue;vec2 dr=normalize(dd+1e-4);float ck=abs(vn(dr*2.6+z.w*11.+L*.9)-.5)+abs(vn(dr*7.+z.w*5.+L*2.6)-.5)*.3;float k=smoothstep(.085,.02,ck)*smoothstep(1.,.35,L);c*=mix(1.,.6,(1.-smoothstep(0.,.5,L))*.9);c=mix(c,c*.16,k);c=mix(c,c*1.5+.03,smoothstep(.05,.0,abs(ck-.115))*(1.-L)*.45);}
 {float s=min(sD(w),mix(.0,1.,sE(w)));c*=mix(uSh*.62,vec3(1.06),s);}
 if(uPool.w>0.){float q=distance(p,uPool.xy)/uPool.z;c=mix(c,c*.35+uPoolC*(.75+.35*fb(p*1.7+uT)),smoothstep(1.,.5,q+.25*(fb(p*2.)-.5))*uPool.w);}
 c=rings(c,p);float fg=1.-exp(-pow(d*uFogD,2.));c=mix(c,uFog,fg);c=mix(c,c*(uCol*.5+.12),uDark);o=vec4(c,0.);}`);
const PP=prog(`uniform mat4 VP;uniform vec3 X,Y;layout(location=0)in vec2 q;layout(location=1)in vec4 a;layout(location=2)in vec4 c;layout(location=3)in vec4 s;out vec2 u;out vec4 vc;out float ty;out float sd;
void main(){u=q;vc=c;ty=s.y;sd=s.w;float C=cos(s.x),S=sin(s.x);vec2 k=q*a.w*vec2(1.,s.z);vec2 r=vec2(k.x*C-k.y*S,k.x*S+k.y*C);vec3 w=s.y>5.5&&s.y<6.5?a.xyz+vec3(r.x,0.,r.y):a.xyz+X*r.x+Y*r.y;gl_Position=VP*vec4(w,1.);vc.a*=clamp((gl_Position.w-.6-min(a.w,2.)*.9)/1.4,0.,1.);}`,
`in vec2 u;in vec4 vc;in float ty;in float sd;out vec4 o;void main(){float r=length(u);float a;vec3 c=vc.rgb;float add=0.;int t=int(ty+.5);
 if(t==8){float g=atan(u.y,u.x),e=.5+.22*sin(g*2.+sd*6.)+.2*abs(sin(g*3.5+sd*17.))+.1*sin(g*9.+sd*31.);a=step(r,e);a*=step(.34+.2*sin(sd*40.),length(u-vec2(.5*cos(sd*50.),.5*sin(sd*50.))));c*=u.y>.05?1.:.86;}
 else if(t==9){float w=.035*(1.-abs(u.x))+.0,z=.03*(1.-abs(u.y)*1.9);a=max(step(abs(u.y),w*(1.+2.5*exp(-abs(u.x)*9.))),step(abs(u.x),z*(1.+2.*exp(-abs(u.y)*9.)))*step(abs(u.y),.52));a=max(a,step(r,.1));add=.35;}
 else if(t==0){a=pow(max(0.,1.-r),2.);add=1.;c=mix(c,vec3(1.),a*.6);}
 else if(t==1){float g=atan(u.y,u.x);a=smoothstep(.0,-.05,r-.86-.1*sin(g*5.+vc.r*9.));c*=(length(u-vec2(.16,.3))<.78)?1.:.84;}
 else if(t==2){a=max(0.,1.-abs(u.x))*max(0.,1.-abs(u.y));a=smoothstep(.0,.35,a);add=.8;c=mix(c,vec3(1.),smoothstep(.4,.8,a)*.6);}
 else if(t==3||t==6){a=smoothstep(.12,.04,abs(r-.86));add=.6;}
 else if(t==4){float g=atan(u.y,u.x),k=.28+.62*pow(abs(cos(g*4.)),9.)*(.7+.3*sin(g*3.));a=step(r,k);c=mix(c,vec3(1.),step(r,k*.66));}
 else if(t==5){a=step(abs(u.y),.45*(1.-u.x*u.x));}
 else{float k=abs(u.x)*1.9+abs(u.y);a=smoothstep(1.,.88,k);c=mix(c,vec3(1.),step(u.x,0.)*.45);}
 a*=vc.a;if(a<.004)discard;o=vec4(c*a*mix(1.,HD,add),a*(1.-add));}`);
const PD=prog(`uniform mat4 VP;layout(location=0)in vec3 p;layout(location=1)in vec4 c;out vec4 v;void main(){v=c;gl_Position=VP*vec4(p,1.);}`,`in vec4 v;out vec4 o;void main(){o=v;}`);
const FSV=`out vec2 q;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;q=p;gl_Position=vec4(p,0.,1.);}`;
const PB=prog(FSV,`in vec2 q;out vec4 o;uniform sampler2D uSc;uniform vec2 uPx;uniform int uMd;void main(){vec2 u=q*.5+.5;
 if(uMd==0){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture(uSc,u+uPx*(vec2(i&1,i>>1)-.5)*2.).rgb,vec3(4.));c*=.25;float l=max(c.r,max(c.g,c.b));c=min(c,vec3(2.2));o=vec4(c*smoothstep(1.,1.7,l),1.);return;}
 if(uMd==1){vec3 c=texture(uSc,u).rgb*4.;for(int i=0;i<4;i++)c+=texture(uSc,u+uPx*(vec2(i&1,i>>1)*2.-1.)*1.5).rgb;o=vec4(c/8.,1.);return;}
 vec3 c=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)c+=texture(uSc,u+uPx*vec2(x,y)*1.2).rgb*float((2-abs(x))*(2-abs(y)));o=vec4(c/16.,1.);}`);
const PC=prog(FSV,`in vec2 q;out vec4 o;uniform sampler2D uSc,uBl;uniform float uT,uSp,uAsp,uBlm,uGray,uInv,uVig;uniform vec4 uFl;uniform vec3 uInvC,uTint;${NOISE}
void main(){vec2 u=q*.5+.5;vec4 a0=texture(uSc,u);vec3 c=a0.rgb;float m=a0.a;
 vec3 bl=texture(uBl,u).rgb;c+=bl*uBlm;
 vec3 ov=max(c-.78,0.);c=min(c,.78)+.22*(1.-exp(-ov*2.6));
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.9);c=mix(c,c*c*(3.-2.*c),.42);c*=uTint;
 if(uGray>.01){float k=uGray*(1.-clamp(m,0.,1.)*.85);vec3 gy=vec3(smoothstep(.02,.92,l))*vec3(.94,.97,1.06);c=mix(c,gy,k);}
 if(uInv>.01){float L=dot(c,vec3(.35,.5,.15));vec3 b=mix(uInvC*.12,mix(uInvC*1.2,vec3(1.),.6),1.-smoothstep(.3,.42,L));c=mix(c,b,uInv);}
 c*=1.-uVig*smoothstep(.45,1.35,length(q*vec2(.85,.95)));
 vec2 p=vec2(q.x*uAsp,q.y)/max(1.,uAsp);float R=length(q*.75),a=atan(p.y,p.x),f=floor(uT*22.),n=h1(vec2(floor(a*34.),f)),z=h1(vec2(floor(a*71.)+5.,f+3.));
 float ln=max(step(.74,n)*smoothstep(.5+.35*z,.95,R),step(.86,z)*smoothstep(.42+.3*n,.9,R))*uSp;c=c*(1.-ln*.5)+ln*.85;c=mix(c,uFl.rgb,uFl.a);o=vec4(c,1.);}`);
const PGS=prog(`uniform mat4 VP;uniform float uT,uFogD;uniform vec3 uCam;layout(location=0)in vec2 q;layout(location=1)in vec4 i;out vec3 w;out float h,fg;
void main(){float y=q.y;w=vec3(i.x,0.,i.y);float g=sin(uT*1.6+i.x*.32+i.y*.27)*.5+sin(uT*3.3+i.x*1.3)*.18;w.x+=cos(i.w)*q.x*.03*(1.-y*.9);w.z+=sin(i.w)*q.x*.03*(1.-y*.9);w.y=y*i.z;w.x+=(g*.45+.25)*y*y*i.z;w.z+=g*.15*y*y*i.z;h=y;float d=distance(w,uCam);fg=1.-exp(-pow(d*uFogD,2.));gl_Position=VP*vec4(w,1.);}`,
`in vec3 w;in float h,fg;out vec4 o;uniform vec3 uFog,uA,uB,uSh;uniform float uDark;${NOISE}${SHD}
void main(){vec3 c=mix(uA,uB,h)*(.7+.6*fb(w.xz*.35));c*=mix(uSh*.6,vec3(1.1),sE(w+vec3(0.,.1,0.)));c=mix(c,uFog,fg);o=vec4(mix(c,c*.15,uDark),0.);}`);

// ---------- mesh builder ----------
class MB{
 constructor(Q=1){this.Q=Q;this.v=[];this.i=[];this.n=0;this.b=[0,0,1];this.wf=null;this.X=null;this.em=0;this.uvf=null}
 part(P,I,col,flat){if(this.X)P=P.map(p=>M.pt(this.X,p));
  const c0=P.reduce((a,p)=>V.add(a,p),[0,0,0]).map(x=>x/P.length);let sg=0;
  const N=P.map(()=>[0,0,0]),T=[];
  for(let k=0;k<I.length;k+=3){const a=P[I[k]],b=P[I[k+1]],c=P[I[k+2]],n=V.cross(V.sub(b,a),V.sub(c,a));T.push(n);sg+=V.dot(n,V.sub(a,c0));for(let j=0;j<3;j++){const t=N[I[k+j]];t[0]+=n[0];t[1]+=n[1];t[2]+=n[2]}}
  const f=sg<0?-1:1,fc=typeof col==='function'?col:(Array.isArray(col)?()=>col:(x=>()=>x)(hex(col)));
  const put=(p,n,ix)=>{const c=fc(p,ix),cc=typeof c==='number'?hex(c):c,w=this.wf?this.wf(p):this.b,t=this.uvf?this.uvf(p):[-1-this.em,0];this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],cc[0],cc[1],cc[2],w[0],w[1],w[2],t[0],t[1]);return this.n++};
  if(flat){for(let k=0;k<I.length;k+=3){const n=V.mul(V.nrm(T[k/3]),f),a=put(P[I[k]],n,I[k]),b=put(P[I[k+1]],n,I[k+1]),c=put(P[I[k+2]],n,I[k+2]);f>0?this.i.push(a,b,c):this.i.push(a,c,b)}}
  else{const m=P.map((p,j)=>put(p,V.mul(V.nrm(N[j]),f),j));for(let k=0;k<I.length;k+=3)f>0?this.i.push(m[I[k]],m[I[k+1]],m[I[k+2]]):this.i.push(m[I[k]],m[I[k+2]],m[I[k+1]])}
  return this}
 tube(pts,rad,seg,col,o={}){if(!o.flat&&this.Q>1)seg=Math.round(seg*this.Q);const P=[],I=[],n=pts.length;let pu=null;
  for(let i=0;i<n;i++){const t=V.nrm(V.sub(pts[Math.min(i+1,n-1)],pts[Math.max(i-1,0)]));let ref=o.ref||(Math.abs(t[2])>.75?[0,1,0]:[0,0,1]);let u=V.nrm(V.cross(ref,t));if(pu&&V.dot(u,pu)<0)u=V.mul(u,-1);pu=u;const w=V.cross(t,u),r=Array.isArray(rad[i])?rad[i]:[rad[i],rad[i]];
   for(let k=0;k<seg;k++){const a=k/seg*TAU+(o.tw||0),x=Math.cos(a)*r[0],y=Math.sin(a)*r[1];P.push([pts[i][0]+u[0]*x+w[0]*y,pts[i][1]+u[1]*x+w[1]*y,pts[i][2]+u[2]*x+w[2]*y])}}
  for(let i=0;i<n-1;i++)for(let k=0;k<seg;k++){const a=i*seg+k,b=i*seg+(k+1)%seg;I.push(a,b,a+seg,b,b+seg,a+seg)}
  const s=P.length;P.push(pts[0].slice(),pts[n-1].slice());for(let k=0;k<seg;k++){I.push(s,(k+1)%seg,k);I.push(s+1,(n-1)*seg+k,(n-1)*seg+(k+1)%seg)}
  return this.part(P,I,col,o.flat)}
 ell(c,r,col,o={}){const qq=o.flat?1:this.Q,sg=Math.round((o.seg||14)*qq),rg=Math.round((o.rings||9)*qq),P=[[c[0],c[1]+r[1],c[2]]],I=[];const wp=o.warp||(d=>1);
  for(let i=1;i<rg;i++)for(let k=0;k<sg;k++){const a=i/rg*Math.PI,b=k/sg*TAU,d=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)],w=wp(d);P.push([c[0]+d[0]*r[0]*w,c[1]+d[1]*r[1]*w,c[2]+d[2]*r[2]*w])}
  P.push([c[0],c[1]-r[1]*wp([0,-1,0]),c[2]]);const L=P.length-1;
  for(let k=0;k<sg;k++){const k2=(k+1)%sg;I.push(0,1+k2,1+k);for(let i=0;i<rg-2;i++){const a=1+i*sg+k,b=1+i*sg+k2;I.push(a,b,a+sg,b,b+sg,a+sg)}I.push(L,1+(rg-2)*sg+k,1+(rg-2)*sg+k2)}
  return this.part(P,I,col,o.flat)}
 box(c,s,col,tp=1,flat=true){const P=[];for(const y of[-1,1])for(const[x,z]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const t=y>0?tp:1;P.push([c[0]+x*s[0]/2*t,c[1]+y*s[1]/2,c[2]+z*s[2]/2*t])}
  return this.part(P,[0,1,2,0,2,3,4,6,5,4,7,6,0,5,1,0,4,5,1,6,2,1,5,6,2,7,3,2,6,7,3,4,0,3,7,4],col,flat)}
 // closed thick sheet: f(u,v)->point, normal offset th
 sheet(nu,nv,f,th,col){const P=[],I=[],g=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)g.push(f(i/nu,j/nv));const W=nu+1;
  const nr=g.map((p,k)=>{const i=k%W,j=k/W|0,a=g[j*W+Math.min(i+1,nu)],b=g[j*W+Math.max(i-1,0)],c=g[Math.min(j+1,nv)*W+i],d=g[Math.max(j-1,0)*W+i];return V.nrm(V.cross(V.sub(a,b),V.sub(c,d)))});
  g.forEach((p,k)=>P.push(V.add(p,V.mul(nr[k],th))));g.forEach((p,k)=>P.push(V.sub(p,V.mul(nr[k],th))));const S=g.length;
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*W+i;I.push(a,a+1,a+W,a+1,a+W+1,a+W,a+S,a+W+S,a+1+S,a+1+S,a+W+S,a+W+1+S)}
  const ed=(a,b)=>I.push(a,a+S,b,b,a+S,b+S);for(let i=0;i<nu;i++){ed(i,i+1);ed(nv*W+i+1,nv*W+i)}for(let j=0;j<nv;j++){ed((j+1)*W,j*W);ed(j*W+nu,(j+1)*W+nu)}
  // orientation: compare first face normal with its offset direction
  const t=V.cross(V.sub(P[I[1]],P[I[0]]),V.sub(P[I[2]],P[I[0]]));if(V.dot(t,nr[0])<0)for(let k=0;k<I.length;k+=3){const x=I[k+1];I[k+1]=I[k+2];I[k+2]=x}
  const pp=this.part;const s0=this.i.length;this.part(P,I,col);// part() may flip by centroid; undo for sheets
  const a=this.i[s0],b=this.i[s0+1],st=14,vp=k=>this.v.slice(k*st,k*st+3);const c=this.i[s0+2],fn=V.cross(V.sub(vp(b),vp(a)),V.sub(vp(c),vp(a)));let want=nr[0];if(this.X)want=M.dir(this.X,want);
  if(V.dot(fn,want)<0){for(let k=s0;k<this.i.length;k+=3){const x=this.i[k+1];this.i[k+1]=this.i[k+2];this.i[k+2]=x}for(let k=this.n-P.length;k<this.n;k++)for(let j=3;j<6;j++)this.v[k*st+j]*=-1}
  return this}
 at(x,y,z,ry,s,f,rx=0,rz=0){const o=this.X,m=M.trs(x,y,z,rx,ry,rz,s);this.X=o?M.mul(o,m):m;f(this);this.X=o;return this}
 spike(a,b,bend,r,col,seg=6,fl=.6){const m=V.add(V.mix(a,b,.5),bend),P=[],R=[];for(let i=0;i<=5;i++){const t=i/5,p=V.add(V.add(V.mul(a,(1-t)*(1-t)),V.mul(m,2*t*(1-t))),V.mul(b,t*t));P.push(p);const k=r*(1-Math.pow(t,1.7))*(.82+.5*t*(1-t)*2)+.0015;R.push([k,k*fl])}return this.tube(P,R,seg,col)}
 build(){const V=new Float32Array(this.v),I=new Uint32Array(this.i),m={c:I.length},up=()=>{const a=gl.createVertexArray();gl.bindVertexArray(a);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,V,gl.STATIC_DRAW);
  let o=0;[3,3,3,3,2].forEach((s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,56,o);o+=s*4});
  const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);gl.bindVertexArray(null);m.a=a;m.b=b;if(m.mor)m.mor.cur=0};up();GLR.push(up);return m}// keeps V and I to re-upload after a context loss
}
// ---------- particles ----------
const PMAX=2400,parts=[];const pbuf=new Float32Array(PMAX*12);
let pvao,pvb;function pInit(){pvao=gl.createVertexArray();pvb=gl.createBuffer();gl.bindVertexArray(pvao);{const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,pvb);gl.bufferData(gl.ARRAY_BUFFER,pbuf.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i+1,1)}}gl.bindVertexArray(null)}pInit();GLR.push(pInit);
const T={glow:0,smoke:1,spark:2,ring:3,star:4,leaf:5,gring:6,shard:7,paint:8,flare:9};
// o: t type, l life, s size, g grow, v vel, c color, a alpha, gr gravity, dr drag, r rot, vr rotvel, st stretch
function pt(p,o){if(parts.length>=PMAX)parts.shift();parts.push(Object.assign({p:p.slice(),v:[0,0,0],t:0,l:.5,s:.2,g:0,c:[1,1,1],a:1,gr:0,dr:0,r:rnd(TAU),vr:0,st:1,k:0,sd:Math.random()},o))}
function burst(p,n,f){for(let i=0;i<n;i++)pt(p,f(i))}
const rdir=(s,u=0)=>{const a=rnd(TAU),z=rnd(-1,1),r=Math.sqrt(1-z*z);return[Math.cos(a)*r*s,z*s+u,Math.sin(a)*r*s]};
function updParts(dt){for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.k+=dt;if(q.k>=q.l){parts.splice(i,1);continue}q.v[1]-=q.gr*dt;if(q.dr){const k=Math.exp(-q.dr*dt);q.v[0]*=k;q.v[1]*=k;q.v[2]*=k}for(let j=0;j<3;j++)q.p[j]+=q.v[j]*dt;if(q.gr>0&&q.p[1]<.04){q.p[1]=.04;q.v[1]*=-.35;q.v[0]*=.6;q.v[2]*=.6}q.r+=q.vr*dt;q.s+=q.g*dt}}
// ---------- dynamic triangles (scarves + trails) ----------
const DMAX=24000,dbuf=new Float32Array(DMAX*7);let dvao,dvb,gvao,nvao;function vInit(){dvao=gl.createVertexArray();dvb=gl.createBuffer();gl.bindVertexArray(dvao);gl.bindBuffer(gl.ARRAY_BUFFER,dvb);gl.bufferData(gl.ARRAY_BUFFER,dbuf.byteLength,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);gl.bindVertexArray(null);
gvao=gl.createVertexArray();gl.bindVertexArray(gvao);{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);const q=[];const N=10,S=160;for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=-S+i*2*S/N,z=-S+j*2*S/N,w=2*S/N;q.push(x,z,x,z+w,x+w,z,x+w,z,x,z+w,x+w,z+w)}gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(q),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gvao.n=q.length/2}gl.bindVertexArray(null);
nvao=gl.createVertexArray()}vInit();GLR.push(vInit);
