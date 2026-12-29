// Bedtime: the calm end of playing. See making/ISLAND.md, "Bedtime".
// After about eleven minutes the sun goes down, slowly, while the child goes on playing. When the child is between two things the place says good night:
// the train goes home, every family yawns and lies down, and the picture gets darker and darker until it is night. Then the game sleeps too.
// It never stops something the child is in the middle of, it asks for nothing, and there is nothing to win or to miss.
import * as T from 'three';
import { getJSON, keep, play, say, hush, snd, ambience, clamp, lerp, ease, turn } from '../core.js';
const { sin, cos, PI, min, max, abs, hypot, atan2, asin, exp } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), $ = i => document.getElementById(i), LR = [['L', 1], ['R', -1]];

// ---------- a yawn, and how each animal sleeps
// wide: how far the mouth opens. Who has no jaw stretches, shuts the eyes and lets bubbles go
const WIDE = { hippo: 1.5, shark: 2.6, dolphin: 1.6, sloth: .8 }, YAWN = 3.1;
export function yawn(b, fizz) {
  const wide = WIDE[b.id] ?? 1, mute = !b.b.jaw, air = b.sea, base = { neck: b.p.neck, nod: b.p.nod }; let blew = false;
  return b.do('yawn', YAWN, (q, s, B) => {
    const u = ease(.15, 1.25, s) * (1 - ease(2.0, 2.75, s)); q.p.jaw = u * wide; q.p.neck = lerp(base.neck, -.14, u); q.p.nod = lerp(base.nod, -.24, u); q.shutEyes = ease(.5, 1.2, s) * (1 - ease(2.5, 3.0, s) * .5);
    if (air) { q.pitch -= (mute ? .30 : .16) * u; q.lift += .05 * u * q.scale; if (mute) { q.roll += .10 * sin(s * 2.2) * u; for (const n in B) if (/^fin|^fl/.test(n)) B[n].rotation.z *= 1 + 1.4 * u; } }
    if (fizz && s > 1.5 && !blew) { blew = true; fizz(q); }
  }).then(() => { b.p.jaw = 0; b.p.neck = base.neck; b.p.nod = base.nod; });
}
// sit: lies down (animals on four legs). sink: goes down on its belly. The big ones that can sleep on their feet stay up, their little ones lie down
const LIE = { sit: 1, neck: .34, nod: .12 }, UP = { neck: .34, nod: .20 };
const REST = {
  horse: UP, zebra: UP, elephant: { neck: .16, nod: .16 }, giraffe: { neck: .22, nod: .30 }, brachio: { neck: .20, nod: .26 },
  hen: { sink: .5, neck: .2, nod: .5 }, chick: { sink: .2, neck: .1, nod: .3 }, ostrich: { sink: 1, neck: .5, nod: .2 }, ochick: { sink: .4, neck: .3, nod: .3 },
  monkey: { sit: 1, neck: .12, nod: .16 }, penguin: { neck: .3, nod: .55 }, pchick: { neck: .3, nod: .45 }, parrot: { neck: .1, nod: .5 }, sloth: { nod: .35 }, seal: { neck: .34, nod: .1 }, walrus: { neck: .34, nod: .1 },
  meerkat: { sit: .4, neck: .2, nod: .4 }, snake: { open: true }, hippo: { sit: .45, neck: .1, nod: .1 }, tortoise: { tuck: .7 },
  sealion: { neck: .34, nod: .1 }, flamingo: { perch: true, neck: .1, nod: .3 }, fchick: { neck: .2, nod: .4 }, pelican: { neck: .2, nod: .3 }, redcrab: {}, hermit: {}
};
for (const [a, b] of [['mpup', 'meerkat'], ['sealpup', 'seal'], ['wcalf', 'walrus'], ['hatchling', 'tortoise'], ['slpup', 'sealion'], ['pechick', 'pelican'], ['ycrab', 'redcrab'], ['yhermit', 'hermit'], ['brachkid', 'brachio'], ['toucan', 'parrot'], ['puffin', 'penguin'], ['puffling', 'pchick']]) REST[a] = REST[b];
export function doze(b) {
  const R = REST[b.id] && !(b.o.baby && [UP, REST.elephant, REST.giraffe].includes(REST[b.id])) ? REST[b.id] : b.sea ? {} : LIE; b.dozing = true;
  if (R.sit) b.p.sit = R.sit; b.p.neck = R.neck || 0; b.p.nod = R.nod || 0; if (R.tuck) b.tuck = R.tuck; if (R.perch) b.perch = 1; /* on one leg: see beach.js */
  b.do('sleep', 1e9, (q, s, B) => { // no more looking about
    const k = ease(0, 2.6, s); q.shutEyes = R.open ? 0 : k; if (B.head) { B.head.rotation.y *= 1 - k; B.head.rotation.z *= 1 - .6 * k; } if (B.neck) B.neck.rotation.y *= 1 - k;
    if (R.sink) q.lift -= R.sink * k * q.scale; if (q.id === 'snake') q.rear = -.31 * k; 
    if (q.id === 'eagle' || q.id === 'butterfly' || q.id === 'bee') { const to = q.id === 'eagle' ? -1.05 : q.id === 'bee' ? .25 : 1.38; for (const [n, g] of LR) { B['f1' + n].rotation.z = lerp(B['f1' + n].rotation.z, g * to, k); B['f2' + n].rotation.z *= 1 - k; } if (q.id === 'butterfly') B.body.rotation.x *= 1 - k; } // the wings rest
    else if (q.id === 'humming') for (const [n, g] of LR) { const f = B['f1' + n].rotation, e = B['f2' + n].rotation; f.y = lerp(f.y, g * 1.22, k); f.z = lerp(f.z, -g * .30, k); e.y *= 1 - k; e.z *= 1 - k; }
    else if (q.id === 'ladybug') B.body.userData.shut = k;
    else if (q.sea && B.jaw) q.pitch += .10 * k;
  });
}
// the eyes follow slowly: half shut when tired, shut in a yawn and asleep. A shut eye gets a line of lashes, or a light lid looks like an open eye
const lash = { mat: new T.MeshStandardMaterial({ color: '#2a1f20', roughness: .9 }), geo: null }; lash.mat.keep = true;
function lashes(b) {
  if (!lash.geo) { const P = []; for (let i = 0; i <= 10; i++) { const x = (i / 5 - 1) * .74, y = -.46 + .34 * (x / .74) ** 2; P.push(V(x, y, Math.sqrt(1.085 ** 2 - x * x - y * y))); } lash.geo = new T.TubeGeometry(new T.CatmullRomCurve3(P), 14, .045, 5); lash.geo.keep = true; }
  b.lash = b.eyes.map(e => { const m = new T.Mesh(lash.geo, lash.mat); m.frustumCulled = false; e.ball.parent.add(m); return m; });
}
export function lids(b, dt, tired) { const g = b.gz, to = max(tired * .42, b.shutEyes || 0); g.sleep += (to - g.sleep) * (1 - exp(-dt * 6)); if (!b.lash) lashes(b); for (const m of b.lash) m.visible = g.sleep > .9; }

