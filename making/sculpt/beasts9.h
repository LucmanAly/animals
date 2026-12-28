// New animals of Step M, second part: desert, beach, dinosaurs. The same house style as beasts7.h and beasts8.h.

// ---- the desert
// a hedgehog: a coat of real spines that lean back, a soft pale face, a pointed nose
static M hedgehog(V p){BSYM bool B=BABY;V f1=B?hex(0xf6e6cb):hex(0xefd9b6),f2=B?hex(0xdcc09a):hex(0xc79f74),s0=B?hex(0x8d6c52):hex(0x5a3f30),s1=hex(0xfff0d4),dk=hex(0x231a19),pk=hex(0xd99a8c);KH=.8f;V g=p,gq=q;p.y+=.10f;q.y+=.10f;
 auto sh=[&](V p,float a=.006f){return shag(p,24,a);};
 V c=f1;if(FULL)c=mix(f2,f1,fur(p,15,.34f));
 float b=ell(p,{0,.40f,-.08f},{.330f,.285f,.49f});m.add(b+sh(p),c,.95f,1,.06f,-1,.12f);
 m.add(tube(p,{0,.42f,.26f},{0,.43f,.38f},{0,.44f,.48f},.255f,.225f)+sh(p),c,.95f,2,.10f,-1,.12f);
 {float h=ell(p,{0,.450f,.500f},{.240f,.222f,.225f});h=smin(h,ell(q,{.110f,.385f,.560f},{.115f,.105f,.125f}),.05f);h=smin(h,cap(p,{0,.415f,.64f},{0,.392f,.850f},.112f,.050f),.07f);h=smin(h,cap(p,{0,.350f,.60f},{0,.345f,.780f},.080f,.040f),.03f);h=smax(h,-sph(q,{.124f,.490f,.672f},.048f),.018f);
  V hc=c;if(FULL){hc=mix(c,f2*.72f,.55f*ss(.10f,.02f,fabsf(len(q-V{.13f,.46f,.66f})-.05f))*ss(.30f,.36f,p.y));hc=mix(hc,f1,.7f*ss(.40f,.33f,p.y));hc=mix(hc,f2*.8f,.45f*ss(.70f,.84f,p.z)*ss(.37f,.41f,p.y));}
  m.add(h+shag(p,30,.004f)*ss(.84f,.72f,p.z),hc,.92f,3,.05f,-1,.10f);lids(m,q,{.118f,.490f,.648f},.048f,.02f,.92f,.88f,f2*.8f,3,.009f);
  KH=0;m.add(smax(ell(p,{0,.412f,.892f},{.046f,.040f,.040f}),-ell(q,{.018f,.402f,.930f},{.010f,.008f,.012f}),.006f),dk,.22f,3,.012f);
  mouth(m,p,{.H={0,.395f,.50f},.C={0,.356f,.660f},.P={0,.350f,.832f},.gap=.0045f,.lip=.015f,.up=.024f,.dn=.018f,.back=.03f,.bow=.8f,.soft=.026f,.tw=.034f,.th=.013f,.open=.95f});
  V e=ry(rz(q-V{.200f,.610f,.500f},-.45f),.45f);if(FULL||len(e)<.3f){float r=ell(e,{0,.030f,0},{.066f,.070f,.028f});r=smax(r,-ell(e,{0,.036f,.026f},{.046f,.050f,.024f}),.010f);m.add(r+shag(p,34,.003f),FULL?mix(f2,pk,.8f*ss(.006f,-.006f,ell(e,{0,.036f,.022f},{.046f,.050f,.024f}))):f2,.85f,LR(16),.022f,-1,.04f);}KH=.8f;}
 // the spines. Each leans back: a point high above the skin belongs to a root further in front
 {V C0{0,.455f,-.13f},R{.385f,.350f,.535f};float d0=ell(p,C0,R);if(FULL||d0<.35f){float up=cl(d0,-.02f,.14f);V w=p-C0;w.z+=.75f*up;w.y+=.20f*up;V u=norm(V{w.x/R.x,w.y/R.y,w.z/R.z});
   float mk=ss(.72f,.52f,u.z-.22f*u.y)*ss(-.42f,-.18f,u.y);Cell k=cell(u*(B?6.6f:7.4f),.75f);float s=cl(1-k.f1*(B?1.55f:1.62f));float H=B?.075f:.105f;float d=d0+.055f*(1-mk)-H*s*mk;
   V sc=s0;if(FULL){float t=up/H;sc=mix(s0,s1,ss(.10f,.42f,s)*.85f);sc=mix(sc,s0*.8f,.65f*ss(.40f,.55f,s)*ss(.72f,.58f,s));sc=mix(sc,s1,ss(.62f,.80f,s));sc=mix(sc,s0,.30f*vn(p*4)*(1-t));sc=mix(c,sc,ss(.15f,.45f,mk));}
   m.add(d*.72f,sc,.62f,p.z>.24f?1:1,.014f,.02f);}}
 MOUTHAT.y-=.10f;MOUTHIN.y-=.10f;m.add(cap(p,{0,.26f,-.54f},{0,.21f,-.66f},.045f,.022f),f2,.9f,12,.03f);p=g;q=gq;
 KH=.4f;for(int j=0;j<2;j++){V a=j?V{.205f,.175f,-.33f}:V{.195f,.175f,.24f},e=j?V{.222f,.062f,-.30f}:V{.208f,.062f,.27f};m.add(rcone(q,a,e,j?.100f:.086f,.054f)+sh(p,.003f),FULL?mix(c,f2*.8f,.5f*ss(.16f,.06f,p.y)):c,.9f,LR(j?8:4),.04f,-1,.06f);paw(m,q,{e.x,0,e.z},.056f,f2*.85f,dk,j?10:6);}
KS=KH=0;return m;}
static M hoglet(V p){BABY=true;M m=hedgehog(p);BABY=false;return m;}

