#include "sdf.h"
#include <chrono>
// Everything is about 2 units tall, feet at y=0, facing +z. +x is the creature's own left.
struct Bone{const char*n;int parent;V at;};
struct Creature{const char*name;M(*f)(V);V lo,hi;std::vector<Bone>bones;};
#define SYM SIDE=p.x>=0?1:-1;V q{fabsf(p.x),p.y,p.z};M m;

// ---------------------------------------------------------------- vampire
static M vampire(V p){SYM
 V skin=hex(0xe3d3cc),shade=hex(0xa98fa0),hair=hex(0x23202b),cape=hex(0x2a2734),lin=hex(0xa8142c),vest=hex(0x6d1a34),gold=hex(0xd9a441),cloth=hex(0x34313d),linen=hex(0xf3ead8),shoe=hex(0x1d1a22);
 // legs, shoes
 m.add(cap(q,{.095f,.70f,0},{.105f,.12f,0},.088f,.062f),cloth,.75f,LR(8),.02f);
 m.add(ell(q,{.12f,.055f,.06f},{.075f,.06f,.15f}),shoe,.18f,LR(8),.02f);
 m.add(smax(ell(q,{.12f,.03f,.06f},{.083f,.06f,.158f}),fabsf(p.y-.012f)-.013f,.006f),hex(0x0f0d12),.5f,LR(8),.004f);
 m.add(box(q,{.12f,.095f,.13f},{.032f,.022f,.02f},.01f),gold,.25f,LR(8),.003f);
 // torso
 float t=ell(p,{0,.92f,0},{.2f,.3f,.145f});t=smin(t,ell(p,{0,1.03f,-.005f},{.225f,.14f,.14f}),.08f);t=smin(t,ell(p,{0,.7f,0},{.185f,.12f,.14f}),.06f);
 m.add(t,cloth,.75f,1,.05f);
 float v=smax(t-.012f,-(p.z-.02f),.01f);float hem=.70f+.35f*q.x-(q.x<.06f?(.06f-q.x)*1.1f:0);v=smax(v,hem-p.y,.008f);
 float open=(q.x-(p.y-.90f)*.55f);v=smax(v,-open*.85f,.008f);
 {float pt=0;if(FULL){float u=fr(p.x*17+p.y*17)-.5f,w=fr(p.x*17-p.y*17)-.5f;pt=ss(.17f,.09f,sqrtf(u*u+w*w));}
 m.add(v,mix(vest,hex(0x9a3a4e),pt),.45f,1,.004f);}
 for(int i=0;i<3;i++)m.add(sph(q,{0,.76f+.065f*i,.157f+.004f*i},.014f),gold,.2f,1,.004f);
 // shirt and cravat
 float sh=smax(t-.006f,std::max(open*.85f,.86f-p.y),.006f);m.add(sh,linen,.8f,1,.004f);
 m.add(ell(p,{0,1.055f,.15f},{.055f,.045f,.045f}),linen,.8f,1,.02f);
 for(int i=0;i<3;i++){float s=1-.13f*i;m.add(ell(p,{0,1.0f-.05f*i,.155f+.004f*i},{(.05f+.014f*i)*s*1.15f,.04f,.03f+.005f*sinf(p.x*120)}),linen,.8f,1,.006f);}
 m.add(ell(p,{0,1.05f,.195f},{.027f,.031f,.018f}),gold,.2f,1,.004f);m.add(ell(p,{0,1.05f,.207f},{.017f,.021f,.013f}),hex(0xc4122f),.06f,1,.003f);
 // arms
 V sho{.205f,1.05f,-.005f},elb{.335f,.83f,.06f},wri{.30f,.93f,.27f};
 m.add(cap(q,sho,elb,.082f,.062f),cloth,.75f,LR(3),.03f,-1,.1f);m.add(cap(q,elb,wri,.062f,.052f),cloth,.75f,LR(5),.03f,-1,.09f);
 {V d=norm(wri-elb);m.add(cap(q,wri-d*.005f,wri+d*.025f,.058f,.06f),linen,.8f,LR(5),.004f);
  hand(m,q,wri+d*.02f,{-.12f,.9f,.34f},{-1,-.1f,.25f},.125f,.75f,skin,hex(0x4a2236),LR(5),1.5f,.17f,.95f);}
 // neck
 m.add(cap(p,{0,1.05f,0},{0,1.25f,.02f},.075f,.075f),skin,.6f,2,.02f);
 // head
 float h=ell(p,{0,1.52f,.0f},{.262f,.3f,.262f});h=smin(h,ell(p,{0,1.35f,.075f},{.165f,.15f,.165f}),.12f);h=smin(h,sph(p,{0,1.215f,.155f},.045f),.09f);
 h=smin(h,sph(q,{.15f,1.425f,.165f},.062f),.09f);
 h=smin(h,cap(q,{.045f,1.6f,.252f},{.165f,1.635f,.17f},.026f,.022f),.05f);
 h=smin(h,cap(p,{0,1.565f,.255f},{0,1.44f,.335f},.022f,.034f),.035f);h=smin(h,sph(q,{.034f,1.428f,.305f},.022f),.025f);h=smin(h,ell(p,{0,1.415f,.325f},{.024f,.02f,.026f}),.02f);
 h=smax(h,-sph(q,{.112f,1.52f,.215f},.083f),.03f);
 // ears
 {V e=q-V{.262f,1.49f,-.01f};e=ry(rz(e,-.42f),-.35f);float er=ell(e,{0,.055f,0},{.045f,.13f,.03f});er=smin(er,cap(e,{0,.12f,0},{0,.23f,-.01f},.022f,.006f),.05f);er=smax(er,-ell(e,{.006f,.055f,.03f},{.026f,.095f,.024f}),.012f);h=smin(h,er,.02f);}
 // smile
 float mx=q.x/.105f,my=1.305f+.03f*mx*mx,mz=.0f;(void)mz;
 h=smin(h,ell(p,{0,1.33f,.2f},{.1f,.05f,.06f}),.05f);
 m.add(h,skin,.5f,2,.01f);
 if(FULL){m.paint(.75f*ss(.12f,.075f,len(q-V{.112f,1.53f,.23f})),shade);m.paint(.35f*ss(.09f,.03f,len(q-V{.16f,1.40f,.18f})),hex(0xc98f9c));m.paint(.45f*ss(-.0f,.09f,q.x-.24f)*ss(1.34f,1.42f,p.y),hex(0xd59aa0));}
 {float dy=p.y-my,dx=q.x-.108f;float mo=std::max(std::max(fabsf(dy)-.021f*(1-mx*mx*.75f),dx),.12f-p.z);m.cutc(std::max(mo,-(h+.03f)),hex(0x4a0d1c),.4f,.006f);
  float lip=std::max(std::max(fabsf(dy)-.033f*(1-mx*mx*.8f),dx-.004f),.12f-p.z);if(FULL)m.paint(ss(.004f,-.004f,lip)*ss(-.02f,-.008f,h),hex(0x8f2338),.35f);
  m.add(std::max(std::max(fabsf(p.y-my-.012f)-.013f,q.x-.085f),std::max(h+.012f,-.03f-h)),hex(0xfaf3e2),.2f,2,.003f);
  m.add(cap(q,{.052f,1.322f,.262f},{.05f,1.272f,.275f},.0125f,.0035f),hex(0xfffaee),.15f,2,.004f);}
 lids(m,q,{.112f,1.52f,.195f},.07f,-.36f,.44f,.60f,mix(skin,shade,.7f),2);
 // eyebrows
 m.add(bez(q,{.045f,1.595f,.285f},{.12f,1.655f,.268f},{.205f,1.655f,.175f},.017f,.006f),hair,.6f,2,.004f);
 // hair, swept back from a widow's peak
 {float a=atan2f(p.x,p.y-1.45f),st=sinf(a*34+3*vn(p*9))*.5f+.5f;float hh=ell(p,{0,1.545f,-.022f},{.287f,.318f,.287f})-.009f*st*ss(1.5f,1.6f,p.y+.6f*fabsf(p.z<0?p.z:0));
  float line=1.655f-.10f*exp(-q.x*q.x/.0032f)+.10f*exp(-(q.x-.11f)*(q.x-.11f)/.004f)-.25f*ss(.18f,.27f,q.x);float reg=(line-p.y)*.8f;float back=(p.z+.035f+(.10f)*ss(1.5f,1.32f,p.y));reg=std::min(reg,smax(back,1.27f-p.y,.02f));
  hh=smax(hh,reg,.02f);m.add(hh,mix(hair,hex(0x5b5570),.55f*st*st),.32f,2,.006f);
  m.add(cap(q,{.248f,1.55f,.055f},{.238f,1.43f,.10f},.022f,.006f),hair,.4f,2,.01f);}
 // cape: a flared bell, open at the front, red inside
 {float a=atan2f(q.x,p.z),y=p.y,R=.205f+.26f*powf(cl((1.12f-y)/1.06f),.85f);float k=cl((1.08f-y)/1.0f);
  R+=k*.05f*(sinf(a*8.5f+.6f)*.62f+.38f*sinf(a*15+y*3));float rr=sqrtf(p.x*p.x+p.z*p.z*1.12f);float sd=rr-R;
  float c=fabsf(sd)-.0145f;c=smax(c,y-1.13f,.02f);c=smax(c,.035f+.012f*sinf(a*8.5f+.6f)-y,.01f);
  float op=.80f+.35f*k;c=smax(c,(op-a)*std::max(rr,.1f),.012f);
  V col=sd<0?lin:cape;if(FULL)col=mix(cape,lin,ss(.004f,-.004f,sd));
  m.add(c*.8f,col,sd<0?.38f:.62f,7,.008f,.002f,.12f);
  m.add(smax(tor(p,{0,1.115f,-.0f},.2f,.185f,.026f),(.62f-a)*.2f,.02f),cape,.6f,7,.02f);
  // stand-up collar
  float cy=1.10f,h2=.40f*ss(.62f,1.35f,a)-.09f*ss(1.7f,3.0f,a);float cr=.185f+.33f*(y-cy)*(1+.25f*ss(1.2f,2,a));float cd=sqrtf(p.x*p.x+(p.z+.015f)*(p.z+.015f))-cr;float co=fabsf(cd)*.93f-.0135f;co=smax(co,y-(cy+h2),.012f);co=smax(co,cy-.03f-y,.01f);co=smax(co,(.66f-a)*.22f,.012f);
  if(FULL)col=mix(cape,lin,ss(.004f,-.004f,cd));m.add(co*.85f,col,cd<0?.38f:.6f,7,.008f,.002f,.05f);
  m.add(sph(q,{.115f,1.095f,.165f},.024f),gold,.2f,7,.004f);
  {float ch=bez(p,{-.115f,1.093f,.175f},{0,1.03f,.23f},{.115f,1.093f,.175f},.009f,.009f);m.add(ch+.003f*sinf(p.x*230),gold,.22f,7,.003f);}
 }
 return m;}

