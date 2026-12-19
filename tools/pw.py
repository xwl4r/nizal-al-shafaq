"""Shared setup for the test tools. Importing it moves to the project root, writes tmp/test.html
(index.html plus a window.T hook into the game's internals) and gives launch() for Chromium.
Set CHROMIUM to a browser binary if Playwright's own one is not installed."""
import os,glob,pathlib
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(ROOT);os.makedirs('tmp',exist_ok=True)
HOOK=("window.T={AU,setVol,VOL,SFX,music,auInit,get BGM(){return BGM},bgm,gl,GLR,glRestore,grass,get F16(){return F16},get GLL(){return GLL},PO,MV,KIT,clr,G,callSup,startCut,RT,AR,get RES(){return RES},set RES(v){RES=v},S,CAM,step,render,collectFx,hud,press,release,IN,"
      "ULT,ultSkip,pad,navRoot,get CUR(){return CUR},startFight,goMenu,goPick,Fi,DIF,CH,show,IDLE,EF,cv,save,setUI,resize,applyCtl,nextRound,get ASP(){return ASP},set ASP(v){ASP=v},"
      "get SURV(){return SURV},set SURV(v){SURV=v},get TOUR(){return TOUR},launch,tourGo,ROST,ECL,lvOf,PERS,pers,SKN,BF0,frame,endScreen,cardsUI,cardPick,CARD,task,labUI,rkbUI,pickUI,feats,skinTap,TASK,"
      "R(){collectFx();render(VW,VH);hud(.1)},run(t,f){for(let i=0;i<t*60;i++){step(1/60);f&&f(i)}}};\n}\n</script>")
def page():
    html=open('index.html',encoding='utf8').read();i=html.rindex("}\n</script>")
    test=html[:i]+HOOK+html[i+len("}\n</script>"):]
    test=test.replace('<head>','<head>\n<base href="../">',1)  # the page lives in tmp/; its files are in the root
    open('tmp/test.html','w',encoding='utf8').write(test)
page()
TEST=pathlib.Path('tmp/test.html').resolve().as_uri()
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
def launch(p,**k):
    exe=os.environ.get('CHROMIUM')
    if exe:return p.chromium.launch(executable_path=exe,args=ARGS,**k)
    try:return p.chromium.launch(args=ARGS,**k)
    except Exception:
        c=sorted(glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome'))  # preinstalled browser of another Playwright version
        if not c:raise
        return p.chromium.launch(executable_path=c[-1],args=ARGS,**k)
