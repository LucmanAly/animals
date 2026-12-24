from play import *;from PIL import Image;import os
for w,a,z in (('jungle','tiger',1.45),):
    g=Game(w,(1100,1100));g.ev(f"()=>{{const a=app.world.animals['{a}'];a.side={1};app.meet('{a}');app.who.zoom={z};for(const i of ['top','row','name','acts'])document.getElementById(i).style.visibility='hidden'}}");g.run(6);g.ev("()=>{const q=app.who.beast.gz;q.bl=5;q.shut=0;q.t=5;q.tx=q.ty=0}");g.run(.5)
    g.shot(f'/tmp/p_{w}.png');Image.open(f'/tmp/p_{w}.png').convert('RGB').save(f'app/pic/{w}.webp',quality=84);print(w,os.path.getsize(f'app/pic/{w}.webp')>>10,'KB');g.close()
o=Image.new('RGB',(1500,500))
for k,w in enumerate(('jungle',)):o.paste(Image.open(f'/tmp/p_{w}.png').convert('RGB').resize((500,500)),(k*500,0))
o.save('/tmp/pics.png')
