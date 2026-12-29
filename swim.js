// How the sea animals swim. b: bones, t: time, s: seconds since a party piece began, o: whole-body offset, w: how fast it is going (0..1)
import { Vector3 } from 'three';
const { sin, cos, PI, max, abs } = Math, ax = new Vector3(), LR = [['L', 1], ['R', -1]];
const ease = (a, b, x) => { x = Math.min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, pulse = (s, d) => s < 0 || s > d ? 0 : ease(0, .18, s) * (1 - ease(d - .35, d, s));
const wave = (b, t, f, A, names, key = 'y') => names.forEach((n, i) => { b[n].rotation[key] = sin(t * f - .75 * (i + 1)) * A * (.55 + .45 * i); });
const lift = (bone, A, g, up, side) => { bone.quaternion.setFromAxisAngle(ax.set(-cos(A), 0, sin(A) * g), up); if (side) bone.rotateY(side); };
// Air uses the same free flight rig, with the wing roots at f1 and tips at f2.
function wings(b, a, tip = 0) {
  for (const [n, sign] of LR) {
    b['f1' + n].rotation.z = sign * a;
    b['f2' + n].rotation.z = sign * tip;
  }
}
function downy(b, t, s, o) {
  const peep = pulse(s, 1.1);
  b.head.rotation.set(.07 * sin(2 * t), .22 * sin(1.2 * t), .1 * sin(t));
  wings(b, .08 * sin(t * 2) + peep * (.53 + .25 * sin(t * 15)));
  o.y += .012 * sin(3 * t);
}
function wriggle(b, t, s, o) {
  b.head.rotation.z = sin(t * 3) * .14;
  b.tail.rotation.x = .23 * cos(t * 4);
  o.y += .03 * sin(t * 4);
}
export const MID = {
  eagle: 1, eaglet: 1, owl: 1, bat: 1, butterfly: 1, bee: 1, caterpillar: 1, larva: 1, humming: 1, humkid: 1, songbird: 1, ladybug: 1, bugkid: 1,
  shark: 1.02, whale: 1.05, seahorse: .95, turtle: .95, jelly: 1.0, dolphin: 1.0, reef: 1.0, clown: 1.0, manta: 1.0 };
export const SWIM = {
  owl: downy, eaglet: downy, caterpillar: wriggle, larva: wriggle, humkid: downy, bugkid: wriggle,
  eagle(b, t, s, o, w) {
    const a = .13 + .4 * w + .18 * pulse(s, 1), f = t * 5;
    wings(b, .1 + a * sin(f), .5 * a * sin(f - .9));
    b.head.rotation.y = .24 * sin(t * 1.1);
    b.tail.rotation.x = .09 * sin(f);
    o.y -= .07 * sin(f);
  },
  bat(b, t, s, o) {
    const hang = b.body.userData.hang || 0;
    wings(b, .08 + .65 * sin(t * 12) * (1 - hang) - hang * 1.19, -.27 * hang);
    b.body.rotation.x = hang * 1.57;
    b.head.rotation.x = -1.03 * hang;
    b.head.rotation.y = .2 * sin(t * 2);
    o.y += .055 * sin(t * 12) * (1 - hang);
  },
  butterfly(b, t, s, o) {
    wings(b, .53 + .58 * sin(6.3 * t));
    b.body.rotation.x = .34;
    o.y -= .043 * sin(6.3 * t);
  },
  humming(b, t, s, o) { // it stands still in the air: the wings swing to and fro, faster than one can see
    const f = t * 34, a = sin(f);
    for (const [n, g] of LR) { b['f1' + n].rotation.set(0, g * (.16 - .62 * cos(f)), g * (.10 + .50 * a)); b['f2' + n].rotation.set(0, -g * .16 * cos(f - .6), g * .24 * sin(f - .8)); }
    b.head.rotation.set(.05 * sin(t * 2.1), .20 * sin(t * 1.3), .06 * sin(t * 1.7));
    b.tail.rotation.set(.12 * sin(t * 2.4), 0, .10 * sin(t * 1.9));
    o.y += .03 * sin(t * 3.1);
  },
  songbird(b, t, s, o, w) { // the guide bird of the big jungle. w: 0 it stands in the air, upright and with quick wings, 1 it flies on
    const f = t * (21 - 4 * w), a = sin(f), up = .42 * (1 - w);
    for (const [n, g] of LR) { b['f1' + n].rotation.set(0, g * (.10 - .30 * (1 - w) * cos(f)), g * (.16 + .66 * a)); b['f2' + n].rotation.set(0, 0, g * .42 * sin(f - 1.0)); }
    b.body.rotation.x = -up; b.head.rotation.set(up * .85 + .05 * sin(t * 2.1), .16 * sin(t * 1.3), .10 * sin(t * 1.7)); b.tail.rotation.set(-up * .5 + .10 * sin(f - 1.6), 0, .08 * sin(t * 1.9)); if (b.jaw) b.jaw.rotation.x = -.05;
    o.y += .035 * sin(t * 3.1) - .045 * a;
  },
  ladybug(b, t, s, o) { // body.userData.shut: 1 when the red shells are closed over the soft wings
    const k = 1 - (b.body.userData.shut || 0);
    for (const [n, g] of LR) { b['ear' + n].rotation.set(k * (.62 + .05 * sin(t * 30)), -g * k * .52, g * k * .34); b['f1' + n].rotation.z = g * k * (.12 + .50 * sin(t * 36)); b['f1' + n].scale.setScalar(max(.01, ease(.15, .7, k))); }
    b.head.rotation.set(.05 * sin(t * 1.9), .14 * sin(t * 1.2), .06 * cos(3 * t));
    o.y += .035 * sin(5 * t) * k;
  },
  bee(b, t, s, o) {
    wings(b, .24 + .48 * sin(t * 37));
    b.head.rotation.z = .1 * cos(3 * t);
    o.y += .047 * sin(6 * t);
  },
  shark(b, t, s, o, w) { const a = pulse(s, 1.5), f = 2.6 + w * 3.4, A = .11 + w * .12; b.body.rotation.set(sin(t * .9) * .03 - a * .12, sin(t * f) * .05, sin(t * 1.1) * .03 + a * sin(s * 9) * .06); wave(b, t, f, A, ['t1', 't2', 'tail']); b.jaw.rotation.x = .02 + max(0, sin(t * 1.3)) * .05 + a * (.10 + .12 * abs(sin(s * 11))); for (const [n, g] of LR) b['fin' + n].rotation.set(0, 0, g * (sin(t * 1.7) * .12 + a * .25 * sin(s * 12))); },
  whale(b, t, s, o, w) { const a = pulse(s, 2.2), f = 1.15 + w * 1.1, A = .10 + w * .10; b.body.rotation.set(sin(t * f) * .035 - a * .10, 0, sin(t * .5) * .03); wave(b, t, f, A, ['t1', 't2', 'tail'], 'x'); for (const [n, g] of LR) b['fin' + n].rotation.set(sin(t * f * .8) * .1, 0, g * (sin(t * f * .8) * .20 + a * .3)); },
  dolphin(b, t, s, o, w) { const a = pulse(s, 1.3), f = 3.4 + w * 4, A = .10 + w * .13; b.body.rotation.set(sin(t * f) * .06, 0, sin(t * 1.1) * .05); wave(b, t, f, A, ['t1', 't2', 'tail'], 'x'); b.jaw.rotation.x = a * (.10 + .14 * abs(sin(s * 16))); for (const [n, g] of LR) b['fin' + n].rotation.set(0, 0, g * (sin(t * 2) * .12 + a * .3 * sin(s * 14))); },
  octopus(b, t, s, o, w) {
    const a = pulse(s, 1.8), br = sin(t * 1.6), pu = w * (.5 + .5 * sin(t * 4)); o.y += a * abs(sin(s * 6)) * .12; b.body.scale.set(1 + br * .012, 1 - br * .012, 1 + br * .012); b.head.rotation.set(br * .02 - a * .08, sin(t * .6) * .10, sin(t * .9) * .05 + a * sin(s * 6) * .10); b.head.scale.set(1 + pu * .05, 1 + a * .06 - pu * .06, 1 + pu * .05);
    const A = [.42, 1.16, 1.92, 2.72]; for (let i = 0; i < 4; i++) for (const [n, g] of LR) { const p = i * 1.35 + (g > 0 ? 0 : 1.9); lift(b['a' + (i + 1) + n], A[i], g, sin(t * 1.4 + p) * .07 + a * (.18 + .22 * sin(s * 8 + p)) - pu * .35, sin(t * 1.0 + p) * .10); if (i < 2) lift(b['b' + (i + 1) + n], A[i], g, sin(t * 1.9 + p) * .10 + a * .35 * sin(s * 10 + p) - pu * .3, 0); }
  },
  seahorse(b, t, s, o) { const a = pulse(s, 1.6), br = sin(t * 1.5); o.y += br * .05 + a * abs(sin(s * 6)) * .16; o.ry += a * s * 4.2; b.body.rotation.set(br * .04, 0, sin(t * 1.1) * .04); b.head.rotation.set(sin(t * 1.0) * .07 - a * .12, sin(t * .7) * .10, 0); b.tail1.rotation.x = sin(t * 1.3 - .6) * .12; b.tail2.rotation.x = sin(t * 1.3 - 1.4) * .22 + a * sin(s * 12) * .2; b.dors.rotation.y = sin(t * 26) * .22; for (const [n, g] of LR) b['ear' + n].rotation.y = g * sin(t * 24 + g) * .30; },
  turtle(b, t, s, o, w) { const a = pulse(s, 1.8), f = 1.7 + w * 1.5, q = sin(t * f), k = .26 + w * .22 + a * .25; o.y += -q * .05; b.body.rotation.set(sin(t * f - .8) * .05 - a * .10, 0, sin(t * .7) * .04); for (const [n, g] of LR) { b['fl' + n].rotation.set(cos(t * f) * .22, g * cos(t * f) * .20, g * q * k); b['hl' + n].rotation.set(0, g * sin(t * f + 1) * .25, g * sin(t * f + 1.4) * .16); } b.head.rotation.set(sin(t * .9) * .06 - a * .14, sin(t * .6) * .20, sin(t * .8) * .04); b.tail.rotation.y = sin(t * 2.4) * .2; },
  jelly(b, t, s, o, w) { const a = pulse(s, 1.6), f = 1.9 + w * 1.2, q = sin(t * f), P = max(0, q) + a * .8 * abs(sin(s * 7)); o.y += (q * .5 + .5) * .10 + a * .15; b.body.scale.set(1 - P * .10, 1 + P * .10, 1 - P * .10); b.body.rotation.set(sin(t * .8) * .06, 0, sin(t * .6) * .07); for (let i = 1; i < 5; i++) b['a' + i].rotation.set(sin(t * f - .7 + i) * .14, 0, cos(t * f * .8 - .5 + i * 1.7) * .14); for (let i = 1; i < 9; i++) { const A = (i - 1) * PI / 4 + .2, u = .10 * sin(t * f - 1.1) + .05 * sin(t * 2.3 + i * 1.3); b['t' + i].rotation.set(cos(A) * u, 0, -sin(A) * u); } },
  reef(b, t, s, o, w) { const a = pulse(s, 1.3), f = 4.4 + w * 4.5, A = .13 + w * .15; o.y += sin(t * 1.7) * .03; b.body.rotation.set(0, sin(t * f) * .07, sin(t * 1.2) * .06 + a * sin(s * 11) * .12); wave(b, t, f, A * 1.3, ['t1', 'tail']); b.dors.rotation.z = sin(t * 2.1) * .06; b.anal.rotation.z = sin(t * 2.1 + 1) * .06; for (const [n, g] of LR) b['fin' + n].rotation.set(0, g * (.15 + sin(t * 13 + g) * .35), 0); },
  manta(b, t, s, o, w) { // it flies through the water: slow beats that run out to the tips
    const f = t * (1.15 + w * 1.0), A = .16 + w * .22;
    wings(b, .06 + A * sin(f), A * 1.35 * sin(f - 1.0));
    b.body.rotation.set(.05 * sin(f - .5), 0, .05 * sin(t * .6));
    b.tail.rotation.set(.08 * sin(f - 1.4), .12 * sin(t * .9), 0); b.tip.rotation.set(.12 * sin(f - 2.2), .18 * sin(t * .9 - .8), 0);
    for (const [n, g] of LR) b['ear' + n].rotation.set(.10 * sin(t * 1.3 + g), g * -.12, g * .16 * sin(t * .8));
    b.jaw.rotation.x = .03 + max(0, sin(t * .7)) * .05; o.y -= .07 * sin(f);
  }
};
SWIM.clown = SWIM.reef;
