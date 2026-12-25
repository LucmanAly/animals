// Smooth hollow bodies for vehicles: a drawn outline seen from the side, made as wide as the vehicle, with soft edges all round, real openings for windows and doors, and an inside.
// 1. Everything is drawn straight, as if the body were cut out of a block. 2. warp(x, y, z) bends all of it at the end: narrower at the top, round at the front. Lamps and seats are bent with it.
import * as T from 'three';
import { Kit } from './kit.js';
const { sin, cos, PI, min, max, abs, hypot, atan2 } = Math;

// a polygon with round corners: [[u, v, how round], ...]. Long sides get points in between
export function rounded(L, step = .3) {
  const out = [], n = L.length, C = L.map(([x, y, f = 0], i) => {
    const a = L[(i + n - 1) % n], b = L[(i + 1) % n]; if (!f) return [[x, y]]; let ax = a[0] - x, ay = a[1] - y, bx = b[0] - x, by = b[1] - y; const la = hypot(ax, ay), lb = hypot(bx, by); ax /= la; ay /= la; bx /= lb; by /= lb;
    const half = Math.acos(max(-1, min(1, ax * bx + ay * by))) / 2; if (half > PI / 2 - .02) return [[x, y]]; const d = min(f / Math.tan(half), la * .48, lb * .48), R = d * Math.tan(half), mx = ax + bx, my = ay + by, ml = hypot(mx, my), c = R / sin(half), cx = x + mx / ml * c, cy = y + my / ml * c, a0 = atan2(y + ay * d - cy, x + ax * d - cx); let t = atan2(y + by * d - cy, x + bx * d - cx) - a0; while (t > PI) t -= PI * 2; while (t < -PI) t += PI * 2;
    const m = max(2, Math.ceil(abs(t) / (f < .035 ? .8 : f < .11 ? .42 : .30))), P = []; for (let j = 0; j <= m; j++) P.push([cx + cos(a0 + t * j / m) * R, cy + sin(a0 + t * j / m) * R]); return P; });
  C.forEach((P, i) => { P.forEach((p, j) => out.push([...p, i, j / max(1, P.length - 1)])); const a = P[P.length - 1], b = C[(i + 1) % n][0], m = Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / step); for (let j = 1; j < m; j++) out.push([a[0] + (b[0] - a[0]) * j / m, a[1] + (b[1] - a[1]) * j / m, i, 1 + j / m]); }); return out;
}
export const rect = (x0, y0, x1, y1, f = .06) => rounded([[x0, y0, f], [x1, y0, f], [x1, y1, f], [x0, y1, f]]);
export const oval = (x, y, rx, ry = rx, n = 18) => Array.from({ length: n }, (_, i) => [x + sin(i / n * PI * 2) * rx, y + cos(i / n * PI * 2) * ry]);
// the same outline, d smaller (a door is a little smaller than its opening)
export function inset(L, d) { const n = L.length; let A = 0; for (let i = 0; i < n; i++) { const a = L[i], b = L[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } const s = Math.sign(A) * d; return L.map((p, i) => { const a = L[(i + n - 1) % n], b = L[(i + 1) % n], x = b[0] - a[0], y = b[1] - a[1], l = hypot(x, y) || 1; return [p[0] - y / l * s, p[1] + x / l * s]; }); }

// a skin over an outline with holes. map(u, v) gives [x, y, z, nx, ny, nz]; pieces are cut smaller until they follow the curve. The edge itself is never cut, so that neighbours fit
export function skin(k, outline, holes, map, o = {}) {
  const near = i => 1e-5 * (sin(i * 12.9) + 1.5), v2 = L => L.map((q, i) => new T.Vector2(q[0] + near(i), q[1] + near(i + 7))), /* points in a straight line would be left out, and then neighbours do not fit */ bent = o.warp || ((...p) => p), P = [outline, ...holes].flat().map(q => [q[0], q[1]]), M = P.map(q => map(...q)), Q = M.map(q => bent(q[0], q[1], q[2])), most = o.max ?? 1.2, tol = o.tol ?? .005, edge = new Set(), key = (a, b) => a < b ? a * 65536 + b : b * 65536 + a; let F = T.ShapeUtils.triangulateShape(v2(outline), holes.map(v2)), at = 0;
  for (const L of [outline, ...holes]) { for (let i = 0; i < L.length; i++) edge.add(key(at + i, at + (i + 1) % L.length)); at += L.length; }
  for (let pass = 0; pass < 6; pass++) {
    const cut = new Map(), mid = (a, b) => { const q = key(a, b); if (edge.has(q)) return -1; if (cut.has(q)) return cut.get(q); const A = Q[a], B = Q[b], u = (P[a][0] + P[b][0]) / 2, w = (P[a][1] + P[b][1]) / 2, h = map(u, w), m = bent(h[0], h[1], h[2]), far = hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]), off = hypot((A[0] + B[0]) / 2 - m[0], (A[1] + B[1]) / 2 - m[1], (A[2] + B[2]) / 2 - m[2]); let r = -1; if (far > most || off > tol) { r = P.length; P.push([u, w]); M.push(h); Q.push(m); } cut.set(q, r); return r; }, G = []; let any = false;
    for (const [a, b, c] of F) { const x = mid(a, b), y = mid(b, c), z = mid(c, a), n = (x >= 0) + (y >= 0) + (z >= 0); if (!n) { G.push([a, b, c]); continue; } any = true; if (n === 3) G.push([a, x, z], [x, b, y], [z, y, c], [x, y, z]); else { let [p, q, r, i, j, h] = [a, b, c, x, y, z]; while (n === 1 ? i < 0 : h >= 0) [p, q, r, i, j, h] = [q, r, p, j, h, i]; if (n === 1) G.push([p, i, r], [i, q, r]); else G.push([i, q, j], [p, i, j], [p, j, r]); } } F = G; if (!any) break;
  }
  const s = o.back ? -1 : 1, id = P.map((q, i) => { const m = M[i]; return k.put(m[0], m[1], m[2], m[3] * s, m[4] * s, m[5] * s, o.col || '#ffffff', o.kind || 0, o.lamp || 0, o.swap ? q[1] : q[0], o.swap ? q[0] : q[1]); });
  for (const [a, b, c] of F) { const A = M[a], B = M[b], C = M[c], ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], wx = C[0] - A[0], wy = C[1] - A[1], wz = C[2] - A[2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, d = (nx * (A[3] + B[3] + C[3]) + ny * (A[4] + B[4] + C[4]) + nz * (A[5] + B[5] + C[5])) * s; if (d > 0) k.tri(id[a], id[b], id[c]); else k.tri(id[a], id[c], id[b]); }
}
// the cut edge of a hole (into = 1) or of a loose piece (into = -1), from h0 to h1 above the skin
export function rim(k, L, map, h0, h1, col, into = 1, o = {}) {
  let cu = 0, cv = 0; for (const q of L) { cu += q[0] / L.length; cv += q[1] / L.length; } const c = map(cu, cv), n = L.length, pt = (q, h) => { const m = map(q[0], q[1]); return [m[0] + m[3] * h, m[1] + m[4] * h, m[2] + m[5] * h]; };
  for (let i = 0; i < n; i++) { const a = L[i], b = L[(i + 1) % n]; let p = [pt(a, h0), pt(b, h0), pt(b, h1), pt(a, h1)]; const [A, B, , D] = p, ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], wx = D[0] - A[0], wy = D[1] - A[1], wz = D[2] - A[2], d = (uy * wz - uz * wy) * (c[0] - A[0]) + (uz * wx - ux * wz) * (c[1] - A[1]) + (ux * wy - uy * wx) * (c[2] - A[2]); if (d * into < 0) p = p.reverse(); k.quad(p, col, o.kind || 0, o.lamp || 0); }
}
export const lifted = (map, h) => (u, v) => { const m = map(u, v); return [m[0] + m[3] * h, m[1] + m[4] * h, m[2] + m[5] * h, m[3], m[4], m[5]]; };

