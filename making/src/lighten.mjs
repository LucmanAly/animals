// A finished model, lighter: smaller pictures, and fewer triangles if asked. Run from making/:
//   node src/lighten.mjs NAME PIXELS [TRIANGLES]      an animal
//   node src/lighten.mjs scenery WORLD                the scenery of a world: only packed better
//   node src/lighten.mjs pack NAME NAME...            animals: only the shape is packed better, nothing changes
//   OUT=p node src/lighten.mjs pack NAME NAME...      the same for people
//   node src/lighten.mjs take WORLD                   puts the pieces named under "take" in worlds/WORLD.json into its scenery: new name: [other world, piece, triangles]
// then: python3 aw.py data WORLD, node make-offline.mjs
// then: node src/far.mjs
// The model in ../models/a/ is replaced. The larger one stays in the history of the repo. Look at the animal afterwards.
import fs from 'fs';import {execFileSync} from 'child_process';import {MeshoptSimplifier as S,MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';import {NodeIO} from '@gltf-transform/core';import {EXTMeshoptCompression,KHRMeshQuantization} from '@gltf-transform/extensions';
await S.ready;await MeshoptEncoder.ready;await MeshoptDecoder.ready;
let [,,n,px,tris]=process.argv;
const io=new NodeIO().registerExtensions([EXTMeshoptCompression,KHRMeshQuantization]).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
// the mesh: fewer triangles if asked, then points and triangles in an order that packs well (the shape stays the same)
async function mesh(b64,name,tris){const d=await io.readBinary(new Uint8Array(Buffer.from(b64,'base64')));
 for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){let ix=new Uint32Array(p.getIndices().getArray());const P=p.getAttribute('POSITION'),N=p.getAttribute('NORMAL'),c=P.getCount();
  if(tris&&tris*3<ix.length){const pos=new Float32Array(c*3),nr=new Float32Array(c*3),e=[];for(let i=0;i<c;i++){P.getElement(i,e);pos.set(e.slice(0,3),i*3);N.getElement(i,e);nr.set(e.slice(0,3),i*3);}{const K=p.getAttribute('COLOR_0');if(!p.getAttribute('JOINTS_0')&&K){const at=new Float32Array(c*6);for(let i=0;i<c;i++){at.set(nr.subarray(i*3,i*3+3),i*6);K.getElement(i,e);at.set(e.slice(0,3).map(Math.sqrt),i*6+3);}ix=S.simplifyWithAttributes(ix,pos,3,at,6,[.2,.2,.2,.7,.7,.7],null,tris*3,1,[])[0];}else ix=S.simplifyWithAttributes(ix,pos,3,nr,3,[.3,.3,.3],null,tris*3,1,[])[0];}console.log(name,ix.length/3,'triangles');}
  const [map,k]=MeshoptEncoder.reorderMesh(ix,true,true); // changes ix; map: old point -> new point
  for(const s of p.listSemantics()){const a=p.getAttribute(s),z=a.getElementSize(),o=a.getArray(),q=new o.constructor(k*z);for(let i=0;i<c;i++)if(map[i]<k)for(let j=0;j<z;j++)q[map[i]*z+j]=o[i*z+j];a.setArray(q);}p.getIndices().setArray(k<65536?new Uint16Array(ix):ix);}
 return Buffer.from(await io.writeBinary(d)).toString('base64');}
if(n==='scenery'){const L=JSON.parse(fs.readFileSync(px=`../models/${px}.json`)),was=fs.statSync(px).size;for(const q of L)q[1]=await mesh(q[1],q[0]);fs.writeFileSync(px,'[\n'+L.map(q=>JSON.stringify(q)).join(',\n')+'\n]');console.log(px,was>>10,'->',fs.statSync(px).size>>10,'KB');process.exit();}
if(n==='take'){const file=`../models/${px}.json`,T=JSON.parse(fs.readFileSync(`worlds/${px}.json`)).take||{},L=JSON.parse(fs.readFileSync(file)).filter(q=>!T[q[0]]);for(const k in T){const [w,name,t]=T[k];L.push([k,await mesh(JSON.parse(fs.readFileSync(`../models/${w}.json`)).find(q=>q[0]===name)[1],k,t)]);}fs.writeFileSync(file,'[\n'+L.map(q=>JSON.stringify(q)).join(',\n')+'\n]');console.log(file,L.length,'pieces',fs.statSync(file).size>>10,'KB');process.exit();}
if(n==='pack'){for(const q of process.argv.slice(3)){const f=`../models/${process.env.OUT||'a'}/${q}.json`,x=JSON.parse(fs.readFileSync(f)),was=fs.statSync(f).size;x[1]=await mesh(x[1],q);x.length=4;fs.writeFileSync(f,JSON.stringify(x));console.log(q,was>>10,'->',fs.statSync(f).size>>10,'KB');}process.exit();}
const file=`../models/a/${n}.json`,x=JSON.parse(fs.readFileSync(file)),was=fs.statSync(file).size;
for(const i of [2,3]){const a=`out/_l${n}.webp`,b=`out/_m${n}.webp`;fs.writeFileSync(a,Buffer.from(x[i],'base64'));execFileSync('ffmpeg',['-y','-loglevel','error','-i',a,'-vf',`scale='min(iw,${px})':-1:flags=lanczos`,'-c:v','libwebp','-quality',i===2?'86':'82',b]);x[i]=fs.readFileSync(b).toString('base64');fs.rmSync(a);fs.rmSync(b);}
x[1]=await mesh(x[1],n,+tris);x.length=4; // the points have a new order, so the far triangles go. node src/far.mjs makes them again
fs.writeFileSync(file,JSON.stringify(x));console.log(n,was>>10,'->',fs.statSync(file).size>>10,'KB');
