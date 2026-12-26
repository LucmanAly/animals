import * as T from 'three';
import { ease, clamp, eyeParts, paint } from './core.js';
const { sin, cos, PI, max, abs, hypot } = Math;
const V = (...p) => new T.Vector3(...p);

// Tapered, swept sections. Batch all the locks on a pivot into a single mesh.
function brush(parent, material) {
  const pos = [],
    colors = [],
    index = [];
  function stroke(a, b, c, width, depth, root, tip, axis = [0, 0, 1], fine = false) {
    const curve = new T.QuadraticBezierCurve3(V(...a), V(...b), V(...c));
    const sides = fine ? 5 : 8,
      rows = fine ? 6 : 8;
    const light = new T.Color(tip),
      dark = new T.Color(root);
    for (let j = 0; j <= rows; j++) {
      const t = j / rows,
        center = curve.getPoint(t),
        tangent = curve.getTangent(t);
      const across = tangent
        .clone()
        .cross(V(...axis))
        .normalize();
      const up = across.clone().cross(tangent);
      const span = fine ? 1 - 0.95 * t : (0.54 + 0.58 * sin(PI * t)) * (1 - 0.985 * t * t);
      const start = pos.length / 3;
      for (let k = 0; k < sides; k++) {
        const angle = (k * 2 * PI) / sides,
          flute = 1 + 0.065 * cos(5 * angle);
        const p = center
          .clone()
          .addScaledVector(across, width * span * cos(angle) * flute)
          .addScaledVector(up, depth * span * sin(angle) * flute);
        pos.push(p.x, p.y, p.z);
        const shade = dark
          .clone()
          .lerp(light, t)
          .multiplyScalar(0.85 + 0.13 * sin(angle) + 0.08 * cos(5 * angle));
        colors.push(shade.r, shade.g, shade.b);
        const u = start + k,
          v = start + ((k + 1) % sides);
        if (j) index.push(u - sides, u, v, v, v - sides, u - sides);
        if (j === rows && k > 0 && k < sides - 1) index.push(start, v, u);
      }
    }
  }
  function finish() {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, material);
    parent.add(mesh);
    return mesh;
  }
  return { stroke, finish };
}

// Physical masks follow the skin and its existing UV seams. The exported
// positions are signed normalized shorts, so apply width as a ratio.
const profiles = {
  // Adult and baby head factors, eye radius factor, outward angle, iris gradient.
  monkey: [1.13, 1.045, 1.19, 0.145, ['#61311c', '#b86e36', '#311408']],
  tiger: [1.125, 1.04, 1.19, 0.185, ['#8f4412', '#ef9934', '#492009']],
  parrot: [1.15, 1.065, 1.34, 0.69, ['#315066', '#68b8bd', '#182331']],
  snake: [1.145, 1.045, 1.2, 0.57, ['#a4571c', '#ffb537', '#512307']],
  sloth: [1.115, 1.055, 1.28, 0.19, ['#502519', '#a96739', '#231318']],
};

