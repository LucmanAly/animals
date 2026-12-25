// The way to long, long ago: the light that turns slowly in the time tunnel, and the gate that one sees on the map and from the top of the mountain.
// The gate is not drawn in the places on the ring: the jungle has no triangle to spare. The tunnel itself is in past.js.
import * as T from 'three';
import { U, ease } from '../core.js';
import { TRACK, STEP } from './land.js';
const { sin, cos, PI } = Math, V = (x, y, z) => new T.Vector3(x, y, z);
export const WAY = STEP / 2, GATE = 87; // where the gate stands on the map: between the farm and the desert, with its front to the sea

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches ? .2 : 1;
// k: 0 = today, blue. 1 = long ago, green and gold. a: round the tunnel, 0 to 1. l: along it. Slow and soft, nothing flashes
const LOOK = `uniform vec2 t;uniform float n;float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p,float w){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float x0=mod(i.x,w),x1=mod(i.x+1.,w);return mix(mix(h1(vec2(x0,i.y)),h1(vec2(x1,i.y)),f.x),mix(h1(vec2(x0,i.y+1.)),h1(vec2(x1,i.y+1.)),f.x),f.y);}
vec3 look(float a,float l,float k){float s=t.x*${calm.toFixed(2)},c=a*6.28318;float w=.5+.5*sin(c*2.+l*.34-s*.55),v=.5+.5*sin(c*3.-l*.21+s*.38+1.7*w);float m=n2(vec2(a*10.+l*.12,l*.16-s*.30),10.)*.6+n2(vec2(a*22.+l*.2,l*.42-s*.5),22.)*.4;
vec3 A=mix(vec3(.13,.20,.62),vec3(.25,.55,.95),w),B=mix(vec3(.10,.42,.34),vec3(.62,.72,.28),w);A=mix(A,vec3(.62,.50,.98),v*.55);B=mix(B,vec3(1.,.76,.36),v*.60);vec3 q=mix(A,B,k);q+=(m-.45)*.42*mix(vec3(.8,.9,1.),vec3(1.,.95,.6),k);
vec2 g=vec2(a*36.,l*.55-s*.7),i=floor(g);float e=h1(vec2(mod(i.x,36.),i.y));vec2 f=fract(g)-.5;float star=step(.86,e)*smoothstep(.34,.0,length(f*vec2(1.,1.)))*(.55+.45*sin(s*.9+e*40.));q+=star*mix(vec3(.75,.88,1.),vec3(1.,.93,.65),k)*.8;return q*mix(1.,.72,n);}`;
export const swirl = (vertex, body, more = {}, set = {}) => { const m = new T.ShaderMaterial({ uniforms: { t: U.uWind, n: { value: 0 }, ...more }, toneMapped: false, vertexShader: vertex, fragmentShader: `${LOOK}${body}`, ...set }); return m; };
// a round window of light that fills a gate of radius R: one looks down the tunnel. k: which end it shows
export function light(R, k) {
  const g = new T.CircleGeometry(R, 48), m = swirl('varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', `varying vec2 p;uniform float k,o,R;void main(){float q=length(p)/R,a=atan(p.y,p.x)/6.28318+.5;vec3 c=look(a,5.5/(q+.16),k);c=mix(mix(vec3(.88,.94,1.),vec3(1.,.96,.78),k),c,smoothstep(.02,.62,q));c+=smoothstep(.80,1.,q)*.22;gl_FragColor=vec4(c,o);}`, { k: { value: k }, o: { value: 1 }, R: { value: R } }, { transparent: true, depthWrite: true });
  const o = new T.Mesh(g, m); o.userData.u = m.uniforms; return o;
}
// the gate on the map: the hill with the arch of old stones, its light, sand before it, and rails that lead in from the railway of the island
export function wayFar(geo, mat) {
  const g = new T.Group(), s = .98, gate = new T.Mesh(geo.iGate, mat), at = (a, q, y) => V(sin(a) * q, y, cos(a) * q); gate.castShadow = gate.receiveShadow = true; const hill = new T.Group(); hill.add(gate); hill.position.copy(at(WAY, GATE, .1)); hill.rotation.y = WAY; hill.scale.setScalar(s); const lit = light(3.6, 1); lit.position.set(0, 1.35, 2.6); hill.add(lit); g.add(hill);
  const d = PI / 180, path = new T.CatmullRomCurve3([[8, TRACK, .3], [13, TRACK + .8, .3], [18.5, TRACK + 6, .28], [22.5, TRACK + 13.5, .3], [26, TRACK + 18.6, .3], [29.0, TRACK + 18.4, .3], [30, TRACK + 14.5, .3], [30, TRACK + 9, .3]].map(([a, q, y]) => at(a * d, q, y)), false, 'centripetal'), n = 54, P = [], K = [], I = [];
  const put = (v, c) => { P.push(v.x, v.y, v.z); K.push(c.r, c.g, c.b); return P.length / 3 - 1; }, band = (w, y, col, off = 0) => { const c = new T.Color(col); let old = null; for (let i = 0; i <= n; i++) { const p = path.getPointAt(i / n), t = path.getTangentAt(i / n), x = V(t.z, 0, -t.x).normalize(), b = [put(p.clone().addScaledVector(x, off + w).add(V(0, y, 0)), c), put(p.clone().addScaledVector(x, off - w).add(V(0, y, 0)), c)]; if (old) I.push(old[0], b[0], old[1], old[1], b[0], b[1]); old = b; } };
  band(1.75, .0, '#cdb98f'); band(.16, .22, '#dfe4ea', .62); band(.16, .22, '#dfe4ea', -.62); { const c = new T.Color('#7d5a3e'); for (let i = 0; i < 74; i++) { const p = path.getPointAt((i + .5) / 74), t = path.getTangentAt((i + .5) / 74), x = V(t.z, 0, -t.x).normalize(), k = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => put(p.clone().addScaledVector(x, a * 1.05).addScaledVector(t, b * .2).add(V(0, .1, 0)), c)); I.push(k[2], k[0], k[3], k[3], k[0], k[1]); } }
  // a round piece of beach, so that the rails do not lie in the water
  { const m = at(25.5 * d, 95.5, 0), top = new T.Color('#f0dba4'), low = new T.Color('#c9b98c'), A = 40, rs = [[0, .12, top], [7.4, .12, top], [9.6, -.7, top], [12.5, -4.5, low]].map(([q, y, c]) => { const L = []; for (let i = 0; i <= A; i++) { const a = i / A * PI * 2, w = 1 + .05 * sin(a * 3 + 1); L.push(put(V(m.x + sin(a) * q * w, y, m.z + cos(a) * q * w), c)); } return L; }); for (let j = 1; j < rs.length; j++) for (let i = 1; i <= A; i++) I.push(rs[j - 1][i - 1], rs[j][i - 1], rs[j][i], rs[j - 1][i - 1], rs[j][i], rs[j - 1][i]); }
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setAttribute('color', new T.Float32BufferAttribute(K, 3)); b.setIndex(I); b.computeVertexNormals(); const way = new T.Mesh(b, new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: T.DoubleSide })); way.receiveShadow = true; g.add(way);
  for (const [x, z, k] of [[-7.6, 5.6, 1.1], [8.4, 4.4, 1.3], [-10.4, .6, .9], [10.6, -1.0, 1.0]]) if (geo.iPalm) { const o = new T.Mesh(geo.iPalm, mat); o.position.set(x, -.3, z); o.scale.setScalar(k); hill.add(o); }
  g.userData.tick = night => { lit.userData.u.n.value = night * .4; }; g.name = 'way'; return g;
}