// a chameleon: tall and thin, a helmet on the head, eyes in turrets, hands like mittens, a tail rolled up like a snail
static V chamt(float s,float&r){r=mix(.066f,.020f,s);if(s<.38f){float t=s/.38f;return mix(mix(V{0,.585f,-.44f},V{0,.60f,-.70f},t),mix(V{0,.60f,-.70f},V{0,.40f,-.92f},t),t);}float t=(s-.38f)/.62f,R=.170f*(1-.76f*t),a=-.7854f-t*9.0f;return V{0,.40f-.120f+R*cosf(a),-.92f+.120f+R*sinf(a)};}
static M chameleon(V p){BSYM bool B=BABY;V g1=B?hex(0x8fd04a):hex(0x57b04a),g2=B?hex(0xcdea6e):hex(0x9fd84e),tq=hex(0x25a79c),yl=hex(0xf7dc5a),og=hex(0xf28a3a),cr=hex(0xeef2c0),dk=hex(0x2c5a34);KH=0;KS=.35f;
 auto sk=[&](V p)->float{return scal(p,30,.0034f);};
 auto col=[&](V p,float v){V c=mix(g1,g2,.55f*fbm(p*4)+.30f*v);float w=p.z*12.5f+1.1f*sinf(p.y*5.f)+.8f*vn(p*6);c=mix(c,tq,.80f*ss(.25f,.75f,sinf(w)));float l=ss(.045f,.020f,fabsf(p.y-.665f-.02f*sinf(p.z*9))*(1+.6f*(sinf(w)>0)));c=mix(c,yl,.85f*l*ss(.40f,.34f,p.z)*ss(-.46f,-.40f,p.z));c=mix(c,cr,.75f*ss(.44f,.35f,p.y)*ss(.12f,.02f,q.x));return scalc(p,30,c,dk,.25f);};
 V c=g1;if(FULL)c=col(p,ss(.4f,.8f,p.y));
 float tooth=.35f+.65f*powf(fabsf(cosf(p.z*24.f)),1.5f);
 float b=ell(p,{0,.600f,-.06f},{.172f,.270f,.460f});b=smin(b,ell(p,{0,.560f,-.02f},{.185f,.195f,.36f}),.08f);b-=.045f*tooth*ss(.050f,.005f,q.x)*ss(.72f,.80f,p.y);m.add(b*.9f+sk(p),c,.55f,1,.06f,-1,.12f);
 m.add(tube(p,{0,.650f,.28f},{0,.700f,.38f},{0,.760f,.47f},.185f,.150f)+sk(p),c,.55f,2,.09f,-1,.12f);
 {float h=ell(p,{0,.800f,.510f},{.150f,.155f,.200f});h=smin(h,cap({p.x*1.35f,p.y,p.z},{0,.880f,.43f},{0,1.060f,.250f},.125f,.050f),.07f);h=smin(h,cap(p,{0,.790f,.60f},{0,.735f,.810f},.112f,.074f),.06f);h=smin(h,cap(p,{0,.690f,.52f},{0,.672f,.775f},.095f,.058f),.035f);
  // the helmet has a beaded rim, and a ridge runs from the eye to the nose
  if(DET||FULL){float r1=cap(q,{.085f,.880f,.68f},{.050f,.805f,.850f},.0f,.0f),r2=cap({q.x*1.35f,p.y,p.z},{.085f,.950f,.50f},{.018f,1.090f,.255f},.0f,.0f);h-=.012f*ss(.026f,.006f,std::min(r1,r2))*(.65f+.35f*sinf((p.z+p.y)*90.f));}
  float tr=sph(q,{.128f,.862f,.600f},.092f);h=smin(h,tr,.026f);h=smax(h,-sph(q,{.206f,.866f,.622f},.036f),.012f);
  V hc=c;if(FULL){hc=mix(mix(g1,g2,.4f+.4f*fbm(p*6)),tq,.55f*ss(.90f,1.03f,p.y));hc=mix(hc,yl,.65f*ss(.034f,.012f,cap(q,{.160f,.800f,.52f},{.095f,.752f,.80f},0,0)));hc=mix(hc,cr,.6f*ss(.690f,.640f,p.y));float a=atan2f(p.y-.862f,p.z-.600f);hc=mix(hc,mix(g2,mix(og,yl,.5f+.5f*sinf(a*9)),.75f*ss(.02f,.06f,q.x-.13f)),ss(.018f,.0f,tr));hc=scalc(p,40,hc,dk,.18f);}
  m.add(h+scal(p,40,.0022f),hc,.50f,3,.05f,-1,.09f);lids(m,q,{.196f,.866f,.620f},.036f,.0f,.90f,.88f,yl,3,.009f);
  mouth(m,p,{.H={0,.735f,.44f},.C={0,.712f,.560f},.P={0,.700f,.888f},.gap=.0045f,.lip=.016f,.up=.026f,.dn=.020f,.back=.03f,.bow=.5f,.soft=.030f,.tw=.044f,.th=.016f});}
 // legs: out to the side, then down. The hands are two bundles of fingers
 for(int j=0;j<2;j++){V a=j?V{.095f,.520f,-.30f}:V{.105f,.540f,.22f},k=j?V{.270f,.440f,-.22f}:V{.275f,.450f,.15f},h=j?V{.275f,.235f,-.36f}:V{.285f,.245f,.26f},f=j?V{.262f,.075f,-.30f}:V{.268f,.075f,.27f};int b1=LR(j?8:4),b2=LR(j?10:6);
  m.add(smin(rcone(q,a,k,.092f,.052f),rcone(q,k,h,.052f,.044f),.03f)+sk(p),c,.55f,b1,.05f,-1,.07f);m.add(rcone(q,h,f,.044f,.042f)+sk(p),FULL?mix(c,g2,.4f):c,.55f,b2,.02f,-1,.04f);
  V o=q-V{f.x,0,f.z};m.add(smax(smin(cap(o,{-.012f,.050f,.02f},{-.045f,.028f,.115f},.036f,.028f),cap(o,{.012f,.050f,.02f},{.060f,.028f,.095f},.036f,.028f),.012f),-o.y,.008f),FULL?mix(g2,yl,.35f):g2,.5f,b2,.025f);for(int i=0;i<2;i++){V t=i?V{.066f,.022f,.122f}:V{-.050f,.022f,.142f};m.add(ell(o,t,{.013f,.011f,.022f}),cr,.4f,b2,.006f);}}
 // the tail
 {float d=1e9f,sb=0,r;V o=chamt(0,r);float r0=r;for(int i=1;i<=40;i++){float s=i/40.f;V e=chamt(s,r);float h,x=capt(p,o,e,h)-mix(r0,r,h);if(x<d){d=x;sb=(i-1+h)/40;}o=e;r0=r;}V tc=c;if(FULL){tc=mix(mix(g1,g2,.4f),tq,.80f*ss(.1f,.7f,sinf(sb*52.f)));tc=mix(tc,yl,.35f*ss(.6f,1.f,sb));tc=scalc(p,30,tc,dk,.22f);}m.add(d+sk(p),tc,.55f,sb<.34f?12:13,sb<.34f?.05f:.004f,-1,.10f);}
 KS=KH=0;return m;}
static M chamkid(V p){BABY=true;M m=chameleon(p);BABY=false;return m;}

