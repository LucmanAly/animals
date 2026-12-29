// Walking through a place at the height of a child: tap where to go, or use the joystick.
// What stands in the way is not listed by hand. At the first step into a place, every piece of its scenery between knee and head height
// is drawn into a map of small squares; walls, fences, trees and the pond are then all the same thing: squares a child cannot enter.
// Animals, the tractor and gates move, so they are checked every moment instead. See making/ISLAND.md, "Walking".
import * as T from 'three';
import { clamp, lerp, ease, turn, play } from '../core.js';
import { TRACK, RING } from './land.js';
const { sin, cos, PI, min, max, abs, hypot, atan2, exp, sqrt, floor, round, ceil } = Math, V = (x, y, z) => new T.Vector3(x, y, z);

// The animals are built about a third larger than life, so 1.2 steps here is about 90 cm: the eyes of a three-year-old.
export const EYE = 1.2, BODY = .42, SHY = .85, SPEED = 3.1, LENS = { tall: 66, wide: 54 };
// BODY: how close to a wall. SHY: how close to a big animal or the tractor, or all one would see is a wall of cow
// The places that can be walked. start: x, z and which way to look. soft: plants to walk through.
// holes: x, z and size of a hole in the ground. reach: from how far an animal can be met that a child cannot get close to (it stands in water),
//   or that is so broad that the child would only push it along with the joystick (the crabs)
// front: an animal in a tree is only met from this side (0 = from the sea side), where nothing hides it
// sight: spots that should be in view too while the activities are open (the ostrich runs a round there, and palms stand near)
// stand: where to stand for a thing that is only nice from one side (the tent is open in front). A third number: how far to look up from there (the lighthouse is high)
// side: the picture of its activities is taken from about this side (the pelican goes to the water, and from elsewhere the jetty is in the way)
// swim: the child does not walk but swims, this far above the ground. speed: other than walking
// gate: opens by itself. swing: doors that move, and the angles they pass; the child stays clear of all of them
export const WALKS = {
  farm: { start: [1.2, 12.2, PI + .12], soft: ['reed', 'lily0', 'lily1', 'cabbage', 'carrot'], gate: 'gate', swing: { barndoor: [.18, .7, 1.2, 1.9] } },
  desert: { start: [-.4, 12.2, PI + .1], soft: ['reed', 'lily1', 'drygrass0', 'drygrass1', 'dBloom0', 'dBloom1', 'dBloom2'], sight: { ostrich: [[12.4, -4.6], [10.9, -7.6], [13.9, -7.6], [12.4, -10.6]] }, stand: { tent: [-8.9, 3.0] } },
  savanna: { start: [-2.5, 12.2, PI + .1], soft: ['reed', 'lily1', 'drygrass0', 'drygrass1'], reach: { hippo: 5 } },
  jungle: { start: [-2, 11.6, PI], soft: ['reed', 'lily0', 'lily1', 'fernj'], front: { parrot: 0, sloth: 0 } },
  beach: { start: [-.4, 12.2, PI + .1], soft: ['sGrass0', 'sGrass1', 'sVine', 'sShell0', 'sStar0', 'sStar1'], reach: { flamingo: 5, redcrab: 2.7, hermit: 2.5 }, side: { pelican: 0 }, stand: { lighthouse: [6.6, .4, .34] } },
  ice: { start: [0, 11.8, PI], soft: [], holes: [[-4.5, -7.4, .95]] },
  air: { start: [7.4, 5.2, -PI / 2 - .35], soft: [], holes: [[10.4, 6, 1.2]] }, // the balloon stands there
  sea: { start: [1.6, 1.2, PI + .5], soft: ['kelp', 'seastar', 'shell'], swim: .55, speed: 1.9, reach: { whale: 5.4 } },
  dino: { start: [-.4, 12.6, PI + .08], soft: [], side: { stego: -.25, brachio: .3 } },
  wild: { start: [0, 0, 0], soft: [] }, // the big jungle: it brings its own map (w.grid) and its own start (w.start)
  town: { start: [-.9, 13.6, PI + .1], soft: [], reach: { cat: 2.3 } } // it brings its own map (w.grid) and somebody who helps over the road (w.foot): see foot.js
};

