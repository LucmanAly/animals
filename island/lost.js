// "Who is lost?": an animal stands in the wrong place, and the child takes it home by train. See making/ISLAND.md, "Who is lost?".
// Short, with a clear end, once for each animal until the page is opened again. Nothing can go wrong: a wrong picture only tells something,
// and whoever leaves half-way finds the animal where it was. At home the animal is the one that lives there, so there is never one too many in memory.
import * as T from 'three';
import { getJSON, keep, play, say, wait, clamp, lerp, ease, turn } from '../core.js';
import { stand } from '../land.js';
import { DECK } from './land.js';
const { sin, cos, PI, min, max, hypot, atan2 } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), $ = i => document.getElementById(i);

// Who stands where. home: its place. not: the other picture. at: x, z, which way it looks. size: as at home
// models/a/guest-ID.json is a lighter copy of the animal, sound/lost-ID.json its lines and its voice: see making/src/lost.py
export const GUESTS = {
  farm: { id: 'penguin', name: 'Penguin', home: 'ice', not: 'jungle', at: [3.6, 10.6, -.35], size: .72 },
  desert: { id: 'tiger', name: 'Tiger', home: 'jungle', not: 'farm', at: [1.2, 10.4, .5], size: 1.0 },
  savanna: { id: 'sheep', name: 'Sheep', home: 'farm', not: 'ice', at: [2.4, 11.0, -.5], size: .84 },
  ice: { id: 'camel', name: 'Camel', home: 'desert', not: 'sea', at: [4.6, 10.6, -.6], size: 1.0 }
};
const STROLL = 1.9, HINT = 8; // steps a second when child and animal walk together; seconds of rest before the hand points

