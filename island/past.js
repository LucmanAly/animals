// Long, long ago as a stop of the island: ../dino.js as it is, with a railway, a station, and the time tunnel through which the train comes and goes.
// It is not on the ring: like the town it has a railway of its own (w.line), and it stands in the middle of it. The big island is not there: it is the same world, but long ago.
// The train comes out of the gate on the left and leaves through the gate on the right. Behind each gate is the tunnel: only drawn while the camera is in it. From outside one sees a round light in the gate.
import * as T from 'three';
import { paint, many, seed, r, rr, clamp, lerp, ease, play } from '../core.js';
import { build as dino } from '../dino.js';
import { TRACK, RING } from './land.js';
import { swirl, light } from './way.js';
const { sin, cos, PI, min, max, abs, hypot, atan2 } = Math, V = (x, y, z) => new T.Vector3(x, y, z);
export const DOOR = .385, DEEP = 1.62; // where the gates stand on the railway, and how far the tunnel goes on behind them (radians)
const off = (x, z) => hypot(x, z + RING) - TRACK, along = (x, z) => atan2(x, z + RING), spot = (a, y = 0, q = TRACK) => V(sin(a) * q, y, cos(a) * q - RING);

// the tunnel behind one gate: a tube along the railway, wide outside, narrow where it meets the gate, with a flat floor
function tube(side) {
  const A = 44, B = 90, a0 = DOOR + 2.6 / TRACK, P = [], Q = [], I = []; for (let j = 0; j <= B; j++) { const u = j / B, a = lerp(a0, DEEP, u), R = lerp(3.62, 6.2, ease(0, .22, u)), Y = lerp(1.35, 2.6, ease(0, .22, u)); for (let i = 0; i <= A; i++) { const b = i / A * PI * 2, h = sin(b) * R, y = max(.04, Y + h), p = spot(side * a, 0, TRACK + cos(b) * R); P.push(p.x, y, p.z); Q.push(i / A, (a - a0) * TRACK, 1 - ease(.12, .72, u)); if (i && j) { const k = j * (A + 1) + i; I.push(k - A - 2, k - 1, k, k - A - 2, k, k - A - 1); } } }
  { const m = P.length / 3, p = spot(side * DEEP, 2.6); P.push(p.x, p.y, p.z); Q.push(.5, 90, 0); for (let i = 1; i <= A; i++) I.push(m, B * (A + 1) + i - 1, B * (A + 1) + i); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('q', new T.Float32BufferAttribute(Q, 3)); g.setIndex(I);
  const o = new T.Mesh(g, swirl('attribute vec3 q;varying vec3 v;varying float h;void main(){v=q;h=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', 'varying vec3 v;varying float h;void main(){vec3 c=look(v.x,v.y,v.z);c*=mix(.62,1.,smoothstep(.0,1.6,h));gl_FragColor=vec4(c,1.);}', {}, { side: T.DoubleSide })); o.visible = false; o.frustumCulled = false; return o;
}
export async function build(ctx, isl) {
  const w = await dino(ctx), { geo, bits } = ctx, { scene, things } = w, mat = paint(), own = w.H, m4 = new T.Matrix4(), c = new T.Color(), gravel = new T.Color('#a98f6c');
  // ---- the ground is flat under the railway, and lower where the tunnel lies on it
  const bed = (x, z, y) => { const d = abs(off(x, z)), a = abs(along(x, z)), k = 1 - ease(2.6, 6.5, d), t = 1 - ease(8, 16, d), deep = ease(DOOR - .01, DOOR + .07, a); return lerp(lerp(y, .02, k * (1 - deep)), min(y, -.35), t * deep); };
  w.H = (x, z) => bed(x, z, own(x, z)); { const p = w.soil.geometry.attributes.position, k = w.soil.geometry.attributes.color; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = abs(off(x, z)); if (d > 17) continue; p.setY(i, bed(x, z, p.getY(i))); if (d < 3) { c.setRGB(k.getX(i), k.getY(i), k.getZ(i)).lerp(gravel, (1 - ease(1.4, 2.4, d)) * .92); k.setXYZ(i, c.r, c.g, c.b); } } p.needsUpdate = k.needsUpdate = true; w.soil.geometry.computeVertexNormals(); }
  // ---- nothing grows on the rails, in the gates or in the tunnel
  for (const o of scene.children) if (o.isInstancedMesh) { let n = 0; for (let j = 0; j < o.count; j++) { o.getMatrixAt(j, m4); const x = m4.elements[12], z = m4.elements[14], a = abs(along(x, z)); if (abs(off(x, z)) < (a > DOOR - .1 ? 9.5 : 4)) continue; if (n !== j) { o.setMatrixAt(n, m4); if (o.instanceColor) { o.getColorAt(j, c); o.setColorAt(n, c); } } n++; } o.count = n; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
  // ---- rails, station, train
  const steel = new T.MeshStandardMaterial({ color: '#c3cad4', metalness: .75, roughness: .32 }), wood = new T.MeshStandardMaterial({ color: '#7d5a3e', roughness: .9 }), span = DEEP * 2, L = []; for (const d of [-.62, .62]) { const o = new T.Mesh(new T.TorusGeometry(TRACK + d, .075, 5, 160, span).rotateX(PI / 2).rotateY(PI / 2 - (PI * 2 - span) / 2 + PI - span), steel); o.position.set(0, .34, -RING); o.receiveShadow = true; scene.add(o); } for (let a = -DEEP; a < DEEP; a += PI * 2 / 400) L.push({ ...spot(a), y: .16, a, s: 1 }); scene.add(many(new T.BoxGeometry(2.1, .16, .36), wood, L, false));
  const line = w.line = new T.Group(); line.position.set(0, 0, -RING); line.add(isl.train.root); scene.add(line); { const s = new T.Mesh(isl.station, mat), t = 13.8 / TRACK; s.position.set(sin(t) * (TRACK + 3), .02, cos(t) * (TRACK + 3)); s.rotation.y = t - PI / 2; s.castShadow = s.receiveShadow = true; line.add(s); }
  // ---- the two gates, a light in each, stones and ferns beside them
  const gates = [-1, 1].map(s => { const o = new T.Group(), g = new T.Mesh(geo.pGate, mat), d = light(3.6, 0); g.castShadow = g.receiveShadow = true; d.position.set(0, 1.35, 1.2); o.add(g, d); o.position.copy(spot(s * DOOR, -.02)); o.rotation.y = s * DOOR - s * PI / 2; scene.add(o); const t = tube(s); scene.add(t); const l = new T.PointLight('#ffd27a', 0, 15, 1.2); l.position.set(0, 3.4, 6); o.add(l); return { o, d, t, l, s }; });
  { seed(77); const R0 = [], R1 = []; for (const g of gates) for (const [x, z, s] of [[-6.6, 4.4, .8], [7.4, 4.8, 1.0], [-9.8, 2.6, 1.2], [10.4, 1.6, 1.3]]) { const p = g.o.localToWorld(V(x, 0, z)); g.o.updateMatrixWorld(true); p.copy(V(x, 0, z)).applyMatrix4(g.o.matrixWorld); (r() > .5 ? R0 : R1).push({ x: p.x, z: p.z, y: w.H(p.x, p.z) - .12, s, a: r() * 6 }); } if (R0.length) scene.add(many(geo.pRock0, mat, R0)); if (R1.length) scene.add(many(geo.pRockf, mat, R1)); }
  for (const g of gates) things.push({ id: 'timeTunnel', far: true, air: true, at: g.o.localToWorld(V(0, 2.4, 3)), r: 4.2, act() { play('star1', { vol: .5 }); play('whistle', { vol: .25 }); bits.burst('star', 22, g.o.localToWorld(V(0, 2.4, 4)), { col: ['#bfe0ff', '#ffe9a8', '#ffffff'], size: .22, v: 2.0, s: 1.8, g: -.6, jit: 1.6 }); } });

  // ---- which of the two one sees: the light in the gate, or the tunnel behind it
  const tick = w.tick, p = V(0, 0, 0), glow = new T.PointLight('#9fb8ff', 0, 26, 1.0); scene.add(glow); const blue = new T.Color('#8fb0ff'), gold = new T.Color('#ffd98a');
  w.tick = (dt, t) => {
    tick(dt, t); p.copy(ctx.cam.position); const a = along(p.x, p.z), near = abs(off(p.x, p.z)) < 3.9 && p.y < 7; let deep = 0; for (const g of gates) { const d = (g.s * a - DOOR) * TRACK, inside = near && d > -15; g.t.visible = inside; const o = inside ? ease(3, 13, -d) : 1; g.d.userData.u.o.value = o; g.d.visible = o > .01; g.d.userData.u.n.value = g.t.material.uniforms.n.value = w.n * .5; g.l.intensity = w.n * 16; if (inside) deep = max(deep, ease(0, 12, d)); }
    isl.train.cars[1].getWorldPosition(glow.position); glow.position.y += 4.2; glow.color.copy(gold).lerp(blue, ease(DOOR + .15, .95, abs(a))); glow.intensity = deep * 34;
  };
  const v = w.view; w.view = { ...v, at: V(v.at.x, 3.1, v.at.z + .6), dist: v.dist + 2.5, tall: v.tall + 1, pitch: .195 }; const edge = w.edge; w.edge = (x, z) => edge(x, z) || off(x, z) > -3.4;
  return w;
}
