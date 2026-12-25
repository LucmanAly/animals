// Building blocks for the town: boxes with soft edges, roofs, windows, round things. Everything of one building goes into one mesh.
// Nothing is loaded for it: bricks, roof tiles, paving and window glass are drawn by the one material below, by the kind that each point carries.
import * as T from 'three';
import { U } from '../core.js';
const { sin, cos, PI, min, max, abs, hypot } = Math;

// what a surface is made of. GLASS wants u, v from 0 to 1 over the whole window, the others are measured in steps
export const PLAIN = 0, BRICK = 1, TILES = 2, SIDING = 3, SLABS = 4, ROAD = 5, PLANKS = 6, GLASS = 7, BULB = 8, RIBS = 9, STONE = 10;
// lamps that can be switched one by one, 0 to 1: L.shop = 1 lights the windows of the shop
export const LAMP = { none: 0, home1: 1, home2: 2, shop: 3, school: 4, hospital: 5, fire: 6, street: 7, red: 8, amber: 9, green: 10, walk: 11, wait: 12, siren: 13, stop: 14, always: 15 };

const c = new T.Color(), v = new T.Vector3(), n3 = new T.Matrix3();
export class Kit {
  constructor() { this.P = []; this.N = []; this.C = []; this.K = []; this.I = []; this.m = new T.Matrix4(); n3.identity(); this.nm = new T.Matrix3(); }
  // everything made inside fn stands at x, y, z and is turned by ry, then rx, then rz
  at(x, y, z, ry, fn, rx = 0, rz = 0) { const m = this.m.clone(), q = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z); this.m.multiply(q); this.nm.setFromMatrix4(this.m); fn(this); this.m.copy(m); this.nm.setFromMatrix4(m); return this; }
  put(x, y, z, a, b, d, col, kind = 0, lamp = 0, s = 0, t = 0) { v.set(x, y, z).applyMatrix4(this.m); this.P.push(v.x, v.y, v.z); v.set(a, b, d).applyMatrix3(this.nm).normalize(); this.N.push(v.x, v.y, v.z); c.set(col); this.C.push(c.r, c.g, c.b); this.K.push(kind, lamp, s, t); return this.P.length / 3 - 1; }
  tri(a, b, d) { this.I.push(a, b, d); }
  // four corners, counter-clockwise when seen from outside. uv: four pairs, or measured along the first two sides
  quad(p, col, kind = 0, lamp = 0, uv) {
    const [a, b, d, e] = p, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = e[0] - a[0], wy = e[1] - a[1], wz = e[2] - a[2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    if (!uv) { const L = hypot(ux, uy, uz) || 1, f = q => { const x = q[0] - a[0], y = q[1] - a[1], z = q[2] - a[2], s = (x * ux + y * uy + z * uz) / L, r = hypot(x, y, z); return [s, Math.sqrt(max(0, r * r - s * s))]; }; uv = p.map(f); }
    const k = p.map((q, i) => this.put(...q, nx, ny, nz, Array.isArray(col) ? col[i] : col, kind, lamp, ...uv[i])); this.tri(k[0], k[1], k[2]); this.tri(k[0], k[2], k[3]); return this;
  }
  // a box that stands on y, its middle at x, z. bev: how soft its edges are. up: false = no top and no bottom are needed
  box(w, h, d, x, y, z, col, o = {}) {
    const b = min(o.bev ?? .035, w * .45, h * .45, d * .45), kind = o.kind || 0, lamp = o.lamp || 0, W = w / 2, D = d / 2, F = [], cy = y + h / 2, H = h / 2, ox = o.ou || 0;
    const face = (nx, ny, nz) => { const L = []; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { let p, uv; if (nx) { p = [nx * W, j * (H - b), -nx * i * (D - b)]; uv = [-nx * p[2] + D, p[1] + H]; } else if (nz) { p = [nz * i * (W - b), j * (H - b), nz * D]; uv = [nz * p[0] + W, p[1] + H]; } else { p = [i * (W - b), ny * H, -ny * j * (D - b)]; uv = [p[0] + W, p[2] + D]; } L.push(this.put(x + p[0], cy + p[1], z + p[2], nx, ny, nz, ny && o.top ? o.top : col, ny && o.topKind !== undefined ? o.topKind : kind, lamp, uv[0] + ox, uv[1] + (ny ? 0 : y))); } this.tri(L[0], L[1], L[2]); this.tri(L[0], L[2], L[3]); return L; };
    const f = { px: face(1, 0, 0), nx: face(-1, 0, 0), pz: face(0, 0, 1), nz: face(0, 0, -1), py: face(0, 1, 0), ny: face(0, -1, 0) }; if (b < .004) return this;
    const q = (a, b1, d1, e) => { this.tri(a, b1, d1); this.tri(a, d1, e); }; // the edges between two faces, then the corners. Order of the four points of a face: low left, low right, high right, high left
    q(f.pz[1], f.px[0], f.px[3], f.pz[2]); q(f.px[1], f.nz[0], f.nz[3], f.px[2]); q(f.nz[1], f.nx[0], f.nx[3], f.nz[2]); q(f.nx[1], f.pz[0], f.pz[3], f.nx[2]);
    q(f.pz[3], f.pz[2], f.py[1], f.py[0]); q(f.px[3], f.px[2], f.py[2], f.py[1]); q(f.nz[3], f.nz[2], f.py[3], f.py[2]); q(f.nx[3], f.nx[2], f.py[0], f.py[3]);
    q(f.pz[1], f.pz[0], f.ny[3], f.ny[2]); q(f.px[1], f.px[0], f.ny[2], f.ny[1]); q(f.nz[1], f.nz[0], f.ny[1], f.ny[0]); q(f.nx[1], f.nx[0], f.ny[0], f.ny[3]);
    this.tri(f.pz[2], f.px[3], f.py[1]); this.tri(f.px[2], f.nz[3], f.py[2]); this.tri(f.nz[2], f.nx[3], f.py[3]); this.tri(f.nx[2], f.pz[3], f.py[0]);
    this.tri(f.pz[1], f.ny[2], f.px[0]); this.tri(f.px[1], f.ny[1], f.nz[0]); this.tri(f.nz[1], f.ny[0], f.nx[0]); this.tri(f.nx[1], f.ny[3], f.pz[0]); return this;
  }
  // a shape turned round the y axis. L: [radius, height] from bottom to top; a sharp edge is two equal points
  lathe(L, seg, x, y, z, col, o = {}) {
    const rows = L.map(([r, h], j) => { const p = L[max(0, j - 1)], q = L[min(L.length - 1, j + 1)]; let a = L[j + 1] && hypot(L[j + 1][0] - r, L[j + 1][1] - h) > 1e-5 ? L[j + 1] : null, b = L[j - 1] && hypot(L[j - 1][0] - r, L[j - 1][1] - h) > 1e-5 ? L[j - 1] : null; const dr = (a || [r, h])[0] - (b || [r, h])[0], dh = (a || [r, h])[1] - (b || [r, h])[1], k = hypot(dr, dh) || 1, R = []; for (let i = 0; i <= seg; i++) { const t = i / seg * PI * 2, s = sin(t), e = cos(t); R.push(this.put(x + s * r, y + h, z + e * r, s * dh / k, -dr / k, e * dh / k, Array.isArray(col) ? col[j] : col, o.kind || 0, o.lamp || 0, t * max(r, .2), h)); } return R; });
    for (let j = 1; j < rows.length; j++) { if (hypot(L[j][0] - L[j - 1][0], L[j][1] - L[j - 1][1]) < 1e-5) continue; for (let i = 1; i <= seg; i++) { const a = rows[j - 1], b = rows[j]; if (L[j - 1][0] > 1e-4) this.tri(a[i - 1], a[i], b[i]); if (L[j][0] > 1e-4) this.tri(a[i - 1], b[i], b[i - 1]); } } return this;
  }
  tube(r, h, x, y, z, col, seg = 10, o = {}) { return this.lathe([[r, 0], [r, h], [r, h], [0, h]], seg, x, y, z, col, o); }
  ball(r, x, y, z, col, seg = 12, o = {}) { const L = []; for (let i = 0; i <= seg / 2; i++) { const a = -PI / 2 + i / (seg / 2) * PI; L.push([max(0, cos(a) * r), sin(a) * r * (o.flat || 1)]); } return this.lathe(L, seg, x, y, z, col, o); }
  // a round bar from a to b
  bar(a, b, r, col, seg = 7, o = {}) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), len = d.length(), m = this.m.clone(), q = new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).setPosition(A); this.m.multiply(q); this.nm.setFromMatrix4(this.m); this.lathe([[0, 0], [r, 0], [r, 0], [r, len], [r, len], [0, len]], seg, 0, 0, 0, col, o); this.m.copy(m); this.nm.setFromMatrix4(m); return this; }
  // a flat round plate that looks to +z
  disc(r, x, y, z, col, seg = 20, o = {}) { const k = this.put(x, y, z, 0, 0, 1, col, o.kind || 0, o.lamp || 0, .5, .5), L = []; for (let i = 0; i <= seg; i++) { const a = i / seg * PI * 2, s = -sin(a), e = cos(a); L.push(this.put(x + s * r, y + e * r * (o.flat || 1), z, 0, 0, 1, col, o.kind || 0, o.lamp || 0, .5 + s * .5, .5 + e * .5)); } for (let i = 1; i <= seg; i++) this.tri(k, L[i - 1], L[i]); return this; }
  // a flat shape that looks to +z, thick d behind it. L: [x, y] counter-clockwise
  plate(L, z, d, col, o = {}) {
    const f = T.ShapeUtils.triangulateShape(L.map(q => new T.Vector2(...q)), []), k = L.map(([x, y]) => this.put(x, y, z, 0, 0, 1, col, o.kind || 0, o.lamp || 0, x, y)); for (const [a, b, e] of f) this.tri(k[a], k[b], k[e]);
    if (d) for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length]; this.quad([[a[0], a[1], z - d], [b[0], b[1], z - d], [b[0], b[1], z], [a[0], a[1], z]], o.side || col, o.sideKind || 0); } return this;
  }
  // a roof with two slopes; the ridge runs along x. w, d: the walls below; h: how high; o.out: how far it sticks out, o.wall: colour of the triangle at both ends
  gable(w, d, h, x, y, z, col, o = {}) {
    const e = o.out ?? .45, t = o.thick ?? .16, W = w / 2 + (o.side ?? .35), D = d / 2, sl = h / D, len = hypot(D + e, (D + e) * sl), a = Math.atan(sl);
    for (const s of [1, -1]) this.at(x, y + h, z, s > 0 ? 0 : PI, k => k.at(0, 0, 0, 0, q => { q.box(W * 2, t, len, 0, 0, len / 2 - .02, col, { kind: TILES, bev: .04 }); q.box(W * 2 + .06, t + .05, .1, 0, -.05, len - .02, o.trim || '#fffaf0', { bev: .03 }); for (const i of [-1, 1]) q.box(.12, t + .1, len, i * (W + .02), -.07, len / 2, o.trim || '#fffaf0', { bev: .03 }); }, a));
    this.at(x, y + h, z, 0, k => k.box(W * 2 + .08, .14, .34, 0, .06, 0, o.ridge || o.trim || col, { bev: .06 }));
    if (o.wall) for (const s of [1, -1]) this.at(x, y, z, s * PI / 2, k => k.plate([[-D, 0], [D, 0], [0, h]], w / 2 - .003, 0, o.wall, { kind: o.kind || 0 })); return this;
  }
  // a roof with four slopes
  hip(w, d, h, x, y, z, col, o = {}) {
    const e = o.out ?? .45, W = w / 2 + e, D = d / 2 + e, r = max(0, W - D * (o.steep ?? 1)), q = [[-W, 0, D], [W, 0, D], [W, 0, -D], [-W, 0, -D]].map(p => [p[0] + x, y, p[2] + z]), a = [x - r, y + h, z], b = [x + r, y + h, z];
    this.quad([q[0], q[1], b, a], col, TILES); this.quad([q[2], q[3], a, b], col, TILES); for (const [i, j, k] of [[1, 2, b], [3, 0, a]]) this.quad([q[i], q[j], k, k], col, TILES);
    this.box(W * 2 + .04, .2, D * 2 + .04, x, y - .2, z, o.trim || '#fffaf0', { bev: .05 }); for (const [p, k] of [[q[0], a], [q[1], b], [q[2], b], [q[3], a]]) this.bar([p[0], p[1] + .02, p[2]], [k[0], k[1] + .02, k[2]], .075, o.ridge || col, 6); if (r > .05) this.bar([a[0], a[1] + .02, z], [b[0], b[1] + .02, z], .085, o.ridge || col, 6); return this;
  }
  // a window on a wall that looks to +z: x its middle, y its lower edge, z the wall
  window(x, y, z, w, h, o = {}) {
    const f = o.frame || '#fffdf6', t = o.t ?? .11; this.quad([[x - w / 2, y, z + .02], [x + w / 2, y, z + .02], [x + w / 2, y + h, z + .02], [x - w / 2, y + h, z + .02]], o.glass || '#5f9fc0', GLASS, o.lamp || 0, [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => [a + (o.curtain === false ? 4 : 0), b]));
    for (const s of [-1, 1]) this.box(t, h + t * 2, .13, x + s * (w / 2 + t / 2 - .02), y - t, z + .055, f, { bev: .025 }); this.box(w + t, t, .13, x, y + h - .02, z + .055, f, { bev: .025 }); this.box(w + t * 2 + .16, .1, .26, x, y - .1, z + .11, o.sill || f, { bev: .03 });
    const [a, b] = o.bars || [1, 1], g = .045; for (let i = 1; i <= a; i++) this.box(g, h, .05, x - w / 2 + w * i / (a + 1), y, z + .04, f, { bev: 0 }); for (let i = 1; i <= b; i++) this.box(w, g, .05, x, y + h * i / (b + 1) - g / 2, z + .042, f, { bev: 0 });
    if (o.shutters) for (const s of [-1, 1]) { const X = x + s * (w / 2 + t + w * .24); this.box(w * .44, h + .1, .07, X, y - .05, z + .035, o.shutters, { bev: .025 }); for (const j of [.08, .54]) this.box(w * .30, h * .40, .03, X, y + h * j, z + .08, o.shutters, { bev: .012, kind: RIBS }); }
    if (o.flowers) this.flowerbox(x, y - .1, z + .12, w + .3, o.flowers); return this;
  }
  flowerbox(x, y, z, w, cols) { this.box(w, .26, .3, x, y - .24, z + .12, '#a8653a', { bev: .04 }); const n = Math.round(w / .16); for (let i = 0; i < n; i++) { const X = x - w / 2 + (i + .5) * w / n, q = (i * 7) % 5 / 5; this.ball(.12, X, y + .04, z + .12 + (q - .4) * .1, i % 2 ? '#4f9a35' : '#6cb43a', 6); this.ball(.085, X + .03, y + .13 + q * .06, z + .16 + (q - .4) * .14, cols[i % cols.length], 6); } return this; }
  geometry() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.C, 3)); g.setAttribute('kit', new T.Float32BufferAttribute(this.K, 4)); g.setIndex(this.I); return g; }
  mesh(mat, cast = true) { const o = new T.Mesh(this.geometry(), mat); o.castShadow = cast; o.receiveShadow = true; return o; }
}