// ---- the beach
// a gull: white, grey wings with black tips, a yellow bill with a red spot
static M gull(V p){BSYM V w1=hex(0xfffefb),w2=hex(0xe4e7ec),g1=hex(0x9aa6b6),g2=hex(0xc3ccd8),bk=hex(0x26262c),yl=hex(0xffc93a),yl2=hex(0xf7a928),rd=hex(0xe8402c),pk=hex(0xf0a097);KH=.7f;
 auto fz=[&](V p,float a){return DET?-a*fur({p.x*1.1f,p.y*.9f,p.z*.6f},24,.4f):0;};
 float an=atan2f(p.x,p.y-.68f),fv=FULL||DET?plume(an*.32f,-p.z*.95f+.2f*(1-p.y),7.f):0;V bc=FULL?mix(w2,w1,ss(.10f,.6f,fv)):w1;if(FULL)bc=mix(bc,w1,.6f*ss(.10f,.35f,p.z));
 float b=ell(rx(p-V{0,.700f,-.06f},-.10f),{0,0,0},{.310f,.285f,.500f});b=smin(b,ell(p,{0,.765f,.22f},{.265f,.285f,.24f}),.13f);b=smin(b,cap(p,{0,.74f,-.36f},{0,.80f,-.66f},.185f,.050f),.14f);m.add(b-(DET?.006f*fv*ss(.40f,.12f,p.z):0)+fz(p,.004f),bc,.82f,1,.06f,-1,.16f);
 V nc=FULL?mix(w1,w2,.45f*(1-fur({p.x,p.y,p.z*.8f},17,.35f))):w1;m.add(tube(p,{0,.88f,.28f},{0,1.03f,.40f},{0,1.18f,.38f},.200f,.155f)+fz(p,.007f),nc,.85f,2,.13f,-1,.15f);
 {float h=ell(p,{0,1.290f,.420f},{.196f,.186f,.208f});h=smin(h,ell(q,{.085f,1.235f,.490f},{.108f,.100f,.115f}),.06f);h=smax(h,-sph(q,{.142f,1.325f,.545f},.050f),.018f);m.add(h+fz(p,.005f)*ss(.05f,.09f,len(q-V{.142f,1.325f,.535f})),nc,.85f,3,.08f,-1,.10f);lids(m,q,{.136f,1.325f,.526f},.050f,.0f,.93f,.90f,mix(rd,yl,.35f),3,.007f);
  KH=0;float z=cl((p.z-.560f)/.380f,-.2f,1.15f),y0=1.236f-.012f*z-.050f*z*z*z*z,hi=.062f*sqrtf(cl(1-.92f*z*z*z))+.006f,lo=(.050f+.014f*expf(-(z-.70f)*(z-.70f)/.012f))*(1-.72f*z*z),w=.052f*(1-.62f*z);float yy=p.y-y0,rr=yy>0?yy/hi:yy/lo;float d=(sqrtf(p.x*p.x/(w*w)+rr*rr)-1)*w*.72f;d=smax(d,fabsf(p.z-.735f)-.205f-.012f*ss(-.02f,.02f,yy),.035f);
  V uc=yl;if(FULL){uc=mix(yl,yl2,.6f*ss(.2f,.9f,z));uc=mix(uc,rd,.95f*ss(.034f,.022f,len(V{0,(yy+.030f)*1.1f,p.z-.835f})));uc=mix(uc,hex(0xfff0c0),.35f*ss(.86f,1.f,z));uc=mix(uc,bk,.7f*ss(.013f,.006f,len(V{(q.x-.030f)*.6f,(yy-.024f)*1.6f,(p.z-.700f)*.5f})));}m.add(d,uc,.32f,3,.014f,.007f);
  Mo mo{.H={0,1.232f,.520f},.C={0,1.232f,.610f},.P={0,1.205f,.945f},.gap=.0042f,.lip=.013f,.up=.020f,.dn=.016f,.back=.010f,.soft=.022f,.deep=.18f,.hb=.03f,.hf=.05f,.tw=.022f,.th=.009f,.tl=.10f};mo.in=V{.92f,.50f,.40f};mo.open=.92f;bill(m,p,mo);MOUTHAT=V{0,1.222f,.765f};MOUTHR=.21f;FREACH=V{.12f,.10f,.21f};}
 // folded wings: grey, a white edge, long black fingers with white spots crossed over the tail
 KH=.7f;{V e=ry(rz(rx(q-V{.262f,.790f,-.10f},-.05f),-.18f),-.08f);float g=ell(e,{0,0,0},{.062f,.185f,.37f});g=smin(g,cap({e.x*1.7f,e.y,e.z},{-.03f,.030f,-.20f},{-.23f,.060f,-.70f},.105f,.022f),.06f);float row=0;V wc=g1;if(FULL||DET){float s=ss(-.02f,-.14f,e.z);float a=plume(e.y+.2f*e.z,.6f-e.z,7.5f),l=fr(e.y*11.f+1.0f*e.z);row=mix(a,ss(.0f,.85f,l)*ss(1.f,.88f,l),s);wc=mix(g1,g2,.7f*row);wc=mix(wc,w1,.9f*ss(-.085f,-.115f,e.y+.10f*e.z)*ss(-.38f,-.28f,e.z));float tip=ss(-.36f,-.42f,e.z-.25f*e.y);wc=mix(wc,mix(bk,bk*1.7f,.5f*row),tip);wc=mix(wc,w1,tip*ss(.022f,.012f,len(V{0,e.y-.040f,fr((e.z+.70f)*7.f)/7.f-.07f})));}m.add(g-(DET?.009f*row:0),wc,.8f,LR(16),.020f,-1,.06f);}
 for(int i=0;i<5;i++){float a=(i-2)*.15f;V o{sinf(a)*.08f,.76f,-.54f},e{sinf(a)*.36f,.800f-.02f*fabsf(i-2.f),-.92f};float u,d=capt(p,o,e,u);V nn=norm(cross(e-o,V{1,0,0}));float th=fabsf(dot(p-mix(o,e,u),nn));m.add(smax(d-.062f*sinf(cl(u*.70f+.22f)*3.14f),th-.012f,.012f),FULL?mix(w1,w2,.6f*vn(p*14)):w1,.8f,12,.02f);}
 KH=.4f;m.add(cap(q,{.120f,.52f,-.02f},{.128f,.36f,.01f},.105f,.050f),w1,.85f,LR(8),.06f);KH=0;m.add(cap(q,{.128f,.38f,.01f},{.132f,.06f,.03f},.036f,.032f)+(DET?.002f*sinf(p.y*160):0)-.010f*ss(.05f,.0f,fabsf(p.y-.22f)),pk,.5f,LR(10),.02f);
 {V o=q-V{.132f,.026f,.03f};float a=atan2f(o.x,o.z+.02f),r=hypotf(o.x,o.z+.02f);float R=.200f*(1-.13f*(.5f+.5f*cosf(a*2*3.14159f/.52f+3.14159f)));m.add(smax(smax(r-R,fabsf(a)*r-.60f*r,.02f),fabsf(o.y+.006f)-.012f,.012f),pk,.45f,LR(10),.015f);for(int i=0;i<3;i++){float g=(i-1)*.50f;m.add(cap(o,{0,.012f,0},{sinf(g)*.178f,.0f,cosf(g)*.178f},.025f,.016f),mix(pk,rd,.15f),.45f,LR(10),.014f);}}
 KS=KH=0;return m;}
