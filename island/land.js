// The island: one shape of land for every place on it, the sea, the railway, the train, and light far-away versions of the places.
// Every place (farm, savanna...) is an ordinary world file from the parent folder. It keeps its own centre and faces the sea (+z); dress() sets it into the island.
import * as T from 'three';
import { U, paint, many, seed, r, rr, clamp, lerp, ease, turn } from '../core.js';
const { sin, cos, PI, min, max, abs, hypot, atan2, exp, sqrt } = Math, V = (x, y, z) => new T.Vector3(x, y, z);
export const RING = 61, TRACK = 78, SEA = -1.7; // how far the places and the railway are from the mountain
export const PLACES = ['farm', 'desert', 'savanna', 'jungle', 'beach', 'ice'], N = PLACES.length, STEP = PI * 2 / N;
export const angle = i => i * STEP, mids = PLACES.map((_, i) => (i + .5) * STEP);
// a spot in a place -> the same spot on the island
export const toIsland = (i, x, z) => { const a = angle(i), c = cos(a), s = sin(a); z += RING; return [x * c + z * s, -x * s + z * c]; };

// ---------- the shape of the land
const h1 = (x, z) => { const q = sin(x * 127.1 + z * 311.7) * 43758.5453; return q - Math.floor(q); }, n2 = (x, z) => { const i = Math.floor(x), j = Math.floor(z); let a = x - i, b = z - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return lerp(lerp(h1(i, j), h1(i + 1, j), a), lerp(h1(i, j + 1), h1(i + 1, j + 1), a), b); }, fb = (x, z) => n2(x, z) * .55 + n2(x * 2.1 + 5, z * 2.1) * .3 + n2(x * 4.3, z * 4.3 + 9) * .15;
export const coast = t => 95 + 2.6 * sin(3 * t + 1) + 1.8 * sin(5 * t + .4) + 1.1 * sin(11 * t + 2);
const spur = (x, z, q) => { let h = 0; for (const m of mids) { const s = sin(m), c = cos(m), al = x * s + z * c, ac = x * c - z * s; if (al < 0) continue; h = max(h, exp(-((ac / 5.4) ** 2)) * ease(14, 30, q) * (1 - ease(82, 92, q)) * (5.2 + 4.5 * n2(x * .22, z * .22))); } return h; };
export function height(x, z) {
  const q = hypot(x, z), t = atan2(x, z), n = fb(x * .09 + 20, z * .09 + 20); let y = .05 + (n - .5) * .9;
  if (q < 30) { const u = clamp(1 - q / 29), rg = abs(sin(t * 4 + 1.3 + q * .05)) * .5 + abs(sin(t * 7 + 2 - q * .08)) * .3 + n2(x * .3, z * .3) * .35; y += 27 * u ** 1.45 * (.74 + .42 * rg) + 1.6 * ease(0, .3, u) * (n2(x * .5, z * .5) - .5); }
  y += spur(x, z, q) * ease(3.3, 5.6, abs(q - TRACK)); y = lerp(y, .02, 1 - ease(2.6, 5, abs(q - TRACK)));
  const c = coast(t); return lerp(y, -7, ease(c - 7, c + 11, q));
}
const col = a => a.map(c => new T.Color(c)), GR = { farm: col(['#6fae3f', '#97c94f', '#4f9238']), desert: col(['#eebf78', '#f7d79a', '#dba05a']), savanna: col(['#d9ab4c', '#ecc966', '#b98f3e']), jungle: col(['#3f8a34', '#6fb23f', '#2f6f30']), beach: col(['#a9cf6a', '#d8cf8a', '#8cc45a']), ice: col(['#f4f8ff', '#ffffff', '#cfe0f2']) };
const rock = new T.Color('#8f8a86'), rock2 = new T.Color('#6f6a6c'), snow = new T.Color('#fbfdff'), sand = new T.Color('#f0dba4'), wet = new T.Color('#c9b98c'), gravel = new T.Color('#b9a88c'), tmp = new T.Color(), tm2 = new T.Color();
const lawn = (p, x, z, c) => { const g = GR[PLACES[p]], n = fb(x * .13, z * .13) * 2 - 1; return c.copy(g[0]).lerp(n > 0 ? g[1] : g[2], min(1, abs(n) * 1.8)); };
export function colour(x, z, c, y = height(x, z)) {
  const q = hypot(x, z), t = atan2(x, z), f = ((t / STEP) % N + N) % N, a = Math.round(f) % N, u = f - Math.round(f), b = (a + (u > 0 ? 1 : N - 1)) % N, d = (.5 - abs(u)) * STEP * q; // d: how far from the border with the next place
  lawn(a, x, z, c); if (d < 5) c.lerp(lawn(b, x, z, tmp), .5 * (1 - ease(-1, 5, d)));
  const cold = a === PLACES.indexOf('ice') ? 1 : 0, st = clamp((spur(x, z, q) > 1.2 ? .55 : 0) + ease(2.5, 6, y) * (q < 30 ? 1 : .35)); tm2.copy(rock).lerp(rock2, n2(x * .6, z * .6)); if (st) c.lerp(tm2, st * (1 - cold * .5)); if (q < 30) c.lerp(snow, ease(12, 15.5, y + 3 * n2(x * .4, z * .4)));
  if (!cold) { c.lerp(sand, 1 - ease(-.7, .0, y)); c.lerp(wet, 1 - ease(-1.9, -1.2, y)); } if (abs(q - TRACK) < 3) c.lerp(gravel, (1 - ease(1.5, 2.3, abs(q - TRACK))) * .9); return c;
}
function earth() { // the whole island, for the view from above
  const A = 300, B = 120, P = [], C = [], I = [], c = new T.Color(); for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const t = i / A * PI * 2, q = 114 * (j / B) ** .92, x = sin(t) * q, z = cos(t) * q, y = height(x, z); P.push(x, y, z); colour(x, z, c, y).toArray(C, C.length); if (i && j) { const k = j * (A + 1) + i; I.push(k - A - 2, k - 1, k, k - A - 2, k, k - A - 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 })); m.receiveShadow = true; return m;
}
function sea() { const rs = []; for (let j = 0; j <= 46; j++) rs.push(85 + j * .88); rs.push(126, 136, 150, 175, 220, 300, 420); return seaOf((x, z, q) => q > 124 ? 6 : SEA - height(x, z), SEA, (t, q) => [sin(t) * q, cos(t) * q], rs); }
// water in rings round a piece of land. depth(x, z, q): how deep it is there, at(t, q): the spot at angle t on ring q
export function seaOf(depth, level, at, rs) {
  const A = 200, P = [], D = [], I = []; rs.forEach((q, j) => { for (let i = 0; i <= A; i++) { const [x, z] = at(i / A * PI * 2, q); P.push(x, 0, z); D.push(depth(x, z, q)); if (i && j) { const k = j * (A + 1) + i; I.push(k - A - 2, k - 1, k, k - A - 2, k, k - A - 1); } } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('dep', new T.Float32BufferAttribute(D, 1)); g.setIndex(I);
  const m = new T.ShaderMaterial({ transparent: true, uniforms: { t: U.uWind, n: { value: 0 }, far: { value: new T.Vector2(120, 330) }, haze: { value: new T.Color('#cfe4ea') } }, vertexShader: 'attribute float dep;varying float d,z;varying vec3 p,w;void main(){d=dep;p=position;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;vec4 v=viewMatrix*q;z=-v.z;gl_Position=projectionMatrix*v;}', fragmentShader: `varying float d,z;varying vec3 p,w;uniform vec2 t,far;uniform float n;uniform vec3 haze;float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.55+n2(p*2.1+3.7)*.3+n2(p*4.3+9.)*.15;}
  void main(){float a=t.x;vec3 c=mix(vec3(.45,.90,.86),vec3(.10,.60,.80),smoothstep(.0,2.2,d));c=mix(c,vec3(.04,.36,.66),smoothstep(1.8,6.5,d));
  vec3 e=normalize(cameraPosition-w);vec2 q=p.xz*.55;float x1=fb(q+vec2(a*.35,a*.22)),x2=fb(q+vec2(.35,0.)+vec2(a*.35,a*.22)),x3=fb(q+vec2(0.,.35)+vec2(a*.35,a*.22));vec3 nn=normalize(vec3((x1-x2)*1.1,1.,(x1-x3)*1.1));float fr=pow(1.-max(0.,dot(nn,e)),4.);c=mix(c,vec3(.72,.89,.97),fr*.55);c+=vec3(1.,.97,.85)*pow(max(0.,dot(reflect(-e,nn),normalize(vec3(-.5,.6,.45)))),60.)*.55;c+=(x1-.5)*.16;
  float s=sin(d*3.6-a*1.25+fb(p.xz*.22)*7.);float foam=smoothstep(.62,.9,s*.5+.5)*(1.-smoothstep(.25,1.7,d))*smoothstep(.35,.6,fb(p.xz*1.7+a*.08));foam=max(foam,(1.-smoothstep(.02,.30,d+.10*sin(a*1.1+p.x*.3+p.z*.2)))*.9);foam=max(foam,smoothstep(.80,.86,fb(p.xz*.55+vec2(a*.12,0.)))*.35);c=mix(c,vec3(1.),foam);
  c*=mix(vec3(1.),vec3(.16,.24,.44),n);c=mix(c,haze,smoothstep(far.x,far.y,z)*.92);gl_FragColor=vec4(c,mix(.62,.97,smoothstep(-.1,1.5,d))*smoothstep(-.35,.02,d));
  #include <colorspace_fragment>
  }` }); m.uniforms.haze.value.convertLinearToSRGB(); const o = new T.Mesh(g, m); o.position.y = level; o.frustumCulled = false; return o;
}

// a dune: a long gentle slope up to a sharp bent crest, and a short steep side. About 14 steps wide and 2.6 high
function dune() {
  const A = 22, B = 12, K = 8, P = [], C = [], I = [], c = new T.Color(); for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) {
    const u = i / A * 2 - 1, o = sqrt(max(0, 1 - u * u)), top = 2.6 * o ** 1.5, crest = -.6 + 3.4 * u * u + .35 * sin(u * 5), back = crest - 6.5 * o, foot = crest + top * 1.9, t = j <= K ? j / K : (j - K) / (B - K);
    P.push(u * 7, j <= K ? top * (.35 * t + .65 * t * t * (3 - 2 * t)) : top * (1 - t) ** 1.1, j <= K ? lerp(back, crest, t) : lerp(crest, foot, t)); c.copy(GR.desert[j <= K ? 0 : 2]).lerp(GR.desert[j <= K ? 1 : 0], j <= K ? t * .9 : .35 + .65 * t); C.push(c.r, c.g, c.b, 1); if (i && j) { const k = j * (A + 1) + i; I.push(k - A - 2, k - 1, k, k - A - 2, k, k - A - 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 4)); g.setIndex(I); g.computeVertexNormals(); return g;
}
// a light coconut palm for the beach: a trunk that leans and ten bent leaves that can be seen from both sides. Fewer triangles than iPalm
function coco() {
  const P = [], C = [], I = [], c = new T.Color(), bark = new T.Color('#8a7258'), pale = new T.Color('#c9b28e'), g1 = new T.Color('#3c8a38'), g2 = new T.Color('#a4d052'), at = t => V(1.1 * t ** 1.8, 5.2 * t - .3, 0), put = (p, k) => { P.push(p.x, p.y, p.z); C.push(k.r, k.g, k.b, .8); return P.length / 3 - 1; };
  for (let j = 0; j <= 7; j++) for (let i = 0; i <= 5; i++) { const t = j / 7, a = i / 5 * PI * 2, q = lerp(.24, .13, t) + (j ? 0 : .12), p = at(t); put(V(p.x + sin(a) * q, p.y, cos(a) * q), c.copy(bark).lerp(pale, j % 2 ? .75 : .2)); if (i && j) { const k = j * 6 + i; I.push(k - 7, k - 6, k, k - 7, k, k - 1); } }
  const top = at(1); for (let i = 0; i < 10; i++) { const a = i * 2.4, e = i % 3 === 0 ? .95 : i % 3 === 1 ? .55 : .15, L = 2.9, out = V(sin(a), 0, cos(a)), side = V(cos(a), 0, -sin(a)); let o = null; for (let j = 0; j <= 5; j++) { const t = j / 5, m = top.clone().addScaledVector(out, L * t * Math.cos(e) * (1 - .1 * t)).add(V(0, L * (t * sin(e) - .62 * t * t), 0)), w = .62 * sin(PI * clamp(t * .86 + .10)) ** .7, d = V(0, -.42 * w, 0); c.copy(g1).lerp(g2, .15 + .6 * t); const r3 = [put(m, c), put(m.clone().addScaledVector(side, w).add(d), c.lerp(g2, .35)), put(m.clone().addScaledVector(side, -w).add(d), c)]; if (o) for (const [x, y] of [[0, 1], [2, 0]]) { const f = [o[x], o[y], r3[y], o[x], r3[y], r3[x]]; I.push(...f, f[0], f[2], f[1], f[3], f[5], f[4]); } o = r3; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 4)); g.setIndex(I); g.computeVertexNormals(); { const n = g.attributes.normal, q = V(); for (let i = 48; i < n.count; i++) { q.fromBufferAttribute(g.attributes.position, i).sub(top).normalize().multiplyScalar(.5).add(V(0, .8, 0)).normalize(); n.setXYZ(i, q.x, q.y, q.z); } } return g; // the leaves take their light from above
}
// a small lake with a wet edge that lies on the ground, only for the view from far away
function pool(p, x, z, R) {
  const A = 32, B = 5, P = [], C = [], I = [], c = new T.Color(), blue = new T.Color('#2f9fc4'), pale = new T.Color('#7fdccb'); for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = i / A * PI * 2, q = R * (j / B) * (1 + .12 * sin(2 * a + 1) + .07 * sin(3 * a)), [X, Z] = toIsland(p, x + sin(a) * q * 1.2, z + cos(a) * q); P.push(X, height(X, Z) + (j < B ? .2 : -.1), Z); c.copy(blue).lerp(pale, ease(.3, .85, j / B)); if (j === B) c.copy(wet); C.push(c.r, c.g, c.b); if (i && j) { const k = j * (A + 1) + i; I.push(k - A - 2, k - 1, k, k - A - 2, k, k - A - 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .25 }));
}

// the beach from far away: sand, the bay with its white edge, and the lighthouse. Only on the map and from the top of the mountain, because the jungle next door has no triangle to spare
const BAY = [-1.5, -6.5, 14, 8.6], inBay = (x, z, more = 0) => hypot((x - BAY[0]) / (BAY[2] + more), (z - BAY[1]) / (BAY[3] + more)) < 1;
function shoreFar(p) {
  const o = new T.Group(), A = 48, c = new T.Color(), c2 = new T.Color(), S = ['#f3dca6', '#fbeac4', '#e3c489'].map(k => new T.Color(k)), W = [[0, '#1c86c4'], [.6, '#2fa9d6'], [.88, '#7fe0dc'], [.94, '#ffffff'], [1, '#ffffff']].map(([q, k]) => [q, new T.Color(k)]);
  const sheet = (rings, at, up, col, rough) => { const P = [], C = [], I = []; rings.forEach((q, j) => { for (let i = 0; i <= A; i++) { const a = i / A * PI * 2, [x, z] = at(a, q), [X, Z] = toIsland(p, x, z), y = height(X, Z); P.push(X, y + up(q), Z); col(q, X, Z, y).toArray(C, C.length); if (i && j) { const k = j * (A + 1) + i; I.push(k - A - 2, k - 1, k, k - A - 2, k, k - A - 1); } } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: rough })); m.receiveShadow = true; o.add(m); };
  const wob = a => 1 + .05 * sin(a * 3 + .6) + .035 * sin(a * 5 + 2);
  sheet([0, .15, .3, .45, .6, .75, .88, 1], (a, q) => [sin(a) * q * 22 * wob(a), cos(a) * q * (cos(a) > 0 ? 13.2 : 19) - .5], q => .12 * (1 - q) + .06, (q, X, Z, y) => { const n = fb(X * .16, Z * .16); c.copy(S[0]).lerp(n > .5 ? S[1] : S[2], min(1, abs(n - .5) * 1.6)); return c.lerp(colour(X, Z, c2, y), ease(.84, 1, q)); }, .95);
  sheet(W.map(w => w[0]), (a, q) => [BAY[0] + sin(a) * q * BAY[2] * wob(a), BAY[1] + cos(a) * q * BAY[3] * wob(a)], () => .34, q => W.find(w => w[0] === q)[1], .3);
  const [X, Z] = toIsland(p, 12.5, -12), y = height(X, Z), part = (r0, r1, h, at, k) => { const m = new T.Mesh(new T.CylinderGeometry(r1, r0, h, 14), new T.MeshStandardMaterial({ color: k, roughness: .7 })); m.position.set(X, y + at + h / 2, Z); m.castShadow = true; o.add(m); }; part(2.0, 1.9, .9, -.3, '#a59c8e'); for (let j = 0; j < 5; j++) part(1.5 - j * .13, 1.37 - j * .13, 1.5, .6 + j * 1.5, j % 2 ? '#fff6e6' : '#e2382f'); part(1.05, 1.05, .2, 8.1, '#3a3f4c'); part(.6, .6, 1.0, 8.3, '#ffe08a'); part(.85, .05, .9, 9.3, '#e2382f'); return o;
}

