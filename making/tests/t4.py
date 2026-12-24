from play import *;from PIL import Image;import sys
w=sys.argv[1];g=Game(w,(560,560));ims=[]
ids=g.ev("()=>Object.keys(app.world.animals)")
def snap(t):g.shot(f'/tmp/z_{w}.png');ims.append(Image.open(f'/tmp/z_{w}.png').convert('RGB').resize((310,310)))
for i in ids:
    g.ev(f"()=>app.meet('{i}')");g.live(3.5)
    g.ev("()=>{app.learn('s')}");g.live(9)
    g.ev("()=>{app.learn('f')}");g.live(2.2);snap('f');g.ev("()=>{app.feed.auto=true}");g.live(2.4);snap('e');g.live(5.5)
    g.ev("()=>{app.learn('b')}");g.live(5.6);snap('b');g.live(7)
    g.ev("()=>{app.learn('x')}");g.live(2.6);snap('x');g.live(1.6);snap('x');g.live(11)
    print(w,i,g.ev(f"()=>JSON.stringify([...(app.done['{i}']||[])])"),flush=True);g.ev("()=>app.leave()");g.live(.5)
o=Image.new('RGB',(310*5,310*5))
for k,m in enumerate(ims):o.paste(m,(k%5*310,k//5*310))
o.save(f'/tmp/flow_{w}.png');print(w,'errors',g.err);g.close()
