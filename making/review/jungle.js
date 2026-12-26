import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Beast, getJSON, scenery, paint, ease, lerp } from '../../core.js';
import { flightWings, forkedTongue, slothGaze } from '../../jungle-rigs.js';
import { dressJungle, treeFrog } from '../../jungle-detail.js';

const $ = (id) => document.getElementById(id),
  canvas = document.querySelector('canvas');
const studio = new URLSearchParams(location.search).get('studio');
const gl = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: !!studio });
const cam = new T.PerspectiveCamera(24, 1, 0.01, 70),
  scene = new T.Scene();
const { sin, cos, PI, abs } = Math;
scene.background = new T.Color(0xeef6e4);
const pm = new T.PMREMGenerator(gl);
scene.environment = pm.fromScene(new RoomEnvironment()).texture;
pm.dispose();
scene.environmentIntensity = 0.38;
for (const [color, strength, x, y, z] of [
  [0xffecd0, 2.5, 4, 5, 4],
  [0xffe5c1, 2.3, -4, 3, -3],
]) {
  const light = new T.DirectionalLight(color, strength);
  light.position.set(x, y, z);
  scene.add(light);
}
scene.add(new T.HemisphereLight(0xfff9eb, 0xdcb498, 1.17));
const floor = document.createElement('canvas');
floor.width = floor.height = 128;
const ctx = floor.getContext('2d'),
  grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
grad.addColorStop(0, '#314c3080');
grad.addColorStop(1, '#374b2400');
ctx.fillStyle = grad;
ctx.fillRect(0, 0, 128, 128);
const shadow = new T.Mesh(
  new T.PlaneGeometry(1, 1),
  new T.MeshBasicMaterial({ map: new T.CanvasTexture(floor), transparent: true }),
);
shadow.rotation.x = -PI / 2;
scene.add(shadow);
const branch = new T.Mesh(
  new T.CylinderGeometry(0.092, 0.1, 3.6, 24),
  new T.MeshStandardMaterial({ color: 0x865539 }),
);
scene.add(branch);
const names = ['monkey', 'tiger', 'parrot', 'snake', 'sloth', 'frog'];
const actions = ['Walk', 'Prowl', 'Wings', 'Glide', 'Climb', 'Hop'];
const bodyY = [0.81, 0.89, 0.43, 0.43, 1.34, 0.36],
  bodyZ = [-0.12, 0, -0.06, -0.32, 0.06, 0.04];
const headY = [0.15, 0.02, 0.12, 0.025, 0.008, 0.4],
  headZ = [0.11, 0.175, 0.126, 0.23, 0.21, 0.18];
const distance = [5.55, 7.9, 7.9, 10.6, 4.75, 3.96],
  close = [2.24, 2.6, 2.06, 1.87, 1.93, 1.46];
const angles = [0.63, 0.62, 0.97, 0.96, 0.52, 0.48],
  cache = new Map();
let index = 0,
  young = false,
  pair,
  version = 1,
  paused = false,
  mode = 0,
  angle = 0.65,
  tilt = 0.1,
  time = 0,
  last = 0,
  key;
