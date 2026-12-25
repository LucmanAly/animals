// The people of the town. Somebody is a head and a body on the same bones (making/sculpt/people.h), with a colour for skin, hair and clothes.
//   const p = await Person.make('woman', { job: 'doctor', skin: 3, hair: 'black' }); scene.add(p.root); p.place(x, z, yaw); every moment: p.update(dt, t)
//   await p.go(x, z, speed)        walks there        p.face = angle           turns on the spot
//   p.wave(seconds)                                   p.sit({ x, y, z, yaw })  stands in front of a seat, sits down;  await p.rise()
//   p.carry(object, width)         in both hands;     p.carry(null)            p.lead(child)  walks hand in hand;  p.letGo()
//   p.look = {x, y, z} or a person                    p.p.jaw, p.p.smile, p.p.brow  0 to 1
// Feet never slide: a foot that stands keeps its spot in the world, and the leg is bent to reach it. Hands that hold something work the same way.
import * as T from 'three';
import { getJSON, picture, parse, studio, plain, clamp, lerp, ease, turn, eyeParts, sizes, SIZE } from '../core.js';
const { sin, cos, PI, min, max, abs, hypot, atan2, exp, sqrt, random, acos } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

// ---------- who there is. size: how much larger than sculpted. eye: the same numbers as EYEP in making/sculpt/peoplelist.h. lids: how far they are open is sculpted
const GROWN = { at: [0.0610, 1.7869, 0.1081], r: 0.0367, turn: .03 }, SMALL = { at: [0.0598, 1.1575, 0.0970], r: 0.0394, turn: .03 }, TINY = { at: [0.0558, 0.7360, 0.0874], r: 0.0372, turn: .03 };
export const PEOPLE = {
  man: { head: 'h_man', body: 'b_man', size: 1.10, skin: 1, hair: 'brown', cloth: '#5c9bd6', eye: GROWN, iris: 'brown' },
  woman: { head: 'h_woman', body: 'b_woman', size: 1.04, skin: 1, hair: 'dark', cloth: '#f0806c', eye: GROWN, iris: 'green' },
  grandfather: { head: 'h_gpa', body: 'b_gpa', size: 1.06, skin: 1, hair: 'white', cloth: '#5f8f6a', eye: GROWN, iris: 'blue', stoop: .07, pace: .85, glasses: '#5a3a28' },
  grandmother: { head: 'h_gma', body: 'b_gma', size: 1.00, skin: 1, hair: 'grey', cloth: '#d9839c', eye: GROWN, iris: 'hazel', stoop: .06, pace: .85, glasses: '#b0483f' },
  boy: { head: 'h_boy', body: 'b_boy', size: 1.16, skin: 1, hair: 'brown', cloth: '#f2b431', eye: SMALL, iris: 'brown' },
  girl: { head: 'h_girl', body: 'b_girl', size: 1.12, skin: 1, hair: 'dark', cloth: '#5a86c8', eye: SMALL, iris: 'green' },
  baby: { head: 'h_baby', body: 'b_baby', size: 1.06, skin: 1, hair: 'brown', cloth: '#ffd98a', eye: TINY, iris: 'brown', wide: 1.25 },
};
// other faces for grown-ups: { ...FACES.man2 } as the o of make(). A headscarf takes its colour from hair
export const FACES = { man2: { head: 'h_man2', skin: 4, hair: 'black', iris: 'brown' }, woman2: { head: 'h_woman2', skin: 4, hair: 'black', iris: 'brown' }, scarf: { head: 'h_scarf', skin: 2, hair: '#7fb8b0', iris: 'brown' } };
export const SKIN = ['#fffaf6', '#fae6d8', '#dcb18c', '#b98560', '#8f5f41', '#6b442f'].map(c => new T.Color(c)); // times the light skin of the sculpt
export const HAIR = { black: '#2a2220', dark: '#4a3226', brown: '#7a5236', fair: '#d8aa62', red: '#b5623a', grey: '#c4c2c0', white: '#f4f1ec' };
// clothes for work: they fit every grown-up. hat: helmet or cap, put on with p.wear(true)
export const JOBS = { shopkeeper: { body: 'b_shop', cloth: '#4f9f62' }, teacher: { body: 'b_teach', cloth: '#e0a03c' }, doctor: { body: 'b_doctor', cloth: '#8fc3ea' }, nurse: { body: 'b_nurse', cloth: '#58b8b0' }, firefighter: { body: 'b_fire', hat: 'helmet' }, driver: { body: 'b_driver', cloth: '#3f5f96', hat: 'cap' } };
const IRIS = { brown: ['#4a2a16', '#8a5a34', '#1c0d06'], hazel: ['#6a5024', '#a88a4a', '#2a1c0a'], blue: ['#3f6f9c', '#8fc0e2', '#17324c'], green: ['#4c7a4c', '#96bd84', '#1c351c'] };

// ---------- loading. The pictures of a part are shared by everybody who wears it
const packs = {}; export const part = n => packs[n] ||= (async () => { const [, glb, c, d] = await getJSON(`models/p/${n}.json`, SIZE[n] || 2.4e5), [a, b] = await Promise.all([picture(c, true), picture(d, false)]); return { glb, a, b }; })();
export async function forgetPeople() { for (const k in packs) { const p = await packs[k].catch(() => 0); delete packs[k]; for (const t of p ? [p.a, p.b] : []) { t.dispose(); t.source.data = null; } } for (const k in irises) { irises[k].map.dispose(); irises[k].dispose(); delete irises[k]; } }
const irises = {};
function cloth(p, skin, dye) { // the material of the animals, and two colours: r of the points says where skin is, b where the dye goes
  const m = studio(p.a, p.b), u = m.userData.u = { uSkin: { value: skin }, uDye: { value: dye } }, old = m.onBeforeCompile;
  m.onBeforeCompile = s => { old(s); Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('vec4 det;', 'vec4 det;uniform vec3 uSkin,uDye;').replace('if(uTint.w>0.)', 'diffuseColor.rgb*=mix(vec3(1.),uSkin,min(1.,vColor.r*2.))*mix(vec3(1.),uDye,min(1.,vColor.b*2.));if(uTint.w>0.)'); }; m.customProgramCacheKey = () => 'person'; return m;
}
function eyes(L, name, lid) {
  const M = irises[name] ||= new T.MeshStandardMaterial({ map: eyeParts.iris(IRIS[name], .60), roughness: .08, envMapIntensity: 1.3 }), skin = plain(lid, { side: T.DoubleSide, roughness: .55 }), out = [];
  for (const s of [1, -1]) { const o = new T.Group(), ball = new T.Mesh(eyeParts.ball, M), cap = new T.Mesh(eyeParts.lid, skin); o.add(ball, cap); for (const [q, x, y] of [[.15, -.22, .30], [.06, .22, -.20]]) { const d = new T.Mesh(eyeParts.dot, eyeParts.wet); d.scale.set(q, q * 1.1, .03); d.position.set(x, y, sqrt(1 - x * x - y * y)); d.lookAt(d.position.x * 3, d.position.y * 3, d.position.z * 3); o.add(d); }
    o.scale.setScalar(L.r); o.rotation.y = L.turn * s; o.userData = { ball, lid: cap, s }; o.traverse(m => { m.frustumCulled = false; }); out.push(o); } return out;
}

