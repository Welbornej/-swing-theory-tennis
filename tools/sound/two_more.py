# the soundtracks for Miko Rally (hana) and Kay Popp (dasi), and the sound of their two courts. Every note and noise here is made from nothing: no samples, no libraries.
# usage: python3 tools/sound/two_more.py [hana dasi bath river]   writes game/m-<name>-beat|tune|heat.mp3 and game/c-<court>.mp3
# Same tempo, length and layers as the other four (claude/sound-upgrade.md), so the game can swap from one to another on the beat
import os,re,subprocess,sys
import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,lfilter
from pedalboard import Pedalboard,Compressor,Reverb,HighpassFilter,LowpassFilter,PeakFilter,Distortion,Delay,Chorus,LowShelfFilter
SR=44100;BPM=124;BEAT=60/BPM;BARS=32;N=int(round(BARS*4*BEAT*SR));G=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/game/';rng=np.random.default_rng(7)
PC=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def midi(s):m=re.fullmatch(r'([A-G])([#b]?)(\d)',s);return 12*(int(m[3])+1)+PC[m[1]]+{'#':1,'b':-1,'':0}[m[2]]
hz=lambda n:440*2**((n-69)/12)
T=lambda d:np.arange(int(d*SR))/SR
filt=lambda x,a,k,o=2:sosfilt(butter(o,a,k,fs=SR,output='sos'),x,axis=-1)
nz=lambda n:rng.standard_normal(n)
def fx(x,*b):return Pedalboard(list(b))(np.concatenate([x[:,-SR*4:],x],1).astype(np.float32),SR)[:,SR*4:]
class Tr:      # one player on a loop: whatever rings past the end comes round to the start
    def __init__(s,vol=1,pan=0,loose=.004):s.x=np.zeros((2,N));s.v=vol;s.p=pan;s.l=loose
    def at(s,b,y,v=1):
        y=y*v*s.v*rng.uniform(.94,1.05);i=int((b*BEAT+rng.normal(0,s.l))*SR)%N;l,r=np.sqrt(.5*(1-s.p))*1.414,np.sqrt(.5*(1+s.p))*1.414
        while len(y):m=min(len(y),N-i);s.x[0,i:i+m]+=y[:m]*l;s.x[1,i:i+m]+=y[:m]*r;y=y[m:];i=0
    def hits(s,b,pat,fn,step=.25):
        for i,c in enumerate(pat.replace(' ','')):
            if c!='.':s.at(b+i*step,fn(),{'X':1.2,'x':.85,'o':.42,'g':.2}[c])
    def line(s,b,txt,fn,v=1,tr=0,gate=.92):
        for w in txt.split():
            if w=='|':continue
            n,d=w.split(':');d=float(d)
            if n!='-':
                for q in n.split('+'):s.at(b,fn(midi(q)+tr,d*gate*BEAT),v)
            b+=d
def end(y,ms=8):n=int(ms/1000*SR);y=y.copy();y[-n:]*=np.linspace(1,0,n);return y
# ---- instruments
def pluck(n,d,bright=.5,ring=1.7,bend=0):      # a plucked string, from a burst of noise going round and round
    f=hz(n);L=max(ring,d)+.05;m=int(L*SR);P=SR/f-.5;k=int(P);fr=P-k;ex=np.zeros(m);b=nz(k);b=np.convolve(b,np.ones(3)/3,'same')*(1-bright)+b*bright;ex[:k]=b-b.mean();g=.5**(1/(f*.55*ring));a=np.zeros(k+3);a[0]=1;c=g*np.array([.5*(1-fr),.5,.5*fr]);a[k]-=c[0];a[k+1]-=c[1];a[k+2]-=c[2];y=lfilter([1],a,ex);t=np.arange(m)/SR
    if bend:w=np.cumsum(2**(bend/12*np.exp(-t/.05)*-1));y=np.interp(np.minimum(w,m-1),np.arange(m),y)
    y=y*np.minimum(1,t/.0015)*np.where(t>d,np.exp(-(t-d)/.16),1);y=y+.35*np.sin(2*np.pi*f*t)*np.exp(-t/.25);return end(y/np.abs(y).max()*.8)
