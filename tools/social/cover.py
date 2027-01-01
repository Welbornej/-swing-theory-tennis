import base64
from playwright.sync_api import sync_playwright
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
A='/home/claude/art/';G='/home/claude/-swing-theory-tennis/game/fonts/'
F=f'@font-face{{font-family:P;src:url(data:font/woff2;base64,{b64(G+"passion.woff2")})}}@font-face{{font-family:F;font-weight:300 900;src:url(data:font/woff2;base64,{b64(G+"figtree.woff2")})}}'
img=lambda n:f'url(data:image/jpeg;base64,{b64(A+n+".jpg")})'
LOGO='<div class="logo"><b>Swing</b><b>Theory</b><i>Tennis</i></div>'
CSS='''*{margin:0;box-sizing:border-box}body{position:relative;overflow:hidden;background:#0d1836;font-family:F}.p{position:absolute;top:0;height:100%;background-size:auto 100%;background-repeat:no-repeat}
.logo{position:absolute;text-align:center;transform:rotate(-4deg)}.logo b,.logo i{display:block;font:400 var(--z)/.86 P;color:#fff;-webkit-text-stroke:calc(var(--z)*.15) #10264a;paint-order:stroke fill;filter:drop-shadow(0 calc(var(--z)*.05) 0 #10264a)}.logo i{font-size:calc(var(--z)*.56);font-style:normal;color:#e6f034;line-height:1.05}
.tag{position:absolute;text-align:center;font:800 30px/1.2 F;color:#fff}.ray{position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 50% 46%,#ff5a7d 0 10deg,#ff7a4d 10deg 20deg)}'''
def shot(pg,w,h,body,out):
    pg.set_viewport_size({'width':w,'height':h});pg.set_content(f'<style>{F}{CSS}body{{width:{w}px;height:{h}px}}</style>{body}');pg.evaluate('document.fonts.ready');pg.wait_for_timeout(500);pg.screenshot(path=A+out,type='png' if out.endswith('png') else 'jpeg',**({} if out.endswith('png') else {'quality':92}));print(out)
def panel(n,x,w,cx,bw,slL,slR,pos='50%'):   # picture n, from x, w wide, slanted edges, with the picture's middle at cx
    return f'<div class="p" style="left:{x}px;width:{w}px;background-image:{img(n)};background-size:{bw}px auto;background-position:{cx-x-bw/2:.0f}px {pos};clip-path:polygon({slL}px 0,100% 0,calc(100% - {slR}px) 100%,0 100%)"></div>'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=b.new_page()
    # Facebook: phones cut the sides off, computers the top and bottom, and the profile photo covers the bottom middle
    shot(pg,1640,720,'<div class="ray"></div>'+panel('d0',0,640,385,780,0,70)+panel('d1',960,680,1290,800,70,0)+'<div class="logo" style="left:500px;width:600px;top:66px;--z:110px">'+LOGO[18:],'facebook-cover.jpg')
    # X: the photo covers the bottom left
    shot(pg,1500,600,'<div class="ray" style="background:repeating-conic-gradient(from 0deg at 20% 38%,#ff5a7d 0 10deg,#ff7a4d 10deg 20deg)"></div>'+panel('na',470,330,650,330,36,36)+panel('nb',772,330,950,330,36,36)+panel('nc',1074,426,1278,446,36,0)+'<div class="logo" style="left:110px;width:390px;top:96px;--z:96px">'+LOGO[18:],'x-header.jpg')
    # a square to post: everybody, with names
    N=[('a0','Chip & Lobbo','Chip\'s Cove'),('b0','Nova & Ace','Neon Heights'),('c0','Dasi & Hana','Riverside')]
    shot(pg,1080,1350,'<div class="ray"></div><div class="logo" style="left:0;width:1080px;top:38px;--z:104px;transform:rotate(-3deg)"><b>Swing Theory</b><i>Tennis</i></div>'+''.join(f'<div style="position:absolute;left:40px;right:40px;top:{262+i*335}px;height:318px;border-radius:36px;border:8px solid #fff;overflow:hidden;background:{img(n)} 50% 34%/1000px auto"></div>' for i,(n,w,c) in enumerate(N))+'<div class="tag" style="left:0;width:1080px;top:1282px;font-size:38px;text-shadow:0 3px 0 #10264a">Six rivals. Six strange stories. Zero chill.</div>','meet-everyone.jpg')
    b.close()
