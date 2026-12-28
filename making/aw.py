#!/usr/bin/env python3
"""Workshop for Animal Worlds. Run from making/. W = world name, A = animal name; everything about a new world is in worlds/W.json.
  setup              install tools, build the sculptors, download the voice (once, about 350 MB)
  start W            copy the template: ../W.js and worlds/W.json
  look A[,B] [R]     quick picture of a sculpt (R: only the head, .4) -> out/look.png
  bake W [A]         sculpt -> finished animal model (1-2 min each)   -> ../models/a/
  mouths W | A,B     every mouth shut, half and wide open               -> out/mouths.png
  people [A,B]       heads and bodies of the town's people          -> ../models/p/ (all: 2 min). Then peopletest.py
  peoplelook A+B[,C] [turns]  quick picture of a sculpted person     -> out/look.png
  scenery W          sculpts -> scenery and food                      -> ../models/W.json
  sound W            voice lines + recordings                         -> ../sound/W.json
  data W             sizes, names, labels                             -> ../data.json
  pics W             button pictures                                  -> ../pic/, out/pics.png
  faces [ID,...]     face and baby of the animals on land again, all framed in the same way -> ../pic/, out/faces.png
  shot W [A] [s|f|b|x] [seconds] [WIDTHxHEIGHT] [night]               -> out/shot.png
  cover W A          picture for the first screen                     -> ../pic/W.webp
  test W [A]         every activity of every animal, every tap        -> out/test.png, prints errors
  done               syntax check, then rebuild the offline list (sw.js). Always last."""
import sys,os,json,subprocess,glob,base64,threading,functools,http.server,hashlib
os.chdir(os.path.dirname(os.path.abspath(__file__)));[os.makedirs(d,exist_ok=True) for d in ('out','worlds','recordings')];a=sys.argv[1:];cmd=a[0] if a else ''
def run(c,quiet=True,env=None):
    r=subprocess.run(c,shell=isinstance(c,str),capture_output=quiet,text=True,env={**os.environ,**(env or {})})
    if r.returncode:sys.exit(f'FAILED: {c}\n'+((r.stdout or '')+(r.stderr or ''))[-1500:])
    return r.stdout or ''
spec=lambda w:json.load(open(f'worlds/{w}.json')) if os.path.exists(f'worlds/{w}.json') else sys.exit(f'no worlds/{w}.json yet: python3 aw.py start {w}')
def build(which='studio view env'):
    src=dict(studio='beastmain.cpp',people='peoplemain.cpp',view='view.cpp',env='env.cpp');new=max(os.path.getmtime(f) for f in glob.glob('sculpt/*'))
    for b in which.split():
        if not os.path.exists(b) or os.path.getmtime(b)<new:run(f'g++ -O3 -march=native -ffast-math -fopenmp -w -o {b} sculpt/{src[b]}')
KOK='https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
if cmd=='setup':
    run('npm install --silent --no-audit --no-fund');
    if subprocess.run([sys.executable,'-m','pip','install','-q','-r','requirements.txt'],capture_output=True).returncode:run([sys.executable,'-m','pip','install','-q','--break-system-packages','-r','requirements.txt'])
    build();os.makedirs('tts',exist_ok=True)
    for f in ('kokoro-v1.0.onnx','voices-v1.0.bin'):
        if not os.path.exists('tts/'+f):run(f'curl -sSfL -o tts/{f}.part {KOK}{f} && mv tts/{f}.part tts/{f}')
    for t in ('ffmpeg','node','g++'):
        if subprocess.run(['which',t],capture_output=True).returncode:print('MISSING:',t)
    print('ready')
elif cmd=='start':
    w=a[1]
    if os.path.exists(f'../{w}.js'):sys.exit(f'../{w}.js already exists')
    open(f'../{w}.js','w').write(open('template/world.js').read().replace('amb_demo','amb_'+w));open(f'worlds/{w}.json','w').write(open('template/world.json').read().replace('amb_demo','amb_'+w).replace('"Demo"',f'"{w.title()}"').replace('the demo!',f'the {w}!'));print(f'made ../{w}.js and worlds/{w}.json')
