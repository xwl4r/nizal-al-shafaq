"""Renders the Android launcher icon from the game: python tools/icon.py
Background layer: the gold speed-line burst behind Haitham's ultimate. Foreground layer: his face in a ringed circle
whose diameter is 61% of the layer, inside the 66 dp safe zone of the 108 dp adaptive icon, so no launcher mask cuts it.
Writes android/app/src/main/res/mipmap-*/ic_launcher_{background,foreground}.png, ic_launcher.png and
ic_launcher_round.png (Android 7 and older), and android/play/icon-512.png for the Play listing."""
import base64,io,os
import pw
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
N=864
JS="""(bg)=>{const{G,Fi,PO,IDLE,CAM,EF,cv,render}=T;cv.width=cv.height=%d;T.ASP=1;G.ar=0;
const f=new Fi(0,0,null),g=new Fi(0,1,null);f.foe=g;g.foe=f;f.reset();f.p=[0,0,0];f.yaw=0;f.cur.set(PO[IDLE[f.d.id]]);f.cur.fill(0,3,12);f.cur[4]=.3;f.cur[10]=-.3;f.cur[16]=.5;f.cur[31]=1.5;f.face=2;f.fk();f.cloth(0);f.gk=1;
G.f=bg?[]:[f];G.sup=[];G.cbg=f.el;G.cbf=bg?null:f;G.t=2.4;G.lines=0;G.shake=0;G.flash[3]=0;G.dark=0;EF.length=0;
const h=f.pt(2,[0,.16,.04]);CAM.e=[h[0]+.16,h[1]+.03,h[2]+1.15];CAM.t=h;CAM.fov=bg?40:22;// aim at the head: the stance tilts it off the body's axis
CAM.fix=1;CAM.roll=0;CAM.sx=CAM.sy=0;render(%d,%d);G.cbg=null;CAM.fix=0;return cv.toDataURL('image/png')}"""%(N,N,N)
RES='android/app/src/main/res';DPI={'mdpi':1,'hdpi':1.5,'xhdpi':2,'xxhdpi':3,'xxxhdpi':4}
with sync_playwright() as p:
    b=pw.launch(p);pg=b.new_page(viewport={'width':400,'height':400});pg.add_init_script('window.STOP=true');pg.goto(pw.TEST);pg.wait_for_function('()=>!window.ATLW')
    im=lambda bg:Image.open(io.BytesIO(base64.b64decode(pg.evaluate(JS,bg).split(',')[1]))).convert('RGB')
    bgI,face=im(True),im(False);b.close()
S=432  # 108 dp at xxxhdpi
back=bgI.resize((S,S),Image.LANCZOS)
D=round(S*.61);ring=round(S*.022)
fg=Image.new('RGBA',(S,S),(0,0,0,0));c=(S-D)//2
m=Image.new('L',(D*4,D*4),0);ImageDraw.Draw(m).ellipse((0,0,D*4-1,D*4-1),fill=255);m=m.resize((D,D),Image.LANCZOS)
disc=face.resize((D,D),Image.LANCZOS).convert('RGBA');disc.putalpha(m)
r=Image.new('RGBA',(S*4,S*4),(0,0,0,0));dr=ImageDraw.Draw(r);o=c*4-ring*4
dr.ellipse((o,o,S*4-1-o,S*4-1-o),fill=(28,10,18,255));o2=c*4-ring*2;dr.ellipse((o2,o2,S*4-1-o2,S*4-1-o2),fill=(255,194,75,255))
fg.alpha_composite(r.resize((S,S),Image.LANCZOS));fg.alpha_composite(disc,(c,c))
for d,k in DPI.items():
    os.makedirs(f'{RES}/mipmap-{d}',exist_ok=True);n=round(108*k);L=round(48*k)
    back.resize((n,n),Image.LANCZOS).save(f'{RES}/mipmap-{d}/ic_launcher_background.png',optimize=True)
    fg.resize((n,n),Image.LANCZOS).save(f'{RES}/mipmap-{d}/ic_launcher_foreground.png',optimize=True)
    full=back.convert('RGBA');full.alpha_composite(fg);full=full.crop((S*18//108,S*18//108,S*90//108,S*90//108)).resize((L,L),Image.LANCZOS)  # visible 72 dp of the layers
    for nm,rad in[('ic_launcher',L*.18),('ic_launcher_round',L/2)]:
        mk=Image.new('L',(L*4,L*4),0);ImageDraw.Draw(mk).rounded_rectangle((0,0,L*4-1,L*4-1),rad*4,fill=255);q=full.copy();q.putalpha(mk.resize((L,L),Image.LANCZOS));q.save(f'{RES}/mipmap-{d}/{nm}.png',optimize=True)
os.makedirs('android/play',exist_ok=True)
pl=back.convert('RGBA');pl.alpha_composite(fg);pl.convert('RGB').resize((512,512),Image.LANCZOS).save('android/play/icon-512.png',optimize=True)
prev=Image.new('RGB',(S*3+40,S),(90,90,90));prev.paste(back,(0,0));pr=back.convert('RGBA');pr.alpha_composite(fg);prev.paste(pr.convert('RGB'),(S+20,0))
mk=Image.new('L',(S,S),0);ImageDraw.Draw(mk).ellipse((S*18//108,S*18//108,S*90//108,S*90//108),fill=255);cir=Image.new('RGB',(S,S),(90,90,90));cir.paste(pr.convert('RGB'),(0,0),mk);prev.paste(cir,(2*S+40,0))
prev.save('tmp/icon_preview.png');print('icons written; preview tmp/icon_preview.png (layers, full, circle mask)')
