# All vehicles drive in the town: each goes round the whole loop and stops at the crossing. Run from making/:
#   python3 cartown.py [390x844|844x390] [night] [people]  [fast]     numbers, and pictures: out/town-cars-*.jpg     people: everybody has a driver
import sys,os,io,json,threading,functools,http.server
from playwright.sync_api import sync_playwright
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)));z=sys.argv[1:];W,Hh=map(int,next((q for q in z if 'x' in q),'390x844').split('x'));night='night' in z;people='people' in z;tag=f"{W}{'-night' if night else ''}";err=[]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*q):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='..'));threading.Thread(target=S.serve_forever,daemon=True).start()
PUT="""async(people)=>{const C=await import('/island/cars.js'),K=await import('/island/town.js'),P=await import('/island/people.js'),w=app.world;Object.assign(window,{C,K,P});const A=[['car',1,{paint:C.PAINTS.red}],['bus',1],['ambulance',1],['firetruck',1],['schoolbus',1],['car',-1,{paint:C.PAINTS.blue}],['car',-1,{paint:C.PAINTS.green}]].map(([k,d,o])=>{const c=C.Car.make(k,o);w.scene.add(c.root);return [c,d]});
  let s=[50,-9];for(const [c,d] of A){const i=d>0?0:1;c.place(s[i],d);s[i]-=d*(i?30:10);c.driven=0;c.stood=0;c.name=c.kind+(c.kind=='car'?' '+['red','blue','green'][A.findIndex(q=>q[0]==c)?A.findIndex(q=>q[0]==c)-4:0]:'');}window.cars=A.map(q=>q[0]);window.T_=new C.Traffic(w).add(...cars);window.cl=0;window.folk=[];
  if(people){const J=[['woman',{}],['man',{job:'driver'}],['woman',{job:'nurse'}],['woman',{job:'firefighter',face:'woman2'}],['woman',{job:'driver',face:'scarf'}],['grandfather',{}],['man',{face:'man2'}]];for(let i=0;i<7;i++){const p=await P.Person.make(...J[i]);cars[i].board(p,'driver');folk.push(p);}}
  // corners of a body on the ground, for bodies that touch
  const box=c=>{const y=c.root.rotation.y,x=c.root.position.x,z=c.root.position.z,W=(c.kind=='car'?.98:c.kind=='ambulance'?1.08:1.15),L=c.long/2;return{x,z,y,W,L,p:[[W,L],[-W,L],[-W,-L],[W,-L]].map(([a,b])=>[x+Math.cos(y)*a+Math.sin(y)*b,z-Math.sin(y)*a+Math.cos(y)*b])}};
  const apart=(a,b)=>{let m=-9;for(const q of [a,b])for(const t of [q.y,q.y+Math.PI/2]){const ux=Math.sin(t),uz=Math.cos(t),f=r=>r.p.map(p=>p[0]*ux+p[1]*uz),A=f(a),B=f(b);m=Math.max(m,Math.min(...A)-Math.max(...B),Math.min(...B)-Math.max(...A));}return m;};
  window.M={near:9,slip:0,out:0,on:0,jump:0,times:0,ran:0};window.GO=(sec,look=true)=>{const dt=1/30;for(let k=0;k<sec*30;k++){cl+=dt;const was=cars.map(c=>[c.root.position.x,c.root.position.z,c.root.rotation.y,c.v,c.s,c.spin]);look?w.update(dt,cl):app.step(dt);T_.update(dt,cl);if(!look)continue;
    const B=cars.map(box);for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++)M.near=Math.min(M.near,apart(B[i],B[j]));
    cars.forEach((c,i)=>{const [x,z,y,v,s,sp]=was[i],at=(X,Z,Y,q)=>[X+Math.sin(Y)*q,Z+Math.cos(Y)*q],Y=c.root.rotation.y;for(const [q,turn] of [[c.S.zr,c.steer2],[c.S.zf,c.steer]]){const a=at(x,z,y,q),b=at(c.root.position.x,c.root.position.z,Y,q),dx=b[0]-a[0],dz=b[1]-a[1],h=Y+turn;M.slip=Math.max(M.slip,Math.abs(dx*Math.cos(h)-dz*Math.sin(h))/dt);if(q===c.S.zf)M.out=Math.max(M.out,Math.abs(Math.hypot(dx,dz)-(c.spin-sp)*c.R)/dt);}
      {const j=Math.abs(c.v-v)/dt;if(j>M.jump){M.jump=j;M.why=[c.name,v.toFixed(2),c.v.toFixed(2),w.traffic.cars,(c.dir*(((c.s+K.loopLength/2)%K.loopLength)-K.loopLength/2)+c.long/2-c.S.zf).toFixed(2),cl.toFixed(1)].join(' ');}}let d=c.dir*(c.s-s);if(d<-K.loopLength/2)d+=K.loopLength;c.driven+=d;const nose=c.dir*(((c.s+K.loopLength/2)%K.loopLength)-K.loopLength/2)+c.long/2-c.S.zf;
      if(c.v===0&&Math.abs(nose+C.LINE)<.6){if(!c.st){c.st=1;c.stood++;c.stopAtLine=nose+3.1+.17;}}else c.st=0;const off=Math.max(...B[i].p.map(p=>K.offRoad(...p)));M.on=Math.max(M.on,off-K.LOOP.half);const inn=Math.min(...B[i].p.map(p=>K.offRoad(...p)));M.on=Math.max(M.on,-inn-K.LOOP.half);
      const before=c.nose??-99;if(before<-3.1&&nose>=-3.1&&before>-20){M.times++;if(w.traffic.cars==='stop')M.ran++;}c.nose=nose;});}};GO(.5,false);return cars.length}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required']);g=b.new_page(viewport={'width':W,'height':Hh},device_scale_factor=2)
    g.on('pageerror',lambda e:err.append(str(e)[:400]));g.on('console',lambda m:err.append(m.text[:400]) if m.type=='error' else 0);js=g.evaluate
    g.goto(f'http://127.0.0.1:{S.server_address[1]}/island/index.html?test=1');g.wait_for_function("document.title=='ready'");g.click('#start')
    def until(q,n=400):
        for _ in range(n):
            if js(q):return
            js("()=>{if(app.world)for(let i=0;i<4&&app.world;i++)app.step(.05)}");g.wait_for_timeout(15)
        sys.exit('waited in vain for '+q+' '+str(err[:3]))
    until("app.state=='map'");tex0=js("app.gl.info.memory.textures");js("()=>{app.travel('town')}");until("app.state=='world'&&app.world.scene");geo0=js("app.gl.info.memory.geometries")
    if night:js("()=>document.getElementById('moon').onclick()");[js("()=>{for(let i=0;i<30;i++)app.step(.05)}") for _ in range(5)]
    js("()=>app.draw()");town=js("app.gl.info.render.triangles");js(PUT,people);most=0
    def pic(name):
        global most
        js("()=>app.draw()");most=max(most,js("app.gl.info.render.triangles"));Image.open(io.BytesIO(g.locator('canvas').first.screenshot(type='jpeg',quality=92))).save(f'out/town-cars-{tag}-{name}.jpg',quality=92)
    pic('above')
    for name,k,at,off,fov in(('street','bus',[0,1.4,0],[7.5,2.4,8.5],52),('close','car',[0,.9,0],[4.2,1.5,4.4],40),('back','schoolbus',[0,1.4,0],[-6.5,2.2,-9.5],46),('fire','firetruck',[0,1.4,0],[6.5,1.9,7.5],48),('help','ambulance',[0,1.4,0],[5.5,1.9,6.8],46)):
        if name=='fire':js("()=>{for(const c of cars)c.flash=true;GO(1.4,false)}")
        js("([k,at,off,fov])=>{const v=cars.find(c=>c.kind==k),c=app.cam,q=v.root.position,y=v.root.rotation.y,f=(a)=>[q.x+Math.cos(y)*a[0]+Math.sin(y)*a[2],a[1],q.z-Math.sin(y)*a[0]+Math.cos(y)*a[2]];c.clearViewOffset();c.fov=fov*(innerWidth<innerHeight?1.25:.9);c.position.set(...f(off));c.lookAt(...f(at));c.updateProjectionMatrix();}",[k,at,off,fov]);pic(name)
    js("()=>{for(const c of cars)c.flash=false}");print('town alone',town,'| most triangles with all vehicles',most,'| vehicles drawn once',js("()=>{let n=0;for(const c of cars)c.root.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh)n+=o.geometry.index.count/3});return n}"),'| textures',js("app.gl.info.memory.textures"))
    # drive until everybody has been round twice
    for i in range(80):
        js("()=>GO(5)")
        if js("cars.every(c=>c.driven>K.loopLength*2)"):break
    print('simulated seconds',(i+1)*5);print(json.dumps(js("cars.map(c=>({who:c.name,rounds:+(c.driven/K.loopLength).toFixed(2),stops:c.stood,from_line:c.stopAtLine===undefined?null:+c.stopAtLine.toFixed(2)}))")))
    m=js("M");print('nearest two bodies',round(m['near'],2),'| sideways slip of a wheel',round(m['slip'],3),'per second | wheel turns against way',round(m['out'],4),'| outside the road',round(m['on'],2),'| hardest braking',round(m['jump'],2),m['why'],'| crossed the line',m['times'],'times, at red',m['ran'])
    # each in turn is the first at the line when the light turns red
    print('first at a red light, front of the car before the line:',js("""async()=>{const w=app.world,out={};for(const c of cars){w.traffic.hold='go';let n=0;while(n++<4000&&!(c.nose<-9&&c.nose>-12))GO(1/30);w.traffic.hold='stop';GO(9);out[c.name]=[+(-3.1-.17-c.nose).toFixed(2),c.v===0?'stands':'MOVES'].join(' ');w.traffic.hold='go';GO(2);out[c.name]+=c.v>1?', drives on':', STAYS';}w.traffic.hold=null;return JSON.stringify(out)}"""))
    # a long red: everybody waits behind the line
    js("()=>{app.world.traffic.hold='stop';GO(45)}");print('at a long red all stand:',js("cars.every(c=>c.v===0)"),'| nobody on the crossing:',js("cars.every(c=>Math.abs(c.root.position.z-K.CROSS[1])>4||Math.abs(c.root.position.x)-c.long/2>1.8)"));js("()=>{app.world.traffic.hold=null;GO(20)}");print('drives on:',js("cars.some(c=>c.v>1)"))
    # the bus stops, opens and drives on
    print('bus at its stop:',js("""async()=>{const v=cars.find(c=>c.kind=='bus');let ok=0;v.stopAt(((K.BUS.x+K.loopLength)%K.loopLength)).then(()=>{ok=1});for(let i=0;i<150&&!ok;i++){GO(1);await 0;}const at=+v.root.position.x.toFixed(2);let o=0;v.open('front').then(()=>o=1);GO(2);await 0;v.go();GO(2);const still=v.v===0;v.shut('front');GO(3);await 0;return JSON.stringify({stopped:!!ok,x:at,wanted:K.BUS.x,opened:!!o,waitsWithOpenDoor:still,drivesOn:v.v>0})}"""))
    js("()=>{for(const f of folk)f.dispose();for(const c of cars){c.root.removeFromParent();c.dispose();}C.forgetCars();if(folk.length)return P.forgetPeople()}");js("()=>app.draw()");n1=js("app.gl.info.memory.geometries");js(PUT,False);js("()=>{app.draw();for(const c of cars){c.root.removeFromParent();c.dispose();}C.forgetCars();app.draw()}");print('shapes in memory after the vehicles went, and after they came and went again',n1,js("app.gl.info.memory.geometries"))
    if 'fast' in z:print('ERRORS',err or 'none');b.close();sys.exit()
    js("()=>{app.travel('ice')}");until("app.state=='world'&&app.world.animals&&Object.keys(app.world.animals).length>3",900);js("()=>{app.map()}");until("app.state=='map'",900);js("()=>app.draw()");print('textures on the map before',tex0,'after',js("app.gl.info.memory.textures"),'| ERRORS',err or 'none');b.close()
