# takes the trophy pictures for the shelf (game/img/t-*.png) from engine/src/prizes.js. needs playwright, Pillow and: npm i --no-save three@0.188 esbuild
import base64,io,os,subprocess,tempfile
from playwright.sync_api import sync_playwright
from PIL import Image
B=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));D=tempfile.mkdtemp()
subprocess.run([B+'/node_modules/.bin/esbuild',B+'/tools/prizes/shot.js','--bundle','--format=iife','--outfile='+D+'/s.js','--log-level=warning'],check=True);open(D+'/i.html','w').write('<body><script src="s.js"></script>')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--allow-file-access-from-files']);g=b.new_page();g.goto('file://'+D+'/i.html')
    for k in g.evaluate('window.KINDS'):
        im=Image.open(io.BytesIO(base64.b64decode(g.evaluate(f'shot("{k}")').split(',')[1]))).resize((240,280),Image.LANCZOS);im.quantize(200,method=Image.Quantize.FASTOCTREE,dither=0).save(f'{B}/game/img/t-{k}.png');print(k,os.path.getsize(f'{B}/game/img/t-{k}.png'))