// ---------------------------------------------------------------- pumpkin
static float pumpS(V p,float&rib){V c=p-V{0,1.33f,0};float a=atan2f(c.x,c.z);rib=powf(fabsf(cosf(a*4.5f)),.55f);float rr=sqrtf(c.x*c.x+c.z*c.z);float s=1-.085f*(1-rib)*ss(.04f,.3f,rr);float d=ell(c*(1/s),{0,0,0},{.49f,.415f,.475f})*s;d=smax(d,-ell(c,{0,.47f,0},{.2f,.13f,.2f}),.14f);return d;}
static M pumpkin(V p){SYM
 V org=hex(0xf0761a),deep=hex(0xc64a0c),flesh=hex(0xffc04d),glow=hex(0xffc02c),stem=hex(0x6f7a2f),vine=hex(0x4f7d2c),coat=hex(0x5a2f78),patch=hex(0xe0a12b),pant=hex(0x3a3350),boot=hex(0x6b3a22);
 // legs
 m.add(cap(q,{.085f,.5f,0},{.12f,.2f,.0f},.085f,.07f),pant,.85f,LR(7),.02f);
 {float st=sinf(p.y*95);m.add(cap(q,{.112f,.28f,0},{.122f,.17f,0},.062f,.055f),st>0?hex(0xf5efe0):hex(0xe35b17),.85f,LR(7),.004f);}
 m.add(cap(q,{.122f,.17f,0},{.125f,.06f,-.005f},.078f,.075f),boot,.45f,LR(7),.006f);m.add(ell(q,{.135f,.07f,.09f},{.09f,.075f,.135f}),boot,.4f,LR(7),.04f);m.add(tor(q,{.122f,.18f,0},.07f,.07f,.018f),hex(0x8a5130),.5f,LR(7),.006f);
 m.add(smax(smin(ell(q,{.135f,.04f,.09f},{.1f,.09f,.147f}),ell(q,{.125f,.04f,-.005f},{.088f,.09f,.088f}),.03f),fabsf(p.y-.014f)-.017f,.006f),hex(0x2e1a12),.7f,LR(7),.004f);
 // coat
 {float b=ell(p,{0,.72f,0},{.215f,.27f,.17f});b=smin(b,cap(p,{0,.55f,0},{0,.44f,0},.17f,.215f),.06f);float a=atan2f(p.x,p.z);b=smax(b,.40f+.028f*sinf(a*9)-p.y,.012f);b=smax(b,-(cap(p,{0,.60f,.3f},{0,.36f,.3f},.0f,.13f)),.01f);
  float fold=.006f*sinf(a*14)*ss(.65f,.42f,p.y);m.add(b+fold,coat,.8f,1,.02f);
  if(FULL){float w=fr(p.y*24)-.5f;m.paint(.18f*ss(.35f,.45f,fabsf(w)),hex(0x8250a8));}
  float s=smax(b-.007f,box(rz(p-V{-.105f,.60f,0},.12f),{0,0,.15f},{.052f,.052f,.2f},.01f),.006f);m.add(s,patch,.85f,1,.003f);
  if(FULL){V l=rz(p-V{-.105f,.60f,0},.12f);if(p.z>0){float e=std::max(fabsf(l.x),fabsf(l.y));float al=fabsf(l.x)>fabsf(l.y)?l.y:l.x;m.paint(ss(.006f,.003f,fabsf(e-.043f))*ss(.1f,.3f,sinf(al*300)),hex(0x4a2a12));}}
  for(int i=0;i<2;i++)m.add(cyl(rx(p-V{0,.80f-.11f*i,.168f+.012f*i},1.57f),{0,0,0},.027f,.01f,.006f),hex(0xe35b17),.35f,1,.004f);}
 // twig arms
 {V s{.17f,.84f,0},e{.40f,.74f,.05f},w{.56f,.95f,.13f};float kn=.008f*fur(p,20,.5f);
  m.add(cap(q,s,mix(s,e,.55f),.075f,.085f),coat,.8f,LR(3),.03f,-1,.09f);{V a=mix(s,e,.55f);m.add(cap(q,a,a+norm(e-s)*.02f,.092f,.094f),hex(0x8250a8),.8f,LR(3),.006f);}
  V tw=hex(0x7a5230);m.add(cap(q,s,e,.034f,.032f)-kn,tw,.85f,LR(3),.01f,-1,.05f);m.add(cap(q,e,w,.034f,.028f)-kn,tw,.85f,LR(5),.015f,-1,.05f);
  V tips[4]={{.52f,1.13f,.17f},{.61f,1.13f,.18f},{.69f,1.07f,.16f},{.47f,1.02f,.2f}};for(int i=0;i<4;i++){V md=mix(w,tips[i],.5f)+V{.012f*(i-1),.0f,-.012f};m.add(cap(q,w,md,.022f,.018f)-kn*.6f,tw,.85f,LR(5),.02f);m.add(cap(q,md,tips[i],.018f,.008f)-kn*.5f,tw,.85f,LR(5),.008f);}
  V l=rz(q-V{.47f,.86f,.09f},-.9f);m.add(ell(l,{0,.06f,0},{.032f,.065f,.012f}),hex(0x6fa53a),.6f,LR(5),.006f);}
 // leafy collar
 {float a=atan2f(p.x,p.z),rr=sqrtf(p.x*p.x+p.z*p.z);for(int k=0;k<2;k++){float lb=fabsf(cosf(a*3.5f+k*1.57f));float R=.15f+.15f*powf(lb,.7f);float y=.945f-.025f*k-.55f*rr*rr*(1+k*.5f)+.012f*cosf(a*14);float d=smax(fabsf(p.y-y)-.011f,rr-R,.012f)*.7f;V c=k?hex(0x3f6b26):vine;if(FULL)c=mix(c,hex(0x9ccc4e),.6f*ss(.96f,1.f,lb));m.add(d,c,.6f,1,.006f);}}
 // head
 float rib,o=pumpS(p,rib);
 static const float eye[4][2]={{.075f,1.375f},{.262f,1.40f},{.235f,1.50f},{.11f,1.545f}};static const float nose[3][2]={{-.042f,1.30f},{.042f,1.30f},{0,1.385f}};
 float face=poly(q.x,p.y,eye,4)-.014f;face=std::min(face,poly(p.x,p.y,nose,3)-.008f);
 {float A=hypotf(p.x,p.y-1.345f)-.315f,B=hypotf(p.x,p.y-1.50f)-.345f;float mo=smax(A,-B,.015f);float t=std::min(box({q.x,p.y,0},{.105f,1.215f,0},{.034f,.044f,1},.008f),box({p.x,p.y,0},{0,1.045f,0},{.036f,.036f,1},.008f));mo=smax(mo,-t,.008f);face=std::min(face,mo);}
 face=std::max(face,.05f-p.z);
 {float shell=smax(o,-(o+.062f),.004f);float bump=.0045f*(fbm(p*16)-.5f);shell=smax(shell-bump,-face,.012f);
  V c=org;float al=.38f;if(FULL){c=mix(deep,org,cl(rib*1.1f));c=mix(c,hex(0xffa13a),.45f*ss(.55f,.8f,fbm(p*V{1,1,1}.x*1.f+V{p.x*9,p.y*2,p.z*9})));c=mix(c,hex(0xb9b03a),.55f*ss(1.62f,1.74f,p.y)*ss(.3f,.12f,hypotf(p.x,p.z)));
   float in=ss(-.012f,-.022f,o);c=mix(c,flesh,in);al=mix(al,.55f,in);float g=ss(-.052f,-.06f,o);c=mix(c,glow,g);al=mix(al,1,g);}
  m.add(shell,c,al,2,.004f);}
 // stem, tendril, leaf
 {float a=0;float d=bez(p,{0,1.60f,0},{.0f,1.80f,0},{.12f,1.88f,-.03f},.062f,.04f,9,&a);float an=atan2f(p.x-.02f,p.z);d-=.008f*sinf(an*6+p.y*8);m.add(d,mix(stem,hex(0xa3a552),.5f+.5f*sinf(an*6+p.y*8)),.75f,2,.03f);
  float bd=1e9f;V pr{.03f,1.68f,.06f};for(int i=1;i<=26;i++){float t=i/26.f;V n{.05f+.24f*t+.045f*cosf(t*19),1.69f+.02f*t+.05f*sinf(t*19)-.08f*t*t,.08f+.09f*t};bd=std::min(bd,cap(p,pr,n,.0115f,.0095f));pr=n;}m.add(bd,hex(0x7fae3d),.5f,2,.006f);
  V o=p-V{-.05f,1.725f,.05f},D=norm(V{-.86f,-.02f,.52f}),U=norm(V{-.15f,1,.18f});U=norm(U-D*dot(U,D));V X=cross(D,U);V l{dot(o,X),dot(o,D),dot(o,U)};float lb=.13f*powf(cl(1-powf(fabsf(l.y-.15f)/.17f,2)),.55f)*(1+.18f*cosf(l.y*62));float lf=smax(fabsf(l.z+1.5f*(l.y-.06f)*(l.y-.06f)-.35f*fabsf(l.x)-.012f*sinf(l.y*40))-.010f,fabsf(l.x)-lb,.012f)*.7f;V c=vine;if(FULL)c=mix(hex(0xb9dc6a),hex(0x4f8f2f),ss(.002f,.010f,std::min(fabsf(l.x),fabsf(fr(l.y*13-fabsf(l.x)*8)-.5f)*.07f)));m.add(lf,c,.55f,2,.008f);}
 return m;}

