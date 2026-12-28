// The parts every world shares: loading, light, sky, sound, and animals that live and move.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { SWIM, MID } from './swim.js';
const { sin, cos, PI, min, max, abs, floor, random, hypot, atan2, exp, sqrt } = Math;
export const clamp = (x, a = 0, b = 1) => max(a, min(b, x)), lerp = (a, b, t) => a + (b - a) * t, ease = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const pulse = (s, d) => s < 0 || s > d ? 0 : ease(0, .18, s) * (1 - ease(d - .35, d, s));
let sd = 11; export const seed = n => { sd = n; }, r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * r();
export const turn = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };

// ---------- loading
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const bytes = b64 => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
export const parse = async b64 => (await loader.parseAsync(bytes(b64).buffer, '')).scene;
export const loading = { got: 0, all: 0, show() {} };
export async function getJSON(path, size = 0) {
  loading.all += size; const q = await fetch(path); if (!q.ok) throw Error(path + ' ' + q.status);
  if (!q.body) { const j = await q.json(); loading.got += size; loading.show(); return j; }
  const rd = q.body.getReader(), parts = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; loading.got += value.length; loading.show(); }
  loading.got += size - n; loading.show(); return JSON.parse(await new Blob(parts).text());
}
export async function picture(b64, srgb) { const im = new Image(); im.src = URL.createObjectURL(new Blob([bytes(b64)], { type: 'image/webp' })); await im.decode(); URL.revokeObjectURL(im.src); const t = new T.Texture(im); if (srgb) t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; t.needsUpdate = true; return t; }
export async function scenery(list) { const g = {}; for (const [n, b] of list) { const s = await parse(b); s.updateMatrixWorld(true); s.traverse(m => { if (m.isMesh) { const q = m.geometry, p = q.attributes.position, a = new Float32Array(p.count * 3), v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); v.toArray(a, i * 3); } q.setAttribute('position', new T.BufferAttribute(a, 3)); q.computeBoundingBox(); q.computeBoundingSphere(); g[n] = q; } }); } return g; }

// ---------- materials. uSea: x dancing light, y time, z water surface. uWind: x time, y strength
export const U = { uSea: { value: new T.Vector4(0, 0, 99, 0) }, uWind: { value: new T.Vector2(0, 1) }, uGlow: { value: 0 }, uRim: { value: new T.Color('#ffffff').multiplyScalar(.05) } };
const CAUS = `uniform vec4 uSea;float caus(vec2 p){p=mod(p,6.28318)-250.;vec2 i=p;float c=1.,t=uSea.y*.55;for(int n=0;n<3;n++){float k=t*(1.-3.5/float(n+1));i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(p.x/(sin(i.x+k)/.005),p.y/(cos(i.y+k)/.005)));}c/=3.;c=1.17-pow(c,1.4);return clamp(pow(abs(c),8.)*3.2,0.,1.);}
vec3 wetLight(vec3 n){if(uSea.x<.01)return vec3(0.);vec3 w=transpose(mat3(viewMatrix))*(-vViewPosition-viewMatrix[3].xyz);return vec3(.72,1.,.94)*caus(w.xz*.62+vec2(w.y*.35,w.y*-.25)+20.)*uSea.x*smoothstep(-.35,.65,(transpose(mat3(viewMatrix))*n).y);}`;
const SWAY = k => ['#include <begin_vertex>', `#include <begin_vertex>
 #ifdef USE_INSTANCING
 vec3 wp=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
 #else
 vec3 wp=modelMatrix[3].xyz;
 #endif
 {float hh=max(0.,position.y),q=wp.x*.35+wp.z*.23;float g=sin(uWind.x*1.3+q)*.6+sin(uWind.x*2.7+q*2.3)*.4;transformed.x+=(g+.35)*${k.toFixed(4)}*hh*hh*uWind.y;transformed.z+=cos(uWind.x*1.1+q*1.7)*${(k * .5).toFixed(4)}*hh*hh*uWind.y;}`];