// its chick: grey down with dark spots
static M gullchick(V p){BSYM V g1=hex(0xa79d92),g2=hex(0xe6dccd),dk=hex(0x4d443f),bb=hex(0x5c5358),pk=hex(0xe0a094);KH=1;auto fz=[&](V p,float a){return -a*fur(p,19,.6f)-(DET?.006f*fur(p,42,.6f):0);};
 V c=g1;if(FULL){c=mix(g1,g2,.60f*fur(p,15,.7f)+.35f*ss(.60f,.30f,p.y));Cell k=cell(p*6.2f,.9f);c=mix(c,dk,.70f*ss(.36f,.24f,k.f1)*(k.id>.30f)*ss(.38f,.52f,p.y));}
 float b=ell(rx(p-V{0,.46f,-.05f},-.15f),{0,0,0},{.305f,.275f,.40f});m.add(b+fz(p,.017f),c,.95f,1,.05f,-1,.14f);m.add(cap(p,{0,.58f,.18f},{0,.80f,.22f},.185f,.160f)+fz(p,.02f),c,.95f,2,.10f,-1,.12f);
 {float h=ell(p,{0,.985f,.240f},{.242f,.228f,.245f});h=smin(h,ell(q,{.105f,.925f,.310f},{.122f,.108f,.128f}),.06f);h=smax(h,-sph(q,{.174f,1.022f,.398f},.060f),.022f);m.add(h+fz(p,.013f)*ss(.05f,.10f,len(q-V{.168f,1.022f,.383f}))*ss(.50f,.44f,p.z),c,.95f,3,.09f,-1,.12f);lids(m,q,{.164f,1.022f,.376f},.060f,.05f,.90f,.88f,g2,3,.008f);
  KH=0;float z=cl((p.z-.430f)/.23f,-.2f,1.12f),y0=.932f-.012f*z-.020f*z*z*z,hi=.054f*sqrtf(cl(1-.95f*z*z))+.008f,lo=.044f*(1-.62f*z*z),w=.046f*(1-.55f*z);float yy=p.y-y0,rr=yy>0?yy/hi:yy/lo;float d=(sqrtf(p.x*p.x/(w*w)+rr*rr)-1)*w*.70f;d=smax(d,fabsf(p.z-.545f)-.120f,.03f);m.add(d,FULL?mix(bb,pk,.75f*ss(.60f,.80f,z)):bb,.4f,3,.014f,.006f);
  Mo mo{.H={0,.930f,.390f},.C={0,.929f,.468f},.P={0,.914f,.672f},.gap=.0036f,.lip=.011f,.up=.014f,.dn=.012f,.back=.012f,.soft=.016f,.deep=.16f,.hb=.025f,.hf=.04f,.tw=.018f,.th=.007f,.tl=.06f};mo.in=V{.92f,.55f,.40f};mo.open=.95f;bill(m,p,mo);MOUTHAT=V{0,.924f,.560f};MOUTHR=.14f;FREACH=V{.09f,.08f,.14f};}
 KH=1;m.add(ell(rx(q-V{.292f,.52f,-.06f},-.2f),{0,0,0},{.050f,.110f,.185f})+fz(p,.02f),c,.95f,LR(16),.02f);m.add(cap(p,{0,.52f,-.38f},{0,.55f,-.48f},.09f,.035f)+fz(p,.02f),c,.95f,12,.05f);
 KH=0;m.add(cap(q,{.115f,.26f,0},{.122f,.05f,.02f},.034f,.028f),pk*.85f,.5f,LR(8),.02f);{V o=q-V{.122f,.022f,.02f};float a=atan2f(o.x,o.z+.02f),r=hypotf(o.x,o.z+.02f);float R=.155f*(1-.13f*(.5f+.5f*cosf(a*2*3.14159f/.52f+3.14159f)));m.add(smax(smax(r-R,(fabsf(a)-.60f)*r,.02f),fabsf(o.y)-.012f,.012f),pk*.85f,.5f,LR(8),.015f);}
 KS=KH=0;return m;}

