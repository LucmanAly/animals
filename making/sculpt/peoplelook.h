// quick picture, one column per name, one row per direction. A head and a body can be shown together: h_man+b_man
static int kindOf(const Creature&k){return strstr(k.name,"baby")?2:strstr(k.name,"boy")||strstr(k.name,"girl")?1:0;}
static V TA{1,1,1},TS{1,1,1};
static int look(int ac,char**av,std::vector<Creature>&L){int S=atoi(av[3]);std::vector<float>Y;{char*s=strdup(ac>5?av[5]:".6,1.5708,0");for(char*t=strtok(s,",");t;t=strtok(0,","))Y.push_back(atof(t));}
 struct Pair{Creature*a=0,*b=0;};std::vector<Pair>W;{char*s=strdup(av[2]);for(char*t=strtok(s,",");t;t=strtok(0,",")){Pair P;std::string n=t;size_t i=n.find('+');for(auto&k:L){if(n.substr(0,i)==k.name)P.a=&k;if(i!=std::string::npos&&n.substr(i+1)==k.name)P.b=&k;}if(P.a)W.push_back(P);}}
 bool Z=ac>9;float zr=Z?atof(av[6]):0;V zc=Z?V{(float)atof(av[7]),(float)atof(av[8]),(float)atof(av[9])}:V{0,0,0};int nv=Y.size(),w=S*W.size(),h=S*nv;std::vector<unsigned char>I((size_t)w*h*3,200);if(!w){puts("who?");return 1;}
 #pragma omp parallel for collapse(2) schedule(dynamic,8)
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){Pair&K=W[x/S];float ya=Y[y/S];V lo=K.a->lo,hi=K.a->hi;if(K.b){lo=K.b->lo;hi.x=K.b->hi.x;hi.z=std::max(hi.z,K.b->hi.z);lo.y=0;}V c=Z?zc:(lo+hi)*.5f;float R=Z?zr:std::max(hi.y-lo.y,hi.x-lo.x)*.53f;float u=((x%S+.5f)/(float)S-.5f)*2*R,v=(.5f-(y%S+.5f)/(float)S)*2*R;
  V f=norm(V{-sinf(ya),-.06f,-cosf(ya)}),r{cosf(ya),0,-sinf(ya)},up=cross(r,f);V o=c+r*u+up*v-f*3;const Eye2&E=EYEP[kindOf(*K.a)];V ea=E.at;float er=E.r;bool ey=K.a->name[0]=='h';float t=1.2f;int hit=0;V p;
  auto D=[&](V p){float d=K.a->f(p).d;if(K.b)d=std::min(d,K.b->f(p).d);return d;};
  for(int i=0;i<260&&t<5;i++){p=o+f*t;FULL=false;float d=D(p),de=9;if(ey)de=std::min(sph(p,ea,er),sph(p,{-ea.x,ea.y,ea.z},er));float m=std::min(d,de);if(m<.0006f){hit=d<=de?1:2;break;}t+=std::max(.0006f,m*.7f);}
  V col{.62f,.76f,.86f};if(hit){V n{0,1,0},cc;float sk=0,tn=0;if(hit==1){DET=true;float e=.0012f;n=norm(V{D({p.x+e,p.y,p.z})-D({p.x-e,p.y,p.z}),D({p.x,p.y+e,p.z})-D({p.x,p.y-e,p.z}),D({p.x,p.y,p.z+e})-D({p.x,p.y,p.z-e})});DET=false;Creature*g=K.b&&K.b->f(p).d<K.a->f(p).d?K.b:K.a;FULL=true;M m=g->f(p);FULL=false;cc=m.c;tn=m.tn*(g->name[0]=='h');V b=mix(V{1,1,1},V{.36f,.24f,.17f},tn);cc={cc.x*b.x,cc.y*b.y,cc.z*b.z};if(g->name[0]!='h'){V b=mix(V{1,1,1},V{.30f,.55f,.80f},m.tn);cc={cc.x*b.x,cc.y*b.y,cc.z*b.z};}}
   else{V e=ea;if(p.x<0)e.x=-e.x;n=norm(p-e);float q=acosf(cl(n.z*.995f+(e.x>0?1:-1)*n.x*.08f,-1,1));cc=q<.30f?hex(0x0a0608):q<.60f?hex(0x6a4022):hex(0xf7f0ea);if(dot(n,norm(V{-.26f,.34f,.90f}))>.985f)cc={1.6f,1.6f,1.6f};}
   float ao=0;for(float k:{.02f,.06f,.16f})ao+=cl(D(p+n*k)/k);ao/=3;float li=cl(dot(n,norm(V{-.45f,.7f,.75f})))*.80f+.45f*(.62f+.38f*n.y);col=cc*(li*(.40f+.60f*ao));}
  unsigned char*q=&I[((size_t)y*w+x)*3];q[0]=255*cl(col.x);q[1]=255*cl(col.y);q[2]=255*cl(col.z);}
 FILE*F=fopen(av[4],"wb");fprintf(F,"P6 %d %d 255\n",w,h);fwrite(I.data(),1,I.size(),F);fclose(F);return 0;}
