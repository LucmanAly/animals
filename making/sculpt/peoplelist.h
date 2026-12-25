// joints of a grown-up and of a child, sizes, and the list of everything that is sculpted here
struct Big{V at;float s;};static Big HB[3]={{{0,1.612f,.014f},.735f},{{0,1.612f,.014f},.735f},{{0,1.660f,.010f},.68f}};
static std::vector<Bone> JOINTS(int k){auto R=[](V a){return V{-a.x,a.y,a.z};};
 V hip{0,1.00f,0},ch{0,1.20f,-.01f},nk{0,1.575f,-.03f},hd,sh{.190f,1.475f,-.020f},el{.366f,1.262f,-.030f},wr{.520f,1.066f,.022f},th{.088f,.985f,0},kn{.100f,.545f,.008f},an{.108f,.105f,-.020f},jaw,brow,lip;{Big&b=HB[k];auto A=[&](V a){return b.at+a*b.s;};hd=A({0,.095f,-.030f});jaw=A({0,.165f,-.020f});brow=A({0,.318f,.17f});lip=A({.063f,.110f,.165f});}
 V f=norm(wr-el);std::vector<Bone>B={{"root",-1,{0,0,0}},{"hips",0,hip},{"neck",12,nk},{"head",2,hd},{"armL",12,sh},{"armR",12,R(sh)},{"foreL",4,el},{"foreR",5,R(el)},{"legL",1,th},{"legR",1,R(th)},{"shinL",8,kn},{"shinR",9,R(kn)},{"chest",1,ch},{"brow",3,brow},{"jaw",3,jaw},{"skirt",1,{0,.80f,0}},{"handL",6,wr},{"handR",7,R(wr)},{"footL",10,an},{"footR",11,R(an)}};
 auto two=[&](const char*l,const char*r,int p,V a){B.push_back({l,p,a});B.push_back({r,p+1,R(a)});};two("fingL","fingR",16,wr+f*.088f);two("thumbL","thumbR",16,wr+f*.035f+V{0,0,.036f});two("tipL","tipR",20,wr+f*.128f);B.push_back({"lipL",3,lip});B.push_back({"lipR",3,R(lip)});return B;}
// a head from its own space: k says whose joints it gets
template<M(*F)(V),int K> static M headOf(V p){Big&b=HB[K];M m=F((p-b.at)*(1/b.s));m.d*=b.s;return m;}
static void MOUTHBACK(int k){Big&b=HB[k];if(MOUTHR<=0)return;MOUTHAT=MOUTHAT*b.s+b.at;V i=MOUTHIN*b.s+b.at;MOUTHIN=i;MOUTHR*=b.s;MOUTHC*=b.s*.75f;FREACH=FREACH*b.s;}
static std::vector<Creature> PEOPLE(){std::vector<Creature>L;
 #define HEAD(n,k) L.push_back({#n,headOf<n,k>,HB[k].at+V{-.26f,-.24f,-.29f}*HB[k].s,HB[k].at+V{.26f,.60f,.29f}*HB[k].s,JOINTS(k)});
 #define BODY(n,k) L.push_back({#n,n,{-.72f,-.03f,-.26f},{.72f,1.60f,.30f},JOINTS(k)});
 HEAD(h_man,0) BODY(b_man,0)
 return L;}
// where the eyes are (the same numbers are in island/people.js)
struct Eye2{V at;float r;};static Eye2 EYEP[3]={{HB[0].at+V{.083f,.238f,.128f}*.735f,.0500f*.735f},{},{}};
