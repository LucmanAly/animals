# The pictures of the big jungle: tree house, frog and mushrooms for the map (../pic/w-*.webp), and the picture behind its start button (../pic/wild.webp, taken in the game).  cd making && python3 src/wildpics.py
import base64,functools,http.server,io,os,threading
from PIL import Image
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*q):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='..'));threading.Thread(target=S.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{S.server_address[1]}/'
open('../_thumb.html','w').write(open('src/_thumb.html').read())
try:
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']);g=b.new_page(viewport={'width':1000,'height':1000})
        g.goto(U+'_thumb.html');g.wait_for_function("document.title=='ready'")
        for n,q in {'w-home':"'treehouse','thouse',.12,.10,.80",'w-frog':"'jungle','frog',.45,.25,.86",'w-shrooms':"'jungle','shrooms',.4,.2,.9"}.items():open(f'../pic/{n}.webp','wb').write(base64.b64decode(g.evaluate(f'()=>foodpic({q})').split(',')[1]))
        g.goto(U+'island/index.html?wild=1&test=1');g.wait_for_function("document.title=='ready'");g.click('#start');g.wait_for_function("app.state=='walk'&&!!app.nav",timeout=90000)
        g.evaluate("()=>{for(let i=0;i<40;i++)app.step(.05);app.walk.me.pitch=.02;app.step(.05);const b=app.nav.bird,m=app.walk.me;for(let i=0;i<9;i++){b.gz.bl=9;b.x=m.x+.02;b.z=m.z+3;b.y=m.y+.72;b.yaw=Math.PI+.25;b.update(.02,4.6+i*.02)}app.draw();for(const e of document.body.children)if(e.id!='view')e.style.display='none'}");Image.open(io.BytesIO(g.screenshot())).convert('RGB').save('../pic/wild.webp',quality=82);b.close()
finally:os.remove('../_thumb.html')
