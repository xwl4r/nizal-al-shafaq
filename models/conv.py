"""VRM 0.x -> game body (18 bones, one albedo atlas).  python models/conv.py [id] [file.vrm]
Poses the model into the game's A-pose (arms 46 deg, legs 8 deg from vertical), closes the fists,
folds every skin joint into the 18 game bones (2 strongest kept), packs base-colour textures into one
2048 atlas and writes the entry into bodies.js (window.BODIES[id]). Format notes are in AGENTS.md."""
import sys,os,json,struct,base64,io,math
import numpy as np
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# per fighter: CC0 base (models/src, see ASSETS.md), restyle as (material name part, ('grad', dark, light) | ('mul', rgb)), unused width (the game's sc sets size)
G_=lambda a,b:('grad',a,b);MUL=lambda *k:('mul',k)
CFG={
 'haitham':('Sakurada_Fumiriya',[('HAIR',G_(0x120c0e,0x6e4c52)),('EyeIris',G_(0x2a1204,0xd8923e)),('Tops',G_(0x0a3836,0xf1e6cd)),('Accessory',G_(0x5a3000,0xffc040)),
   ('Bottoms',G_(0x16110e,0x6e5c4c)),('Shoes',G_(0x100b08,0x6a4a30)),('SKIN',MUL(.95,.8,.64)),('FaceMouth',MUL(.95,.8,.64))],1),
 'jamra':('Darkness_Shibu',[('HAIR',G_(0x2a0404,0xe8342a)),('EyeIris',G_(0x300804,0xff5a1c)),('Tops',G_(0x0e0b0d,0xe0402a)),('Shoes',G_(0x0c0a0a,0x6a2a20)),
   ('SKIN',MUL(1,.95,.9)),('FaceMouth',MUL(1,.95,.9))],1),
 'ghaith':('Sakurada_Fumiriya',[('HAIR',G_(0x7a8690,0xf6f9fb)),('EyeIris',G_(0x0a2a40,0x62d8ff)),('FaceBrow',G_(0x9aa6b0,0xf4f8fa)),('Tops',G_(0x14223a,0xeef3f6)),('Accessory',G_(0x1a5a78,0xbff0ff)),
   ('Bottoms',G_(0x0d1626,0x3e5e84)),('Shoes',G_(0x0a0e14,0x4a6a80)),('SKIN',MUL(.62,.44,.32)),('FaceMouth',MUL(.62,.44,.32))],1),
 'layl':('Sendagaya_Shino',[('HAIR',G_(0x3a3450,0xe9e6f2)),('EyeIris',G_(0x200838,0xb46cff)),('Tops',G_(0x100a18,0x7a5bb0)),('Accessory',G_(0x2a1040,0xb46cff)),
   ('Bottoms',G_(0x120c1c,0x4a3a66)),('Shoes',G_(0x0a080e,0x3b2260)),('SKIN',MUL(.97,.93,.9)),('FaceMouth',MUL(.97,.93,.9))],1),
 'raad':('HairSample_Male',[('HAIR',G_(0x0a0a14,0x4a4a6a)),('EyeIris',G_(0x300818,0xff4f9a)),('Tops',G_(0x1a1020,0xff6aa8)),('Bottoms',G_(0xc8c0b0,0xffffff)),
   ('Shoes',G_(0x100c0c,0x6a4a40)),('SKIN',MUL(.82,.6,.43)),('FaceMouth',MUL(.82,.6,.43))],1),
 'reem':('HairSample_Female',[('HAIR',G_(0x0c2622,0x5ee0b0)),('EyeIris',G_(0x04281c,0x4dffb0)),('Tops',G_(0x1a6a50,0xf2f6f0)),('Shoes',G_(0x2a6a58,0xeef1ea)),
   ('SKIN',MUL(1,.92,.84)),('FaceMouth',MUL(1,.92,.84))],1)}
FID=sys.argv[1] if len(sys.argv)>1 else 'haitham'
BASE,STYLE,WD=CFG[FID];SRC=os.path.join(ROOT,'models','src',BASE+'.vrm')
ATH,APH=math.radians(46),math.radians(8)
NECK_Y=1.46  # game head bone (neck base)

# ---------- glTF reading ----------
d=open(SRC,'rb').read();assert d[:4]==b'glTF'
jl=struct.unpack('<I',d[12:16])[0];J=json.loads(d[20:20+jl]);BIN=d[20+jl+8:]
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t=np.dtype(CT[a['componentType']]);n=NC[a['type']]
    o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0) or t.itemsize*n
    raw=np.frombuffer(BIN,np.uint8,a['count']*st,o).reshape(a['count'],st)[:,:t.itemsize*n].copy()
    r=raw.view(t).reshape(a['count'],n).astype(np.float64)
    if a.get('normalized'):r/=np.iinfo(t).max
    return r
