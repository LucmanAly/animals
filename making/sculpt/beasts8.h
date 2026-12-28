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

// ---- the jungle
// a gorilla: walks on its knuckles, high shoulders, a silver back, a bare dark face with a heavy (but kind) brow
static M gorilla(V p){BSYM V f1=hex(0x3c3638),f2=hex(0x6a6062),sv=hex(0xb9b2b0),sk=hex(0x5a4c4a),sk2=hex(0x7d6a64),dk=hex(0x231d1e),nl=hex(0x8d7c74);KH=1;KS=0;
 auto sh=[&](V p,float a=.012f){return shag(p,18,a);};
 V c=f1;if(FULL){c=mix(f1,f2,.70f*fur(p,13,.34f)+.12f*vn(p*3));if(!BABY)c=mix(c,mix(sv*.72f,sv,fur(p,13,.34f)),ss(.98f,1.16f,p.y+.10f*vn(p*4)-.30f*q.x)*ss(.24f,.02f,p.z)*.92f);}
 float b=ell(rx(p-V{0,.98f,-.10f},-.18f),{0,0,0},{.350f,.350f,.56f});b=smin(b,ell(p,{0,1.10f,.30f},{.400f,.400f,.34f}),.16f);b=smin(b,ell(p,{0,.86f,-.44f},{.320f,.320f,.29f}),.14f);b=smin(b,ell(p,{0,.84f,.02f},{.310f,.270f,.40f}),.12f);m.add(b+sh(p),c,.92f,1,.12f,-1,.18f);
 m.add(tube(p,{0,1.22f,.34f},{0,1.34f,.44f},{0,1.44f,.54f},.300f,.225f)+sh(p),c,.92f,2,.14f,-1,.18f);
 {float cr=BABY?0:1;float h=ell(p,{0,1.560f,.660f},{.262f,.262f,.250f});if(cr>0)h=smin(h,ell(p,{0,1.735f,.585f},{.125f,.125f,.170f}),.10f);h=smin(h,ell(q,{.150f,1.450f,.690f},{.130f,.130f,.140f}),.07f);m.add(h+sh(p,.009f),c,.92f,3,.06f,-1,.12f);KH=.1f;KS=.7f;
  float f=ell(q,{.086f,1.565f,.800f},{.118f,.108f,.100f});f=smin(f,ell(p,{0,1.430f,.850f},{.158f,.118f,.115f}),.06f);f=smin(f,cap(q,{.030f,1.652f,.868f},{.135f,1.645f,.825f},.046f,.038f),.04f);f=smin(f,ell(p,{0,1.505f,.915f},{.060f,.080f,.050f}),.04f);f=smax(f,-sph(q,{.098f,1.572f,.920f},.054f),.018f);
  V fc=sk;if(FULL){fc=mix(sk,sk2,.55f*ss(.04f,-.03f,ell(p,{0,1.405f,.90f},{.15f,.09f,.10f}))+.35f*vn(p*9));}
  m.add(f,fc,.55f,3,.018f,.008f);lids(m,q,{.094f,1.572f,.884f},.052f,.03f,.88f,.86f,sk,3,.009f);
  // the nose: two broad wings, like a heart
  {V o=q-V{.040f,1.478f,.960f};float n=ell(o,{0,0,0},{.050f,.036f,.034f});n=smin(n,ell(p,{0,1.505f,.955f},{.034f,.040f,.030f}),.025f);n=smax(n,-ell(o,{.004f,-.008f,.032f},{.020f,.014f,.022f}),.008f);V nc=mix(sk,dk,.55f);if(FULL)nc=mix(nc,hex(0x120d0d),ss(.010f,-.004f,ell(o,{.004f,-.008f,.030f},{.019f,.013f,.024f})));m.add(n,nc,.36f,3,.014f,.006f);}
  mouth(m,p,{.H={0,1.46f,.66f},.C={0,1.392f,.800f},.P={0,1.388f,.962f},.w=.112f,.gap=.005f,.lip=.022f,.up=.036f,.dn=.030f,.bow=1.0f,.soft=.036f,.deep=.18f,.tw=.058f,.th=.022f,.tl=.085f,.open=.85f});
  V e=ry(q-V{.262f,1.540f,.640f},.40f);float r=ell(e,{.022f,0,0},{.052f,.066f,.028f});r=smax(r,-ell(e,{.026f,0,.026f},{.034f,.044f,.022f}),.010f);m.add(r,sk,.6f,LR(16),.012f);KS=0;}
 KH=1;
 leg2(m,p,q,{.335f,1.10f,.34f},{.425f,.70f,.36f},{.400f,.44f,.42f},{.375f,.13f,.42f},.200f,.140f,.132f,.085f,c,4,6,false,18,.92f,.012f);leg2(m,p,q,{.215f,.80f,-.40f},{.325f,.56f,-.24f},{.275f,.32f,-.50f},{.270f,.10f,-.44f},.225f,.132f,.112f,.085f,c,8,10,true,18,.92f,.012f);
 // hands stand on the knuckles; feet are long and flat
 KH=0;KS=.5f;{V o=q-V{.372f,0,.430f};int bn=LR(6);m.add(ell(o,{0,.105f,.010f},{.088f,.070f,.080f}),sk,.6f,bn,.04f);for(int i=0;i<4;i++){float x=(i-1.5f)*.043f;m.add(cap(o,{x,.105f,.050f},{x*1.08f,.052f,.105f},.034f,.032f),sk,.6f,bn,.012f);m.add(cap(o,{x*1.08f,.050f,.105f},{x*1.05f,.030f,.040f},.030f,.026f),sk,.6f,bn,.012f);}m.add(cap(o,{-.075f,.100f,.0f},{-.095f,.050f,.055f},.028f,.024f),sk,.6f,bn,.014f);}
 {V o=q-V{.272f,0,-.42f};int bn=LR(10);m.add(ell(o,{0,.052f,.045f},{.080f,.050f,.140f}),sk,.6f,bn,.03f);for(int i=0;i<4;i++){float x=(i-1.5f)*.036f;m.add(cap(o,{x,.050f,.13f},{x*1.3f,.032f,.225f-.014f*fabsf(i-1.f)},.027f,.023f),sk,.6f,bn,.012f);}m.add(cap(o,{-.060f,.045f,.05f},{-.115f,.032f,.115f},.028f,.024f),sk,.6f,bn,.014f);}
 KS=KH=0;return m;}
