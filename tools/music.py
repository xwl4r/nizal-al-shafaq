"""Renders the game's four music loops to audio/*.mp3: python tools/music.py [name ...]
Everything is synthesised here from sine and saw waves and noise (no samples, no outside material), so the
music is original and belongs to the project. Needs numpy, scipy and ffmpeg (libmp3lame).
Each file is an exact loop: note tails and reverb wrap round from the end to the start, so a looping
AudioBufferSourceNode in the game plays it without a seam. Writes audio/<name>.mp3 and tmp/<name>.wav."""
import os,sys,subprocess,wave
import numpy as np
from scipy.signal import butter,sosfilt
SR=44100
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NT={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(s):
    n=NT[s[0]];i=1
    while s[i]in'#b':n+=1 if s[i]=='#' else -1;i+=1
    return n+12*(int(s[i:])+1)
def hz(m):return 440*2**((m-69)/12)
def seq(s):
    """'D5:4 C5:2 -:2 ...' -> [(midi or None, steps)], steps are 16ths; '|' marks bars and is ignored"""
    o=[]
    for t in s.split():
        if t=='|':continue
        a,b=t.split(':');o.append((None if a=='-' else midi(a),float(b)))
    return o
def lp(x,f,o=2):return sosfilt(butter(o,min(f,SR*.45),'low',fs=SR,output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def adsr(n,a,r,s=1.,d=.3):
    t=np.arange(n)/SR;dur=n/SR
    e=np.minimum(1,t/max(a,1e-4))*(s+(1-s)*np.exp(-np.maximum(0,t-a)/d))
    return e*np.clip((dur-t)/max(r,1e-4),0,1)
def phase(f,n,vib=0,vr=5.5,vd=.25):
    t=np.arange(n)/SR;fr=f*(1+vib*np.sin(2*np.pi*vr*t)*np.clip((t-vd)/.4,0,1))
    return 2*np.pi*np.cumsum(fr)/SR
def saw(ph,f,top=9000):
    y=np.zeros(len(ph))
    for k in range(1,int(top/f)+1):y+=np.sin(k*ph)/k
    return y*.6

class Song:
    def __init__(s,bpm,bars,seed):
        s.st=60/bpm/4;s.N=int(round(bars*16*s.st*SR));s.T=SR*8;s.R=np.random.default_rng(seed)
        s.bus={k:np.zeros((2,s.N+s.T))for k in('dr','bs','pl','ld','pd')}
    def noise(s,n):return s.R.uniform(-1,1,n)
    def add(s,bus,step,x,pan=0.,g=1.):
        i=int(round(step*s.st*SR))%s.N;x=x[:s.T]*g;a=(pan+1)*np.pi/4
        s.bus[bus][0,i:i+len(x)]+=x*np.cos(a)*1.414;s.bus[bus][1,i:i+len(x)]+=x*np.sin(a)*1.414
    def sec(s,steps):return steps*s.st
    # ---- instruments (mono arrays) ----
    def taiko(s,f=58,d=.75,g=1.):
        n=int(d*SR);t=np.arange(n)/SR;ph=2*np.pi*np.cumsum(f*(1+1.3*np.exp(-t*24)))/SR
        body=np.sin(ph)*np.exp(-t*3.2/d);skin=lp(s.noise(n),700)*np.exp(-t*38)*2.2
        return np.tanh(1.6*(body+skin))*g
    def shime(s,g=1.):
        n=int(.2*SR);t=np.arange(n)/SR;ph=2*np.pi*np.cumsum(330*(1+.5*np.exp(-t*60)))/SR
        return (np.sin(ph)*np.exp(-t*30)*.7+bp(s.noise(n),900,4200)*np.exp(-t*42)*1.3)*g
    def hat(s,g=1.,d=.05):
        n=int(.25*SR);t=np.arange(n)/SR
        return hp(s.noise(n),6500,4)*np.exp(-t/d)*g
    def swell(s,steps,g=1.):# rising noise into a downbeat
        n=int(s.sec(steps)*SR);t=np.arange(n)/n
        return hp(s.noise(n),2500)*t**2.5*g
    def crash(s,g=1.):
        n=int(2.2*SR);t=np.arange(n)/SR
        return hp(s.noise(n),4200,2)*np.exp(-t*2.1)*g
    def bass(s,m,steps,cut=520):
        n=int(s.sec(steps)*SR*.92);f=hz(m);ph=phase(f,n)
        y=lp(saw(ph,f,2500),cut)*1.4+np.sin(ph)*.7
        return np.tanh(y*1.3)*adsr(n,.004,.04,.7,.12)
    def pluck(s,m,dur=1.4,br=1.,dec=1.):
        n=int(dur*SR);f=hz(m);t=np.arange(n)/SR;y=np.zeros(n)
        for k in range(1,18):
            fk=f*k*(1+.0003*k*k)
            if fk>SR*.42:break
            y+=abs(np.sin(k*np.pi*.23))/k**(1.15/br)*np.sin(2*np.pi*fk*t+s.R.uniform(0,6.3))*np.exp(-t*dec*(1.6+.45*k**1.6))
        y+=bp(s.noise(n),2000,7000)*np.exp(-t*260)*.25
        return y*np.minimum(1,t/.0015)*np.clip((dur-t)/.05,0,1)
    def flute(s,m,steps):
        n=int(s.sec(steps)*SR*.97+.12*SR);f=hz(m);ph=phase(f,n,.006,5.3,.22)
        y=np.sin(ph)+.22*np.sin(2*ph)+.07*np.sin(3*ph)+bp(s.noise(n),f*1.5,f*3.2)*.09
        return y*adsr(n,.07,.14,.85,.5)
    def bow(s,m,steps):
        n=int(s.sec(steps)*SR*.97+.1*SR);f=hz(m);ph=phase(f,n,.007,5.8,.18)
        y=lp(saw(ph,f,7000),2600)+.25*np.sin(ph)
        return y*adsr(n,.05,.12,.9,.6)*.9
    def brass(s,m,steps):
        n=int(s.sec(steps)*SR*.95+.08*SR);f=hz(m);ph=phase(f,n,.004,5,.3);x=saw(ph,f,9000)
        t=np.arange(n)/SR;y=lp(x,1100)+(lp(x,3800)-lp(x,1100))*(.35+.65*np.exp(-t*7))
        return np.tanh(y*1.6)*adsr(n,.025,.09,.85,.4)*.8
    def pad(s,ms,steps,cut=1500,att=.6):
        n=int(s.sec(steps)*SR+.9*SR);L=np.zeros(n);R=np.zeros(n)
        for m in ms:
            for j,dt in enumerate((-.0045,0,.0045)):
                v=lp(saw(phase(hz(m)*(1+dt),n),hz(m),6000),cut);a=(j-1)*.7
                L+=v*(1-a)*.5;R+=v*(1+a)*.5
        e=adsr(n,att,.9,1,1)/len(ms)
        return L*e,R*e
    def choir(s,ms,steps):
        n=int(s.sec(steps)*SR+1.*SR);y=np.zeros(n)
        for m in ms:
            for dt in(-.004,.004):
                x=saw(phase(hz(m)*(1+dt),n,.005,5.1,.3),hz(m),5000)
                y+=bp(x,560,780)*1.0+bp(x,1000,1250)*.6+bp(x,2500,2800)*.25
        return y*adsr(n,.45,1,1,1)/len(ms)*1.6
    def padd(s,step,ms,steps,g=1.,**k):
        L,R=s.pad(ms,steps,**k);i=int(round(step*s.st*SR))%s.N;L=L[:s.T];R=R[:s.T]
        s.bus['pd'][0,i:i+len(L)]+=L*g;s.bus['pd'][1,i:i+len(R)]+=R*g
    def melody(s,bar,txt,ins,g=1.,pan=0.,bus='ld',oct=0):
        p=bar*16
        for m,l in seq(txt):
            if m is not None:s.add(bus,p,ins(m+12*oct,l),pan,g)
            p+=l
    # ---- mix: fold tails into the start, circular reverb, soft limit ----
    def render(s,sends):
        N=s.N;mix=np.zeros((2,N));wet=np.zeros((2,N))
        for k,b in s.bus.items():
            b=b.copy();b[:,:s.T]+=b[:,N:];b=b[:,:N]
            if k!='bs':b[0]=hp(b[0],40);b[1]=hp(b[1],40)
            mix+=b;wet+=b*sends.get(k,0)
        n=int(2.3*SR);t=np.arange(n)/SR;R=np.random.default_rng(99)
        for c in(0,1):
            ir=lp(R.uniform(-1,1,n),5500)*np.exp(-t*3.1)*np.minimum(1,t/.02);ir[:int(.018*SR)]=0;ir/=np.sqrt(np.sum(ir**2))
            h=np.zeros(N);h[:n]=ir;mix[c]+=np.real(np.fft.ifft(np.fft.fft(wet[c])*np.fft.fft(h)))*.9
        mix-=mix.mean(axis=1,keepdims=True)
        mix*=.17/np.sqrt(np.mean(mix**2))
        return np.tanh(mix/.9)*.9

def chord(r,q='m'):return [r,r+(3 if q=='m'else 4),r+7]
def drums_drive(S,bar,fill=False,full=True,crash=False):
    p=bar*16
    for k in(0,6,10):S.add('dr',p+k,S.taiko(58,.8),0,1.0 if k==0 else .8)
    for k in(4,12):S.add('dr',p+k,S.taiko(96,.45),.1,.75)
    for k in range(0,16,2):
        if k not in(4,12):S.add('dr',p+k,S.shime(),-.25,.32 if k%4 else .45)
    if full:
        for k in range(1,16,2):S.add('dr',p+k,S.hat(),.35,.22)
    if fill:
        for j,k in enumerate(range(8,16)):S.add('dr',p+k,S.taiko(90+j*9,.35),-.2+j*.06,.45+j*.07)
    if crash:S.add('dr',p,S.crash(),.0,.38)

def battle1():
    S=Song(152,32,11);D=midi('D2')
    A='D5:4 C5:2 A4:2 C5:4 D5:2 F5:2 | G5:6 F5:2 D5:8 | C5:4 A4:2 G4:2 A4:4 C5:2 A4:2 | D5:12 -:4 | D5:4 C5:2 A4:2 C5:4 D5:2 F5:2 | G5:4 A5:2 G5:2 F5:4 D5:4 | F5:4 G5:2 F5:2 D5:4 C5:2 A4:2 | D5:12 -:4'
    B='F5:8 G5:4 A5:4 | G5:8 -:2 E5:2 G5:4 | A5:6 G5:2 E5:4 C5:4 | D5:16 | F5:6 G5:2 A5:4 C6:4 | D6:4 C6:4 A5:4 G5:4 | A5:8 E5:4 G5:4 | F5:2 E5:2 D5:12'
    cA=[(0,'m'),(-4,''),(-2,''),(0,'m')];cB=[(-4,''),(-2,''),(7,'m'),(0,'m')]
    prog=[cA]+[cA,cA]+[cB,cB]+[cA]+[cA,cA]
    for b in range(32):
        r,q=prog[b//4][b%4];root=D+r;sec=b//4
        drums_drive(S,b,fill=b%4==3 and b not in(19,23),full=b>=4,crash=b in(4,12,28) )
        for k,o in zip(range(0,16,2),(0,0,12,0,7,0,12,10)):S.add('bs',b*16+k,S.bass(root+o,2),0,.8 if k%4 else 1)
        tones=[root+24,root+31,root+36,root+24+(3 if q=='m'else 4)+12]
        for k in range(16):
            if sec in(0,5)or k%2==0:S.add('pl',b*16+k,S.pluck(tones[[0,1,2,1,3,1,2,1][k%8]],.7),-.45,.30 if k%4 else .42)
        if 8<=b<24 and b%4==0 or b>=24 and b%4==0:S.padd(b*16,[x+24 for x in chord(root,q)],64,.5 if b<16 else .65)
    S.add('dr',3*16,S.swell(16),.0,.5);S.add('dr',27*16,S.swell(16),0,.45)
    S.melody(4,A,S.flute,.62,.1);S.melody(12,B,S.flute,.62,.1);S.melody(24,A,S.flute,.66,.1)
    S.melody(24,A,lambda m,l:S.pluck(m,.5,1.4),.22,-.3,'pl',-1)
    return S.render({'dr':.10,'pl':.28,'ld':.34,'pd':.45})

def battle2():
    S=Song(140,32,23);E=midi('E2');K=[0,2,3,5,7,8,10]# E natural minor
    deg=lambda d:E+24+12*(d//7)+K[d%7]
    riff=[(0,2),(0,1),(2,1),(3,2),(4,2),(6,2),(4,1),(3,1),(2,2),(0,2)]
    A='B4:6 D5:2 E5:4 G5:4 | E5:4 D5:4 C5:4 B4:4 | A4:6 B4:2 D5:4 F#5:4 | F#5:4 D5:4 B4:8 | B4:6 D5:2 E5:4 G5:4 | A5:4 G5:4 E5:4 G5:4 | F#5:6 E5:2 D5:4 A4:4 | B4:16'
    B='C5:4 E5:4 A5:6 G5:2 | G5:8 E5:4 C5:4 | D5:4 F#5:4 A5:4 B5:4 | G5:6 F#5:2 E5:8 | A5:4 B5:4 C6:6 B5:2 | G5:8 E5:4 G5:4 | F#5:4 A5:4 D6:4 C6:2 B5:2 | E5:16'
    cA=[0,5,6,4];cB=[3,5,6,0]
    prog=[cA,cA,cA,cB,cB,cA,cA,cA]
    for b in range(32):
        d0=prog[b//4][b%4];root=E+K[d0]-12*(d0>=5);sec=b//4;p=b*16
        q='m' if d0 in(0,3,4)else''
        S.add('dr',p,S.taiko(52,1.0),0,1.0);S.add('dr',p+8,S.taiko(62,.7),0,.85 if sec not in(5,)else .5)
        for k in(3,6,11,14):S.add('dr',p+k,S.taiko(85,.35),.15,.42)
        for k in(4,12):S.add('dr',p+k,S.shime(),-.2,.6)
        if sec>0:
            for k in range(0,16,2):S.add('dr',p+k+1,S.hat(.9,.04),.3,.2);S.add('dr',p+k,S.hat(.5,.03),.3,.12)
        if b%4==3 and sec not in(4,5):
            for j,k in enumerate((10,12,13,14,15)):S.add('dr',p+k,S.taiko(100+j*12,.3),-.1,.45+j*.08)
        if b in(4,20,24):S.add('dr',p,S.crash(),0,.38)
        for k,l,o in((0,3,0),(3,3,0),(6,2,12),(8,3,0),(11,3,7),(14,2,10)):S.add('bs',p+k,S.bass(root+12+o,l,640),0,.85)
        pos=p
        for dd,l in riff:S.add('pl',pos,S.pluck(deg(dd+d0)-12*(d0>=5),.45,1.6,1.8),.4,.36 if sec in(0,5)else .24);pos+=l
        if sec in(3,4,5)or b>=28:S.padd(p,[x+24 for x in chord(root,q)],16,.45,cut=1200,att=.4)
    S.add('dr',19*16+8,S.swell(8),0,.5);S.add('dr',23*16,S.swell(16),0,.4)
    S.melody(4,A,S.bow,.5,-.1);S.melody(12,B,S.bow,.52,-.1);S.melody(24,A,S.bow,.54,-.1)
    S.melody(24,A,S.flute,.3,.25,'ld',1)
    return S.render({'dr':.12,'pl':.25,'ld':.33,'pd':.5})

def boss():
    S=Song(164,32,37);C=midi('C#2')
    A='C#5:4 -:2 C#5:2 E5:4 G#5:4 | A5:6 F#5:2 D5:8 | E5:4 -:2 E5:2 G#5:4 C#6:4 | B5:6 A5:2 F#5:8 | E5:4 -:2 E5:2 A5:4 C#6:4 | B5:4 A5:4 F#5:4 D5:4 | E5:4 G#5:4 C#6:6 B5:2 | D6:4 C#6:12'
    B='C#6:8 B5:4 A5:4 | B5:8 F#5:8 | G#5:12 E5:4 | C#5:16 | D5:4 F#5:4 A5:4 D6:4 | C#6:4 A5:4 F#5:4 D5:4 | E5:4 G#5:4 B5:4 D6:4 | C#6:16'
    cA=[(0,'m'),(1,''),(0,'m'),(-2,'m'),(-4,''),(-2,'m'),(0,'m'),(0,'m')];cB=[(-4,''),(-2,'m'),(0,'m'),(0,'m'),(1,''),(1,''),(0,'m'),(0,'m')]
    ch=cA[:4]+cA+cB+cA[:4]+cA
    for b in range(32):
        r,q=ch[b];root=C+r;p=b*16;sec=b//4
        for k in(0,3,6,8,11,14):S.add('dr',p+k,S.taiko(50 if k in(0,8)else 64,.75),0,1 if k in(0,8)else .7)
        for k in(4,12):S.add('dr',p+k,S.taiko(105,.4),.1,.85);S.add('dr',p+k,S.shime(),-.15,.5)
        if b>=4:
            for k in range(16):S.add('dr',p+k,S.hat(1,.035),.35,.22 if k%2 else .12)
        if b%4==3:
            for j,k in enumerate(range(8,16)):S.add('dr',p+k,S.taiko(80+j*10,.3),-.3+j*.08,.5+j*.06)
        if b in(4,12,20,24):S.add('dr',p,S.crash(),0,.45)
        for k in range(16):S.add('bs',p+k,S.bass(root+(1 if k in(6,14)else 0)+(12 if k%4==2 else 0),1,700),0,.75 if k%4 else 1)
        if 20<=b<24 or b<4:
            for k in(2,7,10,15):S.add('ld',p+k,S.brass(root+24,1.5),.3,.33)
        if b%2==0:
            y=S.choir([x+36 for x in chord(root,q)],32);S.add('pd',p,y,-.15,.32 if 4<=b<12 or b>=24 else .42)
    S.add('dr',19*16,S.swell(16),0,.5)
    S.melody(4,A,S.brass,.55,.05);S.melody(12,B,S.brass,.55,.05);S.melody(24,A,S.brass,.6,.05)
    S.melody(24,A,S.brass,.25,-.35,'ld',-1)
    return S.render({'dr':.12,'ld':.3,'pd':.4,'pl':.3})

def menu():
    S=Song(84,16,5);A2=midi('A2')
    M='A4:4 C5:4 E5:8 | D5:4 C5:4 A4:8 | G4:4 A4:4 C5:4 D5:4 | E5:12 -:4 | F5:4 E5:4 C5:8 | D5:4 E5:4 G5:8 | E5:6 D5:2 C5:4 B4:4 | A4:16'
    prog=[(0,'m'),(-4,''),(-2,''),(7,'m'),(-4,''),(-2,''),(0,'m'),(0,'m'),(0,'m'),(-4,''),(-2,''),(7,'m'),(-4,''),(-2,''),(7,'m'),(7,'m')]
    for b in range(16):
        r,q=prog[b];root=A2+r;p=b*16
        S.padd(p,[x+24 for x in chord(root,q)],16,.6,cut=1100,att=.9)
        S.add('bs',p,S.bass(root,12,300),0,.55)
        tones=[root+24,root+31,root+36,root+39 if q=='m'else root+40,root+43]
        for j,k in enumerate(range(0,16,2)):S.add('pl',p+k,S.pluck(tones[(0,1,2,3,4,3,2,1)[j]],1.8,.9,.7),-.35+.1*j,.26 if j else .34)
        S.add('dr',p,S.taiko(55,1.1),0,.45)
        if b%2:S.add('dr',p+8,S.taiko(62,.8),0,.25)
        if b>=4 and b<12:S.add('dr',p+12,S.shime(),-.2,.12)
    S.melody(4,M,S.flute,.6,.12)
    return S.render({'dr':.18,'pl':.4,'ld':.45,'pd':.55})

def save(name,y):
    os.makedirs(os.path.join(ROOT,'tmp'),exist_ok=True);os.makedirs(os.path.join(ROOT,'audio'),exist_ok=True)
    w=os.path.join(ROOT,'tmp',name+'.wav');o=os.path.join(ROOT,'audio',name+'.mp3')
    with wave.open(w,'wb')as f:
        f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR)
        f.writeframes((np.clip(y.T,-1,1)*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-codec:a','libmp3lame','-b:a','128k','-map_metadata','-1',o],check=True)
    print(name,f'{y.shape[1]/SR:.1f}s',y.shape[1],'samples',os.path.getsize(o)//1024,'KB')

TR={'menu':menu,'battle1':battle1,'battle2':battle2,'boss':boss}
if __name__=='__main__':
    for n in sys.argv[1:]or TR:save(n,TR[n]())