function glasses(L, col, from) { // two rings, a bridge and the sides
  const g = new T.Group(), m = plain(col, { roughness: .35 }), [x, y, z] = L.at, r = L.r * 1.36, Z = z + L.r * 1.02, bar = (a, b, w) => { const o = new T.Mesh(new T.CylinderGeometry(w, w, a.distanceTo(b), 6), m); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize()); g.add(o); };
  for (const s of [1, -1]) { const o = new T.Mesh(new T.TorusGeometry(r, .0032, 6, 28), m); o.position.set(x * s, y - .002, Z - .006); o.rotation.y = .12 * s; o.scale.y = .88; g.add(o); bar(V(s * (x + r), y + .004, Z - .011), V(s * .142, y + .010, z - .125), .0030); } bar(V(-(x - r) - .001, y + .006, Z), V(x - r + .001, y + .006, Z), .0032); g.position.copy(from).negate(); g.traverse(o => { o.frustumCulled = false; }); return g;
}

// hats, in the space of the head: 0 chin, .5 top of the skull
const lathe = (P, m, n = 32) => new T.Mesh(new T.LatheGeometry(P.map(p => new T.Vector2(...p)), n), m); export const HATS = {
  helmet() { const g = new T.Group(), red = plain('#e2392f', { roughness: .28, side: T.DoubleSide }), light = plain('#f6d24a', { roughness: .35 }), o = lathe([[.250, .375], [.254, .40], [.250, .47], [.226, .555], [.170, .615], [.090, .648], [0, .656]], red); o.scale.z = 1.12; o.position.z = -.03; g.add(o);
    const brim = lathe([[.246, .400], [.262, .388], [.300, .366], [.312, .356], [.308, .350], [.262, .370], [.246, .378]], red); { const p = brim.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), r = hypot(p.getX(i), z); if (z < 0) { const k = (r - .246) / .066 * (-z / r); p.setZ(i, z - k * .055); p.setY(i, p.getY(i) - k * .030); } } brim.geometry.computeVertexNormals(); } brim.scale.z = 1.10; brim.position.z = -.03; g.add(brim);
    const band = lathe([[.2535, .405], [.258, .408], [.257, .432], [.2525, .434]], light); band.scale.z = 1.12; band.position.z = -.03; g.add(band); const ridge = new T.Mesh(new T.TorusGeometry(.262, .013, 8, 28, PI), red); ridge.rotation.y = PI / 2; ridge.position.set(0, .392, -.03); ridge.scale.set(1.09, 1, 1); g.add(ridge); return g; },
  cap() { const g = new T.Group(), navy = plain('#2f4468', { roughness: .8, side: T.DoubleSide }), dark = plain('#1d2636', { roughness: .35, side: T.DoubleSide }), o = lathe([[.226, .420], [.230, .470], [.262, .530], [.264, .545], [.240, .566], [.120, .584], [0, .586]], navy); o.scale.z = 1.12; o.position.z = -.03; o.rotation.x = -.05; g.add(o); const b = lathe([[.2275, .418], [.233, .420], [.234, .458], [.230, .461]], dark); b.scale.z = 1.12; b.position.z = -.03; g.add(b);
    const s = new T.PlaneGeometry(1, 1, 24, 5), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i) + .5, a = lerp(-1.02, 1.02, u), r = .222 + v * .098 * sin(PI * u) ** .6; p.setXYZ(i, sin(a) * r, .426 - (r - .222) * .55 - sin(a) ** 2 * .030, cos(a) * r * 1.12 - .03); } s.computeVertexNormals(); g.add(new T.Mesh(s, dark)); return g; } };

// hair under a hat lies flat on the skull: the points of the head without and with a hat
const SKULL = { boy: [1.012, .010, .680], girl: [1.012, .010, .680], baby: [.612, .008, .620] }, skull = kind => SKULL[kind] || [1.612, .014, .735]; // where the head of the sculpt sits, and how large it is
function flatten(head, [hy, hz, hs]) { const g = head.geometry; if (g.attributes.position.isInterleavedBufferAttribute) g.setAttribute('position', g.attributes.position.clone()); const p = g.attributes.position, c = g.attributes.color, k = head.skeleton.boneInverses[0].elements[0], a = p.array.slice(); for (let i = 0; i < p.count; i++) { if (c.getZ(i) < .4) continue; const x = p.getX(i) * k / hs, y = (p.getY(i) * k - hy) / hs, z = (p.getZ(i) * k - hz) / hs; if (y < .37) continue; const dy = y - .302, dz = z + .026, d = hypot(x / .186, dy / .206, dz / .214); if (d <= 1) continue; const q = lerp(1, 1 / d, ease(.37, .43, y)); p.setXYZ(i, x * q * hs / k, ((.302 + dy * q) * hs + hy) / k, ((dz * q - .026) * hs + hz) / k); } const b = p.array.slice(); return [a, b]; }