// ---------- everything that is always there. Made once and carried from place to place
export function island(geo) {
  const root = new T.Group(), mat = paint(), far = [], sprites = []; let bay; root.name = 'island'; geo.iDune = dune(); geo.iCoco = coco(); const land = earth(), water = sea(); root.add(land, water);
  const add = (g, n, L, cast = false) => { if (L.length) { const o = many(geo[n], mat, L, cast); o.frustumCulled = true; g.add(o); } } /* nothing behind the camera is drawn */, spot = (i, x, z, o = {}) => { const [X, Z] = toIsland(i, x, z); return { x: X, z: Z, y: height(X, Z) + (o.dy || 0), a: (o.a ?? r() * 6) + angle(i), s: o.s || 1, c: o.c }; };
  seed(91); const tint = (a = .82) => new T.Color().setHSL(.2, .25, rr(a, 1));
  geo.iKapok.computeBoundingBox(); const top = geo.iKapok.boundingBox.max.y, crown = (L, k) => { for (let j = 0; j < 7; j++) { const a = j * 1.05, q = j < 6 ? 3.1 * k.s : 0; (L.iCanopy ||= []).push({ x: k.x + sin(a) * q, z: k.z + cos(a) * q, y: k.y + top * k.s * (j < 6 ? .93 : 1.0), a: a * 2, s: k.s * 1.55, c: k.c }); } }; // leaves for the tall trees
  // light versions of the places, seen from far away
  PLACES.forEach((p, i) => { const g = new T.Group(); far.push(g); root.add(g); const L = {}, put = (n, x, z, o) => (L[n] ||= []).push(spot(i, x, z, { c: tint(), ...o })), free = (x, z) => { const [X, Z] = toIsland(i, x, z), q = hypot(X, Z); return abs(q - TRACK) > 3.5 && height(X, Z) < 2.4 && height(X, Z) > -.4; }, strew = (n, k, R0, R1, s0, s1, dy = -.1) => { for (let j = 0; j < k; j++) { const a = r() * 6.28, q = rr(R0, R1), x = cos(a) * q * 1.12, z = sin(a) * q; if (free(x, z)) put(n, x, z, { s: rr(s0, s1), dy }); } };
    if (p === 'farm') { put('iBarn', -10, -11.4, { a: .42, dy: .1 }); put('iHouse', 12.6, -14.2, { a: -.45, s: 1.05 }); put('iMill', 2.2, -16.5, { a: .15, s: .95 }); strew('iOak', 9, 10, 24, .8, 1.1); }
    if (p === 'desert') { const c = '#ffffff'; for (const [x, z, s, a] of [[-15, -13, 1.25, .3], [-3, -17, 1.5, -.2], [11, -13, 1.2, .15], [21, -4, 1.0, .5], [-22, -1, 1.1, -.35], [-13, 5, .8, .1], [15, 7, .75, -.3], [1, -7, .9, .25]]) put('iDune', x, z, { s, a, c, dy: -.25 }); g.add(pool(i, 1.5, 4.5, 4.2)); for (const [x, z, s] of [[-3.6, 3.4, 1.2], [-2.6, 7.6, 1.0], [5.6, 6.8, 1.25], [6.6, 3.2, .95], [3.4, .2, 1.1], [-.8, .4, .9]]) put('iPalm', x, z, { s, dy: -.1 }); strew('iRock', 7, 8, 24, .6, 1.3); }
    if (p === 'savanna') { put('iBaobab', 14.4, -11.4, { s: 1.28 }); strew('iAcacia', 9, 7, 24, .9, 1.3); strew('iRock', 8, 5, 20, .7, 1.4); }
    if (p === 'jungle') { strew('iKapok', 6, 6, 21, .75, 1.0); strew('iCanopy', 46, 2, 25, .9, 1.7, 1.2); strew('iPalm', 12, 6, 24, .8, 1.2); strew('iBanana', 12, 4, 22, 1, 1.5); }
    if (p === 'beach') { strew('iCoco', 24, 3, 25, .8, 1.35); strew('iRock', 10, 6, 24, .8, 1.8); root.add(bay = shoreFar(i)); bay.visible = false; for (const n in L) L[n] = L[n].filter(q => { const a = angle(i), x = q.x * cos(a) - q.z * sin(a), z = q.x * sin(a) + q.z * cos(a) - RING; return !inBay(x, z, 1.2) && hypot(x - 12.5, z + 12) > 2.6; }); /* nothing grows in the water */ const uC = ['#ff5a5a', '#ffc53a', '#3aa0e8', '#ff8fc0', '#4fc27a']; for (let j = 0; j < 7; j++) { const x = -13 + j * 4.4, z = 9 + 3 * sin(j * 2.1), [X, Z] = toIsland(i, x, z), y = height(X, Z), u = new T.Group(), top = new T.Mesh(new T.ConeGeometry(1.7, .8, 10, 1, true), new T.MeshStandardMaterial({ color: uC[j % 5], side: T.DoubleSide, roughness: .7 })), pole = new T.Mesh(new T.CylinderGeometry(.06, .06, 2.4, 6), new T.MeshStandardMaterial({ color: '#fff6e0' })); top.position.y = 2.5; pole.position.y = 1.2; u.add(top, pole); u.position.set(X, y, Z); u.rotation.z = .12; g.add(u); } }
    if (p === 'ice') { put('iIgloo', -8, 2, { s: 1.6 }); put('iIgloo', 5, -5, { s: 1.3 }); strew('iSnowrock', 14, 4, 25, 1, 2.6); strew('iBerg0', 4, 14, 24, .5, .8); for (const [x, z, s, n] of [[-14, 44, 1.5, 'iBerg0'], [7, 48, 1.7, 'iBerg1'], [24, 41, 1.1, 'iBerg0'], [-30, 39, 1.2, 'iBerg1']]) { const q = spot(i, x, z, { s }); q.y = SEA - .5; (L[n] ||= []).push(q); } }
    for (const k of L.iKapok || []) crown(L, k); for (const n in L) add(g, n, L[n]); });
  // trees and rocks between the places, in one group for each place: never on the railway or the steep parts
  const wild = PLACES.map(() => { const g = new T.Group(); root.add(g); return g; });
  { const Ls = PLACES.map(() => ({})), put = (i, n, q) => (Ls[i][n] ||= []).push(q), K = { farm: ['iOak', 'iPoplar', 'iOak'], desert: ['iDune', 'iRock', 'iPalm', 'iRock'], savanna: ['iAcacia', 'iAcacia', 'iRock'], jungle: ['iCanopy', 'iPalm', 'iKapok', 'iCanopy', 'iCanopy', 'iPalm', 'iPalm', 'iCanopy'], beach: ['iCoco', 'iCoco', 'iRock'], ice: ['iSnowrock', 'iSnowrock'] }; for (let j = 0; j < 900; j++) { const t = r() * PI * 2, q = rr(27, 93), x = sin(t) * q, z = cos(t) * q, f = ((t / STEP) % N + N) % N, i = Math.round(f) % N, u = (f - Math.round(f)) * STEP, lx = sin(u) * q, lz = cos(u) * q - RING, d = hypot(lx * .85, lz), y = height(x, z), n = K[PLACES[i]][j % K[PLACES[i]].length]; if (d < 27.5 || lz > 8 && abs(lx) < 26 || abs(q - TRACK) < 4.2 || y < -.5 || y > 4.5 || abs(abs(u) - STEP / 2) * q < 9 && abs(q - TRACK) < 9) continue; put(i, n, { x, z, y: y - .15 + (n === 'iCanopy' ? .9 : 0), a: r() * 6, s: rr(.8, 1.35) * (n === 'iKapok' ? .75 : 1), c: n === 'iDune' ? (tint(.72), '#ffffff') : tint(.72) }); } Ls.forEach((L, i) => { for (const k of L.iKapok || []) crown(L, k); for (const n in L) add(wild[i], n, L[n]); }); }
  // ---- railway: two rails, sleepers, a tunnel under each ridge, a station in each place
  { const steel = new T.MeshStandardMaterial({ color: '#c3cad4', metalness: .75, roughness: .32 }), wood = new T.MeshStandardMaterial({ color: '#7d5a3e', roughness: .9 }); for (const d of [-.62, .62]) { const o = new T.Mesh(new T.TorusGeometry(TRACK + d, .075, 6, 360).rotateX(PI / 2), steel); o.position.y = .34; o.receiveShadow = true; root.add(o); } const L = []; for (let j = 0; j < 400; j++) { const t = j / 400 * PI * 2; L.push({ x: sin(t) * TRACK, z: cos(t) * TRACK, y: .16, a: t, s: 1 }); } const im = many(new T.BoxGeometry(2.1, .16, .36), wood, L, false); root.add(im);
    for (const m of mids) { const o = new T.Mesh(geo.iTunnel, mat); o.position.set(sin(m) * TRACK, -.05, cos(m) * TRACK); o.rotation.y = m + PI / 2; o.castShadow = o.receiveShadow = true; root.add(o); }
    PLACES.forEach((_, i) => { const t = angle(i) + STOP, o = new T.Mesh(geo.iStation, mat); o.position.set(sin(t) * (TRACK + 3.0), .02, cos(t) * (TRACK + 3.0)); o.rotation.y = t - PI / 2; o.castShadow = o.receiveShadow = true; wild[i].add(o); }); }
  const clouds = []; for (let j = 0; j < 16; j++) { const t = j * 2.4, q = rr(70, 150); clouds.push({ x: sin(t) * q, z: cos(t) * q, y: rr(34, 48), s: rr(2.2, 4.4), a: rr(-.4, .4) }); } const sky = new T.Group(); add(sky, 'iCloud', clouds); root.add(sky);
  const train = engine(geo, mat); root.add(train.root);
  return { root, far, wild, land, water, bay, sky, train, station: geo.iStation, keep: [mat], tick(dt, t, n) { water.material.uniforms.n.value = n; sky.rotation.y = t * .004; } };
}
export const STOP = 13.8 / TRACK; // where the platform is, 13.8 steps to the right of the middle of a place (radians)

