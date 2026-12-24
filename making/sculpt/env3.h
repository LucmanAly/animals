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
// Island: a small steam train (front is +z, rail top is y=0), its wheel, a tunnel along z, and a station with its platform edge at -x.
static M iEngine(V p){M m;V rd=hex(0xd8322f),dk=hex(0x2b2f3a),gd=hex(0xf2bf3f),bl=hex(0x2f6fc0),cr=hex(0xfff1d6);V q{fabsf(p.x),p.y,p.z};
 m.add(box(p,{0,.60f,-.05f},{.60f,.13f,2.10f},.05f),dk,.6f,0,.01f);
 V b{p.x,p.z-.45f,p.y-1.42f};float bd=cyl(b,{0,0,0},.60f,1.30f,.08f);V bc=rd;if(FULL){float s=fabsf(fr((p.z+.35f)/.62f)-.5f);bc=mix(rd,gd,ss(.070f,.045f,s)*(p.z<1.6f));}m.add(bd,bc,.32f,0,.01f);
 m.add(cyl({p.x,p.z-1.78f,p.y-1.42f},{0,0,0},.655f,.24f,.05f),dk,.45f,0,.01f);m.add(cyl({p.x,p.z-2.03f,p.y-1.42f},{0,0,0},.44f,.05f,.03f),gd,.3f,0,.01f);m.add(cyl({p.x,p.z-2.06f,p.y-1.42f},{0,0,0},.36f,.06f,.03f),dk,.4f,0,.01f);
 {float h=cl((p.y-1.95f)/1.0f);float r=mix(.16f,.20f,h)+.13f*ss(.72f,.95f,h);m.add(std::max(hypotf(p.x,p.z-1.62f)-r,fabsf(p.y-2.42f)-.50f)*.8f,FULL&&p.y>2.80f?gd:dk,.45f,0,.02f);}
 m.add(ell(p,{0,2.02f,.70f},{.27f,.32f,.27f}),gd,.25f,0,.05f);m.add(cap(p,{0,2.0f,-.02f},{0,2.36f,-.02f},.075f,.055f),gd,.25f,0,.02f);
 {float c=box(p,{0,1.70f,-1.36f},{.80f,1.02f,.74f},.08f);c=smax(c,-box(p,{0,1.92f,-1.36f},{.66f,.95f,.60f},.05f),.02f);c=smax(c,-box(q,{.8f,2.08f,-1.30f},{.3f,.34f,.36f},.10f),.02f);c=smax(c,-box(q,{.36f,2.12f,-.62f},{.19f,.24f,.3f},.08f),.02f);c=smax(c,-box(p,{0,1.9f,-2.2f},{.46f,.8f,.4f},.1f),.02f);m.add(c,FULL?mix(rd,gd,ss(.05f,.03f,fabsf(p.y-1.42f))*(q.x>.7f)):rd,.35f,0,.01f);}
 {float a=p.x;float y=2.80f+.20f*sqrtf(std::max(0.f,1-a*a/1.05f));m.add(std::max(std::max(fabsf(p.y-y)-.075f,q.x-.96f),fabsf(p.z+1.36f)-.94f)*.8f,bl,.35f,0,.01f);}
 m.add(cyl({p.y-.64f,p.x>0?p.x-.78f:-p.x-.78f,p.z-1.36f},{0,0,0},.20f,.12f,.04f),gd,.3f,0,.01f);
 {V o=p-V{0,.40f,2.25f};float w=.78f-.55f*cl((p.z-2.0f)/.62f);m.add(std::max(std::max(q.x-w,fabsf(o.y)-.26f+.30f*cl((p.z-2.0f)/.62f)*0),std::max(1.98f-p.z,p.z-2.60f+.9f*cl(p.y-.2f)))*.7f,FULL?mix(gd,dk,ss(.35f,.20f,fabsf(fr(p.x*5)-.5f))):gd,.4f,0,.01f);}
 m.add(cyl({p.x,p.z-2.05f,p.y-2.16f},{0,0,0},.17f,.14f,.04f),gd,.3f,0,.02f);m.add(sph(p,{0,2.16f,2.17f},.125f),hex(0xfff6c8),.1f,0,.01f);m.add(box(p,{0,.52f,-2.25f},{.10f,.07f,.22f},.03f),dk,.5f,0,.01f);(void)cr;return m;}