// ---------------------------------------------------------------- ghost
static M ghost(V p){SYM
 V sheet=hex(0xeef3ff),low=hex(0xa9bdf0),in=hex(0x5d74c4);
 float sway=.10f*ss(.95f,.1f,p.y);V g{p.x-sway*sinf(p.y*3.4f),p.y,p.z+.10f*ss(1.0f,.15f,p.y)};float a=atan2f(g.x,g.z),y=g.y,k=cl((1.32f-y)/1.05f);
 float R=y>1.38f?sqrtf(std::max(0.f,1-powf((y-1.38f)/.47f,2)))*.385f:.385f+.13f*k*k+.02f*k;
 float fold=k*(.052f*sinf(a*6+.4f+y*1.3f)+.024f*sinf(a*11-y*2.f+1));
 float o=y>1.38f?ell(g,{0,1.38f,0},{.385f,.47f,.385f}):(hypotf(g.x,g.z)-R-fold)*.86f;if(y<=1.38f&&y>1.25f)o=mix((hypotf(g.x,g.z)-R-fold)*.86f,ell(g,{0,1.38f,0},{.385f,.47f,.385f}),ss(1.25f,1.38f,y));
 // arms lifting the sheet
 {V e=q;float ar=cap(e,{.24f,1.12f,.04f},{.60f,1.26f,.20f},.125f,.085f);ar=smin(ar,sph(e,{.635f,1.275f,.215f},.082f),.05f);
  for(int i=0;i<3;i++){V t{.665f+.02f*i,1.335f-.062f*i,.27f};ar=smin(ar,cap(e,{.63f,1.28f,.215f},t,.04f,.033f),.02f);}
  float dr=smax(fabsf(e.z-.02f-.30f*(e.x-.2f)-.02f*sinf(e.x*30))-.032f,std::max(e.y-1.25f,std::max(.70f+.75f*(e.x-.25f)+.03f*sinf(e.x*22)-e.y,e.x-.60f)),.04f);ar=smin(ar,dr,.09f);o=smin(o,ar,.13f);}
 float th=.022f;float hem=.24f+.05f*sinf(a*6+.4f+y*1.3f)+.03f*sinf(a*3+2);
 float s=smax(o,-(o+th),.004f);s=smax(s,hem-y,.012f);if(y>.98f)s=mix(s,o,ss(.98f,1.04f,y));
 V c=sheet;float al=.55f;if(FULL){c=mix(sheet,low,ss(1.05f,.25f,y)*.85f);c=mix(c,in,ss(-.008f,-.016f,o));}
 int b=y>.95f?1:2;m.add(s,c,al,1,.01f);
 if(FULL){memset(m.w,0,sizeof m.w);float t=ss(1.05f,.35f,y),ar=ss(.36f,.52f,q.x)*ss(.75f,.95f,y);m.w[1]=(1-t)*(1-ar);m.w[2]=t*(1-ar);m.w[LR(3)]=ar;}(void)b;
 // brow ridge and cheeks
 // eyes & mouth are deep pockets
 V ink=hex(0x1b1f45);
 {V e=rz(q-V{.135f,1.44f,.34f},-.12f);m.cutc(ell(e,{0,0,0},{.066f,.098f,.1f}),ink,.12f,.014f);V l=p-V{0,1.235f,.37f};m.cutc(ell(l,{0,0,0},{.072f,.085f+.02f*ss(0,.05f,-l.y),.1f}),ink,.2f,.014f);
  if(FULL)m.paint(ss(.012f,-.006f,hypotf(p.x/1.25f,p.y-1.165f)-.036f)*ss(-.004f,-.02f,o),hex(0xf0567d),.3f);}
 if(FULL)m.paint(.65f*ss(.085f,.02f,len(q-V{.245f,1.30f,.29f})),hex(0xff9fb4));
 m.add(bez(q,{.09f,1.60f,.325f},{.145f,1.655f,.33f},{.205f,1.61f,.29f},.013f,.008f),in,.6f,1,.012f);
 return m;}

// ---------------------------------------------------------------- skeleton
static void bone(M&m,V q,V a,V b,float r,float R,V c,int bn){V d=norm(b-a),s=norm(cross(d,V{0,0,1}));if(len(s)<.1f)s={1,0,0};float h,l=capt(q,a,b,h);float t=l-r*(1+.35f*powf(fabsf(2*h-1),3));
 t=smin(t,std::min(sph(q,a+s*(R*.55f),R*.72f),sph(q,a-s*(R*.55f),R*.72f)),r*1.1f);t=smin(t,std::min(sph(q,b+s*(R*.55f),R*.72f),sph(q,b-s*(R*.55f),R*.72f)),r*1.1f);m.add(t,c,.5f,bn,.004f);}
