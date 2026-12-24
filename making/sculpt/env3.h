// NEW SCENERY AND FOOD GO HERE. Same kit as beasts3.h, no bones. Food names start with f_ and are about 0.5 tall. VAR lets one function make several versions.
// m.add(distance, colour, roughness, 0, blend[, colour blend, how much it sways in the wind 0..1])
static M cloud(V p){M m;float d=1e9f;for(int i=0;i<7;i++){V c{-1.5f+.5f*i,.18f*rn(i+VAR*9)+.35f*sinf(i*.52f),.35f*(rn(i,3)-.5f)};d=smin(d,ell(p,c,{.62f,.40f+.30f*sinf(i*.52f),.55f}),.22f);}d=smax(d,-p.y-.22f,.12f)-.05f*fbm(p*2.6f);m.add(d*.85f,FULL?mix(hex(0xdfeaf8),hex(0xffffff),ss(-.2f,.35f,p.y)):hex(0xffffff),.95f,0,.05f);return m;}

// Offset domes, a low shelf of mist and a cool underside.
static M airCloud(V p){
 M m;
 float d=ell(p,{0,.08f,0},{1.78f,.37f,.64f});
 for(int i=0;i<9;i++){
  float x=(i-4)*.43f,r=.37f+.43f*rn(i,VAR+52)*(.96f-.21f*fabsf(x));
  V o{x,r*.64f-.11f,.65f*(rn(i,VAR+73)-.5f)};
  d=smin(d,sph(p,o,r),.095f);
 }
 d=smin(d,sph(p,{VAR?.44f:-.4f,.71f,-.23f},.83f),.18f);
 d=smax(d,-p.y-.28f,.13f)-.04f*fbm(p*3.8f);
 V c=FULL?mix(hex(0x92b5df),hex(0xffffff),ss(-.29f,.65f,p.y+.13f*fbm(p*2))):hex(0xffffff);
 m.add(d*.85f,c,.96f,0,.05f);return m;
}

