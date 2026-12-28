// The top of the mountain, where the air families live: a green hollow just below the snowy peak. Rocks keep the wind away, so flowers grow there.
// It keeps its own centre, like every place. The island lies below it, K times as large as on the map: a child in the hollow is small, and the mountain is high.
// The animals, the tree, the kite, the rainbow and the moon come from ../air.js. The way up and down is in balloon.js.
import * as T from 'three';
import { paint, ground, grass, many, seed, r, rr, clamp, lerp, ease, play } from '../core.js';
import { outdoors } from '../land.js';
import { families, oak, diamond, arc, fullMoon, leafSeat, honeycomb, twig, cord, mesh, standard } from '../air.js';
import { height, colour } from './land.js';
const { sin, cos, PI, min, max, abs, hypot, atan2, sqrt } = Math, V = (x, y, z) => new T.Vector3(x, y, z);

export const K = 2.4, BACK = 25, UP = 39; // the middle of the island is BACK steps behind the middle of the hollow, and its zero is UP steps below
const SIZE = 62; // how far the fine ground reaches; further out the ground of the island itself is seen
export const LAND_AT = [10.4, 6.0]; // where the balloon stands
const TREE = [-5.6, -4.6], NEST = [6.8, -6.4], BED = [-5.4, 5.4], COMB = [4.7, 4.5], BUSH = [-.6, 6.6], DOTS = [-9.6, 2.6];

// ---------- the shape
const h1 = (x, z) => { const q = sin(x * 91.7 + z * 261.3) * 43758.5453; return q - Math.floor(q); }, n2 = (x, z) => { const i = Math.floor(x), j = Math.floor(z); let a = x - i, b = z - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return lerp(lerp(h1(i, j), h1(i + 1, j), a), lerp(h1(i, j + 1), h1(i + 1, j + 1), a), b); };
// 0 in the middle of the hollow, 1 at its edge
export const rim = (x, z) => { const a = atan2(x, z - 1); return hypot(x / 15.5, (z - 1) / 12.2) * (1 + .035 * sin(5 * a + 1) + .03 * sin(3 * a + 2) + .015 * sin(11 * a)); };
const behind = (x, z) => ease(.95, 2.0, abs(atan2(x, z - 1))); // 0 in front, where one looks down on the island, 1 towards the peak
// the mountain itself. Near its tip the many thin ridges of the island would look like a curtain from close by, so there are fewer and softer ones
const mountain = (x, z) => { const X = x / K, Z = (z + BACK) / K, q = hypot(X, Z), y = height(X, Z); if (q > 11) return K * y - UP; const a = atan2(X, Z), u = 1 - q / 29; return K * lerp(27 * u ** 1.45 * (.93 + .09 * sin(3 * a + .6 + q * .25) * ease(0, 3, q) + .08 * (n2(x * .16 + 4, z * .16) - .5)), y, ease(6.5, 11, q)) - UP; };
export function H(x, z) {
  const t = rim(x, z) - 1, b = behind(x, z), floor = .11 * sin(x * .45 + 1) * cos(z * .5), n = n2(x * .42 + 7, z * .42) - .5;
  const wall = b * (5.6 * ease(-.03, .5, t) + 2.6 * n * ease(.02, .25, t)) + (1 - b) * .16 * ease(-.08, .02, t) * (1 - ease(.06, .2, t)); if (t < -.1) return floor;
  return lerp(floor + wall, mountain(x, z), lerp(ease(.02, .5, t), ease(.14, .95, t), b));
}
// the path that feet have worn, from the balloon past the flowers to the tree and to the nest
const PATH = new T.CatmullRomCurve3([[9.6, 5.6], [6.6, 2.6], [2.2, 1.6], [-1.6, 1.4], [-3.6, -1.0]].map(([x, z]) => V(x, 0, z))).getPoints(40), PATH2 = new T.CatmullRomCurve3([[2.2, 1.6], [4.4, -1.6], [5.8, -3.8]].map(([x, z]) => V(x, 0, z))).getPoints(20);
const path = (x, z) => { let d = 9; for (const L of [PATH, PATH2]) for (const p of L) d = min(d, hypot(p.x - x, p.z - z)); return d; };
const C = s => new T.Color(s), g1 = C('#6cb43a'), g2 = C('#a5d04a'), g3 = C('#4b9636'), dry = C('#c3b565'), rock = C('#8f8a8c'), rock2 = C('#6d6970'), snow = C('#fbfdff'), blue = C('#d3e3f5'), worn = C('#d9c48f'), tmp = C('#fff');
export function tint(x, z, c) {
  const y = H(x, z), e = .5, sl = hypot(H(x + e, z) - y, H(x, z + e) - y) / e, t = rim(x, z) - 1, n = n2(x * .5, z * .5), m = n2(x * 1.7 + 3, z * 1.7), b = behind(x, z);
  colour(x / K, (z + BACK) / K, c, (y + UP) / K); if (t > 1.3) return c; const own = tmp.copy(snow).lerp(blue, .5 * n).clone().lerp(m > .5 ? rock : rock2, ease(1.7, 2.7, sl + (m - .5) * 1.5)); c.lerp(own, 1 - ease(.5, 1.2, t));
  if (t < .3 && y > -1.6) { const k = 1 - max(ease(-.06, .10, t + (m - .5) * .16), ease(-.2, -1.3, y)); c.lerp(tmp.copy(dry).lerp(rock, .35 * m), (1 - ease(.02, .22, t + (m - .5) * .2)) * .8 * ease(-1.6, -.4, y)); c.lerp(tmp.copy(g1).lerp(n > .5 ? g2 : g3, abs(n - .5) * 1.7), k); if (t < 0) c.lerp(worn, (1 - ease(.35, .85, path(x, z) + (m - .5) * .5)) * .62); }
  return c;
}

