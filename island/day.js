// The running day of the town: morning, midday, evening, night, and again. Everybody has a small round to do in each part of the day, see the end of this file.
//   w.day.part      0 morning, 1 midday, 2 evening, 3 night. It goes on by itself; w.day.next() goes to the next part at once (the button with the sun and the moon)
// If the child hurries the day, nobody jumps: everybody finishes what they are doing and then catches up. Every round begins by looking where one is.
// The people walk with paths.js and are made by people.js, the vehicles drive with cars.js. Nothing here waits for the clock of the computer, only for update(): use sec() and until().
import * as T from 'three';
import { play, say, ambience, wait, clamp, lerp, ease, turn } from '../core.js';
import { Person, forgetPeople } from './people.js';
import { Car, Traffic, forgetCars, PAINTS } from './cars.js';
import { Paths } from './paths.js';
import { Kit } from './kit.js';
import { loopLength as LEN, lane, PLOTS, BUS } from './town.js';
const { sin, cos, PI, min, max, abs, hypot, atan2, random } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

export const PARTS = ['morning', 'midday', 'evening', 'night'];
const LAST = [130, 125, 130, 75], HOUR = [7.5, 12, 16.5, 20, 31.5], LIGHT = [0, 0, .16, 1]; // seconds each part lasts, the hour it begins on the clock of the school, how dark it is

// who lives and works here. Heads and bodies are shared, so that the pictures of 23 parts are enough for everybody
const CAST = {
  mum: ['woman', { skin: 3, hair: 'black', cloth: '#f0806c' }], dad: ['man', { face: 'man2', skin: 4, hair: 'black', cloth: '#e0a03c' }], son: ['boy', { skin: 3, hair: 'black', cloth: '#f2b431' }], baby: ['baby', { skin: 3, hair: 'black' }],
  grandma: ['grandmother', { skin: 1 }], grandpa: ['grandfather', { skin: 1 }], girl: ['girl', { skin: 0, hair: 'red', cloth: '#5a86c8' }], boy: ['boy', { skin: 1, hair: 'fair', cloth: '#58b0a0' }],
  shopkeeper: ['man', { job: 'shopkeeper', skin: 2, hair: 'dark' }], nurse: ['man', { job: 'nurse', face: 'man2', skin: 5, hair: 'black' }], doctor: ['woman', { job: 'doctor', face: 'scarf', skin: 2 }], teacher: ['woman', { job: 'teacher', face: 'woman2', skin: 4 }], firefighter: ['woman', { job: 'firefighter', skin: 1 }],
};
const DRIVERS = { bus: ['woman', { job: 'driver', skin: 2, hair: 'dark' }], schoolbus: ['man', { job: 'driver', skin: 4, hair: 'black' }], red: ['woman', { face: 'scarf', skin: 3, hair: '#d9839c', cloth: '#8fb7e0' }], blue: ['man', { skin: 0, hair: 'fair', cloth: '#6fae6a' }], green: ['woman', { face: 'woman2', skin: 5, cloth: '#f2c14a' }], van: ['woman', { skin: 4, hair: 'dark', cloth: '#3f9f62' }], trip: ['woman', { job: 'driver', skin: 1, hair: 'fair' }] };
const SILL = { home1: 0, home2: 0, shop: 0, school: .65, hospital: 1.05, fire: 0 }; // where the wall of the door stands, in the measures of the house

