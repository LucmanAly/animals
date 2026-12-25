// The land animals. Real colours, real proportions, friendly eyes. Each is modelled about two units long, facing +z.
// bones: 0 root 1 body 2 neck 3 head 4,5 f1 6,7 f2 8,9 b1 10,11 b2 12 tail 13 tip 14 jaw 15 spare 16,17 ears/wings 18 x1 19 x2
static thread_local bool BABY=false;
#define BSYM SYM KS=KH=0;
static float shag(V p,float f=30,float a=.0016f){return DET?-a*fur({p.x*1.2f,p.y,p.z*.7f},f,.34f):0;}
static float blotch(V p,float t,float w=.02f){return ss(t-w,t+w,p.x);}
// one pair of legs. J: joints top to bottom, R: radii; two bones, then a hoof or paw
static void leg(M&m,V p,V q,V a,V k,V h,V f,float r0,float r1,float r2,float r3,V c,int b1,int b2,bool back,float fz=30){
 if(!FULL&&cap(q,a,f,r0,r2)>.45f)return;
 float up=back?bez(q,a,k,h,r0,r1,9):smin(cap(q,a,k,r0,r1),cap(q,k,h,r1,r1*.92f),.03f);
 m.add(up+shag(p,fz),c,.8f,LR(b1),.09f,-1,.14f);
 float lo=smin(sph(q,h,r1*1.02f),cap(q,h,f,r2,r3),.035f);m.add(lo+shag(p,fz),c,.8f,LR(b2),.025f,-1,.08f);}
static void hoof(M&m,V q,V f,float r,V c,int b,bool split){V o=q-V{f.x,0,f.z};float R=r*(1.32f-.36f*cl(o.y/(r*1.7f)));float d=smax(hypotf(o.x,o.z*.86f-.10f*r)-R,std::max(-o.y,o.y-r*1.55f),.014f);if(split&&o.z>-.2f*r)d=smax(d,.010f*1.f-fabsf(o.x)-.2f*std::max(0.f,-o.z),.008f);m.add(d,c,.42f,LR(b),.008f);}
static void paw(M&m,V q,V f,float r,V c,V nail,int b){V o=q-V{f.x,0,f.z};float d=ell(o,{0,r*.62f,r*.35f},{r*1.08f,r*.66f,r*1.35f});for(int i=0;i<4;i++){float x=(i-1.5f)*r*.50f;d=smin(d,ell(o,{x,r*.46f,r*1.40f-.25f*fabsf(x)},{r*.30f,r*.44f,r*.46f}),r*.10f);}d=smax(d,-o.y,.01f);m.add(d+shag(q,34),c,.85f,LR(b),.03f);if(nail.x>=0)for(int i=0;i<4;i++){float x=(i-1.5f)*r*.50f;m.add(ell(o,{x,r*.36f,r*1.84f-.25f*fabsf(x)},{r*.13f,r*.14f,r*.12f}),nail,.4f,LR(b),.004f);}}
#include "mouth.h"
static void ear(M&m,V q,V at,float yaw,float roll,float pitch,V r,V c,V in,int b,float cup=.55f){V e=rz(ry(rx(q-at,pitch),yaw),roll);if(!FULL&&len(e)>r.y*2.4f)return;float d=ell(e,{0,r.y*.9f,0},r);float tip=.35f*r.x*cl(e.y/(r.y*1.8f));d+=tip*.6f;d=smax(d,-ell(e,{0,r.y*.95f,r.z*1.05f},{r.x*.68f,r.y*.78f,r.z*cup*1.5f}),.012f);m.add(d+shag(q,34),FULL?mix(c,in,ss(0,r.z*.4f,e.z)*ss(r.x*.95f,r.x*.6f,fabsf(e.x))):c,.85f,LR(b),.025f);}

static M cow(V p){BSYM V wh=hex(0xfaf6ee),bk=hex(0x2b2628),pk=hex(0xf0b0a4),pk2=hex(0xe08f88),hf=hex(0x4a3f3a),hn=hex(0xe8d9ba);
 V c=wh;if(FULL){float n=fbm(p*1.75f+V{4.2f,1.7f,3.9f})+.08f*vn(p*7);float t=ss(.500f,.515f,n)*ss(.36f,.52f,p.y);c=mix(wh,bk,t);}
 KH=.4f;float b=ell(p,{0,1.12f,-.08f},{.405f,.425f,.80f});b=smin(b,ell(p,{0,1.10f,.50f},{.325f,.41f,.33f}),.14f);b=smin(b,ell(q,{.15f,1.26f,-.62f},{.235f,.255f,.26f}),.10f);b=smin(b,cap(p,{0,1.46f,-.70f},{0,1.46f,.40f},.10f,.10f),.12f);
 m.add(b+shag(p),c,.8f,1,.10f,-1,.16f);
 float nk=bez(p,{0,1.26f,.55f},{0,1.44f,.80f},{0,1.58f,1.02f},.315f,.185f,10);nk=smin(nk,bez(p,{0,.98f,.66f},{0,1.02f,.86f},{0,1.34f,1.02f},.10f,.08f,8),.12f);m.add(nk+shag(p),c,.8f,2,.13f,-1,.22f);
 {float h=ell(p,{0,1.62f,1.10f},{.200f,.195f,.215f});h=smin(h,cap(p,{0,1.56f,1.20f},{0,1.355f,1.475f},.158f,.136f),.09f);h=smin(h,ell(p,{0,1.290f,1.535f},{.178f,.125f,.125f}),.06f);h=smin(h,ell(p,{0,1.215f,1.455f},{.130f,.075f,.130f}),.05f);h=smin(h,cap(p,{0,1.47f,1.18f},{0,1.225f,1.47f},.090f,.075f),.06f);h=smax(h,-sph(q,{.178f,1.625f,1.265f},.066f),.025f);h=smax(h,-ell(rz(q-V{.088f,1.318f,1.645f},-.5f),{0,0,0},{.036f,.024f,.034f}),.014f);
  V hc=bk;float ro=.8f;if(FULL){float bl=.050f+.045f*ss(1.60f,1.80f,p.y)+.05f*ss(1.50f,1.38f,p.y)+.018f*(vn(p*9)-.5f);hc=mix(bk,wh,ss(bl+.012f,bl-.012f,q.x)*ss(1.16f,1.22f,p.z));hc=mix(hc,wh,ss(1.42f,1.38f,p.y)*ss(1.30f,1.36f,p.z));float mz=ss(.030f,-.030f,len(p-V{0,1.27f,1.575f})-.165f);hc=mix(hc,pk,mz);ro=mix(.8f,.35f,mz);}
  m.add(h+shag(p,34)*ss(1.40f,1.5f,p.y),hc,ro,3,.05f,-1,.10f);
  lids(m,q,{.158f,1.628f,1.232f},.062f,.0f,.90f,.86f,bk,3,.011f);
  m.add(ell(p,{0,1.835f,1.06f},{.115f,.055f,.095f})+shag(p,20,.012f),wh,.9f,3,.04f);
  mouth(m,p,{.H={0,1.42f,1.20f},.C={0,1.280f,1.40f},.P={0,1.232f,1.66f},.lip=.027f,.up=.050f,.dn=.040f,.tw=.072f});}
 ear(m,q,{.175f,1.690f,1.045f},.25f,1.62f,-.15f,{.085f,.140f,.038f},bk,pk,16);
 if(!BABY){float t;float d=bez(q,{.105f,1.79f,1.05f},{.215f,1.82f,1.05f},{.215f,1.955f,1.09f},.042f,.012f,9,&t);KH=0;m.add(d,mix(hn,hex(0x6d5a48),ss(.6f,1,t)),.4f,3,.012f);}
 KH=0;if(!BABY){float u=ell(p,{0,.735f,-.46f},{.205f,.150f,.215f});for(float z:{-.36f,-.55f})u=smin(u,cap(q,{.075f,.66f,z},{.082f,.555f,z},.030f,.022f),.03f);m.add(u,pk,.55f,1,.05f);}
 KH=.4f;V lc=FULL?mix(c,wh,ss(.60f,.50f,p.y)):wh;leg(m,p,q,{.185f,1.02f,.50f},{.198f,.72f,.49f},{.205f,.52f,.50f},{.205f,.12f,.475f},.165f,.085f,.066f,.060f,lc,4,6,false);leg(m,p,q,{.200f,1.14f,-.60f},{.262f,.82f,-.40f},{.222f,.56f,-.745f},{.222f,.12f,-.660f},.225f,.088f,.068f,.062f,lc,8,10,true);
 KH=0;hoof(m,q,{.205f,0,.475f},.070f,hf,6,true);hoof(m,q,{.222f,0,-.660f},.072f,hf,10,true);
 KH=.4f;m.add(bez(p,{0,1.46f,-.88f},{0,1.44f,-1.02f},{.01f,1.02f,-1.00f},.036f,.022f,9),c,.8f,12,.03f);m.add(cap(p,{.01f,1.06f,-1.00f},{.015f,.74f,-.985f},.022f,.018f),wh,.8f,13,.02f);m.add(ell(p,{.017f,.63f,-.985f},{.048f,.130f,.048f})+shag(p,24,.018f),bk,.9f,13,.02f);
 KS=KH=0;return m;}

