// A high meadow above a sea of clouds.
import * as T from 'three';
import { paint, many, seed, rr, play, ease } from './core.js';
import { outdoors } from './land.js';

const { sin, cos, PI, pow, hypot } = Math, TAU = 2 * PI;
const V = (x, y, z) => new T.Vector3(x, y, z);
const standard = color => new T.MeshStandardMaterial({ color });
function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geo, mat);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  parent.add(o);
  return o;
}
function group(parent, x, y, z) {
  const o = new T.Group();
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}

// Parametric rings. The direction around the axis sets which side faces out.
function rings(cols, rows, point) {
  const pos = [], rgb = [], faces = [];
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      const [x, y, z, c] = point(TAU * i / cols, j / rows);
      pos.push(x, y, z);
      rgb.push(c.r, c.g, c.b);
      const k = j * (cols + 1) + i;
      if (i && j) faces.push(k - cols - 2, k - 1, k, k - cols - 2, k, k - cols - 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setIndex(faces);
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  g.computeVertexNormals();
  return g;
}
function cord(parent, path, radius, mat, closed = false) {
  const curve = new T.CatmullRomCurve3(path, closed);
  return mesh(parent, new T.TubeGeometry(curve, path.length * 2, radius, 6, closed), mat);
}
const H = (x, z) => .18 * cos(x * .62) + .13 * sin(z + x * .3) - .018 * z * z;
function summit(scene) {
  const rock = new T.Color('#71657a'), light = new T.Color('#b7a5a0');
  const grass = new T.Color('#59a82d'), lime = new T.Color('#c6df4b');
  const g = rings(160, 66, (a, t) => {
    const ridge = .042 * sin(21 * a + 11 * t) + .035 * cos(34 * a - 21 * t) + .06 * sin(5 * a) + .04 * sin(8 * a) + .024 * cos(17 * a);
    const edge = Math.max(0, t - .53);
    const r = (1 + ridge * t) * (Math.min(t / .55, 1) + 2.3 * edge * edge);
    const x = -1.4 + 7.05 * r * sin(a), z = 4.45 * r * cos(a);
    const y = H(x, z) - 74 * edge * edge;
    const vein = sin(15 * a + y * .25) + .4 * cos(a * 33 - y * .6);
    const c = rock.clone().lerp(light, .48 + .29 * vein);
    c.lerp(grass.clone().lerp(lime, .42 + .22 * sin(x + z) + .2 * sin(z * 2)), 1 - ease(.60, .65, t + .014 * vein));
    const shade = ease(0, 2.8, hypot(x + 3.7, z + .75));
    return [x, y, z, c.multiplyScalar(.48 + .52 * shade)];
  });
  mesh(scene, g, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true }));

  const stones = [], blades = [], petals = [], hearts = [];
  for (let i = 0; i < 370; i++) {
    const a = rr(0, TAU), r = rr(.87, 1.02), s = rr(.18, .76);
    const x = 7 * r * sin(a) - 1.4, z = 4.4 * r * cos(a);
    const depth = i < 86 ? 0 : rr(.6, 10), d = 1 + .03 * depth;
    stones.push({ x: (x + 1.4) * d - 1.4, y: H(x, z) - s * .7 - depth, z: z * d, s, sy: s * rr(.68, 1.46), a: rr(0, 6), rx: rr(-.5, .5), rz: rr(-.45, .45),
      c: ['#998a88', '#a79d98', '#746c75', depth < .4 ? '#869f29' : '#645d69'][i % 4] });
  }
  for (let i = 0; i < 550; i++) {
    const a = rr(0, TAU), r = rr(.29, .95), x = 6.8 * r * sin(a) - 1.4, z = 4.35 * r * cos(a);
    const y = H(x, z);
    for (let j = -1; j <= 1; j++) {
      blades.push({ x: x + j * .08, y: y + .09, z, s: .032, sy: rr(.11, .24), rz: -.49 * j,
        c: ['#79b125', '#bfd839', '#519036'][i % 3] });
    }
    if (i % 6 || r < .52) continue;
    const s = rr(.06, .13), c = ['#fffcec', '#ff558a', '#ffb60d', '#f0aeff'][(i / 6) % 4];
    for (let j = 0; j < 5; j++) {
      const b = j * TAU / 5;
      petals.push({ x: x + cos(b) * s, y: y + .32 + sin(b) * s * .74, z: z - sin(b) * s * .67, s: s * .82, c });
    }
    hearts.push({ x, y: y + .35, z: z + .04, s: s * .74, c: '#ff9323' });
  }
  const mat = standard('white'), ball = new T.SphereGeometry(1, 8, 6);
  scene.add(many(new T.DodecahedronGeometry(1, 1), new T.MeshStandardMaterial({ flatShading: true }), stones),
    many(ball, mat, blades, false), many(ball, mat, petals, false), many(ball, mat, hearts, false));
}

