"""Pre-renders the six fighter portraits (HUD, fighter cards, assist button) into img/<id>.webp.
Run it again after changing how a fighter looks: python tools/portraits.py
The game loads these files at startup instead of rendering six WebGL frames itself."""
import base64,io,os
import pw
from playwright.sync_api import sync_playwright
from PIL import Image
N=384  # render size; saved at 256 px, sharp enough for the 54 px HUD circle and the fighter cards on a 3x screen
JS="""()=>{const{G,CH,Fi,PO,IDLE,CAM,EF,cv,render}=T,out=[];cv.width=cv.height=%d;T.ASP=1;G.ar=0;
for(let i=0;i<CH.length;i++){const f=new Fi(i,0,null),g=new Fi(i,1,null);f.foe=g;g.foe=f;f.reset();f.p=[0,0,0];f.yaw=0;f.cur.set(PO[IDLE[f.d.id]]);f.cur.fill(0,3,12);f.cur[4]=.3;f.cur[10]=-.3;f.cur[16]=.5;f.cur[31]=1.5;f.fk();f.cloth(0);f.gk=1;
 G.f=[f];G.sup=[];G.cbg=f.el;G.cbf=f;G.t=i*1.37+.4;G.lines=0;G.shake=0;G.flash[3]=0;const y=1.6*f.sc;CAM.e=[.28,y+.02,1.5];CAM.t=[.0,y-.02,0];CAM.fov=28;CAM.fix=1;CAM.roll=0;CAM.sx=CAM.sy=0;EF.length=0;
 render(%d,%d);out.push([f.d.key||f.d.id,cv.toDataURL('image/png')])}
G.cbg=null;CAM.fix=0;return out}"""%(N,N,N)
with sync_playwright() as p:
    b=pw.launch(p);pg=b.new_page(viewport={'width':400,'height':400});pg.add_init_script('window.STOP=true');pg.goto(pw.TEST)
    pg.wait_for_function('()=>!window.ATLW')
    os.makedirs('img',exist_ok=True)
    for fid,u in pg.evaluate(JS):
        im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((256,256),Image.LANCZOS)
        im.save(f'img/{fid}.webp','WEBP',quality=86,method=6);print(fid,os.path.getsize(f'img/{fid}.webp'),'bytes')
    b.close()
