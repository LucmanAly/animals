// A mouth that opens cleanly. Used by every animal with lips (beaks need nothing).
// The head is sculpted whole and shut, then mouth() makes in it: a thin slit between the lips, a rounded hollow behind them
// (walls as thick as "lip"), a tongue, and the bone weights: lips move apart, cheeks stretch softly round the corner.
//   H hinge: where the jaw turns, inside the cheek (give the same point to the jaw bone in the bone list)
//   C corner of the mouth, P middle of the lips in front. The slit runs from C to P. There must be head both above and below it:
//     if the lower jaw is thin or missing, add a jaw to the head first. On a narrow muzzle put C well forward, so that cheek is left behind it.
//   w half width of a mouth that opens to the front (flat faces); leave it out for a muzzle, where the slit goes right across
//   soft how far the stretch spreads round the corner. up, dn: height of the hollow. back: how far it goes on behind C
//   open: how wide it goes (1 = 22 degrees while eating). reach: half width of the finer grid, if whiskers stick out of it
//   tw, th, tl: tongue half width, height, length (tw=0: none). ts: where its middle is, from C (default: in the middle)
struct Mo{V H,C,P;float w=9,gap=.0055f,lip=.024f,up=.045f,dn=.040f,back=.05f,bow=0,soft=.040f,deep=.26f,hb=.05f,hf=.08f,tw=.05f,th=.028f,tl=0,ts=0,tt=0;V in{.80f,.42f,.42f},tg{.90f,.50f,.50f};float open=.75f,reach=0;};
static V FREACH{0,0,0}; // box of the finer grid, when it is not simply the mouth
static V MOUTHAT{0,0,0},MOUTHIN{0,0,0};static float MOUTHR=0,MOUTHO=1,MOUTHC=.0045f; // where the mouth is: gets a finer grid and more triangles
struct Mz{float s,t,e;};
static Mz mcoord(const Mo&o,V p){V f=norm(V{0,o.P.y-o.C.y,o.P.z-o.C.z}),u{0,f.z,-f.y},a=p-V{0,o.C.y,o.C.z};float s=dot(a,f),t=dot(a,u)-o.bow*p.x*p.x;return{s,t,o.w>5?s:smin(s,o.w-fabsf(p.x),.03f)};}
static void mouth(M&m,V p,const Mo&o){
 float L=len(o.P-o.C);MOUTHAT=(o.C+o.P)*.5f;MOUTHIN=mix(o.C,o.P,.60f);MOUTHR=L*.5f+.07f;if(o.w<5)MOUTHR=std::max(MOUTHR,o.w+.05f);MOUTHO=o.open;MOUTHC=cl(L*.02f,.0036f,.0065f);FREACH=V{std::max(o.reach,MOUTHR),MOUTHR,MOUTHR};
 if(!FULL&&len(p-MOUTHAT)>L*.5f+std::max(.36f,o.w<5?o.w+.2f:0.f))return;
 Mz z=mcoord(o,p);float s=z.s,t=z.t,e=z.e,d0=m.d,ax=fabsf(p.x);
 float slit=smax(fabsf(t)-o.gap*(.5f+.5f*ss(0,o.soft,e)),-e,.012f);
 float hol=smax(d0+o.lip,smax(t-o.up,-t-o.dn,.03f),.022f);hol=smax(hol,-(s+o.back),.05f);if(o.w<5)hol=smax(hol,ax-o.w-.35f*o.lip,.03f);
 float hole=smin(slit,hol,.014f);m.d=smax(d0,-hole,.010f);
 float tl=o.tl>0?o.tl:L*.62f,ts=o.ts!=0?o.ts:L*.40f,tm=0;if(o.tw>0){float y=t-o.tt+.10f*std::max(0.f,-(s-ts));float td=ell({p.x,y+.006f*expf(-p.x*p.x/.00022f),s-ts},{0,-o.th*.80f-o.gap,0},{o.tw,o.th,tl});td=smax(td,d0+o.lip*1.25f,.016f);tm=ss(.006f,-.004f,td)*ss(-o.th*1.7f-o.gap,-o.th*.9f-o.gap,y);m.d=smin(m.d,td,.012f);}
 if(!FULL)return;
 // inside: lips, then rose, then dark at the back. it brings its own light, because the shut mouth is baked
 float io=ss(.002f,.012f,-d0)*ss(.10f,.05f,fabsf(t)-std::max(o.up,o.dn));
 float thr=ss(L*.30f,-o.back*.55f,s),dp=ss(o.lip*.7f,o.lip*2.2f,-d0);V ci=mix(o.in,o.in*.62f,dp);ci=mix(ci,hex(0x431018),thr*.93f);ci=mix(ci,mix(o.tg,o.tg*.35f,thr*.85f),tm);
 m.c=mix(m.c,ci,io);m.a=mix(m.a,mix(.40f,.95f,thr),io);m.sk=mix(m.sk,.6f,io);m.sh*=1-io;m.io=io;m.iv=mix(.96f,.45f,thr)*mix(1.f,.90f,ss(o.lip*.9f,0,-d0));
 // weights
 // a fan round the corner, and in front of it lips that part along a round curve
 float b=o.soft-.9f*std::min(e,0.f),E=o.w<5?o.w*.92f:std::max(o.soft*1.3f,L*.42f),u=1-cl(e/E),g=e>0?sqrtf(1-u*u):0,fa=fabsf(1-2*ss(b,-b,t));
 float v=1-(1-g*ss(0,o.gap*.6f,fabsf(t)))*(1-fa),j=.5f-.5f*(t>0?v:-v);j=mix(j,ss(-.05f,.03f,s),tm);
 V f=norm(V{0,o.P.y-o.H.y,o.P.z-o.H.z});j*=ss(-o.hb,o.hf,dot(p-V{0,o.H.y,o.H.z},f))*ss(-o.deep,-o.deep*.65f,t);
 for(int i=0;i<NB;i++)m.w[i]*=1-j;m.w[14]+=j;}
// a tooth from a (in the gum) to b. up: it hangs on the head, otherwise on the jaw. The other lip gets a hollow for it, so nothing sticks together:
// room wide, with an edge as round as soft (a long tooth that rests on the lip needs a round one, or the lip looks bitten)
static void tooth(M&m,V p,V q,const Mo&o,V a,V b,float ra,float rb,bool up,V col=V{1,.972f,.90f},float room=.010f,float soft=.006f){float d=cap(q,a,b,ra,rb),t=mcoord(o,p).t;m.cut(std::max(d-room,up?t:-t),soft);if(FULL){float k=ss(.006f,-.001f,d-m.d);m.io=mix(m.io,1,k);m.iv=mix(m.iv,.97f,k);}m.add(d,col,.28f,up?3:14,.004f,.003f,.0015f);}
