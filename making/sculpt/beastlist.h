// Studio pipeline: a smooth mesh from the sculpt, then colour, fine normals and roughness painted from the full-detail sculpt.
#define NB 20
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
 L.push_back({"cow",cow,{-.62f,-.03f,-1.16f},{.62f,2.02f,1.76f},BN({0,1.1f,0},{0,1.26f,.52f},{0,1.58f,1.02f},{.185f,1.02f,.50f},{.205f,.52f,.50f},{.2f,1.14f,-.60f},{.222f,.56f,-.745f},{0,1.46f,-.90f},{.01f,1.04f,-1.0f},{0,1.262f,1.28f},{.175f,1.69f,1.045f})});
 L.push_back({"horse",horse_,{-.50f,-.03f,-1.30f},{.50f,2.66f,1.72f},BN({0,1.2f,0},{0,1.36f,.40f},{0,2.10f,.98f},{.165f,1.06f,.44f},{.176f,.60f,.455f},{.18f,1.14f,-.56f},{.196f,.60f,-.735f},{0,1.46f,-.84f},{.01f,1.10f,-1.09f},{0,1.80f,1.32f},{.092f,2.30f,1.02f})});
 L.push_back({"zebra",zebra,{-.50f,-.03f,-1.20f},{.50f,2.52f,1.68f},BN({0,1.2f,0},{0,1.36f,.40f},{0,1.94f,.94f},{.165f,1.06f,.44f},{.176f,.60f,.455f},{.18f,1.14f,-.56f},{.196f,.60f,-.735f},{0,1.46f,-.84f},{.01f,1.12f,-1.0f},{0,1.64f,1.28f},{.092f,2.14f,.98f})});
 L.push_back({"sheep",sheep,{-.60f,-.03f,-1.02f},{.60f,1.88f,1.38f},BN({0,1.0f,0},{0,1.22f,.50f},{0,1.50f,.80f},{.185f,.90f,.36f},{.192f,.48f,.365f},{.2f,.94f,-.46f},{.205f,.50f,-.58f},{0,1.12f,-.74f},{0,.98f,-.84f},{0,1.262f,1.06f},{.135f,1.565f,.88f})});
 L.push_back({"goat",goat,{-.44f,-.03f,-.96f},{.44f,2.18f,1.36f},BN({0,1.0f,0},{0,1.18f,.40f},{0,1.58f,.74f},{.15f,.95f,.34f},{.158f,.50f,.345f},{.15f,1.02f,-.44f},{.166f,.53f,-.58f},{0,1.26f,-.66f},{0,1.38f,-.74f},{0,1.392f,1.02f},{.118f,1.70f,.785f})});
 L.push_back({"hen",hen,{-.62f,-.03f,-1.02f},{.62f,1.92f,.76f},BN({0,.80f,0},{0,1.02f,.26f},{0,1.46f,.40f},{0,.8f,0},{0,.8f,0},{.115f,.70f,0},{.12f,.47f,.015f},{0,1.14f,-.46f},{0,1.3f,-.6f},{0,1.48f,.50f},{.28f,1.06f,.16f},{0,0,0},{0,0,0},{0,0,0},1,2,18)});L.back().bones[16].parent=1;L.back().bones[17].parent=1;
 L.push_back({"chick",chick,{-.50f,-.03f,-.60f},{.50f,1.34f,.58f},BN({0,.45f,0},{0,.75f,.10f},{0,.80f,.13f},{0,.5f,0},{0,.5f,0},{.12f,.26f,0},{.12f,.1f,0},{0,.62f,-.34f},{0,.62f,-.4f},{0,.93f,.36f},{.29f,.66f,.05f})});L.back().bones[16].parent=1;L.back().bones[17].parent=1;
 for(int k=0;k<2;k++)L.push_back({k?"lioness":"lion",k?lioness:lion,{-.58f,-.03f,-1.58f},{.58f,2.02f,1.44f},BN({0,1.0f,0},{0,1.12f,.46f},{0,1.40f,.84f},{.165f,.95f,.42f},{.172f,.46f,.415f},{.16f,1.0f,-.60f},{.184f,.42f,-.76f},{0,1.10f,-.80f},{.02f,.74f,-1.14f},{0,1.262f,.98f},{.18f,1.63f,.88f})});
 L.push_back({"elephant",elephant,{-1.02f,-.03f,-1.16f},{1.02f,2.26f,1.78f},BN({0,1.25f,0},{0,1.45f,.44f},{0,1.62f,.66f},{.27f,1.10f,.38f},{.29f,.58f,.40f},{.28f,1.10f,-.62f},{.30f,.56f,-.70f},{0,1.52f,-.90f},{.01f,1.04f,-1.02f},{0,1.40f,.84f},{.29f,1.72f,.62f},{0,.61f,1.385f},{0,1.54f,1.12f},{0,1.03f,1.42f},19,3,18)});
 L.push_back({"giraffe",giraffe,{-.42f,-.03f,-.92f},{.42f,3.32f,1.40f},BN({0,1.4f,0},{0,1.66f,.24f},{0,2.88f,.76f},{.15f,1.34f,.26f},{.158f,.74f,.27f},{.15f,1.34f,-.44f},{.166f,.70f,-.545f},{0,1.56f,-.62f},{.01f,1.18f,-.74f},{0,2.712f,1.08f},{.108f,3.01f,.80f},{0,0,0},{0,2.27f,.555f},{0,0,0},1,2,18,18)});
 L.push_back({"hippo",hippo,{-.66f,-.03f,-1.20f},{.66f,1.58f,1.74f},BN({0,.88f,0},{0,1.0f,.48f},{0,1.06f,.74f},{.27f,.72f,.36f},{.29f,.38f,.37f},{.28f,.72f,-.64f},{.295f,.38f,-.70f},{0,1.06f,-.98f},{0,.86f,-1.06f},{0,.905f,.86f},{.19f,1.335f,.78f})});
 auto twin=[&](const char*a,const char*n,M(*f)(V)){for(size_t i=0;i<L.size();i++)if(!strcmp(L[i].name,a)){Creature k=L[i];k.name=n;k.f=f;L.push_back(k);break;}};twin("cow","calf",calf);twin("goat","kid",kid);twin("elephant","ecalf",ecalf);MORE(L);NEW(L);
 return L;}
#include "beasts2.h"
#include "beasts3.h"
