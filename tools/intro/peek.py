# one picture from the middle of each shot, to check the framing before filming it
import sys;from stills import run;import shots
want=sys.argv[1:];U=.55;run([(n,pl,"window.__hn='';const t=%s,u=%s;%s"%(secs*U,U,js.replace('t?1:4','4').replace('t?1:6','4'))) for n,pl,secs,js in shots.S if not want or any(n.startswith(w) for w in want)],'tmp/peek.png',12,176)
