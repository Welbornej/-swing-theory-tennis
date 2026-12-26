# draws the app icon and the home screen icons from the game's own Chip model
import os,sys,io,base64,subprocess,math
os.chdir('/home/claude/life');sys.path.insert(0,'/home/claude/life')
from shot import Page
from PIL import Image,ImageFilter
import cairocffi as C
subprocess.run('npx esbuild src/pv3.js --bundle --format=iife --outfile=pv3.bundle.js --log-level=warning',shell=True,check=True)
P=Page('pv3.bundle.js');P.ev("i=>load('pk/',i).then(()=>1)",'chipS');im=Image.open(io.BytesIO(base64.b64decode(P.ev("k=>portrait(k,1760,1998)",'chip').split(',')[1]))).convert('RGBA');P.close()
N=1024;s=C.ImageSurface(C.FORMAT_ARGB32,N,N);c=C.Context(s)
g=C.LinearGradient(0,0,0,N);g.add_color_stop_rgb(0,.10,.55,.93);g.add_color_stop_rgb(1,.44,.86,.98);c.set_source(g);c.paint()
# sun rays behind him
for i in range(18):
    a=i*math.pi/9;c.move_to(512,560);c.arc(512,560,1100,a,a+math.pi/18);c.close_path();c.set_source_rgba(1,1,1,.13);c.fill()
def ball(x,y,r):
    g=C.RadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.add_color_stop_rgb(0,.97,1,.45);g.add_color_stop_rgb(.7,.86,.93,.16);g.add_color_stop_rgb(1,.66,.75,.05);c.arc(x,y,r,0,7);c.set_source(g);c.fill_preserve();c.save();c.clip();c.set_source_rgb(1,1,1);c.set_line_width(r*.12);c.arc(x-r*1.15,y+r*.25,r*1.05,0,7);c.stroke();c.arc(x+r*1.2,y-r*.3,r*1.05,0,7);c.stroke();c.restore()
ball(842,196,138)
b=Image.frombuffer('RGBA',(N,N),bytes(s.get_data()),'raw','BGRA',0,1).convert('RGBA')
bb=im.getbbox();im=im.crop(bb);w=int(N*1.02);im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS);print(im.size)
sh=Image.new('RGBA',im.size,(8,40,90,255));sh.putalpha(im.split()[3].filter(ImageFilter.GaussianBlur(18)).point(lambda v:int(v*.35)))
x=(N-w)//2-10;y=N-im.height+int(im.height*.10);b.alpha_composite(sh.crop((max(0,-x),max(0,-y),sh.width,sh.height)),(max(0,x)+10,min(N-1,max(0,y)+16)));b.alpha_composite(im.crop((max(0,-x),max(0,-y),im.width,im.height)),(max(0,x),max(0,y)))
out='/home/claude/bp/site/icon';os.makedirs(out,exist_ok=True);b=b.convert('RGB');b.save(out+'/icon-1024.png');[b.resize((n,n),Image.LANCZOS).save(f'{out}/icon-{n}.png') for n in(512,192,180,32)]
