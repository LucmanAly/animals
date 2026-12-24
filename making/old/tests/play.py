import sys,json,time;sys.path.insert(0,'/root/farm')
from shot import *
from playwright.sync_api import sync_playwright
class Game:
    def __init__(s,w,vp=(1280,800),mobile=False):
        s.p=sync_playwright().start();s.b=browser(s.p);c=s.b.new_context(viewport={'width':vp[0],'height':vp[1]},has_touch=mobile);s.pg=c.new_page();s.err=[]
        def route(r):
            u=r.request.url
            if 'three@0.184.0' in u:
                f='/root/farm/node_modules/three/'+u.split('three@0.184.0/')[1];r.fulfill(path=f,content_type='text/javascript')
            elif 'googleapis' in u or 'gstatic' in u:r.abort()
            else:r.continue_()
        s.pg.route('**/*',route);s.pg.on('console',lambda m:(s.err.append(m.text),print('CON',m.text[:400])) if m.type=='error' and 'ERR_FAILED' not in m.text and '404' not in m.text else 0);s.pg.on('pageerror',lambda e:(s.err.append(str(e)),print('ERR',str(e)[:600])))
        s.pg.goto(f'http://127.0.0.1:{P}/app/index.html?test=1');s.pg.wait_for_function("document.title=='ready'",timeout=60000)
        if w:
            t=time.time();s.ev(f"()=>app.open('{w}')");s.pg.wait_for_function("app.state!='load'",timeout=280000);print(w,'open',round(time.time()-t,1),'s',s.ev('()=>app.state'));s.run(3)
    def ev(s,j):return s.pg.evaluate(j)
    def run(s,sec,dt=.05):s.ev(f"()=>{{for(let i=0;i<{int(sec/dt)};i++)app.step({dt})}}")
    # real-time run so that waits inside the game pass as well
    def live(s,sec,n=20):
        for i in range(int(sec*1000/50)):s.ev("()=>app.step(.05)");s.pg.wait_for_timeout(48)
    def shot(s,f):s.ev("()=>app.draw()");s.pg.screenshot(path=f)
    def close(s):s.b.close();s.p.stop()
