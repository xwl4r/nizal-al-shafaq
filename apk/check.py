import struct,zlib,hashlib,zipfile,subprocess,io,sys
A=open('Nizal-Al-Shafaq.apk','rb').read();ok=lambda c,m:print(('ok   ' if c else 'FAIL ')+m)
U=lambda b,o,f:struct.unpack_from('<'+f,b,o)
# ---- zip + signing block
e=A.rindex(b'PK\5\6');n,cs,co=U(A,e+10,'HII');ok(A[co-16:co]==b'APK Sig Block 42','signing block sits right before central directory')
sz=U(A,co-24,'Q')[0];sb=co-sz-8;ok(U(A,sb,'Q')[0]==sz,'block sizes match')
p=sb+8;ids={}
while p<co-24:l,i=U(A,p,'QI');ids[i]=A[p+12:p+8+l];p+=8+l
ok(p==co-24,'pairs fill the block');print('     ids',[hex(i) for i in ids])
def S(b):l=U(b,0,'I')[0];assert l<=len(b)-4;return b[4:4+l],b[4+l:]
H=lambda x:hashlib.sha256(x).digest()
eo=bytearray(A[e:]);struct.pack_into('<I',eo,16,sb);ch=[]
for part in(A[:sb],A[co:co+cs],bytes(eo)):
    for i in range(0,len(part),1048576):q=part[i:i+1048576];ch.append(H(b'\xa5'+struct.pack('<I',len(q))+q))
top=H(b'\x5a'+struct.pack('<I',len(ch))+b''.join(ch))
for i,v3 in((0x7109871a,0),(0xf05368c0,1)):
    sg,r=S(ids[i]);assert not r;s,r=S(sg);assert not r;sd,r=S(s)
    if v3:mm=r[:8];r=r[8:]
    sigs,r=S(r);pub,r=S(r);assert not r;one,_=S(sigs);alg=U(one,0,'I')[0];sig,_=S(one[4:])
    open('/tmp/sd','wb').write(sd);open('/tmp/sg','wb').write(sig);open('/tmp/pk','wb').write(pub)
    out=subprocess.run('openssl dgst -sha256 -verify /tmp/pk -keyform DER -signature /tmp/sg /tmp/sd',shell=True,capture_output=True,text=True);ok('Verified OK' in out.stdout,f'openssl verifies v{3 if v3 else 2} signature, alg {alg:#x}')
    dg,r=S(sd);d1,_=S(dg);ok(U(d1,0,'I')[0]==alg and S(d1[4:])[0]==top,'content digest matches');ce,r=S(r);c1,_=S(ce);open('/tmp/ce','wb').write(c1)
    k=subprocess.run('openssl x509 -inform DER -in /tmp/ce -pubkey -noout|openssl pkey -pubin -outform DER',shell=True,capture_output=True).stdout;ok(k==pub,'certificate key = signer key')
    if v3:ok(r[:8]==mm and U(mm,0,'II')[0]==28,'v3 sdk range matches')
z=zipfile.ZipFile('Nizal-Al-Shafaq.apk')
for i in z.infolist():
    nl,xl=U(A,i.header_offset+26,'HH');d=i.header_offset+30+nl+xl
    if i.compress_type==0:ok(d%4==0,f'{i.filename} stored, aligned')
# ---- dex
D=z.read('classes.dex');ok(D[:8]==b'dex\n035\0' and zlib.adler32(D[12:])&0xffffffff==U(D,8,'I')[0] and hashlib.sha1(D[32:]).digest()==D[12:32],'dex magic, checksum, sha1')
h=U(D,32,'20I');fs,hs,en,_,_,mo,sn,so,tn,to,pn,po,fn,fo,mn,m0,cn,c0,dn,d0=h;ok(fs==len(D) and hs==112 and en==0x12345678 and d0+dn==fs and d0%4==0,'dex header')
def ul(o):
    r=s=0
    while 1:
        b=D[o];o+=1;r|=(b&127)<<s;s+=7
        if b<128:return r,o
def st(i):o=U(D,so+4*i,'I')[0];l,o=ul(o);e=D.index(b'\0',o);t=D[o:e].decode();assert len(t)==l;return t
SS=[st(i) for i in range(sn)];ok(all(a<b for a,b in zip(SS,SS[1:])),f'{sn} strings sorted and unique')
TI=[U(D,to+4*i,'I')[0] for i in range(tn)];TT=[SS[i] for i in TI];ok(all(a<b for a,b in zip(TI,TI[1:])),f'{tn} types sorted')
PP=[]
for i in range(pn):
    s,r,o=U(D,po+12*i,'III');ps=[]
    if o:assert o%4==0;k=U(D,o,'I')[0];ps=list(U(D,o+4,f'{k}H'))
    sh=''.join(TT[x][0].replace('[','L') for x in[r]+ps);assert SS[s]==sh,(SS[s],sh);PP.append((r,ps))