// ---------- the same mountain for the map. sink(true): the ground of the island goes down under the fine ground
export function carve(isl, geo) {
  const p = isl.land.geometry.attributes.position, q = isl.land.geometry.attributes.color, c = C('#fff'), L = [], R = SIZE / K - 1.4;
  for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i), x = X * K, z = Z * K - BACK; if (hypot(X, Z) < 34) { p.setY(i, (H(x, z) + UP) / K); tint(x, z, c); q.setXYZ(i, c.r, c.g, c.b); } if (abs(X) < R && abs(Z - BACK / K) < R) L.push(i, p.getY(i)); }
  p.needsUpdate = q.needsUpdate = true; isl.land.geometry.computeVertexNormals(); let down = false;
  const tree = new T.Mesh(geo.iOak, isl.keep[0]); tree.position.set(TREE[0] / K, UP / K - .1, (TREE[1] + BACK) / K); tree.scale.setScalar(.72); tree.visible = false; isl.root.add(tree); isl.tree = tree; // the old tree, only for the map
  isl.sink = on => { if (on === down) return; down = on; for (let i = 0; i < L.length; i += 2) p.setY(L[i], L[i + 1] - (on ? 1.6 : 0)); p.needsUpdate = true; };
}

// ---------- rocks with snow or moss on top, and flowers
function stone(top, amount, fine) {
  const g = new T.IcosahedronGeometry(1, fine), p = g.attributes.position, v = V(), seen = new Map(), P = [], I = []; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = [v.x, v.y, v.z].map(q => Math.round(q * 500)).join(); if (!seen.has(k)) { seen.set(k, P.length / 3); v.multiplyScalar(.80 + .36 * n2(v.x * 1.6 + 5, v.z * 1.6 + v.y * 1.3) + .20 * n2(v.x * 3.7, v.y * 3.7 + v.z * 2)); P.push(v.x, max(-.3, v.y) * .92 + .3, v.z); } I.push(seen.get(k)); }
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(P, 3)); o.setIndex(I); o.computeVertexNormals(); const n = o.attributes.normal, L = [], a = C('#868084'), b = C('#aaa2a0'), w = C(top), c = C('#fff'); for (let i = 0; i < n.count; i++) { const y = P[i * 3 + 1]; c.copy(a).lerp(b, n2(P[i * 3] * 3, P[i * 3 + 2] * 3 + y * 2)).multiplyScalar(.66 + .34 * clamp(y * 1.3)); c.lerp(w, ease(amount - .16, amount + .10, n.getY(i) + .22 * (n2(P[i * 3] * 4 + 9, P[i * 3 + 2] * 4) - .5))); L.push(c.r, c.g, c.b); } o.setAttribute('color', new T.Float32BufferAttribute(L, 3)); return o;
}
// one flower: five or eight petals round a yellow middle, a stem and two leaves. The petals are white: every plant gets its own colour
function flower(n, w, bend) {
  const P = [], N = [], I = [], up = V(0, 1, 0), put = (v, m = up) => (P.push(v.x, v.y, v.z), N.push(m.x, m.y, m.z), P.length / 3 - 1), Y = .42;
  for (let i = 0; i < n; i++) { const a = i / n * PI * 2, d = V(sin(a), 0, cos(a)), s = V(cos(a), 0, -sin(a)), at = (q, k, y) => put(d.clone().multiplyScalar(q).addScaledVector(s, k).add(V(0, Y + y, 0)), d.clone().multiplyScalar(.35).add(up).normalize()), o = at(.015, 0, 0), l = at(.085, w, bend * .5), q = at(.085, -w, bend * .5), t = at(.155, w * .55, bend), u = at(.155, -w * .55, bend); I.push(o, l, q, l, t, q, t, u, q); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
function stem() {
  const P = [], N = [], K3 = [], I = [], green = C('#4f9a35'), lime = C('#8cc545'), gold = C('#ffc21f'), put = (x, y, z, c) => { P.push(x, y, z); N.push(0, 1, 0); K3.push(c.r, c.g, c.b); return P.length / 3 - 1; };
  for (const a of [0, PI / 2]) { const c = cos(a) * .011, s = sin(a) * .011, k = [put(-c, 0, -s, green), put(c, 0, s, green), put(-c, .42, -s, lime), put(c, .42, s, lime)]; I.push(k[0], k[1], k[2], k[1], k[3], k[2]); }
  for (const a of [.6, 3.4]) { const d = [sin(a), cos(a)], k = [put(0, .03, 0, green), put(d[0] * .09 + d[1] * .025, .15, d[1] * .09 - d[0] * .025, lime), put(d[0] * .09 - d[1] * .025, .15, d[1] * .09 + d[0] * .025, lime), put(d[0] * .19, .19, d[1] * .19, lime)]; I.push(k[0], k[1], k[2], k[1], k[3], k[2]); }
  const m = put(0, .462, 0, gold), L = []; for (let i = 0; i < 6; i++) L.push(put(sin(i * PI / 3) * .046, .43, cos(i * PI / 3) * .046, gold)); L.forEach((q, i) => I.push(m, q, L[(i + 1) % 6]));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K3, 3)); g.setIndex(I); return g;
}

