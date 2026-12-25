// Studio pipeline: a smooth mesh from the sculpt, then colour, fine normals and roughness painted from the full-detail sculpt.
#ifndef NB
#define NB 31
#endif
#define NOMAIN
#include "creatures.cpp"
#include "cast2.cpp"
#include <sys/mman.h>
#include <sys/wait.h>
#include <unistd.h>
#include "beasts.h"
static std::vector<Bone> BN(V body,V neck,V head,V f1,V f2,V b1,V b2,V tail,V tip,V jaw,V ear,V spare={0,0,0},V x1={0,0,0},V x2={0,0,0},int sp=1,int x1p=2,int x2p=18,int hp=2){auto R=[](V a){return V{-a.x,a.y,a.z};};
 return {{"root",-1,{0,0,0}},{"body",0,body},{"neck",1,neck},{"head",hp,head},{"f1L",1,f1},{"f1R",1,R(f1)},{"f2L",4,f2},{"f2R",5,R(f2)},{"b1L",1,b1},{"b1R",1,R(b1)},{"b2L",8,b2},{"b2R",9,R(b2)},{"tail",1,tail},{"tip",12,tip},{"jaw",3,jaw},{"spare",sp,spare},{"earL",3,ear},{"earR",3,R(ear)},{"x1",x1p,x1},{"x2",x2p,x2}};}