def image(i):
    im=J['images'][i];v=J['bufferViews'][im['bufferView']];o=v.get('byteOffset',0)
    return Image.open(io.BytesIO(BIN[o:o+v['byteLength']])).convert('RGBA')

# ---------- nodes ----------
N=J['nodes'];PARENT=[-1]*len(N)
for i,n in enumerate(N):
    for c in n.get('children',[]):PARENT[c]=i
def qm(q):
    x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def local(n):
    if 'matrix' in n:return np.array(n['matrix']).reshape(4,4).T
    m=np.eye(4);m[:3,:3]=qm(n.get('rotation',[0,0,0,1]))*np.array(n.get('scale',[1,1,1]));m[:3,3]=n.get('translation',[0,0,0]);return m
ORDER=[];st=[i for i in range(len(N)) if PARENT[i]<0]
while st:
    i=st.pop(0);ORDER.append(i);st+=N[i].get('children',[])
WR=[None]*len(N)
for i in ORDER:WR[i]=local(N[i]) if PARENT[i]<0 else WR[PARENT[i]]@local(N[i])
V=J['extensions']['VRM'];HB={b['bone']:b['node'] for b in V['humanoid']['humanBones']};HN={v:k for k,v in HB.items()}
assert V['meta'].get('licenseName')=='CC0',V['meta']  # licence gate: see ASSETS.md
head=lambda b:WR[HB[b]][:3,3]

# ---------- pose: deltas D[node] applied in world space ----------
def rot(axis,ang):
    a=np.asarray(axis,float);a/=np.linalg.norm(a);x,y,z=a;c,s=math.cos(ang),math.sin(ang);C=1-c
    return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
def align(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);ax=np.cross(a,b);s=np.linalg.norm(ax)
    return np.eye(3) if s<1e-9 else rot(ax,math.atan2(s,np.dot(a,b)))
# glTF VRM0 faces -z with the model's left at -x; the game wants +z forward and left at +x.
FL=np.diag([-1.,1.,-1.])
assert head('leftUpperArm')[0]<0
def gdir(v):return FL@v  # game-space direction -> glTF space (FL is its own inverse)
TGT={}  # bone -> (child bone, wanted direction in glTF space)
for s,side in((1,'left'),(-1,'right')):
    a=gdir(np.array([s*math.sin(ATH),-math.cos(ATH),0]));l=gdir(np.array([s*math.sin(APH),-math.cos(APH),0]))
    TGT[side+'UpperArm']=(side+'LowerArm',a);TGT[side+'LowerArm']=(side+'Hand',a);TGT[side+'Hand']=(side+'MiddleProximal',a)
    TGT[side+'UpperLeg']=(side+'LowerLeg',l);TGT[side+'LowerLeg']=(side+'Foot',l)
CURL={'Proximal':80,'Intermediate':95,'Distal':65}
D={}
for i in ORDER:
    P=D.get(PARENT[i],np.eye(4));nm=HN.get(i);E=None
    if nm in TGT:
        ch,want=TGT[nm];cur=P[:3,:3]@(head(ch)-head(nm));E=align(cur,want)
    elif nm and any(f in nm for f in('Index','Middle','Ring','Little')):
        side=1 if nm.startswith('left') else -1  # in glTF space: left fingers point -x, palm faces -y
        ax=P[:3,:3]@np.array([0,0,1.]);E=rot(ax,side*math.radians(CURL[next(k for k in CURL if nm.endswith(k))]))
    elif nm and 'Thumb' in nm and nm.endswith('Proximal'):  # aim the thumb across the curled fingers' knuckles (symmetric by construction)
        sd=nm[:nm.index('Thumb')];tip=head(sd+'ThumbIntermediate')
        k=(head(sd+'IndexProximal')+head(sd+'MiddleProximal'))/2+np.array([0,-.025,0])  # palm side (-y in the T-pose)
        E=align((P@np.append(tip,1))[:3]-(P@np.append(head(nm),1))[:3],(P@np.append(k,1))[:3]-(P@np.append(head(nm),1))[:3])
    elif nm and 'Thumb' in nm:
        side=1 if nm.startswith('left') else -1;E=rot(P[:3,:3]@np.array([0,0,1.]),side*math.radians(30))
    if E is not None:
        h=(P@WR[i])[:3,3];T=np.eye(4);T[:3,:3]=E;T[:3,3]=h-E@h;P=T@P
    D[i]=P