def ep(n,d,a=1.6,rel=.18):f=hz(n);t=T(d+rel*4);e=np.exp(-t/1.1)*np.where(t>d,np.exp(-(t-d)/rel),1)*np.minimum(1,t/.004);m=a*np.exp(-t/.35);return end((np.sin(2*np.pi*f*t+m*np.sin(2*np.pi*f*t))+.25*np.sin(2*np.pi*f*7*t)*np.exp(-t/.05))*e*.6)
def flute(n,d):
    f=hz(n);t=T(d+.14);v=np.minimum(1,t/.35)*.010;p=2*np.pi*np.cumsum(f*(1+v*np.sin(2*np.pi*5.1*t)-.02*np.exp(-t/.03)))/SR;e=np.minimum(1,t/.05)*np.where(t>d,np.exp(-(t-d)/.05),1);b=filt(nz(len(t)),[f*.9,min(f*2.6,16000)],'band');return end((np.sin(p)+.28*np.sin(2*p)+.10*np.sin(3*p)+.16*b/np.abs(b).max())*e*.6)
def saws(n,d,c0,c1,ct,det=(-9,0,9),rel=.05,sq=0):
    f=hz(n);t=T(d+rel*4);c=c1+(c0-c1)*np.exp(-t/ct);o=np.zeros(len(t))
    for q in det:
        g=f*2**(q/1200);p=2*np.pi*g*t+rng.uniform(0,6)
        for h in range(1,int(min(48,SR*.42/g))+1,2 if sq else 1):
            w=1/np.sqrt(1+(g*h/c)**4)
            if w.max()<.004:break
            o+=np.sin(h*p)/h*w
    return end(o*np.minimum(1,t/.004)*np.where(t>d,np.exp(-(t-d)/rel),1)/len(det)**.6*.7)
def vox(n,d,v='a'):      # a chopped "ah": a buzz through a mouth shape
    F={'a':(800,1250,2700),'o':(480,850,2600),'e':(500,1850,2600),'u':(330,900,2300)}[v];f=hz(n);t=T(d+.10);p=2*np.pi*np.cumsum(f*(1+.012*np.minimum(1,t/.2)*np.sin(2*np.pi*5.6*t)+.05*np.exp(-t/.025)))/SR;o=np.zeros(len(t))
    for h in range(1,int(min(40,6000/f))+1):q=f*h;o+=np.sin(h*p)*sum(a/np.sqrt(1+((q-c)/110)**2) for c,a in zip(F,(1,.6,.3)))/h**.25
    return end(o/np.abs(o).max()*np.minimum(1,t/.012)*np.where(t>d,np.exp(-(t-d)/.03),1)*.7)
def bell(n,d=.5):f=hz(n);t=T(1.1);return end((np.sin(2*np.pi*f*t+1.4*np.exp(-t/.09)*np.sin(2*np.pi*f*3.5*t))*np.exp(-t/.33)+.3*np.sin(2*np.pi*f*2*t)*np.exp(-t/.2))*np.minimum(1,t/.002)*.5)
def kick(f=48,ms=140,click=.10,drive=1.7):t=T(.36);p=f+140*np.exp(-t/.022)+420*np.exp(-t/.003);return end(np.tanh(drive*np.sin(2*np.pi*np.cumsum(p)/SR)*np.exp(-t/(ms/1000)))+click*nz(len(t))*np.exp(-t/.003))
def sub(n,d,drive=1.6):f=hz(n);t=T(d+.08);x=np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)*np.exp(-t/.2)+.18*np.sin(6*np.pi*f*t)*np.exp(-t/.12);return end(np.tanh(drive*x*np.minimum(1,t/.005)*np.where(t>d,np.exp(-(t-d)/.02),1))*.8)
def knock(f=430,ms=38):t=T(.25);return end((np.sin(2*np.pi*f*t)+.7*np.sin(2*np.pi*f*1.62*t)*np.exp(-t/.02)+.4*np.sin(2*np.pi*f*2.71*t)*np.exp(-t/.012)+.5*np.sin(2*np.pi*f*.5*t))*np.exp(-t/(ms/1000))*np.minimum(1,t/.0008)*.7)
def taiko(f=78,ms=260):t=T(.9);p=f*(1+.35*np.exp(-t/.03));b=filt(nz(len(t)),[180,900],'band')*np.exp(-t/.03);return end(np.tanh(1.5*(np.sin(2*np.pi*np.cumsum(p)/SR)*np.exp(-t/(ms/1000))+.4*np.sin(2*np.pi*np.cumsum(p*1.59)/SR)*np.exp(-t/.09)+.5*b/np.abs(b).max())))
def hat(lo=7500,ms=18):t=T(ms*7/1000);return end(filt(nz(len(t)),[lo,16000],'band')*np.exp(-t/(ms/1000)))
def snare():t=T(.24);b=filt(nz(len(t)),[1200,9000],'band');return end(.75*b/np.abs(b).max()*np.exp(-t/.07)+.55*np.sin(2*np.pi*(195+90*np.exp(-t/.01))*t)*np.exp(-t/.06))
def snap():
    o=np.zeros(int(.22*SR))
    for a in(0,.009,.017):i=int(a*SR);t=np.arange(len(o)-i)/SR;o[i:]+=filt(nz(len(t)),[1300,5200],'band')*np.exp(-t/(.012 if a<.017 else .055))
    return end(o/np.abs(o).max()*.8)