// horse and zebra share a skeleton
static M equine(V p,bool Z){BSYM V c1=Z?hex(0xf7f3ea):hex(0x8a4a25),c2=Z?hex(0xe9e0d0):hex(0xb5672f),dk=hex(0x241c1c),wh=hex(0xf7efe2),mn=Z?hex(0x2a2424):hex(0x2a1c18),mn2=Z?hex(0x4a4040):hex(0x5c3a28),pk=hex(0xc98f88);float kz=Z?.94f:1;
 V coat=c1;if(FULL){coat=mix(c1,c2,.45f*fbm(p*4)+.40f*ss(1.1f,.8f,p.y));if(!Z)coat=mix(coat,dk,ss(.62f,.34f,p.y)*.92f);}
 auto stripe=[&](float ph,float duty)->float{return ss(-.16f,.16f,sinf(ph)+duty);};
 float bs=0;if(FULL&&Z){float wob=.75f*vn(p*4.2f)+.3f*vn(p*9);float phb=p.z*24+wob*1.6f+.6f*q.x;float an=atan2f(p.y-.92f,-(p.z+.16f));float phr=an*12.5f+wob*1.1f+.4f;float w=ss(-.27f,-.29f,p.z-.05f*q.x+.03f*(p.y-1.2f));float under=ss(.80f,.92f,p.y);bs=mix(stripe(phb,-.05f),stripe(phr,-.05f),w)*under;float lg=stripe(p.y*46+wob*1.2f,-.05f);bs=mix(lg,bs,ss(.80f,1.0f,p.y+.12f*w));coat=mix(coat,dk,bs*ss(.10f,.14f,p.y));}
 KH=.35f;float b=ell(p,{0,1.20f,-.10f},{.330f,.355f,.72f});b=smin(b,ell(p,{0,1.21f,.42f},{.290f,.360f,.30f}),.14f);b=smin(b,ell(q,{.10f,1.27f,-.56f},{.240f,.320f,.320f}),.10f);
 V n0{0,1.36f,.44f},n1=Z?V{0,1.68f,.68f}:V{0,1.76f,.66f},n2=Z?V{0,1.92f,.94f}:V{0,2.08f,.98f};float nt;float nk=bez(p,n0,n1,n2,.300f,.160f,12,&nt);
 m.add(b+shag(p),coat,.62f,1,.10f,-1,.16f);{V nc=coat;if(FULL&&Z){float ph=nt*24+.9f*vn(p*5);nc=mix(c1,dk,stripe(ph,-.02f));nc=mix(coat,nc,ss(.12f,.30f,nt));}m.add(nk+shag(p),nc,.62f,2,.12f,.05f,.22f);}
 V H=Z?V{0,-.16f,-.04f}:V{0,0,0};V hp=p-H,hq=q-H; // head
 {float h=ell(hp,{0,2.165f,1.085f},{.170f,.180f,.200f});h=smin(h,sph(hq,{.062f,2.005f,1.130f},.142f),.08f);h=smin(h,cap(hp,{0,2.10f,1.20f},{0,1.865f,1.475f},.126f,.100f),.08f);h=smin(h,ell(hp,{0,1.815f,1.520f},{.122f,.100f,.115f}),.05f);h=smin(h,ell(hp,{0,1.745f,1.470f},{.085f,.052f,.095f}),.04f);h=smin(h,cap(hp,{0,1.985f,1.20f},{0,1.758f,1.48f},.090f,.056f),.05f);h=smax(h,-sph(hq,{.150f,2.140f,1.262f},.062f),.025f);h=smax(h,-ell(rz(hq-V{.066f,1.840f,1.622f},-.35f),{0,0,0},{.024f,.036f,.034f}),.014f);
  V hc=c1;float ro=.62f;if(FULL){hc=mix(c1,c2,.5f*vn(hp*6));V f=norm(V{0,-.62f,.78f});float s=dot(hp-V{0,2.23f,1.10f},f);if(Z){float an=atan2f(q.x,hp.y-2.0f+.62f*(hp.z-1.15f));float ph=mix(s*44,an*13,ss(.10f,.03f,q.x))+.8f*vn(hp*7);hc=mix(c1,dk,stripe(s*46+4*q.x+.8f*vn(hp*7),-.05f));if(hp.z>1.12f&&q.x<.075f)hc=mix(hc,mix(c1,dk,stripe(q.x*95+1.2f,-.05f)),ss(.075f,.060f,q.x)*ss(1.12f,1.2f,hp.z));(void)ph;(void)an;}else{float bl=.026f+.03f*ss(.16f,.02f,s);hc=mix(hc,wh,ss(bl+.010f,bl-.008f,q.x)*ss(.0f,.05f,s)*ss(.50f,.44f,s)*ss(1.15f,1.2f,hp.z));}float mz=ss(.05f,-.03f,len(hp-V{0,1.795f,1.54f})-.115f);hc=mix(hc,Z?dk:hex(0x4a322a),mz);ro=mix(.62f,.5f,mz);}
  m.add(h+shag(p,34),hc,ro,3,.05f,-1,.10f);lids(m,hq,{.142f,2.142f,1.215f},.060f,.0f,.88f,.86f,Z?dk:hex(0x6d3a1e),3,.011f);
  mouth(m,hp,{.H={0,1.96f,1.20f},.C={0,1.808f,1.43f},.P={0,1.772f,1.64f},.lip=.022f,.up=.042f,.dn=.030f,.tw=.050f,.th=.024f});
  ear(m,hq,{.092f,2.300f,1.02f},.35f,.20f,-.05f,Z?V{.062f,.125f,.036f}:V{.050f,.125f,.036f},Z?c1:c1,Z?dk:hex(0x5c3524),16);
  if(FULL&&Z&&hp.y>2.50f)m.paint(ss(2.50f,2.53f,hp.y),dk);}
 KH=.6f;if(Z){float d=1e9f;V o=p;{float t;float c=bez(o,n0+V{0,.30f,-.06f},n1+V{0,.24f,-.12f},V{0,2.20f,.90f},.052f,.050f,12,&t);float r=.075f;(void)r;V oo=o;d=c+(FULL?0:0);d=smax(c-.040f,fabsf(oo.x)-.034f,.02f)-.008f*fur(p,30,.2f);V mc=mn;if(FULL)mc=mix(c1,dk,stripe(t*24+.9f*vn(p*5),.10f));m.add(d,mc,.85f,2,.03f,.02f,.05f);}
  m.add(ell(p,{0,2.24f,.99f},{.034f,.085f,.055f})-.008f*fur(p,30,.2f),dk,.85f,3,.02f);
 }else{for(int i=0;i<8;i++){float t=.02f+.125f*i;V o=mix(mix(V{0,2.33f,.93f},V{0,2.02f,.60f},t),mix(V{0,2.02f,.60f},V{0,1.60f,.20f},t),t);float L=.30f+.07f*sinf(i*2.1f);lock(m,q,o+V{.0f,.02f,0},o+V{.150f,.02f,-.01f},o+V{.195f,-L,.05f},.060f,.016f,mn,mn2,2,.030f,i*2);}
  lock(m,p,{0,2.35f,1.02f},{.02f,2.36f,1.22f},{.045f,2.18f,1.315f},.046f,.010f,mn,mn2,3,.012f,3);lock(m,p,{-.02f,2.35f,1.02f},{-.05f,2.35f,1.20f},{-.055f,2.22f,1.300f},.038f,.008f,mn,mn2,3,.012f,7);}
 KH=.35f;leg(m,p,q,{.165f,1.06f,.44f},{.172f,.80f,.445f},{.176f,.60f,.455f},{.178f,.13f,.425f},.140f,.070f,.056f,.050f,coat,4,6,false);leg(m,p,q,{.180f,1.14f,-.56f},{.225f,.84f,-.38f},{.196f,.60f,-.735f},{.194f,.13f,-.645f},.200f,.072f,.057f,.051f,coat,8,10,true);(void)kz;
 for(int k=0;k<2;k++){V f=k?V{.194f,.135f,-.645f}:V{.178f,.135f,.425f};if(!Z)m.add(smax(ell(q,f,{.062f,.060f,.064f}),.01f-q.y,.01f),wh,.7f,LR(k?10:6),.02f);hoof(m,q,{f.x,0,f.z+.012f},.064f,hex(0x2c2524),k?10:6,false);}
 KH=.5f;if(p.z<-.6f||FULL){if(Z){m.add(bez(p,{0,1.46f,-.84f},{0,1.46f,-1.00f},{.01f,1.08f,-1.00f},.040f,.026f,9),FULL?mix(c1,dk,stripe(p.y*50,-.1f)):c1,.7f,12,.03f);lock(m,p,{.01f,1.12f,-1.0f},{.02f,.85f,-1.02f},{0,.56f,-.98f},.046f,.018f,mn,mn2,13,.03f,2);}
  else{lock(m,p,{0,1.47f,-.82f},{0,1.50f,-1.08f},{.01f,1.06f,-1.10f},.062f,.095f,mn,mn2,12,.03f,2);lock(m,p,{.01f,1.12f,-1.09f},{.03f,.76f,-1.14f},{-.01f,.42f,-1.03f},.095f,.022f,mn,mn2,13,.04f,5);}}
 KS=KH=0;return m;}