async function build(i, baby, updated) {
  const id = names[i];
  if (id === 'frog') {
    const geo = await scenery((await getJSON('models/jungle.json')).filter(([n]) => n === 'frog'));
    const root = new T.Mesh(geo.frog, paint()),
      animate = updated ? treeFrog(root) : null;
    return {
      id,
      root,
      update(dt, t, m) {
        const h = m === 1 ? t % 2.25 : 10;
        if (updated) animate(t, h, 0, 1);
        else {
          const u = Math.min(1, h / 0.9);
          root.position.y = sin(u * PI) * 0.7;
          root.scale.y = 1 + 0.15 * sin(2 * u * PI);
        }
      },
    };
  }
  const b = await Beast.make(id, { baby, head: baby ? [1.22, 1.24, 1.12, 1.2, 1.2][i] : 1 });
  if (i === 2) b.spread = flightWings(b, updated);
  if (i === 3) forkedTongue(b);
  if (i === 4 && !baby) slothGaze(b);
  if (updated) dressJungle(b);
  b.timer = 1e7;
  b.seed = 0.35;
  b.phase = 0;
  b.gz.t = 1e7;
  return b;
}
function select(group, n) {
  [...$(group).children]
    .slice(0, group === 'versions' ? 2 : undefined)
    .forEach((el, i) => el.setAttribute('aria-pressed', i === n));
}
async function load(i, baby = false, only = null) {
  if (i === 5) baby = false;
  const token = (key = i + '-' + baby + '-' + only);
  $('hint').textContent = 'Loading…';
  if (!cache.has(token))
    cache.set(token, Promise.all([0, 1].map((v) => (only === null || only === v ? build(i, baby, v) : null))));
  const models = await cache.get(token);
  if (token !== key) return;
  pair?.forEach((b) => b && scene.remove(b.root));
  index = i;
  young = baby;
  pair = models;
  angle = angles[i];
  tilt = i === 3 ? 0.3 : 0.095;
  pair.forEach((b) => {
    if (b) {
      b.inited = false;
      scene.add(b.root);
    }
  });
  $('young').hidden = i === 5;
  $('young').setAttribute('aria-pressed', baby);
  $('call').hidden = i === 5;
  $('call').textContent = ['Call', 'Roar', 'Chatter', 'Flick', 'Nibble'][i] || 'Call';
  $('move').textContent = actions[i];
  if (i === 5 && mode === 2) mode = 0;
  $('hint').textContent = 'Drag to rotate · Slide to zoom';
  select('species', i);
  select('moves', mode);
  branch.visible = i === 2 || i === 4;
  branch.rotation.set(i === 4 ? PI / 2 : 0, 0, i === 2 ? PI / 2 : 0);
  branch.position.set(0, i === 2 ? -0.075 : 1.85, 0);
  shadow.visible = !branch.visible;
  shadow.scale.set(
    ...[
      [1.33, 2.4],
      [2, 3.6],
      [1, 1],
      [2.35, 4.05],
      [1, 1],
      [0.88, 1.07],
    ][i],
    1,
  );
  shadow.position.z = i === 3 ? -0.42 : 0;
  time = 0;
}
function step(b, i, t, dt, m) {
  if (i === 5) {
    b.update(dt, t, m);
    return;
  }
  const move = m === 1,
    call = m === 2 && t % 3.3 < 1.8;
  b.held = m === 2;
  b.mode = move && [0, 1, 3].includes(i) ? 'walk' : 'stand';
  b.tx = b.z = 0;
  b.tz = 100;
  b.gz.bl = 2.28 - (t % 3.62);
  b.gz.tx = 0.11 * sin(t * 1.37);
  b.p.nod = call ? [-0.12, -0.22, -0.12, 0, -0.05][i] : 0;
  b.p.neck = call && i < 2 ? -0.09 : 0;
  b.p.jaw = call && i !== 3 ? (0.42 + 0.48 * abs(sin(t * 7))) * (i === 4 ? 0.52 : 1) : 0;
  b.lick = i === 3 && call;
  b.creep = i === 4 && move ? 1 : 0;
  b.update(dt, t);
  b.root.position.z = 0;
  if (i === 2) b.spread(move, b.b, t, 13);
}
const face = new T.Vector3(),
  target = new T.Vector3();
function draw(t, dt, m, v, a, e, z) {
  const i = index;
  pair.forEach((b, k) => {
    if (b) {
      if (dt || !b.inited) {
        step(b, i, t, dt, m);
        b.inited = true;
      }
      b.root.visible = k === v;
    }
  });
  const b = pair[v],
    jump = i === 5 && (m === 1 || studio),
    wings = i === 2 && m === 1;
  (b.b?.head || b.root).localToWorld(face.set(0, headY[i], headZ[i]));
  if (i === 3) face.z += 0.05;
  target.set(0, bodyY[i] + (jump ? 0.28 : 0), bodyZ[i]).lerp(face, z);
  let d =
    lerp(i === 5 && !jump ? 2.14 : distance[i], close[i] * (young ? 1.16 : 1), z) / Math.min(1, cam.aspect);
  cam.position
    .set(sin(a) * cos(e), sin(e), cos(a) * cos(e))
    .multiplyScalar(d)
    .add(target);
  cam.lookAt(target);
  gl.render(scene, cam);
}
if (studio) {
  gl.setSize(+studio, +studio, false);
  window.compare = {
    load,
    draw: (...args) => {
      draw(...args);
      return canvas.toDataURL('image/jpeg', 0.955).split(',')[1];
    },
  };
} else {
  [...$('species').children].forEach((el, i) => (el.onclick = () => load(i, young)));
  [...$('versions').children]
    .slice(0, 2)
    .forEach((el, i) => (el.onclick = () => select('versions', (version = i))));
  $('young').onclick = () => load(index, !young);
  [...$('moves').children].slice(0, 3).forEach(
    (el, i) =>
      (el.onclick = () => {
        select('moves', (mode = i));
        paused = false;
        $('pause').textContent = 'Pause';
        time = 0;
      }),
  );
  $('pause').onclick = () => {
    paused = !paused;
    $('pause').textContent = paused ? 'Play' : 'Pause';
  };
  select('versions', version);
  let x, y;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    x = e.clientX;
    y = e.clientY;
  };
  canvas.onpointermove = (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    angle -= (e.clientX - x) * 0.012;
    tilt = T.MathUtils.clamp(tilt + (e.clientY - y) * 0.008, -0.45, 1);
    x = e.clientX;
    y = e.clientY;
  };
  gl.setPixelRatio(Math.min(2, devicePixelRatio));
  new ResizeObserver(() => {
    gl.setSize(canvas.clientWidth, canvas.clientHeight, false);
    cam.aspect = canvas.clientWidth / canvas.clientHeight;
    cam.updateProjectionMatrix();
  }).observe(canvas);
  function loop(ms) {
    const dt = paused ? 0 : Math.min((ms - last) * 0.001, 0.05);
    last = ms;
    time += dt;
    draw(time, dt, mode, version, angle, tilt, Number($('zoom').value) / 100);
    requestAnimationFrame(loop);
  }
  load(0)
    .then(() => requestAnimationFrame(loop))
    .catch((e) => {
      $('hint').textContent = 'Could not load the models.';
      console.error(e);
    });
}
