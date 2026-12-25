// A small side road in the town: it leaves the loop at the back on the left and goes into a green hill. Buses and cars go home that way, and come back.
// There is one way out and one way back, both start or end on the outer lane, so nobody has to cross the other lane. Both cross the pavement: see gate in cars.js and paths.js.
// OUT(s) and IN(s) say where a vehicle is, just as lane(s, 1.4) does: the same s, only another way round the last bend.
import * as T from 'three';
import { ease, lerp } from '../core.js';
import { ROAD, SLABS, STONE, BULB, PLAIN } from './kit.js';
import { lane, offRoad, LOOP, KERB } from './town.js';
const { sin, cos, PI, max, abs, hypot, sqrt } = Math;

const Z = -13.4, D = 1.4, R = 8.4, C = [-32.8, -5], ARC = R * PI / 2; // the line of the side road, the lane, the bend of the way back and its middle
export const S0 = 75.9911, S1 = 86.9867; // where the last bend at the back begins and ends (steps along the road): out at S0, back in at S1
export const MOUTH = -38, DEEP = 43.6; // the hill opens at this x. With its middle at x = -DEEP a vehicle is inside and cannot be seen
export const OUT = s => s <= S0 ? lane(s, D) : [-16 - (s - S0), Z, PI * 1.5];
export const IN = s => { const u = S1 - s; if (u <= 0) return lane(s, D); if (u < ARC) { const f = PI / 2 - u / R; return [C[0] + R * sin(f), C[1] - R * cos(f), PI / 2 - f]; } return [C[0] - (u - ARC), Z, PI / 2]; };
OUT.end = S0 + DEEP - 16; IN.start = S1 - ARC - (DEEP + C[0]); // out of sight at this s, and from this s on the way back
// how high the ground is under a wheel on these two ways: over the pavement the kerb is lowered
export const ramp = (x, z) => { const d = offRoad(x, z), h = LOOP.half, e = h + LOOP.walk; return d < h || d > e + .7 ? .025 : lerp(.025, KERB + .012, d < h + .7 ? (d - h) / .7 : d > e ? 1 - (d - e) / .7 : 1); };
const bend = [-16, -5], ring = (n, q) => [bend[0] + sin(n) * q, bend[1] + cos(n) * q];
// is this spot on the side road (or beside it, by m)? The part on the pavement is `swept`
export const sideRoad = (x, z, m = 0) => { if (x > -16 || z > -4 || offRoad(x, z) < LOOP.half) return false; return abs(z - Z) < 1.75 + m && x > MOUTH - 9 || x > C[0] && z < C[1] + m && abs(hypot(x - C[0], z - C[1]) - R) < 1.6 + m; };