// ---------- the map of squares
const FIELD = { X0: -27, Z0: -23, S: .2, NX: 270, NZ: 210 }; let { X0, Z0, S, NX, NZ } = FIELD; const LOW = .45, HIGH = 1.5, cell = (x, z) => floor((z - Z0) / S) * NX + floor((x - X0) / S), off = (x, z) => x < X0 + S || z < Z0 + S || x > X0 + (NX - 1) * S || z > Z0 + (NZ - 1) * S, cx = i => X0 + (i % NX + .5) * S, cz = i => Z0 + (floor(i / NX) + .5) * S;
// points on the surface of a shape, close enough together that no square is missed
function points(g) {
  const p = g.attributes.position, ix = g.index, n = (ix ? ix.count : p.count) / 3, seen = new Set(), out = [], a = V(), b = V(), c = V();
  for (let t = 0; t < n; t++) {
    const k = j => ix ? ix.getX(t * 3 + j) : t * 3 + j; a.fromBufferAttribute(p, k(0)); b.fromBufferAttribute(p, k(1)); c.fromBufferAttribute(p, k(2)); if (max(a.y, b.y, c.y) < .2 || min(a.y, b.y, c.y) > 2.4) continue;
    const m = max(1, ceil(max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / .13)); for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const u = i / m, v = j / m, w = 1 - u - v, y = a.y * w + b.y * u + c.y * v; if (y < .2 || y > 2.4) continue; const x = a.x * w + b.x * u + c.x * v, z = a.z * w + b.z * u + c.z * v, q = (round(x / .08) + 500) * 4e6 + (round(z / .08) + 500) * 100 + round(y / .15); if (!seen.has(q)) { seen.add(q); out.push(x, y, z); } }
  } return out;
}
// how far every square is from the nearest one that is taken (exact, in two passes)
function distances(taken) {
  const F = new Float32Array(NX * NZ), M = max(NX, NZ), f = new Float64Array(M), d = new Float64Array(M), v = new Int32Array(M), z = new Float64Array(M + 1); for (let i = 0; i < F.length; i++) F[i] = taken[i] ? 0 : 1e9;
  const line = n => { let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 1; q < n; q++) { let s; do { s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); } while (s <= z[k] && --k >= 0); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]]; } };
  for (let x = 0; x < NX; x++) { for (let y = 0; y < NZ; y++) f[y] = F[y * NX + x]; line(NZ); for (let y = 0; y < NZ; y++) F[y * NX + x] = d[y]; } for (let y = 0; y < NZ; y++) { for (let x = 0; x < NX; x++) f[x] = F[y * NX + x]; line(NX); for (let x = 0; x < NX; x++) F[y * NX + x] = sqrt(d[x]) * S; } return F;
}

