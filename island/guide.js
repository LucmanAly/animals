// Finding the way in the big jungle (wild.js), for a child who cannot read: the guide bird, the picture map and the home button.
// The bird is always in the picture. It flies ahead and waits; a tap on it, and the child goes along to the next friend. Whoever only ever taps the bird sees everything and comes home.
// See making/ISLAND.md, "The big jungle". Its lines and its song: making/src/guide.py
import * as T from 'three';
import { Beast, say, play, wait, clamp, lerp, ease, turn } from '../core.js';
const { sin, cos, PI, min, max, abs, hypot, atan2, atan, tan, exp, ceil, round } = Math, $ = i => document.getElementById(i), V = (x, y, z) => new T.Vector3(x, y, z);
const SIZE = .50, EYE = 1.2, NEAR = 16, BEFORE = 9; // NEAR: a friend nearer than this is walked to, others are reached behind a veil of leaves. BEFORE: there the walk begins again, so many steps before the clearing
// who lives in which clearing. thing: not a family, but something to tap
const FRIENDS = { treehouse: 'toucan', gorilla: 'gorilla', fall: 'tiger', river: 'frog', giant: 'sloth', vines: 'monkey', pond: 'snake', flowers: 'parrot', hollow: 'shrooms' }, THINGS = { frog: 'g_river', shrooms: 'g_hollow' };
const met = new Set(); // whom the child has met since the page was opened: a gold ring on the map
const HOUSE = '<svg viewBox="0 0 48 48"><path d="M21 27h7l2 19H19z" fill="#8a5a34"/><path d="M6 29h36v5H6z" fill="#d9a468"/><path d="M12 16h24v13H12z" fill="#e8b06a"/><path d="M24 2L42 18H6z" fill="#e0452f"/><path d="M26 29v-6a4 4 0 0 1 8 0v6z" fill="#3aa36a"/><circle cx="18" cy="22" r="3.400" fill="#ffe08a" stroke="#fff" stroke-width="1.500"/></svg>';
const MAP = '<svg viewBox="0 0 48 48"><path d="M4 10l13-5 14 5 13-5v33l-13 5-14-5-13 5z" fill="#8fd16a"/><path d="M17 5l14 5v33l-14-5z" fill="#6fbd55"/><path d="M10 33c1-9 8-4 11-10s7-9 14-6" fill="none" stroke="#fff3c8" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 7"/><circle cx="36" cy="16" r="5.500" fill="#e0452f"/><circle cx="36" cy="16" r="2" fill="#fff"/></svg>';
const CLOSE = '<svg viewBox="0 0 48 48"><path d="M13 13l22 22M35 13L13 35" stroke="#25303b" stroke-width="7" stroke-linecap="round"/></svg>';
const CSS = `#gHome,#gMap{position:fixed;bottom:calc(var(--sb) + 14px);width:86px;height:86px;z-index:3}#gHome{left:calc(var(--sl) + 14px)}#gMap{right:calc(var(--sr) + 14px)}#gHome svg,#gMap svg{width:62px;height:62px}
#gPic{position:fixed;inset:0;background:#5fae4c;z-index:2;animation:gIn .25s}#gPic>svg{position:absolute;inset:0;width:100%;height:100%}#gPic button{position:absolute;transform:translate(-50%,-50%);border-radius:50%;border:5px solid var(--card);background:#cfeed8 center/cover;box-shadow:0 5px 0 #0003,0 8px 18px #0004;transition:transform .15s}#gPic button:active{transform:translate(-50%,-50%) scale(.93)}#gPic button.met{border-color:var(--sun)}#gPic button.home{border-radius:26px}
#gPic button.met::after{content:"";position:absolute;right:-7px;top:-7px;width:30px;height:30px;background:var(--sun);clip-path:polygon(50% 0,63% 34%,100% 36%,71% 58%,82% 95%,50% 74%,18% 95%,29% 58%,0 36%,37% 34%)}
#gYou{position:absolute;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:var(--card);box-shadow:0 0 0 4px #e0452f,0 5px 14px #0005;display:grid;place-items:center;pointer-events:none;animation:gYou 1.3s ease-in-out infinite}#gYou svg{width:34px;height:34px}
@keyframes gYou{50%{transform:scale(1.18)}}@keyframes gIn{from{opacity:0;transform:scale(1.04)}}
body.wild #stick{left:calc(var(--sl) + 14px);bottom:calc(var(--sb) + 116px)}@media(max-height:460px){#gHome,#gMap{width:76px;height:76px}body.wild #stick{left:calc(var(--sl) + 108px);bottom:calc(var(--sb) + 14px)}}
#dark.leaf{background:radial-gradient(circle at 20% 25%,#7cc650 0 14%,#0000 15%),radial-gradient(circle at 82% 18%,#4f9a3a 0 18%,#0000 19%),radial-gradient(circle at 70% 78%,#8fd45e 0 16%,#0000 17%),radial-gradient(circle at 18% 84%,#3f8a34 0 19%,#0000 20%),#5fae4c}#dark.leaf i{background:linear-gradient(135deg,#a6e070,#3f8f3a);border-radius:0 100% 0 100%;width:42vmin;height:42vmin;left:-60vmin;animation-duration:2.4s}#dark.leaf i+i{top:55%;animation-delay:-1.2s}
@media(prefers-reduced-motion:reduce){#gYou,#gPic{animation:none}}`;
let hints = 0, told = false, taps = 0;

