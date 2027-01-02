# the sound for each promo: the player's own song, hits and booms on the cuts, the game's crowd and racket, and the announcer
import json,subprocess,sys,numpy as np,soundfile as sf
from pedalboard import Pedalboard,HighpassFilter,LowpassFilter,LowShelfFilter,PeakFilter,HighShelfFilter,Compressor,Reverb,Limiter,Gain
from edit import P,B,BEATS
SR=44100;G='/home/claude/play/game/';X='/home/claude/t/s3/out/extras/';C={}
def load(f):
    if f not in C:C[f]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,dtype=np.float32).reshape(-1,2).astype(float)
    return C[f]
AT={}
for n in('sfx','crowd','more'):
    for k,q in json.load(open(G+n+'.json')).items():AT[k]=(n,q)
def off(x):
    m=min(len(x),int(.3*SR));i=np.where(np.abs(x[:m,0])>=.45)[0];return i[0]/SR-.1 if len(i) else 0
def game(k):
    n,q=AT[k];x=load(G+n+'.mp3');a=int((off(x)+q[0]+.1)*SR);return x[a:a+int(q[1]*SR)]
rng=np.random.default_rng(3);T=lambda s:np.arange(int(s*SR))/SR;st=lambda m:np.stack([m,m],1)
def boom(f0=95,f1=34,d=1.1,click=.5):
    t=T(d*2);f=f1+(f0-f1)*np.exp(-t*14);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*3.4/d);x=np.tanh(x*2.2)*.8;n=rng.normal(size=len(t))*np.exp(-t*30);n=Pedalboard([LowpassFilter(1800),HighpassFilter(120)])(n.astype(np.float32)[None],SR)[0];m=x+n*click
    return Pedalboard([Reverb(room_size=.55,wet_level=.22,dry_level=.9)])(st(m).T.astype(np.float32),SR).T.astype(float)
def heart():
    a=boom(70,40,.28,.08)[:int(.5*SR)];y=np.zeros((int(.62*SR),2));y[:len(a)]+=a;b=a*.7;i=int(.20*SR);y[i:i+len(b)]+=b[:len(y)-i];return y
def rise(d):
    t=T(d);u=t/d;n=rng.normal(size=len(t));y=np.zeros(len(t));Z=2048
    for i in range(0,len(t)-Z,Z):y[i:i+Z]=Pedalboard([HighpassFilter(200+3800*(i/len(t))**2)])(n[i:i+Z].astype(np.float32)[None],SR)[0]
    tone=np.sin(2*np.pi*np.cumsum(110*2**(u*2.0))/SR)*.25+np.sin(2*np.pi*np.cumsum(165*2**(u*2.0))/SR)*.16;return st((y*.20+tone)*u**2.4)
def tickk():t=T(.06);return st(np.sin(2*np.pi*2100*t)*np.exp(-t*90))
def beep(f=880,d=.22):t=T(d);return st(np.sin(2*np.pi*f*t)*np.minimum(1,t*200)*np.exp(-t*7))
def drop():t=T(.25);return st(np.sin(2*np.pi*np.cumsum(520+900*(t/.25)**2)/SR)*np.exp(-t*16))
def scratch():t=T(.34);f=900*np.abs(np.sin(t*19))+150;n=rng.normal(size=len(t))*.5;return st((np.tanh(np.sin(2*np.pi*np.cumsum(f)/SR)*2)*.5+n*.35)*np.exp(-t*4))
FX=dict(boom=lambda:boom(),soft=lambda:boom(70,38,.8,.15),big=lambda:boom(120,30,1.7,.8),heart=heart,rise=lambda:rise(2*B),riseL=lambda:rise(4*B),tick=tickk,beep=beep,beep2=lambda:beep(1318,.6),drop=drop,scratch=scratch,whoosh=lambda:load(X+'whoosh.mp3'),riser=lambda:load(X+'riser.mp3'))
VO_=Pedalboard([HighpassFilter(75),LowShelfFilter(160,3.2),PeakFilter(380,-2.2,1.0),PeakFilter(3000,2.4,.9),HighShelfFilter(8000,1.5),Compressor(-22,4,4,110),Gain(5)])
ROOM=Pedalboard([HighpassFilter(300),Reverb(room_size=.62,damping=.5,wet_level=1,dry_level=0),LowpassFilter(5200)])
def voice(n,a,b):
    x=load(f'vo/{n}.mp3')[int(max(0,a-.02)*SR):int((b+.10)*SR)].mean(1);f=int(.008*SR);x=x.copy();x[:f]*=np.linspace(0,1,f);x[-int(.04*SR):]*=np.linspace(1,0,int(.04*SR));e=np.sqrt((x**2)[np.abs(x)>np.abs(x).max()*.1].mean());x=x*(.15/e);x=VO_(x.astype(np.float32)[None],SR)[0].astype(float)
    tail=np.concatenate([x,np.zeros(int(1.0*SR))]);w=ROOM(st(tail).T.astype(np.float32),SR).T.astype(float);return st(tail)+w*.16
