# Checks the town's people by themselves, without a place. Run from making/:
#   python3 peopletest.py measure [man,girl,doctor]     feet that slide, feet in the ground, hands apart, cloth that tears, hands on a box, triangles
#   python3 peopletest.py mouths|line|moves|hold|sit [who] [size]     pictures: out/people-*.jpg
# a skirt, an apron and a long coat are laid over the thighs of somebody who sits, so sitting has a wider limit for stretched cloth: look at "sit"
# who: names out of PEOPLE (family) and JOBS (work) in island/people.js. Left out: everybody
import sys,os,io,json,base64,threading,functools,http.server,shutil
from playwright.sync_api import sync_playwright
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FAM=['man','woman','boy','girl','baby','grandfather','grandmother']
JOB={'shopkeeper':('man',{}),'teacher':('woman',{'skin':1,'hair':'dark'}),'doctor':('woman',{'face':'woman2'}),'nurse':('woman',{'face':'scarf'}),'firefighter':('man',{'face':'man2'}),'driver':('woman',{'skin':0,'hair':'red'})}
z=sys.argv[1:];cmd=z[0] if z else 'measure';size=int(next((q for q in z[1:] if q.isdigit()),260));who=next((q for q in z[1:] if not q.isdigit()),','.join(FAM+list(JOB))).split(',')
one=lambda n:{'kind':JOB[n][0],'o':{'job':n,**JOB[n][1]}} if n in JOB else {'kind':n,'o':{}}
LOW=('boy','girl','baby')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*q):pass
MEASURE="""async i=>{ // one walk with turns, stops, a wave and a box: the real points of the shoes are followed in the world
  const q=all[i],m=q.meshes[0],g=m.geometry,P=g.attributes.position,N=P.count,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,B=m.skeleton.bones,inv=m.skeleton.boneInverses[0].elements[0],v=new T.Vector3(),out={};
  const main=n=>{let b=0,w=0;for(let j=0;j<4;j++)if(sw.getComponent(n,j)>w){w=sw.getComponent(n,j);b=si.getComponent(n,j);}return B[b].name;},R=[];for(let n=0;n<N;n++)R.push([P.getX(n)*inv,P.getY(n)*inv,P.getZ(n)*inv]);
  const sole={};for(const s of 'LR'){const J=q.J['foot'+s],F=[];for(let n=0;n<N;n++)if(main(n)==='foot'+s&&R[n][1]<.02)F.push(n);const near=z=>F.slice().sort((a,b)=>Math.hypot(R[a][0]-J.x,R[a][2]-J.z-z)-Math.hypot(R[b][0]-J.x,R[b][2]-J.z-z))[0];sole[s]={ball:near(q.sole.toe),heel:near(-q.sole.heel),all:F};}
  // edges long enough to see, for tearing
  const ix=g.index.array,E=[];for(let k=0;k<ix.length;k+=3)for(const [a,b] of [[0,1],[1,2],[2,0]]){const p=ix[k+a],r=ix[k+b];if(p<r){const d=Math.hypot(R[p][0]-R[r][0],R[p][1]-R[r][1],R[p][2]-R[r][2]);if(d>.004)E.push([p,r,d]);}}
  const at=n=>{m.getVertexPosition(n,v);return v.applyMatrix4(m.matrixWorld).clone();};let clock=0,slide=0,under=0,lift=0,start={},dt=1/60;const slides=[];
  const step=n=>{for(let k=0;k<n;k++){clock+=dt;for(const o of all)o.update(dt,clock);q.root.updateMatrixWorld(true);m.skeleton.update();for(const f of q.feet){const S=sole[f.n],flat=f.u>=1&&(!q.seat);const mode=!flat?null:f.pitch<-.004?'heel':'ball',key=f.n,p=mode&&at(S[mode]);if(!mode||!start[key]||start[key].mode!==mode){if(start[key])slides.push(start[key].max);start[key]=mode?{mode,p,max:0}:null;}else{const d=Math.hypot(p.x-start[key].p.x,p.z-start[key].p.z);start[key].max=Math.max(start[key].max,d);}if(mode&&k%4===0){let lo=9;for(const n of S.all)lo=Math.min(lo,at(n).y);under=Math.min(under,lo);lift=Math.max(lift,lo);}}}};
  const tear=()=>{const W=new Float32Array(N*3);for(let n=0;n<N;n++){const a=at(n);W.set([a.x,a.y,a.z],n*3);}let most=0,many=0;for(const [a,b,d] of E){const l=Math.hypot(W[a*3]-W[b*3],W[a*3+1]-W[b*3+1],W[a*3+2]-W[b*3+2])/q.scale;if(l>.03&&l/d>3){many++;most=Math.max(most,l);}}return[many,+most.toFixed(3)];};
  q.place(0,0,0);step(30);out.tearStand=tear();const go=(x,z,sp)=>q.go(x,z,sp);go(0,4);step(90);out.tearWalk=tear();step(150);go(3,4);step(200);go(2,1,.6);step(240);go(2,1.3,1.4);step(150);q.stopGo?.();step(60);
  out.slide=+(Math.max(...slides)*100).toFixed(2);out.steps=slides.length;out.under=+(under*100).toFixed(2);out.over=+(lift*100).toFixed(2);
  q.wave(3);step(70);out.tearWave=tear();step(130);const w=.30*q.J.armL.x/.19;const box=new T.Mesh(new T.BoxGeometry(w,.2,.2));q.carry(box,w);step(90);out.tearCarry=tear();
  {const a=q.b.fingL.getWorldPosition(new T.Vector3()),b=q.b.fingR.getWorldPosition(new T.Vector3());out.box=+((a.distanceTo(b)/q.scale-w)*100).toFixed(1);}q.carry(null);
  const kid=q.J.hips.y<.8,h=kid?.34:.5;q.place(q.x,q.z,0);q.sit({x:q.x,y:h,z:q.z-.3*q.scale,yaw:0});step(1);await 0;await 0;for(let k=0;k<30;k++){step(8);await new Promise(f=>setTimeout(f,0));}out.sits=+q.q.sit.toFixed(2);out.tearSit=tear();out.hips=+(q.b.hips.getWorldPosition(new T.Vector3()).y-h).toFixed(2);
  out.tri=(m.geometry.index.count+q.meshes[1].geometry.index.count)/3;return out;}"""
