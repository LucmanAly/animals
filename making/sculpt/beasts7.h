// The new animals of Step M. One look for all of them (making/ADD-A-WORLD.md, "One look"): a big head, full soft eyes, round cheeks,
// strong legs, a coat that is really modelled and not only painted, a belly lighter than the back. Same scale and bones as beasts.h.

// round shapes without a crease where they begin: a cone with round ends, a bent tube whose thickness changes softly, and a leg made of them.
// (cap() and bez() leave a fine line there. On a plain coat, such as a pig's, one sees it)
static float rcone(V p,V a,V b,float r1,float r2){V ba=b-a;float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il=1/l2;V pa=p-a;float y=dot(pa,ba),z=y-l2;V x=pa*l2-ba*y;float x2=dot(x,x),y2=y*y*l2,z2=z*z*l2;float k=(rr>0?1.f:rr<0?-1.f:0.f)*rr*rr*x2;if((z>0?1:-1)*a2*z2>k)return sqrtf(x2+z2)*il-r2;if((y>0?1:-1)*a2*y2<k)return sqrtf(x2+y2)*il-r1;return(sqrtf(x2*a2*il)+y*rr)*il-r1;}
static float tube(V p,V a,V b,V c,float ra,float rb,float*T=0){float t;float d=bez(p,a,b,c,0,0,7,&t);if(T)*T=t;return d-mix(ra,rb,ss(0,1,t));}
static void leg2(M&m,V p,V q,V a,V k,V h,V f,float r0,float r1,float r2,float r3,V c,int b1,int b2,bool back,float fz=30,float ro=.8f,float fa=.0016f){
 if(!FULL&&cap(q,a,f,r0,r2)>.45f)return;
 float up=smin(rcone(q,a,k,r0,r1),rcone(q,k,h,r1,back?r1*.94f:r1*.96f),back?.10f:.05f);m.add(up+shag(p,fz,fa),c,ro,LR(b1),.13f,-1,.14f);
 m.add(rcone(q,h,f,r2,r3)+shag(p,fz,fa),c,ro,LR(b2),.045f,-1,.08f);}

