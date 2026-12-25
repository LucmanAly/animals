// Small sculpting kit: signed distance shapes that carry colour, roughness and bone weights.
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <vector>
#include <string>
#include <algorithm>
#ifndef NB
#define NB 12
#endif
struct V{float x,y,z;};
static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}
static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
static inline V operator*(V a,float s){return{a.x*s,a.y*s,a.z*s};}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline float len(V a){return sqrtf(dot(a,a));}
static inline V norm(V a){float l=len(a);return l>1e-9f?a*(1/l):V{0,1,0};}
static inline float cl(float x,float a=0,float b=1){return x<a?a:x>b?b:x;}
static inline float mix(float a,float b,float t){return a+(b-a)*t;}
static inline V mix(V a,V b,float t){return a+(b-a)*t;}
static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static inline float fr(float x){return x-floorf(x);}
static V hex(unsigned h){return{((h>>16)&255)/255.f,((h>>8)&255)/255.f,(h&255)/255.f};}
static thread_local bool FULL=false; static thread_local int SIDE=1;
// studio extras: DET adds the finest detail, KS and KH mark skin and soft cloth or fur, KT what gets its own colour later (hair and clothes of people), AUTO marks them by colour for older sculpts
static thread_local bool DET=false; static thread_local float KS=0,KH=0,KT=0; static V SKINC{-9,0,0}; static bool AUTO=false;
static inline float smin(float a,float b,float k){if(a>1e6f)return b;float h=cl(.5f+.5f*(a-b)/k);return mix(a,b,h)-k*h*(1-h);}
static inline float smax(float a,float b,float k){return -smin(-a,-b,k);}
struct M{float d=1e9f;V c{0,0,0};float a=.7f;float w[NB]={0};float sk=0,sh=0,io=0,iv=1,tn=0; // io: inside a mouth, iv: the light there
 // join a shape. k: how softly it melts in, kc: colour edge, kw: how far the bone influence spreads
 void add(float e,V col,float ro,int b,float k=.02f,float kc=-1,float kw=-1){
  float ks=KS;if(AUTO)ks=len(col-SKINC)<.03f?1.f:0.f;if(d>1e8f){d=e;c=col;a=ro;sk=ks;sh=KH;tn=KT;if(FULL){memset(w,0,sizeof w);w[b]=1;}return;}
  float o=d;d=smin(o,e,k);if(!FULL)return;
  if(kc<0)kc=std::max(k*.25f,.004f);if(kw<0)kw=std::max(k,.05f);
  float h=cl(.5f+.5f*(o-e)/kc),g=cl(.5f+.5f*(o-e)/kw);
  c=mix(c,col,h);a=mix(a,ro,h);sk=mix(sk,ks,h);sh=mix(sh,KH,h);tn=mix(tn,KT,h);for(int i=0;i<NB;i++)w[i]*=1-g;w[b]+=g;}
 void cut(float e,float k=.01f){d=smax(d,-e,k);}
 void cutc(float e,V col,float ro,float k=.01f){float o=d;d=smax(d,-e,k);if(FULL){float h=ss(-.004f,.004f,-e-o);c=mix(c,col,h);a=mix(a,ro,h);}}
 void paint(float t,V col,float ro=-1){if(!FULL)return;t=cl(t);c=mix(c,col,t);if(ro>=0)a=mix(a,ro,t);}
};
static inline int LR(int b){return SIDE>0?b:b+1;}
static inline float sph(V p,V c,float r){return len(p-c)-r;}
static inline float ell(V p,V c,V r){p=p-c;V a{p.x/r.x,p.y/r.y,p.z/r.z};float k0=len(a);V b{a.x/r.x,a.y/r.y,a.z/r.z};float k1=len(b);if(k1<1e-6f)return -std::min(r.x,std::min(r.y,r.z));return k0*(k0-1)/k1;}
static inline float capt(V p,V a,V b,float&h){V pa=p-a,ba=b-a;h=cl(dot(pa,ba)/dot(ba,ba));return len(pa-ba*h);}
static inline float cap(V p,V a,V b,float ra,float rb){float h,d=capt(p,a,b,h);return d-mix(ra,rb,h);}
static float bez(V p,V a,V b,V c,float ra,float rb,int n=9,float*T=0){float bd=1e9f,bt=0;V o=a;n=std::min(n,7);for(int i=1;i<=n;i++){float t=i/(float)n;V q=mix(mix(a,b,t),mix(b,c,t),t);float h,d=capt(p,o,q,h);float u=(i-1+h)/n;d-=mix(ra,rb,u);if(d<bd){bd=d;bt=u;}o=q;}
 // slide to the nearest point of the true curve, so nothing shows its joints
 V A=b-a,B=a-b*2+c;for(int k=0;k<3;k++){V q=a+A*(2*bt)+B*(bt*bt),d1=A*2+B*(2*bt),d2=B*2,e=q-p;float g=dot(e,d1),h=dot(d1,d1)+dot(e,d2);if(h<1e-6f)h=dot(d1,d1)+1e-6f;bt=cl(bt-cl(g/h,-.12f,.12f));}
 if(T)*T=bt;V q=a+A*(2*bt)+B*(bt*bt);return len(p-q)-mix(ra,rb,bt);}
