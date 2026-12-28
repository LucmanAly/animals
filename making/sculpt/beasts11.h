// Step M: the sea made again in the look of the other animals (no eyebrows, no red cheeks, quiet dark eyes, mouths that open), with the clownfish and the manta ray.
// Sizes, bone names and the middle of each body are the ones sea.js and swim.js have always used.

// bones with names of their own: the list of BN() in the same order (jaw stays number 14, because mouth.h puts its weights there). name, parent, place; what is left out stays unused at the middle
struct Bo{int i;const char*n;int up;V at;};
static std::vector<Bone> SEAB(V body,std::initializer_list<Bo> L){static const char*U[20]={"root","body","u2","u3","u4","u5","u6","u7","u8","u9","u10","u11","u12","u13","jaw","u15","u16","u17","u18","u19"};std::vector<Bone>B;for(int i=0;i<20;i++)B.push_back({U[i],i==1?0:i==0?-1:1,i?body:V{0,0,0}});for(auto&o:L)B[o.i]={o.n,o.up,o.at};return B;}
// the weights along a long body: zs from the head to the tail, one bone after the other
static void spine(M&m,float z,std::initializer_list<std::pair<float,int>> L,int first=1,float soft=.16f){if(!FULL)return;memset(m.w,0,sizeof m.w);float rest=1;int b=first;for(auto&q:L){float k=ss(q.first+soft,q.first-soft,z);m.w[b]+=rest*(1-k);rest*=k;b=q.second;}m.w[b]+=rest;}
static V rough(V c,V p,float a){return FULL?c*(1-a+2*a*fbm(p*6)):c;}

// ---- dolphin: grey blue with a dark cape and a pale belly
static M dolphin2(V p){BSYM V b1=hex(0x456f91),b2=hex(0x7fa6bf),wh=hex(0xf3f3ee),dk=hex(0x2c4a63);
 static const Ring K[]={{-1.36f,1.045f,0,0,0},{-1.28f,1.045f,.030f,.050f,.050f},{-1.08f,1.040f,.042f,.095f,.085f},{-.78f,1.02f,.092f,.150f,.140f},{-.42f,1.f,.185f,.225f,.215f},{-.02f,1.f,.262f,.285f,.275f},{.28f,1.f,.285f,.300f,.280f},{.50f,1.005f,.255f,.278f,.245f},{.68f,1.0f,.190f,.215f,.185f},{.79f,.985f,.110f,.130f,.110f},{.84f,.97f,0,0,0}};
 float h=hull(p,K,11);{float be=ell(p,{0,.935f,.870f},{.098f,.064f,.265f});h=smin(h,be,.045f);h=smin(h,ell(p,{0,.905f,.760f},{.110f,.060f,.250f}),.04f);}
 V e{.187f,1.018f,.612f};h=eyehole(h,q,e,{.92f,.06f,.38f},.050f);h=smax(h,-cap(p,{0,1.30f,.40f},{0,1.34f,.40f},.016f,.020f),.02f);
 V c=b2;if(FULL){float y=p.y-1.f,cape=ss(-.02f,.05f,y-.055f-.10f*sinf((p.z+.35f)*2.3f)+.02f*vn(p*5));c=mix(b2,b1,cape);float be=ss(.02f,-.05f,y+.085f-.10f*ss(-.2f,-.9f,p.z)-.06f*ss(.2f,.55f,p.z)+.05f*sinf(p.z*4.f));c=mix(c,wh,be);c=mix(c,mix(b2,wh,.45f),.7f*ss(.10f,.0f,fabsf(y-.02f-.12f*p.z))*ss(-.75f,-.35f,p.z)*ss(.35f,.0f,p.z)*(1-be));c=mix(c,b1,.65f*ss(.90f,1.0f,p.z)*ss(.935f,.955f,p.y));c=mix(c,dk,.55f*ss(.026f,.010f,fabsf(p.y-.985f-.05f*(p.z-.6f)))*ss(.62f,.68f,p.z)*ss(.90f,.80f,p.z));c=rough(c,p,.05f);}
 m.add(h,c,.30f,1);spine(m,p.z,{{-.28f,12},{-.72f,13},{-1.14f,15}});
 lids(m,q,e,.050f,.0f,.93f,.90f,b1*.9f,1,.008f);
 {Mo mo{.H={0,.960f,.560f},.C={0,.952f,.665f},.P={0,.932f,1.130f},.gap=.0048f,.lip=.020f,.up=.026f,.dn=.024f,.back=.030f,.soft=.030f,.deep=.17f,.hb=.04f,.hf=.06f,.tw=.044f,.th=.016f,.tl=.20f};mo.open=1.05f;mouth(m,p,mo);}
 float k,w;m.add(fin(p,{0,1.245f,-.12f},{0,1,-.52f},{0,0,1},.36f,.42f,.07f,.10f,.034f,&k,&w),FULL?mix(b1,dk,.4f*k):b1,.32f,1,.07f,-1,.10f);
 m.add(fin(q,{.205f,.850f,.30f},{.72f,-.55f,-.42f},{0,-.1f,1},.44f,.24f,.05f,.10f,.030f,&k),FULL?mix(b1,dk,.35f*k):b1,.32f,LR(4),.05f,-1,.06f);
 m.add(fin(q,{.0f,1.045f,-1.235f},{1,.0f,-.40f},{0,0,1},.45f,.30f,.05f,.06f,.030f,&k),FULL?mix(b1,dk,.35f*k):b1,.32f,15,.05f,-1,.08f);
 m.cut(sph(p,{0,1.045f,-1.50f},.115f),.04f);return m;}
