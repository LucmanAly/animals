// Food and small things for the animals of Step M
static M bone(V p){M m;V c1=hex(0xfff3dc),c2=hex(0xe2c89a);V o=p-V{0,.12f,0};V q{fabsf(o.x),o.y,o.z};float d=cap(q,{0,0,0},{.24f,0,0},.062f,.070f);for(int i=-1;i<=1;i+=2)d=smin(d,ell(q,{.315f,0,.068f*i},{.098f,.086f,.088f}),.035f);m.add(d,FULL?mix(c1,c2,.55f*ss(.10f,.0f,o.y+.09f)+.25f*vn({p.x*9,p.y*22,p.z*22})):c1,.45f,0,.02f);return m;}
#define ENV5 {"f_bone",bone,{-.48f,-.03f,-.24f},{.48f,.28f,.24f},.008f,1.3f,0}
