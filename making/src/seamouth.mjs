// A mouth that opens for the whale, the octopus and the turtle. Run from making/:   node src/seamouth.mjs [NAME...]
// Their sculpture is not kept in this repo, so mouth.h cannot do it. But the finished shapes have a dark groove between the lips. This makes a mouth of it:
// the end of the groove goes deeper into the head, a jaw bone gets the lower lip and the chin, and the bone carries what core.js needs:
//   open (how wide), tongue [y, z, half width, half height, half length, tilt] from the hinge, lip (where the food goes, seen from the head bone or the body)
// A model that has a jaw already is left alone. The version without one is in the history of the repo (fcf828d).
import fs from 'fs';import {execFileSync} from 'child_process';import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';import {NodeIO} from '@gltf-transform/core';import {EXTMeshoptCompression,KHRMeshQuantization} from '@gltf-transform/extensions';
await MeshoptEncoder.ready;await MeshoptDecoder.ready;const io=new NodeIO().registerExtensions([EXTMeshoptCompression,KHRMeshQuantization]).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},mix=(a,b,k)=>a+(b-a)*k;
// line: along the groove, [degrees from the front, seen from (0, z0); y of the lower lip; y of the upper lip; r at the end of the groove; r at the lips]
// deep: how much further the groove goes. own: it has a tongue already, which stays in one piece. H: the hinge. chin(y, z): how much of the chin goes along. from, to: where the lower lip begins to move less, and where it stands still (degrees)
const A={
 whale:{on:'body',z0:.5,mid:1.05,deep:.30,H:[0,-.10,.42],open:1.55,from:200,to:201,chin:(y,z)=>ss(.36,1.0,z),
  line:[[0,-.224,-.196,.845,.90],[35,-.224,-.194,.805,.875],[52,-.208,-.160,.768,.84],[76,-.124,-.080,.729,.785],[88,-.050,0,.735,.80],[97,.005,.03,.755,.80]],lip:[0,-.21,1.43],tongue:[-.162,.50,.40,.070,.36,-.03]},
 octopus:{on:'head',z0:.1,mid:0,own:true,deep:.05,H:[0,.86,.12],open:1,from:10,to:30,chin:(y,z)=>ss(.60,.76,y)*ss(.12,.26,z),
  line:[[0,.772,.833,.279,.359],[8,.782,.834,.283,.352],[14,.803,.841,.291,.360],[19,.835,.843,.30,.365]],lip:[0,.80,.47]},
 turtle:{on:'head',z0:.9,mid:.95,deep:.13,H:[0,.05,.93],open:1.6,from:9,to:36,chin:(y,z)=>ss(.92,1.08,z),
  line:[[0,.025,.047,.252,.283],[9,.031,.050,.253,.281],[18,.047,.069,.255,.284],[24,.063,.079,.248,.284],[28,.080,.088,.245,.284]],lip:[0,.035,1.20],tongue:[-.033,.120,.070,.018,.085,-.06]}};
