# All animals side by side in the same light, to see whether they look like one family. Run from making/:
#   python3 lineup.py [cow,horse,pig | all | parents] [walk] [size]      out/lineup-*.jpg: from the side, from the front, the face (walk: four moments of a step)
import sys,os,io,re,base64,threading,functools,http.server,json
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
os.chdir(os.path.dirname(os.path.abspath(__file__)));A=sys.argv[1:];walk='walk' in A;px=next((int(a) for a in A if a.isdigit()),260);who=next((a for a in A if a!='walk' and not a.isdigit()),'parents')
have=sorted(f[:-5] for f in os.listdir('../models/a') if not f.startswith('guest'));KID=set('calf foal lamb kid chick lioness ecalf sealpup wcalf pchick kit camelcalf fkit mpup ochick hatchling slpup fchick pechick ycrab yhermit rexkid trikekid brachkid stegkid ankykid eaglet caterpillar larva'.split())
L=have if who=='all' else [h for h in have if h not in KID] if who=='parents' else who.split(',')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*q):pass
    def do_GET(s):
        if s.path.startswith('/_lineup.html'):b=open('src/_lineup.html','rb').read();s.send_response(200);s.send_header('Content-Type','text/html');s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
        else:super().do_GET()
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=os.path.abspath('..')));threading.Thread(target=S.serve_forever,daemon=True).start();im=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])))
os.makedirs('out',exist_ok=True);R=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']);g=b.new_page();g.on('pageerror',lambda e:print('ERROR',str(e)[:200]));g.goto(f'http://127.0.0.1:{S.server_address[1]}/_lineup.html');g.wait_for_function("document.title=='ready'")
    for n in L:
        i=g.evaluate(f"load('{n}')");V=[f'shot(1.25,{px},.1,0,{q})' for q in (.0,1.57,3.14,4.71)] if walk else [f'shot(1.25,{px})',f'shot(.45,{px})',f'shot(.5,{px},.05,1)'];c=Image.new('RGB',(px*len(V),px))
        for k,v in enumerate(V):c.paste(im(g.evaluate(v)),(k*px,0))
        ImageDraw.Draw(c).text((5,4),f"{n}  {i['tris']:.0f} triangles  {i['px']} px  high {i['h']} long {i['l']}",fill='#102030');R.append(c)
    b.close()
w=max(1,1560//R[0].width);n=w*5
for k in range(0,len(R),n):
    q=R[k:k+n];o=Image.new('RGB',(R[0].width*w,px*-(-len(q)//w)));[o.paste(c,(j%w*c.width,j//w*px)) for j,c in enumerate(q)];f=f'out/lineup-{k//n}.jpg';o.save(f,quality=90);print(f,o.size)
