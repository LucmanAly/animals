// Long, long ago: the land of the dinosaurs. Ferns, tree ferns, cycads and old conifers round a warm lake, a hot spring, a nest with eggs, giant footprints, and a volcano far away.
// No grass grows here: there was hardly any then. The time tunnel, the way in on the island, is in island/past.js.
import * as T from 'three';
import { U, paint, ground, many, pond, seed, r, rr, clamp, lerp, ease, wait, play, say, snd } from './core.js';
import { outdoors, stand, fetcher } from './land.js';
const { sin, cos, PI, min, max, abs, hypot, atan2, sqrt, exp, floor } = Math, V = (x, y, z) => new T.Vector3(x, y, z);

const LAKE = [2.2, -12.4, 9.6, 5.0], LEVEL = -.36, SPRING = [11.8, -9.2], NEST = [-3.3, 7.9], LOG = [9.6, 10.0];
// the places of the dinosaurs: [x, z, how much room]. The long neck by the lake and the high trees, the others in front
export const SPOTS = { brachio: [-11.8, -8.9, 4.4], trex: [9.8, -2.6, 3.4], trike: [-4.9, -.8, 3.0], stego: [6.2, 4.6, 2.8], ankylo: [-10.6, 5.6, 2.6] };
// giant footprints from the front to the lake, left and right in turn: [x, z, which way the toes point]
const STEPS = [[2.3, 10.9, 3.30], [.65, 8.3, 3.20], [2.2, 5.7, 3.08], [.55, 3.1, 3.05], [1.95, .5, 3.10], [.5, -2.1, 3.22], [1.8, -4.7, 3.16]], FOOT = 1.12;

