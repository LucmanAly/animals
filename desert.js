// The desert: sand dunes to walk over, an oasis with date palms, a rock arch, a woven tent, a well, and thousands of stars at night.
// Seven families live here: camel, fennec, meerkat (sculpted standing up, runs on four legs), ostrich (the father), tortoise, hedgehog and chameleon.
import * as T from 'three';
import { U, paint, ground, grass, many, pond, seed, r, rr, clamp, lerp, ease, wait, play, turn, pulse } from './core.js';
import { outdoors, stand, fetcher } from './land.js';
const { sin, cos, PI, min, max, abs, hypot, atan2, sqrt, cbrt, exp, floor } = Math, V = (x, y, z) => new T.Vector3(x, y, z);

const POOL = [4.8, -.9, 3.9], ARCH = [-12.2, -11.2], TENT = [-10.6, -1.4, .62], FIRE = [-6.2, 3.0], WELL = [12.4, 4.4];
// free places: [x, z, how much room]. The camel by the water, the fox at the foot of the dune, the meerkats and the tortoise in front, the ostrich on the open sand
export const SPOTS = { camel: [-.9, .4, 2.6], fennec: [-3.2, -4.2, 1.8], meerkat: [-4.4, 8.0, 2.2], ostrich: [13.2, -4.6, 3], tortoise: [4.6, 7.4, 2], hedgehog: [.1, 9.4, 1.7], chameleon: [10.6, 7.2, 1.5] };
const BURROW = [-5.5, 6.3]; // behind the meerkats, a little to the side

