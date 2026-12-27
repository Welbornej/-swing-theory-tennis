# opens the test build on a simulated iPhone, takes a picture whenever the game asks for one, and keeps what it reported
import subprocess,sys,time,os,threading,queue,re
udid,out,app=sys.argv[1:4];os.makedirs(out,exist_ok=True)
sim=lambda*a,**k:subprocess.run(['xcrun','simctl',*a],capture_output=True,text=True,timeout=k.get('t',240))
print(sim('install',udid,app).stderr);sim('status_bar',udid,'override','--time','9:41','--batteryState','charged','--batteryLevel','100','--wifiBars','3','--cellularBars','4')
p=subprocess.Popen(['xcrun','simctl','launch','--console-pty','--terminate-running-process',udid,'app.swingtheory.tennis'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,errors='replace');q=queue.Queue();threading.Thread(target=lambda:[q.put(l) for l in p.stdout]+[q.put(None)],daemon=True).start()
log=open(out+'/log.txt','w');rep=open(out+'/report.txt','w');t0=time.time();last=time.time()
while time.time()-t0<900:
    try:l=q.get(timeout=5)
    except queue.Empty:
        if time.time()-last>200:rep.write('quiet for too long\n');break
        continue
    if l is None:rep.write('the app closed by itself\n');break
    last=time.time();log.write(l);m=re.search(r'(SHOT|INFO|JSERR|REPLAY|FPS|DONE):(.*)',l)
    if not m:continue
    rep.write(f'{time.time()-t0:6.1f}s {m[1]} {m[2].strip()}\n');rep.flush();print(m[0][:300],flush=True)
    if m[1]=='SHOT':time.sleep(.6);sim('io',udid,'screenshot',f'{out}/{m[2].strip()}.png')
    if m[1]=='DONE':break
sim('io',udid,'screenshot',out+'/zz-last.png');p.kill()
