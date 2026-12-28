// The town: where people live. It is not on the ring. It stands on its own small island in the sea, and the train comes to it over a long bridge.
// Six buildings stand round one road that goes in a loop, with a park in the middle. The buildings are in houses.js, their building blocks in kit.js.
// Like every place it keeps its own centre: +z is the front with the railway and the beach, the big island is far away behind.
import * as T from 'three';
import { U, paint, ground, grass, many, seed, r, rr, clamp, lerp, ease, play, wait } from '../core.js';
import { outdoors } from '../land.js';
import { Kit, material, PLAIN, SLABS, ROAD, PLANKS, STONE, BULB } from './kit.js';
import { TRACK, RING, height, colour, seaOf } from './land.js';
import { HOUSES, HALL } from './houses.js';
import { sideRoad, sideStreet, hill, MOUTH } from './tunnel.js';
import { cat, YARD } from './cat.js';
import { lampPost, bench, picket, bin, BIN, hydrant, signal, busStop, busGlass, fountain, playground, flowerBed, pools } from './street.js';
const { sin, cos, PI, min, max, abs, hypot, atan2, sign } = Math, V = (x, y, z) => new T.Vector3(x, y, z);

// ---------- the plan. Later steps (people, cars) read these too
export const WATER = -3.1;
export const LOOP = { x: 23, z: 10, cz: -2, r: 7, half: 2.8, walk: 2.3 }; // the middle line of the road: half as long, half as deep, its centre, the bend; half the road; how wide the pavement is
export const KERB = .13; // how high the pavement is
export const CROSS = [0, LOOP.cz + LOOP.z]; // the crossing, half as wide as 1.8
export const PLOTS = { // where the middle of the front of each building stands, and which way it looks
  home1: { x: -19.8, z: -19.6, a: .10 }, school: { x: -7.8, z: -20.0, a: 0 }, fire: { x: 5.2, z: -19.0, a: 0 }, hospital: { x: 18.2, z: -19.7, a: -.06 }, shop: { x: -30.8, z: -2.0, a: PI / 2 - .42 }, home2: { x: 31.2, z: -2.2, a: -PI / 2 + .46 } };
export const BUS = { x: -12.6, z: LOOP.cz + LOOP.z + LOOP.half + 2.35 }; // the shelter; the bus stops on the outer lane before it
export const PARK = { fountain: [0, -2], play: [-11.4, -2.1] };
const X0 = LOOP.x - LOOP.r, Z0 = LOOP.z - LOOP.r, ARC = PI / 2 * LOOP.r, LEN = 4 * X0 + 4 * Z0 + 4 * ARC;
export const loopLength = LEN;
// a spot on the road, s steps along its middle line from the front (x = 0) to the right, d steps to the outside. [x, z, direction in which s grows]
export function lane(s, d = 0) {
  s = ((s % LEN) + LEN) % LEN; const out = (x, z, a) => [x + sin(a) * d, z + cos(a) * d + LOOP.cz, a + PI / 2], R = LOOP.r;
  for (const [cx, cz, a, half, first] of [[0, Z0, 0, X0, 1], [X0, 0, PI / 2, Z0], [0, -Z0, PI, X0], [-X0, 0, -PI / 2, Z0], [0, Z0, 0, X0]]) {
    const L = first ? half : half * 2, ux = cos(a), uz = -sin(a), k = first ? 0 : -half; if (s <= L) return out(cx + sin(a) * R + ux * (k + s), cz + cos(a) * R + uz * (k + s), a); s -= L;
    if (s <= ARC) { const b = a + s / R, ex = cx + ux * half, ez = cz + uz * half; return out(ex + sin(b) * R, ez + cos(b) * R, b); } s -= ARC; } return out(0, Z0 + R, 0);
}
// how far a spot is from the middle line of the road: below 0 inside the loop
export const offRoad = (x, z) => { const a = abs(x) - X0, b = abs(z - LOOP.cz) - Z0; return hypot(max(a, 0), max(b, 0)) + min(0, max(a, b)) - LOOP.r; };