static M horse_(V p){return equine(p,false);} static M zebra(V p){return equine(p,true);}

static M sheep(V p){BSYM V w1=hex(0xfffaf0),w2=hex(0xf0e6d6),fc=hex(0xf3ddc4),pk=hex(0xe7a79c),hf=hex(0x4c413c);
 auto wool=[&](V p,float a)->float{Cell c=cell({p.x*7.2f,p.y*7.2f,p.z*7.2f},.75f);float d=-a*ss(.80f,.0f,c.f1);if(DET){Cell e=cell(p*21.f);d-=.0045f*ss(.65f,.1f,e.f1)+.003f*vn(p*60);}return d;};
 float b=ell(p,{0,1.02f,-.08f},{.440f,.420f,.68f});b=smin(b,ell(p,{0,1.10f,.42f},{.350f,.390f,.32f}),.14f);b=smin(b,ell(q,{.13f,1.05f,-.50f},{.290f,.370f,.28f}),.10f);
 KH=1;V wc=FULL?mix(w2,w1,ss(1.1f,.55f,cell({p.x*7.2f,p.y*7.2f,p.z*7.2f},.75f).f1)*.75f+.25f*ss(.7f,1.1f,p.y)):w1;
 m.add(b+wool(p,.070f),wc,.95f,1,.05f,-1,.16f);
 m.add(bez(p,{0,1.22f,.52f},{0,1.38f,.68f},{0,1.50f,.80f},.255f,.185f,8)+wool(p,.050f),wc,.95f,2,.08f,-1,.16f);
 {KH=.3f;float h=ell(p,{0,1.500f,.900f},{.158f,.170f,.190f});h=smin(h,cap(p,{0,1.46f,1.00f},{0,1.310f,1.190f},.128f,.094f),.07f);h=smin(h,ell(p,{0,1.268f,1.225f},{.098f,.078f,.088f}),.04f);h=smin(h,cap(p,{0,1.41f,.98f},{0,1.234f,1.19f},.085f,.058f),.04f);h=smax(h,-sph(q,{.146f,1.515f,1.030f},.055f),.022f);h=smax(h,-ell(rz(q-V{.042f,1.302f,1.305f},-.7f),{0,0,0},{.026f,.014f,.022f}),.010f);
  V hc=fc;if(FULL)hc=mix(fc,pk,.85f*ss(.02f,-.01f,ell(p,{0,1.315f,1.302f},{.050f,.036f,.05f}))+.22f*ss(.05f,-.02f,len(p-V{0,1.25f,1.25f})-.07f));m.add(h+shag(p,36,.001f),hc,.85f,3,.03f,-1,.09f);lids(m,q,{.134f,1.517f,1.000f},.054f,.0f,.88f,.86f,mix(fc,hex(0xd9b592),.5f),3,.010f);
  mouth(m,p,{.H={0,1.39f,1.00f},.C={0,1.278f,1.125f},.P={0,1.246f,1.315f},.lip=.020f,.up=.036f,.dn=.028f,.tw=.042f,.th=.020f});
  ear(m,q,{.135f,1.565f,.880f},.30f,1.85f,-.10f,{.062f,.135f,.034f},fc,pk,16);
  KH=1;float cp=ell(p,{0,1.665f,.850f},{.170f,.105f,.165f});m.add(cp+wool(p+V{.03f,0,0},.045f),wc,.95f,3,.03f);}
 KH=.3f;leg(m,p,q,{.185f,.90f,.36f},{.190f,.66f,.36f},{.192f,.48f,.365f},{.192f,.12f,.345f},.150f,.070f,.054f,.048f,fc,4,6,false,36);leg(m,p,q,{.200f,.94f,-.46f},{.240f,.72f,-.34f},{.205f,.50f,-.580f},{.205f,.12f,-.520f},.190f,.070f,.055f,.049f,fc,8,10,true,36);
 KH=1;m.add(cap(q,{.190f,.86f,.36f},{.192f,.62f,.36f},.150f,.095f)+wool(p,.03f),wc,.95f,LR(4),.04f,-1,.1f);m.add(cap(q,{.205f,.90f,-.44f},{.225f,.68f,-.42f},.185f,.110f)+wool(p,.03f),wc,.95f,LR(8),.04f,-1,.1f);
 KH=0;hoof(m,q,{.192f,0,.345f},.056f,hf,6,true);hoof(m,q,{.205f,0,-.520f},.057f,hf,10,true);KH=1;m.add(cap(p,{0,1.12f,-.76f},{0,.90f,-.86f},.075f,.058f)+wool(p,.025f),wc,.95f,12,.04f);
 KS=KH=0;return m;}

