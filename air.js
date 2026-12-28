// A high meadow above a sea of clouds. Its families, tree, kite, rainbow and moon also live on the mountain of the island: see island/top.js.
import * as T from 'three';
import { paint, many, seed, rr, play, ease, Beast, turn, wait, pulse } from './core.js';
import { outdoors, fetcher } from './land.js';

const { sin, cos, PI, pow, hypot } = Math, TAU = 2 * PI;
const V = (x, y, z) => new T.Vector3(x, y, z);
export const standard = color => new T.MeshStandardMaterial({ color });
export function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geo, mat);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  parent.add(o);
  return o;
}
export function group(parent, x, y, z) {
  const o = new T.Group();
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}

// Parametric rings. The direction around the axis sets which side faces out.
export function rings(cols, rows, point) {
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
export function cord(parent, path, radius, mat, closed = false) {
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

export function oak(scene, geo) {
  const mat = paint();
  mesh(scene, geo.airTrunk, mat, -4, 0, -.5);
  const knot = group(scene, -4.22, 2.35, .26);
  knot.scale.set(1.08, 1.29, 1);
  knot.rotation.z = -.25;
  mesh(knot, new T.TorusGeometry(.35, .085, 9, 28), standard('#995228'));
  mesh(knot, new T.CircleGeometry(.35, 28), standard('#40221a'));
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

// The cloth of a hot air balloon, 4.8 high, open at the bottom.
export function envelope(cols = 192, rows = 100) {
  const colors = ['#e5324a', '#ff6633', '#ffbf17', '#fff4bf', '#0fb9b3', '#138ad0', '#fff4bf', '#ffb714'].map(c => new T.Color(c));
  return rings(cols, rows, (a, t) => {
    const u = a * 16 / TAU, rib = Math.abs(sin(PI * u));
    const r = (.42 * (1 - t) + 1.94 * pow(sin(t * PI), .75) * (.66 + .65 * t)) * (.958 + .042 * rib);
    const c = colors[Math.floor(u + .0001) % colors.length].clone();
    if (t < .07 || Math.abs(t - .29) < .026 || t > .92) c.set('#ffce46');
    return [-r * sin(a), 4.78 * (t - .46) - .22 * rib * Math.exp(-((t - .29) ** 2) * 90), r * cos(a), c.multiplyScalar(.78 + .22 * rib)];
  });
}

function hotAir(scene) {
  const balloon = group(scene, 5.95, 7, -3);
  const fabric = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 });
  mesh(balloon, envelope(), fabric);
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

export function diamond(scene) {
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

export function arc(scene, x, y, z) {
  const rainbow = group(scene, x, y, z);
  const palette = ['#a472ff', '#4b88ff', '#42dbed', '#76ef88', '#ffeb56', '#ff963b', '#ff525e'];
  palette.forEach((color, i) => {
    const mat = new T.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false });
    const band = new T.RingGeometry(12 + i * .43, 12.44 + i * .43, 96, 1, 0, PI);
    const pos = band.attributes.position, rgba = [];
    for (let j = 0; j < pos.count; j++) rgba.push(1, 1, 1, ease(1, 8, pos.getY(j)));
    band.setAttribute('color', new T.Float32BufferAttribute(rgba, 4));
    mat.vertexColors = true;
    mesh(rainbow, band, mat).castShadow = false;
  });
  return rainbow;
}

export function fullMoon(scene, x, y, z) {
  const moon = mesh(scene, new T.SphereGeometry(4.2, 36, 24), new T.MeshBasicMaterial({ color: '#fff4c1', fog: false }), x, y, z);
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
  return moon;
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

  const near = [[-13, 1.6, -3, 2.3], [13, 2.3, -7, 2.3], [8.3, -1.7, 1, 1.86], [-10.6, -2, 3, 1.96], [-5, -8, 6, 2.6], [6, -6.3, 6, 2.3], [1, -12, 7, 3.2]];
  for (const [geometry, list] of [[geo.airMist, banks], [geo.airCloud1, wisps],
    [geo.airCloud0, near.map(([x, y, z, s]) => ({ x, y, z, s }))]]) {
    const clouds = many(geometry, cloudMat, list, false);
    clouds.receiveShadow = false;
    scene.add(clouds);
  }
  const puff = mesh(scene, geo.airCloud1, cloudMat, 5.2, 1.2, -3);
  puff.scale.setScalar(1.28);
  puff.castShadow = puff.receiveShadow = false;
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
  const rainbow = arc(scene, -2, 1, -21), moon = fullMoon(scene, -.65, 20.8, -70);
  const stars = [];
  for (let i = 0; i < 550; i++) stars.push({ x: rr(-80, 80), y: rr(2, 54), z: -84, s: rr(.055, .22) });
  const lights = many(new T.OctahedronGeometry(1), new T.MeshBasicMaterial({ fog: false, transparent: true }), stars, false);
  scene.add(lights);
  return { puff, rainbow, moon, lights, cloudMat };
}

// Where each family lives: size, the way it flies about, the spot where it is met, its young, how big its food is.
// visit: where the parent goes to see its young. call: where the young comes to, seen from the spot. k: how far the special moves reach
const roost = V(-5.91, 3.93, -.35);
const HOME = {
  eagle: { size: 1.08, path: t => V(3.1 + .52 * sin(.73 * t), 3.44 + .38 * cos(.95 * t), 3.6 + .68 * sin(t)), spot: V(1.7, 4.45, 5),
    young: .76, home: V(-.55, 5.01, .32), portion: 1.27, visit: V(2.03, 5.33, 1.19) },
  owl: { size: 1.12, path: () => V(-3.22, 2.13, .96), spot: V(-3.22, 2.13, .96), young: .58, home: V(-4.91, 1.65, .98), portion: .92 },
  bat: { size: .86, path: (t, n) => roost.clone().lerp(V(-3.75 + 2.5 * sin(t * 1.08), 3.98 + .57 * sin(2.16 * t), 3.6 + cos(1.08 * t)), n),
    spot: V(-1.49, 3.69, 5.65), young: .43, home: V(-4.96, 3.68, -.27), portion: .86, call: V(-1.67, -.15, .44) },
  butterfly: { size: .84, path: t => V(-.31 + .74 * sin(1.33 * t), 1.88 + .43 * cos(1.91 * t), 2.2 + .55 * sin(t)), spot: V(-.6, 2.03, 4),
    young: .65, home: V(-1.62, .706, 2.72), portion: .84, visit: V(-.21, 1.45, 2.99) },
  bee: { size: .88, path: t => V(3.3 + .56 * sin(1.72 * t), 1.31 + .26 * cos(2.3 * t), 1.72 + .61 * sin(1.3 * t)), spot: V(2.8, 1.97, 4.6),
    young: .52, home: V(2.43, .59, 2.1), portion: .87, visit: V(3.55, 1.32, 2.56) },
  humming: { size: .74, path: t => V(1.25 + .46 * sin(.9 * t), 2.75 + .22 * sin(1.7 * t), 2.9 + .3 * sin(1.3 * t)), spot: V(1.0, 2.9, 4.7),
    young: .56, home: V(.95, 1.53, 3.5), portion: .80, visit: V(1.72, 1.75, 3.75) },
  ladybug: { size: .66, path: t => V(-4.5 + .55 * sin(1.1 * t), 1.75 + .28 * cos(1.6 * t), 2.7 + .4 * sin(.8 * t)), spot: V(-3.2, 1.95, 4.5),
    young: .56, home: V(-3.85, .67, 3.3), portion: .72, visit: V(-3.1, 1.25, 3.75), rest: V(-2.75, .86, 3.55) },
  yaw: (id, t, n) => id === 'eagle' ? -.71 + .47 * cos(.53 * t) : id === 'bat' ? n * .86 * cos(1.08 * t) : id === 'owl' ? .25 : -.28 + .3 * sin(t * 1.3)
};
const YOUNG = { eagle: 'eaglet', owl: 'owl', bat: 'bat', butterfly: 'caterpillar', bee: 'larva', humming: 'humkid', ladybug: 'bugkid' };
const MEAL = { eagle: 'f_airFish', owl: 'f_beetle', bat: 'f_moth', butterfly: 'f_blossom', bee: 'f_blossom', humming: 'f_trumpet', ladybug: 'f_aphid' };

// A big leaf for the caterpillar, and a piece of honeycomb for the larva. y: the ground under it, s: size
export function leafSeat(scene, x, y, z, s = 1) {
  const g = group(scene, x, y, z);
  g.scale.setScalar(s);
  const leaf = mesh(g, new T.SphereGeometry(1, 18, 10), standard('#64ad2b'), 0, .49);
  leaf.scale.set(.43, .078, .77);
  mesh(g, new T.CylinderGeometry(.1, .16, .64, 8), standard('#498839'), 0, .17);
}
// A little bush with red flowers. In its fork sits the nest of the hummingbird, one step above the ground
export function twig(scene, geo, x, y, z, s = 1) {
  const g = group(scene, x, y, z), mat = paint(), bark = standard('#7b5636'), leafy = standard('#5fa336'), up = [];
  g.scale.setScalar(s);
  cord(g, [V(-.16, -.1, -.10), V(-.05, .45, -.06), V(-.30, .92, -.08), V(-.62, 1.30, -.12)], .055, bark);
  cord(g, [V(-.05, .42, -.06), V(.22, .78, .0), V(.52, 1.10, .04), V(.74, 1.52, 0)], .045, bark);
  const nest = mesh(g, geo.airHumNest, mat, 0, 1.0, 0);
  nest.scale.setScalar(.66);
  for (const [px, py, pz, n] of [[-.55, 1.22, -.1, 5], [.68, 1.36, 0, 5], [-.30, .74, -.05, 4], [.36, .74, .02, 4], [-.10, .28, -.05, 4]]) {
    for (let i = 0; i < n; i++) up.push({ x: px + .13 * sin(i * 2.4), y: py + .05 * i - .08, z: pz + .13 * cos(i * 2.4), s: .15, sy: .035, a: i * 2.4, rx: .5 });
  }
  g.add(many(new T.SphereGeometry(1, 10, 6), leafy, up.map(q => ({ ...q, sz: .24 }))));
  for (const [px, py, pz, a, k] of [[-.66, 1.32, .02, .5, .62], [.78, 1.55, .04, -.4, .66], [-.40, .88, .10, .9, .5], [.52, .90, .14, -.8, .52]]) {
    const f = mesh(g, geo.f_trumpet, mat, px, py, pz);
    f.scale.setScalar(k); f.rotation.set(.55, 0, a);
  }
  return g;
}
export function honeycomb(scene, x, y, z, s = 1) {
  const g = group(scene, x, y, z);
  g.scale.setScalar(s);
  mesh(g, new T.CylinderGeometry(.6, .68, .55, 12), standard('#b77528'), 0, .02);
  for (let i = 0; i < 7; i++) {
    const a = i * PI / 3, d = i ? .446 : 0;
    mesh(g, new T.CylinderGeometry(.26, .24, .25, 6), standard('#ffbb32'), d * cos(a), .36, d * sin(a));
    mesh(g, new T.CylinderGeometry(.191, .191, .015, 6), standard('#c57915'), d * cos(a), .49, d * sin(a));
  }
}

// Keep the roosts in the tree and bring selected animals out to clear air.
export async function families(ctx, w, live = HOME) {
  const { scene } = w, food = fetcher(ctx, w), crew = [], animals = {};
  async function place(id, size, path, baby = false) {
    const b = await Beast.make(id, { size, head: baby ? 1.11 : 1, baby });
    scene.add(b.root);
    Object.assign(b, path(0, w.n), { path, home: 0, still: true, flow: 0 });
    crew.push(b);
    return b;
  }
  async function family(id, radius) {
    const { size, path, spot, young, home, portion, visit, call, rest, k = 1 } = live[id];
    const b = await place(id, size, path);
    const kid = await place(YOUNG[id], young, () => home, true);
    b.spot = spot.clone();
    const a = animals[id] = { id, beast: b, kids: [kid], size, sea: true, look: [0, radius], food: food(MEAL[id], portion), reach: k };
    // Visit the young where they live. Only the bat pup comes to its parent.
    a.side = -1;
    if (visit) a.visit = visit;
    if (rest) a.rest = rest;
    b.destination = () => a.with && a.visit ? a.visit : b.spot;
    a.kidCome = async q => {
      if (call) q.goal = spot.clone().add(call);
      q.face = .79;
      await wait(1650);
    };
    return a;
  }
  const eagle = await family('eagle', 2.06);
  const owl = await family('owl', 1.12);
  owl.look[0] = .11;
  const bat = await family('bat', 1.49);
  const butterfly = await family('butterfly', 1.38);
  const bee = await family('bee', 1.12);

  const humming = await family('humming', 1.30);
  const ladybug = await family('ladybug', 1.20);

  eagle.wide = 1.28;
  eagle.special = b => b.do('glide', 5.4, (q, s, bones) => {
    const glide = pulse(s, 5.4), bank = sin(s * 1.75) * glide;
    for (const side of ['L', 'R']) {
      bones['f1' + side].rotation.z *= 1 - glide;
      bones['f2' + side].rotation.z *= 1 - glide;
    }
    q.roll = .42 * bank;
    q.spin = .65 * bank;
    q.lift = .56 * eagle.reach * sin(s * 2.34) * glide;
  });
  owl.special = b => b.do('turn', 5.2, (q, s, bones) => {
    bones.head.rotation.y = 2.98 * (ease(.1, 1.4, s) - ease(2.2, 3.5, s)) - .88 * sin(PI * ease(3.5, 5.2, s));
  });
  const echoes = [0, 1, 2].map(() => {
    const ring = mesh(scene, new T.TorusGeometry(1, .035, 6, 48),
      new T.MeshBasicMaterial({ color: '#7cffff', transparent: true, depthWrite: false }));
    ring.visible = ring.castShadow = false;
    return ring;
  });
  bat.special = async b => {
    await b.do('echo', 5, (q, s) => {
      echoes.forEach((ring, i) => {
        const u = Math.max(0, sin((s - .15 * i) * PI / 2.25));
        const d = (.68 + 1.56 * u) * bat.reach;
        ring.visible = u > 0;
        ring.position.copy(q.pos).add(V(sin(q.yaw) * d, .06 * bat.reach, cos(q.yaw) * d));
        ring.rotation.y = q.yaw;
        ring.scale.setScalar((.15 + .53 * u) * bat.reach);
        ring.material.opacity = .9 * pulse(s, 5);
      });
    });
    for (const ring of echoes) ring.visible = false;
  };
  butterfly.special = b => b.do('fold', 5.4, (q, s, bones) => {
    const a = 1.29 * (1 - cos(PI * s / 1.35)) / 2;
    bones.f1L.rotation.z = a;
    bones.f1R.rotation.z = -a;
    q.pitch = .82 * pulse(s, 5.4);
    q.spin = .85 * sin(1.2 * s);
  });
  bee.wide = 1.65;
  bee.special = async b => {
    const center = b.spot.clone();
    await b.do('dance', 5.6, (q, s) => {
      const a = s * TAU / 2.8, v = pulse(s, 5.6) * bee.reach;
      b.spot.set(center.x + 1.19 * sin(a) * v, center.y + .53 * sin(2 * a) * v, center.z);
      q.roll = .36 * sin(24 * s) * pulse(s, 5.6);
    });
    b.spot.copy(center);
  };

  // up, down and backwards, and it looks at you all the time
  humming.wide = 1.5;
  humming.special = async b => {
    const o = b.spot.clone(), f = b.yaw, go = humming.reach, steps = [[0, .95, 0], [0, -.70, 0], [0, 0, .75], [0, .1, -1.05], [0, 0, 0]];
    play('humming', { vol: .5 });
    for (const [, up, on] of steps) {
      b.spot.set(o.x + sin(f) * on * go, o.y + up * go, o.z + cos(f) * on * go);
      play('swish2', { vol: .25, rate: 1.5 });
      await wait(980);
    }
    b.spot.copy(o);
  };
  // it lands on a leaf and shuts its shell. Then the shell opens, and off it goes
  ladybug.wide = 1.35;
  ladybug.special = async b => {
    const o = b.spot.clone(), pose = b.b.body.userData, c = ladybug.reach, shell = (to, d) => { const from = pose.shut || 0; return b.do('shell', d, (q, s) => { pose.shut = from + (to - from) * ease(0, d * .9, s); }); };
    b.spot.copy(ladybug.rest);
    await wait(1900);
    await shell(1, .7);
    play('tick', { vol: .5 });
    await wait(1100);
    play('swish1', { vol: .5 });
    await shell(0, 1.1);
    pose.shut = 0;
    await b.do('loop', 3.2, (q, s) => {
      const a = s / 3.2 * TAU, v = pulse(s, 3.2) * c;
      b.spot.set(o.x + 1.0 * sin(a) * v, o.y + .75 * (1 - cos(a)) * .5 * v, o.z);
      q.roll = -.30 * sin(a);
    });
    b.spot.copy(o);
  };

  w.animals = animals;
  return (dt, t) => {
    for (const b of crew) {
      if (!b.held) b.goal = null;
      const target = b.held && b.destination ? b.destination() : b.goal || b.path(t, w.n);
      let k = 1 - Math.exp(-dt * (b.held ? 4.5 : 2.35));
      const far = hypot(target.x - b.x, target.y - b.y, target.z - b.z), fast = live.fast || Infinity;
      if (far * k > fast * dt) k = fast * dt / far;
      b.x += (target.x - b.x) * k;
      b.y += (target.y - b.y) * k;
      b.z += (target.z - b.z) * k;
      if (!b.held) {
        const yaw = b.o.baby ? .35 : live.yaw(b.id, t, w.n, b);
        b.yaw += turn(b.yaw, yaw) * k;
      }
      if (b.id === 'bat') {
        const pose = b.b.body.userData;
        const hang = b.held ? 0 : b.o.baby ? 1 : 1 - w.n;
        pose.hang ??= hang;
        pose.hang += (hang - pose.hang) * k;
      }
      b.flow = b.held ? .25 : 1;
    }
  };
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
  w.hide.push({ o: kite, only: 'eagle' });
  const fly = await families(ctx, w);
  // Landing places for the owls and the two larvae.
  cord(scene, [V(-5.12, 1.13, .98), V(-4.18, 1.13, 1), V(-2.72, 1.35, .84)], .16, standard('#95542d'));
  leafSeat(scene, -1.62, 0, 2.72);
  leafSeat(scene, -3.85, 0, 3.3);
  leafSeat(scene, -2.75, .02, 3.55, 1.08);
  twig(scene, ctx.geo, .95, .02, 3.5);
  honeycomb(scene, 2.43, 0, 2.1);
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
    fly(dt, t);
    time = t;
    const n = w.n;
    balloon.position.x = ctx.cam.aspect < 1 ? 4.73 : 5.95;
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
    H, morning: 'star1', amb: 'amb_air', ambNight: 'amb_air',
    view: { at: V(0, 3.5, 0), dist: 24.6, tall: 38, pitch: .12, x: [-7, 7], z: [-4, 3] }
  });
}