export class Shell {
  // W: half the width. L: the outline from the front bumper up, over the roof, down at the back and forward again below: [z, y, how round the corner is, how soft the edge to the side is, name]
  constructor(W, L, warp) {
    this.W = W; this.warp = warp; const R = rounded(L.map(q => [q[0], q[1], q[2] || 0])), n = R.length, S = this.S = []; this.at = {}; let s = 0;
    R.forEach((p, i) => { if (i) s += hypot(p[0] - R[i - 1][0], p[1] - R[i - 1][1]); const j = p[2], a = L[j][3] || 0, b = L[(j + 1) % L.length][3] || 0, r = p[3] <= 1 ? a : a + (b - a) * (p[3] - 1), A = R[(i + n - 1) % n], B = R[(i + 1) % n], la = hypot(p[0] - A[0], p[1] - A[1]) || 1, lb = hypot(B[0] - p[0], B[1] - p[1]) || 1; let tz = (p[0] - A[0]) / la + (B[0] - p[0]) / lb, ty = (p[1] - A[1]) / la + (B[1] - p[1]) / lb; const l = hypot(tz, ty) || 1; S.push({ s, z: p[0], y: p[1], nz: ty / l, ny: -tz / l, r }); if (L[j][4] && p[3] <= .5) this.at[L[j][4]] = s; });
    this.k = new Kit(); this.i = new Kit(); this.g = new Kit(); this.d = new Kit(); this.leaves = []; this.surf = this.surf.bind(this);
  }
  // a place along the outline where two pieces will meet: call it before anything is made
  cut(s) { const S = this.S, i = S.findIndex(q => q.s > s); S.splice(i, 0, { s, ...this.spot(s) }); return s; }
  spot(s) { const S = this.S; let a = 0, b = S.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m].s <= s) a = m; else b = m; } const A = S[a], B = S[b], t = max(0, min(1, (s - A.s) / (B.s - A.s || 1))), f = n => A[n] + (B[n] - A[n]) * t; let nz = f('nz'), ny = f('ny'); const l = hypot(nz, ny) || 1; return { z: f('z'), y: f('y'), nz: nz / l, ny: ny / l, r: f('r') }; }
  // the skin over the outline: s along it, v from the middle to the left (+) or right (-); far enough out it goes round the edge and down the side
  surf(s, v) { const q = this.spot(s), a = abs(v), e = v < 0 ? -1 : 1, flat = this.W - q.r; if (a <= flat + 1e-6) return [v, q.y, q.z, 0, q.ny, q.nz]; const t = min(PI / 2, (a - flat) / max(q.r, 1e-4)), d = q.r * (1 - cos(t)) + max(0, a - flat - q.r * PI / 2); return [e * (flat + q.r * sin(t)), q.y - q.ny * d, q.z - q.nz * d, e * sin(t), q.ny * cos(t), q.nz * cos(t)]; }
  // the flat side: u = z, v = y. e: 1 left, -1 right
  side(e) { return (u, v) => [e * this.W, v, u, e, 0, 0]; }
  get outline() { return this.S.map(q => [q.z - q.nz * q.r, q.y - q.ny * q.r]); }
  // a piece of the body with openings. Each hole: { L: outline, glass: true, frame: colour }. inner: colour of the inside
  piece(map, L, holes, col, o = {}) {
    const k = o.k || this.k, i = o.i || this.i, g = o.g || this.g, t = o.thick ?? .07, H = holes.map(h => h.L), lamp = o.light ?? 6; skin(k, L, H, map, { warp: this.warp, col, kind: o.kind ?? 11, max: o.max }); if (o.inner) skin(i, L, H, lifted(map, -t), { warp: this.warp, tol: .012, col: o.inner, back: true, max: 1.2, lamp });
    for (const h of holes) { const f = h.frame || '#232a33'; rim(k, h.L, map, 0, -t, f, 1); if (h.glass) { skin(g, h.L, [], lifted(map, -.022), { warp: this.warp, tol: .008 }); if (h.seal !== false) this.band(k, h.L, map, h.seal || .028, f); } } if (o.loose) rim(k, L, map, 0, -t, o.edge || col, -1, { kind: o.edge ? 0 : o.kind ?? 11 });
  }
  // a thin dark band round a window
  band(k, L, map, w, col, h = .006, kind = 0) { const out = inset(L, -w), m = lifted(map, h), n = L.length, p = [...L, ...out].map(q => { const a = m(q[0], q[1]); return k.put(...a, col, kind); }); for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = m(...L[i]), B = m(...L[j]), C = m(...out[i]), nx = (B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]), ny = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]), nz = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]), d = nx * A[3] + ny * A[4] + nz * A[5]; if (d > 0) { k.tri(p[i], p[j], p[n + i]); k.tri(p[j], p[n + j], p[n + i]); } else { k.tri(p[j], p[i], p[n + i]); k.tri(p[n + j], p[j], p[n + i]); } } }
  // the skin from s0 to s1 over the whole width, and the soft edges on both sides
  over(s0, s1, holes, col, o = {}) {
    const S = this.S.filter(q => q.s > s0 + 1e-4 && q.s < s1 - 1e-4).map(q => q.s), E = [s0, ...S, s1], f = s => this.W - this.spot(s).r, n = max(2, Math.ceil(f(s0) * 2 / .5)), row = (s, a, b) => Array.from({ length: n - 1 }, (_, i) => { const t = (i + 1) / n; return [s, a + (b - a) * t]; });
    this.piece(this.surf, [...E.map(s => [s, f(s)]), ...row(s1, f(s1), -f(s1)), ...E.slice().reverse().map(s => [s, -f(s)]), ...row(s0, -f(s0), f(s0))], holes, col, o); if (o.soft !== false) this.soft(s0, s1, col, o);
  }
  soft(s0, s1, col, o = {}) {
    const E = [s0, ...this.S.filter(q => q.s > s0 + 1e-4 && q.s < s1 - 1e-4).map(q => q.s), s1], m = o.round || 4, grid = (k, e, h, back, c, kind, lamp) => { const R = E.map(s => { const r = this.spot(s).r, f = this.W - r; return Array.from({ length: m + 1 }, (_, j) => { const a = this.surf(s, e * (f + r * PI / 2 * j / m)), b = back ? -1 : 1; return k.put(a[0] + a[3] * h, a[1] + a[4] * h, a[2] + a[5] * h, a[3] * b, a[4] * b, a[5] * b, c, kind, lamp, s, j * .05); }); }); for (let i = 1; i < R.length; i++) for (let j = 1; j <= m; j++) { const q = [R[i - 1][j - 1], R[i][j - 1], R[i][j], R[i - 1][j]]; if ((e > 0) === back) { k.tri(q[0], q[1], q[2]); k.tri(q[0], q[2], q[3]); } else { k.tri(q[0], q[2], q[1]); k.tri(q[0], q[3], q[2]); } } };
    for (const e of [1, -1]) { grid(this.k, e, 0, false, col, o.kind ?? 11, 0); if (o.inner) grid(this.i, e, -(o.thick ?? .07), true, o.inner, 0, 6); }
  }
  // something flat that lies on the skin: a lamp, a stripe, a handle. It throws no shadow
  on(map, L, h, col, o = {}) { const k = o.k || this.d; skin(k, L, [], lifted(map, h), { warp: this.warp, col, kind: o.kind ?? 12, lamp: o.lamp, max: o.max, tol: o.tol, swap: o.swap }); if (h > .004) rim(k, L, map, -.01, h, o.edge || col, -1, { kind: o.edgeKind ?? (o.kind === 8 ? 0 : o.kind ?? 12) }); return this; }
  // a door: it fills the opening L and turns round an upright line (or slides). In the measures of the straight body; turn: how far it opens
  door(name, map, L, holes, col, o = {}) {
    const d = { k: new Kit(), i: new Kit(), g: new Kit(), name, hinge: o.hinge, turn: o.turn ?? 1.1, slide: o.slide }; this.piece(map, inset(L, o.gap ?? .013), holes, col, { ...o, ...d, loose: true, inner: o.inner || '#d8d2c6' }); o.more?.(d); this.leaves.push(d); return d;
  }
  bend(k) { const w = this.warp; if (!w || k.done) return k; k.done = true; const P = k.P, N = k.N, e = 1e-3; for (let i = 0; i < P.length; i += 3) { const p = [P[i], P[i + 1], P[i + 2]], n = [N[i], N[i + 1], N[i + 2]], a = abs(n[1]) < .8 ? [0, 1, 0] : [1, 0, 0], X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], u = X(a, n), v = X(n, u), q = w(...p), D = t => { const r = w(p[0] + t[0] * e, p[1] + t[1] * e, p[2] + t[2] * e); return [r[0] - q[0], r[1] - q[1], r[2] - q[2]]; }, m = X(D(u), D(v)), l = hypot(...m) || 1; for (let j = 0; j < 3; j++) { P[i + j] = q[j]; N[i + j] = m[j] / l; } } return k; }
  // finished shapes: { body, inside, glass, doors: [{ name, hinge, ... , body, inside, glass }] }
  done() { const put = k => k.I.length ? this.bend(k).geometry() : null, D = this.leaves.map(d => { const [x, y, z] = this.warp ? this.warp(...d.hinge) : d.hinge, m = k => { const g = put(k); g?.translate(-x, -y, -z); return g; }; return { name: d.name, turn: d.turn, slide: d.slide, at: [x, y, z], body: m(d.k), inside: m(d.i), glass: m(d.g) }; }); return { body: put(this.k), inside: put(this.i), glass: put(this.g), trim: put(this.d), doors: D }; }
}
