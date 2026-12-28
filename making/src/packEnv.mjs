import fs from 'fs';import {MeshoptSimplifier as S,MeshoptEncoder} from 'meshoptimizer';import {Document,NodeIO} from '@gltf-transform/core';import {EXTMeshoptCompression,KHRMeshQuantization} from '@gltf-transform/extensions';
await S.ready;await MeshoptEncoder.ready;
// scenery and food of one world: node src/packEnv.mjs air   (names and triangle counts come from worlds/air.json; "like" reuses another sculpt as a lighter copy)
const w=process.argv[2],SPEC=JSON.parse(fs.readFileSync(`worlds/${w}.json`)),LIKE=SPEC.like||{};
async function one(n,target){const b=fs.readFileSync(`rawe/${LIKE[n]||n}.raw`),[nv,ni]=new Uint32Array(b.buffer.slice(b.byteOffset,b.byteOffset+8));const ab=b.buffer.slice(b.byteOffset+8,b.byteOffset+b.length);const v=new Float32Array(ab,0,nv*18);let ix=new Uint32Array(ab,nv*72,ni);
 const pos=new Float32Array(nv*3),at=new Float32Array(nv*7);for(let i=0;i<nv;i++){for(let k=0;k<3;k++){pos[i*3+k]=v[i*18+k];at[i*7+k]=v[i*18+3+k];at[i*7+3+k]=Math.sqrt(v[i*18+6+k]);}at[i*7+6]=v[i*18+9];}
 if(target*3<ni)ix=S.simplifyWithAttributes(ix,pos,3,at,7,[.2,.2,.2,.8,.8,.8,.3],null,target*3,1,[])[0];
 const map=new Int32Array(nv).fill(-1);let m=0;const idx=new Uint32Array(ix.length);for(let i=0;i<ix.length;i++){const k=ix[i];if(map[k]<0)map[k]=m++;idx[i]=map[k];}
 let mx=0;const Q=new Int16Array(m*3),N=new Int8Array(m*3),C=new Uint16Array(m*4);for(let i=0;i<nv;i++)if(map[i]>=0)for(let k=0;k<3;k++)mx=Math.max(mx,Math.abs(v[i*18+k]));
 for(let i=0;i<nv;i++){const o=map[i];if(o<0)continue;const q=i*18;for(let k=0;k<3;k++){Q[o*3+k]=Math.round(v[q+k]/mx*32767);N[o*3+k]=Math.round(v[q+3+k]*127);}for(let k=0;k<4;k++)C[o*4+k]=Math.round(Math.min(1,v[q+6+k])*65535);}
 const d=new Document(),bf=d.createBuffer(),A=(t,a,nrm=false)=>d.createAccessor().setType(t).setArray(a).setNormalized(nrm).setBuffer(bf);
 const pr=d.createPrimitive().setIndices(A('SCALAR',m<65536?new Uint16Array(idx):idx)).setAttribute('POSITION',A('VEC3',Q,true)).setAttribute('NORMAL',A('VEC3',N,true)).setAttribute('COLOR_0',A('VEC4',C,true));
 d.createScene(n).addChild(d.createNode(n).setMesh(d.createMesh(n).addPrimitive(pr)).setScale([mx,mx,mx]));d.createExtension(KHRMeshQuantization).setRequired(true);d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
 const io=new NodeIO().registerExtensions([EXTMeshoptCompression,KHRMeshQuantization]).registerDependencies({'meshopt.encoder':MeshoptEncoder});const g=await io.writeBinary(d);return [n,Buffer.from(g).toString('base64')];}
const L=SPEC.more?JSON.parse(fs.readFileSync(`../models/${w}.json`)).filter(q=>!(q[0] in SPEC.scenery)):[];for(const n in SPEC.scenery)L.push(await one(n,SPEC.scenery[n]));const s='[\n'+L.map(x=>JSON.stringify(x)).join(',\n')+'\n]';fs.writeFileSync(`../models/${w}.json`,s);console.log(w,(s.length/1024|0)+'KB');
