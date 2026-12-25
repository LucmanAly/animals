// The child on foot in the town. walk.js does the walking as in every place; here is only what a town needs besides: see making/ISLAND.md, "On foot in the town".
// - The road is closed for a child alone. At the crossing the grown-up from the platform comes, takes the child by the hand, both wait for green and walk over.
//   The grown-up waits on that side, and brings the child back the same way. The side road into the tunnel stays closed: every house can be reached without it.
// - While the child looks out of its own eyes, the child of the two friends (plays.js) is that child: nobody sees it, but everybody walks round it.
import { say, play, hush, clamp, ease, turn } from '../core.js';
import { CROSS, LOOP, PLOTS } from './town.js';
import { HALL } from './houses.js';
import { S, X0, Z0, NX, NZ } from './paths.js';
const { sin, cos, PI, abs, hypot, atan2 } = Math;

// the two sides of the crossing. 1: the platform and all the houses, 2: the park. kid, grown: where they wait for green. over: where the grown-up walks to. rest: where the grown-up stays
const NEAR = CROSS[1] + LOOP.half, FAR = CROSS[1] - LOOP.half, SIDE = { 1: { kid: [.05, 11.65], grown: [.95, 11.7], yaw: PI, over: [.9, 3.6] }, 2: { kid: [.85, 4.35], grown: [-.05, 4.35], yaw: 0, over: [-.05, 12.35], rest: [2.6, 3.7] } };
export const START = [-.9, 13.6, PI + .1];

// the map of squares for walk.js: the one the people of the town use, but without the road and without the places where the vehicles stand
export function grid(P, w, solids) {
  const inside = (x, z) => { for (const [n, X, h] of [['fire', HALL[0], 1.75], ['fire', HALL[1], 1.75], ['hospital', -4.75, 1.75]]) { const p = PLOTS[n], c = cos(p.a), s = sin(p.a), dx = x - p.x, dz = z - p.z; if (abs(dx * c - dz * s - X) < h && dx * s + dz * c < .3) return true; } return false; };
  const shut = new Uint8Array(NX * NZ); for (let i = 0; i < shut.length; i++) shut[i] = P.shut[i] || P.zone[i] || i % NX < 5 || i % NX > NX - 6 || i < NX * 2 || i >= NX * (NZ - 2) /* the edge of the map */ || inside(X0 + (i % NX + .5) * S, Z0 + (Math.floor(i / NX) + .5) * S) ? 1 : 0;
  return { S, X0, Z0, NX, NZ, solid: P.solid, shut, seeds: [START, SIDE[2].kid], meshes: solids, floor: (x, z) => P.floor(x, z) };
}