// ---- the farm
static M pig(V p){BSYM V p1=hex(0xf3b3a6),p2=hex(0xfbd3c6),p3=hex(0xe58f86),sn=hex(0xee9a92),hf=hex(0x6b4a44),dk=hex(0x7d3b3c);KH=.55f;KS=.5f;
 auto sh=[&](V p,float a=.0032f){return DET?-a*fur({p.x*1.2f,p.y,p.z*.6f},30,.30f):0;};
 V c=p1;if(FULL){c=mix(p1,p2,.55f*ss(.75f,.40f,p.y)+.30f*fur(p,16,.3f));c=mix(c,p3,.22f*ss(.95f,1.25f,p.y)+.14f*fbm(p*3));}
 // the back line is a gentle arch, the hams are round
 float b=ell(p,{0,.80f,-.10f},{.420f,.415f,.68f});b=smin(b,ell(p,{0,.80f,.36f},{.350f,.375f,.32f}),.16f);b=smin(b,ell(q,{.13f,.80f,-.52f},{.275f,.335f,.30f}),.12f);b=smin(b,ell(p,{0,.62f,-.05f},{.340f,.270f,.50f}),.12f);m.add(b+sh(p),c,.62f,1,.10f,-1,.18f);
 m.add(tube(p,{0,.88f,.36f},{0,.98f,.58f},{0,1.04f,.74f},.330f,.265f)+sh(p),c,.62f,2,.22f,-1,.22f);
 {float h=ell(p,{0,1.060f,.830f},{.295f,.285f,.285f});h=smin(h,ell(q,{.150f,.945f,.900f},{.150f,.135f,.150f}),.09f);h=smin(h,cap(p,{0,.985f,.98f},{0,.945f,1.115f},.165f,.118f),.10f);h=smin(h,cap(p,{0,.870f,.92f},{0,.800f,1.150f},.130f,.072f),.06f);h=smax(h,-sph(q,{.148f,1.115f,1.085f},.054f),.026f);
  V hc=c;if(FULL){hc=mix(c,sn,.55f*ss(1.10f,1.20f,p.z)*ss(.80f,.88f,p.y));hc=mix(hc,p3,.40f*ss(.10f,.0f,len(q-V{.215f,.945f,.985f})));}
  m.add(h+sh(p,.0022f)*ss(1.10f,1.0f,p.z),hc,.55f,3,.08f,-1,.12f);
  // the snout: a round flat disc with a soft rim and two big nostrils
  V o=p-V{0,.950f,1.232f};o=rx(o,-.10f);float r=hypotf(o.x*.90f,o.y*1.04f);float dsc=smax(r-.128f,fabsf(o.z)-.050f,.034f);dsc=smax(dsc,-ell(V{fabsf(o.x),o.y,o.z},{.050f,.002f,.052f},{.024f,.036f,.036f}),.014f);dsc=smax(dsc,-ell(o,{0,0,.105f},{.105f,.10f,.075f}),.03f);
  V sc=sn;if(FULL){sc=mix(sn,p2,.35f*ss(.06f,.11f,r));sc=mix(sc,dk,.75f*ss(.010f,-.012f,ell(V{fabsf(o.x),o.y,o.z},{.050f,.002f,.052f},{.022f,.034f,.04f})));}m.add(dsc,sc,.34f,3,.022f,.012f);
  lids(m,q,{.142f,1.118f,1.058f},.054f,.02f,.90f,.86f,hex(0xeaa79c),3,.011f);
  mouth(m,p,{.H={0,.93f,.86f},.C={0,.858f,1.030f},.P={0,.818f,1.215f},.lip=.024f,.up=.034f,.dn=.032f,.tw=.060f,.th=.024f});}
 // ears: broad leaves that fall forwards
 {V at{.175f,1.275f,.800f};V e=rx(rz(ry(q-at,-.30f),.55f),.30f);if(FULL||len(e)<.6f){float y=e.y;float bend=.95f*ss(.08f,.30f,y);V f=e;f.z=e.z-.26f*bend*(y>0?y:0)*1.6f;float w=.125f*sqrtf(cl(1-powf(fabsf(y-.13f)/.20f,2.4f)));float d=smax(smax(fabsf(f.x)-w,fabsf(y-.13f)-.20f,.05f),fabsf(f.z+.9f*f.x*f.x)-.020f,.022f);m.add(d+sh(p),FULL?mix(c,sn,.75f*ss(-.004f,.012f,f.z)*ss(.11f,.05f,fabsf(f.x))):c,.6f,LR(16),.040f,-1,.05f);}}
 leg2(m,p,q,{.220f,.66f,.42f},{.232f,.46f,.41f},{.236f,.32f,.42f},{.236f,.12f,.41f},.190f,.112f,.108f,.084f,c,4,6,false,30,.62f,.003f);leg2(m,p,q,{.220f,.70f,-.52f},{.275f,.50f,-.40f},{.246f,.33f,-.60f},{.246f,.12f,-.55f},.245f,.118f,.108f,.084f,c,8,10,true,30,.62f,.003f);
 KH=0;KS=0;hoof(m,q,{.236f,0,.41f},.086f,hf,6,true);hoof(m,q,{.246f,0,-.55f},.086f,hf,10,true);
 // a curl for a tail
 {float d=1e9f;V o{0,.98f,-.74f};V a=o;for(int i=1;i<=16;i++){float t=i/16.f,w=t*8.4f;V e=o+V{.062f*sinf(w)*ss(0,.25f,t),.062f*(1-cosf(w))*ss(0,.3f,t)+.03f*t,-.05f-.17f*t};d=smin(d,cap(p,a,e,.032f-.014f*(i-1)/16.f,.032f-.014f*t),.008f);a=e;}KH=.4f;KS=.5f;m.add(d,c,.6f,12,.035f);}
 KS=KH=0;return m;}

