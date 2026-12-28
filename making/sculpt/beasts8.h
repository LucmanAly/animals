// New animals of Step M: savanna, jungle, ice. The same house style as beasts7.h, with its rcone, tube, leg2 and plume.

// ---- the savanna
// a white rhino: heavy, soft folds before the hips and behind the shoulders, a broad flat mouth for grass, two horns (the calf: one small knob)
static M rhino(V p){BSYM V g1=hex(0x9b9490),g2=hex(0xbab1aa),g3=hex(0x7a716e),pk=hex(0xd6a69e),hn=hex(0x6a5a4c),hl=hex(0xb7a68e),nl=hex(0x8d8073);KH=0;KS=.4f;
 auto wr=[&](V p)->float{if(!DET&&!FULL)return 0;float a=1-fabsf(2*vn({p.x*11,p.y*17,p.z*11})-1),b=1-fabsf(2*vn({p.x*26+3,p.y*19,p.z*26})-1);return .0013f*a*a*a*a*a+.0016f*b*b*b*b*b;};
 // the folds: soft furrows with a round lip on one side
 auto fold=[&](V p)->float{auto f=[&](float d,float w){return expf(-d*d/(w*w))-.45f*expf(-(d-.055f)*(d-.055f)/(w*w*1.6f));};float s=.95f-p.y;float a=f(p.z-(.10f+.10f*sinf(p.y*3.2f)),.022f)*ss(.55f,.75f,p.y)*ss(1.50f,1.25f,p.y),b=f(p.z+(.52f+.16f*s),.022f)*ss(.60f,.78f,p.y)*ss(1.42f,1.2f,p.y);return .020f*(a+b);};
 V c=g1;float k=0;if(FULL){k=wr(p)/.0060f;c=mix(mix(g1,g2,fbm(p*3)*.9f),g3,cl(k*.6f)+.30f*cl(fold(p)/.02f));c=mix(c,hex(0xb8a48c),.30f*ss(.55f,.05f,p.y)*vn(p*3));c=mix(c,g2,.35f*ss(.75f,.50f,p.y));}
 float b=ell(p,{0,.98f,-.16f},{.480f,.450f,.76f});b=smin(b,ell(p,{0,1.03f,.38f},{.410f,.440f,.35f}),.16f);b=smin(b,ell(p,{0,1.33f,.40f},{.200f,.170f,.27f}),.16f);b=smin(b,ell(q,{.15f,1.00f,-.62f},{.310f,.400f,.31f}),.12f);b=smin(b,ell(p,{0,.80f,-.10f},{.385f,.320f,.60f}),.12f);m.add(b+fold(p)+wr(p),c,.78f,1,.13f,-1,.20f);
 float nr=0;if(DET||FULL){float a=.5f+.5f*sinf((p.z+.35f*p.y)*46.f);nr=.010f*powf(a,8.f)*ss(1.30f,1.10f,p.y)*ss(.45f,.55f,p.z);}
 m.add(tube(p,{0,1.14f,.46f},{0,1.24f,.70f},{0,1.16f,.94f},.345f,.265f)+nr+wr(p),c,.78f,2,.20f,-1,.22f);
 {float h=ell(p,{0,1.150f,1.020f},{.255f,.265f,.290f});h=smin(h,ell(q,{.120f,1.050f,1.080f},{.150f,.160f,.190f}),.08f);h=smin(h,cap(p,{0,1.080f,1.18f},{0,.965f,1.430f},.190f,.150f),.10f);h=smin(h,ell(p,{0,.940f,1.480f},{.176f,.120f,.120f}),.07f);h=smin(h,ell(p,{0,.835f,1.300f},{.145f,.085f,.230f}),.05f);h=smin(h,ell(p,{0,1.120f,1.440f},{.110f,.085f,.110f}),.06f);h=smin(h,ell(p,{0,1.290f,1.210f},{.105f,.080f,.115f}),.07f);
  h=smax(h,-sph(q,{.206f,1.200f,1.205f},.054f),.024f);h=smax(h,-ell(rz(q-V{.128f,1.000f,1.545f},.5f),{0,0,0},{.030f,.040f,.032f}),.014f);
  V hc=c;if(FULL){hc=mix(mix(g1,g2,fbm(p*4)),g3,cl(k*.45f));hc=mix(hc,pk,.40f*ss(.05f,-.02f,ell(p,{0,.885f,1.50f},{.16f,.055f,.11f})));hc=mix(hc,g3,.7f*ss(.012f,-.012f,ell(rz(q-V{.128f,1.000f,1.545f},.5f),{0,0,0},{.026f,.036f,.045f})));}
  // two furrows under the eye
  float fu=0;if(DET||FULL)for(int i=0;i<2;i++){float r=len(V{(q.x-.206f)*.6f,q.y-1.200f,q.z-1.205f})-(.092f+.034f*i);fu+=.006f*expf(-r*r/.00012f)*ss(1.20f,1.15f,p.y);}
  m.add(h+wr(p)+fu,hc,.72f,3,.08f,-1,.14f);lids(m,q,{.198f,1.202f,1.178f},.054f,.02f,.84f,.84f,mix(g1,g3,.35f),3,.012f);
  mouth(m,p,{.H={0,1.00f,.98f},.C={0,.910f,1.230f},.P={0,.868f,1.560f},.gap=.006f,.lip=.030f,.up=.046f,.dn=.038f,.back=.06f,.soft=.046f,.tw=.085f,.th=.028f});
  // horns: rough fibres at the foot, smooth and lighter towards the tip
  auto horn=[&](V a,V mid,V e,float r0,float r1){float t,d=tube(p,a,mid,e,r0,r1,&t);float rg=DET?.004f*sinf(atan2f(p.x,p.z-a.z)*14.f+3*vn(p*20))*ss(.55f,.05f,t):0;V cc=hn;if(FULL){cc=mix(hn,hl,ss(.15f,.75f,t)*.8f);cc=mix(cc,cc*.72f,.6f*fur({p.x,p.y*.5f,p.z},26,.3f)*ss(.8f,.1f,t));}m.add(d+rg,cc,.48f,3,.016f,-1,.020f);};
  if(BABY)horn({0,1.120f,1.500f},{0,1.190f,1.530f},{0,1.235f,1.535f},.066f,.040f);else{horn({0,1.120f,1.480f},{0,1.380f,1.700f},{0,1.720f,1.560f},.108f,.018f);horn({0,1.300f,1.245f},{0,1.430f,1.330f},{0,1.560f,1.290f},.082f,.024f);}
  // ears: trumpets on a stalk, a fringe of hair on the rim
  {V e=rx(rz(ry(q-V{.170f,1.350f,.880f},.55f),-.38f),-.10f);if(FULL||len(e)<.5f){float y=e.y;float w=.080f*sqrtf(cl(1-powf(fabsf(y-.135f)/.150f,2.6f)));float d=smax(smax(fabsf(e.x)-w,fabsf(y-.135f)-.150f,.04f),fabsf(e.z)-.056f,.03f);d=smax(d,-ell(e,{0,.150f,.060f},{.056f,.120f,.056f}),.014f);d=smin(d,cap(e,{0,-.06f,-.01f},{0,.05f,0},.052f,.050f),.04f);m.add(d+wr(p),FULL?mix(mix(c,pk,.55f*ss(.010f,-.012f,ell(e,{0,.150f,.052f},{.054f,.115f,.056f}))),g3,.8f*ss(.235f,.275f,y)):c,.8f,LR(16),.035f,-1,.05f);}}}
 leg2(m,p,q,{.250f,.84f,.42f},{.262f,.58f,.40f},{.262f,.40f,.42f},{.262f,.13f,.40f},.220f,.142f,.134f,.128f,c,4,6,false,20,.78f,.002f);leg2(m,p,q,{.245f,.88f,-.58f},{.310f,.62f,-.44f},{.270f,.40f,-.68f},{.270f,.13f,-.62f},.285f,.148f,.130f,.126f,c,8,10,true,20,.78f,.002f);
 // three broad toes
 for(int j=0;j<2;j++){V o=q-(j?V{.270f,0,-.62f}:V{.262f,0,.40f});int bn=LR(j?10:6);float d=smax(hypotf(o.x,o.z-.012f)-(.158f-.12f*cl(o.y)),smax(-o.y,o.y-.12f,.02f),.03f);m.add(d+wr(p),c,.78f,bn,.03f);for(int i=0;i<3;i++){float an=(i-1)*.80f;V d2=V{sinf(an)*.142f,.040f,.012f+cosf(an)*.142f};m.add(smax(ell(o,d2,{.050f,.050f,.036f}),-o.y,.008f),nl,.42f,bn,.008f);}}
 // the tail: thin, a brush at the end
 KS=.3f;m.add(tube(p,{0,1.22f,-.90f},{0,1.10f,-1.06f},{0,.82f,-1.05f},.050f,.024f),c,.8f,12,.05f);KH=1;m.add(cap(p,{0,.82f,-1.05f},{0,.66f,-1.05f},.030f,.034f)-.018f*fur(p,22,.4f),g3,.9f,13,.03f);KS=KH=0;return m;}