function shape(b) {
  const mesh = b.mesh,
    geo = mesh.geometry,
    p = geo.attributes.position;
  const v = V(),
    color = new T.Color(),
    tint = new Uint8Array(p.count * 3);
  // The tongue and the open wings may already have updated the world
  // matrices. Sample at unit scale and remove the baby's head multiplier.
  const scale = b.root.scale.clone(),
    head = b.b.head.scale.clone();
  b.root.scale.setScalar(1);
  b.b.head.scale.setScalar(1);
  b.root.updateMatrixWorld(true);
  const spot = (x, y, z, rx, ry, rz) =>
    1 - ease(0.2, 1, hypot((abs(v.x) - x) / rx, (v.y - y) / ry, (v.z - z) / rz));
  for (let i = 0; i < p.count; i++) {
    mesh.applyBoneTransform(i, v.fromBufferAttribute(p, i));
    const { x, y, z } = v;
    let width = 1;
    switch (b.id) {
      case 'monkey': {
        const blush = spot(0.105, 1.278, 0.674, 0.084, 0.064, 0.075);
        const nose = spot(0, 1.294, 0.739, 0.046, 0.036, 0.034);
        width +=
          0.12 * blush + 0.068 * spot(0.12, 1.3, 0.5, 0.19, 0.16, 0.19) + 0.07 * (1 - ease(0.045, 0.16, y));
        color.setRGB(1.13 - 0.46 * nose, 0.94 - 0.29 * blush - 0.42 * nose, 0.84 - 0.17 * blush - 0.29 * nose);
        break;
      }
      case 'tiger': {
        const muzzle = spot(0.071, 1.325, 1.26, 0.106, 0.095, 0.106);
        const nose = spot(0, 1.395, 1.337, 0.068, 0.039, 0.042);
        width +=
          0.16 * muzzle +
          0.17 * spot(0.177, 1.408, 1.062, 0.13, 0.12, 0.163) +
          0.21 * (1 - ease(0.055, 0.2, y));
        const pale = max(muzzle, spot(0.16, 1.386, 1.026, 0.1, 0.109, 0.2));
        color.setRGB(1.04, 0.85 + 0.18 * pale, 0.68 + 0.3 * pale).multiplyScalar(1 - 0.71 * nose);
        break;
      }
      case 'parrot': {
        const cheek = spot(0.142, 1.31, 0.19, 0.112, 0.095, 0.124);
        const bill = spot(0, 1.344, 0.39, 0.12, 0.18, 0.132);
        width += 0.16 * spot(0.16, 0.77, 0.07, 0.16, 0.35, 0.24) + 0.105 * bill;
        color.setRGB(1.04, 0.91 - 0.18 * cheek, 0.92 - 0.2 * cheek - 0.22 * bill);
        break;
      }
      case 'snake': {
        const belly = 1 - ease(0.068, 0.145, y),
          gold = 1 - ease(0.033, 0.092, abs(x));
        width += 0.14 * spot(0.097, 0.148, 1.274, 0.128, 0.09, 0.19) + 0.035 * ease(-2, -0.68, z);
        color.setRGB(0.37 + 0.63 * belly + 0.25 * gold, 0.94 + 0.1 * belly, 1.78 - 0.74 * belly);
        break;
      }
      case 'sloth': {
        const cheek = spot(0.092, 0.921, 0.808, 0.078, 0.063, 0.074);
        const mask = spot(0.091, 0.971, 0.794, 0.096, 0.054, 0.08);
        width += 0.125 * cheek + 0.084 * spot(0.16, 0.91, 0.61, 0.115, 0.175, 0.17);
        color.setRGB(1.045, 0.84 - 0.21 * cheek, 0.735 - 0.084 * cheek).multiplyScalar(1 - 0.28 * mask);
        break;
      }
    }
    p.setX(i, p.getX(i) * width);
    tint[i * 3] = color.r * 127;
    tint[i * 3 + 1] = color.g * 127;
    tint[i * 3 + 2] = color.b * 127;
  }
  b.root.scale.copy(scale);
  b.b.head.scale.copy(head);
  b.root.updateMatrixWorld(true);
  p.needsUpdate = true;
  geo.setAttribute('jungleColor', new T.BufferAttribute(tint, 3, true));
  const base = b.mat.onBeforeCompile;
  b.mat.onBeforeCompile = (shader) => {
    base(shader);
    shader.vertexShader =
      'attribute vec3 jungleColor; varying vec3 tones;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntones=2.*jungleColor;');
    shader.fragmentShader =
      'varying vec3 tones;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        '#include <map_fragment>\ndiffuseColor.rgb*=tones;',
      );
  };
  b.mat.customProgramCacheKey = () => 'jungle-coat';
}

function eyes(b) {
  const [, , size, angle, colors] = profiles[b.id];
  const scale = b.id === 'snake',
    iris = eyeParts.iris(colors, 0.965, false, scale);
  const ctx = iris.image.getContext('2d');
  ctx.fillStyle = '#120e14';
  ctx.beginPath();
  ctx.ellipse(128, 128, scale ? 51 : 79, scale ? 88 : 79, 0, 0, PI * 2);
  ctx.fill();
  const mat = new T.MeshStandardMaterial({ map: iris, roughness: 0.16, envMapIntensity: 0.54 });
  b.eyes.forEach(({ ball }, i) => {
    const eye = ball.parent;
    eye.scale.multiplyScalar(size * (b.o.baby ? 1.035 : 1));
    eye.scale.y *= b.id === 'tiger' ? 0.91 : 0.98;
    eye.rotation.y = i ? -angle : angle;
    if (b.id === 'parrot') {
      eye.position.x *= 0.93;
      eye.position.z += 0.005;
    }
    if (b.id === 'monkey' || b.id === 'sloth') eye.position.z -= 0.004;
    ball.material = mat;
  });
}

