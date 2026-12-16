from playwright.sync_api import sync_playwright
import base64
from PIL import Image,ImageDraw
js="""()=>{const c=document.querySelector('#gl');const r=(n,fov,ty)=>{c.width=c.height=n;const{G,Fi,PO,CAM}=T,f=new Fi(0,0,null),g=new Fi(0,1,null);f.foe=g;g.foe=f;f.reset();f.p=[0,0,0];f.yaw=0;f.cur.set(PO.idle);f.cur.fill(0,3,12);f.cur[4]=.3;f.cur[10]=-.3;f.cur[16]=.5;f.cur[31]=1.5;f.face=2;f.fk();f.cloth(0);f.gk=1;G.f=[f];G.sup=[];G.cbg=f.el;G.cbf=f;G.t=2.4;G.lines=0;G.flash[3]=0;G.shake=0;G.dark=0;CAM.e=[.28,1.6,1.5];CAM.t=[.02,ty,0];CAM.fov=fov;CAM.fix=1;CAM.roll=0;CAM.sx=CAM.sy=0;T.render(n,n);return c.toDataURL('image/png')};return[r(864,40,1.56),r(768,28,1.6)]}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':400,'height':400});pg.add_init_script('window.STOP=true');pg.goto('file:///tmp/test.html')
    for n,d in zip(('bg','sq'),pg.evaluate(js)):open(f'apk/{n}.png','wb').write(base64.b64decode(d.split(',')[1]))
    b.close()
Image.open('apk/bg.png').convert('RGB').resize((432,432),Image.LANCZOS).save('apk/bg.png')
q=Image.open('apk/sq.png').convert('RGB').resize((192,192),Image.LANCZOS);m=Image.new('L',(768,768),0);ImageDraw.Draw(m).rounded_rectangle((0,0,767,767),160,fill=255);q.putalpha(m.resize((192,192),Image.LANCZOS));q.save('apk/icon.png')
Image.new('RGBA',(2,2),(0,0,0,0)).save('apk/fg.png')
o=Image.new('RGB',(660,432),(90,90,90));o.paste(Image.open('apk/bg.png'),(0,0));d=ImageDraw.Draw(o);d.ellipse((72,72,360,360),outline=(255,255,255));o.paste(q,(450,120),q);o.save('/tmp/ic.png')
