"""Renders one fighter for a visual check: python tools/look.py [fighter index] [arena...] (default 0 = Haitham). Writes tmp/look_*_3d.png and a sheet per arena, tmp/sheet_a{n}.png
Per arena: wide, face, front/side/back, punch, kick, hurt, portrait framing and the awakening close-up."""
import sys,t
from PIL import Image
FI=int(sys.argv[1]) if len(sys.argv)>1 else 0
ars=[int(a) for a in sys.argv[2:]] or [0,1,2,3]
def cam(dist,h,ang,fov,ty,side=0):  # camera around fighter 0, ang 0 = in front of him
    return (f"const f=T.G.f[0],w=f.fwd(),a={ang},d=[w[0]*Math.cos(a)-w[2]*Math.sin(a),0,w[0]*Math.sin(a)+w[2]*Math.cos(a)];"
            f"T.CAM.e=[f.p[0]+d[0]*{dist}+w[2]*{side},{h},f.p[2]+d[2]*{dist}-w[0]*{side}];T.CAM.t=[f.p[0],{ty},f.p[2]];T.CAM.fov={fov};T.CAM.sx=T.CAM.sy=0;T.CAM.roll=0;")
N=['wide','face','front','side','back','punch','kick','hurt','portrait','ult']
shots=[]
for a in ars:
    s=f"T.S.me={FI};T.S.kind='quick';T.S.sp=-1;T.startFight(1,{a},1);T.run(2.6);const A=T.G.f[0],B=T.G.f[1];A.ai=B.ai=null;"
    near="B.p=[A.p[0]+A.fwd()[0]*1.1,0,A.p[2]+A.fwd()[2]*1.1];A.yaw=A.angTo();B.yaw=B.angTo();T.run(.05);"
    side=cam(2.6,1.1,1.5708,40,1.0)
    v={'wide':"",'face':cam(1.25,1.5,.35,30,1.5),'front':cam(3.2,1.1,0,38,1.0),'side':side,'back':cam(3.2,1.1,3.1416,38,1.0),
       'punch':near+"A.go('jabR');T.run(.14);"+side,'kick':near+"A.go('kickR');T.run(.2);"+side,'hurt':near+"B.go('jabR');T.run(.3);"+cam(2.6,1.1,.8,40,1.0),
       'portrait':cam(1.5,1.62,0,28,1.58,.28),'ult':"T.startCut(A);T.run(.6);"}
    shots+=[(f'look_f{FI}_a{a}_{k}',s+v[k]+"return A.st") for k in N]
t.run(shots,w=780,h=520,dpr=1)
for a in ars:
    o=Image.new('RGB',(390*5,260*2))
    for i,k in enumerate(N):o.paste(Image.open(f'tmp/look_f{FI}_a{a}_{k}_3d.png').resize((390,260)),((i%5)*390,(i//5)*260))
    o.save(f'tmp/sheet_f{FI}_a{a}.png')
