// The game: pick a world, look around, tap an animal, and do four things with it.
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { U, Bits, scenery, getJSON, loading, sizes, snd, wake, mute, keep, play, say, hush, ambience, wait, clamp, lerp, ease, turn } from './core.js';
import { feeder } from './feed.js';
const { sin, cos, PI, min, max, abs, hypot, atan2, exp, tan } = Math, $ = i => document.getElementById(i), V = (x, y, z) => new T.Vector3(x, y, z), Q = new URLSearchParams(location.search);
const DATA = await (await fetch('data.json')).json(), low = (navigator.deviceMemory || 8) < 4;
sizes(DATA.size);
const gl = new T.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('test') }); gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = .98; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
const cam = new T.PerspectiveCamera(42, 1, .3, 400), env = new T.PMREMGenerator(gl).fromScene(new RoomEnvironment(), .04).texture;
let ratio = min(devicePixelRatio || 1, 2), W = 1, HH = 1, world = null, wname = '', who = null, state = 'home', geoCache = {}, last = 0, slow = 0, frames = 0, job = 0, busy = null;
const size = () => { W = innerWidth; HH = innerHeight; gl.setPixelRatio(ratio); gl.setSize(W, HH, false); cam.aspect = W / HH; cam.fov = W < HH ? 50 : 40; cam.updateProjectionMatrix(); }; addEventListener('resize', size); size();

// ---------- camera: where it is and where it wants to be
const C = { x: 0, y: 1, z: 0, d: 40, yaw: 0, p: .3 }, G = { ...C }, pan = { x: 0, z: 0, k: 1, yaw: 0 };
const fit = R => { const v = cam.fov * PI / 360, h = Math.atan(tan(v) * cam.aspect); return R / sin(min(v * .86, h)); };
function aim(dt) {
  const w = world.view; if (state === 'world') { const tall = W < HH; G.x = w.at.x + pan.x; G.y = w.at.y; G.z = w.at.z + pan.z; G.d = (tall ? w.tall : w.dist) * pan.k; G.yaw = pan.yaw + pan.x * -.012; const up = w.up ? world.n : 0; G.p = w.pitch + (tall ? .06 : 0) - (1 - pan.k) * .12 - (w.up || 0) * up; G.y += (w.rise || 0) * up; }
  else if (who) { const f = frame(); G.x = f.c.x; G.y = f.c.y; G.z = f.c.z; G.d = f.d ?? fit(f.R); G.yaw = pan.yaw; G.p = who.pitch ?? .13; }
  const k = 1 - exp(-dt * (state === 'world' ? 3.2 : 2.9)); for (const n of ['x', 'y', 'z', 'd', 'yaw', 'p']) C[n] += (G[n] - C[n]) * k; put();
}
function put() { const cp = cos(C.p); cam.position.set(C.x + sin(C.yaw) * cp * C.d, C.y + sin(C.p) * C.d, C.z + cos(C.yaw) * cp * C.d); if (world?.H) cam.position.y = max(cam.position.y, world.H(cam.position.x, cam.position.z) + .7); cam.lookAt(C.x, C.y, C.z); const o = state === 'focus' ? .085 : 0; off += (o - off) * .1; cam.setViewOffset(W, HH, 0, HH * off, W, HH); }
let off = 0; const box = new T.Vector3();
function frame() { if (feed.on) return feed.frame(); const b = who.beast, s = who.size, m = who.look || [1.0, 1.28]; let c = b.pos.clone(), R = m[1] * s; c.y += m[0] * s + (who.lift || 0); if (who.with) { const k = who.with, d = hypot(k.x - b.x, k.z - b.z); if (d < 3 * s + .8) { c.x = lerp(b.x, k.x, .40); c.z = lerp(b.z, k.z, .40); c.y -= .10 * s; R += min(d, 2.4 * s) * .26; } } if (who.zoom) R *= who.zoom; return { c, R }; }