static M skeleton(V p){SYM
 V bn=hex(0xf1e6cb),dk=hex(0x9c7f58),ink=hex(0x2a1716),hat=hex(0x2b2838),band=hex(0xf08a24),tie=hex(0xf08a24);
 // legs and feet
 bone(m,q,{.105f,.70f,0},{.12f,.40f,.02f},.026f,.044f,bn,LR(8));bone(m,q,{.12f,.365f,.02f},{.125f,.09f,-.01f},.023f,.038f,bn,LR(8));m.add(ell(q,{.12f,.385f,.055f},{.028f,.032f,.018f}),bn,.5f,LR(8),.004f);m.add(cap(q,{.148f,.35f,.0f},{.152f,.1f,-.015f},.011f,.012f),bn,.5f,LR(8),.004f);
 m.add(sph(q,{.128f,.045f,-.035f},.038f),bn,.5f,LR(8),.02f);for(int i=0;i<5;i++){float x=.088f+.024f*i,z=.17f-.012f*i;m.add(cap(q,{.115f+.008f*i,.06f,.0f},{x,.03f,z-.03f},.016f,.014f),bn,.5f,LR(8),.004f);m.add(ell(q,{x,.026f,z},{.0135f,.0135f,.024f}),bn,.5f,LR(8),.003f);}
 // pelvis
 {V e=q-V{.085f,.745f,-.01f};e=rz(e,.5f);float w=ell(e,{0,0,0},{.10f,.085f,.055f});w=smax(w,-ell(e,{-.01f,.05f,.055f},{.085f,.085f,.05f}),.02f);w=smin(w,cap(q,{.09f,.69f,.02f},{.0f,.665f,.045f},.024f,.022f),.02f);w=smax(w,-sph(q,{.05f,.715f,.03f},.022f),.01f);m.add(w,bn,.5f,1,.01f);m.add(cap(p,{0,.79f,-.03f},{0,.69f,-.045f},.036f,.015f),bn,.5f,1,.008f);}
 // spine
 for(int i=0;i<10;i++){float y=.81f+.042f*i,z=-.035f-.02f*sinf(i*.35f);m.add(cyl(p,{0,y,z},.036f-.001f*i,.015f,.01f),bn,.5f,1,.004f);m.add(cap(p,{0,y,z-.02f},{0,y-.012f,z-.062f},.012f,.007f),bn,.5f,1,.004f);m.add(ell(q,{.036f,y,z-.01f},{.022f,.009f,.01f}),bn,.5f,1,.004f);}
 for(int i=0;i<4;i++)m.add(cyl(p,{0,1.225f+.034f*i,-.03f+.007f*i},.027f,.012f,.008f),bn,.5f,i<2?1:2,.004f);
 // ribs
 for(int i=0;i<6;i++){float y=1.175f-.05f*i,w=.125f+.045f*sinf((i+.7f)*.55f),dz=.105f+.018f*sinf((i+.7f)*.55f);V c=p-V{0,y,.005f};float a=atan2f(q.x/w,c.z/dz);float yy=c.y+.055f*(1-cosf(3.1416f-a))-.0f;V k{c.x,yy,c.z};float rr=tor(k,{0,0,0},w,dz,.0155f);float gap=(i<4?.18f:.45f+.25f*(i-4));rr=smax(rr,(gap-a)*w,.012f);m.add(rr*.9f,bn,.5f,1,.004f);if(i<4){V g{w*sinf(.2f)*.5f,y-.108f+.004f*i,.005f+dz};m.add(cap(q,{0,g.y+.012f,g.z+.002f},{w*sinf(.22f),g.y-.001f,g.z-.004f},.0115f,.0125f),hex(0xd9c9a4),.5f,1,.006f);}}
 m.add(ell(p,{0,1.005f+.04f,.118f},{.021f,.095f,.012f}),bn,.5f,1,.006f);m.add(ell(p,{0,1.125f,.112f},{.036f,.026f,.014f}),bn,.5f,1,.01f);
 m.add(bez(q,{.03f,1.14f,.112f},{.10f,1.185f,.11f},{.185f,1.185f,.0f},.013f,.014f),bn,.5f,1,.006f);{V e=q-V{.12f,1.10f,-.115f};m.add(ell(e,{0,0,0},{.06f,.085f,.012f}),bn,.5f,1,.006f);}
 // arms: his right waves hello, the left rests on the hip
 if(SIDE<0){bone(m,q,{.205f,1.165f,0},{.36f,.99f,.03f},.02f,.034f,bn,4);bone(m,q,{.38f,.99f,.035f},{.50f,1.21f,.09f},.018f,.029f,bn,6);m.add(cap(q,{.37f,1.01f,.02f},{.485f,1.215f,.07f},.009f,.009f),bn,.5f,6,.004f);}
 else{bone(m,q,{.205f,1.165f,0},{.37f,.985f,-.02f},.02f,.034f,bn,3);bone(m,q,{.375f,.965f,-.01f},{.225f,.835f,.075f},.018f,.029f,bn,5);m.add(cap(q,{.37f,.975f,.012f},{.235f,.852f,.09f},.009f,.009f),bn,.5f,5,.004f);}
 {bool L=SIDE>0;V w=L?V{.215f,.825f,.082f}:V{.507f,1.225f,.095f},f=L?V{-.75f,-.35f,.25f}:V{.28f,1,.1f},s=L?V{.2f,.3f,.95f}:V{-1,.25f,.0f};f=norm(f);s=norm(s-f*dot(s,f));V n=cross(s,f);V o=q-w;V l{dot(o,s),dot(o,f),dot(o,n)};int b=L?5:6;
  if(len(o)<.3f||FULL){m.add(ell(l,{0,.02f,0},{.034f,.022f,.015f}),bn,.5f,b,.004f);for(int i=0;i<4;i++){float u=1.5f-i,A=u*.17f;float X=u*.017f,y=.045f;V a{X,y,0};float S[3]={.058f,.036f,.028f};V d{sinf(A),cosf(A),0};for(int j=0;j<3;j++){float cu=L?.45f*j:.12f*j;V e=a+V{d.x,d.y*cosf(cu),-sinf(cu)}*S[j];m.add(smin(cap(l,a,e,.0085f,.0075f),std::min(sph(l,a,.0115f),sph(l,e,.0105f)),.006f),bn,.5f,b,.0025f);a=e+V{d.x,d.y*cosf(cu),-sinf(cu)}*.007f;}}
   V a{.028f,.03f,0},e{.062f,.062f,-.008f},g{.082f,.098f,-.014f};m.add(cap(l,a,e,.01f,.009f),bn,.5f,b,.003f);m.add(cap(l,e,g,.0095f,.008f),bn,.5f,b,.003f);}}
 // skull
 float h=ell(p,{0,1.585f,-.015f},{.215f,.215f,.235f});h=smin(h,ell(p,{0,1.50f,.06f},{.165f,.14f,.15f}),.08f);h=smin(h,cap(q,{.05f,1.60f,.2f},{.135f,1.585f,.16f},.022f,.02f),.04f);h=smin(h,cap(q,{.105f,1.475f,.165f},{.185f,1.50f,.03f},.026f,.018f),.035f);h=smin(h,ell(p,{0,1.415f,.13f},{.088f,.05f,.085f}),.045f);
 h=smax(h,-ell(q,{.205f,1.535f,.085f},{.045f,.05f,.06f}),.04f);
 m.add(h,bn,.45f,2,.01f);if(FULL)m.paint(.35f*ss(.62f,.75f,fbm(p*11)),dk);
 {V e=rz(q-V{.082f,1.53f,.19f},.12f);m.cutc(ell(e,{0,0,0},{.056f,.06f,.085f}),ink,.8f,.02f);static const float N[3][2]={{-.026f,1.435f},{.026f,1.435f},{0,1.487f}};m.cutc(std::max(poly(p.x,p.y,N,3)-.006f,.13f-p.z),ink,.8f,.012f);
  m.cut(cap(p,{0,1.436f,.27f},{0,1.47f,.27f},.0f,.0f)-.0f,.004f);}
 for(int i=0;i<5;i++){float a=(i)*.19f;float r=.085f;V c{sinf(a)*r,1.372f,.125f+cosf(a)*r*.98f};m.add(box(ry(q-c,-a),{0,0,0},{.0088f,.021f,.009f},.0065f),hex(0xfaf3dd),.25f,2,.003f);V c2{sinf(a)*r*.96f,1.327f,.12f+cosf(a)*r*.96f};m.add(box(ry(q-c2,-a),{0,0,0},{.0084f,.019f,.009f},.0065f),hex(0xfaf3dd),.25f,7,.002f,-1,.002f);}
 {float j=bez(q,{0,1.272f,.185f},{.10f,1.262f,.17f},{.15f,1.33f,.04f},.034f,.024f);j=smin(j,cap(q,{.15f,1.33f,.04f},{.165f,1.46f,.015f},.024f,.018f),.02f);j=smin(j,tor(p,{0,1.302f,.12f},.078f,.08f,.018f),.02f);j=smax(j,-(p.z-.0f),.01f);m.add(j,bn,.45f,7,.004f,-1,.004f);}
 // bow tie
 {V e=q-V{0,1.205f,.10f};float w=.045f*(.35f+e.x*9);float t=smax(std::max(fabsf(e.y)-w*1.0f,e.x-.10f),fabsf(e.z)-.026f,.014f);t+=.004f*sinf(e.y*160)*ss(.03f,.06f,e.x);m.add(t*.8f,tie,.7f,1,.004f);m.add(ell(e,{0,0,.006f},{.026f,.03f,.032f}),hex(0xd4680f),.7f,1,.006f);if(FULL){float u=fr(p.x*28)-.5f,v=fr(p.y*28)-.5f;if(t<.01f&&e.x>.025f)m.paint(ss(.23f,.16f,hypotf(u,v)),hex(0xfff1d6));}}
 // top hat, a little tipped
 {V e=rx(rz(p-V{.03f,1.745f,-.02f},.17f),.08f);float br=cyl(e-V{0,.035f*(e.x*e.x*14),0},{0,0,0},.262f,.012f,.01f);m.add(br*.85f,hat,.55f,2,.004f);float R=.158f+.028f*ss(.05f,.28f,e.y)+.006f*sinf(e.y*22);float cr=smax(hypotf(e.x,e.z)-R,fabsf(e.y-.14f)-.14f,.014f);m.add(cr,hat,.55f,2,.006f);m.add(smax(hypotf(e.x,e.z)-R-.007f,fabsf(e.y-.045f)-.028f,.006f),band,.5f,2,.003f);
  V f=e-V{.165f,.03f,.05f};for(int i=0;i<2;i++){V g=rz(f,-.35f-.4f*i);float t=ell(g,{0,.11f,0},{.03f,.13f,.012f})+.004f*sinf((g.y+fabsf(g.x))*150);m.add(t,i?hex(0x7a55b5):hex(0xe6423c),.7f,2,.004f);}}
 return m;}

// ---------------------------------------------------------------- cat
static M cat(V p){SYM
 V f1=hex(0x2c2936),f2=hex(0x57506e),pink=hex(0xf08ba0),hat=hex(0x6a35a8),orange=hex(0xf28a1e);
 float fu=0,fa=1;if(FULL||1)fu=fur(p,17,.35f);
 V fc=mix(f1,f2,FULL?.65f*fu*fu:0);
 float b=ell(p,{0,.52f,.04f},{.235f,.40f,.235f});b=smin(b,ell(p,{0,.68f,.13f},{.165f,.25f,.16f}),.08f);b=smin(b,ell(q,{.175f,.24f,-.02f},{.165f,.24f,.26f}),.07f);
 m.add(b-.017f*fu*fa,fc,.62f,1,.02f);
 m.add(ell(q,{.225f,.065f,.17f},{.085f,.062f,.14f})-.008f*fu,fc,.62f,0,.04f);
 // chest tuft
 if(FULL)m.paint(.7f*ss(.2f,.08f,len((p-V{0,.78f,.27f})*1.f)),f2);
 // front legs and paws
 m.add(cap(q,{.095f,.55f,.17f},{.085f,.10f,.25f},.082f,.064f)-.008f*fu,fc,.62f,0,.045f,-1,.09f);m.add(ell(q,{.088f,.055f,.295f},{.078f,.056f,.095f})-.004f*fu,fc,.6f,0,.03f);
 for(int i=0;i<3;i++){float x=.045f+.043f*i;m.add(ell(q,{x,.045f,.365f-.012f*fabsf(i-1.f)},{.027f,.038f,.036f}),f1,.6f,0,.008f);m.add(ell(q,{x+.022f+.133f,.04f,.285f-.01f*fabsf(i-1.f)},{.024f,.034f,.034f}),f1,.6f,0,.008f);}
 // tail
 {float t1=0,t2=0;float d1=bez(p,{.05f,.12f,-.24f},{.50f,.02f,-.36f},{.56f,.42f,-.14f},.066f,.062f,9,&t1),d2=bez(p,{.56f,.42f,-.14f},{.60f,.75f,.0f},{.36f,.80f,-.04f},.062f,.052f,9,&t2);m.add(d1-.014f*fu,fc,.62f,3,.05f,-1,.12f);m.add(d2-.014f*fu,mix(fc,hex(0xf2ecdf),ss(.62f,.8f,t2)),.62f,4,.03f,.01f,.1f);}
 // neck, collar, bell
 m.add(cap(p,{0,.82f,.08f},{0,1.02f,.09f},.15f,.15f)-.012f*fu,fc,.62f,1,.06f,-1,.14f);
 m.add(tor(rx(p-V{0,.885f,.10f},.12f),{0,0,0},.168f,.168f,.024f),orange,.4f,1,.004f);
 {V e=p-V{0,.835f,.285f};float bl=sph(e,{0,0,0},.045f);bl=smax(bl,-box(e,{0,-.03f,.02f},{.006f,.03f,.05f},.004f),.003f);m.add(bl,hex(0xf6c23e),.16f,1,.004f);m.add(tor(e,{0,.004f,0},.046f,.046f,.007f),hex(0xe2a41f),.2f,1,.003f);}
 // head
 float h=ell(p,{0,1.23f,.10f},{.315f,.262f,.262f});h=smin(h,ell(q,{.14f,1.15f,.19f},{.15f,.12f,.14f}),.08f);
 {V e=q-V{.205f,1.40f,.07f};e=rx(rz(e,.36f),.1f);float er=smax(cap(e,{0,-.02f,0},{0,.235f,0},.125f,.012f),-(e.z+.05f),.03f);er=smax(er,-cap(e,{0,.02f,.075f},{0,.19f,.045f},.085f,.004f),.012f);h=smin(h,er,.035f);}
 m.add(h-.013f*fu,fc,.6f,2,.05f,-1,.09f);
 if(FULL){V e=q-V{.205f,1.40f,.07f};e=rx(rz(e,.36f),.1f);m.paint(ss(.012f,-.004f,cap(e,{0,.02f,.075f},{0,.18f,.045f},.082f,.004f)),pink,.6f);}
 // muzzle
 m.cut(sph(q,{.128f,1.255f,.285f},.092f),.02f);
 m.add(ell(q,{.05f,1.115f,.335f},{.068f,.055f,.06f})-.005f*fu,mix(f2,hex(0x8a83a3),.35f),.6f,2,.02f);m.add(ell(p,{0,1.065f,.325f},{.045f,.032f,.045f}),f2,.6f,2,.02f);
 {V e=p-V{0,1.165f,.385f};static const float N[3][2]={{-.026f,.012f},{.026f,.012f},{0,-.018f}};m.add(smax(poly(e.x,e.y,N,3)-.008f,fabsf(e.z)-.02f,.012f),pink,.2f,2,.008f);}
 if(FULL){m.paint(ss(.008f,.004f,bez({q.x,q.y,0},{0,1.142f,0},{.012f,1.085f,0},{.075f,1.098f,0},.0f,.0f))*ss(.3f,.34f,p.z),hex(0x14111c),.5f);}
 m.add(cap(q,{.022f,1.09f,.375f},{.022f,1.062f,.384f},.0085f,.003f),hex(0xffffff),.2f,2,.003f);
 
 lids(m,q,{.128f,1.255f,.262f},.088f,-.28f,.62f,.72f,f1,2,.012f);
 // witch's hat
 {V e=rx(rz(p-V{-.02f,1.455f,.07f},-.12f),-.1f);float rr=hypotf(e.x,e.z),an=atan2f(e.x,e.z);float br=smax(fabsf(e.y-.10f*(rr-.1f)*(rr-.1f)*3+.012f*sinf(an*3+1))-.012f,rr-.335f,.012f)*.8f;V hc=FULL?mix(hat,hex(0x8c55cf),.5f*ss(.45f,.7f,fbm(p*9))):hat;m.add(br,hc,.72f,2,.004f);
  float y=e.y;V c=e;c.x-=.45f*powf(cl((y-.15f)/.5f),2);c.z+=.10f*powf(cl((y-.1f)/.5f),2);float R=.205f*powf(cl(1-y/.60f),.82f)+.010f+.010f*sinf(y*36+2*c.x*8)*ss(.08f,.2f,y);float co=smax((hypotf(c.x,c.z)-R)*.78f,std::max(-.01f-y,y-.60f),.012f);m.add(co,hc,.72f,2,.012f,.004f);
  m.add(smax((hypotf(c.x,c.z)-R-.010f)*.8f,fabsf(y-.062f)-.036f,.006f),orange,.5f,2,.003f);V bk=e-V{0,.062f,.205f};float bx=smax(box(bk,{0,0,0},{.055f,.05f,.03f},.01f),-box(bk,{0,0,0},{.032f,.027f,.1f},.006f),.004f);m.add(bx,hex(0xf6c23e),.18f,2,.003f);}
 return m;}