static M gbaby(V p){BABY=true;M m=gorilla(p);BABY=false;return m;}

// a toco toucan: black, a white bib, blue skin round the eye, and the huge bright bill
static M toucan(V p){BSYM V bk=hex(0x26242c),bk2=hex(0x4c4a5a),wh=hex(0xfffaf0),cr=hex(0xffe9b8),og=hex(0xff8a1c),og2=hex(0xffb63a),rd=hex(0xe2391f),bl=hex(0x2f8fe8),tip=hex(0x1c191d),ft=hex(0x6c88a8);KH=.6f;
 float an=atan2f(p.x,p.z+.02f),fv=FULL||DET?plume(an*.26f,2.f-p.y,9.f):0;
 float b=ell(rx(p-V{0,.60f,-.02f},.22f),{0,0,0},{.240f,.365f,.240f});b=smin(b,ell(p,{0,.96f,.07f},{.185f,.230f,.180f}),.12f);
 V bc=bk;if(FULL){bc=mix(bk,bk2,.75f*fv);float bib=ss(.03f,-.02f,ell(p,{0,1.090f,.20f},{.165f,.235f,.20f}));V w=mix(mix(cr,wh,ss(.95f,1.12f,p.y)),wh,.4f*fv);bc=mix(bc,rd,ss(.05f,.01f,fabsf(ell(p,{0,1.090f,.20f},{.165f,.235f,.20f})-.022f))*ss(.95f,.88f,p.y)*(p.z>.1f)*.9f);bc=mix(bc,w,bib);bc=mix(bc,rd,.9f*ss(.34f,.28f,p.y)*(p.z<.0f));}
 m.add(b-(DET?.006f*fv:0),bc,.62f,1,.06f,-1,.14f);m.add(cap(p,{0,1.04f,.08f},{0,1.22f,.10f},.178f,.172f)-(DET?.005f*fv:0),bc,.62f,2,.07f,.02f,.12f);
 {float h=ell(p,{0,1.330f,.110f},{.188f,.188f,.198f});V hc=bc;V ec{.150f,1.375f,.200f};if(FULL){float r=len(V{q.x-ec.x,p.y-ec.y,(p.z-ec.z)*.9f});float t=ss(.105f,.090f,r);hc=mix(bc,og2,t);hc=mix(hc,bl,ss(.074f,.064f,r));hc=mix(hc,wh,ss(.03f,-.01f,ell(p,{0,1.215f,.255f},{.150f,.105f,.12f}))*(1-t));}
  h=smax(h,-sph(q,{.162f,1.375f,.212f},.040f),.012f);m.add(h-(DET?.004f*fv:0),hc,.6f,3,.05f,-1,.10f);lids(m,q,{.150f,1.375f,.206f},.042f,.0f,.94f,.92f,bl,3,.007f);
  // the bill: long, deep, a little curved down. Whole, then opened with bill()
  KH=0;float z=cl((p.z-.235f)/.62f,-.2f,1.15f),y0=1.312f-.020f*z-.085f*z*z,w=.074f*(1-.52f*ss(.0f,1.f,z)),hi=.118f*(1-.62f*z*z),lo=.088f*(1-.50f*z);float yy=p.y-y0;float rr=yy>0?yy/hi:yy/lo;float d=(sqrtf(p.x*p.x/(w*w)+rr*rr)-1)*w*.72f;d=smax(d,fabsf(p.z-.530f)-.315f-.02f*ss(.0f,-.06f,yy),.05f);
  V uc=og;if(FULL){uc=mix(og,og2,.75f*ss(.02f,.10f,yy)+.35f*ss(.2f,.6f,z));uc=mix(uc,rd,.75f*ss(-.045f,-.085f,yy+.02f*z)*ss(1.f,.7f,z));uc=mix(uc,rd,.35f*ss(.5f,.75f,z));uc=mix(uc,tip,ss(.012f,-.012f,.80f-z-.10f*ss(-.03f,.05f,yy)));uc=mix(uc,tip,ss(.085f,.055f,p.z-.212f));}
  m.add(d,uc,.26f,3,.012f,.006f);
  Mo mo{.H={0,1.300f,.195f},.C={0,1.300f,.300f},.P={0,1.222f,.850f},.gap=.0042f,.lip=.015f,.up=.034f,.dn=.026f,.back=.012f,.soft=.026f,.deep=.20f,.hb=.03f,.hf=.05f,.tw=.026f,.th=.010f,.tl=.16f};mo.in=V{.80f,.42f,.34f};mo.open=.85f;bill(m,p,mo);MOUTHAT=V{0,1.268f,.580f};MOUTHR=.32f;FREACH=V{.12f,.15f,.32f};}
 // folded wings, a square tail
 KH=.6f;{V e=rx(q-V{.214f,.66f,-.05f},.30f);float w=ell(e,{0,0,0},{.058f,.400f,.170f});w=smin(w,ell(e,{-.03f,-.32f,-.04f},{.036f,.230f,.095f}),.05f);float k=FULL||DET?plume(e.z+.2f*e.y,1.f-e.y,7.f):0;m.add(w-(DET?.008f*k:0),FULL?mix(bk,bk2,.85f*k):bk,.6f,LR(16),.022f,-1,.05f);}
 for(int i=0;i<5;i++){float x=(i-2)*.040f,L=.62f-.03f*fabsf(i-2);V o{x*.8f,.34f,-.17f},e{x*1.5f,.34f-L*.90f,-.17f-L*.42f};float t,d=capt(p,o,e,t);V n=norm(cross(e-o,V{1,0,0}));float th=fabsf(dot(p-mix(o,e,t),n)+.006f*(i&1));m.add(smax(d-.036f-.022f*t,th-.013f,.01f),FULL?mix(bk,bk2,.5f*ss(.0f,.02f,fabsf(p.x-mix(o,e,t).x))):bk,.55f,12,.015f);}
 KH=0;m.add(cap(q,{.095f,.30f,.0f},{.100f,.06f,.03f},.098f,.040f)-(DET?.004f*fv:0),bk,.65f,LR(8),.05f);for(int i=0;i<2;i++){float x=(i-.5f)*.055f;m.add(bez(q,{.100f+x*.4f,.045f,.02f},{.100f+x,.055f,.13f},{.100f+x*1.2f,-.055f,.145f},.026f,.018f,6),ft,.55f,LR(8),.014f);m.add(bez(q,{.100f+x*.4f,.045f,.02f},{.100f+x,.040f,-.09f},{.100f+x*1.1f,-.045f,-.10f},.024f,.016f,6),ft,.55f,LR(8),.014f);}
 KS=KH=0;return m;}