// api: cam, walk, bits(), hit(x, y, at, R), size(), state(), fingers(), stop() what is being said or done ends, veil(on), ui(), bedtime()
export async function guide(api, w) {
  const { cam, walk } = api, me = walk.me, bird = await Beast.make('songbird', { size: SIZE }); bird.held = true; bird.home = 0; bird.away = true; bird.show = 0; Object.assign(bird.mat, { emissive: new T.Color('#ffffff'), emissiveMap: bird.mat.map, emissiveIntensity: 0 }); w.scene.add(bird.root);
  if (!$('gCss')) { const s = document.createElement('style'); s.id = 'gCss'; s.textContent = CSS; document.head.append(s); }
  const button = (id, name, svg, f) => { const b = document.createElement('button'); b.id = id; b.className = 'round'; b.setAttribute('aria-label', name); b.innerHTML = svg; b.hidden = true; b.onclick = f; document.body.append(b); return b; };
  const home = button('gHome', 'To the tree house', HOUSE, () => { play('button', { vol: .4 }); shut(); go('home'); }), chart = button('gMap', 'Map', MAP, () => { play('button', { vol: .4 }); page ? shut() : open(); }); document.body.classList.add('wild');
  const hand = $('point'), stops = w.clearings.map(c => ({ c, id: FRIENDS[c.id] })), stopOf = id => id === 'home' ? stops[0] : stops.find(s => s.id === id), ring = Array.from({ length: 360 }, (_, i) => w.along(i / 360));
  let closed = false, ready = false, page = null, lead = null, gaze = null, idle = 0, mute = 0, call = -1, moving = false, was = 0, way = 0, been = 0, seen = false, u = 0, shown = false, aimYaw = 0, sings = 0, edge = 1; const seenNow = new Set(), at = V(0, 0, 0), to = V(0, 0, 0), vel = V(0, 0, 0);
  // lead: { stop, x, z, goal } the child goes along with it. gaze: { id, yaw, pitch } it turns to what is there. way: how far round it has walked (1: once)
  const speak = async line => { mute++; const ok = await say(line); mute--; return ok; };
  const family = id => w.homes.find(h => h.id === id), spotOf = id => { if (id === 'home') return { x: w.house[0], z: w.house[1], y: w.H(...w.house) + 3.3 }; if (id === 'frog') return w.frog; if (id === 'shrooms') { const t = big(); return t.at; } const h = family(id), b = h.a?.beast; return b ? { x: b.x, z: b.z, y: b.pos.y + h.a.look[0] * b.scale } : { x: h.at.x, z: h.at.z, y: w.H(h.at.x, h.at.z) + max(1, h.at.y ? h.at.y - w.H(h.at.x, h.at.z) : 1) }; };
  const big = () => { const c = stopOf('shrooms').c, [x, z] = c.at(5.8, .4); return w.things.filter(t => t.id === 'shrooms').reduce((a, b) => hypot(a.at.x - x, a.at.z - z) < hypot(b.at.x - x, b.at.z - z) ? a : b); };
  const near = () => { let b = 0, d = 1e9; for (let i = 0; i < 360; i++) { const q = (ring[i][0] - me.x) ** 2 + (ring[i][1] - me.z) ** 2; if (q < d) { d = q; b = i; } } return b / 360; }, here = () => stops.find(s => hypot(s.c.x - me.x, s.c.z - me.z) < s.c.r + .3);
  // whom to show next: the friend of this clearing, if it was not met on this round, and otherwise the next clearing. So one always comes home
  const next = () => { const s = here(); if (s && !seenNow.has(s.id)) return { s, friend: true }; return { s: stops[(s ? s.c.i + 1 : ceil(u * 9 - .02)) % 9] }; };
  const standAt = id => id === 'home' ? w.start : id === 'frog' ? stopOf(id).c.at(0, .6) : stopOf(id).c.at(1.0, -.6);

  // ---- the ways
  function follow(id, arrive) { const [x, z] = standAt(id); gaze = null; walk.to(x, z); lead = walk.goal ? { id, x: walk.goal.x, z: walk.goal.z, goal: walk.goal, arrive } : null; }
  function visit(id) { const s = stopOf(id); gaze = null; lead = null; if (THINGS[id]) return walk.toThing(id === 'frog' ? w.things.find(t => t.id === 'frog') : big()); const a = family(id).a; a ? walk.toAnimal(a) : follow(id); }
  // the bird was tapped
  function onward() {
    if (moving) return; taps++; idle = 0; call = 0; bird.cheer(); if (walk.goal && (lead?.goal === walk.goal || walk.goal.kind === 'animal')) return void play('tweet', { vol: .5 }); // they are on their way already
    api.stop(); play('tweet', { vol: .8 }); api.bits().burst('star', 8, bird.pos, { col: ['#ffd23f', '#ffffff', '#8fd6ff'], size: .10, v: 1.2, s: .8, g: -1, life: 1.2 }); const n = next(), home = n.s.c.i === 0 && !n.friend;
    if (n.friend) visit(n.s.id); else { follow(home ? 'home' : n.s.id); if (!told) { told = true; wait(500).then(() => !closed && speak('g_go')); } }
  }
  function arrived() {
    const id = lead.id; lead = null; const p = spotOf(id), d = hypot(p.x - me.x, p.z - me.z); gaze = { id, yaw: atan2(p.x - me.x, p.z - me.z), pitch: id === 'home' ? w.start[3] : clamp(atan2(p.y - me.y - EYE, d) * .8, -.05, .5) }; idle = 0; play('tweet', { vol: .5 });
    if (id === 'home' && way > .9) return feast(); speak(id === 'home' ? 'g_here' : THINGS[id] || 'g_look');
  }
  function feast() { way = 0; seenNow.clear(); play('win', { vol: .6 }); for (let i = 0; i < 4; i++) wait(i * 450).then(() => { if (closed) return; const a = me.yaw + (i - 1.5) * .22; api.bits().burst('star', 14, V(me.x + sin(a) * 5, me.y + 2.4, me.z + cos(a) * 5), { col: ['#ffd23f', '#ffffff', '#ff8fb0', '#7fd0ff'], size: .2, v: 2.2, s: 1.8, g: -2.4, life: 2.2 }); }); wait(700).then(() => !closed && speak('g_round')); }
  // to a friend or home, from anywhere: a short way on foot, a long one behind leaves, and the last steps always on foot
  async function go(id) {
    if (moving || closed || api.state() !== 'walk') return; const s = stopOf(id), d = abs(((s.c.u - near()) % 1 + 1.5) % 1 - .5) * w.long; api.stop(); idle = 0; walk.stop(); lead = gaze = null; speak('g_' + id); if (d < NEAR) return follow(id);
    moving = true; api.ui(); play('swish1', { vol: .5 }); await api.veil(true); const off = () => closed || api.state() !== 'walk'; if (off()) { moving = false; return void api.veil(false); }
    const v = s.c.u - BEFORE / w.long, [x, z] = w.along(v), [a, b] = w.along(v + .02); walk.put(x, z, atan2(a - x, b - z)); me.v = 0; me.y = walk.floor(me.x, me.z); me.pitch = -.05; seen = false; been = near(); const f = family(id === 'home' ? 'toucan' : id); for (let i = 0; i < 80 && f && !f.a && !off(); i++) await wait(100); await wait(250);
    await api.veil(false); moving = false; if (!off()) { api.ui(); follow(id); }
  }

  // ---- the picture map: the round path as it is, drawn as large as the screen
  function open() {
    if (moving || page) return; api.stop(); walk.stop(); lead = gaze = null; idle = 0; const [W, H] = api.size(), tall = W < H, F = tall ? min(92, W * .20) : min(84, H * .215), css = getComputedStyle(document.documentElement), px = n => parseFloat(css.getPropertyValue(n)) || 0, L = F * .72 + (tall ? 0 : 20 + px('--sl')), R = W - F * .72 - (tall ? 0 : 20 + px('--sr')), top = F * .72 + px('--st') + (tall ? 20 : 0), low = H - px('--sb') - (tall ? 112 + F * .56 : F * .72 + 6);
    const X = ring.map(p => p[0]), Z = ring.map(p => p[1]), x0 = min(...X), x1 = max(...X), z0 = min(...Z), z1 = max(...Z), P = ([x, z]) => [lerp(L, R, (x - x0) / (x1 - x0)), lerp(top, low, (z - z0) / (z1 - z0))], line = Q => 'M' + Q.map(q => P(q).map(v => v.toFixed(1)).join(' ')).join('L');
    let q = 7; const r = () => (q = q * 16807 % 2147483647) / 2147483647, path = ring.map(P), river = w.river.filter((_, i) => i % 6 === 0).map(p => [p.x, p.z]), wet = river.map(P).map(([x, y]) => [max(20, x), y]), B = F * .30, tree = (x, y, s) => r() < .3 ? `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-1 0q3-14 1-24" stroke="#8a5a34" stroke-width="5" fill="none"/><path d="M1-24q-18-9-25 6 14-9 25-6 10-14 24 3-10-6-24-3-4-16-20-14 14 2 20 14 6-14 19-13-13 3-19 13" fill="#2f7d3a" stroke="#2f7d3a" stroke-width="4" stroke-linejoin="round"/></g>` : `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0h6v-14h-6z" fill="#7a4f2e"/><circle cx="-9" cy="-19" r="11" fill="#3b8b3c"/><circle cx="9" cy="-19" r="11" fill="#358238"/><circle cy="-29" r="13" fill="#4da448"/><circle cx="-4" cy="-33" r="5" fill="#77c45e"/></g>`;
    const stream = 'M' + wet.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L'), trees = []; for (let i = 0; i < 900 && trees.length < 46; i++) { const x = r() * W, y = r() * (H + 20); if (path.some(p => hypot(p[0] - x, p[1] - y + 12) < B + 24) || wet.some(p => hypot(p[0] - x, p[1] - y + 12) < 34) || trees.some(p => hypot(p[0] - x, p[1] - y) < 34) || y > H - 110 && (x < 116 || x > W - 116)) continue; trees.push([x, y, .8 + r() * .5]); } trees.sort((a, b) => a[1] - b[1]);
    const lake = P([w.clearings[6].at(-8.6)[0], w.clearings[6].at(-8.6)[1]]), fall = wet[0]; page = document.createElement('div'); page.id = 'gPic'; page.setAttribute('role', 'dialog'); page.setAttribute('aria-label', 'Map of the jungle');
    page.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect width="${W}" height="${H}" fill="#6dbb55"/><path d="${stream}" fill="none" stroke="#e6d6a0" stroke-width="${B * 1.05}" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="${lake[0]}" cy="${lake[1]}" rx="${F * .5}" ry="${F * .4}" fill="#4fb6d8" stroke="#e6d6a0" stroke-width="6"/><path d="${stream}" fill="none" stroke="#4fb6d8" stroke-width="${B * .66}" stroke-linejoin="round" stroke-linecap="round"/><path d="M${fall[0] - 16} ${fall[1] + 8}v-30q16-10 32 0v30z" fill="#e9fbff" stroke="#8a8f7a" stroke-width="5"/>
<path d="${line(ring)}z" fill="none" stroke="#b98f56" stroke-width="${B + 8}" stroke-linejoin="round"/><path d="${line(ring)}z" fill="none" stroke="#f0d9a0" stroke-width="${B}" stroke-linejoin="round"/><path d="${line(ring)}z" fill="none" stroke="#fff6da" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 13"/>${trees.map(t => tree(...t.map(v => +v.toFixed(2)))).join('')}</svg>`;
    page.onclick = e => { if (e.target === page || e.target.closest('svg')) { play('pop0', { vol: .4 }); shut(); } }; const spots = [], face = (id, name, pic, x, y, s = F) => { const b = document.createElement('button'); b.dataset.to = id; b.setAttribute('aria-label', name); b.className = id === 'home' ? 'home' : met.has(id) ? 'met' : ''; Object.assign(b.style, { left: x + 'px', top: y + 'px', width: s + 'px', height: s + 'px', backgroundImage: `url(pic/${pic}.webp)` }); b.onclick = () => { play('pop1'); shut(); go(id); }; page.append(b); spots.push([x, y, s / 2]); };
    for (const s of stops) { const [x, y] = P([s.c.x, s.c.z]), t = s.c.i === 0; if (t) face('home', 'Tree house', 'w-home', x, y, F * 1.12); face(s.id, s.id, THINGS[s.id] ? 'w-' + s.id : 'a-' + s.id, x, t ? y - F * 1.18 : y); }
    // where the child is now: beside the face, if it stands there
    { let [x, y] = P(w.along(near())); for (const [a, b, q] of spots) { const d = hypot(a - x, b - y), k = q + 18; if (d < k) { const X = W / 2 - a, Y = H / 2 - b, l = hypot(X, Y) || 1, s = a === spots[0][0] ? [1, 0] : [X / l, Y / l]; x = a + s[0] * k; y = b + s[1] * k; } } const y0 = document.createElement('div'); y0.id = 'gYou'; y0.style.left = x + 'px'; y0.style.top = y + 'px'; y0.innerHTML = $('walk').querySelector('.wa').outerHTML; page.append(y0); }
    document.body.append(page); chart.innerHTML = CLOSE; chart.setAttribute('aria-label', 'Close the map'); lower(); api.ui(); speak('g_where');
  }
  function shut() { if (!page) return; page.remove(); page = null; chart.innerHTML = MAP; chart.setAttribute('aria-label', 'Map'); idle = 0; api.ui(); }
  const lower = () => { if (shown) { shown = false; hand.toggleAttribute('hidden', true); } };

  // ---- where the bird is: ahead on the way, or near the child, on the side where it goes on. Never outside the picture, never in the leaves
  const airy = (x, z) => { const n = ceil(hypot(x - me.x, z - me.z) / .4); for (let i = 1; i <= n; i++) if (!w.airy(lerp(me.x, x, i / n), lerp(me.z, z, i / n))) return false; return walk.clear(me.x, me.z, x, z); };
  function seat(dt) {
    const [W, H] = api.size(), half = atan(tan(cam.fov * PI / 360) * cam.aspect), A = half * (W < H ? .56 : .42), far = W < H ? 3.5 : 3.1, path = walk.goal && walk.path; let a = 0, d = far, up = .16, busy = false; edge = A * 1.25;
    if (path && path.length) { let i = path.i || 0, x = me.x, z = me.z, s = 0; const reach = 4.4; for (; i < path.length; i++) { const l = hypot(path[i][0] - x, path[i][1] - z); if (s + l > reach) { const k = (reach - s) / l; x = lerp(x, path[i][0], k); z = lerp(z, path[i][1], k); s = reach; break; } s += l; [x, z] = path[i]; } busy = s > 2.6; if (busy) { a = turn(me.yaw, atan2(x - me.x, z - me.z)); d = min(4.4, hypot(x - me.x, z - me.z)); } }
    if (!busy) { const n = lead ? { s: stopOf(lead.id), friend: true, id: lead.id } : gaze ? { friend: true, id: gaze.id } : next(), p = n.friend ? spotOf(n.id || n.s.id) : w.along(u + 5 / w.long), x = p.x ?? p[0], z = p.z ?? p[1]; a = turn(me.yaw, atan2(x - me.x, z - me.z)); aimYaw = me.yaw + a; if (n.friend && abs(a) < half * 1.1) { a += a > 0 ? -A * 1.05 : A * 1.05; up = .42; } else up = .2; } else aimYaw = me.yaw + a;
    a = clamp(a, -A, A); if (call >= 0) { call += dt; const k = call / 1.5; if (k >= 1) call = -1; else { d += sin(k * PI) * .5; up += .30 * abs(sin(k * PI * 2)); a = clamp(a + .10 * sin(k * PI * 2), -A, A); } }
    let x, z; for (const k of [1, .55, 0]) { let ok = false; for (let e = d; e > 1.7; e -= .3) { x = me.x + sin(me.yaw + a * k) * e; z = me.z + cos(me.yaw + a * k) * e; if (ok = airy(x, z)) { d = e; break; } } if (ok) break; }
    to.set(x, me.y + EYE + tan(me.pitch) * d + up * d / 3.3, z); return busy;
  }

  function tick(dt, t) {
    const s = api.state(), on = s === 'walk' && !page && !moving; dt = min(dt, .05); if (home.hidden !== (s !== 'walk' || moving || !ready)) home.hidden = chart.hidden = !home.hidden; if (page && s !== 'walk') shut();
    if (!on) { bird.away = true; lower(); if (s !== 'walk') { lead = gaze = null; seen = false; } } else {
      u = near(); { const v = (u - been + 1.5) % 1 - .5; if (abs(v) < .03) way = max(0, way + v); been = u; }
      const goal = walk.goal, push = hypot(walk.stick.x, walk.stick.y) > .1; if (lead && goal !== lead.goal) { if (!goal && hypot(me.x - lead.x, me.z - lead.z) < .9 && !push) arrived(); else lead = null; }
      if (gaze) { if (goal || push || api.fingers()) gaze = null; else { const d = turn(me.yaw, gaze.yaw); me.yaw += clamp(d * (1 - exp(-dt * 4)), -2.4 * dt, 2.4 * dt); me.pitch += (gaze.pitch - me.pitch) * (1 - exp(-dt * 3)); if (abs(d) < .02 && abs(gaze.pitch - me.pitch) < .02) gaze = null; } }
      const busy = seat(dt), first = !seen; if (first) { seen = true; bird.away = false; at.copy(to); at.y += 1.2; vel.set(0, 0, 0); bird.yaw = me.yaw + PI; wait(150).then(() => !closed && !mute && play('tweet', { vol: .6 })); }
      const k = 1 - exp(-dt * (busy ? 5 : 3)); const ox = at.x, oy = at.y, oz = at.z; if (at.distanceTo(to) > 9) at.copy(to); else at.lerp(to, k); { const y = atan2(at.x - me.x, at.z - me.z), a = turn(me.yaw, y), l = hypot(at.x - me.x, at.z - me.z); if (abs(a) > edge) { const e = me.yaw + Math.sign(a) * edge; at.x = me.x + sin(e) * l; at.z = me.z + cos(e) * l; } } /* however fast one looks round, it stays in the picture */ vel.lerp(V((at.x - ox) / dt, (at.y - oy) / dt, (at.z - oz) / dt), 1 - exp(-dt * 6)); const v = hypot(vel.x, vel.z);
      // ahead on the way it looks where it goes, and now and then back; when it waits it looks at the child, and at where it wants to go
      const back = atan2(me.x - at.x, me.z - at.z), face = busy && v > .8 ? sin(t * .9) > .93 ? back : aimYaw : sin(t * .8 + 1) > .35 && call < 0 ? back + turn(back, aimYaw) * .55 : back + turn(back, aimYaw) * .16; bird.yaw += turn(bird.yaw, face) * (1 - exp(-dt * 5)); bird.flow = busy ? min(1.4, v * .5) : min(.5, v * .3); bird.p.jaw = sings > 0 ? .5 + .5 * abs(sin(t * 16)) : 0; sings = max(0, sings - dt);
      // nobody does anything: it calls, then the hand shows where to tap, and a few times it is said
      idle = goal || push || api.fingers() || mute || gaze || api.bedtime() ? (goal || push || api.fingers() ? 0 : idle) : idle + dt; const beat = idle % 13, q = taps > 3 ? 11 : 6; if (idle > 5 && was <= 5 || idle > 13 && beat < was % 13) sing(idle > 13 ? 'song' : 'tweet'); if (idle > q + 3 && was <= q + 3 && hints < 3 && !mute) { hints++; speak('g_tap'); } was = idle;
      const point = idle > q && beat < 9; if (point) { const p = to.copy(at).project(cam); spot[0] = (p.x * .5 + .5) * api.size()[0]; spot[1] = (.5 - p.y * .5) * api.size()[1]; const e = .5 + .5 * sin(t * 4); if (p.z < 1) { shown = true; hand.removeAttribute('hidden'); hand.style.transform = `translate(${spot[0] - 16}px,${spot[1] + 6 + e * 9}px) scale(${1.08 - .1 * e})`; } } else lower();
    }
    bird.mat.emissiveIntensity = .42 * w.n; /* at night it can still be seen */ bird.x = at.x; bird.y = at.y; bird.z = at.z; bird.update(dt, t); if (bird.show < .04 && bird.away) bird.root.visible = false;
  }
  const spot = [0, 0], sing = n => { call = 0; sings = n === 'song' ? 2.4 : .8; play(n, { vol: n === 'song' ? .5 : .6 }); };
  const L = {
    bird, tick, go, open, shut, get page() { return page; }, get busy() { return moving || !!page; }, get lead() { return lead; }, get gaze() { return gaze; }, get way() { return way; }, get next() { const n = next(); return [n.s.c.id, !!n.friend]; }, met, seenNow, at,
    tap(x, y) { if (moving || !seen || bird.away) return false; const p = to.copy(at).project(cam), [W, H] = api.size(), d = p.z < 1 ? hypot((p.x * .5 + .5) * W - x, (.5 - p.y * .5) * H - y) : 999, px = .62 * SIZE / max(.5, cam.position.distanceTo(at)) * H / (2 * tan(cam.fov * PI / 360)); if (d > max(46, px)) { idle = 0; return false; } onward(); return true; },
    hello() { ready = true; idle = 0; speak('g_hi').then(ok => { if (ok) idle = max(idle, 5.9); }); },
    // somebody was met, or one of the things was tapped
    saw(id) { if (!Object.values(FRIENDS).includes(id)) return; met.add(id); seenNow.add(id); },
    close() { closed = true; lower(); shut(); home.remove(); chart.remove(); document.body.classList.remove('wild'); }
  };
  return L;
}