// ---------- the train. at: angle on the ring, dir: +1 or -1, speed in units a second
function engine(geo, mat) {
  const root = new T.Group(), cars = [], W = []; const car = (n, L) => { const o = new T.Group(), m = new T.Mesh(geo[n], mat); m.castShadow = m.receiveShadow = true; o.add(m); for (const [x, z, s] of L) { const w = new T.Mesh(geo.iWheel, mat); w.position.set(x, s, z); w.scale.setScalar(s); w.castShadow = true; o.add(w); W.push([w, s]); } root.add(o); cars.push(o); };
  car('iEngine', [[.66, -1.25, .50], [-.66, -1.25, .50], [.66, -.05, .50], [-.66, -.05, .50], [.64, 1.36, .36], [-.64, 1.36, .36]]); for (const n of ['iWagon0', 'iWagon1', 'iWagon2']) car(n, [[.62, -.95, .36], [-.62, -.95, .36], [.62, .95, .36], [-.62, .95, .36]]);
  const lamp = new T.PointLight('#ffe2a0', 0, 16, 1.2); lamp.position.set(0, 2.2, 3.2); cars[0].add(lamp);
  const t = { root, cars, at: 0, dir: 1, speed: 0, run: 0, puff: 0, lamp, gap: [0, 4.55, 8.35, 12.15],
    set() { t.cars.forEach((o, i) => { const a = t.at - t.dir * t.gap[i] / TRACK, bob = t.speed > .2 ? sin(t.run * 2.2 + i * 1.7) * .022 : 0; o.position.set(sin(a) * TRACK, .42 + bob, cos(a) * TRACK); o.rotation.set(0, a + PI / 2 * t.dir, bob * .35); }); },
    go(dt) { t.at += t.dir * t.speed * dt / TRACK; t.run += t.speed * dt; for (const [w, s] of W) w.rotation.x = t.run / s; t.set(); },
    chimney(v) { return t.cars[0].localToWorld(v.set(0, 3.0, 1.62)); },
    // an open wagon behind the engine, for an animal that goes home: see lost.js
    flat: null, hitch(on) { if (on === !!t.flat?.parent) return; t.flat ??= flatWagon(geo, mat, W); if (on) { root.add(t.flat); cars.splice(1, 0, t.flat); t.gap.push(15.95); } else { t.flat.removeFromParent(); cars.splice(1, 1); t.gap.pop(); } t.set(); } }; t.set(); return t;
}
export const DECK = 1.02; // how high its floor is
function flatWagon(geo, mat, W) {
  const o = new T.Group(), M = c => new T.MeshStandardMaterial({ color: c, roughness: .75 }), wood = M('#d79a5c'), dark = M('#2b2f3a'), red = M('#d8322f'), cream = M('#fff1d6'), box = (w, h, d, m, x, y, z) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; o.add(q); };
  box(1.16, .18, 3.1, dark, 0, .60, 0); box(1.84, .20, 3.3, red, 0, .82, 0); for (let i = 0; i < 9; i++) box(1.74, .08, .33, wood, 0, DECK - .04, (i - 4) * .355); box(.18, .12, .5, dark, 0, .52, 1.8);
  for (const x of [-.86, .86]) { for (const z of [-1.56, 0, 1.56]) box(.09, .46, .09, cream, x, 1.2, z); box(.07, .07, 3.2, cream, x, 1.40, 0); } for (const z of [-1.56, 1.56]) box(1.7, .07, .07, cream, 0, 1.40, z);
  for (const [x, z] of [[.62, -.95], [-.62, -.95], [.62, .95], [-.62, .95]]) { const w = new T.Mesh(geo.iWheel, mat); w.position.set(x, .36, z); w.scale.setScalar(.36); w.castShadow = true; o.add(w); W.push([w, .36]); } return o;
}