// ---- blue whale: long throat pleats, pale speckles, a small fin far back
static M whale2(V p){BSYM V b1=hex(0x2f5d8c),b2=hex(0x5e8fb8),b3=hex(0x9fc3da),wh=hex(0xf4efe2),dk=hex(0x1d3c5e);
 static const Ring K[]={{-1.98f,1.27f,0,0,0},{-1.86f,1.265f,.050f,.080f,.075f},{-1.50f,1.22f,.115f,.175f,.165f},{-1.05f,1.13f,.275f,.320f,.310f},{-.55f,1.06f,.480f,.465f,.460f},{-.05f,1.02f,.620f,.575f,.580f},{.42f,1.01f,.680f,.600f,.620f},{.82f,1.02f,.640f,.545f,.580f},{1.14f,1.02f,.500f,.410f,.450f},{1.34f,1.01f,.300f,.240f,.270f},{1.43f,1.0f,0,0,0}};
 float ln=.985f-.42f*ss(1.30f,.62f,p.z)*.42f; // the lip line sinks towards the corner
 float h=hull(p,K,11);float th=ss(-.55f,-.20f,p.z)*ss(ln-.03f,ln-.09f,p.y);float an=atan2f(p.x,-(p.y-1.02f)),pl=fr(an*7.2f)-.5f;float gr=ss(.30f,.48f,fabsf(pl));if(FULL||DET)h+=.016f*gr*th;
 h=smin(h,cap(p,{0,1.585f,.60f},{0,1.545f,.95f},.045f,.020f),.08f);for(int s=0;s<1;s++)h=smax(h,-cap(q,{.028f,1.640f,.55f},{.040f,1.640f,.64f},.018f,.014f),.02f);
 V e{.595f,.955f,.640f};h=eyehole(h,q,e,{.94f,.04f,.33f},.082f);
 V c=b1;if(FULL){Cell k=cell(p*5.2f,.95f);c=mix(b1,b2,.55f*fbm(p*3.2f)+.15f);c=mix(c,b3,.75f*ss(.24f,.12f,k.f1)*(k.id>.45f)*ss(1.05f,1.2f,p.y));float be=ss(ln+.01f,ln-.03f,p.y)*ss(-.75f,-.30f,p.z)+ss(.92f,.80f,p.y)*ss(-.30f,-.75f,p.z)*ss(-1.7f,-1.2f,p.z);be=cl(be);V bc=mix(wh,mix(b2,b3,.5f),.62f*gr*th+.12f*vn(p*4));c=mix(c,bc,be);c=mix(c,dk,.35f*ss(.05f,.0f,fabsf(p.y-ln))*ss(.6f,.8f,p.z));}
 m.add(h,c,.34f,1);spine(m,p.z,{{-.45f,12},{-1.05f,13},{-1.68f,15}},1,.28f);
 lids(m,q,e,.082f,.0f,.93f,.90f,b1*.85f,1,.012f);
 {Mo mo{.H={0,.93f,.50f},.C={0,.820f,.76f},.P={0,.965f,1.40f},.gap=.0075f,.lip=.050f,.up=.055f,.dn=.075f,.back=.05f,.soft=.085f,.deep=.62f,.hb=.10f,.hf=.20f,.tw=.24f,.th=.055f,.tl=.30f};mo.open=.95f;mouth(m,p,mo);}
 float k;m.add(fin(p,{0,1.400f,-1.10f},{0,1,-.9f},{0,0,1},.20f,.30f,.05f,.05f,.030f),dk,.34f,13,.06f,-1,.10f);
 m.add(fin(q,{.580f,.760f,.30f},{.80f,-.30f,-.52f},{0,-.1f,1},.80f,.36f,.10f,.14f,.050f,&k),FULL?mix(b1,b3,.35f*k*vn(p*4)):b1,.34f,LR(4),.09f,-1,.12f);
 m.add(fin(q,{.0f,1.265f,-1.83f},{1,.05f,-.36f},{0,0,1},.80f,.42f,.08f,.10f,.045f,&k),FULL?mix(b1,dk,.3f*k):b1,.34f,15,.08f,-1,.12f);m.cut(sph(p,{0,1.27f,-2.20f},.17f),.06f);return m;}
// ---- shark: grey blue above, white below, five gill slits, a row of small teeth
static M shark2(V p){BSYM V b1=hex(0x4c6a84),b2=hex(0x7e9bb0),wh=hex(0xf6f4ee),dk=hex(0x2b3f52);
 static const Ring K[]={{-1.34f,1.08f,0,0,0},{-1.22f,1.08f,.050f,.070f,.065f},{-1.02f,1.07f,.075f,.105f,.100f},{-.68f,1.045f,.175f,.210f,.200f},{-.25f,1.02f,.310f,.330f,.310f},{.20f,1.01f,.385f,.385f,.355f},{.58f,1.02f,.365f,.340f,.330f},{.88f,1.04f,.290f,.240f,.270f},{1.10f,1.065f,.185f,.140f,.175f},{1.22f,1.08f,.09f,.07f,.09f},{1.26f,1.085f,0,0,0}};
 float h=hull(p,K,11);float ln=1.f+.035f*sinf(p.z*4.2f)-.03f*ss(.6f,1.1f,p.z);
 for(int i=0;i<5;i++){float z0=.33f-.075f*i,y=p.y-1.005f;float s=fabsf(p.z-z0+.18f*y*y*2);h+=.016f*ss(.013f,.0f,s)*ss(.150f,.115f,fabsf(y))*ss(.15f,.25f,q.x);}
 V e{.305f,1.120f,.745f};h=eyehole(h,q,e,{.86f,.10f,.50f},.062f);h=smax(h,-sph(q,{.098f,1.012f,1.150f},.017f),.012f);
 V c=b1;if(FULL){c=mix(b1,b2,.45f*fbm(p*3.5f)+.35f*ss(1.25f,1.02f,p.y));c=mix(c,wh,ss(.022f,-.022f,p.y-ln+.02f*(vn(p*6)-.5f)));float g=0;for(int i=0;i<5;i++){float z0=.33f-.075f*i,y=p.y-1.005f;g=std::max(g,ss(.012f,.004f,fabsf(p.z-z0+.18f*y*y*2))*ss(.150f,.125f,fabsf(y)));}c=mix(c,dk,.75f*g*ss(.15f,.25f,q.x));}
 m.add(h,c,.36f,1);spine(m,p.z,{{-.30f,12},{-.80f,13},{-1.16f,15}});lids(m,q,e,.062f,.10f,.90f,.92f,b1*.85f,1,.009f);
 {Mo mo{.H={0,.93f,.50f},.C={0,.888f,.640f},.P={0,.945f,1.120f},.gap=.0060f,.lip=.030f,.up=.045f,.dn=.045f,.back=.040f,.soft=.045f,.deep=.30f,.hb=.05f,.hf=.09f,.tw=.110f,.th=.032f,.tl=.20f};mo.open=1.0f;mouth(m,p,mo);
  // small white teeth behind the upper lip, seen when it opens
  if(fabsf(p.y-.93f)<.16f&&p.z>.6f){V f=norm(mo.P-mo.C),u{0,f.z,-f.y};for(int i=0;i<8;i++){float a=(i+.5f)/8.f*1.42f;V b=V{0,mo.C.y,mo.C.z}+f*(.420f*cosf(a)-.005f);Ring r;ringat(b.z,K,11,r);float yy=(b.y-r.y)/r.d;float x=r.a*sqrtf(std::max(.02f,1-yy*yy))-.052f;V g{x,b.y,b.z};if(x>.005f)tooth(m,p,q,mo,g+u*.040f,g+u*.0035f,.014f,.004f,true,V{1,.972f,.90f},.004f,.004f);}}}
 float k;m.add(fin(p,{0,1.335f,.02f},{0,1,-.48f},{0,0,1},.50f,.52f,.08f,.10f,.045f,&k),FULL?mix(b1,dk,.5f*ss(.5f,1.f,k)):b1,.36f,1,.09f,-1,.12f);m.add(fin(p,{0,1.215f,-.86f},{0,1,-1.0f},{0,0,1},.15f,.17f,.05f,.03f,.022f),b1,.36f,13,.04f,-1,.08f);m.add(fin(p,{0,.900f,-.80f},{0,-1,-.8f},{0,0,1},.15f,.17f,.05f,.03f,.022f),b2,.36f,13,.04f,-1,.08f);
 m.add(fin(q,{.320f,.850f,.18f},{.84f,-.40f,-.52f},{0,-.1f,1},.66f,.36f,.07f,.12f,.042f,&k),FULL?mix(b1,dk,.5f*ss(.6f,1.f,k)):b1,.36f,LR(4),.07f,-1,.10f);m.add(fin(q,{.120f,.870f,-.52f},{.6f,-.7f,-.5f},{0,0,1},.20f,.20f,.06f,.04f,.026f),b2,.36f,12,.04f,-1,.08f);
 m.add(fin(p,{0,1.090f,-1.20f},{0,1,-.62f},{0,0,1},.68f,.32f,.07f,.05f,.036f,&k),FULL?mix(b1,dk,.45f*k):b1,.36f,15,.06f,-1,.08f);m.add(fin(p,{0,1.060f,-1.20f},{0,-1,-.60f},{0,0,1},.42f,.28f,.06f,.03f,.034f,&k),FULL?mix(b1,dk,.45f*k):b1,.36f,15,.06f,-1,.08f);return m;}