static M goat(V p){BSYM V wh=hex(0xf8f1e4),br=hex(0x9b5a2e),br2=hex(0xc07c44),pk=hex(0xd99a90),hf=hex(0x3c332f),hn=hex(0x8c7a66),hn2=hex(0xc7b79c);
 V c=br;if(FULL){float e=p.z+.10f*sinf(p.y*7)+.07f*vn(p*6);c=mix(br,br2,fbm(p*5));float belt=ss(-.42f,-.38f,e)*ss(.14f,.10f,e);c=mix(c,wh,belt);c=mix(c,wh,ss(.52f,.46f,p.y+.05f*vn(p*8)));}
 KH=.5f;float b=ell(p,{0,1.02f,-.08f},{.300f,.335f,.62f});b=smin(b,ell(p,{0,1.04f,.36f},{.245f,.320f,.26f}),.12f);b=smin(b,ell(q,{.09f,1.10f,-.46f},{.190f,.250f,.24f}),.10f);float sg=shag(p,24,.007f);
 m.add(b+sg,c,.88f,1,.09f,-1,.15f);m.add(bez(p,{0,1.18f,.42f},{0,1.38f,.60f},{0,1.58f,.74f},.215f,.125f,9)+sg,c,.88f,2,.10f,-1,.18f);
 {float h=ell(p,{0,1.630f,.820f},{.138f,.145f,.170f});h=smin(h,cap(p,{0,1.60f,.92f},{0,1.440f,1.140f},.110f,.082f),.06f);h=smin(h,ell(p,{0,1.405f,1.175f},{.084f,.070f,.078f}),.035f);h=smin(h,cap(p,{0,1.545f,.90f},{0,1.367f,1.135f},.072f,.050f),.035f);h=smax(h,-sph(q,{.130f,1.650f,.945f},.054f),.022f);h=smax(h,-ell(rz(q-V{.038f,1.432f,1.245f},-.7f),{0,0,0},{.024f,.013f,.020f}),.010f);
  V hc=br;if(FULL){float st=ss(.020f,.0f,fabsf(q.x-.085f-.10f*(1.62f-p.y))-.014f)*ss(.86f,.96f,p.z);hc=mix(br,wh,cl(st+ss(.060f,.030f,len(p-V{0,1.40f,1.20f})-.075f)));hc=mix(hc,pk,.7f*ss(.015f,-.01f,ell(p,{0,1.445f,1.245f},{.040f,.026f,.04f})));}m.add(h+shag(p,30,.003f),hc,.85f,3,.03f,-1,.09f);lids(m,q,{.119f,1.652f,.915f},.053f,.0f,.88f,.86f,br,3,.010f);
  mouth(m,p,{.H={0,1.525f,.92f},.C={0,1.408f,1.075f},.P={0,1.378f,1.262f},.lip=.018f,.up=.032f,.dn=.024f,.tw=.036f,.th=.018f});
  ear(m,q,{.118f,1.700f,.785f},.30f,1.50f,-.10f,{.052f,.130f,.030f},br,pk,16);
  KH=0;if(BABY)m.add(cap(q,{.060f,1.755f,.800f},{.066f,1.815f,.79f},.030f,.016f),hn2,.55f,3,.012f);else for(int s=0;s<1;s++){float t;float d=bez(q,{.060f,1.755f,.800f},{.095f,2.06f,.780f},{.150f,2.08f,.500f},.044f,.012f,12,&t);if(FULL||d<.1f)d+=.0055f*sinf(t*75);m.add(d,mix(hn,hn2,.5f+.5f*sinf(t*75)),.55f,3,.010f);}
  KH=.6f;if(!BABY)lock(m,p,{0,1.312f,1.12f},{0,1.21f,1.15f},{0,1.09f,1.10f},.038f,.010f,hex(0xe5d8c2),wh,14,.012f,3);}
 KH=.4f;V lc=FULL?mix(c,br,ss(.6f,.7f,p.y)*0):c;leg(m,p,q,{.150f,.95f,.34f},{.155f,.70f,.335f},{.158f,.50f,.345f},{.158f,.12f,.325f},.120f,.060f,.047f,.042f,lc,4,6,false,28);leg(m,p,q,{.150f,1.02f,-.44f},{.190f,.75f,-.30f},{.166f,.53f,-.580f},{.166f,.12f,-.515f},.160f,.060f,.048f,.043f,lc,8,10,true,28);
 KH=0;hoof(m,q,{.158f,0,.325f},.050f,hf,6,true);hoof(m,q,{.166f,0,-.515f},.051f,hf,10,true);KH=.6f;m.add(bez(p,{0,1.26f,-.66f},{0,1.38f,-.76f},{0,1.50f,-.74f},.050f,.018f,7)+shag(p,24,.012f),FULL?mix(br,wh,ss(-.72f,-.76f,p.z)):br,.9f,12,.03f);
 KS=KH=0;return m;}

static M hen(V p){BSYM V r1=hex(0x8e3a1c),r2=hex(0xc9652c),r3=hex(0xe59a4a),dk=hex(0x2b2f35),gr=hex(0x2f5a4c),red=hex(0xd8262c),yl=hex(0xf0a92c);
 // overlapping feathers
 // u runs across the feathers, v along them; f is feathers per metre
 auto fea=[&](float u,float v,float f)->float{v+=.010f*vn({u*18,v*9,3});float best=0;for(int k=0;k<2;k++){float r=floorf(v*f)+k;float t=v*f-r+1;float a=fr(u*f*.95f+.5f*(((int)r)&1))-.5f;float tip=t-1.0f+1.5f*a*a;if(tip<.0f)best=std::max(best,ss(-1.0f,0.f,tip)*(k?.8f:1.f));}return best;};
 KH=.6f;float b=ell(rx(p-V{0,.86f,-.04f},-.22f),{0,0,0},{.330f,.330f,.50f});b=smin(b,ell(p,{0,.88f,.24f},{.265f,.300f,.27f}),.10f);b=smin(b,cap(p,{0,1.02f,-.34f},{0,1.24f,-.60f},.170f,.060f),.14f);float an=atan2f(p.x,p.y-.86f);float fv=FULL||DET?fea(an*.30f,-p.z*.9f+.25f*(1.2f-p.y),8.5f):0;
 V bc=FULL?mix(mix(r1,r2,fv),r3,.30f*ss(1.0f,.7f,p.y)*fv):r1;m.add(b-(DET?.006f*fv:0),bc,.8f,1,.05f,-1,.14f);
 float nt;float nk=bez(p,{0,1.02f,.28f},{0,1.26f,.36f},{0,1.46f,.40f},.215f,.112f,9,&nt);float fn=FULL||DET?fea(atan2f(p.x,p.z-.34f)*.16f,1.6f-p.y,11.f):0;m.add(nk-(DET?.005f*fn:0),FULL?mix(r2,r3,.35f+.6f*fn):r2,.8f,2,.10f,-1,.14f);
 {float h=ell(p,{0,1.52f,.430f},{.112f,.118f,.125f});h=smax(h,-sph(q,{.100f,1.545f,.488f},.040f),.014f);V hc=FULL?mix(r2,red,ss(.075f,.045f,len(q-V{.085f,1.525f,.50f}))):r2;m.add(h+shag(p,40,.002f),hc,.75f,3,.04f,-1,.08f);lids(m,q,{.082f,1.545f,.478f},.040f,.10f,.80f,.86f,red,3,.007f);
  KH=0;float bk=cap(p,{0,1.505f,.530f},{0,1.470f,.665f},.045f,.010f);m.add(bk,yl,.35f,3,.010f);m.add(cap(p,{0,1.472f,.530f},{0,1.452f,.625f},.030f,.010f),mix(yl,r2,.2f),.35f,14,.006f);
  float cb=1e9f;for(int i=0;i<5;i++){float a=(i-2)*.42f;V c{0,1.640f+.030f*cosf(a*1.4f),.430f-.075f*(i-2)*.95f+.015f};cb=smin(cb,ell(p,c+V{0,.012f*(2-abs(i-2)),0},{.022f,.050f+.012f*(2-abs(i-2)),.040f}),.034f);}m.add(cb,red,.45f,3,.015f);m.add(ell(q,{.030f,1.395f,.535f},{.022f,.058f,.032f}),red,.45f,14,.015f);m.add(ell(q,{.106f,1.470f,.415f},{.016f,.034f,.026f}),hex(0xf6e2d2),.6f,3,.008f);}
 KH=.6f;{V e=rx(q-V{.300f,.920f,-.02f},-.18f);float w=ell(e,{0,0,0},{.060f,.185f,.330f});w=smin(w,ell(e,{-.02f,-.02f,-.26f},{.040f,.10f,.20f}),.05f);float k=FULL||DET?fea(e.y+.35f*e.z,.6f-e.z,7.f):0;m.add(w-(DET?.007f*k:0),FULL?mix(r1*.85f,r2,k):r1,.75f,LR(16),.025f,-1,.06f);}
 for(int i=0;i<7;i++){float a=(i-3)*.20f;V o{sinf(a)*.10f,1.12f,-.50f},e{sinf(a)*.40f,1.66f-.16f*fabsf(a)*2,-.80f-.05f*fabsf(a)};float t;float d=capt(p,o,e,t);V n=norm(cross(e-o,V{1,0,.3f*a}));float th=fabsf(dot(p-mix(o,e,t),n));float wd=.022f+.055f*sinf(cl(t*.9f+.12f)*3.14f);float dd=smax(d-wd,th-.012f,.01f);m.add(dd,FULL?mix(dk,gr,.7f*vn(p*9)):dk,.4f,12,.015f);}
 KH=0;m.add(cap(q,{.115f,.70f,.00f},{.120f,.46f,.015f},.115f,.058f)-(DET?.003f*fv:0),bc,.8f,LR(8),.05f);m.add(cap(q,{.120f,.48f,.015f},{.122f,.06f,.020f},.034f,.030f)+(DET?.003f*sinf(p.y*150):0),yl,.5f,LR(10),.015f);
 for(int i=0;i<3;i++){float a=(i-1)*.52f;V f{.122f,.032f,.020f},t{.122f+sinf(a)*.17f,.022f,.020f+cosf(a)*.19f};m.add(cap(q,f,t,.030f,.016f),yl,.5f,LR(10),.02f);m.add(cap(q,t,t+norm(t-f)*.028f,.014f,.004f),hex(0x5a4632),.4f,LR(10),.004f);}m.add(cap(q,{.122f,.03f,.02f},{.120f,.022f,-.095f},.026f,.012f),yl,.5f,LR(10),.02f);
 KS=KH=0;return m;}
