// The inside of the fire station: the high hall with the truck, a wall with helmets and coats, the brass pole, the red bell. Made when the game goes in and let go when it comes out again (plays.js, fire()). Walls, light and giving back: room.js.
//   const crew = await firefighters()      [lead, chief]: two new persons who share head and body with somebody of the town. The game owns them: they are in the hall, in the truck and at the bin. crew.forEach(p => p.dispose())
//   const room = await inside(ctx, w, crew)      room.scene is drawn instead of the town while w.inside is room
//   room.hats                              two helmets on their hooks: one for the child, one for the grown-up. They fly to the head, then p.crown('helmet') puts them on
//   room.ring(on)                          the bell swings        room.poke()   the child taps the picture. true: it was good for something
// and for outside:  const b = blaze(ctx, w)     a small fire in the bin at BIN, smoke, and the hose
//   b.fire = 1 to 0    b.hold(kid, lead, truck)  the hose lies from the truck to their hands     b.water = true   it sprays     b.more()  a tap: more water for a moment     b.dispose()
import * as T from 'three';
import { clamp, lerp } from '../core.js';
import { SLABS, material } from './kit.js';
import { shell, thing, star } from './room.js';
import { Person, HATS } from './people.js';
import { Car } from './cars.js';
import { BIN } from './street.js';
const { sin, cos, PI, max, min, random } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const WHITE = '#fffdf6', STEEL = '#c3ccd4', DARK = '#3a4552', RED = '#d8322f', GOLD = '#ffd23f', BRASS = '#d9a93a', TAN = '#d9b97c', CANVAS = '#e8c65a', WOOD = '#c98f52';

export const TRUCK = { x: -1.95, z: -3.95 }, GEAR = { x: 1.55, z: -7.2, y: 1.42, hats: [-.42, .48] }, BELL = { x: 1.55, y: 3.02, z: -7.0 };
export const SPOT = { kid: [12.25, 13.75], lead: [12.93, 14.08], guide: [13.7, 13.2] }; // on the platform: where they stand to put out the fire
export const firefighters = () => Promise.all([Person.make('woman', { job: 'firefighter', face: 'woman2', skin: 4 }), Person.make('man', { job: 'firefighter', face: 'man2', skin: 2, hair: 'black' })]);