// ---- octopus: a soft bag of a head, eyes that stand up, eight arms with two rows of suckers
static const float OA[4]={.42f,1.16f,1.92f,2.72f};
static M octo2(V p){BSYM V o1=hex(0xc84f38),o2=hex(0xee8a5c),o3=hex(0x8f2f2a),pa=hex(0xffe3cc),pk=hex(0xf7b9a4);
 float bump=0,sp=0;if(FULL||DET){Cell k=cell(p*9.f,.95f);bump=ss(.42f,.10f,k.f1);sp=k.id;}
 V c=o1;if(FULL){c=mix(o1,o2,.60f*fbm(p*4.f)+.05f);c=mix(c,pa,.45f*bump*(sp>.55f));c=mix(c,o3,.35f*ss(.55f,.75f,vn(p*3.3f))*ss(.9f,1.2f,p.y));}auto bp=[&](float a){return DET?-a*bump*(sp>.35f):0;};
 {float h=ell(rx(p-V{0,1.400f,-.13f},.18f),{0,0,0},{.420f,.500f,.450f});h=smin(h,ell(p,{0,.900f,.03f},{.330f,.290f,.335f}),.16f);h=smin(h,ell(q,{.200f,1.105f,.195f},{.135f,.135f,.140f}),.07f);V e{.215f,1.118f,.262f};h=eyehole(h,q,e,{.60f,.10f,.78f},.080f);h=smin(h,cap(q,{.300f,.830f,.10f},{.395f,.800f,.200f},.060f,.045f),.05f);h=smax(h,-cap(q,{.395f,.800f,.200f},{.430f,.790f,.235f},.026f,.034f),.012f);
  m.add(h+bp(.010f),c,.42f,3,.05f,-1,.16f);if(FULL){float k=ss(.86f,.62f,p.y);m.w[3]*=1-k;m.w[1]+=k;}lids(m,q,e,.080f,-.05f,.86f,.86f,mix(o1,o3,.4f),3,.012f);
  Mo mo{.H={0,.900f,.12f},.C={0,.838f,.235f},.P={0,.832f,.372f},.w=.100f,.gap=.0050f,.lip=.020f,.up=.032f,.dn=.030f,.back=.040f,.bow=1.4f,.soft=.030f,.deep=.18f,.hb=.05f,.hf=.07f,.tw=.052f,.th=.020f,.tl=.070f};mouth(m,p,mo);}
 m.add(ell(p,{0,.545f,0},{.380f,.200f,.380f})+bp(.008f),c,.42f,1,.09f,-1,.14f);
 for(int i=0;i<4;i++){float S=sinf(OA[i]),C=cosf(OA[i]);V o{q.x*S+p.z*C,p.y,q.x*C-p.z*S};/* o.x outwards, o.z across */if(!FULL&&o.x<-.1f)continue;float in=i%2?.06f:0,tw=i%2?.10f:-.10f;V v{o.x,o.y,o.z};
  V A{.18f,.50f,0},B{.52f+in,.60f,0},Cc{.62f+in,.200f,tw*.5f},D{.66f+in,-.020f,tw*.7f},E{.90f,.030f,tw},F{1.10f+in*.4f,.075f,tw*1.1f},G{1.12f+in*.4f,.330f,tw*1.1f},H{.965f+in*.4f,.300f,tw*1.0f};
  float t1,t2,t3;float a=bez(v,A,B,Cc,.142f,.092f,7,&t1),b=bez(v,Cc,D,E,.092f,.066f,7,&t2),e=bez(v,E,F,G,.066f,.034f,7,&t3),g=bez(v,G,{1.13f+in*.4f,.43f,tw*1.1f},H,.034f,.018f,6);float d=smin(smin(a,b,.03f),smin(e,g,.012f),.02f);
  int ba=4+2*i,bb=i==0?16:i==1?18:0;bool out=bb&&v.x>.62f;m.add(d+bp(.006f),c,.42f,LR(out?bb:ba),.045f,-1,.10f);
  // the pale side with its suckers looks down, and outwards where the tip curls up
  if(d<.09f)for(int j=0;j<13;j++){float u=.10f+j*.223f;V P,T2;float r;if(u<1){V a1=mix(A,B,u),b1=mix(B,Cc,u);P=mix(a1,b1,u);T2=norm(b1-a1);r=mix(.142f,.092f,u);}else if(u<2){float s=u-1;V a1=mix(Cc,D,s),b1=mix(D,E,s);P=mix(a1,b1,s);T2=norm(b1-a1);r=mix(.092f,.066f,s);}else{float s=u-2;V a1=mix(E,F,s),b1=mix(F,G,s);P=mix(a1,b1,s);T2=norm(b1-a1);r=mix(.066f,.034f,s);}
   V nn=norm(V{T2.y,-T2.x,0});for(int s:{-1,1}){V w=P+nn*(r*.82f)+V{0,0,s*r*.42f};float q0=len(v-w);if(q0>r*.7f&&FULL)continue;float ring=smax(sph(v,w,r*.36f),-sph(v,w+nn*(r*.30f),r*.24f),r*.05f);m.add(ring,pa,.45f,LR(out?bb:ba),r*.10f,.004f,.004f);}}
  if(FULL)m.paint(.55f*ss(-.25f,-.75f,(v.y-(v.x<.62f?mix(.52f,.20f,cl((v.x-.2f)/.42f)):.03f))/.08f)*ss(.05f,.0f,d)*(v.x<1.0f),pk);}
 return m;}
