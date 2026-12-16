# Offline sculptor: signed-distance anatomy -> smooth skinned meshes -> ../bodies.js
import numpy as np, base64, sys, time, ctypes
QEM=ctypes.CDLL('/tmp/qem.so')  # g++ -O3 -shared -fPIC -o /tmp/qem.so qem.cpp
from skimage.measure import marching_cubes
TH=np.radians(46);PH=np.radians(8);SY=1.392;HY=.93;HX=.092
L1,L2=.268,.245;T1,T2=.42,.42
f4=np.float32
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def ln(v):return np.sqrt((v*v).sum(-1))
def rot(q,rx=0,ry=0,rz=0):
    if rz:c,s=np.cos(rz),np.sin(rz);q=np.stack([q[...,0]*c+q[...,1]*s,-q[...,0]*s+q[...,1]*c,q[...,2]],-1)
    if rx:c,s=np.cos(rx),np.sin(rx);q=np.stack([q[...,0],q[...,1]*c+q[...,2]*s,-q[...,1]*s+q[...,2]*c],-1)
    if ry:c,s=np.cos(ry),np.sin(ry);q=np.stack([q[...,0]*c-q[...,2]*s,q[...,1],q[...,0]*s+q[...,2]*c],-1)
    return q
def ell(P,c,r,**k):
    q=rot(P-np.array(c,f4),**k);r=np.array(r,f4);a=ln(q/r);b=ln(q/(r*r))+1e-9;return a*(a-1)/b
def cap(P,a,b,ra,rb,sc=(1,1,1)):
    s=np.array(sc,f4);a=np.array(a,f4)*s;b=np.array(b,f4)*s;p=P*s-a;d=b-a;h=np.clip((p@d)/(d@d),0,1)
    return (ln(p-h[...,None]*d)-(ra+(rb-ra)*h))/max(sc)
class C:
    def __init__(c,P,o):
        c.P=P;c.o=o;x=np.abs(P[...,0]);c.M=np.stack([x,P[...,1],P[...,2]],-1);c.x=x;c.y=P[...,1];c.z=P[...,2]
        def loc(ox,oy,t):
            dx=x-ox;dy=c.y-oy;return np.stack([dx*np.cos(t)+dy*np.sin(t),-dx*np.sin(t)+dy*np.cos(t),c.z],-1)
        c.A=loc(o['sx'],SY,TH);c.L=loc(HX,HY,PH);c.s=-c.A[...,1];c.t=-c.L[...,1];c.ca={}
def torso(c,soft=0):
    k=('t',soft)
    if k in c.ca:return c.ca[k]
    o=c.o;M=c.M;P=c.P;m=o['m'];sx=o['sx']/.205;wa=o['wa'];hp=o['hp'];ch=o.get('ch',1);fem=o['fem'];K=.05 if soft else .034;k2=.05 if soft else .017
    d=ell(M,(0,.93,-.006),(.128*hp,.1,.094))
    d=smin(d,ell(M,(0,1.075,-.002),(.112*wa,.135,.084*(.9+.1*wa))),K*1.2)
    d=smin(d,ell(M,(0,1.275,-.012),(.147*sx,.165,.104*ch)),K*1.5)
    d=smin(d,ell(M,(.085*sx,1.385,-.03),(.085*sx,.052,.056)),K)
    d=smin(d,cap(M,(.02,1.49,-.02),(.15*sx,1.415,-.025),.036*o['nk'],.034*(.7+.3*m)),K)
    d=smin(d,ell(M,(.105*sx,1.235,-.045),(.052*(.6+.4*m),.135,.06),rz=-.18),K)
    d=smin(d,ell(M,(.055*hp,.905,-.052),(.07*hp,.078,.058)),K)
    if fem:
        d=smin(d,ell(M,(.068,1.285,.066),(.058,.06,.05)),.03)
    else:
        e=ell(M,(.073*sx,1.318,.062*ch),(.082*sx,.056,.044*(.55+.45*m)),rz=.16);d=smin(d,e,k2)
        if not soft:
            d=smax(d,-cap(M,(0,1.25,.122*ch),(0,1.39,.1*ch),.006,.008),.022)
    if not soft:
        ab=1.
        for y,ry in((1.2,.024),(1.142,.026),(1.082,.028),(1.018,.036)):
            ab=np.minimum(ab,ell(M,(.034*wa,y,.072*(.92+.08*wa)+(.006 if y>1.1 else 0)),(.034*wa,ry,.022*(.4+.6*m)),rz=.05))
        if not fem or m>.5:d=smin(d,ab,.012 if not fem else .024)
        d=smax(d,-cap(M,(0,.99,.098),(0,1.24,.1),.004,.004),.014*m+.004)
        d=smin(d,ell(M,(.092*wa,1.075,.022),(.034,.08,.05),rz=-.1,rx=.25),.018)
        for i,(y,z) in enumerate(((1.235,.05),(1.2,.046),(1.165,.04))):
            if not fem:d=smin(d,ell(M,(.126*sx-.008*i,y,z),(.014,.016,.03),rx=-.5),.012)
        d=smax(d,-cap(M,(0,1.0,-.094),(0,1.4,-.112),.009,.009),.03)
        d=smin(d,ell(M,(.062*sx,1.325,-.092),(.052,.07,.026*m+.004),rz=.3),.02)
        d=smin(d,cap(M,(.018,1.452,.028),(.15*sx,1.43,.012),.0105,.011),.014)
    c.ca[k]=d;return d