export async function inside(ctx, w, crew) {
  const X0 = -3.9, X1 = 3.7, Z0 = -7.5, H = 4.0, night = w.n > .5, glass = night ? '#33458a' : '#b9e6f6';
  const R = shell(ctx, w, { X0, X1, Z0, Z1: 1.0, H, wall: '#f3e3cf', low: '#c65a45', floor: '#b9bec3', floorKind: SLABS, door: RED, panes: [[-2.45, 1.5], [2.45, 1.5]], glass, back: '#efe2d0', lamps: [[1.5, -2.4, RED], [2.5, -5.2, RED]] }), { scene, mat, k } = R;

  // ============ the place of the truck: yellow lines on the floor
  for (const s of [-1, 1]) k.box(.09, .006, 7.0, TRUCK.x + s * 1.45, 0, -3.9, GOLD, { bev: 0 }); k.box(2.9, .006, .09, TRUCK.x, 0, -.45, GOLD, { bev: 0 });
  const v = Car.make('firetruck'); v.root.position.set(TRUCK.x, 0, TRUCK.z); v.set = true; v.parked = true; v.update(0, 0, 0); scene.add(v.root);

  // ============ the wall for the things to wear: a wooden board with hooks, helmets above, coats below, boots in a row
  { const { x, z, y } = GEAR, b = Z0; k.box(2.7, 1.72, .06, x, .52, b + .04, WOOD, { bev: .015 }); k.box(2.8, .07, .34, x, 2.24, b + .18, WOOD, { bev: .015 }); k.box(2.8, .09, .44, x, .26, b + .24, WOOD, { bev: .02 }); for (const s of [-1.3, 1.3]) k.box(.08, .26, .40, x + s, 0, b + .24, WOOD, { bev: .015 });
    for (const q of [-1.10, ...GEAR.hats, 1.24]) { k.bar([x + q, y + .16, b + .07], [x + q, y + .10, z], .016, BRASS, 7); k.ball(.026, x + q, y + .11, z, BRASS, 8); }
    // coats on their hooks: broad above, a yellow and a silver band
    for (const q of [-1.10, 1.24]) k.at(x + q, .60, b + .17, 0, c => { c.box(.46, .74, .14, 0, 0, 0, '#3b4350', { bev: .06 }); for (const s of [-1, 1]) c.at(s * .235, .10, 0, 0, a => a.box(.12, .62, .11, 0, 0, 0, '#3b4350', { bev: .05 }), 0, s * .12); for (const h of [.12, .44]) { c.box(.468, .05, .148, 0, h, 0, GOLD, { bev: .02 }); c.box(.470, .022, .150, 0, h + .014, 0, '#eef2f5', { bev: .01 }); } c.box(.03, .66, .012, 0, .04, .070, '#1f252d', { bev: 0 }); c.box(.22, .06, .10, 0, .72, 0, '#2b323c', { bev: .025 }); });
    // small boots and large boots
    for (const [q, s] of [[-1.02, 1], [-.42, .72], [.48, 1], [1.10, .85]]) for (const e of [-1, 1]) k.at(x + q + e * .10 * s, .35, b + .27, .05 * e, c => { c.lathe([[.052 * s, .04 * s], [.058 * s, .26 * s], [.066 * s, .27 * s], [.066 * s, .30 * s], [.050 * s, .30 * s]], 12, 0, 0, -.03 * s, '#e2b23a'); c.box(.115 * s, .09 * s, .23 * s, 0, 0, .025 * s, '#e2b23a', { bev: .035 * s }); c.box(.125 * s, .025 * s, .24 * s, 0, -.004, .025 * s, '#2b323c', { bev: .01 }); });
    // on the shelf: rolled hoses
    for (const [q, c] of [[-1.05, CANVAS], [-.62, '#e2dccb'], [1.02, CANVAS]]) k.at(x + q, 2.31, b + .20, .2, e => { for (const r of [.18, .135, .09]) e.lathe([[r - .034, 0], [r, .012], [r, .075], [r - .034, .087]], 22, 0, 0, 0, r === .135 ? '#cda93f' : c); e.ball(.032, 0, .05, 0, BRASS, 8); }); }
  // the light coming in at the back, high up
  for (const x of [-2.6, -1.1]) k.window(x, 2.55, Z0, 1.1, .8, { bars: [1, 0], curtain: false, glass, t: .08 });
  // the right wall: a board that says what to do, in pictures: see smoke, tell a grown-up
  k.at(X1, 0, -3.2, -PI / 2, q => { q.box(1.76, .98, .03, 0, 1.36, .02, WOOD, { bev: .012 }); q.box(1.66, .88, .012, 0, 1.41, .036, '#fff8e8', { bev: 0 });
    q.at(-.52, 1.52, .046, 0, e => { e.plate([[-.13, 0], [.13, 0], [.16, .30], [-.16, .30]], 0, 0, '#3f8f5f'); e.box(.36, .04, .004, 0, .29, 0, '#357a51', { bev: 0 }); for (const [x, y, r] of [[-.04, .40, .06], [.05, .48, .075], [-.02, .58, .06]]) e.disc(r, x, y, .001, '#9aa3ab', 16); });
    q.plate([[-.18, 1.82], [-.18, 1.76], [0, 1.76], [0, 1.68], [.13, 1.79], [0, 1.90], [0, 1.82]], .046, 0, RED);
    q.at(.36, 1.46, .046, 0, e => { e.disc(.075, 0, .28, 0, '#c98a5c', 16); e.plate([[-.075, 0], [.075, 0], [.055, .20], [-.055, .20]], 0, 0, RED); e.disc(.095, .30, .52, 0, '#8a5a3a', 18); e.plate([[.19, 0], [.41, 0], [.38, .42], [.22, .42]], 0, 0, '#2f78ad'); e.bar([.05, .16, .004], [.20, .24, .004], .022, '#c98a5c', 5); }); });
  // a long bench with a small ladder over it, further to the front
  k.box(.40, .06, 1.7, X1 - .30, .40, -.95, WOOD, { bev: .02 }); for (const z of [-1.6, -.3]) k.box(.30, .40, .07, X1 - .30, 0, z, DARK, { bev: .02 });
  k.at(X1 - .06, 0, -.95, -PI / 2, q => { for (const y of [1.45, 1.75]) q.box(1.7, .06, .05, 0, y, .03, '#e8c06a', { bev: .015 }); for (let i = 0; i < 7; i++) q.bar([-.72 + i * .24, 1.47, .05], [-.72 + i * .24, 1.78, .05], .017, '#c99a45', 6); });
  // the pole from the room above, with a soft round mat under it
  { const x = -.26, z = -6.8; k.tube(.042, H, x, 0, z, BRASS, 14); k.lathe([[0, .06], [.40, .06], [.46, .04], [.46, 0]].reverse(), 28, x, 0, z, '#4d9fd6'); k.lathe([[.40, .02], [.46, 0], [.60, 0], [.60, .06], [.42, .06]], 28, x, H - .06, z, WHITE); k.lathe([[0, 0], [.40, 0]], 24, x, H - .012, z, '#4b3a30'); k.lathe([[.060, 0], [.060, .05], [.042, .06]], 14, x, .06, z, STEEL); }
  R.done();

  // ============ the things that move
  const hats = GEAR.hats.map((q, i) => { const g = HATS.helmet(), s = i ? .735 : .68; g.scale.setScalar(s); g.traverse(m => { m.castShadow = true; }); g.position.set(GEAR.x + q, GEAR.y - .40 * s, GEAR.z + .02); g.rotation.x = .10; scene.add(g); return g; });
  const bell = thing(mat, q => { q.lathe([[.040, .02], [.150, 0], [.158, .02], [.120, .08], [.105, .20], [.070, .26], [0, .275]], 22, 0, -.30, 0, BRASS); q.ball(.030, 0, -.31, 0, DARK, 9); q.tube(.014, .05, 0, -.03, 0, DARK, 7); }), arm = thing(mat, q => { q.box(.20, .26, .03, 0, -.10, 0, RED, { bev: .012 }); q.bar([0, .06, .01], [0, .06, .24], .017, DARK, 7); }); bell.position.set(BELL.x, BELL.y + .05, BELL.z - .05); arm.position.set(BELL.x, BELL.y, Z0 + .015); bell.position.z = Z0 + .24; scene.add(bell, arm);

  // under these lamps the bright red of a helmet turns pink: a deeper red as long as they are in here
  const deep = [], shade = h => h.traverse(m => { if (m.material && !deep.some(q => q[0] === m.material)) { deep.push([m.material, m.material.color.clone()]); m.material.color.multiplyScalar(.62); } }); for (const h of [...hats, ...crew.map(p => p.hat)]) shade(h);
  for (const p of crew) { p.H = () => 0; p.face = p.look = null; scene.add(p.root); }
  let clock = 0, rings = 0, swing = 0;
  const room = {
    scene, foods: {}, door: R.door, fly: R.fly, truck: v, hats, bell, board: V(GEAR.x, 1.2, GEAR.z), cab: V(TRUCK.x + .6, 1.6, TRUCK.z + 1.8), shade, ring(on) { rings = on ? 1 : 0; },
    poke() { if (rings) { swing = 1.3; ctx.bits.burst('star', 3, V(BELL.x, BELL.y - .2, Z0 + .35), { col: ['#ffd23f', '#ffffff'], size: .09, v: .9, s: .7, g: -.5, life: 1.2 }); return true; } return false; },
    update(dt, t) { clock += dt; R.tick(dt); swing = lerp(swing, rings, 1 - Math.exp(-dt * (rings ? 6 : 2.2))); bell.rotation.z = sin(clock * 13) * .42 * swing; v.night = 0; v.update(dt, t, 0); for (const p of crew) if (!p.ride) p.update(dt, t); },
    dispose() { for (const [m, c] of deep) m.color.copy(c); for (const p of crew) if (p.root.parent === scene) p.root.removeFromParent(); /* they belong to the game */ v.root.removeFromParent(); /* its shapes are those of the truck outside */ v.dispose(); R.dispose([], [...hats, bell, arm]); },
  };
  return room;
}

