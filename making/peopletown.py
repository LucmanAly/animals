# Thirteen people walk about in the town, at phone size: triangles, picture memory, what is loaded, and whether it is all given back. Run from making/:
#   python3 peopletown.py [390x844] [night]      pictures: out/town-people-*.jpg
import sys,os,io,threading,functools,http.server
from playwright.sync_api import sync_playwright
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)));z=sys.argv[1:];W,Hh=map(int,next((q for q in z if 'x' in q),'390x844').split('x'));night='night' in z;tag=f"{W}{'-night' if night else ''}";err=[];got={}
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*q):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='..'));threading.Thread(target=S.serve_forever,daemon=True).start()
PUT="""async()=>{const M=await import('/island/people.js'),K=await import('/island/town.js'),J=M.JOBS,c=app.world,L=[['man',{}],['woman',{}],['girl',{skin:3}],['boy',{skin:2}],['baby',{}],['grandfather',{skin:4}],['grandmother',{}],['man',{job:'shopkeeper'}],['woman',{job:'teacher'}],['woman',{job:'doctor',...M.FACES.woman2,face:'woman2'}],['woman',{job:'nurse',face:'scarf'}],['man',{job:'firefighter',face:'man2'}],['man',{job:'driver',skin:2}]];
  const t0=performance.now(),A=await Promise.all(L.map(([k,o])=>M.Person.make(k,o)));window.took=performance.now()-t0;window.M=M;window.folk=A;const d=K.LOOP.half+K.LOOP.walk*.5,floor=(x,z)=>K.H(x,z)+(Math.abs(K.offRoad(x,z))>K.LOOP.half?K.KERB:0);
  A.forEach((p,i)=>{const s=-7+i*1.15,[x,z,a]=K.lane(s,i%2?d+.35:d-.35);p.H=floor;p.place(x,z,a);p.s=s;p.d=i%2?d+.35:d-.35;p.root.userData.keep=0;c.scene.add(p.root);});const [m,w,g,b,baby]=A;m.lead(baby,1);w.lead(g,-1);A[5].wave(60);A[9].wave(60);
  window.GO=(n)=>{for(let k=0;k<n;k++){app.step(1/30);window.cl=(window.cl||0)+1/30;A.forEach((p,i)=>{if(!p.parentHand&&i!==5&&i!==9&&i!==11){p.s+=.8/30;if(!p.to||k%30===0){const [x,z]=K.lane(p.s+1.6,p.d);p.go(x,z,.75);}}p.update(1/30,window.cl);});}};GO(90);return A.length;}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required']);g=b.new_page(viewport={'width':W,'height':Hh},device_scale_factor=2)
    g.on('pageerror',lambda e:err.append(str(e)[:300]));g.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' else 0);g.on('response',lambda r:got.update({r.url.split('/',3)[3]:int(r.headers.get('content-length',0))}))
    g.goto(f'http://127.0.0.1:{S.server_address[1]}/island/index.html?test=1');g.wait_for_function("document.title=='ready'");g.click('#start')
    def until(js,n=400):
        for _ in range(n):
            if g.evaluate(js):return
            g.evaluate("()=>{if(app.world)for(let i=0;i<4&&app.world;i++)app.step(.05)}");g.wait_for_timeout(15)
        sys.exit('waited in vain for '+js+' '+str(err[:3]))
    until("app.state=='map'");tex0=g.evaluate("app.gl.info.memory.textures");g.evaluate("()=>{app.travel('town')}");until("app.state=='world'&&app.world.scene");before=dict(got)
    if night:g.evaluate("()=>document.getElementById('moon').onclick()");[g.evaluate("()=>{for(let i=0;i<30;i++)app.step(.05)}") for _ in range(5)]
    g.evaluate("()=>app.draw()");town=g.evaluate("[app.gl.info.render.triangles,app.gl.info.memory.textures]")
    print('people',g.evaluate(PUT),'made in',round(g.evaluate("took")),'ms on this computer');most=0;up=W<Hh
    for name,at,off,fov in(('all',[0,1.2,12.6],[0,7,17 if up else 12],50 if up else 40),('near',[-3.4 if up else -1.5,1.15,12.6],[.6,.9,6.6 if up else 6.2],42),('close',[-5.8,1.65,12.9],[1.0,.35,3.6],36)):
        g.evaluate("([n,at,off,fov])=>{GO(25);const c=app.cam;app.gl.info;c.clearViewOffset();c.fov=fov;if(n!='all'){const q=folk[n=='near'?3:9];at=[q.x+(n=='near'?.3:0),at[1],q.z];}c.position.set(at[0]+off[0],at[1]+off[1],at[2]+off[2]);c.lookAt(...at);c.updateProjectionMatrix();app.draw();}",[name,at,off,fov])
        most=max(most,g.evaluate("app.gl.info.render.triangles"));im=Image.open(io.BytesIO(g.locator('canvas').first.screenshot(type='jpeg',quality=92)));im.save(f'out/town-people-{tag}-{name}.jpg',quality=92)
    mem=g.evaluate("()=>{const S=new Set();app.world.scene.traverse(o=>{for(const m of [].concat(o.material||[]))for(const k in m)if(m[k]?.isTexture)S.add(m[k])});let n=0;for(const t of S){const i=t.image;n+=(i?.width||0)*(i?.height||0)*4*1.333}return [S.size,n/1048576]}")
    print('town alone',town,'| with people: most triangles',most,'| pictures',mem[0],'textures,',round(mem[1],1),'MB | loaded for them',round(sum(v for k,v in got.items() if k not in before)/1048576,2),'MB, everything from the start',round(sum(got.values())/1048576,2),'MB')
    g.evaluate("async()=>{for(const f of folk)f.dispose();await M.forgetPeople();app.travel('ice')}");until("app.state=='world'&&app.world.animals&&Object.keys(app.world.animals).length>3",900);g.evaluate("()=>app.map()");until("app.state=='map'",900);g.evaluate("()=>app.draw()");print('textures on the map before',tex0,'after',g.evaluate("app.gl.info.memory.textures"),'| ERRORS',err or 'none');b.close()