def coat(c,off=.012):
    "loose garment over the torso that never lets the muscles poke through"
    k=('co',off)
    if k not in c.ca:c.ca[k]=smin(torso(c,1)-off,torso(c)-off*.55,.012)
    return c.ca[k]
def neck(c):
    o=c.o;n=o['nk'];M=c.M;d=cap(M,(0,1.4,-.022),(0,1.56,.0),.058*n,.05*n);d=smin(d,cap(M,(.046*n,1.535,-.026),(.014,1.445,.034),.0135,.0125),.012);return d
def arm(c,soft=0):
    k=('a',soft)
    if k in c.ca:return c.ca[k]
    o=c.o;A=c.A;m=o['am'];g=o['ar'];k1=.05 if soft else .02;kk=.04 if soft else .011;fem=o['fem']
    d=cap(A,(-.006,.0,0),(0,-L1,0),.047*g,.036*g)
    d=smin(d,ell(A,(.006,-.035,-.0),(.056*(.65+.35*m)*g,.088,.062*(.7+.3*m)*g)),k1)
    d=smin(d,ell(A,(-.002,-.155,.02),(.033*(.6+.4*m)*g,.072,.034*(.5+.5*m)*g)),kk)
    d=smin(d,ell(A,(.008,-.14,-.021),(.033*(.6+.4*m)*g,.092,.031*(.5+.5*m)*g)),kk)
    d=smin(d,cap(A,(0,-L1,0),(0,-L1-L2,0),.035*g,.0245*g),.02)
    d=smin(d,ell(A,(.013,-L1-.055,.012),(.03*(.6+.4*m)*g,.082,.03*(.6+.4*m)*g),rz=.1),kk+.003)
    d=smin(d,ell(A,(-.011,-L1-.065,-.004),(.028*(.6+.4*m)*g,.08,.029*(.6+.4*m)*g),rz=-.08),kk+.003)
    d=smin(d,ell(A,(0,-L1+.004,-.024),(.017,.022,.016)),.014)
    c.ca[k]=d;return d