// ---------- the ordinary tick of the clock
function tick(now) {
  requestAnimationFrame(tick); const dt = min(.05, (now - last) / 1000 || .016); last = now; if (!world || document.hidden) return; step(dt); gl.render(world.scene, cam);
  if (++frames > 40) { slow = lerp(slow, dt, .05); if (slow > .0285 && ratio > 1 && frames > 160) { ratio = max(1, ratio - .25); frames = 41; slow = .016; size(); } }
}
let clock = 0, still = 0; const all = []; function step(dt) { clock += dt; U.uWind.value.x = clock; U.uSea.value.y = clock; world.update(dt, clock); still = P.size || world.rest || state !== 'world' ? 0 : still + dt; if (still > 8) pan.x += (sin((still - 8) * .14) * (world.view.x[1] - world.view.x[0]) * .36 - pan.x) * min(1, dt * .35) * ease(8, 12, still); for (const b of all) b.update(dt, clock); aim(dt); const f = state === 'focus' ? who.size * 4 + 2 : 99; world.light(state === 'focus' ? V(C.x, 0, C.z) : V(C.x * .6, 0, C.z - 3), f); feed.tick(dt); clearView(dt); world.bits.update(dt, cam); }

// whatever stands between the camera and the animal shrinks out of the way
const between = (x, z, q) => feed.on ? feed.beasts.some(b => hides(b, x, z, q)) : hides(who.beast, x, z, q), hides = (b, x, z, q) => { const a = b.pos, size = b.scale, c = cam.position, dx = a.x - c.x, dz = a.z - c.z, L = hypot(dx, dz) || 1, u = ((x - c.x) * dx + (z - c.z) * dz) / L; if (u < -q || u > L - size * .9) return false; return abs((x - c.x) * dz - (z - c.z) * dx) / L < q + size * 1.25 * clamp(u / L + .15); };
function clearView(dt) { const f = state === 'focus'; if (!world.sea_) for (const b of all) b.away = f && b !== who.beast && !who.kids.includes(b) && !b.held && between(b.x, b.z, .7 * b.scale); for (const h of world.hide || []) { const gone = f && (h.only ? h.only === who.id : between(h.o.position.x, h.o.position.z, h.r)); h.k = lerp(h.k ?? 1, gone ? 0 : 1, 1 - exp(-dt * 8)); h.s ??= h.o.scale.clone(); if (h.k < .999 || h.was) { h.o.visible = h.k > .03; h.o.scale.copy(h.s).multiplyScalar(max(.03, h.k)); h.was = h.k < .999; } }
  if (world.sea_) return; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j]; if (a.still || b.still) continue; if (a.to || b.to || a.held && b.held) continue; const dx = b.x - a.x, dz = b.z - a.z, d = hypot(dx, dz) || .01, q = (a.scale + b.scale) * .82 * (a.o.baby || b.o.baby ? .8 : 1); if (d < q) { const m = min(.9 * dt, q - d), u = a.held ? 0 : b.held ? 1 : .5; a.x -= dx / d * m * u; a.z -= dz / d * m * u; b.x += dx / d * m * (1 - u); b.z += dz / d * m * (1 - u); } } }