const at=(L,d)=>{let i=0;while(i<L.length-2&&d>L[i+1][0])i++;const k=Math.min(1,Math.max(0,(d-L[i][0])/(L[i+1][0]-L[i][0])));return L[i].slice(1).map((v,j)=>mix(v,L[i+1][j+1],k));};
for(const n of process.argv.length>2?process.argv.slice(2):Object.keys(A)){const o=A[n],file=`../models/a/${n}.json`,x=JSON.parse(fs.readFileSync(file)),was=fs.statSync(file).size,d=await io.readBinary(new Uint8Array(Buffer.from(x[1],'base64'))),R=d.getRoot(),skin=R.listSkins()[0],p=R.listMeshes()[0].listPrimitives()[0];
 if(skin.listJoints().some(j=>j.getName()==='jaw')){console.log(n,'has a jaw');continue;}
 fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/_c.webp',Buffer.from(x[2],'base64'));const S=1024,px=execFileSync('ffmpeg',['-loglevel','error','-i','out/_c.webp','-vf',`scale=${S}:${S}`,'-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:1e8});
 const G=k=>p.getAttribute(k),P=G('POSITION'),U=G('TEXCOORD_0'),J=G('JOINTS_0'),W=G('WEIGHTS_0'),ibm=skin.getInverseBindMatrices(),sc=ibm.getElement(0,[])[0],nj=skin.listJoints().length,e=[],u=[],js=[],w=[];let moved=0,pushed=0;
 for(let i=0;i<P.getCount();i++){P.getElement(i,e);const q=e.map(v=>v*sc);q[1]-=o.mid;const a=Math.atan2(Math.abs(q[0]),q[2]-o.z0)*180/Math.PI,r=Math.hypot(q[0],q[2]-o.z0),L=o.line,end=L[L.length-1][0],[lo,hi,r0,r1]=at(L,a);
  if(a>150||r<r0*.7)continue;
  U.getElement(i,u);const t=(Math.min(S-1,u[1]*S|0)*S+Math.min(S-1,u[0]*S|0))*3,own=o.own&&Math.abs(q[0])<.062&&q[1]>.76&&q[1]<.815&&px[t+1]>px[t]*.40&&px[t+2]<px[t]*.735;
  // the weight of the jaw: nothing at the upper lip, all of it at the lower one
  const h=hi-lo;let j=ss(hi-h*.15,lo+h*(o.own?.45:.25),q[1])*o.chin(q[1],q[2])*(1-ss(o.from,o.to,a));if(own)j=1;
  const f=(r-r0)/(r1-r0);if(!own&&a<end&&q[1]>lo-.012&&q[1]<hi+.012&&f<.8){const k=o.deep*ss(.8,.2,f)*(1-ss(end*.45,end,a)*.9)/r;q[0]*=1-k;q[2]=o.z0+(q[2]-o.z0)*(1-k);q[1]+=o.mid;P.setElement(i,q.map(v=>v/sc));pushed++;}
  if(j<.004)continue;moved++;
  J.getElement(i,js);W.getElement(i,w);let m=0;for(let s=1;s<4;s++)if(w[s]<w[m])m=s;const rest=w.reduce((s,v,k)=>k===m?s:s+v,0);j=Math.round(j*255);let left=255-j,big=-1,W2=w.map((v,k)=>k===m?0:Math.round(v/rest*(255-j)));for(let s=0;s<4;s++)if(s!==m){left-=W2[s];if(big<0||W2[s]>W2[big])big=s;}W2[big]+=left;W2[m]=j;js[m]=nj;
  J.setElement(i,js);W.setElement(i,W2.map(v=>v/255));}
 const bone=d.createNode('jaw'),on=R.listNodes().find(q=>q.getName()===o.on),f=on.getWorldTranslation(),H=[o.H[0],o.H[1]+o.mid,o.H[2]],ex={open:o.open};if(o.tongue)ex.tongue=o.tongue;if(o.lip)ex.lip=[o.lip[0]-f[0],o.lip[1]+o.mid-f[1],o.lip[2]-f[2]].map(v=>+v.toFixed(3));
 bone.setTranslation(H.map((v,i)=>v-f[i])).setExtras(ex);on.addChild(bone);skin.addJoint(bone);const M=ibm.getArray(),M2=new Float32Array(M.length+16);M2.set(M);M2.set([sc,0,0,0,0,sc,0,0,0,0,sc,0,-H[0],-H[1],-H[2],1],M.length);ibm.setArray(M2);
 let ix=new Uint32Array(p.getIndices().getArray());const [map,k]=MeshoptEncoder.reorderMesh(ix,true,true),cnt=P.getCount();for(const s of p.listSemantics()){const a=p.getAttribute(s),z=a.getElementSize(),v=a.getArray(),q=new v.constructor(k*z);for(let i=0;i<cnt;i++)if(map[i]<k)for(let y=0;y<z;y++)q[map[i]*z+y]=v[i*z+y];a.setArray(q);}p.getIndices().setArray(new Uint16Array(ix));
 x[1]=Buffer.from(await io.writeBinary(d)).toString('base64');fs.writeFileSync(file,JSON.stringify(x));console.log(n,was>>10,'->',fs.statSync(file).size>>10,'KB | points of the jaw',moved,'| of the end of the groove',pushed);}
