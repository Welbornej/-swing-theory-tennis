# lists the site's files with a fingerprint each, the way Cloudflare wants them for an upload
import hashlib,json,os
B=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));O=B+'/public';M={}
for r,_,fs in os.walk(O):
    for f in fs:
        p=os.path.join(r,f);k='/'+os.path.relpath(p,O)
        if k=='/_headers':continue
        d=open(p,'rb').read();M[k]={'hash':hashlib.sha256(d+os.path.splitext(f)[1].encode()).hexdigest()[:32],'size':len(d)}
json.dump(M,open('/tmp/manifest.json','w'));print(json.dumps(M,separators=(',',':')))