// ---------------------------------------------------------------- bat
static M bat(V p){SYM
 V f1=hex(0x5b3b63),f2=hex(0x9a6a98),mem=hex(0x8c3b62),mem2=hex(0xc9657d),bn=hex(0x4a2c50),pink=hex(0xf2a0a8);
 float fu=fur(p,15,.34f);V fc=mix(f1,f2,FULL?.75f*fu*fu:0);
 // body and head in one fluffy ball
 float b=ell(p,{0,1.02f,0},{.315f,.36f,.28f});m.add(b-.024f*fu,fc,.75f,1,.02f);
 {float bl=ell(p,{0,.90f,.10f},{.215f,.235f,.21f});m.add(bl-.022f*fu,mix(hex(0xd8a9a8),hex(0xf6dccb),fu),.75f,1,.03f,.012f);}
 // ears
 {V e=q-V{.175f,1.29f,.0f};e=ry(rz(e,.42f),.25f);float er=ell(e,{0,.13f,0},{.105f,.21f,.055f});er=smin(er,cap(e,{0,.2f,0},{.0f,.36f,0},.06f,.01f),.06f);er=smax(er,-ell(e,{0,.135f,.05f},{.072f,.17f,.045f}),.014f);m.add(er-.006f*fu,fc,.7f,LR(6),.035f,-1,.06f);if(FULL)m.paint(ss(.01f,-.003f,ell(e,{0,.135f,.05f},{.07f,.17f,.045f})),pink,.6f);}
 // face
 m.cut(sph(q,{.115f,1.12f,.225f},.088f),.02f);
 m.add(ell(p,{0,1.03f,.27f},{.085f,.06f,.06f})-.006f*fu,mix(f2,hex(0xe6bfc0),.5f),.7f,1,.03f);
 {V e=p-V{0,1.055f,.325f};float n=smin(ell(e,{0,0,0},{.036f,.024f,.022f}),cap(e,{0,.01f,-.005f},{0,.05f,-.02f},.018f,.008f),.012f);n=smax(n,-sph({fabsf(e.x),e.y,e.z},{.017f,-.004f,.02f},.01f),.004f);m.add(n,hex(0x6e2f45),.3f,1,.008f);}
 {float mx=q.x/.075f,my=.985f+.018f*mx*mx;float mo=std::max(std::max(fabsf(p.y-my)-.017f*(1-mx*mx*.7f),q.x-.078f),.2f-p.z);m.cutc(mo,hex(0x4b1028),.4f,.006f);m.add(cap(q,{.036f,.998f,.312f},{.035f,.952f,.32f},.0115f,.003f),hex(0xfffaf0),.15f,1,.003f);}
 lids(m,q,{.115f,1.12f,.205f},.084f,-.16f,.66f,.74f,f1,1);
 if(FULL)m.paint(.6f*ss(.07f,.02f,len(q-V{.205f,1.015f,.21f})),hex(0xf0899b));
 // feet
 {m.add(cap(q,{.095f,.72f,.05f},{.10f,.62f,.10f},.035f,.022f),bn,.6f,1,.03f);for(int i=0;i<3;i++){float x=.072f+.028f*i;m.add(bez(q,{.10f,.62f,.10f},{x,.60f,.165f},{x+.004f*(i-1),.545f,.17f},.016f,.005f),bn,.4f,1,.006f);}}
 // wings
 {V S{.24f,1.10f,-.04f},W{.66f,1.50f,-.10f},T{1.32f,1.30f,-.02f},A{1.13f,.80f,.02f},B{.80f,.66f,.02f},C{.33f,.80f,-.03f};
  float cz=-.04f-.10f*sinf(cl((q.x-.2f)/1.1f)*3.14f)*1.0f+.05f*ss(.7f,1.3f,q.x);
  const float P[7][2]={{S.x-.06f,S.y+.02f},{W.x,W.y},{1.0f,1.50f},{T.x,T.y},{A.x,A.y},{B.x,B.y},{C.x-.08f,C.y}};float d2=poly(q.x,p.y,P,7);
  d2=smax(d2,-(hypotf(q.x-1.40f,p.y-.98f)-.215f),.01f);d2=smax(d2,-(hypotf(q.x-.985f,p.y-.545f)-.205f),.01f);d2=smax(d2,-(hypotf(q.x-.555f,p.y-.50f)-.255f),.01f);
  float rip=.012f*sinf(atan2f(p.y-W.y,q.x-W.x)*22);float w=smax((fabsf(p.z-cz-rip)-.0105f)*.85f,d2,.008f);
  float inner=ss(.56f,.84f,q.x-.22f*(p.y-1.1f));int b1=LR(2),b2=LR(4);
  V c=mem;if(FULL){float r=hypotf(q.x-W.x,p.y-W.y);c=mix(mem2,mem,ss(.1f,.75f,r));c=mix(c,hex(0x5d2349),.35f*ss(.5f,.75f,fbm(p*V{14,14,14}.x)));}
  if(!FULL)m.add(w,c,.5f,b1,.012f);else{M a=m;m.add(w,c,.5f,b1,.012f,-1,.05f);a.add(w,c,.5f,b2,.012f,-1,.05f);for(int i=0;i<NB;i++)m.w[i]=mix(m.w[i],a.w[i],inner);}
  auto Z=[&](V v){float z=-.04f-.10f*sinf(cl((v.x-.2f)/1.1f)*3.14f)+.05f*ss(.7f,1.3f,v.x);return V{v.x,v.y,z};};
  auto seg=[&](V a,V b,float r0,float r1,int bb){V md=(a+b)*.5f;a=Z(a);b=Z(b);md=Z(md);m.add(cap(q,a,md,r0,(r0+r1)*.5f),bn,.6f,bb,.012f);m.add(cap(q,md,b,(r0+r1)*.5f,r1),bn,.6f,bb,.012f);};
  seg(S,W,.044f,.032f,b1);seg(W,{1.0f,1.50f,0},.028f,.022f,b2);seg({1.0f,1.50f,0},T,.022f,.01f,b2);seg(W,A,.024f,.01f,b2);seg(W,B,.024f,.01f,b2);seg(W,{.42f,.76f,0},.022f,.009f,b1);
  m.add(sph(q,Z(W),.042f),bn,.6f,b1,.02f);V w0=Z(W);m.add(bez(q,w0,w0+V{.0f,.09f,.02f},w0+V{-.05f,.125f,.06f},.02f,.004f),hex(0xf3e6d2),.25f,b1,.006f);}
 return m;}

