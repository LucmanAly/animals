// What every room inside a house of the town needs: walls, the wall with the door, light, things that fly in a bow, and giving everything back.
//   walls(k, { X0, X1, Z0, Z1, H, wall, low, floor })     one more room in the same scene, far enough to the side. R.move(x) takes the light there (home.js has three rooms)
//                     bare: no rail on the wall at the back, because the camera looks through it.   R.move(x, [[x, y, z], [x, y, z]])  the two lamps somewhere else
//   R.dim(u)     1: as always, 0: night, only a little blue light
// Used by school.js and home.js; the next ones (hospital, fire station) can take it too. The shop is older and has its own copy of this.
//   const R = shell(ctx, w, { X0, X1, Z0, Z1, H, wall, low, floor, door })     R.k, R.wood: put things in; R.done() makes the shapes; R.scene, R.mat
//   R.fly(o, to, seconds, up)  o flies in a bow to a point (a function that gives it); its answer has .done         R.tick(dt)  every moment
//   R.dispose([people], [things that may be in somebody's hands])       gives everything back
// x: to the right, z: towards the camera. The wall with the door is behind the camera: R.door is only drawn while one looks at it (door.visible).
import * as T from 'three';
import { clamp } from '../core.js';
import { Kit, material, PLANKS, GLASS, BULB } from './kit.js';
const { sin, cos, PI } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), WHITE = '#fffdf6';

