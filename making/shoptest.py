# A room inside, again and again: is everything given back? Run from making/:  python3 shoptest.py [school|home|hospital|fire]      (about 1 minute)
# Goes there three times to the end, three times stopped half-way inside, once away to the map from inside, and counts shapes, pictures, programs and things in the town each time.
import sys,os,threading,functools,http.server
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__)));err=[]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*q):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='..'));threading.Thread(target=S.serve_forever,daemon=True).start()
FAST="()=>{const s=[];let c=0;window.CL=d=>{c+=d;for(const q of s.splice(0))c>=q[0]?q[1](true):s.push(q)};const a={...app.stage,say:i=>new Promise(f=>s.push([c+1.2,f])),veil:()=>new Promise(f=>s.push([c+.5,f]))};app.world.plays.open(a);window.RUN=async n=>{for(let i=0;i<n;i++){app.step(1/30);CL(1/30);for(let j=0;j<4;j++)await 0}}}"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--js-flags=--expose-gc']);g=b.new_page(viewport={'width':300,'height':600})
    g.on('pageerror',lambda e:err.append(str(e)[:400]));g.on('console',lambda m:err.append(m.text[:400]) if m.type=='error' else 0);js=g.evaluate
    g.goto(f'http://127.0.0.1:{S.server_address[1]}/island/index.html?test=1');g.wait_for_function("document.title=='ready'");g.click('#start')
    def until(q,n=500):
        for _ in range(n):
            if js(q):return
            js("()=>{if(app.world)for(let i=0;i<4&&app.world;i++)app.step(.05)}");g.wait_for_timeout(10)
        sys.exit('waited in vain for '+q+' '+str(err[:3]))
    def town():until("app.state=='map'");js("()=>{app.travel('town')}");until("app.state=='world'&&app.world.scene");js(FAST);js("()=>app.draw()")
    def count(n):print(f'{n:34}',js("()=>{app.draw();gc();const m=app.gl.info;let k=0;app.world?.scene?.traverse(()=>k++);return `shapes ${m.memory.geometries}  pictures ${m.memory.textures}  programs ${m.programs.length}  things in the town ${k}  memory ${Math.round(performance.memory.usedJSHeapSize/1048576)} MB  room ${app.world?.plays?.room?'there':'gone'}`}"))
    G=next((q for q in ('school','home','hospital','fire') if q in sys.argv),'shop')
    def go(end):
        js("g=>{app.world.plays.start(g)}",G)
        for i in range(700):
            js('()=>RUN(20)');g.wait_for_timeout(5)
            if end and i%4==0 and js("!!app.world.plays.step"):js("()=>{const p=app.world.plays,f=p.room?.foods?.[p.step];if(!f)return p.press(p.step);const v=f.at.clone().project(app.cam);p.tap((v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight)}")
            if not end and js("!!app.world.plays.room&&app.world.plays.step!=null"):return
            if end and js("!app.world.plays.on"):js('()=>RUN(60)');return
        sys.exit('the game did not end: '+js("(()=>{const p=app.world.plays,d=app.world.day,v=d.trip?.car,k=p.pair[1];return JSON.stringify([p.game,p.step,p.talking,k.at,k.x,k.z,k.name,v&&[v.name,v.s,v.v,v.away,v.leaving,!!v.halt,v.closed,v.busy?.name],d.trip?.here,!!app.world.inside,d.cars.schoolbus.s,d.cars.schoolbus.away])})()"))
    town();js("()=>app.world.scene.traverse(o=>{o.userData.t=[o.frustumCulled,o.visible];o.frustumCulled=false;o.visible=true})");count('in the town, all of it drawn');js("()=>app.world.scene.traverse(o=>{const t=o.userData.t;if(t)[o.frustumCulled,o.visible]=t;delete o.userData.t})")
    for i in range(3):go(True);count(f'{G} {i+1}, to the end')
    go(False);count('inside');js("()=>{app.world.plays.stop()}");js('()=>RUN(60)');count('stopped inside')
    for i in range(2):go(False);js("()=>{app.world.plays.stop()}");js('()=>RUN(60)');count('stopped inside')
    go(False);js("()=>{app.map()}");until("app.state=='map'");count('to the map from inside');town();count('in the town again');print('ERRORS',err or 'none');b.close()