static M rcalf(V p){BABY=true;M m=rhino(p);BABY=false;return m;}

// a cheetah: a small round head, deep chest, slim waist, long legs. Spots are single and full; a dark tear runs from the eye to the mouth. The cub has a pale mane down its back
static float spots(V p,float f,float r){Cell k=cell({p.x*f+3,p.y*f*.92f,p.z*f*.86f},.62f);return ss(r+.05f,r-.05f,k.f1*(1.f+.35f*(k.id-.5f)));}
static M cheetah(V p){BSYM V t1=hex(0xdf9f4e),t2=hex(0xf2c47c),cr=hex(0xfff4de),dk=hex(0x241a18),pk=hex(0xc27068),mn=hex(0xd9cdbb);KH=.6f;KS=.7f;
 auto sh=[&](V p){return shag(p,30,.0026f);};
 V c=t1;if(FULL){c=mix(t1,t2,.45f*fbm(p*5)+.40f*ss(1.12f,.82f,p.y));float be=ss(.80f,.70f,p.y)*ss(.13f,.0f,q.x-.07f);c=mix(c,cr,be*.9f);float lim=ss(.10f,.22f,p.y),big=spots(p,11.5f,.33f)*ss(.62f,.72f,p.y),sm=spots(p+V{4,2,7},17.f,.30f)*ss(.70f,.60f,p.y)*lim;c=mix(c,dk,.94f*std::max(big,sm)*(1-be*.85f));}
 float b=ell(p,{0,1.00f,-.14f},{.200f,.215f,.60f});b=smin(b,ell(p,{0,.97f,.36f},{.225f,.300f,.31f}),.12f);b=smin(b,ell(q,{.07f,1.00f,-.54f},{.165f,.225f,.25f}),.09f);m.add(b+sh(p),c,.88f,1,.10f,-1,.16f);
 m.add(tube(p,{0,1.10f,.46f},{0,1.28f,.60f},{0,1.38f,.74f},.200f,.158f)+sh(p),c,.88f,2,.13f,-1,.17f);
 {float h=ell(p,{0,1.470f,.830f},{.222f,.208f,.212f});h=smin(h,ell(q,{.105f,1.395f,.900f},{.118f,.108f,.120f}),.06f);h=smin(h,cap(p,{0,1.470f,.94f},{0,1.395f,1.065f},.088f,.066f),.05f);h=smin(h,ell(q,{.044f,1.345f,1.055f},{.076f,.064f,.070f}),.032f);h=smin(h,ell(p,{0,1.280f,1.000f},{.086f,.058f,.090f}),.04f);h=smax(h,-sph(q,{.108f,1.492f,1.010f},.056f),.022f);
  V hc=c;if(FULL){hc=mix(t1,t2,.4f+.4f*fbm(p*6));hc=mix(hc,cr,ss(.03f,-.012f,ell(q,{.042f,1.305f,1.060f},{.100f,.075f,.10f})));hc=mix(hc,cr,.85f*ss(.030f,.004f,len(q-V{.105f,1.575f,1.000f})-.020f)+.7f*ss(.03f,0,len(q-V{.140f,1.425f,1.00f})-.022f));
   float s=spots(p+V{1,5,2},25.f,.27f)*ss(1.520f,1.560f,p.y)*ss(1.00f,.94f,p.z);s=std::max(s,spots(p+V{1,5,2},22.f,.26f)*ss(.94f,.86f,p.z)*ss(.10f,.14f,q.x)*ss(1.32f,1.36f,p.y));hc=mix(hc,dk,.9f*s);
   // the tear: from the inner corner of the eye, past the nose, to the corner of the mouth
   V a{.066f,1.470f,1.06f},m1{.080f,1.390f,1.08f},e{.108f,1.325f,1.03f};V w{q.x,p.y,0};auto sg=[&](V u,V v){u.z=v.z=0;return cap(w,u,v,0,0);};float td=std::min(sg(a,m1),sg(m1,e));hc=mix(hc,dk,.95f*ss(.015f,.009f,td)*(p.z>.93f));
   for(int i=0;i<3;i++)for(int j=0;j<3;j++)hc=mix(hc,dk,.65f*ss(.007f,.003f,hypotf(q.x-(.050f+.018f*j),p.y-(1.352f-.017f*i-.004f*j)))*(p.z>1.02f)*(p.y>1.305f));}
  m.add(h+shag(p,36,.002f),hc,.86f,3,.05f,-1,.10f);lids(m,q,{.102f,1.490f,.984f},.056f,.10f,.80f,.80f,mix(t1,dk,.45f),3,.010f);if(FULL)m.paint(.80f*ss(.015f,.006f,len(q-V{.102f,1.490f,.984f})-.070f)*ss(.96f,1.01f,p.z)*ss(1.515f,1.480f,p.y),dk);
  KH=0;{V o=p-V{0,1.408f,1.122f};float n=smax(ell(o,{0,0,0},{.050f,.032f,.030f}),-ell(V{fabsf(o.x),o.y,o.z},{.030f,-.012f,.030f},{.012f,.009f,.011f}),.006f);m.add(n,hex(0x4a2a28),.30f,3,.010f);}if(FULL)m.paint(ss(.005f,.002f,q.x)*ss(1.322f,1.335f,p.y)*ss(1.392f,1.378f,p.y)*(p.z>1.07f),dk);
  mouth(m,p,{.H={0,1.370f,.860f},.C={0,1.312f,.965f},.P={0,1.294f,1.128f},.lip=.018f,.up=.036f,.dn=.028f,.bow=.5f,.soft=.034f,.tw=.044f,.th=.018f,.open=.85f});KH=.6f;}
 // small round ears, dark behind
 {V e=ry(rz(q-V{.158f,1.625f,.770f},-.55f),.30f);if(FULL||len(e)<.4f){float r=ell(e,{0,.022f,0},{.076f,.074f,.034f});r=smax(r,-ell(e,{0,.028f,.028f},{.052f,.050f,.028f}),.012f);m.add(r+shag(p,34,.003f),FULL?mix(mix(t2,dk,ss(.004f,-.012f,e.z)*ss(-.02f,.02f,e.y)*.9f),cr,ss(.004f,.016f,e.z)*.85f):t1,.86f,LR(16),.024f,-1,.04f);}}
 leg2(m,p,q,{.135f,.92f,.40f},{.142f,.66f,.37f},{.144f,.46f,.39f},{.144f,.10f,.38f},.128f,.074f,.066f,.060f,c,4,6,false,28,.88f,.002f);leg2(m,p,q,{.130f,.98f,-.54f},{.182f,.70f,-.36f},{.154f,.44f,-.70f},{.154f,.10f,-.63f},.172f,.076f,.062f,.058f,c,8,10,true,28,.88f,.002f);paw(m,q,{.144f,0,.38f},.076f,t2,dk,6);paw(m,q,{.154f,0,-.63f},.074f,t2,dk,10);
 // the tail: long, rings and a white tip
 {auto tc=[&](float s){V x=c;if(FULL){float r=ss(-.15f,.25f,sinf(s*34.f));x=mix(t2,dk,.92f*r*ss(.35f,.5f,s)+(s<.4f?spots(p,15.f,.30f):0));x=mix(x,cr,ss(.93f,.97f,s));}return x;};float u,d=tube(p,{0,1.10f,-.72f},{0,1.10f,-1.04f},{0,.72f,-1.12f},.052f,.046f,&u);m.add(d+sh(p),tc(u*.55f),.88f,12,.06f);d=tube(p,{0,.75f,-1.12f},{0,.42f,-1.18f},{0,.46f,-1.46f},.047f,.052f,&u);m.add(d+shag(p,22,.006f),tc(.55f+.45f*u),.88f,13,.03f);}
 if(BABY){KH=1;float d=ell(p,{0,1.170f,-.10f},{.130f,.130f,.60f});d=smin(d,tube(p,{0,1.24f,.40f},{0,1.42f,.52f},{0,1.62f,.68f},.115f,.105f),.10f);d=smin(d,ell(p,{0,1.655f,.800f},{.100f,.045f,.120f}),.05f);float f=.030f*fur({p.x,p.y*.8f,p.z*.5f},16,.35f)+(DET?.012f*fur(p,36,.35f):0);V x=FULL?mix(hex(0xb5a792),hex(0xf3ebdc),fur({p.x,p.y*.8f,p.z*.5f},16,.35f)):mn;float o0=m.d;(void)o0;m.add(d-f,x,.95f,p.z>.72f?3:p.z>.42f?2:1,.03f,.05f,.12f);}
 KS=KH=0;return m;}
static M ccub(V p){BABY=true;M m=cheetah(p);BABY=false;return m;}

static void MORESAV(std::vector<Creature>&L){
 for(int k=0;k<2;k++)L.push_back({k?"rcalf":"rhino",k?rcalf:rhino,{-.70f,-.03f,-1.20f},{.70f,k?1.72f:1.80f,1.78f},BN({0,.98f,0},{0,1.16f,.52f},{0,1.16f,.90f},{.250f,.86f,.42f},{.262f,.40f,.42f},{.245f,.88f,-.58f},{.270f,.40f,-.68f},{0,1.22f,-.88f},{0,.98f,-1.05f},{0,1.00f,.98f},{.170f,1.350f,.88f})});
 for(int k=0;k<2;k++)L.push_back({k?"ccub":"cheetah",k?ccub:cheetah,{-.42f,-.03f,-1.58f},{.42f,1.82f,1.28f},BN({0,1.0f,0},{0,1.12f,.46f},{0,1.38f,.72f},{.135f,.92f,.40f},{.144f,.46f,.39f},{.130f,.98f,-.54f},{.154f,.44f,-.70f},{0,1.10f,-.72f},{0,.74f,-1.12f},{0,1.370f,.86f},{.158f,1.620f,.77f})});
}
