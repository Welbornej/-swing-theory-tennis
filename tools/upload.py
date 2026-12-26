# sends the site's files to Cloudflare with a short-lived upload pass. usage: upload.py account pass.json
import base64,json,os,subprocess,sys,tempfile,mimetypes
B=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));acc,s=sys.argv[1],json.load(open(sys.argv[2]));M=json.load(open('/tmp/manifest.json'));by={v['hash']:k for k,v in M.items()};T={'.webmanifest':'application/manifest+json','.js':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json'}
jwt=s['jwt'];done=None
for n,b in enumerate(s['buckets']):
    with tempfile.TemporaryDirectory() as d:
        a=[]
        for h in b:
            p=B+'/public'+by[h];f=d+'/'+h;open(f,'wb').write(base64.b64encode(open(p,'rb').read()));a+=['-F',f'{h}=@{f};filename={h};type={T.get(os.path.splitext(p)[1]) or mimetypes.guess_type(p)[0]}']
        hf=d+'/h';open(hf,'w').write('Authorization: Bearer '+jwt)
        r=subprocess.run(['curl','-sS','-m','120','-X','POST',f'https://api.cloudflare.com/client/v4/accounts/{acc}/workers/assets/upload?base64=true','-H','@'+hf,*a],capture_output=True,text=True);print(n,r.stdout[:200] if 'jwt' not in r.stdout else 'ok, last pass received',r.stderr[:300])
        try:done=(json.loads(r.stdout).get('result') or {}).get('jwt') or done
        except Exception:sys.exit(1)
if done:open('/tmp/done.txt','w').write(done);print('uploaded')