// ---- green sea turtle: plates on the shell, a skin of scales, long flippers
static M turtle2(V p){BSYM V s1=hex(0x6a5a34),s2=hex(0xa8924f),s3=hex(0x3e3a26),sk=hex(0x5f7a4a),sk2=hex(0xe6ddb0),dk=hex(0x3a4c34),pl=hex(0xf3e6b8);const V TC{0,.93f,-.03f},TR{.600f,.360f,.740f};
 V u=norm(V{q.x/TR.x,(p.y-TC.y)/TR.y,(p.z-TC.z)/TR.z});float f1=9,f2=9;V C1{0,1,0};auto see=[&](V s){float d=len(u-s);if(d<f1){f2=f1;f1=d;C1=s;}else if(d<f2)f2=d;};
 for(float z:{.80f,.42f,.0f,-.42f,-.80f})see({0,sqrtf(1-z*z),z});for(float z:{.60f,.21f,-.20f,-.60f}){float r=sqrtf(1-z*z);see({r*.86f,r*.51f,z});}float rim=ss(.20f,.13f,u.y),ed=f2-f1;if(rim>0){float a=atan2f(u.x,u.z)*3.8f,x=.5f-fabsf(fr(a)-.5f);ed=mix(ed,std::min(x*.30f,fabsf(u.y-.165f)*1.6f),rim);}else ed=std::min(ed,(u.y-.165f)*1.6f);ed=std::max(ed,0.f);
 {float d=ell(p,TC,TR);d=smin(d,smax(tor(p,{0,.920f,TC.z},.590f,.735f,.042f),p.y-1.02f,.03f),.05f);d=smax(d-(.014f*ss(.0f,.16f,ed)-.010f*ss(.05f,.0f,ed)),.905f-p.y,.03f);V c=s1;if(FULL){float an=atan2f(u.z-C1.z,u.x-C1.x),ray=.5f+.5f*sinf(an*13+3*vn(p*6));c=mix(s1,s2,ss(.25f,.8f,ray)*.75f);c=mix(c,s3,.45f*ss(.55f,.8f,vn(p*7)));c=mix(c,pl,.70f*ss(.050f,.018f,ed));c=mix(c,s1,.2f*vn(p*20));}m.add(d,c,.38f,1,.02f,-1,.05f);
  m.add(ell(p,{0,.895f,-.03f},{.520f,.125f,.665f}),FULL?mix(pl,s2,.45f*ss(.012f,.004f,q.x)+.40f*ss(.95f,.99f,sinf(p.z*15+1))):pl,.5f,1,.03f,.012f,.05f);}
 auto sc=[&](V p,float f,V a,V b){if(!FULL)return a;Cell k=cell(p*f,.75f);V c=mix(a,a*1.25f,k.id);return mix(b,c,ss(.03f,.16f,k.f2-k.f1));};auto sd=[&](V p,float f){if(!DET)return 0.f;Cell k=cell(p*f,.75f);return -.0035f*ss(.03f,.2f,k.f2-k.f1);};
 {V c=FULL?mix(sk2,sc(p,11.f,sk,sk2),ss(.90f,.97f,p.y)):sk;m.add(tube(p,{0,.910f,.50f},{0,.925f,.72f},{0,1.010f,.90f},.185f,.150f)+sd(p,11),c,.55f,3,.035f,.02f,.12f);float h=ell(p,{0,1.045f,.985f},{.172f,.158f,.205f});h=smin(h,ell(p,{0,1.010f,1.115f},{.112f,.108f,.095f}),.05f);h=smin(h,ell(p,{0,.955f,1.030f},{.115f,.060f,.130f}),.04f);V e{.124f,1.082f,1.062f};h=eyehole(h,q,e,{.74f,.10f,.66f},.058f);h=smax(h,-sph(q,{.026f,1.058f,1.205f},.010f),.006f);
  V hc=sk;if(FULL){hc=sc({p.x*1.f,p.y,p.z*.9f},8.2f,mix(sk,dk,.35f),sk2);hc=mix(hc,sk2,ss(.985f,.945f,p.y));hc=mix(hc,mix(sk2,sk,.25f),.8f*ss(1.14f,1.18f,p.z));}m.add(h+sd(p,8.2f)*ss(.06f,.1f,len(q-e)),hc,.5f,3,.04f,-1,.08f);lids(m,q,e,.058f,.0f,.90f,.90f,mix(sk,dk,.3f),3,.010f);
  Mo mo{.H={0,.995f,.900f},.C={0,.978f,1.000f},.P={0,.975f,1.205f},.gap=.0045f,.lip=.020f,.up=.030f,.dn=.026f,.back=.035f,.soft=.032f,.deep=.18f,.hb=.03f,.hf=.05f,.tw=.052f,.th=.018f,.tl=.10f};mouth(m,p,mo);}
 float k,w;{float d=fin(q,{.400f,.905f,.400f},{.90f,-.10f,-.30f},{.22f,0,1},.96f,.36f,.10f,.30f,.044f,&k,&w);V c=sk;if(FULL)c=mix(sc({p.x,0,p.z},10.f,mix(sk,dk,.35f),sk2),sk2,.7f*ss(.80f,.98f,fabsf(w)));m.add(d+sd({p.x,0,p.z},10),c,.5f,LR(4),.05f,.02f,.08f);}
 {float d=fin(q,{.330f,.890f,-.500f},{.62f,-.05f,-.75f},{1,0,.8f},.46f,.24f,.16f,.02f,.036f,&k,&w);V c=sk;if(FULL)c=mix(sc({p.x,0,p.z},11.f,mix(sk,dk,.35f),sk2),sk2,.7f*ss(.80f,.98f,fabsf(w)));m.add(d+sd({p.x,0,p.z},11),c,.5f,LR(8),.04f,.02f,.08f);}
 m.add(cap(p,{0,.895f,-.66f},{0,.880f,-.880f},.070f,.016f),sk,.55f,12,.04f);return m;}