// ============ outside: the small fire, its smoke, and the hose
const FLAME = { vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 q;uniform float t,k;
float h(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.5);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
void main(){float y=q.y/max(k,.05),x=(q.x-.5)*2.;float w=n(vec2(x*1.9+3.,y*1.7-t*2.3))*.62+n(vec2(x*4.4+7.,y*3.6-t*4.1))*.38;x+=(w-.5)*(.25+1.1*y);
float tongue=.80*pow(max(0.,1.-y),.62)*(.55+.45*smoothstep(-.05,.25,y))+.16*sin(x*7.+t*1.7)*(1.-y)*y;float a=tongue-abs(x)*(.98+.35*y)+(w-.55)*.9*y;
float e=smoothstep(.02,.12,a)*smoothstep(1.25,.95,y);if(e<.01)discard;vec3 c=mix(vec3(.86,.12,.02),vec3(1.,.36,.04),smoothstep(.03,.22,a));c=mix(c,vec3(1.,.74,.16),smoothstep(.20,.50,a));c=mix(c,vec3(1.,.95,.62),smoothstep(.48,.80,a));gl_FragColor=vec4(c,e*min(1.,k*6.));
#include <colorspace_fragment>
}` };
// smoke: soft clouds that climb and get wider, in one picture that always looks at the camera. w: 0 grey smoke, 1 white steam. light: how bright the day is
const SMOKE = { vertexShader: FLAME.vertexShader, fragmentShader: FLAME.fragmentShader.split('void main')[0].replace('uniform float t,k;', 'uniform float t,k,w,light;') + `void main(){float y=q.y,x=(q.x-.5)*2.;x+=.16*sin(y*5.-t*1.1)*y;float a=n(vec2(x*2.2,y*3.2-t*.95))*.55+n(vec2(x*4.7+9.,y*6.4-t*1.5))*.30+n(vec2(x*9.+4.,y*12.-t*2.1))*.15;
float d=1.-abs(x)/(.22+.62*y);float e=smoothstep(.0,.55,d*1.15+a*.9-.62)*smoothstep(0.,.10,y)*smoothstep(1.,.45,y)*k;if(e<.01)discard;vec3 c=mix(vec3(.10,.11,.12),vec3(.80,.84,.87),w)*(.72+.6*a)*light;gl_FragColor=vec4(c,e*mix(.86,.72,w));
#include <colorspace_fragment>
}` };
export function blaze(ctx, w) {
  const g = new T.Group(), mat = material(), top = V(BIN[0], .82, BIN[1]), S = w.scene, all = []; mat.userData.L.always = 1; S.add(g);
  const u = { t: { value: 0 }, k: { value: 1 } }, us = { t: u.t, k: { value: 1 }, w: { value: 0 }, light: { value: 1 } }, sm = new T.ShaderMaterial({ ...SMOKE, uniforms: us, transparent: true, depthWrite: false, side: T.DoubleSide }), sg = new T.PlaneGeometry(1.5, 2.7).translate(0, 1.35, 0), smoke = new T.Mesh(sg, sm), fm = new T.ShaderMaterial({ ...FLAME, uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide }), fg = new T.PlaneGeometry(.80, .92).translate(0, .46, 0), flame = new T.Mesh(fg, fm); flame.position.copy(top).setY(.70); flame.renderOrder = 3; smoke.renderOrder = 2; g.add(flame, smoke); all.push(fg, fm, sg, sm);
  // black at the rim, and paper that peeps out
  const soot = thing(mat, k => { for (let i = 0; i < 5; i++) k.at(sin(i * 1.3) * .10, .02, cos(i * 1.3) * .10, i, q => q.box(.16, .012, .12, 0, 0, 0, i % 2 ? '#5b5148' : '#8d8377', { bev: 0 }), .5); }); soot.position.copy(top).setY(.76); g.add(soot);
  // the water: drops that fly along the bow from the nozzle to the bin
  const N = 150, dg = new T.SphereGeometry(1, 6, 5), dm = new T.MeshStandardMaterial({ color: '#d6f0ff', roughness: .12, transparent: true, opacity: .82, emissive: '#9fd8f5', emissiveIntensity: .25, depthWrite: false }), drops = new T.InstancedMesh(dg, dm, N), D = Array.from({ length: N }, (_, i) => ({ u: i / N, a: random() * 6.28, r: Math.sqrt(random()), s: .7 + random() * .6 })); drops.frustumCulled = false; drops.visible = false; drops.renderOrder = 4; g.add(drops); all.push(dg, dm);
  const nozzle = thing(mat, k => { k.at(0, 0, 0, 0, q => { q.lathe([[0, -.20], [.034, -.20], [.034, -.06], [.046, -.05], [.046, .02], [.030, .05], [.022, .20], [.030, .22], [.030, .25], [.018, .25]], 14, 0, 0, 0, BRASS); q.lathe([[.036, -.17], [.040, -.17], [.040, -.09], [.036, -.09]], 14, 0, 0, 0, RED); }, PI / 2); }); nozzle.visible = false; g.add(nozzle);
  let hose = null, who = null, wet = 0, plus = 0, clock = 0, splash = 0, steam = 0; const from = V(), to = V(), mid = V(), a = V(), b = V(), m = new T.Matrix4(), q0 = new T.Quaternion(), sc = V(), up = V(0, 1, 0), aimAt = V();
  const bow = (t, o) => o.copy(from).multiplyScalar((1 - t) ** 2).addScaledVector(mid, 2 * t * (1 - t)).addScaledVector(to, t * t);
  const B = {
    fire: 1, water: false, top, more() { plus = 1; },
    // where the nozzle is: before the chest of the child, turned to the bin. The helper holds the hose behind the child
    hold(kid, lead, truck) {
      who = [kid, lead]; const y = Math.atan2(top.x - kid.x, top.z - kid.z), s = kid.scale, X = sin(y), Z = cos(y), h = (kid.J.armL.y - .16) * s + kid.H(kid.x, kid.z); from.set(kid.x + X * .56 * s, h + .10, kid.z + Z * .56 * s); kid.face = lead.face = y; nozzle.position.set(kid.x + X * .36 * s, h, kid.z + Z * .36 * s); aimAt.set(from.x, from.y, from.z); nozzle.lookAt(aimAt); nozzle.visible = true;
      // the hands: the child's on the nozzle, one of the helper's further back
      kid.grips = { L: V(nozzle.position.x + X * .08, h + .035, nozzle.position.z + Z * .08), R: V(nozzle.position.x - X * .13, h - .045, nozzle.position.z - Z * .13) }; const back = V(kid.x - X * .34 + Z * .30, h - .02, kid.z - Z * .34 - X * .30); lead.grips = { [lead.holds || 'R']: back.clone().setY(back.y + .05), loose: .3 };
      const [px, pz] = truck, L = [V(nozzle.position.x - X * .17, h - .035, nozzle.position.z - Z * .17), V(kid.x - X * .02 + Z * .25, h - .05, kid.z - Z * .02 - X * .25), back, V(back.x - X * .45 + Z * .1, .34, back.z - Z * .45 - X * .1), V(back.x - X * .95, .12, back.z - Z * .95)], E = V(px, .95, pz), n = V(px, 0, pz + .75), last = L[L.length - 1]; for (const t of [.35, .7]) L.push(V(lerp(last.x, n.x, t) + sin(t * 5) * .25, .11, lerp(last.z, n.z, t) + cos(t * 7) * .16)); L.push(V(n.x, .12, n.z), V(px, .62, pz + .30), E);
      hose?.geometry.dispose(); const geo = new T.TubeGeometry(new T.CatmullRomCurve3(L, false, 'centripetal'), 120, .036, 9), hm = hose?.material || new T.MeshStandardMaterial({ color: CANVAS, roughness: .8 }); if (hose) hose.geometry = geo; else { hose = new T.Mesh(geo, hm); hose.castShadow = hose.receiveShadow = true; g.add(hose); }
    },
    update(dt) {
      clock += dt; plus = max(0, plus - dt * 1.6); wet = clamp(wet + (B.water ? dt / .5 : -dt / .35)); const f = B.fire; u.t.value = clock; u.k.value = clamp(f) * (.94 + .06 * sin(clock * 9)); flame.visible = f > .02; flame.rotation.y = Math.atan2(ctx.cam.position.x - top.x, ctx.cam.position.z - top.z); soot.visible = true;
      us.w.value = clamp(us.w.value + (B.water || f <= .02 ? dt / 1.2 : -dt / 1.2)); steam = f > .02 ? 2.6 : max(0, steam - dt); us.k.value = clamp(steam / 1.6); us.light.value = lerp(1, .42, w.n); smoke.visible = steam > 0; smoke.rotation.y = flame.rotation.y; smoke.position.set(top.x, .72 + .28 * f, top.z);
      drops.visible = wet > .02; if (!drops.visible) return; to.copy(top).setY(top.y - .02); mid.copy(from).lerp(to, .5); mid.y += .62; const len = from.distanceTo(to) * 1.08, wide = .05 + .05 * plus;
      for (let i = 0; i < N; i++) { const d = D[i]; d.u += dt * 5.2 / len; if (d.u > 1) { d.u -= 1; d.on = B.water; d.a = random() * 6.28; } const t = d.u, on = (d.on ?? t < wet) && (B.water || wet > 0) && t <= (B.water ? wet : 1); bow(t, a); bow(min(1, t + .03), b); b.sub(a).normalize(); q0.setFromUnitVectors(up, b); const r = d.r * lerp(.010, wide + .05, t); a.x += cos(d.a) * r; a.y += sin(d.a) * r; a.z += sin(d.a * 1.7) * r; const s = on ? d.s * lerp(.018, .026 + .012 * plus, t) : .00001; m.compose(a, q0, sc.set(s, s * lerp(5, 2.4, t), s)); drops.setMatrixAt(i, m); } drops.instanceMatrix.needsUpdate = true;
      if (wet > .9 && (splash -= dt) < 0) { splash = .07; ctx.bits.burst('drop', 2, to, { col: ['#e8f7ff', '#bfe6fa'], size: .07 + .05 * plus, v: 1.7, s: .9, g: -7, life: .7, jit: .2 }); }
    },
    dispose() { for (const p of who || []) p.grips = null; g.removeFromParent(); const take = new Set(all); g.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry) take.add(o.geometry); if (o.material) take.add(o.material); }); take.add(mat); for (const q of take) q.dispose(); },
  };
  return B;
}
