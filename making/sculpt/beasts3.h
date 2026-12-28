// NEW ANIMALS GO HERE. Write a function per animal, then add it in NEW() at the bottom.
// Units: about 2 = a big animal's height. +z is forward, +y up, feet at y=0, left side is +x. BSYM makes q = p mirrored to +x; SIDE and LR(bone) pick the left or right bone.
// m.add(distance, colour, roughness, bone, blend to the other bones[, blend shape, skin]). Shapes: sph ell cap bez box cyl tor; join with smin, cut with smax(a,-b). Noise: vn fbm fur shag. Colour work only runs when FULL.
// Bones by BN(): 0 root 1 body 2 neck 3 head 4/5 f1L/R 6/7 f2L/R 8/9 b1L/R 10/11 b2L/R 12 tail 13 tip 14 jaw 15 spare 16/17 earL/R 18 x1 19 x2.
// Worked example: a small bird with open wings. f1 = shoulder, f2 = outer wing. It flaps by turning f1 and f2 around z (see "swift" in template/fly.txt).
static M swift(V p){BSYM V bl=hex(0x3f7fd0),dk=hex(0x23406e),wh=hex(0xfff6e4),or_=hex(0xf2a03c);
 float b=ell(p,{0,1.0f,-.05f},{.26f,.25f,.52f});m.add(b+.004f*fur(p,22,.4f),FULL?mix(wh,bl,ss(.92f,1.04f,p.y+.05f*vn(p*6))):bl,.8f,1,.10f);
 m.add(ell(p,{0,1.14f,.48f},{.225f,.215f,.225f}),FULL?mix(wh,bl,ss(1.02f,1.13f,p.y)):bl,.8f,3,.10f);
 m.add(cap(p,{0,1.115f,.66f},{0,1.10f,.84f},.052f,.010f),or_,.4f,3,.01f);m.add(cap(p,{0,1.085f,.65f},{0,1.080f,.78f},.036f,.010f),or_,.4f,14,.01f);
 {float x=q.x,t=cl((x-.12f)/1.35f);float c=.02f-.30f*t*t,w=mix(.27f,.05f,t*t);V o{0,p.y-(1.08f+.10f*sinf(t*2.6f)),p.z-c};float d=std::max(std::max(fabsf(o.z)-w,fabsf(o.y)-(.040f-.024f*t)),std::max(x-1.47f,.10f-x))*.75f;float fe=fr(x*7.5f);d+=.010f*ss(.35f,.5f,fabsf(fe-.5f))*(o.z<-.02f);m.add(d,FULL?mix(bl,dk,ss(.0f,-.12f,o.z)):bl,.75f,LR(x<.72f?4:6),.10f);}
 for(int s:{-1,1})m.add(cap(p,{.03f*s,1.02f,-.48f},{.17f*s,1.05f,-1.02f},.050f,.016f),dk,.75f,12,.06f);
 m.add(cap(q,{.08f,.80f,.02f},{.08f,.70f,-.10f},.022f,.018f),or_,.6f,LR(8),.02f);return m;}