// ---------- the ground: flat where the town stands, low hills behind it, a beach all round
const h1 = (x, z) => { const q = sin(x * 91.7 + z * 261.3) * 43758.5453; return q - Math.floor(q); }, n2 = (x, z) => { const i = Math.floor(x), j = Math.floor(z); let a = x - i, b = z - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return lerp(lerp(h1(i, j), h1(i + 1, j), a), lerp(h1(i, j + 1), h1(i + 1, j + 1), a), b); };
const MID = [0, -5], rim = (x, z) => { const a = atan2(x / 49, (z - MID[1]) / 34); return hypot(x / 49, (z - MID[1]) / 34) * (1 + .022 * sin(3 * a + 1) + .016 * sin(5 * a + 2) + .010 * sin(11 * a)); }; // 1 at the edge of the green, about 1.12 at the water
const line = (x, z) => hypot(x, z + RING) - TRACK; // how far from the railway
const hills = (x, z) => ease(-27.5, -34, z) * (1 - ease(.86, 1.02, rim(x, z))) * (1.2 + 2.4 * n2(x * .11 + 3, 1.5));
export const H = (x, z) => { const q = rim(x, z); return lerp(hills(x, z), -9, ease(.97, 1.42, q)) ; };
const C = s => new T.Color(s), g1 = C('#7fb450'), g2 = C('#a0c662'), g3 = C('#669d47'), sandy = C('#f0dba4'), wet = C('#c9b98c'), gravel = C('#b9a88c'), deep = C('#8aa08c');
function tint(x, z, c) {
  const n = n2(x * .16 + 9, z * .16), y = H(x, z), q = rim(x, z); c.copy(g1).lerp(n > .5 ? g2 : g3, abs(n - .5) * 1.5); c.lerp(sandy, ease(.955, 1.005, q + .03 * (n2(x * .5, z * .5) - .5))); c.lerp(wet, 1 - ease(WATER - .1, WATER + .5, y)); c.lerp(deep, 1 - ease(WATER - 4, WATER - 1, y));
  const t = abs(line(x, z)); if (t < 3) c.lerp(gravel, (1 - ease(1.5, 2.2, t)) * .92); return c;
}
function earth() { // rings, closer together at the beach
  const A = 150, rs = []; for (let i = 0; i <= 26; i++) rs.push(i / 26 * .93); for (let i = 1; i <= 20; i++) rs.push(.93 + i * .025); const P = [], K = [], I = [], c = C('#fff');
  rs.forEach((q, j) => { for (let i = 0; i <= A; i++) { const t = i / A * PI * 2, x = sin(t) * 49 * q, z = MID[1] + cos(t) * 34 * q; P.push(x, H(x, z), z); tint(x, z, c).toArray(K, K.length); if (i && j) { const k = j * (A + 1) + i; I.push(k - A - 2, k - 1, k, k - A - 2, k, k - A - 1); } } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); const o = ground(H, tint, 1, 2, .8); o.geometry.dispose(); o.geometry = g; return o;
}

// ---------- road, kerb and pavement: bands that run along the loop. a, b: from how far to how far outside its middle line
function band(k, a, b, y, col, kind, y2 = y) {
  const M = 9, P = []; for (let q = 0; q < 4; q++) { const t = q * PI / 2, [cx, cz] = [[X0, Z0], [X0, -Z0], [-X0, -Z0], [-X0, Z0]][q]; for (let i = 0; i <= M; i++) { const n = t + i / M * PI / 2; P.push([cx, cz + LOOP.cz, sin(n), cos(n)]); } } P.push(P[0]); let u = 0, old = null, last = null; const up = y2 === y;
  for (const [cx, cz, s, c] of P) { const R = LOOP.r, mx = cx + s * (R + (a + b) / 2), mz = cz + c * (R + (a + b) / 2); if (last) u += hypot(mx - last[0], mz - last[1]); last = [mx, mz]; const f = a === b ? sign(y - y2) : 0, now = [k.put(cx + s * (R + a), y, cz + c * (R + a), s * f, up ? 1 : 0, c * f, col, kind, 0, u, 0), k.put(cx + s * (R + b), y2, cz + c * (R + b), s * f, up ? 1 : 0, c * f, col, kind, 0, u, up ? b - a : y2 - y)]; if (old) { k.tri(old[0], old[1], now[1]); k.tri(old[0], now[1], now[0]); } old = now; }
}
const flat = (k, x, z, w, d, y, col, kind = 0, a = 0) => k.at(x, y, z, a, q => q.quad([[-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, 0, -d / 2], [-w / 2, 0, -d / 2]], col, kind));
function streets() {
  const k = new Kit(), { half: h, walk: w } = LOOP, grey = '#5d626b', stone = '#d9d2c4', edge = '#eee8dc', white = '#fbfaf5';
  band(k, -h, h, .025, grey, ROAD); band(k, h, h, .02, edge, PLAIN, KERB); band(k, h, h + .22, KERB, edge, PLAIN); band(k, h + .22, h + w, KERB, stone, SLABS); band(k, h + w, h + w, KERB, edge, PLAIN, -.02);
  band(k, -h, -h, KERB, edge, PLAIN, .02); band(k, -h - .22, -h, KERB, edge, PLAIN); band(k, -h - w + .3, -h - .22, KERB, stone, SLABS); band(k, -h - w + .3, -h - w + .3, -.02, edge, PLAIN, KERB);
  // the line in the middle, not on the crossing
  for (let s = 0; s < LEN; s += LEN / 50) { const [x, z, a] = lane(s + 1.2); if (abs(x - CROSS[0]) < 4 && z > 0) continue; flat(k, x, z, .16, 1.3, .034, '#ffd45a', PLAIN, a); }
  for (let i = 0; i < 6; i++) flat(k, CROSS[0], CROSS[1] - h + .48 + i * (h * 2 - .96) / 5, 3.5, .54, .036, white); // the crossing
  for (const e of [-1, 1]) flat(k, CROSS[0] + e * -3.1, CROSS[1] + e * h / 2, .34, h - .3, .036, white); // here the cars stop
  for (const e of [-1, 1]) flat(k, CROSS[0], CROSS[1] + e * (h + .62), 3.4, .62, KERB + .012, '#f2b632', SLABS);
  // from the houses to the pavement: a point of the plan in front of a house, in the measures of the house
  const lot = (n, f) => k.at(PLOTS[n].x, 0, PLOTS[n].z, PLOTS[n].a, f), path = '#e2d6bf';
  lot('home1', q => flat(q, -1.4, 2.6, 1.7, 1.2, .05, path, SLABS)); lot('school', q => flat(q, 0, 2.2, 5.2, 2.6, .05, path, SLABS)); lot('hospital', q => { flat(q, 1.1, 1.6, 6.2, 3.0, .05, path, SLABS); flat(q, -4.75, 1.7, 3.3, 2.6, .05, '#7d838c', ROAD); }); lot('home2', q => flat(q, 1.7, 2.0, 1.9, 4.2, .05, path, SLABS)); lot('shop', q => flat(q, 0, 1.4, 10.4, 3.6, .05, path, SLABS)); lot('fire', q => { flat(q, -1.6, .9, 7.6, 2.0, .05, '#c4c8cc', SLABS); flat(q, 2.75, .9, 1.9, 2.0, .05, path, SLABS); });
  // here cars cross the pavement: it slopes down to the road
  const ramp = (x, w) => { const z0 = LOOP.cz - LOOP.z - h, y = KERB + .012; k.quad([[x - w / 2, y, z0 - .7], [x + w / 2, y, z0 - .7], [x + w / 2, y, z0 - LOOP.walk], [x - w / 2, y, z0 - LOOP.walk]], '#a9adb2', SLABS); k.quad([[x - w / 2, .03, z0 + .03], [x + w / 2, .03, z0 + .03], [x + w / 2, y, z0 - .7], [x - w / 2, y, z0 - .7]], '#a9adb2'); };
  for (const x of HALL) ramp(PLOTS.fire.x + x, 3.1); ramp(PLOTS.hospital.x - 4.65, 3.1);
  // the park: a path from the crossing to the fountain, round it, and to both sides
  const [fx, fz] = PARK.fountain, inner = CROSS[1] - h - LOOP.walk + .3, sandy = '#e9d3a2'; flat(k, 0, (inner + fz + 2.6) / 2, 3.0, inner - fz - 2.2, .03, sandy, PLAIN); k.at(fx, .032, fz, 0, q => q.at(0, 0, 0, 0, e => e.disc(3.7, 0, 0, 0, sandy, 40), -PI / 2)); for (const [x, w] of [[-4.8, 3.4], [9.2, 12]]) flat(k, x, fz, w, 1.9, .034, sandy, PLAIN); k.at(15.2, .036, fz, 0, q => q.at(0, 0, 0, 0, e => e.disc(1.7, 0, 0, 0, sandy, 24), -PI / 2));
  // the platform of the train: from the pavement to the rails, with a yellow line
  const zp = LOOP.cz + LOOP.z + h + w - .02, arc = (x, d) => Math.sqrt((TRACK - d) ** 2 - x * x) - RING; for (let i = 0; i < 16; i++) { const a = -1 + i, b = a + 1; k.quad([[a, KERB, arc(a, 1.35)], [b, KERB, arc(b, 1.35)], [b, KERB, zp], [a, KERB, zp]], '#cfc6b6', SLABS, 0, [[a, 0], [b, 0], [b, 1.5], [a, 1.5]]); k.quad([[a, KERB + .012, arc(a, 1.50)], [b, KERB + .012, arc(b, 1.50)], [b, KERB + .012, arc(b, 1.72)], [a, KERB + .012, arc(a, 1.72)]], '#f2b632'); k.quad([[a, -.05, arc(a, 1.35)], [b, -.05, arc(b, 1.35)], [b, KERB, arc(b, 1.35)], [a, KERB, arc(a, 1.35)]], edge); }
  sideStreet(k);
  // the traffic lights
  signal(k, CROSS[0] + 2.5, CROSS[1] + h + .5, -1, -PI / 2 + .45, -1); signal(k, CROSS[0] - 2.5, CROSS[1] - h - .5, 1, PI / 2 - .6, 1);
  k.at(BUS.x, 0, BUS.z, 0, q => { q.box(5.9, KERB + .02, 1.0, .5, -.02, .28, stone, { bev: .02, topKind: SLABS }); busStop(q); }); for (const [x, z] of [[-8.4, 12.6], [3.4, -5.6], [-13.6, -18.3], BIN]) k.at(x, 0, z, 0, bin); k.at(11.3, 0, -16.2, 0, hydrant); k.at(-27.0, 0, 5.2, 0, hydrant);
  for (const [x, z, R, c] of [[5.0, -5.4, .95, ['#ff6f8f', '#ffffff']], [5.0, 1.3, .95, ['#ffb52e', '#ffffff']], [9.6, -5.3, .95, ['#b98cff', '#ffffff']], [9.6, 1.3, .95, ['#ff6f8f', '#ffd23f']], [15.2, -2, .75, ['#ffd23f', '#ff8a5c']], [-2, 22.6, 1.1, ['#ff6f8f', '#ffd23f']], [5.4, 23.4, .9, ['#b98cff', '#ffffff']], [-10, 22.4, .9, ['#ffb52e', '#ffffff']], [23, 19.6, 1.0, ['#ff6f8f', '#ffffff']], [-19, 20.4, 1.0, ['#5c8dff', '#ffffff']]]) flowerBed(k, x, z, R, c);
  return k;
}

// ---------- the bridge: low stone arches along the line of the railway, and further on to the big island
export const BRIDGE = [.615, 2.36]; // from where to where, measured round the middle of the railway
function viaduct(mat) {
  const n = 21, g = new T.Group(), da = (BRIDGE[1] - BRIDGE[0]) / n, L = da * TRACK + .06, W = 1.75, make = fine => { const k = new Kit(), wall = '#d8c3a0', trim = '#efe1c6', M = fine ? 14 : 6, top = -.02, pier = 1.0, A = L / 2 - pier / 2, spring = -3.2, rise = 2.35;
    const P = []; for (let i = 0; i <= M; i++) { const t = -PI / 2 + i / M * PI; P.push([sin(t) * A, spring + cos(t) * rise]); }
    for (const s of [1, -1]) k.at(0, 0, 0, s > 0 ? 0 : PI, q => { for (let i = 0; i < M; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1]; q.quad([[x0, y0, W], [x1, y1, W], [x1, top, W], [x0, top, W]], wall, STONE, 0, [[x0, y0], [x1, y1], [x1, top], [x0, top]].map(([a, b]) => [a + 20, b + 20])); if (fine) { const e = (x, y) => { const l = hypot(x, y - spring) || 1; return [x + x / l * .34, y + (y - spring) / l * .34]; }, a = e(x0, y0), b = e(x1, y1); q.quad([[x0, y0, W + .06], [x1, y1, W + .06], [b[0], b[1], W + .06], [a[0], a[1], W + .06]], i % 2 ? trim : '#e2d0ae'); } }
      for (const e of [-1, 1]) q.quad([[e < 0 ? -L / 2 : A, -9, W], [e < 0 ? -A : L / 2, -9, W], [e < 0 ? -A : L / 2, top, W], [e < 0 ? -L / 2 : A, top, W]], wall, STONE, 0, [[e < 0 ? 0 : pier / 2, 11], [e < 0 ? pier / 2 : pier, 11], [e < 0 ? pier / 2 : pier, 20], [e < 0 ? 0 : pier / 2, 20]]);
      q.box(L, .16, .5, 0, top - .02, W - .02, trim, { bev: fine ? .04 : 0 }); q.box(L, .52, .26, 0, top + .1, W - .02, wall, { kind: STONE, bev: 0 }); q.box(L, .12, .42, 0, top + .6, W - .02, trim, { bev: fine ? .04 : 0 }); });
    for (let i = 0; i < M; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1]; k.quad([[x0, y0, -W], [x1, y1, -W], [x1, y1, W], [x0, y0, W]].reverse(), '#b9a27f', STONE); } for (const s of [-1, 1]) k.quad(s > 0 ? [[A, -9, W], [A, -9, -W], [A, spring, -W], [A, spring, W]].reverse() : [[-A, -9, W], [-A, -9, -W], [-A, spring, -W], [-A, spring, W]], '#b9a27f', STONE);
    k.quad([[-L / 2, top, W], [L / 2, top, W], [L / 2, top, -W], [-L / 2, top, -W]], '#b9a88c'); if (fine) for (const s of [1, -1]) k.box(pier + .5, 1.1, .5, L / 2, -4.0, s * (W + .1), trim, { bev: .1 }); return k.geometry(); };
  for (const [fine, i0, i1] of [[true, 0, 9], [false, 9, n]]) { const geo = make(fine), Q = []; for (const s of [1, -1]) for (let i = i0; i < i1; i++) { const a = s * (BRIDGE[0] + (i + .5) * da); Q.push({ x: sin(a) * TRACK, z: cos(a) * TRACK - RING, a, s: 1 }); } const o = many(geo, mat, Q, fine); g.add(o); } return g;
}
function rails(geo) {
  const g = new T.Group(), steel = new T.MeshStandardMaterial({ color: '#c3cad4', metalness: .75, roughness: .32 }), wood = new T.MeshStandardMaterial({ color: '#7d5a3e', roughness: .9 }), span = BRIDGE[1] * 2, L = [];
  for (const d of [-.62, .62]) { const o = new T.Mesh(new T.TorusGeometry(TRACK + d, .075, 5, 220, span).rotateX(PI / 2).rotateY(PI / 2 - (PI * 2 - span) / 2 + PI - span), steel); o.position.set(0, .34, -RING); o.receiveShadow = true; g.add(o); }
  for (let a = -BRIDGE[1]; a < BRIDGE[1]; a += PI * 2 / 400) L.push({ x: sin(a) * TRACK, z: cos(a) * TRACK - RING, y: .16, a, s: 1 }); g.add(many(new T.BoxGeometry(2.1, .16, .36), wood, L, false)); return g;
}
// the big island far away, only its shape and its colours
function faraway(mat) {
  const A = 96, rs = [0, 2, 4, 6, 9, 12, 15, 18, 22, 26, 31, 38, 46, 55, 65, 75, 83, 89, 95, 101, 107], P = [], K = [], I = [], c = C('#fff'), turnBy = .5; rs.forEach((q, j) => { for (let i = 0; i <= A; i++) { const t = i / A * PI * 2, x = sin(t) * q, z = cos(t) * q, y = height(x, z); P.push(x, y * (q < 34 ? 1.25 : 1), z); colour(x, z, c, y).toArray(K, K.length); if (i && j) { const k = j * (A + 1) + i; I.push(k - A - 2, k - 1, k, k - A - 2, k, k - A - 1); } } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); const o = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 })), grp = new T.Group(); grp.add(o);
  const T1 = []; for (let i = 0; i < 150; i++) { const t = rr(-1.5, 1.5) - turnBy, q = rr(44, 90), x = sin(t) * q, z = cos(t) * q, y = height(x, z); if (y < -.3 || y > 3) continue; T1.push({ x, z, y: y + .9, s: rr(1.3, 2.3), a: r() * 6, c: C('#5f9f3a').offsetHSL(rr(-.03, .03), 0, rr(-.05, .05)) }); } const blob = new T.IcosahedronGeometry(1, 1), t = many(blob, new T.MeshStandardMaterial({ roughness: .95 }), T1, false); t.receiveShadow = false; t.frustumCulled = true; grp.add(t);
  grp.position.set(0, WATER + 1.75, -192); grp.rotation.y = turnBy; return grp;
}

