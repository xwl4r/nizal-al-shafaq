import json,re,sys
L=[('ar','العربية'),('en','English'),('es','Español'),('fr','Français'),('pt','Português'),('de','Deutsch'),('it','Italiano'),('tr','Türkçe'),('id','Indonesia'),('ru','Русский'),('ur','اردو'),('hi','हिन्दी'),('ja','日本語'),('ko','한국어'),('zh','简体中文')]
K=open('i18n/keys.txt').read().split();D={}
rd=lambda l:open(f'i18n/{l}.txt',encoding='utf8').read().strip('\n').split('\n')
ref=rd('en');bad=0
for l,_ in L:
    s=rd(l);assert len(s)==len(K),l
    for k,a,b in zip(K,ref,s):
        assert b.strip(),(l,k)
        if sorted(re.findall(r'\{\d\}',a))!=sorted(re.findall(r'\{\d\}',b)):print('PH',l,k,b);bad+=1
        if set(re.findall(r'\[\w\]',a))!=set(re.findall(r'\[\w\]',b)):print('BTN',l,k,b);bad+=1
        n=lambda t:sorted(set(re.findall(r'\d+',re.sub(r'\{\d\}|WebGL2','',t))))
        if n(a)!=n(b):print('NUM',l,k,n(a),n(b),b);bad+=1
    D[l]=s
open('lang.js','w',encoding='utf8').write('window.LANGS='+json.dumps(dict(k=K,l=L,d=D),ensure_ascii=False,separators=(',',':'))+';\n')
print('langs',len(L),'issues',bad,len(open('lang.js','rb').read())//1024,'KB')
