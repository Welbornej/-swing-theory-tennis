# turns the ElevenLabs takes (out/fx/<name>.<take>.mp3) into the game's own files: sfx, crowd, more and the courts (c-*).   fx_pack.py OUT [OLD]
# OLD is a folder with the sounds they replace. Every new one is set to the level of the one it replaces, so the mix Joshua tuned stays as it was
import glob,json,os,re,subprocess,sys
import numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt,resample_poly
G=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/game/';F=sys.argv[1]+'/fx/';OLD=(sys.argv[2] if len(sys.argv)>2 else G).rstrip('/')+'/';SR=44100;LEV=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/levels.json'))
def load(f,sr=SR,ch=1):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,dtype=np.float32).astype(float);return x if ch==1 else x.reshape(-1,ch).T
def env(x,sr=SR,ms=2.5):h=int(sr*ms/1000);n=len(x)//h;return np.sqrt((x[:n*h].reshape(n,h)**2).mean(1)+1e-14)
def filt(x,f,kind,o=2,sr=SR):return sosfiltfilt(butter(o,f,kind,fs=sr,output='sos'),x)
def ear(x,sr=SR):                                               # roughly how ears weigh it: little for the deep end, a bit more for the bright
    return x if len(x)<200 else filt(x,90,'high',1,sr)+.58*filt(x,1600,'high',1,sr)
def act(x,sr=SR):x=ear(x if x.ndim==1 else x.mean(0),sr);e=env(x,sr,10);return float(np.sqrt((e[e>e.max()*.12]**2).mean()))
def shape(x):                                                   # the sound's colour: how much of each pitch band, loudness taken out
    n=8192;x=np.pad(x[:n],(0,max(0,n-len(x))));P=np.abs(np.fft.rfft(x*np.hanning(n*2)[n:]))**2;f=np.fft.rfftfreq(n,1/SR);E=np.geomspace(60,14000,19);v=np.array([P[(f>=a)&(f<b)].sum()+1e-9 for a,b in zip(E,E[1:])]);v=10*np.log10(v);return v-v.max()
def hits(x):                                                    # where separate knocks begin
    e=20*np.log10(env(np.concatenate([np.zeros(int(.02*SR)),x]))+1e-7);e-=e.max();o=[];last=-99      # a little silence first, for takes that start on the hit
    for i in range(2,len(e)):
        if e[i]>-20 and e[i]-e[max(0,i-4):i].min()>12 and i-last>24:o.append(i);last=i
    return [max(0,int(i*.0025*SR)-int(.026*SR)) for i in o]
def fade(x,i=.001,o=.03):
    x=x.copy();a,b=max(2,int(i*SR)),max(2,min(len(x),int(o*SR)));x[...,:a]*=np.linspace(0,1,a);x[...,-b:]*=np.linspace(1,0,b)**1.6;return x
def atk(x):                                                     # cuts right up to the attack
    d=np.abs(x[:int(.03*SR)]);k=np.argmax(d>d.max()*.12);return x[max(0,k-int(.0008*SR)):]
def soft(x,c=.92):return np.where(np.abs(x)>.75*c,np.sign(x)*(.75*c+.25*c*np.tanh((np.abs(x)-.75*c)/(.25*c))),x)
def level(x,t,sr=SR):return soft(x*(t/max(1e-6,act(x,sr))))
PICK=json.load(open(F+'best.json')) if os.path.exists(F+'best.json') else {}
def ranked(n):
    L=PICK.get(n,[]);return [F+q for s,q in L if s>=.1] or [F+q for s,q in sorted(L,key=lambda r:'~' not in r[1])]
def takes(n):
    if n in PICK:
        q=[x/np.abs(x).max()*.9 for x in map(load,ranked(n)) if np.abs(x).max()>.03]
        if q:return q
    for lo in(.05,.02):
        q=[x/np.abs(x).max()*.9 for x in(load(f) for n2 in(n+'~',n) for f in sorted(glob.glob(F+glob.escape(n2)+'.*.mp3'))) if np.abs(x).max()>lo]
        if q:return q
    return []
def old(n,rate):
    J=json.load(open(OLD+n+'.json'));y=load(OLD+n+'.mp3',SR,1);i=np.argmax(np.abs(y[:int(.3*SR)])>.45);off=i/SR-.1;return {k:y[int((off+s+.1)*SR):int((off+s+.1+l)*SR)] for k,(s,l) in J.items()}