static inline float box(V p,V c,V h,float r){p=p-c;V q{fabsf(p.x)-h.x+r,fabsf(p.y)-h.y+r,fabsf(p.z)-h.z+r};V m{std::max(q.x,0.f),std::max(q.y,0.f),std::max(q.z,0.f)};return len(m)+std::min(std::max(q.x,std::max(q.y,q.z)),0.f)-r;}
static inline float cyl(V p,V c,float r,float h,float rd){p=p-c;float a=sqrtf(p.x*p.x+p.z*p.z)-r+rd,b=fabsf(p.y)-h+rd;return std::min(std::max(a,b),0.f)+hypotf(std::max(a,0.f),std::max(b,0.f))-rd;}
static inline float tor(V p,V c,float rx,float rz,float t){p=p-c;float a=atan2f(p.x/rx,p.z/rz);V q{sinf(a)*rx,0,cosf(a)*rz};return len(p-q)-t;}
static inline V rx(V p,float a){float c=cosf(a),s=sinf(a);return{p.x,c*p.y-s*p.z,s*p.y+c*p.z};}
static inline V ry(V p,float a){float c=cosf(a),s=sinf(a);return{c*p.x+s*p.z,p.y,-s*p.x+c*p.z};}
static inline V rz(V p,float a){float c=cosf(a),s=sinf(a);return{c*p.x-s*p.y,s*p.x+c*p.y,p.z};}
static float poly(float x,float y,const float(*v)[2],int n){float d=1e9f,s=1;for(int i=0,j=n-1;i<n;j=i++){float ex=v[j][0]-v[i][0],ey=v[j][1]-v[i][1],wx=x-v[i][0],wy=y-v[i][1];float t=cl((wx*ex+wy*ey)/(ex*ex+ey*ey));float bx=wx-ex*t,by=wy-ey*t;d=std::min(d,bx*bx+by*by);bool a=y>=v[i][1],b=y<v[j][1],c=ex*wy>ey*wx;if((a&&b&&c)||(!a&&!b&&!c))s=-s;}return s*sqrtf(d);}
static inline float h3(int x,int y,int z){unsigned n=x*374761393u+y*668265263u+z*2147483647u*3u+z*1274126177u;n=(n^(n>>13))*1274126177u;return((n^(n>>16))&0xffffff)/16777215.f;}
static float vn(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float a=p.x-x,b=p.y-y,c=p.z-z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
 return mix(mix(mix(h3(x,y,z),h3(x+1,y,z),a),mix(h3(x,y+1,z),h3(x+1,y+1,z),a),b),mix(mix(h3(x,y,z+1),h3(x+1,y,z+1),a),mix(h3(x,y+1,z+1),h3(x+1,y+1,z+1),a),b),c);}
