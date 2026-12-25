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
// Desert. Sandstone has layers: colour bands and small ledges that follow the height.
static V strata(V p,float k=1){float y=p.y*k+.35f*vn(p*.7f)+.12f*vn(p*2.3f);float a=fr(y*.55f),b=.5f+.5f*sinf(y*9.f);V c=mix(hex(0xc9764a),hex(0xe9a868),ss(.1f,.5f,a));c=mix(c,hex(0xf6d3a0),ss(.55f,.68f,a)*ss(.95f,.80f,a));c=mix(c,hex(0xa9583a),.38f*b*vn(p*1.7f));return c*(.92f+.16f*fbm(p*3));}
static float ledge(V p,float k=1){float y=p.y*k+.35f*vn(p*.7f)+.12f*vn(p*2.3f);return .045f*sinf(y*9.f)+.03f*sinf(y*21.f)+.12f*(fbm(p*1.6f)-.5f);}
static M dArch(V p){M m;V q{p.x,p.y,p.z*1.18f};float d=bez(q,{-3.3f,-.8f,.1f},{-3.5f,4.7f,0},{.3f,5.1f,0},1.42f,.82f,7);d=smin(d,bez(q,{.3f,5.1f,0},{3.7f,4.9f,0},{3.3f,-.8f,-.1f},.82f,1.62f,7),.35f);
 d=smin(d,ell(q,{-3.9f,.1f,.5f},{2.0f,1.0f,1.7f}),.5f);d=smin(d,ell(q,{4.1f,.0f,.3f},{2.1f,.9f,1.7f}),.5f);d=smin(d,ell(q,{1.6f,5.7f,0},{1.5f,.55f,.8f}),.4f);d=smax(d+ledge(p),-p.y-.5f,.05f);m.add(d*.72f,FULL?strata(p):hex(0xd98f58),.93f,0,.04f);return m;}
static M dRock(V p){M m;float d;if(VAR==0){d=ell(p,{0,.25f,0},{1.05f,.72f,.78f});d=smin(d,ell(p,{.62f,.12f,.28f},{.62f,.45f,.52f}),.12f);d=smax(d,p.y-.74f,.18f);}else{d=cap(p,{0,-.3f,0},{.05f,1.35f,0},.62f,.34f);d=smin(d,ell(p,{.08f,1.95f,0},{1.15f,.62f,.95f}),.28f);d=smax(d,p.y-2.42f,.2f);d=smin(d,ell(p,{0,-.05f,0},{1.05f,.45f,.95f}),.3f);}
 d+=ledge(p,VAR?1.f:1.5f)+facet(p,1.3f,.07f);d=smax(d,-p.y-.3f,.04f);m.add(d*.75f,FULL?strata(p+V{3,.6f,1},VAR?1.f:1.5f):hex(0xd98f58),.93f,0,.03f);return m;}
// Date palm: a trunk with the scars of old leaves, and heavy bunches of dates. The leaves are made in desert.js
static M dTrunk(V p){M m;float t=cl(p.y/5.6f),x=.42f*t*t,r=hypotf(p.x-x,p.z),a=atan2f(p.z,p.x-x)/6.28318f;
 float v=p.y*3.6f,k=floorf(v),u=a*7+.5f*((int)k&1),e=fr(v),w=fabsf(fr(u)-.5f)*2;float sc=e*(1-.55f*w*w);float R=mix(.27f,.21f,t)+.16f*ss(.55f,0,p.y)+.10f*ss(5.0f,5.5f,p.y);
 float d=std::max(r-R-.075f*sc,std::max(-p.y-.25f,p.y-5.75f));m.add(d*.7f,FULL?mix(mix(hex(0x6e4a32),hex(0xb88a5c),sc),hex(0x4a3124),.6f*ss(.25f,0,e)):hex(0x8a6244),.95f,0,.01f);
 if(p.y>3.6f||FULL)for(int i=0;i<5;i++){float b=i*1.2566f+.3f;V o{.42f+cosf(b)*.18f,5.55f,sinf(b)*.18f},c{.42f+cosf(b)*.72f,4.62f-.12f*(i&1),sinf(b)*.72f};m.add(bez(p,o,{.42f+cosf(b)*.72f,5.75f,sinf(b)*.72f},c+V{0,.3f,0},.045f,.035f,6),hex(0xe8973a),.7f,0,.02f);
  if(len(p-c)<.9f){Cell q=cell(p*11.f);float g=ell(p,c,{.19f,.36f,.19f})-.05f*ss(.7f,.0f,q.f1);m.add(g*.8f,FULL?mix(mix(hex(0xb4541c),hex(0xf0a03a),q.id),hex(0x6a2a14),.6f*ss(.45f,.8f,q.f1)):hex(0xc8702a),.4f,0,.01f);}else m.add(len(p-c)-.45f,hex(0xc8702a),.4f,0,.01f);}
 return m;}