static void MORE(std::vector<Creature>&L);static void NEW(std::vector<Creature>&L);
static std::vector<Creature> BEASTS(){std::vector<Creature>L;
 L.push_back({"cow",cow,{-.62f,-.03f,-1.16f},{.62f,2.02f,1.76f},BN({0,1.1f,0},{0,1.26f,.52f},{0,1.58f,1.02f},{.185f,1.02f,.50f},{.205f,.52f,.50f},{.2f,1.14f,-.60f},{.222f,.56f,-.745f},{0,1.46f,-.90f},{.01f,1.04f,-1.0f},{0,1.42f,1.20f},{.175f,1.69f,1.045f})});
 L.push_back({"horse",horse_,{-.50f,-.03f,-1.30f},{.50f,2.66f,1.72f},BN({0,1.2f,0},{0,1.36f,.40f},{0,2.10f,.98f},{.165f,1.06f,.44f},{.176f,.60f,.455f},{.18f,1.14f,-.56f},{.196f,.60f,-.735f},{0,1.46f,-.84f},{.01f,1.10f,-1.09f},{0,1.96f,1.20f},{.092f,2.30f,1.02f})});
 L.push_back({"zebra",zebra,{-.50f,-.03f,-1.20f},{.50f,2.52f,1.68f},BN({0,1.2f,0},{0,1.36f,.40f},{0,1.94f,.94f},{.165f,1.06f,.44f},{.176f,.60f,.455f},{.18f,1.14f,-.56f},{.196f,.60f,-.735f},{0,1.46f,-.84f},{.01f,1.12f,-1.0f},{0,1.80f,1.16f},{.092f,2.14f,.98f})});
 L.push_back({"sheep",sheep,{-.60f,-.03f,-1.02f},{.60f,1.88f,1.38f},BN({0,1.0f,0},{0,1.22f,.50f},{0,1.50f,.80f},{.185f,.90f,.36f},{.192f,.48f,.365f},{.2f,.94f,-.46f},{.205f,.50f,-.58f},{0,1.12f,-.74f},{0,.98f,-.84f},{0,1.39f,1.00f},{.135f,1.565f,.88f})});
 L.push_back({"goat",goat,{-.44f,-.03f,-.96f},{.44f,2.18f,1.36f},BN({0,1.0f,0},{0,1.18f,.40f},{0,1.58f,.74f},{.15f,.95f,.34f},{.158f,.50f,.345f},{.15f,1.02f,-.44f},{.166f,.53f,-.58f},{0,1.26f,-.66f},{0,1.38f,-.74f},{0,1.525f,.92f},{.118f,1.70f,.785f})});
 L.push_back({"hen",hen,{-.62f,-.03f,-1.02f},{.62f,1.92f,.76f},BN({0,.80f,0},{0,1.02f,.26f},{0,1.46f,.40f},{0,.8f,0},{0,.8f,0},{.115f,.70f,0},{.12f,.47f,.015f},{0,1.14f,-.46f},{0,1.3f,-.6f},{0,1.48f,.50f},{.28f,1.06f,.16f},{0,0,0},{0,0,0},{0,0,0},1,2,18)});L.back().bones[16].parent=1;L.back().bones[17].parent=1;
 L.push_back({"chick",chick,{-.50f,-.03f,-.60f},{.50f,1.34f,.58f},BN({0,.45f,0},{0,.75f,.10f},{0,.80f,.13f},{0,.5f,0},{0,.5f,0},{.12f,.26f,0},{.12f,.1f,0},{0,.62f,-.34f},{0,.62f,-.4f},{0,.93f,.36f},{.29f,.66f,.05f})});L.back().bones[16].parent=1;L.back().bones[17].parent=1;
 for(int k=0;k<2;k++)L.push_back({k?"lioness":"lion",k?lioness:lion,{-.58f,-.03f,-1.58f},{.58f,2.02f,1.44f},BN({0,1.0f,0},{0,1.12f,.46f},{0,1.40f,.84f},{.165f,.95f,.42f},{.172f,.46f,.415f},{.16f,1.0f,-.60f},{.184f,.42f,-.76f},{0,1.10f,-.80f},{.02f,.74f,-1.14f},{0,1.36f,1.00f},{.18f,1.63f,.88f})});
 L.push_back({"elephant",elephant,{-1.02f,-.03f,-1.16f},{1.02f,2.26f,1.78f},BN({0,1.25f,0},{0,1.45f,.44f},{0,1.62f,.66f},{.27f,1.10f,.38f},{.29f,.58f,.40f},{.28f,1.10f,-.62f},{.30f,.56f,-.70f},{0,1.52f,-.90f},{.01f,1.04f,-1.02f},{0,1.44f,.72f},{.29f,1.72f,.62f},{0,.61f,1.385f},{0,1.54f,1.12f},{0,1.03f,1.42f},19,3,18)});
 L.push_back({"giraffe",giraffe,{-.42f,-.03f,-.92f},{.42f,3.32f,1.40f},BN({0,1.4f,0},{0,1.66f,.24f},{0,2.88f,.76f},{.15f,1.34f,.26f},{.158f,.74f,.27f},{.15f,1.34f,-.44f},{.166f,.70f,-.545f},{0,1.56f,-.62f},{.01f,1.18f,-.74f},{0,2.845f,.97f},{.108f,3.01f,.80f},{0,0,0},{0,2.27f,.555f},{0,0,0},1,2,18,18)});
 L.push_back({"hippo",hippo,{-.66f,-.03f,-1.20f},{.66f,1.58f,1.74f},BN({0,.88f,0},{0,1.0f,.48f},{0,1.06f,.74f},{.27f,.72f,.36f},{.29f,.38f,.37f},{.28f,.72f,-.64f},{.295f,.38f,-.70f},{0,1.06f,-.98f},{0,.86f,-1.06f},{0,.99f,.90f},{.19f,1.335f,.78f})});
 auto twin=[&](const char*a,const char*n,M(*f)(V)){for(size_t i=0;i<L.size();i++)if(!strcmp(L[i].name,a)){Creature k=L[i];k.name=n;k.f=f;L.push_back(k);break;}};twin("cow","calf",calf);twin("goat","kid",kid);twin("elephant","ecalf",ecalf);MORE(L);NEW(L);
 return L;}
