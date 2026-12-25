# The games of the town (island/plays.js) from start to end, with pictures. Run from making/:
#   python3 playtest.py cross|ride|shop|school|home|hospital|fire [390x844] [night] [alone] [real] [pic]      -> out/play-GAME-SIZE[-night].jpg
# pic: makes the picture for its round button, ../pic/g-GAME.webp (with 700x700).   alone: nobody taps, the grown-up does every step.   real: with the voice and the clock of the computer, no pictures except the last (cross and shop about 1 minute, ride about 2, school about 4)
import sys,os,io,json,threading,functools,http.server,time
from playwright.sync_api import sync_playwright
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)));z=sys.argv[1:];G=next((q for q in z if q in('cross','ride','shop','school','home','hospital','fire')),'cross');W,Hh=map(int,next((q for q in z if 'x' in q and q[0].isdigit()),'390x844').split('x'));night='night' in z;alone='alone' in z;real='real' in z;err=[]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*q):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='..'));threading.Thread(target=S.serve_forever,daemon=True).start();os.makedirs('out',exist_ok=True)
# the voice and the veil on the clock of the game, so that it can run faster than the computer's; and what must never happen
FAST="()=>{const s=[];window.SAID=[];let c=0;window.CL=d=>{c+=d;for(const q of s.splice(0))c>=q[0]?q[1](true):s.push(q)};const a={...app.stage,say:i=>new Promise(f=>{SAID.push(i);s.push([c+2.8,f])}),veil:()=>new Promise(f=>s.push([c+.5,f]))};app.world.plays.open(a)}"
WATCH="""async()=>{const K=await import('/island/town.js'),w=app.world,d=w.day,[g,k]=w.plays.pair;window.BAD={};window.LOG=[];const bad=n=>BAD[n]=(BAD[n]||0)+1;let was='',T=0;window.TOT=0;
 window.RUN=async(n,fast)=>{for(let i=0;i<n;i++){app.step(1/30);TOT+=1/30;if(fast)CL(1/30);for(let j=0;j<4;j++)await 0;const now=(w.plays.game||'')+':'+(w.plays.step||'')+(w.plays.talking?'+':'');if(now!==was){was=now;LOG.push(TOT.toFixed(1)+' '+now)}
  for(const p of [g,k])if(!p.ride&&!p.bus&&p.at!=='indoors'&&Math.abs(K.offRoad(p.x,p.z))<K.LOOP.half){if(w.traffic.cars!=='stop')bad('on the road without a red light for cars');if(d.traffic().some(c=>c.v>.05&&Math.abs(c.root.position.z-K.CROSS[1])<3&&Math.abs(c.root.position.x)-c.long/2<2))bad('a car moves on the crossing');if(k.parentHand!==g)bad('no hand on the road')}
  for(const p of [g,k])if(p.bus?.v>0)bad('the bus drives while somebody gets in');if(w.traffic.walkers&&w.traffic.cars!=='stop')bad('somebody on the road while cars may go')}}}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required']);g=b.new_page(viewport={'width':W,'height':Hh})
    g.on('pageerror',lambda e:err.append(str(e)[:400]));g.on('console',lambda m:err.append(m.text[:400]) if m.type=='error' else 0);js=g.evaluate
    g.goto(f'http://127.0.0.1:{S.server_address[1]}/island/index.html?test=1');g.wait_for_function("document.title=='ready'");g.click('#start')
    def until(q,n=500):
        for _ in range(n):
            if js(q):return
            js("()=>{if(app.world)for(let i=0;i<4&&app.world;i++)app.step(.05)}");g.wait_for_timeout(15)
        sys.exit('waited in vain for '+q+' '+str(err[:3]))
    until("app.state=='map'");tex0=js("app.gl.info.memory.textures");js("()=>{app.travel('town')}");until("app.state=='world'&&app.world.scene")
    if night:js("()=>{for(let i=0;i<3;i++)app.world.day.next()}");[js("()=>{for(let i=0;i<60;i++)app.step(.05)}") for _ in range(4)]
    js(WATCH);most=0;I=[]
    if not real:js(FAST)
    def pic(n):
        global most
        js("()=>app.draw()");most=max(most,js("app.gl.info.render.triangles"));I.append((n,Image.open(io.BytesIO(g.screenshot(type='jpeg',quality=90)))))
    pic('above');g.click(f'#play-{G}');t0=time.time();last='';n=0;pressed='';simulated=0
    while js("app.state")=='play' and n<((3200 if G in('school','hospital','fire') else 1600) if real else 900):
        n+=1
        if real:js("()=>RUN(3)");g.wait_for_timeout(max(0,(simulated+.1-(time.time()-t0))*1000));simulated+=.1
        else:js("()=>RUN(12,true)");g.wait_for_timeout(8)
        s=js("[app.world.plays.step||'',app.world.plays.talking,app.world.plays.pair.some(p=>p.bus)?1:0,window.SAID?SAID.length:0]")
        key=s[0]+str(s[3])
        if not real and key!=last:
            last=key
            if 'pic' in z:
                if s[0]=={'cross':'go','ride':'bye','school':'share','home':'sleep','hospital':'plaster','fire':'hose'}.get(G,s[0]) and s[0]:
                    G=='shop' and js("()=>{const[a,k]=app.world.plays.pair;k.place(-1.35,-2.5,2.4);a.place(1.0,-3.2,Math.PI)}");G=='fire' and js("()=>app.world.plays.press('hose')");js("()=>{RUN(45,true).then(()=>{app.draw();window.OK=1})}");g.wait_for_function('window.OK');g.add_style_tag(content='button,nav,#top,#point{display:none!important}');js('()=>app.draw()');i=Image.open(io.BytesIO(g.screenshot()));i.convert('RGB').resize((256,256),Image.LANCZOS).save(f'../pic/g-{G}.webp',quality=82,method=6);print('../pic/g-'+G+'.webp');sys.exit()
                continue
            js("()=>RUN(34,true)");pic(s[0]);continue
        if s[0] and not alone and not s[1] and pressed!=s[0]:
            pressed=s[0]
            if js('!!app.world.plays.room?.foods?.[app.world.plays.step]'): # on the shelf: a wrong food first, then the right one, by its spot in the picture
                for wrong in ([True,False] if s[0]==js('[...document.querySelectorAll("#deeds button")].map(b=>b.dataset.s)')[0] else [False]):
                    q=js("w=>{const p=app.world.plays,id=w?Object.keys(p.room.foods).find(f=>!now(f)):p.step;function now(f){return [...document.querySelectorAll('#deeds button')].some(b=>b.dataset.s===f)}const v=p.room.foods[id].at.clone().project(app.cam);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight,id]}",wrong);g.mouse.click(q[0],q[1]);print('tapped',q[2],'at',round(q[0]),round(q[1]))
                    if wrong:js('()=>RUN(20,true)' if not real else '()=>RUN(3)');print('  got',js('[...app.world.plays.got]'))
            else:g.click('#deeds button.now',force=True)
    pic('end')
    print(G,f'{W}x{Hh}','night' if night else 'day','| seconds in the game',round(js('TOT')),'| state',js('app.state'),'| done',js("[...app.world.plays.done]"),'| most triangles',most,'| textures',js("app.gl.info.memory.textures"))
    print(' '.join(js('LOG')));print('MUST NOT HAPPEN:',json.dumps(js('BAD')) if js('BAD') else 'never')
    js("()=>{app.map()}");until("app.state=='map'");print('textures on the map, before and after',tex0,js("app.gl.info.memory.textures"));print('ERRORS',err or 'none')
    if I:
        w=300 if W<Hh else 480;h=int(w*Hh/W);c=6 if W<Hh else 4;o=Image.new('RGB',(w*c,h*-(-len(I)//c)));[o.paste(m.resize((w,h)),(i%c*w,i//c*h)) for i,(_,m) in enumerate(I)];f=f"out/play-{G}-{W}x{Hh}{'-night' if night else ''}{'-real' if real else ''}.jpg";o.save(f,quality=86);print(f,[n for n,_ in I])
    b.close()