// A woven tent, open to +z. Cushions, a low table with a tea pot, a lamp that glows at night. The rug is made in desert.js
static float tentTop(float x,float z){float a=fabsf(x);float y=z>-.1f?mix(2.62f,2.02f,cl((z+.1f)/2.1f)):mix(2.62f,1.18f,cl((-.1f-z)/1.9f));float b=(a-1.5f)/.62f;return y+.24f*expf(-b*b)*ss(1.9f,.0f,fabsf(z+.1f))-.05f*a*a*.7f+.03f*sinf(x*7+z*2)*.4f;}
static V weave(float u,float v){float b=fr(v*.95f);V br=hex(0x6d3426),cr=hex(0xf7e6c4),oc=hex(0xe29a3c),rd=hex(0xb8402e);V c=br;if(b>.30f&&b<.42f)c=cr;if(b>.42f&&b<.62f){float z=fabsf(fr(u*1.6f)-.5f)*2;c=fabsf(z-(b-.42f)/.20f)<.28f?cr:rd;}if(b>.62f&&b<.74f)c=cr;if(b>.80f&&b<.86f)c=oc;return c*(.92f+.10f*vn({u*24,v*24,1}));}
static M dTent(V p){M m;V q{fabsf(p.x),p.y,p.z};V wd=hex(0x9a6a42),gd=hex(0xe8b23e);float h=tentTop(p.x,p.z);
 float roof=std::max(std::max((fabsf(p.y-h)-.045f)*.8f,q.x-3.05f),std::max(p.z-2.05f,-2.0f-p.z));m.add(roof,FULL?weave(p.x,p.z+.2f):hex(0x6d3426),.95f,0,.01f);
 {float sc=.20f+.09f*fabsf(sinf(p.x*3.6f));m.add(std::max(std::max(fabsf(p.z-2.03f)-.035f,q.x-3.05f),std::max(p.y-h-.02f,h-sc-p.y))*.8f,FULL?(p.y<h-sc+.07f?hex(0xf2b04a):hex(0xb8402e)):hex(0xb8402e),.95f,0,.01f);}
 {float fold=.035f*sinf(p.x*8);m.add(std::max(std::max(fabsf(p.z+1.97f+fold)-.045f,q.x-3.02f),std::max(p.y-h,-p.y-.1f))*.8f,FULL?weave(p.x*.8f,p.y*.8f+.5f):hex(0xb8402e),.95f,0,.02f);}
 {float fold=.035f*sinf(p.z*8);m.add(std::max(std::max(fabsf(q.x-2.98f+fold)-.045f,std::max(p.z-1.15f,-2.0f-p.z)),std::max(p.y-h,-p.y-.1f))*.8f,FULL?weave(p.z*.8f,p.y*.8f+.5f):hex(0xb8402e),.95f,0,.02f);}
 m.add(cap(q,{1.5f,0,-.1f},{1.5f,2.95f,-.1f},.055f,.045f),wd,.8f,0,.01f);m.add(cap(q,{2.95f,-.1f,1.98f},{2.95f,2.0f,1.98f},.055f,.045f),wd,.8f,0,.01f);m.add(cap(q,{2.95f,1.72f,2.0f},{4.0f,-.05f,2.9f},.026f,.026f),hex(0xf0dcb0),.9f,0,.005f);m.add(cap(q,{4.0f,-.1f,2.9f},{4.08f,.22f,3.0f},.05f,.04f),wd,.8f,0,.01f);
 {V k[4]={{-2.2f,.27f,-1.35f},{-1.35f,.25f,-1.45f},{1.45f,.25f,-1.45f},{2.25f,.27f,-1.2f}};unsigned kc[4]={0xf0912e,0x2f8f9a,0xd8486a,0xf2bf3f};for(int i=0;i<4;i++){V o=rx(ry(p-k[i],.3f*(i-1.5f)),.35f);m.add(ell(o,{0,0,0},{.44f,.30f,.17f})-.02f*ss(.2f,.0f,fabsf(o.z))*0,hex(kc[i]),.9f,0,.01f);}}
 {V o=p-V{.45f,0,-.35f};m.add(cyl(o,{0,.36f,0},.52f,.035f,.02f),gd,.25f,0,.005f);m.add(cyl(o,{0,.19f,0},.20f,.16f,.04f),wd,.7f,0,.02f);m.add(ell(o,{-.05f,.55f,0},{.15f,.17f,.15f}),hex(0xf4d27a),.22f,0,.01f);m.add(cap(o,{-.05f,.70f,0},{-.05f,.84f,0},.06f,.015f),gd,.25f,0,.02f);m.add(bez(o,{.05f,.50f,0},{.22f,.52f,0},{.26f,.70f,0},.035f,.02f,5),gd,.25f,0,.015f);m.add(tor(rx(o-V{-.21f,.56f,0},1.57f),{0,0,0},.08f,.10f,.016f),gd,.25f,0,.005f);for(int s:{0,1})m.add(cyl(o,{.24f-.10f*s,.44f,.22f+.05f*s},.05f,.05f,.02f),hex(0xfff6e6),.4f,0,.005f);}
 {V o=p-V{-1.0f,1.72f,1.0f};m.add(cap(o,{0,.22f,0},{0,.62f,0},.014f,.014f),wd,.7f,0,.005f);m.add(ell(o,{0,0,0},{.155f,.19f,.155f}),hex(0xffd98a),.14f,0,.004f);m.add(cyl(o,{0,-.19f,0},.12f,.035f,.02f),gd,.25f,0,.005f);m.add(ell(o,{0,.19f,0},{.14f,.075f,.14f}),gd,.25f,0,.005f);float a=fabsf(fr(atan2f(o.x,o.z)*.9549f)-.5f)*1.05f*hypotf(o.x,o.z);m.add(std::max(fabsf(ell(o,{0,0,0},{.165f,.20f,.165f}))-.012f,a-.018f),gd,.25f,0,.003f);}
 return m;}
