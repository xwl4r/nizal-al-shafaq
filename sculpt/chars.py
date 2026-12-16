import numpy as np
import sculpt as S
from sculpt import *
VX=.0105
full=((-.78,.05,-.2),(.78,1.56,.24))
def sk(*covers,eps=.004):
    """skin, removed where a garment covers it"""
    def f(c):
        d=S.skin(c)
        for cv in covers:d=np.maximum(d,-(cv(c)+.022))
        return d
    return f
def hands(g=1.,col=0):return dict(n='hands',f=lambda c:S.fist(c,g)[0],c=col,vx=.0062,box=((-.66,.84,-.07),(.66,1.16,.08)),ao=.9)
def shoes(col,up=0.,g=1.,sole=None):
    bx=((-.34,-.02,-.12),(.34,.3+up,.22));return dict(n='shoes',f=lambda c:S.shoe(c,up,g)[0],c=col,vx=.0085,box=bx,ao=.8)
def sole(col,up=0.,g=1.):
    def f(c):
        d,F=S.shoe(c,up,g);return np.maximum(d-.004,F[...,1]+.07)
    return dict(n='sole',f=f,c=col,vx=.0085,box=((-.34,-.02,-.12),(.34,.06,.22)),ao=.2,keep=.14)
def wrap(col,a,b,off=.007,rid=.0022,tp=0.):
    def f(c):
        s=c.s;d=S.arm(c)-off-tp*ss(a,b,s)-rid*np.sin(s*165+.9*np.sin(S.ang(c.A)*1+1));return S.band(c,d,s,a,b)
    return dict(n='wrap',f=f,c=col,vx=.0085,box=((-.66,.86,-.1),(.66,1.4,.11)),ao=.7)
def shin(col,a,b,off=.008,rid=.0024):
    def f(c):
        t=c.t;d=S.leg(c)-off-rid*np.sin(t*150+.9*np.sin(S.ang(c.L)+1));return S.band(c,d,t,a,b)
    return dict(n='shin',f=f,c=col,vx=.0085,box=((-.34,.05,-.14),(.34,.7,.12)),ao=.7)
def obi(col,lo=.965,hi=1.055,off=.02,knot=1,under=None):
    def f(c):
        rp_=.0035*np.sin(c.y*150+2*np.sin(S.ang(c.M)*1.5));d=S.coat(c,off)-rp_
        if under:d=np.minimum(d,under(c)-.007-rp_)
        d=S.smax(S.smax(d,lo-c.y+.02*(c.z>0)*0,.008),c.y-hi,.008)
        if knot:
            k=S.ell(c.P,(.0,(lo+hi)/2,.118),(.036,.03,.028));d=S.smin(d,k,.01)
            for sg in(-1,1):d=S.smin(d,S.cap(c.P,(0,(lo+hi)/2-.01,.12),(sg*.05+.02,.86,.128),.015,.02,(1,1,1.6)),.008)
        return d
    return dict(n='obi',f=f,c=col,vx=.0085,box=((-.2,.8,-.17),(.2,1.1,.2)),ao=.8)
CHARS={}
def acut(c,s0,inn=.088):
    "sleeve opening: cuts the arm, leaves the flank"
    return np.minimum(c.s-s0,inn+c.A[...,0])
def cap(c,off,fine=0):
    "sleeveless garment body that also wraps the top of the shoulder"
    k=('cap',off,fine)
    if k not in c.ca:c.ca[k]=S.smin(S.torso(c)-off if fine else S.coat(c,off),S.arm(c,0 if fine else 1)-off,.022)
    return c.ca[k]
def hole(c,s0,w=.0115):
    "rim of the armhole"
    return np.maximum(np.abs(c.s-s0)-w,-c.A[...,0]-.082)
def edge(n,fn,col,cond,off=.0045,vx=.0075,box=None,keep=.22):return dict(n=n,f=lambda c:np.maximum(fn(c)-off,cond(c)),c=col,vx=vx,box=box,ao=.3,keep=keep)
def add(id,**o):
    o.setdefault('fem',0);o.setdefault('ch',1.);CHARS[id]=o
