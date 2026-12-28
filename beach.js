// The beach: a bay with waves that roll up the sand and back, a rock pool, a sandcastle, a sailing boat at a jetty, coconut palms and a lighthouse.
// Seven families live here: sea lion, flamingo (a small flock, in the shallow water), pelican, crab, hermit crab, gull and sea otter (afloat, the pup on its belly), each on its place in SPOTS.
import * as T from 'three';
import { U, paint, ground, many, pond, seed, r, rr, clamp, lerp, ease, wait, play } from './core.js';
import { outdoors, stand, fetcher } from './land.js';
const { sin, cos, PI, min, max, abs, hypot, atan2, sqrt, exp, floor } = Math, V = (x, y, z) => new T.Vector3(x, y, z);

const BAY = [-1.5, -12.2, 15.4, 8.8], LEVEL = -.34, LIGHT = [11.6, -9.4], JETTY = [-8.4, -2.7, .10], CASTLE = [-7.7, 4.4], POOL = [9.0, 2.4], SHADE = [12.0, 8.0], BOAT = [-5.6, -9.2];
// the places of the animals: [x, z, how much room]. Two near the edge of the water and one in it, two on the sand in front
export const SPOTS = { sealion: [5.0, -2.2, 2.6], flamingo: [-3.4, -4.6, 2.4], pelican: [-11.9, -1.2, 2.2], crab: [-2.4, 3.6, 2.0], hermit: [4.0, 7.4, 2.0], gull: [-1.6, 8.8, 1.8], otter: [.9, -7.7, 1.6] };

// ---------- the shape of the land
const smax = (a, b, k) => { const h = clamp(.5 + .5 * (a - b) / k); return lerp(b, a, h) + k * h * (1 - h); };
// how far a spot is from the edge of the water: above 0 on land, below 0 in the water
export const shore = (x, z) => {
  const u = x - BAY[0], v = z - BAY[1], a = atan2(v / BAY[3], u / BAY[2]), k0 = hypot(u / BAY[2], v / BAY[3]), k1 = hypot(u / BAY[2] ** 2, v / BAY[3] ** 2);
  return smax((k1 < 1e-4 ? -BAY[3] : k0 * (k0 - 1) / k1) + ease(.3, .8, k0) * (.5 * sin(a * 3 + .6) + .28 * sin(a * 5 + 2)), 3.3 - hypot(x - LIGHT[0], z - LIGHT[1]), 1.4);
};
const HILLS = [[-19, -2, 5, 1.3], [19.5, -4, 5, 1.2], [-17.5, 10, 4.4, .9], [18.6, 10.4, 4, .8]];
const H = (x, z) => {
  const d = shore(x, z); if (d < 0) return LEVEL - 1.25 * (1 - exp(d * .145)); let y = LEVEL + .5 * (1 - exp(-d * .36)); const q = hypot(x * .8, z), f = ease(26, 70, q);
  y += ease(1.6, 5, d) * .07 * sin(x * .55 + 1.3) * cos(z * .48 + x * .1); for (const [a, b, w, h] of HILLS) y += h * exp(-(((x - a) ** 2 + (z - b) ** 2) / (w * w))) * ease(.5, 4, d); y += .75 * (1 - ease(1.4, 3.2, hypot(x - LIGHT[0], z - LIGHT[1])));
  return y + f * (z > 6 ? .4 : 4.5) * (.5 + .5 * sin(x * .06 + 1) * cos(z * .05));
};
const s1 = new T.Color('#f1d9a4'), s2 = new T.Color('#fbeac4'), s3 = new T.Color('#e3c489'), wet = new T.Color('#c29d68'), deep = new T.Color('#8fae93'), green = new T.Color('#9cc75c'), lush = new T.Color('#6fae48');
const paintGround = (x, z, c) => {
  const n = .5 + .5 * sin(x * .37 + 2 * sin(z * .23)) * cos(z * .31 + sin(x * .21)); c.copy(s1).lerp(n > .5 ? s2 : s3, abs(n - .5) * 1.1); const d = shore(x, z), q = hypot(x * .85, z);
  let g = z < -12 || abs(x) > 14 ? ease(2.4, 6, d + 1.2 * sin(x * .9 + z * .6)) : 0; g = max(g * .85, ease(18.5, 25, q)); if (d < 1.4) g = 0; c.lerp(n > .5 ? green : lush, g * .9); c.lerp(wet, (1 - ease(.5, 1.5, d + .18 * sin(x * 1.3) * cos(z))) * .85); return c.lerp(deep, 1 - ease(-4, -.6, d));
};