def singles(n,ref=None,length=.5,want=3,dark=0):
    # one clean knock from each take, best first: it starts sharply, nothing else follows, and its colour is close to the tuned sound it replaces
    R=[]
    for x in takes(n):
        h=hits(x)
        if not h:continue
        for a in h[:3]:
            nx=[b for b in h if b>a];y=atk(x[a:min(len(x),a+int(length*SR),(nx[0]-int(.004*SR)) if nx else 10**9)])
            if len(y)<.06*SR:continue
            e=env(y);cost=.25*(0 if ref is None else np.abs(shape(y)-shape(ref)).mean())+6*(len(y)<.12*SR)+2*(np.argmax(e)>10);R.append((cost,len(R),y))
    R.sort(key=lambda q:q[:2]);out=[r[2] for r in R[:want]]
    if not out:raise SystemExit('nothing usable for '+n)
    while len(out)<want:out.append(resample_poly(out[len(out)%len(R[:want])],97+2*len(out),100))
    return out
def write(name,K,rate,ch,br):
    t=np.arange(24*rate//24000);c=np.where(t<len(t)//2,.95,-.95);z=np.zeros(int(.1*rate));P=[z,c,z];at=sum(map(len,P));P=[np.stack([p]*2) if ch==2 else p for p in P];J={}
    for k,x in K.items():
        x=np.stack([resample_poly(q,rate//100,SR//100) for q in x]) if x.ndim==2 else resample_poly(x,rate//100,SR//100)
        if ch==2 and x.ndim==1:x=np.stack([x,x])
        n=x.shape[-1];J[k]=[round(at/rate-.1,5),round(n/rate,4)];g=np.zeros((2,int(.04*rate)) if ch==2 else int(.04*rate));P+=[x,g];at+=n+g.shape[-1]
    y=np.concatenate(P,-1);sf.write('/tmp/p.wav',y.T.astype(np.float32),rate);subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/p.wav','-c:a','libmp3lame','-b:a',br,'-ac',str(ch),G+name+'.mp3'],check=True);json.dump(J,open(G+name+'.json','w'),separators=(',',':'));print(name,len(J),'sounds',round(at/rate),'s',os.path.getsize(G+name+'.mp3')//1024,'KB')
# ---------- the tennis
def tennis():
    O=old('sfx',SR);K={};n=lambda k:sum(1 for q in O if re.fullmatch(re.escape(k)+'[a-f]',q)) or 1;ref=lambda k:O.get(k+'a',O.get(k))
    TH=[thump(x) for x in singles('hit3',None,.3,3)];BR=singles_air('brush',.16);CU=singles_air('cut',.18);SW=singles_air('swing',.16)
    def heavy(x,th,ref,top=.62):
        P=lambda y:(lambda S,q:S[(q>40)&(q<250)].sum()/S[q>40].sum())(np.abs(np.fft.rfft(y[:16384]*np.hanning(2*min(len(y),16384))[min(len(y),16384):],16384))**2,np.fft.rfftfreq(16384,1/SR));want=min(top,P(ref));lo,hi=0,3.
        if P(x)>want:                                            # too boomy on its own: bring the body up instead
            b=filt(x,[250,2400],'band');
            for _ in range(12):
                m=(lo+hi)/2;lo,hi=(m,hi) if P(x+b*m)>want else (lo,m)
            return x+b*hi
        for _ in range(12):
            m=(lo+hi)/2;lo,hi=(m,hi) if P(put(x,th,m))<want else (lo,m)
        return put(x,th,lo)
    put=lambda a,b,g,t=0:(lambda m:(m.__setitem__(slice(0,len(a)),a),m.__setitem__(slice(t,t+len(b)),m[t:t+len(b)]+b*g),m)[2])(np.zeros(max(len(a),t+len(b))))
    for q in range(4):
        B=singles(f'hit{q}',ref(f'flat{q}'),[.26,.40,.50,.66][q],3)
        for s in('flat','top','slice'):
            for i in range(n(s+str(q))):
                k=f'{s}{q}'+'abcdef'[i];x=B[i%len(B)];x=x/act(x)
                if q>=1:x=heavy(x,TH[i%len(TH)]/act(TH[i%len(TH)]),ref(f'flat{q}'))       # the weight he asked for: a thunk under every good one
                if s=='top':x=put(x,BR[i%len(BR)]/act(BR[i%len(BR)]),.13+.03*q)
                if s=='slice':x=filt(x,150 if q<3 else 110,'high',1);x=put(x,CU[i%len(CU)]/act(CU[i%len(CU)]),.32)
                K[k]=fade(level(x,act(O[k])),.0006,.05)
                if k+'<' in O:K[k+'<']=lead(SW[i%len(SW)],{'top':BR,'slice':CU}.get(s,[None])[0],act(O[k+'<']))
    for s,src,ln in(('serve','serve',.7),('smash','smash',.7),('volf','volley',.5),('vols','volley',.46),('drop','drop',.34),('lob','lob',.5),('frame','frame',.42),('net','net',.6),('cord','cord',.75)):
        c=n(s);B=singles(src,ref(s),ln,max(3,c))
        for i in range(c):
            k=s+('abcdef'[i] if s+'a' in O else '');x=B[i]/act(B[i])
            if s in('serve','smash','volf','drop'):x=heavy(x,TH[i%len(TH)]/act(TH[i%len(TH)]),ref(s))
            if s=='vols':x=filt(x,160,'high',1);x=put(x,CU[0]/act(CU[0]),.25)
            K[k]=fade(level(x,act(O[k])),.0006,.07)
            if k+'<' in O:K[k+'<']=lead(SW[(i+1)%len(SW)],None,act(O[k+'<']))
    x=best('ring')                                              # it climbs with every perfect shot in a row, so it has to start low enough not to pierce
    mid=lambda y:(lambda S,q:(S*q).sum()/S.sum())(np.abs(np.fft.rfft(y*np.hanning(len(y)),32768))**2,np.fft.rfftfreq(32768,1/SR))
    while mid(x)>1300:x=resample_poly(x,3,2)
    K['ring']=fade(level(x[:int(1.1*SR)],act(O['ring'])),.001,.3)
    for g in('hard','clay','sand','grass','wood'):
        for i,x in enumerate(singles('b_'+g,ref('b_'+g),.3,n('b_'+g))):K[f'b_{g}'+'abcdef'[i]]=fade(level(x,act(ref('b_'+g))),.0006,.06)
        S=[]
        for x in takes('f_'+g):
            h=hits(x)
            for a,b in zip(h,h[1:]+[len(x)]):
                y=x[a:min(b-int(.01*SR),a+int(.24*SR))]
                if len(y)>.07*SR:S.append(y)
        if len(S)<2:raise SystemExit('no steps for '+g)
        m=np.median([act(y) for y in S]);S.sort(key=lambda y:abs(np.log(act(y)/m)));
        for i in range(n('f_'+g)):K[f'f_{g}'+'abcdef'[i]]=fade(level(S[i%len(S)],.72*act(ref('f_'+g))),.002,.06)      # he wants feet barely there
        for i,x in enumerate((singles_air('s_'+g,.55)*3)[:n('s_'+g)]):K[f's_{g}'+'abcdef'[i]]=fade(level(x,(.45 if g=='hard' else .8)*act(ref('s_'+g))),.01,.12)
    miss=[k for k in O if k not in K];assert not miss,miss;write('sfx',{k:K[k] for k in O},44100,1,'128k')
def thump(x):                                                   # the low end of a hit, dropped a little and given a round tail
    y=filt(resample_poly(x,132,100),230,'low');t=np.arange(len(y))/SR;b=np.sin(2*np.pi*(92*t+46*.02*(1-np.exp(-t/.02))))*np.exp(-t/.055)*np.minimum(1,t/.0015);return fade(y/act(y)*.7+b/act(b)*.6,.001,.08)
def singles_air(n,ln):                                          # a whoosh or a scrape: the loudest stretch of each take
    R=[]
    for x in takes(n):
        m=int(ln*SR);c=np.cumsum(np.concatenate([[0],x**2]));
        if len(x)<=m:R.append(fade(x,.01,.03));continue
        i=int(np.argmax(c[m:]-c[:-m]));R.append(fade(x[i:i+m],.012,.04))
    if not R:raise SystemExit('nothing usable for '+n)
    return R
def lead(sw,extra,t):                                           # the last .12 s before the ball meets the strings
    m=int(.12*SR);x=np.resize(sw,max(m,len(sw)));i=int(np.argmax(env(x))*.0025*SR);a=max(0,min(len(x)-m,i-m+int(.02*SR)));x=x[a:a+m]/act(x)
    if extra is not None:k=int(.03*SR);x=x.copy();x[-k:]+=.5*(extra[:k]/act(extra))*np.linspace(0,1,k)
    return level(x*np.linspace(.15,1,m)**1.3,t)*np.concatenate([np.ones(m-30),np.linspace(1,0,30)])
def best(n,ln=None):                                            # the first choice, from where it really starts to where it's really over
    T=takes(n)
    if not T:raise SystemExit('nothing usable for '+n)
    for x in T:
        e=env(x,ms=10);on=np.where(e>e.max()*.03)[0];y=x[max(0,on[0]*441-200):min(len(x),(on[-1]+8)*441)]
        if len(y)>.08*SR:break
    return y[:int(ln*SR)] if ln else y
# ---------- the people
def crowd():
    O=old('crowd',24000);K={}
    for k in O:
        b=k[:-1] if re.search('[a-f]$',k) and k[:-1]+'a' in O else k;i='abcdef'.index(k[-1]) if b!=k else 0
        T=[f for f in ranked(b) if np.abs(load(f)).max()>.03]
        R=[]
        for f in T:
            x=load(f,SR,2);m=x.mean(0);e=env(m,ms=10);on=np.where(e>e.max()*.06)[0];R.append((act(m),x[:,max(0,on[0]*441-300):min(x.shape[1],(on[-1]+8)*441)]))
        R=[r[1] for r in R];x=R[i%len(R)]
        if b=='murmur':L=int(11*SR);x=load(T[0],SR,2);x=np.concatenate([x,x],1)[:,:L+int(.3*SR)]
        else:x=fade(x[:,:int({'yell':3.5,'roar':4.6,'clap':3,'ovation':5,'laugh':2.2,'gasp':.95,'puff':.4}.get(b,2)*SR)],.008,min(.5,x.shape[1]/SR*.3))
        K[k]=x*(act(O[k])/act(x));K[k]=soft(K[k])
    write('crowd',K,24000,2,'96k');J=json.load(open(G+'crowd.json'));J['murmur'][1]=11.0;json.dump(J,open(G+'crowd.json','w'),separators=(',',':'))
def courts():
    for k in sorted({os.path.basename(f)[2:].split('.')[0].rstrip('~') for f in glob.glob(F+'c_*.0.mp3')}):
        f=ranked('c_'+k)[0];x=load(f,32000,2);r=load(OLD+f'c-{k}.mp3',32000,2);L=20*32000;x=x[:,:L] if x.shape[1]>=L else np.concatenate([x,x],1)[:,:L];c=int(.25*32000);w=np.linspace(0,1,c)
        x=x.copy();x[:,-c:]=x[:,-c:]*np.sqrt(1-w)+x[:,:c]*0                                    # joined by a short crossfade with what comes before the start
        x[:,:c]=x[:,:c]*np.sqrt(w)+load(f,32000,2)[:,-c:]*np.sqrt(1-w)*0;y=np.sqrt((ear(x.mean(0),32000)**2).mean());t=np.sqrt((ear(r.mean(0),32000)**2).mean());x=filt(x,45,'high',2,32000)*(t/y);x=soft(x);y=np.concatenate([x[:,-int(.3*32000):],x,x[:,:int(.6*32000)]],1);sf.write('/tmp/c.wav',y.T.astype(np.float32),32000);subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/c.wav','-c:a','libmp3lame','-b:a','64k','-ac','2',G+f'c-{k}.mp3'],check=True)
    print('courts',len(glob.glob(F+'c_*.0.mp3')))
# ---------- moments and cartoon noises
def more():
    O=old('more',32000);K={};BENCH=('quack','coo','cards','needles','boomtss','pour','slurp','bite','womp')
    for k in O:
        src=('t_' if k in BENCH and k!='womp' else 'l_' if k.startswith('l_') else 'm_')+(k[2:] if k.startswith('l_') else k);x=best(src);K[k]=fade(level(x[:int(max(1.35*len(O[k]),.3*SR))],min(.19,act(O[k]))),.002,min(.35,len(x)/SR*.3))
    T=sorted({os.path.basename(f)[2:].split('.')[0].rstrip('~') for f in glob.glob(F+'t_*.0.mp3')}-{'hit2','hit3','step','step3','clap'})
    def lv(key,lo=.035,hi=.17):q=LEV.get(key,[.07])[0];return float(np.clip(q**.6*.075**.4,lo,hi))/.9          # the ones made in code were all over the place, so the quiet ones come up and the loud ones down
    for t in T:
        if t not in BENCH:x=best('t_'+t);K['t_'+t]=fade(level(x,lv('cue:'+t) if t not in('plane','tick') else lv('tune:'+t,.05,.08)),.002,min(.3,len(x)/SR*.3))
    for w in('chip','lobbo','nova','ace','hana','dasi'):K['sig_'+w]=fade(level(best('sig_'+w),.125),.002,.3)
    for w in('hana','dasi'):K['l_'+w]=fade(level(best('l_'+w),act(O['l_chip'])),.002,.3)
    K['m_beat']=fade(level(best('m_beat',.8),.12),.002,.1);K['m_sweet']=fade(level(best('m_sweet'),.05),.002,.1);K['m_go']=fade(level(best('m_go'),.05),.002,.1);K['m_tick']=fade(level(best('m_clock',.25),.035),.001,.05)
    for f in sorted(glob.glob(sys.argv[1]+'/songs/d-*.mp3')):
        x=load(f);e=env(x,ms=10);a=max(0,np.where(e>e.max()*.1)[0][0]*441-100);K['d_'+os.path.basename(f)[2:-4]]=fade(level(x[a:a+int(8.6*SR)],.085),.002,.2)
    write('more',K,32000,1,'96k')
if __name__=='__main__':tennis();crowd();courts();more()