function oak(scene, geo) {
  const mat = paint();
  mesh(scene, geo.airTrunk, mat, -4, 0, -.5);
  const knot = group(scene, -4.22, 2.13, .17);
  knot.scale.x = .72;
  knot.rotation.z = -.25;
  mesh(knot, new T.TorusGeometry(.35, .085, 9, 28), standard('#995228'));
  mesh(knot, new T.CircleGeometry(.35, 28), standard('#64371f'));
  const crowns = [
    [-6.42, 5.9, -.9, 1.09], [-5.5, 6.6, .4, 1], [-4.9, 7.6, -1.3, 1.35],
    [-3.4, 8.15, -.6, 1.26], [-2.3, 6.9, -.4, 1.07], [-1.1, 6.75, .1, .72],
    [-3.7, 7.15, 1, .89], [-7.32, 5.45, -.5, .47], [.96, 4.58, .25, .29]
  ].map(([x, y, z, s]) => ({ x, y, z, s, a: rr(0, TAU) }));
  scene.add(many(geo.airCrown, mat, crowns));
  const nest = group(scene, -.55, 4.1, .3);
  mesh(nest, new T.CylinderGeometry(.97, .55, .58, 24), standard('#744021'), 0, .29);
  const straw = ['#c57b36', '#edab50', '#955025', '#ffce72'].map(standard);
  for (let j = 0; j < 16; j++) {
    const path = [], r = .65 + .026 * j;
    for (let i = 0; i < 25; i++) {
      const a = TAU * i / 25, d = r + rr(-.07, .07);
      path.push(V(d * cos(a), .06 + j * .044 + .095 * sin(a * 3 + j) + rr(-.03, .03), d * sin(a)));
    }
    cord(nest, path, .059, straw[j % 4], true);
  }
  // Sprays of leaves pick out the tips of the branches.
  const leaves = [];
  for (const [x, y, z] of [[-5.8, 4.84, -.23], [-2.07, 3.81, .06], [.95, 4.4, .41], [-3.65, 5.06, .1]]) {
    for (let i = 0; i < 7; i++) {
      const a = rr(-1.55, 1.55), l = rr(.18, .39);
      leaves.push({ x: x - sin(a) * l, y: y + cos(a) * l, z: z + rr(0, .3),
        rz: a, s: .095, sy: l, c: i % 2 ? '#91c42f' : '#579a25' });
    }
  }
  scene.add(many(new T.SphereGeometry(1, 8, 6), standard('white'), leaves));
  return nest;
}

function hotAir(scene) {
  const balloon = group(scene, 5.95, 7, -3);
  const fabric = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 });
  const colors = ['#e5324a', '#ff6633', '#ffbf17', '#fff4bf', '#0fb9b3', '#138ad0', '#fff4bf', '#ffb714'].map(c => new T.Color(c));
  const skin = rings(192, 100, (a, t) => {
    const u = a * 16 / TAU, rib = Math.abs(sin(PI * u));
    const r = (.42 * (1 - t) + 1.94 * pow(sin(t * PI), .75) * (.66 + .65 * t)) * (.958 + .042 * rib);
    const c = colors[Math.floor(u + .0001) % colors.length].clone();
    if (t < .07 || Math.abs(t - .29) < .026 || t > .92) c.set('#ffce46');
    return [-r * sin(a), 4.78 * (t - .46) - .22 * rib * Math.exp(-((t - .29) ** 2) * 90), r * cos(a), c.multiplyScalar(.78 + .22 * rib)];
  });
  mesh(balloon, skin, fabric);
  const wicker = standard('#b7642b'), rim = standard('#ffc25b');
  mesh(balloon, new T.CylinderGeometry(.5, .39, .63, 18), wicker, 0, -3.43);
  for (const y of [-3.12, -3.62]) {
    mesh(balloon, new T.TorusGeometry(y === -3.12 ? .5 : .43, .063, 8, 24), rim, 0, y).rotation.x = PI / 2;
  }
  for (const x of [-.3, .3]) for (const z of [-.3, .3]) {
    cord(balloon, [V(x, -3.14, z), V(x * 1.25, -2.49, z * 1.25), V(x * 1.65, -1.85, z * 1.65)], .026, wicker);
  }
  return { balloon, fabric };
}

