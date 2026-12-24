// Fine surface detail for the studio sculpts. Sizes are in metres; characters are about 1.8 m tall.
#define TAU 6.2831853f
struct Cell{float f1,f2;float id;};
static Cell cell(V p,float jit=.85f){int X=floorf(p.x),Y=floorf(p.y),Z=floorf(p.z);Cell r{9,9,0};for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){int x=X+i,y=Y+j,z=Z+k;V c{x+.5f+jit*(h3(x,y,z)-.5f),y+.5f+jit*(h3(x+71,y+13,z+5)-.5f),z+.5f+jit*(h3(x+9,y+37,z+91)-.5f)};V e=p-c;float d=dot(e,e);if(d<r.f1){r.f2=r.f1;r.f1=d;r.id=h3(x+3,y+5,z+7);}else if(d<r.f2)r.f2=d;}r.f1=sqrtf(r.f1);r.f2=sqrtf(r.f2);return r;}
// skin: pores and soft unevenness
static float pores(V p,float a=1){if(!DET)return 0;Cell c=cell(p*95.f);return a*(.0005f*ss(.35f,.05f,c.f1)-.0018f*(vn(p*24.f)-.5f)-.0007f*(vn(p*60.f)-.5f));}
// woven cloth, pattern taken from whichever way the surface faces
static float weave(V p,float f=150,float a=.0011f){if(!DET)return 0;float u=(p.x+p.z)*f,v=p.y*f;float s=sinf(u)*sinf(v);return -a*(.6f*fabsf(s)+.4f*sinf(u*.5f+v*.5f))-.0012f*(vn(p*14.f)-.5f);}
// knitting: rows of little v's. u runs round, v runs up, both counted in stitches
static float knit(float u,float v,float a=.0045f){float x=fr(u)-.5f,y=fr(v+fabsf(x)*.9f)-.5f;float h=(1-4*y*y)*(1-ss(.30f,.5f,fabsf(x)))*(ss(0,.07f,fabsf(x))*.6f+.4f);return -a*h;}
// a line of stitches along x at y=0: returns how much of a thread is here, 0..1
static float thread(float x,float y,float L=.022f,float w=.0045f){float u=fr(x/L)-.5f;float e=std::max(fabsf(u)*L-L*.30f,0.f);return ss(w,w*.45f,hypotf(e,y));}
static float folds(V p,float f=9,float a=.010f){float n=vn({p.x*f,p.y*f*.42f,p.z*f}),k=1-fabsf(2*n-1);return a*(k*k*k-.25f);}
