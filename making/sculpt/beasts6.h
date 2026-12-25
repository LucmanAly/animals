// The dinosaurs and their babies. BABY makes the little one from the same sculpt. Bones as in beasts3.h, with a third bone in the tail:
// 12 at the hips, 15 (spare) in the middle, 13 the end. Nobody knows their colours: these are chosen so that a small child can tell them apart.
static float scal(V p,float f,float a){if(!DET)return 0;Cell k=cell(p*f,.75f);return a*ss(.24f,.02f,k.f2-k.f1);} // grooves between scales
static V scalc(V p,float f,V c,V dk,float a=.35f){Cell k=cell(p*f,.75f);return mix(c*(.93f+.14f*k.id),dk,a*ss(.16f,.0f,k.f2-k.f1));}
// a bent tube. u: -1 at its underside, 1 on top
static float tube(V p,V a,V b,V c,float ra,float rb,float&u,float&t){float d=bez(p,a,b,c,ra,rb,7,&t);V q=mix(mix(a,b,t),mix(b,c,t),t);u=(p.y-q.y)/mix(ra,rb,t);return d;}
// a neck or tail on several bones that lie one behind the other: cut at T, one bone for each piece
template<class C,class R>static void chain(M&m,V p,V a,V b,V c,float ra,float rb,std::initializer_list<float>T,std::initializer_list<int>B,float ro,float k0,float kw0,float kw,C col,R rel){
 const float*t=T.begin();const int*bn=B.begin();int n=B.size();auto at=[&](float s){return mix(mix(a,b,s),mix(b,c,s),s);};float r=rel(p);
 for(int i=0;i<n;i++){float s0=t[i],s1=t[i+1],u,v;V M0=mix(mix(a,b,s0),mix(b,c,s0),s1);float d=tube(p,at(s0),M0,at(s1),mix(ra,rb,s0),mix(ra,rb,s1),u,v);m.add(d+r,FULL?col(u,mix(s0,s1,v)):V{0,0,0},ro,bn[i],i?.012f:k0,-1,i?kw:kw0);}}
static float along(const float(*k)[2],int n,float z){if(z>=k[0][0])return k[0][1];for(int i=1;i<n;i++)if(z>=k[i][0]){float t=(z-k[i][0])/(k[i-1][0]-k[i][0]);return mix(k[i][1],k[i-1][1],t*t*(3-2*t)*.5f+t*.5f);}return k[n-1][1];}
// broad round feet with nails, like an elephant's
static void stump(M&m,V q,V f,float r,V c,V nl,int b,int n,float h=.16f){V o=q-V{f.x,0,f.z};if(!FULL&&len(o)>r*3.5f+.2f)return;float R=hypotf(o.x,o.z);m.add(smax(R-r*1.18f+.05f*cl(o.y/.22f),std::max(-o.y,o.y-h),.03f),c,.8f,LR(b),.04f);for(int i=0;i<n;i++){float an=(i-(n-1)*.5f)*(1.7f/n);m.add(ell(o,{sinf(an)*r*1.07f,r*.27f,cosf(an)*r*1.07f},{r*.25f,r*.27f,r*.19f}),nl,.45f,LR(b),.006f);}}

// a strong leg with soft joints and the same skin as the body
template<class R>static void limb(M&m,V p,V q,V a,V k,V h,V f,float r0,float r1,float r2,float r3,V c,float ro,int b1,int b2,bool back,R rel){if(!FULL&&cap(q,a,f,r0,r2)>.45f)return;float r=rel(p);
 float up=back?bez(q,a,k,h,r0,r1,9):smin(cap(q,a,k,r0,mix(r0,r1,.7f)),cap(q,k,h,mix(r0,r1,.7f),r1),.07f);m.add(up+r,c,ro,LR(b1),.12f,.10f,.16f);m.add(cap(q,h,f,r2,r3)+r,c,ro,LR(b2),.06f,.05f,.10f);}