def shaker():t=T(.07);return end(filt(nz(len(t)),[5200,13000],'band')*np.sin(np.pi*np.minimum(1,t/.06))**2*.8)
def rise(d,a,b):n=int(d*SR);x=nz(n);u=np.arange(n)/n;o=np.zeros(n);K=20;[o.__iadd__(np.exp(-.5*((u*K-k-.5)/1.2)**2)*filt(x,[a*(b/a)**(k/K)*.7,min(a*(b/a)**(k/K)*1.5,18000)],'band')) for k in range(K)];return end(o/np.abs(o).max()*u**1.6)
def duck(x,d=.5,rel=.17,on=(0,1,2,3)):t=np.arange(N)/SR/BEAT%4;g=np.ones(N);[g.__imul__(1-d*np.exp(-(((t-b)%4*BEAT)/rel)**2)) for b in on];return x*g
CH=dict(F='F2 A3 C4 E4 G4',G='G2 B3 D4 E4 A4',Em='E2 G3 B3 D4 F#4',Am='A2 G3 B3 C4 E4',Dm='D2 F3 A3 C4 E4',E='E2 G#3 B3 D4 E4',C='C2 G3 B3 D4 E4',D='D2 F#3 A3 C#4 E4',Bm='B2 F#3 A3 D4 E4',Gm='G2 B3 D4 F#4 A4')
ch=lambda c:[midi(q) for q in CH[c].split()]
# ---- Miko: warm, dry and patient. Two knocks answer every phrase, and a plucked line that never raises its voice
def hana():
    A='F G Em Am'.split()*2;B='Dm G Em Am F G E Am'.split();form=A+A+B+A;k=Tr(.80,0,.002);kn=Tr(.52,-.18,.002);sh=Tr(.20,.35);rm=Tr(.30,.15);bs=Tr(.62,0,.003);tk=Tr(.34,0,.003)
    for i,c in enumerate(form):
        b=i*4;k.hits(b,'X.....x.X...x...' if i%2==0 else 'X.....x.X.x.....',lambda:kick(46,120,.05,1.4));sh.hits(b,'o.xoo.xoo.xoo.xo',shaker);rm.hits(b,'....x.......x...',lambda:knock(980,16));kn.hits(b,'............X.X.' if i%2 else '..............x.',lambda:knock(405,44))
        if i%8==7:tk.hits(b,'........x.xxX...',taiko)
        r=ch(c)[0];r=r-12 if r>45 else r
        for q,d,o in((0,.7,0),(1.5,.4,0),(2,.7,12 if i%4==1 else 0),(3,.4,7),(3.5,.4,0)):bs.at(b+q,sub(r+o if r+o<50 else r+o-12,d*BEAT),1 if q==0 else .8)
    beat=fx(k.x+tk.x,Compressor(-14,3,6,90))+fx(kn.x+rm.x,Reverb(room_size=.42,damping=.5,wet_level=.20,dry_level=.9))+sh.x+fx(bs.x,LowpassFilter(1400),Compressor(-18,3,8,90))
    ko=Tr(.60,-.10);k2=Tr(.40,.30);pd=Tr(.30,.12);fl=Tr(.44,.05)
    M='A4:1 C5:.5 E5:.5 D5:1 C5:.5 A4:.5 | B4:1.5 G4:.5 A4:1 -:1 | G4:.5 B4:.5 E5:1 D5:.5 B4:.5 G4:1 | A4:2 -:2 | A4:1 C5:.5 E5:.5 G5:1 E5:.5 D5:.5 | B4:.5 D5:.5 E5:1 D5:1 -:1 | E5:.5 D5:.5 B4:.5 G4:.5 F#4:.5 G4:.5 B4:1 | A4:2 -:2'
    F_='F5:1.5 E5:.5 D5:1 C5:1 | D5:1 B4:1 G4:2 | E5:1.5 F#5:.5 G5:1 E5:1 | C5:1 B4:.5 C5:.5 A4:2 | A5:1.5 G5:.5 F5:1 E5:1 | D5:1 E5:.5 D5:.5 B4:2 | G#4:1 B4:1 D5:1 E5:1 | A4:3 -:1'
    p1=lambda n,d:pluck(n,d,.55,1.6,.55 if rng.uniform()<.3 else 0);ko.line(0,M,p1);ko.line(32,M,p1);k2.line(32,M,lambda n,d:pluck(n,d,.35,1.4),.8,tr=-12);ko.line(96,M,p1);k2.line(96,M,lambda n,d:pluck(n,d,.7,1.2),.6,tr=12);fl.line(64,F_,flute)
    for i,c in enumerate(form):
        for q,d in((0,1.4),(1.5,.4),(2.5,1.3)):
            for j,n in enumerate(ch(c)[1:]):pd.at(i*4+q+j*.012,ep(n,d*BEAT),.8 if q else 1)
        if 16<=i<24:[k2.at(i*4+j*.5,pluck(ch(c)[1+(j*2)%4]+12,.4*BEAT,.3,.9),.55) for j in range(8)]
    tune=fx(ko.x+k2.x,HighpassFilter(150),PeakFilter(2600,2.5,.8),Delay(BEAT*.75,.22,.13),Reverb(room_size=.5,damping=.45,wet_level=.17,dry_level=.92))+fx(pd.x,HighpassFilter(170),Chorus(.7,.2,7,.1,.35),Reverb(room_size=.5,wet_level=.14,dry_level=.9))+fx(fl.x,HighpassFilter(300),Delay(BEAT*.75,.28,.18),Reverb(room_size=.7,wet_level=.26,dry_level=.85))
    ar=Tr(.55,.28);t2=Tr(.40,-.1,.003);cl=Tr(.26,-.3)
    for i,c in enumerate(form):
        L=[n+12 for n in ch(c)[1:]]
        for j in range(16):ar.at(i*4+j*.25,pluck(L[[0,2,1,3,2,3,1,2][j%8]],.2*BEAT,.65,.7),1 if j%4==0 else .7)
        t2.hits(i*4,'X..x..x.X..x..xx' if i%4!=3 else 'X.x.x.x.X.xxxxxx',lambda:taiko(rng.choice([74,92]),190));cl.hits(i*4,'x...x...x...x...',lambda:knock(1500,12))
    heat=fx(ar.x,HighpassFilter(300),Reverb(room_size=.45,wet_level=.14,dry_level=.9))+fx(t2.x,Compressor(-14,3,4,80),Reverb(room_size=.5,wet_level=.15,dry_level=.92))+cl.x
    return beat,tune,heat
