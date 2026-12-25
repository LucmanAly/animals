// The inside of the school: one classroom, made when the game goes in and let go when it comes out again (plays.js, school()). Walls, light and giving back: room.js.
//   const room = await inside(ctx, w)      room.scene is drawn instead of the town while w.inside is room
//   room.teacher, room.kids[0..2]          they are new persons who share head and body with somebody of the town
//   room.hook  where the bag of the child hangs     room.bag  the bag (hidden until it hangs there)     room.train  the toy that is shared
//   room.sings = seconds since the song began, or null: everybody opens the mouth and sways
// and for outside:  const g = satchel()   the bag on the back: g.wear(person), g.off(), g.dispose()
// On the left the hooks for the bags, in the middle the board and the round rug, on the right the toys.
import * as T from 'three';
import { Kit, material, PLANKS, RIBS } from './kit.js';
import { shell, pot, thing, star } from './room.js';
import { Person } from './people.js';
const { sin, cos, PI, max, abs } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const WOOD = '#d9a566', DARKWOOD = '#b57f45', WHITE = '#fffdf6', DARK = '#3a4552', CHALK = '#f4f6ee', BLUE = '#3f7fd6', GOLD = '#ffd23f';
export const RUG = { x: .85, z: -3.2 };
const HOOK = { x: -2.95, y: 1.17, dx: .60, n: 5, mine: 3 }; // the hooks on the wall, and which one is ours: the star
// when somebody sings in the recording sound/play-school.json, abc: from, to
const SUNG = [[0, 4.0], [4.45, 8.0], [8.45, 12.1], [12.65, 16.2], [16.7, 20.4], [20.9, 24.4]]; export const SONG = 24.7;

// ---------- a bag: its middle at 0, its front looks to +z
const satchelShape = (q, c, d) => { q.box(.27, .31, .13, 0, -.16, 0, c, { bev: .045 }); q.box(.275, .13, .14, 0, .045, .003, d, { bev: .04 }); q.box(.19, .13, .05, 0, -.135, .075, d, { bev: .022 }); for (const s of [-1, 1]) q.box(.03, .12, .012, s * .07, -.02, .072, '#f3e2b8', { bev: .005 }); q.bar([-.035, .165, -.02], [-.03, .205, -.02], .010, d, 6); q.bar([.035, .165, -.02], [.03, .205, -.02], .010, d, 6); q.bar([-.034, .203, -.02], [.034, .203, -.02], .011, d, 6); };
const mineShape = q => { satchelShape(q, BLUE, '#2f62b0'); q.at(0, .112, .076, 0, e => e.plate(star(.062), .006, .008, GOLD)); };
export function satchel() {
  const mat = material(), g = thing(mat, q => { q.at(0, 0, 0, PI, mineShape);
    // the straps, over the shoulders and under the arms
    for (const s of [-1, 1]) { const L = [[.075, .13, .05], [.088, .195, .115], [.092, .185, .18], [.092, .11, .222], [.095, .00, .228], [.112, -.09, .200], [.128, -.13, .12], [.11, -.13, .04]].map(([x, y, z]) => [x * s, y, z]); for (let i = 1; i < L.length; i++) q.bar(L[i - 1], L[i], .017, '#2f62b0', 6); } }); let who = null;
  return { o: g, wear(p) { who = p; const J = p.J, c = J.chest, y = J.armL.y; g.position.set(0, y - .085, J.armL.z - .185).sub(c); g.quaternion.identity(); g.scale.setScalar(1); p.b.chest.add(g); }, off() { g.removeFromParent(); who = null; }, get on() { return !!who; }, dispose() { g.removeFromParent(); g.traverse(o => o.geometry?.dispose()); mat.dispose(); } };
}