// ---- T. rex: stands level, tail in the air, tiny arms with two fingers. Its lips cover the teeth. The baby is downy
static M trex(V p){BSYM bool B=BABY;V g1=B?hex(0x9fb25a):hex(0x6e9a45),g2=B?hex(0xc9cf86):hex(0xa3bf5c),cr=hex(0xf6eabf),dk=B?hex(0x6d7c3c):hex(0x3c6334),nl=hex(0x5a4635),br=hex(0xe08a3c);
 float fz=B?.013f:0;auto rel=[&](V p){return B?-fz*fur(p,18,.45f)-(DET?.004f*fur(p,40,.4f):0):scal(p,24,.0042f);};KH=B?.8f:0;float ro=B?.92f:.62f;
 auto col=[&](float u,V p){V c=mix(g1,g2,.75f*fbm(p*2.6f));float s=ss(.30f,.72f,sinf(p.z*10.5f+1.8f*vn(p*3.1f)+.8f*fabsf(p.x)*6));c=mix(c,dk,(B?.35f:.72f)*s*ss(.02f,.50f,u+.12f*vn(p*6)));c=mix(c,cr,ss(-.22f,-.62f,u+.22f*(vn(p*5)-.5f)));return B?mix(c,cr,.25f*(1-fur(p,18,.45f))):scalc(p,24,c,dk,.30f);};
 V c=g1;if(FULL)c=col((p.y-1.36f)/.36f,p);
 float b=ell(rx(p-V{0,1.375f,.02f},.05f),{0,0,0},{.300f,.350f,.560f});b=smin(b,ell(p,{0,1.42f,.42f},{.255f,.310f,.280f}),.12f);b=smin(b,ell(q,{.08f,1.37f,-.34f},{.205f,.290f,.28f}),.10f);m.add(b+rel(p),c,ro,1,.12f,-1,.20f);
 chain(m,p,{0,1.375f,-.36f},{0,1.36f,-1.15f},{0,1.48f,-2.22f},.275f,.028f,{0,.36f,.68f,1},{12,15,13},ro,.10f,.24f,.34f,[&](float u,float){return col(u,p);},rel);
 {float u,t;float d=tube(p,{0,1.48f,.52f},{0,1.56f,.86f},{0,1.94f,.96f},.262f,.196f,u,t);if(FULL)u=(p.y-1.70f)*1.1f-(p.z-.80f)*2.2f;m.add(d+rel(p),FULL?col(u,p):g1,ro,2,.12f,-1,.22f);}
 {float ml=B?-.115f:0;float h=ell(p,{0,2.075f,1.075f},{.212f,.190f,.250f});h=smin(h,cap(p,{0,2.010f,1.22f},{0,1.985f,1.585f+ml},.168f,.130f),.06f);h=smin(h,ell(q,{.118f,1.935f,1.130f},{.098f,.118f,.150f}),.05f);h=smin(h,cap(p,{0,1.880f,1.10f},{0,1.872f,1.555f+ml},.122f,.090f),.030f);h=smin(h,ell(q,{.108f,2.186f,1.150f},{.052f,.030f,.095f}),.05f);h=smin(h,ell(q,{.050f,2.085f,1.640f+ml},{.040f,.032f,.050f}),.03f);
  V e{.138f,2.098f,1.238f};h=smax(h,-sph(q,{.156f,2.098f,1.256f},.056f),.022f);h=smax(h,-ell(q,{.066f,2.092f,1.690f+ml},{.016f,.012f,.020f}),.010f);
  V hc=g1;if(FULL){hc=mix(g1,g2,.35f+.5f*fbm(p*4));hc=mix(hc,dk,(B?.3f:.65f)*ss(2.12f,2.20f,p.y)*ss(.3f,.7f,.5f+.5f*sinf(p.z*17)));hc=mix(hc,br,(B?.25f:.45f)*ss(.03f,-.012f,ell(q,{.100f,2.200f,1.120f},{.062f,.040f,.120f})));hc=mix(hc,cr,ss(1.955f,1.885f,p.y+.03f*vn(p*7)));if(!B)hc=scalc(p,32,hc,dk,.22f);}
  m.add(h+(B?rel(p)*ss(1.24f,1.10f,p.z):scal(p,32,.0026f)),hc,ro,3,.07f,-1,.12f);lids(m,q,e,B?.068f:.060f,-.05f,.97f,.88f,mix(g1,dk,.35f),3,.011f);
  Mo mo{.H={0,1.950f,1.02f},.C={0,1.956f,1.240f},.P={0,1.918f,1.710f+ml},.gap=.0065f,.lip=.024f,.up=.050f,.dn=.038f,.back=.06f,.soft=.045f,.tw=.066f,.th=.026f,.open=.95f};mouth(m,p,mo);
  for(int i=0;i<5;i++){float k=i/4.f,z=mix(1.335f,1.640f+ml,k),x=.092f-.058f*k*k*k;tooth(m,p,q,mo,{x,1.974f-.012f*k,z},{x,1.946f-.012f*k,z},.015f,.008f,true);if(i<4)tooth(m,p,q,mo,{x-.010f,1.886f,z+.035f},{x-.010f,1.908f,z+.035f},.013f,.007f,false);}}
 // tiny arms
 KH=B?.8f:0;{V a{.215f,1.285f,.560f},k{.262f,1.085f,.520f},w{.215f,1.010f,.690f};V ac=FULL?col(-.1f,p):g1;m.add(cap(q,a,k,.082f,.056f)+rel(p),ac,ro,LR(4),.045f,-1,.07f);m.add(cap(q,k,w,.052f,.040f)+rel(p),ac,ro,LR(6),.020f,-1,.05f);KH=0;for(int i=0;i<2;i++){V f=w+V{(i-.5f)*.055f,-.030f,.080f};m.add(cap(q,w,f,.032f,.023f),ac,ro,LR(6),.018f);m.add(cap(q,f,f+V{0,-.034f,.026f},.018f,.007f),nl,.4f,LR(6),.005f);}}
 // legs: big thighs, high heels, three toes
 KH=B?.8f:0;{V lc=FULL?mix(col(.1f,p),g2,.55f*ss(.9f,.3f,p.y)):g1;float t=ell(rx(q-V{.205f,1.215f,-.020f},-.38f),{0,0,0},{.175f,.345f,.250f});t=smin(t,cap(q,{.215f,1.15f,.02f},{.245f,.880f,.165f},.190f,.128f),.08f);m.add(t+rel(p),lc,ro,LR(8),.07f,-1,.13f);m.add(bez(q,{.245f,.90f,.150f},{.255f,.76f,.03f},{.250f,.480f,-.195f},.140f,.076f,8)+rel(p),lc,ro,LR(8),.05f,-1,.07f);
  m.add(smin(sph(q,{.250f,.475f,-.195f},.082f),cap(q,{.250f,.46f,-.190f},{.250f,.105f,.010f},.074f,.082f),.03f)+(B?rel(p)*ss(.2f,.4f,p.y):rel(p)),lc,ro,LR(10),.03f,-1,.07f);KH=0;
  for(int i=0;i<3;i++){float a=(i-1)*.52f+.05f,L=i==1?.300f:.245f;V o{.250f,.062f,.030f},e=o+V{sinf(a)*L,-.012f,cosf(a)*L};float d=smax(cap(q,o,e,.072f,.054f),-q.y,.014f);m.add(d+scal(p,24,.003f),lc,ro,LR(10),.035f,-1,.05f);m.add(cap(q,e+V{sinf(a)*.030f,.004f,cosf(a)*.030f},e+V{sinf(a)*.080f,-.020f,cosf(a)*.080f},.031f,.013f),nl,.35f,LR(10),.006f);}
  m.add(smax(cap(q,{.235f,.075f,-.02f},{.215f,.050f,-.110f},.040f,.024f),-q.y,.01f),lc,ro,LR(10),.02f);}
 KS=KH=0;return m;}
static M rexkid(V p){BABY=true;M m=trex(p);BABY=false;return m;}