def leg(c,soft=0):
    k=('l',soft)
    if k in c.ca:return c.ca[k]
    o=c.o;L=c.L;m=o['lm'];g=o['lr'];k1=.05 if soft else .024;kk=.04 if soft else .014
    d=cap(L,(0,.0,-.004),(0,-T1,0),.084*g,.05*g)
    d=smin(d,ell(L,(.012,-.17,.026),(.058*g,.16,.05*(.6+.4*m)*g)),k1)
    d=smin(d,ell(L,(-.026,-.335,.024),(.027*g,.058,.028*(.5+.5*m)*g)),kk);d=smin(d,ell(L,(.03,-.3,.02),(.026*g,.075,.03*(.5+.5*m)*g)),kk)
    d=smin(d,ell(L,(0,-.2,-.034),(.052*g,.15,.046*(.6+.4*m)*g)),k1)
    d=smin(d,ell(L,(0,-T1+.002,.022),(.036*g,.042,.034*g)),.016)
    d=smin(d,cap(L,(0,-T1,0),(0,-T1-T2+.02,-.004),.043*g,.03*g),.024)
    d=smin(d,ell(L,(.014,-T1-.115,-.026),(.035*g,.09,.036*(.6+.4*m)*g)),kk);d=smin(d,ell(L,(-.016,-T1-.125,-.024),(.032*g,.085,.034*(.6+.4*m)*g)),kk)
    c.ca[k]=d;return d
def body(c,soft=0):
    k=('b',soft)
    if k in c.ca:return c.ca[k]
    d=smin(torso(c,soft),arm(c,soft),.05 if soft else .032);d=smin(d,leg(c,soft),.05 if soft else .03);c.ca[k]=d;return d
def skin(c):return smin(body(c),neck(c),.03)
def ang(q,ox=0,oz=0):return np.arctan2(q[...,0]-ox,q[...,2]-oz)
def pants(c,w=1.,end=.70,blouse=1.,fold=1.):
    L=c.L;d=ell(c.M,(0,.955,-.006),(.139*c.o['hp'],.085,.104));g=c.o['lr']
    q=cap(L,(.004,0,-.002),(.01*w,-.36,.004),.1*g*(.6+.4*w),.088*g*w);q=smin(q,cap(L,(.01*w,-.36,.004),(.006,-end+.1,-.004),.088*g*w,.085*g*w*blouse),.05);q=smin(q,cap(L,(.006,-end+.1,-.004),(0,-end,-.002),.076*g*w*blouse,.044*g),.03)
    a=ang(L);t=c.t
    f=.0075*np.sin(a*6+t*11+1.3*np.sin(t*9))*ss(.12,.3,t)*(1-ss(end-.1,end,t))
    f=f+.0065*np.sin(t*44+2.2*np.sin(a*2+.6))*ss(.3,.42,t)*(1-ss(.5,.6,t))*(.5+.5*np.cos(a-2.6))
    f=f+.009*np.sin(t*58+1.6*np.sin(a*3))*ss(end-.17,end-.07,t)
    f=f+.006*np.sin(t*40+a*3)*(1-ss(.05,.16,t))*(.5+.5*np.cos(a))
    q=np.maximum(q-f*fold,.006-c.x+.06*ss(.86,.94,c.y));d=smin(d,q,.03);return d
def cutarm(d,c,s0):return np.maximum(d,c.s-s0)
def band(c,d,u,lo,hi):return np.maximum(np.maximum(d,lo-u),u-hi)
def shoe(c,up=.0,g=1.):# in foot frame (origin ankle)
    F=c.L.copy();F[...,1]+=T1+T2
    d=cap(F,(0,.05+up,-.006),(0,-.035,-.008),.041*g,.042*g);d=smin(d,ell(F,(0,-.052,-.04),(.038*g,.042,.047*g)),.02);d=smin(d,cap(F,(0,-.045,0),(.003,-.062,.115),.04*g,.034*g,(1,1.15,1)),.03);d=smin(d,ell(F,(.004,-.066,.135),(.045*g,.03,.052*g)),.02)
    return np.maximum(d,-(F[...,1]+.09)),F
