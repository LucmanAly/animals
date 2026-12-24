// NEW SCENERY AND FOOD GO HERE. Same kit as beasts3.h, no bones. Food names start with f_ and are about 0.5 tall. VAR lets one function make several versions.
// m.add(distance, colour, roughness, 0, blend[, colour blend, how much it sways in the wind 0..1])
static M cloud(V p){M m;float d=1e9f;for(int i=0;i<7;i++){V c{-1.5f+.5f*i,.18f*rn(i+VAR*9)+.35f*sinf(i*.52f),.35f*(rn(i,3)-.5f)};d=smin(d,ell(p,c,{.62f,.40f+.30f*sinf(i*.52f),.55f}),.22f);}d=smax(d,-p.y-.22f,.12f)-.05f*fbm(p*2.6f);m.add(d*.85f,FULL?mix(hex(0xdfeaf8),hex(0xffffff),ss(-.2f,.35f,p.y)):hex(0xffffff),.95f,0,.05f);return m;}
// name, function, box low corner, box high corner, detail size (smaller = finer), smoothing, VAR
#define ENV3 {"cloud0",cloud,{-2.4f,-.45f,-1.1f},{2.4f,1.25f,1.1f},.035f,3,0},{"cloud1",cloud,{-2.4f,-.45f,-1.1f},{2.4f,1.25f,1.1f},.035f,3,1},
