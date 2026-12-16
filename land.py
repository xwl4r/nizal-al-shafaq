from playwright.sync_api import sync_playwright
from d2 import grid
def shot(pg,n):pg.evaluate('()=>T.R()');pg.screenshot(path=f'tmp/{n}.png')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':780,'height':360},device_scale_factor=1.4,has_touch=True);pg.on('pageerror',lambda e:print('ERR',str(e)[:900]));pg.add_init_script('window.STOP=true');pg.goto(__import__('pathlib').Path('tmp/test.html').resolve().as_uri())
    E=lambda j:pg.evaluate('()=>{'+j+'}')
    E('T.run(1)');shot(pg,'x0');pg.tap('#m-q');E('T.run(1.4)');pg.tap('[data-c="4"]');E('T.run(1.4)');shot(pg,'x1');pg.tap('#pk .go');E("T.run(3);T.G.f[1].ai='dummy';T.G.f[1].hp=9e5;T.G.f[0].p=[0,0,-1.5];T.G.f[1].p=[0,0,1];T.run(.4);for(let i=0;i<90;i++){if(i%4===0)T.press('at');T.step(1/60)}");shot(pg,'x2')
    E("T.G.paused=true;T.show('pause')");shot(pg,'x3');pg.tap('#pause [data-go=menu]');pg.set_viewport_size({'width':390,'height':760});E('T.run(.5)');shot(pg,'y0')
    b.close()
grid(['x0','x1','x2','x3'],'tmp/g1.png',2,780,360)