# ---------------------------------------------------------------- Haitham: open vest, baggy trousers, glove
def h_vest(c,off=.013):
    d=cap(c,off)-.005*np.sin(S.ang(c.M)*5+c.y*16)*ss(1.25,1.05,c.y)-.004*np.sin(c.y*55+c.x*30)*ss(1.12,1.02,c.y)
    d=np.maximum(d,acut(c,.03,.082));d=np.maximum(d,.93-c.y);d=np.maximum(d,c.y-1.482)
    v=c.x-np.maximum(0,c.y-1.13)*.36;return np.maximum(d,-np.maximum(v,-c.z-.02))
def h_trim(c):
    v=c.x-np.maximum(0,c.y-1.13)*.36;d=cap(c,.013)-.0065;a=np.maximum(np.maximum(np.abs(v-.006)-.0135,-c.z-.02),1.05-c.y);b=hole(c,.022)
    e=np.minimum(a,b);e=np.minimum(e,np.maximum(np.abs(c.y-.945)-.014,0*c.y-1));return np.maximum(np.maximum(d,e),c.y-1.482)
hp=lambda c:S.pants(c,1.18,.66,1.,1.7)
add('haitham',sx=.209,m=1.15,am=1.25,ar=1.08,lm=1,lr=1,wa=.98,hp=1.,nk=1.02,hk=.9,layers=[
 dict(n='skin',f=sk(h_vest,hp,lambda c:np.maximum(S.leg(c),.6-c.t)),c=0xe0a673,vx=.0095,box=((-.66,.9,-.17),(.66,1.56,.19))),
 hands(1.12,lambda c:np.where((c.P[:,:1]>0),np.array(HXS(0x7a4526)),np.array(HXS(0xe0a673))).astype(np.float32)),
 dict(n='vest',f=h_vest,c=0xf1e6cd,vx=VX,box=((-.27,.9,-.2),(.27,1.51,.2))),
 dict(n='trim',f=h_trim,c=0x138a86,vx=.0075,box=((-.27,.9,-.2),(.27,1.51,.2)),ao=.3),
 obi(0x8c3b22,off=.029,under=hp),dict(n='pants',f=hp,c=0x14686d,vx=VX,box=((-.36,.2,-.2),(.36,1.06,.19))),shin(0xe9dcc2,.62,.83),shoes(0x5a3420,-.03,1.02),sole(0x2c1a12,-.03,1.02),wrap(0x7a4526,.3,.5,.011,.0015,.004)])
# ---------------------------------------------------------------- Jamra: fitted sleeveless top, shorts, long boots
def j_top(c):
    d=cap(c,.0065,1)-.0025*np.sin(c.y*60+S.ang(c.M)*2)*ss(1.16,1.04,c.y);d=np.maximum(d,acut(c,.008,.066));d=np.maximum(d,.95-c.y);return np.maximum(d,c.y-1.478)
def j_col(c):return S.band(c,S.neck(c)-.013,c.y,1.425,1.5)
def j_sh(c):
    d=S.smin(S.torso(c,1)-.01,S.leg(c,1)-.016-.006*np.sin(S.ang(c.L)*6+c.t*20)*ss(.04,.14,c.t),.03);d=np.maximum(d,c.t-.205);return np.maximum(d,c.y-1.0)
