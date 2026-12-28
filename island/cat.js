// The cat of the town with its two kittens. They live on the grass between the pavement and the fence, beside the platform: nobody walks there (day.js keeps YARD free),
// and a child on foot meets them from the pavement, without crossing the road. A cushion, and a ball of wool to play with.
import * as T from 'three';
import { plain, play, wait, clamp, lerp } from '../core.js';
import { stand, fetcher } from '../land.js';
const { sin, cos, PI, hypot, atan2 } = Math, V = (x, y, z) => new T.Vector3(x, y, z);

export const HOME = [-5.0, 14.05], YARD = [-7.7, 14.1, -2.7, 14.1, .72]; // YARD: a strip from x, z to x, z, and half its width
const BED = [-6.5, 14.2], WOOL = .15;

export async function cat(ctx, w, H) {
  const { scene } = w, at = { x: HOME[0] + 1.62, z: HOME[1] + .38 } /* where the ball of wool lies */, mk = stand(ctx, w, H), a = await mk('cat', { x: HOME[0], z: HOME[1], yaw: .5, size: .60, home: .55, baby: 'kitten', bs: .36, bh: 1.12, babies: 2 }), b = a.beast;
  const free = (x, z) => x > YARD[0] + .3 && x < YARD[2] - .2 && z > YARD[1] - .42 && z < YARD[1] + .55 && hypot(x - BED[0], z - BED[1]) > .62 && hypot(x - at.x, z - at.z) > .42; for (const q of [b, ...a.kids]) q.free = free; a.kids.forEach((k, i) => k.place(HOME[0] + (i ? .85 : -.80), HOME[1] + (i ? .10 : .34), i ? -.4 : .5, .35));
  a.wide = 1.5; a.food = fetcher(ctx, w)('f_fish', .42); a.crumbs = ['#bfe4ff', '#7fb0de'];

  // ---- the cushion, and the ball of wool: strands wound round it in every direction
  { const g = new T.Group(), red = plain('#d9534f', { roughness: .95 }), rim = plain('#f6d9b0', { roughness: .95 }), pad = new T.Mesh(new T.SphereGeometry(.5, 28, 14), red), edge = new T.Mesh(new T.TorusGeometry(.47, .085, 10, 32), rim); pad.scale.set(1, .22, 1); pad.position.y = .10; edge.rotation.x = PI / 2; edge.position.y = .09; pad.castShadow = pad.receiveShadow = edge.castShadow = edge.receiveShadow = true; g.add(pad, edge); g.position.set(BED[0], H(...BED), BED[1]); scene.add(g); }
  const wool = new T.Group(), roll = new T.Group(), blue = plain('#3f8fd6', { roughness: .95 }), pale = plain('#7fbcf0', { roughness: .95 }); { const core = new T.Mesh(new T.SphereGeometry(WOOL * .95, 18, 12), blue), ring = new T.TorusGeometry(WOOL * .93, WOOL * .12, 6, 26); core.castShadow = true; roll.add(core); for (let i = 0; i < 9; i++) { const m = new T.Mesh(ring, i % 3 ? blue : pale), k = i / 9 * PI; m.rotation.set(k * 2.1, k * 1.3 + i, i * .7); m.scale.setScalar(1 + (i % 3) * .02); roll.add(m); } wool.add(roll); scene.add(wool); }
  const ball = { ...at, to: null }, axis = V(0, 0, 0), kick = (x, z, sp = 1.6) => { ball.to = { x, z, sp }; };
  const tick = w.tick; w.tick = (dt, t) => {
    tick(dt, t); w.pickets.visible = !(ctx.focus() === a && !ctx.walking()) && !a.asleep; // the fence stands between the camera and the cat: it is gone while one looks at the cat from there
    const q = ball.to; if (q) { const dx = q.x - ball.x, dz = q.z - ball.z, d = hypot(dx, dz), v = Math.min(d, (q.sp * clamp(d * 1.6, .12, 1)) * dt); if (d < .02) ball.to = null; else { ball.x += dx / d * v; ball.z += dz / d * v; roll.rotateOnWorldAxis(axis.set(dz / d, 0, -dx / d), v / WOOL); } }
    wool.position.set(ball.x, H(ball.x, ball.z) + WOOL, ball.z);
  };

  // the cat pushes the ball with its paw, and one kitten after the other jumps after it
  a.special = async () => {
    const kids = a.kids, was = kids.map(k => [k.x, k.z]), o = [b.x, b.z], f = b.face, tap = async (q, dx) => { q.face = atan2(dx, .35); await wait(350); await q.do('paw', .5, (p, s) => { const u = sin(clamp(s / .5) * PI); p.pitch -= .16 * u; p.lift += .05 * u; }); };
    for (const k of kids) { k.stopGo?.(); k.held = true; } const z = o[1] + .42;
    kick(o[0] + .62, z, 1.2); await wait(700); play('swish2', { vol: .5 }); await tap(b, .6); kick(o[0] + 1.55, z - .05, 2.0); play('pop1', { vol: .5 });
    for (const [i, k] of [...kids, kids[0]].entries()) {
      const s = i % 2 ? -1 : 1, x = o[0] + (i % 2 ? -1.05 : 1.55); await k.go(x - s * .62, z - .02, 1.7); k.face = s * PI / 2; await wait(200); play('boing1', { vol: .35, rate: 1.4 });
      await k.do('pounce', .55, (p, t) => { const u = clamp(t / .55); p.lift += sin(u * PI) * .26; p.pitch -= .30 * sin(u * PI * 2); }); play('tick', { vol: .5 }); if (i < 2) kick(o[0] + (i % 2 ? 1.55 : -1.05), z, 2.1); k.face = .3 * s;
    }
    b.face = f; b.cheer(); kids.forEach(k => k.cheer()); await wait(900); kick(at.x, at.z, 1.4); kids.forEach((k, i) => { k.face = null; k.go(...was[i], 1.2).then(() => { k.held = false; }); }); await wait(500);
  };
  w.animals = { cat: a }; return a;
}
