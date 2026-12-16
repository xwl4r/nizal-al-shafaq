"""Protected build: minified, compressed, scrambled; unlocks only on the hosts it was built for.
python3 pack.py web|apk  ->  dist/<kind>.html"""
import sys,subprocess,zlib,base64,os,struct,re,shutil
ESB=os.environ.get('ESBUILD') or shutil.which('esbuild') or '/opt/npm-tools/node_modules/esbuild/bin/esbuild'  # set ESBUILD to point at a local install
kind=sys.argv[1];HOST={'web':['itch.zone','itch.io'],'apk':['apk:android_asset']}[kind];M=0xffffffff
h=open('index.html',encoding='utf8').read()
def cut(a,b):
    global h
    i=h.index(a);j=h.index(b,i)+len(b);s=h[i:j];h=h[:i]+h[j:];return s[len(a):-len(b)]
cut('<script src="lang.js"></script>','<script>\n') if False else None
h=h.replace('<script src="lang.js"></script>','').replace('<script src="bodies.js"></script>\n','')
i18=cut('<script>\n','</script>');main=cut('<script>\n','</script>')
js='(()=>{'+open('lang.js',encoding='utf8').read()+i18+open('bodies.js').read()+'\n'+main+'\n})();'
open('/tmp/in.js','w',encoding='utf8').write(js)
js=subprocess.run([ESB,'/tmp/in.js','--minify','--charset=utf8','--target=es2019','--legal-comments=none'],capture_output=True,check=True).stdout
mul=lambda a,b:(a*b)&M
def H(s):
    a,b,c,d=1779033703,3144134277,1013904242,2773480762
    for r in range(64):
        for ch in s:k=ord(ch)+r;a=b^mul(a^k,597399067);b=c^mul(b^k,2869860233);c=d^mul(c^k,951274213);d=a^mul(d^k,2716044179)
    return a,b,c,d
def stream(k,n):
    a,b,c,d=k;o=bytearray()
    while len(o)<n:
        t=(a+b+d)&M;d=(d+1)&M;a=b^(b>>9);b=(c+(c<<3))&M;c=((c<<21)|(c>>11))&M;c=(c+t)&M;o+=struct.pack('<I',t)
    return bytes(o[:n])
