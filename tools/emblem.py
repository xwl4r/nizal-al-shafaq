"""Renders the Duskbreaker icons from img/emblem.svg: python tools/emblem.py
- android/play/icon-512.png: Play Store icon, 512x512, full-bleed twilight background, no transparency.
- Adaptive icon layers per density (mdpi 108 ... xxxhdpi 432 px):
  ic_launcher_foreground.png (transparent, emblem inside the inner 66% safe zone) and ic_launcher_background.png.
- ic_launcher_monochrome.png: white silhouette for themed icons (Android 13+).
- Legacy ic_launcher.png / ic_launcher_round.png (48 ... 192 px) for Android 7.x.
- tmp/emblem_preview.png: every output side by side, plus the foreground with the safe-zone circle drawn on."""
import os,base64
import pw
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
SVG='data:image/svg+xml;base64,'+base64.b64encode(open('img/emblem.svg','rb').read()).decode()  # inline: a set_content page cannot load file:// URLs
BG='radial-gradient(circle at 50% 42%,#3c2080 0%,#22104e 42%,#0d0722 100%)'
ER=200/512  # emblem radius as a share of the SVG's width
RES='android/app/src/main/res'
DENS={'mdpi':1,'hdpi':1.5,'xhdpi':2,'xxhdpi':3,'xxxhdpi':4}
def page(p,size,bg,radius,round_=False,corner=0):
    s=radius/ER;o=(size-s)/2
    html=(f"<html><body style='margin:0;background:transparent'><div style='width:{size}px;height:{size}px;position:relative;overflow:hidden;"
          f"{'background:'+bg+';' if bg else ''}{'border-radius:50%;' if round_ else f'border-radius:{corner}%;' if corner else ''}'>"
          +(f"<img src='{SVG}' style='position:absolute;left:{o}px;top:{o}px;width:{s}px;height:{s}px'>" if radius else '')+"</div></body></html>")
    pg=p.new_page(viewport={'width':size,'height':size},device_scale_factor=1);pg.set_content(html);pg.wait_for_timeout(150)
    b=pg.screenshot(omit_background=True,clip={'x':0,'y':0,'width':size,'height':size});pg.close();return b
def save(b,path,rgb=False):
    os.makedirs(os.path.dirname(path),exist_ok=True);open(path,'wb').write(b)
    if rgb:Image.open(path).convert('RGB').save(path)
def mono(src,dst):
    """themed icon (Android 13+): white silhouette of the bright parts (blades, crescent), soft glow dropped"""
    import numpy as np
    im=np.asarray(Image.open(src).convert('RGBA')).astype(float)/255;l=.3*im[...,0]+.59*im[...,1]+.11*im[...,2]
    s=lambda e0,e1,x:(lambda t:t*t*(3-2*t))(np.clip((x-e0)/(e1-e0),0,1))
    o=np.ones(im.shape);o[...,3]=s(.55,.9,im[...,3])*s(.42,.7,l);Image.fromarray((o*255).astype(np.uint8)).save(dst)
with sync_playwright() as pl:
    p=pw.launch(pl);out=[]
    save(page(p,512,BG,215),'android/play/icon-512.png',rgb=True);out.append('android/play/icon-512.png')
    for d,k in DENS.items():
        n=round(108*k);f=f'{RES}/mipmap-{d}'
        save(page(p,n,None,n*140/432),f'{f}/ic_launcher_foreground.png')   # 140 px radius at 432: inside the 66% safe zone (142.6)
        save(page(p,n,BG,0),f'{f}/ic_launcher_background.png')
        m=round(48*k)
        save(page(p,m,BG,m*.43,corner=18),f'{f}/ic_launcher.png')   # legacy square icon with rounded corners (Android 7.x)
        save(page(p,m,BG,m*.40,round_=True),f'{f}/ic_launcher_round.png')
        out+= [f'{f}/ic_launcher_foreground.png',f'{f}/ic_launcher_background.png',f'{f}/ic_launcher.png',f'{f}/ic_launcher_round.png']
        mono(f'{f}/ic_launcher_foreground.png',f'{f}/ic_launcher_monochrome.png');out.append(f'{f}/ic_launcher_monochrome.png')
    p.close()
# preview: play icon, the xxxhdpi layers (foreground with the 66% safe circle), a masked adaptive icon, legacy icons
fg=Image.open(f'{RES}/mipmap-xxxhdpi/ic_launcher_foreground.png').convert('RGBA');bg=Image.open(f'{RES}/mipmap-xxxhdpi/ic_launcher_background.png').convert('RGBA')
g=fg.copy();dr=ImageDraw.Draw(g);c=216;r=432*.66/2;dr.ellipse([c-r,c-r,c+r,c+r],outline=(0,255,120,255),width=2)
ad=Image.alpha_composite(bg,fg);mask=Image.new('L',(432,432),0);ImageDraw.Draw(mask).ellipse([0,0,431,431],fill=255);ad.putalpha(mask)
W=Image.new('RGBA',(512+432*3+200+40*4,520),(60,60,70,255));x=0
for im in [Image.open('android/play/icon-512.png').convert('RGBA'),g,bg,ad,Image.open(f'{RES}/mipmap-xxxhdpi/ic_launcher_round.png').convert('RGBA')]:
    W.alpha_composite(im,(x,0));x+=im.width+40
W.alpha_composite(Image.open(f'{RES}/mipmap-mdpi/ic_launcher.png').convert('RGBA'),(x-30,400))
W.save('tmp/emblem_preview.png')
for f in out:
    im=Image.open(f);print(f,im.size,im.mode)