posed=lambda b:(D[HB[b]]@WR[HB[b]])[:3,3]

# ---------- bone map ----------
GB={'hips':0,'spine':1,'chest':1,'upperChest':1,'leftShoulder':1,'rightShoulder':1,'neck':2,'head':2,'leftEye':2,'rightEye':2,'jaw':2,
    'leftUpperArm':3,'leftLowerArm':4,'leftHand':5,'rightUpperArm':6,'rightLowerArm':7,'rightHand':8,
    'leftUpperLeg':9,'leftLowerLeg':10,'leftFoot':11,'leftToes':11,'rightUpperLeg':12,'rightLowerLeg':13,'rightFoot':14,'rightToes':14}
def gbone(i):
    while i>=0:
        n=HN.get(i)
        if n:return GB.get(n,5 if n.startswith('left') else 8)  # fingers fold into the hand
        i=PARENT[i]
    return 0

# ---------- materials / atlas ----------
MP={m['name']:m for m in V['materialProperties']}
SKIP=('EyeExtra',)  # sparkle overlay, needs blending the game does not have
NOOUT=('_FACE','_EYE')  # face layers: no outline shell
# restyle as Haitham: (name part, lum->colour gradient dark,light) or ('mul', rgb); hair textures are grey so the gradient sets their colour
hexc=lambda h:np.array([(h>>16)&255,(h>>8)&255,h&255],float)
def restyle(name,im):
    st=next((v for k,v in STYLE if k in name),None)
    if not st:return im
    a=np.asarray(im,float);rgb=a[...,:3]
    if st[0]=='mul':rgb=rgb*np.array(st[1])
    else:l=(rgb@[.299,.587,.114]/255)[...,None];rgb=hexc(st[1])*(1-l)+hexc(st[2])*l
    a[...,:3]=rgb;return Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA')
mats=[]
for k,m in enumerate(J['materials']):
    p=MP[m['name']];t=p.get('textureProperties',{}).get('_MainTex')
    mats.append(dict(name=m['name'],img=J['textures'][t]['source'] if t is not None else None,col=[1,1,1] if any(k in m['name'] for k,_ in STYLE) else p.get('vectorProperties',{}).get('_Color',[1,1,1,1])[:3],
        skip=any(s in m['name'] for s in SKIP),noout=any(s in m['name'] for s in NOOUT)))
# tile sizes (px): face gets the most room
big=lambda m:'Face_00' in m['name'] and 1024 or any(s in m['name'] for s in('Body','Tops','Bottoms','Hair','Shoes')) and 512 or 256
used={};NAME={};[(used.setdefault(m['img'],big(m)),NAME.setdefault(m['img'],m['name'])) for m in mats if m['img'] is not None and not m['skip']]
A=2048;ATL=Image.new('RGBA',(A,A),(255,255,255,255));RECT={};free=[(0,0,A)]  # quadtree-ish packing, largest first
for img,sz in sorted(used.items(),key=lambda x:-x[1]):
    free.sort(key=lambda r:(r[2],r[1],r[0]));j=next(k for k,r in enumerate(free) if r[2]>=sz);x,y,s=free.pop(j)
    while s>sz:s//=2;free+=[(x+s,y,s),(x,y+s,s),(x+s,y+s,s)]
    ATL.paste(restyle(NAME[img],image(img).resize((sz,sz),Image.LANCZOS)),(x,y));RECT[img]=(x,y,sz)

