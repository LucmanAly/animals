// The people of the town. All have the same bones, so every movement works for everybody, and heads and bodies can be mixed:
// a head (h_...) brings hair, face and neck, a body (b_...) brings clothes, arms, hands, legs and shoes. Grown-ups share one set of joints, so do boy and girl.
// Heads are sculpted in a space of their own (0 = chin, .5 = top of the head), and then made small: see HEADS.
// bones: 0 root 1 hips 2 neck 3 head 4,5 upper arms 6,7 lower arms 8,9 upper legs 10,11 lower legs 12 chest 13 brows 14 jaw 15 skirt 16,17 hands 18,19 feet 20,21 fingers 22,23 thumbs 24,25 finger tips 26,27 corners of the mouth
// KS marks skin (gets the colour of the person), KT marks what gets a colour of its own: hair on a head, the main cloth on a body.
static V gz(V p,float e){return{0,e,0};}
struct Face{
 float w=.178f,         // half width of the skull
  jw=1,jy=0,            // how wide and how low the jaw is
  chin=1,cheek=1;       // sizes
 V eye{.083f,.238f,.128f};float er=.0500f,up=.47f,lo=.37f,tilt=.06f,lash=.0030f; // eye, how far the lids are open, how thick the lashes are
 float nl=.166f,nz=.218f,nr=.0245f,nw=1; // nose: height and front of its tip, size, width of the wings
 float mw=.062f,my=.098f,bow=4.2f,ul=.017f,ll=.022f; // mouth: half width, height, how much it smiles, lips
 float brow=.0082f,by=0,arch=1; // eyebrows
 float neck=.074f,ear=1,old=0;
 V skin{.957f,.784f,.655f},lip{.86f,.47f,.42f},blush{.95f,.56f,.47f},hair{.80f,.78f,.76f},browc{.62f,.60f,.58f};
};
// in the plane of the face: how far a spot is from a bent line, and how far along
static float bend2(float x,float y,V a,V b,V c,float*t){return bez({x,y,0},a,b,c,0,0,7,t);}
static M face(V p,const Face&F){SYM KS=KH=KT=0;KS=1;V sk=F.skin;
 // neck
 m.add(cap(p,{0,-.27f,-.060f},{0,.10f,-.045f},F.neck*1.06f,F.neck),sk,.52f,2,.03f);
 float h=ell(p,{0,.300f,-.022f},{F.w,.200f,.208f});
 h=smin(h,ell(p,{0,.195f,.045f},{F.w*.845f,.170f,.150f}),.07f);
 h=smin(h,cap(q,{.108f*F.jw,.165f,-.010f},{.052f*F.jw,.066f+F.jy,.090f},.052f,.046f),.07f);
 h=smin(h,ell(p,{0,.050f+F.jy,.112f},{.062f*F.chin*F.jw,.050f*F.chin,.068f*F.chin}),.06f);
 h=smin(h,ell(q,{.088f,.150f,.118f},{.056f*F.cheek,.048f*F.cheek,.060f*F.cheek}),.05f);
 // sockets, a soft brow
 V E=F.eye;h=smax(h,-ell(q,E+V{.002f,.006f,F.er*1.28f},{F.er*1.20f,F.er*.90f,F.er*.62f}),.045f);
 h=smin(h,bez(q,{.030f,.300f,.176f},{.085f,.330f,.172f},{.140f,.290f,.100f},.012f,.008f),.040f);
 // nose
 h=smin(h,cap(p,{0,.262f,.172f},{0,F.nl+.012f,F.nz-.024f},.013f,.018f*F.nw),.034f);h=smin(h,ell(p,{0,F.nl,F.nz-F.nr},{F.nr*1.05f*F.nw,F.nr*.92f,F.nr}),.018f);h=smin(h,ell(q,{.0235f*F.nw,F.nl-.008f,F.nz-F.nr-.018f},{.0135f*F.nw,.0125f,.0180f}),.012f);
 h=smax(h,-ell(q,{.0125f*F.nw,F.nl-.0215f,F.nz-F.nr-.006f},{.0062f*F.nw,.0070f,.0100f}),.006f);
 // the lines beside a smile, deeper in old faces
 {float t;float d=bend2(q.x,p.y,{.036f*F.nw,F.nl+.004f,0},{.066f,F.nl-.018f,0},{.080f,F.my+.004f,0},&t);h+=(.0010f+.0045f*F.old)*expf(-d*d/.00007f)*ss(1.f,.55f,t)*ss(.06f,.12f,p.z);}
 if(F.old>0&&(DET||FULL)){for(int i=0;i<3;i++){float y=p.y-.372f-.024f*i+.25f*q.x*q.x+.003f*sinf(p.x*30+i);h+=.0024f*F.old*expf(-y*y/.000012f)*ss(.12f,.05f,q.x)*ss(.05f,.1f,p.z);}V o=q-E;for(int i=0;i<3;i++){float a=(i-1)*.42f+.05f;V d{cosf(a),sinf(a),0};float s=o.x*d.x+o.y*d.y,n=o.x*d.y-o.y*d.x;h+=.0022f*F.old*expf(-n*n/.000010f)*ss(F.er*1.05f,F.er*1.3f,s)*ss(F.er*2.1f,F.er*1.6f,s);}}
 // lips: the face swells along the mouth
 float my=F.my+F.bow*p.x*p.x,ty=p.y-my,tx=cl(1-powf(q.x/(F.mw*1.02f),2.2f)),up=F.ul*powf(tx,.8f)*(1-.20f*expf(-q.x*q.x/.00005f)+.10f*expf(-(q.x-.014f)*(q.x-.014f)/.00008f)),lo=F.ll*powf(tx,.75f);float inl=0;
 if(p.z>.05f&&q.x<F.mw*1.1f){float k=ty>0?ty/std::max(up,.0015f):-ty/std::max(lo,.0015f);h-=(ty>0?.0055f:.0085f)*tx*(k<1?sqrtf(std::max(0.f,1-powf(fabsf(k-.32f)/.68f,2.f))):0)*ss(1.05f,.75f,k);inl=ss(1.06f,.86f,k)*ss(.0f,.10f,tx);}
 // room for the eyeball, ears
 h=smax(h,-sph(q,E,F.er+.0008f),.006f);
 {V e=ry(rz(q-V{F.w+.003f,.228f,-.030f},-.12f),-.42f)*(1/F.ear);float d=ell(e,{0,.006f,0},{.0135f,.050f,.031f});d=smin(d,ell(e,{-.002f,-.030f,.006f},{.0115f,.022f,.018f}),.012f);d=smax(d,-ell(e,{.0125f,.010f,.004f},{.0105f,.034f,.0190f}),.007f);d=smin(d,ell(e,{.004f,.004f,.0175f},{.0070f,.012f,.0065f}),.006f);h=smin(h,d*F.ear,.010f);}
 m.add(h+pores(p,.55f),sk,.50f,3,.030f,-1,.05f);
 if(FULL&&p.y>-.05f){float fr_=ss(.04f,.10f,p.z);
  m.paint(.32f*ss(.075f,.015f,len(q-V{.108f,.150f,.150f})),F.blush);m.paint(.18f*ss(.040f,.010f,len(p-V{0,F.nl,F.nz})),F.blush);m.paint(.30f*ss(.0f,.03f,q.x-F.w-.004f),F.blush);
  m.paint(.35f*ss(F.er*1.9f,F.er*1.2f,len(q-E))*fr_,mix(sk,F.blush,.35f)*1.02f);m.paint(.80f*inl*fr_,F.lip,.40f);{V o=q-V{.0125f*F.nw,F.nl-.0215f,F.nz-F.nr-.006f};m.paint(.75f*ss(.0125f,.0065f,len(V{o.x,o.y*.9f,o.z*.8f})),sk*.42f,.95f);}m.sk=mix(m.sk,.70f,inl*fr_);}
 mouth(m,p,{.H={0,.165f,-.020f},.C={0,F.my,.112f},.P={0,F.my,.200f},.w=F.mw*.93f,.gap=.0021f,.lip=.0135f,.up=.026f,.dn=.032f,.back=.035f,.bow=F.bow,.soft=.026f,.deep=.17f,.hb=.05f,.hf=.07f,.tw=.034f,.th=.013f,.tl=.036f,.ts=.028f,.tt=-.0135f,.in={.78f,.38f,.38f},.open=.62f});
 // the upper row of teeth
 {float X=p.x/.0420f,Z=(p.z-.118f)/.0500f,r=hypotf(X,Z);float d=smax(fabsf(r-1)*.047f-.0052f,fabsf(ty-.0020f)-.0100f,.005f);d=smax(d,.124f-p.z,.004f);if(DET||FULL){float a=atan2f(X,Z);d+=.0011f*ss(.10f,.0f,fabsf(fr(a*3.3f)-.5f)*2.f*.5f);}m.cut(smax(d-.0075f,ty+.001f,.003f),.004f);float ks=KS;KS=0;if(FULL){float k=ss(.004f,-.001f,d-m.d);m.io=mix(m.io,1,k);m.iv=mix(m.iv,.95f,k);}m.add(d,{1,.975f,.93f},.22f,3,.003f,.002f,.0012f);KS=ks;}
 // lids: each lid goes through both corners of the eye and stands open in the middle
 {float a=.20f,c=cosf(a),s=sinf(a),r=F.er;V o=q-E;V l{o.x*c-o.z*s,o.y,o.x*s+o.z*c};l.y-=F.tilt*l.x;float zc=.40f*r,ku=F.up/(sqrtf(1-F.up*F.up)-.40f),kl=F.lo/(sqrtf(1-F.lo*F.lo)-.40f);float A=(l.y-ku*(l.z-zc))/sqrtf(1+ku*ku),B=(-l.y-kl*(l.z-zc))/sqrtf(1+kl*kl),R=len(o)-r;
  V lc=mix(sk,F.blush,.12f)*1.03f;float fold=.0032f*expf(-powf((A-.36f*r)/(.085f*r),2))*ss(0,.3f*r,l.z);m.add(smax(R-.0085f+fold,-A,.005f),lc,.48f,3,.012f,.006f);m.add(smax(R-.0044f,-B,.004f),lc,.48f,3,.030f,.006f);
  // the little pink corner beside the nose, and the lashes
  m.add(ell(l,{-.86f*r,-.01f*r,.42f*r},{.14f*r,.10f*r,.12f*r}),{.93f,.62f,.56f},.3f,3,.004f);
  KS=0;float th=F.lash*mix(.75f,1.35f,ss(-.6f*r,.8f*r,l.x));float ls=hypotf(std::min(A+.0005f,0.f)+std::max(A-.0030f,0.f),R-.0070f)-th;ls=smax(ls,zc*.55f-l.z,.004f);m.add(ls,{.20f,.13f,.10f},.6f,3,.002f,.0015f);KS=1;}
 // eyebrows lie on the face
 {float t;float b=F.by;float d=bend2(q.x,p.y,{.036f,.314f+b,0},{.085f,.338f+b+.010f*(F.arch-1),0},{.146f,.300f+b,0},&t);float wd=F.brow*(1.f-.62f*t)*ss(-.12f,.10f,t);float th=DET?.0012f*sinf((q.x*.8f+p.y*(1.2f-1.5f*t))*620):0;KS=F.old>.5f?0:1;float hh=h;m.add(smax(smax(d-wd,hh-.0045f-th,.004f),.04f-p.z,.01f),F.old>.5f?hex(0xb9b4ac):V{.26f,.165f,.11f},.75f,13,.003f,.0018f,.03f);KS=1;
  if(FULL){float k=.75f*expf(-powf((p.y-.318f-b)/.034f,2))*ss(.165f,.12f,q.x)*ss(.05f,.10f,p.z);for(int i=0;i<NB;i++)m.w[i]*=1-k;m.w[13]+=k;}}
 // the corners of the mouth can smile
 if(FULL){V o=q-V{F.mw*1.02f,F.my+F.bow*F.mw*F.mw,.165f};float k=.85f*expf(-(o.x*o.x+o.y*o.y*1.1f+o.z*o.z*.5f)/.0013f)*(1-m.io*.3f);for(int i=0;i<NB;i++)m.w[i]*=1-k;m.w[LR(26)]+=k;}
 KS=0;return m;}