// Air. Flight meshes are centred at y=1 and face +z.
static M eagle(V p){BSYM
 V white=hex(0xfff9e9),brown=hex(0x633b28),ink=hex(0x362636),gold=hex(0xffb413);
 float n=FULL?fur(p,30,.6f):0;
 m.add(ell(p,{0,1,-.04f},{.354f,.337f,.683f}),mix(brown,ink,ss(.86f,1.35f,p.y+n*.04f)),.84f,1,.11f);
 m.add(ell(p,{0,1.12f,.435f},{.307f,.30f,.33f}),white,.86f,2,.13f);
 m.add(ell(p,{0,1.206f,.675f},{.31f,.297f,.33f}),white,.76f,3,.12f);
 m.add(ell(p,{0,1.173f,.997f},{.154f,.119f,.222f}),gold,.45f,3,.034f);
 m.add(cap(p,{0,1.17f,1.137f},{0,1.032f,1.215f},.079f,.025f),gold,.44f,3,.04f);
 m.add(ell(p,{0,1.066f,.998f},{.124f,.053f,.146f}),hex(0xe78912),.58f,14,.014f);
 float x=q.x;
 V w{x,p.y-.108f*sinf(x*1.93f),p.z+.17f*x*x};
 m.add(ell(w,{.83f,1.042f,0},{.91f,.108f,.393f}),mix(brown,ink,ss(.72f,1.6f,x)),.82f,LR(x<.96f?4:6),.068f);
 for(int i=0;i<10;i++){
  float u=i*.111f;
  V a{.33f+u,1.11f,-.09f-.24f*u},b{.45f+u*1.43f,1.04f,-.61f-.25f*u};
  m.add(cap(q,a,b,.123f,.071f),mix(ink,brown,.1f+.15f*(i%3)),.85f,LR(i<5?4:6),.03f);
 }
 for(int i=0;i<5;i++){
  m.add(cap(q,{1.18f,1.09f,-.06f-.08f*i},{2.11f-i*.044f,1.08f,-.34f-i*.143f},.122f,.046f),ink,.82f,LR(6),.03f);
 }
 m.add(ell(p,{0,.98f,-.79f},{.295f,.079f,.42f}),white,.81f,12,.04f);
 m.add(cap(q,{.132f,.78f,0},{.149f,.678f,-.23f},.074f,.051f),gold,.6f,LR(8),.04f);
 return m;
}
static M roundBird(V p,bool owl){BSYM
 V cream=hex(0xffebc1),base=owl?hex(0xb16a36):hex(0x959399),dk=owl?hex(0x703923):hex(0x54516a);
 float n=FULL?fur(p,26,.62f):0;
 float spot=ss(.7f,.88f,cosf(32*q.x)*cosf(30*p.y+cosf(17*p.x)));
 V bib=mix(owl?cream:hex(0xdfdedd),base,.6f*spot);
 m.add(ell(p,{0,.91f,0},{.46f,.553f,.39f})+.007f*n,mix(base,bib,ss(.18f,.32f,p.z)),.9f,1,.09f);
 m.add(ell(q,{.409f,.914f,-.022f},{.16f,.37f,.29f}),mix(dk,base,ss(-.4f,.9f,n+p.y-.72f)),.86f,LR(4),.052f);
 m.add(ell(p,{0,1.39f,.07f},{.563f,.458f,.454f})+.006f*n,base,.87f,3,.094f);
 if(owl){
  m.add(cap(q,{.32f,1.63f,.08f},{.49f,1.88f,.064f},.144f,.023f),dk,.84f,3,.055f);
  m.add(ell(q,{.215f,1.36f,.387f},{.27f,.283f,.144f}),cream,.87f,3,.039f);
  m.add(ell(q,{.218f,1.388f,.49f},{.188f,.198f,.08f}),dk,.75f,3,.026f);
 }
 m.add(cap(p,{0,1.27f,.49f},{0,1.2f,.702f},.098f,.035f),owl?hex(0xf2ac2e):dk,.5f,3,.035f);
 m.add(ell(p,{0,1.194f,.548f},{.085f,.049f,.109f}),hex(0xc4792a),.63f,14,.022f);
 for(int i=-1;i<2;i++)m.add(cap(q,{.185f,.42f,.045f},{.185f+i*.088f,.368f,.272f},.063f,.044f),hex(0xf4a225),.48f,LR(8),.014f);
 return m;
}
static M owl(V p){return roundBird(p,true);}
static M eaglet(V p){return roundBird(p,false);}
static M airBat(V p){BSYM
 V dk=hex(0x45334f),furCol=hex(0xa77156),pink=hex(0xe99086);
 m.add(ell(p,{0,1,-.078f},{.26f,.28f,.485f}),mix(furCol,dk,ss(.8f,1.34f,p.y)),.89f,1,.089f);
 m.add(ell(p,{0,1.124f,.375f},{.367f,.307f,.287f}),mix(furCol,dk,ss(1.09f,1.4f,p.y)),.82f,3,.075f);
 m.add(ell(p,{0,1.044f,.592f},{.178f,.125f,.119f}),hex(0xe9b48a),.82f,3,.033f);
 m.add(ell(p,{0,1.084f,.69f},{.087f,.057f,.047f}),dk,.41f,3,.011f);
 m.add(ell(p,{0,.967f,.609f},{.092f,.047f,.07f}),pink,.71f,14,.012f);
 V e{q.x-.31f*(p.y-1.28f),p.y,p.z};
 m.add(ell(e,{.238f,1.415f,.329f},{.147f,.275f,.095f}),dk,.77f,LR(16),.05f);
 m.add(ell(e,{.238f,1.437f,.382f},{.101f,.194f,.05f}),pink,.73f,LR(16),.02f);
 float u=cl((q.x-.13f)/1.36f),v=p.y-1.04f-.126f*sinf(u*3.14f);
 float top=.138f+.18f*sinf(u*4.2f)-.18f*u, bottom=-.435f+.162f*sinf(3.14159f*fr(u*4));
 float d=std::max(std::max(fabsf(v)-.034f,std::max(p.z-top,bottom-p.z)),std::max(.11f-q.x,q.x-1.488f));
 m.add(.65f*d,mix(hex(0x704477),dk,ss(-.32f,.15f,p.z)),.75f,LR(u<.5f?4:6),.04f);
 for(int i=1;i<=4;i++)m.add(cap(q,{.79f,1.17f,.192f},{.13f+.34f*i,1.04f+.126f*sinf(i*.7854f),-.435f},.046f,.019f),dk,.68f,LR(i<2?4:6),.019f);
 m.add(cap(q,{.103f,.98f,-.4f},{.162f,1.02f,-.73f},.065f,.036f),dk,.76f,LR(8),.039f);
 return m;
}
// Two pairs of lobes, dark scalloped margins and pale spots on a blue morpho.
static M butterfly(V p){BSYM
 V dk=hex(0x211d49),blue=hex(0x2488f3);
 m.add(ell(p,{0,1,0},{.102f,.109f,.492f}),dk,.54f,1,.054f);
 m.add(sph(p,{0,1.056f,.387f},.165f),hex(0x3b2b60),.6f,3,.046f);
 m.add(cap(q,{.06f,1.14f,.43f},{.21f,1.438f,.619f},.019f,.012f),dk,.51f,3,.014f);
 m.add(sph(q,{.21f,1.438f,.619f},.031f),dk,.45f,3,.014f);
 float x=q.x,z=p.z;
 float a=hypotf((x-.69f)/.655f,(z-.54f*x+.138f)/.407f);
 float b=hypotf((x-.49f)/.44f,(z+.308f)/.4f);
 float r=std::min(a,b)+.028f*sinf(28*x+z*16);
 float d=std::max((r-1)*.265f,fabsf(p.y-1.024f-.18f*x)-.032f);
 V c=dk;
 if(FULL){
  float angle=atan2f(z,x-.04f);
  c=mix(blue,hex(0x50f8fa),ss(.18f,1.25f,x-.28f*z));
  c=mix(c,dk,.69f*ss(.95f,1,cosf(29*angle+.47f*x))+.25f*ss(.4f,.89f,r));
  if(r>.78f)c=dk;
  if(r>.79f && r<.93f && cosf(37*angle)>.81f)c=hex(0xfff5d4);
 }
 m.add(d*.82f,c,.48f,LR(4),.024f);
 return m;
}
static M bee(V p){BSYM
 V dk=hex(0x46263a),honey=hex(0xffbd21);
 float n=FULL?fur(p,34,.7f):0;
 m.add(ell(p,{0,1,-.26f},{.321f,.311f,.492f})+.004f*n,mix(honey,dk,ss(.03f,.23f,sinf(22*p.z+.8f*p.y))),.78f,1,.041f);
 m.add(sph(p,{0,1.027f,.15f},.298f)+.009f*n,honey,.91f,1,.073f);
 m.add(ell(p,{0,1.055f,.475f},{.328f,.308f,.264f}),hex(0xffb127),.8f,3,.048f);
 m.add(ell(p,{0,.982f,.714f},{.083f,.037f,.036f}),dk,.54f,14,.012f);
 m.add(cap(q,{.086f,1.28f,.49f},{.21f,1.559f,.592f},.024f,.017f),dk,.69f,3,.014f);
 m.add(sph(q,{.21f,1.559f,.592f},.045f),dk,.52f,3,.014f);
 V w{q.x,p.y-.38f*q.x,p.z+.28f*q.x};
 m.add(ell(w,{.555f,1.075f,.146f},{.497f,.041f,.196f}),hex(0xd4f5ff),.31f,LR(4),.03f);
 m.add(ell(w,{.433f,1.069f,-.078f},{.372f,.035f,.151f}),hex(0x9eddef),.33f,LR(4),.024f);
 for(int i=-1;i<=1;i++){
  V a{.173f,.75f,.045f+.185f*i};
  m.add(cap(q,{.113f,.9f,.04f+.17f*i},a,.038f,.032f),dk,.65f,LR(8),.022f);
  m.add(cap(q,a,{.227f,.613f,.003f+.245f*i},.034f,.028f),dk,.63f,LR(8),.025f);
 }
 return m;
}
static M grub(V p,bool green){BSYM
 V c=green?hex(0x94cd33):hex(0xffe3a5);
 for(int i=0;i<6;i++){
  float y=.98f+(i<2?.12f-.067f*i:.0f),z=.312f-i*.183f;
  V shade=mix(c,green?hex(0x40983a):hex(0xffb865),i%2?.25f:.06f);
  m.add(sph(p,{0,y,z},.246f-.012f*i),shade,.74f,i<3?1:12,.046f);
  if(green){
   m.add(sph(q,{.128f,y-.18f,z},.054f),hex(0xff9835),.51f,1,.013f);
   m.add(sph(q,{.188f-.011f*i,y+.103f,z},.043f),hex(0xffda48),.6f,1,.012f);
  }
 }
 m.add(sph(p,{0,1.196f,.503f},.288f),c,.77f,3,.044f);
 if(green){
  m.add(cap(q,{.101f,1.36f,.55f},{.15f,1.566f,.589f},.027f,.018f),hex(0x498b43),.69f,3,.018f);
  m.add(sph(q,{.15f,1.566f,.589f},.044f),hex(0xff9924),.58f,3,.012f);
 }
 return m;
}
static M caterpillar(V p){return grub(p,true);}
static M larva(V p){return grub(p,false);}
#include "beasts4.h" // the desert
#include "beasts5.h" // the beach
#include "beasts6.h" // the dinosaurs
#include "beasts7.h" // more for the farm and the other places (Step M)
#include "beasts8.h"
#include "beasts9.h" // savanna, jungle, ice
static void NEW(std::vector<Creature>&L){DESERT(L);BEACH(L);DINOS(L);MOREFARM(L);MORESAV(L);MOREJUN(L);MOREICE(L);MOREDES(L);MOREBEA(L);MOREDIN(L);
 // name, function, box low corner, box high corner (keep it tight: it sets the build time), BN(body,neck,head,f1,f2,b1,b2,tail,tip,jaw,ear)
 L.push_back({"swift",swift,{-1.54f,.64f,-1.08f},{1.54f,1.42f,.90f},BN({0,1.0f,0},{0,1.06f,.30f},{0,1.12f,.42f},{.14f,1.08f,0},{.72f,1.17f,-.06f},{.08f,.82f,.02f},{.08f,.74f,-.06f},{0,1.02f,-.46f},{0,1.04f,-.8f},{0,1.09f,.64f},{.12f,1.2f,.44f})});
 L.push_back({"eagle",eagle,{-2.22f,0.52f,-1.32f},{2.22f,1.62f,1.32f},BN({0,1,0},{0,1.09f,.21f},{0.0f,1.2f,0.54f},{0.22f,1.09f,0.0f},{0.96f,1.14f,-0.13f},{.13f,.7f,0},{.13f,.5f,0},{0,1,-.4f},{0,1,-.63f},{0.0f,1.1f,0.99f},{.22f,1.29f,.35f})});
 L.push_back({"eaglet",eaglet,{-0.68f,0.23f,-0.54f},{0.68f,1.99f,0.81f},BN({0,1,0},{0,1.09f,.21f},{0.0f,1.24f,0.08f},{0.36f,1.13f,0.0f},{0.49f,1.0f,0.0f},{.13f,.7f,0},{.13f,.5f,0},{0,1,-.4f},{0,1,-.63f},{0.0f,1.22f,0.55f},{.22f,1.29f,.35f})});
 L.push_back({"owl",owl,{-0.68f,0.23f,-0.54f},{0.68f,1.99f,0.81f},BN({0,1,0},{0,1.09f,.21f},{0.0f,1.24f,0.08f},{0.36f,1.13f,0.0f},{0.49f,1.0f,0.0f},{.13f,.7f,0},{.13f,.5f,0},{0,1,-.4f},{0,1,-.63f},{0.0f,1.22f,0.55f},{.22f,1.29f,.35f})});
 L.push_back({"bat",airBat,{-1.58f,0.61f,-0.84f},{1.58f,1.79f,0.84f},BN({0,1,0},{0,1.09f,.21f},{0.0f,1.13f,0.32f},{0.16f,1.04f,0.0f},{0.79f,1.17f,0.15f},{.13f,.7f,0},{.13f,.5f,0},{0,1,-.4f},{0,1,-.63f},{0.0f,0.99f,0.61f},{.22f,1.29f,.35f})});
 L.push_back({"butterfly",butterfly,{-1.47f,0.81f,-0.84f},{1.47f,1.56f,1.12f},BN({0,1,0},{0,1.09f,.21f},{0.0f,1.056f,0.37f},{0.07f,1.03f,0.0f},{0.66f,1.17f,0.0f},{.13f,.7f,0},{.13f,.5f,0},{0,1,-.4f},{0,1,-.63f},{0.0f,1.0f,0.51f},{.22f,1.29f,.35f})});
 L.push_back({"bee",bee,{-1.12f,0.5f,-0.86f},{1.12f,1.69f,0.84f},BN({0,1,0},{0,1.09f,.21f},{0.0f,1.05f,0.42f},{0.15f,1.11f,0.1f},{0.62f,1.25f,0.0f},{.13f,.7f,0},{.13f,.5f,0},{0,1,-.4f},{0,1,-.63f},{0.0f,0.982f,0.708f},{.22f,1.29f,.35f})});
 L.push_back({"caterpillar",caterpillar,{-0.37f,0.61f,-0.88f},{0.37f,1.69f,0.87f},BN({0,1,0},{0,1.09f,.21f},{0.0f,1.19f,0.5f},{0.14f,0.9f,0.0f},{0.16f,0.81f,0.0f},{.13f,.7f,0},{.13f,.5f,0},{0,1,-.4f},{0,1,-.63f},{0.0f,1.17f,0.74f},{.22f,1.29f,.35f})});
 L.push_back({"larva",larva,{-0.37f,0.61f,-0.88f},{0.37f,1.62f,0.87f},BN({0,1,0},{0,1.09f,.21f},{0.0f,1.19f,0.5f},{0.14f,0.9f,0.0f},{0.16f,0.81f,0.0f},{.13f,.7f,0},{.13f,.5f,0},{0,1,-.4f},{0,1,-.63f},{0.0f,1.17f,0.74f},{.22f,1.29f,.35f})});
}
