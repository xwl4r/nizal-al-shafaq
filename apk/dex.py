"""Tiny DEX assembler: one Activity that hosts the game in a full-screen WebView."""
import struct,hashlib,zlib
def uleb(n):
    o=b''
    while 1:
        b=n&127;n>>=7
        if n:o+=bytes([b|128])
        else:return o+bytes([b])
class Dex:
    def __init__(s):s.S=set();s.T=set();s.P=set();s.F=set();s.M=set()
    def t(s,d):s.S.add(d);s.T.add(d);return d
    def proto(s,r,ps):
        s.t(r);[s.t(p) for p in ps];sh=''.join('L' if x[0] in'L[' else x for x in [r]+list(ps));s.S.add(sh);p=(r,tuple(ps),sh);s.P.add(p);return p
    def method(s,c,n,r,*ps):s.t(c);s.S.add(n);m=(c,n,s.proto(r,ps));s.M.add(m);return m
    def field(s,c,n,t):s.t(c);s.t(t);s.S.add(n);f=(c,n,t);s.F.add(f);return f
    def freeze(s):
        s.sl=sorted(s.S,key=lambda x:x.encode('utf-16-be'));s.si={x:i for i,x in enumerate(s.sl)}
        s.tl=sorted(s.T,key=lambda x:s.si[x]);s.ti={x:i for i,x in enumerate(s.tl)}
        s.pl=sorted(s.P,key=lambda p:(s.ti[p[0]],[s.ti[x] for x in p[1]]));s.pi={x:i for i,x in enumerate(s.pl)}
        s.fl=sorted(s.F,key=lambda f:(s.ti[f[0]],s.si[f[1]],s.ti[f[2]]));s.fi={x:i for i,x in enumerate(s.fl)}
        s.ml=sorted(s.M,key=lambda m:(s.ti[m[0]],s.si[m[1]],s.pi[m[2]]));s.mi={x:i for i,x in enumerate(s.ml)}
    def asm(s,code):
        out=[];lab={};fix=[]
        def u(*x):out.extend(v&0xffff for v in x)
        for ins in code:
            o=ins[0]
            if o==':':lab[ins[1]]=len(out)
            elif o in('virtual','super','direct'):
                rs,m=ins[1],ins[2];A=len(rs);r=list(rs)+[0]*(5-A);u({'virtual':0x6e,'super':0x6f,'direct':0x70}[o]|(r[4]|A<<4)<<8,s.mi[m],r[0]|r[1]<<4|r[2]<<8|r[3]<<12)
            elif o=='mro':u(0x0c|ins[1]<<8)
            elif o=='mr':u(0x0a|ins[1]<<8)
            elif o=='ret':u(0x0e)
            elif o=='c4':u(0x12|(ins[1]|(ins[2]&15)<<4)<<8)
            elif o=='c16':u(0x13|ins[1]<<8,ins[2])
            elif o=='c32':u(0x14|ins[1]<<8,ins[2],ins[2]>>16)
            elif o=='str':u(0x1a|ins[1]<<8,s.si[ins[2]])
            elif o=='new':u(0x22|ins[1]<<8,s.ti[ins[2]])
            elif o=='eqz':fix.append((len(out),len(out)+1,ins[2]));u(0x38|ins[1]<<8,0)
            elif o=='lt':fix.append((len(out),len(out)+1,ins[3]));u(0x34|(ins[1]|ins[2]<<4)<<8,0)
            elif o in('iget-object','iput','iput-object'):u({'iget-object':0x54,'iput':0x59,'iput-object':0x5b}[o]|(ins[1]|ins[2]<<4)<<8,s.fi[ins[3]])
            elif o=='sget':u(0x60|ins[1]<<8,s.fi[ins[2]])
            else:raise Exception(o)
        for at,pos,l in fix:out[pos]=(lab[l]-at)&0xffff
        return out