// Air: a spreading crown and an old, wind-bent trunk. The low right fork carries the nest.
static M airCrown(V p){
 M m;
 float d=ell(p,{0,0,0},{1.35f,.91f,1.18f});
 for(int i=0;i<12;i++){
  float a=i*2.4f,h=rn(i,4)*.78f-.24f,r=1.14f-.44f*h;
  d=smin(d,sph(p,{r*cosf(a),h,r*sinf(a)},.47f+.26f*rn(i,6)),.13f);
 }
 d-=.13f*fbm(p*3.8f);
 V c=hex(0x357648);
 if(FULL){
  float h=p.y+.38f*fbm(p*2.5f)+.12f*vn(p*14);
  c=mix(c,hex(0x8dc536),ss(-.85f,.6f,h));
  c=mix(c,hex(0xd4e952),ss(.35f,1.35f,h));
 }
 m.add(d*.75f,c,.94f,0,.05f);return m;
}
static M airTrunk(V p){
 M m;
 float d=cap(p,{0,-.5f,0},{-.4f,1.5f,0},1.12f,.74f);
 auto limb=[&](V a,V b,float w,float v){d=smin(d,cap(p,a,b,w,v),.22f);};
 limb({-.4f,1.5f,0},{.34f,3.65f,0},.74f,.63f);
 limb({.34f,3.65f,0},{-.23f,5.4f,0},.63f,.47f);
 limb({-.23f,5.4f,0},{.2f,7.6f,-.4f},.47f,.21f);
 limb({-.2f,4.95f,0},{1.65f,6.22f,0},.37f,.24f);
 limb({1.65f,6.22f,0},{2.52f,6.85f,.2f},.24f,.13f);
 limb({.12f,3.75f,0},{-1.95f,4.9f,.05f},.45f,.31f);
 limb({-1.95f,4.9f,.05f},{-2.6f,6.1f,.4f},.31f,.13f);
 limb({-1.68f,4.75f,0},{-3.44f,5.3f,-.28f},.28f,.11f);
 limb({.08f,2.54f,0},{1.84f,3.69f,.52f},.46f,.29f);
 limb({1.84f,3.69f,.52f},{4.48f,4.04f,.82f},.29f,.15f);
 limb({4.42f,4.04f,.82f},{4.95f,4.51f,.76f},.15f,.065f);
 limb({2,3.7f,.5f},{2.49f,4.56f,.37f},.21f,.095f);
 for(int i=0;i<7;i++){
  float a=i*.898f;
  limb({-.15f,.68f,0},{2.02f*cosf(a),-.14f,1.82f*sinf(a)},.57f,.12f);
 }
 V grain{p.x*5,p.y*1.2f,p.z*5};
 float n=fbm(grain);
 V c=FULL?mix(hex(0x60332a),hex(0xbd7541),ss(-.65f,.65f,n+.23f*vn(grain*4))):hex(0x995633);
 m.add((d+.048f*n)*.85f,c,.91f,0,.05f);return m;
}
// Air food, facing the camera. The two pollinators share a nectar blossom.
static M airFood(V p){
 M m;
 V q{fabsf(p.x),p.y,p.z}, gold=hex(0xffbc26), dark=hex(0x37233b);
 if(VAR==0){
  m.add(ell(p,{0,0,0},{.33f,.16f,.13f}),mix(hex(0x377bc1),hex(0xc3fff3),ss(-.04f,.1f,-p.y)),.45f,0,.01f);
  m.add(cap(p,{-.25f,0,0},{-.4f,fabsf(p.y)>.06f?.11f:0,0},.05f,.08f),hex(0x31909f),.7f,0,.04f);
  m.add(sph(p,{.2f,.035f,.103f},.032f),dark,.3f,0,.003f);
 }else if(VAR==1){
  m.add(ell(p,{0,0,0},{.2f,.235f,.13f}),q.x<.013f?dark:hex(0x358777),.28f,0,.01f);
  m.add(sph(p,{0,.204f,0},.103f),dark,.4f,0,.02f);
  for(int i=-1;i<=1;i++)m.add(cap(q,{.11f,i*.11f,0},{.246f,i*.175f,-.04f},.024f,.018f),dark,.6f,0,.02f);
 }else if(VAR==2){
  m.add(ell(p,{0,0,0},{.068f,.26f,.08f}),gold,.7f,0,.01f);
  m.add(ell(q,{.15f,.04f,0},{.17f,.16f,.047f}),q.x>.23f?hex(0xc89763):hex(0xffe8bf),.7f,0,.02f);
  m.add(ell(q,{.13f,-.097f,0},{.12f,.11f,.042f}),hex(0xecc289),.7f,0,.01f);
 }else{
  for(int i=0;i<7;i++){
   float a=i*.8976f;
   m.add(ell(p,{.18f*sinf(a),.18f*cosf(a),0},{.123f,.12f,.056f}),hex(i%2?0xff749e:0xff4882),.7f,0,.022f);
  }
  m.add(sph(p,{0,0,.05f},.134f),gold,.52f,0,.03f);
 }
 return m;
}
// name, function, box low corner, box high corner, detail size (smaller = finer), smoothing, VAR
#define ENV3 {"cloud0",cloud,{-2.4f,-.45f,-1.1f},{2.4f,1.25f,1.1f},.035f,3,0},{"cloud1",cloud,{-2.4f,-.45f,-1.1f},{2.4f,1.25f,1.1f},.035f,3,1}, \
 {"airCloud0",airCloud,{-2.6f,-.6f,-1.4f},{2.6f,1.9f,1.4f},.04f,3,0}, \
 {"airCloud1",airCloud,{-2.6f,-.6f,-1.4f},{2.6f,1.9f,1.4f},.04f,3,1}, \
 {"airCrown",airCrown,{-2.3f,-1.5f,-2.3f},{2.3f,1.7f,2.3f},.048f,3,0}, \
 {"airTrunk",airTrunk,{-4,-1.8f,-2.4f},{5.4f,8,2.4f},.055f,3,0}, \
 {"f_airFish",airFood,{-.52f,-.39f,-.26f},{.52f,.39f,.26f},.009f,2,0}, \
 {"f_beetle",airFood,{-.52f,-.39f,-.26f},{.52f,.39f,.26f},.009f,2,1}, \
 {"f_moth",airFood,{-.52f,-.39f,-.26f},{.52f,.39f,.26f},.009f,2,2}, \
 {"f_blossom",airFood,{-.52f,-.39f,-.26f},{.52f,.39f,.26f},.009f,2,3},
