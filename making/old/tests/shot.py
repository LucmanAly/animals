import sys,asyncio
from playwright.sync_api import sync_playwright
import http.server,threading,functools,os
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
os.chdir('/root/farm') if os.path.isdir('/root/farm') else None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start();P=srv.server_address[1]
def browser(p):return p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'])
if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p);pg=b.new_page(viewport={'width':1500,'height':900});pg.on('console',lambda m:print(m.text) if m.type=='error' else 0);pg.on('pageerror',lambda e:print('ERR',e))
        pg.goto(f'http://127.0.0.1:{P}/'+sys.argv[1]);pg.wait_for_function("document.title=='ready'",timeout=120000);pg.screenshot(path=sys.argv[2]);b.close()