// ---------- the shape of the sand
const smin = (a, b, k) => { const h = clamp(.5 + .5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); }, smax = (a, b, k) => -smin(-a, -b, k);
// dunes: x, z of the middle, which way they face, half as wide, height. A long slope up to the crest, then a short steep side
const DUNES = [[-3.2, -10.2, .42, 7.8, 2.9], [10.4, -13.4, .30, 9, 3.4], [-18.2, -5.4, .75, 6.0, 2.4], [18.6, -3.4, .5, 6.0, 2.3], [-14.8, 7.6, .55, 5.2, 1.5], [15.8, 9.8, .35, 4.6, 1.1], [-15.5, -19, .3, 9.5, 3.8]];
const dune = (x, z, [cx, cz, a, w, h]) => {
  const dx = x - cx, dz = z - cz, u = (dx * cos(a) - dz * sin(a)) / w; if (abs(u) >= 1) return 0; const s = dx * sin(a) + dz * cos(a) - w * (.34 * u * u - .06) - .3 * sin(u * 5), o = sqrt(1 - u * u) ** 1.5, top = h * o + .16;
  return max(0, smax(smin(top * (1 + s / (w * .95)), top * (1 - s / (h * 1.75)), .34) - .55 * (1 - o), 0, .4));
};
const sand = (x, z) => { let q = 0; for (const d of DUNES) q += dune(x, z, d) ** 3; return cbrt(q); };
const pool = (x, z) => { const a = atan2(z - POOL[1], x - POOL[0]); return hypot(x - POOL[0], (z - POOL[1]) * 1.2) + .40 * sin(a * 3 + 2) + .20 * sin(a * 5); };
const H = (x, z) => {
  const q = hypot(x * .8, z), f = ease(24, 70, q), ridge = 1 - abs(sin(x * .052 + z * .021 + .8 * sin(z * .045)));
  return .13 * sin(x * .23 + .6) * cos(z * .21) + sand(x, z) + f * (1.2 + 6.5 * ridge * ridge + 1.6 * sin(z * .06 + x * .03)) * (z > 6 ? .3 : 1) - 1.25 * (1 - ease(POOL[2] - 2.4, POOL[2] + .8, pool(x, z)));
};
const s1 = new T.Color('#eebf78'), s2 = new T.Color('#f7d79a'), s3 = new T.Color('#dba05a'), lee = new T.Color('#b97a44'), wet = new T.Color('#a87748'), green = new T.Color('#86ab49'), lush = new T.Color('#5f9a3c');
const paintGround = (x, z, c) => {
  const n = .5 + .5 * sin(x * .31 + 2 * sin(z * .19)) * cos(z * .27 + sin(x * .17)); c.copy(s1).lerp(n > .5 ? s2 : s3, abs(n - .5) * .9);
  const h = sand(x, z); if (h > .05) { const e = .35, up = (sand(x, z + e) - sand(x, z - e)) / (2 * e); if (up < 0) c.lerp(lee, ease(.12, .75, -up) * .85); else c.lerp(s2, clamp(up * 1.6)); }
  const p = pool(x, z), R = POOL[2]; c.lerp(green, (1 - ease(R + .5, R + 2.3 + .5 * sin(x * 1.7) * cos(z * 1.3), p)) * .8); c.lerp(lush, (1 - ease(R + .1, R + 1.0, p)) * .5); return c.lerp(wet, 1 - ease(R - .5, R + .15, p));
};
// small waves that the wind draws in the sand, only near the middle and never on green or wet ground
function ripples(m) {
  const old = m.onBeforeCompile; m.onBeforeCompile = s => { old(s); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    {float k=exp(-vViewPosition.z*.035)*smoothstep(.03,.12,vColor.r-vColor.g)*(1.-smoothstep(20.,27.,length(vW.xz*vec2(.85,1.))));if(k>.01){vec2 p=vW.xz;float wob=n2(p*.45)*5.+n2(p*1.3)*1.4,ph=p.y*8.5+p.x*2.2+wob;float a=cos(ph)*.7+cos(ph*2.+1.)*.25;vec3 g=vec3(.25,0.,1.)*a*.62*k*(.45+.55*n2(p*.8+7.));normal=normalize(normal-(viewMatrix*vec4(g,0.)).xyz);}}`); };
  m.customProgramCacheKey = () => 'desert'; return m;
}

// ---------- leaves of the date palm: long feathers that bend down. Same coordinates as the trunk, whose top is at y = 5.6
function crown(n, base, len, low = -.35) {
  const P = [], N = [], C = [], I = [], c = new T.Color(), g1 = new T.Color('#3f7a3c'), g2 = new T.Color('#a3c765'), old = new T.Color('#c9a75c'), put = (p, m, k) => { P.push(p.x, p.y, p.z); N.push(m.x, m.y, m.z); C.push(k.r, k.g, k.b, .62); return P.length / 3 - 1; };
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + rr(-.12, .12), e = lerp(1.35, low, (i / (n - 1)) ** .85), L = len * rr(.88, 1.08) * (e > 1 ? .8 : 1), out = V(cos(a), 0, sin(a)), side = V(-sin(a), 0, cos(a)), droop = lerp(.55, 1.05, i / n), dry = i / n > .9 ? .75 : 0;
    const at = t => base.clone().addScaledVector(out, L * t * cos(e) * (1 - .12 * t) + .1).add(V(0, L * (t * sin(e) - droop * t * t * .62), 0)), nor = V();
    let q = at(0); for (let j = 1; j <= 7; j++) { const p = at(j / 7), w = .035 * (1 - j / 8), up = V(0, 1, 0); c.copy(g2).lerp(old, .5); const k = [put(q.clone().addScaledVector(side, -w), up, c), put(q.clone().addScaledVector(side, w), up, c), put(p.clone().addScaledVector(side, -w * .8), up, c), put(p.clone().addScaledVector(side, w * .8), up, c)]; I.push(k[0], k[2], k[1], k[1], k[2], k[3]); q = p; }
    const M = 21; for (let j = 1; j <= M; j++) for (const s of [1, -1]) {
      const t = (j + (s > 0 ? 0 : .5)) / (M + .6), p = at(t), f = at(min(1, t + .03)).sub(p).normalize(), l = L * .27 * sin(PI * clamp(t * .86 + .13)) ** .7, d = side.clone().multiplyScalar(s * .80).addScaledVector(f, .62).add(V(0, .20 - .35 * t, 0)).normalize(), tip = p.clone().addScaledVector(d, l).add(V(0, -.10 * l, 0)), mid = p.clone().addScaledVector(d, l * .4), w = f.clone().multiplyScalar(.050);
      nor.copy(p).sub(base).normalize().multiplyScalar(.45).add(V(0, .85, 0)).normalize(); c.copy(g1).lerp(g2, .15 + .5 * t + r() * .3).lerp(old, dry); const k = [put(p, nor, c), put(mid.clone().add(w), nor, c), put(mid.clone().sub(w), nor, c)]; c.lerp(g2, .5); k.push(put(tip, nor, c)); I.push(k[0], k[1], k[2], k[2], k[1], k[3]);
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 4)); g.setIndex(I); return g;
}

// ---------- the night sky: many more stars than elsewhere, thickest along the Milky Way
function stars(sun, low) {
  const n = low ? 2600 : 5200, P = new Float32Array(n * 3), K = new Float32Array(n * 3), q = V(), pole = V(.72, .60, .27).normalize(), moon = V(-sun.x, .52, sun.z).normalize(); let k = 0;
  while (k < n) { q.set(rr(-1, 1), rr(.03, 1), rr(-1, 1)); const l = q.length(); if (l > 1 || l < .1) continue; q.divideScalar(l); const band = exp(-((q.dot(pole) / .17) ** 2)); if (r() > .30 + .70 * band || q.dot(moon) > .985) continue; q.toArray(P, k * 3); K[k * 3] = r() ** 5 * 3.6 + (band > .4 ? 1.15 : 1.6); K[k * 3 + 1] = r() * 6.28; K[k * 3 + 2] = r(); k++; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('kind', new T.BufferAttribute(K, 3)); const uniforms = { t: U.uWind, n: { value: 0 }, px: { value: 1 }, pole: { value: pole } }, common = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, uniforms };
  const dots = new T.Points(g, new T.ShaderMaterial({ ...common, vertexShader: 'attribute vec3 kind;uniform vec2 t;uniform float n,px;varying vec3 c;void main(){gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99995;gl_PointSize=(kind.x+.6)*px;c=mix(vec3(.72,.84,1.),vec3(1.,.86,.66),smoothstep(.55,1.,kind.z))*1.25*(.75+.25*sin(t.x*1.7+kind.y*7.))*n*smoothstep(.02,.16,position.y);}', fragmentShader: 'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*smoothstep(1.,.15,d),1.);}' }));
  const glow = new T.Mesh(new T.SphereGeometry(165, 40, 20, 0, PI * 2, 0, PI / 2), new T.ShaderMaterial({ ...common, side: T.BackSide, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99996;}', fragmentShader: `varying vec3 d;uniform float n;uniform vec3 pole;float h1(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5);}float v3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(h1(i),h1(i+e.yxx),f.x),mix(h1(i+e.xyx),h1(i+e.yyx),f.x),f.y),mix(mix(h1(i+e.xxy),h1(i+e.yxy),f.x),mix(h1(i+e.xyy),h1(i+e.yyy),f.x),f.y),f.z);}
    void main(){vec3 v=normalize(d);float a=dot(v,pole),q=v3(v*4.)*.6+v3(v*9.+3.)*.4,b=exp(-a*a/.026)*(.10+1.3*q*q)*(.6+.7*v3(v*17.)),dark=smoothstep(.09,.0,abs(a+.22*(v3(v*6.)-.5)))*smoothstep(.30,.62,v3(v*11.+9.));gl_FragColor=vec4(mix(vec3(.26,.34,.58),vec3(.56,.46,.50),q)*b*(1.-.75*dark)*n*smoothstep(.0,.25,v.y),1.);}` }));
  dots.frustumCulled = glow.frustumCulled = false; dots.renderOrder = glow.renderOrder = -9; const o = [glow, dots]; o.uniforms = uniforms; return o;
}

// ---------- fire: one flat flame that always turns to the camera
function flame() {
  const u = { t: U.uWind, k: { value: 0 } }, m = new T.Mesh(new T.PlaneGeometry(1.7, 1.6).translate(0, .74, 0), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, vertexShader: 'varying vec2 q;uniform float k;void main(){q=uv;vec3 c=modelMatrix[3].xyz,f=normalize(vec3(cameraPosition.x-c.x,0.,cameraPosition.z-c.z));vec3 w=c+vec3(f.z,0.,-f.x)*position.x*(.5+.5*k)+vec3(0.,position.y*k,0.)+f*.12;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `varying vec2 q;uniform vec2 t;uniform float k;float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
    void main(){float y=q.y,x=(q.x-.5)*2.;float w=n2(vec2(x*2.2,y*2.4-t.x*2.6))*.65+n2(vec2(x*5.,y*5.-t.x*4.6))*.35;x+=(w-.5)*.9*y;float body=.60*pow(1.-y,.6)*(.55+.45*smoothstep(0.,.2,y))+.06;float d=(body-abs(x))/body-(1.-w)*.95*y;float a=smoothstep(.0,.35,d);vec3 c=mix(vec3(1.,.30,.05),vec3(1.,.66,.14),smoothstep(.15,.6,d));c=mix(c,vec3(1.,.95,.62),smoothstep(.55,1.,d)*(1.-y));gl_FragColor=vec4(c,a*smoothstep(0.,.3,k)*smoothstep(1.,.75,y)*.95);}` }));
  m.frustumCulled = false; m.renderOrder = 3; m.userData.k = u.k; return m;
}

// ---------- the rug in the tent, drawn once on a small picture
function rug() {
  const W = 512, h = 360, e = document.createElement('canvas'); e.width = W; e.height = h; const x = e.getContext('2d'), red = '#b8352c', cream = '#f7e6c4', blue = '#23587a', gold = '#e8a03a', box = (c, i) => { x.fillStyle = c; x.fillRect(i, i, W - 2 * i, h - 2 * i); }, dia = (c, a, b, s) => { x.fillStyle = c; x.beginPath(); x.moveTo(a, b - s); x.lineTo(a + s, b); x.lineTo(a, b + s); x.lineTo(a - s, b); x.fill(); };
  box(cream, 0); box(blue, 10); for (let i = 0; i < 26; i++) for (const b of [23, h - 23]) dia(i % 2 ? gold : cream, 23 + i * (W - 46) / 25, b, 9); for (let i = 1; i < 17; i++) for (const a of [23, W - 23]) dia(i % 2 ? gold : cream, a, 23 + i * (h - 46) / 17, 9); box(cream, 36); box(red, 44);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const a = W / 2 + (i - 2) * 82, b = h / 2 + (j - 1) * 84; dia(blue, a, b, 38); dia(cream, a, b, 29); dia((i + j) % 2 ? gold : red, a, b, 20); dia(cream, a, b, 7); if (i < 4 && j < 2) dia(gold, a + 41, b + 42, 11); }
  const t = new T.CanvasTexture(e); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const o = new T.Mesh(new T.BoxGeometry(5.1, .07, 3.6), [0, 1, 2, 3, 4, 5].map(i => new T.MeshStandardMaterial(i === 2 ? { map: t, roughness: .95 } : { color: cream, roughness: .95 }))); o.position.set(0, .06, .2); o.receiveShadow = true; return o;
}

// ---------- a small whirlwind made of soft grains
function whirl(low) {
  const n = low ? 360 : 700, P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { P[i * 3] = r() * 6.283; P[i * 3 + 1] = r(); P[i * 3 + 2] = r(); }
  const g = new T.BufferGeometry(), u = { t: { value: 0 }, n: { value: 0 }, k: { value: 1 }, px: { value: 1 } }; g.setAttribute('position', new T.BufferAttribute(P, 3));
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, vertexShader: `uniform float t,k,px;varying float a,s;void main(){float y=fract(position.y+t*(.05+.05*position.z)),f=pow(y,1.5);float an=position.x+t*(5.2-3.4*y),R=(.16+1.05*f)*(.72+.45*position.z)*(.8+.2*k);vec3 c=vec3(cos(an)*R+.38*sin(t*1.1+y*3.4)*y,y*4.6*(.7+.3*k),sin(an)*R+.32*cos(t*.9+y*3.)*y);
    vec4 v=modelViewMatrix*vec4(c,1.);gl_Position=projectionMatrix*v;float big=step(.62,position.z);s=big;gl_PointSize=mix(.10,.8+.8*y,big)*px*projectionMatrix[1][1]/max(.5,-v.z);a=smoothstep(0.,.08,y)*(1.-smoothstep(.62,1.,y))*mix(.95,.34,big)*smoothstep(2.,6.,-v.z);}`, fragmentShader: 'varying float a,s;uniform float n;void main(){float d=length(gl_PointCoord-.5)*2.;vec3 c=mix(vec3(.80,.56,.32),vec3(.90,.70,.45),s);gl_FragColor=vec4(mix(c,c*vec3(.62,.66,.86),n),a*smoothstep(1.,mix(.6,.0,s),d));}' }));
  m.frustumCulled = false; m.renderOrder = 2; m.userData.u = u; return m;
}

export async function build(ctx) {
  const { geo, bits } = ctx, sun = V(-.74, .44, .20), w = outdoors(ctx, { sky: ['#2f86dc', '#9fd4f2', '#ffe8c0'], dusk: ['#050a24', '#101a46', '#3c3a6c'], sun, sunCol: '#ffe6b8', hemi: ['#ffeed2', '#d8a868'], fog: ['#f7dfb2', '#2a2f58', 48, 165], size: 19 }), { scene, things } = w;
  w.bright = [3.15, 1.25]; const mat = paint(), palmy = paint({}, .0022), leaf = paint({ side: T.DoubleSide }, .0022), lean = paint({}, .02), blades = paint({ side: T.DoubleSide }, .16); seed(77);
  { const old = leaf.onBeforeCompile; leaf.onBeforeCompile = s => { old(s); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); }; leaf.customProgramCacheKey = () => 'dateleaf'; } // both sides of a leaf get the same light
  const land = ground(H, paintGround, 115, 220); ripples(land.material); scene.add(land);
  const put = (n, x, z, a = 0, s = 1, dy = 0, m = mat) => { const o = new T.Mesh(geo[n], m); o.position.set(x, H(x, z) + dy, z); o.rotation.y = a; o.scale.setScalar(s); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
  const free = (x, z, q = 0) => pool(x, z) > POOL[2] + .5 + q && hypot(x - TENT[0], z - TENT[1]) > 4.8 + q && hypot(x - FIRE[0], z - FIRE[1]) > 1.8 + q && hypot(x - WELL[0], z - WELL[1]) > 2.6 + q && hypot(x - ARCH[0], (z - ARCH[1]) * 1.6) > 6.2 + q && Object.values(SPOTS).every(([a, b, d]) => hypot(x - a, z - b) > d + q) && !(z > 13);

  // ---- things that stand
  w.hide.push({ o: put('dArch', ARCH[0], ARCH[1], .38, 1.12, -.2), r: 1 }); const tent = put('dTent', TENT[0], TENT[1], TENT[2], 1.12, .02); tent.add(rug()); const well = put('dWell', WELL[0], WELL[1], -.35, 1); put('dFire', FIRE[0], FIRE[1], .4, 1); put('dBurrow', BURROW[0], BURROW[1], .35, .92, -.02); w.hide.push({ o: well, r: 1.2 });
  { const A = [], B = [], F = []; for (const [x, z, s] of [[-18.2, 2.4, 1.3], [8.6, -10.4, 1.1], [17.6, 1.2, 1.5], [-7.4, -14.6, 1.4], [-16.4, -13.6, 1.8], [9.4, 9.6, .7], [-9.6, 9.0, .8]]) A.push({ x, z, y: H(x, z) - .1, s, a: r() * 6 }); for (const [x, z, s] of [[17.4, -9.0, 1.35], [-20.2, -10.2, 1.3]]) B.push({ x, z, y: H(x, z) - .1, s, a: r() * 6 }); for (let i = 0; i < 15; i++) { const a = rr(-3.0, -.14), q = rr(46, 92), x = cos(a) * q * 1.1, z = sin(a) * q; (i % 5 ? F : B).push({ x, z, y: H(x, z) - .4, s: i % 5 ? rr(3, 6) : rr(1.8, 2.8), a: r() * 6 }); } scene.add(many(geo.dRock0, mat, A), many(geo.dRock1, mat, B), many(geo.dRock0, mat, F, false)); }

  // ---- date palms. Young ones have no trunk yet
  const L = [], young = []; for (const [x, z, s, a] of [[2.0, -5.6, 1.02, .4], [4.4, -6.6, 1.2, 2.2], [7.2, -6.0, 1.0, 4], [9.6, -3.6, 1.12, 5.4], [10.0, .8, .92, .9], [-15.2, -4.6, 1.1, 3.4], [-13.4, -5.8, .95, 1.2], [16.6, 3.8, 1.05, 2.8], [18.4, 6.4, .9, .2], [-18.6, 6.0, 1.0, 1.7]]) L.push({ x, z, y: H(x, z) - .12, s, a });
  const Lf = []; for (let i = 0; i < 14; i++) { const a = rr(-2.9, -.24), q = rr(30, 62), x = cos(a) * q * 1.1, z = sin(a) * q; Lf.push({ x, z, y: H(x, z) - .3, s: rr(1.1, 1.7), a: r() * 6 }); } for (const [x, z, s] of [[8.9, 2.4, .55], [1.2, -4.0, .5], [-14.6, 2.8, .7], [8.7, -7.8, .75], [6.0, -5.2, .45]]) young.push({ x, z, y: H(x, z) - .05, s, a: r() * 6 });
  scene.add(many(geo.dTrunk, palmy, L), many(crown(30, V(.42, 5.62, 0), 2.8), leaf, L), many(geo.dTrunkf, palmy, Lf, false), many(crown(15, V(.42, 5.62, 0), 2.8), leaf, Lf, false), many(crown(15, V(0, .05, 0), 2.5, .35), leaf, young));

  // ---- water, reeds and green ground round it
  const water = pond(POOL[2] + 1.0, { sky: '#cdeaf0', deep: '#2f8f9f', sun }); water.position.set(POOL[0], -.36, POOL[1]); water.scale.z = .87; scene.add(water); w.waters.push(water);
  { const R = [], Y = []; for (let i = 0; i < 22; i++) { const a = -1.4 + rr(-1.5, 1.35), q = POOL[2] - .25, x = POOL[0] + cos(a) * q, z = POOL[1] + sin(a) * q / 1.2; R.push({ x, z, y: H(x, z) - .1, s: rr(.75, 1.2), a: r() * 6 }); } for (let i = 0; i < 5; i++) { const a = rr(-2.6, -.6), q = rr(1.9, 2.9); Y.push({ x: POOL[0] + cos(a) * q, z: POOL[1] + sin(a) * q * .8, y: -.35, s: rr(.6, .95), a: r() * 6 }); } scene.add(many(geo.reed, lean, R), many(geo.lily1, mat, Y, false)); }
  scene.add(grass(ctx.low ? 900 : 2000, () => { const a = r() * 6.283, q = POOL[2] + .1 + rr(0, 1) ** 1.6 * 2.6, x = POOL[0] + cos(a) * q, z = POOL[1] + sin(a) * q / 1.2, p = pool(x, z); return p > POOL[2] + .1 && !(hypot(x - SPOTS.camel[0], z - SPOTS.camel[1]) < 1.4) ? [x, H(x, z) - .02, z, rr(.6, 1.25)] : null; }, (x, z, c) => c.set('#7fae42').lerp(lush, .5 + .5 * sin(x * 2 + z)), { h: .36, blades: 6, seed: 9, sway: .5 }));
  { const D = [[], []], B = []; for (let i = 0; i < 150; i++) { const x = rr(-24, 24), z = rr(-20, 12.5); if (!free(x, z, .3) || sand(x, z) > .9) continue; if (i % 6 === 0) B.push({ x, z, y: H(x, z) - .06, s: rr(.75, 1.2), a: r() * 6 }); else D[i % 2].push({ x, z, y: H(x, z) - .04, s: rr(.6, 1.15), a: r() * 6, c: new T.Color().setHSL(.12, .35, rr(.82, 1)) }); } scene.add(many(geo.drygrass0, blades, D[0], false), many(geo.drygrass1, blades, D[1], false), many(geo.dShrub, lean, B)); }

  // ---- flowers: three desert roses, and small ones in patches
  const roses = [[8.4, 6.6, 1.05], [-7.6, 6.4, .95], [-2.0, 11.0, .8]].map(([x, z, s], i) => put('dRose', x, z, i * 2.1, s, -.10)), PATCH = [[1.2, 5.0], [9.6, 4.6], [-1.6, -6.2], [-11.2, 4.6], [2.2, 11.2]], F = [[], [], []];
  PATCH.forEach(([x, z], j) => { for (let i = 0; i < 9; i++) { const a = i * 2.4 + j, q = .42 * sqrt(i), X = x + cos(a) * q, Z = z + sin(a) * q; if (pool(X, Z) > POOL[2] + .3) F[(i + j) % 3 === 0 ? (j + 1) % 3 : j % 3].push({ x: X, z: Z, y: H(X, Z) - .03, s: rr(.7, 1.15), a: r() * 6 }); } }); const beds = F.map((l, i) => many(geo['dBloom' + i], lean, l)); scene.add(...beds);

  // ---- footprints that go from the front, past the water and up over the dune
  const track = new T.CatmullRomCurve3([[-.9, 11.4], [-1.8, 7], [-2.7, 3], [-3.4, -1.4], [-5.4, -5.2], [-5.0, -9.2]].map(([x, z]) => V(x, 0, z))), STEPS = 34; let prints;
  { const P = [], C = [], I = []; for (const [cz, rx, rz] of [[-.085, .088, .125], [.115, .066, .075]]) { const k = P.length / 3; P.push(0, 0, cz); C.push(1, 1, 1, .8); for (let i = 0; i <= 14; i++) { const a = i / 14 * PI * 2; for (const [q, v] of [[.68, .75], [1.12, 0]]) { P.push(sin(a) * rx * q, 0, cz + cos(a) * rz * q); C.push(1, 1, 1, v); } if (i) { const j = k + 1 + i * 2; I.push(k, j - 2, j, j - 2, j - 1, j, j - 1, j + 1, j); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 4)); g.setIndex(I);
    prints = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: '#9a632f', vertexColors: true, roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), STEPS); const o = new T.Object3D(), t = V(), up = V(), q = new T.Quaternion(), Y = V(0, 1, 0); for (let i = 0; i < STEPS; i++) { const c = track.getPointAt((i + .5) / STEPS); track.getTangentAt((i + .5) / STEPS, t); const s = i % 2 ? .16 : -.16, x = c.x - t.z * s, z = c.z + t.x * s, e = .12; up.set(H(x - e, z) - H(x + e, z), 2 * e, H(x, z - e) - H(x, z + e)).normalize(); o.position.set(x, H(x, z) + .025, z); o.quaternion.setFromAxisAngle(Y, atan2(-t.x, -t.z)); o.quaternion.premultiply(q.setFromUnitVectors(Y, up)); o.updateMatrix(); prints.setMatrixAt(i, o.matrix); } prints.receiveShadow = true; prints.frustumCulled = false; prints.renderOrder = 1; scene.add(prints); }

  // ---- fire, lamp, whirlwind, dust in the light, stars, birds
  const local = (o, x, y, z) => { o.updateMatrixWorld(true); return o.localToWorld(V(x, y, z)); }, fire = flame(), fy = H(FIRE[0], FIRE[1]); fire.position.set(FIRE[0], fy + .08, FIRE[1]); scene.add(fire); const warm = new T.PointLight('#ffa850', 0, 13, 1.3), lamp = new T.PointLight('#ffc070', 0, 9, 1.3); warm.position.set(FIRE[0], fy + .9, FIRE[1] + .2); lamp.position.copy(local(tent, -.8, 1.6, .9)); scene.add(warm, lamp);
  const wind = whirl(ctx.low), windAt = V(0, 0, 0); scene.add(wind); const sky = stars(sun, ctx.low); scene.add(...sky); w.birds(5, '#6a5648'); w.flutter(3, ['#ffffff', '#ffb52e'], (i, t) => { const [x, z] = PATCH[[0, 1, 3][i]]; return V(x + sin(t * .5 + i * 2) * 1.1, .9 + H(x, z) + .3 * sin(t * 1.3 + i), z + cos(t * .43 + i) * .9); });
  { const n = 110, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = rr(-18, 18); p[i * 3 + 1] = rr(.3, 5); p[i * 3 + 2] = rr(-12, 11); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const m = new T.Points(g, new T.PointsMaterial({ color: '#fff0c4', size: .05, transparent: true, opacity: .6, depthWrite: false })); m.frustumCulled = false; scene.add(m); w.dust = m; }

  // ---- the bucket on its rope
  const rope = new T.Mesh(new T.CylinderGeometry(.018, .018, 1, 6).translate(0, -.5, 0), new T.MeshStandardMaterial({ color: '#e6cd96', roughness: .9 })), bucket = new T.Mesh(geo.dBucket, mat); bucket.castShadow = true; rope.position.set(0, 2.1, .13); well.add(rope, bucket); const hang = d => { bucket.position.set(0, 2.1 - d - .55, .13); rope.scale.y = d; }; hang(.45);

  // ---- things to tap
  const T_ = (id, at, q, act) => { const t = { id, at, r: q, act }; things.push(t); return t; }, now = () => U.uWind.value.x, last = { fire: -99, lamp: -99, wind: -99, steps: -99, well: -99, tent: -99, bloom: roses.map(() => -99) }, grains = ['#f7d79a', '#e2ac66', '#fbe6b8'];
  T_('oasis', V(POOL[0], -.2, POOL[1] + .4), 2.6, () => { const x = POOL[0], z = POOL[1] + .4; water.material.uniforms.ring.value.set(x, z, now(), 0); bits.burst('drop', 14, V(x, -.25, z), { col: ['#f4fbff', '#aee0ea'], size: .13, v: 3.2, s: 1, g: -9, life: 1.1 }); play('splash', { vol: .7 }).then(v => v || play('drop', { vol: .9 })); });
  for (const p of L) { const top = V(p.x + .42 * cos(p.a) * p.s, p.y + 4.9 * p.s, p.z - .42 * sin(p.a) * p.s), low = H(top.x, top.z) + .08; T_('datePalm', top, 1.9, () => { play('swish1'); for (let i = 0; i < 3; i++) wait(500 + i * 170).then(() => play('drop', { vol: .5 })); bits.burst('drop', 12, top, { col: ['#c8702a', '#8a3c18', '#f0a03a'], size: .17, v: .5, s: .7, g: -8, life: 2.8, jit: .7, gap: .05, floor: low }); }); }
  { const top = local(scene.children.find(o => o.geometry === geo.dArch), .3, 4.4, .6); T_('rockArch', V(top.x, 3.6, top.z), 3.4, () => { play('tick'); wait(260).then(() => play('drop', { vol: .6 })); bits.burst('drop', 26, top, { col: grains, size: .11, v: .2, s: .5, g: -6, life: 1.5, jit: 1.6, gap: .05 }); bits.burst('puff', 6, V(top.x, H(top.x, top.z) + .2, top.z), { col: ['#f3d6a0'], size: .4, v: .5, s: .9, g: -.3, life: 1.8 }); }); }
  T_('tent', local(tent, 0, 1.5, .8), 2.6, () => { last.lamp = last.tent = now(); play('swish2'); });
  T_('well', V(WELL[0], 1.3, WELL[1]), 1.6, () => { if (now() - last.well < 5) return; last.well = now(); play('tick'); wait(1500).then(() => play('drop')); wait(3300).then(() => { play('pop2'); bits.burst('drop', 12, local(bucket, 0, .35, 0), { col: ['#f4fbff', '#9fdcea'], size: .10, v: 1.8, s: .7, g: -8, life: 1 }); }); });
  const swirl = T_('swirl', V(0, 2.2, 0), 1.9, () => { last.wind = now(); play('swish3'); wait(350).then(() => play('swish0')); bits.burst('drop', 22, V(windAt.x, windAt.y + .4, windAt.z), { col: grains, size: .12, v: 3.6, s: 2.4, g: -5, life: 1.5 }); });
  roses.forEach((o, i) => T_('desertFlowers', V(o.position.x, o.position.y + .9 * o.scale.y, o.position.z), 1.0, () => { last.bloom[i] = now(); play('star1', { vol: .5 }); bits.burst('star', 8, local(o, 0, 1.3, 0), { col: ['#ff8fb0', '#ffffff', '#ffd23f'], size: .15, v: 1.2, s: .9, g: -1 }); })); for (const [x, z] of PATCH) T_('desertFlowers', V(x, H(x, z) + .3, z), 1.0, () => { play('star1', { vol: .5 }); bits.burst('star', 7, V(x, H(x, z) + .5, z), { col: ['#ffe27a', '#ffffff', '#e0a0ff'], size: .14, v: 1.2, s: .9, g: -1 }); });
  for (const u of [.12, .3, .47]) { const c = track.getPointAt(u); T_('footprints', V(c.x, H(c.x, c.z), c.z), .85, () => { if (now() - last.steps < 5) return; last.steps = now(); }); }
  T_('campfire', V(FIRE[0], fy + .5, FIRE[1]), 1.2, () => { last.fire = now(); play('snap', { vol: .35 }); bits.burst('drop', 16, V(FIRE[0], fy + .6, FIRE[1]), { col: ['#ffd23f', '#ff8a2a', '#fff0a0'], size: .07, v: 2.4, s: .8, g: -.6, life: 1.6 }); });
  for (const i of [0, 1, 2, 3]) { const [cx, cz, a, , h] = DUNES[i]; T_('dune', V(cx, h * .8, cz), 2.6, () => { play('swish0', { rate: .55 }); for (let j = 0; j < 30; j++) { const u = rr(-1.9, 1.9), x = cx + u * cos(a) + .7 * sin(a), z = cz - u * sin(a) + .7 * cos(a); bits.burst('drop', 1, V(x, H(x, z) + .08, z), { col: grains, size: .13, v: .3, s: .2, g: -1.6, life: 1.7, floor: H(x + 1.4 * sin(a), z + 1.4 * cos(a)) + .03, dir: V(sin(a) * 1.3, -.7, cos(a) * 1.3) }); } }); }

  // ---- animals
  const mk = stand(ctx, w, H), A = {}, clear = (x, z) => pool(x, z) > POOL[2] + .55 && hypot(x - TENT[0], z - TENT[1]) > 4.2 && hypot(x - FIRE[0], z - FIRE[1]) > 1.7 && hypot(x - WELL[0], z - WELL[1]) > 2.2 && z < 12.4, at = k => ({ x: SPOTS[k][0], z: SPOTS[k][1] });
  A.camel = await mk('camel', { ...at('camel'), yaw: .75, size: 1.1, home: 1.5, baby: 'camelcalf', bs: .58, bh: 1.10, ka: -1.7 });
  A.fennec = await mk('fennec', { ...at('fennec'), yaw: .5, size: .74, home: 1.4, baby: 'fkit', bs: .44, bh: 1.10 });
  A.meerkat = await mk('meerkat', { ...at('meerkat'), yaw: .5, size: .80, home: 1.3, baby: 'mpup', bs: .45, bh: 1.10 });
  A.ostrich = await mk('ostrich', { ...at('ostrich'), yaw: -.6, size: 1.04, home: 2.2, baby: 'ochick', bs: .54 });
  A.tortoise = await mk('tortoise', { ...at('tortoise'), yaw: -.5, size: .80, home: 1.0, baby: 'hatchling', bs: .36, bh: 1.22 });
  A.hedgehog = await mk('hedgehog', { ...at('hedgehog'), yaw: .45, size: .78, home: 1.0, baby: 'hoglet', bs: .42, bh: 1.10, ka: -1.7 });
  A.chameleon = await mk('chameleon', { ...at('chameleon'), yaw: -.75, size: .86, home: .8, baby: 'chamkid', bs: .46, bh: 1.12, ka: 1.5 });
  for (const [dx, dz, s, y] of [[-1.7, -.9, .74, -.5], [1.5, -1.3, .72, .9]]) { const p = await mk('meerkat', { x: SPOTS.meerkat[0] + dx, z: SPOTS.meerkat[1] + dz, yaw: y, size: s, home: .8 }); w.extras.push(p.beast); }
  // a meerkat stands on its back legs to look about, and goes down on four to run
  const upright = b => { let q = 0, last = 0; b.pose = (B, t) => { const dt = min(.05, max(0, t - last)); last = t; q += ((b.speed > .06 ? 1 : 0) - q) * (1 - exp(-dt * 7)); if (q < .01) return; B.body.rotation.x += 1.18 * q; B.spare.rotation.x += .42 * q; B.neck.rotation.x -= .75 * q; B.head.rotation.x -= .80 * q; B.tail.rotation.x -= .30 * q; b.lift += .02 * q * b.scale; for (const n of 'LR') { B['b1' + n].rotation.x -= 1.18 * q; B['f1' + n].rotation.x -= 1.42 * q; B['f2' + n].rotation.x += .75 * q; } }; };
  for (const b of [A.meerkat.beast, ...A.meerkat.kids, ...w.extras]) upright(b);
  for (const b of [...Object.values(A).flatMap(a => [a.beast, ...a.kids]), ...w.extras]) b.free = clear;

  // ---- food. Beetles crunch, dates are soft
  const food = fetcher(ctx, w), eat = (k, n, s, crumbs, munch) => Object.assign(A[k], { food: food(n, s), crumbs, munch });
  eat('camel', 'f_thorn', 1.05, ['#8fc455', '#5c9640', '#fff6e2'], .9); eat('fennec', 'f_dates', .78, ['#b4601e', '#f0a03a'], .75); eat('meerkat', 'f_beetle', .74, ['#358777', '#37233b'], 1.35); eat('hedgehog', 'f_beetle', .62, ['#358777', '#37233b'], 1.3); eat('chameleon', 'f_hopper', .85, ['#7fbf3a', '#c4e46a'], .8); eat('ostrich', 'f_seedgrass', .95, ['#e8c45a', '#a9b84e'], 1.1); eat('tortoise', 'f_bloomleaf', .80, ['#a6dc62', '#ffcf26'], .8);
  A.camel.wide = 1.12; A.fennec.wide = 1.42; A.meerkat.wide = 1.75; A.ostrich.wide = 1.3; A.tortoise.wide = 1.05; A.tortoise.pitch = .2;

  // ---- what makes each one special
  const soft = [], follow = (b, k, v, fn) => { b[k] = 0; let q = 0; soft.push(dt => { q += (b[k] - q) * (1 - exp(-dt * v)); }); const old = b.pose; b.pose = (B, t) => { old?.(B, t); if (q > .003) fn(B, q, t); }; };
  const swing = async (b, k, v, ms) => { b[k] = v; await wait(ms); };
  // the camel goes to the water, bends its long neck down and drinks in big gulps
  follow(A.camel.beast, 'reach', 3.2, (B, q, t) => { B.neck.rotation.x += 1.12 * q; B.x1.rotation.x += .70 * q; B.head.rotation.x -= .62 * q + .05 * q * sin(t * 7); });
  A.camel.special = async b => {
    const f = b.face, o = [b.x, b.z]; b.face = null; await b.go(1.15 - .95 * b.scale, -.35, 1.9); b.face = PI / 2 + .08; await wait(450); await swing(b, 'reach', 1, 900); const at = b.mouth(V()).setY(-.3), u = water.material.uniforms.ring.value;
    for (let i = 0; i < 5; i++) { u.set(at.x, at.z, now(), 0); play('drop', { vol: .8, rate: .62 + i * .03 }); bits.burst('drop', 4, at, { col: ['#f4fbff', '#aee0ea'], size: .08, v: 1.3, s: .5, g: -6, life: .7 }); b.p.jaw = .5; await wait(260); b.p.jaw = .08; await wait(300); }
    b.p.jaw = 0; await swing(b, 'reach', 0, 700); bits.burst('drop', 8, b.mouth(V()), { col: ['#f4fbff', '#aee0ea'], size: .08, v: .3, s: .4, g: -6, life: .9 }); b.face = null; await b.go(o[0], o[1], 1.9); b.face = f;
  };
  // the fennec fans its ears and the heat floats away. A round picture shows the small ears of the arctic fox
  const heat = (B, q, t) => { for (const [n, g] of [['L', 1], ['R', -1]]) { B['ear' + n].rotation.z += g * q * (.10 + .20 * sin(t * 7)); B['ear' + n].rotation.x += q * .10 * sin(t * 7 + 1); } }; follow(A.fennec.beast, 'fan', 6, heat);
  A.fennec.special = async b => {
    const at = V(), up = V(0, 1.4 * b.scale, 0), side = ctx.sideOf(b); let gone = false, sign = null; const tex = await new T.TextureLoader().loadAsync('pic/a-fox.webp').catch(() => null);
    if (tex) { tex.colorSpace = T.SRGBColorSpace; const flat = o => new T.MeshBasicMaterial({ toneMapped: false, fog: false, ...o }); sign = new T.Group(); const rim = new T.Mesh(new T.CircleGeometry(1.1, 48), flat({ color: '#fffdf7' })), sky = new T.Mesh(new T.CircleGeometry(1, 48), flat({ color: '#bfe4f7' })), pic = new T.Mesh(new T.CircleGeometry(1, 48), flat({ map: tex, transparent: true })); sky.position.z = .01; pic.position.z = .02; sign.add(rim, sky, pic); sign.scale.setScalar(.001); scene.add(sign); }
    let q = 0; const show = dt => { if (!sign) return; q += ((gone ? 0 : 1) - q) * (1 - exp(-dt * 5)); const y = ctx.camYaw(); at.copy(b.pos).add(up); sign.position.set(at.x - cos(y) * side * -1.25 * b.scale, at.y - .1 * b.scale, at.z + sin(y) * side * -1.25 * b.scale); sign.quaternion.copy(ctx.cam.quaternion); sign.scale.setScalar(max(.001, .55 * b.scale * q)); }; soft.push(show);
    b.fan = 1; play('swish2', { vol: .6 });
    for (let i = 0; i < 12; i++) { b.b[i % 2 ? 'earL' : 'earR'].getWorldPosition(at); at.y += .45 * b.scale; bits.burst('puff', 1, at, { col: ['#fff3e0', '#ffe2bd'], size: .15, v: .9, s: .2, g: .35, life: 1.5 }); if (i === 6) play('swish1', { vol: .5 }); await wait(380); }
    b.fan = 0; gone = true; await wait(700); soft.splice(soft.indexOf(show), 1); if (sign) { scene.remove(sign); tex.dispose(); for (const m of sign.children) { m.geometry.dispose(); m.material.dispose(); } }
  };
  // one meerkat keeps watch and calls: the others run to the burrow, go down, look out and come back
  const hole = V(BURROW[0], H(...BURROW), BURROW[1]), pups = [...A.meerkat.kids, ...w.extras];
  A.meerkat.special = async b => {
    const home = pups.map(p => [p.x, p.z]); b.p.neck = -.16; b.p.look = .7; await wait(550); b.p.look = -.7; await wait(550); b.p.look = 0; play('meerkat'); b.p.jaw = 1; b.cheer(); wait(700).then(() => { b.p.jaw = 0; });
    await Promise.all(pups.map(async (p, i) => {
      p.stopGo?.(); p.held = p.still = true; p.face = null; await wait(i * 420); const a = atan2(home[i][0] - hole.x, home[i][1] - hole.z), R = .75; await p.go(hole.x + sin(a) * R, hole.z + cos(a) * R, 3.2); p.fixed = true; const s = [p.x, p.z], y0 = p.yaw, down = 1.9 * p.scale + .25; p.yaw = a + PI; play('swish3', { vol: .4 });
      await p.do('dive', .55, (q, t) => { const u = ease(0, .55, t); q.x = lerp(s[0], hole.x, u); q.z = lerp(s[1], hole.z, u); q.lift += sin(u * PI) * .3 - down * ease(.3, 1, u); q.pitch += .9 * sin(u * PI); }); bits.burst('puff', 4, hole.clone().setY(hole.y + .25), { col: ['#f3d6a0'], size: .2, v: .9, s: .6, g: -1, life: .8 });
      const look = i === 1, stay = 1.7 + (pups.length - 1 - i) * .42 + i * .45; await p.do('hide', stay, (q, t) => { q.x = hole.x; q.z = hole.z; q.lift -= down * (look ? 1 - .68 * pulse(t - .5, 1.7) : 1); if (look) q.spin = .9 * sin(t * 3.2) * pulse(t - .5, 1.7); });
      p.yaw = a; play('pop1', { vol: .5 }); await p.do('out', .5, (q, t) => { const u = ease(0, .5, t); q.x = lerp(hole.x, s[0], u); q.z = lerp(hole.z, s[1], u); q.lift += sin(u * PI) * .35 - down * (1 - ease(0, .6, u)); }); p.fixed = false; await p.go(home[i][0], home[i][1], 2.2); p.held = p.still = false; p.timer = 2;
    })); b.p.neck = 0; b.cheer(); await wait(600);
  };
  // the ostrich runs two rounds, wings out, sand flying
  A.ostrich.special = async b => {
    const f = b.face, o = [b.x, b.z], D = 6.4, c = [o[0] - .8, o[1] - 3.0], rx = 1.5, rz = 3.0; b.face = null; b.fixed = true; let puff = 0; const y0 = b.yaw; play('swish1');
    await b.do('run', D, (q, s, B) => { const u = s / D, k = ease(0, .10, u) * (1 - ease(.90, 1, u)), a = PI * 4 * (u < .15 ? u * u / .3 : u > .85 ? .85 - (1 - u) ** 2 / .3 : u - .075) / .85, x = c[0] + rx * sin(a), z = c[1] + rz * cos(a); q.yaw += turn(q.yaw, atan2(rx * cos(a), -rz * sin(a))) * min(1, .10 + s * .6); q.x = x + (o[0] - c[0]) * (1 - ease(0, .12, u)); q.z = z; q.speed = 5.2 * k; for (const [n, g] of [['L', 1], ['R', -1]]) B['ear' + n].rotation.z = g * k * (.95 + .22 * sin(s * 13)); q.roll -= .10 * k; if (k > .5 && s > puff) { puff = s + .11; bits.burst('puff', 1, V(q.x, H(q.x, q.z) + .12, q.z), { col: ['#f3d6a0', '#e9bf82'], size: .30, v: .8, s: .5, g: -.6, life: .9 }); play('tick', { vol: .3, rate: .6 }); } });
    b.fixed = false; await b.go(o[0], o[1], 1.6); b.face = f; b.cheer(); await wait(500);
  };
  // the tortoise pulls in its head and legs, waits, and looks out again
  const tuck = b => follow(b, 'tuck', 5, (B, q) => { const P = n => B[n].userData.p; B.neck.position.z = P('neck').z - .40 * q; B.head.position.z = P('head').z - .10 * q; B.head.position.y = P('head').y - .03 * q; b.lift -= .24 * b.scale * q; for (const n of ['f1L', 'f1R', 'b1L', 'b1R']) { const p = P(n); B[n].scale.setScalar(1 - .38 * q); B[n].position.set(p.x * (1 - .28 * q), p.y + .06 * q, p.z * (1 - .20 * q)); } });
  for (const b of [A.tortoise.beast, ...A.tortoise.kids]) tuck(b);
  A.tortoise.special = async b => { const k = A.tortoise.kids[0]; await wait(300); play('pop0', { vol: .7 }); b.tuck = 1; await wait(500); k.tuck = 1; await wait(1700); b.tuck = .45; play('tick', { vol: .5 }); await wait(700); b.tuck = 1; await wait(900); b.tuck = 0; play('pop1', { vol: .6 }); await wait(500); k.tuck = 0; b.p.jaw = .5; bits.burst('star', 7, b.pos.clone().add(V(0, 1.1, 0)), { col: ['#ffe27a', '#ffffff'], size: .14, v: 1.2, s: .9, g: -1 }); await wait(600); b.p.jaw = 0; await wait(300); };

  // the hedgehog rolls up into a ball, rolls to and fro, and looks out again. The little one does the same
  const balls = [A.hedgehog.beast, A.hedgehog.kids[0]].map(b => { const g = new T.Group(), m = new T.Mesh(geo.hogball, mat); m.position.y = -.44; m.castShadow = m.receiveShadow = true; g.add(m); g.visible = false; scene.add(g); return { b, g }; });
  const curl = ({ b, g }, late, D) => b.do('curl', D + late, (q, s, B) => {
    s = max(0, s - late); const T1 = D - .9, a = ease(.25, .62, s) * (1 - ease(T1, T1 + .4, s)), pre = ease(0, .35, s) * (1 - ease(T1 + .3, D, s)), roll = s > 1.1 && s < T1 - .5 ? sin((s - 1.1) / (T1 - 1.6) * PI * 2) : 0, S = b.scale, R = .44 * S;
    B.neck.rotation.x += .55 * pre; B.head.rotation.x += .50 * pre; q.lift -= .05 * S * pre; q.show = min(q.show, 1 - a * .97); if (a > .5) q.show = 1 - a * .97; g.visible = a > .02; const dx = roll * .85 * S, y = b.yaw + PI / 2, x = b.x + sin(y) * dx, z = b.z + cos(y) * dx, shy = s > T1 - .45 ? sin(s * 26) * .05 * (1 - ease(T1, T1 + .3, s)) : 0;
    g.position.set(x, (w.H || H)(x, z) + R * a, z); g.rotation.set(0, b.yaw, 0); g.rotateZ(-dx / R + shy); g.scale.setScalar(max(.001, S * lerp(.55, 1.05, a) * min(1, a * 3)));
  }).then(() => { g.visible = false; });
  A.hedgehog.special = async b => { const k = A.hedgehog.kids[0]; k.stopGo?.(); k.held = true; b.fixed = k.fixed = true; play('swish2', { vol: .5 }); wait(420).then(() => play('pop0', { vol: .6 })); wait(1500).then(() => play('swish0', { vol: .4, rate: .7 })); await Promise.all([curl(balls[0], 0, 5.6), curl(balls[1], .45, 4.7)]); play('pop1', { vol: .6 }); b.fixed = k.fixed = k.held = false; b.cheer(); await wait(600); };
  // the chameleon changes its colour, slowly from one to the next, and catches a grasshopper with its long tongue
  const TINT = [[1, 1, 1], [2.5, .62, .42], [1.15, .62, 3.2], [2.6, 1.25, .30], [1, 1, 1]].map(c => new T.Color(...c)), tongue = new T.Group(), prey = new T.Mesh(geo.f_hopper, mat);
  { const m = new T.MeshStandardMaterial({ color: '#f08a96', roughness: .35 }), a = new T.Mesh(new T.CylinderGeometry(.020, .026, 1, 10).rotateX(PI / 2).translate(0, 0, .5), m), z = new T.Mesh(new T.SphereGeometry(.052, 14, 10), m); tongue.add(a, z); tongue.visible = false; tongue.userData = { a, z }; prey.scale.setScalar(.62); prey.castShadow = true; prey.visible = false; scene.add(prey); }
  A.chameleon.special = async b => {
    const k = A.chameleon.kids[0], l = b.b.jaw.userData.lip || [0, -.03, .4], at = V(), p = V(), o = V(); k.stopGo?.(); k.held = true; b.fixed = true; b.b.head.add(tongue); tongue.position.set(l[0], l[1], l[2] - .10); let n = 0;
    await b.do('colours', 6.4, (q, s) => { const u = min(3.999, s / 1.6), i = floor(u), e = ease(.05, .75, u - i); b.mat.color.copy(TINT[i]).lerp(TINT[i + 1], e); const v = min(3.999, max(0, s - .3) / 1.6), j = floor(v); k.mat.color.copy(TINT[j]).lerp(TINT[j + 1], ease(.05, .75, v - j)); if (i >= n && i < 4) { n = i + 1; play('star1', { vol: .4, rate: .8 + .12 * i }); } });
    b.mat.color.set(1, 1, 1); k.mat.color.set(1, 1, 1); const c = ctx.cam.position, to = atan2(c.x - b.x, c.z - b.z), off = atan2(sin(b.yaw - to), cos(b.yaw - to)), aim = to + off * .5, dx = sin(aim), dz = cos(aim), D = 1.75 * b.scale; // half towards the camera, so that it stays in the picture
    at.set(b.x + dx * D, 0, b.z + dz * D); const y0 = (w.H || H)(at.x, at.z); prey.rotation.y = b.yaw + 1.9; let got = 0;
    await b.do('hop', 1.3, (q, s) => { prey.visible = true; const u = min(1, s / .55); prey.position.set(at.x + dz * .9 * (1 - u), y0 + .02 + .75 * sin(u * PI) * (1 - .2 * u), at.z - dx * .9 * (1 - u)); if (s < .05) play('tick', { vol: .5, rate: 1.6 }); });
    b.p.nod = .10; b.p.jaw = .45; await wait(450); play('swish3', { vol: .6 });
    await b.do('tongue', .62, (q, s, B) => { b.b.head.updateWorldMatrix(true, false); o.copy(prey.position); if (!got) o.y += .16 * .62; const e = s < .16 ? s / .16 : 1 - ease(.24, .60, s), loc = b.b.head.worldToLocal(p.copy(got ? at : o)).sub(tongue.position); if (!got) at.copy(o); const len = loc.length() * e; tongue.visible = true; tongue.quaternion.setFromUnitVectors(o.set(0, 0, 1), loc.normalize()); tongue.userData.a.scale.set(1, 1, max(.001, len)); tongue.userData.z.position.z = len; if (s > .17 && !got) { got = 1; play('pop0', { vol: .7 }); } if (got) { tongue.userData.z.getWorldPosition(prey.position); prey.position.y -= .10; prey.scale.setScalar(.62 * lerp(.45, 1, e)); } });
    tongue.visible = prey.visible = false; prey.scale.setScalar(.62); b.b.head.remove(tongue); b.p.nod = 0; b.p.jaw = 0; for (let i = 0; i < 3; i++) { play('crunch', { vol: .45 }); b.p.jaw = .5; await wait(170); b.p.jaw = 0; await wait(210); }
    b.fixed = false; k.held = false; b.cheer(); await wait(600); return () => { tongue.visible = prey.visible = false; b.mat.color.set(1, 1, 1); k.mat.color.set(1, 1, 1); };
  };

  const necks = [A.camel, A.ostrich].flatMap(a => [a.beast, ...a.kids]), base = tent.scale.clone(), rs = roses.map(o => o.scale.x); let spark = 0, stepNo = STEPS;
  w.tick = (dt, t) => {
    const n = w.n, burn = max(ease(.25, .7, n), 1 - ease(5, 7, t - last.fire)), flick = .82 + .12 * sin(t * 11) + .10 * sin(t * 17.3 + 1), px = ctx.cam?.view?.fullHeight || innerHeight, dpr = min(devicePixelRatio || 1, 2);
    for (const f of soft) f(dt);
    { const a = ctx.focus?.(), c = ctx.cam?.position; if (a) for (const b of necks) if (b !== a.beast && !a.kids.includes(b) && !b.held) { const hx = b.x + sin(b.yaw) * 1.3 * b.scale - c.x, hz = b.z + cos(b.yaw) * 1.3 * b.scale - c.z, dx = a.beast.x - c.x, dz = a.beast.z - c.z, L = hypot(dx, dz) || 1, u = (hx * dx + hz * dz) / L; if (u > -.8 && u < L - a.size && abs(hx * dz - hz * dx) / L < .9 * b.scale + a.size * 1.5 * clamp(u / L + .15)) b.away = true; } } // a long neck in front of the animal we look at
    fire.visible = burn > .02; fire.userData.k.value = burn; warm.intensity = burn * lerp(4, 11, n) * flick; if (burn > .5 && (spark -= dt) < 0) { spark = .5; bits.burst('drop', 1, V(FIRE[0], fy + .9, FIRE[1]), { col: ['#ffb03a', '#ff7a2a'], size: .045, v: 1.3, s: .3, g: .1, life: 1.7, jit: .3 }); }
    lamp.intensity = max(n * 13, 9 * (1 - ease(3, 4.5, t - last.lamp))) * (.95 + .05 * sin(t * 3)); { const s = t - last.tent, k = s < 1.6 ? sin(s * 11) * .02 * (1 - s / 1.6) : .003 * sin(t * .9); tent.scale.set(base.x * (1 - k * .5), base.y * (1 + k), base.z); }
    { const s = t - last.wind, k = 1 + 1.4 * (s < 4 ? ease(0, .3, s) * (1 - ease(2, 4, s)) : 0), u = wind.userData.u; u.t.value += dt * k; u.k.value = k; u.n.value = n; u.px.value = px * dpr * .5; const a = t * .085, x = 5.5 + 7.5 * sin(a), z = -10.4 + 1.6 * sin(a * 2.3); windAt.set(x, (w.H || H)(x, z), z); wind.position.copy(windAt); wind.position.y -= .1; swirl.at.set(x, windAt.y + 2.1, z); }
    sky.uniforms.n.value = n; sky.uniforms.px.value = dpr * clamp(px / 700, .9, 1.6); for (const o of sky) o.visible = n > .02;
    { const s = t - last.well, d = .45 + (s < 3.4 ? 2.0 * ease(0, 1.4, s) * (1 - ease(1.8, 3.3, s)) : 0); hang(d); }
    { const s = t - last.steps, k = s < 5 ? Math.floor(clamp(s / 3.6) * STEPS) : STEPS; prints.count = k; if (k > stepNo && s < 5) { if (k % 3 === 0) play('tick', { vol: .35, rate: .7 }); const c = track.getPointAt(clamp((k - .5) / STEPS)); bits.burst('puff', 1, V(c.x, H(c.x, c.z) + .08, c.z), { col: ['#f3d6a0'], size: .16, v: .5, s: .3, g: -.8, life: .7 }); } stepNo = k; }
    roses.forEach((o, i) => { const s = t - last.bloom[i], k = s < 1.6 ? .16 * sin(s / 1.6 * PI) : 0; o.scale.setScalar(rs[i] * (1 + k)); }); w.dust.position.x = sin(t * .1) * 1.5; w.dust.material.opacity = .6 * (1 - n);
  };
  return Object.assign(w, { animals: A, H, view: { at: V(0, 1.7, -2.4), dist: 26, tall: 33, pitch: .25, up: .12, rise: 2.2, x: [-12, 13], z: [-7, 3] }, amb: 'amb_desert', morning: 'star1' });
}