// ---------------------------------------------------------------- mummy
static float wrap(float t,float ang,float fq,float tilt,float&id){float u=t*fq+tilt*sinf(ang+floorf(t*fq*.5f)*1.9f)*.9f;id=floorf(u);float f=fr(u);return .0135f*(f*.75f+.25f*ss(0,.12f,f))*ss(1.f,.94f,f);}
static M mummy(V p){SYM
 V l1=hex(0xeadbb6),l2=hex(0xc9ae7c),dark=hex(0x2b1c22),teal=hex(0x35e0d0);
 auto L=[&](float id){return FULL?mix(l1,l2,h3((int)id+50,7,3)*.75f):l1;};
 auto limb=[&](V a,V b,float ra,float rb,float fq,int bn,float k,float seed){float h,d=capt(q,a,b,h);V ax=norm(b-a),u=norm(cross(ax,V{.3f,.1f,1})),w=cross(ax,u),o=q-a;float an=atan2f(dot(o,u),dot(o,w)),id;float s=wrap(h*len(b-a)+seed,an,fq,.55f,id);m.add(d-mix(ra,rb,h)-s,L(id+seed*31),.88f,bn,k,-1,.09f);};
 // legs
 limb({.105f,.62f,0},{.135f,.16f,.0f},.105f,.082f,13,LR(7),.02f,.3f);{float id,s=wrap(p.z+.8f,atan2f(q.x-.15f,p.y-.05f),14,.4f,id);m.add(ell(q,{.15f,.065f,.06f},{.09f,.072f,.155f})-s*.8f,L(id),.88f,LR(7),.025f);}
 // torso
 {float t=ell(p,{0,.93f,0},{.235f,.33f,.17f});t=smin(t,ell(p,{0,1.08f,0},{.265f,.16f,.165f}),.08f);t=smin(t,ell(p,{0,.68f,0},{.20f,.14f,.165f}),.06f);float a=atan2f(p.x,p.z),id,id2;float s=wrap(p.y+.13f*sinf(a+.8f),a,12.5f,.35f,id),s2=wrap(p.y*.8f-.55f*p.x+2,a,8,.1f,id2);V c=L(id);if(h3((int)id2,3,9)>.55f&&s2>.003f){s=s2+.008f;c=L(id2+20);}m.add(t-s,c,.88f,1,.05f,-1,.1f);}
 // arms, reaching out
 float dy=SIDE>0?.0f:.10f;V sh{.265f,1.12f,0},el{.345f,1.02f+dy*.5f,.22f},wr{.30f,1.07f+dy,.47f};
 limb(sh,el,.092f,.076f,14,LR(3),.03f,.7f);limb(el,wr,.076f,.06f,15,LR(5),.025f,1.1f);
 hand(m,q,wr+V{-.004f,.0f,.015f},{-.1f,-.12f,1},{-1,.25f,0},.125f,.55f,l1,l2,LR(5),1.3f);
 // head
 float h=ell(p,{0,1.50f,.0f},{.27f,.305f,.27f});h=smin(h,ell(p,{0,1.35f,.05f},{.19f,.15f,.18f}),.1f);h=smin(h,ell(p,{0,1.44f,.265f},{.035f,.06f,.03f}),.05f);
 {float a=atan2f(p.x,p.z),id,id2;float s=wrap(p.y+.05f*p.x+.06f*sinf(a*1.f+.5f),a,13.5f,.3f,id),s2=wrap(p.y*.85f+.45f*p.x+5,a,8.5f,.1f,id2);V c=L(id+7);if(h3((int)id2,5,2)>.62f&&s2>.003f){s=s2+.008f;c=L(id2+33);}
  m.add(cap(p,{0,1.12f,0},{0,1.28f,.01f},.10f,.10f),l2,.88f,2,.02f);m.add(h-s,c,.88f,2,.03f,-1,.08f);}
 // gaps for the eyes and a crooked mouth
 {float sl=.05f*sinf(p.x*7+.4f);m.cutc(std::max(ell(p,{0,1.525f+sl*.3f,.27f},{.225f,.072f+.012f*sinf(p.x*31),.17f}),-(h+.05f)),dark,.8f,.01f);m.cutc(std::max(ell(p,{.02f,1.325f+.22f*p.x,.24f},{.092f,.024f,.1f}),-(h+.05f)),dark,.8f,.008f);}
 m.add(h+.045f,dark,.8f,2,.004f);
 // loose ends
 {auto rib=[&](V a,V b,V c,float w,V dir,int bn){float bd=1e9f,tt=0;V o=a;for(int i=1;i<=10;i++){float t=i/10.f;V n=mix(mix(a,b,t),mix(b,c,t),t);float hh;V pa=p-o,ba=n-o;hh=cl(dot(pa,ba)/dot(ba,ba));V r=pa-ba*hh;V T=norm(ba);V sd=norm(dir-T*dot(dir,T));V nn=cross(T,sd);V l{dot(r,sd),dot(r,nn),dot(r,T)};float e=len(V{std::max(fabsf(l.x)-w,0.f),std::max(fabsf(l.y)-.004f,0.f),l.z})-.006f;if(e<bd){bd=e;tt=(i-1+hh)/10;}o=n;}(void)tt;m.add(bd,mix(l1,l2,.35f),.88f,bn,.006f);};
  rib({.20f,1.68f,-.08f},{.42f,1.72f,-.16f},{.46f,1.46f,-.20f},.028f,{0,0,1},9);rib({.30f,1.07f,.42f},{.32f,.92f,.46f},{.36f,.74f,.40f},.026f,{0,0,1},5);rib({-.31f,1.15f,.40f},{-.36f,1.02f,.46f},{-.33f,.86f,.42f},.024f,{0,0,1},6);rib({-.16f,.66f,-.10f},{-.30f,.50f,-.18f},{-.27f,.30f,-.24f},.03f,{0,0,1},1);}
 if(FULL){m.paint(.35f*ss(.52f,.75f,fbm(p*7+V{3,0,0})),hex(0xa1865a));}
 (void)teal;return m;}