def fist(c,g=1.):
    H=c.A.copy();H[...,1]+=L1+L2;H=H/g
    d=cap(H,(0,.03,0),(0,-.02,0),.024,.026,(1,1,.85));q=np.abs(H-np.array((.002,-.052,.0),f4))-np.array((.0125,.032,.0335),f4);b=ln(np.maximum(q,0))+np.minimum(q.max(-1),0)-.0125;d=smin(d,b,.02)
    fg=9.
    for i,z in enumerate((.031,.0105,-.0105,-.0305)):
        l=1. if i<3 else .88;a=(.013,-.083+.004*(i==3),z);p1=(-.016*l,-.101*1+.004*(i==3),z*1.02);p2=(-.041*l,-.078,z*.98);p3=(-.026*l,-.06,z*.96)
        e=cap(H,a,p1,.0125,.0118);e=smin(e,cap(H,p1,p2,.0116,.0108),.004);e=smin(e,cap(H,p2,p3,.0106,.0095),.004);fg=smin(fg,e,.0025)
    d=smin(d,fg,.006);t=cap(H,(0,-.022,.03),(-.02,-.048,.047),.0155,.0145);t=smin(t,cap(H,(-.02,-.048,.047),(-.044,-.068,.033),.0138,.011),.005);d=smin(d,t,.006)
    return d*g,H
# ------------------------------------------------------------ weights
def weights(V,o):
    c=C(V,o);n=len(V);b0=np.zeros(n,np.uint8);b1=np.zeros(n,np.uint8);w=np.ones(n,f4);R=V[:,0]<0
    y=V[:,1];wc=ss(1.0,1.17,y);b0[:]=1;b1[:]=0;w=wc.copy()
    hd=y>1.44;wh=ss(1.46,1.535,y);k=hd&(c.x<.1);b0[k]=2;b1[k]=1;w[k]=wh[k]
    s=c.s;in_=-c.A[...,0];wa=ss(-.045,.095,s)*ss(.135,.06,in_)
    k=(wa>.002)&(y>.6);ua=np.where(R,6,3);b0[k]=ua[k];b1[k]=1;w[k]=wa[k]
    k=k&(s>L1-.11);we=ss(L1-.045,L1+.045,s);b0[k]=(ua+1)[k];b1[k]=ua[k];w[k]=we[k]
    k=k&(s>L1+L2-.06);ww=ss(L1+L2-.022,L1+L2+.016,s);b0[k]=(ua+2)[k];b1[k]=(ua+1)[k];w[k]=ww[k]
    t=c.t;wl=ss(-.05,.115,t)*ss(-.002,.06,c.x);k=(y<1.02)&(wl>.002)&~(wa>.002);ul=np.where(R,12,9);b0[k]=ul[k];b1[k]=0;w[k]=wl[k]
    k=k&(t>T1-.15);wk=ss(T1-.065,T1+.065,t);b0[k]=(ul+1)[k];b1[k]=ul[k];w[k]=wk[k]
    k=k&(t>T1+T2-.1);wf=ss(T1+T2-.04,T1+T2+.012,t);b0[k]=(ul+2)[k];b1[k]=(ul+1)[k];w[k]=wf[k]
    return b0,b1,w
# ------------------------------------------------------------ mesher
def mesh(fn,o,lo,hi,vx,keep=.2):
    lo=np.array(lo,f4);hi=np.array(hi,f4);n=np.ceil((hi-lo)/vx).astype(int)+1
    ax=[lo[i]+vx*np.arange(n[i],dtype=f4) for i in range(3)];G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3);D=np.empty(len(G),f4)
    for i in range(0,len(G),400000):D[i:i+400000]=fn(C(G[i:i+400000],o))
    D=D.reshape(n)
    if D.min()>0:return None
    D=np.pad(D,1,constant_values=.05);V,F,_,_=marching_cubes(D,0.);V=(V-1)*vx+lo;V=V.astype(f4)
    e=.0016
    def grad(V):
        g=np.empty_like(V)
        for a in range(3):
            d=np.zeros(3,f4);d[a]=e;g[:,a]=fn(C(V+d,o))-fn(C(V-d,o))
        return g/(ln(g)[:,None]+1e-12)
    for _ in range(2):V=V-grad(V)*np.clip(fn(C(V,o)),-vx,vx)[:,None]*.9
    V=np.ascontiguousarray(V,f4);F=np.ascontiguousarray(F,np.int32);n=QEM.simplify(V.ctypes.data_as(ctypes.c_void_p),len(V),F.ctypes.data_as(ctypes.c_void_p),len(F),int(len(F)*keep));F=F[:n];u=np.unique(F);mp=np.zeros(len(V),np.int32);mp[u]=np.arange(len(u));V=V[u];F=mp[F]
    V=V-grad(V)*np.clip(fn(C(V,o)),-.003,.003)[:,None]
    N=grad(V);ao=np.zeros(len(V),f4)
    for h,wt in((.012,.5),(.028,.5)):ao+=wt*np.clip(1-fn(C(V+N*h,o))/h,0,1)
    return V.astype(f4),N.astype(f4),F.astype(np.int32),ao