def j_boot(c):return np.maximum(S.leg(c)-.0085-.002*np.sin(c.t*70+S.ang(c.L)*2)*ss(.6,.75,c.t),np.maximum(.355+.03*np.cos(S.ang(c.L))*-1-c.t,c.t-.86))
add('jamra',fem=1,sx=.178,m=.55,am=.55,ar=.8,lm=.9,lr=.98,wa=.86,hp=1.03,nk=.82,hk=.93,layers=[
 dict(n='skin',f=sk(j_top,j_sh,j_boot),c=0xf7cfae,vx=.0095,box=((-.62,.45,-.17),(.62,1.56,.17))),hands(.96,0xf7cfae),
 dict(n='top',f=j_top,c=0x2b1a24,vx=.0095,box=((-.24,.92,-.17),(.24,1.5,.18))),edge('piping',j_top,0xd0342a,lambda c:np.maximum(np.abs(c.x-.084-.05*(c.y-1.1))-.0085,-.02-c.z),.0045,.007,((-.2,.95,-.05),(.2,1.5,.18))),edge('armhole',j_top,0xffb02e,lambda c:np.maximum(np.abs(c.s-.002)-.008,-c.A[...,0]-.066),.004,.007,((-.24,1.2,-.15),(.24,1.46,.15))),
 dict(n='collar',f=j_col,c=0xb8231f,vx=.0075,box=((-.1,1.39,-.1),(.1,1.53,.1))),
 dict(n='shorts',f=j_sh,c=0xb8231f,vx=.0095,box=((-.3,.68,-.17),(.3,1.03,.16))),edge('hem',j_sh,0xffb02e,lambda c:.186-c.t,.004,.0075,((-.3,.68,-.17),(.3,.8,.16))),
 obi(0xffb02e,.975,1.03,.012,0,j_sh),dict(n='boots',f=j_boot,c=0x2b1a24,vx=.0095,box=((-.34,.05,-.14),(.34,.62,.13))),edge('cuffs',lambda c:S.leg(c)-.0125,0xffb02e,lambda c:np.maximum(.352-.03*np.cos(S.ang(c.L))-c.t,c.t-.382+.03*np.cos(S.ang(c.L))),.004,.0075,((-.3,.5,-.14),(.3,.65,.13))),shoes(0x2b1a24,.0,.9),sole(0xffb02e,.0,.9),wrap(0xf4e6d4,.3,.5,.0055,.0016)])
# ---------------------------------------------------------------- Ghaith: giant, bare torso, fur
def g_vest(c):
    d=cap(c,.013)-.005*np.sin(S.ang(c.M)*6+c.y*12);d=np.maximum(d,acut(c,.01,.1));d=np.maximum(d,.94-c.y);d=np.maximum(d,c.y-1.46);v=c.x-.045-np.maximum(0,c.y-1.0)*.13;return np.maximum(d,-np.maximum(v,-c.z-.02))
gp=lambda c:S.pants(c,1.2,.62,1.,1.7)
def g_fur(c):
    a=S.ang(c.M,0,0);q=np.stack([c.x,c.y-1.43+.05*ss(0,.12,c.z),c.z+.012],-1);R=np.sqrt((q[...,0]/1.28)**2+(q[...,2]*1.25)**2);d=np.sqrt((R-.145)**2+(q[...,1]*.9)**2)-.056
    return d-.011*np.sin(a*15)*np.cos(c.y*60+a*4)-.006*np.sin(a*29+c.y*70)
def g_cuff(c):
    d=S.band(c,S.leg(c)-.035,c.t,.60,.675);a=S.ang(c.L);return d*.8-.006*np.sin(a*6+c.t*40+1.2*np.sin(a*2))-.003*np.sin(a*13-c.t*60)
add('ghaith',sx=.238,m=1.35,am=1.5,ar=1.24,lm=1.25,lr=1.16,wa=1.17,hp=1.14,ch=1.17,nk=1.32,hk=.88,layers=[
 dict(n='skin',f=sk(gp,lambda c:g_vest(c)+.006,lambda c:np.maximum(S.leg(c),.55-c.t)),c=0x9a6242,vx=.0098,box=((-.7,.9,-.2),(.7,1.56,.22))),
 dict(n='vest',f=g_vest,c=0x23406b,vx=VX,box=((-.3,.9,-.21),(.3,1.5,.2))),dict(n='fur',f=g_fur,c=0xeef3f6,vx=.0095,box=((-.28,1.3,-.22),(.28,1.54,.2)),ao=.9),
 obi(0xd9e6ef,.965,1.05,.02,1,gp),dict(n='pants',f=gp,c=0x2a3348,vx=VX,box=((-.4,.22,-.22),(.4,1.06,.21))),
 dict(n='cuff',f=g_cuff,c=0xeef3f6,vx=.0095,box=((-.36,.2,-.17),(.36,.4,.16)),ao=.8),dict(n='calf',f=lambda c:S.band(c,S.leg(c)-.012,c.t,.63,.86),c=0x49607e,vx=.0095,box=((-.34,.05,-.15),(.34,.36,.12))),shoes(0x49607e,.0,1.16),sole(0x1e2a3c,.0,1.16)])