// one feather coat for geese, ducks and gulls: rows that lie over each other. u across, v along, f rows per metre
static float plume(float u,float v,float f){v+=.012f*vn({u*18,v*9,3});float best=0;for(int k=0;k<2;k++){float r=floorf(v*f)+k;float t=v*f-r+1;float a=fr(u*f*.95f+.5f*(((int)r)&1))-.5f;float tip=t-1.0f+1.5f*a*a;if(tip<.0f)best=std::max(best,ss(-1.0f,0.f,tip)*(k?.8f:1.f));}return best;}
static M duck(V p){BSYM V w1=hex(0xfffdf8),w2=hex(0xe6e4e2),sh1=hex(0xcfd6e2),og=hex(0xf79a26),og2=hex(0xe2701c),dk=hex(0x5a2c12);KH=.7f;
 auto fz=[&](V p,float a){return DET?-a*fur({p.x*1.1f,p.y*.9f,p.z*.6f},24,.4f):0;};
 float an=atan2f(p.x,p.y-.56f),fv=FULL||DET?plume(an*.34f,-p.z*.95f+.2f*(1-p.y),6.5f):0;V bc=FULL?mix(mix(sh1,w2,ss(0,.35f,fv)),w1,ss(.25f,.75f,fv)):w1;if(FULL)bc=mix(bc,w1,.6f*ss(.15f,.40f,p.z));
 float b=ell(rx(p-V{0,.560f,-.06f},-.12f),{0,0,0},{.365f,.325f,.56f});b=smin(b,ell(p,{0,.640f,.26f},{.300f,.315f,.27f}),.14f);b=smin(b,cap(p,{0,.62f,-.38f},{0,.80f,-.74f},.215f,.045f),.16f);m.add(b-(DET?.0075f*fv*ss(.42f,.15f,p.z):0)+fz(p,.005f),bc,.82f,1,.06f,-1,.16f);
 float t,n=tube(p,{0,.76f,.32f},{0,.94f,.47f},{0,1.14f,.41f},.205f,.138f,&t);V nc=FULL?mix(w1,sh1,.40f*(1-fur({p.x,p.y,p.z*.8f},17,.35f))):w1;m.add(n+fz(p,.008f),nc,.85f,2,.13f,-1,.15f);
 {float h=ell(p,{0,1.260f,.455f},{.196f,.188f,.212f});h=smin(h,ell(q,{.085f,1.200f,.525f},{.108f,.100f,.115f}),.06f);h=smax(h,-sph(q,{.140f,1.300f,.592f},.052f),.020f);m.add(h+fz(p,.006f)*ss(.05f,.09f,len(q-V{.140f,1.30f,.58f})),nc,.85f,3,.08f,-1,.10f);lids(m,q,{.134f,1.300f,.570f},.052f,.0f,.93f,.90f,hex(0xf2ece6),3,.008f);
  // the bill: broad and flat, turned up a little at the front. Sculpted whole, then opened with bill()
  KH=0;float z=cl((p.z-.600f)/.335f,-.3f,1.2f),y0=1.188f-.034f*ss(0,.6f,z)+.020f*ss(.55f,1.05f,z),k=1-ss(0,.45f,z),yy=p.y-y0;float ww=.098f*(.86f-.14f*ss(0,.45f,z)+.28f*ss(.35f,.85f,z))*(.5f+.5f*sqrtf(cl(1-powf(cl((z-.62f)/.42f),2))));float hi=.034f+.040f*k,lo=.030f;
  float d=smax(smax(fabsf(p.x)-ww,smax(yy-hi+.22f*fabsf(p.x),-yy-lo,.02f),.040f),fabsf(p.z-.755f)-.180f,.045f);V uc=og;if(FULL){uc=mix(og,hex(0xffc05a),.40f*ss(.03f,.0f,fabsf(p.x))*ss(.2f,.5f,z)*(yy>0));float ns=len(V{(q.x-.032f)*1.7f,(yy-.052f)*1.3f,p.z-.700f});uc=mix(uc,dk,.85f*ss(.020f,.009f,ns));uc=mix(uc,og2,.6f*ss(.90f,1.0f,z));uc=mix(uc,og2,.6f*ss(.004f,-.010f,yy));}m.add(d,uc,.32f,3,.018f,.007f);
  Mo mo{.H={0,1.186f,.560f},.C={0,1.180f,.668f},.P={0,1.166f,.935f},.gap=.0040f,.lip=.015f,.up=.012f,.dn=.012f,.back=.008f,.soft=.022f,.deep=.20f,.hb=.03f,.hf=.05f,.tw=.040f,.th=.010f,.tl=.10f};mo.in=V{.92f,.55f,.36f};mo.open=.95f;bill(m,p,mo);MOUTHAT=V{0,1.178f,.775f};MOUTHR=.20f;FREACH=V{.13f,.09f,.20f};}
 // folded wings: short scales in front, long flight feathers behind, their tips crossed over the tail
 KH=.7f;{V e=ry(rz(rx(q-V{.300f,.665f,-.10f},-.06f),-.20f),-.06f);float g=ell(e,{0,0,0},{.070f,.205f,.40f});g=smin(g,cap({e.x*1.7f,e.y,e.z},{-.03f,.045f,-.20f},{-.27f,.115f,-.56f},.120f,.026f),.07f);float row=0;if(FULL||DET){float s=ss(-.02f,-.14f,e.z);float a=plume(e.y+.2f*e.z,.6f-e.z,7.5f),l=fr(e.y*11.f+1.3f*e.z);row=mix(a,ss(.0f,.85f,l)*ss(1.f,.88f,l),s);}m.add(g-(DET?.010f*row:0),FULL?mix(mix(sh1,w2,ss(0,.3f,row)),w1,ss(.25f,.8f,row)):w1,.8f,LR(16),.022f,-1,.06f);}
 for(int i=0;i<5;i++){float a=(i-2)*.17f;V o{sinf(a)*.08f,.74f,-.58f},e{sinf(a)*.34f,.900f-.03f*fabsf(i-2.f),-.90f};float u,d=capt(p,o,e,u);V nn=norm(cross(e-o,V{1,0,0}));float th=fabsf(dot(p-mix(o,e,u),nn));m.add(smax(d-.066f*sinf(cl(u*.72f+.20f)*3.14f),th-.012f,.012f),FULL?mix(w1,sh1,.35f*vn(p*14)):w1,.8f,12,.02f);}
 m.add(bez(p,{0,.80f,-.68f},{0,1.02f,-.80f},{0,.97f,-.62f},.040f,.014f,7),w1,.8f,12,.02f); // the curl
 // legs and webbed feet
 KH=.4f;m.add(cap(q,{.150f,.38f,-.02f},{.158f,.23f,.01f},.115f,.055f),w1,.85f,LR(8),.06f);KH=0;m.add(cap(q,{.158f,.25f,.01f},{.162f,.06f,.03f},.040f,.036f)+(DET?.002f*sinf(p.y*160):0),og,.5f,LR(10),.02f);
 {V o=q-V{.162f,.026f,.03f};float a=atan2f(o.x,o.z+.02f),r=hypotf(o.x,o.z+.02f);float R=.225f*(1-.13f*(.5f+.5f*cosf(a*2*3.14159f/.52f+3.14159f)));float web=smax(smax(r-R,fabsf(a)*r-.60f*r,.02f),fabsf(o.y+.006f)-.012f,.012f);m.add(web,og,.45f,LR(10),.015f);for(int i=0;i<3;i++){float g=(i-1)*.50f;m.add(cap(o,{0,.012f,0},{sinf(g)*.200f,.0f,cosf(g)*.200f},.028f,.018f),mix(og,og2,.25f),.45f,LR(10),.014f);}m.add(cap(o,{0,.02f,0},{0,.0f,-.075f},.022f,.012f),og,.5f,LR(10),.015f);}
 KS=KH=0;return m;}