// ---------- the shape of the land
// how far a spot is from the edge of the lake: above 0 on land, below 0 in the water
export const shore = (x, z) => { const u = (x - LAKE[0]) / LAKE[2], v = (z - LAKE[1]) / LAKE[3], a = atan2(v, u), k0 = hypot(u, v), k1 = hypot(u / LAKE[2], v / LAKE[3]); return (k1 < 1e-4 ? -LAKE[3] : k0 * (k0 - 1) / k1) + ease(.3, .8, k0) * (.45 * sin(a * 3 + 1.2) + .28 * sin(a * 5 + .4)); };
const HILLS = [[-20.5, -5, 5, 1.6], [20.8, -7, 5.4, 1.9], [-17, -18.5, 6.5, 2.4], [15.5, -20.5, 7, 2.5], [-20, 9.4, 4.2, .8], [20.6, 8.4, 4.2, .9], [2, -24, 7, 1.5]];
const land = (x, z) => {
  const d = shore(x, z); if (d < 0) return LEVEL - 1.15 * (1 - exp(d * .30)); const q = hypot(x * .8, z), f = ease(26, 72, q); let y = LEVEL + .44 * (1 - exp(-d * .55)) + ease(.8, 4, d) * .08 * sin(x * .5 + 1.3) * cos(z * .44 + x * .12);
  for (const [a, b, w, h] of HILLS) y += h * exp(-(((x - a) ** 2 + (z - b) ** 2) / (w * w))) * ease(.4, 3, d); y += .16 * exp(-(((x - NEST[0]) ** 2 + (z - NEST[1]) ** 2) / 6));
  return y + f * (z > 6 ? .8 : 6.5) * (.45 + .55 * sin(x * .057 + 1.7) * cos(z * .046));
};
// one foot with three toes. u to the side, v forwards; below 0 inside
const smin = (a, b, k) => { const h = clamp(.5 + .5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); };
const toe = (u, v, a, L) => { const s = sin(a), c = cos(a), t = clamp((u * s + (v + .22) * c) / L), x = u - s * L * t, y = v + .22 - c * L * t; return hypot(x, y) - lerp(.19, .10, t); };
const foot = (u, v) => { u /= FOOT; v /= FOOT; let d = hypot(u / 1.05, v + .42) - .30; for (const [a, L] of [[0, 1.02], [.62, .84], [-.62, .84]]) d = smin(d, toe(u, v, a, L), .10); return d * FOOT; };
const inFoot = ([x0, z0, a], x, z) => { const dx = x - x0, dz = z - z0; return hypot(dx, dz) > 1.75 ? 9 : foot(dx * cos(a) - dz * sin(a), dx * sin(a) + dz * cos(a)); };
const DEEP = .20, press = d => -DEEP * ease(.07, -.10, d) + .055 * exp(-(((d - .13) / .10) ** 2));
const H = (x, z) => { let y = land(x, z); if (z > -7 && z < 13 && abs(x - 1.4) < 3) for (const s of STEPS) { const d = inFoot(s, x, z); if (d < 1) y += press(d); } return y; };
// the ground itself is lower under a footprint: there lies a finer piece, see track()
const under = (x, z) => { let y = land(x, z); for (const s of STEPS) { const q = hypot(x - s[0], z - s[1]); if (q < 1.5) y -= .42 * ease(1.5, .95, q); } return y; };
const C = s => new T.Color(s), m1 = C('#8fa64a'), m2 = C('#b7bf63'), m3 = C('#6d8c3c'), m4 = C('#567a3a'), clay = C('#c08e5c'), clay2 = C('#d9ad78'), clay3 = C('#fff'), mud = C('#7e5c40'), deepC = C('#4f7f74'), dark = C('#5e3f2b');
const paintGround = (x, z, c) => {
  const n = .5 + .5 * sin(x * .37 + 2 * sin(z * .23)) * cos(z * .31 + sin(x * .21)), d = shore(x, z), e = .5 + .5 * sin(x * .61 + 1.7 * sin(z * .33 + 1)) * cos(z * .47 - sin(x * .39)); c.copy(m1).lerp(n > .5 ? m2 : m3, abs(n - .5) * 1.5);
  const path = exp(-(((x - 1.4 - .5 * sin(z * .5)) / 2.0) ** 2)) * ease(-6.5, -4, z), bare = max(path * .9, ease(.62, .86, e) * .75, .8 * exp(-(((x - NEST[0]) ** 2 + (z - NEST[1]) ** 2) / 5))) * (1 - ease(19, 27, hypot(x * .85, z))); c.lerp(clay3.copy(clay).lerp(clay2, ease(.35, .65, n)), bare);
  { const q = ease(17, 34, hypot(x * .85, z)), a = .5 + .5 * sin(x * .9 + 2.3 * sin(z * .5)) * cos(z * .8 - 1.7 * sin(x * .43)); c.lerp(a > .5 ? m4 : m3, q * (.35 + .5 * abs(a - .5) * 2)); }
  c.lerp(mud, (1 - ease(.3, 1.7, d + .3 * sin(x * 1.3) * cos(z * 1.1))) * .85); return c.lerp(deepC, 1 - ease(-3, -.5, d));
};
// a footprint: a fine piece of ground, pressed in, a little higher at its edge, dark where it is deep
function track(s, mat) {
  const N = 42, R = 2.15, P = [], K = [], I = [], c = C('#fff'); for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, v = j / N * 2 - 1, k = max(abs(u), abs(v)), l = hypot(u, v) || 1, dx = u * k / l * R, dz = v * k / l * R, x = s[0] + dx, z = s[1] + dz, d = min(...STEPS.map(s => inFoot(s, x, z))), q = hypot(dx, dz) / R; P.push(x, H(x, z) + .012 - .05 * ease(.90, 1, q), z); paintGround(x, z, c); c.lerp(dark, .62 * ease(.05, -.10, d)); c.lerp(clay2, .30 * exp(-(((d - .13) / .10) ** 2))); K.push(c.r, c.g, c.b); if (i && j) { const n = j * (N + 1) + i; I.push(n - N - 2, n - 1, n, n - N - 2, n, n - N - 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); const o = new T.Mesh(g, mat); o.receiveShadow = true; return o;
}

// ---------- the lake: a sheet that lies in its shape
const NOISE = `float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.55+n2(p*2.1+3.7)*.3+n2(p*4.3+9.)*.15;}`;
function water(sun) {
  const A = 96, B = 8, P = [], D = [], I = []; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = i / A * PI * 2, q = j / B * 1.12, x = LAKE[0] + cos(a) * LAKE[2] * q, z = LAKE[1] + sin(a) * LAKE[3] * q; P.push(x, LEVEL, z); D.push(-shore(x, z)); if (i && j) { const k = j * (A + 1) + i; I.push(k - A - 2, k, k - 1, k - A - 2, k - A - 1, k); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('dep', new T.Float32BufferAttribute(D, 1)); g.setIndex(I); const u = { t: U.uWind, n: { value: 0 }, s: { value: sun.clone().normalize() }, ring: { value: new T.Vector4(0, 0, -99, 0) } };
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, vertexShader: 'attribute float dep;varying float d;varying vec3 w;void main(){d=dep;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `varying float d;varying vec3 w;uniform vec2 t;uniform float n;uniform vec3 s;uniform vec4 ring;${NOISE}
  void main(){float a=t.x;vec3 V=normalize(cameraPosition-w);vec2 p=w.xz;vec2 g=vec2(n2(p*1.3+a*.30)-n2(p*1.3+vec2(.25,0.)+a*.30),n2(p.yx*1.5-a*.26)-n2(p.yx*1.5+vec2(.25,0.)-a*.26))*.5+vec2(n2(p*5.+a*.8)-.5,n2(p.yx*5.-a*.8)-.5)*.09;
  float ra=a-ring.z,rd=distance(p,ring.xy);if(ra<4.){float q=rd-ra*2.;g+=normalize(p-ring.xy+.001)*sin(q*6.)*exp(-q*q*1.2)*(1.-ra/4.)*.8;}
  vec3 N=normalize(vec3(g.x,1.,g.y));float fr=pow(1.-max(0.,dot(N,V)),3.);vec3 c=mix(vec3(.62,.90,.78),vec3(.20,.70,.70),smoothstep(0.,1.4,d));c=mix(c,vec3(.10,.50,.58),smoothstep(1.4,4.,d));c+=(fb(p*.5+a*.04)-.5)*.12;c=mix(c,vec3(.98,.88,.70),clamp(fr*.8+.06,0.,.75));c+=vec3(1.,.90,.66)*pow(max(0.,dot(reflect(-V,N),s)),110.)*1.1*(1.-n);
  float e=d+.10*n2(p*2.+a*.2);float foam=(1.-smoothstep(.02,.20,e))*.55;c=mix(c,vec3(1.,.98,.92),foam);
  vec3 k=c*vec3(.18,.24,.44)+vec3(.01,.02,.07);vec3 mo=normalize(vec3(-s.x,.52,s.z));k+=vec3(.80,.80,1.)*pow(max(0.,dot(reflect(-V,N),mo)),50.)*.9;c=mix(c,k,n);gl_FragColor=vec4(c,smoothstep(-.02,.10,d)*mix(.55,.95,smoothstep(0.,1.6,d)));}` })); m.renderOrder = 1; m.userData.u = u; return m;
}

// ---------- leaves. One maker for ferns, tree ferns and cycads: n long leaves, each a stem with small leaves on both sides.
// base: where they begin, len, hi and low: how steep the first and the last ones stand, bend: how much they hang, M: pairs of small leaves, wide: how long these are, teeth: small leaves cut again (near ones)
function leaves({ n, base = V(0, 0, 0), len, hi = 1.2, low = .1, bend = .7, M = 14, wide = .22, thick = .06, teeth = 0, cols = ['#3f7f3a', '#a9cf58'], old = 0, turn = 2.39996, from = 0, up = .10 }) {
  const P = [], N = [], K = [], I = [], c = C('#fff'), g1 = C(cols[0]), g2 = C(cols[1]), dry = C('#b98a4a'), stem = C('#8a6a3c'), nor = V(0, 0, 0), put = (p, k) => { P.push(p.x, p.y, p.z); N.push(nor.x, nor.y, nor.z); K.push(k.r, k.g, k.b, .62); return P.length / 3 - 1; }, Y = V(0, 1, 0);
  for (let i = 0; i < n; i++) {
    const a = from + i * turn + rr(-.12, .12), e = lerp(hi, low, n > 1 ? (i / (n - 1)) ** .8 : 0), L = len * rr(.88, 1.08), out = V(cos(a), 0, sin(a)), side = V(-sin(a), 0, cos(a)), hang = bend * lerp(.75, 1.15, i / n), sear = i / n > 1 - old ? .8 : 0;
    const at = t => base.clone().addScaledVector(out, L * t * cos(e) * (1 - .12 * t) + .04 * L).add(V(0, L * (t * sin(e) - hang * t * t * .7), 0));
    nor.copy(Y); let q = at(0), w0 = thick * .28; for (let j = 1; j <= 6; j++) { const p = at(j / 6), w1 = thick * .28 * (1 - j / 7); c.copy(stem).lerp(g2, j / 9); const k = [put(q.clone().addScaledVector(side, -w0), c), put(q.clone().addScaledVector(side, w0), c), put(p.clone().addScaledVector(side, -w1), c), put(p.clone().addScaledVector(side, w1), c)]; I.push(k[0], k[2], k[1], k[1], k[2], k[3]); q = p; w0 = w1; }
    for (let j = 1; j <= M; j++) for (const s of [1, -1]) {
      const t = (j + (s > 0 ? 0 : .4)) / (M + .7), p = at(t), f = at(min(1, t + .03)).sub(p).normalize(), l = L * wide * sin(PI * clamp(t * .80 + .17)) ** .75, d = side.clone().multiplyScalar(s * .90).addScaledVector(f, .40).add(V(0, up - .30 * t, 0)).normalize(), w = f.clone().multiplyScalar(thick), fall = l * .16;
      nor.copy(p).sub(base).normalize().multiplyScalar(.40).add(V(0, .88, 0)).normalize(); c.copy(g1).lerp(g2, .10 + .45 * t + r() * .30).lerp(dry, sear);
      if (!teeth) { const mid = p.clone().addScaledVector(d, l * .42), k = [put(p, c), put(mid.clone().add(w), c), put(mid.clone().sub(w), c)]; c.lerp(g2, .45); k.push(put(p.clone().addScaledVector(d, l).add(V(0, -fall, 0)), c)); I.push(k[0], k[1], k[2], k[2], k[1], k[3]); continue; }
      const mid = u => p.clone().addScaledVector(d, l * u).add(V(0, -fall * u * u, 0)); for (let h = 0; h < teeth; h++) { const u = h / teeth, v = (h + 1) / teeth, b = 1.55 * (1 - u * .82), k0 = c.clone().lerp(g2, u * .5), m0 = put(mid(u), k0), m1 = put(mid(v), k0), tip = u + .72 / teeth, ka = k0.clone().lerp(g2, .35); I.push(m0, put(mid(tip).addScaledVector(w, b), ka), m1, m0, m1, put(mid(tip).addScaledVector(w, -b), ka)); }
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 4)); g.setIndex(I); return g;
}
// giant horsetails: green pipes with joints, and a ring of thin leaves at each joint
function horsetail(k, hi) {
  const P = [], N = [], K = [], I = [], c = C('#fff'), g1 = C('#4f8a3e'), g2 = C('#9cc65a'), band = C('#4a3a24'), put = (p, n, q) => { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); K.push(q.r, q.g, q.b, .6); return P.length / 3 - 1; };
  for (let i = 0; i < k; i++) {
    const a = i * 2.4, q = .16 * sqrt(i) * 1.5, x0 = cos(a) * q, z0 = sin(a) * q, h = hi * rr(.6, 1.05), J = 8, lx = rr(-.10, .10), lz = rr(-.10, .10), at = t => V(x0 + lx * h * t * t, h * t - .1, z0 + lz * h * t * t), R = t => .062 * (1 - .7 * t);
    for (let j = 0; j < J; j++) { const t0 = j / J, t1 = (j + 1) / J, p0 = at(t0), p1 = at(t1); for (const [u0, u1, col] of [[0, .86, g1], [.86, 1, band]]) { const A = [], B = [], y0 = lerp(t0, t1, u0), y1 = lerp(t0, t1, u1); c.copy(col).lerp(col === g1 ? g2 : col, t0 * .6); for (let m = 0; m <= 5; m++) { const b = m / 5 * PI * 2, n = V(cos(b), .1, sin(b)); A.push(put(at(y0).addScaledVector(n, R(y0) * (u0 ? 1.18 : 1)), n, c)); B.push(put(at(y1).addScaledVector(n, R(y1) * (u0 ? 1.18 : 1)), n, c)); if (m) I.push(A[m - 1], B[m - 1], A[m], A[m], B[m - 1], B[m]); } }
      if (j) { const l = h * .24 * (1 - t0 * .75), n = 11; for (let m = 0; m < n; m++) { const b = (m + j * .5) / n * PI * 2, o = V(cos(b), 0, sin(b)), s = V(-sin(b), 0, cos(b)), y = V(0, 1, 0).addScaledVector(o, .3).normalize(); c.copy(g1).lerp(g2, .3 + r() * .5); const k0 = [put(p0.clone().addScaledVector(s, .017), y, c), put(p0.clone().addScaledVector(s, -.017), y, c), put(p0.clone().addScaledVector(o, l * .6).addScaledVector(s, .014).add(V(0, l * .30, 0)), y, c), put(p0.clone().addScaledVector(o, l * .6).addScaledVector(s, -.014).add(V(0, l * .30, 0)), y, c), put(p0.clone().addScaledVector(o, l).add(V(0, l * .74, 0)), y, c)]; I.push(k0[0], k0[1], k0[2], k0[2], k0[1], k0[3], k0[2], k0[3], k0[4]); } } }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 4)); g.setIndex(I); return g;
}

// ---------- the volcano, far away and asleep
const PEAK = [-13, -112], TOP = 21.5;
function volcano() {
  const A = 84, B = 30, P = [], K = [], I = [], c = C('#fff'), lo = C('#7f9a56'), mi = C('#a58466'), hi = C('#7c5d56'), rust = C('#c47a52'), R0 = 46, r0 = 4.6; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = i / A * PI * 2, u = j / B, q = lerp(R0, 0, u), rib = .5 + .5 * sin(a * 9 + 1.4 * sin(a * 3)), rib2 = .5 + .5 * sin(a * 23 + 3 * sin(a * 4)); let y = TOP * (1 - clamp((q - r0) / (R0 - r0))) ** 2.1; const k = ease(0, .12, (R0 - q) / R0) * ease(r0, 12, q); y -= k * (1.5 * rib + .6 * rib2); if (q < r0) y = TOP - 2.6 * (1 - (q / r0) ** 2); y += q < r0 * 1.6 ? .8 * sin(a * 3 + 1) * ease(0, r0, q) : 0; P.push(PEAK[0] + sin(a) * q, y - 1.5, PEAK[1] + cos(a) * q); const t = y / TOP; c.copy(lo).lerp(mi, ease(.06, .30, t + .10 * rib2)).lerp(hi, ease(.35, .75, t)).lerp(rust, .55 * ease(.55, .95, t) * rib); if (q < r0 * .9) c.lerp(dark, .6); K.push(c.r, c.g, c.b); if (i && j) { const n = j * (A + 1) + i; I.push(n - A - 2, n - A - 1, n, n - A - 2, n, n - 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); const o = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); o.userData.far = true; return o;
}
// soft clouds that always face the camera: steam over the water, smoke over the volcano. list: [x, y, z, size, strength, how far it rises]
function vapour(list, day, dusk) {
  const n = list.length, P = [], A = [], Q = [], I = []; list.forEach(([x, y, z, s, k, up], i) => { for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x, y, z); A.push(u, v, s, k); Q.push((i * .618) % 1, up); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('a', new T.Float32BufferAttribute(A, 4)); g.setAttribute('b', new T.Float32BufferAttribute(Q, 2)); g.setIndex(I); const u = { t: U.uWind, n: { value: 0 }, k: { value: 1 }, c0: { value: C(day).convertLinearToSRGB() }, c1: { value: C(dusk).convertLinearToSRGB() } };
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, vertexShader: `attribute vec4 a;attribute vec2 b;uniform vec2 t;varying vec2 q;varying float o,e;void main(){float l=fract(t.x*(.10+.05*b.x)+b.x);vec4 p=viewMatrix*modelMatrix*vec4(position+vec3(b.y*.35*l*sin(b.x*40.+t.x*.2),b.y*l,0.),1.);p.xy+=a.xy*a.z*(.55+.75*l);q=a.xy;o=a.w*smoothstep(0.,.25,l)*smoothstep(1.,.45,l);e=b.x*50.;gl_Position=projectionMatrix*p;}`, fragmentShader: `varying vec2 q;varying float o,e;uniform float n,k;uniform vec2 t;uniform vec3 c0,c1;${NOISE}void main(){float d=length(q);float f=smoothstep(1.,.15,d+.45*(fb(q*1.7+e+t.x*.08)-.35));gl_FragColor=vec4(mix(c0,c1,n),clamp(f*o*k,0.,.9));}` }));
  m.frustumCulled = false; m.renderOrder = 3; m.userData.u = u; return m;
}
// the water that jumps out of the hot spring
function jet() { const u = { t: U.uWind, k: { value: 0 }, n: { value: 0 } }, m = new T.Mesh(new T.CylinderGeometry(.62, .16, 1, 20, 8, true).translate(0, .5, 0), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, vertexShader: 'varying vec2 q;varying vec3 m,v;void main(){q=uv;m=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: `varying vec2 q;varying vec3 m,v;uniform vec2 t;uniform float k,n;${NOISE}void main(){float s=fb(vec2(q.x*14.,q.y*3.-t.x*4.)),e=pow(abs(dot(normalize(m),normalize(v))),1.2);gl_FragColor=vec4(mix(vec3(1.),vec3(.45,.56,.80),n),smoothstep(.30,.62,s+.25*(1.-q.y))*e*(1.-smoothstep(.55,1.,q.y))*k*.9);}` })); m.renderOrder = 4; m.visible = false; m.frustumCulled = false; m.userData.u = u; return m; }
// little beetles that glow at night
function glowing(list) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(list.flat(), 3)); const u = { t: U.uWind, n: { value: 0 }, px: { value: 1 } }, m = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, vertexShader: 'uniform vec2 t;uniform float n,px;varying float o;void main(){float e=position.x*7.3+position.z*3.1;vec3 p=position+vec3(sin(t.x*.31+e)*.9,sin(t.x*.6+e*2.)*.35,cos(t.x*.27+e*1.7)*.9);vec4 q=viewMatrix*vec4(p,1.);o=n*smoothstep(.1,.9,sin(t.x*1.1+e*3.));gl_PointSize=clamp(px*150./-q.z,2.,40.);gl_Position=projectionMatrix*q;}', fragmentShader: 'varying float o;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.85,1.,.42)*(pow(max(0.,1.-d),3.)*.8+smoothstep(.28,.1,d)),1.)*o;}' })); m.frustumCulled = false; m.userData.u = u; return m; }
// a dragonfly, larger than a real one so that a small child sees it
function dragonfly(col) {
  const o = new T.Group(), M = (c, k = {}) => new T.MeshStandardMaterial({ color: c, roughness: .3, metalness: .25, ...k }), body = M(col), eye = M('#7a2f1f'), put = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; o.add(q); return q; };
  put(new T.SphereGeometry(.075, 14, 10).scale(1, .95, 1.5), body, 0, 0, .06); put(new T.CylinderGeometry(.022, .034, .62, 8).rotateX(PI / 2), body, 0, .01, -.34); put(new T.SphereGeometry(.03, 8, 6), body, 0, .01, -.66); for (const s of [-1, 1]) put(new T.SphereGeometry(.05, 12, 8), eye, s * .038, .02, .20);
  const shape = new T.Shape(); shape.moveTo(0, -.03); shape.quadraticCurveTo(.30, -.10, .56, -.04); shape.quadraticCurveTo(.66, .02, .54, .075); shape.quadraticCurveTo(.25, .10, 0, .03); const wg = new T.ShapeGeometry(shape, 8).rotateX(-PI / 2), wm = new T.MeshStandardMaterial({ color: '#e8fbff', transparent: true, opacity: .55, side: T.DoubleSide, roughness: .1, metalness: .2, depthWrite: false }), W = [];
  for (const [z, a] of [[.10, .18], [-.06, -.20]]) for (const s of [1, -1]) { const h = new T.Group(), q = new T.Mesh(wg, wm); q.rotation.y = s > 0 ? a : -a; q.scale.x = s; h.position.set(0, .05, z); h.add(q); o.add(h); W.push([h, s, z]); } o.userData.wings = W; return o;
}

let born = false; // one egg hatches, once: whoever comes back to this place meets the little one again
export async function build(ctx) {
  const { geo, bits } = ctx, sun = V(-.58, .52, .42), w = outdoors(ctx, { sky: ['#3f9fc9', '#a7dccf', '#ffe6bd'], dusk: ['#0d0b2c', '#2b2358', '#7a4f73'], sun, sunCol: '#ffdca4', hemi: ['#fff0d2', '#a08a58'], fog: ['#f4dfb8', '#3a2f5c', 48, 230], size: 20 }), { scene, things } = w;
  w.bright = [3.05, 1.2]; const mat = paint(), bark = paint({}, .0011), blades = paint({ side: T.DoubleSide }, .0011), low = paint({ side: T.DoubleSide }, .09), stiff = paint({ side: T.DoubleSide }, .012); seed(67);
  for (const [m, k] of [[blades, 'a'], [low, 'b'], [stiff, 'c']]) { const old = m.onBeforeCompile; m.onBeforeCompile = s => { old(s); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); }; m.customProgramCacheKey = () => 'oldleaf' + k; } // both sides of a leaf get the same light
  const soil = ground(under, paintGround, 125, 196); scene.add(soil);
  const mesh = (g, m = mat) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; }, put = (n, x, z, a = 0, s = 1, dy = 0) => { const o = mesh(geo[n]); o.position.set(x, H(x, z) + dy, z); o.rotation.y = a; o.scale.setScalar(s); scene.add(o); return o; }, local = (o, x, y, z) => { o.updateMatrixWorld(true); return o.localToWorld(V(x, y, z)); };
  const trail = (x, z) => min(...STEPS.map(s => hypot(x - s[0], z - s[1]))), free = (x, z, q = 0) => shore(x, z) > .7 + q && z < 12.6 && hypot(x - NEST[0], z - NEST[1]) > 2.0 + q && hypot(x - SPRING[0], z - SPRING[1]) > 2.7 + q && hypot(x - LOG[0], z - LOG[1]) > 1.9 + q && trail(x, z) > 1.7 + q && Object.values(SPOTS).every(([a, b, d]) => hypot(x - a, z - b) > d + q);

  // ---- the lake, its steam, the footprints
  const lake = water(sun), lu = lake.userData.u; scene.add(lake); w.waters.push(lake); const prints = STEPS.map(s => track(s, soil.material)); scene.add(...prints);
  const wet = [2, 5].map(i => { const [x, z] = STEPS[i], p = pond(.95, { sky: '#d8f2e6', deep: '#3d8f92', sun }); p.position.set(x, land(x, z) - DEEP * .62, z); scene.add(p); w.waters.push(p); return p; }); // rain water stands in two of them
  { const L = []; for (let i = 0; i < 15; i++) { const a = i * 2.4, q = sqrt((i + .5) / 15) * .82; L.push([LAKE[0] + cos(a) * LAKE[2] * q, LEVEL + .15, LAKE[1] + sin(a) * LAKE[3] * q, rr(1.0, 1.9), .20, rr(1.0, 2.0)]); } const o = vapour(L, '#fff8ea', '#8f8fc0'); w.mist = o; scene.add(o); w.waters.push(o); }

  // ---- the hot spring
  const spring = put('pSpring', SPRING[0], SPRING[1], .3, 1.12, -.06), mouth = local(spring, 0, .62, 0), steam = vapour([0, 1, 2, 3, 4, 5].map(i => [mouth.x + .14 * sin(i * 2.4), mouth.y, mouth.z + .14 * cos(i * 2.4), .62, .42, 2.6]), '#ffffff', '#9a9ac8'), column = jet(); scene.add(steam, column); w.waters.push(steam, column); column.position.copy(mouth).setY(mouth.y - .15); w.hide.push({ o: spring, r: 1.5 });

  // ---- the volcano and its thin smoke
  const smoke = vapour([0, 1, 2, 3, 4, 5, 6].map(i => [PEAK[0] + 1.4 * sin(i * 2.1), TOP - 2.5, PEAK[1] + 2, 3.4 + (i % 3) * .5, .40, 13]), '#fff4e4', '#6f628c'); scene.add(volcano(), smoke); w.waters.push(smoke);

  // ---- tree ferns and old conifers. The near tree ferns stand on their own, so that one can shake
  const CROWN = V(.22, 4.25, 0), rich = () => leaves({ n: 19, base: CROWN, len: 3.15, hi: 1.15, low: -.42, bend: .72, M: 17, wide: .27, thick: .075, teeth: 4, old: .10, cols: ['#3a7a36', '#aed45c'] }), crowns = [rich(), rich()], midCrown = leaves({ n: 17, base: CROWN, len: 3.15, hi: 1.15, low: -.42, bend: .72, M: 14, wide: .28, thick: .095, old: .10, cols: ['#3a7a36', '#aed45c'] }), lightCrown = leaves({ n: 13, base: CROWN, len: 3.2, hi: 1.1, low: -.35, bend: .72, M: 9, wide: .29, thick: .13, cols: ['#477f3c', '#b3cf62'] });
  const TF = [[-15.4, 1.0, 1.02, .3], [-17.4, 3.6, .84, 1.5], [15.6, .6, 1.08, 2.8], [17.2, 3.8, .88, 4.0], [14.8, 7.0, .78, 5.2], [-15.8, 9.0, .86, .8], [-5.4, -19.2, 1.10, .4], [9.6, -18.6, 1.12, 2.0], [-7.4, -16.4, .82, 4.4]].map(([x, z, s, a], i) => { const o = put('pTrunk', x, z, a, s, -.08), top = mesh(i > 5 ? midCrown : crowns[i % 2], blades); o.material = bark; o.add(top); w.hide.push({ o, r: 1.0 }); return { o, top, x, z, s, a }; });
  { const L = [], F = [], N = [[-17.6, -11.6, 1.0, .4], [18.4, -12.4, 1.06, 2.2]], far = (n, lo, hi, s0, s1) => { const Q = []; for (let i = 0; i < n; i++) { const a = i % 5 ? rr(-PI - .35, .35) : rr(.3, 2.8), q = lo + (hi - lo) * r() ** 1.3, x = cos(a) * q * 1.1, z = sin(a) * q; if (z > 11 && z < 34 || shore(x, z) < 2) continue; if (hypot(x - PEAK[0], z - PEAK[1]) < 34) continue; Q.push({ x, z, y: land(x, z) - .3, s: rr(s0, s1), a: r() * 6, c: C('#ffffff').offsetHSL(0, 0, -rr(0, .14)) }); } return Q; }; for (const [x, z, s, a] of N) L.push({ x, z, y: H(x, z) - .1, s, a });
    F.push(...far(74, 25, 88, .8, 1.35)); const G = far(60, 22, 66, .8, 1.3); scene.add(many(geo.pTree, bark, L), many(geo.pTreef, bark, F, false), many(geo.pTrunkf, bark, G, false), many(lightCrown, blades, G, false)); for (const [x, z] of N) w.hide.push({ o: { position: V(x, 0, z), scale: V(1, 1, 1), visible: true }, r: 1 }); }

  // ---- cycads, horsetails, ferns, stones, a hollow log, flowers
  const cyLeaves = leaves({ n: 24, base: V(0, 1.02, 0), len: 1.75, hi: 1.2, low: .05, bend: .42, M: 15, wide: .20, thick: .040, cols: ['#2f6b45', '#86b858'], up: .30 }), CY = [[-7.4, 10.6, .92, 0], [14.0, -4.9, 1.0, 1], [-14.0, 11.0, .8, 2], [13.6, 10.6, .85, 3], [-16.2, -3.6, 1.05, 4]].map(([x, z, s, a]) => ({ x, z, y: H(x, z) - .05, s, a })); scene.add(many(geo.pCycad, mat, CY), many(cyLeaves, stiff, CY));
  { const Q = [[], []]; [[-7.6, -13.0, 1], [-6.6, -14.8, 1.15], [-4.2, -17.0, 1.1], [1.6, -18.6, 1.2], [5.6, -18.3, 1.0], [12.6, -14.6, 1.1], [13.6, -12.6, .95], [7.6, -6.2, .62], [-4.6, -7.4, .66]].forEach(([x, z, s], i) => Q[i % 2].push({ x, z, y: max(H(x, z), LEVEL - .1), s, a: i })); scene.add(many(horsetail(7, 2.9), stiff, Q[0]), many(horsetail(6, 2.6), stiff, Q[1])); }
  { const near = [0, 1].map(i => leaves({ n: 11 + i * 2, len: .95, hi: 1.05, low: .28, bend: .62, M: 11, wide: .25, thick: .034, teeth: 0, cols: i ? ['#4b8a3a', '#b9d95f'] : ['#3b7a3e', '#9ccc58'], from: i })), Q = [[], []], S = [[], []], Fr = [], P = [[], []];
    for (let i = 0; i < 620; i++) { const x = rr(-24, 24), z = rr(-25, 12.4), q = hypot(x * .85, z), d = shore(x, z), n = sin(x * .55 + 1) * cos(z * .5 + x * .2); if (!free(x, z, .15) || n < (q > 15 ? -.5 : .12) || TF.some(t => hypot(x - t.x, z - t.z) < .7) || CY.some(t => hypot(x - t.x, z - t.z) < 1.3)) continue; Q[i % 2].push({ x, z, y: H(x, z) - .04, s: rr(.55, 1.15) * (d < 2 ? .8 : 1), a: r() * 6, c: C('#ffffff').offsetHSL(rr(-.02, .02), 0, -rr(0, .10)) }); }
    scene.add(many(near[0], low, Q[0], false), many(near[1], low, Q[1], false));
    { const thin = leaves({ n: 7, len: 1.25, hi: 1.0, low: .3, bend: .55, M: 5, wide: .32, thick: .12, cols: ['#3f7c38', '#a4cc58'] }), Z = []; for (let i = 0; i < 420; i++) { const a = rr(-PI - .3, .3), q = 21 + 42 * r() ** 1.5, x = cos(a) * q * 1.1, z = sin(a) * q; if (shore(x, z) < 1 || sin(x * .33 + 2) * cos(z * .37) < -.25) continue; Z.push({ x, z, y: H(x, z) - .1, s: rr(1.0, 2.1), a: r() * 6, c: C('#ffffff').offsetHSL(rr(-.02, .02), 0, -rr(0, .14)) }); } scene.add(many(thin, low, Z, false));
      // across the railway, for a child on foot who turns round: ferns and stones near the rails, trees behind them. In four parts from left to right: what is behind the camera is not drawn
      let k = 41; const u = (a = 0, b = 1) => { k = k * 16807 % 2147483647; return a + (b - a) * k / 2147483647; }, some = (n, z0, z1, wide, s0, s1, dy) => { const Q = []; for (let i = 0; i < n; i++) { const x = (i + u()) / n * 2 * wide - wide, z = u(z0, z1); Q.push({ x, z, y: land(x, z) - dy, s: u(s0, s1), a: u(0, 6), c: C('#ffffff').offsetHSL(0, 0, -u(0, .12)) }); } return Q; }, over = (g, m, L) => { for (let i = 0; i < 4; i++) { const o = many(g, m, L.slice(L.length * i / 4, L.length * (i + 1) / 4), false); o.frustumCulled = true; scene.add(o); } }, T0 = some(15, 45, 70, 62, .85, 1.3, .3);
      over(thin, low, some(90, 24, 50, 46, 1.0, 1.9, .1)); over(geo.pRockf, mat, some(9, 27, 46, 40, .9, 2.4, .4)); over(geo.pTreef, bark, some(17, 48, 78, 64, .85, 1.35, .3)); over(geo.pTrunkf, bark, T0); over(lightCrown, blades, T0); }
    for (const [x, z, s] of [[-7.8, -4.4, .8], [13.4, 2.6, .9], [-13.6, 3.2, .75], [7.6, -7.6, .5], [-1.9, -6.2, .45], [17.6, -3.0, 1.2], [3.6, 11.6, .42], [-5.6, 11.8, .5]]) S[0].push({ x, z, y: H(x, z) - .08, s, a: r() * 6 }); for (const [x, z, s] of [[-13.2, -14.6, 1.1], [14.8, -9.0, .8], [-18.6, 6.4, .9], [5.0, -20.6, 1.0]]) S[1].push({ x, z, y: H(x, z) - .08, s, a: r() * 6 }); for (let i = 0; i < 16; i++) { const a = rr(-3.0, -.14), q = rr(30, 78); Fr.push({ x: cos(a) * q * 1.1, z: sin(a) * q, y: land(cos(a) * q * 1.1, sin(a) * q) - .4, s: rr(1.4, 3.2), a: r() * 6 }); }
    scene.add(many(geo.pRock0, mat, S[0]), many(geo.pRock1, mat, S[1]), many(geo.pRockf, mat, Fr, false)); }
  const log = put('pLog', LOG[0], LOG[1], -.42, 1.0, -.06); w.hide.push({ o: log, r: 1.2 });
  const BL = [[-13.0, 8.4, .92, 0], [3.4, 8.4, .82, 1], [-7.2, 3.0, .74, 1], [12.4, 4.8, .9, 0]].map(([x, z, s, k]) => put('pBloom' + k, x, z, r() * 6, s, -.03));

  // ---- the nest: a ring of earth, six eggs
  const nest = put('pNest', NEST[0], NEST[1], .4, 1.06, -.02), eggs = [[0, .06, 0], [.40, .16, 1], [-.36, .24, 1], [.10, .52, 0], [-.16, -.40, 1], [.42, -.30, 0]].map(([x, z, k], i) => { const h = new T.Group(), o = mesh(geo['pEgg' + k]); h.position.set(x, .06, z); h.rotation.set(.16 * z * 2, i * 1.3, -.32 * x); o.position.y = 0; o.scale.setScalar(.98); h.add(o); nest.add(h); return o; }); w.nest = nest; w.eggs = eggs; w.hide.push({ o: nest, r: 1.2 });

  // ---- young ferns that unroll
  const curl = [[-6.4, 6.4, 1.0, .3], [4.0, 1.4, .92, 1.2], [-8.2, -3.0, .95, 2.2], [11.4, 7.2, .95, 4.1]].map(([x, z, s, a]) => { const g = new T.Group(), n = 6, one = leaves({ n: 1, len: 1.25, hi: .88, low: .88, bend: .62, M: 14, wide: .26, thick: .036, teeth: 4, cols: ['#4d9a3c', '#c4e368'] }), parts = []; for (let i = 0; i < n; i++) { const h = new T.Group(), roll = mesh(geo.pRoll), leaf = mesh(one, stiff); h.rotation.y = i / n * PI * 2 + .3 * sin(i * 5); h.add(roll, leaf); g.add(h); parts.push([roll, leaf, i]); } const under = mesh(leaves({ n: 9, len: .8, hi: .5, low: .05, bend: .5, M: 9, wide: .26, thick: .034, cols: ['#3b7a3e', '#9ccc58'] }), low); g.add(under); g.position.set(x, H(x, z) - .02, z); g.rotation.y = a; g.scale.setScalar(s); scene.add(g); return { g, parts, t: -99, x, z }; });

  // ---- light of the night, dragonflies
  const glowS = new T.PointLight('#7fd8ff', 0, 11, 1.2), glowN = new T.PointLight('#ffc98a', 0, 8, 1.3); glowS.position.copy(mouth).add(V(0, 1.3, .8)); glowN.position.copy(local(nest, 0, 2.0, 1.0)); scene.add(glowS, glowN);
  { const L = []; for (let i = 0; i < 90 && L.length < 46; i++) { const x = rr(-17, 17), z = rr(-17, 11); L.push([x, max(H(x, z), LEVEL) + rr(.5, 2.2), z]); } const o = glowing(L); o.userData.u.px.value = ctx.low ? 1 : 1.5; scene.add(o); w.waters.push(o); }
  const flyers = [['#1f8fb0', [[-1.0, 1.5, -6.6], [2.8, 1.1, -8.6], [5.4, 1.7, -7.0], [1.4, 2.0, -5.2]]], ['#c8482c', [[8.6, 1.7, 9.4], [6.6, 1.2, 8.6], [11.2, 2.0, 7.8], [9.4, 1.5, 6.9]]]].map(([c, P], i) => { const o = dragonfly(c); o.scale.setScalar(1.25); scene.add(o); return { o, P: P.map(p => V(p[0], max(LEVEL, H(p[0], p[2])) + p[1], p[2])), i, t: -99, d: V(0, 0, 1) }; });

  // ---- things to tap
  const T_ = (id, at, q, act, obj) => { const t = { id, at, r: q, act }; if (obj) t.obj = obj; things.push(t); return t; }, now = () => U.uWind.value.x, last = { smoke: -99, jet: -99, nest: -99, walk: -99, tree: TF.map(() => -99), bloom: BL.map(() => -99) }, foam = ['#ffffff', '#e2fbf2', '#bfeee2'];
  for (const [y, q] of [[11, 15], [19, 9]]) Object.assign(T_('volcano', V(PEAK[0], y, PEAK[1]), q, () => { last.smoke = now(); play('boing1', { vol: .25, rate: .4 }); }), { far: true, air: true }); // far, air, on: for a child on foot, see walk.js
  for (const [x, z] of [[-2.6, -11.6], [2.4, -9.4], [2.6, -13.4], [7.6, -12.2]]) Object.assign(T_('warmLake', V(x, LEVEL, z), 2.3, () => { lu.ring.value.set(x, z, now(), 0); play('drop'); wait(260).then(() => play('drop', { vol: .6, rate: .8 })); for (let i = 0; i < 4; i++) wait(i * 330).then(() => bits.burst('bubble', 6, V(x + rr(-1.2, 1.2), LEVEL + .08, z + rr(-.7, .9)), { col: foam, size: .26, v: .8, s: .3, g: .25, life: 1.7, gap: .08 })); }), { far: true, on: (x, z) => shore(x, z) < 0 });
  Object.assign(T_('hotSpring', local(spring, 0, .7, 0), 1.9, () => { if (now() - last.jet < 6) return; last.jet = now(); play('geyser', { vol: .8 }).then(v => v || play('swish3')); for (let i = 0; i < 11; i++) wait(450 + i * 270).then(() => bits.burst('drop', 7, mouth.clone().add(V(0, 1.6, 0)), { col: foam, size: .12, v: 4.4, s: 1.5, g: -8, life: 1.3, jit: .3 })); }), { air: true });
  TF.forEach((f, i) => { const c = local(f.o, .22, 4.4, 0), act = () => { last.tree[i] = now(); play('swish1'); bits.burst('drop', 12, c, { col: ['#a9cf58', '#6fa23f', '#d5e57c'], size: .10, v: .4, s: 1.7, g: -1.3, life: 2.4, jit: 1.6 }); }; T_('treeFern', c, 2.2 * f.s, act); T_('treeFern', local(f.o, 0, 2.0, 0), 1.0 * f.s, act); });
  curl.forEach(f => T_('fern', V(f.x, f.g.position.y + .5, f.z), 1.15, () => { if (now() - f.t < 7) return; f.t = now(); play('swish0'); wait(700).then(() => play('star1', { vol: .5 })); }));
  STEPS.forEach(([x, z], i) => T_('footprint', V(x, land(x, z) - .12, z), 1.1, () => { if (now() - last.walk < 5) return; last.walk = now(); STEPS.forEach((s, j) => wait(j * 520).then(() => { const k = STEPS.length - 1 - j; play('drop', { vol: .75, rate: .42 }); const p = V(STEPS[j][0], land(STEPS[j][0], STEPS[j][1]) + .1, STEPS[j][1]); bits.burst('puff', 9, p, { col: ['#e2bd8a', '#cda271'], size: .26, v: .8, s: 1.7, g: -1, life: 1.0, jit: .6 }); if (wet.some(q => hypot(q.position.x - p.x, q.position.z - p.z) < .2)) { const q = wet.find(q => hypot(q.position.x - p.x, q.position.z - p.z) < .2); q.material.uniforms.ring.value.set(p.x, p.z, now(), 0); bits.burst('drop', 10, p, { col: foam, size: .10, v: 2.4, s: 1.2, g: -8, life: 1 }); } })); }));
  T_('dinoNest', local(nest, 0, .45, 0), 1.6, () => { if (now() - last.nest < 3.4) return; last.nest = now(); eggs.forEach((_, i) => wait(150 + i * 330).then(() => play('tick', { vol: .6, rate: .8 + .08 * i }))); hatch(); });
  flyers.forEach(f => T_('dragonfly', V(0, 0, 0), .95, () => { if (now() - f.t < 4.2) return; f.t = now(); play('swish2', { vol: .5, rate: 1.4 }); bits.burst('star', 8, f.o.position.clone(), { col: ['#9fe8ff', '#ffffff', '#ffe27a'], size: .13, v: 1, s: .9, g: -.8 }); }, f.o).air = true);
  BL.forEach((o, i) => T_('firstFlowers', local(o, 0, .45, 0), 1.0, () => { last.bloom[i] = now(); play('star1', { vol: .5 }); bits.burst('drop', 10, local(o, 0, .75, 0), { col: ['#fff6ee', '#ffb8d2', '#ffe08a'], size: .10, v: 1.3, s: 1, g: -1.2, life: 1.9, jit: .4 }); }));

  // ---- the dinosaurs, each with a baby
  const mk = stand(ctx, w, H), A = {}, at = k => ({ x: SPOTS[k][0], z: SPOTS[k][1] }), off = (x, z, a, b, q) => hypot(x - a, z - b) > q;
  // where they may go: not into the lake, the spring, the nest, the log and the thick trunks. q: how much room the body needs
  const open = (x, z, q) => shore(x, z) > .5 + q && z < 12.2 - q && off(x, z, NEST[0], NEST[1], 1.7 + q) && off(x, z, SPRING[0], SPRING[1], 2.2 + q) && off(x, z, LOG[0], LOG[1], 1.7 + q) && TF.every(f => off(x, z, f.x, f.z, .6 + q)) && CY.every(f => off(x, z, f.x, f.z, .8 + q)) && curl.every(f => off(x, z, f.x, f.z, .5 + q)) && BL.every(o => off(x, z, o.position.x, o.position.z, .4 + q));
  A.trex = await mk('trex', { ...at('trex'), yaw: -.75, size: 1.62, home: 1.3, baby: 'rexkid', bs: .66, bh: 1.12, ka: 1.2, kd: 1.5 });
  A.trike = await mk('trike', { ...at('trike'), yaw: .55, size: 1.50, home: 1.2, baby: 'trikekid', bs: .64, bh: 1.08, ka: 1.5, kd: 1.5 });
  A.brachio = await mk('brachio', { ...at('brachio'), yaw: .85, size: 2.30, home: 1.2, baby: 'brachkid', bs: .88, bh: 1.10, ka: .1, kd: 1.3 });
  A.stego = await mk('stego', { ...at('stego'), yaw: -.65, size: 1.46, home: 1.1, baby: 'stegkid', bs: .64, bh: 1.12, ka: -.9, kd: 1.5 });
  A.ankylo = await mk('ankylo', { ...at('ankylo'), yaw: .75, size: 1.40, home: 1.1, baby: 'ankykid', bs: .62, bh: 1.08, ka: 1.3, kd: 1.5 });
  for (const f of Object.values(A)) { f.beast.free = (x, z) => open(x, z, f.size * .7); for (const k of f.kids) k.free = (x, z) => open(x, z, .5); }

  // ---------- food
  const food = fetcher(ctx, w), eat = (k, n, s, crumbs, munch, wide) => Object.assign(A[k], { food: food(n, s), crumbs, munch, wide, love: 'dino_two' }); // nobody knows how well they looked after their little ones, so nobody says "mommy"
  eat('trex', 'f_meat', 1.05, ['#e2604a', '#ffb09a'], .75, 1.25); eat('trike', 'f_cycad', .95, ['#4f9a5c', '#a8d678'], .8, 1.15); eat('brachio', 'f_twig', 1.25, ['#3f7f4a', '#a4cc5c'], .75, 1.1); eat('stego', 'f_fern', .95, ['#5fa845', '#b6e06a'], .85, 1.35); eat('ankylo', 'f_bloomleaf', .85, ['#7cc44e', '#ffcf40'], .9, 1.35);

  // ---------- what makes each one special
  const dust = (p, n = 10, k = 1) => bits.burst('puff', n, p, { col: ['#e2bd8a', '#cda271'], size: .34 * k, v: 1.0 * k, s: 2.0 * k, g: -1, life: 1.0, jit: .5 * k }), stay = b => b.held && b.face != null, up = (s, a, b) => s > a && s < b ? sin((s - a) / (b - a) * PI) : 0;
  // T. rex stamps with its big feet and waves its tiny arms. The little one does the same, a moment later
  const stomp = (b, late) => { const N = 6, T0 = .55 + late, D = .68; let down = 0; return b.do('stomp', T0 + N * D + .5, (q, s, B, t) => {
    const u = (s - T0) / D, i = floor(u), on = ease(0, .4, s) * (1 - ease(T0 + N * D, T0 + N * D + .5, s)); if (u > 0 && i < N) { const g = i % 2 ? 'R' : 'L', k = up(u - i, 0, .72); B['b1' + g].rotation.x -= .62 * k; B['b2' + g].rotation.x += .42 * k; q.roll += (i % 2 ? 1 : -1) * .06 * k; q.pitch -= .04 * k; if (u - i > .72 && down <= i) { down = i + 1; const c = q.pos, y = q.yaw, w_ = (i % 2 ? -1 : 1) * .22 * q.scale; dust(V(c.x + cos(y) * w_ + sin(y) * .3 * q.scale, c.y + .08, c.z - sin(y) * w_ + cos(y) * .3 * q.scale), late ? 4 : 11, late ? .5 : 1); play('drop', { vol: late ? .35 : 1, rate: late ? .75 : .38 }); } }
    for (const [n, g] of [['L', 1], ['R', -1]]) { B['f1' + n].rotation.x -= (.55 + .35 * sin(t * 11 + g)) * on; B['f2' + n].rotation.x += .3 * sin(t * 11 + g + 1) * on; } B.head.rotation.z += .07 * sin(s * PI / D) * on; }); };
  A.trex.special = async b => { await Promise.all([stomp(b, 0), stomp(A.trex.kids[0], .3)]); b.p.jaw = .5; await wait(500); b.p.jaw = 0; };
  // Triceratops lowers its head, and its three horns shine one after the other while somebody counts
  const HORN = [[.232, 1.70, 1.56], [-.232, 1.70, 1.56], [0, 1.255, 1.58]];
  A.trike.special = async b => { const B = b.b; b.p.nod = .16; await wait(2900); for (let i = 0; i < 3 && stay(b); i++) { const p = V(...HORN[i]).sub(V(0, 1.10, .92)); B.head.updateWorldMatrix(true, false); bits.burst('star', 14, B.head.localToWorld(p), { col: ['#fff3b0', '#ffd23a', '#ffffff'], size: .24, v: .9, s: .9, g: -.4, life: 1.2 }); play(['dino_one', 'dino_two_', 'dino_three'][i], { vol: 1.2 }); play('star1', { vol: .35, rate: 1 + .16 * i }); b.p.look = [.22, -.22, 0][i]; await wait(1050); } b.p.look = b.p.nod = 0; if (stay(b)) b.cheer(); await wait(300); };
  // Brachiosaurus bends down to the child, then stretches as high as it can and picks leaves up there
  A.brachio.special = async b => {
    const m = V(), twig = mesh(geo.f_twig), l = b.b.jaw.userData.lip || [0, 0, .3]; twig.visible = false; twig.scale.setScalar(.34); twig.position.set(l[0] - .12, l[1] - .03, l[2] - .02); twig.rotation.set(0, 0, -1.4); b.b.head.add(twig);
    b.p.neck = .62; b.p.nod = -.25; await wait(1700); play('swish1', { vol: .5 }); b.p.neck = -.10; b.p.nod = -.12; await wait(1500); b.p.jaw = .8; await wait(300);
    twig.visible = true; b.p.jaw = .15; b.p.nod = .15; play('swish2'); for (let i = 0; i < 3; i++) { b.mouth(m); bits.burst('drop', 9, m, { col: ['#3f7f4a', '#a4cc5c', '#6fa23f'], size: .15, v: .6, s: 1.3, g: -2.2, life: 2, jit: .5 }); play('crunch', { vol: .4, rate: .75 }); b.p.jaw = i % 2 ? .15 : .4; twig.scale.setScalar(.34 - .09 * i); await wait(480); }
    b.b.head.remove(twig); b.p.jaw = b.p.nod = b.p.neck = 0; await wait(500);
  };
  // Stegosaurus turns once round and shows its plates: they sparkle from the neck to the tail, with a tone for each
  A.stego.special = async b => { let n = 0; await b.do('show', 5.4, (q, s, B, t) => { q.spin = PI * 2 * ease(.1, 5.2, s); q.speed = max(q.speed, .22 * up(s, .1, 5.2)); B.body.rotation.z += .05 * sin(t * 13) * up(s, .8, 4.8); if (s > 1.0 + n * .30 && n < 11) { const u = n / 10, z = lerp(.80, -1.55, u), y = 1.42 + .62 * exp(-(((u - .5) / .3) ** 2)); bits.burst('star', 6, q.root.localToWorld(V(n % 2 ? .1 : -.1, y, z)), { col: ['#ffb45a', '#fff0b0', '#ff7a4a'], size: .22, v: .8, s: .7, g: -.5, life: 1.1 }); play('star1', { vol: .30, rate: .7 + .09 * n }); n++; } }); };
  // Ankylosaurus turns its back to the child and swings its club: left, right, and down on the ground
  A.ankylo.special = async b => { const k = A.ankylo.kids[0], sg = A.ankylo.side || 1, tip = V(); let hit = 0, w0 = 0; await b.do('club', 5.2, (q, s, B) => {
    q.spin = sg * 2.15 * ease(0, .95, s) * (1 - ease(4.4, 5.2, s)); const sw = s < 3.1 ? sin((s - .7) * 3.9) * ease(.7, 1.1, s) * (1 - ease(2.8, 3.1, s)) : 0, lift = ease(3.0, 3.45, s) * (1 - ease(3.55, 3.70, s)); q.wag = .62 * sw; B.tail.rotation.x += .42 * lift; B.spare.rotation.x += .30 * lift; B.tip.rotation.x += .16 * lift; q.roll += .05 * sw;
    if (w0 && abs(sw) > .5 && Math.sign(sw) !== w0) { w0 = Math.sign(sw); play('swish3', { vol: .55, rate: .75 }); } else if (!w0 && s > .8) { w0 = -1; }
    if (s > 3.70 && !hit) { hit = 1; q.root.updateMatrixWorld(true); B.tip.localToWorld(tip.set(0, -.1, -.7)); tip.y = H(tip.x, tip.z) + .1; dust(tip, 22, 1.3); play('drop', { vol: 1.3, rate: .30 }); play('snap', { vol: .3, rate: .5 }); k.cheer(); } }); b.wag = 0; };

  // ---------- one egg hatches. A tap on the nest wakes it: after a few seconds the shell breaks and somebody very small climbs out
  const small = (await mk('brachkid', { x: NEST[0], z: NEST[1], yaw: .3, size: .27, home: .9 })).beast, ME = [-5.6, 8.3]; small.b.head.scale.setScalar(1.3); small.free = (x, z) => open(x, z, .1); w.extras.push(small); w.small = small;
  // the shell in two pieces, with a jagged edge
  const half = top => { const g = geo.pEgg0.clone(), p = g.attributes.position, ix = g.index.array, I = []; for (let i = 0; i < ix.length; i += 3) { let y = 0, a = 0; for (let j = 0; j < 3; j++) y += p.getY(ix[i + j]) / 3; a = atan2(p.getX(ix[i]), p.getZ(ix[i])); if (y > .30 + .045 * Math.sign(sin(a * 7)) === top) I.push(ix[i], ix[i + 1], ix[i + 2]); } g.setIndex(I); return g; }, shellMat = paint({ side: T.DoubleSide });
  const shell = [false, true].map(top => { const o = mesh(half(top), shellMat); o.visible = false; nest.add(o); return o; }), cap0 = V(.62, .68, .66), E = 3, EP = eggs[E].parent.position;
  const lie = () => { eggs[E].visible = false; shell[0].visible = shell[1].visible = true; shell[0].position.copy(EP); shell[1].position.copy(cap0); shell[1].rotation.set(2.7, .4, .3); };
  if (born) { lie(); small.place(ME[0], ME[1], .3, .9); } else { small.scale = 1e-4; small.held = true; } // too small to be seen until then
  let out = born; small.root.updateMatrixWorld(true); T_('littleDino', V(0, .3, 0), .62, () => { if (!out) return; small.cheer(); play('brachio', { vol: .35, rate: 1.9 }); bits.burst('heart', 5, small.pos.clone().add(V(0, .9, 0)), { size: .13, v: 1, s: .4, g: -.4 }); }, small.root); { const q = things[things.length - 1]; Object.defineProperty(q, 'r', { get: () => out ? .62 : 1e-6 }); q.gone = () => !out; q.air = true; }
  let egg = -1; const nestAt = () => local(nest, EP.x, 0, EP.z);
  async function hatch() {
    if (born) return; born = true; w.rest = true; /* the view does not wander off meanwhile */ await wait(600); const line = snd.voice; await wait(3700); egg = E; for (let i = 0; i < 3; i++) { play('tick', { vol: .8, rate: .7 + .15 * i }); await wait(420); } egg = -1;
    lie(); shell[1].position.copy(EP); shell[1].rotation.set(0, 0, 0); play('snap', { vol: .7, rate: 1.1 }); const c = nestAt(); bits.burst('star', 12, c.clone().add(V(0, .8, 0)), { col: ['#ffe27a', '#ffffff', '#f8e6c4'], size: .16, v: 1.5, s: 1.0, g: -1 }); if (snd.voice === line && !ctx.focus()) say('dino_hatch'); // not while the child is listening to something else
    small.x = c.x; small.z = c.z; small.yaw = .25; small.scale = .27; const base = c.y - H(c.x, c.z), y0 = .06;
    // it looks out of the shell with the other half on its head, shakes it off, and hops out over the edge of the nest
    await small.do('peek', 3.4, (q, s) => { q.x = c.x; q.z = c.z; q.yaw = .25; const g = ease(0, .7, s); q.show = lerp(.30, .66, g); q.lift = base + y0 + .10 * g; q.p.look = .5 * sin(s * 2.6); const f = ease(1.9, 2.6, s); if (f <= 0) shell[1].position.set(EP.x, .06 + .36 * g + .02 * sin(s * 9), EP.z), shell[1].rotation.set(0, 0, .18 * sin(s * 5)); else { shell[1].position.set(lerp(EP.x, cap0.x, f), lerp(.42, cap0.y, f * f) + .35 * sin(f * PI), lerp(EP.z, cap0.z, f)); shell[1].rotation.set(2.7 * f, .4 * f, .3 * f); } });
    small.p.look = 0; play('pop1'); const L = 1.7; await small.do('out', L, (q, s) => { const u = s / L; q.show = lerp(.66, 1, ease(0, .8, u)); q.x = lerp(c.x, ME[0], u); q.z = lerp(c.z, ME[1], u); q.yaw = lerp(.25, atan2(ME[0] - c.x, ME[1] - c.z), min(1, u * 3)); q.speed = .5; q.lift = lerp(base, 0, ease(.3, 1, u)) + .75 * sin(u * PI) ** .8; }); small.x = small.hx = ME[0]; small.z = small.hz = ME[1]; out = true; small.held = false; small.cheer(); play('giggle', { vol: .4, rate: 1.2 }); bits.burst('heart', 9, small.pos.clone().add(V(0, .9, 0)), { size: .16, v: 1.2, s: .7, g: -.4, gap: .1 }); await wait(4000); w.rest = false;
  }

  const p1 = V(0, 0, 0), HOVER = 2.6, DART = .7;
  w.tick = (dt, t) => {
    const n = w.n; { const s = t - last.smoke, k = s < 9 ? ease(0, 1.2, s) * (1 - ease(5, 9, s)) : 0; smoke.userData.u.k.value = 1 + 1.5 * k; }
    { const s = t - last.jet, k = s < 5 ? ease(.25, .9, s) * (1 - ease(3.4, 4.9, s)) : 0; column.visible = k > .01; column.scale.set(1 + .06 * sin(t * 13), max(.01, 3.9 * k * (1 + .07 * sin(t * 9))), 1 + .06 * sin(t * 11)); column.userData.u.k.value = ease(0, .3, k); steam.userData.u.k.value = 1 + 1.0 * k; }
    glowS.intensity = n * 11; glowN.intensity = n * 6;
    TF.forEach((f, i) => { const s = t - last.tree[i], k = s < 2.6 ? (1 - s / 2.6) ** 1.5 : 0; f.o.rotation.z = .045 * k * sin(s * 11); f.top.rotation.y = .05 * k * sin(s * 9 + 1); });
    for (const f of curl) { const s = t - f.t; for (const [roll, leaf, i] of f.parts) { const e = s < 9 ? ease(.1 + i * .12, 1.5 + i * .12, s) * (1 - ease(6.4 + i * .1, 8.0 + i * .1, s)) : 0, b = i * 1.0 + t; roll.scale.setScalar(max(.001, (.74 + .10 * sin(i * 3)) * (1 - ease(.25, .8, e)))); leaf.scale.setScalar(max(.001, ease(.15, 1, e))); leaf.visible = e > .15; roll.visible = e < .8; roll.rotation.z = .03 * sin(b * 1.2); } }
    { const s = t - last.nest; eggs.forEach((o, i) => { const u = s - .15 - i * .33, k = u > 0 && u < 1.1 ? 1 - u / 1.1 : 0; o.rotation.z = .24 * k * sin(u * 17); o.rotation.x = .10 * k * sin(u * 13); }); if (egg >= 0) { eggs[egg].rotation.z = .20 * sin(t * 24); eggs[egg].rotation.x = .10 * sin(t * 19); } }
    BL.forEach((o, i) => { const s = t - last.bloom[i], b = o.userData.s ??= o.scale.x; o.scale.setScalar(b * (1 + (s < 1.4 ? .16 * sin(s / 1.4 * PI) : 0))); });
    for (const f of flyers) { const cyc = HOVER + DART, u = t / cyc + f.i * .4, k = floor(u), s = (u - k) * cyc, a = f.P[k % f.P.length], b = f.P[(k + 1) % f.P.length], e = ease(HOVER, cyc, s), o = f.o, q = t - f.t; p1.lerpVectors(a, b, e); p1.y += .06 * sin(t * 3.1 + f.i); p1.x += .05 * sin(t * 2.3); if (q < 4) { const g = ease(0, .6, q) * (1 - ease(3.2, 4, q)); p1.x += sin(q * 4.7) * 1.0 * g; p1.y += (.55 + .35 * sin(q * 3.1)) * g; p1.z += (1 - cos(q * 4.7)) * .6 * g; } const dx = p1.x - o.position.x, dz = p1.z - o.position.z; if (hypot(dx, dz) > .5 * dt) f.d.lerp(V(dx, 0, dz).normalize(), min(1, dt * 7)); o.position.copy(p1); o.rotation.set(.10, atan2(f.d.x, f.d.z), .05 * sin(t * 2)); for (const [h, g, z] of o.userData.wings) h.rotation.z = g * (.10 + .34 * sin(t * 46 + z * 20)); }
  };
  // where a child on foot cannot go: the lake, the hot spring, the nest, and the outside
  const edge = (x, z) => hypot(x * .85, z) > 20.5 || shore(x, z) < -.35 || hypot(x - SPRING[0], z - SPRING[1]) < 1.5 || hypot(x - NEST[0], z - NEST[1]) < 1.5;
  return Object.assign(w, { animals: A, H, top: (x, z) => shore(x, z) < 0 ? LEVEL : w.H(x, z), shore, edge, soil, steps: STEPS, view: { at: V(0, 2.4, -2.6), dist: 26, tall: 34, pitch: .215, up: .06, rise: 1.8, x: [-12, 13], z: [-7, 3] }, amb: 'amb_dino', morning: 'star1' });
}