# ---------------------------------------------------------------- Layl: fitted suit, plates, loose trousers
def l_suit(c):
    d=S.smin(S.torso(c),S.arm(c)-0,.032)-.006-.0028*np.sin(c.s*75+S.ang(c.A)*2)*ss(.2,.25,c.s)*ss(.33,.28,c.s);d=np.maximum(d,c.s-.49);d=np.maximum(d,.93-c.y);return np.maximum(d,c.y-1.5)
def l_plate(c):
    d=S.coat(c,.018);y=c.y;e=np.maximum(np.maximum(c.x-.112-.05*(y-1.2),y-1.375+.5*np.maximum(0,.05-c.x)),1.165+.25*c.x-y);e=np.maximum(e,-c.z);return S.smax(d,e,.008)
def l_pad(c):
    q=c.A;d=S.ell(q,(.02,-.045,0),(.066,.085,.082));return np.maximum(np.maximum(d,-S.ell(q,(-.012,-.05,0),(.064,.1,.072))),np.maximum(c.s-.1,-q[...,0]-.012))
lp=lambda c:S.pants(c,1.04,.68,.95,1.6)
def l_grv(c):return S.band(c,S.arm(c)-.014,c.s,.325,.5)
add('layl',sx=.203,m=1.02,am=1.1,ar=1.,lm=.95,lr=.96,wa=.93,hp=.98,nk=1.,hk=.92,layers=[
 dict(n='neck',f=lambda c:S.band(c,S.neck(c),c.y,1.44,1.56),c=0xe9d2c4,vx=.0095,box=((-.1,1.4,-.1),(.1,1.58,.1))),hands(1.06,0xe9d2c4),
 dict(n='suit',f=l_suit,c=0x2e2440,vx=.0098,box=((-.66,.88,-.17),(.66,1.53,.19))),dict(n='plate',f=l_plate,c=0x5f4a86,vx=.0085,box=((-.2,1.1,-.02),(.2,1.42,.2)),ao=.6),edge('ridge',l_plate,0x9d8fc0,lambda c:np.abs(c.x)-.0075,.005,.007,((-.03,1.1,-.02),(.03,1.42,.2))),
 dict(n='pads',f=l_pad,c=0x5f4a86,vx=.0085,box=((-.34,1.22,-.12),(.34,1.5,.12)),ao=.5),dict(n='greave',f=l_grv,c=0x5f4a86,vx=.0085,box=((-.66,.86,-.1),(.66,1.3,.1)),ao=.5),edge('grim',l_grv,0x9d8fc0,lambda c:np.minimum(np.abs(c.s-.336),np.abs(c.s-.489))-.0095,.004,.0075,((-.66,.86,-.1),(.66,1.3,.1))),
 obi(0x9d8fc0,.97,1.045,.016,0,lp),dict(n='pants',f=lp,c=0x35284a,vx=VX,box=((-.34,.18,-.2),(.34,1.06,.18))),shin(0x5f4a86,.62,.84,.008,.0026),shoes(0x1b1524,-.02,.98),sole(0x9d8fc0,-.02,.98)])
# ---------------------------------------------------------------- Raad: bare torso, open vest, hakama
def r_vest(c):
    d=cap(c,.012)-.004*np.sin(S.ang(c.M)*6+c.y*14);d=np.maximum(d,acut(c,.034,.082));d=np.maximum(d,1.02-c.y);d=np.maximum(d,c.y-1.485);v=c.x-.088-.14*(c.y-1.1)*(c.y<1.3)-.028*(c.y>=1.3);return np.maximum(d,-np.maximum(v,-c.z-.015))
def r_trim(c):
    v=c.x-.088-.14*(c.y-1.1)*(c.y<1.3)-.028*(c.y>=1.3);d=cap(c,.012)-.006;a=np.maximum(np.abs(v-.004)-.0115,-c.z-.02);b=hole(c,.027);e=np.minimum(np.minimum(a,b),np.abs(c.y-1.034)-.013+10*((v<-.01)&(c.z>0)));return np.maximum(np.maximum(d,e),np.maximum(c.y-1.485,1.02-c.y))