static M duckling(V p){BSYM V y1=hex(0xffd23c),y2=hex(0xffef9c),br=hex(0xb98232),og=hex(0xf2913a),dk=hex(0x6a3a18);KH=1;auto fz=[&](V p,float a){return -a*fur(p,19,.6f)-(DET?.006f*fur(p,42,.6f):0);};V yc=FULL?mix(y1,y2,.65f*fur(p,15,.7f)+.35f*ss(.55f,.25f,p.y)):y1;V bk=FULL?mix(yc,br,.55f*ss(.45f,.70f,p.y)*ss(.05f,-.12f,p.z)*fur(p,12,.5f)):yc;
 float b=ell(rx(p-V{0,.44f,-.05f},-.15f),{0,0,0},{.315f,.275f,.42f});m.add(b+fz(p,.017f),bk,.95f,1,.05f,-1,.14f);m.add(cap(p,{0,.56f,.18f},{0,.78f,.22f},.185f,.160f)+fz(p,.02f),yc,.95f,2,.10f,-1,.12f);
 float h=ell(p,{0,.965f,.240f},{.245f,.232f,.250f});h=smin(h,ell(q,{.105f,.905f,.310f},{.125f,.110f,.130f}),.06f);h=smax(h,-sph(q,{.176f,1.005f,.400f},.062f),.022f);m.add(h+fz(p,.013f)*ss(.05f,.10f,len(q-V{.170f,1.005f,.385f}))*ss(.50f,.44f,p.z),yc,.95f,3,.09f,-1,.12f);lids(m,q,{.166f,1.005f,.378f},.062f,.05f,.90f,.88f,y1,3,.008f);
 KH=0;{float z=cl((p.z-.44f)/.20f,-.3f,1.2f),yy=p.y-(.910f-.018f*ss(0,.6f,z)+.010f*ss(.6f,1.f,z)),ww=.074f*(.5f+.5f*sqrtf(cl(1-powf(cl((z-.5f)/.55f),2))));float d=smax(smax(fabsf(p.x)-ww,smax(yy-.030f-.024f*(1-ss(0,.5f,z))+.2f*fabsf(p.x),-yy-.026f,.018f),.030f),fabsf(p.z-.540f)-.112f,.034f);V uc=og;if(FULL)uc=mix(mix(og,dk,.22f*ss(.004f,-.008f,yy)),dk,.8f*ss(.015f,.007f,len(V{(q.x-.022f)*1.5f,(yy-.040f)*1.3f,p.z-.515f})));m.add(d,uc,.4f,3,.016f,.006f);
  Mo mo{.H={0,.908f,.420f},.C={0,.904f,.475f},.P={0,.898f,.650f},.gap=.0036f,.lip=.012f,.up=.010f,.dn=.010f,.back=.015f,.soft=.016f,.deep=.16f,.hb=.025f,.hf=.04f,.tw=.026f,.th=.008f,.tl=.06f};mo.in=V{.92f,.55f,.36f};mo.open=.95f;bill(m,p,mo);MOUTHAT=V{0,.904f,.560f};MOUTHR=.13f;FREACH=V{.10f,.07f,.13f};}
 KH=1;m.add(ell(rx(q-V{.300f,.50f,-.06f},-.2f),{0,0,0},{.050f,.110f,.185f})+fz(p,.02f),bk,.95f,LR(16),.02f);m.add(cap(p,{0,.50f,-.40f},{0,.57f,-.52f},.09f,.035f)+fz(p,.02f),bk,.95f,12,.05f);
 KH=0;m.add(cap(q,{.120f,.24f,0},{.125f,.05f,.02f},.036f,.030f),og,.5f,LR(8),.02f);{V o=q-V{.125f,.022f,.02f};float a=atan2f(o.x,o.z+.02f),r=hypotf(o.x,o.z+.02f);float R=.160f*(1-.13f*(.5f+.5f*cosf(a*2*3.14159f/.52f+3.14159f)));m.add(smax(smax(r-R,(fabsf(a)-.60f)*r,.02f),fabsf(o.y)-.012f,.012f),og,.5f,LR(8),.015f);}
 KS=KH=0;return m;}