// ---- sea horse: rings of bone from head to tail
static M seaho2(V p){BSYM V y1=hex(0xe09a2c),y2=hex(0xffd878),br=hex(0x96521c),pa=hex(0xfff0c4),fi=hex(0xf6d79a);
 // the middle line: neck, belly, tail and the curl at its end
 V N{0,1.420f,-.085f},A{0,1.250f,-.150f},B{0,.980f,-.010f},C{0,.700f,.045f},D{0,.480f,.035f};float t1,t2;float a=bez(p,N,A,B,0,0,7,&t1),b=bez(p,B,{0,.86f,.055f},C,0,0,7,&t2),t3,c=bez(p,C,{0,.56f,.050f},D,0,0,6,&t3);
 float al=0,r=0,d;{float ra=mix(.110f,.205f,ss(.15f,1.f,t1)),rb=mix(.205f,.120f,ss(.1f,1.f,t2)),rc=mix(.120f,.085f,t3);float da=a-ra,db=b-rb,dc=c-rc;if(da<db&&da<dc){d=da;al=t1*.47f;r=ra;}else if(db<dc){d=db;al=.47f+t2*.29f;r=rb;}else{d=dc;al=.76f+t3*.23f;r=rc;}}
 {V o{0,.330f,.155f};float bst=9;V pr=D;float al2=0;for(int i=1;i<=22;i++){float k=i/22.f,g=2.55f+k*7.0f,R=.200f*(1-.66f*k);V q1=o+V{0,sinf(g)*R,cosf(g)*R};float h,e=capt(p,pr,q1,h)-mix(.084f,.024f,(i-1+h)/22.f);if(e<bst){bst=e;al2=.99f+(i-1+h)*.036f;}pr=q1;}if(bst<d){d=smin(d,bst,.02f);al=al2;}else d=smin(d,bst,.02f);}
 float seg=fr(al*17.5f),ri=ss(.32f,.06f,fabsf(seg-.5f)),kn=0;{float an=atan2f(p.x,p.z);kn=ss(.86f,1.f,cosf(an*4.f+3.14159f*0));}
 V col=y1;if(FULL){col=mix(y1,y2,.75f*ri+.2f*vn(p*6));col=mix(col,br,.55f*ss(.12f,.0f,ri)+.25f*ss(.6f,.8f,vn(p*5)));col=mix(col,pa,.55f*ss(.02f,.12f,p.z)*ss(.62f,.8f,p.y)*ri);}
 m.add(d-.016f*ri-.012f*ri*kn,col,.5f,p.y>.74f?1:p.y>.36f?12:13,.03f,-1,.12f);
 {float h=ell(p,{0,1.545f,.010f},{.128f,.150f,.170f});h=smin(h,cap(p,{0,1.420f,-.085f},{0,1.50f,-.03f},.110f,.115f),.05f);h=smin(h,cap(p,{0,1.510f,.12f},{0,1.440f,.500f},.062f,.044f),.05f);h=smin(h,ell(p,{0,1.435f,.525f},{.052f,.056f,.045f}),.025f);h=smax(h,-cap(p,{0,1.430f,.550f},{0,1.424f,.600f},.018f,.026f),.012f);h=smin(h,cap(q,{.070f,1.655f,.115f},{.100f,1.705f,.135f},.022f,.008f),.03f);
  for(int i=0;i<5;i++){float g=i*1.2566f;h=smin(h,cap(p,{0,1.675f,-.045f},{sinf(g)*.060f,1.825f-.012f*(i%2),-.055f+cosf(g)*.060f},.036f,.013f),.022f);}V e{.108f,1.570f,.085f};h=eyehole(h,q,e,{.90f,.04f,.42f},.050f);V hc=y1;if(FULL){hc=mix(y1,y2,.55f*fbm(p*8));hc=mix(hc,br,.45f*ss(.25f,.0f,fabsf(fr(p.z*9.f)-.5f)-.32f)*ss(.16f,.22f,p.z));hc=mix(hc,br,.45f*ss(.022f,.010f,fabsf(len(q-e)-.082f)));hc=mix(hc,pa,.5f*ss(1.75f,1.82f,p.y));}m.add(h,hc,.48f,3,.03f,-1,.09f);lids(m,q,e,.050f,.0f,.90f,.90f,y1*.9f,3,.008f);}
 auto fan=[&](V q,V o,V dir,V ch,float L,float w0,float w1,int b){float k,w;float d=fin(q,o,dir,ch,L,w0,w1,0,.016f,&k,&w);float ra=.5f+.5f*sinf(w*17);m.add(d-(DET?.003f*ra:0),FULL?mix(fi,y1,.65f*ra+.2f*k):fi,.45f,b,.012f,.008f,.03f);};
 fan(p,{0,1.010f,-.175f},{0,-.12f,-1},{0,1,-.12f},.215f,.200f,.330f,15);fan(q,{.105f,1.455f,-.055f},{.62f,.0f,-.78f},{0,1,0},.145f,.080f,.150f,LR(16));return m;}
// ---- jellyfish: a bell with ribs and a four-leaved flower inside, frills and thin threads
static M jelly2(V p){BSYM V l1=hex(0x9a7be0),l2=hex(0xd8c4ff),pk=hex(0xf6a6d8),pk2=hex(0xffd7ee),dk=hex(0x6a4fc0),wh=hex(0xfff4ff);float an=atan2f(p.x,p.z),rib=.5f+.5f*cosf(an*16);
 {float r=hypotf(p.x,p.z);float d=ell(p,{0,1.270f,0},{.500f,.510f,.500f});float ed=1.155f-.030f*rib;d=smax(d,ed-p.y,.05f);d=smax(d,-ell(p,{0,1.165f,0},{.400f,.330f,.400f}),.05f);d-=.007f*rib*ss(.12f,.35f,r);V c=l1;if(FULL){c=mix(l1,l2,.70f*ss(1.28f,1.75f,p.y)+.35f*rib*ss(.1f,.4f,r));c=mix(c,pk,.75f*ss(1.27f,1.13f,p.y));float fl=0;for(int i=0;i<4;i++){float g=i*1.5708f+.7854f;V o{p.x-sinf(g)*.155f,0,p.z-cosf(g)*.155f};float k=len(V{o.x,0,o.z});fl=std::max(fl,ss(.028f,.012f,fabsf(k-.098f)));}c=mix(c,pk2,.85f*fl*ss(1.55f,1.65f,p.y));Cell k=cell(p*8.5f,.9f);c=mix(c,wh,.5f*ss(.20f,.10f,k.f1)*(k.id>.5f)*ss(1.3f,1.45f,p.y));}m.add(d,c,.22f,1,.02f,-1,.06f);}
 V e{.150f,1.345f,.430f};{lids(m,q,e,.056f,.0f,.92f,.90f,l1,1,.009f);}
 // the frills under the bell
 static const int A[4]={4,6,8,10};for(int i=0;i<2;i++){float z=i?-1.f:1.f;V o{q.x,p.y,p.z*z};float tw=p.y*13.f+i*1.7f;V c0{.075f+.030f*sinf(tw*.55f),0,.075f+.030f*cosf(tw*.55f)};V v{o.x-c0.x,0,o.z-c0.z};float ca=cosf(tw),sa=sinf(tw);float a=v.x*ca+v.z*sa,b=-v.x*sa+v.z*ca;float w=mix(.030f,.095f,ss(.52f,1.15f,p.y))*(1+.15f*sinf(p.y*46));float d=smax(sqrtf(a*a*.30f+b*b*3.2f)*.62f-w*.36f,fabsf(p.y-.86f)-.330f,.04f);m.add(d,FULL?mix(pk,pk2,ss(.35f,1.f,fabsf(a)/w)):pk,.35f,LR(A[i]),.02f,-1,.05f);}
 // eight threads, thin at the end. A[] of them hang on the edge
 for(int i=0;i<8;i++){float g=i*.7854f+.2f;V o{sinf(g)*.445f,1.145f,cosf(g)*.445f},s{sinf(g+.12f)*.475f,.75f,cosf(g+.12f)*.475f},b{sinf(g+.02f)*.430f,.185f+.10f*(i%3),cosf(g+.02f)*.430f};float t;float d=bez(p,o,s,b,.022f,.007f,7,&t)-(DET?.003f*sinf(p.y*90):0);m.add(d,FULL?mix(pk,dk,.5f*t):pk,.4f,20+i,.014f,-1,.03f);}
 return m;}