// ---------- opening a world
async function open(name) {
  if (state === 'load') return; state = 'load'; const me = ++job; wake(); $('home').hidden = true; $('wait').hidden = false; $('again').hidden = true; $('bar').hidden = false; $('wtext').textContent = 'Here we go!'; $('wait').style.backgroundImage = `url(pic/${name}.webp)`;
  loading.got = loading.all = 0; loading.show = () => { $('bar').firstElementChild.style.width = 3 + 92 * clamp(loading.got / max(DATA.total[name], loading.all)) + '%'; };
  try {
    const [mod, list, lines, cries] = await Promise.all([import(`./${name}.js`), getJSON(`models/${name}.json`, DATA.size[name]), getJSON(`sound/${name}.json`, 6e5), snd.buf.pop1 ? null : getJSON('sound/common.json', 3e5)]); keep(lines); if (cries) keep(cries);
    close(); const ctx = { env, low, geo: await scenery(list), camYaw: () => C.yaw, sideOf: q => side(q), cam, focus: () => state === 'focus' ? who : null }; const holder = { add() {}, remove() {} }; ctx.bits = new Bits(holder); const w = await mod.build(ctx); if (me !== job) return; ctx.bits.scene = w.scene; w.bits = ctx.bits; world = w; wname = name;
    all.length = 0; for (const id in w.animals) { const a = w.animals[id]; a.info = DATA.worlds[name].animals.find(q => q.id === id); all.push(a.beast, ...a.kids); } all.push(...w.extras); w.sea_ = name === 'sea'; pan.x = pan.z = pan.yaw = 0; pan.k = 1; who = null; $('moon').hidden = !w.dayNight && !w.morning; showNight();
    $('row').innerHTML = ''; for (const a of DATA.worlds[name].animals) { const b = document.createElement('button'); b.id = 'go-' + a.id; b.setAttribute('aria-label', a.name); b.style.backgroundImage = `url(pic/a-${a.id}.webp)`; if (done[a.id]?.size === 4) b.classList.add('done'); b.onclick = () => meet(w.animals[a.id]); $('row').append(b); }
    state = 'world'; Object.assign(C, { x: w.view.at.x, y: w.view.at.y + 3, z: w.view.at.z, d: w.view.dist * 1.55, yaw: -.35, p: w.view.pitch + .2 }); step(.016); await gl.compileAsync(w.scene, cam).catch(() => {}); gl.render(w.scene, cam);
    $('wait').hidden = true; ui(); ambience(w.amb, .8); snap(); await wait(500); if (me === job && state === 'world') say(name + '_hi');
  } catch (e) { console.error(e); if (me !== job) return; state = 'home'; $('wtext').textContent = 'The animals got lost. Check the internet.'; $('bar').hidden = true; $('again').hidden = false; $('again').onclick = () => open(name); }
}
function close() { if (!world) return; feed.drop(); const seen = new Set(); world.scene.traverse(o => { if (o.geometry) seen.add(o.geometry); if (o.isLight) o.dispose(); if (o.skeleton) seen.add(o.skeleton); for (const m of [].concat(o.material || [])) { seen.add(m); if (m.map && !o.isBone) seen.add(m.map); } }); world.scene.environment = null; for (const s of seen) if (!s.keep) s.dispose?.(); world = null; all.length = 0; }
const ui = () => { const f = state === 'focus', w = state === 'world'; $('top').hidden = !(f || w); $('row').hidden = !w; $('acts').hidden = !f; $('moon').style.visibility = f || !world?.morning ? 'hidden' : ''; if (!f && !label) $('name').hidden = true; };
let label = 0; const tell = (t, ms) => { $('name').textContent = t; $('name').hidden = false; clearTimeout(label); label = ms ? setTimeout(() => { label = 0; $('name').hidden = state !== 'focus'; if (state === 'focus') $('name').textContent = who.info.name; }, ms) : 0; };
const goHome = () => { job++; hush(); ambience(null); close(); state = 'home'; clearTimeout(label); label = 0; $('name').hidden = true; $('home').hidden = false; ui(); snap(); };