static M dWell(V p){M m;V s1=hex(0xb98f66),s2=hex(0xe6c79a),mo=hex(0x8a6646),wd=hex(0x8f5f3a);float r=hypotf(p.x,p.z),a=atan2f(p.x,p.z);
 float row=p.y/.24f,k=floorf(row),u=a*1.75f+.5f*((int)k&1);float g=ss(.06f,.015f,std::min((.5f-fabsf(fr(row)-.5f))*.24f,(.5f-fabsf(fr(u)-.5f))*.57f));float ring=smax(fabsf(r-.98f)-.20f,std::max(p.y-.86f,-p.y-.2f),.05f);m.add(ring+.035f*g+.02f*fbm(p*5),FULL?mix(mix(s1,s2,h3((int)k,(int)floorf(u),5)),mo,.7f*g):s1,.92f,0,.01f);
 {float u2=a*1.59f,g2=ss(.05f,.01f,(.5f-fabsf(fr(u2)-.5f))*.63f);m.add(smax(fabsf(r-.98f)-.27f,fabsf(p.y-.92f)-.085f,.05f)+.03f*g2,FULL?mix(mix(s2,hex(0xf6e2bd),h3((int)floorf(u2),2,2)),mo,.6f*g2):s2,.9f,0,.01f);}
 m.add(std::max(r-.80f,fabsf(p.y-.30f)-.04f),hex(0x2f7f96),.06f,0,.005f);
 V q{fabsf(p.x),p.y,p.z};m.add(cap(q,{1.12f,-.1f,0},{1.06f,2.35f,0},.095f,.075f),wd,.85f,0,.02f);m.add(cap(q,{1.12f,1.55f,0},{.74f,2.12f,0},.045f,.045f),wd,.85f,0,.02f);m.add(cap(p,{-1.28f,2.22f,0},{1.28f,2.22f,0},.075f,.075f),FULL?mix(wd,hex(0xb98357),vn({p.x*3,p.y*20,p.z*20})):wd,.85f,0,.01f);
 {float rr=hypotf(p.y-2.22f,p.z);m.add(std::max(rr-.135f-.018f*sinf(p.x*70),fabsf(p.x)-.30f)*.7f,hex(0xe6cd96),.9f,0,.01f);}m.add(cap(p,{1.34f,2.22f,0},{1.34f,1.90f,.10f},.035f,.035f),wd,.8f,0,.01f);m.add(cap(p,{1.34f,1.90f,.10f},{1.56f,1.90f,.10f},.04f,.04f),wd,.8f,0,.01f);
 auto jar=[&](V c,float s,V col){V o=(p-c)*(1/s);float y=o.y;float R=.10f+.26f*sinf(cl(y/.72f)*2.75f+.15f);float d=std::max(hypotf(o.x,o.z)-R,std::max(-y,y-.78f));d=smin(d,tor(o,{0,.78f,0},.155f,.155f,.035f),.03f);d=std::max(d,-std::max(hypotf(o.x,o.z)-.12f,.6f-y));m.add(d*s*.8f,FULL?mix(col,hex(0xf6e0b8),ss(.03f,.02f,fabsf(y-.50f))+ss(.02f,.01f,fabsf(y-.58f))):col,.8f,0,.01f);};
 jar({-1.62f,-.02f,.62f},1.05f,hex(0xc8683a));jar({-1.98f,-.02f,.02f},.78f,hex(0xd98a4a));return m;}