function diamond(scene) {
  const kite = group(scene, 1.35, 7.7, 1);
  const corners = [V(0, 1.12, 0), V(-.89, 0, 0), V(0, -1.54, 0), V(.89, 0, 0)];
  const silk = ['#ff3350', '#ffb500', '#08a7dd', '#fff6c8'].map(c => new T.MeshStandardMaterial({ color: c, side: T.DoubleSide }));
  corners.forEach((p, i) => {
    const face = new T.BufferGeometry().setFromPoints([p, corners[(i + 1) % 4], V(0, 0, .25)]);
    face.computeVertexNormals();
    mesh(kite, face, silk[i]);
  });
  const tail = [corners[2], V(.44, -1.84, 0), V(1.12, -2.04, 0), V(1.76, -2.42, 0), V(1.66, -2.95, 0), V(1.48, -3.46, 0)];
  cord(kite, tail, .028, standard('#ff6844'));
  tail.slice(1).forEach((p, i) => {
    for (const side of [-1, 1]) {
      const tie = mesh(kite, new T.ConeGeometry(.12, .23, 5), silk[i % 3], p.x + .12 * side, p.y);
      tie.rotation.z = side * PI / 2 + .23 * sin(i);
    }
  });
  return kite;
}

function horizon(scene, geo) {
  const cloudMat = paint(), banks = [], wisps = [];
  for (let i = 0; i < 96; i++) {
    const a = i * 2.4, d = rr(18, 65), s = rr(2, 5);
    if (cos(a) > .26) continue;
    banks.push({ x: sin(a) * d, z: cos(a) * d, y: rr(-9, -5.7), s, sy: s * rr(.55, 1), a });
  }
  for (let i = 0; i < 28; i++) {
    wisps.push({ x: (i % 2 ? 1 : -1) * rr(22, 66), y: rr(7, 22), z: rr(-65, -26), s: rr(1.2, 4), a: rr(-.38, .38) });
  }
  scene.add(many(geo.airMist, cloudMat, banks, false), many(geo.airCloud1, cloudMat, wisps, false));
  const near = [[-13, 1.6, -3, 2.3], [13, 2.3, -7, 2.3], [8.3, -1.7, 1, 1.86], [-10.6, -2, 3, 1.96], [-5, -8, 6, 2.6], [6, -6.3, 6, 2.3], [1, -12, 7, 3.2]];
  scene.add(many(geo.airCloud0, cloudMat, near.map(([x, y, z, s]) => ({ x, y, z, s })), false));
  const puff = mesh(scene, geo.airCloud1, cloudMat, 5.2, 1.2, -3);
  puff.scale.setScalar(1.28);
  puff.castShadow = false;
  const peaks = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true });
  for (let i = 0; i < 22; i++) {
    const h = rr(12, 18), s = rr(7, 13), a = i * TAU / 22, d = rr(27, 54);
    if (cos(a) > .26) continue;
    const rock = new T.Color(i % 2 ? '#6185a6' : '#6d86b3'), snow = new T.Color('#f3fcff');
    const peak = rings(40, 20, (b, t) => {
      const r = s * t * (1 + .11 * sin(5 * b + i) + .06 * cos(11 * b));
      const c = t < .24 + .08 * sin(5 * b) + .03 * cos(11 * b) ? snow : rock;
      return [r * sin(b) + t * 2, -t * h, r * cos(b), c];
    });
    mesh(scene, peak, peaks, d * sin(a), h - (Math.abs(sin(a)) < .35 ? 17.5 : 13.8), d * cos(a)).castShadow = false;
  }
  const rainbow = group(scene, -2, 1, -21);
  const palette = ['#a472ff', '#4b88ff', '#42dbed', '#76ef88', '#ffeb56', '#ff963b', '#ff525e'];
  palette.forEach((color, i) => {
    const mat = new T.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false });
    mesh(rainbow, new T.RingGeometry(12 + i * .43, 12.44 + i * .43, 96, 1, 0, PI), mat).castShadow = false;
  });
  const moon = mesh(scene, new T.SphereGeometry(4.2, 36, 24), new T.MeshBasicMaterial({ color: '#fff4c1', fog: false }), -.65, 20.8, -70);
  moon.castShadow = false;
  // The halo blends into the dusk sky and stays behind the mountain.
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const pen = canvas.getContext('2d'), glow = pen.createRadialGradient(128, 128, 0, 128, 128, 128);
  glow.addColorStop(0, '#fffdeabe');
  glow.addColorStop(.29, '#fff9d577');
  glow.addColorStop(.54, '#dbe7ff27');
  glow.addColorStop(1, '#bbcfff00');
  pen.fillStyle = glow;
  pen.fillRect(0, 0, 256, 256);
  const halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(canvas), depthWrite: false, fog: false }));
  halo.scale.set(29, 29, 1);
  moon.add(halo);
  const dust = new T.MeshBasicMaterial({ color: '#f6e6ac', fog: false });
  for (const [x, y, r] of [[-2, .3, .7], [-1.6, -1, .4], [1.2, -2.55, .55], [2.1, -1.8, .23]]) {
    const patch = mesh(moon, new T.SphereGeometry(r, 16, 10), dust, x, y, Math.sqrt(4.2 ** 2 - x * x - y * y) - .14);
    patch.castShadow = false;
  }
  const stars = [];
  for (let i = 0; i < 550; i++) stars.push({ x: rr(-80, 80), y: rr(2, 54), z: -84, s: rr(.055, .22) });
  const lights = many(new T.OctahedronGeometry(1), new T.MeshBasicMaterial({ fog: false, transparent: true }), stars, false);
  scene.add(lights);
  return { puff, rainbow, moon, lights, cloudMat };
}