static M chick(V p){BSYM V y1=hex(0xffd84a),y2=hex(0xffeb96),og=hex(0xf28a24);KH=1;auto fz=[&](float a){return -a*fur(p,15,.7f)-(DET?.006f*fur(p,42,.6f):0);};V yc=FULL?mix(y1,y2,.6f*fur(p,15,.7f)+.3f*ss(.6f,.2f,p.y)):y1;
 float b=ell(p,{0,.52f,-.03f},{.340f,.320f,.38f});m.add(b+fz(.030f),yc,.95f,1,.05f,-1,.14f);float h=ell(p,{0,.98f,.16f},{.255f,.245f,.250f});h=smax(h,-sph(q,{.205f,1.020f,.300f},.062f),.022f);m.add(h+fz(.022f)*ss(.05f,.10f,len(q-V{.18f,1.02f,.29f})),yc,.95f,3,.10f,-1,.12f);lids(m,q,{.176f,1.020f,.280f},.062f,.10f,.82f,.86f,y1,3,.008f);
 KH=0;m.add(cap(p,{0,.950f,.390f},{0,.925f,.505f},.050f,.010f),og,.4f,3,.012f);m.add(cap(p,{0,.918f,.385f},{0,.902f,.470f},.034f,.010f),mix(og,hex(0xb8541a),.3f),.4f,14,.006f);
 KH=1;m.add(ell(rx(q-V{.325f,.56f,-.05f},-.3f),{0,0,0},{.050f,.130f,.180f})+fz(.02f),yc,.95f,LR(16),.02f);m.add(ell(p,{0,.62f,-.40f},{.09f,.08f,.10f})+fz(.03f),yc,.95f,12,.05f);
 KH=0;m.add(cap(q,{.120f,.26f,0},{.125f,.05f,.02f},.032f,.026f),og,.5f,LR(8),.02f);for(int i=0;i<3;i++){float a=(i-1)*.55f;m.add(cap(q,{.125f,.028f,.02f},{.125f+sinf(a)*.12f,.020f,.02f+cosf(a)*.14f},.026f,.014f),og,.5f,LR(8),.015f);}
 KS=KH=0;return m;}