static M dBucket(V p){M m;V w=hex(0xb07a48),ir=hex(0x5c5048);float r=hypotf(p.x,p.z),R=.17f+.06f*cl(p.y/.36f);float a=atan2f(p.x,p.z);float g=ss(.03f,.0f,fabsf(fr(a*1.9f)-.5f)*.3f);float d=std::max(r-R,std::max(-p.y,p.y-.36f));d=smax(d,-std::max(r-R+.035f,.05f-p.y),.01f);m.add(d,FULL?mix(w,hex(0x7a4e2c),g):w,.8f,0,.005f);for(float y:{.07f,.28f})m.add(std::max(fabsf(r-(.17f+.06f*y/.36f))-.014f,fabsf(p.y-y)-.022f),ir,.4f,0,.003f);m.add(std::max(r-.19f,fabsf(p.y-.29f)-.012f),hex(0x6fc3d8),.06f,0,.003f);{V o{p.x,p.y-.34f,p.z};float t=hypotf(hypotf(o.x,o.y)-.22f,o.z)-.013f;m.add(std::max(t,-o.y),ir,.4f,0,.005f);}return m;}
static M dFire(V p){M m;float r=hypotf(p.x,p.z);m.add(smax(r-.72f,fabsf(p.y-.0f)-.05f,.04f)-.03f*vn(p*8),FULL?mix(hex(0x4a4240),hex(0xb0a59a),vn(p*6)):hex(0x6a605a),.95f,0,.05f);for(int i=0;i<10;i++){float a=i*.6283f;V c{cosf(a)*.84f,.07f,sinf(a)*.84f};if(len(p-c)>.5f&&!FULL)continue;m.add(ell(ry(p-c,-a),{0,0,0},{.17f+.03f*rn(i),.16f+.05f*rn(i,2),.23f})+.03f*fbm(p*6),FULL?mix(hex(0xb9875c),hex(0xe8c598),rn(i,5))*(.85f+.3f*vn(p*7)):hex(0xc9a070),.92f,0,.01f);}
 for(int i=0;i<6;i++){float a=i*1.047f+.3f;V e{cosf(a)*.58f,.06f,sinf(a)*.58f},t{cosf(a+2.6f)*.09f,.62f+.05f*rn(i),sinf(a+2.6f)*.09f};float h;float d=capt(p,e,t,h)-.072f+.012f*sinf(h*30);m.add(d,FULL?mix(mix(hex(0x8a5a38),hex(0xb98357),vn({p.x*18,p.y*4,p.z*18})),hex(0x2a1f1c),ss(.35f,.85f,h)):hex(0x8a5a38),.92f,0,.01f);}return m;}
