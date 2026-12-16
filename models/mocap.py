"""CMU mocap (ASF/AMC) -> game pose keys (the 32 angles of PO in 3_game.js).
python models/mocap.py events <clip>        lists punch/kick peaks (time, limb, reach)
python models/mocap.py export               writes tmp/mocap_poses.json from PICK below
Clips live in models/src/mocap (CMU Graphics Lab Motion Capture Database, see ASSETS.md)."""
import sys,os,json,math
import numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SRC=os.path.join(ROOT,'models','src','mocap')

def rot(ax,a):
    c,s=math.cos(a),math.sin(a)
    return {'x':np.array([[1,0,0],[0,c,-s],[0,s,c]]),'y':np.array([[c,0,s],[0,1,0],[-s,0,c]]),'z':np.array([[c,-s,0],[s,c,0],[0,0,1]])}[ax]
def eul(v,order='xyz'):  # ASF euler, applied x then y then z: R = Rz Ry Rx
    R=np.eye(3)
    for k,a in zip(order,v):R=rot(k,math.radians(a))@R
    return R
def asf(path):
    B={};cur=None;H=[];sec=None
    for l in open(path):
        t=l.split()
        if not t:continue
        if t[0].startswith(':'):sec=t[0];continue
        if sec==':bonedata':
            if t[0]=='begin':cur={'dof':[]}
            elif t[0]=='end':B[cur['name']]=cur
            elif t[0]=='name':cur['name']=t[1]
            elif t[0]=='direction':cur['dir']=np.array(list(map(float,t[1:4])))
            elif t[0]=='length':cur['len']=float(t[1])
            elif t[0]=='axis':cur['C']=eul(list(map(float,t[1:4])),t[4].lower())
            elif t[0]=='dof':cur['dof']=t[1:]
        elif sec==':hierarchy' and t[0] not in('begin','end'):H.append((t[0],t[1:]))
    return B,H
def amc(path):
    F=[];f=None
    for l in open(path):
        t=l.split()
        if not t or t[0].startswith(('#',':')):continue
        if t[0].isdigit():f={};F.append(f)
        else:f[t[0]]=list(map(float,t[1:]))
    return F
def clip(name):
    B,H=asf(os.path.join(SRC,name.split('_')[0]+'.asf'));F=amc(os.path.join(SRC,name+'.amc'))
    kids={p:c for p,c in H};order=[];st=['root']
    while st:
        b=st.pop(0);order.append(b);st+=kids.get(b,[])
    par={c:p for p,cs in H for c in cs}
    out=[]
    for f in F:  # joint end positions per bone, y up
        r=f['root'];P={'root':np.array(r[:3])};R={'root':eul(r[3:6])}
        for b in order[1:]:
            d=B[b];v=f.get(b,[]);m=dict(zip(d['dof'],v));M=eul([m.get('rx',0),m.get('ry',0),m.get('rz',0)])
            R[b]=R[par[b]]@d['C']@M@d['C'].T;P[b]=P[par[b]]+d['len']*(R[b]@d['dir'])
        out.append(P)
    return out
J=lambda P:dict(hipL=P['lhipjoint'],hipR=P['rhipjoint'],root=P['root'],waist=P['lowerback'],neck=P['thorax'],head=P['head'],
    shL=P['lclavicle'],elL=P['lhumerus'],wrL=P['lradius'],shR=P['rclavicle'],elR=P['rhumerus'],wrR=P['rradius'],
    knL=P['lfemur'],anL=P['ltibia'],knR=P['rfemur'],anR=P['rtibia'])
nz=lambda v:v/max(np.linalg.norm(v),1e-9)
def frame(x,y):  # orthonormal columns: x kept as the side axis, y up-ish, z = x cross y (forward when x is the fighter's left)
    y=nz(y);x=nz(x-y*np.dot(x,y));return np.stack([x,y,np.cross(x,y)],1)
def limb(a,b,c,ref,back):  # upper segment a->b, lower b->c; local -y along a->b; returns frame and hinge angle about local x
    u=nz(b-a);f=nz(c-b);p=f-u*np.dot(f,u);p=p if np.linalg.norm(p)>.08 else ref;z=nz(-p if back else p)
    y=-u;z=nz(z-y*np.dot(z,y));W=np.stack([np.cross(y,z),y,z],1);fl=W.T@f
    return W,math.atan2(-fl[2],-fl[1])
def yxz(L):  # R = Ry Rx Rz, as M.trs builds it
    return [math.asin(-np.clip(L[1,2],-1,1)),math.atan2(L[0,2],L[2,2]),math.atan2(L[1,0],L[1,1])]
def pose(j,Ry):
    j={k:Ry@v for k,v in j.items()}
    W0=frame(j['hipL']-j['hipR'],j['waist']-j['root']);W1=frame(j['shL']-j['shR'],j['neck']-j['waist']);W2=frame(W1[:,0],j['head']-j['neck'])
    a=np.zeros(32);loc=lambda P,C:yxz(P.T@C)
    a[3:6]=yxz(W0);a[6:9]=loc(W0,W1);a[9:12]=loc(W1,W2)
    for s,sh,el,wr,i,e in(('L','shL','elL','wrL',12,15),('R','shR','elR','wrR',16,19)):
        W,t=limb(j[sh],j[el],j[wr],W1[:,2],False);v=loc(W1,W);a[i:i+3]=v if s=='L' else [v[0],-v[1],-v[2]];a[e]=t
    for s,hp,kn,an,i,k in(('L','hipL','knL','anL',20,23),('R','hipR','knR','anR',25,28)):
        W,t=limb(j[hp],j[kn],j[an],-W0[:,2],True);v=loc(W0,W);a[i:i+3]=v if s=='L' else [v[0],-v[1],-v[2]];a[k]=t
    return a