ok(all((a[0],a[1])<(b[0],b[1]) for a,b in zip(PP,PP[1:])),f'{pn} protos sorted, shorties right')
FF=[U(D,fo+8*i,'HHI') for i in range(fn)];ok(all((a[0],a[2],a[1])<(b[0],b[2],b[1]) for a,b in zip(FF,FF[1:])),'fields sorted')
MM=[U(D,m0+8*i,'HHI') for i in range(mn)];ok(all((a[0],a[2],a[1])<(b[0],b[2],b[1]) for a,b in zip(MM,MM[1:])),f'{mn} methods sorted')
sig=lambda i:(TT[MM[i][0]],SS[MM[i][2]],[TT[x] for x in PP[MM[i][1]][1]],TT[PP[MM[i][1]][0]])
k=U(D,mo,'I')[0];mp=[U(D,mo+4+12*i,'HHII') for i in range(k)];ok(mo%4==0 and mo+4+12*k==fs and all(a[3]<b[3] for a,b in zip(mp,mp[1:])),'map list in order, ends the file')
SZ={0:112,1:4,2:4,3:12,4:8,5:8,6:32};end=0
for t,_,c,o in mp:
    assert o>=end and not any(D[end:o]),(hex(t),o,end);q=o
    for _ in range(c):
        if t in SZ:q+=SZ[t]
        elif t==0x2001:q+=-q%4;r,i_,o_,tr,db,l=U(D,q,'HHHHII');assert i_<=r;q+=16+2*l
        elif t==0x1001:q+=-q%4;q+=4+2*U(D,q,'I')[0]
        elif t==0x2002:_,q=ul(q);q=D.index(b'\0',q)+1
        elif t==0x2000:
            c4=[]
            for _ in range(4):v,q=ul(q);c4.append(v)
            for v in range(2*(c4[0]+c4[1])+3*(c4[2]+c4[3])):_,q=ul(q)
        elif t==0x1000:q+=4+12*k
    end=q
ok(end==fs,'every section contiguous, padding zero')
ci,ac,sp,it,sf,an,cd,sv=U(D,c0,'8I');print('     class',TT[ci],'extends',TT[sp]);CLS=TT[ci]
q=cd;c4=[]
for _ in range(4):v,q=ul(q);c4.append(v)
for _ in range(2*(c4[0]+c4[1])):_,q=ul(q)
SUP={'Landroid/webkit/WebView;':'Landroid/view/View;',CLS:'Landroid/app/Activity;','Landroid/app/Activity;':'Landroid/content/Context;','Landroid/view/View;':'Ljava/lang/Object;','Landroid/content/Context;':'Ljava/lang/Object;'}
def isa(a,b):
    if a=='null':return b[0]=='L'
    while a:
        if a==b or b=='Ljava/lang/Object;':return True
        a=SUP.get(a)
    return False
def verify(mi,co_):
    "type-checks every path of one method"
    r,ins,outs,_,_,l=U(D,co_,'HHHHII');W=U(D,co_+16,f'{l}H');c,n,ps,rt=sig(mi);R={r-ins:CLS if n!='<init>' else 'uninitThis'}
    for j,x in enumerate(ps):R[r-ins+1+j]=x
    todo=[(0,R,None)];seen=set();txt={}
    while todo:
        pc,R,res=todo.pop()
        while 1:
            assert 0<=pc<l;key=(pc,tuple(sorted(R.items())),res)
            if key in seen:break
            seen.add(key);w=W[pc];o=w&255;a=w>>8
            if o in(0x6e,0x6f,0x70):
                t=sig(W[pc+1]);g=[W[pc+2]>>4*i&15 for i in range(4)][:a>>4];assert len(g)==1+len(t[2])<=outs,(n,t)
                x=R[g[0]]
                if o==0x70:
                    assert t[1]=='<init>'
                    if x=='uninitThis':assert t[0]==SUP[CLS];R={k:(CLS if v==x else v) for k,v in R.items()}
                    else:assert x=='new '+t[0];R={k:(t[0] if v==x else v) for k,v in R.items()}
                else:assert isa(x,t[0]),(n,x,t)
                if o==0x6f:assert t[0]==SUP[CLS]
                for rg,pt in zip(g[1:],t[2]):assert isa(R[rg],pt) or (pt in'IZ' and R[rg] in('I','Z')),(n,t,R[rg])
                txt[pc]=f'{"super." if o==0x6f else ""}{t[0].split("/")[-1][:-1]}.{t[1]}({",".join(x.split("/")[-1] for x in t[2])})';res=t[3];pc+=3;continue
            if o==0x0c:assert res[0]=='L';R={**R,a:res};pc+=1
            elif o==0x0a:assert res in'ZI';R={**R,a:res};pc+=1
            elif o==0x0e:assert rt=='V' and R.get(r-ins)==CLS;txt[pc]='return';break
            elif o==0x12:R={**R,a&15:'I'};txt[pc]=f'int {(a>>4^8)-8}';pc+=1
            elif o==0x13:R={**R,a:'I'};txt[pc]=f'int {W[pc+1]:#x}';pc+=2
            elif o==0x14:R={**R,a:'I'};txt[pc]=f'int {W[pc+1]|W[pc+2]<<16:#x}';pc+=3
            elif o==0x1a:R={**R,a:'Ljava/lang/String;'};txt[pc]=repr(SS[W[pc+1]]);pc+=2
            elif o==0x22:R={**R,a:'new '+TT[W[pc+1]]};pc+=2
            elif o==0x38:assert R[a] in'ZI';todo.append((pc+W[pc+1],dict(R),None));txt[pc]=f'if false -> {pc+W[pc+1]}';pc+=2
            elif o==0x34:assert R[a&15]==R[a>>4]=='I';todo.append((pc+W[pc+1],dict(R),None));txt[pc]=f'if < -> {pc+W[pc+1]}';pc+=2
            elif o in(0x54,0x59,0x5b):
                f=FF[W[pc+1]];assert isa(R[a>>4],TT[f[0]]);txt[pc]=('get ' if o==0x54 else 'set ')+SS[f[2]]
                if o==0x54:R={**R,a&15:TT[f[1]]}
                else:assert R[a&15]==TT[f[1]]
                pc+=2
            elif o==0x60:R={**R,a:TT[FF[W[pc+1]][1]]};txt[pc]='static '+SS[FF[W[pc+1]][2]];pc+=2
            else:raise Exception((n,hex(o)))
            res=None
    return n,txt
