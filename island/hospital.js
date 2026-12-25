// The inside of the hospital: one bright room with a couch, a doctor and a nurse, made when the game goes in and let go when it comes out again (plays.js, hospital()). Walls, light and giving back: room.js.
//   const room = await inside(ctx, w)      room.scene is drawn instead of the town while w.inside is room
//   room.doctor, room.nurse                two new persons who share head and body with somebody of the town
//   room.sit(p, SEATS.kid)                 somebody sits there at once (only while nobody looks). SEATS.doctor: the stool with wheels
//   room.listen(kid) / room.listen(null)   the doctor holds the stethoscope to the chest; hearts fly with every beat
//   room.wipe(point) / room.wipe(null)     the doctor cleans that spot with a soft white pad       room.press(point)   the hand rests there
//   room.roll                              the bandage that lies on the tray, to fly to the knee
//   room.poke()                            the child taps the picture. true: it was good for something
// and for outside:  const g = knee()   the knee that hurts: g.wear(child), g.sore = 1 to 0 (a pink spot, never blood), g.on = true (a bandage with a star), g.at(v) where it is, g.dispose()
import * as T from 'three';
import { clamp, lerp, play } from '../core.js';
import { material, SLABS, BULB } from './kit.js';
import { shell, pot, thing, star } from './room.js';
import { Person } from './people.js';
const { sin, cos, PI } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const WHITE = '#fffdf6', STEEL = '#c3ccd4', DARK = '#3a4552', BLUE = '#4d9fd6', PALE = '#cfe5f2', MINT = '#8fd0c4', RED = '#f0566a', GOLD = '#ffd23f', WOOD = '#d9a566', GREEN = '#8cc545';

export const COUCH = { x: 0, z: -2.95, top: .66 }, SEATS = { kid: { x: 0, y: COUCH.top, z: -2.84, yaw: 0 }, doctor: { x: -.60, y: .52, z: -2.20, yaw: PI / 2 + .50 } }, TRAY = { x: 1.72, y: .86, z: -2.95 };
export const BEAT = .87; // seconds from one beat of the recording to the next

// a strip that lies round the leg: r how far from its middle, a0 to a1 the angle, 0 to the front
const round = (q, r, a, h, y, col, out = 0, soft = 0) => { const n = 16, E = i => { const t = Math.max(0, Math.abs(i / n * 2 - 1) - (1 - soft)) / (soft || 1); return Math.sqrt(1 - t * t * .72); }, P = i => { const t = lerp(-a, a, i / n); return [sin(t) * (r + out), cos(t) * (r + out)]; }; for (let i = 0; i < n; i++) { const [x0, z0] = P(i), [x1, z1] = P(i + 1), e = E(i), f = E(i + 1); q.quad([[x0, y - h / 2 * e, z0], [x1, y - h / 2 * f, z1], [x1, y + h / 2 * f, z1], [x0, y + h / 2 * e, z0]], col); } };
const strip = q => { round(q, .0475, 1.15, .058, 0, '#5fb3e8', 0, .30); round(q, .0475, .52, .048, 0, '#eaf6ff', .0015); q.at(0, 0, .053, 0, e => e.plate(star(.022), .001, 0, GOLD)); };
export function knee() {
  const mat = material({ side: T.DoubleSide }), g = new T.Group(), band = thing(mat, strip), sm = new T.MeshStandardMaterial({ color: '#e8707a', transparent: true, opacity: .6, roughness: .7, depthWrite: false }), spots = new T.Group(); mat.userData.L.always = 1;
  // a pink spot with soft edges: three thin layers over each other. The leg is .044 thick there
  const s0 = .0462;
  for (const [r, k] of [[.30, 0], [.22, .0006], [.14, .0012]]) { const s = new T.SphereGeometry(s0 + k, 14, 10, PI / 2 - r * 1.35, r * 2.7, PI / 2 - r, r * 2); const o = new T.Mesh(s, sm); o.renderOrder = 1; spots.add(o); }
  g.add(spots, band); band.visible = false; g.position.set(-.002, -.030, -.004); let sore = 1;
  return { o: g, get sore() { return sore; }, set sore(u) { sore = u; sm.opacity = .34 * u; spots.visible = u > .02; }, get on() { return band.visible; }, set on(v) { band.visible = v; }, wear(p) { p.b.shinR.add(g); this.sore = 1; }, at(v) { return g.localToWorld(v.set(0, 0, .050)); }, dispose() { g.removeFromParent(); g.traverse(o => o.geometry?.dispose()); mat.dispose(); sm.dispose(); } };
}
const HEART = (s, n = 26) => { const L = []; for (let i = 0; i < n; i++) { const t = i / n * PI * 2; L.push([-(sin(t) ** 3) * s, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 16 * s]); } return L; };

