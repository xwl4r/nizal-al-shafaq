import sys,re,time
from playwright.sync_api import sync_playwright
html=open('index.html',encoding='utf8').read()
hook="window.T={AU,setVol,VOL,SFX,music,auInit,PO,MV,KIT,clr,G,callSup,startCut,RT,AR,get RES(){return RES},set RES(v){RES=v},S,CAM,step,render,collectFx,hud,press,release,IN,startFight,goMenu,goPick,Fi,DIF,CH,show,R(){collectFx();render(VW,VH);hud(.1)},run(t,f){for(let i=0;i<t*60;i++){step(1/60);f&&f(i)}}};\n}\n</script>"
i=html.rindex("}\n</script>"); test=html[:i]+hook+html[i+len("}\n</script>"):]
test=re.sub(r'<link rel="stylesheet"[^>]*>','',test)
open('tmp/test.html','w',encoding='utf8').write(test)
def run(shots,w=390,h=780,dpr=1.5):
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=True)
        pg.on('console',lambda m:print('C:',m.text[:600])); pg.on('pageerror',lambda e:print('ERR',str(e)[:900]))
        pg.add_init_script('window.STOP=true')
        t=time.time();pg.goto(__import__('pathlib').Path('tmp/test.html').resolve().as_uri());print('load',round(time.time()-t,1))
        pg.wait_for_function('()=>!window.ATLW')
        for name,js in shots:
            t=time.time();r,u=pg.evaluate('()=>{const r=(()=>{'+js+'})();T.R();return [r,document.querySelector("#gl").toDataURL()]}');open(f'tmp/{name}_3d.png','wb').write(__import__('base64').b64decode(u.split(',')[1])) # canvas has no preserveDrawingBuffer, so grab it in the same task
            
            pg.screenshot(path=f'tmp/{name}.png');print(name,r,round(time.time()-t,1))
        b.close()