static M iWagon(V p){M m;V c=VAR==0?hex(0x2f8fd0):VAR==1?hex(0xf2a92f):hex(0x4fae52),cr=hex(0xfff1d6),dk=hex(0x2b2f3a),wd=hex(0xc98a52);V q{fabsf(p.x),p.y,fabsf(p.z)};
 m.add(box(p,{0,.56f,0},{.58f,.10f,1.50f},.04f),dk,.6f,0,.01f);float t=box(p,{0,1.08f,0},{.80f,.46f,1.46f},.12f);t=smax(t,-box(p,{0,1.40f,0},{.68f,.62f,1.34f},.10f),.03f);m.add(t,FULL?(p.y>1.42f?cr:mix(c,cr,ss(.050f,.035f,fabsf(p.y-1.02f))*(q.x>.7f||q.z>1.36f))):c,.38f,0,.01f);
 for(float z:{-.70f,.45f}){m.add(box(p,{0,1.06f,z},{.66f,.05f,.24f},.03f),wd,.7f,0,.01f);m.add(box(p,{0,1.28f,z-.24f},{.66f,.22f,.04f},.03f),wd,.7f,0,.01f);}
 m.add(box(p,{0,.52f,1.66f},{.09f,.06f,.24f},.03f),dk,.5f,0,.01f);m.add(cap(q,{.72f,1.5f,1.36f},{.72f,2.55f,1.36f},.045f,.045f),cr,.5f,0,.01f);
 {float y=2.55f+.26f*sqrtf(std::max(0.f,1-p.x*p.x/1.0f));float ed=.05f*sinf(p.z*9.f)*(q.x>.8f);m.add(std::max(std::max(fabsf(p.y-y)-.05f,q.x-.94f),q.z-1.58f)*.75f+ed*0,FULL?(fr(p.z*1.27f+.25f)<.5f?cr:c):c,.6f,0,.01f);}return m;}
static M iWheel(V p){M m;V dk=hex(0x2b2f3a),rd=hex(0xd8322f),gd=hex(0xf2bf3f);float r=hypotf(p.y,p.z);m.add(std::max(fabsf(r-.90f)-.10f,fabsf(p.x)-.13f),dk,.4f,0,.01f);m.add(std::max(r-.24f,fabsf(p.x)-.17f),gd,.3f,0,.02f);float a=atan2f(p.y,p.z);a=(fr(a/1.0472f)-.5f)*1.0472f;m.add(std::max(std::max(fabsf(r*sinf(a))-.075f,r-.86f),fabsf(p.x)-.07f)*.8f,rd,.4f,0,.02f);return m;}
static M iTunnel(V p){M m;V s1=hex(0x8b8078),s2=hex(0xb6aa9c),g1=hex(0x5f9f3c),g2=hex(0xa6d255);float z=fabsf(p.z);float d=ell({p.x,p.y,p.z*.35f},{0,.2f,0},{6.6f,7.4f,4.6f});d=smin(d,ell({p.x,p.y,p.z*.4f},{3.4f,.2f,-.8f},{4.2f,5.0f,3.0f}),.8f);d=smin(d,ell({p.x,p.y,p.z*.4f},{-3.6f,.2f,.9f},{4.0f,4.6f,3.0f}),.8f);d=smax(d,z-9.0f,.6f);
 {Cell e=cell(p*.62f+V{3,1,5},.9f);d+=.30f*(.5f-(e.f2-e.f1))+.16f*fbm(p*1.3f);}
 float top=ss(.2f,1.6f,p.y-2.6f+1.4f*fbm(p*.7f));m.add(d*.7f,FULL?mix(mix(s1,s2,fbm(p*1.4f)),mix(g1,g2,vn(p*2.2f)),top):s1,.95f,0,.03f);
 float ar=p.y>2.5f?hypotf(p.x,p.y-2.5f):fabsf(p.x);float an=atan2f(p.y-2.5f,p.x);float st=p.y>2.5f?fr(an*3.2f):fr(p.y*1.25f);float gv=ss(.10f,.03f,std::min(st,1-st));m.add(std::max(std::max(fabsf(ar-2.75f)-.42f+.05f*gv,z-9.45f),7.6f-z)*.8f,FULL?mix(mix(hex(0xd8c9ae),hex(0xb9a588),vn(p*3)),hex(0x7a6a58),gv):hex(0xd8c9ae),.85f,0,.03f);
 m.cutc(std::max(ar-2.36f,-p.y-.0f),hex(0x15161c),.95f,.05f);return m;}