elif cmd=='look':
    build('view');run(['./view',a[1],'420','out/look.ppm','3',a[2] if len(a)>2 else '0']);from PIL import Image;Image.open('out/look.ppm').save('out/look.png');os.remove('out/look.ppm');print('out/look.png: one column per animal; three-quarter, side and front views')
elif cmd=='bake':
    build('studio');os.makedirs('rawst',exist_ok=True)
    for n,o in spec(a[1])['bake'].items():
        if len(a)<3 or n in a[2].split(','):
            print(run([sys.executable,'src/studio.py',n,str(o.get('size',1024)),str(o.get('tris',14000))],env={'HEAD':str(o['head']),'CELL':str(o.get('cell',.0085)),'EVEN':'1' if o.get('even') else '','FINE':str(o.get('fine',84)),'COLOUR':str(o.get('colour',82))}).strip().split('\n')[-2],flush=True)
elif cmd=='people':
    import re;from concurrent.futures import ThreadPoolExecutor
    build('people');os.makedirs('rawst',exist_ok=True);os.makedirs('../models/p',exist_ok=True);L=a[1].split(',') if len(a)>1 else re.findall(r'(?:HEAD|BODY)\((\w_\w+)',open('sculpt/peoplelist.h').read())
    how=lambda n:(512,5000,.0045) if n[0]=='h' else (448,4500,.0055) if n=='b_baby' else (512,6000,.006) if n in('b_boy','b_girl') else (576,6800,.0066) # picture, triangles, grid
    def one(n):q,t,c=how(n);print(run([sys.executable,'src/studio.py',n,str(q),str(t)],env=dict(STUDIO='./people',OUT='p',HEAD='9',LIPS='-.8',CELL=str(c),OMP_NUM_THREADS='1',FINE='68')).strip().split('\n')[-2],flush=True)
    with ThreadPoolExecutor(4) as ex:list(ex.map(one,L))
    print(run(['node','src/lighten.mjs','pack',*L],env={'OUT':'p'}).strip())
elif cmd=='peoplelook':
    build('people');run(['./people','look',a[1],'420','out/look.ppm',a[2] if len(a)>2 else '0,.7,1.57']);from PIL import Image;Image.open('out/look.ppm').save('out/look.png');os.remove('out/look.ppm');print('out/look.png')
elif cmd=='scenery':
    build('env');os.makedirs('rawe',exist_ok=True);s=spec(a[1]);k=s.get('like',{});run(['./env',','.join(sorted({k.get(n,n) for n in s['scenery']})),'rawe']);print(run(['node','src/packEnv.mjs',a[1]]).strip());print(run(['node','src/lighten.mjs','take',a[1]]).strip()) if s.get('take') else 0
