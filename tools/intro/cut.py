import math,random,subprocess,os
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageEnhance,ImageFilter
from edit import P,B,BEATS,W,H,FPS
YEL=(230,240,52);WHT=(255,255,255);S=lambda v,a=0,b=1:max(a,min(b,v));sm=lambda a,b,v:(lambda u:u*u*(3-2*u))(S((v-a)/(b-a)));out=lambda u:1-(1-S(u))**3
F=lambda z,f='passion':ImageFont.truetype(f'/home/claude/film/{f}.ttf',int(z));CA={}
def frames(n):
    if n not in CA:
        b=subprocess.run(['ffmpeg','-v','error','-i',f'raw/{n}.mp4','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout;CA[n]=np.frombuffer(b,np.uint8).reshape(-1,1754,810,3)
    return CA[n]
def pic(n,t):
    a=frames(n);i=max(0,min(len(a)-1,int(round(t*FPS))));return Image.fromarray(a[i])
def fit(t,f,z,w):
    while F(z,f).getlength(t)>w:z-=2
    return z
TX={}
def text(kind,a,b):
    # a word drawn once, with a soft shadow, and where its middle goes
    k=(kind,a,b)
    if k in TX:return TX[k]
    L=Image.new('RGBA',(W,620),(0,0,0,0));d=ImageDraw.Draw(L)
    if kind in('big','low','vs','count'):
        z=fit(a,'passion',{'big':190,'low':190,'vs':330,'count':300}[kind],700);d.text((W/2,300),a,font=F(z),fill=WHT if kind!='vs' else YEL,anchor='mm')
        if b:y=300+z*.52;d.text((W/2,y),b.upper(),font=F(42,'figtree'),fill=YEL,anchor='mm')
    elif kind=='name':
        z=fit(a,'passion',176,620);z2=fit(b,'passion',78,620);d.text((84,300),a,font=F(z),fill=WHT,anchor='ls');d.text((87,300+z2*.92),b,font=F(z2),fill=YEL,anchor='ls')
    elif kind=='cap':
        z=fit(a,'passion',104,660);d.text((W/2,300),a,font=F(z),fill=WHT,anchor='mm')
        if b:d.text((W/2,300+z*.74),b,font=F(38,'figtree'),fill=YEL,anchor='mm')
    elif kind=='place':
        z=fit(a,'passion',112,680);d.text((W/2,300),a,font=F(z),fill=WHT,anchor='mm')
    sh=Image.new('RGBA',L.size,(6,10,30,0));sh.putalpha(L.getchannel('A').filter(ImageFilter.GaussianBlur(16)).point(lambda v:min(255,int(v*1.25))));s2=Image.new('RGBA',L.size,(6,10,30,0));s2.putalpha(L.getchannel('A').filter(ImageFilter.GaussianBlur(4)).point(lambda v:int(v*.75)));o=Image.alpha_composite(Image.alpha_composite(sh,s2),L);TX[k]=o;return o
MID={'big':640,'low':1330,'vs':877,'count':1330,'cap':600,'place':1290,'name':1230}
def put(im,kind,a,b,t,T):
    L=text(kind,a,b);al=S(t/.05)*S((T-t)/.10);dx=0;z=1
    if kind in('big','low','vs','count'):z=1+.9*(1-out(t/.16))+.035*t
    elif kind=='name':dx=-150*(1-out(t/.24))+10*t
    elif kind=='place':z=1+.10*(1-out(t/.12))
    else:z=.97+.03*out(t/.5)+.012*t;al=S(t/.30)*S((T-t)/.18)
    if z!=1:w,h=int(L.width*z),int(L.height*z);L=L.resize((w,h),Image.BILINEAR)
    if al<1:L=L.copy();L.putalpha(L.getchannel('A').point(lambda v:int(v*al)))
    im.paste(L,(int(W/2-L.width/2+dx),int(MID[kind]-300*z)),L)
    if kind=='name':
        u=out(t/.22);d=ImageDraw.Draw(im);d.rectangle((52,int(MID[kind]-140*u),62,int(MID[kind]+66*u)),fill=YEL if al>.5 else None)
HIT={}
def at(n,x):
    # H is the moment the racket meets the ball in a star shot, R is when the camera lets go of the player and chases it
    if not isinstance(x,str):return x
    if not HIT:
        import re,glob
        for f in glob.glob('f[34].log'):
            for l in open(f):
                m=re.match(r"(z_\w+) .*?\('(?:out|fin)', (\d+)\)",l)
                if m:HIT[m[1]]=int(m[2])/FPS
    return HIT[n]+(1.05 if x[0]=='R' else 0)+float(x[1:])
def shot(c,t,g):
    n=c[1];s=at(n,c[2])+t*c[3]
    if n.startswith('split:'):
        _,a,b=n.split(':');A=pic(a,s);C=pic(b,s);k=out(t/.14);gap=int((1-k)*W*.6);m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon([(0,0),(W*.5+150,0),(W*.5-150,H),(0,H)],fill=255);im=Image.new('RGB',(W,H),(10,12,40));im.paste(C.crop((60,0,W,H)).resize((W,int(H*W/(W-60)))).crop((0,0,W,H)),(int(W*.20)+gap,0));A2=Image.new('RGB',(W,H),(10,12,40));A2.paste(A,(-int(W*.37)-gap,0));im=Image.composite(A2,im,m);ImageDraw.Draw(im).line([(W*.5+150,0),(W*.5-150,H)],fill=WHT,width=9);return im
    if n.startswith('grid:'):
        N=n.split(':')[1:];im=Image.new('RGB',(W,H),(13,20,54));cw,ch=W//2,480;e=sm(6,9,g)
        for i,a in enumerate(N):
            q=(g-i)/.30
            if q<=0:continue
            k=out(q);f=pic(a,(g-i)*B*.55);z=1.0;cr=f.crop((90,560,90+630,560+int(630*ch/cw)));cell=cr.resize((cw-6,ch-6),Image.BILINEAR)
            if q<1:cell=Image.blend(cell,Image.new('RGB',cell.size,WHT),.8*(1-k))
            x=(i%2)*cw+3+int((1-k)*(260 if i%2 else -260));y=157+(i//2)*ch+3;im.paste(cell,(x,y));d=ImageDraw.Draw(im);nm=dict(x_chip='CHIP',x_lobbo='LOBBO',x_nova='NOVA',x_ace='ACE',x_hana='MIKO',x_dasi='KAY')[a];d.text((x+22,y+ch-30),nm,font=F(80),fill=WHT,anchor='ls',stroke_width=5,stroke_fill=(10,16,44))
        if e>0:z=1+.10*e;w,h=int(W/z),int(H/z);im=im.resize((W,H),Image.BILINEAR,box=((W-w)/2,(H-h)/2,(W+w)/2,(H+h)/2))
        return im
    return pic(n,s)
LUT=[int(255*S((lambda x:x+.055*math.sin((x-.5)*2*math.pi)*.9)(i/255)-.006)) for i in range(256)]*3
def make(n,still=None):
    o=P[n];N=int(BEATS*B*FPS);R=random.Random(5);T=range(N) if still is None else [int(b*B*FPS) for b in still];I=[]
    ff=None if still else subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',f'snd/{n}.wav','-c:v','libx264','-preset','slow','-crf','23','-maxrate','3600k','-bufsize','5000k','-profile:v','high','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-ar','44100','-movflags','+faststart','-t',f'{BEATS*B:.3f}',f'out/{n}.mp4'],stdin=subprocess.PIPE)
    for i in T:
        t=i/FPS;g=t/B;c=[q for q in o['cuts'] if q[0]<=g+1e-6][-1];u=t-c[0]*B;fx=c[4].split();im=shot(c,u,g);im=ImageEnhance.Color(im.point(LUT)).enhance(1.06)
        z=1+(.055*(1-out(u/.28)) if 'flash' in fx else 0);ox=oy=0
        if 'shake' in fx and u<.42:k=(1-u/.42)**2*13;ox,oy=R.uniform(-k,k),R.uniform(-k,k);z=max(z,1.03)
        if z>1.0005:w,h=W/z,H/z;x,y=(W-w)/2+ox/z,(H-h)/2+oy/z;x=S(x,0,W-w);y=S(y,0,H-h);im=im.resize((W,H),Image.BILINEAR,box=(x,y,x+w,y+h))
        for a,b,kind,big,small in o['words']:
            if a<=g<b:
                if kind in('big','cap','count') and i is not None:pass
                put(im,kind,big,small,(g-a)*B,(b-a)*B)
        if 'flash' in fx and u<.10:im=Image.blend(im,Image.new('RGB',im.size,WHT),.42*(1-u/.10))
        if 'fade' in fx and u<.35:im=Image.blend(Image.new('RGB',im.size,(6,9,26)),im,sm(0,.35,u))
        if still:I.append(im)
        else:ff.stdin.write(im.tobytes())
    if still:return I
    ff.stdin.close();ff.wait();CA.clear();print(n,os.path.getsize(f'out/{n}.mp4')//1024,'KB',flush=True)
def main(a):
    if a and a[0]=='sheet':
        for n in a[1:] or P:
            try:I=make(n,[.3,1.2,2.2,3.3,4.6,5.5,6.5,7.5,8.3,9.3,10.4,11.3,11.8,12.6,14]);K=Image.new('RGB',(15*164,356));[K.paste(im.resize((162,351)),(j*164,2)) for j,im in enumerate(I)];K.save(f'tmp/sheet_{n}.png');print(n,'ok',flush=True)
            except Exception as x:print(n,'not yet',repr(x)[:120])
            CA.clear()
    else:
        for n in a or P:make(n)