// ---------- one animal
const done = {}; const side = b => { const d = turn(C.yaw, b.yaw); return d > 0 ? -1 : 1; };
function meet(a) {
  if (state === 'load') return; if (who && who !== a) leave(); job++; who = a; state = 'focus'; const b = a.beast; b.held = true; b.stopGo?.(); b.mode = 'stand'; pan.yaw = a.yaw ?? clamp(-pan.x * .02, -.3, .3); a.side ??= Math.random() < .5 ? 1 : -1; b.face = pan.yaw + a.side * (W < HH ? .55 : .72); clearTimeout(label); label = 0;
  $('name').textContent = a.info.name; $('name').hidden = false; const p = $('acts').children; p[1].style.backgroundImage = `url(pic/f-${a.id}.webp)`; p[2].style.backgroundImage = `url(pic/b-${a.id}.webp)`; for (const q of p) { q.classList.toggle('done', !!done[a.id]?.has(q.dataset.a)); q.classList.remove('on'); } ui(); const grip = a.grip = {}; if (!a.kidCome) a.kids.forEach((q, i) => { q.stopGo?.(); const p = b.front(-.55 - i * .25, -1.05 - (i % 2) * .4); if (hypot(p.x - q.x, p.z - q.z) < 9) { q.held = true; q.face = null; q.go(p.x, p.z, 1.5).then(() => { if (a.grip !== grip) return; q.held = false; q.mode = 'graze'; q.timer = 9; }); } }); play('swish0', { vol: .5 }); const me = job; say(a.id + '_n').then(ok => { if (ok && me === job && a.cry !== false) cry(a); });
}
function leave() { if (!who) return; const a = who, b = a.beast; job++; feed.stop(); a.with = null; a.zoom = 0; b.held = false; b.face = null; b.p.look = b.p.nod = b.p.neck = b.p.jaw = 0; b.timer = 2; who = null; state = 'world'; clearTimeout(label); label = 0; $('name').hidden = true; ui(); }
async function cry(a, vol = 1) { const b = a.beast, v = await play(a.id, { vol }); const d = v?.d || 1, wide = a.loud ?? 1; b.p.nod = -.22 * wide; b.p.neck = -.10 * wide; const t0 = clock; a.onCry?.(b, d); const eats = () => feed.on && feed.now.a === a; while (clock - t0 < d * .92 && b.held && !eats()) { b.p.jaw = wide * (.55 + .45 * abs(sin((clock - t0) * 7))); await wait(40); } if (!eats()) b.p.jaw = b.p.nod = b.p.neck = 0; }
function mark(a, k) { const s = done[a.id] ||= new Set(); if (s.has(k)) return; s.add(k); for (const q of $('acts').children) if (who === a && q.dataset.a === k) q.classList.add('done'); if (s.size === 4) { $('go-' + a.id)?.classList.add('done'); const at = a.beast.pos.clone(); at.y += 1.9 * a.size; world.bits.burst('star', 16, at, { col: ['#ffd23f', '#ffffff', '#ff8fb0', '#7fd0ff'], size: .22 * a.size, v: 2.4, s: 1.8, g: -2.4, life: 2.2 }); play('win', { vol: .6 }); const me = job; wait(900).then(() => { if (me === job) say('great'); }); } }
async function learn(k) {
  const a = who; if (!a || a.trick && k === 'x') return; const b = a.beast, me = ++job; feed.stop(); a.with = null; for (const q of $('acts').children) q.classList.toggle('on', q.dataset.a === k); play('button', { vol: .4 }); const live = () => me === job && who === a;
  if (k === 's') { await say(a.id + '_s'); if (!live()) return; await cry(a); if (live()) { b.cheer(); mark(a, k); } }
  if (k === 'f') { feed.start(a); say(a.id + '_f'); return; }
  if (k === 'b') { const grip = a.grip = {}, mine = () => a.grip === grip; say(a.id + '_b'); const n = a.kids.length; a.with = a.kids[0]; await Promise.all(a.kids.map(async (q, i) => { q.held = true; await wait(i * 260); if (!live()) return; if (a.kidCome) return a.kidCome(q, i); const far = b.front(.2, .8 + 1.7 * a.size + i * .3), near = n > 1 ? b.front(1.05 + .28 * i, .15 + .30 * i) : b.front(1.42, .30 * a.size); q.face = null; await q.go(far.x, far.z, 2.4); if (!live()) return; await q.go(near.x, near.z, 2.2); q.face = b.face + side(b) * -.5 + PI * .75 * -side(b); })); if (!live()) { if (mine()) a.kids.forEach(q => { q.held = false; q.face = null; }); return; }
    play(a.id + '_kid', { vol: .9 }).then(v => v || play(a.id, { rate: 1.5, vol: .8 })); for (const q of a.kids) { q.p.jaw = 1; q.cheer(); } b.p.look = side(b) * -.5; b.p.nod = .25; const h = a.kids[0].pos.clone(); h.y += 1.5 * a.kids[0].scale + .3; world.bits.burst('heart', 12, h, { size: .20 * max(.6, a.size), v: 1.5, s: .9, g: -.5, life: 2, gap: .12 }); play('star1', { vol: .6 }); await wait(700); if (!mine()) return; for (const q of a.kids) q.p.jaw = 0; if (live()) { await say(a.love || (Math.random() < .5 ? 'mum' : 'mum2')); mark(a, k); await wait(1600); } if (!mine()) return; b.p.look = b.p.nod = 0; for (const q of a.kids) { q.held = false; q.face = null; q.timer = 1.5; } if (live()) a.with = null; }
  if (k === 'x') { busy = a; a.trick = true; a.zoom = a.wide || 1.18;  const line = say(a.id + '_x'); await wait(350); let end; try { end = await a.special(b, f => wait(900).then(f)); } finally { end?.(); a.trick = false; if (busy === a) busy = null; a.zoom = 0; if (b.held && who === a) b.face = pan.yaw + a.side * (W < HH ? .55 : .72); else if (who !== a) { b.held = false; b.face = null; } } await line; if (live() && a.after) await a.after(b); if (live()) mark(a, k); }
  if (live()) for (const q of $('acts').children) q.classList.remove('on');
}

