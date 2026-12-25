// What every room inside a house of the town needs: walls, the wall with the door, light, things that fly in a bow, and giving everything back.
// Used by school.js; the next ones (home, hospital, fire station) can take it too. The shop is older and has its own copy of this.
//   const R = shell(ctx, w, { X0, X1, Z0, Z1, H, wall, low, floor, door })     R.k, R.wood: put things in; R.done() makes the shapes; R.scene, R.mat
//   R.fly(o, to, seconds, up)  o flies in a bow to a point (a function that gives it); its answer has .done         R.tick(dt)  every moment
//   R.dispose([people], [things that may be in somebody's hands])       gives everything back
// x: to the right, z: towards the camera. The wall with the door is behind the camera: R.door is only drawn while one looks at it (door.visible).
import * as T from 'three';
import { clamp } from '../core.js';
import { Kit, material, PLANKS, GLASS, BULB } from './kit.js';
const { sin, cos, PI } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), WHITE = '#fffdf6';

export function shell(ctx, w, o) {
  const { X0, X1, Z0, Z1, H, wall, low, floor, door: paint, lamps, back = '#fff1d6' } = o, scene = new T.Scene(), mat = material(), wood = new Kit(), k = new Kit(), XM = (X0 + X1) / 2, ZM = (Z0 + Z1) / 2;
  scene.background = new T.Color(back); mat.userData.L.always = 1; scene.environment = w.scene.environment; scene.environmentIntensity = .34; scene.fog = new T.Fog(back, 60, 90);
  // each wall is only seen from inside
  k.quad([[X0, 0, Z1], [X1, 0, Z1], [X1, 0, Z0], [X0, 0, Z0]], floor, o.floorKind ?? PLANKS); k.quad([[X0, H, Z0], [X1, H, Z0], [X1, H, Z1], [X0, H, Z1]], '#fff8ea');
  for (const [x, z, a, L] of [[XM, Z0, 0, X1 - X0], [X0, ZM, PI / 2, Z1 - Z0], [X1, ZM, -PI / 2, Z1 - Z0], [XM, Z1, PI, X1 - X0]]) k.at(x, 0, z, a, q => { q.quad([[-L / 2, 0, 0], [L / 2, 0, 0], [L / 2, H, 0], [-L / 2, H, 0]], wall); q.quad([[-L / 2, 0, .012], [L / 2, 0, .012], [L / 2, .92, .012], [-L / 2, .92, .012]], low, PLANKS); if (a !== PI) q.box(L, .07, .05, 0, .92, .02, WHITE, { bev: .015 }); });
  const door = new T.Group(); { const d = new Kit(), glass = { bars: [0, 0], t: .06, curtain: false, sill: paint, frame: paint, glass: '#b9e6f6' }; for (const s of [-1, 1]) { d.box(.09, 2.5, .12, s * .84, 0, 0, WHITE); d.window(s * .4, .3, 0, .60, 1.95, glass); d.box(.78, .24, .06, s * .4, 0, .03, paint, { bev: .02 }); d.box(.04, .32, .05, s * .08, 1.0, .10, '#f0b93a', { bev: .015 }); } d.box(1.86, .14, .14, 0, 2.5, 0, WHITE); for (const x of [-2.9, 2.9]) d.window(x, .95, 0, 2.5, 1.7, { bars: [1, 0], curtain: false, glass: '#b9e6f6', t: .1 }); o.front?.(d); const m = d.mesh(mat); m.rotation.y = PI; m.position.z = Z1 - .05; door.add(m); } scene.add(door);
  for (const [x, z, c] of lamps) { k.bar([x, H, z], [x, 2.92, z], .012, '#3a4552', 5); k.lathe([[.26, 0], [.10, .20], [.03, .24], [0, .24]], 16, x, 2.70, z, c); k.lathe([[0, .02], [.24, .02]], 16, x, 2.69, z, '#ffe2a0', { kind: BULB, lamp: 15 }); k.ball(.09, x, 2.70, z, '#ffe9b8', 10, { kind: BULB, lamp: 15 }); }
  // light: a window behind the camera, and the lamps. As many as outside, so that nothing has to be made ready anew
  const sun = new T.DirectionalLight('#fff0d8', 2.1), c = sun.shadow.camera; sun.position.set(-2.6, 7.5, 6.5); sun.target.position.set(.6, .6, -3.6); sun.castShadow = true; sun.shadow.mapSize.setScalar(ctx.low ? 512 : 1024); sun.shadow.normalBias = .03; sun.shadow.bias = -.0008; sun.shadow.radius = 4; Object.assign(c, { left: -6, right: 6, top: 5, bottom: -5, near: 1, far: 18 });
  const l1 = new T.PointLight('#ffd9a0', 7, 9, 1.4), l2 = l1.clone(); [l1, l2].forEach((l, i) => { const [x, z] = lamps[i]; l.position.set(x, 2.5, z + .2); }); scene.add(sun, sun.target, new T.HemisphereLight('#fff6e6', '#d8b98c', 1.35), l1, l2);
  let flies = []; const a = V(), last = V();
  return {
    scene, mat, k, wood, door, done() { scene.add(k.mesh(mat), wood.mesh(mat)); },
    fly(o, to, d = .8, up = .7) { const from = o.getWorldPosition(V()); scene.attach(o); const f = { o, from, to, d, up, t: 0, done: false }; flies.push(f); return f; },
    tick(dt) { flies = flies.filter(f => { f.t += dt; const u = clamp(f.t / f.d), e = u * u * (3 - 2 * u); last.copy(typeof f.to === 'function' ? f.to(a) : f.to); f.o.position.lerpVectors(f.from, last, e); f.o.position.y += sin(u * PI) * f.up; if (u >= 1) f.done = true; return u < 1; }); },
    dispose(people, things) { flies = []; for (const p of people) p.root.removeFromParent(); /* their eyes are shared with everybody outside */ const seen = new Set([mat]), take = q => { if (q.isInstancedMesh || q.isLight) q.dispose(); if (q.geometry) seen.add(q.geometry); for (const m of [].concat(q.material || [])) seen.add(m); }; scene.traverse(take); for (const t of things) { t.removeFromParent(); t.traverse(take); } for (const p of people) p.dispose(); scene.environment = null; for (const s of seen) if (!s.keep) s.dispose(); },
  };
}
export function pot(k, x, y, z, s, col) { k.lathe([[.11 * s, 0], [.15 * s, .22 * s], [.17 * s, .22 * s], [.17 * s, .27 * s], [0, .25 * s]], 12, x, y, z, '#c9693f'); k.ball(.17 * s, x, y + .36 * s, z, '#5fab3c', 9); for (let i = 0; i < 8; i++) { const a = i * 2.4, e = .2 + i % 3 * .4; k.ball(.055 * s, x + sin(a) * cos(e) * .17 * s, y + (.36 + .17 * sin(e)) * s, z + cos(a) * cos(e) * .17 * s, col, 6); } }
// a thing of its own, to hold or to fly
export function thing(mat, f) { const q = new Kit(); f(q); const g = new T.Group(); g.add(q.mesh(mat)); return g; }
export function star(r, n = 5, k = .45) { const L = []; for (let j = 0; j < n * 2; j++) { const a = j / n * PI, q = j % 2 ? r * k : r; L.push([-sin(a) * q, cos(a) * q]); } return L; }
