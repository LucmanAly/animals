# Feeds every parent and every baby, by tapping and by dragging, with real taps and drags on the page. Run from making/:
# The big jungle: python3 feedtest.py wild foot
#   python3 feedtest.py WORLD [above|foot|game] [WIDTHxHEIGHT] [ANIMAL,ANIMAL]      above, foot: on the island. game: the main game
# Prints one line for each animal, and at the end what went wrong. "hidden" means that scenery stands before somebody.
import sys,http.server,functools,threading,os
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*q):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='..'));threading.Thread(target=S.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{S.server_address[1]}/'
w=sys.argv[1];how=sys.argv[2] if len(sys.argv)>2 else 'game';W,Hh=map(int,(sys.argv[3] if len(sys.argv)>3 else '390x844').split('x'));only=sys.argv[4].split(',') if len(sys.argv)>4 else None;err=[]
GO="async n=>{for(let i=0;i<n;i++){if(app.world)app.step(.05);if(i%4==3)await new Promise(f=>setTimeout(f,0));}}"
INFO="()=>{const f=app.feed.now;if(!f)return null;return {n:f.all.length,ids:f.all.map(m=>m.b.id),at:f.all.map(m=>[m.mx,m.my]),busy:f.all.some(m=>m.b.to),set:f.set,food:[f.sx,f.sy],low:f.low,phase:f.phase,seen:f.seen,ate:f.all.map(m=>m.ate),eater:f.all.indexOf(f.eater),jaw:f.all.map(m=>m.b.q.jaw)}}"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    g=b.new_page(viewport={'width':W,'height':Hh});g.on('pageerror',lambda e:err.append(str(e)[:300]));g.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' else 0)
    go=lambda n:g.evaluate(GO,n);state=lambda:g.evaluate("()=>app.state");info=lambda:g.evaluate(INFO)
    def until(js,n,k=5,ms=0):
        for _ in range(n):
            if g.evaluate(js):return True
            go(k)
            if ms:g.wait_for_timeout(ms)
        return False
    g.goto(U+('island/' if how!='game' else '')+'index.html?test=1');g.wait_for_function("document.title=='ready'")
    if how!='game':g.click('#start');until("()=>app.state=='map'",2000,4,30);go(20);g.evaluate(f"()=>{{app.travel('{w}')}}");until("()=>(app.state=='world'||app.state=='walk')&&!app.world.map",4000,10,15)
    else:g.evaluate(f"()=>app.open('{w}')");g.wait_for_function("app.state=='world'",timeout=90000)
    for i in only or (w=='wild' and g.evaluate("()=>app.world.homes.map(h=>h.id)")) or g.evaluate("()=>Object.keys(app.world.animals).filter(i=>!app.world.animals[i].lost)"):
        said=[]
        for way in ('tap','drag'):
            if how=='foot':
                if state()=='world':g.click('#walk');go(20)
                if w=='wild': # they come when the child is near
                    g.evaluate("id=>{const w=app.world,h=w.homes.find(q=>q.id==id),c=w.clearings.reduce((a,b)=>Math.hypot(a.x-h.at.x,a.z-h.at.z)<Math.hypot(b.x-h.at.x,b.z-h.at.z)?a:b),[x,z]=w.along(c.u-.03);Object.assign(app.walk.me,{x,z,yaw:Math.atan2(c.x-x,c.z-z)})}",i);until(f"()=>!!app.world.animals['{i}']",400,5,20)
                g.evaluate(f"()=>app.walk.toAnimal(app.world.animals['{i}'])")
                if not until("()=>app.state=='focus'",200,10):err.append(f'{i}: not reached on foot');break
            else:g.evaluate(f"()=>app.meet('{i}')")
            go(30);g.click('#acts [data-a=f]');until("()=>app.feed.now?.set",60,5,20)
            if g.evaluate(f"()=>!!app.world.animals['{i}'].kidCome"):
                for _ in range(24):go(5);g.wait_for_timeout(100)
            until("()=>!app.feed.now.all.some(m=>m.b.to)",60);go(60);f=info();n=f['n']
            if f['seen'] is False:said.append('hidden')
            for k in range(n):
                f=info();x,y=f['at'][k]
                if not(4<x<W-4 and 60<y<f['low']):err.append(f"{i} {way}: mouth of {f['ids'][k]} {k} is outside the picture at {round(x)},{round(y)}")
                if way=='tap':g.mouse.click(x,y)
                else:
                    g.mouse.move(*f['food']);g.mouse.down()
                    for s in range(1,7):f=info();x,y=f['at'][k];u=s/6;g.mouse.move(f['food'][0]+(x-f['food'][0])*u,f['food'][1]+(y-f['food'][1])*u);go(1)
                    g.mouse.up()
                if not until("()=>app.feed.now.phase=='eat'",90,1):err.append(f'{i} {way}: {k} did not start to eat');break
                f=info()
                if f['eater']!=k:err.append(f"{i} {way}: {k} was chosen, but {f['eater']} eats")
                go(5);j=info()['jaw']
                if any(v>.2 for q,v in enumerate(j) if q!=k):err.append(f'{i} {way}: {k} eats, but the mouths are {j}')
                until("()=>app.feed.now.phase!='eat'&&app.feed.now.phase!='chew'",60,2);f=info()
                if not f['ate'][k]:err.append(f'{i} {way}: {k} has not eaten')
                if k==0 and not g.evaluate(f"()=>app.done['{i}']?.has('f')"):err.append(f'{i}: one has eaten, but it does not count')
                if k<n-1:go(25)
            if not until("()=>!app.feed.on",40):err.append(f'{i} {way}: does not end')
            if g.evaluate(f"()=>{{const a=app.world.animals['{i}'];return a.kids.concat(a.mum||[]).some(k=>k.held)}}"):err.append(f'{i} {way}: somebody is still held')
            said.append(f'{way} {n}/{n}');g.click('#back');go(10)
        print(w,how,f'{W}x{Hh}',i,' '.join(said),flush=True)
    print(w,how,f'{W}x{Hh}','ERRORS',err or 'none');b.close()