static float fbm(V p){return .55f*vn(p)+.3f*vn(p*2.03f+V{7,3,1})+.15f*vn(p*4.1f+V{1,9,4});}
// clumpy fur that lies downwards; returns 0..1
static float fur(V p,float f,float st=.28f){V q{p.x*f+1.7f*vn(p*(f*.18f)),p.y*f*st,p.z*f+1.7f*vn(p*(f*.18f)+V{9,2,5})};float n=1-fabsf(2*vn(q)-1),m=1-fabsf(2*vn(q*2.1f+V{3,8,1})-1);return .65f*n+.35f*m;}
// a hand: wrist w, f along the fingers, s towards the thumb, n back of the hand
static void hand(M&m,V p,V w,V f,V s,float S,float curl,V col,V nail,int b,float spread=1,float claw=0,float thin=1){
 f=norm(f);s=norm(s-f*dot(s,f));V n=cross(s,f);V o=p-w;float R=len(o);if(R>S*3.2f&&!FULL&&m.d<R-S*3.f)return;
 V l{dot(o,s),dot(o,f),dot(o,n)};
 m.add(ell(l,{0,.55f*S,0},{.44f*S,.55f*S,.23f*S*thin}),col,.6f,b,.05f*S);
 static const float fl[4]={.78f,.95f,.9f,.68f};
 for(int i=0;i<4;i++){float u=(1.5f-i);V a{u*.23f*S,.92f*S,0};float an=u*.16f*spread;V k=a+V{sinf(an)*fl[i]*.5f*S,cosf(an)*fl[i]*.5f*S*cosf(curl*.4f),-sinf(curl*.4f)*fl[i]*.5f*S};
  V e=k+V{sinf(an)*fl[i]*.5f*S,cosf(an)*fl[i]*.5f*S*cosf(curl),-sinf(curl)*fl[i]*.5f*S};
  float r=.12f*S*thin;m.add(cap(l,a,k,r*1.08f,r),col,.6f,b,.07f*S);m.add(cap(l,k,e,r,r*.85f),col,.6f,b,.02f*S);
  V dir=norm(e-k);if(claw>0)m.add(cap(l,e+dir*(.03f*S),e+dir*(claw*S)+V{0,0,-.12f*claw*S},r*.72f,r*.15f),nail,.35f,b,.015f*S);
  else m.add(ell(l,e+V{0,.02f*S,.07f*S*thin},{r*.62f,r*.85f,r*.45f}),nail,.3f,b,.004f);}
 V a{.34f*S,.35f*S,0},k{.62f*S,.66f*S,-.06f*S},e{.72f*S,.98f*S,-.14f*S};
 m.add(cap(l,a,k,.16f*S*thin,.13f*S*thin),col,.6f,b,.1f*S);m.add(cap(l,k,e,.13f*S*thin,.105f*S*thin),col,.6f,b,.02f*S);
 if(claw>0)m.add(cap(l,e,e+norm(e-k)*(claw*S),.085f*S*thin,.02f*S),nail,.35f,b,.015f*S);
}
// an eyelid pair over an eyeball at c (radius r). tl tilts the upper lid, up/lo are the opening
static void lids(M&m,V q,V c,float r,float tl,float up,float lo,V col,int b,float th=.012f){
 V o=q-c;float s=len(o)-(r+th);V u=norm(V{tl,1,-.15f}),d=norm(V{tl*.3f,-1,-.1f});
 m.add(smax(s,-(dot(o,u)-up*r),.012f),col,.6f,b,.012f,.004f);
 m.add(smax(s-.001f,-(dot(o,d)-lo*r),.012f),col,.6f,b,.012f,.004f);
}