static thread_local bool TIG=false;
// tiger stripes: dark share at a point of the body
static float tstripe(V p,V q){float wob=2.4f*vn(p*3.4f)+.9f*vn(p*8.f);float b=sinf(p.z*25.f+wob+1.6f*q.x);float gap=.62f-.55f*vn({p.z*6.f,p.y*5.f,q.x*4.f+9.f});float up=ss(.72f,.90f,p.y);float body=ss(gap,gap+.16f,b)*up;float lg=ss(.55f,.72f,sinf(p.y*44.f+2.0f*vn(p*5.f)))*ss(.86f,.72f,p.y)*ss(.16f,.24f,p.y);float tl=p.z<-.90f?ss(.35f,.5f,sinf((p.y*.9f-p.z)*24.f)):0;return cl(std::max(body*(p.z>-.90f),std::max(lg*(p.z>-.95f),tl)));}
static M feline(V p,bool male){BSYM V t1=TIG?hex(0xdd6f1a):hex(0xc98a45),t2=TIG?hex(0xf59a38):hex(0xe2ae6b),cr=TIG?hex(0xfff6e6):hex(0xf6e4c4),m1=hex(0x5b2f1a),m2=hex(0xa85f2a),pk=hex(0xc27068),dk=hex(0x2c1c16);
 V c=t1;if(FULL){c=mix(t1,t2,.5f*fbm(p*5)+.35f*ss(1.2f,.9f,p.y));c=mix(c,cr,ss(.80f,.70f,p.y)*ss(.10f,-.02f,q.x-.10f)*.8f);if(TIG)c=mix(c,hex(0x201613),tstripe(p,q)*.95f);}
 KH=.5f;float b=ell(p,{0,1.00f,-.12f},{.265f,.275f,.70f});b=smin(b,ell(p,{0,1.00f,.40f},{.275f,.325f,.30f}),.14f);b=smin(b,ell(q,{.09f,1.02f,-.58f},{.195f,.270f,.26f}),.10f);m.add(b+shag(p),c,.85f,1,.10f,-1,.16f);
 m.add(bez(p,{0,1.12f,.50f},{0,1.28f,.70f},{0,1.38f,.86f},.265f,.205f,8)+shag(p),c,.85f,2,.12f,-1,.18f);
 {float h=ell(p,{0,1.455f,.960f},{.232f,.220f,.225f});h=smin(h,cap(p,{0,1.50f,1.08f},{0,1.390f,1.255f},.098f,.080f),.06f);h=smin(h,ell(q,{.052f,1.320f,1.240f},{.088f,.078f,.090f}),.035f);h=smin(h,ell(p,{0,1.245f,1.190f},{.098f,.068f,.098f}),.04f);h=smin(h,cap(p,{0,1.335f,1.00f},{0,1.240f,1.20f},.130f,.080f),.05f);h=smin(h,sph(q,{.130f,1.36f,1.05f},.100f),.08f);h=smax(h,-sph(q,{.110f,1.500f,1.170f},.056f),.024f);
  V hc=c;if(FULL){hc=mix(t1,t2,.5f*fbm(p*6));hc=mix(hc,cr,ss(.03f,-.01f,ell(q,{.05f,1.285f,1.25f},{.110f,.088f,.12f})));hc=mix(hc,cr,.75f*ss(.030f,.0f,len(q-V{.10f,1.572f,1.17f})-.022f)+.6f*ss(.02f,0,len(q-V{.115f,1.430f,1.19f})-.022f));if(TIG){hc=mix(hc,cr,.95f*ss(.05f,.0f,len(V{q.x-.215f,p.y-1.36f,(p.z-1.0f)*.6f})-.085f));float k=ss(.45f,.65f,sinf(p.y*100.f+22.f*q.x+1.2f*vn(p*9)))*ss(1.555f,1.59f,p.y)*ss(.13f,.09f,q.x);float r=len(V{q.x-.10f,p.y-1.42f,0});float ck=ss(.35f,.6f,sinf(r*92.f))*ss(.14f,.17f,q.x)*ss(1.24f,1.28f,p.y)*ss(1.24f,1.16f,p.z);float bk=ss(.4f,.6f,sinf(p.z*40.f+1.5f*vn(p*6)))*ss(.93f,.88f,p.z)*ss(1.25f,1.35f,p.y);hc=mix(hc,hex(0x201613),.95f*cl(std::max(k*(p.z>1.0f),std::max(ck,bk))));}
   for(int i=0;i<3;i++)for(int j=0;j<3;j++)hc=mix(hc,m1,.8f*ss(.009f,.004f,hypotf(q.x-(.065f+.026f*j),p.y-(1.335f-.022f*i-.004f*j)))*(p.z>1.2f)*(p.y>1.278f));}
  m.add(h+shag(p,36),hc,.85f,3,.04f,-1,.10f);lids(m,q,{.102f,1.498f,1.140f},.056f,.12f,.68f,.76f,mix(t1,dk,.35f),3,.010f);
  if(FULL){float ln=ss(.016f,.006f,len(q-V{.102f,1.498f,1.14f})-.070f)*ss(1.10f,1.16f,p.z)*.85f;m.paint(ln*ss(1.52f,1.49f,p.y),dk);}
  KH=0;{V o=p-V{0,1.392f,1.318f};float n=smax(ell(o,{0,0,0},{.056f,.036f,.034f}),-ell(V{fabsf(o.x),o.y,o.z},{.034f,-.014f,.034f},{.014f,.010f,.012f}),.006f);m.add(n,pk,.32f,3,.010f);}
  if(FULL)m.paint(ss(.006f,.002f,q.x)*ss(1.30f,1.32f,p.y)*ss(1.375f,1.36f,p.y)*(p.z>1.26f),dk);
  Mo mo{.H={0,1.36f,1.00f},.C={0,1.290f,1.125f},.P={0,1.262f,1.335f},.lip=.022f,.up=.050f,.dn=.035f,.bow=.5f,.tw=.058f,.th=.024f,.open=.85f};mouth(m,p,mo);
  tooth(m,p,q,mo,{.048f,1.296f,1.306f},{.050f,1.228f,1.336f},.014f,.005f,true,V{1,.972f,.90f},.003f,.022f);tooth(m,p,q,mo,{.060f,1.220f,1.228f},{.060f,1.262f,1.230f},.011f,.006f,false);}
 KH=.5f;{V e=q-V{.180f,1.630f,.880f};e=ry(rz(e,.55f),.35f);float r=ell(e,{0,.03f,0},{.080f,.082f,.036f});r=smax(r,-ell(e,{0,.035f,.030f},{.054f,.056f,.030f}),.012f);m.add(r+shag(p,36,.003f),FULL?mix(mix(t1,dk,ss(.02f,-.02f,e.z)*.5f),cr,ss(.0f,.02f,e.z)*.8f):t1,.85f,LR(16),.02f);}
 if(male){KH=1;V o=p-V{0,1.36f,.74f};float a=atan2f(o.x,o.y);float mg=ell(p,{0,1.40f,.780f},{.445f,.455f,.225f});mg=smin(mg,ell(p,{0,1.10f,.640f},{.345f,.420f,.270f}),.12f);mg=smin(mg,ell(p,{0,1.42f,.52f},{.250f,.260f,.30f}),.12f);float rd=hypotf(o.x,o.y);float s1=sinf(a*15+5*vn(p*6)+rd*4),s2=sinf(a*37+7*vn(p*11));float st=.5f+.5f*s1;mg+=-.040f*st-(FULL||DET?.012f*s2*(DET?1.f:.5f):0);float ring=(p.z-.985f)-.10f*(1-st)*0;mg=smax(mg,ring,.04f);// open in front for the face
  V mc=m2;if(FULL)mc=mix(mix(m2,hex(0xd08a44),ss(.40f,.22f,rd)*.8f),m1,cl(ss(.30f,.50f,rd)*.85f+.35f*(1-st)+.25f*(.5f-.5f*s2)));m.add(mg,mc,.92f,3,.03f,.02f,.05f);if(FULL&&p.y<1.18f){float t=ss(1.18f,.98f,p.y);for(int i=0;i<NB;i++)m.w[i]*=1-t;m.w[2]+=t;}
  lock(m,p,{0,1.64f,.92f},{.0f,1.80f,1.00f},{.03f,1.74f,1.10f},.075f,.014f,m1,m2,3,.03f,3);for(int i=0;i<2;i++)lock(m,q,{.10f+.06f*i,1.64f-.02f*i,.92f},{.13f+.09f*i,1.80f-.03f*i,.98f},{.20f+.07f*i,1.75f-.05f*i,1.05f},.062f,.012f,m1,m2,3,.03f,i*3);}
 KH=.5f;leg(m,p,q,{.165f,.95f,.42f},{.172f,.66f,.400f},{.172f,.46f,.415f},{.174f,.10f,.405f},.155f,.092f,.078f,.074f,c,4,6,false);leg(m,p,q,{.160f,1.00f,-.60f},{.225f,.70f,-.40f},{.184f,.42f,-.760f},{.184f,.10f,-.690f},.205f,.088f,.072f,.070f,c,8,10,true);paw(m,q,{.174f,0,.405f},.090f,TIG?c:t2,hex(0x4a3428),6);paw(m,q,{.184f,0,-.690f},.086f,TIG?c:t2,hex(0x4a3428),10);
 m.add(bez(p,{0,1.10f,-.80f},{0,1.10f,-1.10f},{.02f,.72f,-1.14f},.046f,.032f,10),c,.85f,12,.03f);m.add(bez(p,{.02f,.76f,-1.14f},{.03f,.50f,-1.18f},{.04f,.42f,-1.34f},.032f,.026f,8),c,.85f,13,.02f);KH=1;if(!TIG)m.add(ell(p,{.042f,.42f,-1.40f},{.055f,.055f,.105f})-.022f*fur(p,20,1),m1,.92f,13,.02f);
 KS=KH=0;return m;}
static M tiger(V p){TIG=true;M m=feline(p,false);TIG=false;return m;}
static M lion(V p){return feline(p,true);} static M lioness(V p){return feline(p,false);}

