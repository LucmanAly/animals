// The hot-air balloon between the island and the top of the mountain: what it looks like, and the ways it flies.
import * as T from 'three';
import { envelope } from '../air.js';
import { clamp, lerp, ease } from '../core.js';
import { H, LAND_AT } from './top.js';
const { sin, cos, PI, atan2, hypot } = Math, V = (x, y, z) => new T.Vector3(x, y, z);

// The basket is as high as a child's shoulder. EYE: how high the child looks out
export const EYE = 1.42;
export function balloon() {
  const root = new T.Group(), put = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; root.add(o); return o; };
  const cloth = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: T.DoubleSide }), wicker = new T.MeshStandardMaterial({ color: '#b7702f', roughness: .85, side: T.DoubleSide }), light = new T.MeshStandardMaterial({ color: '#dc9c50', roughness: .8 }), leather = new T.MeshStandardMaterial({ color: '#7c3f22', roughness: .6 }), metal = new T.MeshStandardMaterial({ color: '#c9ced6', metalness: .7, roughness: .3 });
  put(envelope(96, 36), cloth, 0, 6.85, 0).scale.setScalar(1.75);
  put(new T.LatheGeometry([[0, .0], [.86, .0], [.90, .06], [1.05, 1.0], [.97, 1.0], [.83, .09], [0, .09]].map(([x, y]) => new T.Vector2(x, y)), 28), wicker);
  for (let i = 0; i < 6; i++) put(new T.TorusGeometry(.905 + i * .0265, .034, 6, 30).rotateX(PI / 2), light, 0, .09 + i * .165, 0); put(new T.TorusGeometry(1.01, .075, 8, 32).rotateX(PI / 2), leather, 0, 1.01, 0);
  const rope = (a, b, q, m) => { const d = b.clone().sub(a), o = put(new T.CylinderGeometry(q, q, d.length(), 6), m, ...a.clone().add(b).multiplyScalar(.5).toArray()); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
  for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, s = sin(a), c = cos(a); rope(V(s * 1.0, 1.02, c * 1.0), V(s * .74, 3.02, c * .74), .022, light); rope(V(s * .98, 1.02, c * .98), V(s * .36, 2.12, c * .36), .026, metal); }
  put(new T.TorusGeometry(.36, .035, 6, 24).rotateX(PI / 2), metal, 0, 2.12, 0); put(new T.CylinderGeometry(.13, .10, .3, 12), metal, 0, 2.2, 0); for (const [x, z] of [[.36, 0], [-.36, 0]]) rope(V(x, 2.12, z), V(0, 2.12, z), .02, metal);
  const fire = new T.MeshBasicMaterial({ color: '#ffb02e', transparent: true, opacity: .85, depthWrite: false }), core = new T.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: .9, depthWrite: false }), f1 = put(new T.ConeGeometry(.17, 1, 14).translate(0, .5, 0), fire, 0, 2.34, 0), f2 = put(new T.ConeGeometry(.08, .6, 10).translate(0, .3, 0), core, 0, 2.34, 0); for (const f of [f1, f2]) f.castShadow = f.receiveShadow = false;
  let heat = 0; const B = { root, on: 0, tick(dt, t, n) { heat += ((B.on > 0 ? 1 : 0) - heat) * (1 - Math.exp(-dt * 12)); B.on -= dt; const k = heat * (1 + .12 * sin(t * 31) + .08 * sin(t * 47)); f1.visible = f2.visible = heat > .03; f1.scale.set(1, k * 1.05, 1); f2.scale.set(1, k, 1); cloth.emissive.setRGB(.30 * n + .10 * heat, .09 * n + .04 * heat, .016 * n); root.rotation.set(.012 * sin(t * .9), root.rotation.y, .016 * sin(t * .7 + 1)); } }; return B;
}

// ---------- the ways. Each: d seconds, at(u, v) where the basket is, yaw(u), pitch(u) where the child looks, lean(u) how far it leans over the edge
// Where the balloon comes down in a place: beside the railway, on free ground
const FREE = { farm: [3.6, 13], desert: [3.6, 13], savanna: [3.6, 13], jungle: [-2, 13], beach: [3.6, 13], ice: [3.6, 13], town: [-6, 21.2] }, seaward = PI;
export const comes = (n, w) => { const [x, z] = FREE[n], y = w.H(x, z) + .1; return { d: 3.6, watch: true, at: (u, v) => v.set(x + 1.2 * (1 - u), y + 21 * (1 - ease(0, 1, u) * .5 - u * .5), z) }; };
export const waits = (n, w) => { const [x, z] = FREE[n], y = w.H(x, z) + .1; return { d: 2.5, at: (u, v) => v.set(x, y, z), yaw: () => seaward, pitch: () => -.04, lean: () => 0 }; };
export const rises = (n, w) => { const [x, z] = FREE[n], y = w.H(x, z) + .1; return { d: 9.5, at: (u, v) => v.set(x, y + 27 * u ** 1.7, z + 2.5 * u), yaw: () => seaward, pitch: u => lerp(-.04, -.58, ease(.12, .6, u)), lean: u => ease(.08, .5, u) }; };
export const lands = (n, w) => { const [x, z] = FREE[n], y = w.H(x, z) + .1; return { d: 7, at: (u, v) => v.set(x, y + 23 * (1 - u) ** 1.7, z + 2.5 * (1 - u)), yaw: () => seaward, pitch: u => lerp(-.60, -.06, ease(.35, .95, u)), lean: u => 1 - ease(.5, .95, u) }; };
// on the mountain: up over the edge to the meadow, and away again over the island
const [lx, lz] = LAND_AT, ly = H(lx, lz) + .06, IN = new T.CatmullRomCurve3([V(27, -2, 31), V(21.5, 5.5, 18), V(15, 6, 10.5), V(11.2, 2.4, 6.8), V(lx, ly, lz)]), OUT = new T.CatmullRomCurve3([V(lx, ly, lz), V(lx + .8, 4, lz + 1), V(15, 7, 13), V(20, 4, 25), V(23, -7, 38)]), home = V(-3, 1.2, -3);
export const stands = v => v.set(lx, ly, lz);
const to = (v, p) => atan2(p.x - v.x, p.z - v.z), q = V(), face = atan2(home.x - lx, home.z - lz);
export const arrives = () => ({ d: 9, at: (u, v) => IN.getPoint(1 - (1 - u) ** 1.7, v), yaw: () => to(IN.getPoint(0, q), home) + 0, pitch: u => lerp(.02, -.10, ease(.3, .6, u)) * (1 - ease(.7, 1, u)) - .05 * ease(.7, 1, u), lean: () => .35, look: home });
export const boards = () => ({ d: 2.6, at: (u, v) => stands(v), yaw: () => face, pitch: () => -.06, lean: () => .2 });
export const leaves = () => ({ d: 11, at: (u, v) => OUT.getPoint(ease(0, 1, u) * .45 + u * u * .55, v), yaw: u => face + lerp(0, .35 - face, ease(.12, .5, u)), pitch: u => lerp(-.06, -.42, ease(.2, .55, u)), lean: u => lerp(.2, 1, ease(.15, .4, u)) });