export async function build(ctx, isl) {
  seed(53); const { geo, bits } = ctx, w = outdoors(ctx, { sky: ['#0f6fdc', '#4aa8ee', '#bfe6fb'], dusk: ['#070931', '#131f5c', '#53559a'], sun: V(-.55, .8, .62), sunCol: '#fff0d1', hemi: ['#ebf7ff', '#a5bc95'], fog: ['#cfe9f7', '#2c3c74', 130, 620], size: 19 }), { scene, things } = w, mat = paint();
  Object.assign(w, { H, top: true, edge: (x, z) => rim(x, z) > .93, morning: 'star1', amb: 'amb_air', ambNight: 'amb_air', view: { at: V(0, 2.9, 0), dist: 27, tall: 36, pitch: .17, x: [-9, 9], z: [-4, 3] } });
  scene.add(ground(H, tint, SIZE, 180, .8));

  // ---- the island far below, with everything on it
  isl.root.scale.setScalar(K); isl.root.position.set(0, -UP, -BACK); isl.root.rotation.y = 0; isl.root.updateMatrixWorld(true); isl.sink(true); isl.land.visible = isl.town.visible = isl.bay.visible = true; isl.way.userData.show(true); for (const f of [...isl.far, ...isl.wild]) f.visible = true; scene.add(isl.root);
  isl.water.material.uniforms.haze.value.copy(scene.fog.color).convertLinearToSRGB(); isl.water.material.uniforms.far.value.set(180, 640);

  // ---- rocks: large ones with snow at the back and the sides, small ones with moss in front, so that nobody comes near the edge
  geo.topRock = stone('#fbfdff', .58, 4); geo.topStone = stone('#84b04a', .86, 3); geo.topRock.computeBoundingBox(); const solid = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 }), A = [], B = [], at = (a, e) => { let q = 12; for (let i = 0; i < 12; i++) q *= e / rim(sin(a) * q, 1 + cos(a) * q); return [sin(a) * q, 1 + cos(a) * q]; };
  for (let i = 0; i < 64; i++) { const a = i / 64 * PI * 2 + rr(-.04, .04), [x, z] = at(a, rr(1.0, 1.12)), b = behind(x, z), big = r(); if (b > .3) { if (big > .35) A.push({ x, z, y: H(x, z) - .4, s: rr(.5, 1.0) + big ** 3 * 1.1 * b, sy: rr(.5, .9) + big ** 3 * 1.5 * b, a: r() * 6 }); } else if (big > .2) B.push({ x, z, y: H(x, z) - .08, s: rr(.22, .55), sy: rr(.20, .34), a: r() * 6 }); }
  for (let i = 0; i < 34; i++) { const a = PI + rr(-1.9, 1.9), [x, z] = at(a, rr(1.18, 1.8)); A.push({ x, z, y: H(x, z) - .5, s: rr(.7, 1.8), sy: rr(.7, 2.0), a: r() * 6, rx: rr(-.15, .15), rz: rr(-.15, .15) }); }
  for (let i = 0; i < 34; i++) { const a = rr(-1.3, 1.3), [x, z] = at(a, rr(1.14, 1.7)); A.push({ x, z, y: H(x, z) - .3, s: rr(.4, 1.4), a: r() * 6 }); }
  // the ledge with the nest
  const ny = geo.topRock.boundingBox.max.y * .70 - .28; for (const [dx, dz, s, sy] of [[0, -.1, 1.3, .70], [1.35, -.9, 1.2, 1.5], [-1.2, -.9, 1.0, .7], [.5, -1.9, 1.5, 2.1], [-.85, .75, .5, .36], [1.0, .75, .6, .4]]) A.push({ x: NEST[0] + dx, z: NEST[1] + dz, y: H(NEST[0] + dx, NEST[1] + dz) - .12, s, sy, a: dx * 3 + 1 });
  for (const [L, g] of [[A, geo.topRock], [B, geo.topStone]]) scene.add(many(g, solid, L));

  // ---- the old tree, its nest carried to the ledge
  const wood = new T.Group(); wood.position.set(TREE[0] + 4, H(...TREE) - .1, TREE[1] + .5); scene.add(wood); const nest = oak(wood, geo); scene.add(nest); nest.position.set(NEST[0], H(...NEST) + ny, NEST[1] + .1); nest.scale.setScalar(.72); cord(wood, [V(-5.12, 1.13, .98), V(-4.18, 1.13, 1), V(-2.72, 1.35, .84)], .13, standard('#95542d'));

  // ---- grass and flowers. Two thick beds, one for the butterfly and one for the bee
  const clear = (x, z) => path(x, z) > .75 && hypot(x - LAND_AT[0], z - LAND_AT[1]) > 1.7 && hypot(x - TREE[0], z - TREE[1]) > 1.5 && hypot(x - NEST[0], z - NEST[1]) > 2.2 && hypot(x - BUSH[0], z - BUSH[1]) > .6 && hypot(x - DOTS[0] - .3, z - DOTS[1]) > .9;
  scene.add(grass(ctx.low ? 1100 : 2600, () => { const a = r() * 6.283, q = sqrt(r()) * 1.0, x = sin(a) * q * 15.2, z = 1 + cos(a) * q * 12; return rim(x, z) < .97 && clear(x, z) ? [x, H(x, z) - .02, z, rr(.7, 1.25)] : null; }, (x, z, c) => tint(x, z, c).multiplyScalar(1.02), { h: .27 }));
  const petals = [flower(5, .080, .02), flower(8, .044, .035), flower(6, .066, .09)], hue = ['#ffffff', '#ff6f9f', '#ffb52e', '#b98cff', '#5c8dff', '#ff8a5c'], F = [[], [], []], S = [], bloom = (x, z, i, s) => { if (rim(x, z) > .95 || !clear(x, z)) return; const q = { x, z, y: H(x, z) - .02, a: r() * 6, s, rx: rr(-.12, .16), rz: rr(-.12, .12) }; F[i % 3].push({ ...q, c: hue[i % 6] }); S.push(q); };
  seed(19); const bed = ([x, z], n, R, s) => { for (let i = 0; i < n; i++) { const a = i * 2.39996, q = R * sqrt(i / n); bloom(x + cos(a) * q * 1.25 + rr(-.1, .1), z + sin(a) * q * .85 + rr(-.1, .1), Math.floor(n2(x + cos(a) * q * .9, z + sin(a) * q * .9 + 30) * 9.99 + r() * 1.4), rr(.72, 1.1) * s); } }; bed([BED[0], BED[1] + .2], 120, 2.5, 1.15); bed([COMB[0] - 1.0, COMB[1] + 2.4], 110, 2.3, 1.15); for (const [x, z] of [[-10.4, 1.2], [-2.6, -5.6], [1.6, -7.4], [10.8, -1.6], [-1.2, 9.4], [2.4, -3.4], [-11.6, -3.4], [8.6, 9.0]]) bed([x, z], 22, 1.1, 1.0); for (let i = 0; i < 90; i++) bloom(rr(-14, 14), rr(-9.5, 12.5), i, rr(.75, 1.05));
  const plain = m => { const old = m.onBeforeCompile; m.onBeforeCompile = q => { old(q); q.fragmentShader = q.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); }; m.customProgramCacheKey = () => 'petal'; return m; }, silk = plain(new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .8 })), leafy = plain(new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true, roughness: .8 })); F.forEach((L, i) => scene.add(many(petals[i], silk, L, false))); scene.add(many(stem(), leafy, S, false));
  const by = H(...BED), cy = H(...COMB); for (const [x, z] of [BED, COMB]) scene.add(Object.assign(many(geo.topStone, solid, [{ x: x - (x < 0 ? .9 : 0), z: z - (x < 0 ? 1.0 : 0), y: H(x, z) - .16, s: .5, sy: .42, a: x }]), {})); const seat = V(BED[0] - .9, by + .22, BED[1] - 1.0), comb = V(COMB[0], cy + .30, COMB[1]); leafSeat(scene, seat.x, seat.y, seat.z, .6); honeycomb(scene, comb.x, comb.y, comb.z, .56);
  const uy = H(...BUSH) - .02, dy = H(...DOTS); twig(scene, geo, BUSH[0], uy, BUSH[1], .72); leafSeat(scene, DOTS[0], dy, DOTS[1], .62); leafSeat(scene, DOTS[0] + .78, dy, DOTS[1] + .22, .72);

  // ---- kite on its string, rainbow, moon, clouds
  const kite = diamond(scene), peg = V(3.0, H(3.0, -8.2), -8.2), kiteAt = V(2.2, 7.4, -9.4); kite.scale.setScalar(.95); mesh(scene, new T.CylinderGeometry(.05, .07, .8, 8), standard('#95542d'), peg.x, peg.y + .3, peg.z); const line = new T.Line(new T.BufferGeometry().setFromPoints([peg.clone().setY(peg.y + .66), kiteAt]), new T.LineBasicMaterial({ color: '#ffffff' })); line.frustumCulled = false; scene.add(line); w.hide.push({ o: kite, only: 'none' });
  const rainbow = arc(scene, -6, -6, -64), moon = fullMoon(scene, -30, 34, -92); rainbow.scale.setScalar(3.0); moon.traverse(o => { o.frustumCulled = true; });
  const white = paint(), low = [], puff = mesh(scene, geo.airCloud1, white, -17, 1.4, 8.4); puff.castShadow = puff.receiveShadow = false; for (let i = 0; i < 15; i++) { const a = i * 2.4 + .4, q = rr(48, 104); low.push({ x: sin(a) * q, z: cos(a) * q - 10, y: rr(-22, -11), s: rr(2, 4.2), a: r() * 6 }); } const drift = many(geo.airMist, white, low, false); drift.receiveShadow = false; scene.add(drift); isl.sky.visible = false; const high = []; for (let i = 0; i < 9; i++) { const a = i * 2.4 + 1, q = rr(60, 120); high.push({ x: sin(a) * q, z: cos(a) * q, y: rr(14, 40), s: rr(2.4, 4.6), a: rr(-.4, .4) }); } const above = many(geo.airCloud1, white, high, false); above.receiveShadow = false; scene.add(above);

  // ---- the families
  const P = (x, dy, z) => V(x, H(x, z) + dy, z), tx = TREE[0] + 4, tz = TREE[1] + .5, ty = H(...TREE) - .1, near = (v, x, y, z) => v.clone().add(V(x, y, z)), roost = V(-5.91 + tx, 4.2 + ty, -.35 + tz), larva = near(comb, 0, .345, 0), worm = near(seat, 0, .425, 0), chick = V(NEST[0], H(...NEST) + ny + .78, NEST[1] + .1), perch = V(-3.22 + tx, 1.80 + ty, .98 + tz);
  const fly = await families(ctx, w, { fast: 7,
    eagle: { size: .95, k: .88, young: .55, portion: 1.12, home: chick, visit: near(chick, 2.0, .7, 1.0), spot: P(3.0, 2.5, -1.2), path: t => V(.4 + 9.2 * sin(t * .21), 10.4 + .7 * sin(t * .5), -2.4 + 7.6 * cos(t * .21)) },
    owl: { size: .66, young: .36, portion: .56, home: V(-4.72 + tx, 1.53 + ty, .98 + tz), spot: perch, path: () => perch },
    bat: { size: .56, k: .65, young: .30, portion: .56, home: V(-4.96 + tx, 3.80 + ty, -.27 + tz), spot: P(-3.6, 2.0, 1.2), call: V(-1.08, -.1, .28), path: (t, n) => roost.clone().lerp(V(-3.6 + 4.4 * sin(t * .8), 4.0 + .7 * sin(t * 1.7), 1.2 + 2.6 * cos(t * .8)), n) },
    butterfly: { size: .50, k: .6, young: .36, portion: .5, home: worm, visit: near(worm, .84, .44, .16), spot: P(BED[0] + 1.6, 1.35, BED[1] + .2), path: t => V(BED[0] + 1.9 * sin(t * .43), 2.1 + .3 * cos(1.9 * t), BED[1] + 1.3 * sin(t * .71)) },
    bee: { size: .46, k: .55, young: .28, portion: .46, home: larva, visit: near(larva, .62, .38, .24), spot: P(COMB[0] - 1.6, 1.3, COMB[1] + 1.6), path: t => V(COMB[0] - 1 + 1.7 * sin(t * .61), 2.0 + .22 * cos(2.6 * t), COMB[1] + 2.3 + 1.2 * sin(t * .97)) },
    humming: { size: .44, k: .6, young: .40, portion: .50, home: V(BUSH[0], uy + 1.10, BUSH[1]), visit: V(BUSH[0] + .58, uy + 1.30, BUSH[1] + .12), spot: P(BUSH[0] + .5, 2.1, BUSH[1] + .7), path: t => V(BUSH[0] + .9 * sin(t * .57), uy + 2.0 + .25 * sin(t * 1.3), BUSH[1] - .3 + .6 * sin(t * .83)) },
    ladybug: { size: .42, k: .55, young: .36, portion: .46, home: V(DOTS[0], dy + .43, DOTS[1]), visit: V(DOTS[0] + .62, dy + .86, DOTS[1] + .30), rest: V(DOTS[0] + .78, dy + .56, DOTS[1] + .22), spot: P(DOTS[0] + 1.0, 1.45, DOTS[1] + .9), path: t => V(DOTS[0] + .5 + 1.2 * sin(t * .49), dy + 1.7 + .25 * cos(t * 1.7), DOTS[1] - .2 + .9 * sin(t * .77)) },
    yaw: (id, t, n, b) => id === 'owl' ? .35 : id === 'eagle' ? t * .21 + PI / 2 : id === 'bat' ? atan2(cos(t * .8) * 3.5, -sin(t * .8) * 2.1) * ease(.4, .8, n) : id === 'butterfly' ? atan2(.82 * cos(t * .43), .92 * cos(t * .71)) : id === 'humming' ? .5 * sin(t * .4) : id === 'ladybug' ? atan2(.59 * cos(t * .49), .69 * cos(t * .77)) : atan2(1.04 * cos(t * .61), 1.16 * cos(t * .97)) });
  w.flutter(3, ['#ffffff', '#ffd23f', '#ff9fc4'], (i, t) => { const [x, z] = [BED, [COMB[0] - 1, COMB[1] + 2.4], [-2.6, -5.6]][i]; return V(x + 1.6 * sin(t * .5 + i * 2), 1.0 + .3 * sin(t * 1.1 + i), z + 1.1 * cos(t * .4 + i)); });

  // ---- things to tap
  let time = 0; const last = {}, lift = id => sin(PI * min(1, (time - (last[id] ?? -10)) / 2)), tap = (id, p, q, col, sound, obj) => ({ id, at: p, r: q, act() { last[id] = time; play(sound); bits.burst(id === 'airCloud' ? 'puff' : 'star', 16, p.clone(), { col, size: .24, v: 2.5, s: 1, g: -1.5, life: 1.7 }); } });
  things.push(tap('airTree', V(TREE[0], ty + 4.6, TREE[1]), 3.0, ['#a2ed49', '#ffe168'], 'swish3'), tap('airNest', V(NEST[0], chick.y - .3, NEST[1]), 1.1, ['#ffe290', '#fffdea'], 'pop2'), tap('airFlowers', V(BED[0], by + .4, BED[1]), 2.2, ['#ff799f', '#fffac7'], 'star1'), tap('airFlowers', V(COMB[0] - 1, cy + .4, COMB[1] + 2.4), 2.0, ['#ffb52e', '#fffac7'], 'star1'), tap('airKite', kiteAt.clone(), 1.5, ['#ff7453', '#ffec39'], 'swish3'), tap('airCloud', V(-17, 2.2, 8.4), 2.6, ['#ffffff'], 'pop2'));
  const bow = tap('airRainbow', V(-6, -6 + 13.5 * 3, -64), 7, ['#ff5e88', '#ffe36c', '#79ffd6'], 'star1'), lunar = tap('airMoon', V(-30, 34, -92), 6, ['#fffbe2', '#ffd764'], 'star1'), sky = things.push(bow) - 1;
  w.tick = (dt, t) => {
    fly(dt, t); time = t; isl.water.material.uniforms.haze.value.copy(scene.fog.color).convertLinearToSRGB(); const n = w.n, k = lift('airKite'); kite.position.set(kiteAt.x + .5 * sin(t * .7), kiteAt.y + .36 * sin(1.4 * t) + k, kiteAt.z); kite.rotation.z = -.18 + .13 * sin(1.7 * t) + .56 * k; { const p = line.geometry.attributes.position; p.setXYZ(1, kite.position.x, kite.position.y, kite.position.z); p.needsUpdate = true; }
    nest.rotation.z = .06 * sin(t * 12) * lift('airNest'); wood.rotation.z = .006 * sin(t * 9) * lift('airTree'); puff.position.x = -17 + .6 * sin(.3 * t); puff.scale.setScalar(1.15 + .4 * lift('airCloud')); drift.position.x = 7 * sin(t * .02); white.emissive.setRGB(.20, .26, .34).multiplyScalar(1 - n);
    for (const band of rainbow.children) band.material.opacity = (.55 + .4 * lift('airRainbow')) * (1 - n); rainbow.visible = n < .99; things[sky] = n > .5 ? lunar : bow; moon.scale.setScalar(1.5 * max(.001, n) * (1 + .13 * lift('airMoon'))); moon.visible = n > .01;
  };
  return w;
}