// ---------- a wooden bridge, for a place that a river cuts in two. from, to: the two ends (x, z); half: half as wide as the deck; rise: how much it bends up
const BRIDGES = { jungle: [{ from: [1.65, 2.2], to: [7.05, 2.2], half: .95, rise: .34 }] };
export function bridge(w, o) {
  const [ax, az] = o.from, [bx, bz] = o.to, len = hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len, y0 = w.H(ax, az) + .05, y1 = w.H(bx, bz) + .05, g = new T.Group(), top = t => lerp(y0, y1, t) + o.rise * sin(PI * t), H = o.half, m4 = new T.Matrix4(), rnd = i => h1(i, 7);
  const b = { ...o, o: g, len, at(x, z) { const dx = x - ax, dz = z - az; return [dx * ux + dz * uz, dx * -uz + dz * ux]; }, y: d => top(clamp(d / len)) }; // at: how far along it, and how far from its middle line
  g.position.set(ax, 0, az); g.rotation.y = atan2(-uz, ux); const wood = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .85 }), dark = new T.MeshStandardMaterial({ color: '#7a5234', roughness: .9 }), rope = new T.MeshStandardMaterial({ color: '#e2c48c', roughness: .95 }), put = (geo, m, x, y, z) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  const n = Math.round(len / .27), L = []; for (let i = 0; i < n; i++) { const t = (i + .5) / n; L.push({ t, x: t * len, y: top(t) - .045 }); } const pl = new T.InstancedMesh(new T.BoxGeometry(len / n - .035, .09, 1), wood, n), e = new T.Object3D(), c = new T.Color(); L.forEach((q, i) => { e.position.set(q.x, q.y + (rnd(i) - .5) * .012, (rnd(i + 40) - .5) * .06); e.rotation.set(0, (rnd(i + 9) - .5) * .03, Math.atan((top(min(1, q.t + .01)) - top(max(0, q.t - .01))) / (.02 * len))); e.scale.set(1, 1, H * 2 + (rnd(i + 80) - .5) * .12); e.updateMatrix(); pl.setMatrixAt(i, e.matrix); pl.setColorAt(i, c.setHSL(.072 + rnd(i + 3) * .012, .50, .30 + rnd(i + 20) * .09)); }); pl.castShadow = pl.receiveShadow = true; g.add(pl);
  const line = (k, z, dy, r, m, sag = 0) => { const P = []; for (let i = 0; i <= 36; i++) { const t = i / 36; P.push(V(t * len, top(t) + dy - sag * abs(sin(t * 4 * PI)), z)); } put(new T.TubeGeometry(new T.CatmullRomCurve3(P), 48, r, 8), m, 0, 0, 0); };
  for (const s of [1, -1]) { line(0, s * H * .72, -.19, .10, dark); line(1, s * H, .74, .032, rope, .10); line(2, s * H, .42, .026, rope, .08); for (let i = 0; i <= 4; i++) { const t = i / 4, x = clamp(t * len, .08, len - .08); put(new T.CylinderGeometry(.065, .075, 1.25, 10), dark, x, top(t) + .24, s * H); put(new T.SphereGeometry(.088, 12, 8), rope, x, top(t) + .88, s * H); } }
  // nothing grows up through it
  for (const q of w.scene.children) if (q.isInstancedMesh) { let k = 0; for (let j = 0; j < q.count; j++) { q.getMatrixAt(j, m4); const E = m4.elements, [d, a] = b.at(E[12], E[14]); if (E[13] < 2 && d > -.25 && d < len + .25 && abs(a) < H + .25) continue; if (k !== j) { q.setMatrixAt(k, m4); if (q.instanceColor) { q.getColorAt(j, c); q.setColorAt(k, c); } } k++; } if (k !== q.count) { q.count = k; q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true; } }
  w.scene.add(g); return b;
}