// ---------------------------------------------------------------- werewolf
static M wolf(V p){SYM
 V f1=hex(0x5a4538),f2=hex(0xa58264),be=hex(0xd9bd96),jean=hex(0x33578c),jl=hex(0x7fa3cf),red=hex(0xb3262e),claw=hex(0x2b2422);
 float fu=fur(p,13,.27f);V fc=FULL?mix(f1,f2,cl(1.05f*fu*fu)):f1;
 // legs, digitigrade
 V hp{.135f,.66f,0},kn{.205f,.40f,.12f},an{.195f,.17f,-.075f};
 m.add(cap(q,kn,an,.078f,.05f)-.018f*fu,fc,.8f,LR(9),.03f);m.add(cap(q,an,{.21f,.06f,.03f},.052f,.06f)-.012f*fu,fc,.8f,LR(9),.03f);m.add(ell(q,{.215f,.062f,.10f},{.10f,.062f,.14f})-.010f*fu,fc,.8f,LR(9),.03f);
 for(int i=0;i<3;i++){float x=.15f+.063f*i,z=.205f-.02f*fabsf(i-1.f);m.add(ell(q,{x,.05f,z},{.034f,.044f,.05f})-.004f*fu,fc,.75f,LR(9),.012f);m.add(cap(q,{x,.05f,z+.035f},{x,.02f,z+.085f},.0165f,.004f),claw,.25f,LR(9),.006f);}
 // torso
 float t=ell(p,{0,1.08f,.01f},{.30f,.27f,.225f});t=smin(t,ell(p,{0,.82f,.0f},{.215f,.24f,.17f}),.09f);t=smin(t,ell(q,{.27f,1.18f,.0f},{.13f,.12f,.13f}),.08f);
 m.add(t-.024f*fu,mix(fc,FULL?mix(be,hex(0xf3dfc0),fu):be,ss(.17f,.08f,fabsf(p.x)+.25f*fabsf(p.y-1.0f))*ss(.05f,.14f,p.z)),.8f,1,.04f,-1,.1f);
 // jeans, torn at the knee
 {float j=cap(q,hp,kn,.125f,.098f);j=smin(j,cap(q,kn,mix(kn,an,.45f),.098f,.088f),.03f);j=smin(j,ell(p,{0,.68f,0},{.215f,.13f,.175f}),.06f);float a=atan2f(q.x-.2f,p.z);j=smax(j,.285f+.03f*sinf(a*7)+.018f*sinf(a*15+1)-p.y,.008f);j=smax(j,p.y-.765f,.01f);j+=.004f*sinf(p.y*60+q.x*20)*ss(.5f,.6f,p.y)*0+.005f*sinf(p.y*46+p.z*24);
  V c=jean;if(FULL){c=mix(jean,jl,.55f*ss(.45f,.75f,fbm(p*V{10,10,10}.x)));c=mix(c,jl,ss(.33f,.29f,p.y)*.7f);}if(!FULL)m.add(j,c,.85f,0,.006f,-1,.05f);else{float bl=ss(.70f,.56f,p.y)*ss(.0f,.05f,q.x);M A=m;m.add(j,c,.85f,0,.006f,-1,.05f);A.add(j,c,.85f,LR(9),.006f,-1,.05f);for(int i=0;i<NB;i++)m.w[i]=mix(m.w[i],A.w[i],bl);}
  m.add(smax(ell(p,{0,.735f,0},{.226f,.2f,.186f}),fabsf(p.y-.735f)-.028f,.008f),hex(0x5b3420),.5f,0,.004f);m.add(smax(box(p,{0,.735f,.185f},{.042f,.036f,.02f},.008f),-box(p,{0,.735f,.2f},{.024f,.018f,.05f},.004f),.004f),hex(0xd9b04c),.2f,0,.003f);
  if(FULL)m.paint(ss(.05f,.03f,len((q-V{.215f,.45f,.215f}))+.012f*sinf(p.y*200))*(SIDE>0?1:0),mix(fc,jl,.25f),.85f);}
 // open flannel shirt with torn sleeves
 {float s=t-.030f;s=smax(s,-(t-.012f),.004f);float op=.10f+.10f*ss(.9f,1.25f,p.y)-.03f*sinf(p.y*17);s=smax(s,-(std::max(fabsf(p.x)-op,.0f-p.z)),.008f);s=smax(s,.70f+.022f*sinf(atan2f(p.x,p.z)*8)-p.y,.008f);s=smax(s,p.y-1.30f,.01f);
  float sl=cap(q,{.29f,1.19f,0},{.42f,1.03f,.03f},.142f,.128f);V ad=norm(V{.13f,-.16f,.03f});float al=dot(q-V{.29f,1.19f,0},ad);sl=smax(sl,al-.13f-.02f*sinf(atan2f(q.z,q.x-.35f)*6),.006f);sl=smax(sl,-(cap(q,{.29f,1.19f,0},{.46f,.98f,.04f},.124f,.11f)),.004f);
  V c=red;if(FULL){float u=fr(p.x*7.5f+.25f),w=fr(p.y*7.5f),a=(u<.45f),b=(w<.45f);c=mix(red,hex(0x3a1018),.42f*(a+b));float g=std::min(fabsf(u-.72f),fabsf(w-.72f));c=mix(c,hex(0xf0c26a),.8f*ss(.045f,.025f,g));}
  m.add(s*.9f,c,.88f,1,.004f,.002f,.03f);m.add(sl*.9f,c,.88f,LR(3),.02f,.004f,.08f);}
 // arms
 {V s{.32f,1.18f,0},e{.52f,.90f,.05f},w{.50f,.78f,.33f};m.add(cap(q,s,e,.10f,.076f)-.020f*fu,fc,.8f,LR(3),.02f,-1,.1f);m.add(cap(q,e,w,.082f,.062f)-.026f*fu,fc,.8f,LR(5),.03f,-1,.09f);
  hand(m,q,w+V{0,.0f,.02f},{-.10f,.25f,1},{-.9f,.35f,.1f},.165f,.75f,mix(f1,claw,.35f),claw,LR(5),1.5f,.30f);}
 // tail
 {float tt;float d=bez(p,{0,.70f,-.14f},{.10f,.62f,-.50f},{.34f,.86f,-.52f},.06f,.075f,9,&tt);d-=.045f*sinf(cl(tt)*3.1f)+.03f*fu;m.add(d,mix(fc,be,ss(.78f,.92f,tt)),.8f,7,.04f,.01f,.08f);}
 // neck ruff and head
 m.add(ell(p,{0,1.33f,.045f},{.215f,.17f,.19f})-.042f*fu,FULL?mix(f1,hex(0xb8957a),fu*fu):f1,.8f,2,.05f,-1,.12f);
 {float h=ell(p,{0,1.56f,.10f},{.205f,.195f,.2f});h=smin(h,ell(q,{.115f,1.49f,.13f},{.11f,.11f,.11f}),.06f);float br=cap(q,{.035f,1.635f,.275f},{.14f,1.665f,.21f},.032f,.026f);h=smin(h,br,.035f);
  m.add(h-.018f*fu*ss(.36f,.1f,p.z),fc,.75f,2,.05f);
  // cheek tufts
  m.add(cap(q,{.15f,1.47f,.08f},{.27f,1.37f,.0f},.075f,.012f)-.03f*fu,mix(fc,be,.5f),.8f,2,.05f);
  m.cut(sph(q,{.092f,1.583f,.272f},.062f),.018f);
  float sn=cap(p,{0,1.525f,.24f},{0,1.482f,.455f},.098f,.062f);sn=smin(sn,ell(q,{.045f,1.465f,.42f},{.045f,.045f,.06f}),.03f);sn=smax(sn,1.445f-.05f*(p.z-.3f)*1.f-p.y,.02f);m.add(sn-.006f*fu,mix(be,f2,ss(1.49f,1.56f,p.y)*.8f),.7f,2,.03f,.02f);
  m.add(smin(ell(p,{0,1.527f,.505f},{.046f,.032f,.03f}),ell(q,{.022f,1.512f,.505f},{.022f,.02f,.026f}),.012f),hex(0x201a1c),.12f,2,.008f);
  // upper teeth
  for(int i=0;i<5;i++){float z=.475f-.045f*i,x=.034f+.014f*i;float L=i==1?.055f:.024f;m.add(cap(q,{x,1.448f,z},{x,1.448f-L,z+.006f},.0115f,.003f),hex(0xfff6e2),.2f,2,.003f);}
  // lower jaw
  float jw=cap(p,{0,1.395f,.20f},{0,1.335f,.425f},.075f,.042f);jw=smax(jw,p.y-(1.392f-.22f*(p.z-.25f)),.012f);m.add(jw-.010f*fu,be,.75f,8,.012f,-1,.02f);
  m.add(smax(ell(p,{0,1.368f,.35f},{.044f,.02f,.115f}),-(p.y-1.33f),.01f),hex(0xd9566b),.25f,8,.004f,-1,.004f);if(FULL)m.paint(ss(.02f,.0f,ell(p,{0,1.42f,.25f},{.085f,.042f,.14f}))*ss(.40f,.30f,p.z)*.9f,hex(0x541822),.4f);
  for(int i=0;i<4;i++){float z=.428f-.045f*i,x=.026f+.013f*i;float L=i==0?.042f:.022f;m.add(cap(q,{x,1.352f+.010f*i,z},{x,1.352f+.010f*i+L,z+.004f},.0105f,.003f),hex(0xfff6e2),.2f,8,.003f,-1,.004f);}
  // ears
  V e=q-V{.145f,1.69f,.06f};e=ry(rz(e,.30f),.3f);float er=cap(e,{0,-.02f,0},{0,.215f,0},.078f,.010f);er=smax(er,-cap(e,{0,.02f,.055f},{0,.17f,.035f},.052f,.004f),.012f);m.add(er-.014f*fu,fc,.8f,2,.03f);if(FULL)m.paint(ss(.008f,-.004f,cap(e,{0,.02f,.055f},{0,.165f,.035f},.05f,.004f)),hex(0xc98579));
  m.add(cap(p,{0,1.72f,.10f},{0,1.80f,.0f},.05f,.015f)-.03f*fu,fc,.8f,2,.05f);
  lids(m,q,{.092f,1.583f,.252f},.058f,-.42f,.34f,.55f,f1,2,.011f);}
 return m;}

static std::vector<Creature> C(){return{
 {"vampire",vampire,{-.62f,-.03f,-.6f},{.62f,1.95f,.55f},{{"root",-1,{0,0,0}},{"body",0,{0,.72f,0}},{"head",1,{0,1.16f,0}},{"armL",1,{.205f,1.05f,0}},{"armR",1,{-.205f,1.05f,0}},{"foreL",3,{.335f,.83f,.06f}},{"foreR",4,{-.335f,.83f,.06f}},{"cape",1,{0,1.1f,0}},{"legL",0,{.095f,.70f,0}},{"legR",0,{-.095f,.70f,0}}}},
 {"pumpkin",pumpkin,{-.78f,-.03f,-.56f},{.78f,2.0f,.56f},{{"root",-1,{0,0,0}},{"body",0,{0,.45f,0}},{"head",1,{0,.95f,0}},{"armL",1,{.17f,.84f,0}},{"armR",1,{-.17f,.84f,0}},{"foreL",3,{.40f,.74f,.05f}},{"foreR",4,{-.40f,.74f,.05f}},{"legL",0,{.085f,.5f,0}},{"legR",0,{-.085f,.5f,0}}}},
 {"ghost",ghost,{-.85f,.08f,-.78f},{.85f,1.92f,.62f},{{"root",-1,{0,0,0}},{"body",0,{0,1.2f,0}},{"tail",1,{0,.95f,0}},{"armL",1,{.34f,1.15f,.05f}},{"armR",1,{-.34f,1.15f,.05f}}}},
 {"skeleton",skeleton,{-.68f,-.03f,-.35f},{.56f,2.12f,.36f},{{"root",-1,{0,0,0}},{"body",0,{0,.75f,0}},{"head",1,{0,1.32f,0}},{"armL",1,{.205f,1.165f,0}},{"armR",1,{-.205f,1.165f,0}},{"foreL",3,{.37f,.98f,-.02f}},{"foreR",4,{-.37f,.99f,.03f}},{"jaw",2,{0,1.42f,.02f}},{"legL",0,{.105f,.70f,0}},{"legR",0,{-.105f,.70f,0}}}},
 {"cat",cat,{-.52f,-.03f,-.5f},{.76f,2.12f,.5f},{{"root",-1,{0,0,0}},{"body",0,{0,.2f,0}},{"head",1,{0,.98f,.08f}},{"tail",0,{.05f,.12f,-.24f}},{"tip",3,{.56f,.42f,-.14f}}}},
 {"bat",bat,{-1.4f,.48f,-.4f},{1.4f,1.82f,.42f},{{"root",-1,{0,0,0}},{"body",0,{0,1.0f,0}},{"wingL",1,{.24f,1.1f,-.04f}},{"wingR",1,{-.24f,1.1f,-.04f}},{"tipL",2,{.66f,1.5f,-.1f}},{"tipR",3,{-.66f,1.5f,-.1f}},{"earL",1,{.175f,1.29f,0}},{"earR",1,{-.175f,1.29f,0}}}},
 {"mummy",mummy,{-.52f,-.03f,-.36f},{.54f,1.88f,.76f},{{"root",-1,{0,0,0}},{"body",0,{0,.65f,0}},{"head",1,{0,1.2f,0}},{"armL",1,{.265f,1.12f,0}},{"armR",1,{-.265f,1.12f,0}},{"foreL",3,{.345f,1.02f,.22f}},{"foreR",4,{-.345f,1.07f,.22f}},{"legL",0,{.105f,.62f,0}},{"legR",0,{-.105f,.62f,0}},{"loose",2,{.2f,1.68f,-.08f}}}},
 {"werewolf",wolf,{-.78f,-.03f,-.74f},{.78f,2.0f,.72f},{{"root",-1,{0,0,0}},{"body",0,{0,.75f,0}},{"head",1,{0,1.28f,.03f}},{"armL",1,{.32f,1.18f,0}},{"armR",1,{-.32f,1.18f,0}},{"foreL",3,{.52f,.9f,.05f}},{"foreR",4,{-.52f,.9f,.05f}},{"tail",0,{0,.7f,-.14f}},{"jaw",2,{0,1.42f,.16f}},{"legL",0,{.135f,.66f,0}},{"legR",0,{-.135f,.66f,0}}}},
};}

