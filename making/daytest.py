# The running day of the town, without drawing: does anybody walk through a car, a wall or somebody else, does a car stand for long, does everybody do their round? Run from making/:
#   python3 daytest.py [minutes, 30] [hurry] [from 0-3]      hurry: the button with the sun and the moon is pressed at random      from: the part of the day it begins with
# The walls are read here again from the finished shapes, finer than the game does it: the check does not believe the map that the people use.
import sys,os,json,threading,functools,http.server,time
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__)));z=sys.argv[1:];hurry='hurry' in z;nums=[q for q in z if q.replace('.','').isdigit()];MIN=float(nums[0]) if nums else 30;START=int(z[z.index('from')+1]) if 'from' in z else 0;err=[]
if 'from' in z and nums and nums[0]==z[z.index('from')+1] and len(nums)==1:MIN=30
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*q):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='..'));threading.Thread(target=S.serve_forever,daemon=True).start()
WATCH="""async([start,hurry])=>{const K=await import('/island/town.js'),T=app.T,w=app.world,d=w.day,Q=.05,X0=-37,Z0=-23,NX=1480,NZ=800,wall=new Uint8Array(NX*NZ),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),m=new T.Matrix4(),e=new T.Vector3();for(let i=0;i<start;i++)d.next();
  // everything between knee and shoulder that stands still. Doors, swings, people and vehicles are looked at on their own
  const moving=new Set([...d.folk.map(p=>p.root),...Object.values(d.cars).filter(v=>!v.parked||v.kind=='firetruck').map(v=>v.root),w.line]);w.scene.updateMatrixWorld(true);
  const far=o=>{if(!o.geometry)return false;o.geometry.computeBoundingSphere();return o.geometry.boundingSphere.radius>45};
  const visit=o=>{if(moving.has(o)||o.userData.swings||o.isLight)return;const one=M=>{const p=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:p.count;for(let i=0;i<n;i+=3){[a,b,c].forEach((v,j)=>v.fromBufferAttribute(p,I?I.getX(i+j):i+j).applyMatrix4(M));if(Math.min(a.y,b.y,c.y)>1.7||Math.max(a.y,b.y,c.y)<.55)continue;if(Math.max(a.x,b.x,c.x)<X0||Math.min(a.x,b.x,c.x)>-X0||Math.max(a.z,b.z,c.z)<Z0||Math.min(a.z,b.z,c.z)>17)continue;const l=Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a)),k=Math.ceil(l/.04);for(let u=0;u<=k;u++)for(let v=0;v<=k-u;v++){e.copy(a).multiplyScalar(1-(u+v)/k).addScaledVector(b,u/k).addScaledVector(c,v/k);if(e.y<.55||e.y>1.7)continue;const i=Math.floor((e.x-X0)/Q),j=Math.floor((e.z-Z0)/Q);if(i>=0&&j>=0&&i<NX&&j<NZ)wall[j*NX+i]=1;}}};
    if(o.isMesh&&!far(o)&&o.material.visible!==false){if(o.isInstancedMesh){if(o.geometry.attributes.position.count>8)for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);one(m.premultiply(o.matrixWorld));}}else one(o.matrixWorld);}o.children.forEach(visit)};w.scene.children.forEach(visit);
  const clear=(x,z,R)=>{const i=Math.floor((x-X0)/Q),j=Math.floor((z-Z0)/Q),k=Math.ceil(R/Q);let best=R;for(let v=-k;v<=k;v++)for(let u=-k;u<=k;u++)if(wall[(j+v)*NX+i+u]){const q=Math.hypot((i+u+.5)*Q+X0-x,(j+v+.5)*Q+Z0-z);if(q<best)best=q;}return best};
  const L={n:0,wall:9,walls:{},pair:9,pairs:{},car:9,carHit:{},cars:9,carsHit:{},road:{},alone:{},boardMoving:0,wait:{},stand:{},drove:{},seen:{},maxMs:0,ms:[],parts:0,gate:0,far:0};window.L=L;const V=Object.values(d.cars),body=p=>(p.J.armL.x+.02)*p.scale;
  const box=c=>{const y=c.root.rotation.y,x=c.root.position.x,z=c.root.position.z;return{x,z,y,W:c.kind=='car'?.98:c.kind=='ambulance'?1.08:1.15,L:c.long/2}},gap=(B,x,z)=>{const dx=x-B.x,dz=z-B.z,c=Math.cos(B.y),s=Math.sin(B.y),u=Math.abs(dx*c-dz*s)-B.W,v=Math.abs(dx*s+dz*c)-B.L;return Math.hypot(Math.max(u,0),Math.max(v,0))+Math.min(0,Math.max(u,v))},pts=B=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>[B.x+Math.cos(B.y)*B.W*a+Math.sin(B.y)*B.L*b,B.z-Math.sin(B.y)*B.W*a+Math.cos(B.y)*B.L*b]),apart=(A,B)=>{let m=-9;for(const q of [A,B])for(const t of [q.y,q.y+Math.PI/2]){const ux=Math.sin(t),uz=Math.cos(t),f=r=>pts(r).map(p=>p[0]*ux+p[1]*uz),g=f(A),h=f(B);m=Math.max(m,Math.min(...g)-Math.max(...h),Math.min(...h)-Math.max(...g));}return m};
  const note=(o,k,v,txt)=>{if(!o[k]||v<o[k][0])o[k]=[+v.toFixed(2),txt(),(o[k]?.[2]||0)+1];else o[k][2]++},where=p=>`${p.name} ${p.x.toFixed(1)},${p.z.toFixed(1)} t${L.n/30|0}`;let cl=1e3,was=d.n;const st={},wt={},lastAt={};for(const p of d.folk){lastAt[p.name]=p.at;L.seen[p.name]=[];}
  window.GO=async n=>{const dt=1/30;for(let k=0;k<n;k++){cl+=dt;L.n++;if(hurry&&Math.random()<dt/28)d.next();const t0=performance.now();w.update(dt,cl);const ms=performance.now()-t0;L.maxMs=Math.max(L.maxMs,ms);L.ms[L.n/1800|0]=(L.ms[L.n/1800|0]||0)+ms;for(let i=0;i<4;i++)await 0;if(d.n!==was){L.parts+=d.n-was;was=d.n;}
    const F=d.folk.filter(p=>p.root.visible&&!p.ride),C=V.filter(v=>v.root.visible).map(v=>[v,box(v)]);
    for(const p of F){const r=body(p);if(p.at!==lastAt[p.name]){lastAt[p.name]=p.at;L.seen[p.name].push(p.at);}
      if(!p.bus&&!p.inDoor){const q=p.sitting?9:clear(p.x,p.z,.45)-r;if(q<L.wall)L.wall=q;if(q<-.03)note(L.walls,p.name,q,()=>where(p));}
      for(const [v,B] of C){if(p.bus===v){if(v.v>0||v.closed)L.boardMoving++;continue;}const q=gap(B,p.x,p.z)-r;if(q<L.car)L.car=q;if(q<0)note(L.carHit,p.name+'/'+v.name,q,()=>where(p));}
      if(!p.bus&&Math.abs(K.offRoad(p.x,p.z))<K.LOOP.half-.05){const ok=Math.abs(p.x)<2&&p.z>0&&w.traffic.cars==='stop'&&!V.some(v=>v.v>.05&&Math.abs(v.root.position.z-K.CROSS[1])<3&&Math.abs(v.root.position.x)-v.long/2<2);if(!ok)note(L.road,p.name,0,()=>where(p)+' '+w.traffic.cars);if((p.K.eye.at[1]<1.3)&&!p.parentHand)note(L.alone,p.name,0,()=>where(p));}
      if(p.m.out&&p.m.goal&&!p.parentHand){const mv=p.speed>.05;wt[p.name]=mv?0:(wt[p.name]||0)+dt;const W=p.m.atGate?'at the kerb':'';if(wt[p.name]>(L.wait[p.name+W]?.[0]||4))L.wait[p.name+W]=[+wt[p.name].toFixed(1),where(p)+'->'+p.m.goal.x.toFixed(1)+','+p.m.goal.z.toFixed(1)];}else wt[p.name]=0;}
    for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){const p=F[i],q=F[j];if(p.parentHand===q||q.parentHand===p||p.joining===q||q.joining===p||p.bus&&p.bus===q.bus)continue;const g=Math.hypot(p.x-q.x,p.z-q.z)-body(p)-body(q);if(g<L.pair)L.pair=g;if(g<0)note(L.pairs,p.name+'/'+q.name,g,()=>where(p)+' '+where(q));}
    for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){if(Math.hypot(C[i][1].x-C[j][1].x,C[i][1].z-C[j][1].z)>8)continue;const g=apart(C[i][1],C[j][1]);if(g<L.cars)L.cars=g;if(g<.05)note(L.carsHit,C[i][0].name+'/'+C[j][0].name,g,()=>`${C[i][1].x.toFixed(1)},${C[i][1].z.toFixed(1)} ${C[j][1].x.toFixed(1)},${C[j][1].z.toFixed(1)} t${L.n/30|0}`);}
    for(const v of V){if(v.parked||v.away)continue;const D=L.drove[v.name]||=[0,0,0];D[0]+=v.v*dt;D[1]+=dt;const stop=v.v<.05&&v.closed;if(v.v<.05&&!v.closed)D[2]+=dt;st[v.name]=stop?(st[v.name]||0)+dt:0;if(st[v.name]>(L.stand[v.name]?.[0]||0))L.stand[v.name]=[+st[v.name].toFixed(1),`s${v.s.toFixed(0)} t${L.n/30|0} ${w.traffic.cars}`];}
  }};return wall.reduce((a,b)=>a+b,0)}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required','--js-flags=--expose-gc']);g=b.new_page(viewport={'width':390,'height':844})
    g.on('pageerror',lambda e:err.append(str(e)[:400]));g.on('console',lambda m:err.append(m.text[:400]) if m.type=='error' else 0);js=g.evaluate
    g.goto(f'http://127.0.0.1:{S.server_address[1]}/island/index.html?test=1');g.wait_for_function("document.title=='ready'");g.click('#start')
    def until(q,n=400):
        for _ in range(n):
            if js(q):return
            js("()=>{if(app.world)for(let i=0;i<4&&app.world;i++)app.step(.05)}");g.wait_for_timeout(15)
        sys.exit('waited in vain for '+q+' '+str(err[:3]))
    until("app.state=='map'");js("()=>{app.travel('town')}");until("app.state=='world'&&app.world.scene");print('squares with a wall',js(WATCH,[START,hurry]));t=time.time();mem=lambda:js("()=>{gc();return [Math.round(performance.memory.usedJSHeapSize/1048576),app.gl.info.memory.geometries,app.gl.info.memory.textures,app.world.scene.children.length]}");m0=mem()
    for i in range(int(MIN*4)):
        js("async()=>{await GO(450)}")
        if err:break
    L=js("L");print(f"{L['n']/1800:.1f} simulated minutes in {time.time()-t:.0f} s, {L['parts']} parts of the day",'| hurried' if hurry else '')
    print('nearest to a wall',round(L['wall'],2),'| to somebody else',round(L['pair'],2),'| person to car',round(L['car'],2),'| car to car',round(L['cars'],2),'(steps between the bodies, below 0: touched)')
    for k,t_ in (('walls','THROUGH A WALL'),('pairs','THROUGH SOMEBODY'),('carHit','THROUGH A CAR'),('carsHit','CARS TOUCH'),('road','ON THE ROAD, NOT ALLOWED'),('alone','CHILD ALONE ON THE ROAD')):print(t_+':',json.dumps(L[k]) if L[k] else 'never')
    print('a bus moved or was shut while somebody got in or out:',L['boardMoving'],'moments')
    print('cars: speed over all, seconds at a stop with open doors, longest stand:',{k:[round(v[0]/v[1],2),round(v[2]),*L['stand'].get(k,[0])] for k,v in L['drove'].items()})
    print('longest wait of somebody who wants to walk on:',json.dumps(L['wait']) if L['wait'] else 'under 4 s')
    print('rounds:',{k:' '.join(v) if MIN<9 else {q:v.count(q) for q in dict.fromkeys(v)} for k,v in L['seen'].items()})
    ms=[round(v/1800,2) for v in L['ms'] if v];print('time for one moment, ms, minute by minute:',ms,'longest',round(L['maxMs'],1));print('memory MB, shapes, pictures, things in the town: before',m0,'after',mem());print('ERRORS',err or 'none');b.close()
