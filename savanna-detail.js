// Adult savanna animals. Work in the original sculpt's coordinates so the
// packed skin weights, mouth targets and the island's shared poses still work.
import * as T from 'three';
import { ease, clamp, eyeParts } from './core.js';
const { sin, cos, PI, max, abs, hypot } = Math;
const V = (...p) => new T.Vector3(...p);

// Tapered, swept sections. Batch all the locks on a pivot into a single mesh.
function brush(parent, material) {
  const pos = [],
    colors = [],
    index = [];
  function stroke(a, b, c, width, depth, root, tip, axis = [0, 0, 1], fine = false) {
    const curve = new T.QuadraticBezierCurve3(V(...a), V(...b), V(...c));
    const sides = fine ? 5 : 10,
      rows = fine ? 6 : 9;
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

function sculpt(b) {
  const lion = b.id === 'lion',
    elephant = b.id === 'elephant';
  const mesh = b.mesh,
    geo = mesh.geometry,
    attr = geo.attributes.position;
  const p = V(),
    color = new T.Color(),
    tint = new Float32Array(attr.count * 3);
  const mask = (x, y, z) => 1 - ease(0.25, 1, hypot(x, y, z));
  // Read physical coordinates in the bind pose before applying a relative
  // width change to the packed position. Leave UVs and skinning intact.
  for (let i = 0; i < attr.count; i++) {
    p.fromBufferAttribute(attr, i);
    mesh.applyBoneTransform(i, p);
    const x = abs(p.x),
      y = p.y,
      z = p.z;
    const cheek = (cx, cy, cz, rx, ry, rz) => mask((x - cx) / rx, (y - cy) / ry, (z - cz) / rz);
    let wide = 0;
    if (lion) {
      const mane = ease(0.65, 1.12, y) * (1 - ease(0.96, 1.09, z)) * ease(0.26, 0.65, z);
      const muzzle = cheek(0.075, 1.315, 1.265, 0.11, 0.09, 0.11);
      wide = 0.19 * muzzle + 0.1 * cheek(0.16, 1.41, 1.09, 0.1, 0.11, 0.16) + 0.13 * (1 - ease(0.06, 0.19, y));
      color.setRGB(1.08, 0.9, 0.72).lerp(new T.Color(1.19, 0.84, 0.61), mane);
      color.lerp(new T.Color(1.06, 1.05, 1.03), muzzle);
      color.multiplyScalar(1 - 0.85 * cheek(0, 1.395, 1.339, 0.072, 0.049, 0.046));
    } else if (elephant) {
      const ear = ease(0.32, 0.52, x) * ease(1.06, 1.42, y);
      const blush = cheek(0.6, 1.72, 0.49, 0.33, 0.46, 0.35) * ear;
      const face = cheek(0.25, 1.59, 0.965, 0.15, 0.115, 0.15);
      wide = 0.075 * ear + 0.075 * face + 0.05 * (1 - ease(0.14, 0.35, y));
      color.setRGB(0.68, 0.83, 1.15).lerp(new T.Color(1.26, 0.65, 0.76), blush * 0.68 + face * 0.5);
      if (z > 1 && y > 1 && y < 1.5 && x > 0.13) color.lerp(new T.Color(1, 1, 1), ease(0.12, 0.21, x));
    } else {
      const muzzle = cheek(0, 2.73, 1.245, 0.14, 0.115, 0.145);
      wide = 0.25 * muzzle + 0.15 * cheek(0.1, 2.918, 0.897, 0.116, 0.13, 0.17);
      color.setRGB(1.08, 0.87, 0.66).lerp(new T.Color(1.08, 0.69, 0.74), muzzle);
      color.lerp(new T.Color(1.18, 0.6, 0.53), cheek(0.115, 2.914, 0.95, 0.07, 0.05, 0.09) * 0.8);
    }
    attr.setX(i, attr.getX(i) * (1 + wide));
    color.toArray(tint, i * 3);
  }
  attr.needsUpdate = true;
  geo.setAttribute('coat', new T.BufferAttribute(tint, 3));
  const compile = b.mat.onBeforeCompile;
  b.mat.onBeforeCompile = (shader) => {
    compile(shader);
    shader.vertexShader =
      'attribute vec3 coat; varying vec3 coatTint;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ncoatTint=coat;');
    shader.fragmentShader =
      'varying vec3 coatTint;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        '#include <map_fragment>\ndiffuseColor.rgb*=coatTint;',
      );
  };
  b.mat.customProgramCacheKey = () => 'studio-savanna';
}