// ---------- small tools for bones that all look straight ahead when they rest
const X = V(), Y = V(), Z = V(), m0 = new T.Matrix4(), m1 = new T.Matrix4(), qa = new T.Quaternion(), va = V(), vb = V(), vc = V(), vd = V(), up = V(0, 1, 0); // up
// the turn that brings the frame (along, side) to rest: b.f = the inverse of the frame at rest
const frame = (m, d, s) => { X.copy(d).normalize(); Y.copy(s).addScaledVector(X, -s.dot(X)); if (Y.lengthSq() < 1e-8) Y.set(0, 0, 1).addScaledVector(X, -X.z); Y.normalize(); Z.crossVectors(X, Y); return m.makeBasis(X, Y, Z); };
const rest = (d, s) => new T.Matrix4().copy(frame(m0, d, s)).transpose();
const aim = (q, d, s, back) => q.setFromRotationMatrix(m1.multiplyMatrices(frame(m0, d, s), back));
// where an elbow or a knee is: from a to t, two bones long l1 and l2, bent towards pole. Too far is brought nearer
function bend(a, t, l1, l2, pole, mid) {
  vd.subVectors(t, a); let d = vd.length() || 1e-5; const m = (l1 + l2) * .9985; if (d > m) { t.copy(a).addScaledVector(vd, m / d); vd.multiplyScalar(m / d); d = m; } const n = abs(l1 - l2) * 1.02 + .02; if (d < n) { t.copy(a).addScaledVector(vd, n / d); vd.multiplyScalar(n / d); d = n; }
  vd.divideScalar(d); const u = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = sqrt(max(0, l1 * l1 - u * u)); vc.copy(pole).addScaledVector(vd, -pole.dot(vd)); if (vc.lengthSq() < 1e-7) vc.set(0, 0, 1); vc.normalize(); return mid.copy(a).addScaledVector(vd, u).addScaledVector(vc, h);
}
const SIDES = [['L', 1], ['R', -1]], near = (v, to, k) => v + (to - v) * k;

