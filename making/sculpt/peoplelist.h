// joints of a grown-up and of a child, sizes, and the list of everything that is sculpted here
struct Big{V at;float s;};static Big HB[3]={{{0,1.612f,.014f},.735f},{{0,1.012f,.010f},.680f},{{0,.612f,.008f},.620f}};
static std::vector<Bone> JOINTS(int k){auto R=[](V a){return V{-a.x,a.y,a.z};};const Jo&j=k==0?GROWN:k==1?SMALL:TINY;Big&b=HB[k];auto A=[&](V a){return b.at+a*b.s;};V hd=A({0,.095f,-.030f}),jaw=A({0,.165f,-.020f}),brow=A({0,.318f-.012f*k,.17f}),lip=A({k?k>1?.047f:.056f:.063f,k?.104f:.110f,.165f});
 V f=norm(j.wr-j.el);float h=j.hand/.094f;std::vector<Bone>B={{"root",-1,{0,0,0}},{"hips",0,j.hip},{"neck",12,j.nk},{"head",2,hd},{"armL",12,j.sh},{"armR",12,R(j.sh)},{"foreL",4,j.el},{"foreR",5,R(j.el)},{"legL",1,j.th},{"legR",1,R(j.th)},{"shinL",8,j.kn},{"shinR",9,R(j.kn)},{"chest",1,j.ch},{"brow",3,brow},{"jaw",3,jaw},{"skirt",1,{0,j.hip.y-.2f*j.leg,0}},{"handL",6,j.wr},{"handR",7,R(j.wr)},{"footL",10,j.an},{"footR",11,R(j.an)}};
 auto two=[&](const char*l,const char*r,int p,V a){B.push_back({l,p,a});B.push_back({r,p+1,R(a)});};two("fingL","fingR",16,j.wr+f*.088f*h);two("thumbL","thumbR",16,j.wr+f*.035f*h+V{0,0,.036f*h});two("tipL","tipR",20,j.wr+f*.128f*h);B.push_back({"lipL",3,lip});B.push_back({"lipR",3,R(lip)});return B;}
// a head from its own space: k says whose joints it gets
template<M(*F)(V),int K> static M headOf(V p){Big&b=HB[K];M m=F((p-b.at)*(1/b.s));m.d*=b.s;return m;}
static void MOUTHBACK(int k){Big&b=HB[k];if(MOUTHR<=0)return;MOUTHAT=MOUTHAT*b.s+b.at;V i=MOUTHIN*b.s+b.at;MOUTHIN=i;MOUTHR*=b.s;MOUTHC*=b.s*.75f;FREACH=FREACH*b.s;}
static std::vector<Creature> PEOPLE(){std::vector<Creature>L;
 #define HEAD(n,k) L.push_back({#n,headOf<n,k>,HB[k].at+V{-.36f,-.24f,-.33f}*HB[k].s,HB[k].at+V{.36f,.66f,.33f}*HB[k].s,JOINTS(k)});
 #define BODY(n,k) L.push_back({#n,n,k==0?V{-.72f,-.03f,-.28f}:k==1?V{-.46f,-.03f,-.24f}:V{-.34f,-.03f,-.20f},k==0?V{.72f,1.60f,.32f}:k==1?V{.46f,1.02f,.26f}:V{.34f,.62f,.20f},JOINTS(k)});
 HEAD(h_man,0) HEAD(h_man2,0) HEAD(h_woman,0) HEAD(h_woman2,0) HEAD(h_scarf,0) HEAD(h_gpa,0) HEAD(h_gma,0) HEAD(h_boy,1) HEAD(h_girl,1) HEAD(h_baby,2)
 BODY(b_man,0) BODY(b_woman,0) BODY(b_gpa,0) BODY(b_gma,0) BODY(b_boy,1) BODY(b_girl,1) BODY(b_baby,2)
 BODY(b_shop,0) BODY(b_teach,0) BODY(b_doctor,0) BODY(b_nurse,0) BODY(b_fire,0) BODY(b_driver,0)
 return L;}
// where the eyes are (the same numbers are in island/people.js)
struct Eye2{V at;float r;};static Eye2 EYEP[3]={{HB[0].at+V{.083f,.238f,.128f}*HB[0].s,.0500f*HB[0].s},{HB[1].at+V{.088f,.214f,.128f}*HB[1].s,.0580f*HB[1].s},{HB[2].at+V{.090f,.200f,.128f}*HB[2].s,.0600f*HB[2].s}};