# ---- Kay: two-step and bright, with a chopped voice for a hook, and everything lands on the eighth count
def dasi():
    A='C D Bm Em C D Em G'.split();B='Am D Bm Em C D C D'.split();form=A+A+B+A;k=Tr(.92,0,.001);sn=Tr(.50,.05,.002);sp=Tr(.34,-.12,.002);h=Tr(.20,.22,.002);o=Tr(.16,-.2,.002);bs=Tr(.66,0,.002);ri=Tr(.16)
    for i,c in enumerate(form):
        b=i*4;k.hits(b,['X.....x...X.....','X.....x...X..x..'][i%2],lambda:kick(50,130,.09));sn.hits(b,'....X.......X...' if i%8!=7 else '....X..x..x.X.xX',snare);sp.hits(b,'....x.......x...',snap)
        for j,q in enumerate('x.gxx.gxx.gxx.xg'):      # a little swing in the hats
            if q!='.':h.at(b+j*.25+(.055 if j%2 else 0),hat(),{'x':.8,'g':.35}[q])
        o.hits(b,'..x...x...x...x.',lambda:hat(6200,55));r=ch(c)[0];r=r-12 if r>43 else r;P=((0,.9,0),(1.5,.35,0),(1.78,.2,12),(2.5,.8,0),(3.5,.35,7)) if i%2==0 else ((0,.6,0),(.78,.2,12),(1.5,.7,0),(2.5,.5,0),(3.28,.2,12),(3.5,.35,0))
        for q,d,t in P:bs.at(b+q,sub(r+t,d*BEAT,2.1)+0*np.zeros(1),1 if q==0 else .85)
        if i%8==7:ri.at(b,rise(4*BEAT,500,9000),1)
    wob=np.zeros((2,N));beat=fx(k.x,Compressor(-10,3,3,60))+fx(sn.x+sp.x,Reverb(room_size=.4,wet_level=.13,dry_level=.92))+h.x+o.x+ri.x+fx(duck(bs.x,.35,.12,(0,2.5)),Distortion(4),LowpassFilter(2200))*.9
    pl=Tr(.30,-.22);pr=Tr(.30,.22);vx=Tr(.50,.0,.002);v2=Tr(.30,.35,.002);bl=Tr(.34,.18,.002);pdx=Tr(.17)
    for i,c in enumerate(form):
        L=ch(c)[1:];S_=(0,.78,1.5,2.5,3.28) if i%2==0 else (.5,1.5,2.28,3)
        for q in S_:
            for j,n in enumerate(L):(pl if j%2 else pr).at(i*4+q,saws(n+12 if n<62 else n,.16*BEAT,5200,500,.06,(-8,8),.07),1 if q in(0,.5) else .8)
        for n in L:pdx.at(i*4,saws(n,3.8*BEAT,1700,1300,.6,(-13,-5,5,13),.2),1 if not 16<=i<24 else 1.5)
    HK=[('a','E5:.5 -:.25 E5:.25 G5:.5 F#5:.5 D5:.5 -:.5 B4:.5 D5:.5'),('o','E5:.5 D5:.25 B4:.25 A4:.5 B4:1 -:1.5'),('a','F#5:.5 -:.25 F#5:.25 A5:.5 F#5:.5 D5:.5 -:.5 B4:.5 D5:.5'),('e','E5:1 B4:.5 G4:.5 B4:.5 -:.5 E5:.5 G5:.5'),('a','G5:.5 -:.25 G5:.25 B5:.5 A5:.5 G5:.5 -:.5 E5:.5 G5:.5'),('o','A5:.5 F#5:.25 D5:.25 E5:.5 F#5:1 -:1.5'),('e','E5:.5 G5:.5 B5:.5 A5:.5 G5:.5 F#5:.5 E5:.5 D5:.5'),('a','E5:1.5 -:.5 B4:.25 D5:.25 E5:.25 G5:.25 B5:1')]
    for b0,v,t in((0,1,0),(32,1,0),(96,1,0)):
        for i,(w,s) in enumerate(HK):vx.line(b0+i*4,s,lambda n,d,w=w:vox(n,d,w),v,gate=.7);(bl.line(b0+i*4,s,lambda n,d:bell(n+12),.55) if b0 else None);(v2.line(b0+i*4,s,lambda n,d:vox(n-12,d,'u'),.9,gate=.7) if b0==96 else None)
    BR='C5:1.5 B4:.5 A4:1 E5:1 | D5:1 F#5:1 A5:2 | F#5:1.5 E5:.5 D5:1 B4:1 | E5:3 -:1 | G5:1 E5:1 C5:1 E5:1 | F#5:1.5 G5:.5 A5:2 | G5:.5 G5:.5 E5:.5 G5:.5 B5:1 G5:1 | A5:.5 A5:.5 F#5:.5 A5:.5 D6:2';vx.line(64,BR,lambda n,d:vox(n,d,'o'),.85);bl.line(64,BR,lambda n,d:bell(n+12),.6)
    tune=fx(duck(pl.x+pr.x,.30),HighpassFilter(240),Delay(BEAT*.75,.30,.20),Reverb(room_size=.5,wet_level=.15,dry_level=.9))+fx(duck(pdx.x,.55),HighpassFilter(200),Chorus(.6,.25,7,.1,.35))+fx(vx.x+v2.x,HighpassFilter(230),PeakFilter(3200,3,.8),Compressor(-18,3,4,80),Delay(BEAT*.5,.25,.16),Reverb(room_size=.55,wet_level=.16,dry_level=.92))+fx(bl.x,Delay(BEAT*.75,.32,.22),Reverb(room_size=.6,wet_level=.2,dry_level=.85))
    ld=Tr(.24,-.28,.001);c8=Tr(.34,.15,.002);tm=Tr(.30,.1,.002)
    for i,c in enumerate(form):
        L=[n+12 for n in ch(c)[1:]]
        for j in range(16):ld.at(i*4+j*.25,saws(L[[0,1,2,3,2,1,3,2][j%8]]+(12 if j%8==7 else 0),.13*BEAT,7600,1300,.05,(-9,9),.04,1),1 if j%4==0 else .7)
        c8.hits(i*4,'X...X...X...X...' if i%2 else 'X...X...X.X.X.X.',snap);tm.hits(i*4,'x.x..x..x.x..xx.',lambda:taiko(150,80))
    heat=fx(ld.x,HighpassFilter(450),Delay(BEAT*.25,.28,.2),Reverb(room_size=.45,wet_level=.13,dry_level=.9))+fx(c8.x+tm.x,Reverb(room_size=.45,wet_level=.14,dry_level=.92))
    return beat,tune,heat
