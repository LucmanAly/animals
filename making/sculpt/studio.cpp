// Studio pipeline: a smooth mesh from the sculpt, then colour, fine normals and roughness painted from the full-detail sculpt.
#define NB 16
#define NOMAIN
#include "creatures.cpp"
#include "cast2.cpp"
#include <sys/mman.h>
#include <sys/wait.h>
#include <unistd.h>
static std::vector<Creature> C2(){return{
 {"witch",witch,{-.60f,-.03f,-.52f},{.62f,2.40f,.52f},{{"root",-1,{0,0,0}},{"body",0,{0,.76f,0}},{"head",1,{0,1.10f,0}},{"armL",1,{.160f,1.005f,0}},{"armR",1,{-.160f,1.005f,0}},{"foreL",3,{.330f,.800f,.040f}},{"foreR",4,{-.330f,.800f,.040f}},{"skirt",1,{0,.79f,0}},{"legL",0,{.108f,.62f,0}},{"legR",0,{-.108f,.62f,0}},{"hairL",2,{.23f,1.45f,0}},{"hairR",2,{-.23f,1.45f,0}},{"brow",2,{0,1.5f,.2f}},{"tip",2,{.09f,2.16f,-.10f}}}},
};}
#include "bones2.h"
struct BV{V p,n;float u,v;};
int main(int ac,char**av){auto L=C();for(auto&k:STUDIO())L.push_back(k);Creature*K=0;for(auto&k:L)if(!strcmp(av[2],k.name))K=&k;if(!K){puts("who?");return 1;}
 if(!strcmp(av[1],"mesh")){CLEAN=true;sculptOne(*K,atof(av[3]),av[4]);return 0;}
 int N=atoi(av[4]);std::string out=av[5];if(ac>6){AUTO=true;SKINC=hex(strtoul(av[6],0,16));KH=ac>7?atof(av[7]):0;}FILE*f=fopen(av[3],"rb");int nv,ni;if(fread(&nv,4,1,f)&&fread(&ni,4,1,f)){}std::vector<BV>v(nv);std::vector<int>ix(ni);if(fread(v.data(),32,nv,f)&&fread(ix.data(),4,ni,f)){}fclose(f);
 size_t SZ=(size_t)N*N*7;unsigned char*B=(unsigned char*)mmap(0,SZ,PROT_READ|PROT_WRITE,MAP_SHARED|MAP_ANONYMOUS,-1,0);float*VA=(float*)mmap(0,nv*16,PROT_READ|PROT_WRITE,MAP_SHARED|MAP_ANONYMOUS,-1,0);
 auto D=[&](V p){return K->f(p).d;};auto grad=[&](V p,float e){return V{D({p.x+e,p.y,p.z})-D({p.x-e,p.y,p.z}),D({p.x,p.y+e,p.z})-D({p.x,p.y-e,p.z}),D({p.x,p.y,p.z+e})-D({p.x,p.y,p.z-e})};};
 static const float hd[9][3]={{0,0,1},{.75f,0,.66f},{-.75f,0,.66f},{0,.75f,.66f},{0,-.75f,.66f},{.66f,.66f,.36f},{-.66f,.66f,.36f},{.66f,-.66f,.36f},{-.66f,-.66f,.36f}};
 auto occ=[&](V p,V n,std::initializer_list<float>rs){V u=norm(fabsf(n.y)<.9f?cross(n,V{0,1,0}):cross(n,V{1,0,0})),w=cross(n,u);float oc=0,ws=0;for(int k=0;k<9;k++){V d=u*hd[k][0]+w*hd[k][1]+n*hd[k][2];for(float r:rs){float q=cl(D(p+d*r+n*.004f)/(r*hd[k][2]+.004f));oc+=q;ws+=1;}}return oc/ws;};
 int P=2;for(int part=0;part<P;part++)if(!fork()){
  DET=false;for(int i=part;i<nv;i+=P){V p=v[i].p,n=v[i].n;float ao=occ(p,n,{.025f,.08f,.19f});if(p.y<.12f)ao*=mix(.72f,1,ss(0,.12f,p.y));FULL=true;M m=K->f(p);FULL=false;VA[i*4]=powf(cl(ao*1.08f),1.2f);VA[i*4+1]=m.sk;VA[i*4+2]=m.sh;VA[i*4+3]=0;}
  _exit(0);}while(wait(0)>0);
 auto srgb=[](float c){return c<=.0031308f?c*12.92f:1.055f*powf(c,1/2.4f)-.055f;};
 for(int part=0;part<P;part++)if(!fork()){for(int t=0;t<ni/3;t++){const BV&a=v[ix[t*3]],&b=v[ix[t*3+1]],&c=v[ix[t*3+2]];float x0=a.u*N,y0=a.v*N,x1=b.u*N,y1=b.v*N,x2=c.u*N,y2=c.v*N;float ar=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(fabsf(ar)<1e-9f)continue;
   V e1=b.p-a.p,e2=c.p-a.p;float du1=b.u-a.u,dv1=b.v-a.v,du2=c.u-a.u,dv2=c.v-a.v,det=du1*dv2-du2*dv1;if(fabsf(det)<1e-14f)det=1e-14f;V T=norm((e1*dv2-e2*dv1)*(1/det)),Bt=norm((e2*du1-e1*du2)*(1/det));
   int X0=std::max(0,(int)floorf(std::min(x0,std::min(x1,x2))-1)),X1=std::min(N-1,(int)ceilf(std::max(x0,std::max(x1,x2))+1)),Y0=std::max(0,(int)floorf(std::min(y0,std::min(y1,y2))-1)),Y1=std::min(N-1,(int)ceilf(std::max(y0,std::max(y1,y2))+1));
   float A0=VA[ix[t*3]*4],A1=VA[ix[t*3+1]*4],A2=VA[ix[t*3+2]*4];
   for(int y=Y0;y<=Y1;y++){if(((y>>4)&1)!=part)continue;for(int x=X0;x<=X1;x++){float px=x+.5f,py=y+.5f;float w1=((px-x0)*(y2-y0)-(x2-x0)*(py-y0))/ar,w2=((x1-x0)*(py-y0)-(px-x0)*(y1-y0))/ar,w0=1-w1-w2;float mn=std::min(w0,std::min(w1,w2));size_t o=((size_t)y*N+x)*7;bool in=mn>=-1e-4f;if(!in&&(mn<-.35f||B[o+6]))continue;if(!in){float ex=std::max(0.f,-mn)*fabsf(ar)/std::max(1e-6f,std::max(hypotf(x1-x0,y1-y0),std::max(hypotf(x2-x1,y2-y1),hypotf(x2-x0,y2-y0))));if(ex>.75f)continue;}if(in&&B[o+6]==2)continue;
     w0=cl(w0);w1=cl(w1);w2=cl(w2);float s=1/(w0+w1+w2);w0*=s;w1*=s;w2*=s;V p=a.p*w0+b.p*w1+c.p*w2,n0=norm(a.n*w0+b.n*w1+c.n*w2);DET=true;V q=p;for(int k=0;k<3;k++){float d=D(q);if(fabsf(d)<.0004f)break;V g=grad(q,.0025f);float l=len(g)/.005f;if(l<.2f)break;q=q-norm(g)*cl(d/l,-.02f,.02f);}
     V n=norm(grad(q,.0011f)*.65f+grad(q,.0028f)*(.35f/2.5f));if(len(q-p)>.035f||dot(n,n0)<.12f){q=p;n=n0;}
     float cav=cl(occ(q,n,{.009f})*1.12f),ao=(A0*w0+A1*w1+A2*w2)*mix(.55f,1,cav);FULL=true;M m=K->f(q);FULL=false;DET=false;bool gl=m.a>.985f;if(gl)ao=1;float Ar[3]={mix(.17f,1,ao),mix(.13f,1,ao),mix(.17f,1,ao)};if(m.sk>.01f){Ar[0]=mix(Ar[0],mix(.34f,1,ao),m.sk);}
     B[o]=255*cl(srgb(lin(cl(m.c.x))*Ar[0]))+.5f;B[o+1]=255*cl(srgb(lin(cl(m.c.y))*Ar[1]))+.5f;B[o+2]=255*cl(srgb(lin(cl(m.c.z))*Ar[2]))+.5f;
     V tt=norm(T-n0*dot(T,n0)),bb=norm(Bt-n0*dot(Bt,n0));B[o+3]=127.5f+127.f*cl(dot(n,tt),-1,1)+.5f;B[o+4]=127.5f+127.f*cl(dot(n,bb),-1,1)+.5f;B[o+5]=gl?255:std::min(248.f,255*cl(m.a));B[o+6]=in?2:1;}}}
  _exit(0);}while(wait(0)>0);
 for(int it=0;it<10;it++){std::vector<unsigned char>S(B,B+SZ);for(int y=0;y<N;y++)for(int x=0;x<N;x++){size_t o=((size_t)y*N+x)*7;if(S[o+6])continue;int s[6]={0},k=0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){int X=x+i,Y=y+j;if(X<0||Y<0||X>=N||Y>=N)continue;size_t r=((size_t)Y*N+X)*7;if(!S[r+6])continue;for(int c=0;c<6;c++)s[c]+=S[r+c];k++;}if(k){for(int c=0;c<6;c++)B[o+c]=s[c]/k;B[o+6]=1;}}}
 f=fopen((out+".tex").c_str(),"wb");fwrite(B,1,SZ,f);fclose(f);f=fopen((out+".vm").c_str(),"wb");fwrite(VA,4,nv*4,f);fclose(f);return 0;}