// short hair as a shell round the skull. T: lower edge of the hair at angles 0 (front), .4, .8, 1.1, 1.35 (temple), 1.6, 1.9 (behind the ear), 2.4, 3.14 (nape)
static float edge(float a,const float*T){static const float A[9]={0,.4f,.8f,1.1f,1.35f,1.6f,1.9f,2.4f,3.1416f};int i=0;while(i<7&&a>A[i+1])i++;return mix(T[i],T[i+1],ss(0,1,(a-A[i])/(A[i+1]-A[i])));}
static float strands(V p,float f,float a){if(!DET&&!FULL)return 0;return a*(.6f*sinf(f*p.x+3*vn(p*14))+.4f*sinf(f*2.3f*p.x+5*vn(p*19)));}

static M h_man(V p){Face F;F.w=.181f;F.jw=1.12f;F.chin=1.18f;F.neck=.080f;F.nr=.0250f;F.nw=.98f;F.brow=.0080f;F.lash=.0022f;F.ul=.0125f;F.ll=.0165f;F.lip={.86f,.56f,.48f};M m=face(p,F);V q{fabsf(p.x),p.y,p.z};
 KT=1;KH=.35f;V c1=F.hair*.72f,c2=F.hair;static const float T[9]={.418f,.412f,.372f,.300f,.205f,.225f,.285f,.125f,.080f};float a=atan2f(q.x,p.z+.02f);
 float s=sinf(p.x*88+(p.z+p.y)*20+5*vn(p*9))*.5f+.5f;float d=ell(p,{0,.302f,-.026f},{F.w+.014f,.214f,.222f})-.004f*s+strands({p.y*.6f+p.x,0,p.z},330,.0012f);d=smax(d,edge(a,T)+.006f*(s-.5f)-p.y,.020f);m.add(d,FULL?mix(c1,c2,.35f+.5f*s):c2,.62f,3,.010f,.004f);
 // swept over from the parting
 static const V L[9][3]={{{.070f,.505f,.060f},{-.020f,.555f,.150f},{-.125f,.425f,.140f}},{{.075f,.500f,.080f},{.030f,.545f,.180f},{-.070f,.425f,.180f}},{{.078f,.496f,.090f},{.085f,.520f,.185f},{.000f,.425f,.192f}},{{.085f,.490f,.080f},{.125f,.500f,.160f},{.080f,.415f,.175f}},{{.065f,.515f,.010f},{-.070f,.590f,.100f},{-.165f,.425f,.095f}},{{.060f,.515f,-.050f},{-.080f,.590f,.010f},{-.178f,.420f,.010f}},{{.050f,.510f,-.110f},{-.060f,.575f,-.090f},{-.170f,.400f,-.080f}},{{.095f,.485f,.040f},{.165f,.475f,.100f},{.160f,.375f,.115f}},{{.095f,.485f,-.040f},{.175f,.480f,.000f},{.180f,.370f,.030f}}};
 for(int i=0;i<9;i++)lock(m,p,L[i][0],L[i][1],L[i][2],.040f,.012f,c1,c2,3,.016f,i*2);
 KT=KH=0;return m;}

// ---------------------------------------------------------------- bodies
struct Jo{V hip,ch,nk,hd,sh,el,wr,th,kn,an;float hand,arm,leg,foot;}; // joints, then how long a hand is, how thick arms and legs are, how long a foot is
static const Jo GROWN{{0,1.00f,0},{0,1.20f,-.01f},{0,1.575f,-.03f},{0,1.72f,-.005f},{.190f,1.475f,-.020f},{.366f,1.262f,-.030f},{.520f,1.066f,.022f},{.088f,.985f,0},{.100f,.545f,.008f},{.108f,.105f,-.020f},.102f,1,1,1};
static void shift(M&m,int a,int b,float k){if(k<=0)return;float g=m.w[a]*cl(k);m.w[a]-=g;m.w[b]+=g;}
// the lower part of the trunk belongs to the hips, the upper part to the chest
static void waist(M&m,V p,const Jo&J){if(FULL)shift(m,12,1,1-ss(J.hip.y+.05f,J.ch.y+.09f,p.y));}
// how cloth hangs: soft waves that run down, and a few pulled folds from the arm to the front
static float drape(V p,V q,const Jo&J,float a=1){float s=(vn({p.x*9,p.y*2.6f,p.z*9})-.5f)*.010f+(vn({p.x*21+3,p.y*6.f,p.z*21})-.5f)*.0040f;V o=q-V{J.sh.x-.035f,J.sh.y-.135f,.03f};float u=o.x*.55f+o.y*.83f,v=o.x*.83f-o.y*.55f;s+=.0030f*sinf(v*105+3*vn(p*6))*expf(-(u*u+v*v)/.0060f);return s*a;}
// arm, hand. from: where the skin starts, 0 shoulder .. 1 elbow .. 2 wrist
static void armSkin(M&m,V p,V q,const Jo&J,V sk,float from){float r=J.arm;KS=1;
 if(from<1){m.add(smax(cap(q,J.sh,J.el,.050f*r,.040f*r),-dot(q-mix(J.sh,J.el,from),norm(J.el-J.sh)),.004f)+pores(p,.4f),sk,.52f,LR(4),.012f,-1,.05f);}
 if(from<2){V a=from>1?mix(J.el,J.wr,from-1):J.el;m.add(smin(cap(q,a,J.wr,(from>1?mix(.041f,.031f,from-1):.041f)*r,.0290f*r),from>1?9.f:ell(q-mix(J.el,J.wr,.28f),{0,0,0},{.038f*r,.080f*r,.040f*r}),.04f)+pores(p,.4f),sk,.52f,LR(6),.022f,-1,.055f);}
 V f=norm(J.wr-J.el);if(!FULL&&len(q-J.wr)>J.hand*3.4f){m.add(len(q-J.wr-f*J.hand)-J.hand*1.3f,sk,.5f,LR(16));KS=0;return;}
 hand(m,q,J.wr+f*(.004f),f,{-.10f,0,1},J.hand,.32f,sk,mix(sk,{1,.80f,.74f},.55f),LR(16),.55f,0,1.12f);m.add(cap(q,J.wr-f*(J.hand*.25f),J.wr+f*(J.hand*.30f),.0285f*r,.026f*r),sk,.52f,LR(16),.022f);
 if(FULL){V o=q-J.wr;float u=dot(o,f)/J.hand;V s=norm(V{-.10f,0,1}-f*dot(V{-.10f,0,1},f));float v=dot(o,s)/J.hand;float th=ss(-.035f,.035f,v-.42f-.25f*(u-.5f))*ss(.30f,.52f,u)*(u<1.25f);shift(m,LR(6),LR(16),ss(-.12f,.12f,u));shift(m,LR(16),LR(22),th);float g=ss(.80f,1.06f,u)*(1-th);shift(m,LR(16),LR(20),g);shift(m,LR(20),LR(24),ss(1.28f,1.46f,u)*(1-th));}
 KS=0;}
// a sleeve as far as to (0 shoulder, 1 elbow, 2 wrist), with an open end
static float sleeve(V p,V q,const Jo&J,float to,float r0,float r1,float fo,V*end=0){V e=to<=1?mix(J.sh,J.el,to):mix(J.el,J.wr,to-1),d=to<=1?norm(J.el-J.sh):norm(J.wr-J.el);if(end)*end=e;float s;
 if(to<=1)s=cap(q,J.sh,e+d*.03f,r0,r1);else s=smin(cap(q,J.sh,J.el,r0,mix(r0,r1,.55f)),cap(q,J.el,e+d*.03f,mix(r0,r1,.55f),r1),.022f);
 // creases round the elbow and under the arm
 if(to>1){float k=dot(q-J.el,norm(J.wr-J.sh));s+=.0035f*sinf(k*115+5*vn(p*9)+q.z*18)*expf(-k*k/.006f);}
 s+=fo;float c=dot(q-e,d);s=smax(s,c,.007f);s=smax(s,-std::max(s+.010f+.0f*c,-.020f-c),.004f);return s;}
static void sleeveW(M&m,V q,const Jo&J){if(FULL){V d=norm(norm(J.el-J.sh)+norm(J.wr-J.el));shift(m,LR(4),LR(6),ss(-.045f,.045f,dot(q-J.el,d)));}}
// two trouser legs as far as to (1 knee, 2 ankle), r: how wide at the top, knee, end
static float trouser(V p,V q,const Jo&J,float to,float r0,float r1,float r2,float fo,float*c=0){V e=to<=1?mix(J.th,J.kn,to):mix(J.kn,J.an,to-1),d=to<=1?norm(J.kn-J.th):norm(J.an-J.kn);float s;
 if(to<=1)s=cap(q,J.th,e+d*.03f,r0,r2);else s=smin(cap(q,J.th,J.kn,r0,r1),cap(q,J.kn,e+d*.02f,r1,r2),.03f);
 if(to>1.2f){float k=q.y-J.kn.y;s+=.0032f*sinf(k*95+5*vn(p*8)+q.x*22)*expf(-k*k/.010f)*ss(-.03f,.03f,-q.z+.03f);float b=q.y-e.y;s+=.0045f*sinf(b*120+4*vn(p*9))*ss(.10f,.0f,b);}
 s+=fo;float k=dot(q-e,d);if(c)*c=k;s=smax(s,k,.008f);s=smax(s,-std::max(s+.009f,-.022f-k),.004f);return s;}