rp=lambda c:S.pants(c,1.4,.74,1.04,2.1)
add('raad',sx=.213,m=1.2,am=1.3,ar=1.1,lm=1,lr=1,wa=.96,hp=1.,nk=1.05,hk=.9,layers=[
 dict(n='skin',f=sk(rp,r_vest),c=0xc98e63,vx=.0095,box=((-.66,.93,-.17),(.66,1.56,.19))),hands(1.12,0xc98e63),dict(n='vest',f=r_vest,c=0x1a1c28,vx=VX,box=((-.28,.98,-.2),(.28,1.51,.2))),dict(n='trim',f=r_trim,c=0xff4f9a,vx=.0075,box=((-.28,.98,-.2),(.28,1.51,.2)),ao=.2),
 obi(0xb5265f,.965,1.06,.02,1,rp),dict(n='hakama',f=rp,c=0xe6dfd3,vx=.0115,box=((-.42,.14,-.23),(.42,1.07,.22))),dict(n='calf',f=lambda c:S.band(c,S.leg(c)-.01,c.t,.68,.86),c=0x1a1c28,vx=.0095,box=((-.34,.05,-.14),(.34,.3,.12))),shoes(0x1a1c28,-.02,1.03),sole(0xd8a640,-.02,1.03),wrap(0xe6dfd3,.27,.5,.006,.0024),
 dict(n='bracer',f=lambda c:S.smax(S.smax(S.arm(c)-.016,.35-c.s,.006),c.s-.47,.006),c=0xd8a640,vx=.0085,box=((-.66,.86,-.1),(.66,1.3,.1)),ao=.5)])
# ---------------------------------------------------------------- Reem: short-sleeved tunic, leggings
def e_top(c):
    a=S.arm(c,1)-.014-.005*np.sin(S.ang(c.A)*5+c.s*40);a=np.maximum(a,c.s-.125);d=S.smin(S.torso(c)-.008-.003*np.sin(c.y*55+S.ang(c.M)*2)*ss(1.16,1.04,c.y),a,.025);d=np.maximum(d,.95-c.y);return np.maximum(d,c.y-1.478)
def e_trim(c):
    t=S.torso(c)-.0135;a=np.maximum(np.maximum(c.x-.034,-c.z),.96-c.y);d=np.maximum(np.maximum(t,a),c.y-1.43);s=S.band(c,S.arm(c,1)-.021,c.s,.106,.13);return np.minimum(d,s)
def e_leg(c):
    d=S.smin(S.leg(c),S.torso(c),.03)-.0055-.0022*np.sin(c.t*80+S.ang(c.L)*2)*ss(.34,.4,c.t)*ss(.52,.46,c.t);d=np.maximum(d,c.y-1.0);return np.maximum(d,c.t-.66)
def e_boot(c):return S.band(c,S.leg(c)-.012-.003*np.sin(c.t*62+S.ang(c.L)),c.t,.53+0*c.t-.025*np.cos(S.ang(c.L)),.86)
add('reem',fem=1,sx=.176,m=.5,am=.55,ar=.78,lm=.95,lr=.98,wa=.86,hp=1.02,nk=.8,hk=.93,layers=[
 dict(n='skin',f=sk(e_top,e_leg),c=0xf0c9a4,vx=.0095,box=((-.62,.95,-.12),(.62,1.56,.14))),hands(.96,0xf0c9a4),dict(n='top',f=e_top,c=0xeef1ea,vx=.0098,box=((-.34,.92,-.17),(.34,1.5,.18))),dict(n='trim',f=e_trim,c=0x2fae84,vx=.0075,box=((-.34,.92,-.14),(.34,1.5,.18)),ao=.3),
 dict(n='collar',f=lambda c:S.band(c,S.neck(c)-.013,c.y,1.425,1.498),c=0x2fae84,vx=.0075,box=((-.1,1.39,-.1),(.1,1.53,.1))),obi(0xd9a441,.975,1.025,.014,0,e_leg),dict(n='legs',f=e_leg,c=0x1d4f49,vx=.0098,box=((-.3,.24,-.17),(.3,1.02,.15))),
 dict(n='boots',f=e_boot,c=0xeef1ea,vx=.0095,box=((-.34,.05,-.15),(.34,.46,.13))),edge('cuffs',e_boot,0x2fae84,lambda c:c.t-.552+.025*np.cos(S.ang(c.L)),.004,.0075,((-.3,.34,-.15),(.3,.47,.13))),shoes(0xeef1ea,0,.9),sole(0x2fae84,0,.9),wrap(0x1d4f49,.31,.5,.0055,.0016)])