// ---------- when it is time, and what happens then
export const PLAY = 11, FALL = 60; // minutes of playing before the sun goes down, and how many seconds that takes. The good night comes after it, about 12 to 15 minutes from the start
const AWAKE = ['owl', 'bat']; // they wake up when the others go to sleep
const LAND = { eagle: [1.0, .30, -.15], butterfly: [.62, .16, -.05], bee: [.52, .14, -.05], humming: [.42, .10, .02], ladybug: [.40, .08, .05] }; // where a flyer comes down to sleep, seen from its little one
const NEXT = [[.72, .95], [.02, 1.45], [1.35, .55], [-1.15, .95], [1.5, 1.2], [-.6, 1.6]]; // where a little one lies beside its mother: to the side, towards the camera. The first free one is used

// api: state(), world(), name(), job(), fingers(), busy() something is being shown, feeding(), walk, lost, who(), focus(a) look at this family, night(v) or night() → how dark it is, ui(), isl(), all, C, size(),
// enter() everything else stops and the camera is ours, craft() → 'train', 'gas' or 'sub', carrier(v) where it is, away() balloon or submarine leaves, gone() it is out of sight, go(place), spark(x, y), close() the place is let go
export function bed(api, minutes = PLAY) {
  let played = 0, u = 0, phase = '', idle = 0, rest = 0, since = 0, was = '', job = -1, voice = null, voiceAt = 0, T_ = 0, hinted = false, last = 'farm', dear = null, level = 0, aim = 0, rate = 0, rolling = false, view = 'above', from = V(), tired = 0, waits = [], vel = {}; const each = new Set(); const at = V();
  // phase: 'dusk' the sun goes down. 'due' waiting for a free moment. 'bed' the good night. 'asleep' the end
  const L = {
    get phase() { return phase; }, get u() { return u; }, get due() { return phase === 'due'; }, get on() { return !!phase; }, get rolling() { return rolling; }, get level() { return level; }, get left() { return minutes * 60 - played; },
    soon() { played = max(played, minutes * 60); }, // for tests
    tick, look, follow,
    tap(x, y) { api.spark(x, y); },
    // the page was put away for a while (minutes), and is opened again
    back(away) { if (phase === 'asleep') { if (away > 60) location.reload(); } else if (away > 30 && phase !== 'bed') { played = u = 0; hinted = false; if (phase) { phase = ''; api.night(0); api.ui(); } } }
  };
  const pause = s => new Promise(f => waits.push([T_ + s, f])), both = (line, s) => Promise.all([say(line), pause(s)]);

  const empty = w => !w.day && !Object.keys(w.animals).length; // nobody lives here, so nobody can go to bed here
  function tick(dt, real = dt) {
    if (phase === 'asleep') return; const s = api.state(), w = api.world(); T_ += real; played += real; if (snd.voice !== voice) { voice = snd.voice; voiceAt = T_; } const talks = voice && T_ - voiceAt < voice.d + .3;
    if (s !== was || api.job() !== job) { was = s; job = api.job(); idle = rest = 0; } rest = talks ? 0 : rest + real; idle = talks || api.fingers() || s === 'walk' /* while an animal is open the last speed stays, but nobody walks */ && (api.walk.goal || api.walk.held || hypot(api.walk.stick.x, api.walk.stick.y) > .1 || abs(api.walk.me.v) > .2) ? 0 : idle + real;
    if (s === 'world' && !empty(w)) last = api.name(); if (s === 'focus') dear = api.who();
    if (!phase && played > minutes * 60) { phase = 'dusk'; u = api.night(); getJSON('sound/bed.json').then(keep).catch(() => {}); api.ui(); }
    if (phase === 'dusk') { u = min(1, u + real / FALL); api.night(u); if (u > .08 && !hinted && u < .8 && idle > 3 && calm(s)) { hinted = true; say('b_soon'); } if (u >= 1) { phase = 'due'; since = 0; } }
    if (phase) { sound(w, s); if (w?.day) w.day.sleeps = true; } // its clock stands still, so that no morning comes
    if (phase === 'due') { since += real; if (free(s)) s === 'map' ? api.go(last === 'air' || last === 'sea' ? 'farm' : last) : w.wild ? api.go('jungle') /* there is no good night in the big jungle yet */ : empty(w) ? api.go('farm') : start(); }
    if (phase !== 'bed') return;
    for (let i = waits.length - 1; i >= 0; i--) if (T_ >= waits[i][0]) waits.splice(i, 1)[0][1]();
    for (const f of each) f(dt); tired = min(1, tired + dt / 5); for (const b of api.all) lids(b, dt, AWAKE.includes(b.id) ? 0 : tired);
    if (level !== aim) { level = aim > level ? min(aim, level + rate * dt) : max(aim, level - rate * dt); $('sleep').style.setProperty('--dark', level.toFixed(4)); }
  }
  // ---- a free moment: nothing is going on, nobody speaks, and the child has not touched anything for a little while. The longer it takes, the shorter that while
  const story = () => !!api.lost.phase && api.lost.phase !== 'here', calm = s => ['map', 'world', 'walk'].includes(s) && !story();
  function free(s) {
    if (api.busy() || $('credits').open) return false; const need = lerp(5, 1.3, clamp(since / 120)); if (calm(s)) return idle > need || since > 240 && rest > 1.3;
    return ['world', 'walk', 'focus'].includes(s) && idle > (story() || api.feeding() ? 45 : 15); // it was left open, and nobody plays any more
  }
  // the sounds of the day go, those of the night come, both slowly
  function sound(w, s) {
    if (!w || s === 'ride' || s === 'load' || s === 'fly') return; const day = w.amb, dark = w.ambNight || 'amb_night', night = snd.want === dark, same = day === dark; if (!same && !night && u >= .5) ambience(dark, .0001);
    if (snd.amb && (u < 1 || phase === 'bed')) snd.amb.g.gain.value = .85 * (same ? 1 : night ? ease(.5, .95, u) : 1 - ease(.05, .5, u)) * (1 - ease(.45, 1, level)) + 1e-4;
  }

  // ---- the camera. look: where it should be when no family is looked at. follow: it starts and stops softly
  function look(G) {
    const w = api.world(), [W, H] = api.size(), tall = W < H, v = w.view; if (view.d) return void Object.assign(G, view); // a view made by hand: { x, y, z, d, yaw, p }
    if (view === 'above') { const up = (w.up || 0) * w.n; Object.assign(G, { x: v.at.x, y: v.at.y + (w.rise || 0) * w.n, z: v.at.z, d: tall ? v.tall : v.dist, yaw: 0, p: v.pitch + (tall ? .06 : 0) - up }); return; }
    api.carrier(at); if (view === 'train') { const dx = from.x - at.x, dy = from.y - at.y, dz = from.z - at.z, d = hypot(dx, dy, dz); Object.assign(G, { x: at.x, y: at.y, z: at.z, d, yaw: atan2(dx, dz), p: asin(dy / d) }); }
    else Object.assign(G, { x: at.x, y: at.y, z: at.z, d: view === 'gas' ? (tall ? 26 : 20) : (tall ? 17 : 13), yaw: view === 'gas' ? -.5 : .3, p: view === 'gas' ? .06 : .10 });
  }
  function follow(C, G, dt) { const o = view === 'above' ? 1.35 : 1.9; for (const n of ['x', 'y', 'z', 'd', 'yaw', 'p']) { const g = n === 'yaw' ? C.yaw + turn(C.yaw, G.yaw) : G[n], x = C[n] - g, v = vel[n] || 0, a = (v + o * x) * dt, e = exp(-o * dt); C[n] = g + (x + a) * e; vel[n] = (v - o * a) * e; } }
  const darker = (to, s) => { aim = to; rate = abs(to - level) / s; };

  // ---- everybody comes to rest
  const riding = b => api.lost.sat && b === api.lost.a?.beast;
  function settle(w) {
    for (const b of api.all) { if (riding(b)) continue; b.stopGo?.(); b.held = true; b.mode = 'stand'; for (const k in b.p) b.p[k] = 0; }
    const [W, H] = api.size(); for (const id in w.animals) { const a = w.animals[id], b = a.beast; if (a.lost) continue; const Y = a.yaw ?? 0, d = turn(Y, b.yaw); a.side = b.sea && a.side ? a.side : d < 0 ? -1 : 1; b.face = Y + a.side * (W < H ? .55 : .72); if (!a.sea) beside(a, Y, w); }
  }
  function beside(a, Y, w) {
    const b = a.beast, S = b.scale, taken = [[b.x, b.z, S * .9]]; for (const q of [...(a.mum ? [a.mum] : []), ...a.kids]) {
      if (q.ride || q.still) continue; const k = q === a.mum ? S * .4 : q.scale, spots = (q === a.mum ? [[1.3, -.1]] : a.mum ? [[.6, 1.35], ...NEXT] : NEXT).map(([la, fw]) => { const f = fw * S + .45 * k, l = a.side * (la * S + Math.sign(la) * .3 * k); return [b.x + sin(Y) * f - cos(Y) * l, b.z + cos(Y) * f + sin(Y) * l]; });
      const [x, z] = spots.find(([x, z]) => (!q.free || q.free(x, z)) && taken.every(([p, o, r]) => hypot(x - p, z - o) > r + k * .62)) || [q.x, q.z]; taken.push([x, z, k * .5]); const there = () => { q.face = Y + a.side * (q === a.mum ? .4 : .3); };
      const dx = x - q.x, dz = z - q.z, d = hypot(dx, dz); if (d < .3) { there(); continue; } const m = clamp(((b.x - q.x) * dx + (b.z - q.z) * dz) / d / d), ex = q.x + dx * m - b.x, ez = q.z + dz * m - b.z, room = S * .85 + k * .5; // round the parent, not through it
      if (hypot(ex, ez) > room || m < .05 || m > .95) q.go(x, z, 1.5).then(there); else { const r = (room + .35) * (dz * (x - b.x) - dx * (z - b.z) >= 0 ? 1 : -1); q.go(b.x + dz / d * r, b.z - dx / d * r, 1.5).then(() => q.go(x, z, 1.5)).then(there); }
    }
  }
  // to sleep; a flyer lands beside its little one
  function sleep(a, b = a.beast) { doze(b); const o = LAND[a.id]; if (b !== a.beast || !o || !a.visit) return; const p = a.visit.clone(), k = a.kids[0], q = V(k.x + o[0], k.y + o[1], k.z + o[2]); (async () => { for (let i = 1; i <= 30; i++) { a.visit.lerpVectors(p, q, ease(0, 30, i)); await pause(.08); } })(); }
  const fizz = w => w.sea_ ? q => w.bits.burst('bubble', 8, q.b.jaw || q.b.head ? q.mouth(V()) : q.pos.clone(), { col: ['#ffffff', '#d2f6ff'], size: .13 * max(.5, q.scale), v: 1, s: .4, g: .7, life: 2.4, jit: .2, gap: .07 }) : null;

  // ---- the good night
  async function start() {
    phase = 'bed'; const w = api.world(), n = api.name(), bubbles = fizz(w); api.enter(); view = 'above'; vel = {}; tired = 0; $('sleep').hidden = false; $('sleep').style.setProperty('--dark', 0); const lines = getJSON(`sound/bed-${n}.json`).then(keep).catch(() => {}); settle(w);
    await pause(.6); await both('b_time', 4.5); await lines;
    // the train goes home
    const craft = api.craft(); api.carrier(at); if (craft === 'train') { const d = api.isl().train.dir; const [W, H] = api.size(); W < H ? from.set(at.x - d * 8, 7.2, at.z - 15) : from.set(at.x - d * 7, 5.8, at.z - 11); } view = craft; await pause(2.4); const line = say('b_' + craft); if (craft === 'train') play('whistle', { vol: .28 }); await pause(1.2); if (craft === 'train') { rolling = true; pause(16).then(() => { rolling = false; }); } else api.away(); await Promise.all([line, pause(craft === 'train' ? 7.5 : 7)]);
    // in the town there are people
    if (w.day) await (await import('./nighttown.js')).town({ w, pause, both, darker, yawn, doze, tall: () => { const [W, H] = api.size(); return W < H; }, see: v => { view = v; }, each }); else {
    // the animals are tired
    view = 'above'; const all = Object.values(w.animals).filter(a => !a.lost), awake = a => AWAKE.includes(a.id); for (const a of all) { a.with = a.kids[0]; if (a.sea && !a.visit && !awake(a)) a.kids.forEach((k, i) => a.kidCome?.(k, i)); }
    api.all.filter(b => !AWAKE.includes(b.id) && !riding(b)).forEach((b, i) => pause(1.2 + (i * 1.37) % 4.2).then(() => { if (!b.dozing) yawn(b, bubbles); })); darker(.10, 6); await both('b_tired', 6.2); if (craft !== 'train') api.gone();
    for (const b of w.extras) if (!all.some(a => a.mum === b) && !AWAKE.includes(b.id)) doze(b); if (api.lost.a && !riding(api.lost.a.beast)) doze(api.lost.a.beast);
    // from one family to the next. The one the child was with comes last
    all.sort((a, b) => a.beast.x - b.beast.x); const end = all.includes(dear) && !awake(dear) ? dear : all.filter(a => !awake(a)).pop(); all.splice(all.indexOf(end), 1); let i = 0;
    for (const a of all) { darker(.10 + .28 * ++i / all.length, 7); api.focus(a); await pause(2.1); const said = say('b_' + a.id); if (awake(a)) { a.beast.cheer(); await Promise.all([said, pause(4.2)]); continue; } yawn(a.beast, bubbles); await pause(1.3); a.kids.forEach((k, j) => pause(j * .4).then(() => yawn(k, bubbles))); if (a.mum) pause(.7).then(() => yawn(a.mum)); await pause(2.6); sleep(a); await pause(1.1); a.kids.forEach(doze); if (a.mum) doze(a.mum); await Promise.all([said, pause(1.7)]); }
    // the last ones yawn, and yawn again, and it gets darker and darker
    { const a = end, grown = [a.beast, ...(a.mum ? [a.mum] : [])]; api.focus(a); darker(.62, 13); await pause(2.4); const said = say('b_' + a.id); grown.forEach(b => yawn(b, bubbles)); await pause(1.7); a.kids.forEach((k, j) => pause(j * .5).then(() => yawn(k, bubbles))); await Promise.all([said, pause(4.4)]); grown.forEach(b => yawn(b, bubbles)); await pause(1.9); a.kids.forEach((k, j) => pause(j * .4).then(() => yawn(k, bubbles))); await pause(1.6); darker(1, 13); sleep(a); if (a.mum) doze(a.mum); await pause(2.2); a.kids.forEach(doze); await both('b_end', 5); } }
    while (level < 1) await pause(.1);
    await pause(1); each.clear(); phase = 'asleep'; ambience(null); view = 'above'; api.close(); $('sleep').classList.add('end');
  }

  // ---- the moon of the sleeping game: a tap says good night, a grown-up who holds it for two seconds makes it morning
  { const m = $('sleep').querySelector('button'); let hold = 0, down = 0; const up = () => { clearTimeout(hold); m.classList.remove('held'); }; m.addEventListener('pointerdown', () => { down = performance.now(); m.classList.add('held'); hold = setTimeout(() => location.reload(), 2000); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) m.addEventListener(n, up); m.addEventListener('click', () => { if (performance.now() - down < 700) say('b_shh'); }); }
  return L;
}
