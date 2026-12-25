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
 {float t;float b=F.by;float d=bend2(q.x,p.y,{.034f,.306f+b,0},{.085f,.338f+b+.010f*(F.arch-1),0},{.146f,.300f+b,0},&t);float wd=F.brow*(1.f-.62f*t)*ss(-.12f,.10f,t);float th=DET?.0012f*sinf((q.x*.8f+p.y*(1.2f-1.5f*t))*620):0;KS=0;KT=1;float hh=h;m.add(smax(smax(d-wd,hh-.0045f-th,.004f),.04f-p.z,.01f),F.browc,.75f,13,.003f,.0018f,.03f);KS=1;KT=0;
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
 if(FULL){V o=q-J.wr;float u=dot(o,f)/J.hand;V s=norm(V{-.10f,0,1}-f*dot(V{-.10f,0,1},f));float v=dot(o,s)/J.hand;float th=ss(.36f,.50f,v+.10f*(u-.4f))*ss(.30f,.52f,u);shift(m,LR(6),LR(16),ss(-.12f,.12f,u));shift(m,LR(16),LR(22),th);float g=ss(.80f,1.06f,u)*(1-th);shift(m,LR(16),LR(20),g);shift(m,LR(20),LR(24),ss(1.28f,1.46f,u)*(1-th));}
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