export async function inside(ctx, w) {
  const Z0 = -5.62, X0 = -4.6, X1 = 5.4, R = shell(ctx, w, { X0, X1, Z0, Z1: 1.0, H: 3.35, wall: '#fff0cf', low: '#8fc9e6', floor: '#e9c894', door: '#3f7fc4', lamps: [[.85, -2.6, '#e8574c'], [-2.9, -3.2, '#4f9f96'], [4.0, -3.2, '#ffb52e']] }), { scene, mat, k, wood } = R;
  const [teacher, ...kids] = await Promise.all([Person.make('woman', { job: 'teacher', face: 'woman2', skin: 4 }), Person.make('girl', { skin: 4, hair: 'black', cloth: '#f2b431' }), Person.make('boy', { skin: 2, hair: 'dark', cloth: '#7f6fc8' }), Person.make('girl', { skin: 0, hair: 'fair', cloth: '#58b0a0' })]);
  // ---- hooks for the bags. Every child has a picture: sun, heart, fish, star, moon
  const hx = i => HOOK.x + (i - (HOOK.n - 1) / 2) * HOOK.dx; wood.box(HOOK.n * HOOK.dx + .12, .13, .05, HOOK.x, HOOK.y - .02, Z0 + .03, WOOD, { bev: .02 }); wood.box(HOOK.n * HOOK.dx + .1, .06, .42, HOOK.x, .34, Z0 + .24, WOOD, { bev: .02 }); for (const s of [-1.35, 0, 1.35]) wood.box(.06, .34, .36, HOOK.x + s, 0, Z0 + .22, DARKWOOD, { bev: .015 });
  const sign = [
    q => { q.disc(.062, 0, 0, .004, '#ffb52e', 18); for (let i = 0; i < 8; i++) q.at(sin(i * PI / 4) * .092, cos(i * PI / 4) * .092, .002, 0, e => e.box(.018, .036, .004, 0, -.018, 0, '#ffb52e', { bev: 0 }), 0, -i * PI / 4); },
    q => { const L = []; for (let i = 0; i < 24; i++) { const t = i / 24 * PI * 2; L.push([-(sin(t) ** 3) * .10, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 160 + .008]); } q.plate(L, .004, 0, '#f0566a'); },
    q => { const L = []; for (let i = 0; i < 18; i++) { const t = i / 18 * PI * 2; L.push([-sin(t) * .082 - .012, cos(t) * .05]); } q.plate(L, .004, 0, '#4f9ad8'); q.plate([[.055, 0], [.115, -.05], [.115, .05]], .004, 0, '#4f9ad8'); q.disc(.011, -.055, .014, .007, WHITE, 8); },
    q => q.plate(star(.105), .004, 0, '#ffc21f'),
    q => { const L = [], n = 14; for (let i = 0; i <= n; i++) { const t = PI * .5 + i / n * PI * 1.25 - .4; L.push([cos(t) * .095 + .015, sin(t) * .095]); } for (let i = n - 1; i > 0; i--) { const t = PI * .5 + i / n * PI * 1.25 - .4; L.push([cos(t) * .072 + .052, sin(t) * .075 + .01]); } q.plate(L, .004, 0, '#8d7fd6'); }];
  for (let i = 0; i < HOOK.n; i++) { const x = hx(i), z = Z0 + .055; k.box(.30, .30, .02, x, HOOK.y + .19, Z0 + .012, i === HOOK.mine ? '#dff1ff' : WHITE, { bev: .008 }); k.at(x, HOOK.y + .34, Z0 + .024, 0, sign[i]); k.bar([x, HOOK.y + .05, z], [x, HOOK.y + .05, z + .07], .011, DARK, 6); k.ball(.018, x, HOOK.y + .062, z + .075, DARK, 6); if (i !== HOOK.mine && i !== 4) k.at(x, HOOK.y - .15, z + .095, [.05, 0, -.06, 0][i], q => satchelShape(q, ...[['#e8574c', '#b83c33'], ['#58b86a', '#3b8f4c'], ['#f2a33a', '#c97c1c']][i])); }
  for (const [x, c, d] of [[hx(0), '#e8574c', 0], [hx(2) - .08, '#8d7fd6', .1]]) for (const s of [-1, 1]) k.at(x + s * .075, 0, Z0 + .52, d, q => { q.box(.09, .07, .20, 0, 0, 0, c, { bev: .03 }); q.box(.095, .022, .21, 0, 0, 0, WHITE, { bev: .008 }); }); // little shoes under the bench
  const hook = V(hx(HOOK.mine), HOOK.y - .15, Z0 + .15), bag = thing(mat, mineShape); bag.position.copy(hook); bag.visible = false; scene.add(bag);

  // ---- the board: A B C, a sun, a house and a flower in chalk
  { const x = .85, y = 1.12, W = 3.0, h = 1.62, z = Z0; wood.box(W + .18, h + .18, .06, x, y - .09, z + .035, WOOD, { bev: .025 }); k.quad([[x - W / 2, y, z + .072], [x + W / 2, y, z + .072], [x + W / 2, y + h, z + .072], [x - W / 2, y + h, z + .072]], '#3c7a62'); wood.box(W + .1, .04, .13, x, y - .13, z + .10, WOOD, { bev: .012 }); [CHALK, '#ffd84a', '#ff9db4'].forEach((c, i) => k.box(.10, .022, .022, x - 1.0 + i * .17, y - .09, z + .115, c, { bev: .006 }));
    const draw = (X, Y, s, c, ...L) => { for (const l of L) for (let i = 1; i < l.length; i++) k.bar([X + l[i - 1][0] * s, Y + l[i - 1][1] * s, z + .076], [X + l[i][0] * s, Y + l[i][1] * s, z + .076], .021 * (s > .5 ? 1 : .55), c, 5); }, arc = (cx, cy, r, a, b, n = 9, f = 1) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [cx + cos(t) * r, cy + sin(t) * r * f]; });
    draw(x - .92, y + .86, .58, CHALK, [[-.42, 0], [0, 1], [.42, 0]], [[-.25, .4], [.25, .4]]); draw(x, y + .86, .58, '#ffd84a', [[-.3, 0], [-.3, 1], [.02, 1], ...arc(.05, .76, .24, PI / 2, -PI / 2), [-.3, .52]], [[.02, .52], ...arc(.08, .26, .26, PI / 2, -PI / 2), [-.3, 0]]); draw(x + .92, y + .86, .58, '#ff9db4', arc(.06, .5, .46, .9, 2 * PI - .9, 14, 1.08));
    draw(x - 1.0, y + .20, .42, '#ffd84a', arc(0, .5, .32, 0, PI * 2, 14), ...Array.from({ length: 8 }, (_, i) => [[cos(i * PI / 4) * .44, .5 + sin(i * PI / 4) * .44], [cos(i * PI / 4) * .62, .5 + sin(i * PI / 4) * .62]])); draw(x + 1.0, y + .14, .46, '#9fd8ff', [[-.45, 0], [-.45, .6], [0, 1.05], [.45, .6], [.45, 0], [-.45, 0]], [[-.12, 0], [-.12, .36], [.12, .36], [.12, 0]]); }
  // paper flags with a picture of a child over it
  for (let i = 0; i < 14; i++) { const x = X0 + .45 + i * .70, y = 3.24 - .13 * sin((i % 5 + .5) / 5 * PI); k.plate([[x - .17, y], [x, y - .28], [x + .17, y]], Z0 + .06, 0, ['#ff6f5f', GOLD, '#5fb3e8', '#8cc545'][i % 4]); }

  // ---- the round rug
  k.at(RUG.x, .008, RUG.z, 0, q => [[2.0, '#f27d62'], [1.68, '#ffd45a'], [1.25, '#7cc3e6'], [.78, '#fff4d8']].forEach(([r, c], i) => q.disc(r, 0, 0, i * .003, c, 44)), -PI / 2);

  // ---- the toys: a low shelf, blocks, books, balls, a bear, a globe
  { const x = 4.15, z = Z0 + .32, W = 2.2; for (const s of [-1, 0, 1]) wood.box(.05, 1.04, .52, x + s * W / 2, 0, z, WOOD, { bev: .015 }); for (const y of [.02, .50, 1.0]) wood.box(W + (y > .9 ? .14 : 0), .05, .54, x, y, z, WOOD, { bev: .015 }); wood.quad([[x - W / 2, 0, z - .22], [x + W / 2, 0, z - .22], [x + W / 2, 1.0, z - .22], [x - W / 2, 1.0, z - .22]], '#f3d9ab', PLANKS);
    const C = ['#e8503a', '#ffb52e', '#4f9ad8', '#8cc545', '#ff8fb0', '#a85cc0']; for (let i = 0; i < 9; i++) k.at(x - W / 2 + .13 + i * .095, .55, z + .02, 0, q => q.box(.075, .30 + (i * 5 % 4) * .025, .30, 0, 0, 0, C[i * 2 % 6], { bev: .01 }), 0, i === 8 ? -.16 : 0); for (const [i, X, Y] of [[0, .15, .07], [1, .37, .07], [2, .59, .07], [3, .26, .25], [4, .48, .25], [5, .37, .43]].map(([i, a, b]) => [i, x + a, b])) k.at(X, Y - .0, z + .04, i * .12 - .2, q => q.box(.17, .17, .17, 0, 0, 0, C[i], { bev: .02 }));
    k.ball(.17, x - .82, .24, z + .03, '#e8503a', 14); k.lathe([[.171, -.03], [.174, 0], [.171, .03]], 16, x - .82, .24, z + .03, WHITE); k.ball(.13, x - .40, .20, z + .05, '#4f9ad8', 12);
    const b = '#b9793f', l = '#e6bd8a'; k.at(x + .62, .55, z + .06, -.2, q => { q.ball(.105, 0, .10, 0, b, 12); q.ball(.07, 0, .095, .05, l, 10); q.ball(.082, 0, .245, .01, b, 12); for (const s of [-1, 1]) { q.ball(.032, s * .062, .31, 0, b, 8); q.ball(.036, s * .10, .15, .04, b, 8); q.ball(.042, s * .07, .035, .09, b, 8); q.ball(.010, s * .028, .262, .085, DARK, 6); } q.ball(.034, 0, .225, .075, l, 8); q.ball(.012, 0, .238, .106, DARK, 6); });
    k.at(x + .1, 1.05, z, 0, q => { q.lathe([[.10, 0], [.10, .02], [.02, .04], [.02, .09], [0, .09]], 14, 0, 0, 0, DARKWOOD); q.ball(.17, 0, .25, 0, '#4f9ad8', 16); for (const [a, e, r] of [[.1, .5, .07], [.6, -.1, .08], [-.6, .2, .06], [-.3, -.6, .05]]) q.at(sin(a) * cos(e) * .135, .25 + sin(e) * .135, cos(a) * cos(e) * .135, 0, g => g.ball(r * .72, 0, 0, 0, '#79b84a', 8)); }); pot(k, x - .75, 1.05, z, .95, '#ff8fb0'); pot(k, x + .85, 1.05, z, .8, GOLD); }
  // ---- a little table with paper and pens, two chairs
  k.at(4.25, 0, -2.2, -.25, q => { q.box(1.25, .05, .80, 0, .53, 0, '#ffd45a', { bev: .025 }); for (const a of [-1, 1]) for (const b of [-1, 1]) q.tube(.03, .53, a * .52, 0, b * .31, WHITE, 8); for (const [x, a, c] of [[-.3, .15, '#ff6f5f'], [.26, -.2, '#5fb3e8']]) q.at(x, .585, .06, a, e => { e.box(.34, .006, .25, 0, 0, 0, WHITE, { bev: 0 }); e.at(-.02, .008, 0, 0, d => d.disc(.06, 0, 0, 0, c, 14), -PI / 2); e.box(.16, .003, .02, .02, .007, .08, '#8cc545', { bev: 0 }); }); q.tube(.05, .11, .02, .58, -.22, '#4f9ad8', 12); ['#e8503a', GOLD, '#8cc545', '#a85cc0'].forEach((c, i) => q.bar([.02, .60, -.22], [.02 + (i - 1.5) * .035, .80, -.22 + (i % 2) * .03], .011, c, 5)); for (const s of [-1, 1]) q.at(s * .32, 0, s * .74, s > 0 ? PI : 0, e => { e.box(.36, .04, .34, 0, .30, 0, s > 0 ? '#e8574c' : '#58b86a', { bev: .015 }); e.box(.36, .24, .04, 0, .42, -.16, s > 0 ? '#e8574c' : '#58b86a', { bev: .015 }); for (const a of [-1, 1]) for (const b of [-1, 1]) e.tube(.018, b < 0 ? .5 : .30, a * .15, 0, b * .14, '#c9ced4', 6); }); });
  for (const [x, a] of [[X0, PI / 2], [X1, -PI / 2]]) k.at(x, 0, -2.4, a, q => q.window(0, 1.15, 0, 1.9, 1.45, { curtain: false, glass: '#b9e6f6', bars: [1, 1] })); pot(k, -4.2, 0, -3.3, 1.7, '#ff8fb0'); R.done(); { const q = new Kit(); q.box(1.8, .03, 1.0, 0, 0, .35, '#4f9f96', { bev: .012 }); R.door.add(q.mesh(mat)); } // the mat before the door

  // ---- the toy train, to hold with both hands: its front looks to the left of whoever holds it
  const train = thing(mat, q => { q.box(.36, .05, .15, 0, -.06, 0, '#3a4552', { bev: .015 }); q.at(.03, .055, 0, 0, e => e.at(0, 0, 0, 0, f => f.lathe([[0, -.12], [.062, -.12], [.066, -.11], [.066, .12], [0, .12]], 14, 0, 0, 0, '#e8574c'), 0, PI / 2)); q.box(.13, .19, .15, -.115, -.01, 0, BLUE, { bev: .015 }); q.box(.17, .03, .19, -.115, .18, 0, GOLD, { bev: .012 }); for (const s of [-1, 1]) { q.box(.07, .065, .01, -.115, .085, s * .075, '#d8f1fb', { bev: 0 }); for (const x of [-.11, .02, .125]) q.at(x, -.06, s * .085, s > 0 ? 0 : PI, e => { e.at(0, 0, 0, 0, f => f.lathe([[0, 0], [.046, 0], [.046, .022], [0, .022]], 14, 0, 0, 0, GOLD), PI / 2); e.disc(.016, 0, 0, .024, '#e8574c', 8); }); } q.lathe([[.018, 0], [.018, .055], [.032, .075], [.032, .085], [0, .085]], 10, .10, .11, 0, DARK); q.ball(.024, .01, .125, 0, GOLD, 8); }); scene.add(train);
  const people = [teacher, ...kids]; for (const p of people) { p.H = () => 0; scene.add(p.root); }

  const room = {
    scene, foods: {}, teacher, kids, people, hook, bag, train, door: R.door, fly: R.fly, sings: null, singers: people,
    update(dt, t) {
      R.tick(dt); const s = room.sings; if (s !== null) { room.sings += dt; const on = SUNG.some(([a, b]) => s > a && s < b); room.singers.forEach((p, i) => { p.p.jaw = on ? .32 + .46 * abs(sin(s * 6.1 + i * .7) * cos(s * 2.3 + i)) : 0; p.p.tilt = sin(s * PI / 1.03) * .10; p.p.lean = sin(s * PI / 1.03) * .05; p.p.smile = 1; }); }
      for (const p of people) p.update(dt, t);
    },
    quiet() { room.sings = null; for (const p of room.singers) Object.assign(p.p, { jaw: 0, tilt: 0, lean: p.K.lean || 0 }); },
    dispose() { room.quiet(); R.dispose(people, [bag, train]); },
  };
  return room;
}
