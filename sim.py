from playwright.sync_api import sync_playwright
js='''
const W={},P={},L=[],NM={};T.G.name=(t)=>{NM[t]=(NM[t]||0)+1};let mx=0,bad=0,cl=0,aw=0,c0=null,bl=[];for(let r=0;r<2;r++)for(let a=0;a<6;a++)for(let b=0;b<6;b++){if(a===b)continue;T.S.me=a;T.S.kind='quick';T.S.sp=-1;T.startFight(b,(a+b+r)%4,1);T.run(2.6);T.G.f[0].ai=T.DIF[1];let n=0;while(!(T.G.over&&T.G.over.s)&&n<60*140){T.step(1/60);n++;if(T.G.clash&&T.G.clash!==c0){cl++;c0=T.G.clash}for(const f of T.G.f){mx=Math.max(mx,f.cb);if(!f.p.every(isFinite)||!f.cur.every(isFinite)||f.p[1]>12||f.p[1]<-.2){bad++;if(bl.length<4)bl.push(f.d.id+f.st+f.p.map(x=>x.toFixed(1)))}}}
 if(!T.G.over){bad+=1e5;bl.push('stuck '+a+b+T.G.f.map(f=>f.st+f.hp).join())}else{const w=T.G.over.w.d.id;W[w]=(W[w]||0)+1;for(const f of T.G.f)P[f.d.id]=(P[f.d.id]||0)+1;W['side'+T.G.over.w.side]=(W['side'+T.G.over.w.side]||0)+1;L.push(99-T.G.time)}}
L.sort((a,b)=>a-b);return JSON.stringify(W)+' med '+L[L.length>>1].toFixed(0)+' min '+L[0].toFixed(0)+' max '+L[L.length-1].toFixed(0)+' combo '+mx+' clash '+cl+' bad '+bad+bl.join('|')+JSON.stringify(NM)'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':400,'height':300});pg.set_default_timeout(0);pg.on('pageerror',lambda e:print('ERR',str(e)[:900]));pg.add_init_script('window.STOP=true');pg.goto(__import__('pathlib').Path('tmp/test.html').resolve().as_uri());print(pg.evaluate('()=>{'+js+'}'));b.close()