#include "beasts2.h"
#include "beasts3.h"
#ifdef PEOPLEMAIN
#include "people.h"
#include "peoplelist.h"
#include "peoplelook.h"
#define BEASTS PEOPLE
#endif
struct BV{V p,n;float u,v;};
int main(int ac,char**av){auto L=BEASTS();Creature*K=0;
#ifdef PEOPLEMAIN
 if(!strcmp(av[1],"look"))return look(ac,av,L);
#endif
 for(auto&k:L)if(!strcmp(av[2],k.name))K=&k;if(!K){puts("who?");return 1;}
 if(!strcmp(av[1],"mesh")){CLEAN=true;FULL=true;K->f({0,1,1});FULL=false;
#ifdef PEOPLEMAIN
 if(K->name[0]=='h')MOUTHBACK(kindOf(*K));
#endif
 if(MOUTHR>0){FINE=MOUTHC;FAT=MOUTHAT;FR=FREACH;}std::string mf=std::string(av[4])+"/"+K->name+".mouth";FILE*g=fopen(mf.c_str(),"w");fprintf(g,"[%g,%g,%g,%g,%g,%g,%g]",MOUTHAT.x,MOUTHAT.y,MOUTHAT.z,MOUTHR,MOUTHIN.y,MOUTHIN.z,MOUTHO);fclose(g);sculptOne(*K,atof(av[3]),av[4]);return 0;}
 int N=atoi(av[4]);std::string out=av[5];if(ac>6){AUTO=true;SKINC=hex(strtoul(av[6],0,16));KH=ac>7?atof(av[7]):0;}FILE*f=fopen(av[3],"rb");int nv,ni;if(fread(&nv,4,1,f)&&fread(&ni,4,1,f)){}std::vector<BV>v(nv);std::vector<int>ix(ni);if(fread(v.data(),32,nv,f)&&fread(ix.data(),4,ni,f)){}fclose(f);
 size_t SZ=(size_t)N*N*7;unsigned char*B=(unsigned char*)mmap(0,SZ,PROT_READ|PROT_WRITE,MAP_SHARED|MAP_ANONYMOUS,-1,0);float*VA=(float*)mmap(0,nv*16,PROT_READ|PROT_WRITE,MAP_SHARED|MAP_ANONYMOUS,-1,0);
 auto D=[&](V p){return K->f(p).d;};auto grad=[&](V p,float e){return V{D({p.x+e,p.y,p.z})-D({p.x-e,p.y,p.z}),D({p.x,p.y+e,p.z})-D({p.x,p.y-e,p.z}),D({p.x,p.y,p.z+e})-D({p.x,p.y,p.z-e})};};
 static const float hd[9][3]={{0,0,1},{.75f,0,.66f},{-.75f,0,.66f},{0,.75f,.66f},{0,-.75f,.66f},{.66f,.66f,.36f},{-.66f,.66f,.36f},{.66f,-.66f,.36f},{-.66f,-.66f,.36f}};
 auto occ=[&](V p,V n,std::initializer_list<float>rs){V u=norm(fabsf(n.y)<.9f?cross(n,V{0,1,0}):cross(n,V{1,0,0})),w=cross(n,u);float oc=0,ws=0;for(int k=0;k<9;k++){V d=u*hd[k][0]+w*hd[k][1]+n*hd[k][2];for(float r:rs){float q=cl(D(p+d*r+n*.004f)/(r*hd[k][2]+.004f));oc+=q;ws+=1;}}return oc/ws;};
 int P=2;for(int part=0;part<P;part++)if(!fork()){
  DET=false;for(int i=part;i<nv;i+=P){V p=v[i].p,n=v[i].n;float ao=occ(p,n,{.025f,.08f,.19f});if(p.y<.12f)ao*=mix(.72f,1,ss(0,.12f,p.y));FULL=true;M m=K->f(p);FULL=false;VA[i*4]=mix(powf(cl(ao*1.08f),1.2f),m.iv,m.io);VA[i*4+1]=m.sk;VA[i*4+2]=m.sh;VA[i*4+3]=m.tn;}
  _exit(0);}while(wait(0)>0);
 auto srgb=[](float c){return c<=.0031308f?c*12.92f:1.055f*powf(c,1/2.4f)-.055f;};
 for(int part=0;part<P;part++)if(!fork()){for(int t=0;t<ni/3;t++){const BV&a=v[ix[t*3]],&b=v[ix[t*3+1]],&c=v[ix[t*3+2]];float x0=a.u*N,y0=a.v*N,x1=b.u*N,y1=b.v*N,x2=c.u*N,y2=c.v*N;float ar=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(fabsf(ar)<1e-9f)continue;
   V e1=b.p-a.p,e2=c.p-a.p;float du1=b.u-a.u,dv1=b.v-a.v,du2=c.u-a.u,dv2=c.v-a.v,det=du1*dv2-du2*dv1;if(fabsf(det)<1e-14f)det=1e-14f;V T=norm((e1*dv2-e2*dv1)*(1/det)),Bt=norm((e2*du1-e1*du2)*(1/det));
   int X0=std::max(0,(int)floorf(std::min(x0,std::min(x1,x2))-1)),X1=std::min(N-1,(int)ceilf(std::max(x0,std::max(x1,x2))+1)),Y0=std::max(0,(int)floorf(std::min(y0,std::min(y1,y2))-1)),Y1=std::min(N-1,(int)ceilf(std::max(y0,std::max(y1,y2))+1));
   float A0=VA[ix[t*3]*4],A1=VA[ix[t*3+1]*4],A2=VA[ix[t*3+2]*4];
   for(int y=Y0;y<=Y1;y++){if(((y>>4)&1)!=part)continue;for(int x=X0;x<=X1;x++){float px=x+.5f,py=y+.5f;float w1=((px-x0)*(y2-y0)-(x2-x0)*(py-y0))/ar,w2=((x1-x0)*(py-y0)-(px-x0)*(y1-y0))/ar,w0=1-w1-w2;float mn=std::min(w0,std::min(w1,w2));size_t o=((size_t)y*N+x)*7;bool in=mn>=-1e-4f;if(!in&&(mn<-.35f||B[o+6]))continue;if(!in){float ex=std::max(0.f,-mn)*fabsf(ar)/std::max(1e-6f,std::max(hypotf(x1-x0,y1-y0),std::max(hypotf(x2-x1,y2-y1),hypotf(x2-x0,y2-y0))));if(ex>.75f)continue;}if(in&&B[o+6]==2)continue;
     w0=cl(w0);w1=cl(w1);w2=cl(w2);float s=1/(w0+w1+w2);w0*=s;w1*=s;w2*=s;V p=a.p*w0+b.p*w1+c.p*w2,n0=norm(a.n*w0+b.n*w1+c.n*w2);DET=true;V q=p;for(int k=0;k<3;k++){float d=D(q);if(fabsf(d)<.0004f)break;V g=grad(q,.0025f);float l=len(g)/.005f;if(l<.2f)break;q=q-norm(g)*cl(d/l,-.02f,.02f);}
     V n=norm(grad(q,.0011f)*.65f+grad(q,.0028f)*(.35f/2.5f));if(len(q-p)>.035f||dot(n,n0)<.12f){q=p;n=n0;}
     float cav=cl(occ(q,n,{.009f})*1.12f),ao=(A0*w0+A1*w1+A2*w2)*mix(.55f,1,cav);FULL=true;M m=K->f(q);FULL=false;DET=false;ao=mix(ao,m.iv*mix(.80f,1,cav),m.io);bool gl=m.a>.985f;if(gl)ao=1;float Ar[3]={mix(.17f,1,ao),mix(.13f,1,ao),mix(.17f,1,ao)};if(m.sk>.01f){Ar[0]=mix(Ar[0],mix(.34f,1,ao),m.sk);}
     B[o]=255*cl(srgb(lin(cl(m.c.x))*Ar[0]))+.5f;B[o+1]=255*cl(srgb(lin(cl(m.c.y))*Ar[1]))+.5f;B[o+2]=255*cl(srgb(lin(cl(m.c.z))*Ar[2]))+.5f;
     V tt=norm(T-n0*dot(T,n0)),bb=norm(Bt-n0*dot(Bt,n0));B[o+3]=127.5f+127.f*cl(dot(n,tt),-1,1)+.5f;B[o+4]=127.5f+127.f*cl(dot(n,bb),-1,1)+.5f;B[o+5]=gl?255:std::min(248.f,255*cl(m.a));B[o+6]=in?2:1;}}}
  _exit(0);}while(wait(0)>0);
 for(int it=0;it<10;it++){std::vector<unsigned char>S(B,B+SZ);for(int y=0;y<N;y++)for(int x=0;x<N;x++){size_t o=((size_t)y*N+x)*7;if(S[o+6])continue;int s[6]={0},k=0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){int X=x+i,Y=y+j;if(X<0||Y<0||X>=N||Y>=N)continue;size_t r=((size_t)Y*N+X)*7;if(!S[r+6])continue;for(int c=0;c<6;c++)s[c]+=S[r+c];k++;}if(k){for(int c=0;c<6;c++)B[o+c]=s[c]/k;B[o+6]=1;}}}
 f=fopen((out+".tex").c_str(),"wb");fwrite(B,1,SZ,f);fclose(f);f=fopen((out+".vm").c_str(),"wb");fwrite(VA,4,nv*4,f);fclose(f);return 0;}