// Geometry below is in head-local space. Thin whiskers use a second pivot
// so they stay rooted in the muzzle when the ears or jaw move.
function tiger(head, mat) {
  const ruff = brush(head, mat),
    whiskers = brush(head, mat);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const a = 0.022 - i * 0.035,
        x = 0.174 - 0.006 * i;
      ruff.stroke(
        [s * x, a + 0.024, 0.153],
        [s * (0.251 - 0.004 * i), a + 0.016, 0.209],
        [s * (0.287 - 0.011 * i + 0.012 * cos(4 * i)), a - 0.047 - 0.007 * i, 0.118 + 0.013 * sin(3 * i)],
        0.046,
        0.043,
        i < 2 ? 0xb3480a : 0xd3a37a,
        i < 2 ? 0xff942c : 0xfff4d8,
      );
    }
    for (let i = 0; i < 4; i++) {
      const y = -0.064 - i * 0.016;
      whiskers.stroke(
        [s * 0.073, y, 0.439],
        [s * 0.202, y + 0.036, 0.517],
        [s * (0.344 - 0.019 * i), y + 0.016 - 0.032 * i, 0.469],
        0.0036,
        0.0036,
        0x9e765b,
        0xfff3ce,
        [0, 1, 0],
        true,
      );
    }
    ruff.stroke(
      [s * 0.042, 0.151, 0.309],
      [s * 0.098, 0.208, 0.299],
      [s * 0.177, 0.137, 0.269],
      0.016,
      0.013,
      0x361b17,
      0x54220a,
    );
  }
  const fan = ruff.finish(),
    whisk = whiskers.finish();
  return (walk, voice, interest, t) => {
    fan.rotation.x = 0.036 * walk - 0.023 * voice;
    whisk.position.y = 0.005 * voice;
    whisk.scale.x = 1 + 0.072 * interest + 0.036 * sin(t * 4);
  };
}
function monkey(head, mat) {
  const hair = brush(head, mat);
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.033;
    hair.stroke(
      [x, 0.302, 0.061],
      [x - 0.045, 0.513 - 0.014 * abs(i), 0.127],
      [x + 0.076, 0.386 + 0.025 * cos(i * 2.4) - 0.013 * abs(i), 0.21 - 0.016 * abs(i)],
      0.058,
      0.054,
      i % 2 ? 0x592b17 : 0x763112,
      i % 2 ? 0xbc6426 : 0xe49240,
    );
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++)
      hair.stroke(
        [s * 0.147, 0.17 - i * 0.031, 0.135],
        [s * 0.207, 0.163 - i * 0.03, 0.154],
        [s * (0.251 - 0.005 * i), 0.125 - i * 0.043, 0.093],
        0.037,
        0.028,
        0x672b13,
        0xba692e,
      );
  const quiff = hair.finish();
  return (stride, voice, interest, t) => {
    quiff.rotation.x = -0.055 * stride + 0.021 * sin(2.6 * t);
    quiff.rotation.z = 0.04 * interest + 0.024 * voice;
  };
}
function parrot(b, mat) {
  const crest = brush(b.b.head, mat);
  for (let i = -3; i <= 3; i++) {
    const x = 0.031 * i;
    crest.stroke(
      [x, 0.259, 0.046],
      [x * 1.1, 0.422 - 0.019 * abs(i), 0.056],
      [x * 1.55, 0.409 - 0.027 * abs(i), -0.172 + 0.019 * abs(i)],
      0.041,
      0.03,
      i % 2 ? 0xa61118 : 0xc91d18,
      i % 2 ? 0xff6a14 : 0xffac27,
    );
  }
  const plume = crest.finish();
  // The folded wing bones collapse when the flight rig is open.
  for (const [bone, s] of [
    [b.b.earL, 1],
    [b.b.earR, -1],
  ]) {
    const wing = brush(bone, mat);
    for (let row = 0; row < 3; row++)
      for (let j = 0; j < 5; j++) {
        const y = -0.18 - 0.128 * row,
          z = 0.072 - 0.053 * j;
        const color = [0xff5624, 0xffc832, 0x30b5de][row];
        wing.stroke(
          [s * 0.014, y, z],
          [s * 0.095, y - 0.135, z - 0.02],
          [s * (0.023 - 0.016 * row), y - 0.232 - 0.012 * j, z - 0.103],
          0.046,
          0.021,
          [0xcb2015, 0xe28817, 0x155bbb][row],
          color,
          [1, 0, 0],
        );
      }
    wing.finish();
  }
  return (stride, voice, interest, t) => {
    plume.rotation.x = -0.19 * interest - 0.095 * voice + 0.026 * sin(t * 3);
  };
}
function sloth(head, mat) {
  const coat = brush(head, mat);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 10; j++) {
      const a = 0.38 + j * 0.256 + 0.056 * sin(j * 7 + s),
        x = sin(a) * s,
        y = cos(a);
      coat.stroke(
        [x * 0.143, y * 0.139, 0.206],
        [x * 0.183, y * 0.174, 0.246],
        [
          x * (0.212 + 0.019 * sin(j * 4 + s)) + s * 0.03 * y,
          y * 0.173 - 0.042 - 0.012 * cos(j * 2),
          0.154 + 0.02 * cos(j * 3),
        ],
        0.039,
        0.045,
        j % 3 ? 0x92643c : 0x795033,
        j % 2 ? 0xc69568 : 0xc49662,
      );
    }
    for (let j = 0; j < 3; j++) {
      const x = 0.022 * j * s;
      coat.stroke(
        [x, 0.167, 0.182],
        [x + 0.024, 0.248 - 0.01 * j, 0.182],
        [x + 0.041, 0.157 + 0.018 * sin(j * 3 + s), 0.263],
        0.036,
        0.022,
        0x754223,
        0xbe8046,
      );
    }
  }
  const frame = coat.finish();
  return (stride, voice, interest, t) => {
    frame.rotation.z = 0.037 * sin(t * 1.4);
  };
}