HOLD="""async()=>{const [q,c]=all,f=(o,n)=>o.b[n].getWorldPosition(new T.Vector3());let far=0;q.lead(c,1);await run(2);const see=()=>{q.root.updateMatrixWorld(true);c.root.updateMatrixWorld(true);far=Math.max(far,f(q,'fingL').distanceTo(f(c,'fingR')));};see();const L=[[0,4],[2,5],[3,2]];for(const [x,z] of L){q.go(x,z,.8);await run(3,1/30,see);}q.stopGo?.();await run(1,1/30,see);return +(far*100).toFixed(1);}"""
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='..'));threading.Thread(target=S.serve_forever,daemon=True).start();err=[];os.makedirs('out',exist_ok=True);page=f'_people{os.getpid()}.html';shutil.copy('src/_people.html','../'+page)
try:
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']);g=b.new_page();g.on('pageerror',lambda e:err.append(str(e)[:300]));g.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' else 0)
        g.goto(f'http://127.0.0.1:{S.server_address[1]}/{page}');g.wait_for_function("document.title=='ready'");js=g.evaluate
        def shot(w,h,at,yaw,pitch,D):return Image.open(io.BytesIO(base64.b64decode(js("a=>shot(...a)",[w,h,at,yaw,pitch,D]).split(',')[1])))
        def sheet(R,name):
            w,h=R[0][0].size;o=Image.new('RGB',(w*len(R[0]),h*len(R)))
            for y,r in enumerate(R):
                for x,m in enumerate(r):o.paste(m,(x*w,y*h))
            o.save(f'out/people-{name}.jpg',quality=90);print(f'out/people-{name}.jpg, one row each:',', '.join(who) if name!='hold' else '')
        cast=lambda gap:js("q=>cast(q)",[{**one(n),'x':i*gap} for i,n in enumerate(who)])
        if cmd=='measure':
            bad=0;print('slide, under and over the ground: 1 = a hundredth of a unit (a man is 2.2 units tall). tears: [stretched edges, longest]')
            for n in who:
                js("q=>cast(q)",[one(n)]);r=js(MEASURE,0);ok=r['slide']<1.5 and r['under']>-1.5 and all(r[k][0]<(220 if k=='tearSit' else 40) and r[k][1]<(.2 if k=='tearSit' else .15) for k in r if k.startswith('tear')) and r['sits']>.98;bad+=not ok;print('ok ' if ok else 'BAD',n,json.dumps(r).replace('"',''),flush=True)
            if len(who)>3:
                for a,c in(('woman','girl'),('man','boy'),('man','baby'),('grandmother','baby'),('grandfather','girl')):
                    js("q=>cast(q)",[{'kind':a},{'kind':c,'x':.5}]);d=js(HOLD);bad+=d>9;print('ok ' if d<=9 else 'BAD','hand in hand',a,c,'middles of the two hands at most',d,'apart',flush=True)
            print('ERRORS',err or 'none','| not good:',bad)
        elif cmd=='mouths':
            cast(2);js("()=>run(1)");hh=js("()=>all.map(q=>(q.J.head.y+.10)*q.scale)");R=[[] for _ in who]
            for j,yw in((0,0),(0,.75),(0,1.57),(.5,0),(.5,.75),(1,0),(1,.75),(1,1.57)):
                js("j=>{for(const q of all){q.p.jaw=j;}return run(.6)}",j);js("()=>{for(const q of all)for(const o of all);return 0}")
                for i in range(len(who)):js("i=>all.forEach((q,k)=>q.root.visible=k===i)",i);R[i].append(shot(size,size,[i*2,hh[i],0],yw,.03,1.75))
            sheet(R,'mouths')
        elif cmd=='line':
            cast(1.0);js("()=>run(1)");n=len(who)
            for k,yw in(('front',0),('side',1.57),('back',3.14)):
                R=[]
                if yw in(0,3.14):R=[[shot(size*n//2,size*3//2,[(n-1)*.5,1.02,0],yw,.05,7+n*.62)]]
                else:
                    js("()=>all.forEach((q,i)=>q.place(q.x,0,1.57))");js("()=>run(.5)");R=[[shot(size*n//2,size*3//2,[(n-1)*.5,1.02,0],0,.05,7+n*.62)]]
                sheet(R,'line-'+k)
                if yw==1.57:js("()=>all.forEach((q,i)=>q.place(q.x,0,0))");js("()=>run(.5)")
        elif cmd in('moves','sit'):
            cast(3);js("()=>run(1)");R=[[] for _ in who];hh=js("()=>all.map(q=>(q.J.head.y+.4)*q.scale)")
            def snap(y,pit=.06,zoom=1):
                c=js("()=>all.map(q=>[q.x,q.z])")
                for i in range(len(who)):js("i=>all.forEach((q,k)=>q.root.visible=k===i)",i);R[i].append(shot(size*5//8,size,[c[i][0],hh[i]*.5,c[i][1]],y,pit,hh[i]*3.05*zoom))
            if cmd=='moves':
                js("()=>{for(const q of all)q.go(q.x,40);return run(2)}")
                for y in(1.57,1.57,1.57,.6,0,3.14):js("()=>run(.17)");snap(y)
                js("()=>{for(const q of all)q.stopGo();return run(1.2)}");js("()=>{for(const q of all)q.wave(9);return run(1.1)}");snap(0);snap(.8)
                js("()=>{for(const q of all){q.waving=null;const w=.30*q.J.armL.x/.19;q.carry(new T.Mesh(new T.BoxGeometry(w,.2,.2),new T.MeshStandardMaterial({color:'#c98f4e'})),w);}return run(1.2)}");snap(0);snap(.8);snap(1.57)
            else:
                js("()=>{for(const q of all){const h=q.J.hips.y<.8?.34:.5,s=new T.Mesh(new T.BoxGeometry(1.2,h,.5),new T.MeshStandardMaterial({color:'#8d6b4a'}));s.position.set(q.x,h/2,-.1);scene.add(s);q.place(q.x,.5,0);q.sit({x:q.x,y:h,z:.02,yaw:0});}return run(3.5)}")
                for y in(0,.8,1.57):snap(y,.2,.75)
            sheet(R,cmd)
        else:
            K=[('woman','girl'),('grandmother','boy'),('man','baby')];js("q=>cast(q)",[{'kind':k,'x':i*6+j*.5} for i,c in enumerate(K) for j,k in enumerate(c)]);R=[[],[],[]]
            js("()=>{for(let i=0;i<6;i+=2)all[i].lead(all[i+1],1);return run(1.5)}")
            def snap(y,near=False):
                for i in range(3):
                    c=js("i=>{const q=all[i*2],c=q.child,v=q.b.handL.getWorldPosition(new T.Vector3());return [[(q.x+c.x)/2,.95,(q.z+c.z)/2],[v.x,v.y-.05,v.z]]}",i);R[i].append(shot(size,size*5//4,c[1] if near else c[0],y,.1,1.6 if near else 6.2))
            snap(0);snap(.4,True);js("()=>{for(let i=0;i<6;i+=2)all[i].go(all[i].x+1.5,30,.7);return run(2)}")
            for y in(.1,.9,-.7,3):js("()=>run(.23)");snap(y)
            sheet(R,'hold')
        if cmd!='measure':print('ERRORS',err or 'none')
        b.close()
finally:os.remove('../'+page)