// ---- Triceratops: a great shield, two long horns over the eyes, a short one on the nose, a beak. The baby has little stumps
static M trike(V p){BSYM bool B=BABY;V r1=B?hex(0xc98a5c):hex(0xb2694a),r2=B?hex(0xe6b889):hex(0xd39366),cr=hex(0xf8e6c4),dk=B?hex(0x8f5a3c):hex(0x6f3b2c),hn=hex(0xf4e8cc),ht=hex(0xa98f70),nl=hex(0x574236),tl=hex(0x2f8f8c),og=hex(0xf0a03c);
 auto wr=[&](V p)->float{if(!DET)return 0;float a=1-fabsf(2*vn({p.x*8,p.y*7,p.z*17})-1);return .0024f*a*a*a*a*a*a+scal(p,17,.0050f);};float ro=.66f;
 auto col=[&](float u,V p){V c=mix(r1,r2,.85f*fbm(p*2.4f)+.10f);c=mix(c,dk,.55f*ss(.45f,.95f,u+.35f*(vn(p*4)-.5f)));c=mix(c,cr,.80f*ss(-.40f,-.80f,u+.25f*(vn(p*5)-.5f)));return scalc(p,17,c,dk,.32f);};
 V c=r1;if(FULL)c=col((p.y-1.02f)/.48f,p);
 float b=ell(p,{0,1.03f,-.16f},{.465f,.470f,.780f});b=smin(b,ell(q,{.10f,1.10f,-.56f},{.330f,.410f,.350f}),.12f);b=smin(b,ell(p,{0,.99f,.42f},{.395f,.415f,.330f}),.14f);m.add(b+wr(p),c,ro,1,.12f,-1,.20f);
 chain(m,p,{0,1.02f,-.78f},{0,.92f,-1.25f},{0,.52f,-1.80f},.270f,.034f,{0,.36f,.68f,1},{12,15,13},ro,.12f,.20f,.24f,[&](float u,float){return col(u,p);},wr);
 {float u,t;float d=tube(p,{0,1.03f,.52f},{0,1.06f,.74f},{0,1.10f,.94f},.360f,.270f,u,t);m.add(d+wr(p),FULL?col(u,p):r1,ro,2,.12f,-1,.20f);}
 float ml=B?-.080f:0;
 {float h=ell(p,{0,1.115f,1.080f},{.255f,.245f,.300f});h=smin(h,cap(p,{0,1.045f,1.24f},{0,.985f,1.500f+ml},.190f,.122f),.07f);h=smin(h,ell(q,{.165f,.985f,1.060f},{.105f,.110f,.170f}),.06f);h=smin(h,cap(p,{0,.895f,1.10f},{0,.868f,1.490f+ml},.128f,.078f),.035f);h=smin(h,ell(q,{.150f,1.285f,1.160f},{.080f,.055f,.095f}),.05f);
  V e{.196f,1.165f,1.232f};h=smax(h,-sph(q,{.218f,1.165f,1.250f},.056f),.024f);h=smax(h,-ell(q,{.090f,1.050f,1.510f+ml},{.020f,.022f,.032f}),.012f);
  V hc=r1;if(FULL){hc=mix(r1,r2,.30f+.6f*fbm(p*3.5f));hc=mix(hc,cr,.75f*ss(.965f,.86f,p.y+.05f*vn(p*6)));hc=mix(hc,dk,.40f*ss(1.24f,1.32f,p.y));hc=scalc(p,24,hc,dk,.25f);}
  m.add(h+scal(p,24,.0032f),hc,ro,3,.06f,-1,.13f);
  // the shield, with a wavy rim and two rows of colour
  {float th=.72f;V o=rx(p-V{0,1.22f,.90f},th);float S=B?.74f:1.f,x=fabsf(o.x);if(FULL||len(o-V{0,.3f,0})<1.1f){float cy=.215f*S,rx_=.545f*S,ry_=.470f*S;float sh=ell(V{o.x,o.y,0},{0,cy,0},{rx_,ry_,1});float an=atan2f(x,o.y-cy);float bm=powf(fabsf(cosf(an*(B?4.5f:6.0f))),1.4f);sh-=(B?.018f:.034f)*bm*ss(2.35f,1.9f,an);float z=o.z+.36f*x*x-.10f*o.y*o.y+.02f;float k=cl(-sh/.30f);float d=smax(sh,fabsf(z)-mix(.030f,.052f,k),.030f)*.86f;
   V fc=r1;if(FULL){float rd=hypotf(x/rx_,(o.y-cy)/ry_);V in=mix(hex(0xd9704a),og,.6f*fbm(p*4));float sp=ss(.105f,.075f,hypotf(x-.300f*S,o.y-(cy+.105f*S)))+ss(.075f,.050f,hypotf(x-.105f*S,o.y-(cy+.265f*S)));in=mix(in,B?mix(tl,in,.45f):tl,.90f*cl(sp));in=mix(in,cr,.85f*ss(.80f,.92f,rd));in=mix(in,dk,.18f*ss(.5f,1.f,sinf(an*18)));V bk=mix(r1,r2,.5f*fbm(p*4));fc=mix(bk,B?mix(in,r2,.35f):in,ss(-.01f,.015f,z));fc=mix(fc,hn,.8f*bm*ss(.96f,1.03f,rd));fc=scalc(p,21,fc,dk,.22f);}
   m.add(d+scal(p,21,.0034f),fc,ro,3,.055f,.03f,.12f);}}
  lids(m,q,e,B?.066f:.057f,-.05f,.97f,.88f,mix(r1,dk,.30f),3,.011f);
  // horns
  auto horn=[&](V a,V b,V c,float r0,float r1_){float t;float d=bez(q,a,b,c,r0,r1_,7,&t);m.add(d+(DET?.0016f*sinf(t*70)*(1-t):0),FULL?mix(mix(ht,hn,ss(.0f,.35f,t)),hex(0xd9c6a4),.5f*ss(.7f,1,t)):hn,.35f,3,.022f,.014f);};
  if(B){horn({.140f,1.30f,1.150f},{.158f,1.37f,1.175f},{.168f,1.425f,1.215f},.050f,.026f);horn({0,1.100f,1.415f},{0,1.130f,1.435f},{0,1.155f,1.455f},.046f,.028f);}
  else{horn({.142f,1.300f,1.150f},{.205f,1.560f,1.200f},{.232f,1.700f,1.560f},.070f,.020f);horn({0,1.080f,1.470f},{0,1.190f,1.500f},{0,1.255f,1.580f},.062f,.026f);}
  // the beak
  {V bc=FULL?mix(ht,nl,.35f*vn(p*9)):ht;m.add(bez(p,{0,1.010f,1.520f+ml},{0,.995f,1.665f+ml},{0,.918f,1.694f+ml},.100f,.030f,7),bc,.38f,3,.035f,.012f);m.add(ell(p,{0,.950f,1.560f+ml},{.082f,.070f,.100f}),bc,.38f,3,.030f,.012f);m.add(ell(p,{0,.858f,1.565f+ml},{.066f,.056f,.100f}),bc,.38f,3,.020f,.012f);}
  Mo mo{.H={0,.985f,1.02f},.C={0,.957f,1.265f},.P={0,.880f,1.680f+ml},.gap=.0065f,.lip=.024f,.up=.045f,.dn=.032f,.back=.05f,.soft=.045f,.tw=.052f,.th=.024f,.open=.95f};mouth(m,p,mo);}
 KH=0;V lc=c;if(FULL)lc=scalc(p,17,mix(mix(r1,r2,.6f*fbm(p*3)),dk,.25f*ss(.5f,.1f,p.y)),dk,.32f);limb(m,p,q,{.300f,.86f,.38f},{.345f,.55f,.33f},{.320f,.36f,.40f},{.318f,.11f,.385f},.205f,.128f,.126f,.124f,lc,ro,4,6,false,wr);limb(m,p,q,{.265f,.96f,-.56f},{.335f,.68f,-.40f},{.310f,.40f,-.66f},{.312f,.11f,-.600f},.290f,.142f,.134f,.130f,lc,ro,8,10,true,wr);
 stump(m,q,{.318f,0,.385f},.132f,lc,nl,6,4);stump(m,q,{.312f,0,-.600f},.138f,lc,nl,10,4);
 KS=KH=0;return m;}
