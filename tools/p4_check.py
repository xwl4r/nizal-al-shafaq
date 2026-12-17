"""Checks the settings and unlock features: python tools/p4_check.py
- Touch controls size: each choice scales the buttons and the stick, the stick still reaches full input at its
  drawn edge, and the choice survives a reload (localStorage 'shafaq').
- About & privacy screen opens from Settings and goes back, in Arabic, English and Japanese.
- Tournament: the bracket screen opens before each fight, the last is the Eclipse boss; winning sets S.un and says so;
  Eclipse then becomes playable and the shadow palette is owned. Palettes cost Dusk Shards and survive a reload.
Writes tmp/p4_*.png and exits non-zero on any failure."""
import sys,json
import pw
from playwright.sync_api import sync_playwright
fail=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c:fail.append(m)
WIN="T.G.intro=.001;T.run(.2);for(let k=0;k<3&&document.querySelector('#end').hidden;k++){T.G.f[1].hp=5;T.G.f[1].inv=0;T.G.f[1].set('idle');T.G.f[0].strike(T.G.f[1],{dm:99,ty:'blow'});T.run(7)}"
with sync_playwright() as p:
    b=pw.launch(p);pg=b.new_page(viewport={'width':844,'height':390},device_scale_factor=1,has_touch=True)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]));pg.on('console',lambda m:m.type=='error' and errs.append(m.text[:300]))
    pg.add_init_script('window.STOP=true');pg.goto(pw.TEST)
    E=lambda j:pg.evaluate('()=>{'+j+'}')
    def shot(n):E('T.R()');pg.screenshot(path=f'tmp/p4_{n}.png')
    E("localStorage.removeItem('shafaq')");pg.reload();E('T.run(.5)')
    ok(E("return T.S.ts")==1 and E("return T.S.un")==0,'defaults: normal touch size, nothing unlocked')
    # settings and About
    for lg in ['ar','en','ja']:
        E(f"T.S.lang='{lg}';T.save()");pg.reload();E('T.run(.3)')
        pg.tap('#title [data-go=set]');shot('set_'+lg)
        ok(pg.locator('#set [data-ts]').count()==3,f'{lg}: three touch size buttons')
        pg.tap('#set [data-go=about]');shot('about_'+lg)
        t=pg.inner_text('#about');ok('CC0' in t and 'CMU' in t and 'Rakkas' in t and '1.1' in t,f'{lg}: About lists models, mocap and fonts')
        ok(E("return document.querySelector('#abx a')")is None,f'{lg}: no policy link while PRIVACY_URL is empty')
        E('onBack()');ok(E("return !document.getElementById('set').hidden"),f'{lg}: back from About returns to Settings')
        E('onBack()')
    E("T.S.lang='ar';T.save()");pg.reload();E('T.run(.3)')
    # touch size: button size, stick reach, persistence
    size={}
    for i,nm in enumerate(['small','normal','large']):
        pg.tap('#title [data-go=set]');pg.tap(f'#set [data-ts="{i}"]');E('onBack()')
        pg.reload();E('T.run(.3)')
        ok(E("return T.S.ts")==i,f'{nm}: kept after reload')
        pg.tap('#m-q');E('T.run(.3)');pg.tap('#pk .go');E('T.G.intro=.001;T.run(.5)')
        size[nm]=E("return document.getElementById('b-at').getBoundingClientRect().width")
        j=E("const r=document.getElementById('joy').getBoundingClientRect();return [r.left+r.width*.4,r.top+r.height*.6]")
        pg.mouse.move(j[0],j[1]);pg.mouse.down();pg.mouse.move(j[0]+300,j[1],steps=4)
        ix=E("return T.IN.x");d=E("const s=document.getElementById('stk').getBoundingClientRect(),k=s.width/112,i=document.querySelector('#stk i').getBoundingClientRect();return [(i.left+i.width/2)-(s.left+s.width/2),k]")
        shot('ts_'+nm);pg.mouse.up()
        ok(abs(ix-1)<.01,f'{nm}: full stick input ({ix:.2f})')
        ok(abs(d[0]-46*d[1])<1.5,f'{nm}: knob moves {d[0]:.1f}px, edge {46*d[1]:.1f}px')
        E("T.goMenu()")
    ok(size['small']<size['normal']<size['large'],f"attack button width {size}")
    # tournament unlock: Eclipse locked, bracket before every fight, boss last, then Eclipse playable
    SH=[1.15,.12,.2,.86]
    pg.tap('#m-t');E('T.run(.4)')
    ok(pg.locator('#pk .pc.lk[data-c="6"]').count()==1,'Eclipse card locked before the tournament win')
    me0=E("return T.S.me");pg.tap('#pk [data-c="6"]');ok(E("return T.S.me")==me0,'tapping the locked card keeps the pick')
    ok(pg.locator('#pk [data-sk="4"].no').count()==1,'shadow palette locked before the tournament win')
    pg.tap('#pk .go')
    for i in range(4):
        ok(E("return !document.getElementById('brk').hidden"),f'fight {i+1}: bracket shown first')
        ok(pg.locator('#bkx .bk.cur').count()==1,f'fight {i+1}: bracket marks the next fight')
        if i==3:shot('bracket')
        pg.tap('#brk [data-go=tgo]');E('T.run(.3)');boss=E("return T.G.boss")
        ok(boss==(i==3),f'fight {i+1}: boss={boss}')
        if i==3:ok(E("return T.G.f[1].ci===T.ECL&&JSON.stringify(T.G.f[1].alt)")==json.dumps(SH,separators=(',',':')),'boss is Eclipse in shadow colours')
        E(WIN)
        if i<3:pg.tap('#e-go')
    shot('champ')
    ok(E("return T.S.un")==1,'tournament win sets S.un');ok(E("return JSON.parse(localStorage.getItem('shafaq')).un")==1,'unlock saved in shafaq')
    ok(E("return document.getElementById('e-s').textContent.includes(LANGS.d[T.S.lang][LANGS.k.indexOf('unl')])"),'result screen announces the unlock')
    ok(E("return T.S.sd")>=60,'champion earns Dusk Shards')
    pg.tap('#end [data-go=menu]');E('T.run(.3)');pg.tap('#m-q');E('T.run(.3)')
    ok(pg.locator('#pk .pc.lk').count()==0,'Eclipse unlocked on the pick screen')
    ok(pg.locator('#pk [data-sk]').count()==5 and pg.locator('#pk [data-sk="4"].no').count()==0,'five palettes, shadow now owned')
    pg.tap('#pk [data-sk="4"]');E('T.run(1.2)');shot('pick_shadow')
    ok(json.dumps(E("return T.G.f[0].alt"))==json.dumps(SH),'pick preview wears shadow colours')
    pg.tap('#pk .go');E('T.G.intro=.001;T.run(1)');shot('fight_shadow')
    ok(json.dumps(E("return T.G.f[0].alt"))==json.dumps(SH),'player wears shadow colours in a quick fight')
    E("T.S.sd=150;T.save();T.goMenu()");pg.tap('#m-q');E('T.run(.3)');pg.tap('#pk [data-sk="1"]')
    ok(E("return T.S.sd")==30 and E("return T.S.sk[T.S.me]")==1,'buying the frost palette costs 120 shards')
    pg.tap('#pk [data-sk="2"]');ok(E("return T.S.sk[T.S.me]")==1 and E("return T.S.sd")==30,'cannot buy without enough shards')
    pg.reload();E('T.run(.3)');ok(E("return T.S.own.length")==1 and E("return T.S.sk[T.S.me]")==1,'bought palette kept after reload')
    pg.tap('#m-q');E('T.run(.3)');pg.tap('#pk [data-c="6"]');E('T.run(.3)')
    ok(E("return T.S.me")==6 and pg.locator('#pk [data-sk]').count()==0,'Eclipse playable, no palette row for it')
    pg.tap('#pk .go');E('T.G.intro=.001;T.run(1)');shot('fight_eclipse')
    ok(E("return T.G.f[0].ci")==6 and json.dumps(E("return T.G.f[0].alt"))==json.dumps(SH),'player fights as Eclipse')
    E("T.goMenu()")
    b.close()
ok(not errs,f'console errors {errs[:3]}')
print('FAILED' if fail else 'ALL OK',len(fail));sys.exit(1 if fail else 0)