// ---- angelfish: yellow and blue, long fins that end in threads
static M reef2(V p){BSYM V ye=hex(0xffc928),y2=hex(0xffe98a),bl=hex(0x2356c8),bl2=hex(0x49b4f2),dk=hex(0x16244e),or_=hex(0xff8a2a);
 static const Ring K[]={{-.56f,1.f,0,0,0},{-.50f,1.f,.050f,.100f,.100f},{-.36f,1.f,.080f,.190f,.190f},{-.16f,1.f,.140f,.360f,.355f},{.08f,1.f,.172f,.420f,.415f},{.28f,1.f,.160f,.345f,.340f},{.43f,.985f,.118f,.205f,.205f},{.53f,.965f,.070f,.100f,.095f},{.585f,.955f,0,0,0}};
 float sd=0,si=0;if(FULL||DET){float an=atan2f(p.y-1.f,p.z+.9f);float a=an*15,b=p.z*13.f+.5f*(((int)floorf(a))&1);V o{fr(a)-.5f,fr(b)-.5f,0};sd=ss(.62f,.25f,hypotf(o.x,o.y+.12f));si=h3((int)floorf(a),(int)floorf(b),3);}
 float h=hull(p,K,9);V e{.128f,1.068f,.392f};h=eyehole(h,q,e,{.90f,.04f,.42f},.050f);V c=ye;if(FULL){float s=.5f+.5f*sinf((p.z+.10f*(p.y-1)*(p.y-1)*3)*24.f);c=mix(mix(ye,y2,.5f*sd),mix(bl,bl2,.5f*sd),ss(.62f,.80f,s)*ss(.22f,.16f,p.z));c=mix(c,mix(ye,or_,.35f),ss(-.40f,-.46f,p.z));c=mix(c,y2,ss(.30f,.44f,p.z)*.6f);c=mix(c,bl,ss(.030f,.018f,fabsf(p.z-.215f+.25f*(p.y-1)*(p.y-1))));c=mix(c,mix(bl,dk,.5f),.9f*ss(.052f,.040f,fabsf(p.z-.385f+.12f*(p.y-1.07f)))*ss(.93f,.97f,p.y)*ss(1.30f,1.24f,p.y));}
 m.add(h-(DET?.006f*sd*ss(.40f,.30f,p.z):0),c,.34f,1);spine(m,p.z,{{-.25f,12},{-.52f,15}},1,.10f);lids(m,q,e,.050f,.0f,.93f,.92f,ye,1,.007f);
 {Mo mo{.H={0,.965f,.400f},.C={0,.950f,.468f},.P={0,.952f,.580f},.gap=.0040f,.lip=.015f,.up=.022f,.dn=.020f,.back=.022f,.soft=.024f,.deep=.13f,.hb=.02f,.hf=.04f,.tw=.026f,.th=.010f,.tl=.045f};mouth(m,p,mo);}
 auto ray=[&](float d,float k,float w,int b,V base,float n){float r=.5f+.5f*sinf(w*n);V c=base;if(FULL){c=mix(base,mix(bl,bl2,.4f*r),ss(.45f,.85f,k));c=mix(c,y2,.25f*r);c=mix(c,bl2,.8f*ss(.93f,1.f,k));}m.add(d-(DET?.003f*r:0),c,.38f,b,.025f,.012f,.05f);};float k,w;
 ray(fin(p,{0,1.335f,-.03f},{0,.80f,-.72f},{0,.5f,1},.52f,.50f,.09f,.10f,.022f,&k,&w),k,w,4,ye,19);ray(fin(p,{0,.665f,-.05f},{0,-.80f,-.72f},{0,-.5f,1},.52f,.46f,.09f,.10f,.022f,&k,&w),k,w,6,ye,19);ray(fin(p,{0,1.f,-.50f},{0,0,-1},{0,1,0},.36f,.20f,.46f,0,.020f,&k,&w),k*.8f,w,15,or_,15);ray(fin(q,{.150f,.935f,.130f},{.55f,-.22f,-.80f},{0,1,0},.27f,.10f,.20f,0,.014f,&k,&w),k*.55f,w,LR(8),ye,13);return m;}