export function paint(o = {}, sway = 0) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, ...o });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); if (sway) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 uWind;').replace(...SWAY(sway));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uGlow;uniform vec3 uRim;${CAUS}`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vColor.a,.08,1.);')
      .replace('#include <emissivemap_fragment>', `{float pane=(1.-smoothstep(.19,.23,vColor.a))*smoothstep(.55,.8,vColor.r)*smoothstep(.75,.5,vColor.b);totalEmissiveRadiance+=vec3(1.,.72,.34)*pane*uGlow;float fz=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);totalEmissiveRadiance+=uRim*fz+diffuseColor.rgb*wetLight(normal);}`); };
  m.customProgramCacheKey = () => 'paint' + sway; return m;
}
const SOFT = T.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', 'vec3 wr = vec3(.36, .22, .15) * vColor.r + .16 * vColor.g; vec3 irradiance = saturate((dot(geometryNormal, directLight.direction) + wr) / ((1. + wr) * (1. + wr))) * directLight.color;');
export function studio(map, detail) {
  const m = new T.MeshStandardMaterial({ map, normalMap: detail, vertexColors: true, roughness: 1 }), hue = m.userData.hue = { value: 0 }, tint = m.userData.tint = { value: new T.Vector4(1, 1, 1, 0) };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U, { uHue: hue, uTint: tint });
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 uRim;uniform float uHue;uniform vec4 uTint;vec4 det;${CAUS}`).replace('#include <color_fragment>', 'if(uTint.w>0.)diffuseColor.rgb*=mix(vec3(1.),uTint.rgb,uTint.w*vColor.g);if(uHue>0.){float a=uHue*6.28318;vec3 k=vec3(.57735);vec3 c=diffuseColor.rgb;diffuseColor.rgb=max(vec3(0.),c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a)));}')
      .replace('#include <roughnessmap_fragment>', 'det=texture2D(normalMap,vNormalMapUv);float roughnessFactor=clamp(det.b,.05,1.);').replace('#include <lights_physical_pars_fragment>', SOFT)
      .replace('#include <normal_fragment_maps>', '{vec3 k=vec3(det.xy*2.-1.,0.);k.z=sqrt(max(.04,1.-dot(k.xy,k.xy)));normal=normalize(tbn*k);vec3 vd=normalize(vViewPosition);float nv=dot(normal,vd);if(nv<.16)normal=normalize(normal+vd*(.16-nv));}')
      .replace('#include <emissivemap_fragment>', '{float fz=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.),up=.2+.8*clamp(normal.y*.5+.5,0.,1.);totalEmissiveRadiance+=uRim*fz*2.*up+diffuseColor.rgb*vColor.g*pow(fz,.62)*.35*up+diffuseColor.rgb*wetLight(normal)*.5;}'); };
  m.customProgramCacheKey = () => 'studio'; return m;
}
export const plain = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .6, ...o });

// ---------- sky dome: day and night in one
const NOISE = 'float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.5+n2(p*2.1+3.7)*.27+n2(p*4.3+9.1)*.15+n2(p*8.7+1.3)*.08;}';
export function skyDome(day, night, sunAt) {
  const c = v => new T.Color(v).convertLinearToSRGB(), u = { tm: U.uWind, n: { value: 0 }, a: { value: day.map(c) }, b: { value: night.map(c) }, s: { value: sunAt.clone().normalize() } };
  const m = new T.Mesh(new T.SphereGeometry(170, 48, 32), new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, toneMapped: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}', fragmentShader: `varying vec3 d;uniform vec2 tm;uniform float n;uniform vec3 a[3],b[3],s;${NOISE}
  void main(){vec3 v=normalize(d);float y=max(0.,v.y);vec3 c=mix(mix(a[2],a[1],smoothstep(0.,.18,y)),a[0],smoothstep(.12,.75,y)),k=mix(mix(b[2],b[1],smoothstep(0.,.2,y)),b[0],smoothstep(.15,.8,y));c=mix(c,k,n);
  float q=max(0.,dot(v,s));c+=(1.-n)*(vec3(1.,.86,.55)*(pow(q,9.)*.22+pow(q,120.)*.35)+vec3(1.,.97,.85)*smoothstep(.9975,.9985,q));
  vec3 mo=normalize(vec3(-s.x,.52,s.z));float g=dot(v,mo);float disc=smoothstep(.9962,.9968,g);c+=n*(vec3(.95,.93,.80)*disc*(.82+.18*n2(v.xy*60.))+vec3(.35,.42,.6)*pow(max(0.,g),40.)*.5);
  vec2 p=v.xz/(v.y+.22);float cl=fb(p*1.15+tm.x*.006),cs=fb(p*1.15+tm.x*.006+s.xz*.12),w=smoothstep(.50,.72,cl)*smoothstep(.02,.22,v.y);vec3 cc=mix(vec3(.80,.86,.95),vec3(1.,.99,.96),clamp(.55+(cl-cs)*4.,0.,1.));cc=mix(cc,vec3(.16,.20,.36),n);c=mix(c,cc,w*(.92-.35*n)*(1.-disc*n));
  if(n>.05){vec2 e=vec2(atan(v.z,v.x)*22.,v.y*30.);vec2 i=floor(e);float h=h1(i);vec2 o=vec2(h1(i+3.),h1(i+7.))*.7+.15;c+=n*(1.-w)*smoothstep(.11,.0,length(fract(e)-o))*step(.80,h)*(.55+.45*sin(tm.x*2.+h*90.))*smoothstep(.05,.35,v.y);}
  gl_FragColor=vec4(c+(h1(gl_FragCoord.xy)-.5)*.008,1.);}` })); m.frustumCulled = false; m.renderOrder = -10; m.userData.u = u; return m;
}

// ---------- ground: fine in the middle, wide at the edges. H(x,z) height, C(x,z,out) colour
export function ground(H, C, R = 95, N = 190, grain = 1) {
  const g = new T.PlaneGeometry(2, 2, N, N).rotateX(-PI / 2), p = g.attributes.position, col = new Float32Array(p.count * 3), c = new T.Color(), w = u => (.30 * u + .70 * u * abs(u) * abs(u)) * R;
  for (let i = 0; i < p.count; i++) { const x = w(p.getX(i)), z = w(p.getZ(i)); p.setXYZ(i, x, H(x, z), z); C(x, z, c); c.toArray(col, i * 3); } g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .97 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;${NOISE}${CAUS}`).replace('#include <color_fragment>', `#include <color_fragment>\n{float d=exp(-vViewPosition.z*.022);float q=n2(vW.xz*7.)*.5+n2(vW.xz*19.)*.3+n2(vW.xz*41.)*.2,l=fb(vW.xz*.35);diffuseColor.rgb*=1.+(q-.5)*${(.42 * grain).toFixed(2)}*d+(l-.5)*.22;}`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*wetLight(normal);'); }; m.customProgramCacheKey = () => 'ground' + grain;
  const o = new T.Mesh(g, m); o.receiveShadow = true; o.frustumCulled = false; return o;
}
// tufts of grass that lean in the wind
export function grass(n, place, C, o = {}) {
  const P = [], K = [], ix = [], B = o.blades || 6; seed(o.seed || 5); for (let i = 0; i < B; i++) { const a = i / B * 6.283 + r(), x = cos(a) * .07 * r() * 2, z = sin(a) * .07 * r() * 2, w = .020 + r() * .014, h = (o.h || .34) * (.65 + r() * .6), lx = cos(a) * h * .42, lz = sin(a) * h * .42, k = P.length / 3; P.push(x - w * sin(a), 0, z + w * cos(a), x + w * sin(a), 0, z - w * cos(a), x + lx * .4 - w * .8 * sin(a), h * .6, z + lz * .4 + w * .8 * cos(a), x + lx * .4 + w * .8 * sin(a), h * .6, z + lz * .4 - w * .8 * cos(a), x + lx, h, z + lz); K.push(.62, .62, .62, .62, .62, .62, .95, .95, .95, .95, .95, .95, 1.22, 1.22, 1.22); ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k + 2, k + 3, k + 4); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(ix);
  const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .9 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 uWind;').replace(...SWAY(o.sway || .55)); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); }; m.customProgramCacheKey = () => 'grass' + (o.sway || .55);
  const im = new T.InstancedMesh(g, m, n), O = new T.Object3D(), c = new T.Color(); let k = 0; for (let i = 0; i < n * 5 && k < n; i++) { const q = place(); if (!q) continue; O.position.set(q[0], q[1], q[2]); O.rotation.y = r() * 6.28; O.scale.setScalar(q[3] || 1); O.updateMatrix(); im.setMatrixAt(k, O.matrix); C(q[0], q[2], c); c.offsetHSL((r() - .5) * .03, 0, (r() - .5) * .06); im.setColorAt(k++, c); } im.count = k; im.receiveShadow = true; im.frustumCulled = false; return im;
}
export function many(geo, mat, list, cast = true) { const im = new T.InstancedMesh(geo, mat, list.length), O = new T.Object3D(), c = new T.Color(); list.forEach((q, i) => { O.position.set(q.x, q.y || 0, q.z); O.rotation.set(q.rx || 0, q.a || 0, q.rz || 0); q.sy ? O.scale.set(q.s, q.sy, q.s) : O.scale.setScalar(q.s || 1); O.updateMatrix(); im.setMatrixAt(i, O.matrix); im.setColorAt(i, c.set(q.c || '#ffffff')); }); im.castShadow = cast; im.receiveShadow = true; im.frustumCulled = false; return im; }
// still water with rings, sky colours and glints
export function pond(rad, o = {}) {
  const u = { t: U.uWind, n: { value: 0 }, sky: { value: new T.Color(o.sky || '#a9dcf5').convertLinearToSRGB() }, deep: { value: new T.Color(o.deep || '#2f86a8').convertLinearToSRGB() }, ring: { value: new T.Vector4(0, 0, -99, 0) }, s: { value: (o.sun || new T.Vector3(-.4, .5, .3)).clone().normalize() }, R: { value: rad } };
  const m = new T.Mesh(new T.CircleGeometry(rad, 64).rotateX(-PI / 2), new T.ShaderMaterial({ uniforms: u, transparent: true, toneMapped: false, vertexShader: 'varying vec3 w;varying vec2 l;void main(){l=position.xz;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `varying vec3 w;varying vec2 l;uniform vec2 t;uniform float n,R;uniform vec3 sky,deep,s;uniform vec4 ring;${NOISE}
  void main(){vec3 V=normalize(cameraPosition-w);vec2 g=vec2(n2(w.xz*1.7+t.x*.35)-n2(w.xz*1.7+vec2(.2,0.)+t.x*.35),n2(w.zx*1.9-t.x*.3)-n2(w.zx*1.9+vec2(.2,0.)-t.x*.3))*.55+vec2(n2(w.xz*6.+t.x)-.5,n2(w.zx*6.-t.x)-.5)*.10;
  float a=t.x-ring.z,d=distance(w.xz,ring.xy);if(a<3.){float q=d-a*2.2;g+=normalize(w.xz-ring.xy+.001)*sin(q*7.)*exp(-q*q*1.6)*(1.-a/3.)*.6;}
  vec3 N=normalize(vec3(g.x,1.,g.y));float f=.10+.90*pow(1.-max(0.,dot(N,V)),3.);vec3 c=mix(deep,sky,clamp(f+.25,0.,.92));c=mix(c,vec3(.93,.99,1.),smoothstep(.62,.80,n2(w.xz*vec2(2.2,5.)+t.x*.5)*n2(w.xz*3.1-t.x*.4)*2.)*.35);c+=vec3(1.,.95,.75)*pow(max(0.,dot(reflect(-V,N),s)),160.)*1.3*(1.-n);
  c=mix(c,c*vec3(.22,.30,.52)+vec3(.02,.03,.07),n);float e=length(l)/R;gl_FragColor=vec4(c,.93*smoothstep(1.,.93,e));}` })); m.userData.u = u; m.renderOrder = 1; return m;
}

// ---------- sound
export const snd = { ctx: null, buf: {}, on: true, voice: null, amb: null };
let master, talk, fxg, ambg;
export function wake() { if (!snd.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; snd.ctx = new C(); master = snd.ctx.createGain(); master.gain.value = snd.on ? 1 : 0; const co = snd.ctx.createDynamicsCompressor(); master.connect(co); co.connect(snd.ctx.destination); talk = snd.ctx.createGain(); talk.gain.value = 1; fxg = snd.ctx.createGain(); fxg.gain.value = .8; ambg = snd.ctx.createGain(); ambg.gain.value = .5; for (const g of [talk, fxg, ambg]) g.connect(master); } if (snd.ctx.state !== 'running') snd.ctx.resume().catch(() => {}); }
export const mute = on => { snd.on = on; if (master) master.gain.setTargetAtTime(on ? 1 : 0, snd.ctx.currentTime, .05); };
export const keep = pack => { for (const k in pack) snd.buf[k] = pack[k]; };
async function tone(id) { let b = snd.buf[id]; if (!b || !snd.ctx) return null; if (typeof b === 'string') { b = snd.buf[id] = snd.ctx.decodeAudioData(bytes(b).buffer).catch(() => null); } return snd.buf[id] = await b; }
export async function play(id, { vol = 1, rate = 1, loop = false, to = fxg } = {}) { const b = await tone(id); if (!b) return null; const s = snd.ctx.createBufferSource(), g = snd.ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; s.loop = loop; g.gain.value = vol; s.connect(g); g.connect(to || fxg); s.start(); return { s, g, d: b.duration / rate, stop(t = .15) { try { g.gain.setTargetAtTime(0, snd.ctx.currentTime, t / 3); s.stop(snd.ctx.currentTime + t * 2); } catch {} } }; }
let turnNo = 0; const hush = () => { turnNo++; snd.voice?.stop(.08); snd.voice = null; };
export { hush };
// say a line and wait for it. A newer line cuts an older one short, and the older one then answers false
export async function say(id) { hush(); const me = turnNo, v = await play(id, { to: talk }); if (me !== turnNo) { v?.stop(.02); return false; } snd.voice = v; ambg?.gain.setTargetAtTime(.18, snd.ctx.currentTime, .1); await wait(v ? v.d * 1000 + 60 : 1400); if (me !== turnNo) return false; ambg?.gain.setTargetAtTime(.5, snd.ctx.currentTime, .4); return true; }
export const wait = ms => new Promise(f => setTimeout(f, ms));
export async function ambience(id, vol = 1) { snd.amb?.stop(.8); snd.amb = null; if (id) { snd.want = id; const a = await play(id, { loop: true, to: ambg, vol }); if (snd.want !== id) a?.stop(.1); else snd.amb = a; } else snd.want = null; }

// ---------- eyes that look about and blink
const EYES = {
  eagle: { at: [.193, 1.25, .902], r: .079, turn: .69, iris: ['#876018', '#ffbb32', '#371903'], lid: '#fff9e9', size: .9 },
  eaglet: { at: [.223, 1.425, .471], r: .113, turn: .38, iris: ['#633d23', '#94623e', '#24101a'], lid: '#959399', size: .9 },
  owl: { at: [.219, 1.391, .504], r: .155, turn: .13, iris: ['#c3720a', '#ffcb33', '#42190b'], lid: '#703923', size: .92 },
  bat: { at: [.177, 1.16, .6], r: .091, turn: .41, iris: ['#593342', '#a56742', '#281827'], lid: '#80504a', size: .95 },
  butterfly: { at: [.103, 1.091, .49], r: .071, turn: .72, iris: ['#2f4457', '#5ca1c7', '#1d1933'], lid: '#362655', size: .92 },
  bee: { at: [.171, 1.1, .686], r: .096, turn: .47, iris: ['#593022', '#90564a', '#1c0d16'], lid: '#ffb127', size: .98 },
  caterpillar: { at: [.137, 1.232, .733], r: .076, turn: .48, iris: ['#632d20', '#a36923', '#231816'], lid: '#94cd33', size: .96 },
  larva: { at: [.137, 1.232, .733], r: .076, turn: .48, iris: ['#632d20', '#a36923', '#231816'], lid: '#ffe3a5', size: .96 },
  cow: { at: [.158, 1.628, 1.232], r: .062, turn: .62, iris: ['#4a2a18', '#8a5a34', '#1a0c06'], lid: '#2b2628', size: .86 }, calf: { like: 'cow' },
  horse: { at: [.142, 2.142, 1.215], r: .060, turn: .66, iris: ['#4a2a18', '#8a5a34', '#1a0c06'], lid: '#6d3a1e', size: .88 },
  zebra: { at: [.142, 1.982, 1.175], r: .060, turn: .66, iris: ['#3a2216', '#7a5236', '#140a06'], lid: '#241c1c', size: .88 },
  sheep: { at: [.134, 1.517, 1.0], r: .054, turn: .60, iris: ['#b07a2a', '#ecc36a', '#4a2c0c'], lid: '#e6cba9', size: .82 },
  goat: { at: [.119, 1.652, .915], r: .053, turn: .60, iris: ['#c08a2c', '#f2cf72', '#5a350c'], lid: '#9b5a2e', size: .82, bar: true }, kid: { like: 'goat' },
  pig: { at: [.142, 1.118, 1.058], r: .054, turn: .46, iris: ['#4a2a18', '#8f5f3a', '#1a0c06'], lid: '#eaa79c', size: .95 },
  duck: { at: [.134, 1.300, .570], r: .052, turn: .78, iris: ['#2a2024', '#5c463c', '#0a0708'], lid: '#f2ece6', size: .96 }, duckling: { at: [.166, 1.005, .378], r: .062, turn: .56, iris: ['#2a1a12', '#5a3a26', '#0a0504'], lid: '#ffd84a', size: .97 },
  dog: { at: [.104, 1.283, .858], r: .052, turn: .36, iris: ['#5a3018', '#a8703a', '#1f0f07'], lid: '#2f2a2c', size: .95 },
  hen: { at: [.082, 1.545, .478], r: .040, turn: .95, iris: ['#e08a1e', '#ffc85a', '#6d2f05'], lid: '#d8262c', size: .84 },
  chick: { at: [.176, 1.02, .28], r: .062, turn: .55, iris: ['#2a1a12', '#5a3a26', '#0a0504'], lid: '#ffd84a', size: .96 },
  lion: { at: [.102, 1.498, 1.14], r: .056, turn: .24, iris: ['#c9861e', '#ffd36a', '#5a2f08'], lid: '#a8763e', size: .78 }, lioness: { like: 'lion' },
  elephant: { at: [.250, 1.690, .975], r: .058, turn: .80, iris: ['#8a5226', '#d09a58', '#2c1408'], lid: '#7e7875', size: .80 }, ecalf: { like: 'elephant' },
  giraffe: { at: [.110, 2.968, .920], r: .054, turn: .72, iris: ['#2f1b10', '#6a452a', '#100805'], lid: '#8a5a34', size: .92 },
  gorilla: { at: [.094, 1.572, .884], r: .052, turn: .26, iris: ['#4a2814', '#8a5a34', '#180a04'], lid: '#5a4c4a', size: .92 }, gbaby: { like: 'gorilla' }, toucan: { at: [.150, 1.375, .206], r: .042, turn: 1.0, iris: ['#2a1a12', '#5c3c26', '#0a0504'], lid: '#2f8fe8', size: .92 },
  reindeer: { at: [.142, 1.545, .985], r: .052, turn: .72, iris: ['#3e2414', '#7a5030', '#160a04'], lid: '#6e5646', size: .95 }, rdcalf: { like: 'reindeer' }, puffin: { at: [.168, 1.290, .224], r: .044, turn: .84, iris: ['#3a2c2a', '#6a4c40', '#120a08'], lid: '#d9d8dc', size: .92 }, puffling: { at: [.170, .965, .242], r: .058, turn: .66, iris: ['#2a2024', '#54464a', '#0a0708'], lid: '#a9a5aa', size: .95 },
  rhino: { at: [.198, 1.202, 1.178], r: .054, turn: .74, iris: ['#4a2c1a', '#8a6240', '#1a0d06'], lid: '#8f8783', size: .95 }, rcalf: { like: 'rhino' }, cheetah: { at: [.102, 1.490, .984], r: .056, turn: .30, iris: ['#8a4a14', '#d89440', '#3a1c06'], lid: '#a8713a', size: .92 }, ccub: { like: 'cheetah' },
  hippo: { at: [.214, 1.355, .948], r: .056, turn: .62, iris: ['#6a3f20', '#b07a48', '#241008'], lid: '#a88883', size: .80 },
  bear: { at: [.104, 1.424, 1.160], r: .046, turn: .42, iris: ['#2f1c12', '#6a4228', '#0c0604'], lid: '#d8cbb2', size: .96 }, fox: { at: [.082, 1.175, .782], r: .044, turn: .40, iris: ['#c97f1e', '#ffd06a', '#5a2f08'], lid: '#c9ced8', size: .84, slit: true },
  penguin: { at: [.116, 1.632, .134], r: .044, turn: .82, iris: ['#5a3018', '#a06a3a', '#1a0c06'], lid: '#23262f', size: .90 }, pchick: { at: [.132, 1.205, .188], r: .058, turn: .60, iris: ['#1f1512', '#4a3226', '#080404'], lid: '#55585f', size: .97 },
  seal: { at: [.102, .765, .990], r: .058, turn: .44, iris: ['#2a1a14', '#5a3c2a', '#0a0504'], lid: '#2c3036', size: .97 }, sealpup: { at: [.102, .765, .990], r: .058, turn: .44, iris: ['#1a1210', '#46322a', '#060303'], lid: '#c4c9d0', size: .99 }, walrus: { at: [.160, 1.265, 1.062], r: .047, turn: .66, iris: ['#5a2a18', '#a0603a', '#1a0a06'], lid: '#74503f', size: .84 }, wcalf: { like: 'walrus' },
  tiger: { at: [.102, 1.498, 1.14], r: .056, turn: .24, iris: ['#cf9a1e', '#ffe27a', '#5a3a08'], lid: '#c46a22', size: .80 }, monkey: { at: [.078, 1.352, .660], r: .050, turn: .16, iris: ['#6a3a18', '#c08448', '#241006'], lid: '#d79a72', size: .86 }, parrot: { at: [.148, 1.365, .196], r: .036, turn: 1.0, iris: ['#e0b83a', '#fff0a0', '#6a4a10'], lid: '#efe2d8', size: .84 },
  snake: { at: [.096, .205, 1.325], r: .042, turn: .72, iris: ['#e88a14', '#ffd75a', '#7a3205'], lid: '#1f5a2c', size: .92, slit: true }, sloth: { at: [.070, .975, .812], r: .036, turn: .22, iris: ['#2a1a12', '#5a3c28', '#0a0504'], lid: '#4a3426', size: .97 },
  camel: { at: [.116, 2.302, 1.470], r: .052, turn: .70, iris: ['#3a2114', '#7a5030', '#140a06'], lid: '#94632f', size: .92 }, camelcalf: { at: [.116, 2.302, 1.470], r: .052, turn: .70, iris: ['#2a1810', '#634028', '#0c0604'], lid: '#b98c58', size: .96 },
  fennec: { at: [.081, 1.172, .780], r: .047, turn: .40, iris: ['#4a2a16', '#94602f', '#1a0c06'], lid: '#c79a66', size: .95 }, fkit: { like: 'fennec' },
  meerkat: { at: [.079, 1.488, .168], r: .036, turn: .34, iris: ['#5a3018', '#a8703a', '#1f0f07'], lid: '#4a3426', size: .90 }, mpup: { like: 'meerkat' },
  ostrich: { at: [.066, 2.690, .788], r: .042, turn: .95, iris: ['#5a3420', '#a4704a', '#1c0e08'], lid: '#b98f80', size: .93 }, ochick: { at: [.105, 1.365, .420], r: .050, turn: .62, iris: ['#2a1a12', '#5f4029', '#0a0504'], lid: '#caa273', size: .97 },
  tortoise: { at: [.098, .638, 1.030], r: .037, turn: .72, iris: ['#5a3818', '#a87a3c', '#1c1008'], lid: '#92703f', size: .92 }, hatchling: { at: [.098, .638, 1.030], r: .041, turn: .72, iris: ['#2a1a10', '#6a4a28', '#0c0704'], lid: '#a88450', size: .97 },
  sealion: { at: [.104, 1.408, .782], r: .054, turn: .46, iris: ['#2f1c14', '#6a4630', '#0c0604'], lid: '#4f3527', size: .97 }, slpup: { at: [.104, 1.408, .782], r: .054, turn: .46, iris: ['#1e1310', '#4a3224', '#070403'], lid: '#3a261c', size: .99 },
  flamingo: { at: [.066, 2.522, .632], r: .038, turn: .92, iris: ['#d99a1e', '#ffe27a', '#6a3a08'], lid: '#f0b3a4', size: .90 }, fchick: { at: [.104, 1.368, .410], r: .050, turn: .62, iris: ['#2a2024', '#5c4a50', '#0a0708'], lid: '#a9a4a8', size: .97 },
  pelican: { at: [.098, 1.722, .628], r: .040, turn: .86, iris: ['#7a5a34', '#d9b878', '#2c1c0c'], lid: '#d9a58c', size: .90 }, pechick: { at: [.108, 1.722, .618], r: .046, turn: .74, iris: ['#2c2220', '#62504a', '#0c0807'], lid: '#a39da0', size: .97 },
  redcrab: { at: [.150, .700, .350], r: .074, turn: .14, iris: ['#5a2a18', '#b8643a', '#1c0c06'], lid: '#e4401d', size: .84 }, ycrab: { at: [.150, .700, .350], r: .082, turn: .14, iris: ['#6a3a1c', '#c98a4a', '#1c0e06'], lid: '#5a4038', size: .86 },
  hermit: { at: [.092, .640, .545], r: .062, turn: .14, iris: ['#2a5a8c', '#8ecbf0', '#0e2440'], lid: '#d9662f', size: .84 }, yhermit: { at: [.092, .640, .545], r: .070, turn: .14, iris: ['#2a5a8c', '#8ecbf0', '#0e2440'], lid: '#e79a63', size: .86 },
  trex: { at: [.138, 2.098, 1.238], r: .060, turn: .56, iris: ['#b5701a', '#ffc95a', '#4a2708'], lid: '#5c8740', size: .88 }, rexkid: { at: [.138, 2.098, 1.238], r: .068, turn: .56, iris: ['#6a4320', '#b98448', '#24130a'], lid: '#94a656', size: .95 },
  trike: { at: [.196, 1.165, 1.232], r: .057, turn: .66, iris: ['#6a3a18', '#c08448', '#241006'], lid: '#9d5a40', size: .90 }, trikekid: { at: [.196, 1.165, 1.232], r: .066, turn: .66, iris: ['#4a2a16', '#94602f', '#1a0c06'], lid: '#b87c53', size: .96 },
  brachio: { at: [.106, 3.560, 1.468], r: .050, turn: .68, iris: ['#4a2a18', '#8a5a34', '#1a0c06'], lid: '#5f8398', size: .92 }, brachkid: { at: [.106, 2.780, 1.308], r: .056, turn: .68, iris: ['#36200f', '#75502c', '#140a05'], lid: '#7f9fae', size: .97 },
  stego: { at: [.103, .978, 1.335], r: .047, turn: .68, iris: ['#5a3a18', '#a8803c', '#1c1006'], lid: '#99803c', size: .92 }, stegkid: { at: [.103, .978, 1.335], r: .053, turn: .68, iris: ['#3a2414', '#7a5830', '#140a06'], lid: '#b89f52', size: .97 },
  ankylo: { at: [.188, .762, 1.215], r: .051, turn: .62, iris: ['#b07a2a', '#f0c868', '#4a2c0c'], lid: '#6a5066', size: .88 }, ankykid: { at: [.188, .762, 1.215], r: .060, turn: .62, iris: ['#7a5226', '#c89a54', '#2c1a0a'], lid: '#8a7084', size: .95 },
  shark: { bone: 'body', turn: .62, at: [.312, 1.205, .655], r: .1075, iris: ['#2f8f7c', '#a5f0cf', '#0b3a34'], lid: '#3a69a4', size: .66 }, whale: { bone: 'body', turn: .52, at: [.500, 1.085, 1.085], r: .1310, iris: ['#7a4a24', '#e0a868', '#2a1408'], lid: '#274c92', size: .70 }, dolphin: { bone: 'body', turn: .50, at: [.214, 1.135, .690], r: .0930, iris: ['#2a5fb8', '#9fd2ff', '#0c2350'], lid: '#458cb4', size: .74 }, octopus: { at: [.182, 1.045, .375], r: .1290, iris: ['#e08a1e', '#ffe08a', '#6d2f05'], lid: '#a83490', size: .66 },
  seahorse: { turn: .52, at: [.128, 1.560, .165], r: .0895, iris: ['#2a86c8', '#a8ecff', '#0c2f5a'], lid: '#e2862a', size: .72 }, turtle: { turn: .28, at: [.128, 1.150, 1.050], r: .0972, iris: ['#8a4a1c', '#f0b45a', '#331505'], lid: '#58a04a', size: .72 }, jelly: { bone: 'body', turn: .34, at: [.155, 1.400, .430], r: .0815, iris: ['#7a3ad8', '#ffb0f0', '#2a0f5c'], lid: '#8468dc', size: .78 }, reef: { bone: 'body', turn: .72, at: [.112, 1.060, .315], r: .0875, iris: ['#d8417a', '#ffb0d0', '#4a0c28'], lid: '#efae28', size: .70 }, crab: { bone: 'stalk', turn: .10, at: [.172, 1.005, .175], r: .1070, iris: ['#2f6fd0', '#a8dcff', '#0f2a5a'], lid: '#d24028', size: .68 }
};
// one look for all: the coloured part fills nearly the whole eye. A wide white rim looks startled
const CALM = .93;
for (const k in EYES) if (EYES[k].like) EYES[k] = EYES[EYES[k].like];
function iris([a, b, c], size, bar, slit) {
  const S = 256, e = document.createElement('canvas'); e.width = e.height = S; const x = e.getContext('2d'), R = S * .5 * size, M = S / 2; let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  let g = x.createRadialGradient(M, M, R * .6, M, M, M); g.addColorStop(0, '#fffdfa'); g.addColorStop(.62, '#f7ebe2'); g.addColorStop(1, '#c9a89c'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  g = x.createRadialGradient(M, M, R * .2, M, M, R); g.addColorStop(0, c); g.addColorStop(.45, a); g.addColorStop(.80, b); g.addColorStop(.93, a); g.addColorStop(1, c); x.fillStyle = g; x.beginPath(); x.arc(M, M, R, 0, 7); x.fill();
  for (let i = 0; i < 120; i++) { const t = r() * 6.283, p = R * (.36 + r() * .12), w = R * (.62 + r() * .30); x.strokeStyle = (r() < .55 ? b : c) + '66'; x.lineWidth = .6 + r() * 1.4; x.beginPath(); x.moveTo(M + cos(t) * p, M + sin(t) * p); x.lineTo(M + cos(t) * w, M + sin(t) * w); x.stroke(); }
  g = x.createLinearGradient(0, M - R, 0, M); g.addColorStop(0, '#00000088'); g.addColorStop(1, '#00000000'); x.save(); x.beginPath(); x.arc(M, M, R, 0, 7); x.clip(); x.fillStyle = g; x.fillRect(0, 0, S, S); x.restore();
  x.fillStyle = '#0b0610'; x.beginPath(); slit ? x.ellipse(M, M, R * .20, R * .66, 0, 0, 7) : bar ? x.ellipse(M, M, R * .62, R * .26, 0, 0, 7) : x.arc(M, M, R * .50, 0, 7); x.fill(); const t = new T.CanvasTexture(e); t.colorSpace = T.SRGBColorSpace; return t;
}
const eyeGeo = new T.SphereGeometry(1, 28, 20); { const p = eyeGeo.attributes.position, uv = eyeGeo.attributes.uv; for (let i = 0; i < p.count; i++) { const f = p.getZ(i) > -.1; uv.setXY(i, f ? .5 + p.getX(i) * .5 : .01, f ? .5 + p.getY(i) * .5 : .01); } }
const lidGeo = new T.SphereGeometry(1.06, 28, 14, 0, PI * 2, 0, PI / 2), dotGeo = new T.SphereGeometry(1, 12, 8), wet = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), eyeMat = {};
const tongueGeo = new T.SphereGeometry(1, 20, 12), tongueMat = new T.MeshStandardMaterial({ color: '#e0707c', roughness: .45 });
function eye(id) { const L = EYES[id], M = eyeMat[id] ||= [new T.MeshStandardMaterial({ map: iris(L.iris, max(L.size, CALM), L.bar, L.slit), roughness: .08, envMapIntensity: 1.4 }), plain(L.lid, { side: T.DoubleSide, roughness: .7 })], o = new T.Group(), ball = new T.Mesh(eyeGeo, M[0]), lid = new T.Mesh(lidGeo, M[1]), dot = (s, x, y) => { const d = new T.Mesh(dotGeo, wet); d.scale.set(s, s * 1.12, .03); d.position.set(x, y, sqrt(1 - x * x - y * y)); d.lookAt(d.position.x * 3, d.position.y * 3, d.position.z * 3); return d; }; o.add(ball, dot(.17, -.26, .34), dot(.075, .25, -.27), lid); o.scale.setScalar(L.r); o.userData = { ball, lid }; return o; }

export const eyeParts = { iris, ball: eyeGeo, lid: lidGeo, dot: dotGeo, wet }; // the people of the town have the same eyes

// ---------- animals
// n, h: how far neck and head bend to the ground. L: leg length, A: stride, sp: walking speed, tall: middle of the body
const LAND = {
  cow: { n: 1.05, h: .02, L: 1.05, A: .34, sp: .75, tail: .16 }, horse: { n: 1.30, h: -.22, L: 1.1, A: .40, sp: 1.0, tail: .14 }, zebra: { n: 1.25, h: -.15, L: 1.1, A: .40, sp: .95, tail: .16 }, sheep: { n: 1.10, h: .0, L: .9, A: .34, sp: .7, tail: .10 }, goat: { n: 1.15, h: -.05, L: .95, A: .38, sp: .8, tail: .22 },
  pig: { n: .62, h: .22, L: .62, A: .36, sp: .75, tail: .30, calm: .7 }, dog: { n: .72, h: .10, L: .70, A: .44, sp: 1.0, tail: .42, calm: .25 }, duck: { n: 1.25, h: .10, L: .36, A: .46, sp: .5, bird: true, roll: .10, shut: .02, tail: .05 }, duckling: { n: .9, h: .25, L: .24, A: .55, sp: .6, bird: true, roll: .12, tail: .05 },
  hen: { n: 1.55, h: .1, L: .62, A: .5, sp: .8, bird: true, tail: .05 }, chick: { n: .9, h: .3, L: .25, A: .6, sp: .9, bird: true, tail: .05 }, lion: { n: .85, h: .15, L: .95, A: .38, sp: .8, tail: .22, calm: .15 }, elephant: { n: .12, h: .05, L: 1.1, A: .26, sp: .7, tail: .20, calm: .1 }, giraffe: { n: .10, h: .10, L: 1.35, A: .26, sp: .8, tail: .2, calm: .1 }, hippo: { n: .42, h: .12, L: .7, A: .30, sp: .55, tail: .3 },
  gorilla: { n: .55, h: .20, L: .80, A: .34, sp: .7, tail: .02, calm: .3 }, reindeer: { n: 1.12, h: -.02, L: .95, A: .38, sp: .85, tail: .16 },
  rhino: { n: .62, h: .10, L: .80, A: .28, sp: .6, tail: .22, calm: .3 }, cheetah: { n: .90, h: .12, L: .92, A: .42, sp: 1.0, tail: .24, calm: .2 },
  bear: { n: .72, h: .10, L: .95, A: .32, sp: .7, tail: .04, calm: .35 }, fox: { n: .75, h: .10, L: .70, A: .42, sp: .9, tail: .16, calm: .5 }, tiger: { n: .85, h: .15, L: .95, A: .38, sp: .85, tail: .24, calm: .12 }, monkey: { n: .55, h: .30, L: .85, A: .40, sp: .9, tail: .14, calm: .5 },
  camel: { n: .98, h: -.36, L: 1.28, A: .30, sp: .75, tail: .14, calm: .12, x1: .62, pace: true }, fennec: { n: .80, h: .10, L: .72, A: .42, sp: .9, tail: .18, calm: .5 }, meerkat: { n: .5, h: .1, L: .45, A: .42, sp: .9, tail: .08, calm: .1 }, ostrich: { n: 2.05, h: -1.15, L: 1.2, A: .42, sp: 1.0, bird: true, hock: true, x1: .48, tail: .05 }, ochick: { n: 1.25, h: -.1, L: .5, A: .5, sp: .9, bird: true, hock: true, tail: .05 }, tortoise: { n: .34, h: .12, L: .42, A: .34, sp: .22, tail: .10, calm: .8 },
  sealion: { room: 1.2, n: .34, h: .10, L: .55, A: .32, sp: .6, tail: .05, calm: .12 }, flamingo: { n: 1.55, h: .15, L: 1.15, A: .36, sp: .7, bird: true, hock: true, x1: .95, x2: .30, shut: .024, tail: .04 }, fchick: { n: 1.2, h: -.05, L: .46, A: .5, sp: .8, bird: true, hock: true, tail: .05 }, pelican: { n: .42, h: .20, L: .55, A: .40, sp: .55, bird: true, x1: .20, shut: .013, tail: .05 }, pechick: { n: .5, h: .20, L: .45, A: .42, sp: .55, bird: true, x1: .20, shut: .018, tail: .05 },
  // dinosaurs. long: a tail held in the air, on three bones. slow: looks at the ground without pecking. x1, x2: the other bones of a long neck
  trex: { shut: .030, n: .26, h: .10, L: 1.30, A: .32, sp: .8, bird: true, hock: true, slow: true, long: true, tail: .09, room: 1.7 }, trike: { shut: .030, n: .60, h: .02, L: .92, A: .26, sp: .55, long: true, tail: .11, calm: .35, room: 1.6 }, brachio: { shut: .040, n: .10, h: .10, L: 1.25, A: .22, sp: .6, long: true, tail: .10, calm: .3, x1: .10, x2: .12, room: 1.5 }, stego: { shut: .034, n: .74, h: -.10, L: .92, A: .26, sp: .5, long: true, tail: .12, calm: .6, room: 1.6 }, ankylo: { shut: .034, n: .60, h: .02, L: .58, A: .30, sp: .5, long: true, tail: .11, calm: .7, room: 1.7 },
  // crabs. A: half a step. feet: where the toes rest, first pair to last. side: walks sideways
  redcrab: { kind: 'scuttle', side: true, up: .30, room: 1.75, sp: .85, L: .5, A: .20, feet: [[.98, .02, .56], [1.14, .02, .12], [1.08, .02, -.40], [.84, .02, -.82]], grip: [-.52, -.85, .04] }, hermit: { kind: 'scuttle', room: 1.9, sp: .34, L: .5, A: .12, feet: [[.66, .02, .66], [.78, .02, .06]], grip: [-.36, -.90, -.26] },
  toucan: { kind: 'perch', L: .3, A: .4, sp: .4 }, puffin: { kind: 'waddle', L: .26, A: .5, sp: .45 }, puffling: { kind: 'waddle', L: .20, A: .55, sp: .5 },
  penguin: { kind: 'waddle', L: .30, A: .42, sp: .42 }, pchick: { kind: 'waddle', L: .26, A: .5, sp: .5 }, seal: { kind: 'slug', L: .5, A: .5, sp: .42 }, walrus: { kind: 'slug', L: .7, A: .5, sp: .34 }, snake: { kind: 'snake', L: .5, A: .5, sp: .45 }, parrot: { kind: 'perch', L: .3, A: .4, sp: .4 }, sloth: { kind: 'hang', L: .8, A: .3, sp: .12 }
};
LAND.slpup = LAND.sealion; LAND.ycrab = LAND.redcrab; LAND.yhermit = LAND.hermit; LAND.sealpup = LAND.seal; LAND.wcalf = LAND.walrus;
LAND.rexkid = LAND.trex; LAND.trikekid = LAND.trike; LAND.brachkid = LAND.brachio; LAND.stegkid = LAND.stego; LAND.ankykid = LAND.ankylo;
LAND.gbaby = LAND.gorilla; LAND.rdcalf = LAND.reindeer; LAND.rcalf = LAND.rhino; LAND.ccub = LAND.cheetah; LAND.calf = LAND.cow; LAND.kid = LAND.goat; LAND.lioness = LAND.lion; LAND.ecalf = LAND.elephant; LAND.camelcalf = LAND.camel; LAND.fkit = LAND.fennec; LAND.mpup = LAND.meerkat; LAND.hatchling = LAND.tortoise;
// one look for all: animals that were sculpted with a small head get a bigger one, and their babies too
const BIG = { cow: 1.14, calf: 1.10, horse: 1.20, zebra: 1.20, sheep: 1.16, goat: 1.16, kid: 1.10, hen: 1.14, lion: 1.10, lioness: 1.12, tiger: 1.14, elephant: 1.06, giraffe: 1.24, hippo: 1.05, camel: 1.16, camelcalf: 1.08, ostrich: 1.36, bear: 1.12, fox: 1.06, flamingo: 1.24, pelican: 1.08, brachio: 1.40, brachkid: 1.24, stego: 1.34, stegkid: 1.22, trex: 1.10, trike: 1.04, ankylo: 1.18, ankykid: 1.10, tortoise: 1.16, meerkat: 1.10, monkey: 1.10, sloth: 1.08, snake: 1.12, sealion: 1.08, walrus: 1.08, rhino: 1.12, rcalf: 1.12, cheetah: 1.12, ccub: 1.14, gorilla: 1.06, gbaby: 1.08, reindeer: 1.10, rdcalf: 1.10 };
const LR = [['L', 1], ['R', -1]], packs = {}, _q0 = new T.Quaternion(), _m = new T.Matrix4(), _a = new T.Vector3(), _b = new T.Vector3();
export async function model(id) { return packs[id] ||= (async () => { const [, glb, c, d, far] = await getJSON(`models/a/${id}.json`, SIZE[id] || 5e5); const [a, b] = await Promise.all([picture(c, true), picture(d, false)]); return { glb, mat: [a, b], far }; })(); }
// far: a second, light set of triangles over the same points (making/src/far.mjs). Shadows use it, and the animal itself when it is small on the screen
export const FAR = { px: 210 }; // an animal lower than this many real pixels
function lighter(m, far, b) {
  const g = m.geometry, a = g.index, n = a.count; if (!far || a.array.BYTES_PER_ELEMENT !== far[1]) return; const u = new Uint8Array(far[0] * far[1]); MeshoptDecoder.decodeIndexBuffer(u, far[0], far[1], bytes(far[2])); const both = new a.array.constructor(n + far[0]); both.set(a.array); both.set(new a.array.constructor(u.buffer), n); g.setIndex(new T.BufferAttribute(both, 1)); g.setDrawRange(0, n);
  const full = () => g.setDrawRange(0, n), light = () => g.setDrawRange(n, far[0]), size = new T.Vector2(); m.onBeforeShadow = light; m.onAfterShadow = full;
  m.onBeforeRender = (gl, scene, cam) => { gl.getDrawingBufferSize(size); const d = max(.1, _a.setFromMatrixPosition(b.root.matrixWorld).distanceTo(_b.setFromMatrixPosition(cam.matrixWorld))), px = b.scale * 2 * size.y / (2 * d * Math.tan(cam.fov * PI / 360)); if (b.far = px < FAR.px * (b.far ? 1.12 : 1)) light(); else full(); }; m.onAfterRender = full;
}
// the island keeps only one place's animals in memory: this lets go of all of them
export async function forget(but = []) { for (const k in packs) { if (but.includes(k)) continue; const p = await packs[k].catch(() => 0); delete packs[k]; for (const t of p?.mat || []) { t.dispose(); t.source.data = null; } } }
export let SIZE = {}; export const sizes = s => { SIZE = s; };
export class Beast {
  // o: size, head (babies have bigger heads), baby, file (another model of the same animal)
  static async make(id, o = {}) { const p = await model(o.file || id), b = new Beast(); b.id = id; b.o = o; b.scale = o.size || 1; const scene = await parse(p.glb); b.root = new T.Group(); b.body = new T.Group(); b.root.add(b.body); b.body.add(scene); b.b = {}; b.mat = studio(...p.mat); b.sea = !!SWIM[id];
    scene.traverse(n => { n.frustumCulled = false; if (n.isSkinnedMesh) { lighter(n, p.far, b); n.material = b.mat; n.castShadow = n.receiveShadow = true; b.mesh = n; } if (n.isBone) { b.b[n.name] = n; n.userData.y = n.position.y; n.userData.p = n.position.clone(); } });
    const L = EYES[id]; b.eyes = []; scene.updateMatrixWorld(true); for (const s of [1, -1]) { const e = eye(id), w = new T.Vector3(), bn = b.b[L.bone || 'head']; bn.getWorldPosition(w); e.position.set(L.at[0] * s - w.x, L.at[1] - w.y, L.at[2] - w.z); e.rotation.y = (L.turn || 0) * s; e.traverse(m => { m.frustumCulled = false; }); bn.add(e); b.eyes.push(e.userData); }
    if (b.b.head) b.b.head.scale.setScalar((o.head || 1) * (BIG[id] || 1)); if (b.sea) { b.mid = MID[id] || 0; scene.position.y = -b.mid; }
    // the tongue of the animals whose mouth was made afterwards (making/src/seamouth.mjs): it hangs on the jaw
    const tg = b.b.jaw?.userData.tongue; if (tg) { const m = new T.Mesh(tongueGeo, tongueMat); m.position.set(0, tg[0], tg[1]); m.scale.set(tg[2], tg[3], tg[4]); m.rotation.x = tg[5]; m.frustumCulled = false; b.b.jaw.add(m); }
    b.root.scale.setScalar(b.scale); b.k = LAND[id]; b.x = b.z = b.y = 0; b.yaw = 0; b.tilt = 0; b.speed = 0; b.want = 0; b.phase = random() * 6; b.seed = random() * 50; b.p = { graze: 0, jaw: 0, look: 0, nod: 0, neck: 0, sit: 0, sink: 0, tr1: 0, tr2: 0, tr3: 0 }; b.q = { ...b.p }; b.gz = { x: 0, y: 0, tx: 0, ty: 0, t: 0, bl: 2, shut: 0, sleep: 0 }; b.mode = 'stand'; b.timer = 1 + random() * 3; b.act = null; b.H = () => 0; b.lift = 0; b.pos = new T.Vector3(); return b; }
  place(x, z, yaw, home = 2.2) { this.x = this.hx = x; this.z = this.hz = z; this.yaw = this.hyaw = yaw; this.home = home; }
  // walk or run to a spot; answers when there
  go(x, z, sp = 1) { this.stopGo?.(); return new Promise(f => { this.to = { x, z, sp, f }; this.stopGo = () => { this.to = null; f(); this.stopGo = null; }; }); }
  do(name, d, fn) { return new Promise(f => { this.act?.f(); this.act = { name, d, fn, s: 0, f }; }); }
  // between the lips (animals sculpted with mouth.h know where that is), or the jaw
  mouth(v) { const j = this.b.jaw, l = j?.userData.lip; if (l) { const on = this.b.head || this.b.body; on.updateWorldMatrix(true, false); return on.localToWorld(v.set(...l)); } return (j || this.b.head || this.b.body).getWorldPosition(v); }
  cheer() { return this.do('cheer', 1.1, (b, s) => { b.lift += abs(sin(s * 8.6)) * .16 * (1 - ease(.8, 1.1, s)); }); }
  update(dt, t) {
    const b = this, K = b.k || {}, B = b.b, Q = b.q, P = b.p, g = b.gz; dt = min(dt, .05); b.lift = 0; b.pitch = 0; b.roll = 0; b.spin = 0;
    // ---- where it wants to be
    b.timer -= dt; let want = 0, face = null; if (b.to) { const dx = b.to.x - b.x, dz = b.to.z - b.z, d = hypot(dx, dz); if (d < .12 + b.to.sp * .06) { const f = b.to.f; b.to = null; b.stopGo = null; f(); } else { face = atan2(dx, dz); want = (K.sp || .8) * b.to.sp * min(1, .35 + d); } }
    else if (b.face != null) face = b.fixed ? null : b.face;
    else if (b.mode === 'walk') { const dx = b.tx - b.x, dz = b.tz - b.z; if (hypot(dx, dz) < .25 || b.timer < 0) { b.mode = random() < .75 ? 'graze' : 'stand'; b.timer = 3 + random() * 6; } else { face = atan2(dx, dz); want = K.sp || .6; } }
    else if (b.timer < 0 && !b.act && !b.held) { const m = b.mama; if (random() < (m ? .8 : .5) && b.home) { const a = random() * 6.28, d = sqrt(random()) * b.home, cx = m ? m.x : b.hx, cz = m ? m.z : b.hz; b.tx = cx + cos(a) * d; b.tz = cz + sin(a) * d; if (m) { const e = hypot(b.tx - m.x, b.tz - m.z), n = .9 * m.scale + .5; if (e < n) { b.tx = m.x + (b.tx - m.x) / (e || 1) * n; b.tz = m.z + (b.tz - m.z) / (e || 1) * n; } } if (!b.free || b.free(b.tx, b.tz)) { b.mode = 'walk'; b.timer = 9; } } else { b.mode = random() < .7 ? 'graze' : 'stand'; b.timer = 3 + random() * 5; } }
    if (K.room && b.mama && !b.to && !b.held && !b.act && b.face == null) { // a small crab makes way for its broad mother
      const m = b.mama, dx = b.x - m.x, dz = b.z - m.z, d = hypot(dx, dz) || .01, r = K.room * m.scale; if (d < r) { const q = (r - d) * (1 - exp(-dt * 3)) / d; b.x += dx * q; b.z += dz * q; b.tx = m.x + dx / d * r * 1.2; b.tz = m.z + dz / d * r * 1.2; b.mode = 'walk'; b.timer = 3; }
    }
    if (K.side) { if (want) { b.way ||= sin(face - b.yaw) < 0 ? -1 : 1; face -= b.way * PI / 2; } else if (b.speed < .05) b.way = 0; } // a crab goes where its side points
    if (face != null) { const d = turn(b.yaw, face); b.yaw += d * (1 - exp(-dt * (b.to?.sp > 1.5 ? 6 : 3))); if (abs(d) > 1.2) want *= .25; b.turning = min(1, abs(d) * 2); } else b.turning = 0;
    b.speed += (want - b.speed) * (1 - exp(-dt * 6)); const v = b.speed * sqrt(b.scale), to = b.yaw + (b.way || 0) * PI / 2; b.x += sin(to) * v * dt; b.z += cos(to) * v * dt;
    P.graze = b.mode === 'graze' && !b.to && b.face == null && !b.held ? (K.calm != null && !b.o.baby ? (sin(t * .4 + b.seed) > .4 ? K.calm : 0) : 1) : 0; if (b.eating) P.graze = 0;
    for (const k in P) if (typeof P[k] === 'number') Q[k] += (P[k] - Q[k]) * (1 - exp(-dt * (k === 'jaw' ? 16 : 4.5)));
    if (b.act) { b.act.s += dt; if (b.act.s >= b.act.d) { const f = b.act.f; b.act = null; f(); } }
    // ---- eyes
    g.t -= dt; if (g.t < 0) { g.t = .8 + random() * 2.4; const m = random() < .5; g.tx = m ? 0 : (random() - .5) * .6; g.ty = m ? 0 : (random() - .5) * .3; } const e = 1 - exp(-dt * 20); g.x += (g.tx - g.x) * e; g.y += (g.ty - g.y) * e; g.bl -= dt; if (g.bl < -.16) g.bl = 1.8 + random() * 3.6; const bl = max(g.sleep, g.bl < 0 ? 1 - abs(g.bl + .08) / .08 : 0); g.shut += (bl - g.shut) * min(1, dt * 40); for (const y of b.eyes) { y.ball.rotation.set(-g.y, g.x, 0); y.lid.rotation.x = -.62 + g.shut * 1.72; y.lid.visible = g.shut > .04; }
    b.sea ? b.swim(dt, t, B) : K.kind ? b.crawl(dt, t, B, K, Q) : b.walk(dt, t, B, K, Q); if (B.jaw?.userData.open) B.jaw.rotation.x *= B.jaw.userData.open;
    const a = b.act; if (a?.fn) a.fn(b, a.s, B, t);
    const y = b.sea ? b.y : b.H(b.x, b.z); b.root.position.set(b.x, y, b.z); b.root.rotation.set(0, b.yaw + b.spin, 0); b.show = lerp(b.show ?? 1, b.away ? 0 : 1, 1 - exp(-dt * 9)); b.root.visible = b.show > .03; b.root.scale.setScalar(b.scale * max(.03, b.show)); b.body.position.y = b.lift / b.scale * (b.sea ? 1 : 1); b.body.rotation.set(b.pitch, 0, b.roll); b.pos.set(b.x, y, b.z);
    // a little one that rides on its mother. ride: { m, at: from her middle bone, turn }
    if (b.ride) { const R = b.ride, m = R.m, n = m.b.body; m.root.updateMatrixWorld(true); n.localToWorld(b.pos.copy(R.at)); b.root.position.copy(b.pos); n.getWorldQuaternion(_q0); b.root.quaternion.copy(_q0).multiply(R.turn); b.x = b.pos.x; b.z = b.pos.z; if (b.lift) b.root.position.y += b.lift; b.body.position.y = 0; }
  }
  walk(dt, t, B, K, Q) {
    const b = this, w = clamp(b.speed / (K.sp || 1)), run = clamp((b.speed / (K.sp || 1) - 1.3) / 1.2), T_ = max(.001, b.speed / sqrt(b.scale)), A = K.A * lerp(1, 1.45, run); b.phase += dt * PI * 2 * T_ / (4 * A * K.L) + dt * b.turning * 3 * (1 - w); const s = max(w, b.turning * .4), f = b.phase, br = sin(t * 1.7 + b.seed), S = B.body; for (const n in B) { const p = B[n]; p.rotation.set(0, 0, 0); }
    if (K.bird) { // two legs, a nodding head
      for (const [n, g] of LR) { const p = f + (g > 0 ? 0 : PI), k = max(0, cos(p)) * s; B['b1' + n].rotation.x = -sin(p) * A * s - k * .5; B['b2' + n].rotation.x = k * .9; if (K.hock) { B['b1' + n].rotation.x = -sin(p) * A * s - k * .10; B['b2' + n].rotation.x = -k * lerp(.7, 1.1, run); } B['ear' + n].rotation.z = g * (.03 + .02 * br); }
      const pk = K.slow ? Q.graze * (.5 + .5 * sin(t * .7 + b.seed)) : Q.graze * (.5 + .5 * sin(t * 1.1 + b.seed) > .35 ? .72 + .28 * max(0, sin(t * 11)) : .15); B.neck.rotation.x = pk * K.n + Q.neck + sin(f * 2) * (K.slow ? .05 : .16) * s; B.head.rotation.x = pk * K.h + Q.nod - sin(f * 2) * (K.slow ? .03 : .10) * s; B.head.rotation.y = Q.look + (1 - Q.graze) * (sin(t * .8 + b.seed) > .5 ? .5 : -.12) * (1 - s) * .8; if (K.x1) B.x1.rotation.x = pk * K.x1 - sin(f * 2) * .06 * s; if (K.x2) B.x2.rotation.x = pk * K.x2; S.rotation.x = pk * .32; if (K.roll) { b.roll += sin(f) * K.roll * s; B.tail.rotation.z = -sin(f) * .22 * s + (max(0, sin(t * .5 + b.seed)) ** 20) * sin(t * 26) * .4; } B.tail.rotation.x = br * .03; B.jaw.rotation.x = Q.jaw * .35 - (K.shut || 0) * (1 - min(1, Q.jaw * 3)); b.lift += abs(sin(f)) * .03 * s * b.scale; if (K.long) { S.rotation.z = sin(f) * .03 * s; for (const [n, g] of LR) { B['f1' + n].rotation.x = br * .05 + sin(f + (g > 0 ? 0 : PI)) * .12 * s; B['f2' + n].rotation.x = -.05 + .10 * sin(t * 1.3 + g + b.seed); } this.trail(t, B, K, s); } b.pose?.(B, t); return; }
    const gait = K.pace && run < .5 ? [.5, PI + .5, 0, PI] : run > .5 ? [0, .9, 2.8, 3.5] : [0, PI, PI * .5, PI * 1.5]; [['f', 'L', gait[2]], ['f', 'R', gait[3]], ['b', 'L', gait[0]], ['b', 'R', gait[1]]].forEach(([a, n, o]) => { const p = f + o, k = max(0, cos(p)) * s; if (a === 'f') { B['f1' + n].rotation.x = -sin(p) * A * s - k * .22; B['f2' + n].rotation.x = k * lerp(.75, 1.25, run); } else { B['b1' + n].rotation.x = -sin(p) * A * s - k * .10; B['b2' + n].rotation.x = -k * lerp(.38, .7, run) + max(0, -sin(p)) * .12 * s; } });
    S.rotation.x = run * sin(f + 1) * .07; S.rotation.z = sin(f) * .018 * s; b.lift += (abs(sin(f)) * .018 * s + run * max(0, sin(f + .6)) * .16) * b.scale; S.scale.set(1 + br * .006, 1 + br * .008, 1);
    const gz = Q.graze, nib = gz * sin(t * 4.2 + b.seed) * .035; B.neck.rotation.x = gz * K.n + Q.neck + br * .012 + sin(f * 2) * .035 * s - run * .1 + nib; B.neck.rotation.y = Q.look * .45 + gz * sin(t * .5 + b.seed) * .16; B.head.rotation.x = gz * K.h + Q.nod + sin(t * .9 + b.seed) * .02; B.head.rotation.y = Q.look * .55 + (1 - gz) * sin(t * .37 + b.seed) * .16; B.head.rotation.z = (1 - gz) * sin(t * .53 + b.seed) * .04; B.jaw.rotation.x = Q.jaw * .42 + gz * max(0, sin(t * 8.4 + b.seed)) * .07 - (K.shut || 0) * (1 - min(1, Q.jaw * 3 + gz));
    const sw = sin(t * 1.6 + b.seed) * (K.tail || .15) * (1 + max(0, sin(t * .31 + b.seed)) * 1.6); B.tail.rotation.z = sw; B.tail.rotation.x = -.04 - s * .10 - run * .45; B.tip.rotation.z = sin(t * 1.6 + b.seed - .8) * (K.tail || .15) * 1.3; const fl = max(0, sin(t * .7 + b.seed * 3)) ** 24; B.earL.rotation.x = fl * sin(t * 30) * .35 - .02; B.earR.rotation.x = max(0, sin(t * .6 + b.seed)) ** 24 * sin(t * 28) * .35;
    if (K.long) this.trail(t, B, K, s);
    if (K.x2) { B.x1.rotation.set(gz * K.x1 + Q.neck * .7 + br * .010 + sin(f * 2 - .5) * .02 * s, Q.look * .25 + sin(t * .43 + b.seed) * .05, 0); B.x2.rotation.set(gz * K.x2 + Q.neck * .5 + br * .010, Q.look * .25 + sin(t * .43 + b.seed - .8) * .07, 0); }
    if (K === LAND.elephant) { for (const [n, g] of LR) B['ear' + n].rotation.set(0, g * (sin(t * 1.15) * .20 + .10), 0); B.x1.rotation.set(sin(t * .9 + b.seed) * .07 + Q.tr1, 0, sin(t * .7) * .06); B.x2.rotation.set(sin(t * .9 + b.seed - .7) * .11 + Q.tr2, 0, sin(t * .7 - .6) * .08); B.spare.rotation.set(sin(t * .9 + b.seed - 1.4) * .16 + Q.tr3, 0, sin(t * .7 - 1.2) * .08); }
    if (K.pace) B.x1.rotation.x = gz * K.x1 + br * .012 + sin(f * 2 - .5) * .04 * s;
    if (K === LAND.giraffe) { B.x1.rotation.x = br * .012 + Q.neck * .6 + sin(f * 2 - .5) * .03 * s; B.x1.rotation.z = sin(t * .43 + b.seed) * .03; }
    if (Q.sit > .01) { const q = Q.sit; b.lift -= q * (K.L * .70) * b.scale; b.pitch -= .09 * q; for (const [n, g] of LR) { B['f1' + n].rotation.x -= 1.32 * q; B['f2' + n].rotation.x -= .20 * q; B['b1' + n].rotation.x -= 1.22 * q; B['b1' + n].rotation.z += g * .16 * q; B['b2' + n].rotation.x -= .34 * q; } }
    b.lift -= Q.sink * b.scale; b.pose?.(B, t);
  }
  // a long tail swings from side to side, its three bones one after the other
  trail(t, B, K, s) { const b = this, a = K.tail * (1 + max(0, sin(t * .31 + b.seed)) * 1.2), q = t * 1.15 + b.seed, f = b.phase; B.tail.rotation.set(-.01, sin(q) * a - sin(f) * .05 * s + (b.wag || 0), 0); B.spare.rotation.set(0, sin(q - .7) * a * 1.25 - sin(f - .7) * .06 * s + (b.wag || 0) * .8, 0); B.tip.rotation.set(0, sin(q - 1.4) * a * 1.5 - sin(f - 1.4) * .07 * s + (b.wag || 0) * .6, 0); }
  // the ones that do not walk on four legs
  crawl(dt, t, B, K, Q) {
    const b = this, s = clamp(b.speed / K.sp), T_ = max(.001, b.speed / sqrt(b.scale)); b.phase += dt * PI * 2 * T_ / (4 * K.A * K.L) * (K.kind === 'snake' ? .35 : 1) + dt * b.turning * 3 * (1 - s); const f = b.phase, w = max(s, b.turning * .4), br = sin(t * 1.5 + b.seed), h = sin(t * .37 + b.seed) * .16; for (const n in B) B[n].rotation.set(0, 0, 0); const S = B.body;
    if (K.kind === 'waddle') { for (const [n, g] of LR) { const p = f + (g > 0 ? 0 : PI), k = max(0, cos(p)) * w; B['b1' + n].rotation.x = -sin(p) * K.A * w; B['ear' + n].rotation.z = g * (.06 + .04 * br + .22 * w + .10 * w * abs(sin(f))) + g * (b.flap || 0) * (.6 + .5 * sin(t * 16)); B['ear' + n].rotation.x = -k * .2; } b.roll += sin(f) * .11 * w; b.lift += abs(sin(f)) * .02 * w * b.scale; B.neck.rotation.x = Q.neck + br * .02 + Q.graze * .28; B.head.rotation.x = Q.nod + Q.graze * .35 + br * .015; B.head.rotation.y = Q.look + h * 2.2; B.head.rotation.z = sin(t * .53 + b.seed) * .06; B.jaw.rotation.x = Q.jaw * .30; B.tail.rotation.z = sin(f) * .2 * w; S.scale.set(1 + br * .006, 1, 1 + br * .008); }
    else if (K.kind === 'slug') { const u = sin(f), d = sin(f - 1.1); S.rotation.x = -max(0, u) * .13 * w; B.spare.rotation.x = u * .16 * w + br * .008; B.tail.rotation.x = -d * .20 * w; b.lift += max(0, u) * .07 * w * b.scale; B.tip.rotation.x = -.06 + .10 * sin(t * .8 + b.seed); B.tip.rotation.y = sin(t * .6 + b.seed) * .12; for (const [n, g] of LR) { B['f1' + n].rotation.y = g * (-.55 * u * w); B['f1' + n].rotation.z = g * (max(0, cos(f)) * .35 * w + (b.clap || 0) * (.5 + .5 * sin(t * 11)) * .7); } const rest = Q.graze; B.neck.rotation.x = -.05 + rest * .34 + Q.neck + br * .015 - u * .05 * w; B.neck.rotation.y = Q.look * .5 + h; B.head.rotation.x = Q.nod - rest * .12; B.head.rotation.y = Q.look * .5 + h * .8; B.head.rotation.z = sin(t * .5 + b.seed) * .05; B.jaw.rotation.x = Q.jaw * .36; S.scale.set(1 + br * .010, 1 + br * .012, 1); }
    else if (K.kind === 'scuttle') this.scuttle(dt, t, B, K, Q);
    else if (K.kind === 'snake') { const al = i => (.62 + .16 * w) * sin(i * .98 + f + t * .12 + b.seed); S.rotation.y = al(0); B.s1.rotation.y = al(1) - al(0); B.s2.rotation.y = (al(2) - al(1)); const up = .34 + .06 * br + (b.rear || 0); B.neck.rotation.set(-up * .8 + Q.neck * .5, al(3) * .3 - al(2) + h * 1.2, 0); B.s2.rotation.x = -up * .35; B.head.rotation.set(up * 1.05 + Q.nod * .6, Q.look * .8 + h, 0); for (let i = 1; i <= 8; i++) B['r' + i].rotation.y = al(-i) - al(-i + 1); B.jaw.rotation.x = Q.jaw * .5; if (b.tongue) { const q = b.lick ? sin(t * 9) * .5 + .5 : max(0, sin(t * 1.3 + b.seed)) ** 14 * (.6 + .4 * sin(t * 30)); b.tongue.scale.set(1, 1, max(.01, q)); b.tongue.rotation.x = sin(t * 24) * .16 * q; } }
    else if (K.kind === 'perch') { const a = max(0, sin(t * .8 + b.seed)) ** 6; B.neck.rotation.x = Q.neck + br * .02 + a * .12 * sin(t * 6); B.head.rotation.set(Q.nod + a * .15 * sin(t * 6), Q.look + h * 2.6, sin(t * .61 + b.seed) * .16); B.jaw.rotation.x = -Q.jaw * .38 * -1; S.rotation.x = .02 * br; B.tail.rotation.x = br * .05; for (const [n, g] of LR) B['ear' + n].rotation.z = g * .05 * max(0, sin(t * .43 + b.seed)) ** 10 * sin(t * 18); }
    else { const slow = sin(t * .35 + b.seed); const w = abs(b.creep || 0), f = t * 1.5 * (b.creep || 1); for (const [n, g] of LR) { const p = f + (g > 0 ? 0 : PI); B['f1' + n].rotation.x = sin(p) * .22 * w + slow * .02; B['b1' + n].rotation.x = -sin(p) * .20 * w; } S.rotation.z = slow * .06; S.rotation.x = br * .012; B.neck.rotation.set(Q.neck * .5, Q.look * .5 + slow * .16, 0); B.head.rotation.set(Q.nod, Q.look * .5 + slow * .26, sin(t * .22 + b.seed) * .10); B.jaw.rotation.x = Q.jaw * .34; S.scale.set(1 + br * .012, 1 + br * .014, 1); }
    b.lift -= Q.sink * b.scale; b.pose?.(B, t);
  }
  // crabs: every toe stays where it stands while the body goes on, then it is lifted and put down further on
  scuttle(dt, t, B, K, Q) {
    const b = this, S = B.body, v = b.speed / sqrt(b.scale), a = (b.way || 0) * PI / 2, w = turn(b.yawWas ?? b.yaw, b.yaw) / max(dt, .001), vx = sin(a) * v, vz = cos(a) * v, go = v + abs(w) * .7, br = sin(t * 1.5 + b.seed); b.yawWas = b.yaw;
    b.legs ||= K.feet.flatMap((f, i) => LR.map(([n, g], j) => { const U = B['u' + i + n], W = B['l' + i + n], hip = U.userData.p.clone(), up = W.userData.p.clone(), foot = new T.Vector3(f[0] * g, f[1], f[2]), low = foot.clone().sub(S.userData.p).sub(hip).sub(up); return { U, W, hip, foot, l1: up.length(), l2: low.length(), up: up.normalize(), low: low.normalize(), o: ((i + j) % 2) / 2 }; }));
    b.gait = (b.gait || 0) + dt * go / (4 * K.A); b.busy = lerp(b.busy || 0, clamp(go / .25), 1 - exp(-dt * 10));
    S.position.y = S.userData.p.y + br * .008 + b.busy * .012 * sin(b.gait * PI * 4); S.rotation.set(0, 0, br * .010 + b.busy * .02 * sin(b.gait * PI * 2)); S.updateMatrix(); _m.copy(S.matrix).invert();
    for (const l of b.legs) {
      const p = (b.gait + l.o) % 1, s = p < .5 ? 1 - 4 * p : -1 + 2 * ease(.5, 1, p), k = go > .001 ? K.A * s * b.busy / go : 0, T_ = _a.copy(l.foot); T_.x += (vx + w * l.foot.z) * k; T_.z += (vz - w * l.foot.x) * k; if (p > .5) T_.y += .13 * b.busy * sin((p - .5) * PI * 2);
      T_.applyMatrix4(_m).sub(l.hip); const D = min(T_.length(), (l.l1 + l.l2) * .999), c = clamp((l.l1 * l.l1 + D * D - l.l2 * l.l2) / (2 * l.l1 * D), -1, 1); T_.normalize(); _b.set(0, 1, 0).addScaledVector(T_, -T_.y).normalize(); _b.multiplyScalar(sqrt(1 - c * c)).addScaledVector(T_, c); // where the knee goes
      l.U.quaternion.setFromUnitVectors(l.up, _b); T_.multiplyScalar(D).addScaledVector(_b, -l.l1).normalize(); l.W.quaternion.copy(l.U.quaternion).invert().multiply(_q0.setFromUnitVectors(l.low, T_));
    }
    const h = sin(t * .37 + b.seed), gz = Q.graze; B.neck.rotation.set(Q.neck * .4 + gz * .05, h * .04, 0); B.head.rotation.set(Q.nod * .6 + br * .012, Q.look * .30, sin(t * .5 + b.seed) * .02); B.jaw.rotation.x = Q.jaw * .36 + gz * max(0, sin(t * 7 + b.seed)) * .10;
    // the claws bring crumbs from the sand to the mouth, one after the other; an open mouth is not hidden behind them
    for (const [n, g] of LR) { const c = sin(t * 1.5 + b.seed + (g > 0 ? 0 : PI)), dn = gz * max(0, c), up = gz * max(0, -c), o = max(0, sin(t * 1.1 + b.seed * 2 + g)) ** 6 * .35 + dn * .45 * (.5 + .5 * sin(t * 6)) + (b.snap || 0) * (.5 + .5 * sin(t * 13 + g)); B['arm' + n].rotation.set(dn * .50 - up * .28 * (K.up ?? 1) + br * .02 + Q.jaw * .16, g * (dn * .10 - up * .30 + h * .04 + Q.jaw * .55), 0); B['claw' + n].rotation.set(dn * .25 - up * .35 * (K.up ?? 1), -g * up * .35, 0); _b.set(K.grip[0], K.grip[1] * g, K.grip[2] * g).normalize(); B['fing' + n].quaternion.setFromAxisAngle(_b, o); B['feel' + n].rotation.set(sin(t * 2.3 + g + b.seed) * .10, 0, g * .10 * sin(t * 1.7 + b.seed)); }
  }
  swim(dt, t, B) { const b = this, o = { y: 0, ry: 0 }, w = clamp(max(b.speed, b.flow || 0) / 1.4); const a = b.act; if (B.jaw) B.jaw.rotation.x = 0; SWIM[b.id](B, t + b.seed, a?.name === 'cheer' ? a.s : a?.wave ? a.s : -1, o, w); if (B.jaw) B.jaw.rotation.x += b.q.jaw * .22; b.lift += o.y * b.scale; b.spin += o.ry; }
}

// ---------- little bursts: hearts, stars, drops, bubbles, bits of anything
export class Bits {
  constructor(scene) { this.scene = scene; this.l = []; const heart = new T.Shape(); heart.moveTo(0, -.5); heart.bezierCurveTo(-.9, .1, -.5, .75, 0, .32); heart.bezierCurveTo(.5, .75, .9, .1, 0, -.5); const star = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, q = i & 1 ? .24 : .55; star[i ? 'lineTo' : 'moveTo'](sin(a) * q, cos(a) * q); } const ex = { depth: .14, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 8 };
    this.g = { heart: new T.ExtrudeGeometry(heart, ex), star: new T.ExtrudeGeometry(star, ex), drop: new T.SphereGeometry(.5, 10, 8), puff: new T.IcosahedronGeometry(.5, 2) }; this.m = {}; }
  mat(c, k) { return this.m[c + k] ||= k === 'bubble' ? new T.MeshStandardMaterial({ color: c, transparent: true, opacity: .42, roughness: .05, metalness: .1, depthWrite: false }) : new T.MeshStandardMaterial({ color: c, roughness: .4, emissive: c, emissiveIntensity: k === 'glow' ? .35 : .08 }); }
  // n pieces from at. o: v upward speed, s spread, g pull, life, size, col
  burst(kind, n, at, o = {}) { const cs = o.col || ['#ff5c7a', '#ff8fb0']; for (let i = 0; i < n; i++) { const m = new T.Mesh(this.g[o.shape || (kind === 'bubble' ? 'drop' : kind)] || this.g.drop, this.mat(cs[i % cs.length], kind === 'bubble' ? 'bubble' : kind === 'star' || kind === 'heart' ? 'glow' : '')); const a = random() * 6.28, s = (o.s ?? 1) * (.4 + random() * .6); m.position.copy(at); if (o.jit) m.position.add(new T.Vector3((random() - .5) * o.jit, (random() - .5) * o.jit, (random() - .5) * o.jit)); const v = new T.Vector3(cos(a) * s, (o.v ?? 1.6) * (.6 + random() * .6), sin(a) * s); if (o.dir) v.addScaledVector(o.dir, 1 + random() * .4); this.scene.add(m); this.l.push({ m, v, g: o.g ?? -2, t: -(o.gap || 0) * i, life: (o.life ?? 1.6) * (.8 + random() * .4), size: (o.size ?? .2) * (.7 + random() * .6), w: (random() - .5) * 6, floor: o.floor }); m.scale.setScalar(.0001); } }
  update(dt, cam) { for (let i = this.l.length - 1; i >= 0; i--) { const p = this.l[i]; p.t += dt; if (p.t < 0) continue; if (p.t > p.life) { this.scene.remove(p.m); this.l.splice(i, 1); continue; } p.v.y += p.g * dt; p.m.position.addScaledVector(p.v, dt); if (p.floor != null && p.m.position.y < p.floor) { p.m.position.y = p.floor; p.v.set(p.v.x * .4, abs(p.v.y) * .3, p.v.z * .4); } p.m.rotation.set(0, atan2(cam.position.x - p.m.position.x, cam.position.z - p.m.position.z) + sin(p.t * 3 + p.w) * .4, sin(p.t * 2 + p.w) * .3); p.m.scale.setScalar(max(.0001, p.size * ease(0, .15, p.t) * (1 - ease(p.life * .7, p.life, p.t)))); } }
}