static M trikekid(V p){BABY=true;M m=trike(p);BABY=false;return m;}

// ---- Brachiosaurus: front legs longer than the back ones, a neck like a tree, a small head with a dome
static M brachio(V p){BSYM bool B=BABY;V b1=B?hex(0x8fb0bd):hex(0x6f93a6),b2=B?hex(0xbfd3d6):hex(0x9dbcc4),cr=hex(0xf3ead2),dk=B?hex(0x64879a):hex(0x47687f),pk=hex(0xd9a99a),nl=hex(0xcfc3ae);
 auto wr=[&](V p)->float{if(!DET)return 0;float a=1-fabsf(2*vn({p.x*7,p.y*9,p.z*13})-1);return .0026f*a*a*a*a*a*a+scal(p,19,.0026f);};float ro=.70f;
 auto col=[&](float u,V p){V c=mix(b1,b2,.8f*fbm(p*2.2f));Cell k=cell(p*3.4f,.9f);c=mix(c,dk,.55f*ss(.42f,.30f,k.f1)*(k.id>.35f)*ss(.0f,.45f,u));c=mix(c,cr,.90f*ss(-.12f,-.62f,u+.25f*(vn(p*4)-.5f)));return scalc(p,19,c,dk,.16f);};
 V c=b1;if(FULL)c=col((p.y-1.32f-.16f*p.z)/.44f,p);
 float b=ell(rx(p-V{0,1.33f,-.10f},-.20f),{0,0,0},{.390f,.420f,.700f});b=smin(b,ell(p,{0,1.50f,.36f},{.335f,.385f,.330f}),.14f);b=smin(b,ell(q,{.08f,1.24f,-.56f},{.290f,.350f,.310f}),.12f);m.add(b+wr(p),c,ro,1,.12f,-1,.22f);
 chain(m,p,{0,1.24f,-.72f},{0,1.10f,-1.30f},{0,.78f,-1.98f},.265f,.028f,{0,.36f,.68f,1},{12,15,13},ro,.12f,.22f,.28f,[&](float u,float){return col(u,p);},wr);
 // the neck: three bones
 V hd=B?V{0,2.72f,1.20f}:V{0,3.50f,1.36f};auto nc=[&](float,float t){return col(.55f-((p.z-mix(.60f,hd.z,t))*3.2f)-.4f*ss(.3f,0,t)*ss(1.7f,1.4f,p.y),p);};
 if(B)chain(m,p,{0,1.60f,.46f},{0,1.86f,1.02f},{0,2.66f,1.10f},.275f,.098f,{0,.38f,.70f,1},{2,18,19},ro,.13f,.24f,.22f,nc,wr);
 else chain(m,p,{0,1.62f,.46f},{0,2.05f,1.18f},{0,3.44f,1.24f},.285f,.098f,{0,.36f,.68f,1},{2,18,19},ro,.13f,.26f,.30f,nc,wr);
 {V P=p-hd+V{0,3.50f,1.36f},Q{q.x,P.y,P.z};float h=ell(P,{0,3.545f,1.370f},{.142f,.135f,.175f});h=smin(h,cap(P,{0,3.500f,1.46f},{0,3.462f,1.690f},.108f,.096f),.05f);h=smin(h,ell(P,{0,3.668f,1.430f},{.060f,B?.050f:.075f,.105f}),.05f);h=smin(h,cap(P,{0,3.440f,1.36f},{0,3.406f,1.660f},.080f,.062f),.03f);h=smin(h,ell(Q,{.070f,3.470f,1.380f},{.070f,.075f,.095f}),.04f);
  V e{.106f,3.560f,1.468f};h=smax(h,-sph(Q,{.122f,3.560f,1.482f},.046f),.018f);h=smax(h,-ell(Q,{.040f,3.640f,1.525f},{.014f,.012f,.018f}),.010f);
  V hc=b1;if(FULL){hc=mix(b1,b2,.4f+.5f*fbm(p*5));hc=mix(hc,dk,.45f*ss(3.60f,3.70f,P.y));hc=mix(hc,cr,.80f*ss(3.475f,3.41f,P.y+.02f*vn(p*8)));hc=mix(hc,pk,.35f*ss(1.62f,1.76f,P.z));hc=scalc(p,30,hc,dk,.18f);}
  m.add(h+scal(p,30,.0024f),hc,ro,3,.05f,-1,.09f);lids(m,Q,e,B?.056f:.050f,-.05f,.97f,.88f,mix(b1,dk,.35f),3,.009f);
  V D=hd-V{0,3.50f,1.36f};mouth(m,p,{.H=V{0,3.470f,1.350f}+D,.C=V{0,3.464f,1.485f}+D,.P=V{0,3.432f,1.775f}+D,.gap=.0055f,.lip=.018f,.up=.036f,.dn=.026f,.back=.04f,.soft=.034f,.tw=.052f,.th=.020f,.open=.95f});}
 V lc=c;if(FULL)lc=scalc(p,19,mix(mix(b1,b2,.7f*fbm(p*3)),dk,.25f*ss(.45f,.1f,p.y)),dk,.25f);limb(m,p,q,{.265f,1.36f,.40f},{.290f,.90f,.37f},{.285f,.62f,.40f},{.285f,.12f,.385f},.205f,.128f,.126f,.128f,lc,ro,4,6,false,wr);limb(m,p,q,{.250f,1.12f,-.58f},{.290f,.76f,-.46f},{.280f,.50f,-.640f},{.280f,.12f,-.600f},.255f,.140f,.134f,.136f,lc,ro,8,10,true,wr);
 stump(m,q,{.285f,0,.385f},.138f,lc,nl,6,3);stump(m,q,{.280f,0,-.600f},.144f,lc,nl,10,3);
 KS=KH=0;return m;}