function mane(head, mat) {
  const fur = brush(head, mat);
  // Two overlapping fans, with a shorter golden layer framing the cheeks.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const a = 0.17 + i * 0.226,
        x = sin(a) * s,
        y = cos(a),
        r = 0.52 + 0.035 * sin(i * 4 + s);
      fur.stroke(
        [x * 0.31, y * 0.3, 0.035],
        [x * 0.48, y * 0.45, 0.168],
        [x * r + s * y * 0.125, y * r - 0.151 + 0.036 * sin(i * 3), -0.032 + 0.085 * cos(i)],
        0.093,
        0.066,
        0x491f15,
        i % 3 ? 0x9c4521 : 0xba6026,
      );
    }
    for (let i = 0; i < 8; i++) {
      const a = 0.65 + i * 0.29,
        x = sin(a) * s,
        y = cos(a);
      fur.stroke(
        [x * 0.194, y * 0.202, 0.147],
        [x * 0.3, y * 0.295, 0.245],
        [
          x * (0.38 + 0.04 * sin(i * 5)) + s * 0.068 * y,
          y * 0.376 - 0.124 - 0.035 * sin(i),
          0.112 + 0.03 * sin(i),
        ],
        0.067,
        0.051,
        0x843115,
        i % 2 ? 0xd4732f : 0xb65621,
      );
    }
    for (let i = 0; i < 4; i++) {
      const y = -0.064 - i * 0.019;
      fur.stroke(
        [s * 0.081, y, 0.439],
        [s * 0.204, y + 0.036, 0.543],
        [s * (0.347 - 0.019 * i), y - 0.007 - 0.026 * i, 0.51],
        0.0034,
        0.0034,
        0x804129,
        0xffebbd,
        [0, 1, 0],
        true,
      );
    }
  }
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.066;
    fur.stroke(
      [x, 0.204, 0.137],
      [x + 0.014, 0.43 - 0.022 * abs(i), 0.246],
      [x + 0.092, 0.286 - 0.023 * i + 0.027 * cos(3 * i), 0.286 + 0.012 * i],
      0.071,
      0.05,
      0x763118,
      i % 2 ? 0xe98a31 : 0xc76219,
    );
  }
  return fur.finish();
}

function crown(head, mat, giraffe) {
  const tuft = brush(head, mat);
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.027;
    if (giraffe)
      tuft.stroke(
        [x, 0.172, 0.085],
        [x - 0.024, 0.262, 0.186],
        [x + 0.057, 0.148 + 0.012 * i + 0.019 * sin(i * 3.7), 0.238 - 0.018 * abs(i)],
        0.03,
        0.021,
        0x57230f,
        i % 2 ? 0xbe5b21 : 0x8e3c1a,
      );
    else
      tuft.stroke(
        [2 * x, 0.422, 0.117],
        [x * 2, 0.671 - 0.023 * abs(i), 0.19],
        [x * 2 + 0.149, 0.515 - 0.021 * i, 0.224],
        0.039,
        0.033,
        0x313042,
        0x6b6679,
      );
  }
  return tuft.finish();
}

function expression(b, mat) {
  const lion = b.id === 'lion',
    elephant = b.id === 'elephant';
  const [scale, turn, iris] = lion
    ? [1.16, 0.18, ['#80400e', '#efa32e', '#371705']]
    : elephant
      ? [1.48, 0.65, ['#6d3516', '#c37938', '#231414']]
      : [1.03, 0.63, ['#482011', '#a15824', '#201215']];
  const eyeMat = new T.MeshStandardMaterial({
    map: eyeParts.iris(iris, 0.94),
    roughness: 0.17,
    envMapIntensity: 0.56,
  });
  return b.eyes.map(({ ball }, i) => {
    const eye = ball.parent,
      s = i ? -1 : 1;
    eye.scale.multiplyScalar(scale);
    eye.scale.y *= lion ? 0.92 : 0.96;
    eye.rotation.y = s * turn;
    ball.material = eyeMat;
    const line = brush(eye, mat);
    const ink = lion ? 0x52200e : elephant ? 0x403440 : 0x572814;
    line.stroke(
      [-0.74 * s, 0.91, -0.19],
      [-0.05 * s, 1.46, 0.18],
      [s * 0.95, 0.78, -0.32],
      0.132,
      0.115,
      ink,
      ink,
    );
    if (!lion)
      for (let k = 0; k < 3; k++)
        line.stroke(
          [s * (0.35 + 0.15 * k), 0.74 - 0.09 * k, 0.48],
          [s * (0.63 + 0.15 * k), 0.83 - 0.07 * k, 0.66],
          [s * (0.72 + 0.18 * k), 1.1 - 0.14 * k, 0.69],
          0.047,
          0.041,
          0x231414,
          ink,
          [0, 0, 1],
          true,
        );
    return line.finish();
  });
}