def decimate(V,N,F,ao,keep):return V,N,F,ao
HXS=lambda h:((h>>16)&255,(h>>8)&255,h&255)
if __name__=='__main__':
    sys.modules['sculpt']=sys.modules['__main__'];from chars import CHARS
    only=sys.argv[1].split(',') if len(sys.argv)>1 else None
    import os,json
    cache='/tmp/bodies_cache.json';out=json.load(open(cache)) if os.path.exists(cache) else {}
    mesh_ok={}
    for id,o in CHARS.items():
        if only and id not in only:continue
        t0=time.time();Vs,Ns,Cs,As,Fs=[],[],[],[],[];nv=0
        for L in o['layers']:
            r=mesh(L['f'],o,*L['box'],L['vx'],L.get('keep',.2))
            if r is None:print('empty',id,L['n']);continue
            V,N,F,ao=r;c=C(V,o);col=L['c'];K=col(c) if callable(col) else np.tile(np.array(HXS(col),f4),(len(V),1))
            ao=np.clip(ao*L.get('ao',1.),0,1);print(f"  {id}:{L['n']} {len(V)}v {len(F)}f",end='');Vs.append(V);Ns.append(N);Cs.append(K);As.append(ao);Fs.append(F+nv);nv+=len(V)
        # drop triangles buried inside another layer, then compact
        fns=[L['f'] for L in o['layers'] if 1]
        nV,nN,nC,nA,nF,off=[],[],[],[],[],0
        for i,V in enumerate(Vs):
            F=Fs[i]-sum(len(x) for x in Vs[:i]);bur=np.zeros(len(V),bool);c=C(V,o)
            for j,L in enumerate(o['layers']):
                if j!=i:bur|=L['f'](c)<-L.get('bury',.011)
            F=F[~bur[F].all(1)];u=np.unique(F);mp=np.full(len(V),-1);mp[u]=np.arange(len(u));nV.append(V[u]);nN.append(Ns[i][u]);nC.append(Cs[i][u]);nA.append(As[i][u]);nF.append(mp[F]+off);off+=len(u)
        Vs,Ns,Cs,As,Fs=nV,nN,nC,nA,nF
        V=np.concatenate(Vs);N=np.concatenate(Ns);K=np.concatenate(Cs);A=np.concatenate(As);F=np.concatenate(Fs);b0,b1,w=weights(V,o);print(f'\n{id} total {len(V)}v {len(F)}f {time.time()-t0:.1f}s')
        assert len(V)<65536
        enc=lambda a:base64.b64encode(a.tobytes()).decode()
        out[id]=dict(p=enc(np.round(V*12000).astype('<i2')),n=enc(np.round(N*127).astype('i1')),c=enc(np.clip(K,0,255).astype('u1')),b=enc(np.stack([b0,b1,np.round(w*255).astype('u1'),np.round(A*255).astype('u1')],-1).astype('u1')),f=enc(F.astype('<u2')),sx=o['sx'],hk=o['hk'],nv=len(V))
    json.dump(out,open(cache,'w'))
    open('../bodies.js','w').write('// Generated by sculpt/sculpt.py: smooth skinned bodies for the fighters.\nwindow.BODIES='+json.dumps({k:out[k] for k in CHARS if k in out},separators=(',',':'))+';\n')
    print('bodies.js',os.path.getsize('../bodies.js')//1024,'KB')
