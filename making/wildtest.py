# The big jungle (island/wild.js), with real taps. Run from making/:
#   python3 wildtest.py measure [WIDTHxHEIGHT] [night] [half0|half1]    once round the path, eight ways to look at each spot: most triangles, draw calls, picture memory, families in memory
#   python3 wildtest.py walk [WIDTHxHEIGHT] [night]       taps its way round the whole path, only by tapping ahead: comes home, never in a wall, water or animal
#   python3 wildtest.py wander [WIDTHxHEIGHT] [seed]      taps and joystick at random, 110 times
#   python3 wildtest.py meet [WIDTHxHEIGHT] [night]       every family: walk to it, all four activities, pictures in out/
#   python3 wildtest.py leave                             goes in and out again and again, also while animals are still coming: nothing stays in memory
#   python3 wildtest.py pics [WIDTHxHEIGHT] [night]       a picture of every clearing in out/
import sys,http.server,functools,threading,os,time,random,math
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__)));os.makedirs('out',exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*q):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='..'));threading.Thread(target=S.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{S.server_address[1]}/'
z=sys.argv[1:];how=z[0];W,Hh=map(int,next((q for q in z if 'x' in q and q[0].isdigit()),'390x844').split('x'));night='night' in z;err=[];tag=f'{W}{"-night" if night else ""}'
GO="async n=>{for(let i=0;i<n;i++){if(app.world)app.step(.05);if(i%4==3)await new Promise(f=>setTimeout(f,0));}}"
# is the child where nobody may be? (a square is .25 wide, so its middle may be .18 nearer to the wall than the child, who keeps .42 away)
BAD="""()=>{const {D,ok,solid}=app.walk.map,q=app.world.grid,m=app.walk.me,i=Math.floor((m.z-q.Z0)/q.S)*q.NX+Math.floor((m.x-q.X0)/q.S);const L=[];if(!ok[i]&&D[i]<.25)L.push('wall '+D[i].toFixed(2));if(solid[i])L.push('solid');for(const b of app.all){if(!b.shape||b.pos.y>app.world.H(b.x,b.z)+.8)continue;if(Math.hypot(b.x-m.x,b.z-m.z)<.45*b.scale)L.push('in '+b.id);}return L.length?L.join()+' at '+m.x.toFixed(1)+','+m.z.toFixed(1):null}"""
TO="([u,y])=>{const w=app.world,[x,z]=w.along(u),[a,b]=w.along(u+.02),m=app.walk.me;app.walk.stop();m.x=x;m.z=z;m.yaw=Math.atan2(a-x,b-z)+y;m.pitch=-.03;m.y=app.walk.floor(x,z);m.v=0}"
MEM="()=>{const s=new Set();let n=0;app.world.scene.traverse(o=>{for(const m of [o.material].flat())if(m)for(const k of ['map','normalMap'])if(m[k]?.image?.width&&!s.has(m[k])){s.add(m[k]);n+=m[k].image.width*m[k].image.height*4*1.333}});return Math.round(n/1e6)}"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    g=b.new_page(viewport={'width':W,'height':Hh});g.on('pageerror',lambda e:err.append(str(e)[:300]));g.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' else 0)
    go=lambda n:g.evaluate(GO,n);state=lambda:g.evaluate("()=>app.state")
    def until(js,n,k=5,ms=10):
        for _ in range(n):
            if g.evaluate(js):return True
            go(k);g.wait_for_timeout(ms)
        err.append('waited in vain for '+js);return False
    def into():g.evaluate("()=>{app.travel('wild')}");until("()=>app.state=='walk'",4000);go(4)
    settle=lambda:until("()=>{const w=app.world,L=[...w.homes].sort((a,b)=>Math.hypot(a.at.x-app.walk.me.x,a.at.z-app.walk.me.z)-Math.hypot(b.at.x-app.walk.me.x,b.at.z-app.walk.me.z));return L.slice(0,4).every(h=>h.a)}",400)
    g.goto(U+'island/index.html?test=1');g.wait_for_function("document.title=='ready'");g.click('#start');until("()=>app.state=='map'",2000,4,30);go(20);tex=g.evaluate("()=>app.gl.info.memory.textures");into();homes=g.evaluate("()=>app.world.homes.map(h=>h.id)")
    if night:g.click('#moon');go(80)
    if how=='measure':
        top=(0,);calls=mem=0;fam=0;total=n=0
        half=next((int(q[4:]) for q in z if q.startswith('half')),None)
        for i in range(36) if half is None else range(18*half,18*half+18):
            g.evaluate(TO,[i/36,0]);settle();go(2);mem=max(mem,g.evaluate(MEM));fam=max(fam,g.evaluate("()=>Object.keys(app.world.animals).length"))
            for k in range(8):
                g.evaluate(TO,[i/36,k*math.pi/4]);g.evaluate("()=>{app.step(.05);app.draw()}");t,c=g.evaluate("()=>[app.gl.info.render.triangles,app.gl.info.render.calls]");top=max(top,(t,i,k));calls=max(calls,c);total+=t;n+=1
        print('most triangles',top[0],'at spot',top[1],'of 36, mean',total//n,'draw calls',calls,'pictures',mem,'MB, families',fam)
        print('a family needs, in ms here:',g.evaluate("()=>app.world.times.map(Math.round)"),g.evaluate("()=>app.world.stats()"),'squares to walk on',g.evaluate("()=>{const q=app.world.grid;return Math.round(app.walk.map.ok.reduce((a,b)=>a+(b?1:0),0)*q.S*q.S)}"))
    if how=='walk':
        U_="()=>{const w=app.world,m=app.walk.me;let b=0,d=1e9;for(let i=0;i<900;i++){const [x,z]=w.along(i/900),q=Math.hypot(x-m.x,z-m.z);if(q<d){d=q;b=i/900}}return b}";last=g.evaluate(U_);way=0;t=0;met=set()
        while way<1 and t<4000:
            u=g.evaluate(U_);d=(u-last+.5)%1-.5;way+=d;last=u
            if state()=='focus':met.add(g.evaluate("()=>app.who.id"));g.click('#back');go(35);g.evaluate("u=>{const [a,b]=app.world.along(u+.02),m=app.walk.me;m.yaw=Math.atan2(a-m.x,b-m.z)}",g.evaluate(U_)) # then it turns back to the path
            if t%40==0 or g.evaluate("()=>!app.walk.goal"):
                # tap on the path ahead, where it can be seen
                q=g.evaluate("""u=>{const w=app.world,m=app.walk.me,h=v=>{const p=new app.T.Vector3(...v).project(app.cam);return [(p.x*.5+.5)*innerWidth,(.5-p.y*.5)*innerHeight,p.z]};for(const s of [.045,.035,.025,.015]){const [x,z]=w.along(u+s),[a,b,c]=h([x,app.walk.floor(x,z),z]);if(c<1&&a>100&&a<innerWidth-100&&b>90&&b<innerHeight-10)return [a,b]}return null}""",u)
                if q:g.mouse.click(*q)
                else:g.evaluate("u=>{const [a,b]=app.world.along(u+.02),m=app.walk.me;m.yaw=Math.atan2(a-m.x,b-m.z)}",u) # the child looks round with a finger
            go(5);t+=5;f=g.evaluate(BAD);f and err.append(f)
        print('once round in',t/20,'seconds of the game, way',round(way,2),'animals met on the way',sorted(met));(way<1) and err.append('did not get round')
    if how=='wander':
        random.seed(next((int(q) for q in z[1:] if q.isdigit()),1));met=set();far=0
        for k in range(110):
            if 'loud' in z:print(k,state(),g.evaluate("()=>[app.walk.me.x,app.walk.me.z,app.who?.id]"),flush=True)
            q=random.random()
            if state()=='focus':met.add(g.evaluate("()=>app.who.id"));random.random()<.5 and g.evaluate("()=>{app.learn('sfbx'[Math.random()*4|0])}");go(random.randint(5,60));g.click('#back');go(5)
            elif q<.6:g.mouse.click(random.randint(90,W-90),random.randint(90,Hh-5))
            elif q<.8:g.evaluate("([x,y])=>{app.walk.stick.x=x;app.walk.stick.y=y}",[random.uniform(-1,1),random.uniform(-1,.3)])
            else:g.evaluate("()=>{app.walk.stick.x=app.walk.stick.y=0}")
            for _ in range(4):go(5);f=g.evaluate(BAD);f and err.append(f)
        print('wandered 110 times, met',sorted(met),'families',g.evaluate("()=>Object.keys(app.world.animals)"))
    if how=='meet':
        for h in homes:
            g.evaluate("([u,y])=>0",[0,0]);g.evaluate("id=>{const w=app.world,h=w.homes.find(q=>q.id==id),m=app.walk.me,c=w.clearings.reduce((a,b)=>Math.hypot(a.x-h.at.x,a.z-h.at.z)<Math.hypot(b.x-h.at.x,b.z-h.at.z)?a:b),[x,z]=w.along(c.u-.03);app.walk.stop();m.x=x;m.z=z;m.yaw=Math.atan2(c.x-x,c.z-z)}",h)
            if not until(f"()=>!!app.world.animals['{h}']",300):continue
            go(10);g.evaluate(f"()=>app.walk.toAnimal(app.world.animals['{h}'])")
            if not until("()=>app.state=='focus'",200,10,5):continue
            go(60);g.evaluate("()=>app.draw()");g.screenshot(path=f'out/wild-{h}-{tag}-0.png');top=0
            for a in 'sbx':
                g.click(f'#acts [data-a={a}]')
                for i in range(110):
                    go(4);g.wait_for_timeout(200)
                    if (a,i) in(('b',26),('x',14),('x',24)):g.evaluate("()=>app.draw()");g.screenshot(path=f'out/wild-{h}-{tag}-{a}{i}.png');top=max(top,g.evaluate("()=>app.gl.info.render.triangles"))
                    if a in g.evaluate(f"()=>[...(app.done['{h}']||[])]"):break
            print(h,g.evaluate(f"()=>[...(app.done['{h}']||[])]"),'triangles',top,flush=True);go(40)
            if state()=='focus':g.click('#back');go(30)
    if how=='leave':
        L=[]
        for k in range(5):
            for i in range(k*3):g.evaluate(TO,[i*.21%1,0]);go(3)
            g.click('#back');until("()=>app.state=='map'&&!!app.world",2000,4,20);go(10);L.append(g.evaluate("()=>[app.gl.info.memory.textures,app.gl.info.memory.geometries]"));into()
        print('on the map before',tex,'after every visit [pictures, shapes]',L);any(q[0]!=L[0][0] for q in L) and err.append('pictures stay in memory')
    if how=='pics':
        for i,y in enumerate([-.3,-.5,.4,.2,-.4,-.4,-.3,-.4,.1]):
            g.evaluate(TO,[(i/9-.02)%1,y]);settle();go(30 if night else 8);g.evaluate("()=>app.draw()");g.screenshot(path=f'out/wild-place{i+1}-{tag}.png')
        from PIL import Image
        P=[Image.open(f'out/wild-place{i+1}-{tag}.png').convert('RGB') for i in range(9)];n=3 if W>Hh else 5;Q=Image.new('RGB',(W*n,Hh*-(-9//n)));[Q.paste(q,(W*(i%n),Hh*(i//n))) for i,q in enumerate(P)];Q.save(f'out/wild-places-{tag}.jpg',quality=86)
    print('wild',how,f'{W}x{Hh}','night' if night else '','ERRORS',sorted(set(err))[:12] or 'none');b.close()
