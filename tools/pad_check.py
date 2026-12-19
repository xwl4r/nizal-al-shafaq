"""Drives the game with a simulated standard gamepad: menu focus moves and presses, the pick screen, Start to fight,
fight controls, pause and resume, the leader switch chord, and the touch controls hiding and coming back."""
import pw
from playwright.sync_api import sync_playwright
bad=0
def ok(c,m):
    global bad
    print('ok ' if c else 'BAD',m);bad+=0 if c else 1
STUB="""window.__gp={connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[window.__gp];"""
with sync_playwright() as p:
    b=pw.launch(p);pg=b.new_page(viewport={'width':844,'height':390},has_touch=True);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:500]));pg.on('console',lambda m:m.type=='error' and errs.append(m.text[:300]))
    pg.add_init_script('window.STOP=true;'+STUB);pg.goto(pw.TEST);pg.wait_for_function('window.T')
    E=lambda j:pg.evaluate('()=>{'+j+'}')
    E('T.S.hn=99;T.goMenu();T.run(.3)')
    def btn(i,f=2):
        E(f"__gp.buttons[{i}].pressed=true;for(let k=0;k<{f};k++){{T.pad(1/60);T.step(1/60)}}__gp.buttons[{i}].pressed=false;T.pad(1/60);T.step(1/60)")
    def cur():return E("return T.CUR")
    def foc():return E("const e=document.activeElement;return e&&e.classList.contains('gpf')?(e.id||e.dataset.go||e.dataset.c||e.textContent.trim().slice(0,12)):null")
    ok(cur()=='title',f'title screen {cur()}')
    btn(13);f0=foc();btn(13);f1=foc()
    ok(E("return document.querySelector('#app').classList.contains('gp')") and f0 and f1 and f0!=f1,f'd-pad moves the menu focus {f0} -> {f1}; pad mode on')
    ok(f0=='m-q',f'first focus on the title is Quick fight {f0}')
    btn(12);ok(foc()!=f1,f'up moves the focus {foc()}')
    # walk to the quick fight button and press A
    for _ in range(12):
        if foc()=='m-q':break
        btn(13)
    if foc()!='m-q':
        for _ in range(12):
            if foc()=='m-q':break
            btn(12)
    ok(foc()=='m-q',f'focus reaches Quick fight {foc()}')
    btn(0);E('T.run(.4)');ok(cur()=='pick',f'A opens the pick screen {cur()}')
    me0=E('return T.S.me');btn(15);btn(15);g=foc()
    ok(g is not None,f'focus lands on the pick screen {g}')
    isc="const e=document.activeElement;return !!(e&&e.dataset&&e.dataset.c!==undefined)"
    for _ in range(6):
        if E(isc):break
        btn(12)
    for _ in range(8):
        if E("const e=document.activeElement;return !!(e&&e.dataset&&e.dataset.c!==undefined&&!e.classList.contains('lk')&&+e.dataset.c!==T.S[T.S.slot])"):break
        btn(14)
    btn(0);me1=E("return T.S.me")
    ok(me1!=me0,f'A picks a fighter card {me0} -> {me1}')
    ok(E("const e=document.activeElement;return !!(e&&e.classList.contains('gpf')&&+e.dataset.c===T.S.me)"),'focus stays on the picked card after the screen redraws')
    btn(9);E('T.run(.4)')
    ok(E("return T.G.mode")=='fight',f'Start begins the fight {E("return T.G.mode")}')
    E('T.G.intro=.001;T.run(.3);T.G.rdy=0;T.run(.2);T.G.f[1].ai=null')
    E("__gp.axes[0]=1;T.pad(1/60);T.step(1/60)");x=E('return T.IN.x');E("__gp.axes[0]=0;T.pad(1/60);T.step(1/60)")
    ok(x==1 and E('return T.IN.x')==0,f'stick moves in the fight {x}')
    E("__gp.buttons[15].pressed=true;T.pad(1/60);T.step(1/60)");x=E('return T.IN.x');E("__gp.buttons[15].pressed=false;T.pad(1/60);T.step(1/60)")
    ok(x==1,f'd-pad moves in the fight {x}')
    E("T.G.f[0].set('idle');T.G.f[0].p=[0,0,0];T.G.f[0].gnd=true");btn(0,1);st=E('return [T.G.f[0].st,T.G.f[0].gnd]')
    ok(st[0]=='air' or not st[1],f'A jumps {st}')
    E('T.run(1)');btn(9);ok(cur()=='pause' and E('return T.G.paused'),f'Start pauses {cur()}')
    btn(13);ok(foc() is not None,f'pause menu takes focus {foc()}')
    btn(1);ok(cur() is None and not E('return T.G.paused'),f'B resumes {cur()}')
    # leader switch: hold RB (guard), tap LB (assist)
    E("const A=T.G.f[0];A.lsc=0;A.set('idle');A.gnd=true;A.p=[0,0,0];T.G.f[1].p=[0,0,3]");c0=E('return T.G.f[0].ci')
    E("__gp.buttons[5].pressed=true;T.pad(1/60);T.step(1/60)");btn(4,1);E("__gp.buttons[5].pressed=false;T.pad(1/60);T.step(1/60)")
    ok(E('return T.G.f[0].ci')!=c0,f'RB+LB leader switch {c0} -> {E("return T.G.f[0].ci")}')
    ok(E("return getComputedStyle(document.querySelector('#pad')).opacity")=='0',"touch controls hidden while the pad is used")
    pg.touchscreen.tap(400,200);E('T.run(.1)')
    ok(not E("return document.querySelector('#app').classList.contains('gp')"),'a touch brings the touch controls back')
    # keyboard gets the same menu navigation
    E("T.goMenu();T.run(.3)");pg.keyboard.press('ArrowDown');pg.keyboard.press('ArrowDown');k=foc()
    ok(k is not None,f'arrow keys move the menu focus {k}')
    ok(not errs,f'console errors {errs[:3]}')
    b.close()
print('ALL OK' if not bad else 'FAILED',bad)