// ---------- the sea in the bay. Its edge lies on the sand like a cloth, so that the waves can run up and back
function bay() {
  const A = 200, RINGS = [2.3, 1.95, 1.65, 1.4, 1.15, .9, .65, .4, .15, -.1, -.4, -.8, -1.3, -2, -3, -4.2, -5.6], IN = [.75, .45, .2, 0], P = [], D = [], I = []; let rows = 0;
  const row = f => { for (let i = 0; i <= A; i++) { const [x, z, d] = f(i % A), y = max(LEVEL, H(x, z) + .03); P.push(x, y, z); D.push(-d); if (i && rows) { const k = rows * (A + 1) + i; I.push(k - A - 2, k, k - 1, k - A - 2, k - A - 1, k); } } rows++; }, ray = (i, q) => { const a = i / A * PI * 2; return [BAY[0] + sin(a) * q, BAY[1] + cos(a) * q]; };
  let last; for (const d of RINGS) { const Q = []; for (let i = 0; i < A; i++) { let a = 0, b = 26; for (let k = 0; k < 22; k++) { const m = (a + b) / 2; shore(...ray(i, m)) < d ? a = m : b = m; } Q.push(a); } last = Q; row(i => { const [x, z] = ray(i, Q[i]); return [x, z, d]; }); }
  for (const k of IN) row(i => { const [x, z] = ray(i, last[i] * k); return [x, z, lerp(-8, RINGS.at(-1), k)]; });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('dep', new T.Float32BufferAttribute(D, 1)); g.setIndex(I); return g;
}
const NOISE = `float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.55+n2(p*2.1+3.7)*.3+n2(p*4.3+9.)*.15;}`;
function waves(sun) {
  const u = { t: U.uWind, n: { value: 0 }, big: { value: 0 }, s: { value: sun.clone().normalize() }, ring: { value: new T.Vector4(0, 0, -99, 0) } };
  const m = new T.Mesh(bay(), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, vertexShader: 'attribute float dep;varying float d;varying vec3 w;void main(){d=dep;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `varying float d;varying vec3 w;uniform vec2 t;uniform float n,big;uniform vec3 s;uniform vec4 ring;${NOISE}
  void main(){float a=t.x,along=n2(w.xz*.17)*4.2,ph=a*.72+along;
  float run=.62+(.50+.55*big)*sin(ph)+.16*sin(a*1.5+w.x*.7+w.z*.4)+.12*(n2(w.xz*1.5)-.5)+.25*big,e=d+run; // e: how far inside the edge of the water
  float film=smoothstep(0.,.06,e),dry=smoothstep(-1.75,-.75,d)*(1.-film);
  vec3 V=normalize(cameraPosition-w);vec2 p=w.xz;
  float roll=sin(ph+d*1.75),sl=cos(ph+d*1.75)*smoothstep(.1,1.2,d)*(1.-smoothstep(3.,7.,d));
  vec2 g=vec2(n2(p*1.6+a*.45)-n2(p*1.6+vec2(.25,0.)+a*.45),n2(p.yx*1.8-a*.4)-n2(p.yx*1.8+vec2(.25,0.)-a*.4))*.62+vec2(n2(p*5.+a*1.1)-.5,n2(p.yx*5.-a)-.5)*.13;g.y+=sl*.16;
  float ra=a-ring.z,rd=distance(p,ring.xy);if(ra<3.){float q=rd-ra*2.4;g+=normalize(p-ring.xy+.001)*sin(q*6.)*exp(-q*q*1.3)*(1.-ra/3.)*.7;}
  vec3 N=normalize(vec3(g.x,1.,g.y));float fr=pow(1.-max(0.,dot(N,V)),3.);
  vec3 c=mix(vec3(.72,.95,.88),vec3(.30,.83,.84),smoothstep(-.3,1.6,d));c=mix(c,vec3(.09,.58,.76),smoothstep(1.4,5.,d));c=mix(c,vec3(.05,.45,.69),smoothstep(5.,8.,d));c+=(fb(p*.5+a*.05)-.5)*.10;c+=roll*.045*smoothstep(.2,1.4,d);
  c=mix(c,vec3(.74,.90,.98),clamp(fr*.75+.05,0.,.8));c+=vec3(1.,.96,.80)*pow(max(0.,dot(reflect(-V,N),s)),120.)*1.1*(1.-n);
  float lace=fb(p*2.7+vec2(a*.10,-a*.07)),thin=n2(p*9.+a*.2);
  float edge=film*(1.-smoothstep(.10,.34+.34*n2(p*2.2),e)),trail=smoothstep(.46,.60,lace)*(1.-smoothstep(.2,1.9,e))*film*.85;
  float crest=pow(.5+.5*roll,5.)*smoothstep(.2,.9,d)*(1.-smoothstep(3.0,6.2,d))*smoothstep(.30,.55,n2(p*vec2(.45,.6)+a*.05)+.25*big),br=crest*smoothstep(.30,.62,lace+.35*crest);
  float foam=clamp(max(max(edge*(.75+.25*thin),trail),br),0.,1.);
  vec3 lit=mix(c,vec3(1.,1.,.99),foam);
  vec3 dark=c*vec3(.17,.25,.46)+vec3(.01,.03,.08);vec3 mo=normalize(vec3(-s.x,.52,s.z));dark+=vec3(.75,.82,1.)*pow(max(0.,dot(reflect(-V,N),mo)),50.)*.9;
  dark=mix(dark,vec3(.45,.60,.80),foam*.62)+vec3(.02,.42,.62)*foam*(.35+.65*n2(p*3.+a*.6))*.55; // at night the foam shines a little blue, as it does on some real beaches
  lit=mix(lit,dark,n);float alpha=film*max(mix(.34,.93,smoothstep(-.5,2.2,d)),foam);
  vec3 sand=mix(vec3(.46,.33,.18),vec3(.09,.09,.15),n);float wa=dry*.36;lit=mix(sand,lit,film);gl_FragColor=vec4(lit,max(alpha,wa));}` }));
  m.renderOrder = 1; m.frustumCulled = false; m.userData.u = u; return m;
}

// ---------- leaves of the coconut palm: long, wide, hanging. The top of the trunk is at y = 6
function fronds(n, base, len, low = -.55, M = 19) {
  const P = [], N = [], C = [], I = [], c = new T.Color(), g1 = new T.Color('#2f7d35'), g2 = new T.Color('#a9d256'), old = new T.Color('#d0a850'), put = (p, m, k) => { P.push(p.x, p.y, p.z); N.push(m.x, m.y, m.z); C.push(k.r, k.g, k.b, .50); return P.length / 3 - 1; };
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + rr(-.14, .14), e = lerp(1.25, low, (i / (n - 1)) ** .8), L = len * rr(.9, 1.08) * (e > .9 ? .8 : 1), out = V(cos(a), 0, sin(a)), side = V(-sin(a), 0, cos(a)), droop = lerp(.60, .95, i / n), dry = i / n > .92 ? .7 : 0;
    const at = t => base.clone().addScaledVector(out, L * t * cos(e) * (1 - .14 * t) + .08).add(V(0, L * (t * sin(e) - droop * t * t * .72), 0)), nor = V();
    let q = at(0); for (let j = 1; j <= 7; j++) { const p = at(j / 7), w = .042 * (1 - j / 8), up = V(0, 1, 0); c.copy(g2).lerp(old, .35); const k = [put(q.clone().addScaledVector(side, -w), up, c), put(q.clone().addScaledVector(side, w), up, c), put(p.clone().addScaledVector(side, -w * .8), up, c), put(p.clone().addScaledVector(side, w * .8), up, c)]; I.push(k[0], k[2], k[1], k[1], k[2], k[3]); q = p; }
    for (let j = 1; j <= M; j++) for (const s of [1, -1]) {
      const t = (j + (s > 0 ? 0 : .5)) / (M + .6), p = at(t), f = at(min(1, t + .03)).sub(p).normalize(), l = L * .36 * sin(PI * clamp(t * .84 + .14)) ** .6, d = side.clone().multiplyScalar(s * .84).addScaledVector(f, .55).add(V(0, .06 - .55 * t, 0)).normalize(), tip = p.clone().addScaledVector(d, l).add(V(0, -.34 * l, 0)), mid = p.clone().addScaledVector(d, l * .45).add(V(0, .03 * l, 0)), w = f.clone().multiplyScalar(.074);
      nor.copy(p).sub(base).normalize().multiplyScalar(.45).add(V(0, .85, 0)).normalize(); c.copy(g1).lerp(g2, .12 + .5 * t + r() * .28).lerp(old, dry); const k = [put(p, nor, c), put(mid.clone().add(w), nor, c), put(mid.clone().sub(w), nor, c)]; c.lerp(g2, .45); k.push(put(tip, nor, c)); I.push(k[0], k[1], k[2], k[2], k[1], k[3]);
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 4)); g.setIndex(I); return g;
}

// ---------- cloth and rubber: shapes with stripes, each point carries its colour
function striped(g, col, rough = .8) { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, C = [], c = new T.Color(); for (let i = 0; i < p.count; i += 3) { const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3; c.set(col(x, y, z)); for (let k = 0; k < 3; k++) C.push(c.r, c.g, c.b, rough); } g.setAttribute('color', new T.Float32BufferAttribute(C, 4)); return g; }
const GAY = ['#ff5a4f', '#fff8ea', '#ffc936', '#fff8ea', '#2f9be0', '#fff8ea', '#4fc27a', '#fff8ea'];
function canopy() { // eight fields with a soft edge between the ribs
  const A = 64, B = 7, P = [], I = []; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = i / A * PI * 2, q = j / B, k = 1 - .055 * q * abs(sin(a * 4)); P.push(sin(a) * q * 2.05 * k, .92 * (1 - q ** 1.9) + .09 * q * q * abs(sin(a * 4)), cos(a) * q * 2.05 * k); if (i && j) { const n = j * (A + 1) + i; I.push(n - A - 2, n - 1, n, n - A - 2, n, n - A - 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return striped(g, (x, y, z) => GAY[floor((atan2(x, z) / (PI * 2) + 1) * 8) % 8]);
}
function sail(pts, belly, cols) { // three corners, a belly in the wind, broad stripes
  const [a, b, c] = pts.map(p => V(...p)), n = 10, P = [], I = [], id = (i, j) => i * (i + 1) / 2 + j; for (let i = 0; i <= n; i++) for (let j = 0; j <= i; j++) { const u = i / n, v = i ? j / i : 0, p = a.clone().lerp(b.clone().lerp(c, v), u); p.x += belly * sin(PI * u) * sin(PI * v); P.push(p.x, p.y, p.z); if (i < n) { I.push(id(i, j), id(i + 1, j), id(i + 1, j + 1)); if (j < i) I.push(id(i, j), id(i + 1, j + 1), id(i, j + 1)); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return striped(g, (x, y) => cols[floor(clamp((y - c.y) / (a.y - c.y), 0, .999) * cols.length)]);
}
// a beam of light: a long cone that fades towards its end and its edge
function beam() {
  const u = { k: { value: 0 } }, m = new T.Mesh(new T.CylinderGeometry(2.6, .34, 27, 56, 1, true).translate(0, 13.5, 0).rotateX(PI / 2), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying vec3 p,m,v;void main(){p=position;m=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec3 p,m,v;uniform float k;void main(){float f=pow(abs(dot(normalize(m),normalize(v))),2.6),z=clamp(p.z/27.,0.,1.);gl_FragColor=vec4(vec3(1.,.90,.62)*f*pow(1.-z,1.5)*.40*k,1.);}' }));
  m.frustumCulled = false; m.renderOrder = 4; m.userData.k = u.k; return m;
}

export async function build(ctx) {
  const { geo, bits } = ctx, sun = V(-.52, .60, .30), w = outdoors(ctx, { sky: ['#1f86e0', '#8fd2f7', '#e9f7fb'], dusk: ['#050b26', '#12214f', '#33406f'], sun, sunCol: '#fff0cf', hemi: ['#e6f6ff', '#e2cb98'], fog: ['#d4eef6', '#26325c', 52, 170], size: 19 }), { scene, things } = w;
  w.bright = [3.0, 1.2]; const mat = paint(), trunk = paint({}, .0018), leaf = paint({ side: T.DoubleSide }, .0018), blades = paint({ side: T.DoubleSide }, .12), cloth = paint({ side: T.DoubleSide }); seed(41);
  { const old = leaf.onBeforeCompile; leaf.onBeforeCompile = s => { old(s); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); }; leaf.customProgramCacheKey = () => 'palmleaf'; } // both sides of a leaf get the same light
  scene.add(ground(H, paintGround, 115, 220));
  const mesh = (g, m = mat) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; }, put = (n, x, z, a = 0, s = 1, dy = 0) => { const o = mesh(geo[n]); o.position.set(x, H(x, z) + dy, z); o.rotation.y = a; o.scale.setScalar(s); scene.add(o); return o; }, local = (o, x, y, z) => { o.updateMatrixWorld(true); return o.localToWorld(V(x, y, z)); };
  const free = (x, z, q = 0) => shore(x, z) > 2 + q && z < 12.6 && hypot(x - CASTLE[0], z - CASTLE[1]) > 2.8 + q && hypot(x - POOL[0], z - POOL[1]) > 3.2 + q && hypot(x - SHADE[0], z - SHADE[1]) > 3 + q && hypot(x - LIGHT[0], z - LIGHT[1]) > 3.4 + q && Object.values(SPOTS).every(([a, b, d]) => hypot(x - a, z - b) > d + q);

  // ---- the sea
  const water = waves(sun), wu = water.userData.u; scene.add(water); w.waters.push(water);

  // ---- lighthouse on its rocks, jetty, driftwood
  const tower = put('sLight', LIGHT[0], LIGHT[1], -.18, 1.06, -.12), lamp = new T.Group(); lamp.position.y = 7.92; for (const a of [0, PI]) { const b = beam(); b.rotation.y = a; b.rotation.order = 'YXZ'; b.rotation.x = -.015; lamp.add(b); } tower.add(lamp); w.hide.push({ o: tower, r: 1.8 });
  const jetty = put('sJetty', JETTY[0], JETTY[1], JETTY[2], 1, 0); jetty.position.y = LEVEL + .34; put('sDrift', 9.6, -2.2, .5, .95, -.05); put('sDrift', -14.6, 5.4, 1.2, 1.15, -.04);
  { const A = [], B = [], F = []; for (const [x, z, s] of [[14.4, -7.4, 1.2], [13.9, -11.6, 1.3], [9.2, -11.4, 1.15], [8.7, -7.7, .95], [10.8, -6.3, .7], [12.7, -6.5, 1.0], [-16.8, -8.4, 1.4], [-15.2, -4.4, .9], [15.4, -2.6, 1.0], [-12.8, -19.4, 1.5], [6.6, 1.2, .5], [11.9, 3.8, .75], [6.2, 11.2, .45]]) A.push({ x, z, y: H(x, z) - .08 * s, s, a: r() * 6 }); for (const [x, z, s] of [[11.4, -12.6, 1.05], [15.6, -9.8, .95], [-17.2, -12.6, 1.1], [3.2, -20.6, 1.1]]) B.push({ x, z, y: H(x, z) - .06, s, a: r() * 6 }); for (let i = 0; i < 12; i++) { const a = rr(-3.0, -.14), q = rr(34, 80), x = cos(a) * q * 1.1, z = sin(a) * q; F.push({ x, z, y: H(x, z) - .4, s: rr(1.6, 3.4), a: r() * 6 }); } scene.add(many(geo.sRock0, mat, A), many(geo.sRock1, mat, B), many(geo.sRockf, mat, F, false)); }

  // ---- coconut palms, near ones that answer a tap and light ones far away
  const L = [], Lf = []; for (const [x, z, s, a] of [[-15.6, 1.8, 1.05, .3], [-17.4, 4.2, .92, -.5], [-14.6, -1.8, .86, .9], [15.4, 1.0, 1.08, 2.6], [17.2, 4.4, .95, 3.5], [15.2, 11.2, .86, 2.2], [-13.2, 9.6, .92, .2], [-9.4, -19.8, 1.05, -.7], [-4.6, -21.4, 1.2, .4], [5.4, -20.4, 1.0, 2.7]]) L.push({ x, z, y: H(x, z) - .1, s, a });
  for (let i = 0; i < 22; i++) { const a = rr(-2.95, -.2), q = rr(23, 60), x = cos(a) * q * 1.12, z = sin(a) * q; Lf.push({ x, z, y: H(x, z) - .3, s: rr(.95, 1.45), a: r() * 6 }); }
  const TOP = V(1.35, 6.0, 0); scene.add(many(geo.sTrunk, trunk, L), many(fronds(22, TOP, 3.3), leaf, L), many(geo.sTrunkf, trunk, Lf, false), many(fronds(13, TOP, 3.3, -.45, 12), leaf, Lf, false));

  // ---- beach grass, creeping flowers, shells and sea stars on the sand
  { const G = [[], []], W = [], S = [[], []], E = [[], []]; for (let i = 0; i < 420; i++) { const x = rr(-23, 23), z = rr(-24, 12.4), d = shore(x, z), hill = max(...HILLS.map(([a, b, q]) => exp(-(((x - a) ** 2 + (z - b) ** 2) / (q * q))))); if (d < 2.6 || !free(x, z, .2) || !(z < -19 || abs(x) > 13 && hill > .22)) continue; G[i % 2].push({ x, z, y: H(x, z) - .04, s: rr(.6, 1.05), a: r() * 6, c: new T.Color().setHSL(.2, .25, rr(.8, 1)) }); }
    for (const [x, z, s] of [[-12.9, 7.4, .95], [14.6, 5.4, 1.0], [-15.8, 7.6, 1.1], [13.9, -.6, .9], [-11.6, 11.2, .9], [17.0, 1.2, 1.1], [-1.6, 11.8, .7]]) W.push({ x, z, y: H(x, z) - .01, s, a: r() * 6 });
    for (let i = 0; i < 90; i++) { const x = rr(-13, 13), z = rr(-3, 12.2), d = shore(x, z); if (d < 1.5 || !free(x, z, -1.2)) continue; if (Object.values(SPOTS).some(([a, b]) => hypot(x - a, z - b) < 1.3)) continue; if (S[0].length + S[1].length < 26) S[i % 2].push({ x, z, y: H(x, z) + .005, s: rr(.22, .42), a: r() * 6, c: ['#ffffff', '#ffe9d6', '#ffd9e6', '#fff3c9'][i % 4] }); else if (E[0].length + E[1].length < 3) E[i % 2].push({ x, z, y: H(x, z) + .01, s: rr(.5, .7), a: r() * 6 }); }
    scene.add(many(geo.sGrass0, blades, G[0], false), many(geo.sGrass1, blades, G[1], false), many(geo.sVine, mat, W, false), many(geo.sShell0, mat, S[0], false), many(geo.sShell1, mat, S[1], false), many(geo.sStar0, mat, E[0], false), many(geo.sStar1, mat, E[1], false)); }
  const SH = [['sShell1', 1.2, 9.0, .5, 1.05], ['sShell0', -4.6, 8.4, -.4, 1.0], ['sShell1', 7.0, 5.4, 2.6, .8]].map(([n, x, z, a, s]) => put(n, x, z, a, s, .0)), stars = [['sStar0', -.6, 7.2, .4, 1.0], ['sStar1', 1.6, 1.0, 1.4, .95]].map(([n, x, z, a, s]) => put(n, x, z, a, s, .02));

  // ---- the rock pool: clear water, anemones that shut when somebody comes, two sea stars
  const pool = put('sPool', POOL[0], POOL[1], .1, 1.08, -.04), clear = pond(1.9, { sky: '#d6f6f2', deep: '#3fb3ad', sun }); clear.material.fragmentShader = clear.material.fragmentShader.replace('.93*smoothstep(1.,.93,e)', '.46*smoothstep(1.,.96,e)'); clear.position.set(POOL[0], H(POOL[0], POOL[1]) + .33, POOL[1]); scene.add(clear); w.waters.push(clear); w.hide.push({ o: pool, r: 1.6 });
  const anem = [[-.55, .55, .85, 0], [.35, .80, .74, 1], [.05, -.15, 1.0, 0], [.95, .10, .8, 1], [-.95, -.15, .7, 1]].map(([x, z, s, k]) => { const o = mesh(geo['sAnem' + k]); o.position.set(x, .06, z); o.scale.setScalar(s); o.userData.s = s; pool.add(o); return o; }), poolStars = [['sStar0', -1.55, .56, 1.0, .75, .5], ['sStar1', 1.45, .50, 1.25, .7, -.5]].map(([n, x, y, z, s, a]) => { const o = mesh(geo[n]); o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.set(.45, a, -x * .16); pool.add(o); return o; });

  // ---- sandcastle, bucket, spade, flag
  const castle = put('sCastle', CASTLE[0], CASTLE[1], .22, 1.12, -.04), pail = put('sPail', CASTLE[0] + 2.75, CASTLE[1] + 1.15, .6, 1.05), spade = put('sSpade', CASTLE[0] - 2.3, CASTLE[1] + 1.5, .7, 1.1, .02), little = put('sTower', CASTLE[0] + 2.75, CASTLE[1] + 1.15, .3, 1.15, 0); spade.rotation.z = .16; little.visible = false; const pail0 = pail.position.clone();
  const pole = mesh(striped(new T.CylinderGeometry(.018, .022, .95, 8).translate(0, .475, 0), () => '#fff6e2')), flag = mesh(striped(new T.PlaneGeometry(.62, .39, 10, 3).translate(.31, 0, 0), (x, y) => abs(y) > .06 ? '#22b3b8' : '#ffc936'), cloth); pole.position.set(0, 1.86, -.12); flag.position.y = .74; pole.add(flag); castle.add(pole); const flagAt = flag.geometry.attributes.position, flag0 = flagAt.array.slice(); w.hide.push({ o: castle, r: 1.4 });

  // ---- umbrella, towel, ball
  const shade = new T.Group(), top = mesh(canopy(), cloth), stick = mesh(striped(new T.CylinderGeometry(.045, .045, 3.5, 10).translate(0, 1.55, 0), () => '#fff6e2')), knob = mesh(striped(new T.SphereGeometry(.09, 12, 8), () => '#ffc936')); top.position.y = 2.35; knob.position.y = 3.36; shade.add(stick, top, knob); shade.position.set(SHADE[0], H(...SHADE), SHADE[1]); shade.rotation.set(.10, .4, .16); scene.add(shade); w.hide.push({ o: shade, r: 1.8 });
  { const g = new T.PlaneGeometry(1.35, 2.7, 18, 27).rotateX(-PI / 2), o = mesh(striped(g, (x, y, z) => abs(z) > 1.24 ? '#fff8ea' : floor((x + 2) / .225) % 2 ? '#35b6c4' : '#fff8ea')); o.position.set(SHADE[0] - 1.0, 0, SHADE[1] + .7); o.rotation.y = -.5; o.updateMatrixWorld(true); const p = o.geometry.attributes.position, q = V(); for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); p.setY(i, H(q.x, q.z) + .035 + .012 * sin(q.x * 7) * sin(q.z * 5)); } o.geometry.computeVertexNormals(); scene.add(o); }
  const BR = .46, ball = mesh(striped(new T.SphereGeometry(BR, 48, 24), (x, y, z) => abs(y) > BR * .965 ? '#fff8ea' : ['#ff5a4f', '#fff8ea', '#2f9be0', '#ffc936', '#fff8ea', '#4fc27a'][floor((atan2(x, z) / (PI * 2) + 1) * 6) % 6], .28)), ball0 = V(8.2, 0, 9.4); ball.position.set(ball0.x, H(ball0.x, ball0.z) + BR, ball0.z); ball.rotation.set(.5, .3, .4); scene.add(ball);

  // ---- the boat with its sails
  const boat = new T.Group(), hull = mesh(geo.sBoat), sails = [mesh(sail([[0, 3.62, .56], [0, .94, .54], [0, .90, -1.42]], .30, ['#fffaf0', '#fffaf0', '#ff5a4f', '#fffaf0', '#fffaf0']), cloth), mesh(sail([[0, 3.35, .72], [0, .86, .74], [0, .80, 1.78]], .20, ['#ffc936', '#ffc936']), cloth)]; boat.add(hull, ...sails); boat.scale.setScalar(1.12); scene.add(boat);
  const HOME = { x: BOAT[0], z: BOAT[1], a: 1.95 }, TRIP = new T.CatmullRomCurve3([[BOAT[0], BOAT[1]], [-1.2, -10.4], [3.6, -9.6], [6.0, -12.2], [2.6, -15.6], [-4.4, -16.2], [-9.2, -13.6], [-8.6, -10.4]].map(([x, z]) => V(x, 0, z)), true); let sailing = -99;

  // ---- lights for the night, birds, butterflies
  const glowJ = new T.PointLight('#ffc070', 0, 9, 1.3), glowL = new T.PointLight('#ffe0a0', 0, 16, 1.2); glowJ.position.copy(local(jetty, .8, 1.9, -5.3)); glowL.position.copy(local(tower, 0, 8.3, 1.4)); scene.add(glowJ, glowL); w.birds(6, '#f4f8fb'); w.flutter(3, ['#ffffff', '#ffb52e', '#ff8fc0'], (i, t) => { const [x, z] = [[-12.9, 7.4], [14.6, 5.4], [-11.6, 11.2]][i]; return V(x + sin(t * .5 + i * 2) * 1.0, .8 + H(x, z) + .3 * sin(t * 1.3 + i), z + cos(t * .43 + i) * .8); });

  // ---- things to tap
  const T_ = (id, at, q, act, obj) => { const t = { id, at, r: q, act }; if (obj) t.obj = obj; things.push(t); return t; }, now = () => U.uWind.value.x, last = { wave: -99, pool: -99, flag: -99, pail: -99, lamp: -99, shade: -99, ball: -99, shell: SH.map(() => -99), star: [...stars, ...poolStars].map(() => -99) }, foam = ['#ffffff', '#d9f7f4', '#aee6ea'], grains = ['#f7e2b4', '#e2bf80', '#fff1d0'];
  for (const [x, z] of [[-.2, -6.4], [6.4, -7.0], [2.2, -11.4], [-11.4, -9.6]]) T_('waves', V(x, LEVEL, z), 2.2, () => { last.wave = now(); wu.ring.value.set(x, z, now(), 0); play('wave', { vol: .8 }).then(v => v || play('drop')); for (let i = 0; i < 3; i++) wait(i * 260).then(() => bits.burst('drop', 9, V(x + rr(-1.6, 1.6), LEVEL + .05, z + rr(-.4, .9)), { col: foam, size: .12, v: 2.6, s: .9, g: -8, life: 1.1 })); });
  T_('rockPool', V(POOL[0], .35, POOL[1] + .1), 1.5, () => { if (now() - last.pool < 4) return; last.pool = now(); clear.material.uniforms.ring.value.set(POOL[0], POOL[1], now(), 0); play('drop'); wait(300).then(() => play('drop', { vol: .6 })); bits.burst('drop', 10, V(POOL[0], clear.position.y + .05, POOL[1]), { col: foam, size: .09, v: 2.2, s: .7, g: -8, life: 1 }); });
  [...stars, ...poolStars].forEach((o, i) => { const c = local(o, 0, .1, 0); T_('seaStar', c, .62, () => { last.star[i] = now(); play('star1', { vol: .5 }); bits.burst('star', 7, c.clone().add(V(0, .2, 0)), { col: ['#ffb35a', '#ffffff', '#ff8f6a'], size: .14, v: 1.3, s: .9, g: -1 }); }); });
  SH.forEach((o, i) => { const c = local(o, .1, .25, 0); T_('seashell', c, .8, () => { last.shell[i] = now(); play('wave', { vol: .5 }).then(v => v || play('swish0')); bits.burst('bubble', 6, c.clone().add(V(0, .25, 0)), { size: .12, v: .8, s: .4, g: .3, life: 1.8, gap: .12 }); }); });
  T_('sandcastle', local(castle, 0, 1.0, 0), 1.7, () => { last.flag = now(); play('swish2', { vol: .6 }); bits.burst('drop', 14, local(castle, 0, 1.5, .5), { col: grains, size: .07, v: 1.0, s: .9, g: -6, life: 1.1, jit: .8 }); }); T_('sandcastle', pail0.clone().add(V(0, .4, 0)), .8, () => { if (now() - last.pail < 6.5) return; last.pail = now(); play('tick'); wait(1500).then(() => { play('pop1'); bits.burst('drop', 12, pail0.clone().add(V(0, .3, 0)), { col: grains, size: .07, v: 1.2, s: .9, g: -6, life: 1 }); }); });
  T_('sailboat', V(0, 1.5, 0), 1.9, () => { if (now() - sailing < TRIPS) return; sailing = now(); play('swish3'); wait(700).then(() => play('swish1', { vol: .6 })); }, boat);
  for (const y of [1.6, 4.6, 8.0]) T_('lighthouse', local(tower, 0, y, 0), y > 7 ? 1.3 : 1.9, () => { last.lamp = now(); play('star1', { vol: .7 }); bits.burst('star', 10, local(tower, 0, 8.0, .9), { col: ['#ffe27a', '#ffffff'], size: .2, v: 1.2, s: 1.6, g: -.4 }); });
  for (const p of L) { const c = V(p.x + TOP.x * cos(p.a) * p.s, p.y + 5.5 * p.s, p.z - TOP.x * sin(p.a) * p.s); T_('coconutPalm', c, 2.0, () => { play('swish1'); drop(c, p.a); }); }
  T_('umbrella', local(shade, 0, 2.6, 0), 1.6, () => { if (now() - last.shade < 4) return; last.shade = now(); play('swish2'); wait(2100).then(() => play('pop2')); });
  T_('beachBall', V(0, 0, 0), .8, () => { if (now() - last.ball < 5.4) return; last.ball = now(); play('boing1', { vol: .7 }); }, ball);

  // ---- animals
  const mk = stand(ctx, w, H), A = {}, at = k => ({ x: SPOTS[k][0], z: SPOTS[k][1] }), far = (x, z, a, b, q) => hypot(x - a, z - b) > q;
  // where they may go: not into the deep water, the castle, the pool, the umbrella and the lighthouse
  const open = (x, z, q) => z < 12.4 && far(x, z, CASTLE[0], CASTLE[1], 2.3 + q) && far(x, z, CASTLE[0] + 2.75, CASTLE[1] + 1.15, .5 + q) && far(x, z, POOL[0], POOL[1], 2.2 + q) && far(x, z, SHADE[0], SHADE[1], 2.2 + q) && far(x, z, LIGHT[0], LIGHT[1], 3.4 + q) && far(x, z, ball0.x, ball0.z, .8 + q) && far(x, z, 6.6, 1.2, .5 + q) && far(x, z, 9.6, -2.2, 1.3 + q) && far(x, z, 5.5, 5.5, .6 + q) && far(x, z, 3.6, 5.2, .6 + q) && !(abs(x - JETTY[0]) < 1.4 + q && z < JETTY[1] + 1 + q);
  const roam = (b, lo, hi = 99, q = .3) => { b.free = (x, z) => { const d = shore(x, z); return d > lo && d < hi && open(x, z, q); }; };
  A.sealion = await mk('sealion', { ...at('sealion'), yaw: -.45, size: 1.04, home: 1.1, baby: 'slpup', bs: .56, bh: 1.12, ka: 2.0 });
  A.flamingo = await mk('flamingo', { ...at('flamingo'), yaw: .6, size: .98, home: 1.1, baby: 'fchick', bs: .56, ka: -.5 });
  A.pelican = await mk('pelican', { ...at('pelican'), yaw: .7, size: .98, home: 1.2, baby: 'pechick', bs: .58, bh: 1.08 });
  A.redcrab = await mk('redcrab', { ...at('crab'), yaw: .3, size: .74, home: 1.5, baby: 'ycrab', bs: .40, bh: 1.10, ka: -1.6 });
  A.hermit = await mk('hermit', { ...at('hermit'), yaw: -.4, size: .74, home: 1.1, baby: 'yhermit', bs: .42, bh: 1.10 });
  A.gull = await mk('gull', { ...at('gull'), yaw: .5, size: .74, home: 1.2, baby: 'gullchick', bs: .46, ka: -1.6 });
  A.otter = await mk('otter', { ...at('otter'), yaw: .45, size: 1.02, home: .7, baby: 'otterpup', bs: .44, bh: 1.12 });
  { const O = A.otter.beast, k = A.otter.kids[0]; O.H = k.H = () => LEVEL + .03; O.free = (x, z) => shore(x, z) < -2.4; k.ride = { m: O, at: V(.02, .25, .46), turn: new T.Quaternion().setFromEuler(new T.Euler(.04, .28, .05)) }; k.home = 0; k.fixed = k.still = true; k.mama = null; k.k = { ...k.k, sp: 1 }; // the pup lies on its mother's belly
    A.otter.kidCome = async q => { await O.go(O.x + .6, O.z + .5, 1.4); O.face = ctx.camYaw() + .5 * ctx.sideOf(O); await q.do('bounce', 1.1, (b, s) => { b.lift += abs(sin(s * 8.6)) * .07; }); }; }
  for (const [dx, dz, s, y] of [[-2.5, -1.3, .92, .9], [1.7, -2.0, .95, -.5]]) { const p = await mk('flamingo', { x: SPOTS.flamingo[0] + dx, z: SPOTS.flamingo[1] + dz, yaw: y, size: s, home: .7 }); w.extras.push(p.beast); }
  for (const b of [A.flamingo.beast, ...w.extras]) roam(b, -4.0, -.5); for (const b of A.flamingo.kids) roam(b, -1.15, 1.6); for (const b of [A.sealion.beast, ...A.sealion.kids]) roam(b, .25, 4.4); for (const k of ['pelican', 'redcrab', 'hermit']) for (const b of [A[k].beast, ...A[k].kids]) roam(b, .9, 99, .1);
  for (const k of A.flamingo.kids) k.H = (x, z) => max(H(x, z), LEVEL - .20); // the chick floats where it cannot stand: flamingo chicks swim well
  // a hermit crab carries its house: a shell of its own, so that it can move to another one. An empty one lies behind it on the sand
  const home = (n, b, k) => { const o = mesh(geo[n]); o.frustumCulled = false; o.userData.k = k; if (b) { b.b.house.add(o); b.shell = o; } return o; }, LOTS = [[5.5, 5.5], [3.6, 5.2]], LA = .55; home('sHome0', A.hermit.beast, 1); home('sHome1', A.hermit.kids[0], 1);
  const lay = (o, i) => { const s = A.hermit.size, k = o.userData.k, [x, z] = LOTS[i]; scene.add(o); o.position.set(x, H(x, z) + .40 * s * k, z); o.rotation.set(0, LA, 0); o.scale.setScalar(s * k); }; let spare = home('sHome1', null, 1.24), lot = 0, settle = 99; lay(spare, 0);

  // ---------- food
  const food = fetcher(ctx, w), eat = (k, n, s, crumbs, munch, wide) => Object.assign(A[k], { food: food(n, s), crumbs, munch, wide });
  eat('sealion', 'f_fish', .95, ['#bfe4ff', '#7fb0de'], .8, 1.45); eat('flamingo', 'f_shrimp', .80, ['#ff9a7a', '#ffc4a8'], 1.2, 1.12); eat('pelican', 'f_fish', .85, ['#bfe4ff', '#7fb0de'], .8, 1.0); eat('redcrab', 'f_seagrass', .62, ['#8fe07a', '#1f8f56'], 1.3, 1.3); eat('gull', 'f_fish', .62, ['#bfe4ff', '#7fb0de'], .9, 1.75); eat('otter', 'f_clam', .62, ['#fff3e0', '#e8b8a0'], 1.0, 1.04); eat('hermit', 'f_papaya', .70, ['#ff9a4a', '#ffd27a'], 1.3, 1.5);
  // there is no free recording of these three, and the game says so: they stay quiet and one hears the sea
  for (const k of ['pelican', 'redcrab', 'hermit']) Object.assign(A[k], { cry: false, loud: 0, onCry: b => { play('wave', { vol: .8 }); if (k !== 'pelican') { b.snap = 1; wait(2600).then(() => { b.snap = 0; }); } } });
  // small crabs hatch in the sea and are not raised by their mother, so nobody says that they run to her
  for (const k of ['redcrab', 'hermit']) A[k].love = 'beach_two';

  // ---------- what makes each one special
  const soft = [], follow = (b, k, v, fn) => { b[k] = 0; let q = 0; soft.push(dt => { q += (b[k] - q) * (1 - exp(-dt * v)); }); const old = b.pose; b.pose = (B, t) => { old?.(B, t); if (q > .003) fn(B, q, t); }; };
  const splash = (x, z, n = 14, v = 3) => { wu.ring.value.set(x, z, now(), 0); bits.burst('drop', n, V(x, LEVEL + .08, z), { col: foam, size: .13, v, s: 1.1, g: -8, life: 1 }); };
  // the sea lion swims a round in the bay and jumps out of the water three times
  const SWIM = new T.CatmullRomCurve3([[4.7, -3.5], [5.8, -5.4], [5.9, -7.4], [4.0, -8.9], [1.5, -8.7], [.4, -7.2], [1.4, -5.6], [3.4, -4.9], [4.6, -3.6]].map(([x, z]) => V(x, 0, z))), LEAP = [[.22, .36], [.44, .58], [.66, .80]];
  follow(A.sealion.beast, 'float', 5, (B, q, t) => { const b = A.sealion.beast; b.pitch += .80 * q; B.neck.rotation.x -= .34 * q; B.head.rotation.x -= .22 * q; for (const [n, g] of [['L', 1], ['R', -1]]) { B['f1' + n].rotation.x += .75 * q; B['f1' + n].rotation.z += g * q * (.30 + .30 * sin(t * 6)); } B.tail.rotation.x += q * .18 * sin(t * 6); });
  A.sealion.special = async b => {
    const f = b.face, o = [b.x, b.z], a = A.sealion, D = 8.2, p = V(), g = V(); let wet = 0; b.face = null; await b.go(4.7, -3.5, 3.2); b.fixed = true; b.float = 1; play('swish3', { vol: .5 });
    await b.do('swim', D, (q, s) => {
      const u = s / D, e = .5 * u + .5 * ease(0, 1, u); SWIM.getPointAt(min(1, e), p); SWIM.getTangentAt(min(1, e), g); q.x = p.x; q.z = p.z; { const d = atan2(g.x, g.z) - q.yaw; q.yaw += atan2(sin(d), cos(d)) * min(1, .10 + s * .3); }
      let up = 0, tilt = 0, out = 0; for (const [i, j] of LEAP) if (u > i && u < j) { const k = (u - i) / (j - i); up = 1.55 * sin(k * PI); tilt = -.95 * cos(k * PI); out = up > .62 ? 1 : 0; }
      const deep = ease(.02, .12, u) * (1 - ease(.90, .985, u)), y = lerp(H(q.x, q.z), LEVEL - .70 + up, deep); q.lift = y - H(q.x, q.z); q.pitch += tilt * deep; if (u > .90) q.float = 0; if (out !== wet) { wet = out; play('splash', { vol: out ? .5 : .8, rate: out ? 1.2 : 1 }); splash(q.x, q.z, out ? 10 : 18, out ? 2.4 : 3.4); }
      a.lift = lerp(0, LEVEL - H(q.x, q.z) + .1, deep);
    });
    b.float = 0; a.lift = 0; b.fixed = false; bits.burst('drop', 12, b.pos.clone().add(V(0, .9, 0)), { col: foam, size: .08, v: 1.6, s: 1.1, g: -6, life: .9 }); await b.go(o[0], o[1], 2.6); b.face = f; b.cheer(); await wait(500);
  };
  // the flamingo pulls one leg up and sleeps. The other two do the same. The chick tries it and wobbles
  const flock = [A.flamingo.beast, ...w.extras, ...A.flamingo.kids];
  for (const b of flock) follow(b, 'perch', 3.4, (B, q, t) => { const k = b.o.baby ? 1 : 0; B.b1R.rotation.x += (k ? .15 : .30) * q; B.b2R.rotation.x -= (k ? 1.7 : 2.35) * q; b.roll += q * (.045 + k * .10 * sin(t * 7)); });
  A.flamingo.special = async b => {
    const k = A.flamingo.kids[0], up = (p, v) => { p.perch = v; const at = p.pos.clone().setY(LEVEL + .05); if (shore(p.x, p.z) < 0) bits.burst('drop', 6, at, { col: foam, size: .07, v: 1.5, s: .5, g: -7, life: .7 }); }; for (const p of flock) { p.stopGo?.(); p.held = true; p.mode = 'stand'; }
    await wait(300); play('drop', { vol: .6 }); up(b, 1); await wait(500); up(w.extras[0], 1); await wait(350); up(w.extras[1], 1); await wait(500); b.gz.sleep = 1; up(k, 1); await wait(1500); k.perch = 0; play('boing1', { vol: .35, rate: 1.3 }); await wait(500); up(k, 1); await wait(1000); b.gz.sleep = 0; k.perch = 0; await wait(700); for (const p of flock) { up(p, 0); p.held = p === b; } k.cheer(); await wait(700);
  };
  // the pelican scoops up water with its pouch, lets it run out and swallows the fish
  const fish = mesh(geo.f_fish); fish.visible = false; fish.scale.setScalar(.42); A.pelican.beast.b.head.add(fish);
  follow(A.pelican.beast, 'dip', 4, (B, q) => { A.pelican.beast.pitch += .30 * q; B.neck.rotation.x += .85 * q; B.x1.rotation.x += .45 * q; B.head.rotation.x -= .10 * q; }); follow(A.pelican.beast, 'toss', 4, (B, q) => { B.neck.rotation.x -= .22 * q; B.head.rotation.x -= .95 * q; });
  follow(A.pelican.beast, 'full', 5, (B, q, t) => { B.jaw.scale.set(1 + .75 * q, 1 + .55 * q, 1 + .04 * q); });
  { const b = A.pelican.beast, old = b.pose; b.pose = (B, t) => { B.jaw.scale.setScalar(1); old(B, t); }; }
  A.pelican.special = async b => {
    const f = b.face, o = [b.x, b.z], j = b.b.jaw.userData.lip || [0, 0, 0], m = V(), k = A.pelican.kids[0]; b.face = null; k.stopGo?.(); k.held = true; k.face = null; k.go(-13.3, -4.7, 2.6).then(() => { k.face = 1.2; }); await b.go(-11.5, -5.9, 3.4); b.face = 1.85; await wait(650); b.p.jaw = 1; await wait(250); b.dip = 1; await wait(520); b.mouth(m); play('splash', { vol: .8 }); splash(m.x, m.z, 16, 2.6); b.full = 1; await wait(650);
    b.p.jaw = .35; fish.position.set(j[0], j[1] - .02, j[2] - .10); fish.rotation.set(0, PI, 0); fish.visible = true; b.dip = 0; await wait(350);
    for (let i = 0; i < 6; i++) { b.mouth(m); m.y -= .12; bits.burst('drop', 4, m, { col: foam, size: .08, v: .2, s: .25, g: -7, life: .8, jit: .3 }); if (i % 2 === 0) play('drop', { vol: .5, rate: .9 + i * .05 }); if (i === 2) b.full = .45; await wait(170); }
    b.toss = 1; b.p.jaw = .7; await wait(420); fish.visible = false; b.p.jaw = 0; b.full = 0; play('pop0', { vol: .6 }); await wait(500); b.toss = 0; b.face = k.face = null; k.held = false; await b.go(o[0], o[1], 3.2); b.face = f; b.cheer(); await wait(300);
  };
  // the crab runs to one side and to the other. The small one does the same
  A.redcrab.special = async b => {
    const f = b.face, o = [b.x, b.z], k = A.redcrab.kids[0], c = [k.x, k.z], y = ctx.walking?.() ? ctx.camYaw() : 0, ux = cos(y), uz = -sin(y) /* across the picture, so that one sees their faces */, dash = async (s, sp) => { play('tick', { vol: .5, rate: 1.5 }); await Promise.all([b.go(o[0] + ux * s, o[1] + uz * s, sp), wait(180).then(() => k.go(c[0] + ux * s, c[1] + uz * s, sp * .95))]); for (const q of [b, k]) q.snap = 1; play('snap', { vol: .5, rate: 1.2 }); await wait(260); play('snap', { vol: .5, rate: 1.35 }); await wait(420); for (const q of [b, k]) q.snap = 0; };
    k.stopGo?.(); k.held = true; b.face = k.face = y; await wait(700); b.face = k.face = null; await dash(-1.4, 2.6); await dash(1.9, 2.8); await dash(0, 2.6); k.held = false; b.face = f; await wait(300);
  };
  // the hermit crab leaves its shell, runs over to the larger one and slips in backwards
  A.hermit.special = async b => {
    const f = b.face, o = [b.x, b.z], at = LOTS[lot], to = LOTS[1 - lot], s = A.hermit.size, fw = [sin(LA), cos(LA)]; settle = 0; { const k = A.hermit.kids[0]; k.stopGo?.(); k.go(o[0] - 2.1, o[1] - .3, 5); } b.shell.userData.k = 1; spare.userData.k = 1.24; b.face = null; await b.go(to[0] + fw[0] * .5, to[1] + fw[1] * .5, 5); b.face = LA; await wait(700); b.fixed = true;
    const old = b.shell, P0 = V(b.x, 0, b.z); await b.do('back', .5, (q, t) => { const u = ease(0, .5, t); q.x = lerp(P0.x, to[0], u); q.z = lerp(P0.z, to[1], u); q.yaw = LA; }); b.x = to[0]; b.z = to[1]; b.yaw = LA; b.b.house.remove(old); lay(old, 1 - lot); play('pop1', { vol: .6 });
    await b.do('bare', 2.3, (q, t) => { const a = ease(0, .5, t), m = ease(.5, 1.6, t), e = ease(1.7, 2.25, t), out = 1.0 * (a - e); q.x = lerp(to[0], at[0], m) + fw[0] * out; q.z = lerp(to[1], at[1], m) + fw[1] * out; q.speed = .5 * sin(PI * t / 2.3); q.lift += .05 * abs(sin(t * 12)) * s; q.yaw = LA; });
    const nw = spare; spare = old; scene.remove(nw); nw.position.set(0, 0, 0); nw.rotation.set(0, 0, 0); nw.scale.setScalar(1.24); b.b.house.add(nw); b.shell = nw; lot = 1 - lot; play('pop2', { vol: .7 }); bits.burst('star', 9, V(at[0], H(...at) + 1.1, at[1]), { col: ['#ffe27a', '#ffffff'], size: .14, v: 1.3, s: 1, g: -1 }); b.snap = 1; await wait(800); b.snap = 0; b.fixed = false; b.face = null; await b.go(o[0], o[1], 5); b.face = f; settle = .001; await wait(200);
  };

  // the gull opens its wings, flies a wide round over the water and glides back. In the air it has wide wings of their own, and the folded ones are gone
  const gwing = [1, -1].map(q => { const m = new T.Mesh(geo.gullwing, paint({ side: T.DoubleSide })); m.castShadow = true; m.scale.set(q, 1, 1); m.visible = false; return m; });
  A.gull.special = async b => {
    const o = [b.x, b.z], D = 8.6, B0 = b.b.body, f = b.face, h0 = b.H, y0 = H(o[0], o[1]), q0 = V(), q1 = V(); let hy = y0; gwing.forEach((m, i) => { m.position.set(i ? -.20 : .20, .20, .02); B0.add(m); });
    const C = new T.CatmullRomCurve3([V(o[0], 0, o[1]), V(o[0] + 1.6, 1.2, o[1] - 2.2), V(3.6, 2.3, .6), V(2.6, 2.7, -4.6), V(-2.4, 2.5, -5.2), V(-5.2, 2.2, .2), V(-4.2, 1.4, 5.4), V(o[0], 0, o[1])], false, 'centripetal'); b.fixed = true; b.face = null; b.H = () => hy; play('swish1');
    await b.do('fly', D, (q, s, B, t) => { const u = clamp(s / D), e = ease(0, .07, u) * (1 - ease(.93, 1, u)); C.getPoint(u, q0); C.getPoint(min(1, u + .02), q1); q.x = q0.x; q.z = q0.z; hy = q0.y + lerp(y0, LEVEL + .4, ease(.1, .35, u) * (1 - ease(.6, .9, u))); const dx = q1.x - q0.x, dz = q1.z - q0.z; if (hypot(dx, dz) > .001 && u < .97) { const a = atan2(dx, dz) - q.yaw, d = atan2(sin(a), cos(a)); q.yaw += d * .16; q.roll -= clamp(d, -.6, .6) * 1.1 * e; }
      const beat = max(1 - ease(.10, .24, u), ease(.80, .90, u)), w_ = sin(t * 15) * (.12 + .55 * beat); q.pitch -= clamp((q1.y - q0.y) * .9, -.35, .35) * e; B.neck.rotation.x += .50 * e; B.head.rotation.x -= .40 * e; for (const [n, g] of [['L', 1], ['R', -1]]) { B['ear' + n].scale.setScalar(max(.02, 1 - e * 1.2)); B['b1' + n].rotation.x += 1.35 * e; }
      gwing.forEach((m, i) => { m.visible = e > .05; m.scale.set((i ? -1 : 1) * max(.02, e) * 1.05, 1.05, 1.05); m.rotation.z = (i ? -1 : 1) * (.10 + w_); }); });
    const end = () => { for (const m of gwing) { m.visible = false; B0.remove(m); } b.b.earL.scale.setScalar(1); b.b.earR.scale.setScalar(1); b.H = h0; b.fixed = false; }; end(); b.x = o[0]; b.z = o[1]; b.face = f; b.p.neck = -.35; b.p.jaw = 1; play('gull', { vol: .8 }); await wait(900); b.p.jaw = 0; b.p.neck = 0; b.cheer(); await wait(600); return end;
  };
  // the otter puts a stone on its belly and knocks the clam on it until it opens
  const clam = mesh(geo.f_clam), stone = mesh(new T.SphereGeometry(.17, 18, 12).scale(1, .55, .85)); stone.material = new T.MeshStandardMaterial({ color: '#8d8a88', roughness: .8 }); clam.visible = stone.visible = false; clam.scale.setScalar(.36);
  A.otter.special = async b => {
    const k = A.otter.kids[0], B0 = b.b.body, y = .02, m = V(); B0.add(stone, clam); stone.position.set(0, .262 - y, .06); const at0 = k.ride.at.clone(); let hit = 0; play('pop0', { vol: .5 }); k.held = true;
    await b.do('knock', 4.6, (q, s, B) => {
      const on = ease(.2, .7, s) * (1 - ease(4.1, 4.6, s)); k.ride.at.z = at0.z + .16 * on; stone.visible = clam.visible = s > .15; stone.scale.setScalar(max(.01, ease(.15, .45, s))); const n = (s - 1.0) / .62, i = floor(n), u = n - i, up = n > 0 && n < 5 ? sin(PI * clamp(u / .8)) : 0; clam.position.set(0, .40 - y + .20 * up, .06 - .03 * up); clam.scale.setScalar(.36 * max(.02, ease(.3, .6, s)));
      if (n > 0 && i >= hit + (hit ? 0 : 0) && u > .78 && i < 5) { hit = i + 1; play('tick', { vol: .9, rate: .62 }); clam.getWorldPosition(m); bits.burst('drop', 4, m, { col: ['#ffffff', '#d8c8b8'], size: .06, v: 1.1, s: .7, g: -5, life: .5 }); }
      for (const [z, g] of [['L', 1], ['R', -1]]) { B['f1' + z].rotation.x -= .42 * up * on; B['f2' + z].rotation.x -= .30 * up * on; B['f2' + z].rotation.z += g * .22 * on; } B.neck.rotation.x += .16 * on; B.head.rotation.x += .12 * on - .05 * up; });
    play('pop1', { vol: .7 }); clam.getWorldPosition(m); bits.burst('star', 8, m, { col: ['#ffe27a', '#ffffff'], size: .13, v: 1.2, s: .8, g: -1 }); const P = clam.position.clone(), e_ = V();
    await b.do('eat', 1.5, (q, s, B) => { const u = ease(.1, .7, s); b.mouth(e_); B0.worldToLocal(e_); e_.z += .10; clam.position.lerpVectors(P, e_, u); clam.scale.setScalar(.36 * (1 - .75 * ease(.7, 1.4, s))); b.p.jaw = s > .5 && s < 1.3 ? .7 : 0; for (const [z, g] of [['L', 1], ['R', -1]]) { B['f1' + z].rotation.x -= .45 * u * (1 - ease(1.1, 1.5, s)); B['f2' + z].rotation.x -= .55 * u * (1 - ease(1.1, 1.5, s)); } });
    const end = () => { B0.remove(stone, clam); clam.visible = stone.visible = false; k.ride.at.copy(at0); k.held = false; b.p.jaw = 0; }; end(); play('crunch', { vol: .5 }); for (let i = 0; i < 2; i++) { b.p.jaw = .4; await wait(180); b.p.jaw = 0; await wait(220); } play('splash', { vol: .4 }); splash(b.x, b.z, 8, 1.6); await b.do('roll', 1.0, (q, s) => { q.roll += .16 * sin(s * PI * 2); }); await wait(300); return end;
  };

  // a coconut falls, jumps once and rolls a little. After a while it is gone
  const nut = mesh(geo.sCoco); nut.visible = false; scene.add(nut); let fall = null; const drop = (c, a) => { fall = { t0: now(), x: c.x + .3 * cos(a), z: c.z + .5, y: c.y - .2, hits: 0 }; };
  const G = 9, TRIPS = 26;
  // height of something that falls from h and jumps up again, each time lower: [height, how many times it has touched the ground]
  const jumps = (h, s, k) => { let t = sqrt(2 * h / G); if (s < t) return [h - G * s * s / 2, 0]; s -= t; let v = G * t * k; for (let i = 1; i < 6; i++) { const d = 2 * v / G; if (s < d) return [v * s - G * s * s / 2, i]; s -= d; v *= k; } return [0, 6]; };
  let wave = 0; w.tick = (dt, t) => {
    const n = w.n; for (const f of soft) f(dt); if (settle && settle < 12) { settle += dt; const u = ease(1, 11, settle); A.hermit.beast.shell.scale.setScalar(A.hermit.beast.shell.userData.k = lerp(1.24, 1, u)); spare.userData.k = lerp(1, 1.24, u); lay(spare, lot); } // the crab grows into its new shell, and the old one waits as the larger one
    { const s = t - last.wave; wu.big.value = s < 6 ? ease(0, 1, s) * (1 - ease(3, 6, s)) : 0; }
    { const s = t - last.lamp, k = max(ease(.3, .8, n), s < 7 ? .55 * ease(0, .5, s) * (1 - ease(5, 7, s)) : 0); lamp.visible = k > .01; lamp.rotation.y += dt * (s < 5 ? 1.5 : .45); for (const b of lamp.children) b.userData.k.value = k; glowL.intensity = n * 14; glowJ.intensity = n * 11 * (.95 + .05 * sin(t * 3)); }
    { const s = t - last.pool, k = s < 5 ? ease(0, .5, s) * (1 - ease(2.4, 4.6, s)) : 0; anem.forEach((o, i) => { const q = o.userData.s, b = .04 * sin(t * 1.3 + i * 2); o.scale.set(q * (1 - .52 * k + b), q * (1 - .35 * k - b * .5), q * (1 - .52 * k + b)); o.rotation.z = .07 * sin(t * .9 + i); }); }
    { const s = t - last.flag, v = s < 4 ? 1 + 1.6 * (1 - ease(2, 4, s)) : 1; wave += dt * 5 * v; for (let i = 0; i < flagAt.count; i++) { const x = flag0[i * 3]; flagAt.setZ(i, sin(x * 9 - wave) * .10 * x * 1.4 * (.7 + .3 * v)); } flagAt.needsUpdate = true; flag.rotation.y = -.35 + .12 * sin(t * .7); }
    { const s = t - last.pail, on = s < 6.4, over = on ? ease(.35, 1, s) * (1 - ease(2.0, 2.6, s)) : 0, off = on ? ease(1.9, 2.6, s) * (1 - ease(5.4, 6.3, s)) : 0, up = on ? .5 * sin(PI * clamp(s / 1.2)) + .95 * ease(1.45, 1.95, s) * (1 - ease(2.4, 3, s)) + .7 * sin(PI * clamp((s - 5.4) / .9)) : 0; pail.position.set(pail0.x + .9 * off, pail0.y + .62 * over + up, pail0.z + .25 * off); pail.rotation.x = PI * over; little.visible = on && s > 1.25 && s < 5.6; little.scale.set(1.15, max(.001, 1.15 * (1 - ease(4.9, 5.6, s))), 1.15); } // over it goes, up again, and a small tower stands there
    { const s = t - last.shade, k = s < 3 ? ease(0, .7, s) * (1 - ease(1.7, 2.4, s)) : 0; top.scale.set(1 - .80 * k, 1 + .75 * k, 1 - .80 * k); top.position.y = 2.35 - .55 * k + (s < 3 ? .05 * sin(clamp((s - 2.3) / .7) * PI * 2) : 0); top.rotation.z = .012 * sin(t * 1.4); }
    { const s = t - last.ball, on = s < 5.4, go = on ? 1.6 * sin(PI / 2 * clamp(s / 3)) * (1 - ease(3.6, 5.2, s)) : 0, x = ball0.x - go, z = ball0.z, y = on ? jumps(1.7 / .72 ** 2, s + sqrt(2 * 1.7 / .72 ** 2 / G), .72)[0] : 0; ball.rotation.z = .4 + go / BR; ball.position.set(x, (w.H || H)(x, z) + BR + y, z); }
    { const s = t - sailing, on = s < TRIPS, k = on ? ease(0, 1, s / TRIPS) : 0, p = TRIP.getPointAt(on ? k % 1 : 0), q = TRIP.getTangentAt(on ? k % 1 : 0), a = atan2(q.x, q.z), away = on ? ease(0, 2.5, s) * (1 - ease(TRIPS - 3, TRIPS, s)) : 0, da = ((a - HOME.a + PI) % (PI * 2) + PI * 2) % (PI * 2) - PI; boat.position.set(p.x, LEVEL + .02 + .05 * sin(t * 1.1), p.z); boat.rotation.set(.035 * sin(t * .9 + 1), HOME.a + da * away, .05 * sin(t * .8) + .09 * away); const f = .75 + .25 * away + .07 * sin(t * 1.9); sails[0].scale.x = f; sails[1].scale.x = f; }
    SH.forEach((o, i) => { const s = t - last.shell[i]; o.rotation.z = s < 1.8 ? .22 * sin(s * 9) * (1 - s / 1.8) : 0; }); [...stars, ...poolStars].forEach((o, i) => { const s = t - last.star[i]; o.scale.setScalar(starS[i] * (1 + (s < 1.4 ? .22 * sin(s / 1.4 * PI) : 0))); });
    if (fall) { const s = t - fall.t0 - .35, low = (w.H || H)(fall.x, fall.z) + .15, T1 = sqrt(2 * max(.1, fall.y - low) / G); nut.visible = s < 7; if (s > 0) { const [y, h] = jumps(max(.1, fall.y - low), s, .30), roll = .9 * ease(T1, T1 + 1.6, s); if (h > fall.hits && h < 3) { fall.hits = h; play('drop', { vol: .6, rate: .7 }); bits.burst('puff', 4, V(fall.x, low, fall.z + roll), { col: ['#f3dfae'], size: .22, v: .6, s: .6, g: -.5, life: .9 }); } nut.position.set(fall.x, low + y, fall.z + roll); nut.rotation.x = roll / .16; nut.scale.setScalar(1.2 * (1 - ease(6, 7, s))); } else { nut.position.set(fall.x, fall.y, fall.z); nut.scale.setScalar(1.2); } if (s > 7) { fall = null; nut.visible = false; } }
  };
  const starS = [...stars, ...poolStars].map(o => o.scale.x);
  // where a child on foot cannot go: deep water, the pole of the umbrella, the railway and the outside. The feet may get wet
  const edge = (x, z) => hypot(x * .85, z) > 20.5 || hypot(x, z + 61) > 75.3 || shore(x, z) < -1.2 || hypot(x - SHADE[0], z - SHADE[1]) < .3;
  return Object.assign(w, { animals: A, H, shore, edge, view: { at: V(0, 1.7, -2.4), dist: 26, tall: 33, pitch: .27, up: .12, rise: 2.2, x: [-12, 13], z: [-7, 3] }, amb: 'amb_beach', morning: 'star1' });
}