static void legW(M&m,V q,const Jo&J){if(FULL)shift(m,LR(8),LR(10),ss(.055f,-.055f,q.y-J.kn.y));}
// trainers. c1 upper, c2 stripe, c3 sole
static void trainer(M&m,V p,V q,const Jo&J,V c1,V c2,V c3,float h=1){float L=J.foot;V o=(q-V{J.an.x,0,J.an.z})*(1/L);if(!FULL&&len(o)>.40f){m.add((len(o-V{0,.05f,.05f})-.20f)*L,c1,.6f,LR(18));return;}
 float toe=.006f*o.z/.2f;V u{o.x-toe-.012f*ss(.02f,.2f,o.z),o.y,o.z};auto plan=[&](float g){return smin(ell({u.x,0,u.z},{0,0,.105f},{.0480f+g,1,.092f+g}),ell({u.x,0,u.z},{0,0,-.012f},{.0395f+g,1,.066f+g}),.05f);};
 float up=smin(ell(u,{0,.040f,.100f},{.0465f,.047f,.092f}),ell(u,{0,.055f,-.010f},{.0400f,.062f,.062f}),.05f);up=smin(up,cap(u,{0,.075f,.000f},{0,.108f*h,-.006f},.040f,.039f),.03f);up=smin(up,cap(u,{0,.082f,.035f},{0,.050f,.110f},.026f,.030f),.03f);
 up=smax(up,-(u.y-.004f),.004f);up=smax(up,u.y-.112f*h-.10f*std::max(0.f,-u.z-.03f),.008f);m.add(up*L+weave(p,190,.0007f),c1,.62f,LR(18),.004f);
 if(FULL){float s=ss(.0035f,.0f,fabsf(fabsf(u.z-.018f+.42f*(u.y-.05f))-.010f)-.0048f)*ss(.026f,.032f,fabsf(u.x))*ss(.100f,.088f,u.y);m.paint(s,c2,.5f);m.paint(.8f*ss(.150f,.158f,u.z),c3,.5f);}
 for(int i=0;i<3;i++){float z=.050f+.021f*i,y=.094f-.0145f*i;m.add(cap(u,{-.020f,y-.004f,z},{.020f,y-.004f,z+.004f},.0042f,.0042f)*L,c3,.6f,LR(18),.003f,.001f);}
 float so=smax(plan(.0045f),fabsf(u.y-.0135f)-.0135f,.006f);if(DET)so+=.0012f*ss(.0015f,0,fabsf(u.y-.018f));m.add(so*L*.9f,c3,.55f,LR(18),.002f,.001f);}
// trunk of a grown-up without clothes: everything is laid over it. b 0 man .. 1 woman
static float trunk(V p,V q,float b,float belly=0){float t=ell(p,{0,1.345f,-.012f},{mix(.176f,.150f,b),.205f,mix(.112f,.100f,b)});
 t=smin(t,cap(q,{.050f,1.515f,-.030f},{mix(.172f,.158f,b),1.472f,-.022f},.040f,mix(.056f,.048f,b)),.05f);t=smin(t,ell(p,{0,1.140f,-.004f+.02f*belly},{mix(.146f,.120f,b)+.018f*belly,.150f,mix(.100f,.088f,b)+.040f*belly}),.07f);
 t=smin(t,ell(p,{0,.985f,-.006f},{mix(.152f,.166f,b),.120f,mix(.112f,.116f,b)}),.06f);t=smin(t,ell(q,{.066f,.955f,-.045f},{.078f,.085f,.082f}),.04f);
 if(b>0)t=smin(t,ell(q,{.066f,1.345f,.062f},{.064f*b,.062f*b,.052f*b}),.045f);return t;}
static float ring(V p,V c,float tilt,float ra,float rb,float t){V o=rx(p-c,tilt);return tor(o,{0,0,0},ra,rb,t);}
static V denim(V p,V c){if(!FULL)return c;float n=vn(p*7),k=.5f+.5f*sinf((p.x+p.z)*620+p.y*900);return mix(c*.90f,c*1.14f,.5f*n+.25f*k);}

// a T-shirt or jumper over jeans. The shirt gets the colour of the person
static M b_man(V p){BSYM const Jo&J=GROWN;V sk{.957f,.784f,.655f},w=hex(0xf4f2ee),je=hex(0x4c6a94);float fo=drape(p,q,J);float t=trunk(p,q,0,.35f);
 armSkin(m,p,q,J,sk,.35f);
 {float c;float l=trouser(p,q,J,2,.083f,.066f,.058f,fo*.7f+(DET?weave(p,210,.0006f):0),&c);m.add(smax(l,q.y-J.hip.y+.05f,.03f),denim(p,je),.85f,LR(8),.02f,-1,.09f);float h=smax(t+.002f,q.y-1.05f,.01f);m.add(h+fo*.5f,denim(p,je),.85f,1,.035f,.004f,.10f);legW(m,q,J);
  if(FULL){m.paint(.55f*ss(.004f,.001f,fabsf(fabsf(q.x-J.an.x-.002f)-.0f)+.0f*c)*ss(.0f,.0f,1.f),je);m.paint(.7f*ss(.0022f,.0010f,fabsf(q.y-(J.an.y+.024f))),hex(0xd8a45a));}}
 trainer(m,p,q,J,hex(0xf2f0ea),hex(0x3f72b8),hex(0xffffff));
 {KT=1;float s=smax(std::min(t-.013f,mix(t-.013f,ell(p,{0,.95f,-.004f},{.178f,.20f,.130f}),ss(1.10f,.96f,p.y)))+fo,.900f+.010f*sinf(atan2f(p.x,p.z)*3+1)-p.y,.008f);s=smax(s,-smax(t-.004f,p.y-.935f,.004f),.004f);V e;float a=sleeve(p,q,J,.66f,.061f,.064f,fo*.7f,&e);float kn=DET?weave(p,170,.0008f):0;m.add(s+kn,w,.88f,12,.02f,.003f,.05f);m.add(a+kn,w,.88f,LR(4),.045f,.004f,.075f);waist(m,p,J);
  m.add(ring(p,{0,1.548f,-.026f},.20f,.0735f,.0700f,.0125f)+(DET?.0010f*sinf(atan2f(p.x,p.z)*95):0),w*.93f,.88f,12,.008f,.002f);
  if(FULL){float c=dot(q-e,norm(J.el-J.sh));m.paint(.35f*ss(.0016f,.0006f,fabsf(c+.020f)),w*.6f);m.paint(.35f*ss(.0016f,.0006f,fabsf(p.y-.925f))*ss(.0f,.01f,s*-1+.02f),w*.6f);}KT=0;}
 return m;}

// ---------------------------------------------------------------- the other heads
static const float SHORT[9]={.418f,.412f,.372f,.300f,.205f,.225f,.285f,.125f,.080f};
// hair close to the skull. off: how thick, T: its lower edge, dir: how the strands run (0 to the back, 1 to the side)
static float cap_(V p,V q,const Face&F,float off,const float*T,float dir,float*S,float soft=.020f){float a=atan2f(q.x,p.z+.02f);float s=sinf((dir>0?p.x*88+(p.z+p.y)*20:atan2f(p.x,.52f-p.y)*46)+5*vn(p*9))*.5f+.5f;if(S)*S=s;float d=ell(p,{0,.302f,-.026f},{F.w+off,.200f+off,.208f+off})-.004f*s+strands({dir>0?p.y*.6f+p.x:atan2f(p.x,.52f-p.y)*.3f,0,p.z},330,.0012f);return smax(d,edge(a,T)+.006f*(s-.5f)-p.y,soft);}
#define HAIR KT=1;KH=.35f;V c1=F.hair*.72f,c2=F.hair;
static Face WOMAN(){Face F;F.w=.174f;F.jw=.95f;F.chin=.96f;F.neck=.066f;F.er=.0520f;F.nr=.0225f;F.nw=.90f;F.nz=.213f;F.brow=.0062f;F.arch=1.35f;F.by=.004f;F.lash=.0036f;F.ul=.0170f;F.ll=.0215f;F.lip={.88f,.45f,.44f};F.up=.50f;F.cheek=1.04f;return F;}
static M h_woman(V p){Face F=WOMAN();M m=face(p,F);V q{fabsf(p.x),p.y,p.z};HAIR
 static const float T[9]={.428f,.420f,.372f,.285f,-.02f,-.08f,-.10f,-.11f,-.11f};float a=atan2f(q.x,p.z+.02f);float s=sinf(a*26+p.y*6+4*vn(p*7))*.5f+.5f;
 float d=ell(p,{0,.302f,-.030f},{F.w+.022f,.222f,.232f});d=smin(d,ell(p,{0,.105f,-.070f},{.205f,.200f,.150f}),.09f);d+=-.007f*s+.010f*sinf(p.y*34+a*3)*ss(.16f,-.02f,p.y)+strands({a*.3f,0,p.z},330,.0012f);
 d=smax(d,edge(a,T)+.014f*(s-.5f)-p.y,.022f);d=smax(d,-smax(ell(p,{0,.13f,.060f},{.165f,.250f,.170f}),p.y-.36f,.03f),.02f);m.add(d,FULL?mix(c1,c2,.30f+.55f*s):c2,.55f,3,.008f,.004f);
 // from the parting down both sides
 static const V L[5][3]={{{.050f,.518f,.040f},{.150f,.520f,.185f},{.186f,.330f,.110f}},{{.050f,.518f,.000f},{.210f,.520f,.080f},{.205f,.260f,.060f}},{{.190f,.350f,.095f},{.222f,.200f,.085f},{.190f,.030f,.055f}},{{.205f,.300f,.030f},{.245f,.130f,.030f},{.200f,-.050f,.010f}},{{.200f,.280f,-.050f},{.240f,.100f,-.060f},{.190f,-.085f,-.050f}}};
 for(int i=0;i<5;i++){V a=L[i][0],b=L[i][1],c=L[i][2];if(i<2)a.x=.045f;lock(m,q,a,b,c,i<2?.044f:.040f,i<2?.030f:.014f,c1,c2,3,.020f,i*3);}
 lock(m,p,{.055f,.512f,.050f},{-.030f,.545f,.200f},{-.150f,.395f,.150f},.042f,.022f,c1,c2,3,.016f,4);lock(m,p,{.055f,.512f,.020f},{-.080f,.570f,.120f},{-.185f,.380f,.090f},.042f,.024f,c1,c2,3,.016f,7);
 KT=KH=0;return m;}
// curly hair in a soft round shape
static float curls(V p,float f,float a){Cell c=cell(p*f,.7f);return -a*ss(.75f,.15f,c.f1)+(DET?.0022f*sinf(c.f1*26+c.id*9):0);}
static M h_woman2(V p){Face F=WOMAN();F.nw=1.10f;F.nr=.0240f;F.ul=.0195f;F.ll=.0245f;F.lip={.80f,.42f,.40f};F.cheek=1.10f;F.jw=1.0f;M m=face(p,F);V q{fabsf(p.x),p.y,p.z};HAIR KH=.6f;
 static const float T[9]={.425f,.418f,.385f,.320f,.215f,.150f,.110f,.060f,.030f};float a=atan2f(q.x,p.z+.02f);float cu=(p.y>-.1f)?curls(p,21,.020f):0;float d=ell(p,{0,.330f,-.045f},{F.w+.062f,.232f,.246f});d=smin(d,ell(q,{.150f,.215f,-.070f},{.100f,.130f,.130f}),.07f);d=smax(d,-ell(p,{0,.190f,.140f},{.205f,.225f,.165f}),.03f);d=smax(d,edge(a,T)-p.y,.03f)+cu;
 m.add(d,FULL?mix(c1*.9f,c2,ss(.0f,-.018f,cu)):c2,.72f,3,.008f,.004f);
 // a wide band
 KT=0;float b=smax(ell(p,{0,.330f,-.045f},{F.w+.076f,.249f,.262f}),fabsf(p.z-.020f+.25f*(p.y-.30f))-.022f,.008f);b=smax(b,.385f-p.y,.008f);m.add(b,hex(0xf2b63a),.7f,3,.004f,.0015f);KT=KH=0;return m;}