const bump = (x, z) => { const q = hypot((x + 42.5) / 9.5, (z - Z) / 8.2); if (q >= 1) return 0; const b = 1 - q * q; return 5.5 * b * b * (3 - 2 * b); };
export function sideStreet(k) { // the road itself, and the lowered kerb
  const grey = '#5d626b', h = LOOP.half, r0 = LOOP.r + h, r1 = r0 + LOOP.walk, P = [];
  P.push([MOUTH - 8.9, Z + 1.75], [MOUTH - 8.9, Z - 1.75]); const a0 = PI + Math.acos((-(Z - 1.75) + bend[1]) / (r1 + .4)); // along the pavement from the far side of the way out to the near side of the way back
  const q0 = Math.asin(.797); for (let i = 0; i <= 14; i++) { const n = lerp(a0, 4.36, i / 14); P.push(ring(n, r1 + .4)); } const inner = R - 1.6; for (let i = 0; i <= 10; i++) { const f = lerp(q0 + .03, 0, i / 10); P.push([C[0] + inner * sin(f), C[1] - inner * cos(f)]); }
  const V2 = P.map(q => new T.Vector2(q[0], -q[1])), id = P.map(([x, z]) => k.put(x, .032, z, 0, 1, 0, grey, ROAD, 0, x + 60, z + 60)); for (const [a, b, c] of T.ShapeUtils.triangulateShape(V2, [])) { const s = (V2[b].x - V2[a].x) * (V2[c].y - V2[a].y) - (V2[b].y - V2[a].y) * (V2[c].x - V2[a].x); s > 0 ? k.tri(id[a], id[b], id[c]) : k.tri(id[a], id[c], id[b]); }
  const y = KERB + .012, n0 = a0 - .02, n1 = 4.42, M = 16; for (const [q, w, y0, y1, c] of [[r0 - .03, r0 + .7, .031, y, '#a9adb2'], [r0 + .7, r1, y, y, '#a9adb2'], [r1, r1 + .7, y, .036, '#a9adb2']]) for (let i = 0; i < M; i++) { const a = lerp(n0, n1, i / M), b = lerp(n0, n1, (i + 1) / M), A = ring(a, w), B = ring(b, w), E = ring(b, q), F = ring(a, q); k.quad([[A[0], y1, A[1]], [B[0], y1, B[1]], [E[0], y0, E[1]], [F[0], y0, F[1]]], c, SLABS, 0, [[a * w, 1], [b * w, 1], [b * w, 0], [a * w, 0]]); }
  // a white line where cars wait before the pavement
  k.at(MOUTH + 8.2, .038, Z, 0, q => q.quad([[-.15, 0, 1.5], [.15, 0, 1.5], [.15, 0, -1.5], [-.15, 0, -1.5]], '#fbfaf5', PLAIN));
}
export function hill(k, H, tint, soil) { // the stone front with its arch goes into the kit k, the hill is a mesh of its own
  const wall = '#d8c3a0', trim = '#efe1c6', W = 1.95, spring = 1.95, top = t => max(.2, bump(MOUTH, Z - t) + .22), arch = t => abs(t) >= W ? 0 : spring + sqrt(W * W - t * t);
  k.at(MOUTH, 0, Z, PI / 2, q => { // here x goes to the back of the town, z to the loop
    const T0 = []; for (let i = -18; i <= 18; i++) T0.push(i * .4); for (const e of [-W, W]) T0.push(e - 1e-4, e + 1e-4); T0.sort((a, b) => a - b); for (let i = 1; i < T0.length; i++) { const a = T0[i - 1], b = T0[i]; if (b - a < .001) continue; const L = [[a, arch(a) - (arch(a) ? 0 : .1), 0], [b, arch(b) - (arch(b) ? 0 : .1), 0], [b, top(b), 0], [a, top(a), 0]]; q.quad(L, wall, STONE, 0, L.map(p => [p[0] + 20, p[1] + 20])); const m = (a + b) / 2, s = Math.atan2(top(b) - top(a), b - a); q.at(m, (top(a) + top(b)) / 2, -.12, 0, e => e.box(hypot(b - a, top(b) - top(a)) + .03, .16, .5, 0, -.04, 0, trim, { bev: .03 }), 0, s); }
    const n = 14, pt = (i, r) => { const f = PI * (1 - i / n); return [cos(f) * r, spring + sin(f) * r]; }; for (let i = 0; i < n; i++) { const [x0, y0] = pt(i, W), [x1, y1] = pt(i + 1, W), [u0, v0] = pt(i, W + .42), [u1, v1] = pt(i + 1, W + .42); q.quad([[x1, y1, .08], [x0, y0, .08], [u0, v0, .08], [u1, v1, .08]].reverse(), i % 2 ? trim : '#e2d0ae'); q.quad([[u0, v0, 0], [u1, v1, 0], [u1, v1, .08], [u0, v0, .08]].reverse(), trim);
      for (const [z0, z1, c] of [[.08, -1.2, '#8f8371'], [-1.2, -3.5, '#4c4740'], [-3.5, -9.0, '#1d1c1c']]) q.quad([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]].reverse(), c, z1 > -3 ? STONE : PLAIN); }
    for (const e of [-1, 1]) { for (const [z0, z1, c] of [[.08, -1.2, '#8f8371'], [-1.2, -3.5, '#4c4740'], [-3.5, -9.0, '#1d1c1c']]) { const Q = [[e * W, 0, z0], [e * W, 0, z1], [e * W, spring, z1], [e * W, spring, z0]]; q.quad(e > 0 ? Q.reverse() : Q, c, z1 > -3 ? STONE : PLAIN); } for (let j = 0; j < 4; j++) q.box(.44, .47, .12, e * (W + .21), j * .487, .02, j % 2 ? trim : '#e2d0ae', { bev: .03 }); q.box(.12, .12, .3, e * (W + .75), 2.55, .12, '#3a4552', { bev: .02 }); q.lathe([[.07, 0], [.14, .08], [.16, .32]], 8, e * (W + .75), 2.2, .28, '#ffd98a', { kind: BULB, lamp: 7 }); q.lathe([[.2, 0], [.03, .13], [0, .13]], 8, e * (W + .75), 2.52, .28, '#3a4552'); }
    q.quad([[-W, 0, -9.0], [W, 0, -9.0], [W, 4, -9.0], [-W, 4, -9.0]], '#141414'); });
  const nx = 30, nz = 34, P = [], K = [], I = [], c = new T.Color(), y = (x, z) => H(x, z) + bump(x, z) - .05; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = MOUTH - .1 - i * .49, z = Z - 8.3 + j * 16.6 / nz; P.push(x, y(x, z), z); tint(x, z, c).toArray(K, K.length); if (i && j) { const a = j * (nx + 1) + i; I.push(a - nx - 2, a, a - nx - 1, a - nx - 2, a - 1, a); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); if (g.attributes.normal.getY(100) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); g.computeVertexNormals(); } const o = new T.Mesh(g, soil); o.castShadow = o.receiveShadow = true; return o;
}