// a sheepdog: long black and white hair, ears that fold over at the tip
static M dog(V p){BSYM V bk=hex(0x2a2629),bk2=hex(0x5a4e4c),wh=hex(0xfffaf2),wh2=hex(0xe6dccd),nz=hex(0x1b181b),pk=hex(0xd98a86);KH=1;
 auto sh=[&](V p,float a=.013f){return shag(p,17,a)-(FULL||DET?0:0);};
 auto lit=[&](V p){return mix(wh,wh2,.7f*(1-fur(p,11,.35f)));};auto blk=[&](V p){return mix(bk,bk2,.75f*fur(p,13,.32f));};
 V c=bk;float w=0;if(FULL){float n=.05f*vn(p*6);w=std::max(ss(.50f,.40f,p.y+n),std::max(ss(.30f,.40f,p.z+n)*ss(1.10f,1.0f,p.y),ss(.10f,.03f,fabsf(p.z-.36f)+.4f*std::max(0.f,p.y-1.05f)-.05f+n)));c=mix(blk(p),lit(p),w);}
 float b=ell(p,{0,.80f,-.08f},{.262f,.285f,.50f});b=smin(b,ell(p,{0,.80f,.30f},{.245f,.300f,.25f}),.10f);b=smin(b,ell(q,{.08f,.80f,-.40f},{.175f,.235f,.20f}),.08f);b=smin(b,ell(p,{0,.66f,.38f},{.170f,.220f,.17f}),.08f);b=smin(b,ell(p,{0,.64f,-.10f},{.170f,.170f,.42f}),.10f);m.add(b+sh(p,.018f),c,.95f,1,.10f,-1,.15f);
 m.add(tube(p,{0,.92f,.36f},{0,1.03f,.50f},{0,1.16f,.60f},.245f,.190f)+sh(p,.016f),c,.95f,2,.11f,-1,.16f);
 {float h=ell(p,{0,1.255f,.680f},{.232f,.215f,.215f});h=smin(h,ell(q,{.150f,1.165f,.690f},{.118f,.120f,.120f}),.07f);h=smin(h,cap(p,{0,1.190f,.80f},{0,1.150f,1.030f},.112f,.074f),.06f);h=smin(h,cap(p,{0,1.110f,.78f},{0,1.078f,1.000f},.088f,.050f),.035f);h=smax(h,-sph(q,{.110f,1.285f,.886f},.052f),.022f);
  V hc=c;if(FULL){float bl=.026f+.040f*ss(1.22f,1.10f,p.y)+.05f*ss(.88f,.96f,p.z)+.02f*ss(1.34f,1.46f,p.y);float t=ss(bl+.014f,bl-.014f,q.x+.008f*(vn(p*22)-.5f));t=std::max(t,ss(.90f,.965f,p.z));t=std::max(t,ss(1.13f,1.07f,p.y));hc=mix(blk(p),lit(p),t);}
  m.add(h+shag(p,28,.006f)*ss(.96f,.86f,p.z),hc,.9f,3,.05f,-1,.10f);lids(m,q,{.104f,1.283f,.858f},.052f,.04f,.92f,.88f,bk,3,.009f);
  KH=0;V o=p-V{0,1.186f,1.092f};m.add(smax(ell(o,{0,0,0},{.050f,.036f,.036f}),-ell(V{fabsf(o.x),o.y,o.z},{.026f,-.006f,.032f},{.012f,.010f,.012f}),.005f),nz,.24f,3,.010f);
  mouth(m,p,{.H={0,1.155f,.76f},.C={0,1.118f,.870f},.P={0,1.092f,1.072f},.gap=.005f,.lip=.016f,.up=.030f,.dn=.024f,.back=.04f,.soft=.034f,.tw=.036f,.th=.016f});KH=1;
  // the ear stands up and its tip folds over forwards
  V e=rz(ry(q-V{.158f,1.400f,.640f},.45f),-.38f);if(FULL||len(e)<.45f){float d=ell(e,{0,.045f,0},{.088f,.125f,.046f});d=smax(d,-ell(e,{0,.060f,.046f},{.058f,.085f,.034f}),.014f);V g=rx(e-V{0,.150f,.012f},-.80f);d=smin(d,ell(g,{0,-.030f,.030f},{.066f,.085f,.022f}),.030f);m.add(d+shag(p,26,.007f),FULL?mix(blk(p),pk*.75f,.55f*ss(.02f,-.01f,ell(e,{0,.055f,.046f},{.060f,.08f,.038f}))):bk,.95f,LR(16),.040f,-1,.05f);}}
 V lc=FULL?mix(c,lit(p),ss(.56f,.46f,p.y)):c;leg2(m,p,q,{.135f,.72f,.30f},{.142f,.52f,.29f},{.146f,.36f,.30f},{.146f,.10f,.29f},.138f,.090f,.082f,.070f,lc,4,6,false,22);leg2(m,p,q,{.130f,.74f,-.40f},{.168f,.54f,-.30f},{.150f,.35f,-.47f},{.150f,.10f,-.41f},.172f,.092f,.080f,.068f,lc,8,10,true,22);paw(m,q,{.146f,0,.295f},.078f,wh,hex(0x3a3436),6);paw(m,q,{.150f,0,-.405f},.076f,wh,hex(0x3a3436),10);
 m.add(bez(p,{0,.92f,-.52f},{0,1.02f,-.76f},{0,.88f,-.92f},.085f,.135f,7)+sh(p,.022f),FULL?blk(p):bk,.95f,12,.05f);m.add(bez(p,{0,.90f,-.89f},{0,.84f,-1.04f},{0,.94f,-1.20f},.138f,.050f,7)+sh(p,.022f),FULL?mix(blk(p),lit(p),ss(-1.02f,-1.09f,p.z+.05f*vn(p*9))):bk,.95f,13,.05f);KS=KH=0;return m;}