// ---- the ice
// a reindeer: thick coat, white ruff on the neck, furry nose, antlers in soft velvet (the calf has none yet)
static M reindeer(V p){BSYM bool B=BABY;V b1=B?hex(0x8a5c3c):hex(0x7d6250),b2=B?hex(0xb58460):hex(0xab8f78),wh=hex(0xfff6ea),wh2=hex(0xded0c0),dk=hex(0x4c3a30),nz=hex(0x3a2d2a),an1=hex(0x8a6848),an2=hex(0xd8bc94),hf=hex(0x2f2826);KH=1;KS=0;
 auto sh=[&](V p,float a=.010f){return shag(p,18,a);};
 V c=b1;if(FULL){c=mix(b1,b2,.65f*fur(p,13,.34f)+.15f*fbm(p*3));V w=mix(wh2,wh,fur(p,12,.35f));float n=.05f*vn(p*7);c=mix(c,dk,.35f*ss(.72f,.50f,p.y));c=mix(c,w,ss(.82f,.70f,p.y+n)*ss(.17f,.06f,q.x)*ss(.62f,.70f,p.y)*.9f);if(!B)c=mix(c,w,ss(.30f,.44f,p.z+n-.28f*(p.y-1.f))*ss(1.56f,1.44f,p.y)*.95f);c=mix(c,w,ss(-.66f,-.74f,p.z+n)*ss(.86f,.94f,p.y));}
 float b=ell(p,{0,1.04f,-.14f},{.275f,.285f,.60f});b=smin(b,ell(p,{0,1.05f,.34f},{.265f,.325f,.29f}),.13f);b=smin(b,ell(q,{.09f,1.05f,-.56f},{.195f,.265f,.24f}),.09f);m.add(b+sh(p),c,.94f,1,.11f,-1,.16f);
 {float n=tube(p,{0,1.13f,.44f},{0,1.24f,.68f},{0,1.44f,.80f},.225f,.160f);if(!B)n=smin(n,tube(p,{0,.92f,.52f},{0,1.02f,.70f},{0,1.26f,.80f},.130f,.095f),.08f);m.add(n+shag(p,16,B?.010f:.022f),c,.95f,2,.14f,-1,.18f);}
 {float h=ell(p,{0,1.520f,.880f},{.185f,.178f,.200f});h=smin(h,ell(q,{.080f,1.440f,.930f},{.100f,.100f,.120f}),.05f);h=smin(h,cap(p,{0,1.470f,1.00f},{0,1.375f,1.240f},.118f,.094f),.08f);h=smin(h,ell(p,{0,1.368f,1.275f},{.098f,.080f,.078f}),.04f);h=smin(h,cap(p,{0,1.375f,.98f},{0,1.295f,1.240f},.086f,.058f),.05f);h=smax(h,-sph(q,{.150f,1.545f,1.010f},.052f),.022f);
  V hc=c;if(FULL){hc=mix(mix(b1,b2,.6f*fur(p,16,.34f)),dk,.55f*ss(1.44f,1.62f,p.y)*ss(.10f,.0f,q.x));hc=mix(hc,wh,.80f*ss(.030f,-.010f,ell(p,{0,1.335f,1.245f},{.112f,.075f,.10f})));hc=mix(hc,wh2,.75f*ss(.030f,.004f,len(q-V{.150f,1.545f,1.005f})-.072f));hc=mix(hc,wh2,.6f*ss(1.40f,1.34f,p.y));
   V o=p-V{0,1.400f,1.335f};hc=mix(hc,nz,.92f*ss(.012f,-.010f,ell(V{fabsf(o.x),o.y,o.z},{.040f,.0f,.0f},{.044f,.034f,.05f})));}
  h=smax(h,-ell(rz(q-V{.052f,1.402f,1.345f},.5f),{0,0,0},{.016f,.022f,.020f}),.008f);m.add(h+shag(p,30,.004f)*ss(1.30f,1.15f,p.z),hc,.86f,3,.06f,-1,.11f);lids(m,q,{.142f,1.545f,.985f},.052f,.03f,.90f,.86f,mix(b1,dk,.3f),3,.010f);
  mouth(m,p,{.H={0,1.415f,.90f},.C={0,1.345f,1.090f},.P={0,1.318f,1.330f},.lip=.020f,.up=.028f,.dn=.024f,.back=.04f,.soft=.036f,.tw=.044f,.th=.018f});
  // ears: leaves that point sideways
  {V e=rz(ry(q-V{.165f,1.630f,.810f},.35f),.95f);if(FULL||len(e)<.45f){float y=e.y;float w=.064f*sqrtf(cl(1-powf(fabsf(y-.105f)/.135f,2.3f)));float d=smax(smax(fabsf(e.x)-w,fabsf(y-.105f)-.135f,.035f),fabsf(e.z)-.040f,.028f);d=smax(d,-ell(e,{0,.115f,.044f},{.042f,.095f,.040f}),.012f);m.add(d+shag(p,24,.006f),FULL?mix(c,wh,.75f*ss(.010f,-.010f,ell(e,{0,.115f,.040f},{.042f,.092f,.040f}))):c,.92f,LR(16),.030f,-1,.04f);}}
  if(!B){KH=0;auto bm=[&](V a,V mid,V e,float r0,float r1){float t,d=tube(q,a,mid,e,r0,r1,&t);m.add(d-(DET?.0025f*fur(p,30,.4f):0),FULL?mix(an1,an2,.55f*t+.35f*vn(p*14)):an1,.8f,3,.020f,-1,.02f);};
   bm({.080f,1.660f,.830f},{.250f,1.900f,.560f},{.400f,2.180f,.660f},.044f,.034f);bm({.400f,2.175f,.655f},{.460f,2.340f,.740f},{.400f,2.480f,.900f},.034f,.018f);bm({.415f,2.230f,.670f},{.500f,2.350f,.620f},{.520f,2.470f,.660f},.028f,.015f);bm({.340f,2.050f,.590f},{.420f,2.080f,.480f},{.470f,2.190f,.420f},.028f,.015f);
   bm({.110f,1.720f,.800f},{.150f,1.800f,1.000f},{.215f,1.930f,1.110f},.034f,.018f);bm({.150f,1.800f,.965f},{.130f,1.850f,1.06f},{.090f,1.960f,1.120f},.024f,.014f);bm({.445f,2.330f,.765f},{.520f,2.400f,.80f},{.560f,2.500f,.83f},.022f,.013f);}else{KH=.6f;m.add(ell(q,{.080f,1.690f,.850f},{.034f,.040f,.034f})+shag(p,28,.004f),dk,.9f,3,.03f);}}
 KH=1;V lc=c;if(FULL)lc=mix(c,dk,.55f*ss(.66f,.40f,p.y));leg2(m,p,q,{.155f,.92f,.38f},{.162f,.66f,.36f},{.164f,.44f,.39f},{.164f,.13f,.38f},.145f,.078f,.066f,.056f,lc,4,6,false,24,.92f,.004f);leg2(m,p,q,{.150f,.96f,-.54f},{.196f,.68f,-.38f},{.170f,.44f,-.68f},{.170f,.13f,-.60f},.185f,.082f,.066f,.056f,lc,8,10,true,24,.92f,.004f);
 KH=0;for(int k=0;k<2;k++){V f=k?V{.170f,0,-.60f}:V{.164f,0,.38f};if(FULL){V o=q-V{f.x,.135f,f.z};m.paint(.85f*ss(.050f,.030f,fabsf(o.y))*ss(.14f,.10f,hypotf(o.x,o.z)),wh2);}hoof(m,q,f,.074f,hf,k?10:6,true);}
 KH=1;m.add(cap(p,{0,1.16f,-.76f},{0,1.02f,-.88f},.070f,.040f)+sh(p,.016f),FULL?mix(wh2,wh,fur(p,14,.35f)):wh,.95f,12,.05f);KS=KH=0;return m;}