# ---------- meshes ----------
PRE={g.get('presetName'):g['binds'] for g in V['blendShapeMaster']['blendShapeGroups']}  # face states 1 hurt, 2 shout, 3 blink from presets
FACES=[{b['index']:w*b['weight']/100 for k,w in st.items() for b in PRE[k]} for st in({'sorrow':.8,'a':.4},{'angry':1,'a':1},{'blink':1})]  # only the face mesh has morph targets
P_,N_,C_,B_,U_,F_,MO,HS,SKR=[],[],[],[],[],[],[],[],[];nv=0
for ni in ORDER:
    n=N[ni]
    if 'mesh' not in n:continue
    sk=J['skins'][n['skin']];JN=sk['joints'];IBM=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
    SKM=np.array([D[j]@WR[j]@IBM[k] for k,j in enumerate(JN)]);GJ=np.array([gbone(j) for j in JN])
    cache={}
    for pr in J['meshes'][n['mesh']]['primitives']:
        mt=mats[pr['material']]
        if mt['skip']:continue
        a=pr['attributes'];key=a['POSITION']
        if key not in cache:
            pos=acc(a['POSITION']);nor=acc(a['NORMAL']);uv=acc(a['TEXCOORD_0']);jo=acc(a['JOINTS_0']).astype(int);we=acc(a['WEIGHTS_0'])
            we/=we.sum(1,keepdims=True);M=np.einsum('vk,vkij->vij',we,SKM[jo])
            p=np.einsum('vij,vj->vi',M[:,:3,:3],pos)+M[:,:3,3];q=np.einsum('vij,vj->vi',M[:,:3,:3],nor);q/=np.linalg.norm(q,axis=1,keepdims=True)
            g=np.zeros((len(pos),18))
            for k in range(4):np.add.at(g,(np.arange(len(pos)),GJ[jo[:,k]]),we[:,k])
            o=np.argsort(-g,1);ga,gb=o[:,0],o[:,1];wa=g[np.arange(len(g)),ga];wb=g[np.arange(len(g)),gb];w=wa/np.maximum(wa+wb,1e-9)
            cache[key]=(p@FL,q@FL,uv,ga,gb,w,M[:,:3,:3])
        p,q,uv,ga,gb,w,ML=cache[key];idx=acc(pr['indices']).astype(int)[:,0];u=np.unique(idx);remap=np.full(len(p),-1);remap[u]=np.arange(len(u))+nv
        x,y,s=RECT[mt['img']];pad=2/A;tu=np.clip(uv[u],0,1)
        U=np.stack([(x/A+pad)+tu[:,0]*(s/A-2*pad),(y/A+pad)+tu[:,1]*(s/A-2*pad)],1)
        if pr.get('targets'):  # face expressions -> game face states 1 hurt, 2 shout, 3 blink (morph indices from the VRM blendShapeMaster)
            dl=[sum(wt*acc(pr['targets'][k]['POSITION'])[u] for k,wt in st.items()) for st in FACES]
            MO.append((nv,[np.einsum('vij,vj->vi',ML[u],x)@FL for x in dl]))
        if 'HAIR' in mt['name']:  # hair is decimated as one mesh below
            g=np.zeros((len(u),18));g[np.arange(len(u)),ga[u]]+=w[u];g[np.arange(len(u)),gb[u]]+=1-w[u]
            HS.append((p[u],U,g,remap[idx].reshape(-1,3)-nv));continue
        if 'Face_00_SKIN' in mt['name']:SKR.append((nv,len(u)))  # skull, for fitting code-built head parts
        P_.append(p[u]);N_.append(q[u]);C_.append(np.tile(mt['col'],(len(u),1)));B_.append(np.stack([ga[u],gb[u],np.round(w[u]*255),np.full(len(u),1 if mt['noout'] else 0)],1));U_.append(U)
        F_.append(remap[idx])  # FL is a 180 deg turn, winding unchanged
        nv+=len(u)
# ---------- hair: Blender decimate (keeps UVs and weights) ----------
HAIRK=float(np.clip((25000-sum(len(f) for f in F_)/3)/sum(len(h[3]) for h in HS),.25,1));print('hair keep',round(HAIRK,2));  # whole fighter ~25k tris
BL=r'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe'
o=0;hp,hu,hg,hf=[],[],[],[]
for p_,U_h,g,f in HS:hp.append(p_);hu.append(U_h);hg.append(g);hf.append(f+o);o+=len(p_)
tmpd=os.path.join(ROOT,'tmp');os.makedirs(tmpd,exist_ok=True);hi,ho=os.path.join(tmpd,'hair_in.npz'),os.path.join(tmpd,'hair_out.npz')
np.savez(hi,p=np.concatenate(hp),uv=np.concatenate(hu),g=np.concatenate(hg),f=np.concatenate(hf))
import subprocess;subprocess.run([BL,'-b','--factory-startup','-P',os.path.join(ROOT,'models','decim.py'),'--',hi,ho,str(HAIRK)],check=True,capture_output=True)
H=np.load(ho);g=H['g'];o=np.argsort(-g,1);ga,gb=o[:,0],o[:,1];wa=g[np.arange(len(g)),ga];wb=g[np.arange(len(g)),gb];w=wa/np.maximum(wa+wb,1e-9)
P_.append(H['p']);N_.append(H['n']/np.linalg.norm(H['n'],axis=1,keepdims=True));C_.append(np.ones((len(g),3)));B_.append(np.stack([ga,gb,np.round(w*255),np.zeros(len(g))],1));U_.append(H['uv']);F_.append(H['f'].ravel()+nv);nv+=len(g)
P=np.concatenate(P_);Nn=np.concatenate(N_);C=np.concatenate(C_);B=np.concatenate(B_);U=np.concatenate(U_);F=np.concatenate(F_)
# scale so the neck sits at the game's head bone, feet on y=0
nk=FL@posed('neck');S=NECK_Y/(nk[1]-P[:,1].min());P=(P-[0,P[:,1].min(),0])*S
Y0=(FL@posed('neck'))[1]-NECK_Y/S
G=lambda b:(FL@posed(b)-[0,Y0,0])*S
JT=[None]*18;JT[0]=G('hips');JT[1]=G('spine');JT[2]=G('neck')
for s,side,o,q in((1,'left',3,9),(-1,'right',6,12)):
    sh=G(side+'UpperArm');la=np.linalg.norm(G(side+'LowerArm')-sh);lf=np.linalg.norm(G(side+'Hand')-G(side+'LowerArm'))
    JT[o]=sh;JT[o+1]=sh-[0,la,0];JT[o+2]=JT[o+1]-[0,lf,0]
    hp=G(side+'UpperLeg');lt=np.linalg.norm(G(side+'LowerLeg')-hp);ls=np.linalg.norm(G(side+'Foot')-G(side+'LowerLeg'))
    JT[q]=hp;JT[q+1]=hp-[0,lt,0];JT[q+2]=JT[q+1]-[0,ls,0]