export function dressSavanna(b) {
  const B = b.b,
    lion = b.id === 'lion',
    elephant = b.id === 'elephant';
  sculpt(b);
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 });
  const hair = lion ? mane(B.head, mat) : crown(B.head, mat, !elephant);
  const brows = expression(b, mat);
  B.head.scale.setScalar(lion ? 1.105 : elephant ? 1.025 : 1.18);
  b.pose = (bones, t) => {
    const q = b.q,
      beat = b.phase,
      walk = clamp(b.speed / b.k.sp);
    const awake = 1 - max(b.gz.sleep, q.sit),
      free = awake * (1 - q.graze) * (b.held || b.eating ? 0 : 1);
    const time = t + b.seed,
      breath = sin(time * 1.64),
      step = sin(beat * 2 - 0.3) * walk;
    const interest = max(0, sin(0.94 * time)) ** 6 * free;
    const voice = clamp(-q.nod * 4) * q.jaw * awake;
    const twitch = max(0, cos(time * 1.42)) ** 12;
    B.head.rotation.z += interest * 0.115;
    B.head.rotation.y += b.gz.x * 0.34 * free;
    B.head.rotation.x -= 0.047 * interest;
    B.body.scale.x += 0.009 * breath;
    B.body.rotation.z += sin(beat - 0.6) * walk * (elephant ? 0.026 : 0.009);
    hair.rotation.z = 0.034 * step + 0.024 * breath;
    for (let i = 0; i < 2; i++) {
      const ear = i ? B.earR : B.earL,
        s = i ? -1 : 1;
      brows[i].position.y = 0.13 * interest * (i ? 0.5 : 1) + 0.09 * voice - 0.08 * b.gz.shut;
      brows[i].rotation.z = s * (0.075 * interest - 0.075 * voice);
      if (elephant) {
        ear.scale.set(1.08, 1.07, 1);
        ear.rotation.y = s * (0.03 + 0.225 * sin(time * 1.57 + i * 0.24) + 0.125 * step - 0.26 * voice);
        ear.rotation.z = s * (0.05 * sin(time * 1.57 - 0.8) + 0.09 * voice);
      } else {
        ear.scale.setScalar(lion ? 1.22 : 1.14);
        ear.rotation.z += s * (interest * 0.22 + 0.15 * twitch * sin(t * 19 + i) - 0.18 * voice);
        ear.rotation.y = s * (0.11 * breath + 0.14 * step);
      }
    }
    if (lion) {
      B.head.rotation.x += 0.034 * step - 0.088 * voice;
      B.neck.rotation.x -= 0.035 * step;
      B.tail.rotation.z += 0.36 * twitch * awake;
      B.tip.rotation.y += 0.34 * sin(time * 2.3 - 0.9) * awake;
      hair.rotation.x = 0.022 * step - 0.025 * voice;
    } else if (elephant) {
      // Travel down the trunk a joint at a time. Give control back to
      // the existing melon, trumpet and water spray poses as they start.
      const loose = awake * (1 - clamp(abs(q.tr1) * 3)) * (b.eating ? 0 : 1);
      const curl = max(0, sin(time * 1.3)) ** 4;
      for (const [i, joint] of [B.x1, B.x2, B.spare].entries()) {
        joint.rotation.z += loose * (0.09 + 0.04 * i) * sin(beat - 0.6 * i) * walk;
        joint.rotation.x -= loose * ((0.13 + 0.155 * i) * curl + 0.095 * walk * sin(beat * 2 - 0.55 * i));
      }
      B.spare.rotation.y += 0.18 * sin(time * 1.55) * loose;
    } else {
      // A pacing giraffe moves both legs on one side in close succession.
      const pace = walk * (1 - clamp((b.speed / b.k.sp - 1.05) * 4));
      for (const side of ['L', 'R']) {
        const phase = beat + (side === 'L' ? 0 : PI) - 0.54,
          flex = max(0, cos(phase));
        const thigh = B['f1' + side].rotation,
          shin = B['f2' + side].rotation;
        thigh.x += pace * (-sin(phase) * b.k.A - flex * 0.22 - thigh.x);
        shin.x += pace * (flex * 0.75 - shin.x);
      }
      const sway = 0.046 * walk * sin(beat - 0.5) + 0.068 * interest;
      B.neck.rotation.z += sway;
      B.x1.rotation.z -= 0.55 * sway;
      B.head.rotation.z -= 0.45 * sway;
      B.head.rotation.x -= 0.047 * step;
      B.jaw.rotation.y += q.jaw * 0.086 * sin(t * 10) * (b.eating ? 1 : 0.25);
      B.tip.rotation.z += 0.42 * twitch * awake;
    }
  };
}