// ---------- feeding: see feed.js
const feed = feeder({ cam, size: () => [W, HH], world: () => world, yaw: () => pan.yaw, camYaw: () => C.yaw, eye: (c, d) => { const q = who.pitch ?? .13; return V(c.x + sin(pan.yaw) * cos(q) * d, c.y + sin(q) * d, c.z + cos(pan.yaw) * cos(q) * d); }, beasts: () => all, hit, mark, done: () => { for (const q of $('acts').children) q.classList.remove('on'); }, });

// ---------- fingers
const P = new Map(); let moved = 0, gap = 0; const ray = new T.Raycaster(), v2 = new T.Vector2();
const el = $('view'); el.addEventListener('pointerdown', e => { wake(); try { el.setPointerCapture(e.pointerId); } catch {} P.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now() }); moved = 0; if (P.size === 2) { const [a, b] = [...P.values()]; gap = hypot(a.x - b.x, a.y - b.y); } feed.down(e); });
el.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; moved += hypot(dx, dy); p.x = e.clientX; p.y = e.clientY; if (feed.move(e)) return;
  if (P.size === 2) { const [a, b] = [...P.values()], g = hypot(a.x - b.x, a.y - b.y); if (gap && state === 'world') pan.k = clamp(pan.k * gap / g, .45, 1.12); gap = g; return; }
  if (state === 'world') { const k = C.d * tan(cam.fov * PI / 360) * 2 / HH, v = world.view; pan.x = clamp(pan.x - dx * k, v.x[0] - v.at.x, v.x[1] - v.at.x); pan.z = clamp(pan.z - dy * k * 1.3, v.z[0] - v.at.z, v.z[1] - v.at.z); } else if (state === 'focus') pan.yaw = clamp(pan.yaw - dx * .006, -.95, .95); });