static M h_scarf(V p){Face F=WOMAN();F.er=.0515f;F.nw=.95f;F.ear=.35f;M m=face(p,F);V q{fabsf(p.x),p.y,p.z};KT=1;KH=.25f;float a=atan2f(p.x,p.z+.02f);V w=hex(0xf4f2ee);
 // smooth cloth round the head and the neck, the face looks out of an egg-shaped opening
 float fo=.0050f*sinf(p.y*52+a*5+3*vn(p*6))*ss(.20f,-.02f,p.y)+.0022f*sinf(p.y*30+q.x*38+2*vn(p*5));float d=ell(p,{0,.296f,-.032f},{F.w+.030f,.234f,.240f});d=smin(d,ell(p,{0,.060f,-.030f},{.155f,.170f,.150f}),.08f);d=smin(d,ell(p,{0,-.110f,-.030f},{.200f,.090f,.160f}),.07f)+fo;d=smax(d,-.165f-p.y,.02f);
 float e=ell({p.x,p.y,(p.z-.20f)*.55f},{0,.232f,0},{.146f,.212f,.21f});d=smax(d,-e,.016f);m.add(d+(DET?weave(p,190,.0007f):0),w,.80f,3,.006f,.003f);
 if(FULL){shift(m,3,2,ss(.03f,-.08f,p.y)*.9f);shift(m,3,12,0);m.paint(.35f*ss(.010f,.002f,fabsf(e))*ss(.0f,.004f,m.tn-.5f),w*.8f);}
 lock(m,p,{.130f,.020f,.080f},{.060f,-.080f,.185f},{-.110f,-.095f,.140f},.044f,.030f,w*.93f,w,2,.030f,3);KT=KH=0;return m;}
static M h_man2(V p){Face F;F.w=.182f;F.jw=1.16f;F.chin=1.16f;F.neck=.082f;F.nr=.0265f;F.nw=1.16f;F.brow=.0092f;F.lash=.0024f;F.ul=.0160f;F.ll=.0205f;F.lip={.78f,.46f,.42f};M m=face(p,F);V q{fabsf(p.x),p.y,p.z};HAIR KH=.6f;float cu=curls(p,30,.010f);
 static const float T[9]={.425f,.418f,.392f,.335f,.215f,.205f,.260f,.120f,.075f};float a=atan2f(q.x,p.z+.02f);float d=ell(p,{0,.312f,-.030f},{F.w+.016f,.222f,.218f});d=smax(d,edge(a,T)-p.y,.016f)+cu;m.add(d,FULL?mix(c1*.9f,c2,ss(0,-.009f,cu)):c2,.75f,3,.006f,.003f);
 // a short beard: it leaves the lips and the cheeks free
 if(FULL||p.y<.26f){M n=face(p,F);float my=F.my+F.bow*p.x*p.x,ty=p.y-my;float low=.215f*ss(.105f,.170f,q.x)+.055f*ss(.05f,.11f,q.x);float e=std::max(p.y-.018f-low,.004f-p.y-.02f*ss(.02f,.10f,p.z)-.02f);e=std::max(e,(.030f-p.z)*.8f);e=smax(e,(p.z-.078f-1.05f*std::max(0.f,.215f-p.y))*.7f,.020f);e=smax(e,-smax(fabsf(ty+.004f)-.022f,q.x-F.mw*1.12f,.012f),.010f);float r=n.d+.002f-.0125f*ss(.0f,-.030f,e)+.35f*curls(p,46,.008f)*ss(0,-.02f,e);
  KT=1;V bc=FULL?mix(c1,c2,.4f+.4f*vn(p*60)):c1;float w14=0;if(FULL)w14=n.w[14];m.add(r,bc,.80f,3,.006f,.003f);if(FULL&&r<m.d+.004f){for(int i=0;i<NB;i++)m.w[i]=n.w[i];}(void)w14;}
 KT=KH=0;return m;}
static M h_gpa(V p){Face F;F.w=.180f;F.jw=1.10f;F.chin=1.05f;F.neck=.072f;F.er=.0470f;F.up=.44f;F.lo=.36f;F.nr=.0290f;F.nw=1.12f;F.nl=.160f;F.nz=.226f;F.ear=1.16f;F.old=1;F.brow=.0105f;F.by=.004f;F.arch=1.7f;F.lash=.0018f;F.ul=.0115f;F.ll=.0160f;F.lip={.86f,.55f,.50f};F.cheek=1.10f;M m=face(p,F);V q{fabsf(p.x),p.y,p.z};HAIR
 static const float T[9]={.560f,.560f,.520f,.420f,.225f,.225f,.285f,.125f,.080f};float s;float d=cap_(p,q,F,.016f,T,0,&s,.030f);d=smax(d,p.y-.405f+.30f*std::max(0.f,-p.z-.06f)*0+.02f*s,.03f);m.add(d,FULL?mix(c1,c2,.40f+.5f*s):c2,.62f,3,.010f,.004f);
 for(int i=0;i<4;i++)lock(m,q,{.168f-.014f*i,.395f,.045f-.060f*i},{.206f-.012f*i,.360f-.006f*i,.015f-.068f*i},{.196f-.012f*i,.250f-.030f*i,.002f-.062f*i},.026f,.014f,c1,c2,3,.020f,i*3);
 // moustache
 lock(m,q,{.000f,.137f,.204f},{.036f,.139f,.214f},{.074f,.120f,.176f},.0165f,.0060f,c2*.92f,c2,3,.008f,2);KT=KH=0;return m;}
static M h_gma(V p){Face F=WOMAN();F.er=.0480f;F.up=.46f;F.lo=.36f;F.old=.75f;F.nr=.0245f;F.cheek=1.14f;F.jw=1.02f;F.ear=1.05f;F.lash=.0026f;F.neck=.064f;F.brow=.0064f;F.lip={.88f,.48f,.48f};M m=face(p,F);V q{fabsf(p.x),p.y,p.z};HAIR
 static const float T[9]={.425f,.415f,.365f,.290f,.215f,.215f,.225f,.110f,.075f};float s;float d=cap_(p,q,F,.024f,T,0,&s);m.add(d,FULL?mix(c1,c2,.40f+.5f*s):c2,.60f,3,.010f,.004f);
 for(int i=0;i<4;i++){static const V L[4][3]={{{.010f,.440f,.150f},{.060f,.500f,.180f},{.120f,.500f,.040f}},{{.060f,.425f,.165f},{.135f,.450f,.150f},{.160f,.450f,.010f}},{{.125f,.375f,.130f},{.190f,.385f,.090f},{.180f,.390f,-.050f}},{{.165f,.300f,.080f},{.206f,.300f,.050f},{.185f,.320f,-.080f}}};lock(m,q,L[i][0],L[i][1],L[i][2],.034f,.022f,c1,c2,3,.016f,i*3);}
 {V o=p-V{0,.545f,-.085f};float a=atan2f(o.x,o.z);float b=ell(o,{0,0,0},{.088f,.072f,.086f})-.006f*(sinf(a*3+o.y*60)*.5f+.5f)+strands({o.y+.3f*a,0,0},300,.0012f);m.add(b,FULL?mix(c1,c2,.4f+.5f*(sinf(a*3+o.y*60)*.5f+.5f)):c2,.60f,3,.012f,.004f);}
 KT=KH=0;return m;}
static Face CHILD(){Face F;F.w=.190f;F.jw=.98f;F.jy=.004f;F.chin=.92f;F.cheek=1.26f;F.eye={.088f,.214f,.128f};F.er=.0580f;F.up=.54f;F.lo=.42f;F.lash=.0030f;F.nl=.150f;F.nz=.207f;F.nr=.0205f;F.nw=.86f;F.mw=.055f;F.my=.092f;F.bow=5.f;F.ul=.0125f;F.ll=.0165f;F.brow=.0066f;F.by=-.008f;F.neck=.062f;F.lip={.90f,.54f,.49f};F.blush={.97f,.56f,.48f};return F;}
static M h_boy(V p){Face F=CHILD();M m=face(p,F);V q{fabsf(p.x),p.y,p.z};HAIR
 static const float T[9]={.405f,.395f,.360f,.300f,.205f,.215f,.265f,.110f,.070f};float s;float d=cap_(p,q,F,.020f,T,1,&s);m.add(d,FULL?mix(c1,c2,.40f+.5f*s):c2,.60f,3,.010f,.004f);
 static const V L[11][3]={{{.020f,.520f,.040f},{-.060f,.540f,.190f},{-.120f,.385f,.165f}},{{.020f,.520f,.060f},{-.010f,.545f,.215f},{-.045f,.372f,.200f}},{{.020f,.520f,.060f},{.060f,.545f,.205f},{.040f,.378f,.200f}},{{.020f,.520f,.040f},{.130f,.525f,.180f},{.120f,.372f,.165f}},{{.010f,.525f,.000f},{-.150f,.545f,.090f},{-.190f,.360f,.080f}},{{.010f,.525f,.000f},{.170f,.535f,.090f},{.194f,.350f,.075f}},{{.000f,.525f,-.060f},{-.170f,.530f,-.050f},{-.205f,.340f,-.050f}},{{.000f,.525f,-.060f},{.170f,.530f,-.050f},{.205f,.340f,-.055f}},{{.000f,.520f,-.080f},{.030f,.600f,-.110f},{.090f,.590f,-.160f}},{{-.010f,.515f,-.110f},{-.060f,.560f,-.200f},{-.110f,.440f,-.240f}},{{.010f,.515f,-.110f},{.060f,.540f,-.220f},{.090f,.400f,-.250f}}};
 for(int i=0;i<11;i++)lock(m,p,L[i][0],L[i][1],L[i][2],.042f,.010f,c1,c2,3,.018f,i*2);KT=KH=0;return m;}
static M h_girl(V p){Face F=CHILD();F.lash=.0040f;F.brow=.0052f;F.arch=1.3f;F.lip={.92f,.50f,.48f};M m=face(p,F);V q{fabsf(p.x),p.y,p.z};HAIR
 static const float T[9]={.345f,.345f,.345f,.290f,.215f,.215f,.225f,.110f,.075f};float s;float d=cap_(p,q,F,.020f,T,0,&s,.014f);m.add(d,FULL?mix(c1,c2,.40f+.5f*s):c2,.58f,3,.010f,.004f);
 for(int i=0;i<4;i++){float x=.022f+.040f*i;lock(m,q,{x*.7f,.500f,.070f},{x*1.10f,.452f,.222f-.020f*i},{x*1.14f,.330f+.003f*i,.186f-.016f*i*i*.5f},.024f,.013f,c1,c2,3,.012f,i*2);}
 // two bunches with ribbons
 lock(m,q,{.200f,.300f,-.070f},{.330f,.330f,-.080f},{.300f,.060f,-.060f},.040f,.012f,c1,c2,3,.012f,3);lock(m,q,{.205f,.290f,-.070f},{.300f,.300f,-.040f},{.262f,.070f,-.020f},.036f,.010f,c1,c2,3,.012f,8);lock(m,q,{.205f,.290f,-.080f},{.300f,.280f,-.130f},{.270f,.080f,-.110f},.036f,.010f,c1,c2,3,.012f,5);
 KT=0;KH=0;m.add(ell(rz(q-V{.224f,.300f,-.072f},-.5f),{0,0,0},{.020f,.040f,.040f}),hex(0xf2557a),.6f,3,.004f,.0015f);KT=0;return m;}
