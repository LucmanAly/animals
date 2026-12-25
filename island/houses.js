// The outsides of the six buildings. Each one is made at its own spot: the middle of its front is 0, 0, it looks to +z, the rooms are behind.
// Doors are separate, so that they can open: o.userData.doors = { name: { o, open(k) } }, k from 0 to 1. o.userData.out: where one stands before the main door.
// Signs show pictures, no words: the child cannot read yet. No real signs, badges or names.
import * as T from 'three';
import { Kit, PLAIN, BRICK, TILES, SIDING, SLABS, PLANKS, GLASS, BULB, RIBS, STONE } from './kit.js';
const { sin, cos, PI, min, max } = Math, WHITE = '#fffdf6', CREAM = '#fff4dc', DARK = '#3a4552', STEEL = '#aeb8c2', GOLD = '#f0b93a';

function whole(k, mat, doors, out, extra = {}) { const g = new T.Group(); g.add(k.mesh(mat)); g.userData = { doors: {}, out, ...extra }; for (const n in doors) { const d = doors[n]; g.add(d.o); g.userData.doors[n] = d; } return g; }
// a door that turns on its side. x, y: middle and foot; z: the wall; side: -1 hinge on the left, 1 on the right
function leaf(mat, x, y, z, w, h, col, side = -1, o = {}) {
  const k = new Kit(), X = -side * w / 2; k.box(w - .03, h, .09, X, 0, 0, col, { bev: .025 });
  if (o.glass) { k.window(X, h * .10, .045, w * .66, h * .80, { bars: [0, 0], t: .05, lamp: o.lamp, curtain: false, sill: col, frame: col }); }
  else { if (o.pane) k.window(X, h * .60, .045, w * .52, h * .27, { bars: [1, 0], t: .06, lamp: o.lamp, curtain: false }); else k.box(w * .62, h * .33, .04, X, h * .57, .055, col, { bev: .018 }); for (const s of [-1, 1]) k.box(w * .28, h * .34, .04, X + s * w * .18, h * .12, .055, col, { bev: .018 }); }
  k.ball(.06, X - side * w * .38, h * .46, .10, GOLD, 8); const m = k.mesh(mat), g = new T.Group(); g.add(m); g.position.set(x + side * w / 2, y, z + .06); return { o: g, open: q => { g.rotation.y = side * q * 1.9; } };
}
// the frame round a door, and the warm room one sees when it opens
function doorway(k, x, y, z, w, h, col = WHITE, lamp = 0) { const t = .16; k.quad([[x - w / 2, y, z + .012], [x + w / 2, y, z + .012], [x + w / 2, y + h, z + .012], [x - w / 2, y + h, z + .012]], '#4a7088', GLASS, lamp, [[4, .1], [5, .1], [5, .9], [4, .9]]); for (const s of [-1, 1]) k.box(t, h, .2, x + s * (w / 2 + t / 2), y, z + .08, col, { bev: .03 }); k.box(w + t * 2 + .1, t + .04, .24, x, y + h, z + .09, col, { bev: .035 }); }
const lantern = (k, x, y, z) => { k.box(.07, .07, .22, x, y + .30, z + .11, DARK, { bev: .02 }); k.lathe([[.05, 0], [.11, .06], [.13, .26]], 8, x, y, z + .22, '#ffd98a', { kind: BULB, lamp: 7 }); k.lathe([[.17, 0], [.03, .12], [0, .12]], 8, x, y + .26, z + .22, DARK); };
const gutter = (k, x, y, z, h) => { k.tube(.06, h, x, y, z, '#f4efe2', 7); };
const hedge = (k, x, z, w, d, h) => { const n = Math.ceil(w / .5), m = Math.ceil(d / .5); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = ((i * 13 + j * 7) % 9) / 9; k.ball(.36 + q * .06, x - w / 2 + (i + .5) * w / n, h * .5 + q * .06, z - d / 2 + (j + .5) * d / m, ['#4f9a35', '#5fab3c', '#458c34'][(i + j) % 3], 7, { flat: h / .72 }); } };
const pot = (k, x, z, col, s = 1) => { k.lathe([[.20 * s, 0], [.28 * s, .42 * s], [.32 * s, .42 * s], [.32 * s, .50 * s], [.24 * s, .50 * s], [0, .46 * s]], 12, x, .13, z, '#c9693f'); k.ball(.34 * s, x, .13 + .72 * s, z, '#4f9a35', 9); for (let i = 0; i < 7; i++) { const a = i * 2.4, e = .25 + (i % 3) * .3; k.ball(.075 * s, x + sin(a) * cos(e) * .33 * s, .13 + (.72 + .33 * sin(e)) * s, z + cos(a) * cos(e) * .33 * s, col, 6); } };