static M rdcalf(V p){BABY=true;M m=reindeer(p);BABY=false;return m;}

// a puffin: black coat, white front, pale round cheeks and the striped bill
static M puffin(V p){BSYM V bk=hex(0x2b2a33),bk2=hex(0x54525f),wh=hex(0xfffdf8),gy=hex(0xe4e6ea),gy2=hex(0xb9bfca),bb=hex(0x5e7288),yl=hex(0xffd24a),rd=hex(0xf4552a),og=hex(0xff8a2a);KH=.6f;
 auto f=[&](V p,float a=.005f){return DET?-a*fur(p,28,.36f):0;};
 float b=ell(rx(p-V{0,.60f,-.01f},-.10f),{0,0,0},{.330f,.430f,.330f});b=smin(b,ell(p,{0,.92f,.03f},{.240f,.260f,.225f}),.12f);V c=bk;if(FULL){float a=atan2f(q.x,p.z+.02f);float t=ss(1.28f,1.18f,a+.06f*sinf(p.y*7))*ss(1.000f,.955f,p.y-.05f*cosf(a*2));c=mix(mix(bk,bk2,.7f*fur(p,16,.36f)),mix(gy,wh,fur(p,14,.36f)),t);}m.add(b+f(p),c,.72f,1,.07f,-1,.16f);
 m.add(cap(p,{0,.98f,.04f},{0,1.12f,.06f},.215f,.205f)+f(p),c,.72f,2,.08f,-1,.14f);
 {float h=ell(p,{0,1.250f,.080f},{.238f,.226f,.232f});h=smin(h,ell(q,{.100f,1.200f,.150f},{.130f,.140f,.130f}),.06f);V ec{.170f,1.290f,.232f};h=smax(h,-sph(q,{.180f,1.290f,.246f},.046f),.016f);V hc=bk;if(FULL){hc=mix(bk,bk2,.6f*fur(p,18,.36f));float t=ss(.030f,-.018f,ell(q,{.185f,1.225f,.130f},{.135f,.128f,.190f}));hc=mix(hc,mix(gy2,gy,ss(-.02f,.14f,p.z+.3f*(p.y-1.2f))),t);float ln=len(V{0,(p.y-(1.262f-.18f*(.15f-p.z)))*1.f,0});hc=mix(hc,gy2*.72f,.6f*t*ss(.012f,.004f,ln)*ss(.17f,.10f,p.z));V e=q-ec;hc=mix(hc,bb,ss(.012f,.004f,cap(e,{0,.050f,0},{0,.085f,-.01f},.016f,.004f)));}
  m.add(h+f(p,.004f),hc,.72f,3,.07f,-1,.12f);lids(m,q,{.168f,1.290f,.224f},.044f,.0f,.95f,.93f,rd,3,.009f);
  // the bill: tall and thin, seen from the side a triangle
  KH=0;float z=cl((p.z-.255f)/.33f,-.2f,1.1f),y0=1.205f-.040f*z,hi=.128f*sqrtf(cl(1-.98f*z*z))+.012f,lo=.098f*(1-.78f*z),w=.058f*(1-.62f*z);float yy=p.y-y0,rr=yy>0?yy/hi:yy/lo;float d=(sqrtf(p.x*p.x/(w*w)+rr*rr)-1)*w*.70f;d=smax(d,fabsf(p.z-.410f)-.180f,.04f);float gv=0;if(FULL||DET)gv=ss(.006f,.0f,fabsf(z-.66f+.25f*yy))+ss(.006f,.0f,fabsf(z-.80f+.25f*yy));V uc=bb;if(FULL){float s=z+.55f*fabsf(yy);uc=mix(bb,yl,ss(.012f,-.012f,fabsf(s-.42f)-.040f));uc=mix(uc,rd,ss(.455f,.475f,s));uc=mix(uc,og,.35f*ss(.7f,1.f,z));uc=mix(uc,yl,.5f*cl(gv)*(s>.5f));}
  m.add(d+(DET?.004f*gv*(z>.5f):0),uc,.34f,3,.012f,.006f);
  // the yellow rosette at the corner
  Mo mo{.H={0,1.205f,.205f},.C={0,1.200f,.300f},.P={0,1.166f,.590f},.gap=.0040f,.lip=.013f,.up=.030f,.dn=.024f,.back=.010f,.soft=.020f,.deep=.18f,.hb=.03f,.hf=.05f,.tw=.022f,.th=.009f,.tl=.085f};mo.in=V{.92f,.60f,.36f};mo.open=.90f;bill(m,p,mo);MOUTHAT=V{0,1.185f,.440f};MOUTHR=.20f;FREACH=V{.11f,.14f,.20f};{V o=q-V{.066f,1.196f,.285f};m.add(ell(o,{0,0,0},{.014f,.026f,.024f}),yl,.45f,3,.008f);}}
 // wings: narrow, folded along the sides
 KH=.6f;{V e=rz(q-V{.300f,.900f,-.03f},.10f);float w=ell(e,{.030f,-.24f,-.03f},{.044f,.300f,.135f});w=smin(w,cap(e,{.015f,-.36f,-.08f},{-.01f,-.56f,-.20f},.055f,.016f),.05f);w=smin(w,sph(e,{-.01f,-.02f,0},.080f),.06f);float k=FULL||DET?plume(e.z,1.f-e.y,8.f):0;m.add(w-(DET?.006f*k:0),FULL?mix(bk,bk2,.8f*k):bk,.68f,LR(16),.035f,-1,.05f);}
 m.add(smax(cap(p,{0,.34f,-.24f},{0,.22f,-.44f},.110f,.075f),fabsf(p.y-.30f-(p.z+.30f)*.6f)-.040f,.03f)+f(p),bk,.7f,12,.06f);
 KH=0;m.add(cap(q,{.130f,.24f,.0f},{.135f,.06f,.02f},.060f,.038f),og,.5f,LR(8),.04f);{V o=q-V{.138f,.024f,.03f};float a=atan2f(o.x,o.z+.02f),r=hypotf(o.x,o.z+.02f);float R=.215f*(1-.13f*(.5f+.5f*cosf(a*2*3.14159f/.52f+3.14159f)));m.add(smax(smax(r-R,(fabsf(a)-.60f)*r,.02f),fabsf(o.y+.004f)-.012f,.012f),og,.45f,LR(8),.015f);for(int i=0;i<3;i++){float g=(i-1)*.50f;m.add(cap(o,{0,.010f,0},{sinf(g)*.195f,.0f,cosf(g)*.195f},.026f,.016f),rd,.45f,LR(8),.014f);}}
 KS=KH=0;return m;}
