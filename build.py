"""Builds index.html from the parts. Works on Windows, macOS and Linux: python build.py"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)));R=lambda f:open(f,encoding='utf8').read()
m=R('4_main.js').replace('//RENDER\n',R('4a_render.js'))
s=R('head.html').replace('//I18N\n',R('0_i18n.js'))+''.join(R(f) for f in['1_engine.js','2_models.js','3_game.js','3a_moves.js','3b_sys.js'])+m+'}\n</script>\n</body>\n</html>\n'
open('index.html','w',encoding='utf8',newline='\n').write(s);print(len(s.encode()),'index.html')