function snake(b) {
  // Two short flicks with an interval of complete retraction. Scale the
  // two prongs around their common base so the fork never separates.
  const tongue = b.tongue;
  if (!tongue) return;
  const forks = tongue.children.slice(1);
  return (t, awake) => {
    const beat = b.lick ? t % 0.86 : (t + 0.1 * b.seed) % 3.83;
    const flick = (start, d) => sin(PI * clamp((beat - start) / d)) ** 2;
    const extension = (flick(0.015, 0.33) + 0.83 * flick(0.315, 0.28)) * awake * (1 - clamp(b.q.jaw * 1.8));
    tongue.visible = extension > 0.025;
    tongue.scale.z = max(0.008, extension);
    tongue.rotation.x = 0.095 * sin(beat * 28);
    tongue.rotation.y = 0.12 * sin(beat * 11);
    forks[0].rotation.y = 0.25 + 0.32 * extension;
    forks[1].rotation.y = -forks[0].rotation.y;
  };
}

export function dressJungle(b) {
  shape(b);
  const B = b.b,
    baby = b.o.baby,
    [adult, small] = profiles[b.id];
  B.head.scale.multiplyScalar(baby ? small : adult);
  eyes(b);
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.83 });
  const details = b.id === 'parrot' ? parrot(b, mat) : { monkey, tiger, sloth }[b.id]?.(B.head, mat);
  const flick = b.id === 'snake' ? snake(b) : null;
  const previous = b.pose;
  b.pose = (bones, t) => {
    previous?.(bones, t);
    const time = t * (baby ? 1.15 : 1) + b.seed;
    const awake = 1 - clamp(max(b.gz.sleep, b.shutEyes || 0, b.q.sit));
    const walk = clamp(b.speed / b.k.sp),
      stride = walk * sin(b.phase * 2 - 0.32);
    const rest = awake * (1 - b.q.graze) * (b.eating || b.held || b.act ? 0 : 1);
    const listen = max(0, sin(time * 1.08)) ** 6 * rest;
    const speak = b.q.jaw * awake;
    const breath = sin(time * 1.82);
    details?.(stride, speak, listen, time);
    if (b.id !== 'snake') B.head.rotation.y += b.gz.x * 0.3 * rest;
    switch (b.id) {
      case 'monkey': {
        const bounce = sin(time * 3.21) * listen;
        B.head.rotation.z += listen * 0.145;
        B.head.rotation.x -= 0.081 * listen + 0.045 * stride;
        B.neck.rotation.x += 0.058 * bounce + 0.022 * stride;
        B.body.scale.x += 0.011 * breath;
        B.tail.rotation.y += awake * (0.28 * sin(time * 1.65) + 0.23 * walk * sin(b.phase));
        B.tip.rotation.x += awake * (0.32 * sin(time * 1.65 - 0.87) + 0.13 * stride);
        B.tip.rotation.z += 0.32 * bounce;
        for (const [ear, s] of [
          [B.earL, 1],
          [B.earR, -1],
        ]) {
          ear.scale.setScalar(1.14);
          ear.rotation.y = s * (-0.18 * listen + 0.11 * speak);
          ear.rotation.z = s * (0.072 * stride + 0.16 * bounce);
        }
        break;
      }
      case 'tiger': {
        const spring = b.act?.name === 'leap' ? sin(PI * clamp(b.act.s)) : 0;
        B.head.rotation.x -= 0.046 * stride + 0.072 * speak;
        B.neck.rotation.x += 0.034 * stride + 0.05 * walk;
        B.head.rotation.z += 0.09 * listen;
        B.body.rotation.z += 0.019 * walk * sin(b.phase - 0.53);
        B.body.scale.x += 0.015 * breath;
        B.tail.rotation.y += awake * (0.22 * sin(time * 1.65) + 0.17 * walk * sin(b.phase - 0.5));
        B.tip.rotation.y += awake * (0.25 * sin(time * 1.65 - 1) + 0.47 * max(0, cos(time * 1.47)) ** 8);
        B.tip.rotation.x += 0.47 * spring;
        for (const [ear, s] of [
          [B.earL, 1],
          [B.earR, -1],
        ]) {
          ear.scale.setScalar(1.13);
          ear.rotation.z = s * (0.2 * listen - 0.23 * speak - 0.24 * spring);
          ear.rotation.y = s * 0.22 * max(0, cos(time * 2 + s * 0.59)) ** 8 * awake;
        }
        break;
      }
      case 'parrot': {
        const cant = 0.235 * listen,
          fluff = rest * max(0, sin(time * 1.74)) ** 6;
        B.head.rotation.z += cant;
        B.neck.rotation.x += 0.115 * fluff - 0.085 * speak;
        B.head.rotation.x += 0.068 * speak - 0.05 * fluff;
        B.body.scale.x = 1 + 0.018 * breath + 0.045 * fluff;
        B.tail.rotation.z = 0.088 * sin(time * 1.84) * awake;
        B.tip.rotation.z = 0.124 * sin(time * 1.84 - 0.8) * awake;
        B.tail.rotation.x += 0.075 * fluff;
        B.earL.rotation.z += 0.12 * fluff;
        B.earR.rotation.z -= 0.12 * fluff;
        break;
      }
      case 'snake': {
        // A traveling S bend with the tail following the middle. Keep
        // the head steady during turns and leave the end of the spine free.
        const wave = (i) => (0.43 + 0.27 * walk) * sin(i * 0.91 + b.phase + t * 0.2 + b.seed);
        B.body.rotation.y = wave(0);
        for (let i = 1; i <= 8; i++) B['r' + i].rotation.y = wave(-i) - wave(1 - i);
        B.s1.rotation.y = wave(1) - wave(0);
        B.s2.rotation.y = wave(2) - wave(1);
        B.neck.rotation.y += 0.14 * sin(time * 1.06) * rest;
        B.head.rotation.y += 0.1 * listen;
        B.head.rotation.z = 0.105 * listen;
        B.neck.rotation.x -= 0.165 * listen + 0.076 * walk;
        B.head.rotation.x += 0.14 * listen + 0.063 * walk;
        flick?.(t, awake);
        break;
      }
      case 'sloth': {
        const speed = b.creep || 0,
          reach = sin(t * 1.5 * speed);
        B.head.rotation.z += 0.14 * sin(time * 0.84) * rest;
        B.head.rotation.x += 0.052 * breath * rest - 0.078 * speak;
        B.jaw.rotation.y += speak * 0.065 * sin(t * 6);
        B.body.rotation.z += 0.038 * reach;
        B.body.scale.x += 0.012 * breath;
        if (!baby && speed)
          for (const [side, s] of [
            ['L', 1],
            ['R', -1],
          ]) {
            const lift = max(0, s * cos(t * 1.5 * speed));
            B['f2' + side].rotation.x += 0.24 * lift;
            B['b2' + side].rotation.x -= 0.2 * (1 - lift);
          }
        break;
      }
    }
  };
}