def master(x,lufs):
    import pyloudnorm as pn
    y=Pedalboard([HighpassFilter(32),Compressor(-14,1.8,12,140)])(x.astype(np.float32),SR);y=y*10**((lufs-pn.Meter(SR).integrated_loudness(y.T))/20);a=np.abs(y);k=.72;return np.where(a>k,np.sign(y)*(k+(1-k)*np.tanh((a-k)/(1-k))),y)
# ---- the courts: twenty seconds each, joined end to start
CN=20*SR
def lay(x,b,y,g=1,p=0):
    y=np.asarray(y)*g;y=np.stack([y*np.sqrt(.5-.5*p)*1.414,y*np.sqrt(.5+.5*p)*1.414]) if y.ndim==1 else y;i=int(b*SR)%CN
    while y.shape[1]:m=min(y.shape[1],CN-i);x[:,i:i+m]+=y[:,:m];y=y[:,m:];i=0
def air(lo,hi,seed):r=np.random.default_rng(seed);f=np.fft.rfftfreq(CN,1/SR);a=1/np.sqrt((1+(lo/np.maximum(f,1))**2)*(1+(f/hi)**2));y=np.stack([np.fft.irfft(a*np.exp(2j*np.pi*r.uniform(size=len(f))),CN) for _ in(0,1)]);return y/y.std()*.13
def slow(n,seed,lo=0,hi=1):r=np.random.default_rng(seed+50);t=np.arange(CN)/CN;y=sum(np.sin(2*np.pi*(k*t+r.uniform()))/k**.5 for k in range(1,n+1));return lo+(hi-lo)*(y-y.min())/(y.max()-y.min())
hall=lambda y,s=.8,w=.5,d=.6:Pedalboard([Reverb(room_size=s,damping=.4,wet_level=w,dry_level=d)])(np.pad(np.stack([y,y]),((0,0),(0,int(1.6*SR)))).astype(np.float32),SR)
def drip(f):t=T(.09);return end(np.sin(2*np.pi*np.cumsum(f*(1+1.1*t/.09))/SR)*np.exp(-t/.03)*np.minimum(1,t/.003))
def chirp(a,b,d,v=60):t=T(d);return end(np.sin(2*np.pi*np.cumsum(a+(b-a)*t/d+v*np.sin(2*np.pi*36*t))/SR)*np.sin(np.pi*np.minimum(1,t/d))**.6)
def birds(x,at,g,p,lo=2300,hi=4200):
    b=at
    for _ in range(rng.integers(3,7)):f=rng.uniform(lo,hi);lay(x,b,hall(chirp(f,f*rng.uniform(.75,1.25),rng.uniform(.05,.14)),.75,.4,.6),g*rng.uniform(.6,1));b+=rng.uniform(.12,.42)
