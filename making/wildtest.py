# The big jungle (island/wild.js), with real taps. Run from making/:
#   python3 wildtest.py measure [WIDTHxHEIGHT] [night] [half0|half1]    once round the path, eight ways to look at each spot: most triangles, draw calls, picture memory, families in memory
#   python3 wildtest.py walk [WIDTHxHEIGHT] [night]       taps its way round the whole path, only by tapping ahead: comes home, never in a wall, water or animal
#   python3 wildtest.py wander [WIDTHxHEIGHT] [seed]      taps and joystick at random, 110 times
#   python3 wildtest.py meet [WIDTHxHEIGHT] [night]       every family: walk to it, all four activities, pictures in out/
#   python3 wildtest.py leave                             goes in and out again and again, also while animals are still coming: nothing stays in memory
#   python3 wildtest.py tour [WIDTHxHEIGHT] [night]       opens .../?wild=1 and only ever taps the guide bird: every clearing, every friend, and home again. The bird must always be in the picture
#   python3 wildtest.py map [WIDTHxHEIGHT] [half0|half1]  every face on the picture map, and home from every clearing
#   python3 wildtest.py simple [WIDTHxHEIGHT] [night] [mash] [seed]   as it opens for a small child: one tap anywhere leads to the next friend, a tap on it meets it, and it ends at the tree house. mash: it taps all the time on the way
#   python3 wildtest.py grown [WIDTHxHEIGHT]              the button for grown-ups: a short tap does nothing, held it opens; map, night, sound, walking freely, and what is in view
# All other checks walk freely (jungle-free in localStorage).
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
    if how not in('simple','grown'):g.add_init_script("localStorage.setItem('jungle-free','1')")
    go=lambda n:g.evaluate(GO,n);state=lambda:g.evaluate("()=>app.state")
    def until(js,n,k=5,ms=10):
        for _ in range(n):
            if g.evaluate(js):return True
            go(k);g.wait_for_timeout(ms)
        err.append('waited in vain for '+js);return False
    def into():g.evaluate("()=>{app.travel('wild')}");until("()=>app.state=='walk'",4000);go(4)
    settle=lambda:until("()=>{const w=app.world,L=[...w.homes].sort((a,b)=>Math.hypot(a.at.x-app.walk.me.x,a.at.z-app.walk.me.z)-Math.hypot(b.at.x-app.walk.me.x,b.at.z-app.walk.me.z));return L.slice(0,4).every(h=>h.a)}",400)
    if how in('tour','map','simple','grown'): # by its own address, without the island
        g.goto(U+'island/index.html?wild=1&test=1');g.wait_for_function("document.title=='ready'");g.click('#start');until("()=>app.state=='walk'&&document.getElementById('gHome')&&!document.getElementById('gHome').hidden",4000,2,20);g.evaluate("()=>!app.isl") or err.append('the island was loaded')
    else:g.goto(U+'island/index.html?test=1');g.wait_for_function("document.title=='ready'");g.click('#start');until("()=>app.state=='map'",2000,4,30);go(20);tex=g.evaluate("()=>app.gl.info.memory.textures");into()
    homes=g.evaluate("()=>app.world.homes.map(h=>h.id)")
    if night:g.evaluate("()=>document.getElementById('moon').click()");go(80)
    # where the bird is on the screen, and whether it is well seen there
    BIRD="()=>{const n=app.nav;if(app.state!='walk'||n.busy||n.bird.show<.9)return null;const p=n.at.clone().project(app.cam),x=(p.x*.5+.5)*innerWidth,y=(.5-p.y*.5)*innerHeight;return [x,y,p.z<1&&x>15&&x<innerWidth-15&&y>70&&y<innerHeight-95&&app.walk.clear(app.walk.me.x,app.walk.me.z,n.at.x,n.at.z),app.walk.me.x,app.walk.me.z]}"
    WHERE="()=>{const m=app.walk.me,c=app.world.clearings.find(c=>Math.hypot(c.x-m.x,c.z-m.z)<c.r+.5);return c?c.id:''}"
    if how=='tour':
        L=[];lost=n=clicks=0;met=[];t=0;where=set()
        while t<6000:
            if state()=='focus':met.append(g.evaluate("()=>app.who.id"));go(10);g.click('#back');go(24);t+=34;continue
            q=g.evaluate(BIRD);n+=1;c=g.evaluate(WHERE);c and where.add(c)
            if q and not q[2]:lost+=1;L.append([round(v) for v in q])
            if q and g.evaluate("()=>!app.walk.goal&&!app.nav.gaze&&!app.nav.lead"):
                if len(where)==9 and c=='treehouse':break
                g.mouse.click(q[0],q[1]);clicks+=1
            go(5);t+=5;f=g.evaluate(BAD);f and err.append(f)
        seen=g.evaluate("()=>[...app.nav.met]");print('taps on the bird',clicks,'seconds of the game',t/20,'clearings',len(where),'met',met,'seen',len(seen),'round',g.evaluate("()=>app.nav.way.toFixed(2)"),'bird not well seen',lost,'of',n,L[:6]);len(where)==9 and len(seen)==9 or err.append('the tour is not whole')
    SEEN="()=>[...document.querySelectorAll('button,#stick,#info')].filter(b=>b.checkVisibility({visibilityProperty:true})&&b.getBoundingClientRect().width).map(b=>b.id||b.dataset.a||b.dataset.g||b.dataset.to)"
    CALM="()=>app.state=='walk'&&!app.walk.goal&&!app.nav.gaze&&!app.nav.lead&&!app.nav.busy"
    # where a friend stands in the picture, how large it is there (part of the height) and how far it is
    FRIEND="()=>{const n=app.nav.friend,w=app.world;if(!n)return null;const a=w.animals[n],b=a?.beast,v=new app.T.Vector3(),m=app.walk.me;let R=.8;if(b){v.copy(b.pos);v.y+=a.look[0]*b.scale;R=a.look[1]*b.scale}else if(n=='frog')v.copy(w.frog);else{const t=w.things.filter(t=>t.id==n).sort((a,b)=>b.r-a.r)[0];v.copy(t.at);R=t.r}const d=v.distanceTo(app.cam.position),p=v.clone().project(app.cam);return [n,(p.x*.5+.5)*innerWidth,(.5-p.y*.5)*innerHeight,p.z<1,+(R/d/Math.tan(app.cam.fov*Math.PI/360)).toFixed(2),+d.toFixed(1),b?app.walk.clear(m.x,m.z,b.x,b.z)||b.pos.y>m.y+1:true]}"
    if how=='simple':
        random.seed(next((int(q) for q in z[1:] if q.isdigit()),1));mash='mash' in z;want=['toucan','gorilla','tiger','frog','sloth','monkey','snake','parrot','shrooms',None];log=[];extra=0;sec=[];go(10)
        def app_free(x,y):q=g.evaluate(FRIEND);return not q or math.hypot(q[1]-x,q[2]-y)>q[4]*Hh/2*.95+30 # not beside the friend either: whether that is a tap on it depends on its shape
        v=g.evaluate(SEEN);v==['gBig','gHome'] or v==['gHome','gBig'] or err.append(f'in view: {v}')
        for i,name in enumerate(want):
            go(45);t0=g.evaluate("()=>app.nav.next[0]")
            # anywhere, but not on an animal (that one is met) and not on a button
            FREE="([x,y])=>{const v=new app.T.Vector3();if(document.elementFromPoint(x,y).id!='view')return false;for(const b of app.all){v.copy(b.pos);v.y+=b.scale*.9;const d=v.distanceTo(app.cam.position);v.project(app.cam);if(v.z<1&&Math.hypot((v.x*.5+.5)*innerWidth-x,(.5-v.y*.5)*innerHeight-y)<60+innerHeight*1.3*b.scale/d)return false}for(const t of app.world.things.filter(t=>t.id=='frog'||t.id=='shrooms')){v.copy(t.at);const d=v.distanceTo(app.cam.position);if(d>10)continue;v.project(app.cam);if(v.z<1&&Math.hypot((v.x*.5+.5)*innerWidth-x,(.5-v.y*.5)*innerHeight-y)<50+innerHeight*t.r/d)return false}return true}"
            for _ in range(300):
                x,y=random.randint(5,W-5),random.randint(5,Hh-5)
                if g.evaluate(FREE,[x,y]) and app_free(x,y):break
            else:err.append('no free spot before '+str(name))
            g.mouse.click(x,y);n=0;go(2)
            if g.evaluate(CALM):err.append(f'a tap at {x},{y} did nothing before {name}')
            while not g.evaluate(CALM) and n<900:
                if mash and n%8==0:
                    x,y=random.randint(5,W-5),random.randint(5,Hh-5)
                    if g.evaluate(FREE,[x,y]):g.mouse.click(x,y);extra+=1
                go(4);n+=4;f=g.evaluate(BAD);f and err.append(f);n%40==0 and g.wait_for_timeout(5)
            sec.append(n/20);q=g.evaluate(FRIEND);log.append(q and [q[0],q[4],q[5]])
            if state()!='walk' or (q and q[0])!=name:err.append(f'wanted {name}, got {state()} {q}');
            g.evaluate("()=>app.draw()");g.screenshot(path=f'out/simple-{i}-{tag}.png')
            if name is None:c=g.evaluate(WHERE);c=='treehouse' or err.append('it does not end at the tree house but at '+c);break
            if q and not(q[3] and 20<q[1]<W-20 and 60<q[2]<Hh-60 and q[6]):err.append(f'{name} is not well in the picture {q}')
            if i%2==(0 if mash else 1) or 'all' in z: # it meets this one, and comes back with the arrow
                go(5);q=g.evaluate(FRIEND)
                if not q:err.append("no friend at "+str(name));break
                g.mouse.click(q[1],q[2])
                if name in('frog','shrooms'):go(4);until(CALM,200);g.evaluate("()=>app.nav.friend")and err.append(name+' did not answer')
                elif until("()=>app.state=='focus'",200):
                    v=g.evaluate(SEEN);set(v)=={'back','s','f','b','x'} or err.append(f'in view with {name}: {v}');g.evaluate("()=>app.who.id")==name or err.append('met another one than '+name);go(30);g.click('#back');go(24)
        print('friends [who, size in the picture, steps away]',log,'seconds for each tap',sec,'round',g.evaluate("()=>app.nav.way.toFixed(2)"),'taps on the way',extra)
        go(60);g.mouse.click(W//2,Hh//2) # and it can go round again
        go(4);g.evaluate(CALM) and err.append('it does not begin again')
    if how=='grown':
        go(20);b_=g.locator('#gBig').bounding_box();cx,cy=b_['x']+b_['width']/2,b_['y']+b_['height']/2;pic=lambda n:(go(6),g.evaluate("()=>app.draw()"),g.screenshot(path=f'out/grown-{n}-{tag}.png'))
        def hold(ms):g.mouse.move(cx,cy);g.mouse.down();g.wait_for_timeout(ms);g.mouse.up();g.wait_for_timeout(60)
        there="()=>!!document.getElementById('gFor')"
        for _ in range(6):hold(150)
        hold(1200);pic('short');g.evaluate(there) and err.append('a short tap opened it');hold(2100);g.evaluate(there) or err.append('held, but it did not open');pic('open')
        g.click('[data-g=loud]');pic('sound');g.click('[data-g=loud]');g.click('[data-g=night]');g.evaluate("()=>app.world.night") or err.append('no night');g.click('[data-g=night]');g.click('[data-g=map]');g.wait_for_timeout(300);pic('map');g.evaluate("()=>!!document.getElementById('gPic')") or err.append('no map')
        g.click('#gMap');go(4);g.evaluate("()=>!!document.getElementById('gPic')") and err.append('the map does not close');v=g.evaluate(SEEN);set(v)=={'gBig','gHome'} or err.append(f'in view: {v}')
        hold(2100);g.click('[data-g=free]');pic('free');g.click('[data-g=shut]');pic('freely');v=g.evaluate(SEEN);set(v)=={'moon','loud','gBig','gHome','gMap','joy'} or err.append(f'in view, walking freely: {v}')
        g.click('#joy');go(5);g.evaluate("()=>{app.walk.stick.y=-1}");go(20);g.evaluate("()=>app.walk.me.v>1") or err.append('the joystick does nothing');g.evaluate("()=>{app.walk.stick.y=0}");go(20);pic('stick')
        g.reload();g.wait_for_function("document.title=='ready'");g.click('#start');until("()=>app.state=='walk'&&document.getElementById('gHome')&&!document.getElementById('gHome').hidden",4000,2,20);g.evaluate("()=>app.nav.plain") and err.append('walking freely is forgotten');hold(2100);g.click('[data-g=free]');g.mouse.click(4,4);go(4);v=g.evaluate(SEEN);set(v)=={'gBig','gHome'} or err.append(f'in view again: {v}')
    if how=='map':
        A=['tiger','home','snake','frog','sloth','toucan','monkey','shrooms','gorilla','parrot'];B=list(range(9));half=next((int(q[4:]) for q in z if q.startswith('half')),None)
        if half is not None:A=A[half::2];B=B[half::2]
        AT="id=>{const w=app.world,h=w.homes.find(h=>h.id==id),v=new app.T.Vector3(),b=h?.a?.beast;if(id=='home')v.set(w.house[0],w.H(...w.house)+3.3,w.house[1]);else if(b)v.copy(b.pos);else if(id=='frog')v.copy(w.frog);else return h?'not here':'ok';app.step(.01);v.project(app.cam);return v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1?'ok':'not in the picture '+v.x.toFixed(2)+','+v.y.toFixed(2)}"
        def arrive(name):
            for i in range(400):
                go(5);g.wait_for_timeout(10)
                if g.evaluate("()=>!app.nav.busy&&!app.walk.goal&&!app.nav.lead&&!app.nav.gaze"):break
            go(20);want={'home':'treehouse','tiger':'fall','snake':'pond','frog':'river','sloth':'giant','toucan':'treehouse','monkey':'vines','shrooms':'hollow','gorilla':'gorilla','parrot':'flowers'}[name];w=g.evaluate(WHERE);q=g.evaluate(AT,name)
            if w!=want or q!='ok':err.append(f'{name}: at {w}, {q}')
        for a in A:g.click('#gMap');g.wait_for_timeout(300);g.click(f'#gPic [data-to={a}]');g.wait_for_timeout(100);arrive(a)
        for i in B:g.evaluate(TO,[i/9,.7]);go(6);g.click('#gHome');g.wait_for_timeout(100);arrive('home')
        print('visited by the map',A,'and home from',B)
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
        print('on the map before',tex,'after every visit [pictures, shapes]',L);any(q[0]>L[1][0] for q in L) and err.append('pictures stay in memory')
    if how=='pics':
        for i,y in enumerate([-.3,-.5,.4,.2,-.4,-.4,-.3,-.4,.1]):
            g.evaluate(TO,[(i/9-.02)%1,y]);settle();go(30 if night else 8);g.evaluate("()=>app.draw()");g.screenshot(path=f'out/wild-place{i+1}-{tag}.png')
        from PIL import Image
        P=[Image.open(f'out/wild-place{i+1}-{tag}.png').convert('RGB') for i in range(9)];n=3 if W>Hh else 5;Q=Image.new('RGB',(W*n,Hh*-(-9//n)));[Q.paste(q,(W*(i%n),Hh*(i//n))) for i,q in enumerate(P)];Q.save(f'out/wild-places-{tag}.jpg',quality=86)
    print('wild',how,f'{W}x{Hh}','night' if night else '','ERRORS',sorted(set(err))[:12] or 'none');b.close()
