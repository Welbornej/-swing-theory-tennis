# finds or makes the simulated phone to test on: pick.py <iOS version start, or new> <iphone|ipad|small>
import json,re,subprocess,sys
want,kind=sys.argv[1:3];J=lambda *a:json.loads(subprocess.run(['xcrun','simctl','list',*a,'-j'],capture_output=True,text=True).stdout)
R=[r for r in J('runtimes')['runtimes'] if r.get('isAvailable') and r['identifier'].split('.')[-1].startswith('iOS')];v=lambda r:[int(x) for x in r['version'].split('.')]
R.sort(key=v);M=[r for r in R if want=='new' or r['version'].split('.')[0]==want] or R[:1];r=M[-1];types=[t for t in r.get('supportedDeviceTypes') or J('devicetypes')['devicetypes']]
def score(t):
    n=t['name']
    if kind=='ipad':return(n.startswith('iPad'),'Air' in n,'11' in n)
    if kind=='small':return('iPhone SE (3rd' in n,n.startswith('iPhone'))
    m=re.match(r'iPhone (\d+)( Pro)?$',n);return(bool(m),int(m[1]) if m else 0,bool(m and m[2]))
t=max(types,key=score);u=subprocess.run(['xcrun','simctl','create','Test '+t['name'],t['identifier'],r['identifier']],capture_output=True,text=True).stdout.strip()
open('out/mac.txt','a').write(f"{t['name']} iOS {r['version']} | runtimes here: {', '.join(q['version'] for q in R)}\n");print(u)
