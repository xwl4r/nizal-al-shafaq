import sys
from playwright.sync_api import sync_playwright
from PIL import Image
langs=sys.argv[1].split(',');por=len(sys.argv)>2
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    W,H=(390,800) if por else (800,370)
    rows=[]
    for l in langs:
        pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1,has_touch=True);pg.on('pageerror',lambda e:print(l,'ERR',str(e)[:600]));pg.on('console',lambda m:m.type=='error' and print(l,m.text[:300]));pg.add_init_script(f"window.STOP=true;localStorage.setItem('shafaq','{{\"lang\":\"{l}\"}}')");pg.goto(__import__('pathlib').Path('tmp/test.html').resolve().as_uri())
        E=lambda j:pg.evaluate('()=>{'+j+'}');im=[]
        def S():
            E('T.R()');pg.screenshot(path='tmp/_.png');im.append(Image.open('tmp/_.png').convert('RGB').copy())
        E('T.run(.6)');S();pg.tap('#m-q');E('T.run(.8)');S();pg.tap('#pk .go');E('T.run(2.7)');S();E("T.run(.6);const[a,c]=T.G.f;c.ai='dummy';a.p=[0,0,-1];c.p=[0,0,1];a.ck=100;a.prime=0;for(let i=0;i<50;i++){if(i%4===0)T.press('at');T.step(1/60)}");S()
        pg.tap('#pz');S();pg.tap('#pause [data-go=set]');S();pg.tap('#set [data-go=lang]');S();pg.tap('#lang .go');pg.tap('#set .go');pg.tap('#pause [data-go=how]');S();pg.tap('#how .go');pg.tap('#pause [data-go=res]')
        E("const[a,c]=T.G.f;T.run(1);c.hp=1;T.G.ko(a,c);T.run(.4)");S();E("T.run(6)");S()
        print(l,E("return [document.querySelector('#e-t').textContent,document.querySelector('#e-s').textContent].join(' | ')"));rows.append(im);pg.close()
    b.close()
n=len(rows[0])
if por:
    o=Image.new('RGB',(W*n,H*len(rows)));[o.paste(i,(x*W,y*H)) for y,r in enumerate(rows) for x,i in enumerate(r)]
else:
    c=5;r=-(-n//c);o=Image.new('RGB',(W*c,H*r*len(rows)));[o.paste(i,(x%c*W,(y*r+x//c)*H)) for y,q in enumerate(rows) for x,i in enumerate(q)]
o.save('tmp/lg.png');print(o.size)