static void MOREFARM(std::vector<Creature>&L){
 L.push_back({"pig",pig,{-.66f,-.03f,-1.10f},{.66f,1.62f,1.40f},BN({0,.80f,0},{0,.92f,.46f},{0,1.02f,.72f},{.220f,.68f,.42f},{.236f,.32f,.42f},{.220f,.70f,-.52f},{.246f,.33f,-.60f},{0,.98f,-.74f},{0,1.02f,-.86f},{0,.93f,.86f},{.175f,1.275f,.80f})});
 L.push_back({"duck",duck,{-.62f,-.03f,-1.08f},{.62f,1.56f,1.02f},BN({0,.58f,0},{0,.78f,.32f},{0,1.12f,.42f},{0,.5f,0},{0,.5f,0},{.150f,.38f,-.01f},{.158f,.24f,.01f},{0,.74f,-.58f},{0,.88f,-.78f},{0,1.175f,.58f},{.300f,.76f,.16f})});L.back().bones[16].parent=1;L.back().bones[17].parent=1;
 L.push_back({"duckling",duckling,{-.50f,-.03f,-.66f},{.50f,1.30f,.74f},BN({0,.45f,0},{0,.62f,.18f},{0,.80f,.22f},{0,.4f,0},{0,.4f,0},{.120f,.24f,0},{.125f,.1f,0},{0,.52f,-.38f},{0,.55f,-.46f},{0,.905f,.44f},{.290f,.55f,.04f})});L.back().bones[16].parent=1;L.back().bones[17].parent=1;
 L.push_back({"dog",dog,{-.44f,-.03f,-1.36f},{.44f,1.76f,1.26f},BN({0,.80f,0},{0,.94f,.38f},{0,1.16f,.58f},{.135f,.72f,.30f},{.146f,.36f,.30f},{.130f,.74f,-.40f},{.150f,.35f,-.47f},{0,.92f,-.54f},{0,.90f,-.90f},{0,1.155f,.76f},{.150f,1.410f,.640f})});
}
