# Runs the whole bedtime of a place, from the sunset to the sleeping moon, with its own clock (much faster than real time). Run from making/:
#   python3 bedtest.py PLACE [above|foot|map|focus|feed|lost] [WIDTHxHEIGHT] [night] [idle] [from=PLACE] [pics]
# map: the child is on the map when it is time. focus, feed: it is busy with an animal. lost: in the middle of "Who is lost?". from: it came by train from there
# idle: with focus, feed and lost, the child put the phone down
# Prints what happened, the most triangles, the biggest change of light in a tenth of a second, and errors. pics: pictures in out/bed-*.jpg, all of them in one sheet
import sys,http.server,functools,threading,os,io,time
from playwright.sync_api import sync_playwright
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*q):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='..'));threading.Thread(target=S.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{S.server_address[1]}/'
z=sys.argv[1:];w=z[0];how=next((q for q in z if q in('above','foot','map','focus','feed','lost')),'above');W,Hh=map(int,next((q for q in z if 'x' in q and q[0].isdigit()),'390x844').split('x'));night='night' in z;src=next((q[5:] for q in z if q.startswith('from=')),None);pics='pics' in z;err=[];t0=time.time()
# timers that follow the clock of the test, not the clock on the wall
CLOCK="(()=>{const real=window.setTimeout.bind(window);let now=0,id=1e6,L=[];window.setTimeout=(f,ms=0,...a)=>{L.push({t:now+ms,i:++id,f,a});return id;};window.clearTimeout=i=>{L=L.filter(q=>q.i!==i);};const yieldNow=()=>new Promise(f=>real(f,0));window.GO=async(n,stop)=>{for(let k=0;k<n;k++){now+=50;const D=L.filter(q=>q.t<=now).sort((a,b)=>a.t-b.t);L=L.filter(q=>q.t>now);for(const q of D)q.f(...q.a);if(window.app?.world)app.step(.05);note();if(k%2||D.length)await yieldNow();if(stop&&stop())return true;}return false;};let ln=null,ll=0;window.LOG={dn:0,dl:0,says:[],train:0};const note=()=>{const w=window.app?.world;if(!w)return;if(ln!==null&&w===LOG.w){LOG.dn=Math.max(LOG.dn,Math.abs(w.n-ln));LOG.dl=Math.max(LOG.dl,Math.abs(app.bed.level-ll));}ln=w.n;ll=app.bed.level;LOG.w=w;};})()"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    g=b.new_page(viewport={'width':W,'height':Hh});g.add_init_script(CLOCK);g.on('pageerror',lambda e:err.append(str(e)[:300]));g.on('console',lambda m:err.append(m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'GL Driver' not in m.text and 'KHR_par' not in m.text else 0)
    tri=0;shots=[]
    def until(js,sec,must=True):
        for _ in range(int(sec*2)):
            if g.evaluate("js=>GO(10,()=>eval(js))",js):return True
        if must:err.append('waited in vain for '+js+' state '+g.evaluate("()=>app.state+' '+app.bed.phase+' '+app.lost.phase"))
        return False
    go=lambda sec:g.evaluate("n=>GO(n)",round(sec*20))
    def snap(name):
        global tri
        tri=max(tri,g.evaluate("()=>{app.draw();return app.gl.info.render.triangles}"))
        if pics:f=g.screenshot(type='jpeg',quality=88);im=Image.open(io.BytesIO(f)).convert('RGB');im.save(f'out/bed-{w}-{how}-{W}-{len(shots):02d}-{name}.jpg');shots.append(im)
    g.goto(U+'island/index.html?'+('wild=1&' if w=='wild' else '')+'test=1');g.wait_for_function("document.title=='ready'");g.click('#start')
    for _ in range(600):
        if g.evaluate("w=>GO(4,()=>app.state===(w==='wild'?'walk':'map'))",w):break
        g.wait_for_timeout(50)
    go(1.5);tex=g.evaluate("()=>app.gl.info.memory.textures")
    def ride(n):
        g.evaluate("n=>{app.travel(n)}",n)
        for _ in range(600):
            if g.evaluate("n=>GO(10,()=>app.state==='world'&&!app.world.map)",n):return
            g.wait_for_timeout(10)
        err.append('no arrival in '+n)
    if src:ride(src);go(2)
    if w!='wild':ride(w) # that one was opened by its own address, and the bedtime takes the child to the jungle
    go(3)
    if night:g.click('#moon');go(4)
    if how=='foot' and w=='town':g.click('#walk');go(2);g.evaluate('()=>app.walk.to(0,2)');go(9) # in the middle of the road, by the hand
    elif how=='foot':g.click('#walk');go(2);a=g.evaluate("()=>Object.keys(app.world.animals)[1]");g.evaluate("a=>app.walk.toAnimal(app.world.animals[a])",a);go(3)
    if how=='map':g.evaluate("()=>{app.map()}");until("app.state==='map'&&!!app.world",20);go(3)
    if how in('focus','feed'):g.evaluate("()=>{app.meet(Object.keys(app.world.animals)[0])}");go(3)
    if how=='feed':g.click('#acts [data-a=f]');until("app.feed.now?.set",10)
    if how=='lost':g.evaluate("()=>{app.meet('lost')}");go(4);g.click(f"#homes [data-w={g.evaluate('()=>app.lost.guest.home')}]");go(1)
    print(w,how,f'{W}x{Hh}','ready, textures',tex,f'{time.time()-t0:.0f}s',flush=True);g.evaluate("()=>app.bed.soon()");go(.5)
    if how not in('focus','feed','lost'):
        for k,q in enumerate((.15,.4,.6,1)):until(f"app.bed.u>={q}",70);snap(f'dusk{k}') if pics or k==3 else 0
    else: # the child goes on touching things: bedtime has to wait for it
        for _ in range(32):
            go(2.5)
            if g.evaluate("()=>app.bed.phase==='bed'"):break
            if 'idle' in z:continue
            if how=='feed':g.evaluate("()=>app.feed.on?app.feed.tap(innerWidth/2,innerHeight/2):app.learn('f')")
            elif how=='focus':g.evaluate("()=>{if(!app.world.animals[app.who?.id]?.trick)app.learn('sb'[Math.random()*2|0])}")
            else:g.evaluate("()=>app.lost.next()")
        busy=g.evaluate("()=>app.bed.phase==='bed'");print('  busy with',g.evaluate("()=>app.state+' '+app.lost.phase+(app.feed.on?' feeding':'')"),'and bedtime cuts in:',busy);
    if how=='map': # the train takes the child to a place. Loading that place takes real time
        for _ in range(600):
            if g.evaluate("()=>GO(6,()=>app.bed.phase==='bed')"):break
            g.wait_for_timeout(30)
    until("app.bed.phase==='bed'",90 if how!='lost' else 120)
    until("app.world&&app.C&&true",1);go(4);snap('night');until("app.bed.rolling||!!app.sail",25);go(2.5);snap('leaves');go(3);snap('leaves2');n=0;seen=None
    order=[]
    if w=='town': # no families: pictures while the shots go by
        for k in range(30):
            go(1.9);snap(f'town{k:02d}')
            if g.evaluate("()=>app.bed.level>.9"):break
    else:until("!app.who&&app.bed.level>.06",25);snap('tired')
    while w!='town':
        if not until(f"app.who&&app.who.id!=={seen!r}&&app.who.id!==undefined".replace('None','null'),25,False):break
        seen=g.evaluate("()=>app.who.id");order.append(seen);go(3.6);snap(seen+'-yawns');go(3.2);snap(seen+'-rests')
        if len(order)==len(g.evaluate("()=>Object.values(app.world.animals).filter(a=>!a.lost)")):break
    until("app.bed.level>.75",30);snap('dark');until("app.bed.phase==='asleep'",40);go(8);end=g.evaluate("()=>({s:app.state,w:!!app.world,t:app.gl.info.memory.textures,g:app.gl.info.memory.geometries,log:[LOG.dn,LOG.dl]})")
    if pics:g.wait_for_timeout(7000);shots.append(Image.open(io.BytesIO(g.screenshot(type='jpeg',quality=88))).convert('RGB'))
    print('  families:',' '.join(order),'| most triangles',tri,'| textures at the end',end['t'],'| light: at most',round(end['log'][0],3),'a step, dark',round(end['log'][1],4),'| end:',end['s'],f'{time.time()-t0:.0f}s')
    if pics:
        k=.6 if W<Hh else .55;q,r=int(W*k),int(Hh*k);n=9 if W<Hh else 5;o=Image.new('RGB',(q*n,r*-(-len(shots)//n)))
        for i,im in enumerate(shots):o.paste(im.resize((q,r)),(i%n*q,i//n*r))
        o.save(f'out/bedsheet-{w}-{how}-{W}.jpg',quality=88)
    print('  ERRORS',err or 'none',flush=True);b.close()