export async function build(ctx, isl) {
  const { geo, bits } = ctx, sun = V(-.52, .74, .60), w = outdoors(ctx, { sky: ['#2f86e0', '#8fcdf5', '#e6f5fa'], dusk: ['#0a1233', '#1b2d63', '#565a8c'], sun, sunCol: '#fff1d8', hemi: ['#e8f4ff', '#a9b98a'], fog: ['#d3ebf5', '#26345f', 110, 460], size: 30 }), { scene, things } = w;
  seed(41); const mat = material(), leafy = paint(), lamps = mat.userData.L; Object.assign(w, { H: (x, z) => H(x, z), amb: 'amb_town', morning: 'bell', lamps, plan: PLOTS, view: { at: V(0, 2.2, -6), dist: 46, tall: 58, pitch: .36, x: [-27, 27], z: [-10, 3] } });
  const land = earth(), flatOnes = new Set([land, rails(geo), viaduct(mat), faraway(mat)]); scene.add(...flatOnes); /* flatOnes: nothing to walk round, see paths.js */ const sea = seaOf((x, z) => WATER - H(x, z), WATER, (t, q) => [sin(t) * 49 * q, MID[1] + cos(t) * 34 * q], [1.02, 1.05, 1.08, 1.1, 1.12, 1.14, 1.16, 1.18, 1.2, 1.22, 1.24, 1.27, 1.3, 1.34, 1.4, 1.5, 1.7, 2, 2.5, 3.2, 4.2, 6, 9, 13]); scene.add(sea); w.sea = sea; flatOnes.add(sea);
  // the railway of the town: the train of the island moves over to it, see rails() in main.js
  const track = w.line = new T.Group(); track.position.set(0, 0, -RING); track.add(isl.train.root); scene.add(track); flatOnes.add(track); { const s = new T.Mesh(geo.iStation || isl.station, leafy), t = 13.8 / TRACK; s.position.set(sin(t) * (TRACK + 3), .02, cos(t) * (TRACK + 3)); s.rotation.y = t - PI / 2; s.castShadow = s.receiveShadow = true; track.add(s); }

  scene.add(streets().mesh(mat, false)); { const k = new Kit(); scene.add(hill(k, H, tint, land.material), k.mesh(mat)); }
  w.houses = {}; for (const n in PLOTS) { const p = PLOTS[n], o = HOUSES[n](mat); o.position.set(p.x, 0, p.z); o.rotation.y = p.a; scene.add(o); w.houses[n] = o; }

  const local = (n, x, y, z) => w.houses[n].localToWorld(V(x, y, z)); scene.updateMatrixWorld(true);
  // ---- lamps, benches, fence, trees
  const glow = [], posts = []; for (const s of [8.6, 22, 37, 50, 62.4, 74, 87.3, 97, 104.6, 114]) { const [x, z] = lane(s, LOOP.half + LOOP.walk - .32); posts.push({ x, z, y: KERB, s: 1 }); glow.push([x, KERB + .03, z, 4.2]); } for (const [x, z] of [[-4.1, 1.6], [4.1, -5.6], [12.3, .4], [-16.6, -5.2]]) { posts.push({ x, z, y: 0, s: .85 }); glow.push([x, .05, z, 3.6]); }
  scene.add(many(lampPost(), mat, posts)); for (const [n, x, z, s] of [['shop', 0, 2.0, 5], ['hospital', 1.1, 2.4, 4.4], ['hospital', -4.7, 1, 4], ['fire', -1.6, 1.8, 5.4], ['school', 0, 2.6, 4], ['home1', -1.4, 1.6, 3.4], ['home2', 1.7, 2.2, 3.4]]) { const p = local(n, x, 0, z); glow.push([p.x, KERB + .04, p.z, s]); } glow.push([BUS.x, KERB + .04, BUS.z - .4, 3.4]); const light = pools(glow); scene.add(light); flatOnes.add(light);
  scene.add(many(bench(), mat, [[-2.7, -5.2, .5], [2.7, -5.2, -.5], [7.3, -4.0, 0], [12.4, -4.0, 0], [-5.6, -5.2, .3], [17.2, -2, -PI / 2]].map(([x, z, a]) => ({ x, z, a, y: 0, s: 1 })))); { const o = busGlass(); o.position.set(BUS.x, 0, BUS.z); scene.add(o); }
  { const F = [], row = (x0, z0, x1, z1) => { const L = hypot(x1 - x0, z1 - z0), n = Math.round(L / 1.5), a = atan2(-(z1 - z0), x1 - x0); for (let i = 0; i < n; i++) { const t = (i + .5) / n; F.push({ x: lerp(x0, x1, t), z: lerp(z0, z1, t), y: 0, a, s: 1 }); } };
    for (const [a, b] of [[-.42, -.02], [.205, .42]]) { const n = Math.round((b - a) * (TRACK - 2.05) / 1.5); for (let i = 0; i < n; i++) { const t = lerp(a, b, (i + .5) / n), R = TRACK - 1.75; F.push({ x: sin(t) * R, z: cos(t) * R - RING, y: 0, a: t, s: 1 }); } } w.pickets = many(picket(), mat, F.splice(0)); scene.add(w.pickets); // between the pavement and the train
    for (const [n, L] of [['home1', [[-5.2, 1.4, -5.2, -7]]], ['home2', [[5.2, 1.6, 5.2, -7], [-5.2, 1.6, -5.2, -7], [2.9, 1.6, 5.2, 1.6], [-5.2, 1.6, .5, 1.6]]]]) for (const [a, b, c, d] of L) { const p = local(n, a, 0, b), q = local(n, c, 0, d); row(p.x, p.z, q.x, q.z); } scene.add(many(picket(), mat, F)); }
  const byHill = (x, z, m) => x < MOUTH + 4 && x > -53 && abs(z + 13.4) < 8 + m || sideRoad(x, z, m);
  { const A = [], B = [], S = [], sh = () => C('#ffffff').offsetHSL(0, 0, -rr(0, .12)); for (const [x, z, s] of [[-6.8, -5.4, .62], [-17.2, .9, .6], [7.4, 1.3, .55], [12.4, -5.6, .62], [16.6, .9, .58], [-25.8, -20.2, .9], [-13.9, -26.6, 1.0], [26.6, -18.6, .95], [-33.2, -20.2, .95], [37.8, -9.2, 1.0], [-36.6, 5.4, .8], [37.6, 4.4, .85]]) A.push({ x, z, y: H(x, z) - .05, s, a: r() * 6, c: sh() });
    for (let i = 0; i < 46; i++) { const a = rr(-1.5, 1.5) + PI, q = rr(.80, .93), x = sin(a) * 49 * q, z = MID[1] + cos(a) * 34 * q; if (z > -27 && abs(x) < 34) continue; const q1 = { x, z, y: H(x, z) - .1, s: rr(.7, 1.15), a: r() * 6, c: sh() }; if (!byHill(x, z, 2)) B.push(q1); } for (let i = 0; i < 26; i++) { const a = rr(-PI, PI), q = rr(.78, .92), x = sin(a) * 49 * q, z = MID[1] + cos(a) * 34 * q; if (abs(line(x, z)) < 2.4 || line(x, z) > 0 && z > 4) continue; /* the camera of the ride goes along the front */ const q1 = { x, z, y: H(x, z) - .05, s: rr(.7, 1.2), a: r() * 6 }; if (!byHill(x, z, 1)) S.push(q1); }
    scene.add(many(geo.tOak, leafy, A), many(geo.tOakf, leafy, B), many(geo.tBush, leafy, S)); }
  const lawn = grass(ctx.low ? 900 : 2200, () => { const a = r() * PI * 2, q = Math.sqrt(r()) * .93, x = sin(a) * 49 * q, z = MID[1] + cos(a) * 34 * q, d = offRoad(x, z), [fx, fz] = PARK.fountain, [px, pz] = PARK.play; if (abs(d) < LOOP.half + LOOP.walk + .25 || abs(line(x, z)) < 2.4 || hypot(x - fx, z - fz) < 3.9 || hypot((x - px) / 5.6, (z - pz) / 3.5) < 1 || d < 0 && (abs(z - fz) < 1.2 && x < 17 && x > -7 || abs(x) < 1.8) || x > -1.5 && x < 15.5 && z > 12 && z < 17 || abs(x - 14) < 4 && z > 17 && z < 22 || sideRoad(x, z, .15) || x < MOUTH && byHill(x, z, 0)) return null; for (const n in PLOTS) { const p = PLOTS[n], c = cos(p.a), s = sin(p.a), X = (x - p.x) * c - (z - p.z) * s, Z = (x - p.x) * s + (z - p.z) * c; if (abs(X) < 6.9 && Z < 5 && Z > -8) return null; } return [x, H(x, z) - .02, z, rr(.6, 1.05)]; }, (x, z, c) => tint(x, z, c), { h: .26, seed: 5 }); scene.add(lawn); flatOnes.add(lawn);
  // ---- the park
  const well = fountain(mat, sun), play_ = playground(mat); well.position.set(PARK.fountain[0], .03, PARK.fountain[1]); play_.position.set(PARK.play[0], 0, PARK.play[1]); scene.add(well, play_); w.waters.push(...well.userData.ponds); w.birds(4, '#5a6a7a');
  const warm = new T.PointLight('#ffc070', 0, 22, 1.2), cool = new T.PointLight('#ffd9a0', 0, 24, 1.2); warm.position.set(0, 4.2, 6); cool.position.set(11.5, 5, -14.6); scene.add(warm, cool);

  // ---- the traffic lights change by themselves. Games hold them: w.traffic.hold = 'go' or 'stop' (for the cars). w.traffic.ask(): somebody would like to go over.
  // The cars have had green for OPEN seconds first (open: how long by now), or no car is near: without this, somebody who asks again and again keeps the cars waiting for minutes
  const OPEN = 10, traffic = w.traffic = { t: 0, hold: null, cars: 'go', open: 99, asked: false, ask() { traffic.asked = true; }, tap() { const c = phase(); if (c === 'go') traffic.ask(); else traffic.t = c === 'slow' ? 0 : max(traffic.t % 24.5, 21.4); play('button', { vol: .5 }); }, free: () => traffic.open >= OPEN || !w.cars?.comes(14) }, CYCLE = [['go', 13], ['slow', 2.5], ['stop', 9]], phase = () => { let q = traffic.t % 24.5; for (const [n, d] of CYCLE) { if (q < d) return n; q -= d; } };
  // tap(): the child taps the light. At red the cars get green soon, but never at once: somebody may be taking the last step onto the road just then (they begin only with more than 3 seconds left, see may() in paths.js)
  // ---- things to tap
  const T_ = (id, at, q, act) => { const t = { id, at, r: q, act }; things.push(t); return t; }, wake = {}, since = id => clock - (wake[id] ?? -99); let clock = 0; const poke = id => { wake[id] = clock; }, spark = (p, col = ['#ffd23f', '#ffffff', '#7fd0ff']) => bits.burst('star', 12, p, { col, size: .26, v: 2, s: 1.4, g: -2, life: 1.6 });
  // stand: where the child on foot stands to look at it
  const front = n => { const [x, z] = w.houses[n].userData.out, p = local(n, x + .5, 0, z + .9); return [p.x, p.z]; };
  for (const n of ['home1', 'home2']) T_('home', local(n, 0, 3.6, -1), 4.6, () => { poke('see' + n); play('button', { vol: .4 }); }).stand = front(n);
  T_('shop', local('shop', 0, 3.4, -1), 4.6, () => { poke(ctx.walking() ? 'seeshop' : 'shop'); play('bell', { vol: .5 }); }).stand = front('shop'); T_('school', local('school', 0, 4.4, -1), 6.0, () => { poke('ring'); poke(ctx.walking() ? 'seeschool' : 'school'); play('bell', { vol: .7 }); }).stand = front('school'); /* on foot the door stays shut: from near one sees that there is no room behind it */ T_('hospital', local('hospital', 1, 4.6, -1), 5.4, () => { poke(ctx.walking() ? 'seehospital' : 'hospital'); play('star1', { vol: .5 }); }).stand = front('hospital'); T_('fireStation', local('fire', 0, 4.6, -1), 5.4, () => { poke(ctx.walking() ? 'seefire' : 'fire'); play('swish1', { vol: .5 }); }).stand = front('fire');
  T_('trafficLight', V(2.5, 3.9, 9.6), 1.2, () => traffic.tap()); T_('trafficLight', V(-2.5, 3.9, 6.4), 1.2, () => traffic.tap()); T_('crossing', V(CROSS[0], .1, CROSS[1]), 2.4, () => { traffic.ask(); play('star1', { vol: .5 }); spark(V(CROSS[0], .6, CROSS[1])); }).cross = true;
  T_('busStop', V(BUS.x + .4, 1.7, BUS.z), 2.2, () => { play('bell', { vol: .4 }); spark(V(BUS.x + 2.6, 2.9, BUS.z - .4)); }); T_('playground', V(PARK.play[0], 1.3, PARK.play[1]), 3.8, () => { poke('play'); play('swish1', { vol: .6 }); }); T_('fountain', V(PARK.fountain[0], 1.4, PARK.fountain[1]), 2.4, () => { poke('fountain'); play('drop', { vol: .9 }); const u = well.userData.ponds[0].material.uniforms.ring.value; u.set(PARK.fountain[0], PARK.fountain[1], U.uWind.value.x, 0); bits.burst('drop', 26, V(PARK.fountain[0], 2.4, PARK.fountain[1]), { col: ['#ffffff', '#cfeeff'], size: .14, v: 3, s: 1.6, g: -9, life: 1.2 }); });
  for (const s of [-1, 1]) for (const a of [.70, .90, 1.10]) T_('trainBridge', V(s * sin(a) * TRACK, -1, cos(a) * TRACK - RING), 6.5, () => { play('whistle', { vol: .5 }); }).far = true;

  const swing = (id, s) => { const q = since(id); return q > 6 ? 0 : s * (1 - ease(3.5, 6, q)) * ease(0, .8, q); }, gate = (n, d = 4.2) => { const q = since(n); return q > d ? 0 : ease(0, .9, q) * (1 - ease(d - 1.1, d, q)); }, L = {}, soft = (n, to, dt) => lamps[n] = L[n] = lerp(L[n] ?? to, to, 1 - Math.exp(-dt * 9));
  w.doors = {}; for (const n in PLOTS) w.doors[n] = w.houses[n].userData.doors; w.lit = {}; w.ajar = {}; let hall = 0; const slow = {}; /* w.lit.shop = 0: this house is dark at night, whatever the hour */
  // ---- everybody who lives here, and the hours of the day: see day.js
  const { live } = await import('./day.js'), { foot, grid } = await import('./foot.js'), { HOME } = await import('./plays.js'); play_.userData.seats.forEach(o => { o.userData.swings = true; }); for (const n in w.doors) for (const d in w.doors[n]) w.doors[n][d].o.userData.swings = true; const solids = scene.children.filter(o => !flatOnes.has(o) && !o.isLight && o.renderOrder !== -10); w.keep = [YARD]; await live(ctx, w, mat, solids); w.grid = grid(w.day.paths, w, solids); w.foot = foot(w, w.day, w.plays.pair, HOME); w.road = (x, z) => abs(offRoad(x, z)) < LOOP.half + .1; // on foot: see foot.js
  // the low sun of the evening: warm light, a sky like a peach. w.warm 0 to 1, set by the day
  const rays = scene.children.find(o => o.isDirectionalLight), dome = scene.children.find(o => o.renderOrder === -10).userData.u, noon = dome.a.value.map(c => c.clone()), late = ['#6d97d6', '#f4c6b0', '#ffd3a0'].map(c => new T.Color(c).convertLinearToSRGB()), red = new T.Color('#ffa65e'), peach = new T.Color('#f6cdb0'); w.warm = 0; let dawn = 0;
  const evening = () => { const e = w.warm * (1 - ease(.35, .8, w.n)); if (!e && !dawn) return; dawn = e; dome.a.value.forEach((c, i) => c.copy(noon[i]).lerp(late[i], e)); rays.color.lerp(red, .62 * e); scene.fog.color.lerp(peach, .7 * e); };
  w.tick = (dt, t) => {
    w.day?.tick(dt, t); evening();
    clock = t; const u = sea.material.uniforms; u.n.value = w.n; u.haze.value.copy(scene.fog.color).convertLinearToSRGB(); u.far.value.set(130, 480); const on = ease(.35, .8, w.n);
    ['home1', 'home2', 'shop', 'school', 'hospital', 'fire'].forEach((n, i) => soft(n, max(on * (w.lit[n] ?? 1), min(since(n), since('see' + n)) < 3.5 ? .75 : 0), dt)); lamps.street = lamps.stop = on; lamps.always = 1; light.userData.u.n.value = on; warm.intensity = on * 20; cool.intensity = on * 26; well.userData.u.n.value = w.n; well.userData.u.k.value = 1 + .8 * gate('fountain'); well.userData.u.px.value = innerHeight * min(devicePixelRatio || 1, 2) * .5;
    { if (traffic.hold) traffic.t = { go: 0, slow: 13, stop: 15.5 }[traffic.hold]; /* held: afterwards it goes on from the beginning of that light */ else if (traffic.asked && phase() === 'go' && traffic.free()) traffic.t = 13; if (phase() !== 'go') traffic.asked = false; traffic.open = phase() === 'go' ? traffic.open + dt : 0; const q = traffic.t % 24.5, left = 24.5 - q; traffic.left = left; if (!(traffic.walkers && q > 15.5 && left < 1.2)) traffic.t += dt; } /* people who are still on the crossing: the light waits for them */ const now = traffic.cars = traffic.hold || phase(); soft('red', +(now === 'stop'), dt); soft('amber', +(now === 'slow'), dt); soft('green', +(now === 'go'), dt); soft('walk', +(now === 'stop'), dt); soft('wait', +(now !== 'stop'), dt);
    for (const n of ['home1', 'home2', 'shop', 'school', 'hospital']) { slow[n] = clamp((slow[n] || 0) + clamp((w.ajar[n] || 0) - (slow[n] || 0), -dt / .7, dt / .7)); const k = max(gate(n), ease(0, 1, slow[n])); if (k || w.doors[n].was) { for (const d in w.doors[n]) if (d !== 'was') w.doors[n][d].open(k * (n[0] === 'h' && n !== 'hospital' ? .8 : 1)); w.doors[n].was = k > 0; } } { const d = w.doors.fire; hall += clamp(max(w.ajar.hall1 || 0, w.ajar.truck || 0 /* the game needs it open, also at night */) - hall, -dt / 2.2, dt / 2.2); const k = max(gate('fire', 6), ease(0, 1, hall)), m = slow.fire = clamp((slow.fire || 0) + clamp((w.ajar.fire || 0) - (slow.fire || 0), -dt / .7, dt / .7)); if (k !== d.k) { d.hall1.open(d.k = k); d.hall2.open(gate('fire', 5.4)); } if (m !== d.m) d.main.open(d.m = m); } lamps.siren = since('fire') < 5 ? .5 + .5 * sin(t * 6) : 0;
    w.houses.school.userData.bell.rotation.x = .5 * sin(t * 7) * (since('ring') < 4 ? 1 - ease(2.4, 4, since('ring')) : 0); const { seats, horse } = play_.userData; seats.forEach((o, i) => { o.rotation.x = .05 * sin(t * 1.3 + i) + swing('play', .75) * sin(t * 2.6 + i * 2.4); }); horse.rotation.x = .02 * sin(t * 1.1) + swing('play', .22) * sin(t * 4.2);
  };
  await cat(ctx, w, w.H); return w;
}
