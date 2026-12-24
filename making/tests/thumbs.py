from play import *;import base64
g=Game.__new__(Game);g.p=sync_playwright().start();g.b=browser(g.p);g.pg=g.b.new_page()
def route(r):
    u=r.request.url
    if 'three@0.184.0' in u:r.fulfill(path='/root/farm/node_modules/three/'+u.split('three@0.184.0/')[1],content_type='text/javascript')
    else:r.continue_()
g.pg.route('**/*',route);g.pg.on('pageerror',lambda e:print('ERR',e));g.pg.goto(f'http://127.0.0.1:{P}/app/_thumb.html');g.pg.wait_for_function("document.title=='ready'")
import os;os.makedirs('app/pic',exist_ok=True)
def sv(n,d):open(f'app/pic/{n}.webp','wb').write(base64.b64decode(d.split(',')[1]))
K=dict(cow=('calf',1.12),horse=('horse',1.06),sheep=('sheep',1.18),hen=('chick',1),goat=('kid',1.12),lion=('lioness',1.28),elephant=('ecalf',1.1),giraffe=('giraffe',1.1),zebra=('zebra',1.08),hippo=('hippo',1.1),dolphin=('dolphin',1),whale=('whale',1),shark=('shark',1),octopus=('octopus',1),turtle=('turtle',1))
F=dict(cow='farm f_grass',horse='farm f_apple',sheep='farm f_hay',hen='farm f_seeds',goat='farm f_leaf',lion='savanna f_meat',elephant='savanna f_melon',giraffe='savanna f_acacia',zebra='savanna f_grass',hippo='savanna f_grass',dolphin='sea f_fish',whale='sea f_shrimp',shark='sea f_fish',octopus='sea f_shrimp',turtle='sea f_seagrass')
for a in K:
    k,h=K[a];sv('a-'+a,g.pg.evaluate("a=>thumb(a,true)",a));sv('b-'+a,g.pg.evaluate("([a,h])=>thumb(a,false,{head:h,x:-.9,k:4.5})",[k,h]));f,n=F[a].split();sv('f-'+a,g.pg.evaluate("([f,n])=>foodpic(f,n)",[f,n]))
from PIL import Image
o=Image.new('RGB',(15*100,300),'#fffdf7')
for i,a in enumerate(K):
    for j,q in enumerate('abf'):
        m=Image.open(f'app/pic/{q}-{a}.webp').convert('RGBA').resize((100,100));o.paste(m,(i*100,j*100),m)
o.save('/tmp/th.png');g.b.close();g.p.stop()