static M elephant(V p){BSYM V g1=hex(0x8f8984),g2=hex(0xaaa39b),g3=hex(0x6d6763),pk=hex(0xc9a79c),iv=hex(0xfbf3dc),nl=hex(0xd9cdb6);
 auto wr=[&](V p)->float{if(!DET&&!FULL)return 0;float a=1-fabsf(2*vn({p.x*9,p.y*22,p.z*9})-1),b=1-fabsf(2*vn({p.x*24+3,p.y*15,p.z*24})-1);return .0022f*a*a*a*a*a*a+.0016f*b*b*b*b*b*b;};
 V c=g1;if(FULL){float k=wr(p)/.0060f;c=mix(mix(g1,g2,fbm(p*3)*.9f),g3,cl(k*.45f));c=mix(c,hex(0xb09a80),.35f*ss(.6f,.0f,p.y)*vn(p*3));}
 float b=ell(p,{0,1.28f,-.18f},{.520f,.540f,.76f});b=smin(b,ell(p,{0,1.34f,.32f},{.420f,.470f,.34f}),.16f);b=smin(b,ell(q,{.16f,1.24f,-.62f},{.340f,.440f,.30f}),.14f);m.add(b+wr(p),c,.86f,1,.14f,-1,.20f);
 float h=ell(p,{0,1.74f,.78f},{.330f,.360f,.330f});h=smin(h,sph(q,{.110f,1.945f,.76f},.190f),.10f);h=smin(h,ell(p,{0,1.56f,1.02f},{.225f,.230f,.200f}),.12f);h=smin(h,ell(p,{0,1.40f,.88f},{.170f,.120f,.210f}),.08f);h=smin(h,cap(p,{0,1.350f,.90f},{0,1.322f,1.00f},.085f,.052f),.04f);h=smax(h,-sph(q,{.268f,1.690f,1.005f},.056f),.030f);
 m.add(h+wr(p),c,.86f,3,.12f,-1,.16f);lids(m,q,{.250f,1.690f,.975f},.058f,.02f,.78f,.82f,mix(g1,g3,.5f),3,.012f);
 Mo mo{.H={0,1.44f,.72f},.C={0,1.392f,.86f},.P={0,1.352f,1.045f},.w=.108f,.gap=.006f,.lip=.020f,.up=.036f,.dn=.028f,.bow=.6f,.deep=.20f,.tw=.045f,.th=.020f,.open=.75f};
 {float tk=bez(p,{0,1.56f,1.10f},{0,1.40f,1.40f},{0,1.02f,1.42f},.176f,.128f,10);m.cut(std::max(tk-.022f,mcoord(mo,p).t),.008f);} // room between the lower lip and the trunk
 mouth(m,p,mo);
 if(!BABY){float tt;float d=bez(q,{.150f,1.44f,1.10f},{.215f,1.12f,1.28f},{.190f,1.13f,1.60f},.058f,.014f,12,&tt);m.cut(std::max(d-.012f,mcoord(mo,p).t),.006f);m.add(d,mix(iv,hex(0xe5d2a8),ss(.3f,0,tt)),.25f,3,.012f,-1,.006f);}
 // trunk in three parts, ringed
 auto ring=[&](float t){return DET||FULL?.0060f*powf(fabsf(sinf(t)),6.f):0;};float t;float a=bez(p,{0,1.56f,1.10f},{0,1.40f,1.40f},{0,1.02f,1.42f},.176f,.128f,10,&t);m.add(a+ring(t*34),FULL?mix(c,g3,.4f*powf(fabsf(sinf(t*34)),6.f)):c,.86f,18,mix(.008f,.07f,ss(1.36f,1.46f,p.y)),-1,mix(.012f,.12f,ss(1.36f,1.46f,p.y)));a=bez(p,{0,1.04f,1.42f},{0,.82f,1.42f},{0,.60f,1.38f},.128f,.098f,8,&t);m.add(a+ring(t*26),c,.86f,19,.02f,-1,.10f);a=bez(p,{0,.62f,1.385f},{0,.34f,1.34f},{0,.30f,1.58f},.098f,.066f,10,&t);a=smax(a,-cap(p,{0,.31f,1.55f},{0,.315f,1.70f},.028f,.036f),.012f);m.add(a+ring(t*26),c,.86f,15,.02f,-1,.10f);if(FULL)m.paint(ss(.05f,.02f,len(p-V{0,.31f,1.63f})),pk);
 // big African ears
 {V e=q-V{.290f,1.72f,.62f};e=ry(e,-.62f);float th=.022f+.020f*cl(1-e.x/.5f);float sh=ell(V{e.x,e.y,0},{.300f,-.02f,0},{.345f,.420f,1});sh=smin(sh,ell(V{e.x,e.y,0},{.200f,-.30f,0},{.190f,.260f,1}),.10f);sh+=.014f*sinf(e.y*17+2*e.x)*ss(.35f,.6f,e.x);float rp=.030f*sinf(e.y*9)*cl(e.x*1.8f);float d=smax(sh,fabsf(e.z-rp-.16f*e.x*e.x)-th,.022f)*.85f;V ec=c;if(FULL)ec=mix(c,pk,.40f*ss(.0f,.02f,e.z-rp-.16f*e.x*e.x)*ss(0,.10f,-sh));m.add(d+wr(p)*.8f,ec,.86f,LR(16),.04f,-1,.08f);}
 leg(m,p,q,{.270f,1.10f,.38f},{.285f,.78f,.38f},{.290f,.58f,.40f},{.290f,.12f,.38f},.225f,.165f,.150f,.160f,c,4,6,false);leg(m,p,q,{.280f,1.10f,-.62f},{.310f,.80f,-.50f},{.300f,.56f,-.700f},{.300f,.12f,-.670f},.260f,.160f,.150f,.158f,c,8,10,true);
 for(int k=0;k<2;k++){V f=k?V{.300f,0,-.670f}:V{.290f,0,.38f};V o=q-f;float r=hypotf(o.x,o.z);m.add(smax(r-.188f+.05f*cl(o.y/.22f),std::max(-o.y,o.y-.16f),.03f),c,.86f,LR(k?10:6),.04f);for(int i=0;i<4;i++){float an=(i-1.5f)*.52f;m.add(ell(o,{sinf(an)*.172f,.045f,cosf(an)*.172f},{.036f,.042f,.026f}),nl,.45f,LR(k?10:6),.006f);}}
 m.add(bez(p,{0,1.52f,-.90f},{0,1.46f,-1.04f},{.01f,1.02f,-1.02f},.042f,.020f,9),c,.86f,12,.03f);m.add(ell(p,{.012f,.93f,-1.02f},{.030f,.11f,.034f})-.012f*fur(p,26,.2f),hex(0x2c2826),.9f,12,.02f);
 return m;}

static M giraffe(V p){BSYM V cr=hex(0xf4deb0),p1=hex(0xa85c26),p2=hex(0x7e3f1a),wh=hex(0xfbeccb),dk=hex(0x33221a),pk=hex(0xb98274);
 float pat=0;V c=cr;if(FULL){V w=p*6.2f+V{.4f*vn(p*9),.4f*vn(p*9+V{3,1,2}),0};if(p.y>1.75f)w=w*1.12f;Cell k=cell(w,.80f);float e=k.f2-k.f1;pat=ss(.115f,.165f,e+.05f*(vn(p*30)-.5f));float leg_=ss(.62f,.86f,p.y);pat*=leg_;float bel=ss(1.10f,1.18f,p.y+.4f*q.x)+ss(.24f,.30f,q.x);pat*=cl(bel);c=mix(mix(cr,wh,ss(.7f,.3f,p.y)),mix(p1,p2,.5f*k.id+.35f*ss(.35f,.05f,k.f1)),pat);}
 KH=.35f;float b=ell(p,{0,1.44f,-.14f},{.285f,.320f,.52f});b=smin(b,ell(p,{0,1.52f,.24f},{.255f,.360f,.27f}),.14f);b=smin(b,ell(q,{.08f,1.40f,-.46f},{.205f,.270f,.22f}),.10f);m.add(b+shag(p),c,.75f,1,.10f,-1,.16f);
 m.add(bez(p,{0,1.66f,.28f},{0,1.98f,.46f},{0,2.28f,.56f},.245f,.140f,10)+shag(p),c,.75f,2,.14f,-1,.22f);m.add(cap(p,{0,2.26f,.555f},{0,2.86f,.745f},.142f,.105f)+shag(p),c,.75f,18,.03f,-1,.20f);
 {float h=ell(p,{0,2.955f,.850f},{.128f,.128f,.160f});h=smin(h,cap(p,{0,2.92f,.95f},{0,2.760f,1.200f},.098f,.070f),.06f);h=smin(h,ell(p,{0,2.725f,1.240f},{.082f,.066f,.080f}),.035f);h=smin(h,cap(p,{0,2.87f,.94f},{0,2.692f,1.21f},.066f,.044f),.035f);h=smax(h,-sph(q,{.122f,2.965f,.952f},.052f),.022f);h=smax(h,-ell(rz(q-V{.038f,2.762f,1.300f},-.7f),{0,0,0},{.022f,.012f,.018f}),.008f);
  V hc=cr;if(FULL){hc=mix(mix(p1,cr,.45f),cr,ss(.05f,.10f,q.x));hc=mix(hc,wh,.7f*ss(2.82f,2.76f,p.y));Cell k=cell(p*13.f,.8f);hc=mix(hc,p1,.75f*ss(.12f,.18f,k.f2-k.f1)*ss(.93f,.83f,p.z));hc=mix(hc,pk,.30f*ss(.03f,-.01f,len(p-V{0,2.73f,1.27f})-.06f));}m.add(h+shag(p,36),hc,.78f,3,.04f,-1,.10f);lids(m,q,{.110f,2.968f,.920f},.054f,.0f,.88f,.86f,mix(p1,dk,.3f),3,.010f);for(int i=0;i<4;i++){float a=.35f+.34f*i;V k{.110f,2.968f,.920f},d=norm(V{cosf(a)*.0f+sinf(a)*.9f,.62f,cosf(a)*.9f});m.add(bez(q,k+d*.060f,k+d*.078f,k+d*.090f+V{.008f,.012f,.004f},.0055f,.0025f,4),dk,.5f,3,.002f);}
  mouth(m,p,{.H={0,2.845f,.97f},.C={0,2.724f,1.140f},.P={0,2.696f,1.325f},.lip=.017f,.up=.030f,.dn=.022f,.tw=.034f,.th=.017f});ear(m,q,{.108f,3.010f,.800f},.35f,1.18f,-.10f,{.044f,.115f,.028f},cr,wh,16);
  m.add(cap(q,{.052f,3.04f,.815f},{.066f,3.205f,.785f},.032f,.026f),FULL?mix(cr,p1,.4f):cr,.8f,3,.02f);m.add(ell(q,{.067f,3.225f,.782f},{.040f,.038f,.040f})-(DET?.004f*fur(p,40):0),dk,.9f,3,.01f);}
 KH=.6f;{float d=std::min(bez(p,{0,1.90f,.16f},{0,2.16f,.34f},{0,2.40f,.45f},.040f,.040f,8),cap(p,{0,2.40f,.45f},{0,2.96f,.655f},.040f,.036f));m.add(smax(d-.030f,fabsf(p.x)-.022f,.012f)-.006f*fur(p,30,.2f),FULL?mix(p2,p1,vn(p*20)):p1,.85f,p.y>2.32f?18:2,.02f,.01f,.12f);}
 KH=.35f;leg(m,p,q,{.150f,1.34f,.26f},{.156f,1.00f,.26f},{.158f,.74f,.27f},{.158f,.12f,.25f},.130f,.066f,.052f,.047f,c,4,6,false);leg(m,p,q,{.150f,1.34f,-.44f},{.195f,1.02f,-.28f},{.166f,.70f,-.545f},{.166f,.12f,-.480f},.165f,.066f,.052f,.047f,c,8,10,true);KH=0;hoof(m,q,{.158f,0,.25f},.060f,dk,6,true);hoof(m,q,{.166f,0,-.480f},.060f,dk,10,true);
 KH=.5f;m.add(bez(p,{0,1.56f,-.62f},{0,1.52f,-.76f},{.01f,1.16f,-.74f},.034f,.018f,8),c,.8f,12,.02f);m.add(ell(p,{.012f,1.00f,-.735f},{.034f,.155f,.036f})-.014f*fur(p,24,.2f),dk,.9f,13,.02f);
 KS=KH=0;return m;}

