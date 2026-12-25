// The little yellow submarine between the shore and the bottom of the sea: what it looks like, and the ways it goes.
import * as T from 'three';
import { clamp, lerp, ease } from '../core.js';
import { coast, angle, PLACES, RING, SEA } from './land.js';
const { sin, cos, PI, hypot } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

// SIZE: how large it is. EYE: where a child looks out, before scaling. LOW: from its middle down to the keel, after scaling
export const SIZE = 1.5, EYE = [0, .62, -.24], LOW = .87;
export function submarine(geo, mat) {
  const root = new T.Group(), hull = new T.Mesh(geo.iSub, mat), prop = new T.Mesh(geo.iProp, mat); prop.position.set(0, .05, -1.42); root.name = 'submarine';
  // the glass over the seat: half an egg from the front edge to the back edge of the opening
  const glass = new T.Mesh(new T.SphereGeometry(1, 32, 14, 0, PI * 2, 0, PI * .5).scale(.64, .62, .80), new T.MeshStandardMaterial({ color: '#d9fbff', transparent: true, opacity: .16, roughness: .04, metalness: .1, depthWrite: false, side: T.DoubleSide })); glass.position.set(0, .47, .28); glass.rotation.x = .30; glass.renderOrder = 3;
  hull.castShadow = hull.receiveShadow = prop.castShadow = true; root.add(hull, prop, glass); root.rotation.order = 'YXZ'; root.scale.setScalar(SIZE);
  const S = { root, hull, glass, on: 0, turn: 0, tilt: 0, v: V(), tick(dt, t) { S.turn += ((S.on > 0 ? 13 : 1.2) - S.turn) * Math.min(1, dt * 2); S.on -= dt; prop.rotation.z += dt * S.turn; }, eye(v, up = 0) { root.updateMatrixWorld(true); return root.localToWorld(v.set(...EYE)).add(S.v.set(0, up, 0)); }, tail(v) { return root.localToWorld(v.set(0, .05, -1.6)); } }; return S;
}

// ---------- the ways. Each: d seconds, at(u, v) where the submarine is, yaw(u) where it points, pitch(u) where the child looks
// In front of a place it comes up where the water is deep enough, beside the railway station
// (the sea of the ice place lies higher than the sea of the island)
const X = -3.5, shore = n => { const i = PLACES.indexOf(n), a = angle(i); let z = 38; for (let k = 0; k < 4; k++) z = Math.sqrt((coast(a + Math.atan2(X, z + RING)) + 7) ** 2 - X * X) - RING; return z; };
export const water = (n, w) => { const z = shore(n); return Math.max(SEA, ...w.waters.filter(q => hypot(X - q.position.x, z - q.position.z) < (q.geometry.parameters?.radius || 0)).map(q => q.position.y)); };
// it comes up; the child watches from behind it, over the water, and sees the whole place
export const comes = (n, w) => { const z = shore(n), UP = water(n, w) + .42; return { d: 3.2, watch: true, from: V(X + 3.4, UP + 5.9, z + 8.5), to: V(X, UP + 2.2, z), at: (u, v) => v.set(X, UP - 3.4 * (1 - ease(0, .72, u)), z), yaw: () => PI, pitch: () => 0 }; };
export const waits = (n, w) => { const z = shore(n), UP = water(n, w) + .42; return { d: 2.4, at: (u, v) => v.set(X, UP, z), yaw: () => PI, pitch: () => -.02 }; };
export const dives = (n, w) => { const z = shore(n), UP = water(n, w) + .42; return { d: 4.6, at: (u, v) => v.set(X, UP - 2.5 * ease(.15, 1.15, u), z - 1.2 * u), yaw: () => PI, pitch: u => lerp(-.02, -.10, u) }; };
export const surfaces = (n, w) => { const z = shore(n), UP = water(n, w) + .42; return { d: 5.2, at: (u, v) => v.set(X, UP - 1.5 * (1 - ease(0, .3, u)), z + 5 * (1 - ease(0, 1, u))), yaw: () => PI, pitch: u => lerp(.10, -.02, ease(.1, .5, u)) }; };
export const opens = way => ({ d: 1.9, out: true, at: (u, v) => way.at(1, v), yaw: () => way.yaw(1), pitch: u => lerp(way.pitch(1), -.24, ease(.1, .9, u)) });
// in the sea: down past the old ship and over the garden to the sand in the middle, and straight up again. PARK: where it waits
export const PARK = [-1.9, -4.3], HEAD = 1.95;
const IN = new T.CatmullRomCurve3([V(-9.5, 11.4, 9.5), V(-8.4, 8.6, 5.0), V(-5.6, 4.6, -1.0), V(-3.0, 1.9, -3.7), V(PARK[0], 0, PARK[1])]), q = V();
export const parked = (H, v) => v.set(PARK[0], H(...PARK) + LOW, PARK[1]);
export const sinks = H => ({ d: 11, at: (u, v) => { IN.getPoint(1 - (1 - u) ** 1.55, v); v.y = Math.max(v.y, H(v.x, v.z) + LOW); return v; }, yaw: u => lerp(2.55, HEAD, ease(.25, .95, u)), pitch: u => lerp(-.40, -.05, ease(.35, .95, u)) });
export const boards = H => ({ d: 2.4, at: (u, v) => parked(H, v), yaw: () => HEAD, pitch: () => -.04 });
export const rises = H => ({ d: 7.5, at: (u, v) => { parked(H, v); v.y = lerp(v.y, 12.6, ease(0, 1.25, u) / ease(0, 1.25, 1)); v.x += 2.5 * u * u; v.z -= u * u; return v; }, yaw: () => HEAD, pitch: u => lerp(-.04, .34, ease(.1, .6, u)) });
