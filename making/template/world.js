// A whole small world: one animal that walks, one that flies. Copy to ../<world>.js and grow it.
import * as T from 'three';
import { U, paint, ground, many, seed, r, rr, clamp, lerp, ease, pulse, turn, wait, play, Beast } from './core.js';
import { outdoors, stand, fetcher } from './land.js';
const { sin, cos, PI, min, max, abs, hypot, atan2 } = Math, V = (x, y, z) => new T.Vector3(x, y, z);

// height of the ground at a spot, and its colour. The camera stands at about z = +22 and looks towards -z; the stage is x -12..12, z -8..8
const H = (x, z) => .25 * sin(x * .3) * cos(z * .24) + ease(24, 70, hypot(x * .8, z)) * 5;
const g1 = new T.Color('#6fb04a'), g2 = new T.Color('#94c95c'), paintGround = (x, z, c) => c.copy(g1).lerp(g2, .5 + .5 * sin(x * .4) * cos(z * .33));

export async function build(ctx) { // ctx: geo (scenery meshes by name), bits (bursts), camYaw(), sideOf(beast), focus(), low (slow phone)
  const { geo, bits } = ctx, w = outdoors(ctx, { sky: ['#4aa0e8', '#a8dcf6', '#fdf3dc'], dusk: ['#0b1236', '#27346e', '#8a5a8a'], sun: V(-.6, .6, .5), sunCol: '#fff0cc', hemi: ['#e4f2ff', '#8fae6a'], fog: ['#dcecf5', '#27346e', 44, 150], size: 18 }), { scene, things } = w, mat = paint();
  scene.add(ground(H, paintGround));
  // scenery: many() draws copies cheaply. list items: x y z s(size) a(turn) c(colour tint)
  seed(5); const L = []; for (let i = 0; i < 26; i++) L.push({ x: rr(-34, 34), y: rr(7, 17), z: rr(-44, -14), s: rr(1.2, 3), a: rr(-.3, .3) }); scene.add(many(geo.cloud0, mat, L.slice(0, 13), false), many(geo.cloud1, mat, L.slice(13), false));
  const puff = new T.Mesh(geo.cloud0, mat); puff.position.set(6, 6.2, -8); puff.scale.setScalar(1.5); scene.add(puff);

  // ---- walkers: stand() makes the mother, her little ones and their wandering. Needs LOOK in land.js, EYES and LAND in core.js
  const mk = stand(ctx, w, H), A = {}, food = fetcher(ctx, w);
  A.fox = await mk('fox', { x: -4, z: 1.5, yaw: .7, size: .95, home: 1.7, baby: 'fox', bs: .5, bh: 1.14 });
  A.fox.food = food('f_berry', .85); A.fox.crumbs = ['#d8203a', '#7a2fb0'];
  A.fox.special = async b => { await b.do('jump', 1.2, (q, s) => { q.lift += 1.2 * sin(PI * clamp(s / 1.2)); }); };

  // ---- flyers: path(t) is where it flies, spot is where it waits when the child picks it. Needs a wing beat in SWIM (swim.js) and EYES in core.js
  const crew = [], join = async (id, size, o) => { const b = await Beast.make(id, { size, head: o.head, baby: o.baby }); scene.add(b.root); Object.assign(b, { home: 0, still: true, path: o.path, spot: o.spot, quick: o.quick || 1, flow: 0 }); const p = o.path(0); b.x = p.x; b.y = p.y; b.z = p.z; b.front = (f, s) => { const y = b.yaw, g = ctx.sideOf(b); return V(b.x + sin(y) * f * size + cos(y) * s * g, b.y, b.z + cos(y) * f * size - sin(y) * s * g); }; crew.push(b); return b; };
  const family = async (id, size, small, o) => { const b = await join(id, size, o), k = await join(id, size * small, { baby: true, head: 1.2, quick: 1.6, path: t => V(b.x + sin(b.yaw + 2.4) * size * 1.5, b.y - .2 * size + sin(t * 1.3) * .15, b.z + cos(b.yaw + 2.4) * size * 1.5) }); const a = A[id] = { id, beast: b, kids: [k], size, sea: true, look: o.look }; a.kidCome = async q => { const p = b.front(1.5, .3); q.goal = V(p.x, b.y - .1 * size, p.z); await wait(1900); q.face = b.yaw + PI * .8; }; return a; };
  await family('swift', 1.0, .5, { path: t => V(sin(t * .3) * 8, 5 + sin(t * .7) * .8, -1 + cos(t * .3) * 3), spot: V(3, 3.4, 1.5), look: [0, 1.5] }); // look: [height of its middle, room it needs]
  A.swift.food = food('f_berry', .7); A.swift.wide = 1.8;
  A.swift.special = async b => { const o = b.spot.clone(), y = b.yaw; await b.do('loop', 4, (q, s) => { const u = s / 4 * PI * 4, e = pulse(s, 4); b.spot.set(o.x + sin(u) * 1.6 * e, o.y + (1 - cos(u)) * .8 * e, o.z); q.roll += sin(u) * .4 * e; b.quick = 5; }); b.quick = 1; b.spot.copy(o); };

  // ---- things to tap: id must have a line in worlds/<world>.json
  things.push({ id: 'cloud', at: V(6, 6.6, -8), r: 2.2, act: () => { play('pop2'); bits.burst('puff', 12, V(6, 6.6, -7), { col: ['#ffffff'], size: .4, v: 1.4, s: 1, g: -.5, life: 1.4 }); } });

  w.tick = (dt, t) => { puff.position.x = 6 + sin(t * .2) * .6;
    for (const b of crew) { const g = b.held && b.spot ? b.spot : b.goal || b.path(t), k = 1 - Math.exp(-dt * 1.3 * b.quick), x = b.x, z = b.z; b.x += (g.x - b.x) * k; b.z += (g.z - b.z) * k; b.y += (max(g.y, H(b.x, b.z) + .6 * b.scale) - b.y) * k; const v = hypot(b.x - x, b.z - z) / max(dt, .001); b.flow += (min(1.6, v * .8) - b.flow) * min(1, dt * 4); if (b.goal && !b.held) b.goal = null; if (!b.held && b.face == null && v > .08) b.yaw += turn(b.yaw, atan2(b.x - x, b.z - z)) * min(1, dt * 2.4); if (b.held && b.o.baby && !b.goal) b.held = false; } };
  return Object.assign(w, { animals: A, H, view: { at: V(0, 2.2, -1), dist: 24, tall: 31, pitch: .20, x: [-12, 12], z: [-5, 3] }, amb: 'amb_demo', morning: 'swift' }); // ambNight, nightLine, up, rise: see ice.js
}
