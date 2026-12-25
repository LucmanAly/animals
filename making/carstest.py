# Pictures of the town's vehicles by themselves, without a place. Run from making/:
#   python3 carstest.py [car,bus,schoolbus,ambulance,firetruck,van] [night] [open] [size]     out/cars-NAME.jpg: four sides, with a driver
import sys,os,io,base64,threading,functools,http.server,shutil
from playwright.sync_api import sync_playwright
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)));z=sys.argv[1:];ALL=['car','bus','schoolbus','ambulance','firetruck','van'];size=int(next((q for q in z if q.isdigit()),620));night='night' in z;wide='open' in z;who=next((q for q in z if q.split(',')[0] in ALL),','.join(ALL)).split(',')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*q):pass
FOLK={'car':[['driver','woman'],['front','man',{'face':'man2'}],['back','girl']],'bus':[['driver','man',{'job':'driver'}],['a','grandmother']],'schoolbus':[['driver','woman',{'job':'driver','face':'scarf'}],['a','boy'],['b','girl']],'ambulance':[['driver','woman',{'job':'nurse','skin':2}],['front','man',{'job':'doctor'}]],'van':[['driver','man',{'cloth':'#3f9f62'}]],'firetruck':[['driver','woman',{'job':'firefighter','face':'woman2'}],['front','man',{'job':'firefighter'}]]}
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='..'));threading.Thread(target=S.serve_forever,daemon=True).start();err=[];os.makedirs('out',exist_ok=True);page=f'_cars{os.getpid()}.html';shutil.copy('src/_cars.html','../'+page)
try:
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']);g=b.new_page();g.on('pageerror',lambda e:err.append(str(e)[:600]));g.on('console',lambda m:err.append(m.text[:600]) if m.type in('error','warning') and 'GPU stall' not in m.text else 0)
        g.goto(f'http://127.0.0.1:{S.server_address[1]}/{page}')
        try:g.wait_for_function("document.title=='ready'",timeout=20000)
        except Exception:sys.exit(str(err))
        js=g.evaluate;shot=lambda w,h,*a:Image.open(io.BytesIO(base64.b64decode(js("a=>shot(...a)",[w,h,*a]).split(',')[1])))
        for n in who:
            ms=js("([k,p])=>show(k,{people:p})",[n,FOLK[n]]);long,top=js("[v.long,v.S.top]")
            if night:js("()=>night(1)")
            if wide:js("()=>{for(const n in v.doors)v.open(n);v.flash=true;run(1.5)}")
            D=long*1.75+3.4;c=[0,top*.46,0];w,h=size,int(size*.68);T=[shot(w,h,c,a,q,D*k) for a,q,k in((.72,.18,1),(1.57,.05,1),(-2.45,.20,1),(-.62,.30,1),(0,.06,.8),(3.14,.06,.8))]
            o=Image.new('RGB',(w*2,h*3));[o.paste(m,(i%2*w,i//2*h)) for i,m in enumerate(T)];f=f"out/cars-{n}{'-night' if night else ''}{'-open' if wide else ''}.jpg";o.save(f,quality=90)
            print(n,js("()=>{const c=g=>g?g.index.count/3:0,G=v.S.g;return 'body '+c(G.body)+', trim '+c(G.trim)+', inside '+c(G.inside)+', glass '+c(G.glass)+', doors '+G.doors.map(d=>c(d.body)+c(d.inside)+c(d.glass)).join(' ')+', wheel '+c(v.S.wheel)}"),'| triangles',js("()=>{let n=0,c=0;v.root.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh){let p=o,q=0;while(p){if(p.name==='x')q=1;p=p.parent}let r=o;let per=0;while(r){if(Object.values(v.people).some(z=>z.root===r))per=1;r=r.parent}if(per)return;const t=o.geometry.index.count/3;n+=t;if(o.castShadow)c+=t;}});return n+' drawn, '+c+' of them with a shadow'}"),'made in',round(ms),'ms',f)
        print('ERRORS',err[:4] or 'none');b.close()
finally:os.remove('../'+page)