static M h_baby(V p){Face F=CHILD();F.w=.200f;F.cheek=1.62f;F.eye={.092f,.196f,.126f};F.er=.0600f;F.nl=.138f;F.nz=.196f;F.nr=.0180f;F.mw=.043f;F.my=.084f;F.bow=6.f;F.chin=.96f;F.jw=1.16f;F.jy=.010f;F.brow=.0046f;F.by=-.018f;F.arch=1.5f;F.lash=.0026f;F.neck=.060f;F.browc={.74f,.72f,.70f};M m=face(p,F);V q{fabsf(p.x),p.y,p.z};HAIR
 static const float T[9]={.405f,.400f,.372f,.320f,.262f,.250f,.262f,.140f,.095f};float s;float d=cap_(p,q,F,.0085f,T,0,&s,.012f);m.add(d,FULL?mix(c1,c2,.55f+.4f*s):c2,.62f,3,.012f,.006f);
 static const V L[5][3]={{{.000f,.500f,.030f},{-.030f,.535f,.130f},{-.075f,.440f,.165f}},{{.005f,.500f,.030f},{.010f,.545f,.150f},{-.010f,.425f,.188f}},{{.010f,.500f,.030f},{.060f,.530f,.130f},{.070f,.430f,.168f}},{{.010f,.500f,.000f},{.110f,.525f,.070f},{.140f,.420f,.110f}},{{-.010f,.500f,.000f},{-.110f,.525f,.070f},{-.145f,.425f,.105f}}};for(int i=0;i<5;i++)lock(m,p,L[i][0],L[i][1],L[i][2],.026f,.007f,c1,c2,3,.016f,i*2);KT=KH=0;return m;}

// ---------------------------------------------------------------- the other bodies
static const Jo SMALL{{0,.625f,0},{0,.745f,-.006f},{0,.985f,-.020f},{0,1.09f,0},{.126f,.918f,-.012f},{.236f,.782f,-.018f},{.334f,.654f,.014f},{.060f,.615f,0},{.068f,.348f,.006f},{.074f,.082f,-.012f},.074f,.80f,.80f,.80f};
static const Jo TINY{{0,.365f,0},{0,.440f,-.004f},{0,.590f,-.012f},{0,.68f,0},{.096f,.548f,-.008f},{.170f,.458f,-.012f},{.234f,.374f,.010f},{.050f,.352f,0},{.058f,.205f,.006f},{.062f,.058f,-.008f},.054f,.74f,.74f,.56f};
static const V SK{.957f,.784f,.655f},WHITE=hex(0xf4f2ee);
static float cloth_(V p,float f=190,float a=.0007f){return DET?weave(p,f,a):0;}
// the shell of a garment over something: g how far out, y0 its lower edge
static float hem(float d,float g,float y,float y0,float th=.010f){float s=smax(d-g,y0-y,.007f);return smax(s,-smax(d-g+th,y-y0-.030f,.004f),.004f);}
// a round of flat buttons down the front
static void buttons(M&m,V p,float x,float y0,float dy,int n,float z,V c,float(*F)(V),float r=.0095f){(void)F;for(int i=0;i<n;i++){V o=p-V{x,y0-dy*i,z};if(!FULL&&len(o)>.09f)continue;m.add(cyl(V{o.x,o.z,o.y},{0,0,0},r,.0045f,.002f),c,.35f,12,.002f,.001f);}}
// a shirt collar that lies over: two points in front
static void collar(M&m,V p,V q,const Jo&J,V c,float k=1){V o=rx(p-V{0,J.nk.y-.022f*k,J.nk.z+.002f},.20f);float a=atan2f(q.x,p.z-J.nk.z);float r=hypotf(o.x,o.z*1.05f);float R=.0675f*k+.55f*std::max(0.f,.026f*k-o.y);float lo=-.012f*k-.034f*k*ss(.95f,.42f,a);float d=smax(fabsf(r-R)*.85f-.0085f,std::max(lo-o.y,o.y-.030f*k),.006f);d=smax(d,.010f*k+.55f*std::max(0.f,.022f*k-o.y)-(p.z>J.nk.z?q.x:9.f),.005f);m.add(d+cloth_(p),c,.82f,12,.004f,.002f);if(FULL)m.paint(.30f*ss(.0014f,.0004f,fabsf(o.y-lo-.006f))*ss(.004f,.0f,d),c*.6f);}
// a skirt or a long coat follows the legs
static void skirtW(M&m,V p,const Jo&J,float k=.92f){if(!FULL)return;float t=ss(J.hip.y+.02f,J.hip.y-.24f*J.leg,p.y)*k,g=(m.w[1]+m.w[12])*t,l=ss(-.075f*J.leg,.075f*J.leg,p.x);m.w[1]*=1-t;m.w[12]*=1-t;m.w[8]+=g*l;m.w[9]+=g*(1-l);}
static void shoe(M&m,V p,V q,const Jo&J,V c,V so,float open=0){float L=J.foot;V o=(q-V{J.an.x,0,J.an.z})*(1/L);if(!FULL&&len(o)>.40f){m.add((len(o-V{0,.05f,.05f})-.20f)*L,c,.5f,LR(18));return;}V u{o.x-.012f*ss(.02f,.2f,o.z),o.y,o.z};
 float d=smin(ell(u,{0,.036f,.105f},{.0445f,.042f,.086f}),ell(u,{0,.046f,-.012f},{.0370f,.054f,.058f}),.05f);if(open<.5f)d=smin(d,cap(u,{0,.07f,0},{0,.095f,-.004f},.036f,.035f),.03f);d=smax(d,-(u.y-.004f),.004f);if(open>.5f)d=smax(d,-ell(u,{0,.095f,.020f},{.034f,.050f,.066f}),.006f);else d=smax(d,u.y-.105f,.006f);m.add(d*L,c,.30f,LR(18),.004f);
 float s=smax(smin(ell({u.x,0,u.z},{0,0,.105f},{.0475f,1,.090f}),ell({u.x,0,u.z},{0,0,-.012f},{.0395f,1,.062f}),.05f),fabsf(u.y-.009f)-.009f-(u.z<-.0f?.006f:0),.004f);m.add(s*L*.9f,so,.6f,LR(18),.002f,.001f);}
// plain trousers up to the waist
static void pants(M&m,V p,V q,const Jo&J,float t,V c,float fo,float r2=.054f,float r1=.064f,bool jeans=false){float k=J.leg;float l=trouser(p,q,J,2,.083f*k,r1*k,r2*k,fo*.7f+cloth_(p,210,.0006f));V cc=jeans?denim(p,c):FULL?mix(c*.93f,c*1.06f,vn(p*9)):c;m.add(smax(l,q.y-J.hip.y+.05f*k,.03f),cc,.85f,LR(8),.02f,-1,.09f);float h=smax(t+.002f,q.y-J.hip.y-.05f*k,.01f);m.add(h+fo*.5f,cc,.85f,1,.035f,.004f,.10f);legW(m,q,J);if(FULL&&!jeans)m.paint(.35f*ss(.0018f,.0006f,fabsf(q.x-J.kn.x))*ss(0,.03f,q.z)*ss(J.hip.y-.1f,J.hip.y-.2f,q.y),c*.7f);}
// bare legs and socks
static void bare(M&m,V p,V q,const Jo&J,V sk,float skin,float sock,V sc){float r=J.leg;KS=skin;float d=smin(cap(q,J.th,J.kn,.078f*r,.052f*r),cap(q,J.kn,J.an,.050f*r,.034f*r),.02f);d=smin(d,ell(q-mix(J.kn,J.an,.30f),{0,0,-.010f*r},{.046f*r,.11f*r,.048f*r}),.03f);m.add(d,sk,.52f,LR(8),.02f,-1,.09f);KS=0;if(sock>0){float s=smax(d-.005f,q.y-sock,.004f);s=smin(s,tor(q,{mix(J.kn.x,J.an.x,.7f),sock-.004f,mix(J.kn.z,J.an.z,.7f)},.0405f*r,.0405f*r,.006f*r),.004f);m.add(s+(DET?.0008f*sinf(q.y*700):0),sc,.85f,LR(8),.003f,.0015f);}legW(m,q,J);}

// a blouse with sleeves to the lower arm, slim trousers, flat shoes
static M b_woman(V p){BSYM const Jo&J=GROWN;float fo=drape(p,q,J);float t=trunk(p,q,1);armSkin(m,p,q,J,SK,1.25f);pants(m,p,q,J,t,hex(0x3a5a68),fo,.046f,.058f);{KS=1;m.add(cap(q,{J.an.x,.05f,J.an.z},{J.an.x-.002f,.24f,J.an.z+.010f},.031f,.034f),SK,.52f,LR(10),.004f);KS=0;}
 shoe(m,p,q,J,hex(0xb5483f),hex(0x5a3630),1);{KS=1;m.add(smin(ell(q,{J.an.x,.055f,-.015f},{.033f,.050f,.055f}),ell(q,{J.an.x+.004f,.045f,.050f},{.033f,.034f,.070f}),.03f),SK,.5f,LR(18),.004f);KS=0;}
 KT=1;float b=smin(t-.012f,ell(p,{0,.965f,-.004f},{.186f,.175f,.140f}),.05f);b+=.006f*sinf(atan2f(p.x,p.z)*13+2*vn(p*5))*ss(1.10f,.93f,p.y);m.add(hem(b+fo,0,p.y,.865f)+cloth_(p),WHITE,.80f,12,.02f,.003f,.05f);m.add(sleeve(p,q,J,1.32f,.058f,.056f,fo*.8f)+cloth_(p),WHITE,.80f,LR(4),.045f,.004f,.075f);waist(m,p,J);sleeveW(m,q,J);if(FULL)shift(m,1,8,0);
 m.add(ring(p,{0,1.543f,-.026f},.26f,.0700f,.0660f,.0105f),WHITE*.92f,.8f,12,.008f,.002f);
 if(FULL){float u=fr(p.x*15+floorf(p.y*15)*.5f)-.5f,v=fr(p.y*15)-.5f;m.paint(.55f*ss(.17f,.10f,hypotf(u,v))*ss(.4f,.8f,m.tn),{1,1,1});KT=0;}KT=0;return m;}