// Desert rose: a fat trunk that keeps water, and pink flowers
static void bloom5(M&m,V p,V at,V n,float s,V c,V c2,V mid,int N=5){V o0=p-at;float L=len(o0);if(L>s*2.4f&&!FULL){m.add(L-s*1.6f,c,.6f,0,.01f);return;}V x=norm(cross(V{0,1,.013f},n)),y=cross(n,x);V l{dot(o0,x),dot(o0,y),dot(o0,n)};for(int i=0;i<N;i++){V o=rx(rz(l,-i*6.28318f/N),-.35f);float e=ell(o,{0,s*.60f,0},{s*2.0f/N,s*.55f,s*.085f});m.add(e,FULL?mix(c2,c,ss(.25f*s,.75f*s,o.y)):c,.6f,0,.006f);}m.add(sph(l,{0,0,s*.10f},s*.19f),mid,.6f,0,.006f);}
static M dRose(V p){M m;V b=hex(0xa98a6c),b2=hex(0xd6bd98),g=hex(0x3f8a3e),g2=hex(0x9ad05a);auto bc=[&]{return FULL?mix(b,b2,fbm({p.x*6,p.y*3,p.z*6})):b;};float d=ell(p,{0,.22f,0},{.42f,.40f,.40f});d=smin(d,cap(p,{0,.4f,0},{.03f,.72f,0},.24f,.15f),.15f);for(int i=0;i<4;i++){float a=i*1.57f+.5f;d=smin(d,cap(p,{cosf(a)*.2f,.08f,sinf(a)*.2f},{cosf(a)*.52f,-.08f,sinf(a)*.52f},.14f,.06f),.12f);}m.add(std::max(d,-p.y-.12f),bc(),.8f,0,.03f);
 for(int i=0;i<7;i++){float a=i*.8976f+.2f,q=(i==6?.06f:.42f+.12f*rn(i)),h=1.02f+.30f*rn(i,3)+(i==6?.18f:0);V e{cosf(a)*q,h,sinf(a)*q};m.add(bez(p,{0,.62f,0},{cosf(a)*q*.8f,.74f,sinf(a)*q*.8f},e,.085f,.045f,6),bc(),.8f,0,.05f);V n=norm(V{cosf(a)*.55f,.85f,sinf(a)*.55f});
  if(len(p-e)<.6f||FULL){for(int j=0;j<6;j++){float c=j*1.047f+i;V o=ry(p-(e-V{0,.03f,0}),-c);float t,u;o=rx(o,1.15f);m.add(blade(o,.27f,.062f,.05f,.012f,t,u),FULL?mix(g,g2,t*.6f+.3f*ss(.014f,0,fabsf(u))):g,.5f,0,.006f);}}
  bloom5(m,p,e+n*.07f,n,.175f,hex(0xff3f7f),hex(0xffd9e4),hex(0xffd23f));if(i<4){float c=a+.7f;V n2=norm(V{cosf(c)*.9f,.5f,sinf(c)*.9f});bloom5(m,p,e+n2*.17f,n2,.15f,hex(0xff5f93),hex(0xfff0f3),hex(0xffd23f));}}return m;}