def best_bar(who):
    # the four bars of the song with the most going on
    x=load(G+f'm-{who}-tune.mp3').mean(1);bar=4*B;e=[np.sqrt((x[int((.4+i*bar)*SR):int((.4+(i+4)*bar)*SR)]**2).mean()) for i in range(0,28,4)];return int(np.argmax(e))*4
def limit(z,c=.80):
    # only the peaks, a few thousandths of a second ahead of time. Nothing gets louder
    from scipy.ndimage import maximum_filter1d,uniform_filter1d
    p=maximum_filter1d(np.abs(z).max(1),441);k=np.minimum(1,c/np.maximum(p,1e-9));k=-maximum_filter1d(-k,883);return z*uniform_filter1d(k,441)[:,None]
def make(n):
    o=P[n];N=int(BEATS*B*SR);y=np.zeros((N,2));bed=np.zeros((N,2));bar=o.get('bar');bar=best_bar(o['song']) if bar is None else bar
    def put(d,x,t,g=1):
        i=int(t*SR)
        if i<0:x=x[-i:];i=0
        m=min(N-i,len(x))
        if m>0:d[i:i+m]+=x[:m]*g
    tt=np.arange(N)/SR/B
    for s in('beat','tune','heat'):
        x=load(G+f'm-{o["song"]}-{s}.mp3');a=int((.4+bar*4*B)*SR);x=x[a:a+N]
        if len(x)<N:x=np.concatenate([x,load(G+f'm-{o["song"]}-{s}.mp3')[int(.4*SR):int(.4*SR)+N-len(x)]])
        pts=o['mix'][s];v=np.interp(tt,[q[0] for q in pts],[q[1] for q in pts]);bed+=x*v[:,None]
    # dark at the start, wide open after the drop
    dr=o['drop'];lo=Pedalboard([LowpassFilter(o.get('dark',520)),LowpassFilter(o.get('dark',520))])(bed.T.astype(np.float32),SR).T.astype(float);k=np.clip((tt-(dr-.06))/.08,0,1)[:,None];bed=lo*(1-k)*1.5+bed*k
    if 'hush' in o:                                   # the music stops dead for a moment
        p,q=o['hush'];m=np.interp(tt,[0,p-.02,p+.05,q-.05,q,16],[1,1,.03,.03,1,1]);bed*=m[:,None]
    duck=np.ones(N);V=np.zeros((N,2))
    for t,f,a,b,*g in o['vo']:
        put(V,voice(f,a,b),t*B,g[0] if g else 1);i,j=int(t*B*SR),int((t*B+b-a)*SR);duck[max(0,i-int(.05*SR)):min(N,j)]=.34
    w=int(.09*SR);duck=np.convolve(np.pad(duck,(w,w),mode='edge'),np.ones(w)/w,'same')[w:-w]
    for t,f,g in o['fx']:
        x=FX[f]() if f in FX else game(f)
        put(y,x,t*B-(len(x)/SR if f in('rise','riseL','riser') else .28 if f=='whoosh' else 0),g)
    z=bed*.44*duck[:,None]+y*(.35+.65*duck[:,None])*.50+V*1.5
    f=int(.9*SR);z[-f:]*=np.cos(np.linspace(0,np.pi/2,f))[:,None]**1.3
    z=Pedalboard([HighpassFilter(28)])(z.T.astype(np.float32),SR).T;sf.write(f'snd/{n}.wav',z,SR,subtype='FLOAT')
    l=subprocess.run(['ffmpeg','-hide_banner','-i',f'snd/{n}.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;import re;I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',l)[-1]);g=10**((-17.5-I)/20)
    z=z*g;p0=np.abs(z).max();z=limit(z);sf.write(f'snd/{n}.wav',z,SR);vb=lambda x:10*np.log10((Pedalboard([HighpassFilter(300),LowpassFilter(4500)])(x.T.astype(np.float32),SR)**2).mean()+1e-12);on=np.abs(V).sum(1)>.02;rest=z-V*1.5*g;print(n,'bar',bar,'peak before limiting %.2f, voice over the rest %.1f dB'%(p0,vb(V[on]*1.5*g)-vb(rest[on])),flush=True)
if __name__=='__main__':
    for n in sys.argv[1:] or P:make(n)
