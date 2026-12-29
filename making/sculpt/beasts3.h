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
#include "beasts4.h" // the desert
#include "beasts5.h" // the beach
#include "beasts6.h" // the dinosaurs
#include "beasts7.h" // more for the farm and the other places (Step M)
#include "beasts8.h"
#include "beasts9.h" // savanna, jungle, ice
#include "beasts10.h" // the air
#include "beasts11.h" // the sea
#include "beasts12.h" // the cat
#include "beasts13.h" // the guide bird of the big jungle
static void NEW(std::vector<Creature>&L){DESERT(L);BEACH(L);DINOS(L);MOREFARM(L);MORESAV(L);MOREJUN(L);MOREICE(L);MOREDES(L);MOREBEA(L);MOREDIN(L);MOREAIR(L);WILD(L);MORESEA(L);MORECAT(L);
 // name, function, box low corner, box high corner (keep it tight: it sets the build time), BN(body,neck,head,f1,f2,b1,b2,tail,tip,jaw,ear)
 L.push_back({"swift",swift,{-1.54f,.64f,-1.08f},{1.54f,1.42f,.90f},BN({0,1.0f,0},{0,1.06f,.30f},{0,1.12f,.42f},{.14f,1.08f,0},{.72f,1.17f,-.06f},{.08f,.82f,.02f},{.08f,.74f,-.06f},{0,1.02f,-.46f},{0,1.04f,-.8f},{0,1.09f,.64f},{.12f,1.2f,.44f})});
}
