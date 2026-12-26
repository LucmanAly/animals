// Rigged in LucmanAly/animals_database at 41fe192f. Original CC0 meshes:
// https://mint.gg/free-3d-models/olive-baboon and https://grab3d.com (tiger).
// The Jungle keeps the game's navigation, touch targets, sounds and tricks.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { ease, lerp, loading } from './core.js';

// The database rigs are Y-up and face +Z, with identity rest rotations.
// Interpolate the sparse keys directly in the local axes of each joint.
function sample(keys, t, v, weight, scale = 1) {
  let i = 0;
  while (i < keys.length - 2 && keys[i + 1][0] <= t) i++;
  const a = keys[i], b = keys[i + 1] || a;
  const u = a === b ? 0 : (t - a[0]) / (b[0] - a[0]);
  v.set(lerp(v.x, scale * lerp(a[1], b[1], u), weight),
        lerp(v.y, scale * lerp(a[2], b[2], u), weight),
        lerp(v.z, scale * lerp(a[3], b[3], u), weight));
}

function attach(b, scene, clips, scale) {
  const joints = {};
  scene.traverse(n => {
    if (n.isBone) joints[n.name] = n;
    if (n.isMesh) {
      n.frustumCulled = false;
      n.castShadow = n.receiveShadow = true;
      if (n.material.name === 'coat') { b.mesh = n; b.mat = n.material; }
    }
  });
  // Retire the stand-in created by stand(). Its eye resources are shared.
  b.body.children[0].traverse(n => {
    if (n.isSkinnedMesh) {
      n.geometry.dispose();
      n.material.dispose();
      n.skeleton.dispose();
    }
  });
  b.body.clear();
  b.eyes = [];
  b.body.add(scene);
  scene.scale.setScalar(scale);
  const tip = scene.getObjectByName('mouth_tip');
  b.mouth = v => tip.getWorldPosition(v);
  if (b.o.baby) joints.head.scale.setScalar(1.10);
  const rest = joints.body.position.clone(), bones = Object.values(joints);
  const offset = rest.clone(), monkey = b.id === 'monkey';
  let phase = b.phase, clock = b.seed;
  b.b = { ...joints };
  // Existing Jungle actions address the shoulders, elbows, hips and knees.
  for (const side of ['L', 'R']) {
    const suffix = '_' + side.toLowerCase();
    for (const [key, part] of Object.entries({ f1:'front_leg', f2:'front_elbow', b1:'back_leg', b2:'back_knee' }))
      b.b[key + side] = joints[part + suffix];
  }

  function pose(clip, time, weight) {
    if (weight <= 0) return;
    const t = time % clip.seconds;
    for (const name in clip.bones)
      sample(clip.bones[name], t, joints[name].rotation, weight);
    sample(clip.move, t, offset, weight, rest.y);
  }

  b.walk = (dt, t, B, K, q) => {
    for (const n of bones) n.rotation.set(0, 0, 0);
    clock += dt;
    offset.set(0, 0, 0);
    const speed = b.speed / Math.sqrt(b.scale);
    const run = ease(1.15, 1.95, speed / K.sp);
    const moving = Math.max(ease(0, .48, speed), b.turning * .28);
    const stride = lerp(clips.walk.stride, clips.run.stride, run);
    phase += dt * (speed / (scale * rest.y * stride) + .48 * b.turning * (1 - moving));
    pose(clips.idle, clock, 1);
    pose(clips.walk, phase * clips.walk.seconds, moving);
    pose(clips.run, phase * clips.run.seconds, run);
    pose(clips.eat, clock, q.graze * (1 - moving));
    const asleep = b.act?.name === 'sleep' ? ease(0, 2.6, b.act.s) : 0;
    if (!b.ride) pose(clips.sleep, clock, asleep);
    B.body.position.copy(rest).add(offset);
    B.neck.rotation.x += q.neck * (1 - asleep);
    B.head.rotation.x += q.nod * (1 - asleep);
    B.neck.rotation.y += q.look * .4;
    B.head.rotation.y += q.look * .6;
    B.jaw.rotation.x += q.jaw * (monkey ? .20 : .32);
    for (const side of ['l', 'r']) {
      const lid = B['lid_' + side].rotation;
      lid.x = Math.min(lid.x, -.55 * b.gz.sleep);
      if (b.ride) {
        const sign = side === 'l' ? 1 : -1;
        B['front_leg_' + side].rotation.z = sign * .55;
        B['back_leg_' + side].rotation.z = sign * .68;
        B['front_elbow_' + side].rotation.z = -sign * .32;
        B['back_knee_' + side].rotation.z = -sign * .28;
      }
    }
  };
}

export async function jungleFamily(a, scale) {
  const url = ext => new URL('./models/jungle/' + a.id + ext, import.meta.url);
  let loaded = 0;
  const size = a.id === 'tiger' ? 4321928 : 1815316;
  loading.all += size;
  const report = bytes => {
    loading.got += bytes - loaded;
    loaded = bytes;
    loading.show();
  };
  const [{ scene }, clips] = await Promise.all([
    new GLTFLoader().loadAsync(url('.glb').href, e => report(e.loaded)),
    fetch(url('.json')).then(r => {
      if (!r.ok) throw Error(a.id + ' motions ' + r.status);
      return r.json();
    })
  ]);
  report(size);
  // The two actors share coat textures. close() already disposes the diffuse map.
  scene.traverse(n => {
    const m = n.material;
    if (m?.normalMap) m.addEventListener('dispose', () => m.normalMap.dispose());
  });
  for (const kid of a.kids) attach(kid, clone(scene), clips, scale);
  attach(a.beast, scene, clips, scale);
}
