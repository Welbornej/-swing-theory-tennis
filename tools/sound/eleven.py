# the players' voices, made from scratch by ElevenLabs. Runs on GitHub, which holds the key. Nothing here prints the key or anything about the account
#   eleven.py check      is the key there, does it work, and how many credits are left
#   eleven.py design     three made-up voices for each player to choose from         [who ...]
#   eleven.py extras     music and effects for the videos                          [name ...]
#   eleven.py make       saves the chosen voices (picks.json) and performs the lines  [who ...]
# results go in out/. MOST is the most credits one run may use
import base64,concurrent.futures as cf,hashlib,json,os,sys,time,urllib.error,urllib.request
H=os.path.dirname(os.path.abspath(__file__));O=os.environ.get('OUT','out');API=os.environ.get('ELEVEN_API','https://api.elevenlabs.io');K=os.environ.get('ELEVENLABS_API_KEY','').strip();MOST=int(os.environ.get('MOST','3000'));used=0
V=json.load(open(H+'/eleven.json'))
class No(Exception):pass
def call(m,path,body=None,raw=False):
    r=urllib.request.Request(API+path,method=m,data=json.dumps(body).encode() if body is not None else None,headers={'xi-api-key':K,'content-type':'application/json'})
    for n in range(5):
        try:
            with urllib.request.urlopen(r,timeout=180) as f:
                b=f.read();return (b,{k.lower():v for k,v in f.headers.items()}) if raw else json.loads(b or b'{}')
        except urllib.error.HTTPError as e:
            t=e.read().decode(errors='replace').replace(K,'[hidden]')
            if e.code in(429,500,502,503) and n<4:time.sleep(3*(n+1));continue
            try:d=json.loads(t).get('detail');t=(d.get('message') or d.get('status')) if isinstance(d,dict) else json.dumps(d)
            except Exception:t=t[:200]
            raise No(f'{e.code} {path.split("?")[0].split("/")[2]}: {str(t)[:300]}')
        except urllib.error.URLError as e:
            if n==4:raise No('no answer from ElevenLabs')
            time.sleep(3*(n+1))
def left():
    try:s=call('GET','/v1/user/subscription');return s['character_limit']-s['character_count']
    except No as e:print('  could not read the credits:',e);return None
def spend(n):
    global used
    if used+n>MOST:raise SystemExit(f'Stopped: this run may use {MOST} credits, has used about {used}, and the next one needs {n}.')
    used+=n
def save(p,b):os.makedirs(os.path.dirname(f'{O}/{p}'),exist_ok=True);open(f'{O}/{p}','wb').write(b)
def load(p,d):
    try:return json.load(open(f'{O}/{p}'))
    except FileNotFoundError:return d
def design(who):   # each description gives three takes of one person, so a player with three descriptions has nine: 1 to 3 are the first person, and so on
    for w in who:
        v=V[w];D=load('design.json',{});old=D.get(w,{});tag=hashlib.sha256((v['voices'][0]+v['sample']).encode() if len(v['voices'])==1 else json.dumps([v['voices'],v['sample']]).encode()).hexdigest()[:8]
        if old.get('tag')==tag:print(' ',v['name'],'already done');continue
        L=[]
        for d,x in enumerate(v['voices']):
            spend(len(v['sample']))
            try:r=call('POST','/v1/text-to-voice/design?output_format=mp3_44100_128',{'voice_description':x,'text':v['sample'],'model_id':'eleven_ttv_v4','guidance_scale':5 if len(v['voices'])==1 else 7,'seed':7+d})
            except No as e:print('  NOT done:',v['name'],d+1,'|',e);L=[];break
            for p in r['previews']:save(f'design/{tag}/{w}-{len(L)+1}.mp3',base64.b64decode(p['audio_base_64']));L.append({'id':p['generated_voice_id'],'secs':round(p.get('duration_secs') or 0,1),'person':d+1})
        if L:D[w]={'tag':tag,'previews':L};save('design.json',json.dumps(D,indent=1).encode());print('  done:',v['name'],len(L),'voices',[q['secs'] for q in L],'seconds')