// ---------- set a finished world into its spot on the island: i is its number in PLACES
export function dress(w, i, isl) {
  const sc = w.scene, c = new T.Color(), m4 = new T.Matrix4(); let g = null, big = 0; for (const o of sc.children) if (o.isMesh && !o.isInstancedMesh && o.geometry.attributes.color && !o.material.isShaderMaterial) { o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius > big) { big = o.geometry.boundingSphere.radius; g = o; } }
  const mine = (x, z) => 1 - ease(20.5, 28, hypot(x * .85, z)), own = w.H; // 1 in the middle of the place, 0 outside it
  const H = w.H = (x, z) => { const [X, Z] = toIsland(i, x, z), q = abs(hypot(X, Z) - TRACK), k = mine(x, z) * ease(2.6, 5, q); return k > 0 ? lerp(height(X, Z), own(x, z), k) : height(X, Z); };
  { const p = g.geometry.attributes.position, C = g.geometry.attributes.color; for (let j = 0; j < p.count; j++) { const x = p.getX(j), z = p.getZ(j), [X, Z] = toIsland(i, x, z), q = abs(hypot(X, Z) - TRACK), k = mine(x, z) * ease(2.2, 3.4, q); if (k < 1) { const y = height(X, Z); p.setY(j, lerp(y, p.getY(j), mine(x, z) * ease(2.6, 5, q))); colour(X, Z, c, y); C.setXYZ(j, lerp(c.r, C.getX(j), k), lerp(c.g, C.getY(j), k), lerp(c.b, C.getZ(j), k)); } } p.needsUpdate = C.needsUpdate = true; g.geometry.computeVertexNormals(); }
  // things that stood far away in the old world would now stand in the sea or on the rails
  for (const o of [...sc.children]) { if (o === g || o.isLight || o.isPoints || o.material?.isShaderMaterial || o === w.peak) { if (o === w.peak) sc.remove(o); continue; }
    if (o.isInstancedMesh) { let n = 0; for (let j = 0; j < o.count; j++) { o.getMatrixAt(j, m4); const x = m4.elements[12], z = m4.elements[14], [X, Z] = toIsland(i, x, z); if (hypot(x * .85, z) > 27 || abs(hypot(X, Z) - TRACK) < 2.5) continue; if (n !== j) { o.setMatrixAt(n, m4); if (o.instanceColor) { o.getColorAt(j, c); o.setColorAt(n, c); } } n++; } o.count = n; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
    else if (hypot(o.position.x * .85, o.position.z) > 30) sc.remove(o); }
  for (const q of w.things) if (q.id === 'mountain') { q.at.set(0, 17, -RING); q.r = 9; }
  w.bridges = (BRIDGES[PLACES[i]] || []).map(o => bridge(w, o));
  isl.root.position.set(0, 0, -RING); isl.root.rotation.y = -angle(i); isl.root.updateMatrixWorld(true); { const across = (i + N / 2) % N; isl.far.forEach((f, j) => { f.visible = j !== i && j !== across; }); isl.wild.forEach((f, j) => { f.visible = j !== across; }); } /* the place across the island is behind the mountain */ isl.land.visible = false; sc.add(isl.root);
  isl.water.material.uniforms.haze.value.copy(sc.fog.color).convertLinearToSRGB(); isl.water.material.uniforms.far.value.set(sc.fog.near + 20, sc.fog.far + 20);
  const v = w.view; w.view = { ...v, at: V(v.at.x, 3.3, v.at.z + .6), dist: v.dist + 2.5, tall: v.tall + 1, pitch: .19 }; return w;
}