// a sea otter, sculpted the way it lives: on its back in the water (y = 0 is the surface), head up at the back end, looking over its belly to the front
static M otter(V p){BSYM bool B=BABY;V b1=B?hex(0x9a7448):hex(0x5c4030),b2=B?hex(0xd9b27a):hex(0x946c4c),f1=B?hex(0xe3c596):hex(0xd8bd98),f2=B?hex(0xfff0cf):hex(0xf8e8cd),dk=hex(0x241b1a),pw=hex(0x4a3630);KH=1;
 auto sh=[&](V p,float a){return shag(p,18,a)-(B?.010f*fur(p,14,.5f):0);};float A=B?.010f:.011f;
 V c=b1;if(FULL){c=mix(b1,b2,.75f*fur(p,13,.34f)+.12f*vn(p*3));c=mix(c,mix(f1,f2,fur(p,13,.34f)),.75f*ss(-.12f,-.40f,p.z+.05f*vn(p*6))*ss(.02f,.14f,p.y));}
 float b=ell(p,{0,.020f,.06f},{.300f,.240f,.62f});b=smin(b,ell(p,{0,.050f,-.26f},{.285f,.240f,.33f}),.12f);b=smin(b,ell(p,{0,.010f,.40f},{.255f,.215f,.30f}),.10f);m.add(b+sh(p,A),c,.88f,1,.08f,-1,.16f);
 V fc=f1;if(FULL)fc=mix(f1,f2,fur(p,15,.34f));
 m.add(tube(p,{0,.080f,-.46f},{0,.120f,-.66f},{0,.300f,-.70f},.235f,.205f)+sh(p,A),fc,.88f,2,.12f,-1,.14f);
 {float h=ell(p,{0,.460f,-.690f},{.262f,.238f,.236f});h=smin(h,ell(q,{.120f,.395f,-.600f},{.135f,.125f,.135f}),.06f);h=smin(h,ell(q,{.062f,.385f,-.480f},{.088f,.072f,.082f}),.035f);h=smin(h,ell(p,{0,.325f,-.530f},{.090f,.060f,.095f}),.035f);h=smin(h,ell(p,{0,.450f,-.485f},{.070f,.060f,.070f}),.04f);h=smax(h,-sph(q,{.122f,.515f,-.482f},.052f),.020f);
  V hc=fc;if(FULL){hc=mix(fc,b1,.30f*ss(.60f,.70f,p.y));hc=mix(hc,f1*.72f,.45f*ss(.04f,.0f,fabsf(len(q-V{.116f,.515f,-.50f})-.060f)));for(int i=0;i<3;i++)for(int j=0;j<3;j++)hc=mix(hc,dk,.55f*ss(.008f,.003f,hypotf(q.x-(.060f+.024f*j),p.y-(.398f-.020f*i-.004f*j)))*(p.z>-.46f));}
  m.add(h+shag(p,30,.005f)*ss(-.44f,-.52f,p.z),hc,.86f,3,.06f,-1,.11f);lids(m,q,{.116f,.515f,-.508f},.052f,.03f,.92f,.88f,f1*.8f,3,.010f);
  KH=0;{V o=p-V{0,.445f,-.408f};float n=smax(ell(o,{0,0,0},{.058f,.038f,.034f}),-ell(V{fabsf(o.x),o.y,o.z},{.030f,-.010f,.034f},{.014f,.010f,.012f}),.006f);m.add(n,dk,.24f,3,.012f);}if(FULL)m.paint(ss(.005f,.002f,q.x)*ss(.345f,.358f,p.y)*ss(.420f,.408f,p.y)*(p.z>-.45f),dk);
  mouth(m,p,{.H={0,.400f,-.660f},.C={0,.348f,-.560f},.P={0,.343f,-.402f},.gap=.0045f,.lip=.016f,.up=.030f,.dn=.024f,.back=.03f,.bow=.6f,.soft=.030f,.tw=.040f,.th=.016f,.open=.95f});whisk(m,q,{.098f,.385f,-.425f},4,.150f,hex(0xfffaf0));KH=1;}
 {V e=rz(q-V{.232f,.590f,-.720f},-.75f);m.add(smax(ell(e,{0,.018f,0},{.046f,.050f,.026f}),-ell(e,{0,.024f,.024f},{.030f,.034f,.018f}),.010f)+shag(p,30,.003f),FULL?mix(b1,b2,.4f):b1,.85f,LR(16),.022f,-1,.04f);}
 // arms folded on the chest, round dark paws
 m.add(smin(rcone(q,{.225f,.110f,-.32f},{.310f,.190f,-.12f},.105f,.078f),rcone(q,{.310f,.190f,-.12f},{.225f,.265f,-.02f},.078f,.064f),.04f)+sh(p,.006f),c,.88f,LR(4),.04f,-1,.07f);
 KH=.4f;m.add(rcone(q,{.225f,.265f,-.02f},{.130f,.295f,.02f},.066f,.062f)+shag(p,28,.003f),FULL?mix(pw,b1,.35f*fur(p,20,.4f)):pw,.8f,LR(6),.03f,-1,.05f);for(int i=0;i<3;i++)m.add(sph(q,{.100f-.004f*i,.290f+.012f*(i==1),-.022f+.042f*i},.030f),pw,.75f,LR(6),.014f);
 // back flippers: they stick out of the water
 KH=1;m.add(rcone(q,{.135f,.010f,.60f},{.170f,.075f,.80f},.135f,.080f)+sh(p,.007f),c,.88f,LR(8),.06f,-1,.08f);KH=.3f;{V o=rx(q-V{.182f,.200f,.880f},-.42f);float x=o.x,y=o.y;float w=.060f+.050f*ss(-.12f,.14f,y);float d=smax(smax(fabsf(x)-w,fabsf(y)-.165f+.05f*powf(fabsf(x)/.11f,2.f),.05f),fabsf(o.z)-.026f+.007f*(DET||FULL?ss(.35f,.9f,fabsf(sinf(x*32.f)))*ss(-.06f,.05f,y):0),.020f);m.add(d,FULL?mix(pw,b1,.5f*ss(.05f,-.10f,y)):pw,.7f,LR(10),.04f,-1,.05f);}
 KH=1;m.add(tube(p,{0,-.030f,.62f},{0,-.050f,.86f},{0,-.020f,1.10f},.120f,.050f)+sh(p,.007f),c,.88f,p.z>.86f?13:12,p.z>.86f?.004f:.05f,-1,.10f);KS=KH=0;return m;}
static M otterpup(V p){BABY=true;M m=otter(p);BABY=false;return m;}

