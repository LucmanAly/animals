// The inside of the shop: a room of its own with its own light, far from the town. It is made when a game goes in, and let go when it comes out again (plays.js, shop()).
//   const room = await inside(ctx, w)      room.scene is drawn instead of the town while w.inside is room
//   room.update(dt, t)  every moment       room.dispose()  gives everything back; pictures are only those that people outside wear too
//   room.foods[id]  { at, wob }: where a food stands on the shelf; wob = 1 lets it wiggle.   room.food(id)  one piece to carry about
//   room.fly(o, to, seconds)  o flies in a bow to a point (a function that gives it); its answer has .done
// x: to the right, z: towards the camera. The shelf stands at the back on the left, the counter on the right. The wall with the door is behind the camera and is not seen from there.
import * as T from 'three';
import { getJSON, scenery, paint, clamp, SIZE } from '../core.js';
import { Kit, material, PLANKS, SLABS, GLASS, BULB, RIBS } from './kit.js';
import { Person } from './people.js';
const { sin, cos, PI, max, exp } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

// what there is to buy, in three rows of the shelf from the top. s: how large, L: where the pieces lie in their crate: x, y, z, turned by y, leaning by z
const row = (n, dx, y, z, a = [-.2, .35]) => Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * dx, y, z, a[i % 2], 0]);
export const FOODS = {
  bread: { s: .95, L: [[0, .02, -.14, .06, 0], [.02, .02, .13, -.05, 0], [-.01, .23, -.03, .04, 0]] }, milk: { s: .92, L: [...row(4, .225, .02, -.12, [.05, 0]), ...row(4, .225, .02, .13, [-.04, .03])] }, cheese: { s: .84, L: [[-.2, .02, -.06, -.25, 0], [.2, .02, -.02, .15, 0], [0, .24, -.06, .05, 0]] },
  apple: { s: .43, L: [...row(4, .215, .02, -.15), ...row(4, .215, .02, .08), ...row(3, .215, .19, -.04)] }, banana: { s: .56, L: [[-.27, .02, -.12, .1, .05], [.0, .02, -.10, -.1, 0], [.27, .02, -.12, .05, -.05]] }, egg: { s: .44, L: [...row(5, .172, .02, -.15), ...row(5, .172, .02, .02), ...row(5, .172, .02, .18)] },
  carrot: { s: .50, L: [...row(5, .175, -.10, -.12), ...row(4, .175, -.12, .08)] }, melon: { s: .58, L: [[-.23, .02, -.02, -.35, 0], [.23, .02, -.02, .1, 0]] },
};
const ROWS = [['bread', 'milk', 'cheese'], ['apple', 'banana', 'egg'], ['carrot', 'melon', 'flowers']], PITCH = .99, SHELF = { x: -.55, z: -5.02, y: [1.72, 1.03, .34] };
export const COUNTER = { x: 3.4, z: -3.5, h: .96 };
const WOOD = '#d9a566', DARKWOOD = '#b57f45', TEAL = '#4f9f96', WHITE = '#fffdf6';

// ---------- food that no animal eats is built here
const BUILT = {
  bread(k) { k.at(0, .135, 0, 0, q => q.lathe([[0, -.37], [.06, -.355], [.115, -.29], [.138, -.16], [.142, 0], [.138, .16], [.115, .29], [.06, .355], [0, .37]], 16, 0, 0, 0, '#d08a3e'), 0, PI / 2); for (const x of [-.2, -.07, .06, .19]) k.at(x, .262 - Math.abs(x) * .05, 0, .5, q => q.ball(.07, 0, 0, 0, '#f3cf94', 10, { flat: .32 })); },
  milk(k) { const w = .115; k.box(.23, .32, .23, 0, 0, 0, '#ffffff', { bev: .012 }); k.box(.236, .11, .236, 0, .03, 0, '#3f8fd6', { bev: .012 }); k.quad([[-w, .32, w], [w, .32, w], [w, .43, 0], [-w, .43, 0]], '#3f8fd6'); k.quad([[w, .32, -w], [-w, .32, -w], [-w, .43, 0], [w, .43, 0]], '#3f8fd6'); for (const s of [1, -1]) k.at(s * w, 0, 0, s * PI / 2, q => q.plate([[-w, .32], [w, .32], [0, .43]], 0, 0, '#ffffff')); k.box(.23, .055, .022, 0, .42, 0, '#ffffff', { bev: .006 });
    k.plate([[-.045, .20], [-.02, .165], [.02, .165], [.045, .20], [.03, .245], [0, .295], [-.03, .245]], .122, 0, '#3f8fd6'); }, // a drop
  cheese(k) { const h = .23; k.at(0, 0, 0, 0, q => q.plate([[-.29, -.13], [.27, -.17], [.29, .16]], h, h, '#ffd04a', { side: '#ffdb66' }), -PI / 2); for (const [x, y, r] of [[-.12, .10, .035], [.0, .16, .028], [.06, .07, .045], [.18, .15, .035], [.20, .05, .022]]) k.at(x, y, .152 + x * .05, .06, q => q.disc(r, 0, 0, .003, '#e0a527', 14)); for (const [x, z, r] of [[.1, .02, .035], [.2, -.05, .028], [-.02, .06, .024]]) k.at(x, h + .003, z, 0, q => q.disc(r, 0, 0, 0, '#e8b13a', 12), -PI / 2); },
};
export async function foodShapes(mat) {
  const pack = await scenery(await getJSON('models/shop.json', SIZE.shop || 8e4)), leafy = paint(), S = {}; for (const id in FOODS) { if (BUILT[id]) { const k = new Kit(); BUILT[id](k); S[id] = { geo: k.geometry(), mat }; } else S[id] = { geo: pack[id], mat: leafy }; } return S;
}