for grp in(2,3):
    m=0
    for _ in range(c4[grp]):
        v,q=ul(q);m+=v;f,q=ul(q);co_,q=ul(q);n,t=verify(m,co_);print(f'     {n} [{f:#x}]:',' | '.join(t[x] for x in sorted(t)))
ok(True,'all methods type-check on every path')
# ---- binary xml + resources
def sp_(b,o):
    t,hs,sz,n,_,fl,ss,_=U(b,o,'HHIIIIII');r=[]
    for i in range(n):
        p=o+ss+U(b,o+hs+4*i,'I')[0]
        if fl&256:
            for _ in range(2):
                l=b[p];p+=1
                if l&128:l=(l&127)<<8|b[p];p+=1
            assert b[p+l]==0;r.append(b[p:p+l].decode())
        else:l=U(b,p,'H')[0];assert U(b,p+2+2*l,'H')[0]==0;r.append(b[p+2:p+2+2*l].decode('utf-16-le'))
    assert sz%4==0;return r,o+sz
def ax(b):
    assert U(b,0,'HHI')==(3,8,len(b));S_,o=sp_(b,8);t,_,sz=U(b,o,'HHI');assert t==0x180;ids=U(b,o+8,f'{(sz-8)//4}I');o+=sz;dep=0
    while o<len(b):
        t,hs,sz=U(b,o,'HHI')
        if t==0x102:
            ns,nm,as_,az,c=U(b,o+16,'IIHHH');L=[];last=0
            for i in range(c):
                a,x,raw,vs,_,ty,v=U(b,o+16+as_+az*i,'IIIHBBI')
                if x<len(ids):assert ids[x]>last;last=ids[x]
                L.append(f'{S_[x]}={S_[v] if ty==3 else hex(v)}')
            print('     '+'  '*dep+'<'+S_[nm],*L);dep+=1
        elif t==0x103:dep-=1
        o+=sz
    assert o==len(b) and dep==0
ax(z.read('AndroidManifest.xml'));ax(z.read('res/icon.xml'));ok(True,'manifest and icon xml parse, attributes in order')
b=z.read('resources.arsc');assert U(b,0,'HHII')==(2,12,len(b),1);G,o=sp_(b,12);t,hs,sz,pid=U(b,o,'HHII');ts,_,ks=U(b,o+12+256,'III');P=o;TN,_=sp_(b,P+ts);KN,o=sp_(b,P+ks);assert P+sz==len(b)
while o<len(b):
    t,hs,sz=U(b,o,'HHI')
    if t==0x201:
        tid,_,_,ec,es=U(b,o+8,'BBHII');dn,=U(b,o+20+14,'H');sdk,=U(b,o+20+24,'H')
        for i in range(ec):
            off=U(b,o+hs+4*i,'I')[0];x=o+es+off;s,f,kk,vs,_,ty,v=U(b,x,'HHIHBBI');print(f'     {pid<<24|tid<<16|i:#x} {TN[tid-1]}/{KN[kk]} dpi {dn} v{sdk} -> {G[v]}',G[v] in z.namelist())
    o+=sz
ok(o==len(b),'resource table parses')