// api: cam, size() → [W, H], state(), world(), isl(), all, walk, pan, meet(a), leave(), who(), hold(on) the picture of the train, go(place), ready() the map of squares, stroll(x, z, yaw) on foot from here, ui()
export function lost(api) {
  const helped = new Set(), hand = $('point'), at = V(), seat = V(), dir = V(); let g = null, a = null, b = null, phase = '', mode = '', idle = 0, said = false, sat = false, hop = null, route = null, trail = [], foot = false, ground = null, eager = false, stop = null, asked = 0;
  // phase: 'here' it stands in the wrong place. 'ask' the two pictures. 'come' on the way to the train. 'ride'. 'back' at home, on the way to its family. 'end' the happy moment
  const L = {
    get phase() { return phase; }, get a() { return a; }, get guest() { return g; }, get sat() { return sat; }, helped, get asks() { return phase === 'ask'; }, get helps() { return !!a && ['here', 'come', 'back'].includes(phase); },
    // ---- a place opens (it is still dark), or closes
    async open(name, w, ctx) {
      if (phase === 'ride') { phase = 'back'; a = w.animals[g.id]; b = a.beast; b.guest = true; ground = b.H; for (const k of a.kids) { k.mama = null; k.mode = 'stand'; k.timer = 4; } sit(); return button(); }
      const q = GUESTS[name]; if (!q || helped.has(q.id)) return;
      try { const [lines, n] = await Promise.all([getJSON(`sound/lost-${q.id}.json`), stand(ctx, w, w.H)(q.id, { x: q.at[0], z: q.at[1], yaw: q.at[2], size: q.size, home: 0, file: 'guest-' + q.id })]); keep(lines); g = q; a = n; } catch (e) { console.warn('no guest today', e); return; }
      b = a.beast; ground = b.H; Object.assign(a, { lost: true, info: { name: q.name } }); w.animals.lost = a; api.all.push(b); phase = 'here'; said = false; api.isl().train.hitch(true); button();
    },
    close() { if (phase !== 'ride') { phase = ''; g = null; api.isl()?.train.hitch(false); } a = b = hop = route = null; sat = eager = false; mode = ''; api.walk.slow = 1; hand.hidden = true; },
    // the child has just arrived and has heard where it is
    async look(live) { if (phase !== 'here' || said) return; said = true; await wait(500); if (!live()) return; idle = -99; stop = HINT; await say('l_look'); },
    // ---- somebody is tapped, or walked up to. Answers true if that is all that should happen
    meets(n) {
      if (n !== a || phase === 'here' || phase === 'end') return false; if (phase === 'come') { play('pop1'); b.cheer(); if (idle > 2) say('l_train'); idle = 0; return true; } if (phase === 'back') { if (!eager) { eager = true; route = null; play('pop1'); for (const k of a.kids) k.guest = true; } return true; } return false;
    },
    // its picture is taken: ask where it lives
    async ask() {
      phase = 'ask'; idle = 0; said = true; stop = null; const me = ++asked, box = $('homes'), two = Math.random() < .5 ? [g.home, g.not] : [g.not, g.home]; box.innerHTML = '';
      for (const n of two) { const q = document.createElement('button'); q.dataset.w = n; q.setAttribute('aria-label', n); q.style.backgroundImage = `url(pic/${n}.webp)`; q.onclick = () => choose(n, q); box.append(q); }
      const ok = await say('l_hi'); if (ok && phase === 'ask' && me === asked) { play(g.id, { vol: .8 }); b.cheer(); }
    },
    left() { hand.hidden = true; if (phase === 'ask') phase = 'here'; if (phase === 'end') tidy(); }, // the child goes on
    // ---- the round button, and the train: always the next step
    next() { idle = 0; if (phase === 'here') api.walk.on ? api.walk.toAnimal(a) : api.meet(a); else if (phase === 'come') api.walk.on && !near() ? api.walk.toTrain(wagon()) : L.board(); else if (phase === 'back') api.walk.on ? api.walk.toAnimal(a, a.kids[0]) : L.meets(a); },
    board() { if (phase !== 'come') return; if (sat) return leave(); foot = api.walk.on; api.hold(true); mode = 'board'; route = null; },
    async alight() { if (phase !== 'back') return; api.hold(true); await wait(500); jump(false); while (hop) await wait(30); await wait(250); },
    async arrive(live) { idle = 0; stop = null; if (foot) { const k = a.kids[0], y = atan2(k.x - b.x, k.z - b.z); api.stroll(b.x + sin(y) * 2.4, b.z + cos(y) * 2.4, y); } if (await say('l_here') && live()) idle = max(idle, HINT - 2); },
    tick
  };

  const choose = async (n, q) => {
    if (phase !== 'ask' || q.classList.contains('no')) return; idle = 0; play('button', { vol: .4 });
    if (n !== g.home) { q.classList.add('no'); if (await say('l_no') && phase === 'ask') idle = HINT; return; }
    const n0 = a; phase = 'come'; q.classList.add('yes'); hand.hidden = true; for (const o of $('homes').children) if (o !== q) o.style.visibility = 'hidden'; button(); play('win', { vol: .5 }); b.cheer(); api.world().bits.burst('star', 12, at.copy(b.pos).setY(b.pos.y + 1.8 * a.size), { col: ['#ffd23f', '#ffffff', '#ff8fb0', '#7fd0ff'], size: .2 * a.size, v: 2.2, s: 1.6, g: -2.4, life: 2 });
    api.ready(); await say('l_yes'); if (api.who() === n0) api.leave();
  };

  // ---- the wagon
  const wagon = () => { const o = api.isl().train.flat; o.updateWorldMatrix(true, false); o.getWorldPosition(seat); seat.y += DECK; o.getWorldDirection(dir); return seat; }, side = () => { wagon(); return [seat.x, seat.z - 2.9]; };
  const near = () => { const [x, z] = side(); return hypot(api.walk.me.x - x, api.walk.me.z - z) < 4.4; };
  const sit = () => { sat = b.still = b.held = true; b.to = null; b.stopGo = null; b.face = null; wagon(); const y = seat.y; b.x = seat.x; b.z = seat.z; b.H = () => y; b.yaw = atan2(dir.x, dir.z); b.speed = 0; };
  function jump(up) { hop = { t: 0, up, x: b.x, y: b.pos.y, z: b.z, yaw: b.yaw }; b.still = b.held = true; b.to = null; b.face = null; sat = false; play('swish1', { vol: .5 }); }
  function hopping(dt) {
    const h = hop, u = min(1, (h.t += dt) / .85), e = ease(0, 1, u); wagon(); const [sx, sz] = side(), x = h.up ? seat.x : sx, z = h.up ? seat.z : sz, y = h.up ? seat.y : ground(sx, sz), to = h.up ? atan2(dir.x, dir.z) : PI, now = lerp(h.y, y, e) + sin(u * PI) * (h.up ? .9 : .7);
    b.x = lerp(h.x, x, e); b.z = lerp(h.z, z, e); b.H = () => now; b.speed = 0; b.yaw = h.yaw + turn(h.yaw, to) * e; if (u < 1) return; hop = null; play('pop0'); if (h.up) { sit(); mode = mode === 'board' ? 'off' : mode; idle = 0; } else { b.still = false; b.H = ground; }
  }

  // ---- on its feet
  const go = (x, z, v) => { b.held = true; b.mode = 'stand'; b.face = null; b.to = { x, z, sp: v / ((b.k.sp || .8) * Math.sqrt(b.scale)), f() {} }; b.stopGo = null; }, still = face => { b.held = true; b.to = null; b.mode = 'stand'; b.face = face ?? null; };
  // along a list of spots; true when it is there
  function along(R, v) { while (R.length > 1 && hypot(R[0][0] - b.x, R[0][1] - b.z) < .5) R.shift(); const [x, z] = R[0], d = hypot(x - b.x, z - b.z); if (R.length < 2 && d < .45) { still(); return true; } go(x, z, v); return false; }
  // behind the child, on the way the child has walked: so it never meets a wall
  function follow() {
    const m = api.walk.me, gap = 1.35 + 1.15 * a.size, e = trail[trail.length - 1]; if (!e || hypot(e[0] - m.x, e[1] - m.z) > .2) trail.push([m.x, m.z]); let left = gap, x = m.x, z = m.z, i = trail.length - 1, to = null;
    for (; i >= 0; i--) { const [tx, tz] = trail[i], d = hypot(tx - x, tz - z); if (d >= left) { to = [lerp(x, tx, left / d), lerp(z, tz, left / d)]; break; } left -= d; x = tx; z = tz; } if (!to) return still(atan2(m.x - b.x, m.z - b.z));
    // it may be further back than that spot: then it walks along the trail
    let j = i + 1; for (let k = 0, best = 1e9; k <= i; k++) { const d = hypot(trail[k][0] - b.x, trail[k][1] - b.z); if (d < best) { best = d; j = k + 1; } } trail.splice(0, max(0, j - 2)); i -= max(0, j - 2); j = min(j, 2); while (j <= i && hypot(trail[j][0] - b.x, trail[j][1] - b.z) < .5) j++;
    const [gx, gz] = j <= i ? trail[j] : to, d = hypot(to[0] - b.x, to[1] - b.z); d < .4 && j > i ? still(atan2(m.x - b.x, m.z - b.z)) : go(gx, gz, clamp(.7 + d * 1.5, .8, 3.4));
  }
  const onFoot = () => { trail = api.walk.way(b.x, b.z, api.walk.me.x, api.walk.me.z, b) || []; trail.unshift([b.x, b.z]); }, show = dt => { const v = api.world().view; if (!api.fingers()) api.pan.x += (clamp(b.x, v.x[0], v.x[1]) - v.at.x - api.pan.x) * min(1, dt * 1.6); }; // from above: keep it in the picture

  function tick(dt) {
    if (!a) return; const s = api.state(); idle += dt; api.walk.slow = 1; if (hop) hopping(dt); else if (sat) sit();
    if (phase === 'come') coming(dt, s); else if (phase === 'back') homeward(dt, s); point(dt, s);
  }
  function coming(dt, s) {
    if (hop) return; if (s === 'ride') { if (sat) { if (mode === 'off' && idle > .9) { mode = ''; leave(); } return; } route ??= [side()]; if (along(route, 2.2)) jump(true); return; }
    if (sat) return; if (s === 'walk') { api.walk.slow = STROLL; if (mode !== 'foot') { mode = 'foot'; onFoot(); } follow(); if (near() && !api.walk.goal) L.board(); return; }
    if (s === 'world') { if (mode !== 'above') { mode = 'above'; api.ready(); route = [...(api.walk.way(b.x, b.z, ...side(), b) || []), side()]; } show(dt); if (along(route, 2.0)) jump(true); return; } still(b.face); mode = '';
  }
  function leave() { phase = 'ride'; if (api.walk.on) foot = true; hand.hidden = true; api.go(g.home); }
  function homeward(dt, s) {
    if (hop || sat || s === 'ride' || s === 'load') return; const k = a.kids[0], d = hypot(k.x - b.x, k.z - b.z), full = 1.0 + 1.3 * a.size; if (s !== 'walk' && s !== 'world') { still(b.face); mode = ''; return; } if (d < full + .9) return finish();
    if (s === 'walk') { api.walk.slow = STROLL; if (hypot(k.x - api.walk.me.x, k.z - api.walk.me.z) < 3.6) L.meets(a); } if (s === 'world') { show(dt); if (idle > HINT + 9 && !eager) L.meets(a); }
    if (eager) { if (!route) { mode = 'home'; api.ready(); route = [...(api.walk.way(b.x, b.z, k.x, k.z, b) || []), [k.x, k.z]]; } k.held = true; k.face = atan2(b.x - k.x, b.z - k.z); along(route, 2.4); return; }
    if (s === 'walk') { if (mode !== 'foot') { mode = 'foot'; onFoot(); } follow(); } else { mode = 'above'; still(); }
  }
  // ---- home. The little one runs to it, everybody is happy, and that is the end
  function tidy() { phase = ''; b.guest = b.still = false; b.H = ground; b.held = false; b.face = null; b.timer = 2; for (const k of a.kids) { k.guest = false; k.held = false; k.face = null; k.p.jaw = 0; k.timer = 2; k.mama = b; } a.with = null; api.isl().train.hitch(false); g = a = b = null; }
  async function finish() {
    phase = 'end'; helped.add(g.id); still(); b.guest = false; const n = a, p = b, live = () => a === n && phase === 'end' && api.who() === n, id = g.id; api.meet(n); if (!live()) return; n.grip = {}; n.with = n.kids[0]; play(id + '_kid', { vol: .9 }).then(v => v || play(id, { rate: 1.5, vol: .8 }));
    await Promise.all(n.kids.map(async (k, i) => { k.stopGo?.(); k.held = true; k.face = null; const q = p.front(1.42, (.30 + .5 * i) * n.size); await k.go(q.x, q.z, 2.6); if (live()) k.face = p.face - (n.side ?? 1) * -.4 + PI * .75; })); if (!live()) return;
    for (const q of [p, ...n.kids]) { q.p.jaw = 1; q.cheer(); } const top = n.kids[0].pos.clone(); top.y += 1.5 * n.kids[0].scale + .3; api.world().bits.burst('heart', 14, top, { size: .2 * max(.6, n.size), v: 1.5, s: .9, g: -.5, life: 2.2, gap: .12 }); play(id, { vol: .8 }); await wait(900); for (const q of [p, ...n.kids]) q.p.jaw = 0; if (!live()) return;
    play('win', { vol: .5 }); at.copy(p.pos).setY(p.pos.y + 1.9 * n.size); api.world().bits.burst('star', 16, at, { col: ['#ffd23f', '#ffffff', '#ff8fb0', '#7fd0ff'], size: .22 * n.size, v: 2.4, s: 1.8, g: -2.4, life: 2.2 }); await say('l_end'); await wait(1200); if (live()) api.leave();
  }

  // ---- the round button and the hand that helps
  function button() { const o = $('guest'); if (!g) return; o.style.backgroundImage = `url(pic/a-${g.id}.webp)`; o.setAttribute('aria-label', g.name); o.dataset.now = phase; api.ui(); }
  function point(dt, s) {
    let el = null, y = 0, on = idle > HINT; if (stop != null && phase === 'here') { stop -= dt; on = stop > 0 && stop < HINT - 1.5; }
    if (!on || !['world', 'walk', 'focus'].includes(s) || !$('stops').hidden) { hand.hidden = true; return; }
    if (phase === 'ask' && s === 'focus') el = [...$('homes').children].find(o => o.dataset.w === g.home); else if (s === 'focus') return void (hand.hidden = true);
    else if (phase === 'here' && stop > 0) at.copy(b.pos), y = 1.1 * a.size; else if (phase === 'come' && (sat || s === 'walk')) at.copy(wagon()), y = 0; else if (phase === 'back' && !eager) at.copy(a.kids[0].pos), y = .7 * a.kids[0].scale; else return void (hand.hidden = true);
    if (idle > HINT && idle - dt <= HINT && phase !== 'ask' && phase !== 'here') say(phase === 'come' ? 'l_train' : 'l_fam');
    const [W, H] = api.size(); let x, z; if (el) { const r = el.getBoundingClientRect(); x = r.left + r.width / 2; z = r.top + r.height * .6; } else { at.y += y; const q = at.project(api.cam); x = (q.x * .5 + .5) * W; z = (.5 - q.y * .5) * H; if (q.z > 1 || x < 20 || x > W - 20 || z < 80 || z > H - 90) { const r = $('guest').getBoundingClientRect(); x = r.left + r.width / 2; z = r.top + r.height * .6; } }
    hand.hidden = false; const p = .5 + .5 * sin(idle * 4); hand.style.transform = `translate(${x - 16}px,${z - 2 + p * 9}px) scale(${1.08 - .1 * p})`;
  }
  $('guest').onclick = () => { play('button', { vol: .4 }); L.next(); }; return L;
}