// api: what walk.js needs from main.js { cam, state(), meet(animal), fire(thing), train(), distance(animal) }
export function walker(api) {
  const me = { x: 0, z: 0, yaw: PI, pitch: -.05, v: 0, y: 0, step: 0 }, stick = { x: 0, y: 0 }, keys = {}; let w = null, name = '', D = null, solid = null, ok = null, movers = [], gate = null, meshes = [], ring = null, goal = null, path = null, hand = 0, kerb = 0, glide = 1, from = null, now = 0, rest = new Map();
  const pace = () => W.slow > 1 ? W.slow : WALKS[name].speed || SPEED, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const W = { on: false, base: 0, slow: 1, /* slow: above 1, steps a second beside an animal that comes along, see lost.js */ me, stick, can: n => !!WALKS[n], get goal() { return goal; }, get held() { return !!w?.foot?.held; }, get path() { return path; }, get map() { return { D, ok, solid }; }, get gate() { return gate; } };

  // what is under the feet: the ground, the top of the water, or a bridge
  const onBridge = (x, z, side = 0) => { for (const b of w.bridges || []) { const [d, a] = b.at(x, z); if (d > -.1 && d < b.len + .1 && abs(a) < b.half + side) return b.y(d); } return null; };
  const level = (x, z) => { let y = (w.grid?.floor || w.H)(x, z); for (const q of w.waters) if (q.position.y > y && hypot(x - q.position.x, z - q.position.z) < (q.geometry.parameters?.radius || 0) * q.scale.x) y = q.position.y; return y; };
  W.floor = (x, z) => w ? onBridge(x, z) ?? level(x, z) + (WALKS[name]?.swim || 0) : 0;

  // ---- read the scenery
  function study(world, geo, isl) {
    w = world; ({ X0, Z0, S, NX, NZ } = w.grid || FIELD); cost = new Float32Array(NX * NZ); back = new Int32Array(NX * NZ); extra = new Float32Array(NX * NZ); const K = WALKS[name], taken = new Uint8Array(NX * NZ), names = new Map(Object.entries(geo).map(([n, g]) => [g, n])), cache = new Map(), beasts = new Set(api.beasts().map(b => b.root)), moving = new Set(w.things.filter(t => t.obj).map(t => t.obj)), m4 = new T.Matrix4(), p = V(); meshes = []; movers = []; gate = null; solid = new Uint8Array(NX * NZ);
    const stamp = (L, m) => { for (let i = 0; i < L.length; i += 3) { p.set(L[i], L[i + 1], L[i + 2]).applyMatrix4(m); if (off(p.x, p.z)) continue; const y = p.y - level(p.x, p.z); if (y > LOW && y < HIGH) solid[cell(p.x, p.z)] = 1; } };
    const visit = o => { if (o === isl.root || beasts.has(o) || o.isLight) return; if (moving.has(o)) { meshes.push(o); return mover(o); } const n = o.isMesh && names.get(o.geometry); if (n && !n.startsWith('f_')) {
      if (n === K.gate) { o.geometry.computeBoundingBox(); gate = { o, x: o.position.x, z: o.position.z, a: o.rotation.y, len: o.geometry.boundingBox.max.x * o.scale.x, k: 0, want: 0 }; meshes.push(o); return; }
      meshes.push(o); if (!K.soft.includes(n)) { if (!cache.has(n)) cache.set(n, points(o.geometry)); const L = cache.get(n), sw = K.swing?.[n]; if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); stamp(L, m4.premultiply(o.matrixWorld)); } else if (sw) { const h = o.parent, a = h.rotation.y; for (const q of sw) { h.rotation.y = -q * Math.sign(o.scale.x); h.updateMatrixWorld(true); stamp(L, o.matrixWorld); } h.rotation.y = a; h.updateMatrixWorld(true); } else stamp(L, o.matrixWorld); } }
      o.children.forEach(visit); };
    w.scene.updateMatrixWorld(true); if (w.grid) { solid = w.grid.solid; meshes = w.grid.meshes; taken.set(w.grid.shut); } else w.scene.children.forEach(visit);
    if (!w.grid) for (let i = 0; i < taken.length; i++) { const x = cx(i), z = cz(i); taken[i] = solid[i] || (w.edge ? w.edge(x, z) : hypot(x * .85, z) > 20.5 || hypot(x, z + RING) > TRACK - 2.7) ? 1 : 0; if (!taken[i]) for (const q of w.waters) if (hypot(x - q.position.x, z - q.position.z) < (q.geometry.parameters?.radius || 0) * q.scale.x && w.H(x, z) < q.position.y - .1) taken[i] = 1;
      for (const [hx, hz, hr] of K.holes || []) if (hypot(x - hx, z - hz) < hr) taken[i] = 1;
      for (const b of w.bridges || []) { const [d, a] = b.at(x, z); if (d < -.05 || d > b.len + .05) continue; if (abs(a) < b.half) taken[i] = solid[i] = 0; else if (abs(a) < b.half + .2) taken[i] = 1; } }
    for (const b of w.bridges || []) meshes.push(b.o);
    D = distances(taken); ok = new Uint8Array(NX * NZ); (w.grid?.seeds || [w.start || K.start]).forEach(([x, z], n) => { const q = [cell(x, z)]; ok[q[0]] = n + 1; while (q.length) { const i = q.pop(); for (const j of [i - 1, i + 1, i - NX, i + NX]) if (!ok[j] && D[j] > BODY + .03) { ok[j] = n + 1; q.push(j); } } }); // ok: every square a child can get to. In the town 1 on this side of the road, 2 on the other
    for (const b of api.beasts()) { b.mesh.computeBoundingBox(); const B = b.mesh.boundingBox; b.shape = { r: (B.max.x - B.min.x) * .46, z0: B.min.z, z1: B.max.z }; }
    ring = new T.Group(); const m = new T.Mesh(new T.TorusGeometry(.40, .055, 10, 44).rotateX(PI / 2), new T.MeshBasicMaterial({ color: '#ffd23f' })), dot = new T.Mesh(new T.SphereGeometry(.11, 16, 10), m.material); dot.scale.y = .5; ring.add(m, dot); ring.visible = false; w.scene.add(ring);
  }
  function mover(o) { const B = new T.Box3(), q = new T.Box3(), inv = o.matrixWorld.clone().invert(), m = new T.Matrix4(); o.traverse(c => { if (!c.isMesh) return; c.geometry.computeBoundingBox(); B.union(q.copy(c.geometry.boundingBox).applyMatrix4(m.multiplyMatrices(inv, c.matrixWorld))); }); movers.push({ o, r: (B.max.x - B.min.x) * .46 * o.scale.x, z0: B.min.z * o.scale.x, z1: B.max.z * o.scale.x }); }
  const up = b => b.still && b.pos.y > w.H(b.x, b.z) + .8 || WALKS[name].swim && b.pos.y - .5 * b.scale > w.H(b.x, b.z) + 2.1; // in a tree, or high in the water: a child goes under it
  // everything that moves, as a rounded bar from (ax, az) to (bx, bz), r thick
  function bars(but, plan) { const L = [], add = (x, z, yaw, z0, z1, r, b) => { const s = sin(yaw), c = cos(yaw), a = min(z0 + r, 0), e = max(z1 - r, 0); L.push({ ax: x + s * a, az: z + c * a, bx: x + s * e, bz: z + c * e, r, b, pad: b && b.scale < .7 ? BODY : SHY }); }; for (const b of api.beasts()) if (b !== but && b.shape && !up(b) && !(plan && b.guest)) add(b.x, b.z, b.yaw, b.shape.z0 * b.scale, b.shape.z1 * b.scale, b.shape.r * b.scale, b); for (const m of movers) add(m.o.position.x, m.o.position.z, m.o.rotation.y, m.z0, m.z1, m.r, null); for (const [x, z, r] of w.foot?.bodies() || []) L.push({ ax: x, az: z, bx: x, bz: z, r, b: null, pad: .55 }); return L; }
  const near = (x, z, q) => { const dx = q.bx - q.ax, dz = q.bz - q.az, t = clamp(((x - q.ax) * dx + (z - q.az) * dz) / (dx * dx + dz * dz || 1)), ex = x - q.ax - dx * t, ez = z - q.az - dz * t, d = hypot(ex, ez) || .001; return { d: d - q.r, nx: ex / d, nz: ez / d }; };
  const room = (x, z) => { if (off(x, z)) return 0; const u = (x - X0) / S - .5, v = (z - Z0) / S - .5, i = floor(u), j = floor(v), a = u - i, b = v - j, k = j * NX + i; return lerp(lerp(D[k], D[k + 1], a), lerp(D[k + NX], D[k + NX + 1], a), b); };
  const free = (ax, az, bx, bz, q = BODY + .02) => { const n = ceil(hypot(bx - ax, bz - az) / .15); for (let i = 1; i <= n; i++) if (room(lerp(ax, bx, i / n), lerp(az, bz, i / n)) < q) return false; return true; };
  const open = (bx, bz) => { const n = ceil(hypot(bx - me.x, bz - me.z) / .15); for (let i = 2; i <= n; i++) if (extra[cell(lerp(me.x, bx, i / n), lerp(me.z, bz, i / n))]) return false; return true; }; // nobody in the way
  // can one see from here to there, over nothing higher than a knee?
  W.clear = (ax, az, bx, bz) => { const n = ceil(hypot(bx - ax, bz - az) / .12); for (let i = 1; i < n; i++) { const x = lerp(ax, bx, i / n), z = lerp(az, bz, i / n); if (!off(x, z) && solid[cell(x, z)]) return false; } return true; };
  W.open = (x, z) => { for (const [i, j] of [[0, 0], [.3, 0], [-.3, 0], [0, .3], [0, -.3]]) if (off(x + i, z + j) || solid[cell(x + i, z + j)]) return false; return true; }; // room for a little one
  const faces = g => { const l = hypot(g.x - me.x, g.z - me.z); for (let t = .12; t < l; t += .12) { const x = lerp(me.x, g.x, t / l), z = lerp(me.z, g.z, t / l); if (!off(x, z) && solid[cell(x, z)]) return l - t < g.thing.r + 1; } return true; }; // the first thing in front is the thing itself, not a fence or a bush
  const closest = (x, z, on = 0) => { let b = -1, bd = 1e9; for (let i = 0; i < ok.length; i++) if (on ? ok[i] === on : ok[i]) { const d = (cx(i) - x) ** 2 + (cz(i) - z) ** 2; if (d < bd) { bd = d; b = i; } } return b; };

  // ---- the way there: round fences, houses, the pond and whoever stands about
  let cost, back, extra;
  function plan(x, z, but, ax = me.x, az = me.z) {
    const a = closest(ax, az), b = closest(x, z, ok[a]), tx = b % NX, tz = floor(b / NX), h = i => { const p = abs(i % NX - tx), q = abs(floor(i / NX) - tz); return max(p, q) + .414 * min(p, q); }; extra.fill(0); for (const q of bars(but, true)) { const R = q.r + q.pad + .12, i0 = max(1, floor((min(q.ax, q.bx) - R - X0) / S)), i1 = min(NX - 2, ceil((max(q.ax, q.bx) + R - X0) / S)), j0 = max(1, floor((min(q.az, q.bz) - R - Z0) / S)), j1 = min(NZ - 2, ceil((max(q.az, q.bz) + R - Z0) / S)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * NX + i; if (near(cx(k), cz(k), q).d < q.pad + .12) extra[k] = 14; } }
    cost.fill(1e9); cost[a] = 0; back[a] = -1; const Hk = [h(a)], Hi = [a], push = (k, i) => { let c = Hk.length; Hk.push(k); Hi.push(i); while (c) { const p = (c - 1) >> 1; if (Hk[p] <= k) break; Hk[c] = Hk[p]; Hi[c] = Hi[p]; c = p; } Hk[c] = k; Hi[c] = i; }, pop = () => { const t = Hi[0], k = Hk.pop(), i = Hi.pop(), n = Hk.length; if (n) { let c = 0; for (;;) { let q = 2 * c + 1; if (q >= n) break; if (q + 1 < n && Hk[q + 1] < Hk[q]) q++; if (Hk[q] >= k) break; Hk[c] = Hk[q]; Hi[c] = Hi[q]; c = q; } Hk[c] = k; Hi[c] = i; } return t; };
    const N8 = [[-1, 1], [1, 1], [-NX, 1], [NX, 1], [-NX - 1, 1.414], [-NX + 1, 1.414], [NX - 1, 1.414], [NX + 1, 1.414]], done = new Uint8Array(NX * NZ); while (Hk.length) { const i = pop(); if (i === b) break; if (done[i]) continue; done[i] = 1; for (const [d, l] of N8) { const j = i + d; if (!ok[j] || done[j]) continue; const c = cost[i] + l * (1 + max(0, 1 - D[j]) * 1.3 + extra[j]); if (c < cost[j]) { cost[j] = c; back[j] = i; push(c + h(j), j); } } }
    if (cost[b] >= 1e9) return null; const L = []; for (let i = b; i >= 0; i = back[i]) L.push([cx(i), cz(i)]); return L.reverse();
  }
  const length = () => { if (!path) return 0; let d = 0, x = me.x, z = me.z; for (let i = path.i; i < path.length; i += 3) { d += hypot(path[i][0] - x, path[i][1] - z); [x, z] = path[i]; } const e = path[path.length - 1]; return d + hypot(e[0] - x, e[1] - z); };

  // ---- where to go. kind: 'spot', 'animal', 'thing', 'train'
  function release() { const b = goal?.beast; if (b && goal.kind === 'animal' && !goal.a.trick && api.state() === 'walk') { b.held = false; b.face = null; b.timer = 1.5; } }
  // the spot to walk to: the thing itself, or for an animal in a tree a spot in front of it
  const front = a => a.front ?? WALKS[name].front?.[a.id], stand = g => g.kind === 'thing' ? g.thing.stand || WALKS[name].stand?.[g.thing.id] : null, aim = g => { if (g.over) return w.foot.kerb(g.over); if (stand(g)) return stand(g); const f = g.kind === 'animal' ? front(g.a) : null; if (f == null) return [g.x, g.z]; const q = reach(g.a) * .85; return [g.x + sin(f) * q, g.z + cos(f) * q]; };
  function head(g) { release(); goal = g; g.t = 0; g.stuck = 0; g.last = [me.x, me.z]; if (w.foot) { const mine = ok[closest(me.x, me.z)]; g.over = 0; g.over = ok[closest(...aim(g))] === mine ? 0 : mine; } path = plan(...aim(g), g.beast); if (!path) { release(); goal = null; ring.visible = false; return; } path.i = 0; hand = 0; ring.visible = g.kind !== 'animal'; if (ring.visible) { const e = g.kind === 'spot' && path ? g.over ? (i => [cx(i), cz(i)])(closest(g.x, g.z, 3 - g.over)) : path[path.length - 1] : [g.x, g.z]; if (g.kind === 'spot') { g.x = e[0]; g.z = e[1]; } ring.position.set(e[0], W.floor(e[0], e[1]) + .1 - (WALKS[name].swim || 0), e[1]); if (g.kind === 'thing') ring.visible = false; } }
  W.stop = () => { release(); goal = path = null; if (ring) ring.visible = false; };
  W.to = (x, z) => { const here = w.foot && ok[closest(me.x, me.z)]; if (here && w.foot.onCrossing(x, z)) [x, z] = w.foot.other(here); else if (here && w.road?.(x, z)) { w.foot.road(); const i = closest(x, z, here); x = cx(i); z = cz(i); } head({ kind: 'spot', x, z }); }; // in the town: a tap on the crossing means over it, a tap on the road goes only up to it
  const cross = n => { const g = goal; stick.x = stick.y = 0; path = null; w.foot.over(n).then(there => { if (there && g && goal === g) { hand = 0; head(g); } }); };
  W.toAnimal = (a, beast = a.beast) => { if (!a.trick) { beast.stopGo?.(); beast.held = true; beast.mode = 'stand'; } head({ kind: 'animal', a, beast, x: beast.x, z: beast.z }); };
  W.toThing = t => { if (t.cross) return W.to(t.at.x, t.at.z); const p = t.obj ? t.obj.position : t.at; if (t.far) return api.fire(t); /* too far out for a walk: the bridge of the train in the town */ head({ kind: 'thing', thing: t, x: p.x, z: p.z }); };
  W.way = (ax, az, x, z, but) => plan(x, z, but, ax, az); // the way for an animal
  W.toTrain = p => head({ kind: 'train', x: p.x, z: p.z });

  // ---- in and out
  W.ready = (world, n, geo, isl) => { if (w === world) return; name = n; study(world, geo, isl); const s = w.start || WALKS[n].start; Object.assign(me, { x: s[0], z: s[1], yaw: s[2] }); };
  const home = () => { const s = w.start || WALKS[name].start; Object.assign(me, { x: s[0], z: s[1], yaw: s[2] }); };
  W.put = (x, z, yaw) => { const c = closest(x, z); Object.assign(me, { x: cx(c), z: cz(c), yaw }); };
  W.start = (world, n, geo, isl, C, anew) => { /* anew: from the first spot */ W.ready(world, n, geo, isl); W.on = true; if (w.foot) { if (anew || w.foot.onCrossing(me.x, me.z) || w.road?.(me.x, me.z) /* it stopped half-way over: never begin on the road */ || ok[closest(me.x, me.z)] !== 1) home(); w.foot.start(W); } goal = path = null; rest.clear(); me.pitch = -.05; me.v = 0; me.y = W.floor(me.x, me.z); blend(C); };
  W.end = () => { if (W.on) w?.foot?.end(); W.stop(); W.on = false; stick.x = stick.y = 0; if (gate) gate.want = 0; };
  W.drop = () => { W.on = false; w = goal = path = null; ring = gate = D = ok = solid = null; meshes = []; movers = []; stick.x = stick.y = 0; };
  const blend = C => { from = { ...C }; glide = 0; };
  // how close opens the four activities, and the place to stand while they are open: near where the child came from, with nothing in between
  const reach = a => WALKS[name].reach?.[a.id] ?? clamp(api.distance(a) * .66, 1.25, 4.2);
  W.spot = (a, d) => { const b = d && a.visit || a.beast.spot || a.beast; d ??= api.distance(a); const f = front(a), see = WALKS[name].sight?.[a.id] || []; let y0 = atan2(me.x - b.x, me.z - b.z); const e = WALKS[name].side?.[a.id]; if (f != null) y0 = f + clamp(turn(f, y0), -.5, .5); else if (e != null) y0 = e + clamp(turn(e, y0), -.3, .3); let best = y0, bs = 1e9; for (let i = 0; i <= 40; i++) { const y = y0 + ceil(i / 2) * (i & 1 ? 1 : -1) * .157, x = b.x + sin(y) * d, z = b.z + cos(y) * d, s = abs(y - y0) + (f != null && abs(turn(f, y)) > .55 ? 4 : 0) + (W.clear(x, z, b.x + sin(y) * .7 * a.size, b.z + cos(y) * .7 * a.size) ? 0 : 3) + (off(x, z) || room(x, z) < BODY ? 2 : 0) + (off(x, z) || !ok[cell(x, z)] ? 1 : 0) + .9 * see.filter(q => !W.clear(x, z, ...q)).length; if (s < bs - 1e-6) { bs = s; best = y; } } W.base = best; goal = path = null; ring.visible = false; return best; };
  // how far to look up: only for the ones in a tree
  const tilt = a => { const b = a.beast; return up(b) ? clamp(atan2(b.pos.y + a.look[0] * b.scale - me.y - EYE, hypot(b.x - me.x, b.z - me.z)), -.05, .6) : -.05; };
  // after the activities the child stands where the picture was taken from
  W.back = (a, C) => { const q = cos(C.p) * C.d, i = closest(C.x + sin(C.yaw) * q, C.z + cos(C.yaw) * q); me.x = cx(i); me.z = cz(i); me.yaw = atan2(a.beast.x - me.x, a.beast.z - me.z); me.v = 0; me.y = W.floor(me.x, me.z); me.pitch = tilt(a); rest.set(a, now); blend(C); };
  W.look = (dx, dy) => { me.yaw += dx; me.pitch = clamp(me.pitch + dy, -.75, .6); hand = now; };

  // ---- one moment of walking
  W.tick = dt => {
    now += dt; if (!w) return; if (gate) { const mx = gate.x + cos(gate.a) * gate.len / 2, mz = gate.z - sin(gate.a) * gate.len / 2, open = W.on && hypot(me.x - mx, me.z - mz) < 2.9 ? 1 : 0; if (open !== gate.want) { gate.want = open; if (W.on) play(open ? 'swish3' : 'snap', { vol: .4 }); } gate.k += clamp(gate.want - gate.k, -dt * 1.2, dt * 1.8); gate.o.rotation.y = gate.a + 2.92 * ease(0, 1, gate.k); }
    if (!W.on || api.state() !== 'walk') return; if (w.foot?.held) { me.dx = sin(me.yaw); me.dz = cos(me.yaw); me.step += abs(me.v) * dt; me.y += (W.floor(me.x, me.z) - me.y) * (1 - exp(-dt * 10)); return; } const kx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), ky = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0), sx = clamp(stick.x + kx, -1, 1), sy = clamp(stick.y + ky, -1, 1), push = hypot(sx, sy) > .12; let vx = 0, vz = 0, want = 0;
    if (push) { if (goal) W.stop(); me.yaw -= sx * abs(sx) * 2.1 * dt; want = -sy * (sy < 0 ? pace() : pace() * .5); vx = sin(me.yaw); vz = cos(me.yaw); const n = want > .5 && w.foot ? w.foot.at(me.x, me.z) : 0; kerb = n && cos(me.yaw) * (n === 1 ? -1 : 1) > .7 && hypot(me.x - me.wasX, me.z - me.wasZ) < 1.2 * dt ? kerb + dt : 0; /* it pushes, but the road is closed */ me.wasX = me.x; me.wasZ = me.z; if (kerb > .35) { kerb = 0; return cross(n); } }
    else if (goal && path) {
      const g = goal; if (g.beast) { g.x = g.beast.x; g.z = g.beast.z; } else if (g.thing?.obj) { g.x = g.thing.obj.position.x; g.z = g.thing.obj.position.z; }
      if ((g.t += dt) > .8) { g.t = 0; const m = hypot(me.x - g.last[0], me.z - g.last[1]); g.last = [me.x, me.z]; g.stuck = m < .12 && abs(turn(me.yaw, g.way ?? me.yaw)) < .8 ? g.stuck + 1 : 0; path = plan(...aim(g), g.beast) || path; path.i ??= 0; }
      let i = path.i; while (i < path.length - 1 && hypot(path[i][0] - me.x, path[i][1] - me.z) < .35) i++; for (let j = min(path.length - 1, i + 24); j > i; j--) if (free(me.x, me.z, ...path[j]) && open(...path[j])) { i = j; break; } path.i = i;
      const e = path[path.length - 1], left = length(), dx = path[i][0] - me.x, dz = path[i][1] - me.z, d = hypot(dx, dz) || 1; g.way = left > .5 ? atan2(dx, dz) : g.kind === 'spot' ? me.yaw : atan2(g.x - me.x, g.z - me.z); vx = dx / d; vz = dz / d; want = min(pace(), .5 + left * 2.2) * (abs(turn(me.yaw, g.way)) > 1 ? .3 : 1);
      const close = g.kind === 'train' ? hypot(g.x - me.x, g.z - me.z) < 5 : g.kind === 'thing' && !stand(g) && hypot(g.x - me.x, g.z - me.z) < g.thing.r + 2.6 && faces(g); if (close) g.way = atan2(g.x - me.x, g.z - me.z); // near enough: turn to it, not along the way round it
      if (now - hand > 1.4 || !hand) me.yaw += clamp(turn(me.yaw, g.way) * (1 - exp(-dt * 4)), -2.6 * dt, 2.6 * dt);
      const there = hypot(e[0] - me.x, e[1] - me.z) < .22;
      if (g.over) { if (there || g.stuck > 3 && w.foot.close(me.x, me.z, g.over)) return cross(g.over); /* somebody stands in the way, but the kerb is reached */ if (g.stuck > 14) W.stop(); } else
      if (g.kind === 'animal') { if (there || g.stuck > 2) { want = 0; W.stop(); if (hypot(g.x - me.x, g.z - me.z) < reach(g.a) * 1.7) return api.meet(g.a); } }
      else if (there || close || g.stuck > 2) { if (g.kind === 'spot' || g.stuck > 2) W.stop(); else { const face = atan2(g.x - me.x, g.z - me.z); want = 0; if (abs(turn(me.yaw, face)) < .25) { W.stop(); g.kind === 'thing' ? api.fire(g.thing) : api.train(); } else me.yaw += clamp(turn(me.yaw, face), -2.4 * dt, 2.4 * dt); } }
    }
    me.v += (want - me.v) * (1 - exp(-dt * 7)); if (!push && !goal && abs(me.v) < .05) me.v = 0; if (vx || vz) { me.dx = vx; me.dz = vz; } me.x += (me.dx || 0) * me.v * dt; me.z += (me.dz || 0) * me.v * dt; collide(dt); const high = goal && path && stand(goal)?.[2]; if (high && length() < 1.5) me.pitch += (high - me.pitch) * (1 - exp(-dt * 3)); else if (!now || now - hand > 2.2) me.pitch += ((goal?.kind === 'animal' ? tilt(goal.a) : -.05) - me.pitch) * (abs(me.v) > .4 ? 1 - exp(-dt * 1.6) : 0);
    me.step += abs(me.v) * dt; me.y += (W.floor(me.x, me.z) - me.y) * (1 - exp(-dt * 10)); if (ring.visible) { ring.children[0].scale.setScalar(1 + .16 * sin(now * 6)); }
    greet(push);
  };
  function collide(dt) {
    for (const q of bars()) { const n = near(me.x, me.z, q), k = q.pad - n.d; if (k <= 0) continue; const b = q.b; if (b && !b.held && !b.to) { b.x -= n.nx * min(k, dt * .8); b.z -= n.nz * min(k, dt * .8); if (b.mode === 'walk') { b.mode = 'stand'; b.timer = 2; } } const e = min(k, dt * 5); me.x += n.nx * e; me.z += n.nz * e; }
    if (gate) { const a = gate.o.rotation.y, q = { ax: gate.x, az: gate.z, bx: gate.x + cos(a) * gate.len, bz: gate.z - sin(a) * gate.len, r: .06 }, n = near(me.x, me.z, q), k = BODY * .8 - n.d; if (k > 0) { const e = min(k, dt * 5); me.x += n.nx * e; me.z += n.nz * e; } }
    for (let i = 0; i < 4; i++) { const d = room(me.x, me.z); if (d >= BODY) break; const e = .1, gx = room(me.x + e, me.z) - room(me.x - e, me.z), gz = room(me.x, me.z + e) - room(me.x, me.z - e), l = hypot(gx, gz); if (l < 1e-4) { const c = closest(me.x, me.z); me.x = cx(c); me.z = cz(c); break; } me.x += gx / l * (BODY - d + .001); me.z += gz / l * (BODY - d + .001); }
  }
  // walking up to an animal, or to its little one, opens the activities
  function greet(push) {
    for (const [a, t] of rest) if (WALKS[name].swim ? now - t > 8 : now - t > 5 || hypot(a.beast.x - me.x, a.beast.z - me.z) > reach(a) + 1) rest.delete(a); /* swimmers come and go by themselves: one that was just met does not open again at once */ if (goal?.kind === 'animal') { const b = goal.beast, d = hypot(b.x - me.x, b.z - me.z); if (d < 9 && !goal.a.trick) b.face = atan2(me.x - b.x, me.z - b.z); }
    let best = null, bd = 1e9; const L = []; for (const id in w.animals) { const a = w.animals[id]; L.push([a, a.beast, reach(a)]); for (const k of a.kids) L.push([a, k, a.beast.spot ? 2.5 : 1.0 + 1.2 * k.scale]); if (a.mum) L.push([a, a.mum, reach(a)]); } for (const b of w.extras) if (w.animals[b.id]) L.push([w.animals[b.id], b, reach(w.animals[b.id])]);
    for (const [a, b, r] of L) { if (b.guest) continue; /* it walks with the child */ const d = hypot(b.x - me.x, b.z - me.z), mine = goal?.kind === 'animal' && goal.beast === b; if (d > r || d > bd || !(b.spot === undefined && a.beast.spot && b.pos.y > me.y + 1.2) && !W.clear(me.x, me.z, b.x, b.z)) continue; if (a.beast.spot && !mine && b.pos.y > me.y + (WALKS[name].swim ? 5.5 : 4)) continue; /* a nest on a ledge can be seen from below; a bird high in the sky is not met by walking under it */ const f = front(a); if (f != null && abs(turn(f, atan2(me.x - b.x, me.z - b.z))) > (mine ? .6 : 1.2)) continue; if (!mine) { if (goal && (goal.kind !== 'spot' || goal.led /* the guide bird leads it: it only stops before the animal, see guide.js */ || hypot(goal.x - b.x, goal.z - b.z) > r)) continue; if (rest.has(a) || !push && !goal || push && (me.v < .4 || d > r * .88)) continue; if (abs(turn(me.yaw, atan2(b.x - me.x, b.z - me.z))) > .6) continue; } best = a; bd = d; if (mine) break; }
    if (best) { const b = goal?.beast; if (b && b !== best.beast) { b.held = false; b.face = null; } goal = path = null; stick.x = stick.y = 0; me.v = 0; api.meet(best); }
  }

  // ---- the camera, written the way main.js keeps it: a spot to look at, a distance and two angles
  W.camera = (C, dt) => { const d = 4, p = me.pitch, e = me.y + EYE + (calm ? 0 : WALKS[name].swim ? .055 * sin(now * 1.1) : .022 * sin(me.step * 4.6) * clamp(abs(me.v) / SPEED)), G = { x: me.x + sin(me.yaw) * cos(p) * d, y: e + sin(p) * d, z: me.z + cos(me.yaw) * cos(p) * d, d, yaw: me.yaw + PI, p: -p }; glide = min(1, glide + dt / 1.5); if (glide < 1) { const k = ease(0, 1, glide); G.yaw = from.yaw + turn(from.yaw, G.yaw); for (const n in G) C[n] = lerp(from[n], G[n], k); } else Object.assign(C, G); };

  // ---- a finger on the picture: what is there?
  const ray = new T.Raycaster(), v2 = new T.Vector2(); W.pick = (nx, ny) => {
    ray.setFromCamera(v2.set(nx, ny), api.cam); const o = ray.ray.origin, r = ray.ray.direction, hit = ray.intersectObjects(meshes, true)[0], p = V(); let g = 0; for (let t = .4; t < 60; t += .2) { p.copy(o).addScaledVector(r, t); if (p.y < (w.top?.call ? w.top : w.H)(p.x, p.z)) { g = t; break; } } if (hit && (!g || hit.distance < g + .1)) return { far: hit.distance, at: hit.point, solid: hit.object }; if (g) return { far: g, at: p.clone() }; return null; };
  W.tapGround = (nx, ny) => { const h = W.pick(nx, ny); ray.setFromCamera(v2.set(nx, ny), api.cam); const r = ray.ray.direction, l = hypot(r.x, r.z) || 1, q = min(h ? hypot(h.at.x - me.x, h.at.z - me.z) : 7, 17); W.to(me.x + r.x / l * q, me.z + r.z / l * q); };
  // of a thing in a world: far: it answers from where the child stands. air: a tap beside or through it counts too (steam, the light in a gate), see point() in main.js. on(x, z): all of this ground belongs to it (a lake)
  W.thing = h => { if (!h || h.solid && w.bridges?.some(b => h.solid.parent === b.o)) return null; let best = null, bd = 1e9; for (const t of w.things) { if (t.gone?.() || w.foot && t.obj) continue; const p = t.obj ? t.obj.position : t.at, d = hypot(h.at.x - p.x, h.at.z - p.z), flat = !h.solid && t.at.y > .65, R = t.on?.(h.at.x, h.at.z) ? 99 : h.solid ? t.r * 1.2 + .5 : t.r; if (flat || d > R || d / R > bd) continue; bd = d / R; best = t; } return best; };

  addEventListener('keydown', e => { if (e.key.length === 1) keys[e.key.toLowerCase()] = true; else keys[e.key] = true; }); addEventListener('keyup', e => { keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  return W;
}