// a shirt and a knitted vest, cord trousers, a bow tie
static M b_gpa(V p){BSYM const Jo&J=GROWN;float fo=drape(p,q,J);float t=trunk(p,q,0,1.0f);V sh=hex(0xf3ead6),co=hex(0x8a6a4c);armSkin(m,p,q,J,SK,1.9f);pants(m,p,q,J,t,co,fo,.060f,.066f);if(FULL)m.paint(.25f*(sinf(atan2f(q.x-J.kn.x,q.z)*60)*.5f+.5f)*ss(.93f,.88f,p.y)*ss(.11f,.13f,p.y),co*.6f);shoe(m,p,q,J,hex(0x6a4226),hex(0x3a2a22));
 m.add(hem(t+fo,.010f,p.y,1.0f)+cloth_(p),sh,.82f,12,.02f,.003f,.05f);m.add(sleeve(p,q,J,1.93f,.060f,.038f,fo*.8f)+cloth_(p),FULL&&fr(q.y*13+q.x*8)<.12f?mix(sh,hex(0x9db7c8),.6f):sh,.82f,LR(4),.045f,.004f,.075f);sleeveW(m,q,J);
 KT=1;KH=.4f;{float kn=DET?knit(atan2f(p.x,p.z)*10,p.y*62,.0042f):0;float v=hem(t+fo,.024f,p.y,.905f,.012f);v=smax(v,-(q.x<9?cap({q.x,p.y,0},{0,1.30f,0},{0,1.60f,0},.012f,.090f):9.f)-(p.z<-.02f?9.f:0.f),.008f);v=smax(v,q.x-.158f-.02f*ss(1.40f,1.30f,p.y)-.30f*std::max(0.f,1.34f-p.y),.010f);m.add(v+kn,WHITE,.92f,12,.006f,.002f,.05f);
  if(FULL){float g=ss(.0f,.003f,.935f-p.y);m.paint(.5f*g*ss(.4f,.8f,m.tn),WHITE*.75f);float y=fr(p.y*9.f+.25f*fabsf(fr(p.x*9)*2-1))-.5f;m.paint(.55f*ss(.09f,.05f,fabsf(y))*ss(1.02f,1.05f,p.y)*ss(1.38f,1.33f,p.y)*ss(.4f,.8f,m.tn),{1,1,1});}}KT=KH=0;waist(m,p,J);
 collar(m,p,q,J,sh);{V o=p-V{0,1.497f,.068f};float w=smax(smax(fabsf(o.y)-.007f-.38f*q.x,q.x-.046f,.006f),fabsf(o.z+.25f*q.x*q.x/.046f)-.009f,.005f);m.add(std::min(w,ell(o,{0,0,.003f},{.012f,.012f,.012f})),hex(0xb23b3b),.6f,12,.003f,.0015f);}return m;}
// a cardigan over a blouse, a long skirt, flat shoes
static M b_gma(V p){BSYM const Jo&J=GROWN;float fo=drape(p,q,J);float t=trunk(p,q,1,.7f)-.004f;V bl=hex(0xfbf3e4),sk=hex(0x6f5b8c);armSkin(m,p,q,J,SK,1.88f);bare(m,p,q,J,hex(0xd9b79a),0,0,SK);shoe(m,p,q,J,hex(0x7a4a3c),hex(0x3a2a26));
 {float a=atan2f(p.x,p.z),k=cl((1.02f-p.y)/.62f);float R=.150f+.085f*powf(k,.8f)+.012f*k*sinf(a*11+1.5f*vn(p*4));float s=(hypotf(p.x,p.z*1.12f+.004f)-R)*.92f;s=smax(s,p.y-1.06f,.02f);s=smax(s,.395f-p.y,.007f);s=smax(s,-smax(s+.012f,p.y-.98f,.01f),.004f);V c=sk;if(FULL){float y=p.y-.44f;c=mix(sk,hex(0xcdb8e2),ss(.007f,.004f,fabsf(y))+ss(.0045f,.0025f,fabsf(y-.022f)));c=mix(c,sk*1.25f,.4f*vn(p*8));}m.add(s+cloth_(p),c,.85f,1,.01f,.003f,.02f);}
 m.add(hem(t+fo,.008f,p.y,1.0f)+cloth_(p),bl,.8f,12,.02f,.003f,.05f);
 KT=1;KH=.4f;{float kn=DET?knit(atan2f(p.x,p.z)*11,p.y*64,.0036f):0;float b=smin(t-.022f,ell(p,{0,.985f,-.004f},{.200f,.17f,.168f}),.05f);float v=hem(b+fo,0,p.y,.900f,.012f);float gap=.010f+.30f*std::max(0.f,p.y-1.20f)+.10f*std::max(0.f,1.08f-p.y);if(p.z>-.02f)v=smax(v,gap-q.x,.008f);m.add(v+kn,WHITE,.92f,12,.006f,.002f,.05f);m.add(sleeve(p,q,J,1.92f,.062f,.043f,fo*.8f)+kn*.8f,WHITE,.92f,LR(4),.045f,.004f,.075f);sleeveW(m,q,J);if(FULL){m.paint(.35f*ss(.930f,.926f,p.y)*ss(.4f,.8f,m.tn),WHITE*.8f);if(p.z>0)m.paint(.35f*ss(.020f,.018f,q.x-gap)*ss(.4f,.8f,m.tn)*ss(.0f,.02f,p.z-.02f),WHITE*.8f);}}KT=KH=0;waist(m,p,J);skirtW(m,p,J,.80f);if(FULL&&p.y<.62f){float g=ss(.62f,.42f,p.y)*.35f;shift(m,8,10,g);shift(m,9,11,g);}
 collar(m,p,q,J,bl,.94f);return m;}

// trunk of a child
static float small(V p,V q,const Jo&J,float belly=.4f){float k=J.arm/.80f;float t=ell(p,{0,mix(J.ch.y,J.nk.y,.36f),-.006f},{.112f*k,.128f*k,.082f*k});t=smin(t,cap(q,{.032f*k,J.nk.y-.040f*k,-.018f},{J.sh.x-.012f,J.sh.y-.004f,-.012f},.028f*k,.038f*k),.035f);t=smin(t,ell(p,{0,mix(J.hip.y,J.ch.y,.55f),.006f+.010f*belly},{.106f*k+.006f*belly,.105f*k,.080f*k+.020f*belly}),.05f);t=smin(t,ell(p,{0,J.hip.y-.008f,-.006f},{.110f*k,.080f*k,.086f*k}),.04f);return t;}
static float drapeS(V p,V q,const Jo&J){return .72f*drape(p*1.35f,q*1.35f,GROWN,.75f);}
// a striped T-shirt, shorts, socks and trainers
static M b_boy(V p){BSYM const Jo&J=SMALL;float fo=drapeS(p,q,J);float t=small(p,q,J);armSkin(m,p,q,J,SK,.3f);bare(m,p,q,J,SK,1,.165f,hex(0xffffff));V c=hex(0x55697e);
 {float l=trouser(p,q,J,.92f,.072f,.060f,.070f,fo*.8f+cloth_(p,210,.0006f));m.add(smax(l,q.y-J.hip.y+.03f,.025f),FULL?mix(c*.92f,c*1.08f,vn(p*9)):c,.85f,LR(8),.004f,.003f,.07f);m.add(smax(t+.001f,q.y-J.hip.y-.05f,.01f)+fo*.4f,c,.85f,1,.03f,.004f,.08f);}
 trainer(m,p,q,J,hex(0xe5533f),hex(0xffffff),hex(0xffffff));
 KT=1;float s=hem(std::min(t-.010f,ell(p,{0,J.hip.y-.02f,.002f},{.128f,.13f,.108f}))+fo,0,p.y,.555f);V w=WHITE;m.add(s+cloth_(p),w,.86f,12,.016f,.003f,.04f);V e;m.add(sleeve(p,q,J,.66f,.046f,.052f,fo*.7f,&e)+cloth_(p),w,.86f,LR(4),.030f,.004f,.055f);waist(m,p,J);m.add(ring(p,{0,J.nk.y-.018f,-.016f},.18f,.0560f,.0530f,.0095f),w*.9f,.86f,12,.006f,.002f);
 if(FULL){float y=fr((p.y-.56f)/.085f);m.paint(.34f*ss(.50f,.54f,y)*ss(1.f,.96f,y)*ss(.4f,.8f,m.tn),hex(0x6a4a30));}KT=0;return m;}
// a dungaree dress over a striped jumper, tights, little boots
static M b_girl(V p){BSYM const Jo&J=SMALL;float fo=drapeS(p,q,J);float t=small(p,q,J);V ju=hex(0xfff4e2),st=hex(0xf08a7a),ti=hex(0x6a4f86);armSkin(m,p,q,J,SK,1.85f);{float d=smin(cap(q,J.th,J.kn,.066f,.046f),cap(q,J.kn,J.an,.045f,.036f),.02f);m.add(d+cloth_(p),ti,.8f,LR(8),.02f,-1,.08f);m.add(smax(t+.004f,q.y-J.hip.y-.02f,.01f),ti,.8f,1,.03f,-1,.08f);legW(m,q,J);}
 shoe(m,p,q,J,hex(0xf2b63a),hex(0x8a5a3a));{float b=smax(cap(q,{J.an.x,.06f,J.an.z},{J.an.x-.001f,.150f,J.an.z+.004f},.040f,.043f),fabsf(q.y-.105f)-.045f,.006f);m.add(b,hex(0xf2b63a),.32f,LR(18),.01f);if(FULL)shift(m,LR(18),LR(10),ss(.10f,.145f,q.y));}
 V jc=FULL&&fr(p.y/.048f)<.42f?st:ju;m.add(hem(t+fo,.007f,p.y,.62f)+cloth_(p),jc,.86f,12,.016f,.0015f,.04f);{V d=J.el-J.sh;float u=dot(q-J.sh,norm(d));V sc=FULL&&fr(u/.048f)<.42f?st:ju;m.add(sleeve(p,q,J,1.90f,.044f,.036f,fo*.7f)+cloth_(p),sc,.86f,LR(4),.030f,.0015f,.055f);sleeveW(m,q,J);}m.add(ring(p,{0,J.nk.y-.016f,-.016f},.18f,.0545f,.0515f,.0100f),st,.86f,12,.006f,.002f);
 KT=1;{float a=atan2f(p.x,p.z),k=cl((J.ch.y-.03f-p.y)/.30f);float R=.110f+.075f*powf(k,.75f)+.010f*k*sinf(a*10+1.4f*vn(p*5));float s=(hypotf(p.x,p.z*1.16f)-std::max(R,.119f))*.92f;s=smax(s,p.y-J.ch.y-.005f,.010f);s=smax(s,.405f-p.y,.007f);s=smax(s,-smax(s+.010f,p.y-J.ch.y+.10f,.01f),.004f);m.add(s+cloth_(p,150,.0010f),WHITE,.86f,1,.006f,.002f,.02f);
  float b=smax(t+fo-.016f,std::max(J.ch.y-.075f-p.y,p.y-.905f),.006f);b=smax(b,q.x-.062f-.05f*ss(.80f,.74f,p.y),.006f);if(p.z<0)b=smax(b,p.y-.85f,.006f);b=smax(b,-(t+fo-.005f),.004f);m.add(b+cloth_(p,150,.0010f),WHITE,.86f,12,.004f,.002f);float sx=fabsf(q.x-.050f-.10f*std::max(0.f,.93f-p.y)*0);float sr=smax(smax(t+fo-.0155f,-(t+fo-.004f),.003f),sx-.0125f,.003f);sr=smax(sr,.84f-p.y,.004f);m.add(sr,WHITE*.95f,.86f,12,.003f,.0015f);KT=0;for(int i=0;i<1;i++)m.add(sph(q,{.050f,.888f,.076f},.0095f),hex(0xf6c04a),.2f,12,.002f,.001f);
  if(FULL)m.paint(.5f*ss(.0016f,.0006f,fabsf(p.y-.425f))*ss(.4f,.8f,m.tn),WHITE*.6f);}
 waist(m,p,J);skirtW(m,p,J,.75f);KT=0;return m;}
