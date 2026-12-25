// The bottom of the sea as a stop of the island: ../sea.js as it is, with the submarine, a night, and an edge that nobody swims over.
// The main game shows ../sea.js without any of this. How the submarine moves is in submarine.js, how a child swims in walk.js.
import * as T from 'three';
import { paint, many, seed, r, rr, clamp, lerp, ease } from '../core.js';
import { build as sea } from '../sea.js';
import { PARK, HEAD, LOW, parked } from './submarine.js';
const { sin, cos, PI, max, hypot } = Math, V = (x, y, z) => new T.Vector3(x, y, z);

// 0 in the middle, 1 at the edge of the part where a child swims. All five families come to spots inside it
export const rim = (x, z) => hypot(x / 12.6, (z - .6) / 9.2);
export async function build(ctx, sub) {
  const w = await sea(ctx), { geo } = ctx, { scene, things, H } = w, p = V();
  Object.assign(w, { deep: true, edge: (x, z) => rim(x, z) > 1, morning: 'star1', amb: 'amb_deep', ambNight: 'amb_deep' });
  // the small submarine that sails up there in the main game is now the one the child came with
  { const i = things.findIndex(t => t.id === 'subm'); scene.remove(things[i].obj); things.splice(i, 1); }
  geo.iSub = sub.hull.geometry; // walk.js finds it by name: one cannot swim through it
  scene.add(sub.root); parked(H, sub.root.position); sub.root.rotation.set(0, HEAD, 0);
  // the animals swim round the submarine, wherever it is
  w.shy = (g, b) => { const s = sub.root.position, k = b.scale * .9 + 1.7, dx = g.x - s.x, dy = g.y - s.y - .4, dz = g.z - s.z, d = hypot(dx, dy, dz) || .01; if (d < k) { g.x += dx / d * (k - d); g.y += max(0, dy / d) * (k - d); g.z += dz / d * (k - d); } return g; };
  // a child swims close to the little specks in the water: round, not square
  w.snow.material.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(distance(gl_PointCoord,vec2(.5))>.5)discard;'); };
  // while a child swims, the whale comes lower and closer: high up behind the garden nobody could swim to it
  { const b = w.animals.whale.beast, high = b.path; b.path = t => ctx.walking?.() ? V(sin(t * .07 + .2) * 7, 4.6 + sin(t * .2) * .3, -5.0 + cos(t * .07 + 2) * 1.8) : high(t); }
  // its lamp at night
  const lamp = new T.PointLight('#ffe9b0', 0, 13, 1.1); scene.add(lamp);
  // on foot one can look out to the open side too: rocks and coral stand there in a half circle. From above they would be in the way, so they are only drawn while the child swims
  seed(31); const wall = new T.Group(), L = {}, mat = paint(), sway = paint({ side: T.DoubleSide }, .020), put = (n, x, z, s, dy, c) => (L[n] ||= []).push({ x, z, y: H(x, z) + dy, s, a: r() * 6.28, c });
  for (let i = 0; i < 30; i++) { const a = lerp(-1.75, 1.75, i / 29) + rr(-.05, .05), q = rr(1.16, 1.42), x = sin(a) * 12.6 * q, z = .6 + cos(a) * 9.2 * q, s = rr(.9, 1.9); put('ledge' + (i % 3), x, z, s, .8 * s, '#cfe6ea'); if (i % 2) put(['coralA', 'coralB', 'coralC', 'coralD', 'coralE'][i % 5], x * .95, z * .95, rr(1.0, 1.7), 0, ['#ffffff', '#ffd9f0', '#fff0c0'][i % 3]); if (i % 3 === 0) for (let j = 0; j < 4; j++) put('kelp', x * 1.2 + rr(-1.4, 1.4), z * 1.2 + rr(-1, 1), rr(1.3, 2.4), -.1, '#ffffff'); }
  for (const n in L) { const o = many(geo[n], n === 'kelp' ? sway : mat, L[n], n !== 'kelp'); o.frustumCulled = true; wall.add(o); } scene.add(wall);
  const tick = w.update; w.update = (dt, t) => { tick(dt, t); wall.visible = !!ctx.walking?.(); lamp.intensity = w.n * 26; lamp.position.copy(sub.root.position).add(p.set(sin(sub.root.rotation.y) * 2.3, .1, cos(sub.root.rotation.y) * 2.3)); };
  return w;
}
