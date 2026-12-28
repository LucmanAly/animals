// The good night of the town: here people get tired, not animals. bed.js calls it when the train has gone home, and lets the town go afterwards.
// Two friends yawn on the platform, the shop turns off its lights, the fire station and the hospital stay awake, and at last the two go to bed:
// they yawn before their door, go in, and the window gets dark. Loaded only at bedtime. See making/ISLAND.md, "Bedtime".
import { Vector3 } from 'three';
import { say, ease } from '../core.js';
import { PLOTS } from './town.js';
import { HOME } from './plays.js';
const { sin, cos, abs, hypot } = Math, YAWN = 3.1;

// the town rests from the first moment of bedtime: its clock stands still, so that no morning comes (day.js)
// t: { w, yawn(animal), doze(animal), tall(), see(view), pause(s), both(line, s), darker(to, s), each: what is done at every moment, f(dt) }
export async function town({ w, tall, see, pause, both, darker, each, yawn: gape, doze }) {
  const { day } = w, [guide, kid] = w.plays.pair, at = (n, X, Z) => { const p = PLOTS[n], c = cos(p.a), s = sin(p.a); return [p.x + X * c + Z * s, p.z - X * s + Z * c]; }, light = day.light = {}, yawns = new Map(); let drowsy = 0, clock = 0;
  // ---- eyes and yawns, for everybody who can be seen
  each.add(dt => {
    clock += dt; drowsy = Math.min(1, drowsy + dt / 6); for (const p of day.folk) {
      const t0 = yawns.get(p), s = t0 == null ? 9 : clock - t0, u = ease(.15, 1.25, s) * (1 - ease(2.0, 2.75, s)); p.gz.sleep += (Math.max(.34 * drowsy, ease(.5, 1.2, s) * (1 - ease(2.4, 3.0, s) * .6)) - p.gz.sleep) * (1 - Math.exp(-dt * 6));
      if (t0 == null) continue; if (s > YAWN) { yawns.delete(p); Object.assign(p.p, { jaw: 0, brow: 0, nod: .05 }); } else Object.assign(p.p, { jaw: u, brow: u, nod: -.20 * u, smile: .5 * (1 - u) });
    }
  });
  const yawn = p => { p.waving = p.look = null; yawns.set(p, clock); };
  const fly = v => { see({ ...v, y: v.y + 2.2, d: v.d + 4, p: .46 }); pause(1.3).then(() => see(v)); }; // over the cars and buses, not through them
  const front = (n, h, wide, high, o = {}) => { const [x, z] = at(n, o.x || 0, 1); fly({ x, y: h, z, d: tall() ? high : wide, yaw: PLOTS[n].a + (o.turn || 0), p: o.p ?? .10 }); };

  // ---- the two on the platform. If they are still on their way home over the road, one sees the whole town instead
  const there = [guide, kid].every((p, i) => hypot(p.x - HOME[i][0], p.z - HOME[i][1]) < .4 && !p.m.goal); w.plays.quiet = true;
  if (there) { guide.face = .28; kid.face = .12; see({ x: 1.42, y: tall() ? 1.02 : 1.12, z: 14.3, d: tall() ? 4.3 : 4.5, yaw: .35, p: .05 }); } else see('above');
  darker(.10, 6); const first = both('b_people', 7.4); await pause(2.6); if (there) { yawn(guide); await pause(1.3); yawn(kid); } day.folk.forEach((p, i) => { if (p !== guide && p !== kid && p.root.visible) pause((i * 1.37) % 4).then(() => yawn(p)); }); light.shop = 1; await first;
  // ---- the cat and its kittens, right beside them
  const cat = w.animals.cat; if (cat) { const b = cat.beast; cat.asleep = true; see({ x: b.x + .1, y: .40, z: b.z, d: tall() ? 3.9 : 3.2, yaw: cat.yaw ?? 0, p: .20 }); darker(.12, 5); await pause(2.4); const said = both('b_cat', 5); gape(b); await pause(1.3); cat.kids.forEach((k, i) => pause(i * .5).then(() => gape(k))); await pause(2.6); doze(b); await pause(1.0); cat.kids.forEach((k, i) => pause(i * .4).then(() => doze(k))); await said; await pause(2.6); }
  // ---- the shop closes
  front('shop', 3.0, 13, 17); darker(.13, 6); await pause(2.8); const shut = both('b_shop', 4.6); await pause(1.7); light.shop = 0; day.tone('button', { root: w.houses.shop }, .3); await shut;
  // ---- two houses never sleep
  front('fire', 3.8, 16, 21, { x: -1, turn: tall() ? .16 : 0 }); darker(.17, 7); await pause(2.6); await both('b_fire', 5);
  front('hospital', 3.8, 16, 22); darker(.21, 7); await pause(2.4); await both('b_hospital', 5);

  // ---- bed. Nobody looks at the platform now: the two are brought home, to the house where nobody stands before the door
  const quiet = n => { const [x, z] = at(n, ...w.houses[n].userData.out); return !day.doors[n].busy && !day.folk.some(p => p.m.out && !p.ride && p !== guide && p !== kid && hypot(p.x - x, p.z - z) < 3.2); };
  const n = quiet('home2') || !quiet('home1') ? 'home2' : 'home1', [ox, oz] = w.houses[n].userData.out, door = day.doors[n], out = at(n, ox, oz), yaw = PLOTS[n].a; w.plays.away(); door.busy = guide; light[n] = 1;
  // nobody walks through this last picture: whoever cannot be seen at this moment is not shown any more
  { const v = new Vector3(); each.add(() => { for (const p of day.folk) if (p !== guide && p !== kid && p.root.visible && !p.ride) { v.set(p.x, p.y + 1, p.z).project(day.cam); if (abs(v.x) > 1.35 || abs(v.y) > 1.6 || v.z > 1 || hypot(p.x - out[0], p.z - out[1]) < 1.6) p.root.visible = false; } }); }
  guide.place(...at(n, ox + .52, oz + .42), yaw - .1); kid.place(...at(n, ox - .36, oz + .62), yaw + .12); guide.face = yaw - .1; kid.face = yaw + .12;
  { const [x, z] = at(n, ox + .1, oz + .4); fly({ x, y: guide.y + 1.05, z, d: tall() ? 5.6 : 4.6, yaw: yaw + .16, p: .04 }); }
  darker(.42, 17); await pause(3.6); const last = say('b_home'); await pause(.6); yawn(guide); await pause(1.5); yawn(kid); await Promise.all([last, pause(4.4)]); yawn(kid); await pause(.9); yawn(guide); await pause(3.4);
  // in they go, and the light goes out
  w.ajar[n] = 1; day.tone('door', guide, .25); darker(.68, 8); await pause(.5); const go = async (p, wait) => { await pause(wait); p.face = null; p.inDoor = n; const arrived = p.m.straight(...at(n, ox, .5), 1).then(() => p.m.straight(...at(n, ox, -.62), 1)); await Promise.race([arrived, pause(5)]); p.root.visible = false; p.m.out = false; };
  const inside = Promise.all([go(kid, 0), go(guide, 2.4)]).then(async () => { w.ajar[n] = 0; await pause(.8); light[n] = 0; await pause(.9); darker(1, 6); }); await pause(3.2); await both('b_end', 5); await inside;
}