const up = e => { const p = P.get(e.pointerId); P.delete(e.pointerId); gap = 0; if (!p) return; if (feed.up(e, moved)) return; if (moved < 16 && e.type === 'pointerup' && P.size === 0) tap(e.clientX, e.clientY); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
el.addEventListener('wheel', e => { e.preventDefault(); if (state === 'world') pan.k = clamp(pan.k * exp(e.deltaY * .001), .45, 1.12); }, { passive: false }); addEventListener('contextmenu', e => e.preventDefault()); addEventListener('gesturestart', e => e.preventDefault());
function hit(x, y, at, R) { const s = at.clone().project(cam); if (s.z > 1) return 9; const px = R / max(.1, cam.position.distanceTo(at)) * HH / (2 * tan(cam.fov * PI / 360)); return hypot((s.x * .5 + .5) * W - x, (.5 - s.y * .5) * HH - y) / max(px, 30); }
function tap(x, y) {
  if (!world || state !== 'world' && state !== 'focus') return; let best = null, bd = 1.0; const c = V(0, 0, 0); for (const id in world.animals) { const a = world.animals[id]; for (const b of [a.beast, ...a.kids]) { c.copy(b.pos); c.y += (a.look?.[0] ?? 1) * b.scale; const d = hit(x, y, c, .95 * (a.look?.[1] ?? 1.2) * b.scale) * (b === a.beast ? .9 : 1); if (d < bd) { bd = d; best = { a, b }; } } }
  if (state === 'focus') { if (feed.tap(x, y)) return; if (best && best.a !== who) { pan.x = clamp(best.a.beast.x - world.view.at.x, world.view.x[0], world.view.x[1]); meet(best.a); } else if (best && !busy) { job++; hush(); (best.b === who.beast ? cry(who) : play(who.id + '_kid').then(v => v || play(who.id, { rate: 1.5 }))); best.b.cheer(); } return; }
  if (best && bd < .75) return meet(best.a); let th = null, td = 1.05; for (const q of world.things) { const at = q.obj ? q.obj.position.clone().setY(q.obj.position.y + q.at.y) : q.at; const d = hit(x, y, at, q.r); if (d < td) { td = d; th = q; } } if (best && (!th || bd < td)) return meet(best.a); if (th) { job++; th.act?.(); say('t_' + wname + '_' + th.id); tell(DATA.labels[th.id] || '', 3600); }
}
// ---------- buttons
for (const b of $('home').querySelectorAll('button[data-w]')) b.onclick = () => open(b.dataset.w); for (const b of $('acts').children) b.onclick = () => learn(b.dataset.a);
$('back').onclick = () => { play('button', { vol: .4 }); if (state === 'focus') { hush(); leave(); } else if (state === 'world') goHome(); };
const showNight = () => { const n = !!world?.night; $('isMoon').toggleAttribute('hidden', n); $('isSun').toggleAttribute('hidden', !n); }; $('moon').onclick = () => { if (!world) return; world.night = world.night ? 0 : 1; showNight(); job++; if (world.night) { ambience(world.ambNight || 'amb_night', .9); say(world.nightLine || 'night'); } else { ambience(world.amb, .8); if (world.morning) play(world.morning, { vol: .8 }); wait(world.morning === 'rooster' ? 1900 : 0).then(() => world && !world.night && say('day')); } };
$('loud').onclick = () => { wake(); mute(!snd.on); $('waves').toggleAttribute('hidden', !snd.on); $('cross').toggleAttribute('hidden', snd.on); };
$('info').onclick = () => $('credits').showModal(); $('credits').onclick = e => { if (e.target.tagName !== 'A') $('credits').close(); }; addEventListener('keydown', e => { if (e.key === 'Escape') $('back').click(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) snd.ctx?.suspend(); else if (snd.ctx) snd.ctx.resume().catch(() => {}); });
const snap = () => window.claude?.hot?.snapshot(() => ({ w: state === 'home' ? '' : wname }));
if (Q.has('test')) window.app = { open, meet: id => meet(world.animals[id]), learn, leave, step, C, G, pan, U, T, cam, gl, put, get world() { return world; }, get who() { return who; }, get state() { return state; }, feed, all, tap, draw() { gl.render(world.scene, cam); }, done };
const start = d => { if (d?.w && DATA.worlds[d.w]) open(d.w); }; window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data); if (!Q.has('test')) requestAnimationFrame(tick); document.title = Q.has('test') ? 'ready' : document.title;
