# gets the Android test copy ready: no real server, and the page can be looked at from outside
import json
A='app/android/app/src/main/assets/';p=A+'public/index.html';h=open(p).read();n=h.count('"https://play.swingtheorytennis.workers.dev"');assert n,'no server address found'
open(p,'w').write(h.replace('"https://play.swingtheorytennis.workers.dev"','"https://localhost:9"'))
p=A+'capacitor.config.json';c=json.load(open(p));c.setdefault('android',{})['webContentsDebuggingEnabled']=True;json.dump(c,open(p,'w'))