static M iStation(V p){M m;V st=hex(0xd9cbb2),wd=hex(0xb9793f),cr=hex(0xfff3dc),rd=hex(0xd8432f),bl=hex(0x2f6fc0),dk=hex(0x33363f);V q{p.x,p.y,fabsf(p.z)};
 m.add(box(p,{0,.32f,0},{1.55f,.36f,4.4f},.06f)+.012f*(FULL?0:0),FULL?(p.y>.60f?mix(wd,hex(0xe0a868),.5f*(fr(p.z*2.2f)<.08f?-1.f:vn({p.x*2,1,p.z*9}))):mix(st,hex(0xa8987e),ss(.09f,.03f,fabsf(fr(p.y*2.6f)-.5f)*0+std::min(fr(p.z*1.2f),1-fr(p.z*1.2f))))):st,.85f,0,.02f);m.add(box(p,{-1.44f,.69f,0},{.12f,.02f,4.36f},.01f),hex(0xf6d23f),.6f,0,.01f);
 for(float z:{1.2f,3.5f})m.add(cap(q,{.55f,.6f,z},{.55f,3.3f,z},.085f,.075f),cr,.5f,0,.03f);
 {float x=p.x-.35f;float y=3.75f-.34f*fabsf(x);float t=std::max(std::max(fabsf(p.y-y)-.08f,fabsf(x)-1.75f),q.z-4.2f)*.85f;m.add(t,FULL?(fr(p.z*.83f+.25f)<.5f?rd:cr):rd,.55f,0,.01f);float sc=std::max(std::max(fabsf(fabsf(x)-1.72f)-.03f,q.z-4.2f),std::max(p.y-3.18f,2.98f-p.y+.10f*fabsf(sinf(p.z*4.2f))));m.add(sc*.8f,cr,.6f,0,.01f);}
 m.add(box(p,{1.05f,1.02f,1.9f},{.26f,.045f,.85f},.03f),bl,.5f,0,.01f);m.add(box(p,{1.30f,1.36f,1.9f},{.04f,.26f,.85f},.03f),bl,.5f,0,.01f);for(float z:{1.25f,2.55f})m.add(box(p,{1.08f,.82f,z},{.2f,.18f,.05f},.02f),dk,.5f,0,.01f);
 {V o=p-V{.55f,2.72f,0};m.add(cyl({o.y,o.x,o.z},{0,0,0},.46f,.13f,.05f),dk,.4f,0,.01f);float r=hypotf(o.y,o.z);V fc=cr;if(FULL&&r<.40f){float a=atan2f(o.z,o.y);if(fabsf((fr(a/.5236f+.5f)-.5f)*.5236f*r)<.022f&&r>.30f)fc=dk;if(cap({0,o.y,o.z},{0,0,0},{0,.25f,.0f},.022f,.018f)<0||cap({0,o.y,o.z},{0,0,0},{0,.08f,.17f},.026f,.02f)<0)fc=dk;}m.add(cyl({o.y,o.x,o.z},{0,0,0},.39f,.15f,.02f),fc,.4f,0,.005f);m.add(cap(p,{.55f,3.1f,0},{.55f,3.7f,0},.04f,.04f),dk,.5f,0,.01f);}return m;}
// name, function, box low corner, box high corner, detail size (smaller = finer), smoothing, VAR
#define ENV3 {"cloud0",cloud,{-2.4f,-.45f,-1.1f},{2.4f,1.25f,1.1f},.035f,3,0},{"cloud1",cloud,{-2.4f,-.45f,-1.1f},{2.4f,1.25f,1.1f},.035f,3,1}, \
 {"airCloud0",airCloud,{-2.6f,-.6f,-1.4f},{2.6f,1.9f,1.4f},.04f,3,0}, \
 {"airCloud1",airCloud,{-2.6f,-.6f,-1.4f},{2.6f,1.9f,1.4f},.04f,3,1}, \
 {"airCrown",airCrown,{-2.3f,-1.5f,-2.3f},{2.3f,1.7f,2.3f},.048f,3,0}, \
 {"airTrunk",airTrunk,{-4,-1.8f,-2.4f},{5.4f,8,2.4f},.055f,3,0}, \
 {"f_airFish",airFood,{-.52f,-.39f,-.26f},{.52f,.39f,.26f},.009f,2,0}, \
 {"f_beetle",airFood,{-.52f,-.39f,-.26f},{.52f,.39f,.26f},.009f,2,1}, \
 {"f_moth",airFood,{-.52f,-.39f,-.26f},{.52f,.39f,.26f},.009f,2,2}, \
 {"f_blossom",airFood,{-.52f,-.39f,-.26f},{.52f,.39f,.26f},.009f,2,3}, \
 {"iEngine",iEngine,{-1.1f,.1f,-2.6f},{1.1f,3.2f,2.8f},.020f,2,0},{"iWagon0",iWagon,{-1.1f,.3f,-1.75f},{1.1f,3.0f,2.0f},.020f,2,0},{"iWagon1",iWagon,{-1.1f,.3f,-1.75f},{1.1f,3.0f,2.0f},.020f,2,1},{"iWagon2",iWagon,{-1.1f,.3f,-1.75f},{1.1f,3.0f,2.0f},.020f,2,2},{"iWheel",iWheel,{-.25f,-1.08f,-1.08f},{.25f,1.08f,1.08f},.022f,2,0},{"iTunnel",iTunnel,{-8.6f,-1.f,-9.8f},{8.6f,8.6f,9.8f},.075f,4,0},{"iStation",iStation,{-1.8f,-.1f,-4.6f},{2.4f,4.0f,4.6f},.030f,2.5f,0},
