"""Binary XML + resource table writers."""
import struct
def pool(strs,utf8=False):
    off=[];b=b''
    for s in strs:
        off.append(len(b))
        if utf8:e=s.encode();l=lambda n:bytes([n]) if n<128 else bytes([n>>8|128,n&255]);b+=l(len(s.encode('utf-16-le'))//2)+l(len(e))+e+b'\0'
        else:e=s.encode('utf-16-le');b+=struct.pack('<H',len(e)//2)+e+b'\0\0'
    b+=b'\0'*(-len(b)%4);h=28+4*len(strs);return struct.pack('<HHIIIIII',1,28,h+len(b),len(strs),0,256 if utf8 else 0,h,0)+struct.pack(f'<{len(off)}I',*off)+b
NS='http://schemas.android.com/apk/res/android'
ID=dict(theme=0x01010000,label=0x01010001,icon=0x01010002,name=0x01010003,hasCode=0x0101000c,exported=0x01010010,launchMode=0x0101001d,screenOrientation=0x0101001e,configChanges=0x0101001f,drawable=0x01010199,minSdkVersion=0x0101020c,versionCode=0x0101021b,versionName=0x0101021c,targetSdkVersion=0x01010270,allowBackup=0x01010280,glEsVersion=0x01010281,required=0x0101028e,hardwareAccelerated=0x010102d3,isGame=0x010103f4,resizeableActivity=0x010104f6,roundIcon=0x0101052c,appCategory=0x01010545)
def xml(root):
    "node=(tag,{attr:(type,value)},[children]); plain attrs start with '.'"
    at=set();ot=set()
    def walk(n):
        ot.add(n[0])
        for k,(t,v) in n[1].items():
            (ot if k[0]=='.' else at).add(k.lstrip('.'))
            if t==3:ot.add(v)
        for c in n[2]:walk(c)
    walk(root);A=sorted(at,key=lambda k:ID[k]);S=A+sorted((ot-set(A))|{NS,'android'});ix={s:i for i,s in enumerate(S)}
    b=b'';N=0xffffffff
    def chunk(t,body,line=1):return struct.pack('<HHIII',t,16,16+len(body),line,N)+body
    ln=[1]
    def emit(n):
        ln[0]+=1;l=ln[0];q=[]
        for k,(t,v) in sorted(n[1].items(),key=lambda e:(e[0][0]=='.',ID.get(e[0],0))):
            p=k[0]=='.';raw=ix[v] if t==3 else N;q.append(struct.pack('<IIIHBBI',N if p else ix[NS],ix[k.lstrip('.')],raw,8,0,t,(ix[v] if t==3 else v)&N))
        o=chunk(0x102,struct.pack('<IIHHHHHH',N,ix[n[0]],20,20,len(q),0,0,0)+b''.join(q),l)
        for c in n[2]:o+=emit(c)
        return o+chunk(0x103,struct.pack('<II',N,ix[n[0]]),l)
    body=pool(S)+struct.pack('<HHI',0x180,8,8+4*len(A))+struct.pack(f'<{len(A)}I',*[ID[a] for a in A])+chunk(0x100,struct.pack('<II',ix['android'],ix[NS]))+emit(root)+chunk(0x101,struct.pack('<II',ix['android'],ix[NS]))
    return struct.pack('<HHI',3,8,8+len(body))+body
def arsc(pkg,types):
    "types=[(type,[entry names],[(density,sdk,{entry:file})])]"
    files=[];keys=[]
    for _,en,cf in types:
        keys+=en
        for c in cf:files+=list(c[2].values())
    body=b''
    for ti,(tn,en,cf) in enumerate(types,1):
        fl=0x500 if len(cf)>1 else 0
        body+=struct.pack('<HHIBBHI',0x202,16,16+4*len(en),ti,0,0,len(en))+struct.pack('<I',fl)*len(en)
        for dn,sdk,mp in cf:
            cfg=struct.pack('<IIIBBHIIHH',64,0,0,0,0,dn,0,0,sdk,0);cfg+=b'\0'*(64-len(cfg));E=b'';off=[]
            for e in en:
                if e in mp:off.append(len(E));E+=struct.pack('<HHIHBBI',8,0,keys.index(e),8,0,3,files.index(mp[e]))
                else:off.append(0xffffffff)
            hs=20+64;es=hs+4*len(en);body+=struct.pack('<HHIBBHII',0x201,hs,es+len(E),ti,0,0,len(en),es)+cfg+struct.pack(f'<{len(off)}I',*off)+E
    tp=pool([t[0] for t in types]);kp=pool(keys);nm=pkg.encode('utf-16-le').ljust(256,b'\0');hs=288
    pk=struct.pack('<HHII',0x200,hs,hs+len(tp)+len(kp)+len(body),0x7f)+nm+struct.pack('<IIIII',hs,0,hs+len(tp),0,0)+tp+kp+body
    g=pool(files,True);return struct.pack('<HHII',2,12,12+len(g)+len(pk),1)+g+pk
