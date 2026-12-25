// How the people of the town find their way: round houses, benches and each other, over the road only at the crossing.
//   const P = new Paths(w, solids)       reads the town once: solids are the things people must not walk through
//   const m = P.walker(person)           await m.to(x, z)   walks there (true: arrived);   m.stop();   m.speed = 1
//   P.update(dt)                         every moment, before the people are updated
// The ground is a map of small squares. For every place somebody wants to go to, the way there is worked out once for the whole map, a little in every moment.
// Everybody looks about eight times a second where to step, so that nobody is touched; if there is no room, one waits. On a pavement people keep to the right.
import * as T from 'three';
import { clamp, lerp, turn } from '../core.js';
import { offRoad, LOOP, CROSS } from './town.js';
import { sideRoad } from './tunnel.js';
import { RING, TRACK } from './land.js';
const { sin, cos, PI, min, max, abs, hypot, atan2, floor, ceil, sqrt } = Math;

export const S = .25, X0 = -37, Z0 = -21, NX = 296, NZ = 152; // the map: size of a square, its corner, how many squares
const N = NX * NZ, cell = (x, z) => floor((z - Z0) / S) * NX + floor((x - X0) / S), off = (x, z) => x < X0 + S || z < Z0 + S || x > X0 + (NX - 1) * S || z > Z0 + (NZ - 1) * S, cx = i => X0 + (i % NX + .5) * S, cz = i => Z0 + (floor(i / NX) + .5) * S;
export const BODY = .40; // the middle of somebody stays this far from a wall
const ROADSIDE = LOOP.half + .04, STEPS = [[-1, 1], [1, 1], [-NX, 1], [NX, 1], [-NX - 1, 1.414], [-NX + 1, 1.414], [NX - 1, 1.414], [NX + 1, 1.414]];
export const onCrossing = (x, z, m = 0) => abs(x - CROSS[0]) < 1.75 + m && abs(offRoad(x, z)) < LOOP.half + m && z > 0;