// ---- clownfish: orange, three white bands with dark edges, round fins
static M clown(V p){BSYM V or_=hex(0xf9701a),o2=hex(0xffa23e),wh=hex(0xfffaf0),dk=hex(0x241a20);
 static const Ring K[]={{-.68f,1.f,0,0,0},{-.60f,1.f,.055f,.120f,.120f},{-.42f,1.f,.100f,.180f,.180f},{-.12f,1.f,.180f,.290f,.285f},{.18f,1.f,.225f,.325f,.315f},{.42f,1.f,.212f,.265f,.262f},{.60f,.99f,.145f,.170f,.175f},{.70f,.975f,.075f,.085f,.09f},{.735f,.97f,0,0,0}};
 float sd=0;if(FULL||DET){float a=(p.y-1.f)*13.f,b=p.z*11.f+.5f*(((int)floorf(a))&1);sd=ss(.62f,.22f,hypotf(fr(a)-.5f,fr(b)-.38f));}
 float h=hull(p,K,9);V e{.163f,1.065f,.490f};h=eyehole(h,q,e,{.86f,.10f,.50f},.064f);h=smin(h,ell(p,{0,.925f,.620f},{.090f,.045f,.090f}),.03f);
 auto band=[&](float z,float y){float b=1e9f;float yy=y-1.f;b=std::min(b,fabsf(z-.255f+.10f*yy*yy*4)-.062f);b=std::min(b,fabsf(z+.110f-.070f*expf(-yy*yy/.012f)+.02f)-.060f);b=std::min(b,fabsf(z+.500f)-.036f);return b;};
 V c=or_;float bd=band(p.z,p.y);if(FULL){c=mix(or_,o2,.55f*sd*ss(.40f,.30f,p.z)+.30f*ss(.95f,.75f,p.y));c=mix(c,dk,ss(.026f,.016f,bd));c=mix(c,wh,ss(.004f,-.006f,bd));}
 m.add(h-(DET?.006f*sd*ss(.40f,.30f,p.z):0),c,.34f,1);spine(m,p.z,{{-.25f,12},{-.55f,15}},1,.12f);lids(m,q,e,.064f,.0f,.93f,.92f,or_,1,.009f);
 {Mo mo{.H={0,.965f,.460f},.C={0,.945f,.560f},.P={0,.945f,.725f},.gap=.0046f,.lip=.019f,.up=.030f,.dn=.028f,.back=.030f,.soft=.030f,.deep=.16f,.hb=.03f,.hf=.05f,.tw=.045f,.th=.016f,.tl=.075f};mouth(m,p,mo);}
 auto ray=[&](float d,float k,float w,int b,float n){float r=.5f+.5f*sinf(w*n);V c=or_;if(FULL){c=mix(or_,o2,.55f*r);float e=std::max(k,fabsf(w));c=mix(c,wh,.7f*ss(.80f,.84f,e)*ss(.93f,.89f,e));c=mix(c,dk,ss(.90f,.94f,e));}m.add(d-(DET?.003f*r:0),c,.38f,b,.022f,.010f,.05f);};float k,w;
 ray(fin(p,{0,1.255f,.10f},{0,1,-.30f},{0,0,1},.21f,.42f,.30f,.05f,.022f,&k,&w),k,w,4,17);ray(fin(p,{0,1.195f,-.28f},{0,1,-.55f},{0,.2f,1},.22f,.26f,.20f,.03f,.020f,&k,&w),k,w,4,13);ray(fin(p,{0,.790f,-.24f},{0,-1,-.55f},{0,-.2f,1},.22f,.28f,.20f,.03f,.020f,&k,&w),k,w,6,13);ray(fin(p,{0,1.f,-.62f},{0,0,-1},{0,1,0},.33f,.22f,.40f,0,.020f,&k,&w),k,w,15,15);ray(fin(q,{.200f,.930f,.180f},{.72f,-.20f,-.66f},{0,1,0},.32f,.14f,.30f,0,.016f,&k,&w),k,w,LR(8),13);ray(fin(q,{.085f,.735f,.18f},{.35f,-.85f,-.42f},{0,0,1},.24f,.13f,.12f,0,.016f,&k,&w),k,w,1,9);return m;}
// ---- manta ray: wide wings, two horns that roll food into its mouth, a thin tail
static M manta(V p){BSYM V b1=hex(0x22324a),b2=hex(0x47617f),wh=hex(0xf7f5ee),gy=hex(0xb9c4cd),dk=hex(0x131c2c);float x=q.x,s=cl(x/1.42f);
 float y0=1.f+.055f*sinf(s*2.4f),ld=mix(.480f,.300f,ss(.0f,.25f,s))-.62f*powf(cl((s-.18f)/.82f),1.55f),tr=-.560f+.330f*ss(.0f,.45f,s)-.150f*ss(.45f,1.f,s);float md=(ld+tr)*.5f,hw=std::max(.012f,(ld-tr)*.5f);float a=(p.z-md)/hw;float t0=mix(.175f,.018f,powf(ss(-.05f,.95f,s),.62f));float t=t0*sqrtf(std::max(.015f,1-a*a*.98f))*(1+.25f*ss(-.2f,.6f,a)*(1-s));
 float yy=p.y-y0;float d=smax((fabsf(p.z-md)-hw)*.8f,(fabsf(yy)-t)*.85f,.030f);d=smax(d,x-1.42f,.03f);
 // the broad head between the horns
 d=smin(d,ell(p,{0,1.005f,.38f},{.355f,.135f,.340f}),.08f);V e{.338f,1.035f,.500f};d=eyehole(d,q,e,{.93f,.18f,.32f},.050f);
 for(int i=0;i<5;i++){float zz=.20f-.075f*i;d+=.012f*ss(.010f,.0f,fabsf(p.z-zz-.10f*(x-.2f)))*ss(.13f,.10f,fabsf(x-.225f))*(yy<0);}
 V c=b1;if(FULL){c=mix(b1,b2,.55f*fbm(p*3.f));float sh=ss(.055f,-.02f,fabsf(p.z-.165f+.35f*(x-.32f))-.055f+.05f*vn(p*5))*ss(.10f,.20f,x)*ss(.66f,.48f,x);c=mix(c,mix(wh,gy,.3f),.88f*sh);c=mix(c,gy,.35f*ss(.10f,.0f,tr+.06f-p.z+.0f)*0);V u=mix(wh,gy,.35f*fbm(p*4)+.55f*ss(.75f,1.f,s)+.5f*ss(.82f,1.f,-a));Cell k=cell({p.x*7.f,0,p.z*7.f},.95f);u=mix(u,b1,.85f*ss(.24f,.17f,k.f1)*(k.id>.62f)*ss(.05f,-.05f,p.z)*ss(.55f,.45f,x));for(int i=0;i<5;i++){float zz=.20f-.075f*i;u=mix(u,b1,.8f*ss(.013f,.005f,fabsf(p.z-zz-.10f*(x-.2f)))*ss(.13f,.11f,fabsf(x-.225f)));}c=mix(u,c,ss(-.018f,.012f,yy+.02f*ss(.3f,.6f,p.z)));}
 m.add(d,c,.36f,1);if(FULL){float k1=ss(.22f,.48f,x),k2=ss(.70f,1.02f,x);memset(m.w,0,sizeof m.w);m.w[1]=1-k1;m.w[LR(4)]=k1*(1-k2);m.w[LR(6)]=k1*k2;}
 lids(m,q,e,.050f,.0f,.92f,.90f,b1,1,.008f);
 {Mo mo{.H={0,1.000f,.36f},.C={0,.985f,.50f},.P={0,.975f,.715f},.w=.205f,.gap=.0055f,.lip=.024f,.up=.045f,.dn=.045f,.back=.050f,.bow=.35f,.soft=.040f,.deep=.20f,.hb=.05f,.hf=.08f,.tw=.090f,.th=.020f,.tl=.085f};mouth(m,p,mo);}
 {float k;V o{.285f,.995f,.600f};float h=fin(q,o,{.06f,-.10f,1},{.25f,1,0},.36f,.170f,.110f,-.04f,.032f,&k);m.add(h,FULL?mix(mix(b1,b2,.3f*k),wh,.8f*ss(.0f,-.02f,q.x-.300f-.02f*k)):b1,.36f,LR(16),.04f,-1,.05f);}
 m.add(cap(p,{0,1.010f,-.50f},{0,1.02f,-1.34f},.034f,.008f),b1,.4f,p.z<-.86f?13:12,.05f,-1,.10f);m.add(fin(p,{0,1.055f,-.50f},{0,.8f,-.8f},{0,0,1},.10f,.12f,.04f,.02f,.014f),b1,.4f,1,.03f);return m;}

