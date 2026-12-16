import re,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
import dex,axml,sign
VC=int(sys.argv[1]) if len(sys.argv)>1 else 1
h=open('../dist/apk.html',encoding='utf8').read()
CR='نزال الشفق | Twilight Duel\n© 2026 عايض الحارثي (Ayed Alharthi)\nجميع الحقوق محفوظة. All rights reserved.\n'
S=lambda v:(3,v);I=lambda v:(0x10,v);B=lambda v:(0x12,0xffffffff if v else 0);R=lambda v:(1,v);X=lambda v:(0x11,v)
PK='com.nizal.shafaq';ic=R(0x7f020000)
man=axml.xml(('manifest',{'versionCode':I(VC),'versionName':S(f'1.{VC-1}'),'.package':S(PK)},[
 ('uses-sdk',{'minSdkVersion':I(24),'targetSdkVersion':I(34)},[]),
 ('uses-permission',{'name':S('android.permission.INTERNET')},[]),('uses-permission',{'name':S('android.permission.VIBRATE')},[]),
 ('uses-feature',{'glEsVersion':X(0x30000),'required':B(1)},[]),
 ('application',{'theme':R(0x0103000a),'label':S('نزال الشفق'),'icon':ic,'allowBackup':B(1),'hardwareAccelerated':B(1),'isGame':B(1),'roundIcon':ic,'appCategory':I(0)},[
  ('activity',{'name':S(PK+'.Main'),'exported':B(1),'launchMode':I(1),'screenOrientation':I(6),'configChanges':X(0x3ff4),'hardwareAccelerated':B(1)},[
   ('intent-filter',{},[('action',{'name':S('android.intent.action.MAIN')},[]),('category',{'name':S('android.intent.category.LAUNCHER')},[])])])])]))
ad=axml.xml(('adaptive-icon',{},[('background',{'drawable':R(0x7f010000)},[]),('foreground',{'drawable':R(0x7f010001)},[])]))
res=axml.arsc(PK,[('drawable',['bg','fg'],[(0xffff,0,{'bg':'res/bg.png','fg':'res/fg.png'})]),('mipmap',['icon'],[(640,0,{'icon':'res/icon.png'}),(0xfffe,26,{'icon':'res/icon.xml'})])])
rd=lambda f:open(f,'rb').read()
apk=sign.sign([('AndroidManifest.xml',man,0),('classes.dex',dex.build(),0),('resources.arsc',res,1),('res/bg.png',rd('bg.png'),1),('res/fg.png',rd('fg.png'),1),('res/icon.png',rd('icon.png'),1),('res/icon.xml',ad,0),('assets/index.html',h.encode(),0),('assets/COPYRIGHT.txt',CR.encode(),0)],'key.pem')
open('Nizal-Al-Shafaq.apk','wb').write(apk);print(len(apk)//1024,'KB')