// ---------- the one material. lamps: 16 numbers, see LAMP
export function material(o = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, ...o }), lamps = m.userData.lamps = { value: new Array(16).fill(0) }; m.userData.L = new Proxy({}, { set: (_, k, x) => (lamps.value[LAMP[k]] = x, true), get: (_, k) => lamps.value[LAMP[k]] });
  m.onBeforeCompile = s => {
    s.uniforms.uLamp = lamps; s.uniforms.uGlow = U.uGlow;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 kit;varying vec2 vS;varying vec3 vO;flat varying vec2 vKit;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=kit.zw;vKit=kit.xy;vO=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vS;varying vec3 vO;flat varying vec2 vKit;uniform float uLamp[16],uGlow;float hi,ro,li;vec3 warmth;
float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float seam(float x,float w,float a){a=max(a,.0008);return 1.-smoothstep(w-a,w+a,abs(x));} // 1 on a line of half width w; a: size of a pixel
float soft(float a,float s){return 1.-smoothstep(.18*s,.55*s,a);} // small patterns fade out when they get smaller than a pixel`).replace('#include <color_fragment>', `#include <color_fragment>
{int k=int(vKit.x+.5);vec2 q=vS,px=fwidth(q);float a=max(px.x,px.y),ax=px.x,ay=px.y;hi=0.;ro=roughness;li=0.;vec3 c=diffuseColor.rgb;float big=n2(vO.xz*.7+vO.y*.6)-.5;
if(k==1){vec2 b=vec2(.44,.17);float r=floor(q.y/b.y);q.x+=mod(r,2.)*b.x*.5;vec2 i=vec2(floor(q.x/b.x),r),f=q-(i+.5)*b;float e=max(seam(abs(f.x)-b.x*.5,.013,ax)*soft(ax,.26),seam(abs(f.y)-b.y*.5,.013,ay)*soft(ay,.13));c*=.90+.22*h1(i)*soft(a,.3)+.03;c=mix(c,mix(c,vec3(.86,.80,.72),.50),e);hi=-e*.014;}
else if(k==2){vec2 b=vec2(.40,.34);float r=floor(q.y/b.y);q.x+=mod(r,2.)*b.x*.5;vec2 i=vec2(floor(q.x/b.x),r),f=q/b-i;float s=soft(a,.22),e=seam(min(f.x,1.-f.x)*b.x,.010,ax)*soft(ax,.3);s=soft(ay,.26);c*=.86+.26*h1(i)*soft(a,.4)+.04;c*=1.-.42*e;c*=mix(1.,mix(.62,1.05,smoothstep(.0,.22,1.-f.y)),s);}
else if(k==3){float b=.27,f=fract(q.y/b);float s=soft(ay,.2);c*=mix(.985,mix(.68,1.02,smoothstep(.0,.16,1.-f)),s);}
else if(k==4){vec2 b=vec2(.92);vec2 i=floor(q/b),f=q-(i+.5)*b;float e=max(seam(abs(f.x)-b.x*.5,.014,ax)*soft(ax,.3),seam(abs(f.y)-b.y*.5,.014,ay)*soft(ay,.3));c*=.95+.10*h1(i);c*=1.-.30*e;c*=.97+.08*n2(q*5.);hi=-e*.015;}
else if(k==5){float s=soft(a,.10);c*=.94+.16*(h1(floor(q*22.))-.5)*s+.14*n2(q*1.3)+.10*(n2(q*7.)-.5);ro=.95;}
else if(k==6){float b=.30;float i=floor(q.x/b),f=fract(q.x/b);float e=seam(min(f,1.-f)*b,.010,a)*soft(a,.12);c*=.90+.18*h1(vec2(i,3.));c*=.93+.14*n2(vec2(q.x*14.,q.y*1.2+i*9.));c*=1.-.45*e;hi=-e*.02;}
else if(k==9){float b=.12,f=fract(q.y/b);float s=soft(a,.06);c*=mix(1.,.86+.2*sin(f*6.283),s*.8);hi=sin(f*6.283)*.012*s;}
else if(k==10){vec2 b=vec2(.95,.46);float r=floor(q.y/b.y);q.x+=mod(r,2.)*b.x*.5;vec2 i=vec2(floor(q.x/b.x),r),f=q-(i+.5)*b;float e=max(seam(abs(f.x)-b.x*.5,.022,ax)*soft(ax,.4),seam(abs(f.y)-b.y*.5,.022,ay)*soft(ay,.3));c*=.88+.20*h1(i)*soft(a,.5);c*=.94+.12*n2(q*4.);c*=1.-.34*e;hi=-e*.035;}
if(k==7){bool cur=q.x<2.;q.x=fract(q.x*.999);vec3 deep=c*vec3(.30,.36,.42),up=c*1.05;c=mix(deep,up,smoothstep(.1,1.05,q.y+.18*sin(q.x*5.+vO.x+vO.z)));float w=abs(q.x-.5),e=cur?smoothstep(.27,.30,w+.05*q.y*q.y-.02*(1.-q.y)):0.;float fold=.82+.18*sin(q.x*70.);c=mix(c,vec3(.95,.90,.80)*fold,e*.80);ro=.12+.6*e;float on=uLamp[int(vKit.y+.5)];li=on*(.80+.25*n2(vec2(q.x*3.+vO.x,q.y*2.)));vec3 warm=mix(vec3(1.,.70,.30),vec3(.95,.46,.16)*fold,e*.85)*(.62+.45*q.y);c=mix(c,warm*.35,on*.92);diffuseColor.rgb=c;warmth=warm;}
else if(k==8){float on=uLamp[int(vKit.y+.5)];li=on*1.7;c*=mix(vKit.y>6.5&&vKit.y<7.5?.85:.22,1.,on);ro=.35;diffuseColor.rgb=c;}
else{c*=1.+big*.10;float low=1.-smoothstep(.0,.9,vO.y);if(k!=4&&k!=5)c*=1.-.16*low*step(-.5,vO.y);diffuseColor.rgb=c;}
}`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=ro;').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{vec2 d=vec2(dFdx(hi),dFdy(hi));if(abs(d.x)+abs(d.y)>0.){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float t=dot(sx,r1)*faceDirection;vec3 g=sign(t)*(d.x*r1+d.y*r2);normal=normalize(abs(t)*normal-g);}}`)
      .replace('#include <emissivemap_fragment>', '{int k=int(vKit.x+.5);if(k==7)totalEmissiveRadiance+=warmth*li*.80;else if(k==8)totalEmissiveRadiance+=diffuseColor.rgb*li;}');
  }; m.customProgramCacheKey = () => 'kit'; return m;
}