// the floor, the ceiling and four walls. Each wall is only seen from inside, so a camera may stand behind it
export function walls(k, o) {
  const { X0, X1, Z0, Z1, H, wall, low, floor } = o, XM = (X0 + X1) / 2, ZM = (Z0 + Z1) / 2;
  k.quad([[X0, 0, Z1], [X1, 0, Z1], [X1, 0, Z0], [X0, 0, Z0]], floor, o.floorKind ?? PLANKS); k.quad([[X0, H, Z0], [X1, H, Z0], [X1, H, Z1], [X0, H, Z1]], '#fff8ea');
  for (const [x, z, a, L] of [[XM, Z0, 0, X1 - X0], [X0, ZM, PI / 2, Z1 - Z0], [X1, ZM, -PI / 2, Z1 - Z0], [XM, Z1, PI, X1 - X0]]) k.at(x, 0, z, a, q => { q.quad([[-L / 2, 0, 0], [L / 2, 0, 0], [L / 2, H, 0], [-L / 2, H, 0]], wall); q.quad([[-L / 2, 0, .012], [L / 2, 0, .012], [L / 2, .92, .012], [-L / 2, .92, .012]], low, PLANKS); if (a !== PI && !(o.bare && !a)) q.box(L, .07, .05, 0, .92, .02, WHITE, { bev: .015 }); });
}
export function shell(ctx, w, o) {
  const { Z1, H, door: paint, lamps, back = '#fff1d6', panes = [[-2.9, 2.5], [2.9, 2.5]], glass: pane = '#b9e6f6' } = o, scene = new T.Scene(), mat = material(), wood = new Kit(), k = new Kit();
  scene.background = new T.Color(back); mat.userData.L.always = 1; scene.environment = w.scene.environment; scene.environmentIntensity = .34; scene.fog = new T.Fog(back, 60, 90);
  walls(k, o);
  const door = new T.Group(); { const d = new Kit(), glass = { bars: [0, 0], t: .06, curtain: false, sill: paint, frame: paint, glass: pane }; for (const s of [-1, 1]) { d.box(.09, 2.5, .12, s * .84, 0, 0, WHITE); d.window(s * .4, .3, 0, .60, 1.95, glass); d.box(.78, .24, .06, s * .4, 0, .03, paint, { bev: .02 }); d.box(.04, .32, .05, s * .08, 1.0, .10, '#f0b93a', { bev: .015 }); } d.box(1.86, .14, .14, 0, 2.5, 0, WHITE); for (const [x, w] of panes) d.window(x, .95, 0, w, 1.7, { bars: [1, 0], curtain: false, glass: pane, t: .1 }); o.front?.(d); const m = d.mesh(mat); m.rotation.y = PI; m.position.z = Z1 - .05; door.add(m); } scene.add(door);
  for (const [x, z, c] of lamps) { k.bar([x, H, z], [x, 2.92, z], .012, '#3a4552', 5); k.lathe([[.26, 0], [.10, .20], [.03, .24], [0, .24]], 16, x, 2.70, z, c); k.lathe([[0, .02], [.24, .02]], 16, x, 2.69, z, '#ffe2a0', { kind: BULB, lamp: 15 }); k.ball(.09, x, 2.70, z, '#ffe9b8', 10, { kind: BULB, lamp: 15 }); }
  // light: a window behind the camera, and the lamps. As many as outside, so that nothing has to be made ready anew
  const sun = new T.DirectionalLight('#fff0d8', 2.1), c = sun.shadow.camera; sun.position.set(-2.6, 7.5, 6.5); sun.target.position.set(.6, .6, -3.6); sun.castShadow = true; sun.shadow.mapSize.setScalar(ctx.low ? 512 : 1024); sun.shadow.normalBias = .03; sun.shadow.bias = -.0008; sun.shadow.radius = 4; Object.assign(c, { left: -6, right: 6, top: 5, bottom: -5, near: 1, far: 18 });
  const l1 = new T.PointLight('#ffd9a0', 7, 9, 1.4), l2 = l1.clone(); [l1, l2].forEach((l, i) => { const [x, z] = lamps[i]; l.position.set(x, 2.5, z + .2); }); const hemi = new T.HemisphereLight('#fff6e6', '#d8b98c', 1.35), all = [sun, sun.target, l1, l2], from = all.map(l => l.position.clone()), day = [sun, hemi, l1, l2].map(l => [l, l.intensity, l.color.clone()]), blue = new T.Color('#7f96e0'); scene.add(sun, sun.target, hemi, l1, l2);
  let flies = []; const a = V(), last = V();
  return {
    scene, mat, k, wood, door, done() { scene.add(k.mesh(mat), wood.mesh(mat)); },
    move(x, L) { all.forEach((l, i) => { l.position.copy(from[i]); if (L && i > 1) l.position.set(...L[i - 2]); l.position.x += x; }); }, dim(u) { for (const [l, i, c] of day) { l.intensity = i * (l.isPointLight ? u : .16 + .84 * u); l.color.copy(blue).lerp(c, l.isPointLight ? 1 : u); } scene.environmentIntensity = .34 * (.22 + .78 * u); },
    fly(o, to, d = .8, up = .7) { const from = o.getWorldPosition(V()); scene.attach(o); const f = { o, from, to, d, up, t: 0, done: false }; flies.push(f); return f; },
    tick(dt) { flies = flies.filter(f => { f.t += dt; const u = clamp(f.t / f.d), e = u * u * (3 - 2 * u); last.copy(typeof f.to === 'function' ? f.to(a) : f.to); f.o.position.lerpVectors(f.from, last, e); f.o.position.y += sin(u * PI) * f.up; if (u >= 1) f.done = true; return u < 1; }); },
    dispose(people, things) { flies = []; for (const p of people) p.root.removeFromParent(); /* their eyes are shared with everybody outside */ const seen = new Set([mat]), take = q => { if (q.isInstancedMesh || q.isLight) q.dispose(); if (q.geometry) seen.add(q.geometry); for (const m of [].concat(q.material || [])) seen.add(m); }; scene.traverse(take); for (const t of things) { t.removeFromParent(); t.traverse(take); } for (const p of people) p.dispose(); scene.environment = null; for (const s of seen) if (!s.keep) s.dispose(); },
  };
}
export function pot(k, x, y, z, s, col) { k.lathe([[.11 * s, 0], [.15 * s, .22 * s], [.17 * s, .22 * s], [.17 * s, .27 * s], [0, .25 * s]], 12, x, y, z, '#c9693f'); k.ball(.17 * s, x, y + .36 * s, z, '#5fab3c', 9); for (let i = 0; i < 8; i++) { const a = i * 2.4, e = .2 + i % 3 * .4; k.ball(.055 * s, x + sin(a) * cos(e) * .17 * s, y + (.36 + .17 * sin(e)) * s, z + cos(a) * cos(e) * .17 * s, col, 6); } }
// a thing of its own, to hold or to fly
export function thing(mat, f) { const q = new Kit(); f(q); const g = new T.Group(); g.add(q.mesh(mat)); return g; }
export function star(r, n = 5, k = .45) { const L = []; for (let j = 0; j < n * 2; j++) { const a = j / n * PI, q = j % 2 ? r * k : r; L.push([-sin(a) * q, cos(a) * q]); } return L; }
