from play import *;import sys
w=sys.argv[1];g=Game(w,(1280,800));g.ev("()=>document.getElementById('moon').onclick()");g.live(5);g.shot(f'/tmp/n_{w}.png');print(g.err);g.close()