def make(who):
    P=json.load(open(H+'/picks.json')) if os.path.exists(H+'/picks.json') else {};S=load('voices.json',{});D=load('design.json',{})
    for w in who:
        if w not in P:print('  no voice chosen yet:',w);continue
        g=D[w]['previews'][P[w]-1]['id']
        if S.get(w,{}).get('from')!=g:
            try:S[w]={'from':g,'id':call('POST','/v1/text-to-voice',{'voice_name':f"{V[w]['name']} (Swing Theory)",'voice_description':V[w]['voices'][(P[w]-1)//3 if len(V[w]['voices'])>1 else 0],'generated_voice_id':g})['voice_id']};save('voices.json',json.dumps(S).encode())
            except No as e:print('  NOT saved:',w,'|',e);continue
        M=load('made.json',{});Q=[];n=c=bad=0
        for k,L in V[w]['lines'].items():
            if os.environ.get('ONLY') and k not in os.environ['ONLY'].split(','):continue
            for i,t in enumerate(L):
                for take in range(int(os.environ.get('FROM','0')),int(os.environ.get('FROM','0'))+int(os.environ.get('TAKES','1'))):
                    f=f"lines/{w}/{'big' if k=='G' else k}{i}.{take}.mp3";h=hashlib.sha256((g+t+str(take)).encode()).hexdigest()[:8]
                    if M.get(f)!=h:spend(len(t));Q.append((f,h,t,take))
        def one(q):
            try:return q,call('POST',f"/v1/text-to-speech/{S[w]['id']}?output_format=mp3_44100_128",{'text':q[2],'model_id':'eleven_v4','seed':100+q[3],'voice_settings':{'stability':.35}},raw=True)[0]
            except No as e:return q,e
        with cf.ThreadPoolExecutor(3) as X:
            for (f,h,t,_),b in X.map(one,Q):
                if isinstance(b,No):
                    bad+=1
                    if bad<4:print('  NOT done:',f,'|',b)
                else:save(f,b);M[f]=h;n+=1;c+=len(t)
        save('made.json',json.dumps(M).encode());print('  done:',V[w]['name'],n,'clips, about',c,'credits',f'({bad} refused)' if bad else '',flush=True)
# music and effects for the videos, listed in extras.json
def extras(who):
    X=json.load(open(H+'/extras.json'));M=load('made.json',{})
    for n,x in X.items():
        f=f'extras/{n}.mp3';h=hashlib.sha256(json.dumps(x).encode()).hexdigest()[:8]
        if M.get(f)==h or who and n not in who:continue
        spend(round(x['secs']*(15 if x['kind']=='music' else 40)))
        try:b,_=call('POST','/v1/music',{'prompt':x['ask'],'music_length_ms':int(x['secs']*1000),'model_id':'music_v2_5','force_instrumental':True},raw=True) if x['kind']=='music' else call('POST','/v1/sound-generation',{'text':x['ask'],'duration_seconds':x['secs'],'prompt_influence':.5,'model_id':'eleven_text_to_sound_v2'},raw=True)
        except No as e:print('  NOT done:',n,'|',e);continue
        save(f,b);M[f]=h;save('made.json',json.dumps(M).encode());print('  done:',n,len(b)//1024,'KB',flush=True)
# every effect in fx.json: n takes of each, kept as fx/<name>.<take>.mp3
def fx(who):
    X=json.load(open(H+'/fx.json'));M=load('made.json',{});Q=[];T=[0,0]
    for n,x in X.items():
        if who and n not in who and n.split('_')[0]+'_*' not in who:continue
        for take in range(x.get('n',1)):
            f=f'fx/{n}.{take}.mp3';q={k:x[k] for k in('ask','secs','loop','model') if k in x};h=hashlib.sha256((json.dumps(q)+str(take)).encode()).hexdigest()[:8]
            if M.get(f)!=h:spend(round(x['secs']*10));Q.append((f,h,x))
    def one(q):
        x=q[2]
        try:return q,call('POST','/v1/sound-generation?output_format=mp3_44100_128',{'text':x['ask'],'duration_seconds':x['secs'],'prompt_influence':x.get('hold',.55),'loop':bool(x.get('loop')),'model_id':x.get('model','eleven_text_to_sound_v2')},raw=True)
        except No as e:return q,e
    bad=0
    with cf.ThreadPoolExecutor(3) as P:
        for (f,h,x),r in P.map(one,Q):
            if isinstance(r,No):
                bad+=1
                if bad<5:print('  NOT done:',f,'|',r)
                continue
            save(f,r[0]);M[f]=h;T[0]+=1;T[1]+=int(r[1].get('character-cost') or 0)
    save('made.json',json.dumps(M).encode());print('  done:',T[0],'effects, charged',T[1],f'({bad} refused)' if bad else '',flush=True)
def form(path,name,blob,extra):
    b='----swing'+hashlib.md5(blob).hexdigest();d=b''.join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k,v in extra.items())+f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="{name}"\r\nContent-Type: audio/mpeg\r\n\r\n'.encode()+blob+f'\r\n--{b}--\r\n'.encode()
    try:
        with urllib.request.urlopen(urllib.request.Request(API+path,method='POST',data=d,headers={'xi-api-key':K,'content-type':'multipart/form-data; boundary='+b}),timeout=600) as f:return f.read(),{k.lower():v for k,v in f.headers.items()}
    except urllib.error.HTTPError as e:raise No(f'{e.code} stems: '+e.read().decode(errors='replace').replace(K,'[hidden]')[:300])
# a song for each player in songs.json, then the same song taken apart into drums, bass and so on
def song(who):
    import io,zipfile
    X=json.load(open(H+'/songs.json'));M=load('made.json',{})
    for n,x in X.items():
        if who and n not in who:continue
        f=f'songs/{n}.mp3';h=hashlib.sha256(json.dumps(x).encode()).hexdigest()[:8]
        try:
            if M.get(f)!=h:
                spend(round(x['secs']*15));b,q=call('POST','/v1/music',{'prompt':x['ask'],'music_length_ms':int(x['secs']*1000),'model_id':'music_v2_5','force_instrumental':True},raw=True);save(f,b);M[f]=h;M.pop('stems/'+n,None);save('made.json',json.dumps(M).encode());print('  done:',n,flush=True)
            if not n.startswith('d-') and M.get('stems/'+n)!=h:
                spend(300);b,q=form('/v1/music/stem-separation',n+'.mp3',open(f'{O}/{f}','rb').read(),{'stem_variation_id':'six_stems_v1'});z=zipfile.ZipFile(io.BytesIO(b))
                for i in z.namelist():
                    g=os.path.basename(i)
                    if g and '..' not in g and len(z.read(i))<3e7:save(f'songs/{n}-{g}',z.read(i))
                M['stems/'+n]=h;save('made.json',json.dumps(M).encode());print('  taken apart:',n,[os.path.basename(i) for i in z.namelist()],flush=True)
        except No as e:print('  NOT done:',n,'|',e,flush=True)
# the announcer for the opening promos: one of ElevenLabs' own ready-made voices, lines in promo.json. eleven.py voices lists what there is, and costs nothing
def voices():
    for q in ('/v2/voices?page_size=100&voice_type=default','/v1/voices'):
        try:
            for v in call('GET',q)['voices']:
                if v.get('category')=='premade' or 'default' in q:print('  ',v['voice_id'],v['name'],json.dumps(v.get('labels') or {}))
            return
        except No as e:print('  could not list them:',e)
def promo(who):
    X=json.load(open(H+'/promo.json'));M=load('made.json',{})
    for n,t in X['lines'].items():
        f=f'promo/{n}.mp3';h=hashlib.sha256(json.dumps([t,X['voice'],X['model'],X['set'],X.get('seed',1)]).encode()).hexdigest()[:8]
        if M.get(f)==h or who and n not in who:continue
        spend(len(t))
        try:b,q=call('POST',f"/v1/text-to-speech/{X['voice']}?output_format=mp3_44100_128",{'text':t,'model_id':X['model'],'seed':X.get('seed',1),'voice_settings':X['set']},raw=True)
        except No as e:print('  NOT done:',n,'|',e);continue
        save(f,b);M[f]=h;save('made.json',json.dumps(M).encode());print('  done:',n,len(t),'letters, charged',q.get('character-cost'),flush=True)
if __name__=='__main__':
    what=sys.argv[1];who=[w for w in sys.argv[2:]] or list(V)
    if not K:
        print('There is no key yet. Add it on GitHub: Settings, Secrets and variables, Actions, New repository secret, named ELEVENLABS_API_KEY.');sys.exit(0 if what=='check' else 1)
    a=left();print('credits left:',a)
    if what=='design':design(who)
    elif what=='make':make(who)
    elif what=='extras':extras(sys.argv[2:])
    elif what=='fx':fx(sys.argv[2:])
    elif what=='voices':voices()
    elif what=='promo':promo(sys.argv[2:])
    elif what=='song':song(sys.argv[2:])
    elif what=='all':fx([]);song([])
    if what!='check':b=left();print('credits left:',b,'| this run used',a-b if None not in(a,b) else f'about {used}')