export async function live(ctx, w, mat, solids) {
  const { scene } = w, day = w.day = { part: 0, n: 0, t: 0, changed() {} }, ajar = w.ajar = {}, lit = w.lit; let clock = 0, over = false, level = null, wrote = null, fast = 0, hour = HOUR[0], waits = [];
  // ---- time
  const sec = s => { const e = clock + s; return until(() => clock >= e); }, until = ok => new Promise(f => { ok() ? f() : waits.push([ok, f]); });
  const at = (n, X, Z) => { const p = PLOTS[n], c = cos(p.a), s = sin(p.a); return [p.x + X * c + Z * s, p.z - X * s + Z * c]; }, out = n => w.houses[n].userData.out;
  // ---- the ground, and everybody
  const lanes = Object.keys(PLOTS).map(n => { const [ox, oz] = out(n); return [...at(n, ox, SILL[n] - .2), ...at(n, ox, oz - .35), .62]; }), P = new Paths(w, solids, lanes), floor = (x, z) => P.floor(x, z), who = {}, folk = [];
  const drivers = {}; await Promise.all([...Object.entries(CAST).map(async ([n, [k, o]]) => { who[n] = await Person.make(k, o); }), ...Object.entries(DRIVERS).map(async ([n, [k, o]]) => { drivers[n] = await Person.make(k, o); })]);
  for (const n in who) { const p = who[n]; p.name = n; p.H = floor; p.m = P.walker(p); p.root.visible = false; scene.add(p.root); folk.push(p); }
  for (const p of folk) p.at = { mum: 'home1', dad: 'home1', son: 'home1', baby: 'home1', grandma: 'home2', grandpa: 'home2', girl: 'home2', boy: 'home2', doctor: 'hospital', teacher: 'school', firefighter: 'fire', shopkeeper: 'bus', nurse: 'bus' }[p.name];
  // ---- the vehicles
  const cars = w.cars = new Traffic(w), V_ = {}, make = (n, kind, o) => { const v = V_[n] = Car.make(kind, o); v.name = n; scene.add(v.root); return v; }; make('red', 'car', { paint: PAINTS.red }); make('blue', 'car', { paint: PAINTS.blue, speed: 3.6 }); make('green', 'car', { paint: PAINTS.green, speed: 3.4 }); make('bus', 'bus'); make('schoolbus', 'schoolbus'); make('van', 'van'); make('trip', 'schoolbus'); make('ambulance', 'ambulance'); make('firetruck', 'firetruck');
  for (const n in drivers) V_[n].board(drivers[n], 'driver'); V_.red.place(24, 1); V_.blue.place(-14, -1); V_.green.place(50, -1); cars.add(V_.red, V_.blue, V_.green); for (const n of ['bus', 'schoolbus', 'van', 'trip']) { const v = V_[n]; v.place(20, 1); v.away = true; v.root.visible = false; }
  // these two stand in their places. Later steps let them drive
  const stands = (v, n, X, Z) => { const [x, z] = at(n, X, Z); v.set = true; v.parked = true; v.root.position.set(x, .06, z); v.root.rotation.y = PLOTS[n].a; }; stands(V_.ambulance, 'hospital', -4.75, -2.3); stands(V_.firetruck, 'fire', -3.35, -3.62); V_.ambulance.root.position.y = .03;
  const basket = () => { const k = new Kit(); k.box(.40, .20, .26, 0, -.10, 0, '#c08a55', { bev: .04, kind: 6 }); return k; }, basketEmpty = basket().mesh(mat), basketFull = (() => { const k = basket(); [['#e23b30', -.12, .04], ['#ffb52e', .02, -.05], ['#8cc545', .13, .05]].forEach(([c, x, z]) => k.ball(.085, x, .13, z, c, 9)); k.lathe([[.045, 0], [.05, .22], [0, .26]], 9, -.04, .08, .06, '#d99a4e'); return k.mesh(mat); })(), ball = (() => { const k = new Kit(); k.ball(.15, 0, 0, 0, '#f0504a', 14); k.lathe([[.151, -.035], [.153, 0], [.151, .035]], 14, 0, 0, 0, '#ffffff'); const o = k.mesh(mat); o.visible = false; scene.add(o); return o; })();

  // ---- doors: one at a time
  const doors = {}; for (const n in PLOTS) doors[n] = { busy: null, line: 0 };
  const out3 = {}; for (const n in PLOTS) out3[n] = at(n, ...out(n)); const free = (n, p) => !folk.some(q => q !== p && q.m.out && !q.ride && hypot(q.x - out3[n][0], q.z - out3[n][1]) < .95);
  async function leave(p, n) { // out of a house, when nobody stands before the door
    if (p.at !== n) return; const d = doors[n], [ox] = out(n); await take(d, p, () => free(n, p)); ajar[n] = 1; tone('door', p, .25); await sec(.7); const [x, z] = at(n, ox, SILL[n] - .62); p.carry(p.takes || null); p.takes = null; p.place(x, z, PLOTS[n].a); p.root.visible = true; p.inDoor = n; await until(() => free(n, p)); p.m.out = true; await p.m.straight(...out3[n], .75); p.inDoor = null; p.at = 'street'; d.busy = null; ajar[n] = 0;
  }
  // into a house. Whoever has a child at the hand sends it in first. Who has to wait for the door stands to the side, so that nobody is shut in
  const inside = async (p, n) => { const [ox] = out(n); while (!await p.m.to(...out3[n])); ajar[n] = 1; await sec(.6); p.inDoor = n; await p.m.straight(...at(n, ox, SILL[n] - .62), .75); p.root.visible = false; p.m.out = false; p.inDoor = null; p.at = n; p.carry(null); };
  async function enter(p, n) {
    if (p.at === n) return; const d = doors[n], [X, Z] = out3[n]; await p.m.to(X, Z, { near: 2.8 }); let mine = false; while (d.busy) { if (!mine) mine = await aside(p, n, X, Z); await sec(.3); } await take(d, p); p.waitsAt = null; const c = p.child; if (c) { await p.m.to(X, Z, { near: 1.0 }); p.letGo(); await sec(.3); await inside(c, n); } await inside(p, n); d.busy = null; ajar[n] = 0;
  }
  // a place to wait: away from the door, from the side road, from everybody else (also from those who are still on the way to theirs) and from where the families meet
  const MEET = { mum: [-19.4, -16.3], dad: [-22.6, -16.5] }, aside = async (p, n, X, Z) => {
    let b = null, bd = 1e9; const wide = p.child ? 1.0 : .62; for (let i = 0; i < 32; i++) for (const r of [2.4, 3.1, 3.9, 4.8]) { const x = X + sin(i * PI / 16) * r, z = Z + cos(i * PI / 16) * r; if (P.room(x, z) < wide) continue; let ok = true; for (let k = 0; k < 8 && ok; k++) ok = !P.zoneAt(x + sin(k * PI / 4) * 1.15, z + cos(k * PI / 4) * 1.15); if (!ok) continue;
      if (folk.some(q => q !== p && q !== p.child && (q.m.out && !q.ride && hypot(q.x - x, q.z - z) < .85 + wide || q.waitsAt && hypot(q.waitsAt[0] - x, q.waitsAt[1] - z) < 1.1 + wide)) || Object.values(MEET).some(m => hypot(m[0] - x, m[1] - z) < 1.2)) continue; const e = hypot(p.x - x, p.z - z) + r * .4; if (e < bd) { bd = e; b = [x, z]; } }
    if (!b) return false; p.waitsAt = b; return p.m.to(...b, { near: .3 }); };
  // ---- walking, looking, waving
  const go = (p, x, z, o) => p.m.to(x, z, o), near = (p, x, z, d = .5) => hypot(p.x - x, p.z - z) < d, look = (p, q) => { p.look = q || null; }, face = (p, x, z) => { p.face = atan2(x - p.x, z - p.z); }, wave = (p, q, s = 2.4) => { if (q && !p.sitting && !p.inDoor && !p.bus && !p.ride && !p.m.goal && !p.to) face(p, q.x, q.z); /* whoever sits down or walks does not turn round */ look(p, q); p.p.smile = 1; p.wave(s); sec(s + .6).then(() => { if (p.look === q) p.look = null; p.p.smile = .5; }); return sec(s); };
  const passing = (p, x, z, r = 2.6) => until(() => !folk.some(q => q !== p && q.m.out && !q.ride && q.speed > .05 && near(q, x, z, r))); // before somebody gets up: let those who walk by pass
  // ---- buses: where somebody stands to get in, and the way inside. Everything in the measures of the bus
  const INTO = { bus: { door: 'middle', W: 1.15, z: -.12, F: .5, way: { a: [[-.45, -.12], [.1, .2]], c: [[-.45, .1], [-.12, .75], [.2, 1.1]], d: [[-.45, -.12], [-.05, -.9], [.05, -1.7]], e: [[-.45, -.12], [-.05, -.9], [-.12, -1.7]] } }, schoolbus: { door: 'front', W: 1.10, z: 1.19, F: .56, way: { a: [[-.45, 1.12], [.25, .55]], b: [[-.5, 1.1], [-.5, .55]] } } }, spotIn = (v, x, z) => { const q = v.root.position, y = v.yaw; return [q.x + cos(y) * x + sin(y) * z, q.z - sin(y) * x + cos(y) * z]; };
  const step = v => { const I = INTO[v.kind], y = v.yaw, q = v.root.position; return (x, z) => { const dx = x - q.x, dz = z - q.z, X = dx * cos(y) - dz * sin(y); return lerp(floor(x, z), q.y + I.F, ease(-I.W - .12, -I.W + .22, X)); }; }, kerb = (v, k = .72) => spotIn(v, -INTO[v.kind].W - k, INTO[v.kind].z);
  // the things that need time to do. They are made for somebody's own clock, so that a game that stops half-way (plays.js) leaves nothing behind that wakes up later
  const skills = (sec, until) => {
  const take = (d, p, ok) => until(() => !d.busy && (!ok || ok()) && (d.busy = p)), talk = async (p, s = 1.6) => { const e = clock + s; while (clock < e) { p.p.jaw = .15 + .45 * random(); await sec(.13); } p.p.jaw = 0; };
  // take a child by the hand: the grown-up stands, the child comes to the hand
  async function hand(p, c, side = -1) {
    p.m.stop(); look(p, c); await sec(.3); const w = p.m.hand(c), spot = () => [p.x + cos(p.yaw) * w * side, p.z - sin(p.yaw) * w * side]; let s = side; { const r = q => P.room(p.x + cos(p.yaw) * w * q, p.z - sin(p.yaw) * w * q); if (r(side) < r(-side) - .15) s = -side; } side = s; let [x, z] = spot(); if (!near(c, p.x, p.z, 1.7)) await go(c, p.x + (x - p.x) * 2.4, p.z + (z - p.z) * 2.4, { near: .35 }); [x, z] = spot(); c.joining = p; { const e = clock + 7; await until(() => clock > e || !folk.some(q => q !== p && q !== c && q.m.out && !q.ride && [.35, .7, 1].some(k => near(q, lerp(c.x, x, k), lerp(c.z, z, k), .78)))); } await c.m.straight(x, z, .8); c.face = p.yaw; await until(() => abs(turn(c.yaw, p.yaw)) < .3); p.lead(c, side); c.joining = null; look(p, null);
  }
  async function getIn(p, v, s) {
    const I = INTO[v.kind]; await take(v, p); await go(p, ...kerb(v)); p.H = step(v); p.bus = v; for (const q of I.way[s]) await p.m.straight(...spotIn(v, ...q), .8); const [x, y, z] = v.seats[s], [X, Z] = spotIn(v, x, z); await p.sit({ x: X, y: v.root.position.y + y, z: Z, yaw: v.yaw }); p.m.out = false; v.board(p, s); p.at = v.name; p.bus = null; v.busy = null;
  }
  async function getOut(p, v) {
    const s = Object.keys(v.people).find(n => v.people[n] === p), I = INTO[v.kind]; await take(v, p); await until(() => !folk.some(q => q !== p && q.m.out && !q.ride && near(q, ...kerb(v), .85))); const [x, y, z] = v.seats[s], d = .30 * p.scale, [X, Z] = spotIn(v, x, z), [x0, z0] = spotIn(v, x, z + d); v.leave(p); scene.add(p.root); p.H = step(v); p.place(x0, z0, v.yaw); p.seat = { x: X, y: v.root.position.y + y, z: Z, yaw: v.yaw, x0, z0 }; p.p.sit = p.q.sit = 1; p.fresh = true; p.bus = v; p.m.out = true; await p.rise(); for (const q of I.way[s].slice().reverse()) await p.m.straight(...spotIn(v, ...q), .8); await p.m.straight(...kerb(v), .8); p.H = floor; p.bus = null; p.at = 'street'; v.busy = null;
  }
  return { take, talk, hand, getIn, getOut };
  }, { take, talk, hand, getIn, getOut } = skills(sec, until);
  const putIn = (p, v, s) => { p.root.visible = true; p.m.out = false; v.board(p, s); p.at = v.name; };
  // a sound from somebody or something: softer when it is far from what the child looks at
  const tone = (id, o, vol = .4, more) => { const c = ctx.cam.position, x = o.root.getWorldPosition(tv); const d = c.distanceTo(x); if (over || w.inside || d > 60) return null; return play(id, { vol: vol * clamp(1.25 - d / 48, .12, 1), ...more }); }, tv = V();
  async function halt(v, s) { v.blink = -1; await v.stopAt(s); v.blink = 0; const I = INTO[v.kind]; if (I) { tone('busdoor', v, .5); v.open(I.door); await sec(1.0); } } async function drive(v) { const I = INTO[v.kind]; if (I) { tone('busdoor', v, .5); v.shut(I.door); await until(() => v.closed); } v.blink = 1; v.go(); const s = v.s; await until(() => abs(((v.s - s + LEN * 1.5) % LEN) - LEN / 2) > 5); v.blink = 0; }
  const returns = async v => { v.leaving = false; if (v.away) { cars.back(v); await until(() => !v.away); } }, home = async v => { v.leaving = true; await until(() => v.away || !v.leaving); };

  // ============ the rounds. n: the number of this part of the day; stale(n): it is over
  const stale = n => day.n !== n, round = async f => { for (;;) { const n = day.n; await f(n % 4, n); await until(() => day.n !== n); } }, dayTime = () => day.part < 2;
  const YARD = { son: [-5.3, -17.75], girl: [-1.75, -17.95], boy: [-3.6, -18.55] }, TEACH = [-10.4, -17.8], kids = ['son', 'girl', 'boy'].map(n => who[n]);
  // ---- the school: the teacher and the children play with a ball
  const inYard = c => c.at === 'school';
  round(async (part, n) => { const p = who.teacher; if (part < 2 || kids.some(inYard)) { await leave(p, 'school'); await go(p, ...TEACH); face(p, -6, -14); wave(p); while (dayTime() || kids.some(c => c.at !== c.home && c.at !== 'street')) { await sec(1.5); const c = kids.find(c => c.new_ && near(c, ...YARD[c.name], 1)); if (c) { c.new_ = false; await wave(p, c); } } await sec(3); wave(p, who.son); await sec(3); } await enter(p, 'school'); });
  for (const c of kids) c.home = c === who.son ? 'home1' : 'home2';
  (async () => { const p = who.teacher, D = []; let last = 0; for (;;) { await sec(.7); D.length = 0; for (const c of kids) if (c.at === 'school' && !c.called && !c.goal_ && near(c, ...YARD[c.name], .3)) D.push(c); if (D.length < 2) { if (D.length && clock - last > 9) { last = clock; await wave(D[0], p); } continue; }
    let a = D[Math.floor(random() * D.length)]; a.plays = true; a.p.smile = 1; a.carry(ball, .27); ball.visible = true; await sec(.8); for (let i = 0; i < 6; i++) { const L = D.filter(c => c !== a && !c.called); if (a.called || !L.length) break; const b = L[Math.floor(random() * L.length)]; b.plays = true; b.p.smile = a.p.smile = 1; for (const [u, v] of [[a, b], [b, a]]) { face(u, v.x, v.z); look(u, v); } await sec(1.1); b.p.carry = 1; await sec(.35); // it flies in a bow
        const from = ball.getWorldPosition(V()), q = V(); a.carry(null); scene.add(ball); a.p.nod = 0; const t0 = clock, d = .85; day.flies = () => { const u = clamp((clock - t0) / d), e = b.b.handL.getWorldPosition(q).clone().add(b.b.handR.getWorldPosition(V())).multiplyScalar(.5); ball.position.lerpVectors(from, e, u); ball.position.y += sin(u * PI) * .8 + .02; ball.rotation.set(u * 5, 0, u * 2); }; await until(() => clock - t0 >= d); day.flies = null; b.carry(ball, .27); tone('pop0', b, .25); a.plays = false; a = b; await sec(.6); if (random() < .3) await talk(a, .8); }
    a.carry(null); ball.visible = false; for (const c of kids) { c.plays = false; look(c, null); c.p.smile = .5; c.p.carry = 0; } await sec(2.5); } })();
  const toYard = async c => { c.at = 'school'; c.called = false; c.new_ = true; c.goal_ = true; await go(c, ...YARD[c.name]); face(c, -3.6, -17.4); c.goal_ = false; }, call = async c => { c.called = true; await until(() => !c.plays && !c.goal_); };

  // ---- first home: the mother takes the son to school by the hand, goes shopping, fetches him. The father goes to the park with the baby
  const SCHOOL = [-6.6, -16.6], takeSon = async () => { const p = who.mum, c = who.son; await Promise.all([leave(p, 'home1').then(() => go(p, ...MEET.mum)), sec(1.2).then(() => leave(c, 'home1'))]); face(p, -10, -16); await sec(.6); await hand(p, c, -1); await go(p, ...SCHOOL); p.letGo(); c.at = 'street'; wave(c, p, 1.6); await wave(p, c, 1.8); toYard(c); }, fetchSon = async () => { const p = who.mum, c = who.son; if (p.at === 'home1') await leave(p, 'home1'); await go(p, ...SCHOOL); await call(c); wave(p, c, 1.4); c.at = 'street'; await go(c, SCHOOL[0] + 1.4, SCHOOL[1] - .2, { near: .5 }); face(p, -20, -16); await sec(.7); await hand(p, c, -1); await enter(p, 'home1'); };
  round(async (part, n) => {
    const p = who.mum, c = who.son; await sec(3); if (part < 2 && c.at === 'home1') { await takeSon(); if (day.part > 1) return fetchSon(); } if (part === 1 && !stale(n)) { if (p.at !== 'home1') await enter(p, 'home1'); await sec(5); p.takes = basketEmpty; await leave(p, 'home1'); await enter(p, 'shop'); await sec(7); p.takes = basketFull; await leave(p, 'shop'); wave(who.shopkeeper, p, 1.6); await enter(p, 'home1'); return; } if (day.part > 1 && c.at === 'school') return fetchSon(); if (p.at !== 'home1') await enter(p, 'home1'); });
  round(async part => {
    const p = who.dad, c = who.baby; if (part > 1) return; await sec(16); if (day.part > 1) return; await Promise.all([leave(p, 'home1').then(() => go(p, ...MEET.dad)), sec(1.4).then(() => leave(c, 'home1'))]); face(p, -26, -12); await sec(.6); await hand(p, c, 1); await go(p, -6.4, .4); p.letGo(); const S = [[-7.9, .2], [-6.9, 1.6], [-8.2, 1.5]]; let i = 0; look(p, c); while (day.part < 2) { await go(c, ...S[i++ % 3]); face(c, -7.1, -1.1); await sec(3); if (day.part > 1) break; await wave(c, p, 1.8); face(p, c.x, c.z); await sec(2.5); } face(p, 0, 1); await sec(.6); await hand(p, c, -1); await enter(p, 'home1'); });
  // ---- second home: the children take the school bus, the grandparents bring them to it and are there when it comes back. In between they sit in the park
  const STOP2 = 28, STOP1 = 66.6, WAITS = { grandma: [26.55, .55], girl: [26.25, -.62], boy: [26.3, -1.75] }, BENCH = [12.4, -4.0], pair = [who.girl, who.boy], ready = {}; // stops: steps along the road, in front of the second home and of the school
  const bring = async () => { const p = who.grandma; if (pair.every(c => c.at !== 'home2')) return; await leave(p, 'home2'); go(p, ...WAITS.grandma); for (const c of pair) if (c.at === 'home2') { c.walks = true; await leave(c, 'home2'); go(c, ...WAITS[c.name]).then(() => { face(c, 24, c.z); c.queues = true; c.walks = false; }); await sec(.4); } face(p, 24, .5); };
  const sitDown = async (p, x) => { await go(p, x, BENCH[1] + .95); p.sitting = true; await p.m.straight(x, BENCH[1] + .36, .6); await p.sit({ x, y: .52, z: BENCH[1], yaw: 0 }); }, stay = async (p, n) => { while (day.part < 2 && !stale(n)) { await sec(4 + random() * 5); const q = random() < .5 ? who.grandpa : who.grandma; if (q !== p && q.sitting && abs(q.x - p.x) < 1.2) { look(p, q); await talk(p, 1.4); look(p, null); } else if (random() < .25) p.wave(2); } await passing(p, p.x, BENCH[1] + 1.1); await p.rise(); await p.m.straight(p.x, BENCH[1] + .95, .6); p.sitting = false; };
  round(async (part, n) => { const p = who.grandma; if (part === 0) { await sec(2); await bring(); } if (part < 2) { if (part === 1 && p.at === 'home2') await sec(5); await until(() => pair.every(c => c.at !== 'home2' && !c.queues) || day.part > 1); if (part === 1 && !stale(n)) { if (p.at === 'home2') await leave(p, 'home2'); await sitDown(p, BENCH[0] + .42); await stay(p, n); } else if (part === 0) { await sec(2); await enter(p, 'home2'); return; } }
    if (pair.some(c => c.at !== 'home2')) { if (p.at === 'home2') await leave(p, 'home2'); for (const c of pair) if (c.queues) { c.queues = false; enter(c, 'home2'); } await go(p, ...WAITS.grandma); face(p, 24, -.5); p.meets = true; await until(() => pair.every(c => c.at === 'home2' || day.part < 2)); p.meets = false; } await enter(p, 'home2'); });
  round(async (part, n) => { const p = who.grandpa; if (part === 1) { await sec(12); if (stale(n)) return; await leave(p, 'home2'); await sitDown(p, BENCH[0] - .42); await stay(p, n); } if (p.at !== 'home2') await enter(p, 'home2'); });
  // the school bus. It only comes when there is somebody to take to school or home
  (async () => { const v = V_.schoolbus, SEAT = { girl: 'a', boy: 'b' }, on = () => pair.filter(c => c.at === v.name); await sec(4); for (;;) { // every turn of this loop is one stop
    if (dayTime() && pair.some(c => c.at === 'home2' || c.queues)) { await returns(v); await halt(v, STOP2); v.flash = true; const e = clock + 14; await until(() => clock > e || pair.every(c => c.queues || c.at !== 'home2' && !c.walks)); for (const c of pair) if (c.queues) { c.queues = false; if (c === who.boy) wave(who.grandma, c, 3); await getIn(c, v, SEAT[c.name]); } v.flash = false; await drive(v); }
    else if (dayTime() && on().length) { await halt(v, STOP1); v.flash = true; for (const c of on()) { await getOut(c, v); toYard(c); } v.flash = false; await drive(v); }
    else if (!dayTime() && pair.some(c => c.at === 'school')) { await sec(4); await returns(v); await halt(v, STOP1); v.flash = true; const L = pair.filter(c => c.at === 'school'); await Promise.all(L.map(call)); for (const c of L) { c.at = 'street'; if (c === L[L.length - 1]) wave(who.teacher, c, 2.4); await getIn(c, v, SEAT[c.name]); } v.flash = false; await drive(v); }
    else if (on().length) { await halt(v, STOP2); if (who.grandma.meets) { v.flash = true; for (const c of on()) { await getOut(c, v); if (c === who.girl) wave(who.grandma, c, 1.8); enter(c, 'home2'); } v.flash = false; } await drive(v); }
    else { if (!v.away) await home(v); await sec(1); } } })();
  // ---- the town bus goes round and round. It brings the shopkeeper and the nurse in the morning and takes them away in the evening
  const SIT = { shopkeeper: [-13.35, 'a'], nurse: [-12.35, 'c'] }, bySeat = Object.keys(SIT).map(n => who[n]);
  const commute = async (p, x) => { await go(p, x, BUS.z - .53); p.sitting = true; await p.m.straight(x, BUS.z - .1, .6); await p.sit({ x, y: .64, z: BUS.z + .22, yaw: PI }); p.queues = true; await until(() => V_.bus.stands && !V_.bus.full); p.queues = false; await passing(p, x, BUS.z - .8); await p.rise(); await passing(p, x, BUS.z - .8, 1.5); await p.m.straight(x, BUS.z - .63, .6); p.sitting = false; await getIn(p, V_.bus, SIT[p.name][1]); };
  (async () => { const v = V_.bus; for (const p of bySeat) putIn(p, v, SIT[p.name][1]); await sec(1.5); for (;;) {
    if (day.part === 3 && !day.rider && bySeat.every(p => p.at === 'bus' || p.at === 'away')) { await home(v); await until(() => day.part !== 3 || day.rider); continue; } await returns(v); await halt(v, LEN + BUS.x); if (dayTime()) for (const p of bySeat) if (p.at === 'bus') { await getOut(p, v); sec(.6).then(() => { if (p.at === 'street' && !p.m.goal && !p.to) go(p, BUS.x + 7.6, 12.35); }); } /* nobody stays before the door */ v.stands = true; await sec(3.2); await until(() => !day.rider?.holds && !bySeat.some(p => p.sitting && !p.queues || p.bus === v || v.busy)); await sec(.3); await until(() => !bySeat.some(p => p.bus === v || v.busy === p || p.at === 'street' && near(p, BUS.x, 11.6, 2.4) && p.leavesNow)); v.stands = false; await drive(v); } })();
  // ---- the shop
  round(async (part, n) => { const p = who.shopkeeper; if (part < 2) {
      await until(() => p.at !== 'bus' || day.part > 1); if (p.at === 'bus') return; if (!p.open) { if (p.at === 'street') await enter(p, 'shop'); await sec(1); lit.shop = 1; await sec(1.5); tone('bell', p, .3); await leave(p, 'shop'); p.open = true; }
      await go(p, ...at('shop', -1.35, 2.15)); p.face = PLOTS.shop.a; while (!stale(n)) { await sec(2); const q = folk.find(q => q !== p && q.m.out && !q.ride && near(q, p.x, p.z, 4.5) && q.greeted !== n); if (q && !stale(n)) { q.greeted = n; await wave(p, q, 1.8); p.face = PLOTS.shop.a; } } return; }
    if (p.at === 'bus') return; if (p.at === 'street') await enter(p, 'shop'); await sec(3); lit.shop = 0; await leave(p, 'shop'); p.open = false; p.leavesNow = true; await commute(p, SIT.shopkeeper[0]); p.leavesNow = false; });
  // ---- the hospital. It never sleeps: at night the doctor still looks out
  round(async (part, n) => { const p = who.nurse; if (part < 2) { await until(() => p.at !== 'bus' || day.part > 1); if (p.at === 'bus') return; if (p.at === 'street') await enter(p, 'hospital'); if (part === 1) { await sec(20); await leave(p, 'hospital'); await go(p, ...at('hospital', -2.6, 2.7)); face(p, ...at('hospital', -4.75, 1)); await sec(9); await wave(p); while (day.part === 1) await sec(1); } } if (day.part > 1 && p.at !== 'bus') { await sec(2); if (p.at === 'hospital') await leave(p, 'hospital'); p.leavesNow = true; await commute(p, SIT.nurse[0]); p.leavesNow = false; } });
  round(async (part, n) => { const p = who.doctor; if (part === 0) return; await sec(part === 1 ? 8 : 14); await leave(p, 'hospital'); await go(p, ...at('hospital', 3.35, 3.5)); face(p, 14, 0); await sec(3); await wave(p); const e = clock + 40; while (!stale(n) && clock < e) await sec(1); await enter(p, 'hospital'); });
  // ---- the fire station: the door of the hall is open by day, the firefighter looks after the truck
  round(async (part, n) => { const p = who.firefighter; if (part < 2) { await sec(6); ajar.hall1 = 1; if (p.at === 'fire') { await sec(1.5); await leave(p, 'fire'); } const S = [[-1.05, 1.0], [-4.95, 1.15], [-3.3, 1.75]]; let i = 0; while (day.part < 2) { const s = at('fire', ...S[i++ % 3]); await go(p, ...s); face(p, ...at('fire', -3.35, -1)); await sec(5 + random() * 4); if (day.part < 2 && random() < .6) { p.face = 0; await wave(p); } } } if (p.at !== 'fire') await enter(p, 'fire'); ajar.hall1 = 0; });
  // ---- the delivery van brings the food to the shop, once every morning, and stands on the road before it with its wide door open. A game may ask for it, see plays.js: call() puts it there at once (only while the picture is covered, and only if there is room), and it stays until wait is false
  const FOODSTOP = (() => { let b = 0, bd = 1e9; const [X, Z] = at('shop', 0, 5); for (let s = 0; s < LEN; s += .25) { const [x, z] = lane(s, 1.4), d = hypot(x - X, z - Z); if (d < bd) { bd = d; b = s; } } return b; })(), van = day.van = { car: V_.van, wait: false, here: false, busy: false,
    call() { const v = V_.van; if (van.here) return van.wait = true; const s = FOODSTOP + v.S.zf, far = c => abs(((c.s - s + LEN * 1.5) % LEN) - LEN / 2); if (van.busy || cars.gate?.turned || cars.cars.some(c => c.dir > 0 && far(c) < (((c.s - s + LEN * 1.5) % LEN) < LEN / 2 ? 9.5 : 7.5))) return false; van.busy = van.wait = true; v.place(s, 1); v.root.visible = true; cars.add(v); unload(true); return true; } };
  const unload = async quick => { const v = V_.van; van.here = true; v.open('cargo'); if (quick) v.doors.cargo.k = 1; else tone('door', v, .4); await sec(quick ? 1 : 13); await until(() => !van.wait); await v.shut('cargo'); van.here = false; await drive(v); await home(v); van.busy = false; };
  (async () => { const v = V_.van; for (;;) { await until(() => day.part === 0 && !van.busy); const n = day.n; await sec(32); if (day.n === n && !van.busy) { van.busy = true; await returns(v); await halt(v, FOODSTOP); await unload(false); } await until(() => day.n !== n); } })();
  // ---- another school bus, only for the game (plays.js, school()): the one of the day has its own children and its own times. It is in the tunnel until a game calls it
  //   call(s, [steps before it, ...])  puts it on the road before the stop s at once, where there is room (only while the picture is covered); without room it comes out of the tunnel
  //   come(s)  drives to the stop and opens its door: here is true          off()  shuts and drives on          end()  goes home, whatever it does now
  const trip = day.trip = { car: V_.trip, here: false, stops: [11, STOP1],
    call(s, L) { const v = V_.trip, wrap = q => ((q + LEN * 1.5) % LEN) - LEN / 2, S = L.map(q => s - q + v.S.zf).find(q => !(cars.gate && cars.gate !== v && wrap(q - STOP1) > -4 && wrap(q - STOP1) < 40) && !cars.cars.some(c => { if (c === v || c.dir < 0) return false; const d = wrap(c.s - q); return d > 0 ? d < 9.5 : d > -8.5; })); turn_++; trip.here = false; for (const n in v.doors) { v.doors[n].k = v.doors[n].to = 0; v.doors[n].o.rotation.y = 0; } v.flash = false; v.go(); v.leaving = false; if (S === undefined) return false; if (cars.gate === v) cars.gate = null; cars.queue = cars.queue.filter(c => c !== v); if (!cars.cars.includes(v)) cars.add(v); v.place(S, 1); v.v = L[0] ? 2 : 0; v.turned = false; v.root.visible = true; return true; },
    async come(s) { const v = V_.trip, me = ++turn_; trip.here = false; v.leaving = false; if (v.away) { cars.back(v); await until(() => !v.away || me !== turn_); } if (me !== turn_) return; v.blink = -1; const ok = await v.stopAt(s); if (!ok || me !== turn_) return; v.blink = 0; v.flash = true; tone('busdoor', v, .5); v.open('front'); await sec(1); if (me === turn_) trip.here = true; },
    async off() { const v = V_.trip; turn_++; trip.here = v.flash = false; await drive(v); },
    async end() { const v = V_.trip, me = ++turn_; trip.here = v.flash = false; cars.queue = cars.queue.filter(c => c !== v); if (v.away) return; if (v.closed) v.go(); else await drive(v); if (me === turn_) v.leaving = true; } }; let turn_ = 0;
  // ---- the red car comes and goes
  (async () => { const v = V_.red; for (;;) { await until(() => day.part === 3); await sec(6); await home(v); await until(() => day.part !== 3); await sec(20); await returns(v); } })();

  // ---- everybody and everything that drives answers a tap. Whoever holds a hand waves with the other one
  const hello = day.hello = p => { p.p.smile = 1; p.wave(2.4, p.child ? -p.leadSide : p.parentHand ? p.parentHand.leadSide : -1); play('pop1', { vol: .4 }); sec(3).then(() => { p.p.smile = .5; }); };
  for (const p of folk) w.things.push({ id: p.name, obj: p.root, at: V(0, .75 * p.K.eye.at[1] * p.scale, 0), r: p.K.eye.at[1] * p.scale < 1.2 ? .62 : .72, act: () => hello(p), gone: () => !p.root.visible || !!p.ride });
  for (const n in V_) { const v = V_[n]; w.things.push({ id: v.kind, obj: v.root, at: V(0, v.kind === 'car' ? .8 : 1.3, 0), r: v.kind === 'car' ? 1.5 : 2.2, act: () => { if (v.parked) play('button', { vol: .4 }); else rev = 1.2; }, gone: () => !v.root.visible }); }
  // ---- one engine to hear: the nearest vehicle that drives, softly. It is silent when nothing is near
  let motor = null, asked = false, rev = 0, loud = 0, pitch = 1; const engine = dt => {
    if (!asked) { asked = true; play('motor', { loop: true, vol: 0 }).then(m => { if (over) m?.stop(.05); else if (m) motor = m; else sec(5).then(() => { asked = false; }); }); } if (!motor) return; rev = max(0, rev - dt);
    let best = null, bd = 55; for (const v of cars.cars) { if (!v.root.visible || w.inside) continue; const d = ctx.cam.position.distanceTo(v.root.position); if (d < bd) { bd = d; best = v; } } const u = best ? clamp(best.v / 3.6) : 0, to = best ? clamp(1.15 - bd / 55) * (.05 + .13 * u + .14 * min(1, rev)) : 0, k = 1 - Math.exp(-dt * 3);
    loud += (to - loud) * k; if (best) pitch += ((best.kind === 'car' ? 1 : .74) * (.86 + .34 * u + .25 * min(1, rev)) - pitch) * k; motor.g.gain.value = loud; motor.s.playbackRate.value = pitch;
  };

  // ============ every moment
  const start = n => { day.n = n; day.part = n % 4; day.t = 0; }, tellTime = say_ => { const p = day.part, me = day.n; ambience(p === 3 ? 'amb_night' : w.amb, p === 3 ? .9 : .8); if (p === 0) play('bell', { vol: .5 }); if (say_) wait(p === 0 ? 900 : 150).then(() => day.n === me && !over && say('t_town_' + PARTS[p])); day.changed(p); };
  day.next = () => { if (wrote === null) { level = w.night; wrote = level; } start(day.n + 1); fast = 1; tellTime(true); return day.part; }; 
  day.morning = () => { if (day.part < 2) return false; if (wrote === null) { level = w.night; wrote = level; } start(day.n + 4 - day.part); fast = 1; tellTime(false); return true; }; // at once, without a word: a game that needs the shop open
  day.who = who; day.cars = V_; day.paths = P; day.folk = folk; day.doors = doors; Object.assign(day, { skills, floor, kerb, step, spotIn, tone, scene, now: () => clock, traffic: () => cars.cars }); /* for plays.js */
  day.tick = (dt, t) => {
    clock += dt; if (level === null) { level = w.night; wrote = w.night; if (level > .5) start(3); else level = 0; } // the first moment: it is night here if it was night where the child came from
    if (wrote !== null && abs(w.night - wrote) > 1e-6) wrote = null; // somebody else makes it dark (bedtime): the town follows, and its own clock rests
    if (wrote !== null) { if (!day.rests) day.t += dt; if (day.t > LAST[day.part]) { start(day.n + 1); fast = 0; tellTime(false); } const to = LIGHT[day.part]; level += clamp(to - level, -dt / (fast ? 2.5 : 14), dt / (fast ? 2.5 : 14)); w.night = wrote = level; } else if (w.night > .5 && day.part !== 3) start(day.n + 3 - day.part);
    { const e = day.part === 2 && wrote !== null ? 1 : 0, s = fast ? 2.5 : 14; w.warm += clamp(e - w.warm, -dt / s, dt / s); }
    const i = day.part, h = lerp(HOUR[i], HOUR[i + 1], clamp(day.t / LAST[i])), d = ((h - hour) % 24 + 24) % 24; hour += d > .02 ? min(d, dt * max(.05, d) * 1.6) : d; w.houses.school.userData.time(hour);
    // homes are bright in the evening, and dark when everybody is asleep
    for (const [n, L] of [['home1', ['mum', 'dad', 'son', 'baby']], ['home2', ['grandma', 'grandpa', 'girl', 'boy']]]) { const all = L.every(k => who[k].at === n); doors[n].asleep = i === 3 && all && !doors[n].busy ? (doors[n].asleep || 0) + dt : 0; lit[n] = doors[n].asleep > 14 ? 0 : 1; } if (who.shopkeeper.at === 'bus' && i === 3) lit.shop = 0; lit.school = who.teacher.at === 'school' && i > 1 ? 0 : 1;
    { const L = waits; waits = []; for (const q of L) if (q[0]()) q[1](); else waits.push(q); }
    day.plays?.tick(dt, t); P.update(dt); cars.people = P.count[2]; cars.asks = P.asks; cars.update(dt, t); for (const n of ['ambulance', 'firetruck']) { const v = V_[n]; v.night = w.n > .5 ? 1 : 0; if (n === 'firetruck') v.root.visible = (w.doors.fire.hall1.o.position.y > .1); if (v.root.visible) v.update(dt, t, 0); }
    for (const p of folk) if (!p.ride && p.root.visible) p.update(dt, t); day.flies?.(); engine(dt);
  };
  day.plays = w.plays = await (await import('./plays.js')).plays(ctx, w, day);
  day.close = async () => { over = true; waits = []; day.plays?.close(); motor?.stop(.2); for (const p of [...folk, ...Object.values(drivers)]) p.dispose(); for (const n in V_) V_[n].dispose(); forgetCars(); await forgetPeople(); };
  return day;
}
