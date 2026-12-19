"""Builds the game. Works on Windows, macOS and Linux.

  python build.py        index.html in the project root (the dev page: serve the root with python -m http.server)
  python build.py dist   also dist/, the plain static bundle that ships on the web and inside the Android app

dist/ holds only what the game loads: index.html, game.js, lang.js, bodies.js, fonts/ and img/.
JavaScript is minified with esbuild when one is found (ESBUILD, PATH, node_modules/.bin after `npm install`);
without it the files are copied as they are and the game still works."""
import os,sys,re,shutil,subprocess,glob
os.chdir(os.path.dirname(os.path.abspath(__file__)));R=lambda f:open(f,encoding='utf8').read()

def page():
    m=R('4_main.js').replace('//RENDER\n',R('4a_render.js')).replace('//ULT\n',R('4c_ult.js'))+R('4b_meta.js')
    s=R('head.html').replace('//I18N\n',R('0_i18n.js'))+''.join(R(f) for f in['1_engine.js','2_models.js','3_game.js','3a_moves.js','3b_sys.js'])+m+'}\n</script>\n</body>\n</html>\n'
    open('index.html','w',encoding='utf8',newline='\n').write(s);print(len(s.encode()),'index.html');return s

def esbuild():
    for c in [os.environ.get('ESBUILD'),shutil.which('esbuild'),*glob.glob('node_modules/.bin/esbuild'+('.cmd' if os.name=='nt' else ''))]:# Windows can't run the extension-less shell script
        if c and os.path.exists(c):return[os.path.abspath(c)]# cmd.exe misreads a relative path with forward slashes
    return None

def minify(js,eb,banner=''):
    if not eb:return banner+js
    r=subprocess.run(eb+['--minify','--charset=utf8','--target=es2020','--legal-comments=none','--loader=js'],input=js.encode(),capture_output=True)
    if r.returncode:sys.exit('esbuild failed:\n'+r.stderr.decode())
    return banner+r.stdout.decode()

COPY='/*! Duskbreaker | كاسر الشفق. © 2026 عايض الحارثي (Ayed Alharthi). جميع الحقوق محفوظة. All rights reserved. */\n'
def dist(s):
    eb=esbuild();print('esbuild:',eb[0] if eb else 'not found, copying JS unminified')
    shutil.rmtree('dist',ignore_errors=True);os.makedirs('dist')
    i=s.rindex('<script>\n{');j=s.index('</script>',i)            # the game: last inline script
    open('dist/game.js','w',encoding='utf8',newline='\n').write(minify(s[i+len('<script>\n'):j],eb,COPY))
    s=s[:i]+'<script src="game.js"></script>'+s[j+len('</script>'):]
    a=s.index('<script>\n',s.index('<script src="lang.js"></script>'));b=s.index('</script>',a)   # language setup: stays inline, runs before the menus exist
    s=s[:a]+'<script>'+minify(s[a+len('<script>\n'):b],eb).strip()+s[b:]
    s=re.sub(r'\n{2,}','\n',s)
    open('dist/index.html','w',encoding='utf8',newline='\n').write(s)
    open('dist/lang.js','w',encoding='utf8',newline='\n').write(R('lang.js'))
    shutil.copy('bodies.js','dist/bodies.js')
    for d,pat in[('fonts','*.woff2'),('fonts','OFL*.txt'),('img','*.webp'),('img','*.svg'),('audio','*.mp3'),('audio','*.ogg'),('audio','*.m4a')]:
        for f in glob.glob(f'{d}/{pat}'):os.makedirs(f'dist/{d}',exist_ok=True);shutil.copy(f,f'dist/{f}')
    tot=0
    for r,_,fs in os.walk('dist'):
        for f in fs:tot+=os.path.getsize(os.path.join(r,f))
    print('dist',sorted(os.path.relpath(os.path.join(r,f),'dist') for r,_,fs in os.walk('dist') for f in fs),tot//1024,'KB')

s=page()
if 'dist' in sys.argv[1:]:dist(s)