static M brachkid(V p){BABY=true;M m=brachio(p);BABY=false;return m;}

// ---- Stegosaurus: a round back with two rows of plates, a small head held low, four spikes on the tail
static M stego(V p){BSYM bool B=BABY;V y1=B?hex(0xd2b45c):hex(0xb9963e),y2=B?hex(0xeedb98):hex(0xe0c473),cr=hex(0xfaf0cc),dk=B?hex(0x98803c):hex(0x6d6a34),nl=hex(0x5a4a34),r1=B?hex(0xf09a5a):hex(0xe2592f),r2=hex(0xf7b45a),hn=hex(0xf3e6c8);
 auto wr=[&](V p)->float{return scal(p,20,.0044f);};float ro=.64f;
 auto col=[&](float u,V p){V c=mix(y1,y2,.85f*fbm(p*2.6f));Cell k=cell(p*5.f,.9f);c=mix(c,dk,.60f*ss(.44f,.30f,k.f1)*(k.id>.25f)*ss(-.10f,.40f,u));c=mix(c,dk,.35f*ss(.5f,1.0f,u));c=mix(c,cr,.85f*ss(-.35f,-.75f,u+.25f*(vn(p*5)-.5f)));return scalc(p,20,c,dk,.28f);};
 V c=y1;if(FULL)c=col((p.y-1.10f+.22f*p.z)/.50f,p);
 float b=ell(rx(p-V{0,1.105f,-.22f},.16f),{0,0,0},{.375f,.480f,.760f});b=smin(b,ell(q,{.07f,1.16f,-.52f},{.290f,.420f,.330f}),.12f);b=smin(b,ell(p,{0,.90f,.40f},{.285f,.330f,.320f}),.14f);m.add(b+wr(p),c,ro,1,.12f,-1,.20f);
 chain(m,p,{0,1.12f,-.78f},{0,.92f,-1.35f},{0,.96f,-2.10f},.270f,.050f,{0,.36f,.68f,1},{12,15,13},ro,.12f,.20f,.28f,[&](float u,float){return col(u,p);},wr);
 {float u,t;float d=tube(p,{0,.90f,.54f},{0,.84f,.86f},{0,.90f,1.14f},.250f,.130f,u,t);m.add(d+wr(p),FULL?col(u,p):y1,ro,2,.12f,-1,.20f);}
 {float ml=B?-.040f:0;float h=ell(p,{0,.945f,1.240f},{.142f,.138f,.185f});h=smin(h,cap(p,{0,.918f,1.34f},{0,.890f,1.560f+ml},.104f,.072f),.045f);h=smin(h,cap(p,{0,.855f,1.24f},{0,.842f,1.530f+ml},.080f,.050f),.025f);h=smin(h,ell(q,{.066f,.885f,1.250f},{.068f,.072f,.100f}),.035f);h=smin(h,ell(q,{.080f,1.032f,1.300f},{.038f,.022f,.060f}),.03f);
  V e{.103f,.978f,1.335f};h=smax(h,-sph(q,{.118f,.978f,1.348f},.044f),.017f);h=smax(h,-ell(q,{.044f,.930f,1.600f+ml},{.012f,.010f,.016f}),.008f);
  V hc=y1;if(FULL){hc=mix(y1,y2,.4f+.5f*fbm(p*5));hc=mix(hc,dk,.45f*ss(.99f,1.07f,p.y));hc=mix(hc,cr,.8f*ss(.880f,.825f,p.y+.02f*vn(p*8)));hc=mix(hc,nl,.55f*ss(1.53f,1.60f,p.z-ml));hc=scalc(p,30,hc,dk,.2f);}
  m.add(h+scal(p,30,.0026f),hc,ro,3,.05f,-1,.09f);lids(m,q,e,B?.053f:.047f,-.05f,.97f,.88f,mix(y1,dk,.40f),3,.009f);
  mouth(m,p,{.H={0,.890f,1.195f},.C={0,.884f,1.350f},.P={0,.860f,1.632f+ml},.gap=.0055f,.lip=.016f,.up=.030f,.dn=.022f,.back=.04f,.soft=.034f,.tw=.040f,.th=.017f,.open=.95f});}
 // the plates: left and right in turn, largest over the hips
 {static const float K[][2]={{1.02f,1.000f},{.76f,1.070f},{.50f,1.175f},{.25f,1.330f},{.0f,1.480f},{-.30f,1.580f},{-.60f,1.540f},{-.90f,1.330f},{-1.20f,1.155f},{-1.55f,1.040f},{-1.90f,1.010f}};int n=B?13:17;
  for(int i=0;i<n;i++){float s=i/(n-1.f),z0=mix(.96f,-1.74f,s),sd=i&1?1.f:-1.f,h=(B?.07f:.13f)+(B?.17f:.40f)*expf(-(s-.50f)*(s-.50f)/.060f),y0=along(K,11,z0);if(!FULL&&len(p-V{0,y0+h*.4f,z0})>h+.45f)continue;
   float sl=atan2f(along(K,11,z0+.06f)-along(K,11,z0-.06f),.12f);V o=rx(p-V{sd*(.035f+.13f*h),y0-.05f,z0},sl*.7f);o=rz(o,sd*.24f);float y=o.y,t=cl(y/(h+.05f)),W=.46f*h+.02f,w=W*(t<.40f?mix(.62f,1.f,ss(0,.40f,t)):1-powf((t-.40f)/.60f,1.7f));float zz=o.z+.10f*h*t; // the tip leans back a little
   float d=smax((fabsf(zz)-w)*.80f,y-h-.05f,.02f);d=smax(d,fabsf(o.x)-mix(.036f,.016f,t)*(.6f+h),.020f);d=smax(d,-y-.06f,.02f)*.9f;V pc=r1;if(FULL){float ed=cl(1-(w-fabsf(zz))/(W*.75f));float ve=ss(.62f,.95f,1-fabsf(2*vn({zz*16/(.4f+h),y*5,i*3.1f})-1));pc=mix(mix(y1,r1,ss(.0f,.35f,t)),r2,.75f*ss(.45f,1.f,std::max(ed,t*t)));pc=mix(pc,mix(r1,dk,.4f),.35f*ve);}
   int bn=z0>.62f?2:z0>-.86f?1:z0>-1.24f?12:z0>-1.60f?15:13;m.add(d+(DET?.0035f*vn({zz*34,y*7,i*3.1f}):0),pc,.55f,bn,.022f,.016f,.03f);}
  // the spikes
  for(int k=0;k<2;k++){V a{.030f,.965f+.01f*k,-1.90f-.17f*k},e=a+V{B?.115f:.250f,B?.060f:.130f,B?-.070f:-.150f};float t;float d=bez(q,a,mix(a,e,.5f)+V{.015f,-.02f,0},e,B?.036f:.048f,B?.020f:.018f,6,&t);m.add(d,FULL?mix(mix(nl,hn,ss(.0f,.4f,t)),hn,.5f):hn,.38f,13,.02f,.012f);}}
 V lc=c;if(FULL)lc=scalc(p,20,mix(mix(y1,y2,.6f*fbm(p*3)),dk,.30f*ss(.45f,.1f,p.y)),dk,.28f);limb(m,p,q,{.235f,.80f,.40f},{.290f,.50f,.33f},{.265f,.32f,.40f},{.265f,.10f,.385f},.165f,.106f,.104f,.104f,lc,ro,4,6,false,wr);limb(m,p,q,{.225f,1.06f,-.56f},{.290f,.72f,-.38f},{.265f,.40f,-.640f},{.268f,.10f,-.580f},.270f,.120f,.112f,.110f,lc,ro,8,10,true,wr);
 stump(m,q,{.265f,0,.385f},.112f,lc,nl,6,4,.14f);stump(m,q,{.268f,0,-.580f},.118f,lc,nl,10,3,.14f);
 KS=KH=0;return m;}
