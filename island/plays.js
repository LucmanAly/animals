// The games of the town: short things the child does together with a grown-up, with a clear end. Now: crossing the road, and a ride on the bus.
//   w.plays.list                 the games: { id, name, pic }. main.js makes a round button for each
//   w.plays.open(api)            once, when the place is there. api: see main.js
//   w.plays.start('cross')       begins; stop() ends it at any moment
// Two friends, a grown-up and a child, always stand on the platform. They are nobody from the running day (day.js), so the day goes on without them.
// A game is a row of steps. Each step waits for a tap on its round button (or on the thing itself). After a while a hand points, and at last the grown-up
// does it alone: nothing can go wrong, and nobody has to do anything. Everything waits on the clock below, never on setTimeout: stop() empties it, and nothing wakes up later.
import * as T from 'three';
import { getJSON, keep, play, say, hush, clamp, lerp, ease, turn } from '../core.js';
import { Person } from './people.js';
import { loopLength as LEN, lane, PLOTS, BUS, CROSS } from './town.js';
const { sin, cos, PI, min, max, abs, hypot, atan2, asin, exp } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), $ = i => document.getElementById(i);

export const LIST = [{ id: 'cross', name: 'Cross the road', steps: ['red', 'left', 'right', 'hand', 'go'] }, { id: 'ride', name: 'Ride the bus', steps: ['wave', 'in', 'bell', 'out', 'bye'] }];
const HINT = 5, ALONE = 13; // seconds of rest until a hand points, and until the grown-up does it
const HOME = [[1.9, 14.3], [.95, 14.35]], KERB = [[.95, 11.7], [.05, 11.65]], WAIT = [[-9.0, 12.3], [-8.2, 11.85]]; // the grown-up, the child: on the platform, before the crossing, at the bus stop
const STOP = LEN + BUS.x; // here the town bus stops