static M hippo(V p){BSYM V g1=hex(0x86706f),g2=hex(0xa28a86),pk=hex(0xe0a099),pk2=hex(0xd77f7c),dk=hex(0x5c4a4b),iv=hex(0xfdf3d6);
 auto wr=[&](V p)->float{if(!DET&&!FULL)return 0;float b=1-fabsf(2*vn({p.x*14,p.y*11,p.z*20})-1);return .0010f*b*b*b*b*b*b;};V c=g1;if(FULL){c=mix(mix(g1,g2,fbm(p*3)),dk,.16f*wr(p)/.001f);c=mix(c,pk,.65f*ss(.56f,.40f,p.y)*ss(.30f,.45f,p.y)+.30f*ss(.55f,.42f,p.y));}
 float b=ell(p,{0,.88f,-.20f},{.500f,.480f,.82f});b=smin(b,ell(p,{0,.92f,.34f},{.430f,.450f,.36f}),.14f);b=smin(b,ell(q,{.15f,.90f,-.66f},{.330f,.390f,.28f}),.12f);m.add(b+wr(p),c,.38f,1,.12f,-1,.18f);m.add(cap(p,{0,1.00f,.50f},{0,1.06f,.76f},.390f,.310f)+wr(p),c,.38f,2,.12f,-1,.18f);
 {float h=ell(p,{0,1.12f,.88f},{.295f,.270f,.300f});h=smin(h,cap(p,{0,1.06f,1.00f},{0,.98f,1.30f},.220f,.200f),.10f);h=smin(h,ell(p,{0,.950f,1.42f},{.340f,.205f,.215f}),.10f);h=smin(h,ell(p,{0,.780f,1.26f},{.285f,.135f,.330f}),.05f);h=smin(h,sph(q,{.178f,1.330f,.930f},.090f),.06f);h=smin(h,sph(q,{.140f,1.130f,1.50f},.066f),.05f);h=smax(h,-sph(q,{.232f,1.352f,.965f},.050f),.020f);h=smax(h,-ell(rz(q-V{.140f,1.180f,1.520f},.4f),{0,0,0},{.030f,.034f,.026f}),.012f);
  V hc=c;if(FULL){hc=mix(mix(g1,g2,fbm(p*4)),pk,.60f*ss(.03f,-.04f,len(q-V{.20f,.80f,1.42f})-.17f)+.45f*ss(.03f,-.02f,len(q-V{.21f,1.34f,.93f})-.09f));Cell k=cell(p*22.f);if(p.z>1.40f)hc=mix(hc,dk,.6f*ss(.18f,.10f,k.f1));}m.add(h+wr(p),hc,.34f,3,.05f,-1,.12f);lids(m,q,{.214f,1.355f,.948f},.056f,.04f,.80f,.82f,mix(g1,pk,.4f),3,.011f);
  Mo mo{.H={0,.99f,.90f},.C={0,.898f,1.08f},.P={0,.845f,1.635f},.gap=.0075f,.lip=.040f,.up=.085f,.dn=.060f,.back=.09f,.soft=.060f,.deep=.34f,.hb=.08f,.hf=.12f,.tw=.150f,.th=.045f,.in={.86f,.50f,.50f},.tg={.90f,.55f,.56f},.open=1.f};mouth(m,p,mo);
  tooth(m,p,q,mo,{.150f,.780f,1.495f},{.152f,.885f,1.510f},.030f,.016f,false,iv);tooth(m,p,q,mo,{.225f,.945f,1.400f},{.227f,.872f,1.410f},.027f,.016f,true,iv,.018f);
  ear(m,q,{.190f,1.335f,.780f},.30f,.62f,-.10f,{.052f,.062f,.030f},g1,pk,16);}
 leg(m,p,q,{.270f,.72f,.36f},{.285f,.52f,.36f},{.290f,.38f,.37f},{.290f,.10f,.36f},.205f,.145f,.128f,.130f,c,4,6,false);leg(m,p,q,{.280f,.72f,-.64f},{.300f,.54f,-.56f},{.295f,.38f,-.70f},{.295f,.10f,-.68f},.230f,.145f,.128f,.130f,c,8,10,true);for(int k=0;k<2;k++){V f=k?V{.295f,0,-.68f}:V{.290f,0,.36f};V o=q-f;for(int i=0;i<4;i++){float an=(i-1.5f)*.56f;m.add(smax(ell(o,{sinf(an)*.120f,.050f,cosf(an)*.135f},{.052f,.066f,.066f}),-o.y,.01f),c,.38f,LR(k?10:6),.03f);m.add(ell(o,{sinf(an)*.158f,.040f,cosf(an)*.186f},{.028f,.028f,.018f}),dk,.4f,LR(k?10:6),.005f);}}
 m.add(cap(p,{0,1.06f,-1.00f},{0,.80f,-1.08f},.060f,.028f),c,.4f,12,.04f);return m;}

static M calf(V p){BABY=true;M m=cow(p);BABY=false;return m;} static M kid(V p){BABY=true;M m=goat(p);BABY=false;return m;} static M ecalf(V p){BABY=true;M m=elephant(p);BABY=false;return m;}