export class Paths {
  // solids: objects to walk round. lanes: [[x, z, x, z, half], ...] strips before doors that only somebody who goes in or out may use
  constructor(w, solids, lanes = []) {
    this.w = w; this.all = []; this.fields = new Map(); this.todo = []; this.clock = 0; const solid = this.solid = new Uint8Array(N), high = this.high = new Float32Array(N), zone = this.zone = new Uint8Array(N), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), m = new T.Matrix4();
    const dot = (x, y, z, flat) => { if (y < 0 || y > 2 || off(x, z)) return; const i = cell(x, z); if (y > .42) solid[i] = 1; else if (flat && y > high[i]) high[i] = y; };
    const tri = () => { if (min(a.y, b.y, c.y) > 2 || max(a.y, b.y, c.y) < .01) return; const l = max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)), n = min(220, ceil(l / .11)), nx = (b.y - a.y) * (c.z - a.z) - (b.z - a.z) * (c.y - a.y), ny = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z), nz = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), flat = ny > .7 * hypot(nx, ny, nz); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, q = 1 - u - v; dot(a.x * q + b.x * u + c.x * v, a.y * q + b.y * u + c.y * v, a.z * q + b.z * u + c.z * v, flat); } };
    const read = (g, M) => { const p = g.attributes.position, I = g.index, n = I ? I.count : p.count, at = I ? i => I.getX(i) : i => i; for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, at(i)).applyMatrix4(M); b.fromBufferAttribute(p, at(i + 1)).applyMatrix4(M); c.fromBufferAttribute(p, at(i + 2)).applyMatrix4(M); tri(); } };
    const skip = o => o.userData.swings; w.scene.updateMatrixWorld(true); const visit = o => { if (skip(o)) return; if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); if (off(m.elements[12], m.elements[14])) continue; read(o.geometry, m); } else if (o.isMesh) read(o.geometry, o.matrixWorld); o.children.forEach(visit); }; solids.forEach(visit);
    // what one may step on, and where one must look first: 1 the crossing, 2 where the side road crosses the pavement
    const cost = this.cost = new Float32Array(N), shut = new Uint8Array(N); for (let i = 0; i < N; i++) {
      const x = cx(i), z = cz(i), d = offRoad(x, z), q = hypot(x, z + RING); let no = solid[i] || high[i] > .24 || q > TRACK - 1.55 && abs(x - 7) > 7.6 || q > TRACK - 1.35;
      if (abs(d) < ROADSIDE || d > 0 && d < LOOP.half + .30 && abs(x) > 14.5 && abs(z + 2) > 2.2) { if (onCrossing(x, z)) zone[i] = 1; else no = 1; } else if (abs(d) < LOOP.half + LOOP.walk) { if (sideRoad(x, z, .3)) zone[i] = 2; } else if (sideRoad(x, z, .3)) no = 1;
      for (const [x0, z0, x1, z1, h] of lanes) { const dx = x1 - x0, dz = z1 - z0, l = hypot(dx, dz), t = ((x - x0) * dx + (z - z0) * dz) / l, e = abs((x - x0) * dz - (z - z0) * dx) / l; if (t > -.1 && t < l && e < h) no = 1; }
      shut[i] = no ? 1 : 0; cost[i] = zone[i] === 1 || high[i] > .024 ? 1 : 2.4; }
    this.D = far(shut); this.shut = shut;
  }
  floor(x, z) { if (off(x, z)) return 0; const u = (x - X0) / S - .5, v = (z - Z0) / S - .5, i = floor(u), j = floor(v), a = u - i, b = v - j, k = j * NX + i, h = this.high; return lerp(lerp(h[k], h[k + 1], a), lerp(h[k + NX], h[k + NX + 1], a), b); }
  room(x, z) { if (off(x, z)) return 0; const u = (x - X0) / S - .5, v = (z - Z0) / S - .5, i = floor(u), j = floor(v), a = u - i, b = v - j, k = j * NX + i, D = this.D; return lerp(lerp(D[k], D[k + 1], a), lerp(D[k + NX], D[k + NX + 1], a), b); }
  zoneAt(x, z) { return off(x, z) ? 0 : this.zone[cell(x, z)]; }
  near(x, z) { let b = -1, bd = 1e9; const i0 = floor((x - X0) / S), j0 = floor((z - Z0) / S); for (let j = max(1, j0 - 8); j <= min(NZ - 2, j0 + 8); j++) for (let i = max(1, i0 - 8); i <= min(NX - 2, i0 + 8); i++) { const k = j * NX + i; if (this.D[k] < BODY) continue; const d = (i - i0) ** 2 + (j - j0) ** 2; if (d < bd) { bd = d; b = k; } } return b; }
  // how far it is to one spot from everywhere. wide: for somebody with a child at the hand, who keeps further away from things
  field(x, z, wide) { const i = this.near(x, z), k = i + (wide ? .5 : 0); let f = this.fields.get(k); if (!f) { if (i < 0) throw Error(`nobody can get to ${x} ${z}`); f = { L: new Float32Array(N).fill(1e9), ready: false }; f.work = this.spread(f, i, wide); this.fields.set(k, f); this.todo.push(f); } return f; }
  * spread(f, i, wide) {
    const { L } = f, { D, cost } = this, Hk = [0], Hi = [i], lim = wide ? 1.15 : .75, done = new Uint8Array(N); L[i] = 0; let n = 0;
    while (Hk.length) { const a = Hi[0]; { const k = Hk.pop(), q = Hi.pop(), e = Hk.length; if (e) { let c = 0; for (;;) { let u = 2 * c + 1; if (u >= e) break; if (u + 1 < e && Hk[u + 1] < Hk[u]) u++; if (Hk[u] >= k) break; Hk[c] = Hk[u]; Hi[c] = Hi[u]; c = u; } Hk[c] = k; Hi[c] = q; } } if (done[a]) continue; done[a] = 1; if (++n % 600 === 0) yield;
      for (const [d, l] of STEPS) { const j = a + d; if (D[j] < BODY || done[j]) continue; const k = L[a] + l * S * (cost[j] + max(0, lim - D[j]) * 2.5); if (k < L[j]) { L[j] = k; let c = Hk.length; Hk.push(k); Hi.push(j); while (c) { const p = (c - 1) >> 1; if (Hk[p] <= k) break; Hk[c] = Hk[p]; Hi[c] = Hi[p]; c = p; } Hk[c] = k; Hi[c] = j; } } }
  }
  walker(p) { const m = new Walker(this, p); this.all.push(m); return m; }
  update(dt) {
    this.clock += dt; this.asks = 0; /* how long somebody has been waiting where the side road crosses the pavement */ for (let n = 0; n < 5 && this.todo.length; n++) { const f = this.todo[0]; if (f.work.next().done) { f.ready = true; f.work = null; this.todo.shift(); } }
    const W = this.w.traffic, z = this.count = [0, 0, 0]; for (const m of this.all) if (m.out && !m.p.ride) z[this.zoneAt(m.p.x, m.p.z)]++; W.walkers = z[1]; for (const m of this.all) m.tick(dt);
  }
  // may somebody step onto it now? 1: the light is green for people, long enough, and all cars stand
  may(zone, m) { const w = this.w, g = w.cars?.gate; if (zone === 2) return !g || g.v < .05 && !g.turned && g.waitsHere || g.v < .05 && [m.p, m.p.child].some(q => q && this.zoneAt(q.x, q.z) === 2); /* one of two is on it already, and the car waits for them */ const t = w.traffic; return t.cars === 'stop' && ((t.left ?? 9) > 3 || !!m.p.child && this.zoneAt(m.p.child.x, m.p.child.z) === 1) /* the child on the hand stands on the road already: the light waits for them, so they go on, or both would wait for ever */ && !(w.cars?.cars || []).some(c => abs(c.root.position.z - CROSS[1]) < 4 && abs(c.root.position.x - CROSS[0]) < 1.8 + c.long / 2 || c.v > .05 && c.dir * (CROSS[0] - c.root.position.x) > 0 && abs(c.root.position.z - CROSS[1]) < 4 && c.dir * (CROSS[0] - c.root.position.x) < 6.5); }
}
// how far every square is from the next closed one, in steps
function far(shut) { const D = new Float32Array(N), q = S, r = S * 1.414; for (let i = 0; i < N; i++) D[i] = shut[i] ? 0 : 9; for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; D[k] = min(D[k], D[k - 1] + q, D[k - NX] + q, D[k - NX - 1] + r, D[k - NX + 1] + r); } for (let j = NZ - 2; j; j--) for (let i = NX - 2; i; i--) { const k = j * NX + i; D[k] = min(D[k], D[k + 1] + q, D[k + NX] + q, D[k + NX + 1] + r, D[k + NX - 1] + r); } for (let i = 0; i < N; i++) if (i < NX || i >= N - NX || i % NX === 0 || i % NX === NX - 1) D[i] = 0; return D; }