export async function plays(ctx, w, day) {
  const { scene, traffic } = w, P = day.paths, folk = day.folk, bus = day.cars.bus, near = (p, x, z, d) => hypot(p.x - x, p.z - z) < d;
  const [guide, kid] = await Promise.all([Person.make('man', { skin: 1, hair: 'brown', cloth: '#3f9f8f' }), Person.make('boy', { skin: 1, hair: 'brown', cloth: '#e2574c' })]), pair = [guide, kid];
  pair.forEach((p, i) => { p.name = ['guide', 'kid'][i]; p.H = day.floor; p.m = P.walker(p); p.at = 'street'; p.m.out = true; scene.add(p.root); folk.push(p); });
  let api = null, now = null, step = null, clock = 0, waits = [], run = 0, idle = 0, talking = false, line = '', hinted = false, rest = 6, shown = false;
  // ---- time, for this game only. Whatever comes from outside goes through live(): when the game has stopped it never comes back
  const until = ok => new Promise(f => { ok() ? f() : waits.push([ok, f]); }), sec = s => { const e = clock + s; return until(() => clock >= e); };
  const live = q => { const me = run; return new Promise((f, no) => q.then(v => { if (me === run) f(v); }, e => { if (me === run) no(e); })); }, able = day.skills(sec, until);
  // walks somewhere, but never for ever: when somebody stands in the way for long, the game goes on without the last step
  const walk = (p, x, z, s = 8) => { const e = clock + s; let ok = false; p.m.to(x, z).then(() => { ok = true; }); return until(() => { if (!ok && clock > e && !P.zoneAt(p.x, p.z)) p.m.stop(), ok = true; return ok; }); }, slow = (p, q) => { const e = clock + 5; let ok = false; p.m.straight(...q, .8).then(() => { ok = true; }); return until(() => ok || clock > e && (p.m.stop(), true)); };
  const tell = async id => { hush(); line = id; const me = run, n = ++said; talking = true; idle = 0; const ok = await live(api.say(id)); if (me === run && n === said) { talking = false; idle = 0; } return ok; }; let said = 0;
  const home = () => { pair.forEach((p, i) => { p.place(...HOME[i], .12 - .2 * i); p.face = null; p.look = null; }); };

  // ---- away from whatever they are doing. Only while the picture is covered, or before anybody has seen them
  // puts the two somewhere while the picture is covered, a little to the side if somebody stands there
  const put = (L, yaw) => { const open = q => L.every(([x, z]) => P.room(x + q, z) > .45 && !folk.some(o => !pair.includes(o) && o.m.out && !o.ride && near(o, x + q, z, 1.0))), q = [0, .5, -.5, 1, 1.6, 2.4, 3.2].find(open) ?? 0; pair.forEach((p, i) => p.place(L[i][0] + q, L[i][1], yaw)); };
  const halt = p => { const m = p.m; m.goal = null; p.to = p.stopGo = p.waits = p.next = p.waving = null; p.face = p.look = p.joining = p.bus = null; if (p.child) p.letGo(); if (p.ride) { p.ride.leave(p); scene.add(p.root); } p.seat = null; p.p.sit = p.q.sit = 0; Object.assign(p.p, { jaw: 0, nod: 0, look: 0, smile: .5 }); p.H = day.floor; p.root.visible = true; m.out = true; m.wait = m.yields = 0; m.atGate = 0; p.at = 'street'; if (bus.busy === p) bus.busy = null; };
  function clear() {
    run++; waits = []; talking = false; step = null; traffic.hold = null; day.rider = null; said++; pair.forEach(halt);
    if (bus.people.driver) bus.people.driver.waving = null; home();
  }

  // ---- the camera: where it stands and what it looks at. The child may look around with a finger
  const eye = V(), to = V(), e1 = V(), t1 = V(), turnBy = { yaw: 0, pitch: 0, t: 9 }; let shot = null, quick = true, pace = 2.2; const film = (f, o = {}) => { shot = f; pace = o.pace || 2.2; if (o.cut) quick = true; if (!o.keep) turnBy.yaw = turnBy.pitch = 0; };
  const tall = () => innerWidth < innerHeight, mid = (h = 0) => V((guide.x + kid.x) / 2, h, (guide.z + kid.z) / 2);
  const behind = (e, t) => { const m = mid(), k = tall(); e.set(m.x + (k ? .2 : -.4), k ? 2.5 : 2.3, min(15.3, m.z + (k ? 4.0 : 3.6))); t.set(m.x * .5 - (k ? .1 : .2), k ? 1.15 : 1.2, m.z - 5); };
  const looks = side => (e, t) => { e.set(kid.x - .1, 1.45, kid.z - .55); const y = PI + side * 1.18; t.set(e.x + sin(y) * 6, 1.05, e.z + cos(y) * 6); }; // through the eyes of the child. side 1: to the left
  const faces = (e, t) => { const m = mid(), k = tall(); e.set(m.x + 1.5, 1.6, m.z - (k ? 4.6 : 3.9)); t.set(m.x, k ? 1.0 : 1.15, m.z); };
  const atStop = (e, t) => { const k = tall(); e.set(k ? -4.3 : -4.7, k ? 2.7 : 2.4, k ? 11.6 : 11.5); t.set(-11.4, k ? 1.0 : 1.2, 11.2); };
  const seen = { yaw: -1.25, at: null }; // in the bus, seen from the bus: 0 to the front, below 0 to the window on the right
  const inBus = (e, t, dt) => { kid.eyeAt(e); const y = bus.yaw; let a = -1.25; if (seen.at && turnBy.t > 3) { const q = atan2(seen.at.x - e.x, seen.at.z - e.z); a = clamp(turn(y, q), -1.85, -.6); } seen.yaw += (a - seen.yaw) * (1 - exp(-dt * 1.6)); const f = y + seen.yaw; e.y = bus.root.position.y + 2.0; e.x += sin(y) * .30 - cos(y) * .10; e.z += cos(y) * .30 + sin(y) * .10; /* a little higher and nearer to the window than the child sits, or all one sees is the seat in front */ t.set(e.x + sin(f) * 6, e.y - .1, e.z + cos(f) * 6); };
  function camera(cam, dt, W, H) {
    if (!shot) return; shot(e1, t1, dt); turnBy.t += dt; const eyes = shot.eyes; { const d = t1.clone().sub(e1), r = d.length(), y = atan2(d.x, d.z) + turnBy.yaw, q = asin(clamp(d.y / r, -1, 1)) + turnBy.pitch, n = V(sin(y) * cos(q), sin(q), cos(y) * cos(q)).multiplyScalar(r); if (eyes) t1.copy(e1).add(n); else { e1.copy(t1).sub(n); e1.y = max(e1.y, .5); } }
    if (quick || shot === inBus) { quick = false; eye.copy(e1); to.copy(t1); } else { const k = 1 - exp(-dt * pace); eye.lerp(e1, k); to.lerp(t1, k); }
    const fov = shot === inBus ? tall() ? 74 : 56 : tall() ? 64 : 44; if (cam.fov !== fov || cam.near !== .12) { cam.fov = fov; cam.near = .12; } cam.position.copy(eye); cam.lookAt(to); cam.setViewOffset(W, H, 0, shot === inBus ? 0 : H * (tall() ? .03 : .10), W, H); cam.updateProjectionMatrix();
  }
  inBus.eyes = true;

  // ---- one step: say what comes, wait for the tap
  const box = $('deeds'), draw = () => { for (const b of box.children) { const i = now.steps.indexOf(b.dataset.s), k = step ? now.steps.indexOf(step.id) : now.n; b.classList.toggle('done', i < k || i < now.n); b.classList.toggle('now', !!step && i === k); } };
  async function deed(id, words, at) { step = { id, at, hit: false }; now.n = now.steps.indexOf(id); hinted = shown = false; idle = 0; draw(); if (words) tell(words); const s = step; await until(() => s.hit || idle > ALONE); step = null; now.n++; hide(); draw(); play('button', { vol: .4 }); }
  const hide = () => $('point').setAttribute('hidden', '');
  const press = id => { if (!now) return; if (step?.id === id) { step.hit = true; return; } play('pop1', { vol: .5 }); idle = max(idle, HINT); if (step && !talking) tell(line); };
  function point(dt) { // the hand that helps
    if (!step) return; if (!talking) idle += dt; if (idle < HINT) return shown && (shown = false, hide()); if (!hinted) { hinted = true; if (line) { const i = idle; tell(line); idle = i; } }
    const b = [...box.children].find(q => q.dataset.s === step.id); if (!b) return; const r = b.getBoundingClientRect(), p = .5 + .5 * sin(clock * 4), o = $('point'); shown = true; o.removeAttribute('hidden'); o.style.transform = `translate(${r.left + r.width / 2 - 16}px,${r.top + r.height * .55 + p * 9}px) scale(${1.08 - .1 * p})`;
  }
  const spark = (p, y = 1.9) => { ctx.bits.burst('star', 14, V(p.x, y, p.z), { col: ['#ffd23f', '#ffffff', '#ff8fb0', '#7fd0ff'], size: .2, v: 2.2, s: 1.6, g: -2.2, life: 2.2 }); }, hearts = () => ctx.bits.burst('heart', 9, mid(1.7), { size: .17, v: 1.3, s: .9, g: -.4, life: 2.2, gap: .12 });
  const both = f => Promise.all(pair.map(f)), veil = on => live(api.veil(on)), smile = () => { for (const p of pair) p.p.smile = 1; };

  // ============ crossing the road: stop at red, look both ways, hold hands, walk
  async function cross() {
    put(KERB.map(([x, z]) => [x, z + 1.6]), PI); film(behind, { cut: true }); tell('c_hi'); await veil(false);
    await sec(1.2); await both((p, i) => walk(p, ...KERB[i])); for (const p of pair) p.face = PI; await until(() => { const c = traffic.cars; if (c === 'stop') traffic.t = max(traffic.t % 24.5, 21.4); else if (c === 'slow') traffic.t = 0; return c === 'go'; }); /* it turns red for people soon. Who is on the crossing gets over in peace, see town.js; at yellow nobody has begun to cross */ traffic.hold = 'go'; if (talking) await until(() => !talking);
    await deed('red', 'c_red', V(-2.5, 2.4, 4.9)); day.tone('pop0', guide, .4);
    for (const [id, side] of [['left', 1], ['right', -1]]) {
      await deed(id, 'c_' + id); const f = looks(side); f.eyes = true; film(f, { pace: 3 }); kid.root.visible = false; for (const p of pair) p.p.look = side * .95; await sec(1.3);
      const far = c => side > 0 ? LEN - c.s : c.s, c = day.traffic().filter(c => c.dir === side && !c.way && !c.away && c.v > .3 && far(c) < 36).sort((a, b) => far(a) - far(b))[0];
      if (c) { await tell(c.kind === 'car' ? 'c_car' : 'c_bus'); const e = clock + 14; await until(() => clock > e || c.v < .05 || far(c) > 40); await sec(.5); } else { await tell('c_none'); await sec(.3); }
      if (side < 0) film(behind, { pace: 2.6 }); for (const p of pair) p.p.look = 0; if (side < 0) { await sec(.45); } }
    kid.root.visible = true; await sec(.5);
    await deed('hand', 'c_hand'); const h = able.hand(guide, kid, 1); await h; smile(); hearts(); play('star1', { vol: .5 });
    traffic.hold = null; traffic.t = 13; await until(() => traffic.cars === 'stop'); traffic.hold = 'stop'; await until(() => P.may(1, guide.m)); await sec(.3);
    await deed('go', 'c_go', V(-2.5, 2.4, 4.9)); await walk(guide, .9, 2.7, 16); traffic.hold = null; film(faces, { pace: 1.7 }); smile(); await sec(1.2); play('win', { vol: .5 }); spark(guide, 2.4); spark(kid, 1.7); kid.look = guide; await tell('c_end'); kid.look = null; await sec(.4); await tell('c_zoo'); await sec(.8);
  }

  // ============ a ride on the town bus: wait, get in, look out of the window, press the bell, get out, say thank you
  // the bus is brought nearer while the picture is covered, so that nobody waits long: from wherever it drives or stands at a light, or out of the tunnel. Only when there is room on the road
  function soon() {
    const v = bus, T_ = w.cars; if (v.stands || v.busy || !v.closed || !v.way && !v.away && past(STOP) > -21 && past(STOP) < 1) return; const g = T_.gate && T_.gate !== v ? T_.gate : null, S = [19, 16.5, 14, 12, 10].map(q => STOP - q).find(s => (!g || s > STOP - 13) && !T_.cars.some(c => c !== v && c.dir > 0 && abs(((c.s - s + LEN * 1.5) % LEN) - LEN / 2) < (c.s < s ? 9.5 : 8.5))); if (S === undefined) return;
    if (T_.gate === v) T_.gate = null; T_.queue = T_.queue.filter(c => c !== v); if (!T_.cars.includes(v)) T_.add(v); v.place(S, 1); v.v = 2; v.turned = false; v.root.visible = true;
  }
  const nearest = (x, z) => { let b = 0, bd = 1e9; for (let s = 0; s < LEN; s += .5) { const [X, Z] = lane(s, 1.4), d = hypot(X - x, Z - z); if (d < bd) { bd = d; b = s; } } return b; }, past = s => ((bus.s - s + LEN * 1.5) % LEN) - LEN / 2; // below 0: the bus is not there yet
  const SIGHTS = ['home2', 'hospital', 'fire', 'school', 'home1', 'shop'].map(n => ({ n, at: V(PLOTS[n].x, 2, PLOTS[n].z), s: nearest(PLOTS[n].x, PLOTS[n].z) }));
  async function ride() {
    day.rider = { holds: true }; soon(); put([[WAIT[0][0] + 2.6, 12.0], [WAIT[1][0] + 2.9, 11.9]], -PI / 2); film(atStop, { cut: true }); tell('r_hi'); await veil(false);
    await both((p, i) => walk(p, ...WAIT[i])); for (const p of pair) p.face = PI + .5; await until(() => !talking);
    const comes = () => bus.stands || !bus.away && !bus.way && past(STOP) > -21 && past(STOP) < .6 && bus.halt; for (const p of pair) p.look = { get x() { return bus.root.position.x; }, y: 1.8, get z() { return bus.root.position.z; } }; await until(comes);
    await deed('wave', bus.stands ? 'r_here' : 'r_comes', bus); kid.p.smile = guide.p.smile = 1; guide.wave(2.4); kid.wave(2.4); greet(); play('pop1', { vol: .4 }); await sec(1.6); await until(() => bus.stands); for (const p of pair) p.look = null; if (talking) await until(() => !talking);
    await deed('in', 'r_in', bus); able.getIn(kid, bus, 'e'); { const e = clock + 9; await until(() => clock > e || kid.bus && kid.y > .45); } guide.m.to(...day.kerb(bus)); await sec(1.4);
    await veil(true); pair.forEach((p, i) => { halt(p); p.m.out = false; bus.board(p, 'de'[i]); p.at = 'bus'; }); /* the way to the seats is long: they sit when the picture is back */ kid.root.visible = false; seen.at = null; seen.yaw = -1.25; film(inBus, { cut: true }); day.rider.holds = false; tell('r_sit'); await veil(false); await until(() => past(STOP) > 4); let red = false;
    for (const q of SIGHTS) { await until(() => { if (!red && !talking && bus.v < .05 && bus.closed && traffic.cars === 'stop' && abs(bus.root.position.z - CROSS[1]) < 3) { red = true; tell('r_red'); } return past(q.s) > -6.5; }); seen.at = q.at; if (turnBy.t > 3) tell('r_' + q.n); await until(() => past(q.s) > (q.n === 'shop' ? -3 : 5)); if (seen.at === q.at) seen.at = null; }
    until(() => past(STOP) > -4.5).then(() => { if (step?.id === 'bell') step.hit = true; }); /* the grown-up presses it in time */ await deed('bell', 'r_bell'); play('bell', { vol: .6 }); if (day.rider) day.rider.holds = true; await until(() => bus.stands);
    await deed('out', 'r_out', bus); await able.take(bus, guide); await veil(true); kid.root.visible = true; film(atStop, { cut: true });
    pair.forEach((p, i) => { halt(p); p.bus = bus; p.H = day.step(bus); p.place(...day.spotIn(bus, -.1, -.75 - .95 * (1 - i)), bus.yaw); }); bus.busy = guide; const down = async p => { for (const q of [day.spotIn(bus, -.45, -.12), day.kerb(bus)]) await slow(p, q); p.H = day.floor; p.bus = null; }; await veil(false); await down(kid); walk(kid, ...WAIT[1]).then(() => { kid.face = PI; }); /* the child first, to the farther place: nobody stands in the other's way */ await sec(.8); await down(guide); bus.busy = null; await walk(guide, ...WAIT[0]); for (const p of pair) { p.face = PI + .5; p.look = { get x() { return bus.root.position.x; }, y: 1.8, get z() { return bus.root.position.z; } }; }
    await deed('bye', 'r_bye', bus); guide.wave(3); kid.wave(3); greet(); smile(); day.rider = null; await sec(2.6); play('win', { vol: .5 }); spark(guide, 2.4); spark(kid, 1.7); for (const p of pair) { p.look = null; p.face = .75; } await sec(.8); await until(() => !talking); await tell('r_zoo'); await sec(.8);
  }
  let undo = null; const greet = () => { const d = bus.people.driver, R = d.grips.R; if (!R) return; d.p.smile = 1; d.grips.R = null; d.wave(2.4, -1); undo = () => { if (d.grips) d.grips.R = R; d.p.smile = .5; undo = null; }; sec(2.6).then(() => undo?.()); }; // the driver waves back: one hand leaves the wheel for a moment, and the bus stands

  const GAMES = { cross, ride };
  const L = {
    list: LIST, pair, done: new Set(), get on() { return !!now; }, get game() { return now?.id; }, get step() { return step?.id; }, get talking() { return talking; },
    open(a) { api = a; },
    async start(id) {
      if (now || !api) return; const G = LIST.find(g => g.id === id); clear(); now = { ...G, n: 0 }; box.innerHTML = ''; for (const s of G.steps) { const b = document.createElement('button'); b.dataset.s = s; b.setAttribute('aria-label', NAMES[s]); b.innerHTML = `<svg viewBox="0 0 48 48">${ICONS[s]}</svg>`; b.onclick = () => press(s); box.append(b); } draw(); const pack = getJSON('sound/play-road.json').then(keep).catch(() => {});
      await Promise.all([veil(true), live(pack)]); await GAMES[id](); L.done.add(id); await L.stop();
    },
    // the end, or the child goes back: covered for a moment, then the view from above. The two are on the platform again
    async stop() { if (!now || now.ends) return; now.ends = true; run++; waits = []; step = null; hide(); hush(); await api.veil(true); if (!api) return; undo?.(); clear(); const id = now.id; now = null; shot = null; box.innerHTML = ''; api.done(id); await api.veil(false); },
    close() { run++; waits = []; api = null; now = null; hide(); box.innerHTML = ''; for (const p of pair) if (p.ride) p.ride.leave(p); },
    camera, press, look(dx, dy) { turnBy.t = 0; const wide = shot?.eyes ? 1.2 : .5; turnBy.yaw = clamp(turnBy.yaw + dx * (shot?.eyes ? 1 : -1), -wide, wide); turnBy.pitch = clamp(turnBy.pitch + dy * (shot?.eyes ? 1 : -.5), -.35, .35); },
    // a tap on the picture: the thing of this step, or in the bus a house that goes by
    tap(x, y) { if (step?.at) { const a = step.at, p = a.isVector3 ? a : a.root.position.clone().setY(1.5); if (api.hit(x, y, p, a.isVector3 ? 1.3 : 2.8) < 1) return press(step.id); } if (step?.id === 'hand' && pair.some(p => api.hit(x, y, V(p.x, 1, p.z), .9) < 1)) return press('hand'); play('pop1', { vol: .4 }); idle = max(idle, step ? HINT - .5 : 0); if (shot !== inBus) { smile(); if (!kid.child && !kid.to && !kid.bus && !kid.ride) kid.wave(1.6, kid.parentHand ? guide.leadSide : -1); } },
    focus: v => shot === inBus ? v.copy(bus.root.position) : v.copy(mid()),
    tick(dt) { clock += dt; const q = waits; waits = []; const me = run; for (let i = 0; i < q.length; i++) { if (me !== run) break; q[i][0]() ? q[i][1]() : waits.push(q[i]); } if (now) return point(dt); if ((rest -= dt) < 0) { rest = 9 + Math.random() * 8; const p = pair[Math.random() * 2 | 0]; p.p.smile = 1; p.wave(2.2); } }
  };
  // seen from above, the two say what they are there for
  for (const p of pair) w.things.push({ id: 'guide', obj: p.root, at: V(0, .75 * p.K.eye.at[1] * p.scale, 0), r: .62, act: () => { p.p.smile = 1; p.wave(2.4); }, gone: () => !!now });
  home(); return L;
}
const NAMES = { red: 'Stop at red', left: 'Look one way', right: 'Look the other way', hand: 'Hold hands', go: 'Walk at green', wave: 'Wave to the driver', in: 'Get in', bell: 'Press the bell', out: 'Get out', bye: 'Thank you, driver' };
// ---------- the pictures on the buttons
const eyes = d => `<g fill="#fff" stroke="#25303b" stroke-width="2.500"><ellipse cx="15" cy="19" rx="9" ry="10.500"/><ellipse cx="33" cy="19" rx="9" ry="10.500"/></g><g fill="#25303b"><circle cx="${15 + d * 4}" cy="20" r="4.600"/><circle cx="${33 + d * 4}" cy="20" r="4.600"/></g><path d="${d < 0 ? 'M37 39H11m7-6-7 6 7 6' : 'M11 39h26m-7-6 7 6-7 6'}" fill="none" stroke="#2f86d8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
const coach = '<rect x="3" y="12" width="33" height="23" rx="5" fill="#2f8fc9"/><path d="M7 16h7v8H7zM17 16h7v8h-7z" fill="#dff3ff"/><g fill="#25303b" stroke="#fff" stroke-width="2"><circle cx="11" cy="36" r="4.500"/><circle cx="28" cy="36" r="4.500"/></g>', palm = '<path d="M30 45c-6 0-8-3-11-9l-5-9c-1.500-3 2-5 4-2.500l4 5V10c0-4 5-4 5 0v11V7c0-4 5-4 5 0v14V9.500c0-4 5-4 5 0V23v-8c0-4 5-4 5 0v17c0 8-4 13-12 13z" fill="#f2b98a" stroke="#7a4a2c" stroke-width="2.500" stroke-linejoin="round"/>';
const man = (c, legs) => `<g stroke="${c}" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round" fill="none"><circle cx="24" cy="10" r="3.500" fill="${c}"/>${legs}</g>`;
const ICONS = {
  red: '<rect x="9" y="1" width="30" height="46" rx="9" fill="#2c343e"/>' + man('#ff5a48', '<path d="M24 20v9M21.500 30v10M26.500 30v10M17 21v9M31 21v9M18 20h12"/>'), go: '<rect x="9" y="1" width="30" height="46" rx="9" fill="#2c343e"/>' + man('#4fe87a', '<path d="M24 20v8l-6 12M24 28l6 5 1 7M24 20l-7 7M24 20l7 6"/>'),
  left: eyes(-1), right: eyes(1),
  hand: '<g stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M15 18v13M12 31v13M18 31v13M8 20v10" stroke="#3f9f8f" stroke-width="5.500"/><path d="M12 32v12M18 32v12" stroke="#2f5f9f" stroke-width="5.500"/><path d="M35 28v7M32 36v8M38 36v8M41 28v7" stroke="#e2574c" stroke-width="5"/><path d="M18 20l7 10 8-3" stroke="#25303b" stroke-width="4"/></g><circle cx="15" cy="9" r="6" fill="#f2b98a" stroke="#7a5236" stroke-width="2"/><circle cx="36" cy="20" r="5.500" fill="#f2b98a" stroke="#7a5236" stroke-width="2"/><path d="M34 12c-5-3.500-6-5-6-7a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 2-1 3.500-6 7z" fill="#ff5c7a"/>',
  wave: palm + '<path d="M8 12c-3 3-4 6-4 10M12 6C6 9 3 12 1 17" transform="translate(2 -2)" fill="none" stroke="#2f86d8" stroke-width="3" stroke-linecap="round"/>',
  in: coach + '<rect x="26" y="15" width="9" height="19" rx="1.500" fill="#fff6dc"/><path d="M46 25H31m6-6-6 6 6 6" fill="none" stroke="#2f9a5b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>', out: coach + '<rect x="26" y="15" width="9" height="19" rx="1.500" fill="#fff6dc"/><path d="M30 25h15m-6-6 6 6-6 6" fill="none" stroke="#2f9a5b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  bell: '<rect x="8" y="3" width="32" height="42" rx="8" fill="#ffc83a"/><circle cx="24" cy="29" r="10" fill="#d8322f" stroke="#fff" stroke-width="3"/><path d="M24 7c4 0 5 3 5 6l1.500 2.500h-13L19 13c0-3 1-6 5-6z" fill="#25303b"/>',
  bye: '<path d="M24 44C9 33 4 25.500 4 17.500 4 11 9 6.500 14.500 6.500c4 0 7.500 2.200 9.500 5.700 2-3.500 5.500-5.700 9.500-5.700C39 6.500 44 11 44 17.500 44 25.500 39 33 24 44z" fill="#ff5c7a"/><g transform="translate(9 9) scale(.62)">' + palm + '</g>'
};