export async function build(ctx) {
  seed(37);
  const w = outdoors(ctx, {
    sky: ['#0768de', '#399fe9', '#98dcff'], dusk: ['#070931', '#131f5c', '#53559a'],
    sun: V(-.6, .85, .62), sunCol: '#fff0d1', hemi: ['#ebf7ff', '#a5bc95'],
    fog: ['#cfefff', '#4d5797', 31, 92], size: 18
  });
  const { scene, things } = w;
  const { puff, rainbow, moon, lights, cloudMat } = horizon(scene, ctx.geo);
  summit(scene);
  const nest = oak(scene, ctx.geo), kite = diamond(scene);
  const { balloon, fabric } = hotAir(scene);
  const taps = {};
  let time = 0;
  function tap(id, at, r, col, sound, obj) {
    return { id, at, r, obj, act() {
      taps[id] = time;
      play(sound);
      const p = obj ? obj.position.clone().add(at) : at.clone();
      p.z += r;
      ctx.bits.burst(id === 'airCloud' ? 'puff' : 'star', 18, p, { col, size: .26, v: 2.5, s: 1, g: -1.5, life: 1.7 });
    } };
  }
  things.push(tap('airTree', V(-4, 4.5, 0), 3.3, ['#a2ed49', '#ffe168'], 'swish3'));
  things.push(tap('airNest', V(0, .4, 0), 1.05, ['#ffe290', '#fffdea'], 'pop2', nest));
  things.push(tap('airFlowers', V(-1, .4, 2), 2.5, ['#ff799f', '#fffac7'], 'star1'));
  things.push(tap('airKite', V(0, 0, 0), 1.35, ['#ff7453', '#ffec39'], 'swish3', kite));
  things.push(tap('airBalloon', V(0, 0, 0), 2.5, ['#ffae3c', '#fff394'], 'pop2', balloon));
  things.push(tap('airCloud', V(0, .5, 0), 1.8, ['#ffffff'], 'pop2', puff));
  const bow = tap('airRainbow', V(-2, 14.5, -21), 3, ['#ff5e88', '#ffe36c', '#79ffd6'], 'star1');
  const lunar = tap('airMoon', moon.position, 4.3, ['#fffbe2', '#ffd764'], 'star1');
  // Only one of the two sky targets is visible at a time.
  const skyIndex = things.push(bow) - 1;
  const lift = id => sin(PI * Math.min(1, (time - (taps[id] ?? -10)) / 2));
  w.tick = (dt, t) => {
    time = t;
    const n = w.n;
    balloon.position.y = 7 + .32 * sin(.76 * t) + lift('airBalloon');
    balloon.rotation.z = .065 * sin(.62 * t);
    fabric.emissive.setRGB(.36 * n, .09 * n, .016 * n);
    kite.rotation.z = -.18 + .13 * sin(1.7 * t) + .56 * lift('airKite');
    kite.position.y = 7.7 + .36 * sin(1.4 * t) + lift('airKite');
    nest.rotation.z = .09 * sin(t * 12) * lift('airNest');
    puff.position.x = 5.2 + .5 * sin(.3 * t);
    puff.scale.setScalar(1.28 + .45 * lift('airCloud'));
    cloudMat.emissive.setRGB(.22, .29, .39).multiplyScalar(1 - n);
    for (const band of rainbow.children) band.material.opacity = (.69 + .3 * lift('airRainbow')) * (1 - n);
    things[skyIndex] = n > .5 ? lunar : bow;
    moon.scale.setScalar(n * (1 + .13 * lift('airMoon')));
    moon.visible = n > .01;
    lights.visible = n > .01;
    rainbow.visible = n < .99;
    lights.material.opacity = n * (.84 + .15 * sin(3 * t));
  };
  return Object.assign(w, {
    animals: {}, H, morning: 'star1',
    view: { at: V(0, 3.5, 0), dist: 24.6, tall: 38, pitch: .12, x: [-7, 7], z: [-4, 3] }
  });
}