// ---- the time of the dinosaurs
// Parasaurolophus: a broad bill for leaves and a long hollow crest that it blew like a horn
static M para(V p){BSYM bool B=BABY;V t1=B?hex(0x6fc4b4):hex(0x2f9c93),t2=B?hex(0xb4e6d4):hex(0x7fd0bd),cr=hex(0xfbf0cf),dk=B?hex(0x3f9488):hex(0x17686a),og=hex(0xff9a3c),rd=hex(0xe8583a),bl=hex(0xe9c98c),nl=hex(0x5e5344);KS=KH=0;
 auto wr=[&](V p)->float{return scal(p,20,.0040f);};float ro=.64f;
 auto col=[&](float u,V p){V c=mix(t1,t2,.75f*fbm(p*2.6f));float w=p.z*8.5f+1.4f*vn(p*3);c=mix(c,dk,.70f*ss(.35f,.80f,sinf(w))*ss(-.05f,.45f,u));c=mix(c,cr,.90f*ss(-.18f,-.62f,u+.25f*(vn(p*5)-.5f)));return scalc(p,20,c,dk,.24f);};
 V c=t1;if(FULL)c=col((p.y-1.24f-.06f*p.z)/.44f,p);
 float b=ell(rx(p-V{0,1.24f,-.16f},-.10f),{0,0,0},{.345f,.420f,.680f});b=smin(b,ell(p,{0,1.26f,.34f},{.270f,.330f,.290f}),.14f);b=smin(b,ell(q,{.08f,1.20f,-.44f},{.275f,.360f,.320f}),.12f);m.add(b+wr(p),c,ro,1,.12f,-1,.20f);
 chain(m,p,{0,1.22f,-.70f},{0,1.18f,-1.36f},{0,1.02f,-2.12f},.275f,.040f,{0,.36f,.68f,1},{12,15,13},ro,.12f,.20f,.28f,[&](float u,float){return col(u,p);},wr);
 m.add(tube(p,{0,1.38f,.40f},{0,1.52f,.72f},{0,1.84f,.80f},.250f,.150f)+wr(p),FULL?col(ss(1.0f,.55f,p.z+.25f*(1.5f-p.y))*1.4f-.55f,p):t1,ro,2,.14f,-1,.20f);
 {float h=ell(p,{0,1.950f,.905f},{.170f,.168f,.215f});h=smin(h,ell(q,{.080f,1.875f,.930f},{.095f,.100f,.140f}),.05f);h=smin(h,cap(p,{0,1.915f,1.02f},{0,1.830f,1.310f},.125f,.088f),.07f);h=smin(h,ell({p.x,p.y+.10f*p.x*p.x*4,p.z},{0,1.805f,1.400f},{.135f,.058f,.115f}),.045f);h=smin(h,cap(p,{0,1.795f,.98f},{0,1.745f,1.340f},.080f,.058f),.030f);h=smin(h,ell(p,{0,1.735f,1.390f},{.105f,.036f,.095f}),.03f);
  V e{.132f,1.985f,1.010f};h=smax(h,-sph(q,{.150f,1.985f,1.026f},.052f),.020f);h=smax(h,-ell(q,{.052f,1.862f,1.395f},{.016f,.013f,.026f}),.010f);
  V hc=t1;if(FULL){hc=mix(t1,t2,.35f+.5f*fbm(p*5));hc=mix(hc,cr,.80f*ss(1.850f,1.780f,p.y+.02f*vn(p*8)));hc=mix(hc,og,.60f*ss(.060f,.0f,cap(q,{.150f,1.955f,.88f},{.120f,2.080f,.74f},.0f,.0f)));hc=mix(hc,bl,.90f*ss(1.285f,1.335f,p.z+.3f*(p.y-1.80f)));hc=scalc(p,28,hc,dk,.20f*ss(1.34f,1.26f,p.z));}
  m.add(h+scal(p,28,.0026f)*ss(1.34f,1.26f,p.z),hc,ro,3,.05f,-1,.10f);lids(m,q,e,B?.058f:.052f,-.02f,.95f,.88f,mix(t1,dk,.35f),3,.010f);
  // the crest: a bent tube, flattened, red and orange stripes
  {float t;V P{p.x*1.30f,p.y,p.z};float d=B?tube(P,{0,2.050f,.880f},{0,2.180f,.760f},{0,2.230f,.600f},.110f,.070f,&t):tube(P,{0,2.050f,.880f},{0,2.330f,.660f},{0,2.460f,.160f},.118f,.070f,&t);V cc=og;if(FULL){float w=sinf(t*(B?11.f:21.f)+.6f);cc=mix(mix(og,hex(0xffc65a),.4f*vn(p*8)),rd,.90f*ss(-.1f,.45f,w));cc=mix(hc,cc,ss(.04f,.20f,t));cc=scalc(p,28,cc,rd*.7f,.18f);}m.add(d*.85f+scal(p,28,.0026f),cc,ro,3,.055f,-1,.05f);}
  mouth(m,p,{.H={0,1.855f,.93f},.C={0,1.795f,1.100f},.P={0,1.772f,1.505f},.gap=.0055f,.lip=.018f,.up=.034f,.dn=.024f,.back=.04f,.soft=.034f,.tw=.058f,.th=.018f,.open=.92f});}
 V lc=c;if(FULL)lc=scalc(p,20,mix(mix(t1,t2,.75f*fbm(p*3)),dk,.40f*ss(.55f,.1f,p.y)),dk,.24f);
 limb(m,p,q,{.215f,1.10f,.36f},{.262f,.78f,.28f},{.262f,.44f,.38f},{.262f,.11f,.37f},.150f,.086f,.076f,.074f,lc,ro,4,6,false,wr);limb(m,p,q,{.225f,1.14f,-.38f},{.320f,.82f,-.16f},{.275f,.48f,-.48f},{.275f,.12f,-.38f},.290f,.150f,.112f,.108f,lc,ro,8,10,true,wr);
 stump(m,q,{.262f,0,.37f},.090f,lc,nl,6,3);stump(m,q,{.275f,0,-.38f},.130f,lc,nl,10,3);
 KS=KH=0;return m;}
static M parakid(V p){BABY=true;M m=para(p);BABY=false;return m;}

// Pteranodon: a flying reptile, not a dinosaur. Head and neck are the same for the one that stands and the one that flies; O moves them
static void pterah(M&m,V p,V q,V O,bool B,V b1,V b2,V wh,V og,V rd,V dk){V P=p-O,Q=q-O;KH=.8f;
 float h=ell(P,{0,0,0},{.150f,.142f,.190f});h=smin(h,ell(Q,{.070f,-.050f,.040f},{.085f,.085f,.115f}),.04f);h=smax(h,-sph(Q,{.118f,.036f,.092f},.044f),.016f);V hc=wh;if(FULL){hc=mix(wh,b2,.35f*(1-fur(p,18,.35f)));hc=mix(hc,b1,.80f*ss(.03f,.10f,P.y)*ss(.15f,.05f,Q.x));hc=mix(hc,og,.75f*ss(.030f,.010f,fabsf(len(Q-V{.105f,.036f,.075f})-.066f)));}
 m.add(h+shag(p,26,.005f)*ss(.16f,.06f,P.z),hc,.88f,3,.05f,-1,.09f);lids(m,Q,{.108f,.036f,.076f},B?.050f:.044f,.0f,.92f,.90f,og,3,.008f);KH=0;
 // crest: a thin blade that runs back
 {float t;V A{0,.090f,.040f},E=B?V{0,.260f,-.260f}:V{0,.440f,-.660f};V X{P.x*2.6f,P.y,P.z};float d=tube(X,A,mix(A,E,.5f)+V{0,B?.03f:.07f,0},E,B?.090f:.105f,.030f,&t);V cc=rd;if(FULL){cc=mix(og,rd,ss(.0f,.55f,t));cc=mix(cc,hex(0xffd36a),.55f*ss(.3f,.9f,sinf(t*16.f+P.y*8)));cc=mix(cc,b1,.8f*ss(.86f,.97f,t));}m.add(d*.55f,cc,.5f,3,.030f,-1,.03f);}
 // bill: long, pointed, no teeth
 float L=B?.46f:.74f,z=cl((P.z-.120f)/L,-.2f,1.12f),y0=-.022f-.030f*z,hi=.075f*(1-.86f*z)+.004f,lo=.062f*(1-.84f*z)+.004f,w=.066f*(1-.84f*z)+.004f;float yy=P.y-y0,rr=yy>0?yy/hi:yy/lo;float d=(sqrtf(p.x*p.x/(w*w)+rr*rr)-1)*w*.72f;d=smax(d,fabsf(P.z-(.120f+L*.5f))-L*.5f-.02f,.04f);
 V uc=og;if(FULL){uc=mix(hex(0xffc95c),og,ss(.0f,.45f,z));uc=mix(uc,rd,.45f*ss(.55f,1.f,z));uc=mix(uc,dk,.35f*ss(.004f,-.012f,yy)*ss(.2f,.6f,z));}m.add(d,uc,.36f,3,.016f,.008f);
 Mo mo{.H=O+V{0,-.030f,.060f},.C=O+V{0,-.030f,.190f},.P=O+V{0,-.048f,.120f+L},.gap=.0045f,.lip=.012f,.up=.026f,.dn=.020f,.back=.012f,.soft=.026f,.deep=.18f,.hb=.03f,.hf=.05f,.tw=.026f,.th=.010f,.tl=.16f};mo.in=V{.90f,.46f,.40f};mo.open=.75f;bill(m,p,mo);MOUTHAT=O+V{0,-.036f,.150f+L*.5f};MOUTHR=L*.5f+.05f;FREACH=V{.11f,.12f,L*.5f+.05f};}
