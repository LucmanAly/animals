// Shared by the jungle and the studio comparison.
import * as T from 'three';
import { plain, clamp, lerp, ease } from './core.js';
const { sin, cos, PI, min, abs } = Math,
  V = (...p) => new T.Vector3(...p);

export function slothGaze(SL) {
  SL.pose = (B, t) => {
    SL.gz_ = lerp(SL.gz_ ?? 0.45, SL.gaze ?? 0.45, 0.03);
    B.neck.rotation.y = -SL.gz_ * 0.7 + sin(t * 0.35) * 0.1;
    B.head.rotation.y = -SL.gz_ + sin(t * 0.35 + 0.5) * 0.14;
  };
}

export function forkedTongue(b) {
  const g = new T.Group(),
    m = plain('#e0304a', { roughness: 0.35 }),
    a = new T.Mesh(new T.CapsuleGeometry(0.013, 0.26, 4, 8).rotateX(PI / 2).translate(0, 0, 0.14), m);
  g.add(a);
  for (const s of [1, -1]) {
    const f = new T.Mesh(new T.CapsuleGeometry(0.009, 0.11, 4, 8).rotateX(PI / 2).translate(0, 0, 0.06), m);
    f.position.z = 0.27;
    f.rotation.y = s * 0.42;
    g.add(f);
  }
  b.root.updateMatrixWorld(true);
  const q = V(0, 0.124 * b.scale, 1.4 * b.scale);
  b.root.localToWorld(q.multiplyScalar(1 / b.scale));
  b.b.head.worldToLocal(q);
  g.position.copy(q);
  b.b.head.add(g);
  b.tongue = g;
  g.traverse((n) => {
    n.frustumCulled = false;
  });
}

export function flightWings(PQ, extended = false) {
  const wings = [1, -1].map((s) => {
    const root = new T.Group(),
      out = new T.Group(),
      m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.7 }),
      F = (L, W, cs) => {
        const g = new T.PlaneGeometry(1, 1, 4, 10),
          p = g.attributes.position,
          c = new Float32Array(p.count * 3),
          k = new T.Color();
        for (let i = 0; i < p.count; i++) {
          const v = 0.5 - p.getY(i),
            x = p.getX(i),
            wd = W * sin(PI * clamp(v * 0.8 + 0.16)) ** 0.55 * (v > 0.97 ? 0.25 : 1);
          p.setXYZ(i, x * wd, 0.02 * (1 - 4 * x * x), -v * L);
          const j = min(cs.length - 1.001, v * (cs.length - 1)),
            a = j | 0;
          k.set(cs[a])
            .lerp(new T.Color(cs[a + 1]), ease(0.35, 0.65, j - a))
            .multiplyScalar(1 - 0.22 * abs(x) * 2);
          k.toArray(c, i * 3);
        }
        g.setAttribute('color', new T.BufferAttribute(c, 3));
        g.computeVertexNormals();
        const q = new T.Mesh(g, m);
        q.castShadow = true;
        q.frustumCulled = false;
        return q;
      };
    const add = (to, x, y, z, a, L, W, cs) => {
      const f = F(L, W, cs);
      f.position.set(s * x, y, z);
      f.rotation.y = -s * a;
      to.add(f);
    };
    for (let i = 0; i < 5; i++)
      add(root, 0.06 + i * 0.11, 0, 0.02, 0.04 + i * 0.03, 0.52, 0.17, [
        '#e0303a',
        '#ffc72e',
        '#2f6fe0',
        '#2456c8',
      ]);
    for (let i = 0; i < 6; i++)
      add(root, 0.04 + i * 0.1, 0.015, 0.07, 0.02 + i * 0.02, 0.24, 0.15, ['#e8343c', '#e8343c', '#d02a34']);
    for (let i = 0; i < 7; i++)
      add(out, 0.02 + i * 0.055, -0.004 * i, 0.02 - i * 0.012, 0.1 + i * 0.17, 0.56 + 0.02 * i, 0.13, [
        '#e8343c',
        '#ffc72e',
        '#2f6fe0',
        '#1f4ab8',
      ]);
    for (let i = 0; i < 5; i++)
      add(out, 0.02 + i * 0.08, 0.015, 0.07 - i * 0.012, 0.05 + i * 0.12, 0.24, 0.14, [
        '#e8343c',
        '#e8343c',
        '#d02a34',
      ]);
    out.position.x = s * 0.58;
    root.add(out);
    root.visible = false;
    const q = V(s * 0.17, 1.02, 0.02);
    PQ.root.updateMatrixWorld(true);
    PQ.root.localToWorld(q);
    PQ.b.body.worldToLocal(q);
    root.position.copy(q);
    PQ.b.body.add(root);
    return { root, out, s };
  });
  const spread = (on, B, t, f = 12) => {
    for (const q of wings) {
      q.root.visible = on;
      if (on) {
        const a = sin(t * f);
        q.root.rotation.set(-1.0, 0, q.s * (0.18 + 0.75 * a), 'XZY');
        q.out.rotation.z = q.s * (0.4 * sin(t * f - 1.0) - 0.08);
      }
      B['ear' + (q.s > 0 ? 'L' : 'R')].scale.setScalar(on ? 0.001 : 1);
    }
  };
  if (!extended) return spread;
  // Distal feathers follow the shoulder with a short delay. Fold the wrist
  // on recovery, then fan out through the downstroke.
  return (on, B, t, f = 12) => {
    spread(on, B, t, f);
    if (!on) return;
    const phase = t * f,
      fold = (1 + cos(phase)) * 0.5;
    for (const { root, out, s } of wings) {
      root.rotation.x = -0.97 + 0.16 * cos(phase);
      root.rotation.y = s * 0.16 * fold;
      out.rotation.z = s * (0.46 * sin(phase - 0.78) - 0.22 * fold);
      out.rotation.x = -0.25 * fold;
      out.rotation.y = s * 0.28 * fold;
      for (let i = 0; i < 7; i++) {
        const feather = out.children[i];
        feather.rotation.x = 0.1 * cos(phase - 0.18 * i);
        feather.rotation.y = -s * (0.1 + i * (0.18 - 0.042 * fold));
      }
    }
  };
}