static M stegkid(V p){BABY=true;M m=stego(p);BABY=false;return m;}

// ---- Ankylosaurus: low and very broad, bony bumps in rows, a club on the tail
static M ankylo(V p){BSYM bool B=BABY;V a1=B?hex(0x9a7f94):hex(0x7a5c74),a2=B?hex(0xc3aab6):hex(0xa5869a),cr=hex(0xf3e2cc),dk=B?hex(0x6d5468):hex(0x4a3548),bn=B?hex(0xf0ddb4):hex(0xe6cd9a),bd=hex(0xb08f62),nl=hex(0x4f3f3a);
 auto wr=[&](V p)->float{return scal(p,18,.0052f);};float ro=.66f;
 auto col=[&](float u,V p){V c=mix(a1,a2,.85f*fbm(p*2.6f));c=mix(c,dk,.35f*ss(.4f,1.f,u+.3f*(vn(p*4)-.5f)));c=mix(c,cr,.75f*ss(-.30f,-.70f,u+.25f*(vn(p*5)-.5f)));return scalc(p,18,c,dk,.32f);};
 V BC{0,.685f,-.16f},BR{.600f,.400f,.860f};V c=a1;if(FULL)c=col((p.y-.68f)/.40f,p);
 float b=ell(p,BC,BR);b=smin(b,ell(p,{0,.68f,.46f},{.400f,.320f,.330f}),.12f);b=smin(b,ell(q,{.16f,.70f,-.62f},{.330f,.330f,.300f}),.10f);m.add(b+wr(p),c,ro,1,.12f,-1,.20f);
 chain(m,p,{0,.70f,-.86f},{0,.60f,-1.45f},{0,.56f,-2.06f},.270f,.078f,{0,.36f,.68f,1},{12,15,13},ro,.12f,.20f,.28f,[&](float u,float t){V k=col(u,p);return mix(k,bn,.55f*ss(.35f,.80f,sinf(t*62))*ss(-.2f,.3f,u)*ss(.45f,.7f,t));},wr);
 {float k=B?.66f:1.f;V o=p-V{0,.560f,-2.02f-.18f*k};float d=ell(V{fabsf(o.x),o.y,o.z},{.105f*k,0,0},{.150f*k,.112f*k,.195f*k});d=smin(d,ell(o,{0,.01f,-.150f*k},{.090f*k,.085f*k,.090f*k}),.04f);V k1=bn;if(FULL)k1=mix(mix(bn,bd,.8f*fbm(p*9)),nl,.35f*ss(.028f,.0f,fabsf(o.x)));m.add(d+(DET?.010f*(fbm(p*14)-.5f):0),k1,.55f,13,.035f,.016f,.06f);}
 {float u,t;float d=tube(p,{0,.68f,.62f},{0,.68f,.80f},{0,.71f,.98f},.290f,.215f,u,t);m.add(d+wr(p),FULL?col(u,p):a1,ro,2,.10f,-1,.18f);}
 // armour. at: a point on the back, turned by a from the top, z from -1 to 1
 auto scute=[&](V at,V n,float r,float hi,int bo){V o=q-at;if(!FULL&&len(o)>r*2+.35f)return;n=norm(n);V f=norm(V{0,0,1}-n*n.z),s=cross(n,f);V l{dot(o,s),dot(o,n),dot(o,f)};float d=ell(l,{0,-hi*.25f,0},{r*.80f,hi,r*1.12f});d=smin(d,cap(l,{0,hi*.50f,r*.45f},{0,hi*.95f,-r*.50f},r*.16f,r*.13f),r*.45f);V k=bn;if(FULL)k=mix(mix(bd,bn,ss(0,hi*.85f,l.y)),bd,.35f*fbm(p*14));m.add(d+(DET?.004f*(vn(p*30)-.5f):0),k,.52f,bo,.012f,.010f,.05f);};
 {float g=B?.80f:1.f;for(int i=0;i<7;i++){float z=.80f-.265f*i,k=sqrtf(std::max(0.f,1-z*z));static const float A[3]={.20f,.62f,1.02f};for(int j=0;j<3;j++){float zz=z-(j&1?.13f:0);if(zz<-.86f)continue;k=sqrtf(1-zz*zz);float a=A[j]/(.35f+.65f*k);if(a>1.3f)continue;V u{sinf(a)*k,cosf(a)*k,zz};V at{u.x*BR.x,BC.y+u.y*BR.y,BC.z+u.z*BR.z},n{u.x/BR.x,u.y/BR.y,u.z/BR.z};if(zz<-.45f)at=at+norm(n)*.030f;if(zz>.55f)at=at+norm(n)*.035f;scute(at,n,(j==0?.088f:.105f)*g*(.72f+.28f*k),(B?.040f:.062f),1);}}
  // blunt points along the side
  for(int i=0;i<6;i++){float z=.72f-.29f*i,k=sqrtf(1-z*z);V a{BR.x*k*.93f,.640f,BC.z+BR.z*z};float L=(B?.075f:.165f)*(.65f+.35f*k);if(!FULL&&len(q-a)>.6f)continue;V e=a+V{L,.030f,-.35f*L};float t;capt(q,a,e,t);m.add(cap(q,a,e,.078f*g,.024f),FULL?mix(bd,bn,ss(0,.7f,t)):bn,.48f,1,.025f,.014f,.05f);}
  for(int i=0;i<2;i++){float z=.66f+.17f*i,y=.68f+.012f*i,r=.268f-.030f*i;for(float a:{.32f,.98f})scute({sinf(a)*r,y+cosf(a)*r,z},{sinf(a),cosf(a),0},.066f*g,B?.030f:.046f,2);}
  for(int i=0;i<4;i++){float s=.12f+.155f*i;V A{0,.70f,-.86f},Bb{0,.60f,-1.45f},C_{0,.56f,-2.06f},o=mix(mix(A,Bb,s),mix(Bb,C_,s),s);float r=mix(.270f,.078f,s);scute(o+V{sinf(.55f)*r,cosf(.55f)*r,0},{sinf(.55f),cosf(.55f),0},(.082f-.012f*i)*g,B?.030f:.044f,i<1?12:i<3?15:13);}}
 {float ml=B?-.030f:0;float h=ell(p,{0,.715f,1.080f},{.262f,.185f,.230f});h=smin(h,cap(p,{0,.700f,1.18f},{0,.672f,1.345f+ml},.172f,.132f),.06f);h=smin(h,ell(p,{0,.612f,1.200f+ml*.5f},{.160f,.080f,.225f}),.035f);h=smin(h,ell(q,{.150f,.815f,1.170f},{.070f,.034f,.080f}),.035f);
  V e{.188f,.762f,1.215f};h=smax(h,-sph(q,{.206f,.762f,1.232f},.050f),.020f);h=smax(h,-ell(q,{.062f,.722f,1.470f+ml},{.020f,.016f,.022f}),.010f);
  V hc=a1;if(FULL){hc=mix(a1,a2,.4f+.5f*fbm(p*5));Cell k=cell({q.x*9,p.y*3,p.z*9},.7f);hc=mix(hc,mix(bn,a2,.35f),.75f*ss(.05f,.20f,k.f2-k.f1)*ss(.79f,.84f,p.y));hc=mix(hc,cr,.7f*ss(.655f,.58f,p.y+.02f*vn(p*8)));hc=mix(hc,nl,.35f*ss(1.42f,1.48f,p.z-ml)*ss(.72f,.66f,p.y));hc=scalc(p,27,hc,dk,.22f);}
  m.add(h+scal(p,27,.0030f)+(DET?.008f*ss(.10f,.0f,cell({q.x*9,p.y*3,p.z*9},.7f).f2-cell({q.x*9,p.y*3,p.z*9},.7f).f1)*ss(.79f,.84f,p.y):0),hc,ro,3,.05f,-1,.12f);lids(m,q,e,B?.060f:.051f,-.05f,.97f,.88f,mix(a1,dk,.35f),3,.010f);
  float L=B?.60f:1.f;for(int k=0;k<2;k++){V a=k?V{.205f,.625f,1.00f}:V{.195f,.825f,.965f},f=a+(k?V{.130f,-.055f,-.060f}:V{.130f,.075f,-.110f})*L;float t;capt(q,a,f,t);m.add(cap(q,a,f,.070f,.024f),FULL?mix(bd,bn,ss(0,.7f,t)):bn,.45f,3,.025f,.014f);}
  mouth(m,p,{.H={0,.680f,.98f},.C={0,.664f,1.195f},.P={0,.636f,1.478f+ml},.gap=.006f,.lip=.022f,.up=.036f,.dn=.028f,.back=.05f,.soft=.040f,.tw=.070f,.th=.022f,.open=.95f});}
 V lc=c;if(FULL)lc=scalc(p,18,mix(mix(a1,a2,.6f*fbm(p*3)),dk,.30f*ss(.35f,.1f,p.y)),dk,.32f);limb(m,p,q,{.340f,.60f,.44f},{.410f,.40f,.38f},{.385f,.25f,.45f},{.385f,.09f,.435f},.180f,.116f,.114f,.114f,lc,ro,4,6,false,wr);limb(m,p,q,{.320f,.66f,-.60f},{.400f,.46f,-.45f},{.375f,.27f,-.660f},{.378f,.09f,-.620f},.235f,.126f,.120f,.118f,lc,ro,8,10,true,wr);
 stump(m,q,{.385f,0,.435f},.120f,lc,nl,6,4,.13f);stump(m,q,{.378f,0,-.620f},.124f,lc,nl,10,3,.13f);
 KS=KH=0;return m;}