// its chick, the puffling: a ball of grey down
static M puffling(V p){BSYM V g1=hex(0x6d6a72),g2=hex(0xa9a5aa),wh=hex(0xf3efec),bb=hex(0x4a4c56),ft=hex(0x5c5a62);KH=1;auto fz=[&](V p,float a){return -a*fur(p,17,.6f)-(DET?.006f*fur(p,40,.6f):0);};
 V c=g1;if(FULL){c=mix(g1,g2,.75f*fur(p,14,.65f));c=mix(c,wh,ss(.05f,-.05f,ell(p,{0,.42f,.30f},{.20f,.26f,.20f}))*.9f);}
 float b=ell(p,{0,.44f,0},{.330f,.330f,.320f});m.add(b+fz(p,.020f),c,.95f,1,.06f,-1,.16f);m.add(cap(p,{0,.62f,.04f},{0,.80f,.06f},.225f,.205f)+fz(p,.02f),c,.95f,2,.10f,-1,.14f);
 {float h=ell(p,{0,.940f,.090f},{.258f,.240f,.245f});h=smax(h,-sph(q,{.180f,.965f,.262f},.058f),.020f);m.add(h+fz(p,.015f)*ss(.05f,.10f,len(q-V{.175f,.965f,.25f}))*ss(.36f,.28f,p.z),FULL?mix(c,wh,.55f*ss(.06f,.0f,len(q-V{.17f,.93f,.24f})-.07f)):c,.95f,3,.09f,-1,.12f);lids(m,q,{.170f,.965f,.242f},.058f,.04f,.92f,.90f,g2,3,.009f);
  KH=0;float z=cl((p.z-.290f)/.20f,-.2f,1.1f),y0=.890f-.030f*z,hi=.064f*sqrtf(cl(1-.95f*z*z))+.010f,lo=.052f*(1-.7f*z),w=.046f*(1-.55f*z);float yy=p.y-y0,rr=yy>0?yy/hi:yy/lo;float d=(sqrtf(p.x*p.x/(w*w)+rr*rr)-1)*w*.70f;d=smax(d,fabsf(p.z-.385f)-.115f,.03f);m.add(d,FULL?mix(bb,hex(0xc98a5a),.45f*ss(.6f,1.f,z)):bb,.4f,3,.014f,.006f);
  Mo mo{.H={0,.890f,.240f},.C={0,.888f,.318f},.P={0,.862f,.500f},.gap=.0036f,.lip=.011f,.up=.016f,.dn=.014f,.back=.012f,.soft=.016f,.deep=.16f,.hb=.025f,.hf=.04f,.tw=.018f,.th=.007f,.tl=.055f};mo.in=V{.92f,.55f,.40f};mo.open=.95f;bill(m,p,mo);MOUTHAT=V{0,.880f,.405f};MOUTHR=.14f;FREACH=V{.09f,.09f,.14f};}
 KH=1;m.add(ell(rz(q-V{.320f,.520f,-.02f},.15f),{0,0,0},{.050f,.180f,.120f})+fz(p,.018f),c,.95f,LR(16),.03f,-1,.05f);m.add(cap(p,{0,.30f,-.24f},{0,.26f,-.36f},.090f,.040f)+fz(p,.016f),c,.95f,12,.06f);
 KH=0;m.add(cap(q,{.120f,.16f,.02f},{.125f,.05f,.03f},.046f,.034f),ft,.55f,LR(8),.03f);{V o=q-V{.128f,.022f,.03f};float a=atan2f(o.x,o.z+.02f),r=hypotf(o.x,o.z+.02f);m.add(smax(smax(r-.170f*(1-.12f*(.5f+.5f*cosf(a*2*3.14159f/.52f+3.14159f))),(fabsf(a)-.60f)*r,.02f),fabsf(o.y)-.012f,.012f),ft,.5f,LR(8),.015f);}
 KS=KH=0;return m;}

