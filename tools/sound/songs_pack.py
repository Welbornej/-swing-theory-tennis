# turns an ElevenLabs song that was taken apart (OUT/songs/<who>-drums.mp3 and so on) into the game's three layers, in step with every other song
# beat: drums and bass. tune: the strongest lead. heat: the next one, for big points and long rallies.   songs_pack.py OUT OLD [who ...]
import json,os,subprocess,sys
import numpy as np,soundfile as sf,librosa
from scipy.signal import butter,sosfiltfilt
G=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/game/';D=sys.argv[1]+'/songs/';OLD=sys.argv[2].rstrip('/')+'/';SR=44100;BPM=124;BT=60/BPM;L=int(round(128*BT*SR))
def load(f,ch=2):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,dtype=np.float32).astype(float);return x.reshape(-1,ch).T if ch>1 else x
filt=lambda x,f,k:sosfiltfilt(butter(4,f,k,fs=SR,output='sos'),x,axis=-1)
rms=lambda x:float(np.sqrt((x**2).mean()))
def grid(y):                                         # where the beats fall: a steady line through every drum hit
    o=librosa.onset.onset_strength(y=librosa.resample(y,orig_sr=SR,target_sr=22050),sr=22050,hop_length=128);_,b=librosa.beat.beat_track(onset_envelope=o,sr=22050,hop_length=128,start_bpm=BPM,units='time',tightness=400);k=np.arange(len(b));m,c=np.polyfit(k,b,1);r=b-(m*k+c);ok=np.abs(r)<.03;m,c=np.polyfit(k[ok],b[ok],1);return m,c,float(np.std(r[ok])*1000)
def phase(y):                                        # how late this detector hears a beat that is exactly on time, learned from a song that is
    m,c,_=grid(y);return c%BT
REF=phase(load(OLD+'m-chip-beat.mp3').mean(0)[int(.4*SR):int(.4*SR)+L])
REF=REF-BT if REF>BT/2 else REF
def build(w):
    S={k:load(D+f'{w}-{k}.mp3') for k in('drums','bass','guitar','piano','other','vocals')};n=min(x.shape[1] for x in S.values());S={k:x[:,:n] for k,x in S.items()};dr=S['drums'].mean(0);m,c,wob=grid(dr)
    if abs(60/m-BPM)>.02:                            # a hair fast or slow: stretched to fit, pitch untouched
        r=m/BT;print('   stretched by',round(r,4));S={k:np.stack([librosa.effects.time_stretch(q,rate=r) for q in x]) for k,x in S.items()};n=min(x.shape[1] for x in S.values());S={k:x[:,:n] for k,x in S.items()};dr=S['drums'].mean(0);m,c,wob=grid(dr)
    c-=REF
    while c<.02:c+=BT
    while c-BT>.02:c-=BT
    # every one of these songs begins on the first beat of a bar (drums, bass and harmony all agree). The loop starts one bar in, when everybody is playing
    a=int(round((c+4*BT)*SR))
    if a+L+int(.05*SR)>n:a=int(round(c*SR))
    if a+L+int(.05*SR)>n:raise SystemExit(f'{w}: too short, needs {(a+L)/SR:.1f} of {n/SR:.1f}')
    def loop(x):                                     # 32 bars that run into themselves: the end is blended with what came just before the start, or just after the end
        y=x[:,a:a+L].copy();k=int(.03*SR);u=np.linspace(0,1,k);after=x[:,a+L:a+L+k];y[:,:k]=y[:,:k]*np.sqrt(u)+after*np.sqrt(1-u);return y
    P={k:loop(x) for k,x in S.items()};v={k:rms(x) for k,x in P.items()};lead=sorted(('guitar','piano','other','vocals'),key=lambda k:-v[k]);bars=[rms(sum(P.values())[:,int(i*4*BT*SR):int((i+1)*4*BT*SR)]) for i in range(32)];print(f'  {w}: loudest to quietest bar {20*np.log10(max(bars)/min(bars)):.1f} dB, {60/m:.3f} BPM, wobble {wob:.1f} ms, starts at {a/SR:.2f} s, parts',{k:round(20*np.log10(q+1e-9)) for k,q in v.items()},end=' ')
    beat=P['drums']+P['bass'];rest=[k for k in lead if v[k]>v[lead[0]]*10**(-22/20)]
    if len(rest)>1:tune=P[rest[0]]+sum((P[k] for k in rest[2:]),0);heat=P[rest[1]]+.35*filt(P['drums'],3000,'high');how=f'tune {rest[0]}, heat {rest[1]}'
    else:                                            # only one lead: the heat is its top octave pushed harder, with the cymbals
        t=P[rest[0]];tune=t;g=t/rms(t);heat=filt(np.tanh(2.2*g),1400,'high')*rms(t)*.9+.6*filt(P['drums'],3000,'high');how=f'tune {rest[0]}, heat its bright top'
    print('|',how)
    for nm,x,rate,cn,br in(('beat',beat,32000,2,'96k'),('tune',tune,32000,2,'112k'),('heat',heat,24000,1,'64k')):
        r=load(OLD+f'm-{w}-{nm}.mp3',1);r=rms(r[int(.4*SR):int(.4*SR)+L]);x=x*min(1.5*r/rms(x),r/rms(x.mean(0)));pk=np.abs(x).max();x=np.where(np.abs(x)>.7,np.sign(x)*(.7+.27*np.tanh((np.abs(x)-.7)/.27)),x);y=np.concatenate([x[:,-int(.4*SR):],x,x[:,:int(.6*SR)]],1);sf.write('/tmp/s.wav',y.T.astype(np.float32),SR);subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/s.wav','-ar',str(rate),'-ac',str(cn),'-c:a','libmp3lame','-b:a',br,G+f'm-{w}-{nm}.mp3'],check=True)
if __name__=='__main__':
    print('detector offset',round(REF*1000,1),'ms')
    for w in sys.argv[3:] or ('chip','lobbo','nova','ace','hana','dasi'):build(w)