// Small flowers that open after rain, low on the sand
static M dBloom(V p){M m;V c=VAR==0?hex(0xffc21e):VAR==1?hex(0xc04ae0):hex(0xffffff),c2=VAR==0?hex(0xff8a1e):VAR==1?hex(0xf0b8ff):hex(0xfff0c0),mid=VAR==1?hex(0xffe04a):hex(0xe8761e);V g=hex(0x6f9a4a),g2=hex(0xb9d07a);for(int i=0;i<9;i++){float a=i*2.4f,q=.085f+.036f*i,h=.40f-.024f*i+.10f*rn(i,VAR);V e{cosf(a)*q,h,sinf(a)*q};m.add(bez(p,{cosf(a)*q*.3f,-.05f,sinf(a)*q*.3f},{cosf(a)*q*.5f,h*.6f,sinf(a)*q*.5f},e,.016f,.013f,5),g,.8f,0,.01f);V n=norm(V{cosf(a)*.5f*q/.3f,1,sinf(a)*.5f*q/.3f});bloom5(m,p,e,n,.125f,c,c2,mid,7);}
 for(int i=0;i<12;i++){float t,u;V o=rx(ry(p,-i*.5236f),1.12f-.25f*(i%3));m.add(blade(o,.42f,.045f,.06f,.013f,t,u),FULL?mix(g,g2,t):g,.7f,0,.008f);}return m;}
// A dry desert bush: thin bent twigs with tiny grey-green leaves
static M dShrub(V p){M m;for(int i=0;i<17;i++){float a=i*2.4f,q=.16f+.030f*i,h=.92f-.030f*i+.20f*rn(i);V b{cosf(a)*.05f,-.08f,sinf(a)*.05f},c{cosf(a)*q*.45f,h*.62f,sinf(a)*q*.45f},e{cosf(a)*q*1.35f,h,sinf(a)*q*1.35f};float t;float d=bez(p,b,c,e,.026f,.012f,5,&t);if(d>.35f&&!FULL)continue;m.add(d,FULL?mix(hex(0x8a6a48),hex(0xb9a274),t):hex(0x9a7c54),.9f,0,.01f);
 for(int j=0;j<8;j++){float u=.38f+.082f*j,w=j*2.4f+i;V k=mix(mix(b,c,u),mix(c,e,u),u);V o=k+V{cosf(w)*.055f,.03f,sinf(w)*.055f};m.add(ell(ry(p-o,w),{0,0,0},{.058f,.026f,.034f}),FULL?mix(hex(0x7f9450),hex(0xc9cf8a),rn(i,j)):hex(0x9aa860),.85f,0,.008f);}}return m;}