def build():
    d=Dex();V,Z,I='V','Z','I';A='Landroid/app/Activity;';W='Landroid/webkit/WebView;';WS='Landroid/webkit/WebSettings;';WN='Landroid/view/Window;';VW='Landroid/view/View;';LP='Landroid/view/WindowManager$LayoutParams;';BD='Landroid/os/Bundle;';ST='Ljava/lang/String;';CX='Landroid/content/Context;';OB='Ljava/lang/Object;';ME='Lcom/nizal/shafaq/Main;'
    m=d.method;URL='file:///android_asset/index.html#apk';BK='javascript:void(onBack())';TG='ShafaqGame'
    for x in(URL,BK,TG):d.S.add(x)
    fw=d.field(ME,'web',W);fs=d.field('Landroid/os/Build$VERSION;','SDK_INT',I);fc=d.field(LP,'layoutInDisplayCutoutMode',I)
    gw=m(A,'getWindow',WN)
    C={}
    C['<init>']=(1,1,1,[('direct',[0],m(A,'<init>',V)),('ret',)])
    C['onCreate']=(8,2,2,[('super',[6,7],m(A,'onCreate',V,BD)),('virtual',[6],gw),('mro',0),('c16',1,0x80),('virtual',[0,1],m(WN,'addFlags',V,I)),
      ('sget',1,fs),('c16',2,28),('lt',1,2,'old'),('virtual',[0],m(WN,'getAttributes',LP)),('mro',1),('c4',2,1),('iput',2,1,fc),('virtual',[0,1],m(WN,'setAttributes',V,LP)),(':','old'),
      ('new',0,W),('direct',[0,6],m(W,'<init>',V,CX)),('iput-object',0,6,fw),('virtual',[0],m(W,'getSettings',WS)),('mro',1),('c4',2,1),('c4',3,0),
      ('virtual',[1,2],m(WS,'setJavaScriptEnabled',V,Z)),('virtual',[1,2],m(WS,'setDomStorageEnabled',V,Z)),('virtual',[1,3],m(WS,'setMediaPlaybackRequiresUserGesture',V,Z)),('virtual',[1,2],m(WS,'setCacheMode',V,I)),
      ('c16',4,100),('virtual',[1,4],m(WS,'setTextZoom',V,I)),('c32',4,0xff1c0a12),('virtual',[0,4],m(W,'setBackgroundColor',V,I)),('c4',4,2),('virtual',[0,4],m(W,'setOverScrollMode',V,I)),
      ('virtual',[6,0],m(A,'setContentView',V,VW)),('str',4,URL),('virtual',[0,4],m(W,'loadUrl',V,ST)),('ret',)])
    C['onWindowFocusChanged']=(4,2,2,[('super',[2,3],m(A,'onWindowFocusChanged',V,Z)),('eqz',3,'e'),('virtual',[2],gw),('mro',0),('virtual',[0],m(WN,'getDecorView',VW)),('mro',0),('c16',1,0x1706),('virtual',[0,1],m(VW,'setSystemUiVisibility',V,I)),(':','e'),('ret',)])
    for n,first in(('onPause',0),('onResume',0)):C[n]=(2,1,1,[('super',[1],m(A,n,V)),('iget-object',0,1,fw),('virtual',[0],m(W,n,V)),('ret',)])
    C['onDestroy']=(2,1,1,[('iget-object',0,1,fw),('virtual',[0],m(W,'destroy',V)),('super',[1],m(A,'onDestroy',V)),('ret',)])
    C['onBackPressed']=(4,1,2,[('iget-object',0,3,fw),('virtual',[0],m(W,'getTitle',ST)),('mro',1),('str',2,TG),('virtual',[2,1],m(ST,'equals',Z,OB)),('mr',1),('eqz',1,'x'),('str',1,BK),('virtual',[0,1],m(W,'loadUrl',V,ST)),('ret',),(':','x'),('super',[3],m(A,'onBackPressed',V)),('ret',)])
    sig={'<init>':(V,),'onCreate':(V,BD),'onWindowFocusChanged':(V,Z),'onPause':(V,),'onResume':(V,),'onDestroy':(V,),'onBackPressed':(V,)}
    acc={'<init>':0x10001,'onCreate':4,'onWindowFocusChanged':1,'onPause':4,'onResume':4,'onDestroy':4,'onBackPressed':1}
    mine={n:m(ME,n,*sig[n]) for n in C};d.freeze()
    hdr=0x70;o_s=hdr;o_t=o_s+4*len(d.sl);o_p=o_t+4*len(d.tl);o_f=o_p+12*len(d.pl);o_m=o_f+8*len(d.fl);o_c=o_m+8*len(d.ml);data=o_c+32
    D=bytearray();pos=lambda:data+len(D)
    def al(n):
        while pos()%n:D.append(0)
    mp=[(0,1,0),(1,len(d.sl),o_s),(2,len(d.tl),o_t),(3,len(d.pl),o_p),(4,len(d.fl),o_f),(5,len(d.ml),o_m),(6,1,o_c)]
    al(4);code={};st=pos()
    for n in C:
        al(4);code[n]=pos();r,i,o,c=C[n];w=d.asm(c);D+=struct.pack('<HHHHII',r,i,o,0,0,len(w))+struct.pack(f'<{len(w)}H',*w)
    mp.append((0x2001,len(C),st))
    tls={};al(4);st=pos();k=0
    for p in d.pl:
        if p[1] and p[1] not in tls:al(4);tls[p[1]]=pos();D+=struct.pack('<I',len(p[1]))+b''.join(struct.pack('<H',d.ti[x]) for x in p[1]);k+=1
    mp.append((0x1001,k,st))
    so=[];st=pos()
    for x in d.sl:so.append(pos());assert x.isascii();D+=uleb(len(x))+x.encode()+b'\0'
    mp.append((0x2002,len(d.sl),st))
    cd=pos();b=uleb(0)+uleb(1)+uleb(1)+uleb(len(C)-1)+uleb(d.fi[fw])+uleb(2)+uleb(d.mi[mine['<init>']])+uleb(0x10001)+uleb(code['<init>']);pv=0
    for q,n in sorted((d.mi[mine[n]],n) for n in C if n!='<init>'):b+=uleb(q-pv)+uleb(acc[n])+uleb(code[n]);pv=q
    D+=b;mp.append((0x2000,1,cd));al(4);mo=pos();mp.append((0x1000,1,mo));mp.sort(key=lambda x:x[2])
    D+=struct.pack('<I',len(mp))+b''.join(struct.pack('<HHII',t,0,n,o) for t,n,o in mp)
    I_=b''.join(struct.pack('<I',x) for x in so)+b''.join(struct.pack('<I',d.si[x]) for x in d.tl)+b''.join(struct.pack('<III',d.si[p[2]],d.ti[p[0]],tls.get(p[1],0)) for p in d.pl)+b''.join(struct.pack('<HHI',d.ti[f[0]],d.ti[f[2]],d.si[f[1]]) for f in d.fl)+b''.join(struct.pack('<HHI',d.ti[q[0]],d.pi[q[2]],d.si[q[1]]) for q in d.ml)+struct.pack('<8I',d.ti[ME],1,d.ti[A],0,0xffffffff,0,cd,0)
    size=data+len(D);assert hdr+len(I_)==data
    h=struct.pack('<20I',size,hdr,0x12345678,0,0,mo,len(d.sl),o_s,len(d.tl),o_t,len(d.pl),o_p,len(d.fl),o_f,len(d.ml),o_m,1,o_c,len(D),data)
    body=h+I_+bytes(D);sg=hashlib.sha1(body).digest();ck=zlib.adler32(sg+body)&0xffffffff
    return b'dex\n035\0'+struct.pack('<I',ck)+sg+body
if __name__=='__main__':x=build();open('classes.dex','wb').write(x);print(len(x),'classes.dex')
