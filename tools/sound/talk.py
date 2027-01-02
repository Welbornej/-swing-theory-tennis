# turns the recorded lines (out/lines/<who>/<kind><n>.<take>.mp3, from eleven.py) into game/v-<who>.mp3 and game/talk.json.  talk.py FOLDER
# trims the silence, cuts the swings short, brightens, levels each kind, and hurries a break line along only if it's far too long
import glob,json,os,re,subprocess,sys
import numpy as np,soundfile as sf
from pedalboard import Pedalboard,HighpassFilter,LowShelfFilter,PeakFilter,HighShelfFilter,Compressor,time_stretch
from scipy.signal import resample_poly
G=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/game/';SR=48000;OUT=24000
LV=dict(go=.160,hi=.160,g=.150,G=.185,x=.180,w=.170,h=.160,l=.155,p=.140,W=.175,L=.160,b=.150,falls=.165,sulk=.150,sleepy=.135)   # how loud each kind is next to the others
GAP=dict(banana=(2.3,2.7,2.6),pasta=(2.6,2.7,2.7),nap=(3.8,1.5,1.3),gum=(3.7,3.4,1.6),duck=(2.5,2.3,2.8),juggle=(2.4,3.4,1.8),cards=(2.2,2.7,3.0),tea=(2.6,2.4,2.8),scarf=(2.6,2.8,2.8),birds=(2.1,2.1,3.6),fishing=(3.8,2.0,2.4),cone=(3.9,2.0,2.2),bee=(2.9,2.6,2.8),selfie=(2.5,3.2,2.1),dance=(4.1,3.6))      # seconds until the next one talks, from `say` in engine/src/bench.js
# the game slows a scene down to fit its talk, but not below about 62% of its speed
ROOM={k:tuple(g/.62-(.45 if i==len(v)-1 else .2) for i,g in enumerate(v)) for k,v in GAP.items()}
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,dtype=np.float32).astype(float)
def env(x,h=480):n=len(x)//h;return np.sqrt((x[:n*h].reshape(n,h)**2).mean(1)+1e-12)
def active(x):e=env(x);return np.sqrt((e[e>e.max()*.12]**2).mean())
def clean(x,kind,i,scene=''):
    e=env(x);on=np.where(e>e.max()*.016)[0];yell=kind in('g','G');a=max(0,on[0]*480-int((.02 if yell else .035)*SR));b=min(len(x),(on[-1]+1)*480+int(.07*SR));x=x[a:b];fade=.05
    if yell:                                                  # a swing is over before the ball has landed
        m=int((.46 if kind=='g' else .95)*SR)
        if len(x)>m:x=x[:m];fade=.16 if kind=='g' else .25
    elif kind in('h','sleepy') and len(x)>2.2*SR:x=x[:int(2.2*SR)];fade=.4
    x=Pedalboard([HighpassFilter(95),LowShelfFilter(180,-1.5),PeakFilter(330,-2,1.0),PeakFilter(2900,2,.9),HighShelfFilter(7500,1.5),Compressor(-20,3,3,90)])((x/np.abs(x).max()*.5).astype(np.float32)[None],SR)[0].astype(float);sped=1
    if scene:
        r=len(x)/SR/(ROOM[scene][i]-.05)
        if r>1:sped=min(r,1.22);x=time_stretch(x.astype(np.float32)[None],SR,stretch_factor=sped,high_quality=True)[0].astype(float)
    f=int(.006*SR);x[:f]*=np.linspace(0,1,f);r=int(fade*SR);x[-r:]*=np.linspace(1,0,r)**1.5
    x=x*(LV['b' if scene else kind]/active(x));return np.where(np.abs(x)>.6,np.sign(x)*(.6+.35*np.tanh((np.abs(x)-.6)/.35)),x),sped
if __name__=='__main__':
    J={};long=[]
    for w in('chip','lobbo','nova','ace','hana','dasi'):
        F={}
        for f in glob.glob(f'{sys.argv[1]}/{w}/*.mp3'):
            m=re.match(r'(.+?)(\d)\.(\d)\.mp3$',os.path.basename(f));k='G' if m[1]=='big' else m[1]
            if k!='ad':F.setdefault((k,int(m[2])),[]).append((int(m[3]),f))
        use=json.load(open(sys.argv[1]+'/use.json')) if os.path.exists(sys.argv[1]+'/use.json') else {}   # a better take than the newest, if somebody chose one
        t=np.arange(24);click=np.where(t<12,.95,-.95);P=[np.zeros(int(.1*OUT)),click,np.zeros(int(.1*OUT))];at=sum(map(len,P));K=J[w]={}
        for(k,i)in sorted(F):
            L=sorted(F[k,i]);f=dict(L).get(use.get(f'{w}/{k}{i}'),L[-1][1]);scene=k[2:] if k.startswith('b_') else '';kind='hi' if k.startswith('hi_') else k
            x,s=clean(load(f),kind,i,scene);x=resample_poly(x,1,2);K.setdefault(k,[]).append([round((at)/OUT-.1,4),round(len(x)/OUT,3)]);P+=[x,np.zeros(int(.05*OUT))];at+=len(x)+int(.05*OUT)
            if scene and len(x)/OUT>ROOM[scene][i]:long.append((w,scene,i,round(len(x)/OUT,2),ROOM[scene][i]))
        y=np.concatenate(P).astype(np.float32);sf.write('/tmp/v.wav',y,OUT);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/v.wav','-c:a','libmp3lame','-b:a','64k','-ac','1',G+f'v-{w}.mp3'],check=True)
        print(w,sum(map(len,K.values())),'lines',round(len(y)/OUT),'s',os.path.getsize(G+f'v-{w}.mp3')//1024,'KB')
    json.dump(J,open(G+'talk.json','w'),separators=(',',':'));print('still too long for their moment:',long)