// Desert food: 0 a thorny acacia twig, 1 a bunch of dates, 2 grass with ripe seed heads, 3 leaves with a yellow flower
static M dFood(V p){M m;
 if(VAR==0){V b=hex(0x8a6a4c),b2=hex(0xc2a27c),g=hex(0x5c9640),g2=hex(0xb4d873);V k0{0,-.05f,0},k1{.10f,.38f,0},k2{-.04f,.84f,.04f};float t;float d=bez(p,k0,k1,k2,.034f,.015f,7,&t);m.add(d,FULL?mix(b,b2,vn({p.x*20,p.y*6,p.z*20})):b,.9f,0,.01f);
  for(int i=0;i<9;i++){float u=.16f+.095f*i,a=i*2.4f;V k=mix(mix(k0,k1,u),mix(k1,k2,u),u),o{cosf(a),.35f,sinf(a)};o=norm(o);V side=norm(cross(o,V{0,1,0}));
   for(int s:{-1,1})m.add(cap(p,k,k+norm(o+side*(.55f*s))*.17f,.013f,.003f),hex(0xfff6e2),.5f,0,.006f);
   V e=k+o*.25f+V{0,.05f,0};m.add(cap(p,k,e,.011f,.008f),b,.9f,0,.006f);if(len(p-e)<.3f||FULL)for(int j=0;j<6;j++){V c=mix(k,e,.36f+.13f*j);for(int s:{-1,1}){V w=c+side*(.055f*s)+V{0,.012f,0};m.add(ell(ry(p-w,atan2f(o.x,o.z)),{0,0,0},{.052f,.013f,.030f}),FULL?mix(g,g2,.25f+.6f*rn(i,j)):g,.7f,0,.004f);}}}
 }else if(VAR==1){V st=hex(0xe0a04a);m.add(bez(p,{0,.80f,0},{.02f,.62f,0},{0,.40f,0},.036f,.028f,5),st,.7f,0,.01f);for(int i=0;i<19;i++){float a=i*2.4f,y=.50f-.022f*i,q=.10f+.13f*sinf(cl(i/18.f)*2.5f+.35f);V c{cosf(a)*q,y,sinf(a)*q};m.add(cap(p,{0,y+.13f,0},c+V{0,.06f,0},.010f,.008f),st,.7f,0,.006f);
   V o=rz(ry(p-c,a),-.25f);m.add(ell(o,{0,0,0},{.062f,.098f,.062f})+(FULL?.004f*sinf(atan2f(o.z,o.x)*7+o.y*9):0),FULL?mix(mix(hex(0x9a4314),hex(0xd9822c),rn(i,2)),hex(0xffd08a),.45f*ss(.03f,.09f,o.y)):hex(0xb4601e),.28f,0,.004f);}
 }else if(VAR==2){V g=hex(0x7fa53e),g2=hex(0xe2cf6c);for(int i=0;i<15;i++){float a=i*2.4f,r=.017f*i,h=.56f+.18f*rn(i);V e{cosf(a)*(r*1.35f+.06f),h,sinf(a)*(r*1.35f+.06f)};float t;m.add(bez(p,{cosf(a)*r*.6f,0,sinf(a)*r*.6f},{cosf(a)*r*.35f,.28f,sinf(a)*r*.35f},e,.020f,.010f,5,&t),FULL?mix(g,g2,t):g,.85f,0,.006f);
   if(i%2==0){V n=norm(V{cosf(a)*.35f,1,sinf(a)*.35f});for(int j=0;j<7;j++){float b=j*2.4f;V c=e+n*(.036f*j-.02f)+V{cosf(b)*.026f,0,sinf(b)*.026f};m.add(ell(p,c,{.026f,.036f,.026f}),FULL?mix(hex(0xc98a2e),hex(0xffdf86),rn(i,j)):hex(0xe8b64a),.6f,0,.005f);}}}
  m.add(tor(p,{0,.26f,0},.095f,.095f,.026f),hex(0xc98a3a),.8f,0,.01f);
 }else{V g=hex(0x3f9440),g2=hex(0xa6dc62);for(int i=0;i<9;i++){float t,u;V o=rx(ry(p-V{0,.02f,0},-i*.698f),i<6?.62f:.25f);m.add(blade(o,i<6?.46f:.52f,.105f,.10f,.013f,t,u),FULL?mix(mix(g,g2,.35f*t+.35f*rn(i)),hex(0xd8f0a0),.7f*ss(.014f,.003f,fabsf(u))):g,.6f,0,.008f);}
  for(int k=0;k<2;k++){V e=k?V{-.13f,.50f,.10f}:V{.09f,.63f,.02f};m.add(bez(p,{0,0,0},{0,.3f,0},e,.018f,.015f,5),g,.7f,0,.01f);V n=norm(k?V{-.4f,.7f,.6f}:V{.25f,.75f,.6f});bloom5(m,p,e,n,k?.15f:.19f,hex(0xffcf26),hex(0xff9a1e),hex(0xe8691e),8);}}
 return m;}