export async function inside(ctx, w) {
  const X = 3.3, Z0 = -4.6, H = 3.35, night = w.n > .5, glass = night ? '#33458a' : '#b9e6f6';
  const R = shell(ctx, w, { X0: -X, X1: X, Z0, Z1: 1.0, H, wall: '#eef6f8', low: '#a9d6dc', floor: '#d3dfe0', floorKind: SLABS, door: BLUE, panes: [[-2.15, 1.7], [2.15, 1.7]], glass, back: '#eaf4f7', lamps: [[-1.5, -2.6, BLUE], [1.5, -2.6, BLUE]] }), { scene, mat, k } = R;
  const [doctor, nurse] = await Promise.all([Person.make('man', { job: 'doctor', face: 'man2', skin: 3, hair: 'dark', cloth: '#9fd3b0' }), Person.make('woman', { job: 'nurse', skin: 0, hair: 'fair', cloth: '#f08fa0' })]);

  // ============ the couch: a soft top with paper on it, a pillow, a step for small feet
  { const { x, z, top } = COUCH; for (const a of [-1, 1]) for (const b of [-1, 1]) k.bar([x + a * .84, 0, z + b * .24], [x + a * .84, top - .12, z + b * .24], .026, STEEL, 8); k.box(1.86, .06, .60, x, top - .20, z, STEEL, { bev: .02 }); k.box(1.96, .14, .70, x, top - .14, z, '#5fb0c4', { bev: .05 }); k.box(1.30, .012, .66, x - .02, top - .004, z, '#fbfdfd', { bev: .004 }); k.box(.42, .10, .54, x + .74, top - .01, z, '#ffffff', { bev: .045 }); k.box(.62, .20, .30, x + .50, 0, z + .60, '#f2b84a', { bev: .03 }); k.box(.56, .012, .24, x + .50, .20, z + .60, '#fff0c8', { bev: 0 }); }
  // the round rug, only a colour in the floor
  k.at(-.1, .006, -1.75, 0, q => [[1.55, '#bfe3e2'], [1.40, '#e6f5f3']].forEach(([r, c], i) => q.disc(r, 0, 0, i * .003, c, 40)), -PI / 2);
  // the stool with wheels
  { const { x, y, z } = SEATS.doctor; k.lathe([[0, 0], [.17, 0], [.19, .03], [.19, .06], [.16, .08], [0, .08]], 20, x, y - .08, z, '#5fb0c4'); k.tube(.024, y - .12, x, .08, z, STEEL, 8); for (let i = 0; i < 5; i++) { const a = i * 1.257; k.bar([x, .10, z], [x + sin(a) * .22, .07, z + cos(a) * .22], .016, STEEL, 6); k.ball(.030, x + sin(a) * .22, .03, z + cos(a) * .22, DARK, 7); } }

  // ============ at the back: cupboards with a basin on the left, the window, a giraffe that shows how tall one is
  { const z = Z0 + .30, y = .90; for (let i = 0; i < 3; i++) { const x = -2.80 + i * .74; k.box(.72, y - .14, .56, x, .10, z, WHITE, { bev: .02 }); for (let j = 0; j < (i === 1 ? 1 : 3); j++) { const h = i === 1 ? .64 : .195, Y = .16 + j * .222; k.box(.62, h, .03, x, Y, z + .285, [MINT, PALE, MINT][i], { bev: .012 }); k.bar([x - .07, Y + h - .06, z + .32], [x + .07, Y + h - .06, z + .32], .010, DARK, 6); } } k.box(2.28, .05, .62, -2.06, y - .04, z, '#e3ecee', { bev: .015 }); k.box(2.2, .10, .5, -2.06, 0, z - .03, '#9fb4bb', { bev: 0 });
    k.at(-2.06, y + .012, z + .02, 0, q => { q.disc(.20, 0, 0, 0, '#9fb8c0', 22); q.disc(.17, 0, 0, .001, '#7f9aa4', 22); }, -PI / 2); k.tube(.020, .22, -2.06, y, z - .18, STEEL, 9); k.bar([-2.06, y + .22, z - .18], [-2.06, y + .19, z + .0], .016, STEEL, 8); k.lathe([[0, 0], [.045, 0], [.045, .12], [.015, .14], [.015, .17], [0, .17]], 12, -1.72, y + .01, z - .08, '#ff9db4'); 
    // glasses with cotton and sticks, a teddy with a bandage on its arm
    for (const [x, c] of [[-2.55, '#ffffff'], [-2.38, '#ffcfd8']]) { k.lathe([[0, 0], [.062, 0], [.062, .15], [.056, .16], [0, .16]], 14, x, y + .01, z - .06, '#d6edf5'); for (let i = 0; i < 6; i++) k.ball(.024, x + sin(i) * .03, y + .175, z - .06 + cos(i) * .03, c, 6); k.lathe([[.050, 0], [.05, .018], [0, .03]], 14, x, y + .195, z - .06, BLUE); }
    k.at(-1.24, y + .01, z + .02, .35, q => { const b = '#c98f52', l = '#efcf9f'; q.ball(.115, 0, .11, 0, b, 12); q.ball(.075, 0, .105, .055, l, 10); q.ball(.092, 0, .28, .01, b, 12); for (const s of [-1, 1]) { q.ball(.034, s * .068, .355, 0, b, 8); q.ball(.040, s * .115, .16, .045, b, 8); q.ball(.046, s * .072, .03, .085, b, 8); q.ball(.010, s * .032, .30, .092, DARK, 6); } q.ball(.036, 0, .258, .084, l, 8); q.ball(.013, 0, .272, .117, DARK, 6); q.at(.115, .16, .045, .6, e => { e.box(.09, .032, .09, 0, -.016, 0, '#ffffff', { bev: .012 }); }); });
    for (const x of [-2.62, -1.88]) { k.box(.70, .74, .32, x, 1.66, Z0 + .17, WHITE, { bev: .02 }); k.box(.58, .62, .02, x, 1.72, Z0 + .335, PALE, { bev: .012 }); k.box(.04, .12, .03, x + .21, 1.78, Z0 + .355, DARK, { bev: .008 }); }
    k.at(-2.62, 2.05, Z0 + .35, 0, q => q.plate(HEART(.15), 0, 0, RED)); }
  k.window(.35, 1.42, Z0, 1.55, 1.18, { bars: [1, 0], curtain: false, glass, t: .1 }); if (night) { k.at(.72, 2.24, Z0 + .03, 0, q => q.disc(.13, 0, 0, 0, '#ffe9a8', 20, { kind: BULB, lamp: 15 })); for (const [x, y] of [[-.15, 2.3], [.1, 1.95], [.2, 2.42], [.9, 1.85]]) k.at(x, y, Z0 + .03, 0, q => q.plate(star(.03), 0, 0, '#fff6d0', { kind: BULB, lamp: 15 })); }
  k.at(2.45, 0, Z0 + .02, 0, q => { const y0 = .98, c = '#ffcf5a', s = '#c98436'; q.box(.62, 1.86, .02, 0, y0, 0, '#ffffff', { bev: .01 }); q.box(.17, 1.30, .02, .02, y0, .014, c, { bev: .01 }); for (let i = 0; i < 7; i++) q.disc(.028 + (i % 3) * .006, .02 + (i % 2 ? .04 : -.035), y0 + .12 + i * .17, .026, s, 8); q.plate([[-.18, y0 + 1.30], [-.16, y0 + 1.22], [.04, y0 + 1.24], [.11, y0 + 1.30], [.11, y0 + 1.46], [.02, y0 + 1.52], [-.08, y0 + 1.46]], .030, 0, c); q.disc(.018, 0, y0 + 1.43, .034, DARK, 8); for (const x of [.0, .07]) { q.bar([x, y0 + 1.50, .03], [x + .01, y0 + 1.60, .03], .009, s, 5); q.ball(.018, x + .01, y0 + 1.61, .03, s, 6); } q.disc(.045, .15, y0 + 1.44, .028, c, 10, { flat: .5 }); for (let i = 0; i < 12; i++) q.box(i % 3 ? .06 : .11, .010, .006, .25 - (i % 3 ? 0 : .025), y0 + .1 + i * .145, .014, DARK, { bev: 0 }); });
  // the side walls: a poster with a heart, shapes to look at, small chairs
  k.at(-X, 0, -2.6, PI / 2, q => { q.box(.92, 1.12, .03, 0, 1.32, .02, WOOD, { bev: .012 }); q.box(.82, 1.02, .012, 0, 1.37, .036, '#fff4e4', { bev: 0 }); q.at(0, 1.88, .046, 0, e => { e.plate(HEART(.28), 0, 0, RED); e.plate(HEART(.10), .004, 0, '#ff9dab'); }); });
  k.at(X, 0, -2.5, -PI / 2, q => { q.box(.82, 1.22, .03, 0, 1.24, .02, STEEL, { bev: .012 }); q.box(.74, 1.14, .012, 0, 1.28, .036, WHITE, { bev: 0 }); [[[0, 2.16, .16]], [[-.17, 1.82, .11], [.17, 1.82, .11]], [[-.22, 1.52, .075], [0, 1.52, .075], [.22, 1.52, .075]]].forEach((L, i) => L.forEach(([x, y, r], j) => q.at(x, y, .046, 0, e => (i + j) % 3 === 0 ? e.plate(star(r), 0, 0, DARK) : (i + j) % 3 === 1 ? e.disc(r * .85, 0, 0, 0, DARK, 18) : e.plate(HEART(r * .9), 0, 0, DARK)))); });
  for (const [z, c] of [[-.75, GOLD], [-1.35, RED], [-.15, GREEN]]) k.at(-X + .34, 0, z, PI / 2, q => { q.box(.42, .05, .40, 0, .34, 0, c, { bev: .02 }); q.box(.42, .34, .05, 0, .42, -.18, c, { bev: .02 }); for (const a of [-1, 1]) for (const b of [-1, 1]) q.box(.04, .34, .04, a * .17, 0, b * .15, STEEL, { bev: .01 }); });
  pot(k, 2.75, 0, Z0 + .55, 1.7, '#ff8fb0'); pot(k, X - .5, 0, -.2, 1.9, GOLD);
  // the lamp on an arm, over the couch
  k.bar([1.30, H, -3.7], [1.30, 2.62, -3.7], .022, STEEL, 8); k.bar([1.30, 2.62, -3.7], [.78, 2.50, -3.30], .020, STEEL, 8); k.at(.78, 2.46, -3.30, 0, q => { q.lathe([[.22, 0], [.20, .06], [.06, .11], [0, .11]], 20, 0, 0, 0, WHITE); q.lathe([[0, .004], [.19, .004]], 20, 0, 0, 0, '#fff3d0', { kind: BULB, lamp: 15 }); }, .35);
  // the small table with the tray
  { const { x, y, z } = TRAY; for (const a of [-1, 1]) for (const b of [-1, 1]) { k.bar([x + a * .24, .06, z + b * .17], [x + a * .24, y - .03, z + b * .17], .013, STEEL, 7); k.ball(.030, x + a * .24, .03, z + b * .17, DARK, 7); } for (const Y of [.34, y - .04]) k.box(.56, .025, .42, x, Y, z, '#dfe8ea', { bev: .01 }); k.box(.48, .02, .34, x, y - .015, z, '#7fc4d8', { bev: .008 }); k.lathe([[0, 0], [.085, 0], [.095, .05], [.085, .05], [.08, .015], [0, .015]], 16, x + .13, y + .005, z - .06, WHITE); for (let i = 0; i < 5; i++) k.ball(.032, x + .13 + sin(i * 1.3) * .04, y + .05, z - .06 + cos(i * 1.3) * .04, '#ffffff', 7); k.lathe([[0, 0], [.036, 0], [.036, .11], [.014, .13], [.014, .155], [0, .155]], 12, x - .16, y + .005, z - .08, BLUE); k.box(.20, .20, .28, x - .05, .366, z, '#ff9db4', { bev: .02 }); }
  R.done();

  // ============ the things that move: the stethoscope, the pad, the bandage
  const tip = thing(mat, q => { q.at(0, 0, 0, 0, e => { e.lathe([[0, -.012], [.030, -.012], [.034, 0], [.034, .012], [.016, .022], [0, .022]], 16, 0, 0, 0, STEEL); }, PI / 2); }), N = 16, hoseG = new T.CylinderGeometry(.0085, .0085, 1.08, 7), hose = new T.InstancedMesh(hoseG, new T.MeshStandardMaterial({ color: '#2c343e', roughness: .5 }), N), pad = thing(mat, q => { for (let i = 0; i < 6; i++) q.ball(.022, sin(i * 1.05) * .018, cos(i * 1.05) * .018, 0, '#ffffff', 7); q.ball(.026, 0, 0, .004, '#ffffff', 8); }), roll = thing(mat, strip);
  hose.frustumCulled = false; hose.castShadow = true; tip.visible = hose.visible = pad.visible = false; roll.position.set(TRAY.x - .02, TRAY.y + .008, TRAY.z + .10); roll.rotation.x = -PI / 2; roll.position.y -= .045; scene.add(tip, hose, pad, roll);

  const P = [doctor, nurse]; for (const p of P) { p.H = () => 0; scene.add(p.root); }
  let clock = 0, heard = null, beat = 0, spot = null, wipes = false, extra = 0; const a = V(), b = V(), c = V(), d = V(), g = V(), m = new T.Matrix4(), q0 = new T.Quaternion(), up = V(0, 1, 0), one = V(1, 1, 1);
  const hold = on => { doctor.grips = on ? { R: V(), loose: .45 } : null; if (on) doctor.grips.R.copy(doctor.b.handR.getWorldPosition(a)); doctor.p.lean = on ? .24 : 0; };
  const reach = (o, u) => { doctor.grips.R.lerp(o, 1 - Math.exp(-u * 7)); };
  // the hose: from where it hangs on the coat to the hand, in a soft bow
  const bow = () => { doctor.b.chest.updateWorldMatrix(true, false); a.set(-.066, .055, .150); doctor.b.chest.localToWorld(a); tip.getWorldPosition(b); c.copy(a).lerp(b, .5); c.y -= .16; const at = (u, o) => o.set(0, 0, 0).addScaledVector(a, (1 - u) ** 2).addScaledVector(c, 2 * u * (1 - u)).addScaledVector(b, u * u); for (let i = 0; i < N; i++) { at(i / N, d); at((i + 1) / N, g); const L = d.distanceTo(g); q0.setFromUnitVectors(up, g.clone().sub(d).normalize()); m.compose(d.add(g).multiplyScalar(.5), q0, one.set(1, L, 1)); hose.setMatrixAt(i, m); } hose.instanceMatrix.needsUpdate = true; };
  const chest = (p, o) => { p.b.chest.updateWorldMatrix(true, false); return p.b.chest.localToWorld(o.set(-.012, .165, .125)); };

  const room = {
    scene, foods: {}, doctor, nurse, door: R.door, fly: R.fly, roll, couch: V(COUCH.x, 1.05, COUCH.z),
    sit(p, s) { const e = .30 * p.scale, x = s.x + sin(s.yaw) * e, z = s.z + cos(s.yaw) * e; p.H = () => 0; p.face = null; p.place(x, z, s.yaw); p.seat = { ...s, x0: x, z0: z }; p.root.updateMatrixWorld(true); p.drapeSeat(p.seat); p.p.sit = p.q.sit = 1; p.fresh = true; },
    listen(p) { heard = p; beat = .1; hold(!!p); tip.visible = hose.visible = !!p; if (p) { doctor.look = p; tip.position.copy(doctor.b.handR.getWorldPosition(a)); } },
    wipe(f) { spot = f; wipes = !!f; hold(!!f); pad.visible = !!f; }, press(f) { spot = f; wipes = false; hold(!!f); },
    poke() { if (heard) { extra = 1; return true; } if (wipes) { ctx.bits.burst('star', 3, spot(V()), { col: ['#ffffff', '#cfeeff'], size: .07, v: .9, s: .4, g: -.3, life: 1.1 }); play('star1', { vol: .25 }); return true; } return false; },
    update(dt, t) {
      clock += dt; R.tick(dt);
      if (heard) { chest(heard, a); reach(c.copy(a).add(d.set(-.02, -.015, .055)), dt); b.copy(doctor.b.fingR.getWorldPosition(b)); const near = clamp(1.6 - b.distanceTo(a) * 8); tip.position.copy(b).lerp(a, near); d.copy(a).sub(heard.b.chest.getWorldPosition(g)).setY(0).normalize(); tip.lookAt(d.add(tip.position)); if ((beat -= dt) < 0 || extra) { if (!extra) beat += BEAT; extra = 0; ctx.bits.burst('heart', 1, a.clone().add(V(.24, .02, .08)), { size: .10, v: .55, s: .12, g: .10, life: 1.7 }); } }
      if (spot) { spot(a); const s = wipes ? .020 : .0, w0 = clock * 5.5; a.x += sin(w0) * s; a.y += cos(w0) * s; reach(c.copy(a).add(d.set(-.02, .015, .035)), dt); if (wipes) { pad.position.copy(doctor.b.fingR.getWorldPosition(b)).lerp(a, clamp(1.7 - b.distanceTo(a) * 7)); } }
      for (const p of P) p.update(dt, t); if (heard) bow();
    },
    dispose() { heard = spot = null; doctor.grips = null; hoseG.dispose(); hose.material.dispose(); R.dispose(P, [tip, hose, pad, roll]); },
  };
  return room;
}