def bath():
    x=air(500,2600,3)*.16*slow(7,3,.6,1)+air(2600,8000,4)*.05*slow(5,4,.4,1)+air(120,380,5)*.22*slow(3,5,.4,1)      # a tap somewhere, steam, and the harbor
    for _ in range(64):lay(x,rng.uniform(0,20),drip(rng.uniform(500,1500)),rng.uniform(.03,.14),rng.uniform(-.8,.8))
    for b in(3.4,3.95,13.1):lay(x,b,hall(knock(330,70),.95,.75,.35),.34)      # a wooden pail set down on tile, a long way in
    birds(x,8.0,.05,0);birds(x,17.0,.04,0,1600,2600);t=T(2.6);lay(x,10.2,end((np.sin(2*np.pi*146*t)+.5*np.sin(2*np.pi*219*t))*np.minimum(1,t/.25)*np.minimum(1,(2.6-t)/.5),40),.035,-.6)      # a ferry
    return x
def river():
    x=air(160,700,13)*.30*slow(6,13,.35,1)+air(1200,4200,14)*.05*slow(9,14,.2,1)+air(60,190,15)*.30*slow(2,15,.7,1)
    for b,g in((.8,.08),(4.4,.05),(7.9,.07),(12.3,.05),(16.4,.08)):birds(x,b,g,0)
    n=int(7*SR);u=np.linspace(-1,1,n);r=filt(nz(n),[70,420],'band');k=np.zeros(n)      # the first train over the bridge
    for i in range(26):j=int((.4+i*.24+(.07 if i%2 else 0))*SR);w=knock(150,30);k[j:j+len(w)]+=w[:max(0,n-j)]
    lay(x,9.0,(r/np.abs(r).max()*.5+k*.30)*np.exp(-(u/.45)**2),.30,.2);t=T(.5);ding=np.sin(2*np.pi*2350*t)*np.exp(-t/.12)+.5*np.sin(2*np.pi*3900*t)*np.exp(-t/.07);lay(x,3.0,end(ding),.05,-.5);lay(x,3.22,end(ding),.05,-.45);return x