// a romper with feet, buttons down the front and a little bear on it
static M b_baby(V p){BSYM const Jo&J=TINY;float fo=.6f*drapeS(p*1.4f,q*1.4f,SMALL);float t=small(p,q,J,.9f)+.006f;t=smin(t,ell(p,{0,.345f,-.016f},{.098f,.074f,.088f}),.04f);armSkin(m,p,q,J,SK,1.86f);KT=1;KH=.6f;V w=WHITE;float r=J.leg;
 float l=smin(cap(q,J.th,J.kn,.080f*r+.004f,.066f*r),cap(q,J.kn,J.an,.064f*r,.050f*r),.03f);l+=.0030f*sinf((q.y-J.kn.y)*95+q.x*20)*expf(-powf(q.y-J.kn.y,2)/.0030f);l=smax(l,.0065f-q.x,.010f);m.add(l+fo,w,.92f,LR(8),.024f,-1,.06f);legW(m,q,J);float f=smin(ell(q,{J.an.x+.004f,.030f,.030f},{.036f,.031f,.056f}),ell(q,{J.an.x,.036f,-.012f},{.034f,.037f,.036f}),.03f);f=smax(f,-p.y,.006f);m.add(f,w*.94f,.92f,LR(18),.018f,.004f,.04f);
 m.add(t-.007f+fo,w,.92f,12,.024f,.004f,.05f);waist(m,p,J);m.add(sleeve(p,q,J,1.86f,.044f,.034f,fo),w,.92f,LR(4),.024f,.004f,.045f);sleeveW(m,q,J);m.add(ring(p,{0,J.nk.y-.016f,-.010f},.16f,.0470f,.0440f,.0085f),w*.88f,.9f,12,.006f,.002f);KH=.3f;
 KT=0;if(FULL){V o=p-V{0,.475f,0};float b=std::min(std::min(hypotf(p.x,o.y)-.034f,hypotf(q.x-.026f,o.y-.030f)-.0135f),9.f);if(p.z>.03f){m.paint(ss(.001f,-.001f,b),hex(0xfff3dc));m.tn*=1-ss(.001f,-.001f,b);float e=std::min(hypotf(q.x-.012f,o.y-.006f)-.0040f,hypotf(p.x*.8f,o.y+.006f)-.0055f);float k=ss(.0008f,-.0008f,e);m.paint(k,hex(0x5a3a28));}}KS=KH=KT=0;return m;}

// ---------------------------------------------------------------- clothes for work, for women and men: the build is in between
static float fit(V p,V q,float g){return trunk(p,q,.45f,.3f)-g;}
static float flare(float t,V p,float w){return smin(t,ell(p,{0,.965f,-.004f},{.180f+w,.175f,.135f+w}),.05f);}
static void shirt(M&m,V p,V q,const Jo&J,float t,float fo,V c,float to,float r1,bool tuck,float r0=.060f){float s=hem((tuck?t:flare(t-.010f,p,0))+fo,tuck?.009f:0,p.y,tuck?1.0f:.90f);m.add(s+cloth_(p),c,.82f,12,.02f,.003f,.05f);m.add(sleeve(p,q,J,to,r0,r1,fo*.8f)+cloth_(p),c,.82f,LR(4),r0<.055f?.012f:.045f,.004f,.075f);sleeveW(m,q,J);waist(m,p,J);
 if(FULL&&p.z>0){m.paint(.35f*ss(.0014f,.0005f,fabsf(q.x-.016f))*ss(.4f,.9f,m.w[12]+m.w[1]),c*.6f);for(int i=0;i<6;i++){float r=hypotf(p.x,p.y-1.455f+.080f*i);m.paint(ss(.0085f,.0070f,r)*ss(.4f,.9f,m.w[12]+m.w[1])*(p.y>.93f),{.98f,.97f,.94f},.3f);m.paint(.8f*ss(.0026f,.0016f,r),c*.5f);}}}
static void belt(M&m,V p,float t,V c){float b=smax(t-.012f,fabsf(p.y-1.005f)-.017f,.004f);m.add(b,c,.45f,1,.003f,.0015f);V o=p-V{0,1.005f,.121f};m.add(smax(box(o,{0,0,0},{.024f,.020f,.010f},.004f),-box(o,{0,0,.01f},{.015f,.011f,.012f},.002f),.002f),hex(0xd9c48a),.25f,1,.002f,.001f);}
// a shirt with rolled sleeves, a long apron with a pocket
static M b_shop(V p){BSYM const Jo&J=GROWN;float fo=drape(p,q,J);float t=fit(p,q,0);V sh=hex(0xf6efe0);armSkin(m,p,q,J,SK,.95f);pants(m,p,q,J,t,hex(0x5b5148),fo);trainer(m,p,q,J,hex(0x8a5a3c),hex(0xf2ece0),hex(0xf2ece0));V sc=FULL&&(fr(p.x*26)<.16f||fr(p.y*26)<.16f)?mix(sh,hex(0xd8864a),.55f):sh;shirt(m,p,q,J,t,fo,sc,.98f,.062f,true);
 {V e=mix(J.sh,J.el,.93f),d=norm(J.el-J.sh);float a=dot(q-e,d);float h;float r=smax(fabsf(capt(q,J.sh,J.el,h)-.052f)-.013f,fabsf(a)-.022f,.008f);m.add(r,sc,.82f,LR(4),.006f,.002f);}
 KT=1;float f=std::min(t+fo-.018f,1.f);float a=smax(f,-(f+.009f),.003f);if(p.y<1.02f){float k=cl((1.02f-p.y)/.45f);float sk=(hypotf(p.x,(p.z-.0f)*1.10f)-(.163f+.026f*k)+.004f*sinf(p.x*40+2)*k)*.93f;a=smin(a,smax(fabsf(sk)-.0055f,p.y-1.01f,.008f),.006f);}float top=1.375f;a=smax(a,std::max(.560f-p.y,p.y-top),.007f);float hw=p.y>1.13f?.092f+.10f*ss(1.24f,1.13f,p.y):.192f;a=smax(a,q.x-hw,.007f);a=smax(a,.010f-p.z-.02f*ss(1.1f,1.f,p.y),.006f);
 m.add(a*.95f+cloth_(p,150,.0010f),WHITE,.84f,12,.003f,.002f,.05f);KT=.9f;// straps and ties
 {float st=smax(smax(t+fo-.0180f,-(t+fo-.004f),.003f),fabsf(q.x-.078f+.10f*std::max(0.f,p.y-1.42f))-.012f,.003f);st=smax(st,1.36f-p.y,.004f);m.add(st,WHITE*.95f,.84f,12,.003f,.0015f);float ti=smax(t+fo*.6f-.0165f,fabsf(p.y-1.055f)-.012f,.004f);m.add(ti,WHITE*.9f,.84f,1,.003f,.0015f);}
 {float po=smax(a-.0065f,std::max(std::max(q.x-.085f,p.y-.985f),.850f-p.y),.005f);m.add(po,WHITE*.93f,.84f,12,.003f,.0015f);}
 if(FULL){float in=ss(.4f,.8f,m.tn);m.paint(.4f*in*ss(.0014f,.0005f,fabsf(q.x-hw+.010f)),WHITE*.6f);m.paint(.4f*in*ss(.0014f,.0005f,fabsf(p.y-.975f))*ss(.086f,.084f,q.x),WHITE*.6f);}KT=0;
 waist(m,p,J);skirtW(m,p,J,.80f*ss(-.03f,.05f,p.z));collar(m,p,q,J,sc);return m;}
// an open cardigan over a shirt, a scarf-free, simple and warm look
static M b_teach(V p){BSYM const Jo&J=GROWN;float fo=drape(p,q,J);float t=fit(p,q,0);V sh=hex(0xf7f4ee);armSkin(m,p,q,J,SK,1.88f);pants(m,p,q,J,t,hex(0xb59a72),fo);shoe(m,p,q,J,hex(0x5a3a2a),hex(0x2f2420));shirt(m,p,q,J,t+.004f,fo,sh,1.80f,.036f,true,.044f);belt(m,p,t,hex(0x5a3a2a));
 KT=1;KH=.35f;{float kn=DET?knit(atan2f(p.x,p.z)*11,p.y*64,.0034f):0;float b=flare(t-.022f,p,.018f);float v=hem(b+fo,0,p.y,.880f,.012f);float gap=.040f+.16f*std::max(0.f,p.y-1.12f)+.10f*std::max(0.f,1.0f-p.y);if(p.z>-.02f)v=smax(v,gap-q.x,.008f);m.add(v+kn,WHITE,.92f,12,.006f,.002f,.05f);m.add(sleeve(p,q,J,1.90f,.068f,.045f,fo*.8f)+kn*.8f,WHITE,.92f,LR(4),.045f,.004f,.075f);sleeveW(m,q,J);
  if(FULL){float in=ss(.4f,.8f,m.tn);m.paint(.40f*in*ss(.915f,.911f,p.y),WHITE*.75f);if(p.z>0)m.paint(.40f*in*ss(.021f,.019f,q.x-gap)*ss(.0f,.02f,p.z-.02f),WHITE*.75f);{V o=q-V{.118f,1.02f,0};if(p.z>0)m.paint(.5f*in*ss(.0025f,.001f,fabsf(std::max(fabsf(o.x)-.038f,fabsf(o.y)-.040f))),WHITE*.6f);}}}KT=KH=0;waist(m,p,J);collar(m,p,q,J,sh);return m;}
