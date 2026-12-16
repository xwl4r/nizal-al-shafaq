python3 - <<'P'
m=open('4_main.js').read().replace("//RENDER\n",open('4a_render.js').read())
s=open('head.html').read().replace('//I18N\n',open('0_i18n.js').read())+''.join(open(f).read() for f in ['1_engine.js','2_models.js','3_game.js','3a_moves.js','3b_sys.js'])+m+'}\n</script>\n</body>\n</html>\n'
open('index.html','w').write(s);print(len(s.encode()),'index.html')
P
cp bodies.js lang.js /tmp/
