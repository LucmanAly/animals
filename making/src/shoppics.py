# The pictures on the shopping list, made from the food in the shop (FOODS in island/shop.js): cd making && python3 src/shoppics.py      -> ../pic/s-NAME.webp, out/shoppics.png
import os,io,base64,shutil,threading,functools,http.server
from playwright.sync_api import sync_playwright
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');os.makedirs('out',exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*q):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='..'));threading.Thread(target=S.serve_forever,daemon=True).start();shutil.copy('src/_foods.html','../_foods.html')
try:
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']);g=b.new_page();g.on('pageerror',lambda e:print('ERROR',e));g.goto(f'http://127.0.0.1:{S.server_address[1]}/_foods.html');g.wait_for_function("document.title=='ready'");L=g.evaluate('FOODS');o=Image.new('RGB',(128*len(L),128),'#fffaf0')
        for i,n in enumerate(L):
            d=base64.b64decode(g.evaluate('n=>pic(n)',n).split(',')[1]);open(f'../pic/s-{n}.webp','wb').write(d);im=Image.open(io.BytesIO(d)).convert('RGBA');o.paste(im,(i*128,0),im);print(n,len(d)>>10,'KB')
        o.save('out/shoppics.png');b.close()
finally:os.remove('../_foods.html')