#define PTCOL V b1=B?hex(0x7f9cb8):hex(0x4f7396),b2=B?hex(0xb8cede):hex(0x8fb0c9),wh=hex(0xfff8ea),og=hex(0xffa23a),rd=hex(0xe5482f),dk=hex(0x2f4560),mb=B?hex(0xe9b894):hex(0xe08a6a);
static M ptera(V p){BSYM bool B=BABY;PTCOL KH=.8f;auto sh=[&](V p,float a=.009f){return shag(p,20,a);};
 V c=wh;if(FULL){float u=(p.y-.78f)*.5f-(p.z+.02f)*.85f;c=mix(mix(wh,b2,.25f*fur(p,14,.34f)),mix(b1,b2,.7f*fur(p,14,.34f)),ss(-.02f,.14f,u+.05f*vn(p*6)));}
 float b=ell(rx(p-V{0,.790f,-.06f},-.75f),{0,0,0},{.215f,.225f,.390f});b=smin(b,ell(p,{0,.92f,.08f},{.215f,.200f,.190f}),.10f);m.add(b+sh(p),c,.92f,1,.07f,-1,.14f);
 m.add(tube(p,{0,1.00f,.14f},{0,1.18f,.28f},{0,1.38f,.25f},.160f,.118f)+sh(p),c,.92f,2,.11f,-1,.14f);pterah(m,p,q,{0,1.500f,.330f},B,b1,b2,wh,og,rd,dk);
 // the folded wing is also the front leg: arm down and back, forearm down to the hand, the long finger folded up behind with its skin
 KH=0;V S{.170f,.93f,.10f},E{.325f,.62f,-.14f},W{.335f,.215f,.260f};V wc=b1;if(FULL)wc=mix(b1,b2,.5f*fbm(p*7));KH=.5f;
 m.add(rcone(q,S,E,.098f,.060f)+sh(p,.005f),wc,.85f,LR(4),.06f,-1,.09f);KH=0;m.add(rcone(q,E,W,.058f,.044f),wc,.75f,LR(6),.03f,-1,.05f);
 {V T_{.350f,1.12f,-.80f};V a=norm(T_-W);float L=len(T_-W);V o=q-W;float t=dot(o,a)/L;V n=norm(cross(a,V{1,0,0}));if(n.y>0)n=n*-1.f;float s=dot(o,n),tc=cl(t);float x=o.x-(T_.x-W.x)*tc;float fg=hypotf(s,x);float k=std::max(0.f,std::max(-t,t-1))*L;float dF=hypotf(fg,k)-mix(.042f,.014f,tc);
  float w=.300f*powf(sinf(3.14159f*cl(powf(tc,.72f))),.8f);float dM=smax(smax(-s,s-w,.01f),smax(fabsf(x+.030f*sinf(s*9))-.013f,k-.002f,.01f),.012f);
  V mc=mb;if(FULL){mc=mix(mix(b1,mb,ss(.0f,.10f,s)),hex(0xffd9a8),.45f*ss(.55f,.95f,s/std::max(w,.02f)));mc=mix(mc,dk,.22f*ss(.5f,1.f,sinf(t*34+s*10)));}m.add(dM,mc,.6f,LR(6),.02f);m.add(dF,wc,.7f,LR(6),.012f);}
 // the hand on the ground: three short fingers
 m.add(rcone(q,W,{.335f,.060f,.290f},.044f,.040f),wc,.7f,LR(6),.02f);for(int i=0;i<3;i++){float g=(i-1)*.60f;m.add(smax(cap(q,{.335f,.045f,.290f},{.335f+sinf(g)*.095f,.018f,.290f+cosf(g)*.105f},.030f,.018f),-p.y,.006f),i==1?dk:mix(wc,dk,.5f),.55f,LR(6),.014f);}
 // back legs
 KH=.6f;m.add(smin(rcone(q,{.110f,.60f,-.24f},{.175f,.40f,-.13f},.115f,.062f),rcone(q,{.175f,.40f,-.13f},{.155f,.235f,-.30f},.060f,.040f),.04f)+sh(p,.005f),c,.9f,LR(8),.05f,-1,.08f);KH=0;m.add(rcone(q,{.155f,.235f,-.30f},{.155f,.050f,-.240f},.038f,.034f),mix(og,mb,.5f),.6f,LR(10),.02f,-1,.04f);for(int i=0;i<3;i++){float g=(i-1)*.45f;m.add(smax(cap(q,{.155f,.040f,-.240f},{.155f+sinf(g)*.110f,.018f,-.240f+cosf(g)*.135f},.028f,.016f),-p.y,.006f),mix(og,mb,.5f),.55f,LR(10),.014f);}
 m.add(cap(p,{0,.52f,-.34f},{0,.42f,-.50f},.055f,.020f)+sh(p,.006f),c,.9f,12,.05f);KS=KH=0;return m;}
