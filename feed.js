// Feeding a family: the food goes to whoever it is dropped on, or whoever is tapped. Used by main.js and island/main.js.
// Everything here moves with the clock of the game, in tick(). Nothing waits on its own, so two animals can never get each other's mouth.
import * as T from 'three';
import { clamp, lerp, ease, turn, play, say } from './core.js';
const { sin, cos, PI, min, max, abs, hypot, exp, tan } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

// how a bird reaches the bowl on the ground: neck, head, and how far in front of it the bowl stands (all before scaling)
const PECK = { hen: [1.42, .35, .98], chick: [1.3, .35, .66] };
// places for the little ones: to the side the parent does not look to (or, below 0, to the other side), and towards the camera. The first free one is used
const SPOTS = [[.72, .95], [.02, 1.45], [1.35, .55], [-1.15, .95], [1.5, 1.2], [-.6, 1.6], [1.9, .3]];
const BITE = .51, CHEW = .84;

// api: cam, size() → [W, H], world(), yaw() the camera wants, camYaw() it has now, hit(x, y, at, r), mark(animal, 'f'), done() when it is over,
// view(animal, distance): on foot, turn to where the whole family can be seen; open(x, z): on foot, can one stand there?
// eye(c, d): where the camera will be, beasts(): all animals of the place
export function feeder(api) {
  const { cam } = api, $ = i => document.getElementById(i), hand = $('hand'), hide = on => hand.toggleAttribute('hidden', on), /* an svg has no .hidden */ ndc = V(), v = V(), to = V();
  let f = null;
  const F = {
    get on() { return !!f; }, get now() { return f; }, get beasts() { return f.all.map(m => m.b); },
    start, stop, frame, tick, down, move, up, tap,
    drop() { f = null; hide(true); }, // the whole place is being closed
  };
  const small = () => { const [W, H] = api.size(); return min(W, H); };
  const look = () => f.a.look || [1, 1.28];
  const hungry = () => f.all.find(m => !m.ate);
  const share = m => (m.b.scale / f.a.beast.scale) ** .75; // a bite in its own size

  // ---------- begin and end
  function start(a) {
    stop(); const [W, H] = api.size(), g = a.food(), b = a.beast, q = g.userData.m.geometry; q.computeBoundingBox();
    f = { a, g, s: g.userData.s, bowl: g.userData.kind === 'bowl', mid: q.boundingBox.min.y * .35 + q.boundingBox.max.y * .65, all: [], phase: 'carry', t: 0, pt: 0, k: 0, z: 1, far: .6, sx: W / 2, sy: H * .62, home: null, drag: false, id: null, to: null, next: null, eater: null, set: false, first: true, low: $('acts').getBoundingClientRect().top || H - 110 };
    for (const q of new Set([b, ...a.kids, ...(a.mum ? [a.mum] : [])])) f.all.push({ b: q, ate: false, mv: V(), mx: W / 2, my: H / 2, face: null, spot: null, slow: 0 });
    a.grip = f; play('pop1');
  }
  function release() {
    const { a } = f; for (const { b } of f.all) { b.eating = false; b.p.jaw = b.p.look = b.p.nod = b.p.neck = 0; if (b === a.beast) continue; b.stopGo?.(); b.held = false; b.face = null; b.mode = 'stand'; b.timer = 1.5; }
    if (a.visit) a.with = null; a.grip = null; hide(true);
  }
  // the child may stop at any moment: the food goes, everybody is free again
  function stop() { if (!f) return; api.world()?.scene.remove(f.g); release(); f = null; }

  // ---------- the family comes together, so that every mouth can be seen
  function gather() {
    const { a } = f, b = a.beast; f.set = true; place(); api.view?.(a, frame().d); place(); const s = a.side; f.seen = place(sight()); if (!f.seen) { a.side = -s; place(); f.seen = place(sight()); if (!f.seen) { a.side = s; place(); place(sight()); } }
    for (const m of f.all) { const q = m.b; q.held = true; q.mode = 'stand'; if (q === b) continue; q.stopGo?.();
      if (a.kidCome && (a.visit || q.ride || q.still)) { if (!q.ride) a.kidCome(q, 0); } // flyers, and those that sit in a tree
      else if (a.sea) q.goal = m.spot;
      else walk(m); }
    if (a.visit) a.with = a.kids[0];
  }
  // is anything of the scenery between the camera, where it is going to be, and a place?
  function sight() {
    const { c, d } = frame(), eye = api.eye(c, d), ray = new T.Raycaster(), L = [], beasts = new Set(api.beasts().map(b => b.root)), hide = new Set((api.world().hide || []).map(h => h.o)), dir = V();
    const visit = o => { if (beasts.has(o) || o === f.g || hide.has(o) || !o.visible) return; if (o.isMesh && o.castShadow) L.push(o); o.children.forEach(visit); }; api.world().scene.children.forEach(visit);
    return (x, y, z) => { dir.set(x, y, z).sub(eye); ray.far = dir.length() - .3; ray.near = .5; ray.set(eye, dir.normalize()); return !ray.intersectObjects(L, false).length; };
  }
  // where everybody stands. With "sees": only where the camera can see them. Answers false if somebody stays hidden
  function place(sees) {
    let good = true;
    const { a } = f, b = a.beast, Y = api.yaw(), S = b.scale, P = b.spot || b.pos, side = a.side, [W, H] = api.size(), rider = a.kids.some(k => k.ride), taken = [[P.x, P.z, S * .9]];
    const at = (la, fw, k) => [P.x + sin(Y) * (fw * S + .45 * k) - cos(Y) * side * (la * S + Math.sign(la) * .3 * k), P.z + cos(Y) * (fw * S + .45 * k) + sin(Y) * side * (la * S + Math.sign(la) * .3 * k)];
    for (const m of f.all) { const q = m.b, k = q.scale;
      if (q === b) { m.face = Y + side * (rider ? 1.0 : W < H ? .55 : .72); continue; }
      if (q.ride || a.visit || q.still) continue;
      if (q === a.mum) { const [x, z] = at(1.25, -.1, S * .4); m.spot = V(x, 0, z); m.face = Y + side * .4; continue; } // a second grown-up stands beside the first
      const free = ([x, z]) => q.free?.(x, z) !== false && api.open?.(x, z) !== false && !(!q.free && api.world().waters?.some(p => hypot(x - p.position.x, z - p.position.z) < (p.geometry.parameters?.radius || 0))) && taken.every(([u, w, r]) => hypot(x - u, z - w) > r + k * .62);
      const L = a.mum ? [[.5, 1.35], ...SPOTS] : SPOTS, all = L.map(s => at(...s, k)).filter(free), y = p => (a.sea ? P.y - (a.look[0] ? 0 : .3 * S) : api.world().H(p[0], p[1])) + look()[0] * k, hx = sin(Y + side * .3) * k * .8, hz = cos(Y + side * .3) * k * .8, clear = sees && all.find(p => sees(p[0] + hx, y(p) + .1 * look()[0] * k, p[1] + hz) && sees(p[0] + hx, y(p) - .3 * look()[0] * k, p[1] + hz)), // the head: eyes and mouth
        best = clear || all[0] || at(...L[min(a.kids.indexOf(q), 2)], k); if (sees && !clear) good = false; taken.push([...best, k * .5]);
      m.spot = V(best[0], a.sea ? P.y - (a.look[0] ? 0 : .30 * S) : 0, best[1]); m.face = Y + side * .30; }
    return good;
  }
  // round the parent, not through it
  function walk(m) {
    const q = m.b, p = f.a.beast, { x, z } = m.spot, dx = x - q.x, dz = z - q.z, L = hypot(dx, dz) || .01; if (L < .15) return; const g = f, u = clamp(((p.x - q.x) * dx + (p.z - q.z) * dz) / L / L), ex = q.x + dx * u - p.x, ez = q.z + dz * u - p.z, room = p.scale * .85 + q.scale * .5, near = hypot(ex, ez), last = () => { if (f === g) q.go(x, z, 2.3); };
    if (near > room || u < .05 || u > .95) return last(); const s = (dz * (x - p.x) - dx * (z - p.z)) >= 0 ? 1 : -1, r = (room + .35) * s; q.go(p.x + dz / L * r, p.z - dx / L * r, 2.4).then(last);
  }

  // ---------- the camera: far enough back for the whole family
  function frame() {
    const { a } = f, Y = api.yaw(), q = a.pitch ?? .13, [ls, lc] = look(), base = a.beast.spot && !a.visit ? a.beast.spot : a.beast.pos, H = api.world().H, p = V();
    const right = V(cos(Y), 0, -sin(Y)), back = V(sin(Y) * cos(q), sin(q), cos(Y) * cos(q)), up = V().crossVectors(back, right), L = []; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; // back: from the family to the camera
    for (const m of f.all) {
      const b = m.b, k = b.scale; p.copy(m.spot || (b === a.beast ? base : b.pos)); if (m.spot && !a.sea) p.y = H(p.x, p.z); p.y += ls * k + (b === a.beast ? a.lift || 0 : 0); p.sub(base);
      const x = p.dot(right), y = p.dot(up), A = lc * k * .95, B = lc * k * .74; L.push([x, y, p.dot(back), A, B]); u0 = min(u0, x - A); u1 = max(u1, x + A); v0 = min(v0, y - B); v1 = max(v1, y + B);
    }
    const x0 = (u0 + u1) / 2, y0 = (v0 + v1) / 2, t = tan(cam.fov * PI / 360), [W, S] = api.size(), top = 76, low = W < S ? f.low - 150 : f.low - 8, half = (low - top) / S; let d = 0; // the part of the screen between the name and the buttons; upright, the food lies below
    for (const [x, y, w, A, B] of L) d = max(d, (abs(x - x0) + A) / (t * cam.aspect * .97) + w, (abs(y - y0) + B) / (t * half) + w);
    return { c: right.multiplyScalar(x0).addScaledVector(up, y0 + ((top + low) / S - 1 + .17) * t * d).add(base), d };
  }

  // ---------- one moment
  const hold = (x, y, d, W, H) => ndc.set(x / W * 2 - 1, 1 - y / H * 2, .5).unproject(cam).sub(cam.position).normalize().multiplyScalar(d).add(cam.position);
  function tick(dt) {
    if (!f) return; const { a, g } = f, [W, H] = api.size(), near = min(W, H) * .13, mesh = g.userData.m; f.t += dt; f.pt += dt; if (!f.set && !a.trick) gather();
    let d = 1e9; for (const m of f.all) { m.b.mouth(m.mv); d = min(d, cam.position.distanceTo(m.mv) * .86); v.copy(m.mv).project(cam); m.mx = (v.x * .5 + .5) * W; m.my = (.5 - v.y * .5) * H; } f.d = f.d ? lerp(f.d, d, 1 - exp(-dt * 6)) : d;
    // where everybody looks, and whose mouth is open
    const free = f.phase === 'carry', px = m => hypot(m.mx - f.sx, m.my - f.sy), one = f.to || f.all.reduce((p, m) => px(m) < px(p) ? m : p);
    if (f.set) for (const m of f.all) { const b = m.b, mine = m === one, u = free && (mine || !m.ate) ? clamp((f.sx - m.mx) / W * 1.6 * (abs(turn(api.camYaw(), b.yaw)) < 1.5 ? 1 : -1), -.5, .5) * (mine ? 1 : .6) : 0; b.p.look = u; if (m.face != null) b.face = m.face + (b.sea ? u * .6 : 0);
      if (f.phase !== 'eat' && f.phase !== 'chew' || m !== f.eater) { b.p.jaw = free && mine ? f.to ? .85 : f.drag ? clamp(1.6 - px(m) / near / 2.2) : 0 : 0; b.p.neck = 0; b.p.nod = free && mine && (f.drag || f.to) ? clamp((f.sy - m.my) / H * .8, -.15, .2) : 0; } }
    if (f.phase === 'eat') eat(); else if (f.phase === 'chew') chew(); else if (f.phase === 'party') { if (f.pt > 2.6) { release(); f = null; api.done(); } return; }
    if (!f || f.phase !== 'carry') return;

    // the food waits at its place, follows the finger, or flies to the one that was chosen
    f.k = min(1, f.k + dt * 3.2);
    if (f.to) { const m = f.to; f.sx = lerp(f.sx, m.mx, min(1, dt * 5)); f.sy = lerp(f.sy, m.my, min(1, dt * 5)); if (px(m) < near * .6 && f.set) { m.slow += dt; if (!m.b.to && (!a.sea || !m.spot || m.b.pos.distanceTo(m.spot) < .5 * a.size) || m.slow > 3) { m.b.stopGo?.(); return begin(m); } } }
    else if (f.drag) { const m = one; if (px(m) < near) { m.slow += dt; if (m.slow > .35) { f.drag = false; f.to = m; m.slow = 0; } } for (const q of f.all) if (q !== m || px(q) >= near) q.slow = 0; }
    else if (!f.put) { rest(W, H); f.sx = lerp(f.sx, f.home[0], 1 - exp(-dt * 4)); f.sy = lerp(f.sy, f.home[1], 1 - exp(-dt * 4)); }
    const there = (f.to || f.drag) && px(one) < near * 2.4; f.z = lerp(f.z, there ? share(one) : 1, 1 - exp(-dt * 7)); f.far = lerp(f.far, there ? 1 : .6, 1 - exp(-dt * 7)); const size = f.s * f.z, p = hold(f.sx, f.sy, f.d, W, H), floor = api.world().H ? api.world().H(p.x, p.z) + .5 * size : -99, low = p.y < floor && cam.position.y > floor + .1 ? (cam.position.y - floor) / (cam.position.y - p.y) : 1, up = min(low, f.far); // it comes nearer to the camera, and looks just as big: not to sink into the ground, or to hide behind a branch
    g.visible = true; g.position.copy(p.sub(cam.position).multiplyScalar(up).add(cam.position)); g.rotation.set(.1, f.t * .7, sin(f.t * 2) * .1); mesh.position.y = -f.mid * size * up; mesh.scale.setScalar(size * up * (ease(0, 1, f.k) + .1 * sin(f.k * PI)) * (f.drag ? 1.08 : 1 + .05 * sin(f.t * 4)));

    // the helping hand shows the way to somebody who has not eaten
    const wait = f.first ? 3.2 : 1.6, m = hungry(), show = !f.drag && !f.to && f.t > wait && f.set && m && !m.b.to; hide(!show); if (show) { const q = ((f.t - wait) / 2.2) % 1, u = ease(.15, .8, q); hand.style.transform = `translate(${lerp(f.sx, m.mx, u) - 20}px,${lerp(f.sy, m.my, u) - 4}px)`; hand.style.opacity = 1 - ease(.88, 1, q); }
  }
  // a place for the food low in the picture and away from every mouth
  function rest(W, H) {
    const low = f.low - 62, like = min(low, H * (W < H ? .72 : .66)), score = (x, y) => min(1, min(...f.all.map(m => hypot(m.mx - x, m.my - y))) / (min(W, H) * .36)) * 2 - abs(x / W - .5) * .5 - abs(like - y) / H * 1.4; let best = null, bs = f.home ? score(...f.home) + .12 : -1e9;
    for (let y = low; y > max(110, H * .4); y -= 24) for (let i = 0; i <= 10; i++) { const x = W * (.12 + i * .076), s = score(x, y); if (s > bs) { bs = s; best = [x, y]; } } if (best) f.home = best; f.home ||= [W / 2, low];
  }

  // ---------- eating
  function begin(m) { const { a, g } = f, b = m.b; f.phase = 'eat'; f.pt = 0; f.bites = 0; f.eater = m; f.to = null; f.drag = false; f.n = m.b === a.beast || m.b === a.mum ? 4 : 3; m.slow = 0; b.eating = true; hide(true); b.p.nod = b.p.neck = 0;
    if (f.bowl) { const k = b.scale, p = b.front(PECK[b.id][2], 0); g.position.set(p.x, api.world().H(p.x, p.z) + .02, p.z); g.rotation.set(0, 0, 0); g.userData.m.position.y = 0; g.userData.m.scale.setScalar(f.s * share(m)); } }
  function eat() {
    const { a, g } = f, m = f.eater, b = m.b, i = Math.floor(f.pt / BITE), s = f.pt - i * BITE, open = s < .34, S = b.scale;
    if (i >= f.n) { f.phase = 'chew'; f.pt = 0; g.visible = false; b.p.neck = b.p.nod = 0; b.eating = false; return; }
    if (i >= f.bites) { f.bites = i + 1; f.fell = false; play('crunch', { vol: m.b === a.beast ? .55 : .42, rate: (a.munch || 1 + i * .04) * (S < a.size * .8 ? 1.25 : 1) }); }
    b.p.jaw = open ? .9 : .1; if (f.bowl) { b.p.neck = open ? PECK[b.id][0] : .5; b.p.nod = open ? PECK[b.id][1] : 0; }
    else if (open) { to.copy(cam.position).sub(m.mv).normalize().multiplyScalar(.12 * S).add(m.mv); a.bite?.(to, b); g.position.lerp(to, .25); const z = f.s * share(m) * (1 - (i + clamp(s / .34)) / f.n * .92); g.userData.m.scale.setScalar(z); g.userData.m.position.y = -f.mid * z; }
    if (!open && !f.fell) { f.fell = true; api.world().bits.burst('drop', 5, m.mv, { col: a.crumbs || ['#8fd05a', '#5fa83c'], size: .055 * S, v: 1, s: .6, g: -5, life: .8 }); }
  }
  const hearts = (m, n) => { const S = m.b.scale, at = m.b.pos.clone(); at.y += (look()[0] + .8) * S; api.world().bits.burst('heart', n, at, { size: .2 * max(.45, S), v: 1.3, s: .8 * max(.5, S), g: -.4, gap: .1 }); };
  function chew() {
    const { a } = f, m = f.eater, b = m.b; b.p.jaw = f.pt < CHEW && (f.pt / .28) % 1 < .46 ? .45 : 0; if (f.pt < CHEW) return;
    m.ate = true; b.p.jaw = 0; const all = f.all.every(q => q.ate), g = f, first = f.first; f.eater = null; f.pt = f.t = 0; f.first = false; api.mark(a, 'f');
    if (all) { f.phase = 'party'; api.world().scene.remove(f.g); for (const q of f.all) { q.b.cheer(); hearts(q, 7); } play('star1', { vol: .6 }); say('full'); return; }
    b.cheer(); hearts(m, 6); f.phase = 'carry'; f.k = 0; f.z = 1; f.far = .6; f.home = null; f.put = false; const [W, H] = api.size(); rest(W, H); [f.sx, f.sy] = f.home; if (f.next && !f.next.ate) f.to = f.next; f.next = null; play('pop1', { vol: .5 });
    say(['yum', 'yum2', 'yum3'][Math.random() * 3 | 0]).then(ok => { if (ok && first && f === g && f.phase === 'carry' && !f.drag && !f.to) say('hungry'); });
  }

  // ---------- fingers. Each answers true if the finger belongs to the food
  // who is at this spot of the picture: near a mouth, or on a body
  function pick(x, y) { let best = null, bs = 1; for (const m of f.all) { const S = m.b.scale; v.copy(m.b.pos); v.y += look()[0] * S; const s = min(hypot(m.mx - x, m.my - y) / (small() * .24), api.hit(x, y, v, .85 * look()[1] * S)); if (s < bs) { bs = s; best = m; } } return best; }
  function down(e) { if (!f || f.phase !== 'carry' || f.to || f.id !== null || hypot(e.clientX - f.sx, e.clientY - f.sy) > small() * .2) return false; f.id = e.pointerId; f.drag = f.put = true; f.x0 = [f.sx, f.sy]; return true; }
  function move(e) { if (!f || f.id !== e.pointerId) return false; if (f.drag) { f.sx = e.clientX; f.sy = e.clientY; } return true; }
  function up(e, moved) {
    if (!f || f.id !== e.pointerId) return false; f.id = null; if (!f.drag) return true; f.drag = false; f.t = 0; const m = pick(e.clientX, e.clientY);
    if (moved < 14) { const food = hypot(e.clientX - f.x0[0], e.clientY - f.x0[1]); f.to = m && food > small() * .1 ? m : hungry(); } // a tap: on somebody beside the food, or on the food itself
    else if (m) f.to = m; else f.put = false; return true;
  }
  function tap(x, y) { if (!f) return false; const m = pick(x, y); if (f.phase === 'carry') f.to ||= m || hungry(); else if (m) f.next = m; return true; }
  return F;
}