// day: the running day. guide, kid: the two friends. home: where they stand on the platform. able: skills on the clock below
export function foot(w, day, [guide, kid], home) {
  const P = day.paths, { traffic } = w, NOBODY = { x: 0, z: 0, yaw: PI, v: 0 }; let me = NOBODY, clock = 0, waits = [], run = 0, on = false, held = false, side = 1, told = -99, back = 0, W = null, glance = 0, upTo = false;
  const until = ok => new Promise(f => { ok() ? f() : waits.push([ok, f]); }), sec = s => { const e = clock + s; return until(() => clock >= e); }, able = day.skills(sec, until);
  const walk = (p, x, z, s = 9) => { const e = clock + s; let ok = false; p.m.to(x, z).then(() => { ok = true; }); return until(() => { if (!ok && clock > e && !P.zoneAt(p.x, p.z)) { p.m.stop(); ok = true; } return ok; }); }, near = (p, [x, z], d) => hypot(p.x - x, p.z - z) < d;
  const ghost = yes => { kid.ghost = yes; for (const o of kid.root.children) o.visible = !yes; kid.root.visible = !yes; if (!yes) return; kid.m.stop(); kid.to = kid.waits = kid.next = kid.waving = null; kid.face = kid.look = null; }, free = () => { traffic.hold = null; };
  const F = {
    get on() { return on; }, get held() { return held; }, get side() { return side; }, get guide() { return guide; },
    // walk.js begins and ends here
    start(walker) { run++; waits = []; W = walker; me = W.me; on = true; held = false; side = 1; free(); if (guide.child) guide.letGo(); guide.look = null; ghost(true); if (!near(guide, home[0], .5)) guide.m.to(...home[0]).then(ok => { if (ok) guide.face = .12; }); },
    // back to the view from above, at any moment. If they are under way the two finish it alone and go back to the platform, over the crossing at green
    end() {
      if (!on) return; on = false; const mid = held; held = false; run++; waits = []; free(); W = null; glance = 0; upTo = false; const mine = run; ghost(false); kid.m.out = true; const near_ = P.zoneAt(kid.x, kid.z) || kid.parentHand;
      if (!near_) { if (side === 1 && !mid) { kid.place(...home[1], -.08); return; } const s = side === 1 ? home[1] : [guide.x + .9, guide.z + .1]; kid.place(...s, SIDE[side].yaw); }
      (async () => { if (!kid.parentHand) await able.hand(guide, kid, 1); if (mine !== run) return; for (;;) { if (await guide.m.to(...home[0])) break; if (mine !== run) return; await sec(.5); } if (mine !== run) return; guide.letGo(); await kid.m.to(...home[1]); if (mine !== run) return; guide.face = .12; kid.face = -.08; })();
    },
    // a game begins, or the place closes: whatever was going on is over. plays.js puts the two where it needs them
    drop() { run++; waits = []; on = held = upTo = false; W = null; glance = 0; if (kid.ghost) ghost(false); },
    // may the child go over here? Where to stand, to begin with
    kerb: n => SIDE[n].kid, at: (x, z) => abs(x - CROSS[0]) < 1.7 && (abs(z - NEAR) < 1.15 && z > NEAR ? 1 : abs(z - FAR) < 1.15 && z < FAR ? 2 : 0), onCrossing: (x, z) => abs(x - CROSS[0]) < 1.9 && z < NEAR && z > FAR, other: n => SIDE[3 - n].kid,
    road() { if (clock - told > 6) { told = clock; hush(); say('t_town_road'); } },
    // over the road, by the hand of the grown-up. The answer: did they get there?
    async over(n) {
      if (held || !on) return false; held = true; side = n; const mine = run, q = SIDE[n], live = () => mine === run, wait_ = async f => { await f; if (!live()) await new Promise(() => {}); }; // when it was stopped, nothing below goes on
      me.v = 0; kid.H = day.floor; ghost(true); kid.root.visible = true; kid.place(me.x, me.z, me.yaw); hush(); say(n === 1 ? 't_town_stop' : 't_town_stop2');
      await wait_(walk(guide, ...q.grown, 14)); guide.face = q.yaw; kid.face = q.yaw; await wait_(kid.m.straight(...q.kid, .8)); kid.face = q.yaw;
      await wait_(until(() => traffic.cars !== 'slow' && abs(turn(kid.yaw, q.yaw)) < .3)); const t0 = clock; glance = clock; if (traffic.cars === 'go') { traffic.hold = 'go'; await wait_(sec(3.4)); traffic.hold = null; traffic.t = 13; } // look to both sides first
      await wait_(until(() => traffic.cars === 'stop')); traffic.hold = 'stop'; await wait_(until(() => clock - t0 > 3.4)); upTo = true; guide.p.smile = 1; await wait_(able.hand(guide, kid, 1)); guide.look = kid; await wait_(sec(1)); await wait_(until(() => P.may(1, guide.m))); /* the child looks up at the grown-up who holds its hand */ upTo = false; guide.look = null; await wait_(sec(.3)); hush(); say('t_town_green'); play('star1', { vol: .4 });
      await wait_(walk(guide, ...q.over, 16)); free(); guide.letGo(); side = 3 - n; await wait_(sec(.25)); me.yaw = q.yaw + turn(q.yaw, me.yaw); ghost(true); held = false;
      guide.p.smile = 1; guide.look = kid; back++; const b = back; (n === 1 ? guide.m.to(...SIDE[2].rest) : guide.m.to(...home[0])).then(async ok => { if (!ok || !live() || b !== back) return; guide.face = n === 1 ? -.9 : .12; await sec(1.5); if (live()) guide.look = null; }); return true;
    },
    // every moment. While they cross, the child is led: the eyes go with it
    tick(dt) {
      clock += dt; { const q = waits; waits = []; const r = run; for (let i = 0; i < q.length; i++) { if (r !== run) break; q[i][0]() ? q[i][1]() : waits.push(q[i]); } } if (!on) return;
      if (!held) { kid.x = me.x; kid.z = me.z; kid.yaw = me.yaw; kid.speed = abs(me.v); kid.m.out = true; return; }
      const u = clock - glance, look = glance && u < 3.4 ? 1.05 * sin(PI * 2 * ease(0, 3.4, u)) : 0; me.x = kid.x; me.z = kid.z; me.v = kid.speed; const dx = guide.x - me.x, dz = guide.z - me.z, to = upTo ? kid.yaw + clamp(turn(kid.yaw, atan2(dx, dz)), -1.05, 1.05) : kid.yaw + look, up = upTo ? .22 : -.05;
      me.yaw += clamp(turn(me.yaw, to) * (1 - Math.exp(-dt * 5)), -2.4 * dt, 2.4 * dt); me.pitch += (up - me.pitch) * (1 - Math.exp(-dt * 3));
    },
    // everybody who walks about, as round posts for the child
    bodies() { const L = []; for (const p of day.folk) if (p !== kid && p.root.visible && !p.ride && p.at !== 'indoors') L.push([p.x, p.z, p.m.r]); return L; }
  };
  return F;
}