K=struct.unpack('<4I',os.urandom(16));z=zlib.compressobj(9,8,-15);z=z.compress(js)+z.flush()
S=stream(K,len(z));enc=(int.from_bytes(z,'big')^int.from_bytes(S,'big')).to_bytes(len(z),'big')
chk=H(','.join(map(str,K)))[0];wr=[[x^y for x,y in zip(H('nizal|'+d),K)] for d in HOST]
ld=r'''(()=>{const P="%P",W=%W,C=%C,L=%L,I=Math.imul;
const H=s=>{let a=1779033703,b=3144134277,c=1013904242,d=2773480762;for(let r=0;r<64;r++)for(let i=0;i<s.length;i++){const k=s.charCodeAt(i)+r;a=(b^I(a^k,597399067))>>>0;b=(c^I(b^k,2869860233))>>>0;c=(d^I(c^k,951274213))>>>0;d=(a^I(d^k,2716044179))>>>0}return[a,b,c,d]};
const q=location,n=[],p=q.hostname.toLowerCase().split('.');for(let i=0;i<p.length;i++)n.push(p.slice(i).join('.'));if(q.protocol==='file:'&&q.pathname.indexOf('/android_asset/')>=0)n.push('apk:android_asset');
let K=null;for(const s of n){const h=H('nizal|'+s);for(const w of W){const k=w.map((x,i)=>(x^h[i])>>>0);if(H(k.join(','))[0]===C)K=k}}
if(!K){document.getElementById('load').innerHTML='<p class="big">نزال الشفق</p><p dir="rtl">هذي نسخة غير رسمية من اللعبة.<br>© 2026 عايض الحارثي. جميع الحقوق محفوظة.</p><p dir="ltr" style="margin-top:14px">This is an unofficial copy of Twilight Duel.<br>© 2026 Ayed Alharthi. All rights reserved.</p>';return}
const t=atob(P),Z=new Uint8Array(t.length);let[a,b,c,d]=K;for(let i=0;i<t.length;i+=4){const v=(a+b+d)>>>0;d=(d+1)>>>0;a=(b^(b>>>9))>>>0;b=(c+(c<<3))>>>0;c=((c<<21)|(c>>>11))>>>0;c=(c+v)>>>0;for(let j=0;j<4&&i+j<t.length;j++)Z[i+j]=t.charCodeAt(i+j)^(v>>>(8*j)&255)}
const O=new Uint8Array(L);let o=0,at=0,bb=0,bn=0;const B=n=>{while(bn<n){bb|=Z[at++]<<bn;bn+=8}const r=bb&((1<<n)-1);bb>>>=n;bn-=n;return r};
const T=l=>{const c=new Uint16Array(16),s=new Uint16Array(l.length),f=new Uint16Array(16);for(const x of l)c[x]++;c[0]=0;for(let i=1;i<16;i++)f[i]=f[i-1]+c[i-1];for(let i=0;i<l.length;i++)if(l[i])s[f[l[i]]++]=i;return{c,s}};
const D=h=>{let c=0,f=0,i=0;for(let l=1;l<16;l++){if(!bn){bb=Z[at++];bn=8}c|=bb&1;bb>>>=1;bn--;const n=h.c[l];if(c-n<f)return h.s[i+c-f];i+=n;f=f+n<<1;c<<=1}throw 0};
const lb=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],le=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],db=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],de=i=>i<4?0:(i>>1)-1;
for(let e=0;!e;){e=B(1);const y=B(2);if(!y){bb=bn=0;const n=Z[at]|Z[at+1]<<8;at+=4;O.set(Z.subarray(at,at+n),o);at+=n;o+=n;continue}let x,w;if(y===1){x=T(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8));w=T(Array(30).fill(5))}else{const a=B(5)+257,g=B(5)+1,m=B(4)+4,u=Array(19).fill(0);for(let i=0;i<m;i++)u[[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15][i]]=B(3);const h=T(u),l=[];while(l.length<a+g){const s=D(h);if(s<16)l.push(s);else{const r=s===16?l[l.length-1]:0;for(let n=s===16?3+B(2):s===17?3+B(3):11+B(7);n--;)l.push(r)}}x=T(l.slice(0,a));w=T(l.slice(a))}
for(;;){const s=D(x);if(s<256)O[o++]=s;else if(s===256)break;else{const n=lb[s-257]+B(le[s-257]),g=D(w),f=db[g]+B(de(g));for(let i=0;i<n;i++,o++)O[o]=O[o-f]}}}
const e=document.createElement('script');e.textContent=new TextDecoder().decode(O);document.body.appendChild(e);e.remove()})()'''
wjs='['+','.join('['+','.join(map(str,w))+']' for w in wr)+']'
ld=ld.replace('%W',wjs).replace('%C',str(chk)).replace('%L',str(len(js)))
open('/tmp/ld.js','w',encoding='utf8').write(ld)
ld=subprocess.run([ESB,'/tmp/ld.js','--minify','--charset=utf8','--target=es2019'],capture_output=True,check=True).stdout.decode().replace('%P',base64.b64encode(enc).decode())
h=h.replace('<p class="big" data-i="title"></p>','<p class="big" data-i="title">نزال الشفق</p>')
h=re.sub(r'\n{2,}','\n',h).replace('</body>','<script>'+ld+'</script>\n</body>')
assert h.count('<script')==1,h.count('<script')
os.makedirs('dist',exist_ok=True);open(f'dist/{kind}.html','w',encoding='utf8').write(h);print(kind,len(js)//1024,'KB code ->',len(h.encode())//1024,'KB page')