// how far the leg is hidden under the skirt of somebody who sits: from here (measure of the sculpt) up it is made thinner
const SKIRTS = { b_gma: .41, b_girl: .50, b_shop: .74, b_doctor: 9 }, toBody = (v, m) => v.applyMatrix4(m);
export class Person {
  // o: job, head, body, size, skin (0 light .. 5 dark, or a colour), hair, cloth, iris
  static async make(kind, o = {}) {
    const K = { ...PEOPLE[kind], ...JOBS[o.job], ...FACES[o.face], ...o }, b = new Person(), [hp, bp] = await Promise.all([part(K.head), part(K.body)]), [hs, bs] = await Promise.all([parse(hp.glb), parse(bp.glb)]); b.kind = kind; b.K = K; b.scale = K.size;
    const skin = typeof K.skin === 'number' ? SKIN[K.skin].clone() : new T.Color(K.skin), hair = new T.Color(HAIR[K.hair] || K.hair); b.root = new T.Group(); b.root.add(bs); b.b = {}; let body, head; bs.traverse(n => { if (n.isSkinnedMesh) body = n; if (n.isBone) b.b[n.name] = n; }); hs.traverse(n => { if (n.isSkinnedMesh) head = n; });
    body.material = cloth(bp, skin, new T.Color(K.cloth || '#ffffff')); head.material = cloth(hp, skin, hair); body.parent.add(head); head.bind(new T.Skeleton(head.skeleton.bones.map(n => b.b[n.name]), head.skeleton.boneInverses), head.bindMatrix); b.meshes = [body, head]; for (const m of b.meshes) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; }
    // the joints at rest, in the measures of the sculpt
    bs.updateMatrixWorld(true); const J = b.J = {}; for (const n in b.b) { J[n] = b.b[n].getWorldPosition(V()); b.b[n].userData.at = b.b[n].position.clone(); }
    const lid = skin.clone().multiply(new T.Color('#ecbfa4')); b.eyes = eyes(K.eye, K.iris, lid); b.eyes.forEach((e, i) => { const s = i ? -1 : 1; e.position.set(K.eye.at[0] * s, K.eye.at[1], K.eye.at[2]).sub(J.head); b.b.head.add(e); });
    if (K.glasses) b.b.head.add(glasses(K.eye, K.glasses, J.head));
    if (K.hat) b.crown(K.hat);
    b.L = { up: J.armL.distanceTo(J.foreL), low: J.foreL.distanceTo(J.handL), leg: J.legL.distanceTo(J.shinL), shin: J.shinL.distanceTo(J.footL), hip: J.hips.y, foot: J.footL.y }; b.L.reach = b.L.up + b.L.low; b.L.tall = b.L.leg + b.L.shin;
    { const p = body.geometry.attributes.position, u = body.skeleton.boneInverses[0].elements[0]; let a = 0, z = 0; for (let i = 0; i < p.count; i++) if (p.getY(i) * u < .02 && p.getX(i) > 0) { const d = p.getZ(i) * u - J.footL.z; a = max(a, d); z = max(z, -d); } b.sole = { toe: a - .022, heel: z - .014 }; } // the foot rolls over these two points of its own shoe
    { const g = body.geometry, I = g.index.array, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, N = body.skeleton.bones.map(n => /thumb/.test(n.name) ? 1 : /fing|tip/.test(n.name) ? 2 : 0), main = i => { let q = 0, w = 0; for (let j = 0; j < 4; j++) if (sw.getComponent(i, j) > w) { w = sw.getComponent(i, j); q = si.getComponent(i, j); } return N[q]; }, keep = []; for (let i = 0; i < I.length; i += 3) { const m = main(I[i]) | main(I[i + 1]) | main(I[i + 2]); if (m !== 3) keep.push(I[i], I[i + 1], I[i + 2]); } if (keep.length < I.length) g.setIndex(keep); } // no skin between a thumb and a finger tip
    b.R = {}; for (const [n, s] of SIDES) { const a = J['arm' + n], e = J['fore' + n], w = J['hand' + n], d1 = e.clone().sub(a), d2 = w.clone().sub(e), pole = V(.25 * s, 0, -1), thumb = V(-.10 * s, 0, 1); b.R['arm' + n] = rest(d1, pole); b.R['fore' + n] = rest(d2, thumb); b.R['hand' + n] = rest(d2, thumb); const k = J['shin' + n]; b.R['leg' + n] = rest(k.clone().sub(J['leg' + n]), V(0, 0, 1)); b.R['shin' + n] = rest(J['foot' + n].clone().sub(k), V(0, 0, 1)); }
    b.x = b.z = b.yaw = 0; b.speed = 0; b.want = 0; b.phase = 0; b.seed = random() * 50; b.H = () => 0; b.pos = V(); b.lift = 0; b.p = { jaw: 0, smile: .5, brow: 0, nod: 0, look: 0, tilt: 0, sit: 0, wave: 0, carry: 0, duck: 0, lean: K.lean || 0 }; b.q = { ...b.p }; b.gz = { x: 0, y: 0, tx: 0, ty: 0, t: 1, bl: 2, shut: 0, sleep: 0 }; b.hold = {}; b.turned = { x: 0, y: 0 };
    b.feet = SIDES.map(([n, s]) => ({ n, s, x: 0, z: 0, yaw: 0, u: 1, pitch: 0, y: 0 })); b.arms = SIDES.map(([n, s]) => ({ n, s, t: V(), pole: V(), thumb: V(), along: V(), curl: .3, k: 0, grip: V() })); b.place(0, 0, 0); return b;
  }
  place(x, z, yaw = 0) { this.x = x; this.z = z; this.yaw = yaw; this.y = this.H(x, z); this.speed = 0; this.to = null; for (const f of this.feet) { const q = this.neutral(f); f.x = q[0]; f.z = q[1]; f.yaw = yaw; f.u = 1; f.pitch = 0; f.y = 0; } this.fresh = true; return this; }
  neutral(f, x = this.x, z = this.z, yaw = this.yaw, ahead = 0) { const w = this.J.footL.x * f.s * this.scale * (this.K.wide || 1); return [x + cos(yaw) * w + sin(yaw) * ahead, z - sin(yaw) * w + cos(yaw) * ahead]; }
  get walkSpeed() { return this.K.pace || 1.15 * sqrt(this.L.tall * this.scale / 1); }
  go(x, z, sp = 1) { this.stopGo?.(); return new Promise(f => { this.to = { x, z, sp, f }; this.stopGo = () => { this.to = null; this.stopGo = null; f(); }; }); }
  wave(d = 2.6, side = -1) { this.waving = { s: 0, d, side }; return new Promise(f => { this.waving.f = f; }); }
  // o: an object held in both hands, w: how wide it is where the hands are. Its middle is put between them
  carry(o, w = .34, drop = 0) { if (this.load && this.load.o !== o) this.load.o.removeFromParent(); this.load = o ? { o, w, drop } : null; this.p.carry = o ? 1 : 0; if (o) this.root.add(o); }
  // hand in hand: the child walks beside, a little behind
  lead(c, side = -1) { this.child = c; this.leadSide = side; c.parentHand = this; this.p.duck = c.kind === 'baby' ? clamp((this.L.reach - .53) / .12 + (this.J.armL.y * this.scale - 1.40) / .16) : 0; } letGo() { this.p.duck = 0; if (this.child) { this.child.parentHand = null; this.child.follow = null; this.child.speed = 0; } this.child = null; }
  async sit(s) { const d = .30 * this.scale; if (hypot(s.x + sin(s.yaw) * d - this.x, s.z + cos(s.yaw) * d - this.z) > .1) await this.go(s.x + sin(s.yaw) * d, s.z + cos(s.yaw) * d); this.face = s.yaw; while (abs(turn(this.yaw, s.yaw)) > .06 || this.feet.some(f => f.u < 1)) await new Promise(f => { this.next = f; }); this.seat = { ...s, x0: this.x, z0: this.z }; this.drapeSeat(s); this.p.sit = 1; await this.until(() => this.q.sit > .985); }
  // skirts, coats and aprons lie over the thighs of somebody who sits: worked out once for a seat, mixed in with the sitting down
  drapeSeat(s) {
    if (!SKIRTS[this.K.body] || abs((this.draped ?? 9) - s.y) < .04) return; const b = this, B = b.b, J = b.J, m = b.meshes[0], g = m.geometry, p = g.attributes.position, was = b.q.sit, N = p.count, out = new Float32Array(N * 3), si = g.attributes.skinIndex, sw = g.attributes.skinWeight, bones = m.skeleton.bones; b.draped = s.y;
    b.q.sit = b.p.sit = 1; const k0 = b.q.carry; b.update(0, b.clock || 0); b.root.updateMatrixWorld(true); m.skeleton.update(); const M = new T.Matrix4(), W = new T.Matrix4(), toB = b.root.matrixWorld.clone().invert(), kk = b.L.leg / .43, R = [.086 * kk, .060 * kk, .046 * kk], k = m.skeleton.boneInverses[0].elements[0];
    const at = n => toBody(B[n].getWorldPosition(V()), toB), P = SIDES.map(([n]) => ['leg', 'shin', 'foot'].map(q => at(q + n))), Q = SIDES.map(([n]) => ['leg', 'shin', 'foot'].map(q => J[q + n])), arms = bones.map(o => /arm|fore|hand|fing|tip|thumb/.test(o.name)), rest = V(), v = V(), a = V(), d = V(), seat = P[0][0].y - R[0] * .95;
    const near2 = (o, L, i) => { let best = null; for (let j = 0; j < 2; j++) { a.subVectors(L[j + 1], L[j]); const u = clamp(d.subVectors(o, L[j]).dot(a) / a.lengthSq()), r = lerp(R[j], R[j + 1], u), e = d.addScaledVector(a, -u).length() - r; if (!best || e < best.e) best = { e, r, x: d.x, y: d.y, z: d.z, j, u }; } return best; };
    for (let i = 0; i < N; i++) {
      let leg = 0, arm = 0, shin = 0; rest.fromBufferAttribute(p, i).multiplyScalar(k); W.elements.fill(0); for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (!w) continue; const n = si.getComponent(i, j); if (arms[n]) arm += w; if (/shin/.test(bones[n].name)) shin += w; if (/foot/.test(bones[n].name)) arm += w; if (/leg|hips|shin/.test(bones[n].name) || rest.y < J.hips.y) leg += w; M.multiplyMatrices(bones[n].matrixWorld, m.skeleton.boneInverses[n]); for (let q = 0; q < 16; q++) W.elements[q] += M.elements[q] * w; }
      if (arm > .1 || leg < .1) continue; const r0 = near2(rest, Q[rest.x > 0 ? 0 : 1]); if (r0.e < .0045) { const u = .34 * ease(0, .06, rest.y - SKIRTS[b.K.body]) * ease(.10, .05, rest.y - J.legL.y + .02); if (u) { const f = -u / k; out[i * 3] = r0.x * f; out[i * 3 + 1] = r0.y * f; out[i * 3 + 2] = r0.z * f; } continue; } if (shin > .1) continue; // the leg itself
      W.multiply(m.bindMatrix); W.premultiply(toB); v.fromBufferAttribute(p, i).applyMatrix4(W); const front = ease(-.06, .05, rest.z), x0 = v.x, y0 = v.y, z0 = v.z, over = .006 + min(.018, r0.e * .35);
      if (v.z < P[0][1].z - .04 && v.y < seat) v.y = lerp(seat, v.y, .04); for (let n = 0; n < 3; n++) for (const L of P) { const h = near2(v, L); if (h.e >= over) continue; d.set(h.x, h.y + (h.j ? 0 : .10 * front), h.z + (h.j ? .06 : 0)).normalize(); const w = h.r + over, dot_ = h.x * d.x + h.y * d.y + h.z * d.z, c = h.x * h.x + h.y * h.y + h.z * h.z - w * w; v.addScaledVector(d, -dot_ + sqrt(max(0, dot_ * dot_ - c))); } if (v.z < P[0][1].z + (b.K.body === 'b_shop' ? .04 : -.03)) v.y = max(v.y, seat - .012);
      if (v.x === x0 && v.y === y0 && v.z === z0) continue; v.applyMatrix4(W.invert()); out[i * 3] = v.x - p.getX(i); out[i * 3 + 1] = v.y - p.getY(i); out[i * 3 + 2] = v.z - p.getZ(i);
    }
    g.morphAttributes.position?.[0] && g.dispose(); g.morphAttributes.position = [new T.BufferAttribute(out, 3)]; g.morphTargetsRelative = true; m.updateMorphTargets(); m.material.needsUpdate = true; b.q.sit = was; b.q.carry = k0; b.update(0, b.clock || 0);
  }
  async rise() { this.p.sit = 0; await this.until(() => this.q.sit < .02); this.seat = null; this.face = null; }
  until(ok) { return new Promise(f => { (this.waits ||= []).push([ok, f]); }); }
  // where a grown-up's hand waits for the hand of a child, and the other way round: the middle between the two shoulders, low enough for both arms
  meet(c) {
    const A = this.J, s = this.leadSide, k = this.scale, u_ = this.q.duck, a = va.set((A.armL.x + .075 * u_) * s * k, 0, .02 + .05 * u_).applyAxisAngle(up, this.yaw), ax = this.x + a.x, az = this.z + a.z, ay = this.pos.y + (A.armL.y - this.drop - .055 * u_) * k, h = vb.set(-c.J.armL.x * s * c.scale, 0, .02).applyAxisAngle(up, c.yaw), cx = c.x + h.x, cz = c.z + h.z, cy = c.pos.y + (c.J.armL.y - c.drop) * c.scale, r1 = (this.L.reach + .05) * k * .96, r2 = (c.L.reach + .03) * c.scale * .93, d = hypot(ax - cx, az - cz) || .01;
    // on the upright plane between them: as low as the arm of the grown-up reaches, but not higher than the child can
    let u = clamp(r1 / (r1 + r2), .3, .7), y = ay - sqrt(max(0, r1 * r1 - (d * u) ** 2)); const top = cy + sqrt(max(0, r2 * r2 - (d * (1 - u)) ** 2)) * (c.kind === 'baby' ? 1.12 : .92); y = min(max(y, cy - r2 * .55), top); return vc.set(lerp(ax, cx, u), y, lerp(az, cz, u));
  }
  update(dt, t) {
    dt = min(dt, .05); this.clock = t; const b = this, Q = b.q, P = b.p, J = b.J, L = b.L, k = b.scale, g = b.gz, B = b.b, sp0 = b.walkSpeed; b.next?.(); b.next = null; if (b.waits) b.waits = b.waits.filter(([ok, f]) => !ok() || (f(), false));
    for (const n in P) Q[n] = near(Q[n], P[n], 1 - exp(-dt * (n === 'jaw' ? 16 : n === 'sit' ? 2.6 : 6))); if (P.sit === 1 && Q.sit > .98) Q.sit = min(1, Q.sit + dt * .1); if (!P.sit && Q.sit < .02) Q.sit = max(0, Q.sit - dt * .1);
    // ---- where to
    let want = 0, face = null; const old = b.yaw;
    if (b.parentHand) { const m = b.parentHand, s = m.leadSide, w = (m.J.armL.x * m.scale + b.J.armL.x * k) + (b.kind === 'baby' ? .15 : .20) * k, bk = .05 - m.speed / 16; const x = m.x + cos(m.yaw) * w * s - sin(m.yaw) * bk, z = m.z - sin(m.yaw) * w * s - cos(m.yaw) * bk, q = 1 - exp(-dt * 16), px = b.x, pz = b.z; if (b.fresh) { b.x = x; b.z = z; b.yaw = m.yaw; for (const f of b.feet) { [f.x, f.z] = b.neutral(f); f.yaw = b.yaw; } } else { b.x = near(b.x, x, q); b.z = near(b.z, z, q); b.yaw += turn(b.yaw, m.yaw) * q; } b.vx = (b.x - px) / (dt || 1); b.vz = (b.z - pz) / (dt || 1); b.speed = b.fresh ? 0 : near(b.speed, hypot(b.vx, b.vz), 1 - exp(-dt * 8)); }
    else {
      if (b.to && Q.sit < .02) { const dx = b.to.x - b.x, dz = b.to.z - b.z, d = hypot(dx, dz); if (d < .05) { const f = b.to.f; b.to = null; b.stopGo = null; f(); } else { face = d < .25 ? null : atan2(dx, dz); want = sp0 * b.to.sp * min(1, .22 + d * 1.1); b.dir = atan2(dx, dz); } } else if (b.face != null) face = b.face;
      if (face != null) { const d = turn(b.yaw, face), most = b.child ? 1.2 : 2.6, r = clamp(d * 3.2, -most, most); b.yaw += abs(d) < .002 ? d : r * dt; if (abs(d) > .9) want *= .15; else if (abs(d) > .4) want *= .6; }
      if (b.fast != null) { want = b.fast; b.dir = null; } b.speed = near(b.speed, want, 1 - exp(-dt * 5)); if (want === 0 && b.speed < .02) b.speed = 0; const a = b.to && face == null ? b.dir : b.yaw; b.vx = sin(a) * b.speed; b.vz = cos(a) * b.speed; b.x += b.vx * dt; b.z += b.vz * dt;
    }
    const spin = turn(old, b.yaw) / (dt || 1), v = b.speed, moving = v > .06; b.y = b.H(b.x, b.z); const sitting = Q.sit;
    // ---- feet: a step begins when it is this foot's turn. Standing, a foot steps back under the body if it was left behind
    const pace = v / sp0, stride = L.tall * k * 1.28 * clamp(pace, .30, 1.6) ** .62, AIR = .40, f0 = v / stride; b.strideLen = stride; if (moving) b.phase += f0 * dt; else b.phase = Math.round(b.phase * 2) / 2;
    for (const f of b.feet) {
      if (f.u >= 1 && !b.seatFeet) { const [nx, nz] = b.neutral(f), other = b.feet[f.s > 0 ? 1 : 0]; if (moving) { const p = b.phase + (f.s > 0 ? 0 : .5), n = Math.floor(p); if (n !== f.no && p - n < .5 && other.u > .55) { f.no = n; b.step(f, AIR / f0); } else if (other.u >= 1 && hypot(nx - f.x, nz - f.z) > max(stride * .5, L.tall * k * (b.parentHand ? .20 : .26))) { f.no = n; b.step(f, .2); } } else { f.no = null; if (other.u >= 1 && !(sitting > .05) && (hypot(nx - f.x, nz - f.z) > .045 * k || abs(turn(f.yaw, b.yaw)) > .30)) b.step(f, .34); } }
      if (f.u < 1) { const T0 = moving ? min(f.T, AIR / max(f0, .2)) : max(.22, f.T * .7); f.u = min(1, f.u + dt / T0); const left = (1 - f.u) * T0, yaw = b.yaw + clamp(spin * (left + .15), -.5, .5), half = moving ? stride * (1 - AIR) / 2 : 0, a = moving ? atan2(b.vx, b.vz) : 0, [x, z] = b.neutral(f, b.x + b.vx * left * (moving ? 1 : 0) + sin(a) * half, b.z + b.vz * left * (moving ? 1 : 0) + cos(a) * half, yaw); const e = f.u * f.u * (3 - 2 * f.u); f.x = lerp(f.x0, x, e); f.z = lerp(f.z0, z, e); f.yaw = f.yaw0 + turn(f.yaw0, yaw) * e; const s = min(1, v / sp0); f.y = sin(PI * f.u ** .85) * (.050 + .045 * s) * k; f.pitch = lerp(f.p0, -.26 * s, ease(.1, .85, f.u)) + .10 * sin(PI * f.u) * s; if (f.u >= 1) { f.y = 0; f.down = 0; f.p1 = f.pitch; } }
      else if (f.u >= 1) { f.down = (f.down ?? 9) + dt; f.y = 0; const behind = moving ? ((b.x - f.x) * sin(f.yaw) + (b.z - f.z) * cos(f.yaw)) / stride : 0; f.pitch = (f.p1 || 0) * (1 - ease(0, .12, f.down)); const lift = ease(.10, .34, behind) * .55; f.pitch = max(f.pitch < 0 && lift < .001 ? f.pitch : 0, lift) || f.pitch * (lift < .001 ? 1 : 0); if (!moving) f.pitch = near(f.pitch, 0, 1 - exp(-dt * 10)); f.back = behind; }
    }
    // ---- the trunk. Everything below is counted in the measures of the sculpt, seen from the person
    const c = cos(b.yaw), s_ = sin(b.yaw), ox = b.x, oz = b.z, local = (x, y, z, o) => { const dx = (x - ox) / k, dz = (z - oz) / k; return o.set(dx * c - dz * s_, (y - b.y) / k, dx * s_ + dz * c); };
    const br = sin(t * 1.5 + b.seed), idle = 1 - min(1, v / sp0 * 2), w = min(1.25, v / sp0), ph = b.phase * PI * 2, swingY = sin(ph + .6) * .10 * w, sway = -cos(ph - 1.2) * .016 * w + sin(t * .45 + b.seed) * .012 * idle * (1 - sitting);
    const hips = va.set(sway, L.hip, 0).clone(); let roll = cos(ph - 1.2) * .035 * w, sl = Q.lean + .10 * Q.duck; const bow = Q.duck * .20 * (b.leadSide || 0);
    const feet = b.feet.map(f => { const o = V(); local(f.x, b.H(f.x, f.z) + f.y, f.z, o); const y = f.yaw - b.yaw, len = b.sole.toe, heel = b.sole.heel; const px = f.pitch > 0 ? len : -heel, h = L.foot; /* it turns over the ball of the foot, or over the heel: that point stays where it is */ const co = cos(f.pitch), si = sin(f.pitch), dz = px + (-px) * co - (-h) * -si * -1, dy = -(-px) * si + h * co; const zz = px - px * co + h * si; o.x += sin(y) * zz; o.z += cos(y) * zz; o.y += px * si + h * co; o.yawIn = y; o.pitch = f.pitch; return o; });
    let low = L.hip + br * .0015; if (sitting < 1) feet.forEach((o, i) => { const lx = J.legL.x * SIDES[i][1] + sway, d = hypot(o.x - lx, o.z), m = L.tall * (.992 + .0065 * idle); low = min(low, o.y + sqrt(max(.01, m * m - d * d)) + (L.hip - J.legL.y)); }); low -= Q.duck * .055; b.hipY = b.fresh ? low : near(b.hipY ?? low, low, 1 - exp(-dt * 24)); hips.y = min(b.hipY, low + .004);
    if (sitting > 0 && b.seat) { const st = b.seat, e = ease(0, 1, sitting); const o = local(st.x, st.y + .115 * k * (b.K.seat || 1), st.z, vb); hips.x = lerp(hips.x, o.x, e); hips.z = lerp(hips.z, o.z + .02, e); hips.y = lerp(hips.y, o.y, ease(0, 1, sitting ** 1.25)); sl += .42 * sin(PI * clamp(sitting)) - .04 * e; }
    b.drop = L.hip - hips.y; if (b.meshes[0].morphTargetInfluences) b.meshes[0].morphTargetInfluences[0] = ease(.15, 1, sitting); const legs = sl; B.hips.position.copy(hips); B.hips.rotation.set(legs * .35, swingY * -1, roll * .8, 'YXZ'); B.chest.rotation.set(legs * .65 + br * .008 + .03 * w - .05 * Q.carry, swingY * 2.1, -roll * 1.3 + Q.tilt * .3 - bow, 'YXZ'); B.chest.scale.set(1 + br * .004, 1, 1 + br * .010);
    // ---- the head looks where it wants
    let lx = 0, ly = 0; if (b.look) { const o = b.look.J ? b.look.eyeAt(vb) : vb.copy(b.look), e = local(o.x, o.y, o.z, vb), dy = e.y - (J.head.y + .12 - b.drop), dz = max(.05, hypot(e.x, e.z)); lx = clamp(atan2(e.x, e.z), -1.15, 1.15); ly = clamp(-atan2(dy, dz), -.6, .75); } else { lx = Q.look + sin(t * .33 + b.seed) * .14 * idle; ly = sin(t * .41 + b.seed * 2) * .04; }
    b.turned.x = near(b.turned.x, lx, 1 - exp(-dt * 5)); b.turned.y = near(b.turned.y, ly, 1 - exp(-dt * 5)); const hx = b.turned.x - swingY * 1.1, hy = b.turned.y; B.neck.rotation.set(hy * .35 - legs * .45 + (b.K.stoop || 0) * -.5, hx * .4, bow * .6, 'YXZ'); B.head.rotation.set(hy * .55 + Q.nod - legs * .45 - (b.K.stoop || 0) * .4 + sin(ph * 2) * .012 * w, hx * .5, Q.tilt + sin(t * .29 + b.seed) * .035 + roll * .5, 'YXZ');
    if (b.K.stoop) B.chest.rotation.x += b.K.stoop;
    // ---- face
    g.t -= dt; if (g.t < 0) { g.t = .8 + random() * 2.4; const m = random() < .55 || b.look; g.tx = m ? (random() - .5) * .08 : (random() - .5) * .5; g.ty = m ? 0 : (random() - .5) * .2; } const e = 1 - exp(-dt * 20); g.x += (g.tx + clamp(lx - b.turned.x, -.35, .35) - g.x) * e; g.y += (g.ty - g.y) * e; g.bl -= dt; if (g.bl < -.18) g.bl = 1.8 + random() * 3.4; const bl = max(g.sleep, g.bl < 0 ? 1 - abs(g.bl + .09) / .09 : 0); g.shut += (bl - g.shut) * min(1, dt * 40);
    for (const o of b.eyes) { const y = o.userData; y.ball.rotation.set(-g.y, g.x, 0); y.lid.rotation.x = -.75 + g.shut * 1.95; y.lid.visible = g.shut > .04; }
    const open = B.jaw.userData.open || .6; B.jaw.rotation.x = -.020 * (1 - Q.jaw) + Q.jaw * .42 * open; const sm = Q.smile; for (const [n, s] of SIDES) { const p = B['lip' + n], a = p.userData.at; p.position.set(a.x + s * sm * .0060, a.y + sm * .0075 - Q.jaw * .010, a.z - sm * .0030); } { const p = B.brow, a = p.userData.at; p.position.set(a.x, a.y + Q.brow * .011 + sm * .001, a.z); }
    // ---- legs
    b.root.position.set(b.x, b.y, b.z); b.root.rotation.set(0, b.yaw, 0); b.root.scale.setScalar(k); B.hips.updateMatrix(); const inv = qa.copy(B.hips.quaternion).invert().clone(), hq = B.hips.quaternion;
    SIDES.forEach(([n, s], i) => { const a = J['leg' + n].clone().sub(J.hips).applyQuaternion(hq).add(hips), t_ = feet[i], fy = t_.yawIn, pole = V(sin(fy) + s * (.10 + .10 * sitting) , 0, cos(fy)); let y = t_.y;
      if (sitting > 0) { const st = b.seat; if (st) { const kn = a.z + L.leg * .97, fl = L.foot + (st.floor ?? 0) / k, hang = a.y - L.shin * .985 - .02, e = ease(.2, 1, sitting); const tz = kn + (hang > fl + .01 ? .02 : .05) + .05 * (b.K.seat ? 1 : 0), ty = max(fl, hang) + (hang > fl + .01 ? .02 * sin(t * 2.1 + i * 2.2 + b.seed) : 0); if (hang > fl + .01) { t_.y = lerp(y, ty, e); t_.z = lerp(t_.z, tz + .05 * sin(t * 2.1 + i * 2.2 + b.seed), e); t_.x = lerp(t_.x, s * (J.legL.x + .015), e); t_.pitch = lerp(t_.pitch, .25, e); } } pole.y = .5 * sitting; }
      const mid = bend(a, t_, L.leg, L.shin, pole, V()), q1 = aim(new T.Quaternion(), vb.subVectors(mid, a).clone(), pole, b.R['leg' + n]), q2 = aim(new T.Quaternion(), vb.subVectors(t_, mid).clone(), pole, b.R['shin' + n]); B['leg' + n].quaternion.multiplyQuaternions(inv, q1); B['shin' + n].quaternion.copy(q1).invert().multiply(q2); const qf = new T.Quaternion().setFromEuler(new T.Euler(t_.pitch, fy, 0, 'YXZ')); B['foot' + n].quaternion.copy(q2).invert().multiply(qf); });
    // ---- arms: where the hand wants to be, seen from the shoulder, in the turned chest
    const cq = hq.clone().multiply(B.chest.quaternion), cp = J.chest.clone().sub(J.hips).applyQuaternion(hq).add(hips), ci = cq.clone().invert(); if (b.waving) { const W = b.waving; W.s += dt; if (W.s > W.d) { b.waving = null; W.f(); } }
    b.arms.forEach((A, i) => { const { n, s } = A, sh = J['arm' + n].clone().sub(J.chest).applyQuaternion(cq).add(cp), R = L.reach, sw = -sin(ph + (s > 0 ? 0 : PI) + .35) * .42 * w * (1 - Q.carry) * -1;
      const t_ = V(s * R * .15, -cos(sw) * R * (.965 - .03 * w), sin(sw) * R * .9 + R * (.05 + .05 * w)), pole = V(s * .35, 0, -1), th = V(-s * .30, 0, 1), al = V(0, -1, .16 + max(0, sw) * .7); let curl = .42, tk = .15;
      if (sitting > 0) { const e = ease(.25, 1, sitting); t_.lerp(V(s * R * -.06, -R * (b.K.body === 'b_gma' ? .69 : SKIRTS[b.K.body] < 9 ? .74 : .78), R * .60), e); pole.lerp(V(s * .9, 0, -.7), e); al.lerp(V(-s * .28, -.42, 1), e); th.lerp(V(-s, .15, 0), e); curl = lerp(curl, .24, e); }
      const raise = b.waving && b.waving.side === s ? ease(0, .45, b.waving.s) * (1 - ease(b.waving.d - .45, b.waving.d, b.waving.s)) : 0; if (raise > 0) { const h = sin(b.waving.s * 9) * ease(.35, .6, b.waving.s); t_.lerp(V(s * R * (.48 + .13 * h), R * .42, R * .36), raise); pole.lerp(V(s * .8, -1, -.15), raise); al.lerp(V(s * (.10 + .30 * h), 1, .10), raise); th.lerp(V(-s, 0, .05), raise); curl = lerp(curl, .06, raise); tk = lerp(tk, 0, raise); }
      t_.applyQuaternion(cq); pole.applyQuaternion(cq); th.applyQuaternion(cq); al.applyQuaternion(cq);
      if (Q.carry > .001 && b.load) { const u = Q.carry, W = b.load.w / 2 / 1 , o = V(s * (W + .004), J.armL.y - .36 * R / .53 - b.load.drop, .19 + R * .30).applyQuaternion(cq); o.y -= b.drop; o.sub(sh); t_.lerp(o, u); pole.lerp(V(s * .75, -.5, -.8), u); al.lerp(V(-s * .05, -.10, 1), u); th.lerp(V(-s * .12, 1, .15), u); curl = lerp(curl, .30, u); tk = lerp(tk, .1, u); }
      let hk = 0, at = null; if (b.child && s === b.leadSide) at = b.meet(b.child); else if (b.parentHand && s === -b.parentHand.leadSide) at = b.parentHand.meet(b); else if (b.grips) at = b.grips[n]; A.k = near(A.k, at ? 1 : 0, 1 - exp(-dt * 5)); if (at) A.grip.copy(at); if (A.k > .002) { hk = A.k; const o = local(A.grip.x, A.grip.y, A.grip.z, V()), par = b.parentHand; const f = b.grips ? V(-s * .35, .45, 1).normalize() : V(0, par ? .62 : -1, par ? .55 : .10).normalize(); o.addScaledVector(f, -J.handL.distanceTo(J.fingL) * .92); o.x -= s * .012; o.sub(sh); t_.lerp(o, hk); al.lerp(f, hk); th.lerp(b.grips ? V(-s * .3, 1, -.3) : par ? V(-s * .1, -.1, 1) : V(-s * .1, 0, 1), hk); pole.lerp(V(s * (b.grips ? .7 : .3), par || b.grips ? -.9 : 0, b.grips ? -.4 : -1), hk); curl = lerp(curl, b.grips?.loose ?? .95, hk); tk = lerp(tk, .55, hk); }
      if (b.fresh) { A.t.copy(t_); A.pole.copy(pole); A.along.copy(al); A.thumb.copy(th); } A.t.copy(t_); A.pole.copy(pole); A.along.copy(al); A.thumb.copy(th); A.curl = near(A.curl, curl, 1 - exp(-dt * 10));
      const hand = t_.clone().add(sh), mid = bend(sh, hand, L.up, L.low, pole, V()), q1 = aim(new T.Quaternion(), vb.subVectors(mid, sh).clone(), pole, b.R['arm' + n]), d2 = hand.clone().sub(mid).normalize(), qh = aim(new T.Quaternion(), al, th, b.R['hand' + n]);
      // the lower arm turns half as far as the hand does, so that the wrist does not twist
      const natural = J['hand' + n].clone().sub(J['fore' + n]).normalize(), side = V(-.1 * s, 0, 1).applyQuaternion(q1), hs = V(-.1 * s, 0, 1).applyQuaternion(qh); side.addScaledVector(d2, -side.dot(d2)).normalize(); hs.addScaledVector(d2, -hs.dot(d2)).normalize(); void natural; if (side.dot(hs) < -.9) hs.addScaledVector(vc.crossVectors(d2, side), .3); const q2 = aim(new T.Quaternion(), d2, side.lerp(hs, .62), b.R['fore' + n]);
      B['arm' + n].quaternion.copy(cq).invert().multiply(q1); B['fore' + n].quaternion.copy(q1).invert().multiply(q2); B['hand' + n].quaternion.copy(q2).invert().multiply(qh);
      // fingers close towards the palm
      const ax = b.palm(n, s), C = A.curl; B['fing' + n].quaternion.setFromAxisAngle(ax, C * 1.15); B['tip' + n].quaternion.setFromAxisAngle(ax, C * 1.35); B['thumb' + n].quaternion.setFromAxisAngle(ax, tk * .9); });
    if (b.load) { const o = b.load.o, a = b.arms, [l, r] = a; b.root.updateMatrixWorld(true); const p = B.handL.getWorldPosition(va), q = B.handR.getWorldPosition(vb).clone(); p.add(q).multiplyScalar(.5); b.root.worldToLocal(p); o.position.set(p.x, p.y + b.load.drop, p.z + .075); o.quaternion.copy(cq); void l; void r; }
    b.pos.set(b.x, b.y, b.z); b.fresh = false; b.extra?.(b, dt, t);
  }
  palm(n, s) { this.ax ||= {}; return this.ax[n] ||= (() => { const d = this.J['hand' + n].clone().sub(this.J['fore' + n]).normalize(), th = V(-.10 * s, 0, 1); th.addScaledVector(d, -th.dot(d)).normalize(); return th.multiplyScalar(-s); })(); }
  step(f, T0) { f.u = 0; f.x0 = f.x; f.z0 = f.z; f.yaw0 = f.yaw; f.p0 = f.pitch; f.T = T0; }
  // puts a hat on somebody who came without one. crown(null) takes it away again
  crown(name) { const J = this.J, [y, z, s] = skull(this.kind); if (this.hat) { this.wear(false); this.hat.removeFromParent(); this.hat.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); }); this.hat = this.flat = null; } if (!name) return; this.hat = HATS[name](); this.hat.position.set(0, y, z).sub(J.head); this.hat.scale.setScalar(s); this.hat.traverse(m => { m.frustumCulled = false; m.castShadow = true; }); this.b.head.add(this.hat); this.flat = flatten(this.meshes[1], skull(this.kind)); this.wear(true); }
  wear(on) { if (!this.hat) return; this.hat.visible = on; const p = this.meshes[1].geometry.attributes.position; p.array.set(on ? this.flat[1] : this.flat[0]); p.needsUpdate = true; }
  eyeAt(v) { return this.b.head.getWorldPosition(v).addScaledVector(up, .09 * this.scale); }
  mouth(v) { return this.b.jaw.getWorldPosition(v); }
  dispose() { this.crown(null); for (const m of this.meshes) { m.geometry.dispose(); m.material.dispose(); m.skeleton.dispose(); } }
}