def heading(js,limbs):  # strike direction: horizontal reach of the given end effectors from the chest, at their peak (js: the frames around the pick)
    if limbs==['body']:  # face where the hips face, at the middle frame
        j=js[len(js)//2];v=np.cross(j['hipL']-j['hipR'],[0,1,0]);return rot('y',-math.atan2(v[0],v[2]))
    best=None
    for j in js:
        for e in limbs:
            v=j[e]-j['neck'];v[1]=0;n=np.linalg.norm(v)
            if best is None or n>best[0]:best=(n,v)
    v=best[1];return rot('y',-math.atan2(v[0],v[2]))  # rotates the strike onto +z
def events(name,fps=120):
    js=[J(P) for P in clip(name)];Ry=heading(js,['wrL','wrR','anL','anR'])
    for e in('wrL','wrR','anL','anR'):
        r=np.array([(Ry@(j[e]-j['neck']))[2] for j in js]);pk=[i for i in range(5,len(r)-5) if r[i]==r[i-5:i+6].max() and r[i]>np.percentile(r,90)]
        print(e,[(round(i/fps,2),round(float(r[i]),1)) for i in pk][:12])
# pose name -> (clip, impact time s, strike limb, mirror, windup: pick least reach in this many s before impact, else 0)
PICK={'idle':('14_01',3.4,'wrR',False,0),'idleB':('14_01',13.99,'wrR',False,.3),'jabR':('144_20',3.71,'wrR',False,0),
      'kickR':('144_05',6.8,'anR',False,0),'upper':('14_01',23.82,'wrR',False,0),
      'wJabR':('144_20',3.71,'wrR',False,.35),'wKickR':('144_05',6.46,'anR',False,0),'wUp':('14_01',23.82,'wrR',False,.3),
      'wHam':('79_01',.89,'wrR',False,0),'hammer':('79_01',1.05,'wrR',False,0),
      'airK':('90_05',2.42,'anL',True,0),'thr0':('113_24',2.93,'wrR',False,.5),'thr1':('113_24',2.93,'wrR',False,0),
      'slR0':('2_07',10.68,'wrR',False,0),'slR1':('2_07',10.88,'wrR',False,0),'slD0':('2_07',7.06,'wrR',False,0),'slD1':('2_07',7.26,'wrR',False,0),
      'slU0':('2_08',9.45,'wrR',False,0),'slU1':('2_08',9.85,'wrR',False,0),
      'down':('140_08',56/120,'anR',False,0),'up':('140_08',600/120,'body',False,0),
      'hitA':('104_13',309/120,'body',False,0),'hitC':('104_13',171/120,'body',False,0),'gbrk':('104_13',446/120,'body',False,0)}
EXAG=1.25;EXN=('idle','idleB','jabR')  # stances pushed further for an anime read; not kicks: euler scaling near 90 deg flips limbs
def mirror(a):  # same as mir() in 3_game.js
    o=a.copy()
    for i in(3,6,9):o[i+1]=-a[i+1];o[i+2]=-a[i+2]
    for x,y,n in((12,16,4),(20,25,5),(30,31,1)):o[x:x+n],o[y:y+n]=a[y:y+n].copy(),a[x:x+n].copy()
    return o
def export():
    cache={};out={}
    for name,(c,t,lim,mi,wu) in PICK.items():
        if c not in cache:cache[c]=[J(P) for P in clip(c)]
        js=cache[c];i=int(round(t*120));Ry=heading(js[i:i+1] if lim=='body' else js[max(0,i-240):i+240],[lim])
        if wu:i=min(range(i-int(wu*120),i-6),key=lambda k:(Ry@(js[k][lim]-js[k]['neck']))[2])
        a=pose(js[i],Ry);
        if name in EXN:a[3:12]*=EXAG;a[20:30]*=EXAG
        out[name]=[round(float(x),4) for x in (mirror(a) if mi else a)]
    os.makedirs(os.path.join(ROOT,'tmp'),exist_ok=True);json.dump(out,open(os.path.join(ROOT,'tmp','mocap_poses.json'),'w'))
    # write the poses into PO in 3_game.js as ps({...}) degrees, same key names as IX
    K=dict(r=3,s=6,n=9,la=12,ra=16,ll=20,rl=25);E=dict(le=15,re=19,lk=23,rk=28)
    g=os.path.join(ROOT,'3_game.js');src=open(g,encoding='utf8').read()
    for name,v in out.items():
        d=[round(math.degrees(x)) for x in v]
        body=','.join([f"{k}:[{d[i]},{d[i+1]},{d[i+2]}]" for k,i in K.items()]+[f"{k}:{d[i]}" for k,i in E.items()])
        i=src.index('\n '+name+':ps(');j=src.index('\n',i+1);src=src[:i]+'\n '+name+':ps({'+body+'}), // mocap'+src[j:]
    open(g,'w',encoding='utf8',newline='\n').write(src);print('patched',list(out))
if __name__=='__main__':
    if sys.argv[1]=='events':events(sys.argv[2])
    else:export()