static float lin(float c){return c<=.04045f?c/12.92f:powf((c+.055f)/1.055f,2.4f);}
static float FINE=0;static V FAT{0,0,0},FR{0,0,0}; // a finer grid (step FINE) in a box round FAT
static std::vector<float> axis(float lo,float hi,float H,float a,float b){std::vector<float>r;float x=lo;while(x<hi+H){r.push_back(x);float o=x<a?a-x:x>b?x-b:0;x+=FINE>0?std::min(H,FINE+.18f*o):H;}return r;}
static bool CLEAN=false; // close pinholes and pinched spots before meshing
static void sculptOne(Creature&K,float H,const char*out,float S=1){auto t0=std::chrono::steady_clock::now();
  bool fn_=FINE>0;std::vector<float>AX,AY,AZ;if(fn_){AX=axis(K.lo.x,K.hi.x,H,FAT.x-FR.x,FAT.x+FR.x);AY=axis(K.lo.y,K.hi.y,H,FAT.y-FR.y,FAT.y+FR.y);AZ=axis(K.lo.z,K.hi.z,H,FAT.z-FR.z,FAT.z+FR.z);}int nx=fn_?(int)AX.size():(K.hi.x-K.lo.x)/H+2,ny=fn_?(int)AY.size():(K.hi.y-K.lo.y)/H+2,nz=fn_?(int)AZ.size():(K.hi.z-K.lo.z)/H+2;std::vector<float>G((size_t)nx*ny*nz,1.f);auto I=[&](int x,int y,int z){return(size_t)z*ny*nx+(size_t)y*nx+x;};auto P=[&](int x,int y,int z){return fn_?V{AX[x],AY[y],AZ[z]}:V{K.lo.x+x*H,K.lo.y+y*H,K.lo.z+z*H};};
  const int B=8;const float BIG=std::max(1.f,S);float rad=B*H*.5f*1.7321f;FULL=false;
  for(int z=0;z<nz;z+=B)for(int y=0;y<ny;y+=B)for(int x=0;x<nx;x+=B){float d=K.f(fn_?(P(x,y,z)+P(std::min(x+B,nx-1),std::min(y+B,ny-1),std::min(z+B,nz-1)))*.5f:K.lo+V{(x+B*.5f)*H,(y+B*.5f)*H,(z+B*.5f)*H}).d;int X=std::min(x+B,nx),Y=std::min(y+B,ny),Z=std::min(z+B,nz);if(fabsf(d)>rad*1.45f+.02f*BIG){for(int c=z;c<Z;c++)for(int b=y;b<Y;b++)for(int a=x;a<X;a++)G[I(a,b,c)]=d;continue;}
   for(int c=z;c<Z;c++)for(int b=y;b<Y;b++)for(int a=x;a<X;a++)G[I(a,b,c)]=K.f(P(a,b,c)).d;}
  if(CLEAN)for(int it=0;it<6;it++){int n=0;auto face=[&](size_t a,size_t b,size_t c,size_t d){bool A=G[a]<0,Bb=G[b]<0,Cc=G[c]<0,Dd=G[d]<0;if(A==Dd&&Bb==Cc&&A!=Bb){size_t u=A?b:a,w=A?c:d;G[G[u]<G[w]?u:w]=-H*.05f;n++;}};
   for(int z=0;z<nz-1;z++)for(int y=0;y<ny-1;y++)for(int x=0;x<nx-1;x++){size_t o=I(x,y,z);face(o,o+1,o+nx,o+nx+1);size_t Z=(size_t)ny*nx;face(o,o+1,o+Z,o+Z+1);face(o,o+nx,o+Z,o+Z+nx);}if(!n)break;}
  std::vector<int>id(G.size(),-1);std::vector<V>vs;std::vector<float>hs;std::vector<unsigned>ix;
  for(int z=0;z<nz-1;z++)for(int y=0;y<ny-1;y++)for(int x=0;x<nx-1;x++){float g[8];int s=0;for(int i=0;i<8;i++){g[i]=G[I(x+(i&1),y+((i>>1)&1),z+((i>>2)&1))];s+=g[i]<0;}if(!s||s==8)continue;V c{0,0,0};int n=0;for(int a=0;a<8;a++)for(int k=0;k<3;k++){int b=a|(1<<k);if(b==a||(g[a]<0)==(g[b]<0))continue;float t=g[a]/(g[a]-g[b]);V u{(float)(a&1),(float)((a>>1)&1),(float)((a>>2)&1)},w{(float)(b&1),(float)((b>>1)&1),(float)((b>>2)&1)};c=c+mix(u,w,t);n++;}c=c*(1.f/n);id[I(x,y,z)]=vs.size();{V o=P(x,y,z),u=P(x+1,y+1,z+1)-o;vs.push_back(fn_?o+V{c.x*u.x,c.y*u.y,c.z*u.z}:o+c*H);if(fn_)hs.push_back(std::max(u.x,std::max(u.y,u.z)));}}
  auto quad=[&](int a,int b,int c,int d,bool f){if(a<0||b<0||c<0||d<0)return;if(len(vs[a]-vs[c])>len(vs[b]-vs[d])){std::swap(a,b);std::swap(b,c);std::swap(c,d);}unsigned q[6]={(unsigned)a,(unsigned)b,(unsigned)c,(unsigned)a,(unsigned)c,(unsigned)d};if(f){std::swap(q[1],q[2]);std::swap(q[4],q[5]);}ix.insert(ix.end(),q,q+6);};
  for(int z=1;z<nz-1;z++)for(int y=1;y<ny-1;y++)for(int x=1;x<nx-1;x++){bool a=G[I(x,y,z)]<0;if(a!=(G[I(x+1,y,z)]<0))quad(id[I(x,y-1,z-1)],id[I(x,y,z-1)],id[I(x,y,z)],id[I(x,y-1,z)],!a);if(a!=(G[I(x,y+1,z)]<0))quad(id[I(x-1,y,z-1)],id[I(x-1,y,z)],id[I(x,y,z)],id[I(x,y,z-1)],!a);if(a!=(G[I(x,y,z+1)]<0))quad(id[I(x-1,y-1,z)],id[I(x,y-1,z)],id[I(x,y,z)],id[I(x-1,y,z)],!a);}
  // settle onto the true surface, then take normals, light occlusion, colour and weights
  auto D=[&](V p){return K.f(p).d;};auto grad=[&](V p,float e){return V{D({p.x+e,p.y,p.z})-D({p.x-e,p.y,p.z}),D({p.x,p.y+e,p.z})-D({p.x,p.y-e,p.z}),D({p.x,p.y,p.z+e})-D({p.x,p.y,p.z-e})};};
  size_t nv=vs.size();std::vector<float>vb(nv*18);
  static const float hd[10][3]={{0,0,1},{.75f,0,.66f},{-.75f,0,.66f},{0,.75f,.66f},{0,-.75f,.66f},{.66f,.66f,.36f},{-.66f,.66f,.36f},{.66f,-.66f,.36f},{-.66f,-.66f,.36f},{0,0,1}};
  const float H0=H;for(size_t i=0;i<nv;i++){H=fn_?hs[i]:H0;V p=vs[i],p0=p;for(int k=0;k<2;k++){V g=grad(p,H*.35f);float l=len(g)/(H*.7f);if(l<.2f)break;float s=cl(D(p)/l,-H*.6f,H*.6f);p=p-norm(g)*s;}if(len(p-p0)>H*1.3f)p=p0;V n=norm(grad(p,H*.55f));
   V u=norm(fabsf(n.y)<.9f?cross(n,V{0,1,0}):cross(n,V{1,0,0})),w=cross(n,u);float oc=0,ws=0;for(int k=0;k<9;k++){V d=u*hd[k][0]+w*hd[k][1]+n*hd[k][2];for(float r0:{.025f,.08f,.19f}){float r=r0*S;float q=cl(D(p+d*r+n*(.004f*S))/(r*hd[k][2]+.004f*S));float g=r0<.05f?.7f:r0<.1f?1.f:.8f;oc+=q*g;ws+=g;}}float ao=oc/ws;if(p.y<.12f*S)ao*=mix(.72f,1,ss(0,.12f*S,p.y));
   FULL=true;M m=K.f(p);FULL=false;float glow=m.a>.985f?1:0;ao=mix(ao,1,glow);ao=powf(cl(ao*1.08f),1.25f);float A[3]={mix(.17f,1,ao),mix(.13f,1,ao),mix(.17f,1,ao)};
   float*o=&vb[i*18];o[0]=p.x;o[1]=p.y;o[2]=p.z;o[3]=n.x;o[4]=n.y;o[5]=n.z;o[6]=lin(cl(m.c.x))*A[0];o[7]=lin(cl(m.c.y))*A[1];o[8]=lin(cl(m.c.z))*A[2];o[9]=cl(m.a);
   int bi[4]={0,0,0,0};float bw[4]={0,0,0,0};float w2[NB];memcpy(w2,m.w,sizeof w2);for(int k=0;k<4;k++){int b=0;for(int j=0;j<NB;j++)if(w2[j]>w2[b])b=j;bi[k]=b;bw[k]=std::max(0.f,w2[b]);w2[b]=-1;}float s=bw[0]+bw[1]+bw[2]+bw[3];for(int k=0;k<4;k++){o[10+k]=bw[k]>0?bi[k]:0;o[14+k]=s>0?bw[k]/s:(k==0);}}
  std::string fn=std::string(out)+"/"+K.name;FILE*f=fopen((fn+".raw").c_str(),"wb");unsigned hdr[2]={(unsigned)nv,(unsigned)ix.size()};fwrite(hdr,4,2,f);fwrite(vb.data(),4,vb.size(),f);fwrite(ix.data(),4,ix.size(),f);fclose(f);
  f=fopen((fn+".json").c_str(),"w");fprintf(f,"[");for(size_t i=0;i<K.bones.size();i++)fprintf(f,"%s{\"n\":\"%s\",\"p\":%d,\"at\":[%g,%g,%g]}",i?",":"",K.bones[i].n,K.bones[i].parent,K.bones[i].at.x,K.bones[i].at.y,K.bones[i].at.z);fprintf(f,"]");fclose(f);
  printf("%s verts %zu tris %zu %.1fs\n",K.name,nv,ix.size()/3,std::chrono::duration<float>(std::chrono::steady_clock::now()-t0).count());fflush(stdout);}
#ifndef NOMAIN
int main(int ac,char**av){float H=ac>2?atof(av[2]):.008f;const char*out=ac>3?av[3]:"raw";for(auto&K:C())if(!strcmp(av[1],"all")||strstr(av[1],K.name))sculptOne(K,H,out);}
#endif