// the white coat, open, over a blue shirt; the thing to listen to the heart hangs round the neck
static M b_doctor(V p){BSYM const Jo&J=GROWN;float fo=drape(p,q,J);float t=fit(p,q,0);V wh=hex(0xfbfcfd);armSkin(m,p,q,J,SK,1.90f);pants(m,p,q,J,t,hex(0x3b4658),fo);shoe(m,p,q,J,hex(0x3a3232),hex(0x221c1c));KT=1;shirt(m,p,q,J,t+.004f,fo,WHITE,1.5f,.036f,true,.044f);KT=0;belt(m,p,t,hex(0x3a2a22));
 {float b=t-.022f+fo;if(p.y<1.10f){float k=cl((1.06f-p.y)/.42f);float c=(hypotf(p.x,p.z*1.12f)-(.172f+.045f*k)-.006f*k*sinf(atan2f(p.x,p.z)*8+1))*.93f;b=smin(b,c,.03f);if(p.y<1.0f)b=mix(c,b,ss(.92f,1.0f,p.y));}
  float v=hem(b,0,p.y,.640f,.012f);if(p.y<.92f)v=smax(v,-(b+.012f),.004f);float gap=.050f+.18f*std::max(0.f,p.y-1.14f)+.10f*std::max(0.f,1.0f-p.y);if(p.z>-.02f)v=smax(v,gap-q.x,.008f);m.add(v+cloth_(p),wh,.72f,12,.006f,.002f,.05f);m.add(sleeve(p,q,J,1.92f,.070f,.048f,fo*.8f)+cloth_(p),wh,.72f,LR(4),.045f,.004f,.075f);sleeveW(m,q,J);
  // lapels, pockets
  {float l=smax(b-.008f,-(b+.004f),.003f);float u=q.x-gap;l=smax(l,std::max(-u,u-.045f*ss(1.16f,1.30f,p.y)-.004f),.005f);l=smax(l,std::max(1.17f-p.y,p.y-1.50f),.006f);l=smax(l,-smax(fabsf(p.y-1.415f+.3f*u)-.006f,.022f-u,.002f),.003f);l=smax(l,-p.z+.01f,.004f);m.add(l,wh,.72f,12,.003f,.002f);}
  for(int k=0;k<2;k++){if(k&&p.x<0)continue;V c=k?V{.105f,1.305f,0}:V{.128f,.875f,0};V o=q-c;float r=smax(b-.007f,std::max(fabsf(o.x)-(k?.034f:.046f),fabsf(o.y)-(k?.038f:.055f)),.005f);r=smax(r,-p.z+.01f,.004f);if(FULL||fabsf(r)<.1f)m.add(r,wh*.985f,.72f,k?12:1,.003f,.002f);}
  if(FULL&&q.x<.11f&&p.y<1.35f&&p.y>1.27f&&p.x>.09f){}}
 waist(m,p,J);skirtW(m,p,J,.85f);collar(m,p,q,J,WHITE);if(FULL&&p.y>1.49f)m.tn=mix(m.tn,1,ss(.004f,-.001f,0)*0);
 {V dk=hex(0x3a4454),mt=hex(0xd2d8de);float d=bez(q,{.030f,1.520f,-.085f},{.110f,1.560f,.010f},{.072f,1.400f,.112f},.0085f,.0085f);d=std::min(d,p.x<0?bez(q,{.072f,1.400f,.112f},{.062f,1.330f,.128f},{.070f,1.235f,.126f},.0085f,.0085f):bez(q,{.072f,1.400f,.112f},{.066f,1.350f,.126f},{.060f,1.300f,.128f},.0085f,.0070f));m.add(d,dk,.35f,12,.003f,.0015f);if(p.x<0){V o=q-V{.070f,1.215f,.128f};m.add(smax(hypotf(o.x,o.y)-.024f,fabsf(o.z)-.008f,.004f),mt,.2f,12,.002f,.001f);}}
 return m;}
// loose clothes for the hospital, V-neck, a white shirt under it, soft white shoes
static M b_nurse(V p){BSYM const Jo&J=GROWN;float fo=drape(p,q,J);float t=fit(p,q,0);armSkin(m,p,q,J,SK,.5f);KT=1;pants(m,p,q,J,t,WHITE*.98f,fo,.066f,.070f);KT=0;trainer(m,p,q,J,hex(0xffffff),hex(0x8fd0c8),hex(0xf2f2f2));m.add(smax(t-.006f+fo,1.35f-p.y,.01f),hex(0xffffff),.85f,12,.006f,.002f,.05f);m.add(ring(p,{0,1.548f,-.026f},.20f,.0720f,.0680f,.0110f),hex(0xffffff),.85f,12,.006f,.002f);
 KT=1;float b=flare(t-.016f,p,.008f);float v=hem(b+fo,0,p.y,.875f,.012f);if(p.z>-.03f)v=smax(v,(.60f*(p.y-1.42f)+.004f-q.x)*.86f,.006f);m.add(v+cloth_(p),WHITE,.84f,12,.006f,.002f,.05f);m.add(sleeve(p,q,J,.80f,.066f,.074f,fo*.8f)+cloth_(p),WHITE,.84f,LR(4),.045f,.004f,.075f);
 for(int k=0;k<2;k++){if(k&&p.x<0)continue;V c=k?V{.088f,1.300f,0}:V{.098f,.980f,0};V o=q-c;float r=smax(b+fo-.007f,std::max(fabsf(o.x)-(k?.036f:.044f),fabsf(o.y)-(k?.040f:.046f)),.005f);r=smax(r,-p.z+.01f,.004f);m.add(r,WHITE*.97f,.84f,12,.003f,.002f);}
 if(FULL){float in=ss(.4f,.8f,m.tn);if(p.z>0)m.paint(.40f*in*ss(.018f,.016f,fabsf(q.x-.60f*(p.y-1.42f)-.004f))*ss(1.40f,1.42f,p.y+.1f*q.x),WHITE*.70f);}KT=0;waist(m,p,J);
 if(p.x>0){V o=p-V{.100f,1.352f,.115f};m.add(cap(o,{0,-.03f,0},{0,.018f,0},.0050f,.0050f),hex(0xf0b030),.4f,12,.002f,.001f);}return m;}
// thick jacket and trousers with bright bands, rubber boots
static M b_fire(V p){BSYM const Jo&J=GROWN;float fo=1.15f*drape(p,q,J);float t=fit(p,q,.010f);V na=hex(0x2f3a4e),ye=hex(0xf4d23a),si=hex(0xdfe5ea),bk=hex(0x2a2a2e);armSkin(m,p,q,J,SK,1.93f);pants(m,p,q,J,t,na,fo,.070f,.076f);
 auto band=[&](float y,float h){if(!FULL)return;float d=fabsf(y);m.paint(ss(h,h-.002f,d),ye,.5f);m.paint(ss(h*.45f,h*.45f-.002f,d),si,.25f);};
 if(FULL&&p.y<.5f)band(q.y-.315f,.026f);
 {float L=1;V o=q-V{J.an.x,0,J.an.z};V u{o.x-.012f*ss(.02f,.2f,o.z),o.y,o.z};float d=smin(ell(u,{0,.044f,.105f},{.052f,.052f,.094f}),ell(u,{0,.055f,-.012f},{.046f,.062f,.066f}),.05f);d=smin(d,cap(u,{0,.07f,0},{.0f,.235f,.010f},.050f,.066f),.04f);d=smax(d,-(u.y-.004f),.004f);d=smax(d,u.y-.250f,.008f);m.add(d*L,bk,.34f,LR(18),.004f);if(FULL){shift(m,LR(18),LR(10),ss(.085f,.150f,q.y));}float s=smax(smin(ell({u.x,0,u.z},{0,0,.105f},{.055f,1,.098f}),ell({u.x,0,u.z},{0,0,-.012f},{.048f,1,.070f}),.05f),fabsf(u.y-.012f)-.012f,.005f);m.add(s*.9f,hex(0x1c1c20),.6f,LR(18),.002f,.001f);}
 {float b=flare(t-.022f,p,.014f)+fo;float v=hem(b,0,p.y,.860f,.014f);m.add(v+cloth_(p,120,.0012f),na,.86f,12,.008f,.002f,.05f);if(FULL&&p.y>.8f&&q.x<.26f){band(p.y-.925f,.026f);band(p.y-1.255f,.026f);}V e;float s=sleeve(p,q,J,1.90f,.072f,.052f,fo*.8f,&e);M k;(void)k;V c=na;if(FULL){float y=fabsf(dot(q-mix(J.el,J.wr,.52f),norm(J.wr-J.el)));c=mix(c,ye,ss(.024f,.022f,y));c=mix(c,si,ss(.0115f,.0095f,y));}m.add(s+cloth_(p,120,.0012f),c,.8f,LR(4),.045f,.003f,.075f);sleeveW(m,q,J);waist(m,p,J);
  if(p.z>0){float f=smax(b-.006f,q.x-.022f,.004f);f=smax(f,.885f-p.y,.004f);f=smax(f,p.y-1.50f,.004f);m.add(f,na*1.25f,.8f,12,.003f,.002f);for(int i=0;i<4;i++){V o=p-V{0,1.42f-.125f*i,0};float g=smax(b-.013f,std::max(q.x-.036f,fabsf(o.y)-.0085f),.004f);m.add(g,si,.25f,12,.002f,.001f);}}
  for(int i=0;i<1;i++){V o=q-V{.105f,1.045f,0};float r=smax(b-.012f,std::max(fabsf(o.x)-.048f,fabsf(o.y)-.050f),.007f);r=smax(r,-p.z+.01f,.004f);m.add(r,na*1.15f,.86f,12,.004f,.002f);}
  m.add(smax(fabsf(hypotf(p.x,(p.z+.026f)*1.05f)-.080f-.25f*(p.y-1.55f))-.012f,fabsf(p.y-1.553f+.25f*(p.z+.02f))-.032f,.009f),na*1.15f,.86f,12,.012f,.003f);}waist(m,p,J);return m;}
// a light blue shirt with a tie and a dark jumper without sleeves
static M b_driver(V p){BSYM const Jo&J=GROWN;float fo=drape(p,q,J);float t=fit(p,q,0);V sh=hex(0xcfe2f4),nv=hex(0x2f4468);armSkin(m,p,q,J,SK,1.90f);pants(m,p,q,J,t,hex(0x39414f),fo);shoe(m,p,q,J,hex(0x2c2624),hex(0x1c1816));shirt(m,p,q,J,t,fo,sh,1.93f,.039f,true);
 KT=1;KH=.35f;{float kn=DET?knit(atan2f(p.x,p.z)*11,p.y*64,.0032f):0;float v=hem(flare(t-.020f,p,-.002f)+fo,0,p.y,.920f,.012f);if(p.z>-.02f)v=smax(v,.60f*(p.y-1.36f)-q.x,.007f);else v=smax(v,p.y-1.535f,.01f);v=smax(v,q.x-.150f-.02f*ss(1.40f,1.30f,p.y)-.30f*std::max(0.f,1.34f-p.y),.010f);m.add(v+kn,WHITE,.92f,12,.006f,.002f,.05f);if(FULL){float in=ss(.4f,.8f,m.tn);m.paint(.4f*in*ss(.948f,.944f,p.y),WHITE*.75f);}}KT=KH=0;(void)nv;waist(m,p,J);collar(m,p,q,J,sh);
 {V tc=FULL&&fr((p.x+p.y)*22)<.18f?hex(0xf2c24a):hex(0x8c2f3a);float zf=.092f;float b=smax(q.x-.012f-.10f*(1.50f-p.y),std::max(p.y-1.500f,1.30f-p.y),.003f);float s=t+fo;b=smax(b,smax(s-.0165f,-(s-.004f),.003f),.003f);if(p.z<0)b=9;(void)zf;m.add(b,tc,.55f,12,.002f,.001f);V o=p-V{0,1.507f,.066f};m.add(ell(o,{0,0,0},{.021f,.020f,.016f}),tc,.55f,12,.002f,.001f);}return m;}