// Home of the meerkats: a low heap of dug-out sand with a dark round hole that opens upwards and to the front
static M dBurrow(V p){M m;V s1=hex(0xd59a55),s2=hex(0xf4cf90);float r=hypotf(p.x,p.z*1.08f),a=atan2f(p.x,p.z);float top=.30f*expf(-(r-.62f)*(r-.62f)/.075f)*(1-.42f*ss(.2f,1,cosf(a)))-.12f*ss(.95f,1.45f,r)+.05f*(fbm(p*2.6f)-.5f)*ss(1.4f,.9f,r);
 m.add(smax(p.y-top,-p.y-.22f,.02f)*.7f,FULL?mix(mix(s1,s2,fbm(p*4)),hex(0x9a6232),ss(.62f,.44f,r)*.8f):s1,.95f,0,.02f);m.cutc(ell(p,{0,.06f,0},{.44f,.30f,.41f}),hex(0x2a170d),.95f,.05f);
 for(int i=0;i<7;i++){float b=i*.93f+.5f,q=.98f+.22f*rn(i);V c{cosf(b)*q,.0f,sinf(b)*q};m.add(ell(ry(p-c,b),{0,0,0},{.09f+.05f*rn(i,2),.07f,.08f}),FULL?mix(hex(0xc58a58),hex(0xf0cfa0),rn(i,4)):s2,.9f,0,.01f);}return m;}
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
 {"iEngine",iEngine,{-1.1f,.1f,-2.6f},{1.1f,3.2f,2.8f},.020f,2,0},{"iWagon0",iWagon,{-1.1f,.3f,-1.75f},{1.1f,3.0f,2.0f},.020f,2,0},{"iWagon1",iWagon,{-1.1f,.3f,-1.75f},{1.1f,3.0f,2.0f},.020f,2,1},{"iWagon2",iWagon,{-1.1f,.3f,-1.75f},{1.1f,3.0f,2.0f},.020f,2,2},{"iWheel",iWheel,{-.25f,-1.08f,-1.08f},{.25f,1.08f,1.08f},.022f,2,0},{"iTunnel",iTunnel,{-8.6f,-1.f,-9.8f},{8.6f,8.6f,9.8f},.075f,4,0},{"iStation",iStation,{-1.8f,-.1f,-4.6f},{2.4f,4.0f,4.6f},.030f,2.5f,0}, \
 {"dArch",dArch,{-6.3f,-.7f,-2.4f},{6.5f,6.6f,2.4f},.055f,4,0},{"dRock0",dRock,{-1.4f,-.4f,-1.1f},{1.5f,1.1f,1.1f},.026f,3,0},{"dRock1",dRock,{-1.4f,-.4f,-1.2f},{1.5f,2.8f,1.2f},.028f,3,1},{"dTrunk",dTrunk,{-.9f,-.3f,-1.1f},{1.5f,6.0f,1.1f},.022f,2,0}, \
 {"dTent",dTent,{-4.3f,-.12f,-2.2f},{4.3f,3.2f,3.2f},.022f,2.5f,0},{"dWell",dWell,{-2.5f,-.25f,-1.35f},{1.75f,2.55f,1.35f},.018f,2,0},{"dBucket",dBucket,{-.3f,-.05f,-.3f},{.3f,.62f,.3f},.009f,1.3f,0},{"dFire",dFire,{-1.15f,-.12f,-1.15f},{1.15f,.85f,1.15f},.015f,2,0}, \
 {"dShrub",dShrub,{-1.1f,-.12f,-1.1f},{1.1f,1.3f,1.1f},.013f,1.6f,0},{"dRose",dRose,{-1.0f,-.15f,-1.0f},{1.0f,1.75f,1.0f},.012f,1.6f,0},{"dBloom0",dBloom,{-.62f,-.06f,-.62f},{.62f,.68f,.62f},.0095f,1.4f,0},{"dBloom1",dBloom,{-.62f,-.06f,-.62f},{.62f,.68f,.62f},.0095f,1.4f,1},{"dBloom2",dBloom,{-.62f,-.06f,-.62f},{.62f,.68f,.62f},.0095f,1.4f,2}, \
 {"f_thorn",dFood,{-.42f,-.1f,-.42f},{.42f,1.0f,.42f},.0065f,1.2f,0},{"f_dates",dFood,{-.38f,-.1f,-.38f},{.38f,.86f,.38f},.008f,1.3f,1},{"f_seedgrass",dFood,{-.52f,-.05f,-.52f},{.52f,1.0f,.52f},.0085f,1.3f,2},{"f_bloomleaf",dFood,{-.62f,-.06f,-.62f},{.62f,.86f,.62f},.009f,1.3f,3},{"dBurrow",dBurrow,{-1.6f,-.25f,-1.5f},{1.6f,.5f,1.5f},.017f,2,0},
