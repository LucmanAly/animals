from play import *;from PIL import Image;import sys
w=sys.argv[1];g=Game(w,(560,560));ims=[]
def snap():g.shot(f'/tmp/z_{w}.png');ims.append(Image.open(f'/tmp/z_{w}.png').convert('RGB').resize((400,400)))
for q in sys.argv[2].split(','):
    i,k,*ts=q.split(':')
    if g.ev("()=>app.who?app.who.id:''")!=i:g.ev(f"()=>app.meet('{i}')");g.live(4)
    g.ev(f"()=>{{app.learn('{k}')}}")
    for t in ts:g.live(float(t));snap()
    g.live(9 if k=='x' else 5)
o=Image.new('RGB',(1600,400*(-(-len(ims)//4))))
for k,m in enumerate(ims):o.paste(m,(k%4*400,k//4*400))
o.save(f'/tmp/t5_{w}.png');print(w,g.err);g.close()
