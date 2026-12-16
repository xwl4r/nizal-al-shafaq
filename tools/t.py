"""Renders shots of the game: run([(name, js)]) writes tmp/<name>_3d.png (canvas) and tmp/<name>.png (page). The test page exposes window.T."""
import sys,re,time
import pw
from playwright.sync_api import sync_playwright
def run(shots,w=390,h=780,dpr=1.5):
    with sync_playwright() as p:
        b=pw.launch(p)
        pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=True)
        pg.on('console',lambda m:print('C:',m.text[:600])); pg.on('pageerror',lambda e:print('ERR',str(e)[:900]))
        pg.add_init_script('window.STOP=true')
        t=time.time();pg.goto(pw.TEST);print('load',round(time.time()-t,1))
        pg.wait_for_function('()=>!window.ATLW')
        for name,js in shots:
            t=time.time();r,u=pg.evaluate('()=>{const r=(()=>{'+js+'})();T.R();return [r,document.querySelector("#gl").toDataURL()]}');open(f'tmp/{name}_3d.png','wb').write(__import__('base64').b64decode(u.split(',')[1])) # canvas has no preserveDrawingBuffer, so grab it in the same task
            
            pg.screenshot(path=f'tmp/{name}.png');print(name,r,round(time.time()-t,1))
        b.close()
