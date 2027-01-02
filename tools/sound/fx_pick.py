# listens to every take with a sound recognizer and writes OUT/fx/best.json: the takes of each effect, the most fitting first, with a score. fx_pick.py OUT TAGDIR
import glob,json,os,sys;sys.path.insert(0,sys.argv[2]);sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from tag import TG,load;from fx_want import WANT
import sherpa_onnx,csv
def probs(x):
    s=TG.create_stream();x=x/max(1e-6,np.abs(x).max())*.8;s.accept_waveform(16000,x if len(x)>16000 else np.pad(x,(0,16000-len(x))));return {e.name:e.prob for e in TG.compute(s,60)}
B={}
for n,w in WANT.items():
    R=[]
    for m in(n,n+'~'):
        for f in sorted(glob.glob(f'{sys.argv[1]}/fx/{glob.escape(m)}.*.mp3')):
            x=load(f)
            if np.abs(x).max()<.03:continue
            p=probs(x);R.append((round(sum(p.get(k,0) for k in w.split('|')),3),os.path.basename(f),max((q for q in p.items() if q[0]!='Sound effect'),key=lambda q:q[1])[0]))
    R.sort(reverse=True);B[n]=[r[:2] for r in R];print(f'{n:12}',' '.join(f'{r[0]:.2f}({r[2][:16]})' for r in R),'  <-- weak' if not R or R[0][0]<.1 else '')
json.dump(B,open(sys.argv[1]+'/fx/best.json','w'))