if __name__=='__main__':
    W=sys.argv[1:] or['hana','dasi','bath','river'];run=lambda *a:subprocess.run(['ffmpeg','-y','-loglevel','error',*a],check=True)
    for k in W:
        rng=np.random.default_rng(sum(map(ord,k)))
        if k in('hana','dasi'):
            for nm,x,l in zip(('beat','tune','heat'),globals()[k](),(-17.5,-16.5,-20)):y=master(x,l);p=int(.4*SR);z=np.concatenate([y[:,-p:],y,y[:,:int(.7*SR)]],1);sf.write('/tmp/m.wav',z.T,SR);sf.write(f'/tmp/{k}-{nm}.wav',y.T,SR);f=G+f'm-{k}-{nm}.mp3';run('-i','/tmp/m.wav','-c:a','libmp3lame','-b:a',{'beat':'96k','tune':'112k','heat':'64k'}[nm],*(['-ac','1'] if nm=='heat' else[]),f);print(k,nm,os.path.getsize(f)//1024,'KB peak',round(float(np.abs(y).max()),2),flush=True)
        else:
            x=globals()[k]();x=filt(np.concatenate([x[:,-SR:],x],1),45,'high')[:,SR:];x=np.tanh(x/np.sqrt((x**2).mean())*.10);p=int(.3*SR);sf.write('/tmp/c.wav',np.concatenate([x[:,-p:],x,x[:,:int(.5*SR)]],1).T.astype(np.float32),SR);f=G+f'c-{k}.mp3';run('-i','/tmp/c.wav','-c:a','libmp3lame','-b:a','72k','-ar','32000',f);print(k,os.path.getsize(f)//1024,'KB',flush=True)