static M pterakid(V p){BABY=true;M m=ptera(p);BABY=false;return m;}
// the same animal in the air, wings out. Bones: 4/5 shoulder, 6/7 wrist
static M pteraf(V p){BSYM bool B=false;PTCOL KH=.8f;auto sh=[&](V p,float a=.009f){return shag(p,20,a);};
 V c=wh;if(FULL)c=mix(mix(wh,b2,.25f*fur(p,14,.34f)),mix(b1,b2,.7f*fur(p,14,.34f)),ss(-.04f,.08f,p.y-.70f+.05f*vn(p*6)));
 float b=ell(p,{0,.70f,-.10f},{.215f,.200f,.420f});m.add(b+sh(p),c,.92f,1,.07f,-1,.14f);m.add(tube(p,{0,.73f,.24f},{0,.78f,.46f},{0,.90f,.56f},.160f,.120f)+sh(p),c,.92f,2,.11f,-1,.14f);pterah(m,p,q,{0,.985f,.680f},B,b1,b2,wh,og,rd,dk);
 KH=0;{float x=q.x;V wc=b1;if(FULL)wc=mix(b1,b2,.5f*fbm(p*7));auto fy=[&](float x){return .760f+.05f*sinf(cl(x/2.3f)*3.14159f);};V S{.14f,.75f,.10f},W{.80f,fy(.80f),.34f},T_{2.22f,fy(2.22f),-.42f};
  float lead=x<.80f?mix(.10f,.34f,cl((x-.14f)/.66f)):mix(.34f,-.42f,powf(cl((x-.80f)/1.42f),1.35f)),u=cl(x/2.22f),trail=mix(-.46f,-.44f,u)+.20f*sinf(3.14159f*cl(u*1.02f));float yy=p.y-fy(x);
  float d=smax(smax(p.z-lead,trail-p.z,.03f)*.8f,x-2.22f,.02f);d=smax(d,fabsf(yy)-.014f,.012f);d=smax(d,.05f-x,.02f);int bn=LR(x>.82f?6:4);V mc=mb;if(FULL){float s=(p.z-trail)/std::max(.05f,lead-trail);mc=mix(mb,b1,ss(.62f,.92f,s));mc=mix(mc,hex(0xffd9a8),.55f*ss(.30f,.05f,s));mc=mix(mc,dk,.18f*ss(.5f,1.f,sinf(x*17+p.z*5)));mc=mix(mc,b1,.55f*ss(1.5f,2.1f,x));}
  m.add(d,mc,.6f,bn,.03f,-1,.16f);float a=rcone(q,S,W,.085f,.050f);m.add(a,wc,.75f,LR(4),.03f,-1,.10f);float t,f=bez(q,W,{1.55f,fy(1.5f),.22f},T_,.046f,.012f,7,&t);m.add(f,wc,.7f,LR(6),.02f,-1,.12f);for(int i=0;i<3;i++)m.add(cap(q,W,W+V{-.02f+.05f*i,-.02f,.12f-.02f*i},.022f,.012f),mix(wc,dk,.5f),.55f,LR(6),.014f);}
 KH=.6f;m.add(rcone(q,{.105f,.66f,-.42f},{.140f,.62f,-.70f},.085f,.040f)+sh(p,.005f),c,.9f,LR(8),.05f,-1,.08f);KH=0;m.add(rcone(q,{.140f,.62f,-.70f},{.145f,.59f,-.92f},.036f,.030f),mix(og,mb,.5f),.6f,LR(8),.02f);for(int i=0;i<3;i++)m.add(cap(q,{.145f,.59f,-.92f},{.145f+.045f*(i-1),.575f,-1.06f},.024f,.014f),mix(og,mb,.5f),.55f,LR(8),.012f);
 m.add(cap(p,{0,.68f,-.48f},{0,.67f,-.68f},.055f,.020f)+sh(p,.006f),c,.9f,12,.05f);KS=KH=0;return m;}

static void MOREDES(std::vector<Creature>&L){
 for(int k=0;k<2;k++)L.push_back({k?"hoglet":"hedgehog",k?hoglet:hedgehog,{-.54f,-.03f,-.86f},{.54f,1.02f,1.0f},BN({0,.34f,-.08f},{0,.32f,.28f},{0,.34f,.46f},{.195f,.19f,.24f},{.208f,.09f,.27f},{.205f,.19f,-.33f},{.222f,.09f,-.30f},{0,.16f,-.54f},{0,.12f,-.62f},{0,.295f,.50f},{.200f,.510f,.50f})});
 for(int k=0;k<2;k++)L.push_back({k?"chamkid":"chameleon",k?chamkid:chameleon,{-.42f,-.03f,-1.10f},{.42f,1.22f,.98f},BN({0,.60f,-.05f},{0,.66f,.30f},{0,.76f,.46f},{.130f,.53f,.21f},{.285f,.245f,.26f},{.120f,.51f,-.29f},{.275f,.235f,-.36f},{0,.585f,-.46f},{0,.44f,-.88f},{0,.735f,.44f},{.128f,.862f,.60f})});
}
static void MOREBEA(std::vector<Creature>&L){
 L.push_back({"gull",gull,{-.42f,-.03f,-1.02f},{.42f,1.56f,1.02f},BN({0,.70f,0},{0,.90f,.28f},{0,1.18f,.38f},{0,.7f,0},{0,.7f,0},{.120f,.52f,-.02f},{.130f,.22f,.01f},{0,.76f,-.52f},{0,.78f,-.7f},{0,1.232f,.52f},{.262f,.86f,.10f})});L.back().bones[16].parent=1;L.back().bones[17].parent=1;
 L.push_back({"gullchick",gullchick,{-.42f,-.03f,-.60f},{.42f,1.28f,.72f},BN({0,.46f,0},{0,.62f,.18f},{0,.86f,.22f},{0,.5f,0},{0,.5f,0},{.115f,.26f,0},{.122f,.09f,.02f},{0,.52f,-.36f},{0,.54f,-.44f},{0,.930f,.39f},{.280f,.60f,.04f})});L.back().bones[16].parent=1;L.back().bones[17].parent=1;
 for(int k=0;k<2;k++)L.push_back({k?"otterpup":"otter",k?otterpup:otter,{-.46f,-.32f,-1.00f},{.46f,.76f,1.18f},BN({0,.02f,0},{0,.09f,-.48f},{0,.30f,-.69f},{.225f,.11f,-.32f},{.225f,.265f,-.02f},{.135f,.01f,.60f},{.170f,.075f,.80f},{0,-.03f,.64f},{0,-.04f,.88f},{0,.400f,-.66f},{.232f,.59f,-.72f})});
}
static void MOREDIN(std::vector<Creature>&L){
 for(int k=0;k<2;k++)L.push_back({k?"parakid":"para",k?parakid:para,{-.58f,-.03f,-2.24f},{.58f,k?2.40f:2.62f,1.62f},BN({0,1.24f,-.10f},{0,1.40f,.42f},{0,1.84f,.80f},{.215f,1.10f,.36f},{.262f,.44f,.38f},{.225f,1.14f,-.38f},{.275f,.48f,-.48f},{0,1.22f,-.78f},{0,1.10f,-1.66f},{0,1.855f,.93f},{.2f,2.0f,.9f},{0,1.19f,-1.22f},{0,1.5f,.5f},{0,1.7f,.7f},12)});
 for(int k=0;k<2;k++)L.push_back({k?"pterakid":"ptera",k?pterakid:ptera,{-.50f,-.03f,-1.00f},{.50f,k?1.86f:2.06f,k?.98f:1.26f},BN({0,.80f,-.05f},{0,1.02f,.15f},{0,1.38f,.26f},{.170f,.93f,.10f},{.325f,.62f,-.14f},{.110f,.60f,-.24f},{.155f,.235f,-.30f},{0,.52f,-.34f},{0,.45f,-.44f},{0,1.470f,.39f},{.12f,1.5f,.3f})});
 L.push_back({"pteraf",pteraf,{-2.30f,.40f,-1.14f},{2.30f,1.52f,1.62f},BN({0,.72f,-.05f},{0,.74f,.24f},{0,.90f,.56f},{.140f,.755f,.0f},{.82f,.80f,.10f},{.105f,.66f,-.42f},{.140f,.62f,-.70f},{0,.68f,-.48f},{0,.67f,-.60f},{0,.955f,.74f},{.12f,1.0f,.6f})});
}