BIND=[[0,.95,0],[0,1.06,0],[0,1.46,0]]+[None]*12+[[0,1.7,-.13],[0,1.66,-.33],[0,1.5,-.46]]
for i in (15,16,17):JT[i]=np.array(BIND[i])-BIND[2]+JT[2]
# self-checks: the A-pose in the mesh matches what rig() will build
for s,side,o in((1,'left',3),(-1,'right',6)):
    dv=G(side+'LowerArm')-G(side+'UpperArm');ang=math.degrees(math.atan2(abs(dv[0]),-dv[1]))
    assert abs(ang-46)<.5 and np.sign(dv[0])==s,(side,ang,dv)
assert P[:,2].mean()>-0.2 and JT[3][0]>0 and F.max()<nv<65536,(nv,)

# ---------- write ----------
e=lambda a,t:base64.b64encode(np.ascontiguousarray(a).astype(t).tobytes()).decode()
bio=io.BytesIO();ATL.save(bio,'WEBP',quality=90,method=6)
ml=MO[0][0];mn=MO[-1][0]+len(MO[-1][1][0])-ml;MD=np.zeros((3,mn,3))
for o,dl in MO:
    for k in range(3):MD[k,o-ml:o-ml+len(dl[k])]=dl[k]*S
assert all(o>=ml for o,_ in MO) and np.abs(MD).max()<.05,(ml,mn,np.abs(MD).max())  # morphs are small, contiguous face range
box=lambda Q:[round(float(v),4) for v in [*(Q.min(0)+Q.max(0))/2,*(Q.max(0)-Q.min(0))/2]]
HSK=box(P[np.concatenate([np.arange(o,o+n) for o,n in SKR])]);HAL=box(P[(B[:,0]==2)&(B[:,2]>=128)])  # centre, half size: skull and whole head incl. hair
R=dict(real=1,hs=HSK,ha=HAL,ml=int(ml),mn=int(mn),md=e(np.round(MD*12000),'<i2'),nv=int(nv),p=e(np.round(P*12000),'<i2'),n=e(np.round(Nn*127),'i1'),c=e(np.round(np.clip(C,0,1)*255),'u1'),
       b=e(B,'u1'),u=e(np.round(U*65535),'<u2'),f=e(F,'<u2'),J=[[round(float(x),4) for x in j] for j in JT],sx=round(float(JT[3][0]),4),hk=1,
       atl='data:image/webp;base64,'+base64.b64encode(bio.getvalue()).decode())
bp=os.path.join(ROOT,'bodies.js');s=open(bp,encoding='utf8').read();h,b=s.split('window.BODIES=',1)
BD=json.loads(b.strip().rstrip(';'));BD[FID]=R
open(bp,'w',encoding='utf8',newline='\n').write(h+'window.BODIES='+json.dumps(BD,separators=(',',':'))+';\n')
ATL.save(os.path.join(ROOT,'tmp',FID+'_atlas.png'))
print(FID,'verts',nv,'tris',len(F)//3,'atlas kB',len(bio.getvalue())//1024,'scale',round(S,3),'height',round(float(P[:,1].max()),3),'head',HSK,HAL,'joints',[list(map(lambda v:round(float(v),3),j)) for j in JT[:4]])