const LOOKS = [0, .3, -.3, .6, -.6, .95, -.95, 1.35, -1.35, 1.8, -1.8, 2.4, -2.4];
class Walker {
  constructor(P, p) { this.P = P; this.p = p; this.r = (p.J.armL.x + .085) * p.scale; this.out = false; this.speed = 1; this.goal = null; this.next = Math.random() * .12; this.wait = 0; this.dir = 0; this.yields = 0; this.bold = 0; }
  // the bodies that move with this one: the person, and the child at the hand
  spots(yaw, L = []) { const p = this.p; L.length = 0; L.push([p.x, p.z, this.r]); if (p.child) { const c = p.child, w = this.hand(c), s = p.leadSide; L.push([p.x + cos(yaw) * w * s, p.z - sin(yaw) * w * s, (c.J.armL.x + .085) * c.scale]); } return L; }
  hand(c) { const p = this.p; return p.J.armL.x * p.scale + (c.J.armL.x + (c.kind === 'baby' ? .15 : .20)) * c.scale; }
  // ways to walk. near: how exactly
  to(x, z, o = {}) { this.stop(); if (this.P.room(x, z) < .28) { const k = this.P.near(x, z); if (k >= 0) { x = cx(k); z = cz(k); } } const f = this.P.field(x, z, !!this.p.child); return new Promise(ok => { this.goal = { x, z, f, ok, ...o }; this.wait = 0; this.held = 0; this.next = 0; }); }
  stop() { const g = this.goal; this.goal = null; if (this.p.to?.mine) this.p.to = null; g?.ok(false); }
  // straight there, without looking: only through a door, into a bus, to a seat
  straight(x, z, sp = .8) { this.stop(); return this.p.go(x, z, sp); }
  done() { const g = this.goal; this.goal = null; if (this.p.to?.mine) this.p.to = null; g.ok(true); }
  tick(dt) {
    const p = this.p, g = this.goal, P = this.P; if ((p.joining || p.led) && p.to && !g) { /* the last steps to a hand go straight: stand still while somebody crosses them */ const a = atan2(p.to.x - p.x, p.to.z - p.z), x = p.x + sin(a) * .3, z = p.z + cos(a) * .3; const still = p.to.sp < .1; this.stuck = still ? (this.stuck || 0) + dt : 0; const gap = this.stuck > 8 || p.to.sp === .5 && this.others(2).length ? -.03 : .16; /* two who wait for each other: after a while they brush past */ p.to.sp = this.others(2).some(o => o.m.p !== p.joining && o.now.some(([ox, oz, or]) => { const n = hypot(ox + o.vx * .35 - x, oz + o.vz * .35 - z); return n < this.r + or + gap && n < hypot(ox - p.x, oz - p.z) + .05; })) ? .001 : gap < 0 ? .5 : .8; return; } if (!g || !this.out || p.ride || p.parentHand) return; if (this.bold > 0) this.bold -= dt; else if (this.wait > 1.6) this.bold = 4; /* the child who plays stands in the way (ghost, see foot.js): go on, it steps aside */ if (p.q.sit > .02) return; const dx = g.x - p.x, dz = g.z - p.z, d = hypot(dx, dz); this.held += dt;
    if (d < .07 || d < (g.near || 0) && !P.zoneAt(p.x, p.z)) return this.done(); if (!g.f.ready) return this.halt(); this.next -= dt; if (this.next <= 0) { this.next = .12; this.choose(g, d); }
    if (this.sp && !this.safe()) { this.sp = 0; this.next = min(this.next, .05); } if (this.yields > 0) this.yields -= dt; if (!this.sp) { if (!this.atGate) this.wait += dt; if (this.atGate === 2) P.asks = max(P.asks, this.kerb = (this.kerb || 0) + dt); this.halt(this.dir); return; } this.kerb = 0; this.wait = max(0, this.wait - dt * 2);
    if (d < .7 && abs(turn(this.dir, atan2(dx, dz))) < .2) p.to = { x: g.x, z: g.z, sp: this.sp, f() {}, mine: true }; else p.to = { x: p.x + sin(this.dir) * .95, z: p.z + cos(this.dir) * .95, sp: this.sp, f() {}, mine: true }; p.face = null;
  }
  halt(dir) { const p = this.p; if (p.to?.mine) p.to = null; if (dir !== undefined) p.face = dir; }
  // would the next half step touch somebody or something? Looks where the body is really going
  safe() { const p = this.p, P = this.P, v = max(p.speed, .25), y = p.yaw, k = .16 + v * .22, me = this.spots(y); for (const [x, z, r] of me) { const nx = x + sin(y) * k, nz = z + cos(y) * k; if (P.room(nx, nz) < r - .04 && P.room(nx, nz) < P.room(x, z) - .001) return false; for (const o of this.others(2.2)) for (const [ox, oz, or] of o.now) { const a = hypot(ox - x, oz - z), b = hypot(ox + o.vx * .3 - nx, oz + o.vz * .3 - nz); if (min(a, b) < r + or + (p.child ? .16 : .09) && b < a - .004) return false; } } return true; }
  others(R) { const p = this.p, L = []; for (const m of this.P.all) if (m !== this && m.out && !(m.p.ghost && !m.p.led && this.bold > 0) && !m.p.ride && !m.p.parentHand && m.p !== p.child && abs(m.p.x - p.x) < R + 1 && abs(m.p.z - p.z) < R + 1) { const y = m.p.yaw, v = m.p.speed, now = m.spots(y), c = m.p.child; if (c) { now.push([c.x, c.z, now[1][2]]); } L.push({ m, now, vx: sin(y) * v, vz: cos(y) * v }); } return L; }
  // two who stand before each other in a narrow place: one steps back to where there is room and lets the other one pass. Whoever has a child at the hand does it last
  giveWay() {
    const p = this.p, P = this.P, near = this.others(3.2), here = P.zoneAt(p.x, p.z); this.sp = 0; let best = 0, by = this.dir; const free = (x, z) => { let m = 9; for (const o of near) for (const [ox, oz, or] of o.now) m = min(m, hypot(ox + o.vx * .5 - x, oz + o.vz * .5 - z) - or); return m; };
    const now = min(1.9, free(p.x, p.z) - this.r) + min(1.1, P.room(p.x, p.z)) * .8; for (let i = 0; i < 16; i++) { const y = i / 8 * PI, me = this.spots(y); let ok = true, f = 9; for (const e of [.25, .5, .85, 1.2]) for (const [x, z, r] of me) { const X = x + sin(y) * e, Z = z + cos(y) * e; if (P.room(X, Z) < r + .03 || P.zoneAt(X, Z) !== here) ok = false; const q = free(X, Z) - r; if (q < (p.child ? .24 : .1) && q < free(x, z) - r) ok = false; f = q; } if (!ok) continue; const v = min(1.9, f) + min(1.1, P.room(p.x + sin(y) * 1.2, p.z + cos(y) * 1.2)) * .8 - now - abs(turn(this.dir, y)) * .06; if (v > best) { best = v; by = y; } }
    if (best > .12) { this.dir = by; this.sp = .7 * (p.child ? .7 : 1); } return true;
  }
  choose(g, d) {
    if (this.yields > 0 ? this.giveWay() : this.wait > (this.p.child ? 11 : 4 + this.r * 4) && this.others(1.6).length) { if (this.yields <= 0) { this.yields = 5; this.wait = 2; this.giveWay(); } return; }
    const p = this.p, P = this.P, L = g.f.L; let k = cell(p.x, p.z); if (P.D[k] < BODY - .01 || L[k] > 1e8) k = P.near(p.x, p.z); const here = P.zone[k]; // a look ahead along the way
    let tx = cx(k), tz = cz(k), gate = 0; if (d > .8) for (let n = 0, q = k; n < 7; n++) { let b = q; for (const [s] of STEPS) if (L[q + s] < L[b]) b = q + s; if (b === q) break; q = b; if (P.zone[q] && P.zone[q] !== here && n < 4) { gate = P.zone[q]; } tx = cx(q); tz = cz(q); if (hypot(tx - p.x, tz - p.z) > 1.35) break; }
    if (d < 1.0) { tx = g.x; tz = g.z; } if (gate && !P.may(gate, this)) { if (this.others(1.8).some(o => o.m.goal && o.m.wait > 1.5 && P.zoneAt(o.m.p.x, o.m.p.z) === gate)) { this.atGate = 0; this.yields = 4; this.giveWay(); return; } /* somebody on the road wants to come off it, just here: step aside, or both wait for ever */ this.sp = 0; this.dir = atan2(tx - p.x, tz - p.z); this.atGate = gate; return; } this.atGate = 0;
    let want = atan2(tx - p.x, tz - p.z); const slow = (p.child ? p.child.kind === 'baby' ? .62 : .76 : 1) * this.speed, v = p.walkSpeed * slow, near = this.others(4.5);
    if (d > 2.2 && !here) { const y = want - PI / 2, a = P.room(p.x + sin(y) * .45, p.z + cos(y) * .45); if (a > (p.child ? 1.05 : .72)) want -= .16; } // a little to the right (yaw grows to the left)
    let best = null, bc = 1.5 + max(0, 3 - this.wait) * .5; const T_ = 2.0; for (const q of LOOKS) for (const f of [1, .5]) {
      const y = want + q, ux = sin(y), uz = cos(y), s = v * f, me = this.spots(y); let c = abs(q) * (q > 0 ? 1.08 : 1) * (this.wait > 2 ? .6 : 1) + (1 - f) * .9 + abs(turn(this.dir, y)) * .22; let bad = false;
      for (let i = 0; i < me.length && !bad; i++) { const [x, z, r] = me[i]; for (const e of [.25, .5, .8, 1.2]) { if (e > d + .1) break; const D = P.room(x + ux * e, z + uz * e); if (D < r + .02) { if (e < .6) { bad = P.room(x, z) > D - .01; if (bad) break; } c += (1.4 - e) * 1.2; } const zn = P.zoneAt(x + ux * e, z + uz * e); if (zn && zn !== here && !P.may(zn, this)) { bad = true; break; } } }
      if (bad) continue; for (const o of near) for (const [ox, oz, or] of o.now) for (const [x, z, r] of me) { const rx = ox - x, rz = oz - z, wx = o.vx - ux * s, wz = o.vz - uz * s, R = r + or + (p.child || o.m.p.child ? .27 : .14), ww = wx * wx + wz * wz, now = hypot(rx, rz), t = ww > 1e-4 ? clamp(-(rx * wx + rz * wz) / ww, 0, T_) : 0, dd = hypot(rx + wx * t, rz + wz * t); if (dd < R) { if (now < R && dd >= now - .01) { c += .2; continue; } if (t < .35 && now < R + .25) { bad = true; break; } c += (R - dd) / R * 5 / (t + .4); } }
      if (bad) continue; if (c < bc) { bc = c; best = [y, f * slow]; } }
    if (best) { this.dir = best[0]; this.sp = best[1]; } else { this.sp = 0; this.dir = want; }
  }
}
