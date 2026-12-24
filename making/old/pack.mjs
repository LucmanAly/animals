// raw sculpt -> compact, skinned, vertex-coloured GLB
import fs from 'fs';import {MeshoptSimplifier as S,MeshoptEncoder} from 'meshoptimizer';import {Document,NodeIO} from '@gltf-transform/core';import {EXTMeshoptCompression,KHRMeshQuantization} from '@gltf-transform/extensions';
const [,,which='all',target='80000',raw='raw',out='glb']=process.argv;await S.ready;await MeshoptEncoder.ready;
const names=['vampire','pumpkin','ghost','skeleton','cat','bat','mummy','werewolf'].filter(n=>which=='all'||which.split(',').includes(n));
for(const n of names){const b=fs.readFileSync(`${raw}/${n}.raw`),[nv,ni]=new Uint32Array(b.buffer.slice(b.byteOffset,b.byteOffset+8));const ab=b.buffer.slice(b.byteOffset+8,b.byteOffset+b.length);const v=new Float32Array(ab,0,nv*18);let ix=new Uint32Array(ab,nv*72,ni);
 const pos=new Float32Array(nv*3),at=new Float32Array(nv*7);for(let i=0;i<nv;i++){for(let k=0;k<3;k++){pos[i*3+k]=v[i*18+k];at[i*7+k]=v[i*18+3+k];at[i*7+3+k]=Math.sqrt(v[i*18+6+k]);}at[i*7+6]=v[i*18+9];}
 const tc=Math.min(ni,+target*3);if(tc<ni){const r=S.simplifyWithAttributes(ix,pos,3,at,7,[.35,.35,.35,.9,.9,.9,.4],null,tc,.02,[]);ix=r[0];}
 const map=new Int32Array(nv).fill(-1);let m=0;const idx=new Uint32Array(ix.length);for(let i=0;i<ix.length;i++){const k=ix[i];if(map[k]<0)map[k]=m++;idx[i]=map[k];}
 const P=new Float32Array(m*3),N=new Int8Array(m*3),C=new Uint16Array(m*4),J=new Uint8Array(m*4),W=new Uint8Array(m*4);
 for(let i=0;i<nv;i++){const o=map[i];if(o<0)continue;const q=i*18;for(let k=0;k<3;k++){P[o*3+k]=v[q+k];N[o*3+k]=Math.round(v[q+3+k]*127);}for(let k=0;k<4;k++){C[o*4+k]=Math.round(Math.min(1,v[q+6+k])*65535);J[o*4+k]=v[q+10+k];}let s=0;for(let k=1;k<4;k++){W[o*4+k]=Math.round(v[q+14+k]*255);s+=W[o*4+k];}W[o*4]=255-s;}
 const d=new Document(),bf=d.createBuffer(),bones=JSON.parse(fs.readFileSync(`${raw}/${n}.json`));
 // positions are quantized to 16 bits inside a scaled node, so the skin's bind matrices undo the scale
 let mx=0;for(const x of P)mx=Math.max(mx,Math.abs(x));const Q=new Int16Array(P.length);for(let i=0;i<P.length;i++)Q[i]=Math.round(P[i]/mx*32767);
 const A=(t,a,nrm=false)=>d.createAccessor().setType(t).setArray(a).setNormalized(nrm).setBuffer(bf);
 const pr=d.createPrimitive().setIndices(A('SCALAR',m<65536?new Uint16Array(idx):idx)).setAttribute('POSITION',A('VEC3',Q,true)).setAttribute('NORMAL',A('VEC3',N,true)).setAttribute('COLOR_0',A('VEC4',C,true)).setAttribute('JOINTS_0',A('VEC4',J)).setAttribute('WEIGHTS_0',A('VEC4',W,true)).setMaterial(d.createMaterial(n));
 const nodes=bones.map(b=>d.createNode(b.n));const ibm=new Float32Array(bones.length*16);bones.forEach((b,i)=>{const p=b.p<0?[0,0,0]:bones[b.p].at;nodes[i].setTranslation(b.at.map((x,k)=>x-p[k]));if(b.p>=0)nodes[b.p].addChild(nodes[i]);ibm.set([mx,0,0,0,0,mx,0,0,0,0,mx,0,-b.at[0],-b.at[1],-b.at[2],1],i*16);});
 const sk=d.createSkin(n).setSkeleton(nodes[0]).setInverseBindMatrices(A('MAT4',ibm));nodes.forEach(x=>sk.addJoint(x));
 d.createScene(n).addChild(nodes[0]).addChild(d.createNode(n+'_skin').setMesh(d.createMesh(n).addPrimitive(pr)).setSkin(sk));
 d.createExtension(KHRMeshQuantization).setRequired(true);d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
 const io=new NodeIO().registerExtensions([EXTMeshoptCompression,KHRMeshQuantization]).registerDependencies({'meshopt.encoder':MeshoptEncoder});fs.mkdirSync(out,{recursive:true});const g=await io.writeBinary(d);fs.writeFileSync(`${out}/${n}.glb`,g);console.log(n,'tris',ix.length/3,'verts',m,(g.length/1024|0)+'KB');}