static void MOREJUN(std::vector<Creature>&L){
 for(int k=0;k<2;k++)L.push_back({k?"gbaby":"gorilla",k?gbaby:gorilla,{-.66f,-.03f,-.88f},{.66f,1.92f,1.10f},BN({0,1.0f,0},{0,1.22f,.36f},{0,1.44f,.56f},{.335f,1.10f,.34f},{.415f,.56f,.40f},{.215f,.80f,-.40f},{.275f,.32f,-.50f},{0,.90f,-.62f},{0,.88f,-.66f},{0,1.46f,.66f},{.262f,1.54f,.64f})});
 L.push_back({"toucan",toucan,{-.36f,-.36f,-.60f},{.36f,1.62f,.94f},BN({0,.60f,0},{0,1.02f,.07f},{0,1.20f,.09f},{0,.6f,0},{0,.6f,0},{.095f,.30f,0},{.1f,.1f,.03f},{0,.36f,-.16f},{0,.1f,-.3f},{0,1.300f,.195f},{.20f,1.0f,.02f})});L.back().bones[16].parent=1;L.back().bones[17].parent=1;
}
static void MOREICE(std::vector<Creature>&L){
 for(int k=0;k<2;k++)L.push_back({k?"rdcalf":"reindeer",k?rdcalf:reindeer,{-.64f,-.03f,-1.02f},{.64f,k?1.92f:2.60f,1.48f},BN({0,1.04f,0},{0,1.12f,.44f},{0,1.42f,.78f},{.155f,.92f,.38f},{.164f,.44f,.39f},{.150f,.96f,-.54f},{.170f,.44f,-.68f},{0,1.16f,-.76f},{0,1.08f,-.83f},{0,1.415f,.90f},{.165f,1.63f,.81f})});
 L.push_back({"puffin",puffin,{-.48f,-.03f,-.58f},{.48f,1.54f,.66f},BN({0,.60f,0},{0,.98f,.04f},{0,1.12f,.06f},{0,.6f,0},{0,.6f,0},{.130f,.24f,0},{.135f,.1f,.02f},{0,.34f,-.24f},{0,.28f,-.34f},{0,1.205f,.205f},{.285f,.92f,-.02f})});L.back().bones[16].parent=1;L.back().bones[17].parent=1;
 L.push_back({"puffling",puffling,{-.46f,-.03f,-.46f},{.46f,1.26f,.56f},BN({0,.45f,0},{0,.62f,.04f},{0,.78f,.06f},{0,.4f,0},{0,.4f,0},{.120f,.18f,.02f},{.125f,.08f,.03f},{0,.32f,-.22f},{0,.28f,-.3f},{0,.890f,.24f},{.300f,.64f,-.01f})});L.back().bones[16].parent=1;L.back().bones[17].parent=1;
}