// A scenery mesh, unlike the five skinned families. Add moving eyes
// and a vocal sac, then bend the feet from their original coordinates.
export function treeFrog(root) {
  const m = new T.MeshStandardMaterial({
    map: eyeParts.iris(['#86210b', '#ff5023', '#51140c'], 0.999, false, true),
    roughness: 0.19,
  });
  const lidMat = new T.MeshStandardMaterial({ color: 0x6ca637, side: T.DoubleSide });
  const eyes = [];
  for (const s of [1, -1]) {
    const pivot = new T.Group();
    pivot.position.set(s * 0.147, 0.533, 0.235);
    pivot.rotation.y = s * 0.56;
    root.add(pivot);
    const ball = new T.Mesh(eyeParts.ball, m),
      lid = new T.Mesh(eyeParts.lid, lidMat);
    pivot.scale.setScalar(0.076);
    const glint = new T.Mesh(eyeParts.dot, eyeParts.wet);
    glint.position.set(-0.25, 0.32, 0.931);
    glint.scale.setScalar(0.153);
    pivot.add(ball, lid, glint);
    eyes.push({ ball, lid });
  }
  const throat = new T.Mesh(
    new T.SphereGeometry(1, 20, 12),
    new T.MeshStandardMaterial({ color: 0xffed94, roughness: 0.39 }),
  );
  throat.position.set(0, 0.297, 0.2);
  root.add(throat);
  const material = (root.material = paint());
  // Keep the shared scenery material on the other objects.
  const base = material.onBeforeCompile,
    tuck = { value: 0 };
  material.onBeforeCompile = (s) => {
    base(s);
    s.uniforms.tuck = tuck;
    s.vertexShader =
      'uniform float tuck;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
    float foot=(1.-smoothstep(.035,.24,position.y))*smoothstep(.13,.22,abs(position.x));
    transformed.z+=foot*tuck*mix(-.14,.053,smoothstep(.06,.22,position.z));
    transformed.y+=foot*tuck*.07;`,
      );
  };
  material.customProgramCacheKey = () => 'jungle-frog';
  material.color.setRGB(0.82, 0.94, 1.09);
  return (t, elapsed, baseY, size) => {
    const u = clamp((elapsed - 0.13) / 0.63),
      air = 4 * u * (1 - u);
    const squat = sin(PI * clamp(elapsed / 0.19)) + 0.67 * sin(PI * clamp((elapsed - 0.76) / 0.23));
    const pulse = 0.5 + 0.5 * sin(t * 3.42),
      croak = sin(PI * clamp((elapsed - 0.91) / 0.5));
    throat.scale.set(0.101 + 0.025 * croak, 0.068 + 0.033 * croak, 0.085 + 0.013 * pulse + 0.055 * croak);
    const blink = max(0, cos(t * 1.83 + 1.5)) ** 90;
    for (const { ball, lid } of eyes) {
      ball.rotation.y = 0.17 * sin(t * 1.03);
      lid.visible = blink > 0.04;
      lid.rotation.x = -0.62 + blink * 1.91;
    }
    tuck.value = air;
    root.position.y = baseY + size * 1.13 * air;
    root.rotation.x = -0.16 * air * sin(PI * 2 * u);
    const k = 1 + 0.064 * squat - 0.044 * air;
    root.scale.set(size * k, size * (1 - 0.17 * squat + 0.11 * air + 0.009 * sin(t * 3.42)), size * k);
  };
}

// The butterflies over the river and the small flock above the treeline
// keep their original paths. Both use hinged wings, with curved surfaces,
// coloured tips and a body visible between the wings.
export function canopyFlight(w, camera, randomRange) {
  const insects = [0x2474e9, 0x24afe4, 0xfba310, 0x2467eb, 0xf95c85];
  const dark = new T.MeshStandardMaterial({ color: 0x38263a });
  const red = new T.MeshStandardMaterial({ color: 0xcb2a22 });
  const skin = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.75 });
  const body = new T.SphereGeometry(1, 10, 7);
  const flock = [];
  for (let i = 0; i < 8; i++) {
    const bird = i >= 5,
      k = bird ? i - 5 : i;
    const pivot = new T.Group(),
      trunk = new T.Mesh(body, bird ? red : dark);
    if (bird) trunk.scale.set(0.084, 0.09, 0.35);
    else trunk.scale.set(0.014, 0.013, 0.097);
    pivot.add(trunk);
    const wings = [1, -1].map((sign) => {
      const geo = new T.PlaneGeometry(1, 1, 10, 10);
      const p = geo.attributes.position,
        colors = [];
      const base = new T.Color(bird ? 0xf44132 : insects[i]),
        edge = new T.Color(bird ? 0x233cb2 : 0x241b43);
      for (let j = 0; j < p.count; j++) {
        const u = p.getX(j) + 0.5,
          v = p.getY(j) * 2;
        let x,
          y,
          z,
          tint = base.clone();
        if (bird) {
          x = u * 1.05;
          y = 0.105 * sin(PI * u) - 0.08 * u * u;
          z = 0.15 * v * (1.05 - 0.84 * u * u) - 0.23 * u * u;
          tint.lerp(new T.Color(0xffc735), ease(0.19, 0.48, u)).lerp(edge, ease(0.52, 0.7, u));
        } else {
          const radius = (v > 0 ? 0.18 : 0.136) * (0.77 + 0.29 * sin(abs(v) * PI));
          x = u * radius * (1 - 0.29 * v * v);
          z = v * 0.115 * (0.55 + 0.62 * sin(u * PI * 0.92)) + 0.04 * u;
          y = 0.021 * sin(PI * u) + 0.012 * u * v;
          tint.lerp(edge, max(ease(0.74, 0.98, u), ease(0.68, 1, abs(v))));
          if (u > 0.62 && u < 0.77 && abs(v - 0.6) < 0.09) tint.set(0xfff3ba);
        }
        p.setXYZ(j, x * sign, y, z);
        colors.push(tint.r, tint.g, tint.b);
      }
      geo.computeVertexNormals();
      geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
      const wing = new T.Mesh(geo, skin);
      pivot.add(wing);
      return wing;
    });
    if (bird) pivot.scale.setScalar(randomRange(0.5, 0.8));
    w.scene.add(pivot);
    flock.push({ bird, k, pivot, wings });
  }
  return (t) => {
    for (const { bird, k, pivot, wings } of flock) {
      let beat;
      if (bird) {
        const a = t * 0.07 + k * 0.16 + 2 + (k % 2) * 0.05,
          R = 34 + k * 1.4;
        pivot.position.set(cos(a) * R, 13 + k * 0.7 + 1.2 * sin(t * 0.5 + k), -22 + 0.35 * R * sin(a));
        pivot.rotation.y = Math.atan2(-sin(a), 0.35 * cos(a));
        pivot.rotation.z = 0.105 * sin(0.8 * t + k);
        beat = 0.08 + sin(8 * t + k) * (0.08 + 0.52 * ease(-0.52, 0.2, sin(0.92 * t + k)));
      } else {
        const a = t * 0.23 + k * 2.1,
          c = t * 0.19 + k * 1.7;
        pivot.position.set(8 * sin(a) - 1, 1.5 + 0.7 * sin(t * 1.1 + k), 2 + cos(c) * 5);
        pivot.rotation.y = Math.atan2(1.84 * cos(a), -0.95 * sin(c));
        pivot.rotation.z = 0.17 * sin(t * 1.2 + k);
        beat = 0.42 + 0.91 * sin(t * 14 + k + 0.54 * sin(t * 2.2));
      }
      wings[0].rotation.z = beat;
      wings[1].rotation.z = -beat;
      pivot.visible = w.n < 0.6 && (bird || pivot.position.distanceTo(camera.position) > 4.5);
    }
  };
}
