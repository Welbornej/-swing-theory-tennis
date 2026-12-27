# the go-between: the app says what it sees, the tester asks for it, and this takes pictures and does things to the phone from outside
import http.server,json,os,subprocess,sys,threading,time,urllib.parse
udid,out=sys.argv[1:3];os.makedirs(out,exist_ok=True);S={'state':{},'at':0,'cmd':[],'ans':[],'log':[]};T0=time.time();L=threading.Lock()
def sim(*a,t=60):
    try:return subprocess.run(['xcrun','simctl',*a],capture_output=True,text=True,timeout=t)
    except Exception as e:return e
def note(t):
    t=f'{time.time()-T0:6.0f}s {t}'
    with L:open(out+'/report.txt','a').write(t+'\n')
    print(t[:400],flush=True)
def procs():
    r=subprocess.run(['ps','-axo','pid=,rss=,command='],capture_output=True,text=True).stdout;d={}
    for l in r.splitlines():
        p=l.split(None,2)
        if len(p)<3:continue
        for k,m in(('page','WebKit.WebContent'),('drawing','WebKit.GPU'),('app','/App.app/App')):
            if m in p[2] and ('CoreSimulator' in p[2] or 'RuntimeRoot' in p[2]):d.setdefault(k,[]).append((int(p[0]),int(p[1])//1024))
    return d
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self,*a):pass
    def go(self,b=b'',c='text/plain'):
        self.send_response(200);self.send_header('access-control-allow-origin','*');self.send_header('access-control-allow-headers','*');self.send_header('content-type',c);self.send_header('content-length',str(len(b)));self.end_headers();self.wfile.write(b)
    def do_OPTIONS(self):self.go()
    def do_POST(self):
        b=self.rfile.read(int(self.headers.get('content-length',0)));p=self.path
        if p=='/state':
            try:S['state']=json.loads(b);S['at']=time.time()
            except Exception:pass
            c=S['cmd'].pop(0) if S['cmd'] else '';return self.go(c.encode())
        if p=='/answer':S['ans'].append(b.decode());return self.go()
        if p=='/js':S['ans'].clear();S['cmd'].append(b.decode());return self.go()
        if p=='/note':note(b.decode());return self.go()
        self.go()
    def do_GET(self):
        u=urllib.parse.urlparse(self.path);q=dict(urllib.parse.parse_qsl(u.query));p=u.path
        if p=='/state':return self.go(json.dumps({**S['state'],'age':round(time.time()-S['at'],2)}).encode(),'application/json')
        if p=='/answer':return self.go((S['ans'].pop(0) if S['ans'] else '').encode())
        if p=='/shot':sim('io',udid,'screenshot',f"{out}/{q['name']}.png");subprocess.run(['sips','-Z','1300',f"{out}/{q['name']}.png"],capture_output=True);return self.go()
        if p=='/sh':
            w=q['what']
            if w in('dark','light'):sim('ui',udid,'appearance',w)
            elif w.startswith('text-'):sim('ui',udid,'content_size',w[5:])
            elif w.startswith('kill-'):
                d=procs().get(w[5:],[]);[subprocess.run(['kill','-9',str(i)]) for i,_ in d];note(f'  (closed the {w[5:]} process: {len(d)})')
            elif w=='mem':note('  memory in MB: '+', '.join(f"{k} {'+'.join(str(m) for _,m in v)}" for k,v in procs().items())+f"  | fps {S['state'].get('fps')} {S['state'].get('mode')} {S['state'].get('phase')} matches {S['state'].get('matches')} errors {S['state'].get('errs')} lost {S['state'].get('lost')}")
            return self.go()
        self.go()
http.server.ThreadingHTTPServer(('127.0.0.1',9009),H).serve_forever()