export async function inside(ctx, w) {
  const scene = new T.Scene(), mat = material(), wood = new Kit(), k = new Kit(), X0 = -4.6, X1 = 5.6, Z0 = -5.62, Z1 = 1.0, H = 3.35; scene.background = new T.Color('#fff1d6'); mat.userData.L.always = 1; scene.environment = w.scene.environment; scene.environmentIntensity = .34; scene.fog = new T.Fog('#fff1d6', 60, 90);
  const [S, keeper] = await Promise.all([foodShapes(mat), Person.make('woman', { job: 'shopkeeper', face: 'woman2', skin: 3, hair: 'black', cloth: '#4f9f62' })]);
  // ---- the room. Each wall is only seen from inside
  const wall = '#ffe9c4', low = '#7cc0b6'; k.quad([[X0, 0, Z1], [X1, 0, Z1], [X1, 0, Z0], [X0, 0, Z0]], '#ecd9b6', SLABS); k.quad([[X0, H, Z0], [X1, H, Z0], [X1, H, Z1], [X0, H, Z1]], '#fff8ea');
  for (const [x, z, a, L] of [[(X0 + X1) / 2, Z0, 0, X1 - X0], [X0, (Z0 + Z1) / 2, PI / 2, Z1 - Z0], [X1, (Z0 + Z1) / 2, -PI / 2, Z1 - Z0], [(X0 + X1) / 2, Z1, PI, X1 - X0]]) k.at(x, 0, z, a, q => { q.quad([[-L / 2, 0, 0], [L / 2, 0, 0], [L / 2, H, 0], [-L / 2, H, 0]], wall); q.quad([[-L / 2, 0, .012], [L / 2, 0, .012], [L / 2, .92, .012], [-L / 2, .92, .012]], low, PLANKS); if (a !== PI) q.box(L, .07, .05, 0, .92, .02, WHITE, { bev: .015 }); });
  // the wall with the door, seen when somebody comes in
  k.at(0, 0, Z1 - .01, PI, q => { q.quad([[-.8, 0, .03], [.8, 0, .03], [.8, 2.5, .03], [-.8, 2.5, .03]], '#a9dcf0', GLASS, 0, [[4, .5], [5, .5], [5, 1], [4, 1]]); });
  const door = new T.Group(); { const d = new Kit(), glass = { bars: [0, 0], t: .06, curtain: false, sill: '#2f7f78', frame: '#2f7f78', glass: '#b9e6f6' }; for (const s of [-1, 1]) { d.box(.09, 2.5, .12, s * .84, 0, 0, WHITE); d.window(s * .4, .3, 0, .60, 1.95, glass); d.box(.78, .24, .06, s * .4, 0, .03, '#2f7f78', { bev: .02 }); d.box(.04, .32, .05, s * .08, 1.0, .10, '#f0b93a', { bev: .015 }); } d.box(1.86, .14, .14, 0, 2.5, 0, WHITE); for (const x of [-2.9, 2.9]) { d.window(x, .95, 0, 2.5, 1.7, { bars: [1, 0], curtain: false, glass: '#b9e6f6', t: .1 }); d.flowerbox(x, .92, .02, 2.2, ['#ff6f8f', '#ffd23f', '#ffffff']); } const o = d.mesh(mat); o.rotation.y = PI; o.position.z = Z1 - .05; door.add(o); } scene.add(door);
  // ---- the shelf
  { const W = PITCH * 3 + .1, x = SHELF.x, z = SHELF.z; for (const s of [-1, 1]) wood.box(.08, 2.42, .68, x + s * W / 2, 0, z - .2, WOOD, { bev: .02 }); wood.box(W + .24, .10, .76, x, 2.42, z - .2, WOOD, { bev: .03 }); wood.quad([[x - W / 2, 0, z - .5], [x + W / 2, 0, z - .5], [x + W / 2, 2.42, z - .5], [x - W / 2, 2.42, z - .5]], '#f3d9ab', PLANKS); wood.box(W, .16, .6, x, 0, z - .2, DARKWOOD);
    for (const s of [-.5, .5]) wood.box(.045, 2.3, .5, x + s * PITCH, .1, z - .25, WOOD, { bev: .01 }); for (const y of SHELF.y) { wood.box(W, .05, .62, x, y - .09, z - .19, WOOD, { bev: .012 }); for (let i = 0; i < 3; i++) wood.at(x + (i - 1) * PITCH, y - .03, z - .13, 0, q => { q.box(.88, .03, .52, 0, 0, 0, DARKWOOD, { bev: .008 }); q.box(.90, .13, .035, 0, 0, .25, '#c98f52', { bev: .012 }); }, .16); }
    // a striped roof over it, like the one outside
    const n = 11, aw = W + .5; k.at(x, 2.90, z - .42, 0, q => { for (let i = 0; i < n; i++) q.box(aw / n + .002, .04, .95, -aw / 2 + (i + .5) * aw / n, 0, .47, i % 2 ? WHITE : '#3f9c52', { bev: 0 }); }, .42); for (let i = 0; i < n; i++) { const u = aw / n, c = x - aw / 2 + (i + .5) * u; k.plate([[c - u / 2, 0], [c - u * .28, -.08], [c, -.11], [c + u * .28, -.08], [c + u / 2, 0], [c + u / 2, .13], [c - u / 2, .13]].map(([a, b]) => [a, b + 2.42]), z + .46, .025, i % 2 ? WHITE : '#3f9c52'); } }
  // ---- the counter with the till. The little window of the till shows a smile, no numbers
  { const { x, z, h } = COUNTER; wood.box(2.3, h - .07, .66, x, 0, z, TEAL, { bev: .04 }); wood.box(2.46, .08, .80, x, h - .08, z, WOOD, { bev: .03 }); for (const s of [-.75, 0, .75]) wood.box(.62, .60, .03, x + s, .16, z + .33, '#5fb3a8', { bev: .02 }); wood.box(2.3, .10, .70, x, 0, z, '#3a7d76', { bev: .02 });
    k.at(x + .72, h, z - .05, 0, q => { q.box(.50, .16, .42, 0, 0, 0, '#f4f1e8', { bev: .04 }); q.at(0, .15, -.06, 0, e => { e.box(.46, .30, .10, 0, 0, 0, '#e8574c', { bev: .04 }); }, -.32); q.at(0, .15, -.06, PI, e => e.at(0, .06, .075, 0, f => { f.disc(.10, 0, .09, 0, '#ffe36b', 20); for (const s of [-1, 1]) f.disc(.014, s * .035, .115, .004, '#3a3024', 8); for (let i = -3; i <= 3; i++) f.disc(.009, i * .017, .058 + i * i * .0022, .004, '#3a3024', 6); }), .32); for (let i = 0; i < 6; i++) q.box(.07, .025, .06, -.12 + i % 3 * .12, .155, .06 + (i / 3 | 0) * .09, ['#ffd23f', '#7fd0ff', '#8cc545'][i % 3], { bev: .01 }); });
    // behind it: a shelf with jars
    for (const y of [1.55, 2.12]) { wood.box(2.5, .06, .32, x + .1, y, Z0 + .18, WOOD, { bev: .015 }); for (let i = 0; i < 7; i++) { const c = ['#e8503a', '#ffb52e', '#8cc545', '#a85cc0', '#f07f2e'][(i * 2 + (y > 2 ? 1 : 0)) % 5], X = x - 1.0 + i * .36; k.lathe([[0, 0], [.10, 0], [.115, .03], [.115, .22], [.085, .27], [.085, .27], [0, .27]], 12, X, y + .06, Z0 + .18, c); k.tube(.092, .05, X, y + .33, Z0 + .18, WHITE, 12); } } }
  // ---- flowers in the last place of the shelf, plants, a clock, lamps, flags
  const cell = (c, r) => V(SHELF.x + (c - 1) * PITCH, SHELF.y[r], SHELF.z), pot = (x, y, z, s, col) => { k.lathe([[.11 * s, 0], [.15 * s, .22 * s], [.17 * s, .22 * s], [.17 * s, .27 * s], [0, .25 * s]], 12, x, y, z, '#c9693f'); k.ball(.17 * s, x, y + .36 * s, z, '#5fab3c', 9); for (let i = 0; i < 8; i++) { const a = i * 2.4, e = .2 + i % 3 * .4; k.ball(.055 * s, x + sin(a) * cos(e) * .17 * s, y + (.36 + .17 * sin(e)) * s, z + cos(a) * cos(e) * .17 * s, col, 6); } };
  { const q = cell(2, 2); [['#ff6f8f', -.29], ['#ffd23f', 0], ['#b98cff', .29]].forEach(([c, x]) => pot(q.x + x, q.y, q.z - .08, .95, c)); } pot(-3.9, 0, -4.9, 2.6, '#ff8fb0'); pot(5.0, 0, -2.3, 2.4, '#ffd23f');
  k.at(-2.95, 2.2, Z0 + .02, 0, q => { q.disc(.34, 0, 0, .03, '#e8574c', 28); q.disc(.29, 0, 0, .036, WHITE, 28); for (let i = 0; i < 12; i++) q.disc(.018, sin(i * PI / 6) * .24, cos(i * PI / 6) * .24, .04, '#3a4552', 6); q.at(0, 0, .044, 0, e => e.box(.03, .17, .01, 0, 0, 0, '#3a4552', { bev: 0 }), 0, .9); q.at(0, 0, .05, 0, e => e.box(.022, .23, .01, 0, 0, 0, '#3a4552', { bev: 0 }), 0, -.55); });
  for (const [x, z] of [[-.5, -2.9], [3.4, -2.7], [-3.3, -1.6]]) { k.bar([x, H, z], [x, 2.92, z], .012, '#3a4552', 5); k.lathe([[.26, 0], [.10, .20], [.03, .24], [0, .24]], 16, x, 2.70, z, TEAL); k.lathe([[0, .02], [.24, .02]], 16, x, 2.69, z, '#ffe2a0', { kind: BULB, lamp: 15 }); k.ball(.09, x, 2.70, z, '#ffe9b8', 10, { kind: BULB, lamp: 15 }); }
  for (let i = 0; i < 15; i++) { const x = X0 + .4 + i * .68, y = 3.20 - .16 * sin((i % 5 + .5) / 5 * PI); k.plate([[x - .17, y], [x, y - .30], [x + .17, y]], Z0 + .06, 0, ['#ff6f5f', '#ffd23f', '#5fb3e8', '#8cc545'][i % 4]); }
  for (const s of [-1, 1]) k.at(s < 0 ? X0 : X1, 0, -2.4, s < 0 ? PI / 2 : -PI / 2, q => q.window(0, 1.15, 0, 1.7, 1.45, { curtain: false, glass: '#b9e6f6', bars: [1, 1] }));
  k.box(1.8, .03, 1.1, 0, 0, .3, '#c65b4a', { bev: .012 }); // the mat before the door
  scene.add(k.mesh(mat), wood.mesh(mat));

  // ---- the food in its crates
  const foods = {}, m4 = new T.Matrix4(), eul = new T.Euler(), qt = new T.Quaternion(), one = V(1, 1, 1);
  ROWS.forEach((R, r) => R.forEach((id, c) => { const F = FOODS[id]; if (!F) return; const g = new T.Group(), o = new T.InstancedMesh(S[id].geo, S[id].mat, F.L.length); g.position.copy(cell(c, r)).add(V(0, 0, -.13)); g.rotation.x = .16; F.L.forEach(([x, y, z, a, b], i) => { m4.compose(V(x, y, z), qt.setFromEuler(eul.set(0, a, b)), one.setScalar(F.s)); o.setMatrixAt(i, m4); }); o.castShadow = o.receiveShadow = true; g.add(o); scene.add(g); foods[id] = { g, at: cell(c, r).add(V(0, .24, .05)), wob: 0 }; }));

  // ---- things to hold
  const thing = f => { const q = new Kit(); f(q); const g = new T.Group(); g.add(q.mesh(mat)); return g; }, basket = thing(q => { const c = '#d39a55', d = '#b9793a'; q.box(.42, .03, .30, 0, -.10, 0, d, { bev: .01 }); for (const s of [-1, 1]) { q.box(.42, .20, .025, 0, -.10, s * .14, c, { bev: .01, kind: RIBS }); q.box(.025, .20, .30, s * .20, -.10, 0, c, { bev: .01, kind: RIBS }); q.box(.46, .035, .04, 0, .09, s * .145, d, { bev: .012 }); q.box(.04, .035, .32, s * .21, .09, 0, d, { bev: .012 }); } });
  const bag = thing(q => { const c = '#dcb67f', d = '#c79c62'; q.box(.36, .02, .24, 0, 0, 0, d, { bev: 0 }); for (const s of [-1, 1]) { q.box(.36, .40, .012, 0, 0, s * .115, c, { bev: .004 }); q.box(.012, .40, .24, s * .175, 0, 0, c, { bev: .004 }); } q.plate([[0, .10], [.07, .17], [.06, .23], [0, .20], [-.06, .23], [-.07, .17]], .125, 0, '#e8574c'); }), coin = thing(q => { q.at(0, 0, 0, 0, e => e.lathe([[0, -.012], [.075, -.012], [.082, 0], [.075, .012], [0, .012]], 20, 0, 0, 0, '#ffc93a'), PI / 2); for (const s of [0, PI]) q.at(0, 0, 0, s, e => e.disc(.052, 0, 0, .0135, '#ffe07a', 18)); });
  const food = id => { const g = new T.Group(), o = new T.Mesh(S[id].geo, S[id].mat); o.scale.setScalar(FOODS[id].s); o.castShadow = true; g.add(o); return g; };

  keeper.H = () => 0; keeper.place(COUNTER.x - .15, COUNTER.z - .82, 0); scene.add(keeper.root);
  // ---- light: a window behind the camera, and the lamps. As many as outside, so that nothing has to be made ready anew
  const sun = new T.DirectionalLight('#fff0d8', 2.1), c = sun.shadow.camera; sun.position.set(-2.6, 7.5, 6.5); sun.target.position.set(.6, .6, -3.6); sun.castShadow = true; sun.shadow.mapSize.setScalar(ctx.low ? 512 : 1024); sun.shadow.normalBias = .03; sun.shadow.bias = -.0008; sun.shadow.radius = 4; Object.assign(c, { left: -6, right: 6, top: 5, bottom: -5, near: 1, far: 18 }); const l1 = new T.PointLight('#ffd9a0', 7, 9, 1.4), l2 = l1.clone(); l1.position.set(-.5, 2.5, -2.7); l2.position.set(3.4, 2.5, -2.4); scene.add(sun, sun.target, new T.HemisphereLight('#fff6e6', '#d8b98c', 1.35), l1, l2);

  let flies = []; const a = V(), last = V();
  const room = {
    scene, foods, food, keeper, basket, bag, coin, door, // door: the doors and windows behind the camera, only drawn while one looks at them
    fly(o, to, d = .8, up = .7) { const from = o.getWorldPosition(V()); scene.attach(o); const f = { o, from, to, d, up, t: 0, done: false }; flies.push(f); return f; },
    update(dt, t) {
      keeper.update(dt, t); for (const id in foods) { const f = foods[id]; f.wob = max(0, f.wob - dt * 1.1); f.g.rotation.z = sin(t * 17) * .07 * f.wob; f.g.position.y = f.at.y - .24 + f.wob * .03; }
      flies = flies.filter(f => { f.t += dt; const u = clamp(f.t / f.d), e = u * u * (3 - 2 * u); last.copy(typeof f.to === 'function' ? f.to(a) : f.to); f.o.position.lerpVectors(f.from, last, e); f.o.position.y += sin(u * PI) * f.up; if (u >= 1) f.done = true; return u < 1; });
    },
    dispose() { flies = []; keeper.root.removeFromParent(); /* its eyes are shared with everybody outside */ const seen = new Set(); scene.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.isLight) o.dispose(); if (o.geometry) seen.add(o.geometry); for (const m of [].concat(o.material || [])) seen.add(m); }); for (const o of [basket, bag, coin]) o.traverse(q => { if (q.geometry) seen.add(q.geometry); }); for (const id in S) { seen.add(S[id].geo); seen.add(S[id].mat); } keeper.dispose(); scene.environment = null; for (const s of seen) if (!s.keep) s.dispose(); },
  };
  return room;
}
