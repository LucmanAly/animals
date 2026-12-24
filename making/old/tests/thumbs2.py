from play import *;import base64
g=Game.__new__(Game);g.p=sync_playwright().start();g.b=browser(g.p);g.pg=g.b.new_page()
def route(r):
    u=r.request.url
    if 'three@0.184.0' in u:r.fulfill(path='/root/farm/node_modules/three/'+u.split('three@0.184.0/')[1],content_type='text/javascript')
    else:r.continue_()
g.pg.route('**/*',route);g.pg.on('pageerror',lambda e:print('ERR',e));g.pg.goto(f'http://127.0.0.1:{P}/app/_thumb.html');g.pg.wait_for_function("document.title=='ready'")
def sv(n,d):open(f'app/pic/{n}.webp','wb').write(base64.b64decode(d.split(',')[1]))
A={'bear':dict(c=[.06,1.40,1.28],R=.60),'penguin':dict(c=[.02,1.52,.26],R=.50),'seal':dict(c=[.03,.72,1.02],R=.46),'walrus':dict(c=[.03,1.00,1.08],R=.72),'fox':dict(c=[.04,1.20,.82],R=.52),'monkey':dict(c=[.02,1.38,.62],R=.46),'tiger':dict(c=[.05,1.44,1.20],R=.60),'parrot':dict(c=[.02,1.28,.24],R=.42),'snake':dict(c=[.02,.40,1.22],R=.42,pitch=.42,yaw=-.42),'sloth':dict(c=[0,.98,.84],R=.40)}
K=dict(bear=('bear',1.2),penguin=('pchick',None),seal=('sealpup',None),walrus=('wcalf',None),fox=('fox',1.14),monkey=('monkey',1.22),tiger=('tiger',1.24),parrot=('parrot',1.12),snake=('snake',1.2),sloth=('sloth',1.2))
F=dict(bear='ice f_fish',penguin='ice f_fish',seal='ice f_fish',walrus='ice f_clam',fox='ice f_berry',monkey='jungle f_banana',tiger='jungle f_meat',parrot='jungle f_papaya',snake='jungle f_egg',sloth='jungle f_leaf')
for a in A:
    k,h=K[a];sv('a-'+a,g.pg.evaluate("([a,o])=>thumb(a,o)",[a,A[a]]));sv('b-'+a,g.pg.evaluate("([a,o])=>thumb(a,o)",[k,{'head':h,'yaw':-.8,'fit':{'penguin':1.02,'parrot':1.0,'monkey':.94,'snake':.80,'bear':.9,'tiger':.9,'fox':.9}.get(a,.86),**({'yaw':-.5,'pitch':.5} if a=='snake' else {})}]));f,n=F[a].split();sv('f-'+a,g.pg.evaluate("([f,n])=>foodpic(f,n)",[f,n]))
from PIL import Image
o=Image.new('RGB',(12*140,420),'#fffdf7')
for i,a in enumerate(['cow','lion']+list(A)):
    for j,q in enumerate('abf'):
        m=Image.open(f'app/pic/{q}-{a}.webp').convert('RGBA').resize((140,140));o.paste(m,(i*140,j*140),m)
o.save('/tmp/th.png');g.b.close();g.p.stop()