static void MORESEA(std::vector<Creature>&L){
 L.push_back({"dolphin",dolphin2,{-.62f,.52f,-1.56f},{.62f,1.68f,1.20f},SEAB({0,1,.15f},{{12,"t1",1,{0,1,-.28f}},{13,"t2",12,{0,1.02f,-.72f}},{15,"tail",13,{0,1.04f,-1.14f}},{4,"finL",1,{.23f,.85f,.30f}},{5,"finR",1,{-.23f,.85f,.30f}},{14,"jaw",1,{0,.960f,.560f}}})});
 L.push_back({"whale",whale2,{-1.24f,.30f,-2.34f},{1.24f,1.72f,1.52f},SEAB({0,1.05f,.2f},{{12,"t1",1,{0,1.02f,-.45f}},{13,"t2",12,{0,1.1f,-1.05f}},{15,"tail",13,{0,1.26f,-1.68f}},{4,"finL",1,{.60f,.76f,.28f}},{5,"finR",1,{-.60f,.76f,.28f}},{14,"jaw",1,{0,.93f,.50f}}})});
 L.push_back({"shark",shark2,{-.92f,.50f,-1.68f},{.92f,1.90f,1.34f},SEAB({0,1,.2f},{{12,"t1",1,{0,1.02f,-.30f}},{13,"t2",12,{0,1.04f,-.80f}},{15,"tail",13,{0,1.07f,-1.16f}},{4,"finL",1,{.34f,.84f,.20f}},{5,"finR",1,{-.34f,.84f,.20f}},{14,"jaw",1,{0,.93f,.50f}}})});
 {auto A=[&](int i,float r,float y,float g){return V{g*sinf(OA[i])*r,y,cosf(OA[i])*r};};L.push_back({"octopus",octo2,{-1.24f,-.12f,-1.16f},{1.24f,1.98f,1.16f},SEAB({0,.6f,0},{{3,"head",1,{0,.80f,0}},{14,"jaw",3,{0,.90f,.12f}},{4,"a1L",1,A(0,.31f,.47f,1)},{5,"a1R",1,A(0,.31f,.47f,-1)},{6,"a2L",1,A(1,.31f,.47f,1)},{7,"a2R",1,A(1,.31f,.47f,-1)},{8,"a3L",1,A(2,.31f,.47f,1)},{9,"a3R",1,A(2,.31f,.47f,-1)},{10,"a4L",1,A(3,.31f,.47f,1)},{11,"a4R",1,A(3,.31f,.47f,-1)},{16,"b1L",4,A(0,.64f,.12f,1)},{17,"b1R",5,A(0,.64f,.12f,-1)},{18,"b2L",6,A(1,.70f,.12f,1)},{19,"b2R",7,A(1,.70f,.12f,-1)}})});}
 L.push_back({"turtle",turtle2,{-1.42f,.70f,-1.06f},{1.42f,1.36f,1.26f},SEAB({0,.95f,0},{{3,"head",1,{0,.93f,.55f}},{14,"jaw",3,{0,.995f,.90f}},{4,"flL",1,{.45f,.90f,.38f}},{5,"flR",1,{-.45f,.90f,.38f}},{8,"hlL",1,{.36f,.88f,-.54f}},{9,"hlR",1,{-.36f,.88f,-.54f}},{12,"tail",1,{0,.89f,-.72f}}})});
 L.push_back({"seahorse",seaho2,{-.28f,.06f,-.44f},{.28f,1.90f,.62f},SEAB({0,1,0},{{3,"head",1,{0,1.42f,-.08f}},{12,"tail1",1,{0,.74f,.04f}},{13,"tail2",12,{0,.42f,.03f}},{15,"dors",1,{0,1.0f,-.17f}},{16,"earL",3,{.105f,1.455f,-.055f}},{17,"earR",3,{-.105f,1.455f,-.055f}}})});
 {auto B=SEAB({0,1.3f,0},{{4,"a1",1,{.07f,1.33f,.07f}},{5,"a4",1,{-.07f,1.33f,.07f}},{6,"a2",1,{.07f,1.33f,-.07f}},{7,"a3",1,{-.07f,1.33f,-.07f}}});static const char*T[8]={"t1","t2","t3","t4","t5","t6","t7","t8"};for(int i=0;i<8;i++){float g=i*.7854f+.2f;B.push_back({T[i],1,{sinf(g)*.445f,1.145f,cosf(g)*.445f}});}L.push_back({"jelly",jelly2,{-.56f,.12f,-.56f},{.56f,1.84f,.56f},B});}
 L.push_back({"reef",reef2,{-.36f,.10f,-1.00f},{.36f,1.92f,.66f},SEAB({0,1,.05f},{{12,"t1",1,{0,1,-.25f}},{15,"tail",12,{0,1,-.52f}},{4,"dors",1,{0,1.33f,-.02f}},{6,"anal",1,{0,.67f,-.06f}},{8,"finL",1,{.15f,.93f,.13f}},{9,"finR",1,{-.15f,.93f,.13f}},{14,"jaw",1,{0,.965f,.40f}}})});
 L.push_back({"clown",clown,{-.52f,.44f,-1.02f},{.52f,1.56f,.80f},SEAB({0,1,.05f},{{12,"t1",1,{0,1,-.25f}},{15,"tail",12,{0,1,-.56f}},{4,"dors",1,{0,1.25f,-.02f}},{6,"anal",1,{0,.78f,-.20f}},{8,"finL",1,{.20f,.93f,.18f}},{9,"finR",1,{-.20f,.93f,.18f}},{14,"jaw",1,{0,.965f,.46f}}})});
 L.push_back({"manta",manta,{-1.50f,.78f,-1.40f},{1.50f,1.26f,1.04f},SEAB({0,1,0},{{4,"f1L",1,{.30f,1.03f,0}},{5,"f1R",1,{-.30f,1.03f,0}},{6,"f2L",4,{.86f,1.05f,-.05f}},{7,"f2R",5,{-.86f,1.05f,-.05f}},{12,"tail",1,{0,1.01f,-.50f}},{13,"tip",12,{0,1.015f,-.90f}},{16,"earL",1,{.285f,.995f,.60f}},{17,"earR",1,{-.285f,.995f,.60f}},{14,"jaw",1,{0,1.0f,.36f}}})});
}