// ---------- first home: yellow boards, blue roof, a porch
function home1(mat) {
  const k = new Kit(), wall = '#ffd978', roof = '#5f86ae', d = 6.4, D = '#d8463c', f = { frame: WHITE, lamp: 1 };
  k.box(8.2, .42, d + .2, 0, 0, -d / 2, '#c9c0b2', { kind: STONE }); k.box(8, 6.2, d, 0, .36, -d / 2, wall, { kind: SIDING, bev: .05 }); for (const x of [-4, 4]) for (const z of [0, -d]) k.box(.22, 6.2, .22, x, .36, z, WHITE); k.box(8.12, .16, d + .12, 0, 3.4, -d / 2, WHITE);
  k.gable(8, d, 2.9, 0, 6.5, -d / 2, roof, { wall, kind: SIDING, ridge: '#4f749a' });
  k.window(-2.3, 4.25, 0, 1.25, 1.5, { ...f, shutters: '#4f86b8', flowers: ['#ff6f8f', '#ffffff', '#ffb52e'] }); k.window(2.3, 4.25, 0, 1.25, 1.5, { ...f, shutters: '#4f86b8', flowers: ['#ffb52e', '#ff6f8f', '#ffffff'] }); k.window(0, 4.4, 0, .9, 1.2, f); k.window(2.1, 1.35, 0, 1.9, 1.55, { ...f, bars: [2, 1] });
  // porch
  k.box(4.9, .36, 1.9, -1.4, 0, .95, '#b98a5c', { topKind: PLANKS, top: '#c99a68' }); k.box(1.9, .18, .5, -1.4, 0, 2.1, '#d2cabb', {}); for (const x of [-3.7, -.25, .9]) k.box(.17, 2.7, .17, x, .36, 1.72, WHITE); k.at(-1.4, 3.05, 0, 0, q => q.at(0, .62, -.1, 0, e => e.box(5.3, .14, 2.35, 0, 0, 1.14, roof, { kind: TILES, bev: .04 }), .24)); k.box(4.9, .2, .16, -1.4, 2.98, 1.72, WHITE);
  for (const [a, b] of [[-3.7, -2.35], [-.45, .9]]) { k.box(b - a, .09, .10, (a + b) / 2, 1.12, 1.72, WHITE); for (let x = a + .22; x < b - .1; x += .26) k.box(.06, .72, .06, x, .4, 1.72, WHITE, { bev: 0 }); }
  k.box(1.3, .07, .5, -3.0, .78, .42, '#5d9e86', {}); k.box(1.3, .5, .07, -3.0, .85, .18, '#5d9e86'); for (const x of [-3.55, -2.45]) k.box(.08, .42, .42, x, .36, .42, '#4a8570', { bev: 0 }); // a bench
  doorway(k, -1.4, .36, 0, 1.35, 2.35, WHITE, 1); lantern(k, -.35, 2.0, 0);
  k.box(.85, 2.3, .85, 2.5, 8.2, -4.4, '#b8583f', { kind: BRICK, bev: .02 }); k.box(1.05, .2, 1.05, 2.5, 10.4, -4.4, CREAM); k.tube(.2, .35, 2.5, 10.6, -4.4, '#b0653f', 10);
  // the sides
  for (const s of [-1, 1]) k.at(s * 4, 0, -d / 2, s * PI / 2, q => { q.window(-1.4, 4.25, 0, 1.1, 1.45, f); q.window(1.4, 4.25, 0, 1.1, 1.45, f); q.window(0, 1.35, 0, 1.4, 1.5, f); q.window(0, 7.2, 0, .8, .9, { ...f, bars: [1, 1] }); });
  hedge(k, 2.5, .55, 2.6, .5, .62); return whole(k, mat, { main: leaf(mat, -1.4, .36, 0, 1.32, 2.33, D, -1, { pane: true, lamp: 1 }) }, [-1.4, 3.0]);
}
// ---------- second home: red bricks, a roof with four slopes, a bay window
function home2(mat) {
  const k = new Kit(), wall = '#cf7658', roof = '#7d5a52', d = 6.4, f = { frame: WHITE, lamp: 2 };
  k.box(8.2, .42, d + .2, 0, 0, -d / 2, '#c9c0b2', { kind: STONE }); k.box(8, 5.9, d, 0, .36, -d / 2, wall, { kind: BRICK, bev: .04 }); k.box(8.1, .18, d + .1, 0, 3.32, -d / 2, CREAM); k.hip(8, d, 2.7, 0, 6.35, -d / 2, roof, { ridge: '#6b4b45' });
  k.window(-2.2, 4.1, 0, 1.3, 1.5, { ...f, flowers: ['#ffffff', '#b98cff', '#ff8fb0'] }); k.window(2.2, 4.1, 0, 1.3, 1.5, { ...f, flowers: ['#b98cff', '#ffffff', '#ff8fb0'] }); k.window(0, 4.1, 0, 1.0, 1.5, f);
  // bay window
  k.box(2.3, .9, .9, -2.0, .1, .45, wall, { kind: BRICK }); k.box(2.3, 1.75, .8, -2.0, 1.0, .42, WHITE); k.window(-2.0, 1.12, .82, 1.75, 1.5, { ...f, bars: [2, 1] }); for (const s of [-1, 1]) k.at(-2.0 + s * 1.15, 0, .42, s * PI / 2, q => q.window(0, 1.12, 0, .5, 1.5, { ...f, bars: [0, 1], curtain: false })); k.hip(2.3, .95, .55, -2.0, 2.85, .42, roof, { out: .16, ridge: '#6b4b45' });
  // door with a small roof of its own
  k.box(2.4, .36, 1.3, 1.7, 0, .65, '#d2cabb', { kind: STONE }); k.box(1.9, .18, .45, 1.7, 0, 1.5, '#d2cabb'); doorway(k, 1.7, .36, 0, 1.35, 2.35, WHITE, 2); for (const s of [-1, 1]) { k.box(.16, 2.5, .16, 1.7 + s * 1.0, .36, 1.05, WHITE); } k.gable(2.1, 1.35, .75, 1.7, 2.9, .58, roof, { out: .2, side: .15, thick: .1, wall: WHITE }); lantern(k, .55, 2.0, 0);
  k.box(.95, 3.0, .8, -4.2, .3, -3.6, '#b9604a', { kind: BRICK }); k.box(.8, 5.4, .7, -4.1, 3.2, -3.6, '#b9604a', { kind: BRICK, bev: .02 }); k.box(1.0, .2, .9, -4.1, 8.5, -3.6, CREAM); k.tube(.18, .35, -4.1, 8.7, -3.6, '#b0653f', 10);
  k.at(4, 0, -d / 2, PI / 2, q => { q.window(-1.4, 4.1, 0, 1.1, 1.45, f); q.window(1.4, 4.1, 0, 1.1, 1.45, f); q.window(0, 1.3, 0, 1.5, 1.5, f); }); k.at(-4, 0, -d / 2, -PI / 2, q => { q.window(-1.9, 4.1, 0, 1.0, 1.45, f); q.window(2.1, 4.1, 0, 1.0, 1.45, f); q.window(2.1, 1.3, 0, 1.1, 1.5, f); });
  hedge(k, 3.35, .5, 1.1, .5, .6); hedge(k, -2.0, 1.25, 2.6, .5, .45); return whole(k, mat, { main: leaf(mat, 1.7, .36, 0, 1.32, 2.33, '#2f8f6f', 1, { pane: true, lamp: 2 }) }, [1.7, 2.4]);
}
// ---------- the shop: a striped awning, big windows, crates of fruit
function shop(mat) {
  const k = new Kit(), wall = '#69b9b0', d = 6.0, W = 9, f = { frame: WHITE, lamp: 3 };
  k.box(W + .2, .2, d + .2, 0, 0, -d / 2, '#c9c0b2', { kind: STONE }); k.box(W, 6.0, d, 0, .16, -d / 2, wall, { bev: .06 }); k.box(W + .3, .22, d + .3, 0, 6.1, -d / 2, WHITE); k.box(W + .1, .5, d + .1, 0, 6.3, -d / 2, wall); k.box(W + .36, .16, d + .36, 0, 6.78, -d / 2, WHITE); for (const s of [-1, 1]) k.box(.4, 6.0, .14, s * (W / 2 - .2), .16, .04, WHITE);
  for (const x of [-2.9, 0, 2.9]) k.window(x, 4.35, 0, 1.3, 1.35, { ...f, frame: WHITE, flowers: x ? null : ['#ffd23f', '#ff6f5f', '#ffffff'] });
  // shop windows with shelves of food behind the glass
  for (const x of [-2.65, 2.65]) { k.box(3.1, .55, .16, x, .16, .06, '#2f7f78', { bev: .03 }); k.window(x, .75, 0, 2.85, 1.95, { ...f, bars: [1, 0], curtain: false, t: .13 }); const col = ['#e8503a', '#ffb52e', '#8cc545', '#f07f2e', '#d8d04a', '#a85cc0']; for (let j = 0; j < 2; j++) { k.box(2.7, .06, .16, x, .98 + j * .8, .10, '#c99a68', { bev: 0 }); for (let i = 0; i < 9; i++) if (Math.abs(i - 4) > .5) k.ball(.125, x - 1.2 + i * .3, 1.15 + j * .8, .11, col[(Math.floor(i / 2) + j * 3 + (x > 0 ? 2 : 0)) % 6], 8); } }
  doorway(k, 0, .16, 0, 1.6, 2.5, WHITE, 3); k.box(2.2, .1, 1.0, 0, .1, .6, '#c65b4a', { bev: .04 });
  // awning
  const n = 18, aw = W - .5; k.at(0, 3.85, .02, 0, q => { for (let i = 0; i < n; i++) { const c = i % 2 ? WHITE : '#3f9c52', w = aw / n, x = -aw / 2 + (i + .5) * w; q.box(w + .002, .05, 1.75, x, 0, .86, c, { bev: 0 }); } }, .42); for (let i = 0; i < n; i++) { const c = i % 2 ? WHITE : '#3f9c52', w = aw / n, x = -aw / 2 + (i + .5) * w; k.plate([[x - w / 2, 0], [x - w * .28, -.13], [x, -.18], [x + w * .28, -.13], [x + w / 2, 0], [x + w / 2, .22], [x - w / 2, .22]].map(([a, b]) => [a, b + 3.0]), 1.62, .03, c); } for (const s of [-1, 1]) k.bar([s * (aw / 2 - .1), 3.05, 1.6], [s * (aw / 2 - .1), 3.05, .05], .03, STEEL, 6);
  // the sign: a basket with an apple, bread and a carrot
  k.disc(1.12, 0, 7.95, .22, '#ffc83a', 28); k.at(0, 7.95, .21, 0, q => q.lathe([[1.12, -.2], [1.12, 0]], 28, 0, 0, 0, '#e29a24'), PI / 2);
  k.at(0, 7.85, .23, 0, q => { q.plate([[-.62, -.05], [-.5, -.66], [.5, -.66], [.62, -.05]], .05, .05, '#b9763c', { kind: PLANKS }); q.box(1.36, .12, .1, 0, -.08, .04, '#d99a58', { bev: .03 }); q.ball(.27, -.28, .22, .05, '#e23b30', 12); q.bar([-.28, .46, .05], [-.2, .62, .05], .025, '#6b4a2e', 5); q.ball(.09, -.12, .56, .05, '#5fab3c', 7); q.at(.16, .06, .03, 0, e => e.lathe([[0, 0], [.13, .05], [.15, .5], [0, .66]], 10, 0, 0, 0, '#d99a4e'), 0, -.15); q.at(.44, .06, .05, 0, e => { e.lathe([[0, -.1], [.1, .28], [0, .36]], 8, 0, 0, 0, '#f07f2e'); e.ball(.09, 0, .42, 0, '#4f9a35', 6); }, 0, -.3); });
  // crates outside
  const crate = (x, z, c, s) => k.at(x, .13, z, 0, q => { q.box(1.2, .5, .8, 0, 0, 0, '#c08a55', { kind: PLANKS }); q.at(0, .5, 0, 0, e => { e.box(1.24, .34, .84, 0, 0, 0, '#d09a62', { kind: PLANKS }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) e.ball(s, -.42 + i * .28, .38 + ((i + j) % 2) * .05, -.25 + j * .25, c[(i + j) % c.length], 8); }, .22); });
  crate(-3.5, .85, ['#e23b30', '#e8503a'], .16); crate(-2.15, .85, ['#f58a2a', '#ffa23c'], .16); crate(2.15, .85, ['#8cc545', '#74b843'], .16); crate(3.5, .85, ['#ffd23f', '#f7c52e'], .15);
  for (const s of [-1, 1]) k.at(s * W / 2, 0, -d / 2, s * PI / 2, q => { q.window(-1.3, 4.35, 0, 1.2, 1.35, f); q.window(1.3, 4.35, 0, 1.2, 1.35, f); q.window(1.2, 1.1, 0, 1.6, 1.6, f); }); lantern(k, -1.15, 2.05, 0); lantern(k, 1.15, 2.05, 0);
  return whole(k, mat, { left: leaf(mat, -.4, .16, 0, .8, 2.48, '#2f7f78', -1, { glass: true, lamp: 3 }), main: leaf(mat, .4, .16, 0, .8, 2.48, '#2f7f78', 1, { glass: true, lamp: 3 }) }, [0, 1.7]);
}
// ---------- the school: a clock, a bell, two rows of big windows
function school(mat) {
  const k = new Kit(), wall = '#f2c27c', roof = '#3f8f8a', d = 6.8, f = { frame: WHITE, lamp: 4 }, ring = [];
  k.box(12.2, .5, d + .2, 0, 0, -d / 2, '#c9c0b2', { kind: STONE }); k.box(12, 5.9, d, 0, .4, -d / 2, wall, { kind: BRICK, bev: .04 }); k.box(12.1, .2, d + .1, 0, 3.4, -d / 2, WHITE); k.gable(12, d, 2.4, 0, 6.3, -d / 2, roof, { wall, kind: BRICK, ridge: '#357a76' });
  // the middle part stands out
  k.box(4.2, 6.9, 1.5, 0, .4, -.1, wall, { kind: BRICK, bev: .04 }); k.box(4.3, .2, 1.6, 0, 3.7, -.1, WHITE); for (const s of [-1, 1]) k.box(.3, 6.9, .12, s * 2.0, .4, .66, WHITE); k.at(0, 7.2, -1.55, PI / 2, q => q.gable(4.4, 4.2, 1.9, 0, 0, 0, roof, { wall: CREAM, ridge: '#357a76', out: .35, side: .3 }));
  k.box(2.9, .2, .5, 0, 3.55, .8, WHITE); doorway(k, 0, .4, .65, 2.1, 2.6, WHITE, 4); for (let i = 0; i < 2; i++) k.box(3.4 - i * .3, .2, 1.5 - i * .45, 0, i * .2, 1.4 - i * .22, '#d2cabb', { bev: .04 }); for (const s of [-1, 1]) { k.box(.4, .75, 1.35, s * 1.85, 0, 1.3, '#e2d8c6', { kind: STONE }); k.ball(.24, s * 1.85, .95, 1.75, GOLD, 12); lantern(k, s * 1.4, 2.3, .65); }
  // clock
  k.at(0, 6.0, .68, 0, q => { q.disc(.82, 0, 0, .06, '#e2574a', 28); q.at(0, 0, .06, 0, e => e.lathe([[.82, -.12], [.82, 0]], 28, 0, 0, 0, '#c8463c'), PI / 2); q.disc(.66, 0, 0, .075, '#fffdf6', 28, {}); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; q.at(sin(a) * .54, cos(a) * .54, .08, 0, e => e.box(i % 3 ? .035 : .07, .11, .02, 0, -.055, 0, DARK, { bev: 0 }), 0, -a); } });
  const hand = (l, w, z) => { const q = new Kit(); q.box(w, l, .025, 0, -.07, 0, DARK, { bev: .008 }); const o = q.mesh(mat, false); o.position.set(0, 6.0, .68 + z); return o; }, hour = hand(.36, .075, .10), minute = hand(.52, .055, .13);
  // the bell in its little tower
  const X = 0, Z = -d / 2, Y = 9.0; k.box(1.7, 1.0, 1.7, X, 8.3, Z, WHITE); k.box(1.9, .14, 1.9, X, 9.3, Z, WHITE); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(.16, 1.35, .16, X + a * .7, Y + .4, Z + b * .7, WHITE); k.hip(1.5, 1.5, 1.2, X, Y + 1.9, Z, roof, { out: .25, ridge: '#357a76' }); k.ball(.13, X, Y + 3.18, Z, GOLD, 10);
  const bk = new Kit(); bk.lathe([[.44, -.75], [.36, -.62], [.30, -.3], [.2, -.1], [0, -.04]], 16, 0, 0, 0, GOLD); bk.lathe([[0, -.5], [.28, -.6], [.40, -.75]], 16, 0, 0, 0, '#a87a1e'); bk.ball(.1, 0, -.78, 0, DARK, 8); const bell = bk.mesh(mat); bell.position.set(X, Y + 1.72, Z);
  for (const s of [-1, 1]) { for (const x of [3.0, 4.9]) { k.window(s * x, 1.2, 0, 1.45, 1.75, { ...f, bars: [1, 2] }); k.window(s * x, 4.1, 0, 1.45, 1.6, { ...f, bars: [1, 2] }); } k.at(s * 6, 0, -d / 2, s * PI / 2, q => { for (const x of [-2, 0, 2]) { q.window(x, 1.2, 0, 1.3, 1.75, { ...f, bars: [1, 2] }); q.window(x, 4.1, 0, 1.3, 1.6, { ...f, bars: [1, 2] }); } q.window(0, 6.8, 0, .8, .8, f); }); hedge(k, s * 4.1, .5, 3.4, .5, .6); }
  // paper stars and hearts that the children stuck on the windows
  ['#e8503a', '#ffb52e', '#4f9ad8', '#8cc545', '#ff8fb0', '#a85cc0'].forEach((c, i) => { const x = [-5.2, -4.6, -2.7, 2.8, 4.7, 5.3][i], L = []; for (let j = 0; j < 10; j++) { const a = j / 10 * PI * 2, q = j % 2 ? .09 : .2; L.push([x - sin(a) * q, 1.62 + (i % 2) * .3 + cos(a) * q]); } k.plate(L, .075, 0, c); });
  const g = whole(k, mat, { left: leaf(mat, -.525, .4, .65, 1.05, 2.58, '#3f7fc4', -1, { pane: true, lamp: 4 }), main: leaf(mat, .525, .4, .65, 1.05, 2.58, '#3f7fc4', 1, { pane: true, lamp: 4 }) }, [0, 2.9]); g.add(hour, minute, bell); g.userData.bell = bell; g.userData.time = h => { hour.rotation.z = -h / 12 * PI * 2; minute.rotation.z = -(h % 1) * PI * 2; }; g.userData.time(9.0); return g;
}
// ---------- the hospital: white and blue, always lit at night. A roof on posts where the ambulance stops
function hospital(mat) {
  const k = new Kit(), wall = '#f3f7fa', blue = '#4d9fd6', pale = '#cfe5f2', d = 7.0, f = { frame: '#dfe9f0', lamp: 5 };
  k.box(8.6, .4, d + .2, 1.1, 0, -d / 2, '#c2c8cc', { kind: STONE }); k.box(8.4, 8.6, d, 1.1, .3, -d / 2, wall, { bev: .12 }); for (const y of [3.35, 6.05]) k.box(8.5, .34, d + .1, 1.1, y, -d / 2, blue, { bev: .05 }); k.box(8.7, .5, d + .3, 1.1, 8.75, -d / 2, blue, { bev: .08 }); k.box(8.1, .12, d - .3, 1.1, 9.2, -d / 2, '#d5dde2');
  for (const y of [4.05, 6.75]) for (const x of [-1.9, .1, 2.1, 4.1]) k.window(x, y, 0, 1.35, 1.5, { ...f, bars: [1, 0] });
  // the way in: glass, under a round roof
  k.box(4.5, 3.0, 1.1, 1.1, .25, .5, '#ffffff', { bev: .08 }); k.box(5.1, .28, 2.5, 1.1, 3.2, 1.1, blue, { bev: .1 }); for (const s of [-1, 1]) { k.tube(.13, 3.1, 1.1 + s * 2.15, .13, 2.0, '#ffffff', 12); k.window(1.1 + s * 1.62, .55, 1.05, .85, 2.2, { ...f, bars: [0, 1], curtain: false }); } doorway(k, 1.1, .25, 1.05, 2.0, 2.5, '#ffffff', 5); k.box(2.6, .12, 1.0, 1.1, .1, 1.7, '#8fb7cc', { bev: .04 });
  k.window(4.35, 1.05, 0, 1.3, 1.7, { ...f, bars: [1, 0] });
  // a large heart with a plaster on it: here people get well
  const heart = (s, n = 26) => { const L = []; for (let i = 0; i < n; i++) { const t = i / n * PI * 2; L.push([-(16 * sin(t) ** 3) / 16 * s, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 16 * s]); } return L; };
  k.at(1.1, 4.75, .1, 0, q => { q.at(0, -.75, 1.15, 0, e => { e.plate(heart(1.02), 0, .18, '#ffffff', { side: '#d5dde2' }); e.plate(heart(.86), .03, .03, '#f0566a'); e.at(0, .08, .05, 0, h => { h.box(1.0, .30, .05, 0, -.15, 0, '#f7d3a6', { bev: .024 }); h.box(.32, .30, .02, 0, -.15, .035, '#fff1dc', { bev: 0 }); for (const x of [-.36, -.28, .28, .36]) h.box(.03, .03, .01, x, -.015, .03, '#c99a68', { bev: 0 }); }, 0, .5); }); });
  k.at(4.35, 9.3, -.9, 0, q => { q.box(1.9, 1.9, .24, 0, .35, 0, '#2f7fc0', { bev: .08 }); q.box(.2, .45, .16, -.6, 0, 0, STEEL); q.box(.2, .45, .16, .6, 0, 0, STEEL); for (const s of [-1, 1]) q.box(.28, 1.2, .06, s * .36, .7, .13, '#ffffff', { bev: .02, kind: PLAIN }); q.box(.5, .27, .06, 0, 1.17, .13, '#ffffff', { bev: .02 }); }); // the letter that shows the way to a hospital
  // where the ambulance stops
  k.box(3.3, .06, 7.0, -4.75, 0, -2.6, '#7d838c', { bev: 0, topKind: 5 }); k.box(3.5, .26, 5.2, -4.8, 3.6, -2.6, blue, { bev: .08 }); k.box(3.3, .05, 5.0, -4.8, 3.56, -2.6, '#ffffff', { bev: 0 }); for (const z of [-.3, -4.9]) k.tube(.12, 3.6, -6.3, 0, z, '#ffffff', 10); for (let i = 0; i < 5; i++) k.box(.55, .02, .22, -4.75, .06, .4 - i * .001 - i * 1.3, '#ffffff', { bev: 0 }); k.at(-3.1, 0, -3.0, -PI / 2, q => { q.box(2.3, 2.7, .1, 0, .1, .02, blue, { bev: .03 }); for (const s of [-1, 1]) q.window(s * .52, .5, .08, .8, 1.9, { ...f, bars: [0, 0], curtain: false }); for (const x of [-2, 0, 2]) for (const y of [4.05, 6.75]) q.window(x, y, 0, 1.3, 1.5, { ...f, bars: [1, 0] }); });
  k.at(5.3, 0, -d / 2, PI / 2, q => { for (const x of [-2.1, 0, 2.1]) for (const y of [1.05, 4.05, 6.75]) q.window(x, y, 0, 1.3, y < 2 ? 1.7 : 1.5, { ...f, bars: [1, 0] }); }); k.box(1.6, .9, 1.4, -1.4, 9.3, -4.6, '#d5dde2', { bev: .06 }); for (let i = 0; i < 3; i++) k.box(1.2, .1, .05, -1.4, 9.5 + i * .2, -3.88, '#aab6be', { bev: 0 });
  hedge(k, 4.4, .6, 1.8, .5, .6); hedge(k, -2.1, .6, 1.3, .5, .6); pot(k, -.75, 2.6, '#ff8fb0', .9); pot(k, 2.95, 2.6, '#ffffff', .9);
  const slide = (s, x) => { const q = new Kit(); q.window(0, .08, 0, .84, 2.3, { bars: [0, 0], t: .08, lamp: 5, curtain: false, frame: '#dfe9f0' }); const o = q.mesh(mat); o.position.set(x, .25, 1.09); return { o, open: e => { o.position.x = x + s * e * .92; } }; }; // these doors slide to the sides
  return whole(k, mat, { left: slide(-1, .6), main: slide(1, 1.6) }, [1.1, 3.0]);
}
// ---------- the fire station: two large doors for the trucks, a tower, a light on the roof. The hall behind the doors is empty, so that a truck fits in: 3 wide, 3.3 high, 7 deep
export const HALL = [-3.35, .15]; // the middle of the two halls
function fire(mat) {
  const k = new Kit(), wall = '#c74a35', d = 7.2, f = { frame: WHITE, lamp: 6 }, H = 3.5, b = { kind: BRICK, bev: .04 }, L = -5.25;
  k.box(.35, H, d, L + .175, 0, -d / 2, wall, b); k.box(.5, H, d, -1.6, 0, -d / 2, wall, b); k.box(3.55, H, d, 3.475, 0, -d / 2, wall, b); k.box(7, H, .3, -1.75, 0, -d + .15, wall, b); k.box(6.9, H, .04, -1.75, 0, -d + .30, '#e9dcc8', { bev: 0 }); k.box(7, .06, d, -1.75, 0, -d / 2, '#a9adb2', { bev: 0, topKind: SLABS }); k.box(10.5, 3.3, d, 0, H, -d / 2, wall, b);
  for (const x of HALL) k.quad([[x - 1.4, .06, -d + .32], [x + 1.4, .06, -d + .32], [x + 1.4, H, -d + .32], [x - 1.4, H, -d + .32]], '#fff0c8', GLASS, 6, [[4.05, .7], [4.95, .7], [4.95, .9], [4.05, .9]]); // the lit back of the halls
  k.box(10.6, .24, d + .1, 0, 3.75, -d / 2, WHITE); k.box(10.8, .24, d + .3, 0, 6.7, -d / 2, WHITE); k.box(10.5, .45, d, 0, 6.9, -d / 2, wall, b); k.box(10.8, .14, d + .3, 0, 7.32, -d / 2, WHITE);
  for (const x of HALL) { for (const s of [-1, 1]) k.box(.2, H, .16, x + s * 1.6, 0, .04, WHITE); k.box(3.4, .24, .2, x, H - .02, .05, WHITE); }
  for (const x of [-4.2, -2.45, -.7, 1.05]) k.window(x, 4.5, 0, 1.1, 1.5, f);
  doorway(k, 2.75, .13, 0, 1.3, 2.4, WHITE, 6); k.box(1.9, .13, .7, 2.75, 0, .4, '#d2cabb'); k.window(4.25, 1.15, 0, .9, 1.35, f); lantern(k, 3.7, 2.6, 0);
  // the tower: hoses hang in it to dry
  k.box(2.76, 10.4, 2.9, 3.93, 0, -1.95, wall, b); k.box(2.9, .22, 3.1, 3.9, 6.9, -2.0, WHITE); k.box(2.95, .24, 3.15, 3.9, 10.3, -2.0, WHITE); for (const [a, e] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(.24, 1.5, .24, 3.9 + a * 1.15, 10.5, -2.0 + e * 1.25, WHITE); k.hip(2.7, 2.9, 1.5, 3.9, 12.1, -2.0, '#4a5662', { out: .3, ridge: '#3b4650' }); k.box(2.2, .5, 2.4, 3.9, 10.5, -2.0, wall, b);
  k.at(3.9, 0, -.50, 0, q => { q.window(0, 7.7, 0, 1.0, 1.7, f); }); k.at(5.31, 0, -2.0, PI / 2, q => { q.window(0, 7.7, 0, 1.0, 1.7, f); q.window(0, 4.5, 0, 1.0, 1.5, f); }); k.at(5.25, 0, -5.4, PI / 2, q => { q.window(0, 4.5, 0, 1.3, 1.5, f); q.window(0, 1.15, 0, 1.3, 1.5, f); }); k.at(L, 0, -d / 2, -PI / 2, q => { for (const x of [-2.2, 0, 2.2]) q.window(x, 4.5, 0, 1.2, 1.5, f); });
  // the sign: a helmet and a drop of water
  k.at(-1.6, 5.5, .04, 0, q => { q.at(0, 2.75, 0, 0, e => { e.disc(1.05, 0, 0, .12, '#ffc83a', 28); e.at(0, 0, .12, 0, h => h.lathe([[1.05, -.25], [1.05, 0]], 28, 0, 0, 0, '#e29a24'), PI / 2); const D = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * PI; D.push([cos(a) * .58, sin(a) * .62 - .1]); } e.plate(D, .2, .08, '#d8322f'); e.box(1.55, .17, .12, 0, -.24, .2, '#b8241f', { bev: .05 }); e.box(.13, .66, .08, 0, -.08, .2, '#ffdf7a', { bev: .03 }); e.plate([[-.2, .05], [0, -.12], [.2, .05], [.2, .32], [-.2, .32]], .27, .06, '#fff4dc'); }); }); k.box(.3, .5, .2, -1.6, 7.1, -.05, WHITE);
  k.at(1.9, 7.46, -1.0, 0, q => { q.tube(.24, .12, 0, 0, 0, DARK, 12); q.lathe([[.2, .12], [.2, .38], [.12, .5], [0, .52]], 12, 0, 0, 0, '#ff5a3c', { kind: BULB, lamp: 13 }); });
  const doors = { main: leaf(mat, 2.75, .13, 0, 1.27, 2.38, '#d8322f', -1, { pane: true, lamp: 6 }) }; HALL.forEach((x, i) => { const q = new Kit(); q.box(3.02, H - .02, .1, 0, 0, 0, '#d8322f', { kind: RIBS, bev: .02 }); for (const s of [-1, 0, 1]) q.window(s * .95, 2.0, .05, .68, .62, { bars: [0, 0], t: .07, lamp: 6, curtain: false, sill: WHITE }); for (const y of [.55, 1.15]) q.box(2.9, .05, .04, 0, y, .055, '#a82420', { bev: 0 }); q.box(.5, .08, .1, 0, .3, .08, STEEL); const o = q.mesh(mat); o.position.set(x, .06, -.10); doors['hall' + (i + 1)] = { o, open: e => { o.position.y = .06 + e * 3.2; o.scale.y = 1 - e * .82; } }; }); // it rolls up behind the wall
  return whole(k, mat, doors, [2.75, 1.6]);
}
export const HOUSES = { home1, school, fire, hospital, shop, home2 };