static M ankykid(V p){BABY=true;M m=ankylo(p);BABY=false;return m;}

static void DINOS(std::vector<Creature>&L){size_t n0=L.size();
 for(int k=0;k<2;k++)L.push_back({k?"rexkid":"trex",k?rexkid:trex,{-.56f,-.03f,-2.30f},{.56f,2.34f,1.80f},BN({0,1.36f,-.08f},{0,1.48f,.54f},{0,1.95f,.96f},{.215f,1.285f,.56f},{.262f,1.085f,.52f},{.21f,1.30f,-.05f},{.250f,.475f,-.195f},{0,1.375f,-.42f},{0,1.40f,-1.54f},{0,1.950f,1.02f},{.15f,2.2f,1.0f},{0,1.37f,-.98f},{0,1.7f,.8f},{0,1.8f,.9f},12)});
 for(int k=0;k<2;k++)L.push_back({k?"trikekid":"trike",k?trikekid:trike,{-.70f,-.03f,-1.88f},{.70f,2.02f,1.80f},BN({0,1.02f,-.08f},{0,1.04f,.56f},{0,1.10f,.92f},{.300f,.86f,.38f},{.320f,.36f,.40f},{.265f,.96f,-.56f},{.310f,.40f,-.66f},{0,1.00f,-.82f},{0,.70f,-1.52f},{0,.985f,1.02f},{.2f,1.4f,.9f},{0,.88f,-1.17f},{0,1.06f,.7f},{0,1.08f,.8f},12)});
 for(int k=0;k<2;k++)L.push_back({k?"brachkid":"brachio",k?brachkid:brachio,{-.56f,-.03f,-2.06f},{.56f,k?3.06f:3.84f,k?1.72f:1.88f},k?BN({0,1.32f,0},{0,1.66f,.56f},{0,2.64f,1.10f},{.265f,1.36f,.40f},{.285f,.62f,.40f},{.25f,1.12f,-.58f},{.280f,.50f,-.64f},{0,1.23f,-.76f},{0,.94f,-1.61f},{0,2.690f,1.19f},{.1f,2.8f,1.1f},{0,1.12f,-1.18f},{0,1.90f,.855f},{0,2.27f,1.03f},12,2,18,19):BN({0,1.32f,0},{0,1.70f,.60f},{0,3.42f,1.24f},{.265f,1.36f,.40f},{.285f,.62f,.40f},{.25f,1.12f,-.58f},{.280f,.50f,-.64f},{0,1.23f,-.76f},{0,.94f,-1.61f},{0,3.470f,1.35f},{.1f,3.6f,1.2f},{0,1.12f,-1.18f},{0,2.10f,.90f},{0,2.75f,1.13f},12,2,18,19)});
 for(int k=0;k<2;k++)L.push_back({k?"stegkid":"stego",k?stegkid:stego,{-.52f,-.03f,-2.36f},{.52f,2.22f,1.72f},BN({0,1.10f,-.10f},{0,.90f,.58f},{0,.90f,1.12f},{.235f,.80f,.40f},{.265f,.32f,.40f},{.225f,1.06f,-.56f},{.265f,.40f,-.64f},{0,1.10f,-.82f},{0,.95f,-1.62f},{0,.890f,1.195f},{.08f,1.05f,1.2f},{0,1.00f,-1.24f},{0,.87f,.8f},{0,.88f,1.0f},12)});
 for(int k=0;k<2;k++)L.push_back({k?"ankykid":"ankylo",k?ankykid:ankylo,{-.82f,-.03f,-2.42f},{.82f,1.20f,1.56f},BN({0,.68f,-.10f},{0,.68f,.66f},{0,.70f,.96f},{.340f,.60f,.44f},{.385f,.25f,.45f},{.320f,.66f,-.60f},{.375f,.27f,-.66f},{0,.69f,-.90f},{0,.585f,-1.64f},{0,.680f,.98f},{.2f,.85f,.95f},{0,.63f,-1.28f},{0,.68f,.8f},{0,.7f,.9f},12)});
 for(size_t i=n0;i<L.size();i++)L[i].bones[13].parent=15;}