elif cmd=='sound':
    import numpy as np,soundfile as sf;R=32000;s=spec(a[1]);w=a[1];P={}
    enc=lambda f:base64.b64encode(open(f,'rb').read()).decode()
    if s.get('more'):P=json.load(open(f'../sound/{w}.json')) # an older pack: only the new recordings and lines are added
    kb=s.get('voice','56k') # a lower number (40k, 32k) makes the voice lines smaller
    sys.path.insert(0,'src');import voice;say=lambda t:voice.say(t,.92,kb) # a new line first needs: python3 src/voice.py learn
    for n,c in s['clips'].items(): # name: {file, from, for, loop, rate, low, high, again: [times, pause]}
        f='recordings/'+c['file'];x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-ss',str(c.get('from',0)),'-t',str(c.get('for',4)),'-i',f,'-ac','1','-ar',str(R),'-af',f"highpass=f={c.get('low',60)},lowpass=f={c.get('high',12000)}",'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
        if c.get('rate'):i=np.arange(0,len(x)-1,c['rate']);x=np.interp(i,np.arange(len(x)),x)
        if c.get('again'):times,gap=c['again'];k=min(len(x)//4,1600);x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);x=np.concatenate([x]+[np.zeros(int(gap*R),np.float32),x]*(times-1)) # a very short call, n times
        lo=c.get('loop');x=x-x.mean();q=min((.07 if lo else .17)/(np.sqrt((x**2).mean())+1e-9),2.4/(abs(x).max()+1e-9));x=np.tanh(x*q/.8)*.8;m=int((1.5 if lo else .15)*R)
        if lo:y=x[:-m].copy();t=np.linspace(0,1,m);y[:m]=y[:m]*np.sqrt(t)+x[-m:]*np.sqrt(1-t);x=y
        else:x[:640]*=np.linspace(0,1,640);x[-m:]*=np.linspace(1,0,m)
        sf.write('out/c.wav',x,R);run(f"ffmpeg -y -loglevel error -i out/c.wav -b:a {c.get('kb','56k')} out/c.mp3");P[n]=enc('out/c.mp3') # kb: a lower number for a soft sound in the background
    if s.get('keep'):old=json.load(open(f'../sound/{w}.json'));P.update({k:old[k] for k in s['keep']}) # recordings that are only in the pack, not in recordings/
    if s.get('hi'):P[w+'_hi']=say(s['hi'])
    for q in s.get('animals',[]):
        for k in 'nsfbx':P[q['id']+'_'+k]=say(q[k])
    for k,t in s.get('things',{}).items():P[f't_{w}_{k}']=say(t[1])
    for k,t in s.get('extra',{}).items():P[k]=say(t)
    json.dump(P,open(f'../sound/{w}.json','w'),separators=(',\n',':'));print(w,len(P),'sounds',os.path.getsize(f'../sound/{w}.json')>>10,'KB')
elif cmd=='data':
    w=a[1];s=spec(w);D=json.load(open('../data.json'));Z=os.path.getsize
    for f in glob.glob('../models/a/*.json'):D['size'][os.path.basename(f)[:-5]]=Z(f)
    D['size'][w]=Z(f'../models/{w}.json');D['total'][w]=D['size'][w]+Z(f'../sound/{w}.json')+Z('../sound/common.json')+sum(D['size'][i] for i in s['models']);D['labels'].update({k:t[0] for k,t in s.get('things',{}).items()});new=[{'id':q['id'],'name':q['name']} for q in s['animals']];old=[q for q in D['worlds'].get(w,{}).get('animals',[]) if q['id'] not in [n['id'] for n in new]] if s.get('more') else [];D['worlds'][w]={'title':s['title'],'animals':old+new};json.dump(D,open('../data.json','w'),indent=1);print(w,D['total'][w]>>10,'KB to load')
elif cmd=='done':
    for f in glob.glob('../*.js'):run(['node','--check',f])
    json.load(open('../data.json'));print(run('cd .. && node make-offline.mjs').strip())
elif cmd in('pics','faces','shot','cover','test','mouths'):
    from playwright.sync_api import sync_playwright;from PIL import Image
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(s,*q):pass
    S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='..'));threading.Thread(target=S.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{S.server_address[1]}/'
    G=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'];w=(a+[''])[1];err=[]
    with sync_playwright() as p:
        b=None
        for o in ({},{'channel':'chrome'}):
            try:b=p.chromium.launch(args=G,**o);break
            except Exception:pass
        if not b:run([sys.executable,'-m','playwright','install','chromium']);b=p.chromium.launch(args=G)
        def page(vw,vh,url,ready):
            g=b.new_page(viewport={'width':vw,'height':vh});g.on('pageerror',lambda e:err.append(str(e)[:300]));g.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' else 0);g.on('response',lambda r:err.append(f'{r.status} {r.url[len(U):]}') if r.status>=400 and 'favicon' not in r.url else 0);g.goto(U+url);g.wait_for_function(ready,timeout=60000);return g
        def game(vw,vh):
            g=page(vw,vh,'index.html?test=1',"document.title=='ready'");g.evaluate(f"()=>app.open('{w}')")
            for n in range(480):
                if g.evaluate("()=>app.state")=='world':return g
                bad=[e for e in err if not e.startswith('404 pic/') and 'Failed to load resource' not in e]
                if bad and n>20:break
                g.wait_for_timeout(500)
            sys.exit('The world did not open. Errors: '+' | '.join(err[:6]))
        def live(g,s):
            for i in range(int(s*20)):g.evaluate("()=>app.step(.05)");g.wait_for_timeout(48)
        def snap(g,f):g.evaluate("()=>app.draw()");g.screenshot(path=f)
        meet=lambda g,i:g.evaluate(f"()=>{{app.meet('{i}')}}");learn=lambda g,k:g.evaluate(f"()=>{{app.learn('{k}')}}")
        if cmd=='mouths':
            import re,io;has={os.path.basename(f)[:-5] for f in glob.glob('../models/a/*.json')};src=open(f'../{w}.js').read() if os.path.exists(f'../{w}.js') else '';ids=[i for i in dict.fromkeys(re.findall(r"'(\w+)'",src)) if i in has] if src else w.split(',')
            nj=lambda i:b'"name":"jaw"' not in base64.b64decode(json.load(open(f'../models/a/{i}.json'))[1])
            no=[i for i in ids if nj(i)];ids=[i for i in ids if i not in no]
            if no:print('no jaw bone, so no mouth to open, skipped:',', '.join(no))
            if not ids:b.close();sys.exit()
            open('../_mouth.html','w').write(open('src/_mouth.html').read());V=[(0,.75),(.45,.75),(.9,.75),(0,1.57),(.9,1.57),(.9,0)];q=260
            try:
                g=page(q,q,'_mouth.html',"document.title=='ready'");o=Image.new('RGB',(q*len(V),q*len(ids)))
                for y,i in enumerate(ids):
                    for x,(j,t) in enumerate(V):o.paste(Image.open(io.BytesIO(base64.b64decode(g.evaluate("([i,j,t,q])=>shot(i,j,t,q)",[i,j,t,q]).split(',')[1]))),(x*q,y*q))
                o.save('out/mouths.png');print('out/mouths.png, one row each:',', '.join(ids),'errors',err)
            finally:os.remove('../_mouth.html')
        elif cmd=='shot':
            z=a[2:];vp=next((q for q in z if 'x' in q and q[0].isdigit()),'1000x640');vw,vh=map(int,vp.split('x'));g=game(vw,vh);ids=g.evaluate("()=>Object.keys(app.world.animals)");i=next((q for q in z if q in ids),None);k=next((q for q in z if q in 'sfbx'),None);t=next((float(q) for q in z if q.replace('.','').isdigit()),3)
            if 'night' in z:g.evaluate("()=>document.getElementById('moon').onclick()");live(g,4)
            if i:meet(g,i);live(g,4)
            if k:learn(g,k)
            live(g,t);snap(g,'out/shot.png');print('out/shot.png','triangles',g.evaluate("()=>app.gl.info.render.triangles"),'errors',err)
        elif cmd=='cover':
            g=game(1100,1100);g.evaluate(f"()=>{{app.world.animals['{a[2]}'].side=1;app.meet('{a[2]}');app.who.zoom=1.45;for(const i of ['top','row','name','acts'])document.getElementById(i).style.visibility='hidden'}}");live(g,6);g.evaluate("()=>{const q=app.who.beast.gz;q.bl=5;q.shut=0}");live(g,.3);snap(g,'out/cover.png');Image.open('out/cover.png').convert('RGB').save(f'../pic/{w}.webp',quality=84);print('out/cover.png')
        elif cmd=='faces':
            import re;FIT={'giraffe':1.2,'horse':1.15,'zebra':1.12,'walrus':1.12,'flamingo':1.25,'ostrich':1.3,'brachio':1.25,'elephant':.78,'redcrab':1.15,'sloth':1.12,'pelican':.95};TALL='penguin parrot ostrich flamingo pelican meerkat giraffe'.split() # hermit (its shell) and snake (from above) keep their own pictures
            L=[(m[1],m[2],float((re.search(r'\bbh: ([\d.]+)',m[3]) or [0,1])[1]),(re.search(r"baby: '(\w+)'",m[3]) or [0,'lioness'])[1]) for f in 'farm savanna ice jungle desert beach dino'.split() for m in re.finditer(r"A\.(\w+) = await mk\('(\w+)', \{(.*?)\}\)",open(f'../{f}.js').read()) if m[1] not in('hermit','snake')]
            if len(a)>1:L=[q for q in L if q[0] in a[1].split(',')]
            open('../_thumb.html','w').write(open('src/_thumb.html').read())
            try:
                g=page(600,600,'_thumb.html',"document.title=='ready'");o=Image.new('RGB',(12*130,260*-(-len(L)//12)),'#8bb8bb')
                for n,(i,m,h,k) in enumerate(L):
                    for y,(q,u) in enumerate((('a',f"thumb('{m}',{{face:{FIT.get(i,1.04)},up2:{.26 if i=='elephant' else 0},yaw:-.55}})"),('b',f"thumb('{k}',{{head:{h},yaw:-.7,fit:{.90 if i in TALL else .74}}})"))):open(f'../pic/{q}-{i}.webp','wb').write(base64.b64decode(g.evaluate(u).split(',')[1]));x=Image.open(f'../pic/{q}-{i}.webp').convert('RGBA').resize((130,130));o.paste(x,(n%12*130,n//12*260+130*y),x)
                o.save('out/faces.png');print('out/faces.png',len(L),'errors',err)
            finally:os.remove('../_thumb.html')
        elif cmd=='pics':
            s=spec(w);open('../_thumb.html','w').write(open('src/_thumb.html').read())
            try:
                g=page(600,600,'_thumb.html',"document.title=='ready'");sv=lambda n,d:open(f'../pic/{n}.webp','wb').write(base64.b64decode(d.split(',')[1]));L=[q for q in s['animals'] if len(a)<3 or q['id'] in a[2].split(',')];o=Image.new('RGB',(150*len(L),450),'#fffdf7')
                for x,q in enumerate(L):
                    i=q['id'];c=s['pics'][i];sv('a-'+i,g.evaluate("([i,o])=>thumb(i,o)",[i,c['face']]));sv('b-'+i,g.evaluate("([i,o])=>thumb(i,o)",c['baby']));sv('f-'+i,g.evaluate("([w,n])=>foodpic(w,n)",[w,c['food']]))
                    for y,k in enumerate('abf'):m=Image.open(f'../pic/{k}-{i}.webp').convert('RGBA').resize((150,150));o.paste(m,(x*150,y*150),m)
                o.save(f'out/pics-{w}.png');print(f'out/pics-{w}.png: rows are face, baby, food','errors',err)
            finally:os.remove('../_thumb.html')
        else:
            g=game(560,560);ids=a[2].split(',') if len(a)>2 else g.evaluate("()=>Object.keys(app.world.animals)");I=[]
            def s_():snap(g,'out/_.png');I.append(Image.open('out/_.png').convert('RGB').resize((250,250)))
            for i in ids:
                meet(g,i);live(g,3.5);s_();learn(g,'s');live(g,8);learn(g,'f');live(g,2);s_();[(g.evaluate("()=>{const f=app.feed.now;if(f?.phase=='carry')f.to=f.all.find(m=>!m.ate)}"),live(g,1)) for n in range(40) if g.evaluate("()=>app.feed.on")];learn(g,'b');live(g,6);s_();live(g,7);learn(g,'x');live(g,2.6);s_();live(g,2);s_()
                for n in range(30):
                    if len(g.evaluate(f"()=>[...(app.done['{i}']||[])]"))>3:break
                    live(g,.5)
                d=g.evaluate(f"()=>[...(app.done['{i}']||[])]");print(i,'OK' if len(d)==4 else 'INCOMPLETE, finished only '+str(d),flush=True);g.evaluate("()=>app.leave()");live(g,.5)
            n=g.evaluate("()=>{let k=0;for(const t of app.world.things){t.act?.();k++}return k}");live(g,3);miss=g.evaluate("(l)=>[...new Set(app.world.things.map(t=>t.id))].filter(i=>!l.includes(i))",list(spec(w)['things']));o=Image.new('RGB',(1250,250*len(ids)))
            for k,m in enumerate(I):o.paste(m,(k%5*250,k//5*250))
            o.save('out/test.png');os.remove('out/_.png');print(n,'taps fired; without a spoken line:',miss,'\nout/test.png: hello, food, baby, special, special\nERRORS:',err or 'none')
        b.close()
else:print(__doc__)
