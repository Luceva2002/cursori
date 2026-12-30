// Voice orbs: balls of real stuff for voice assistants.
// Glass, fur, spikes, jelly, light... each one has four states:
// idle, listening, thinking, speaking, and moves with the loudness of a voice.
//
//   import { voiceOrb } from 'opensuite/orbs'
//   const orb = voiceOrb(element, { design: 'fur' })
//   orb.state('listening')
//   orb.level(0.6)        // 0..1, the loudness of the voice (optional)
//   orb.stop()
//
// In React: <VoiceOrb design="fur" state="listening" />, see VoiceOrb.jsx.
// Needs three.js.

import * as THREE from 'three';

const TAU = Math.PI * 2;
const GOLD = Math.PI * (3 - Math.sqrt(5));
const MAX = 1024; // largest orb, in device pixels

export const STATES = ['idle', 'listening', 'thinking', 'speaking'];

// ---------- small maths ----------

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const ease = (x) => x * x * (3 - 2 * x);

// Smooth value noise, 0..1.
function noise(x, y = 0) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = ease(x - xi), yf = ease(y - yi);
  const h = (a, b) => hash(a * 57 + b * 131);
  const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
}

// A stand-in for a voice when no real level is given: phrases, syllables, pauses.
export function fakeVoice(t, seed = 0) {
  // an unhurried speaker: long phrases, under three syllables a second, a steady tone
  const phrase = clamp((noise(t * 0.5 + seed * 10, 3.1) - 0.12) * 5);
  const syllable = 0.38 + 0.62 * Math.pow(Math.abs(Math.sin(t * 8.4 + seed + 1.4 * noise(t * 1.1, seed))), 1.3);
  const grit = 0.75 + 0.25 * noise(t * 5, seed + 7);
  return clamp(phrase * syllable * grit * 0.95);
}

// Points spread evenly on a sphere, in a shuffled order so that any first part is still even.
function spread(n, seed = 1) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * GOLD;
    pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(hash(i * 1.71 + seed) * (i + 1));
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }
  return pts;
}

// ---------- one renderer for every orb ----------

let shared = null;

// A softbox: bright in the middle, fading to nothing at its edges.
function panel(scene, w, h, at, power, tint = 0xffffff) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.ShaderMaterial({
      uniforms: { uC: { value: new THREE.Color(tint).multiplyScalar(power) } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 uC; varying vec2 vUv; void main() { vec2 p = abs(vUv * 2.0 - 1.0); gl_FragColor = vec4(uC * smoothstep(1.0, 0.45, p.x) * smoothstep(1.0, 0.45, p.y), 1.0); }',
      blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    }),
  );
  m.position.set(...at);
  m.lookAt(0, 0, 0);
  scene.add(m);
}

const step = (a, b, x) => ease(clamp((x - a) / (b - a)));

// A small photo studio, used as the reflection of every shiny orb: a dark sky, a lit floor with a horizon,
// soft boxes, and a warm and a cool card so that a mirror has something to show.
function studio() {
  const s = new THREE.Scene();
  const geo = new THREE.SphereGeometry(30, 96, 48);
  const col = [];
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 30, z = p.getZ(i) / 30;
    const sky = 0.02 + 0.5 * Math.pow(clamp(y * 0.5 + 0.5), 2.2);
    const fl = step(0.02, -0.25, y), lit = (0.4 + 0.6 * step(-1, 0.3, z)) * (0.45 + 0.55 * step(-0.9, -0.05, y));
    const glow = 0.3 * Math.exp(-Math.pow(y / 0.07, 2)); // the horizon
    col.push(sky + (0.15 * lit - sky) * fl + glow, sky + (0.139 * lit - sky) * fl + glow, sky * 1.05 + (0.128 * lit - sky * 1.05) * fl + glow);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  s.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  panel(s, 11, 7, [-8, 10, 7], 10);             // key light, upper left
  panel(s, 3, 14, [13, 1, 3], 5);               // strip, right
  panel(s, 3, 3, [6, 8, 9], 6);                 // small window
  panel(s, 9, 5, [3, 6, -13], 5, 0xdfe8ff);     // rim, behind
  panel(s, 4, 9, [-13, -2, 4], 2.2, 0xff9a55);  // warm card, low left
  panel(s, 5, 10, [11, 3, -8], 2.2, 0x5a9cff);  // cool card, back right
  return s;
}

function gl() {
  if (shared) return shared;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.setSize(MAX, MAX, false);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setScissorTest(true);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(studio(), 0.02).texture;
  pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 30);
  camera.position.set(0, 0, 5.9);
  shared = { renderer, env, camera };
  return shared;
}

// ---------- shader pieces ----------

const WOB = /* glsl */ `
float wob(vec3 p, float f, float t) {
  return sin(p.x * f + t) * sin(p.y * f * 1.17 - t * 0.8 + 1.3) * sin(p.z * f * 0.93 + t * 1.1 + 2.1)
       + 0.5 * sin(p.y * f * 1.9 + p.x * f * 0.7 + t * 1.7);
}
`;

// A sphere that wobbles: two layers of slow waves pushed along the normal.
const BLOB = /* glsl */ `
uniform float uA1, uT1, uF1, uA2, uT2, uF2, uDent, uRing, uRingT, uTwist;
` + WOB + /* glsl */ `
vec3 blobPos(vec3 p) {
  vec3 n = normalize(p);
  // thinking winds the lumps into a spiral
  float a = uTwist * n.y, ca = cos(a), sa = sin(a);
  vec3 q = vec3(ca * n.x + sa * n.z, n.y, ca * n.z - sa * n.x);
  float d = uA1 * wob(q, uF1, uT1) * 0.66 + uA2 * wob(q.zxy, uF2, uT2) * 0.66;
  // the side that faces the viewer: a dimple while listening, rings running outward while speaking
  float f = dot(n, normalize(vec3(0.0, 0.0, 1.0) * mat3(modelViewMatrix)));
  d -= uDent * smoothstep(0.5, 1.0, f);
  float th = acos(clamp(f, -1.0, 1.0));
  d += uRing * sin(th * 6.0 - uRingT) * smoothstep(-0.5, 0.5, f) * smoothstep(0.05, 0.5, th);
  return p * (1.0 + d);
}
vec3 blobNormal(vec3 p) {
  vec3 n = normalize(p);
  float r = length(p);
  vec3 a = abs(n.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 tg = normalize(cross(a, n)), bt = cross(n, tg);
  vec3 p0 = blobPos(p), p1 = blobPos(normalize(n + tg * 0.012) * r), p2 = blobPos(normalize(n + bt * 0.012) * r);
  return normalize(cross(p1 - p0, p2 - p0));
}
`;

// The same studio as the reflections, written as a function of direction.
const ROOM = /* glsl */ `
float box(vec3 d, vec3 at, vec2 size) {
  vec3 k = normalize(at);
  vec3 kx = normalize(cross(vec3(0.0, 1.0, 0.0), k)), ky = cross(k, kx);
  float dk = dot(d, k);
  vec2 p = vec2(dot(d, kx), dot(d, ky)) / max(dk, 0.001);
  return step(0.0, dk) * smoothstep(size.x, size.x * 0.45, abs(p.x)) * smoothstep(size.y, size.y * 0.45, abs(p.y));
}
vec3 room(vec3 d) {
  float sky = 0.02 + 0.5 * pow(clamp(d.y * 0.5 + 0.5, 0.0, 1.0), 2.2);
  vec3 c = mix(vec3(sky, sky, sky * 1.05), vec3(0.15, 0.139, 0.128) * (0.4 + 0.6 * smoothstep(-1.0, 0.3, d.z)) * (0.45 + 0.55 * smoothstep(-0.9, -0.05, d.y)), smoothstep(0.02, -0.25, d.y));
  c += 0.3 * exp(-pow(d.y / 0.07, 2.0));
  c += 10.0 * box(d, vec3(-8.0, 10.0, 7.0), vec2(0.42, 0.27));
  c += 5.0 * box(d, vec3(13.0, 1.0, 3.0), vec2(0.11, 0.52));
  c += 6.0 * box(d, vec3(6.0, 8.0, 9.0), vec2(0.11, 0.11));
  c += 5.0 * vec3(0.87, 0.91, 1.0) * box(d, vec3(3.0, 6.0, -13.0), vec2(0.31, 0.17));
  c += 2.2 * vec3(1.0, 0.6, 0.33) * box(d, vec3(-13.0, -2.0, 4.0), vec2(0.145, 0.33));
  c += 2.2 * vec3(0.35, 0.61, 1.0) * box(d, vec3(11.0, 3.0, -8.0), vec2(0.18, 0.36));
  return c;
}
`;

// Vertex shader of every hand-written surface: a wobbling ball that hands the fragment its normal and position.
const SOFT_VERT = BLOB + /* glsl */ `
varying vec3 vN, vPv, vC, vO;
void main() {
  vO = normalize(position);
  vec3 p = blobPos(position);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vN = normalize(normalMatrix * blobNormal(position));
  vPv = mv.xyz;
  vC = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  gl_Position = projectionMatrix * mv;
}`;

const HEAD = WOB + ROOM + /* glsl */ `
uniform float uTime;
varying vec3 vN, vPv, vC, vO;
const vec3 KEY = vec3(-0.44, 0.69, 0.57);
`;
const SETUP = /* glsl */ `
  vec3 N = normalize(vN), V = normalize(-vPv);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 R = reflect(-V, N);
  float F = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
`;
const LIT = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;
// For see-through surfaces drawn as light added over what is behind: never brighter than opaque.
const SOLID = /* glsl */ `
  gl_FragColor.a = max(gl_FragColor.a, max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)));
`;
const CLEAR = {
  transparent: true, depthWrite: false,
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
};

function blobUniforms(f1 = 1.6, f2 = 4.6) {
  return {
    uA1: { value: 0 }, uT1: { value: 0 }, uF1: { value: f1 }, uA2: { value: 0 }, uT2: { value: 0 }, uF2: { value: f2 },
    uDent: { value: 0 }, uRing: { value: 0 }, uRingT: { value: 0 }, uTwist: { value: 0 },
  };
}

function wobbly(material, u, dress) {
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'varying vec3 vOb;\n' + BLOB + sh.vertexShader
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = blobNormal(position);')
      .replace('#include <begin_vertex>', 'vec3 transformed = blobPos(position);\nvOb = normalize(position);');
    sh.fragmentShader = 'varying vec3 vOb;\n' + sh.fragmentShader;
    dress?.fn(sh);
  };
  material.customProgramCacheKey = () => 'wobbly' + (dress?.key || '');
  return material;
}

// How a wobbling surface answers the four states.
function wobble(u, c, gain = 1, pace = 1, fine = 0) {
  // idle drifts in slow lumps; listening goes quiet and dents toward the voice; thinking twists; speaking sends rings out
  const g = Math.min(gain, 1.4);
  u.uT1.value += c.dt * pace * (1.1 * c.i + 1.4 * c.l + 2.2 * c.k + 2.4 * c.s);
  u.uT2.value += c.dt * pace * (2 * c.i + 3 * c.l + 5 * c.k + 7 * c.s);
  u.uA1.value = gain * (0.065 * c.i + (0.015 + 0.04 * c.lv) * c.l + 0.07 * c.k + (0.03 + 0.09 * c.env) * c.s);
  u.uA2.value = fine < 0 ? 0 : fine + gain * (0.008 * c.i + 0.015 * c.lv * c.l + 0.012 * c.k + 0.05 * c.hit * c.s);
  u.uDent.value = g * (0.05 + 0.12 * c.lv) * c.l;
  u.uRing.value = g * (0.005 + 0.03 * c.lv) * c.s;
  u.uRingT.value = c.t * 12;
  u.uTwist.value = c.k * 0.9 * Math.sin(c.t * 2.2);
}
// Everything leans in a little while listening and swells while speaking.
const breathe = (c) => 1 + c.i * 0.015 * Math.sin(c.t * 1.3) + c.l * (-0.07 + 0.09 * c.lv) + c.s * 0.04 * c.lv;

const ball = (segments = 128) => new THREE.SphereGeometry(1, segments, Math.round(segments * 0.75));
const rgb = (hex) => ({ value: new THREE.Color(hex) });

// A ball with a surface written by hand. `frag` is the body of main().
function painted(frag, uniforms = {}, o = {}) {
  const u = { ...blobUniforms(o.f1, o.f2), uTime: { value: 0 }, ...uniforms };
  const mesh = new THREE.Mesh(ball(o.segments || 128), new THREE.ShaderMaterial({
    uniforms: u, vertexShader: SOFT_VERT,
    fragmentShader: HEAD + (o.pars || '') + 'void main() {' + SETUP + frag + (o.raw ? '\n#include <colorspace_fragment>\n' : LIT) + (o.clear ? SOLID : '') + '}',
    ...(o.clear ? CLEAR : {}),
  }));
  return { mesh, u };
}

// A ball of one standard material that wobbles.
function blob(material, o = {}) {
  const u = blobUniforms(o.f1, o.f2);
  const mesh = new THREE.Mesh(ball(), wobbly(material, u, o.dress));
  const group = new THREE.Group();
  group.add(mesh);
  return {
    group,
    update(c) {
      wobble(u, c, o.gain || 1, o.pace || 1, o.fine || 0);
      mesh.rotation.y = c.spin * 0.4;
      mesh.rotation.x = 0.2 * Math.sin(c.spin * 0.3);
      mesh.rotation.z = (o.sway || 0) * Math.sin(c.t * 1.25 + c.seed);
      const b = (o.size || 0.95) * breathe(c);
      // o.squish: a soft thing that sits flat and gives under the voice
      const q = o.squish ? o.squish * (0.35 + c.env * c.s + 0.6 * c.lv * c.l) : 0;
      group.scale.set(b * (1 + 0.55 * q), b * (1 - q), b * (1 + 0.55 * q));
      o.each?.(c, material, mesh);
    },
  };
}

// A hand-painted ball as a whole orb.
function paintedOrb(frag, uniforms, o = {}) {
  const p = painted(frag, uniforms, o);
  const group = new THREE.Group();
  group.add(p.mesh);
  return {
    group, u: p.u, mesh: p.mesh,
    update(c) {
      wobble(p.u, c, o.gain || 1);
      p.u.uTime.value = c.t;
      p.mesh.rotation.y = c.spin * (o.turn ?? 0.4);
      group.scale.setScalar((o.size || 0.95) * breathe(c));
      o.each?.(c, p.u, p.mesh);
    },
  };
}

// Thin strands planted on a ball: fur when there are thousands, spines when there are hundreds.
function strands(o) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(o.body, 48, 32),
    new THREE.MeshStandardMaterial({ color: o.bodyColor, roughness: 0.9 }),
  );
  group.add(body);

  const geo = new THREE.CylinderGeometry(o.tipWidth || 0, 1, 1, o.sides || 4, 4, !o.tipWidth);
  geo.translate(0, 0.5, 0);
  const u = {
    uPuff: { value: 1 }, uThick: { value: o.thick }, uTime: { value: 0 }, uJitter: { value: 0 }, uWave: { value: 0 },
    uWind: { value: new THREE.Vector3() }, uRoot: rgb(o.root), uTip: rgb(o.tip),
    uEdge: { value: new THREE.Vector2(...o.edge) },
  };
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: o.rough ?? 0.85, envMapIntensity: o.env ?? 0.5 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = /* glsl */ `
      attribute float aLen; attribute float aRnd; attribute vec3 aDir;
      uniform float uPuff, uThick, uTime, uJitter, uWave; uniform vec3 uWind;
      varying float vH;
      ` + sh.vertexShader.replace('#include <begin_vertex>', /* glsl */ `
      float h = position.y; vH = h;
      float ripple = sin(aDir.y * 5.0 + atan(aDir.z, aDir.x) * 2.0 - uTime * 3.0);
      float len = aLen * uPuff * (1.0 + uWave * ripple);
      vec3 transformed = vec3(position.x * uThick, h * len, position.z * uThick);
      vec3 wl = transpose(mat3(instanceMatrix)) * uWind;
      float ph = dot(aDir, vec3(3.0, 5.0, 2.0)) + 0.3 * aRnd;
      vec2 sway = vec2(sin(uTime * 2.3 + ph), cos(uTime * 1.9 + ph * 1.3)) * uJitter;
      transformed.xz += (wl.xz + sway) * h * h * len;
      `);
    sh.fragmentShader = /* glsl */ `
      uniform vec3 uRoot, uTip; uniform vec2 uEdge; varying float vH;
      ` + sh.fragmentShader.replace('#include <color_fragment>', /* glsl */ `
      #include <color_fragment>
      diffuseColor.rgb *= mix(uRoot, uTip, smoothstep(uEdge.x, uEdge.y, vH));
      `);
  };
  mat.customProgramCacheKey = () => 'strands';

  const mesh = new THREE.InstancedMesh(geo, mat, o.count);
  const pts = spread(o.count, o.seed || 3);
  const lens = new Float32Array(o.count), rnd = new Float32Array(o.count), dirs = new Float32Array(o.count * 3);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  pts.forEach((n, i) => {
    dir.set(hash(i * 3.3) - 0.5, hash(i * 5.1 + 2) - 0.5, hash(i * 7.9 + 4) - 0.5).multiplyScalar(o.tilt * 2).add(n).normalize();
    q.setFromUnitVectors(up, dir);
    m.compose(n.clone().multiplyScalar(o.body * 0.96), q, one);
    mesh.setMatrixAt(i, m);
    lens[i] = o.len[0] + (o.len[1] - o.len[0]) * hash(i * 2.7 + 9);
    rnd[i] = hash(i * 9.3 + 1);
    dirs.set([n.x, n.y, n.z], i * 3);
  });
  geo.setAttribute('aLen', new THREE.InstancedBufferAttribute(lens, 1));
  geo.setAttribute('aRnd', new THREE.InstancedBufferAttribute(rnd, 1));
  geo.setAttribute('aDir', new THREE.InstancedBufferAttribute(dirs, 3));
  mesh.frustumCulled = false;
  group.add(mesh);
  return { group, mesh, u };
}

// A ball covered in spikes: lively red ones or slow ferrofluid. Each spike has a blunt tip and a foot that
// flows into the ball, and is darker toward its root, where the light does not reach.
function spiky(o) {
  const group = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({ ...o.material, vertexColors: true });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.56, 64, 48), new THREE.MeshPhysicalMaterial({ ...o.material }));
  core.material.color.multiplyScalar(0.4);
  group.add(core);
  const N = o.count;
  const profile = [[1.5, -0.04], [1.12, 0.03], [0.86, 0.14], [0.62, 0.36], [0.4, 0.62], [0.24, 0.82], [0.15, 0.92], [0.09, 0.975], [0, 1]].map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(profile, 14);
  const shade = [];
  for (let i = 0; i < geo.attributes.position.count; i++) { const v = 0.4 + 0.6 * step(0, 0.55, geo.attributes.position.getY(i)); shade.push(v, v, v); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3));
  const mesh = new THREE.InstancedMesh(geo, mat, N);
  mesh.frustumCulled = false;
  const pts = spread(N, 5);
  const up = new THREE.Vector3(0, 1, 0);
  const qs = pts.map((n) => new THREE.Quaternion().setFromUnitVectors(up, n));
  const m = new THREE.Matrix4(), pos = new THREE.Vector3(), sc = new THREE.Vector3(), front = new THREE.Vector3(), inv = new THREE.Quaternion();
  group.add(mesh);
  return {
    group,
    update(c) {
      group.rotation.y = c.spin * 0.35;
      group.rotation.x = 0.25 * Math.sin(c.spin * 0.28);
      front.set(0, 0, 1).applyQuaternion(inv.copy(group.quaternion).invert()); // the side that faces the viewer
      for (let i = 0; i < N; i++) {
        const n = pts[i];
        const f = n.dot(front), th = Math.acos(clamp(f, -1, 1));
        const lon = Math.atan2(n.z, n.x);
        const roll = 0.5 + 0.5 * Math.sin(n.y * 4 + lon * 2 - c.t * o.pace);
        const wave = 0.5 + 0.5 * Math.sin(lon * 2 + n.y * 3 - c.spin * 3.2);
        const ring = 0.5 + 0.5 * Math.sin(th * (o.smooth ? 4 : 6) - c.t * (o.smooth ? 9 : 14)); // talking runs outward from the front
        const len = c.i * (0.16 + 0.32 * roll * roll)
          + c.l * ((o.smooth ? 0.16 : 0.08) + c.lv * (0.25 + 0.34 * (0.5 + 0.5 * Math.sin(th * 5 - c.t * 7))))
          + c.k * (0.1 + 0.5 * wave * wave)
          + c.s * (0.14 + c.lv * 0.74 * (0.75 * ring + 0.25 * noise(i * 0.83 + 7, c.t * 5)) + 0.12 * c.hit)
          + (o.smooth ? 0.1 * (0.5 + 0.5 * f) * (1 - c.i) - 0.22 * c.s * c.lv : 0);
        const w = o.width + 0.02 * hash(i);
        sc.set(w, len, w);
        pos.copy(n).multiplyScalar(0.5);
        m.compose(pos, qs[i], sc);
        mesh.setMatrixAt(i, m);
      }
      mesh.instanceMatrix.needsUpdate = true;
      group.scale.setScalar(breathe(c));
    },
  };
}

// A cluster of small balls around a core: glossy beads or a soft cloud.
function cluster(o) {
  const group = new THREE.Group();
  group.add(new THREE.Mesh(new THREE.SphereGeometry(o.core, 48, 32), new THREE.MeshStandardMaterial({ color: o.coreColor, roughness: 0.7 })));
  const N = o.count;
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 28, 20), new THREE.MeshPhysicalMaterial(o.material), N);
  mesh.frustumCulled = false;
  const pts = spread(N, 11);
  const size = pts.map((_, i) => o.size[0] + (o.size[1] - o.size[0]) * Math.pow(hash(i * 4.1 + 3), 1.6));
  const col = new THREE.Color();
  pts.forEach((_, i) => mesh.setColorAt(i, col.setHex(o.palette[Math.floor(hash(i * 6.7) * o.palette.length)])));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), sc = new THREE.Vector3();
  group.add(mesh);
  return {
    group,
    update(c) {
      for (let i = 0; i < N; i++) {
        const n = pts[i];
        const pop = noise(i * 0.9 + 3, c.t * 5.5);
        const lon = Math.atan2(n.z, n.x);
        const roll = 0.5 + 0.5 * Math.sin(n.y * 3 + lon - c.t * 2.2);
        const wave = Math.pow(0.5 + 0.5 * Math.sin(lon + n.y * 2 - c.spin * 3.5), 3);
        const grow = 1 + c.i * (-0.1 + 0.3 * roll) + c.l * (-0.22 + 0.55 * c.lv * (0.5 + 0.5 * n.z)) + c.k * (-0.15 + 0.55 * wave) + c.s * c.lv * 0.8 * (pop - 0.25);
        const out = o.radius * (1 + c.i * 0.05 * roll + c.s * c.lv * 0.24 * pop + c.k * 0.1 * wave);
        sc.setScalar(size[i] * grow);
        pos.copy(n).multiplyScalar(out);
        m.compose(pos, q, sc);
        mesh.setMatrixAt(i, m);
      }
      mesh.instanceMatrix.needsUpdate = true;
      group.rotation.y = c.spin * 0.4;
      group.rotation.x = 0.2 * Math.sin(c.spin * 0.3);
      group.scale.setScalar(o.scale * breathe(c));
    },
  };
}

// Soft bodies made of a few balls that melt into each other, drawn by marching a ray through them.
// `shade` is GLSL that sets `col` from pc (the point), N, V, R, ndv and F.
function melted(count, k, shade, uniforms = {}, pars = '', extra = '') {
  const B = Array.from({ length: count }, () => new THREE.Vector4());
  const mat = new THREE.ShaderMaterial({
    uniforms: { uB: { value: B }, uTime: { value: 0 }, ...uniforms },
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: ROOM + /* glsl */ `
      uniform vec4 uB[${count}]; uniform float uTime; ${pars}
      varying vec2 vP;
      const vec3 KEY = vec3(-0.44, 0.69, 0.57);
      float smin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
      float map(vec3 p) {
        float d = length(p - uB[0].xyz) - uB[0].w;
        for (int i = 1; i < ${count}; i++) d = smin(d, length(p - uB[i].xyz) - uB[i].w, ${k});
        ${extra}
        return d;
      }
      void main() {
        if (length(vP) > 1.55) discard;
        vec3 ro = vec3(vP, 2.0), rd = vec3(0.0, 0.0, -1.0);
        float t = 0.0, near = 100.0; vec3 pc = ro; bool hit = false;
        for (int i = 0; i < 48; i++) {
          vec3 p = ro + rd * t;
          float d = map(p);
          if (d < near) { near = d; pc = p; }
          if (d < 0.003) { hit = true; break; }
          t += d;
          if (t > 4.0) break;
        }
        float a = hit ? 1.0 : smoothstep(0.02, 0.0, near);
        if (a < 0.004) discard;
        vec2 e = vec2(0.004, 0.0);
        vec3 N = normalize(vec3(map(pc + e.xyy) - map(pc - e.xyy), map(pc + e.yxy) - map(pc - e.yxy), map(pc + e.yyx) - map(pc - e.yyx)));
        vec3 V = vec3(0.0, 0.0, 1.0);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float F = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
        vec3 R = reflect(-V, N);
        vec3 col;
        ${shade}
        gl_FragColor = vec4(col, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  });
  return { B, mat, mesh: new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), mat) };
}

// Colours that drift over a ball like northern lights.
const FLOW = /* glsl */ `
uniform vec3 uC1, uC2, uC3, uC4;
vec3 flow(vec3 o, float t) {
  vec3 p = o * 1.6;
  float a = wob(p, 1.0, t * 0.9), b = wob(p.yzx + 2.0, 1.4, -t * 1.1), c = wob(p.zxy * 1.3 - 1.0, 0.9, t * 0.7);
  vec3 col = mix(uC1, uC2, smoothstep(-0.6, 0.8, a));
  col = mix(col, uC3, smoothstep(-0.3, 0.9, b));
  return mix(col, uC4, smoothstep(0.1, 1.0, c) * 0.85);
}
`;

// ---------- the designs ----------
// Each one returns { group, update(c) }. The frame `c` carries:
//   c.t c.dt            seconds, and seconds since the last frame
//   c.i c.l c.k c.s     how much of idle, listening, thinking, speaking (they sum to 1)
//   c.lv                voice level 0..1
//   c.spin              a phase that runs faster while thinking
//   c.px c.side         size on screen in CSS pixels, and in device pixels

export const designs = {
  // A glass marble with a twist of colour inside. The twist is the voice.
  glass() {
    const group = new THREE.Group();
    const shell = painted(/* glsl */ `
      vec3 P = normalize(vPv - vC);
      vec3 refr = vec3(through(P, N, V, 1.40).r, through(P, N, V, 1.45).g, through(P, N, V, 1.51).b);
      float edge = pow(1.0 - ndv, 1.5);
      vec3 tint = mix(vec3(1.0), vec3(0.6, 0.95, 0.88), edge); // thick glass goes green toward the rim
      vec3 col = refr * tint * (1.0 - F) * 0.8 + min(room(R), vec3(6.0)) * F;
      float a = clamp(0.05 + F * 1.3 + edge * 0.3 + dot(col, vec3(0.3333)) * 1.2, 0.0, 1.0);
      gl_FragColor = vec4(col, a);
    `, {}, {
      clear: true, f1: 1.5, f2: 4.2,
      pars: /* glsl */ `
      vec3 through(vec3 P, vec3 N, vec3 V, float ior) {
        vec3 r1 = refract(-V, N, 1.0 / ior);
        vec3 P2 = P + r1 * (-2.0 * dot(P, r1));
        vec3 N2 = normalize(P2);
        vec3 r2 = refract(r1, -N2, ior);
        if (dot(r2, r2) < 0.0001) r2 = reflect(r1, -N2);
        return room(r2);
      }`,
    });
    shell.mesh.renderOrder = 2;

    // three vanes from the axis, like the heart of a cat's-eye marble; the shader bends them
    const NU = 8, NV = 56, at = [], idx = [];
    for (let j = 0; j < 3; j++) {
      const base = at.length / 3;
      for (let v = 0; v <= NV; v++) for (let u = 0; u <= NU; u++) at.push(u / NU, (v / NV) * 2 - 1, j);
      for (let v = 0; v < NV; v++) for (let u = 0; u < NU; u++) {
        const p = base + v * (NU + 1) + u;
        idx.push(p, p + 1, p + NU + 1, p + 1, p + NU + 2, p + NU + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    geo.setIndex(idx);
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.2);
    const tu = { uTwist: { value: 2.4 }, uWide: { value: 0.4 }, uLong: { value: 0.72 }, uTurn: { value: 0 }, uGlow: { value: 0.15 } };
    const twist = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: tu, side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        uniform float uTwist, uWide, uLong, uTurn;
        varying vec3 vN, vPv; varying float vJ, vU;
        vec3 at(float u, float v, float j) {
          float w = uWide * pow(max(1.0 - v * v, 0.0), 0.55);
          float a = uTwist * v + uTurn + j * 2.0944 + u * 0.5;
          return vec3(cos(a) * u * w, v * uLong, sin(a) * u * w);
        }
        void main() {
          vec3 p = at(position.x, position.y, position.z);
          vec3 du = at(position.x + 0.02, position.y, position.z) - p, dv = at(position.x, position.y + 0.02, position.z) - p;
          vN = normalize(normalMatrix * cross(du, dv));
          vJ = position.z; vU = position.x;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vPv = mv.xyz;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uGlow;
        varying vec3 vN, vPv; varying float vJ, vU;
        void main() {
          vec3 N = normalize(vN), V = normalize(-vPv);
          if (dot(N, V) < 0.0) N = -N;
          vec3 base = vJ < 0.5 ? vec3(0.05, 0.22, 1.0) : (vJ < 1.5 ? vec3(0.0, 0.78, 0.7) : vec3(1.0, 0.72, 0.08));
          base = mix(base, vec3(1.0), 0.55 * smoothstep(0.82, 1.0, vU)); // a pale edge, as in real marbles
          float lam = 0.42 + 0.58 * max(dot(N, normalize(vec3(-0.44, 0.69, 0.57))), 0.0);
          float spec = pow(max(dot(N, normalize(V + normalize(vec3(-0.44, 0.69, 0.57)))), 0.0), 50.0);
          vec3 col = base * lam + base * uGlow + vec3(0.6) * spec;
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    const heart = new THREE.Group();
    heart.add(twist);
    heart.rotation.set(0.3, 0, 0.42);
    group.add(heart, shell.mesh);
    let turn = 0;
    return {
      group,
      update(c) {
        wobble(shell.u, c, 0.1);
        turn += c.dt * (0.5 * c.i + 0.25 * c.l + 3.4 * c.k * (0.4 + 1.2 * Math.pow(0.5 + 0.5 * Math.sin(c.t * 2.1), 2)) + (0.9 + 2.5 * c.lv) * c.s);
        tu.uTurn.value = turn;
        tu.uTwist.value = c.i * (2.4 + 0.5 * Math.sin(c.t * 0.8)) + c.l * 1.1 + c.k * (3.6 + 2.2 * Math.sin(c.t * 2.6)) + c.s * (2.0 + 1.4 * c.env);
        tu.uWide.value = c.i * 0.42 + c.l * (0.2 + 0.3 * c.lv) + c.k * 0.3 + c.s * (0.34 + 0.3 * c.lv + 0.12 * c.hit);
        tu.uLong.value = 0.72 + 0.07 * c.l - 0.05 * c.s * c.lv;
        tu.uGlow.value = 0.15 * c.i + c.l * (0.08 + 0.5 * c.lv) + c.k * (0.28 + 0.2 * Math.sin(c.t * 6.4)) + c.s * (0.2 + 0.8 * c.lv);
        heart.rotation.z = 0.42 + 0.25 * c.k * Math.sin(c.t * 1.6);
        group.scale.setScalar(0.95 * breathe(c));
      },
    };
  },

  // Wet blue lacquer.
  lacquer() {
    return blob(new THREE.MeshPhysicalMaterial({ color: 0x0a1fd0, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.02 }), { pace: 0.5, fine: -1 }); // heavy and slow, like paint
  },

  // Liquid chrome.
  chrome() {
    return blob(new THREE.MeshStandardMaterial({ color: 0xf2f5ff, metalness: 1, roughness: 0.04, envMapIntensity: 1.5 }), { gain: 0.8, f1: 2, f2: 7 }); // each syllable shivers across the mirror
  },

  // A foil balloon in pink metal.
  foil() {
    return blob(new THREE.MeshStandardMaterial({ color: 0xff78b6, metalness: 1, roughness: 0.1, envMapIntensity: 1.8 }), { gain: 0.8, f1: 1.15, f2: 9, fine: 0.012, sway: 0.15, size: 0.9 }); // a balloon: it sways, and crinkles on each syllable
  },

  // A soft pastel dumpling. It squishes.
  mochi() {
    return blob(new THREE.MeshPhysicalMaterial({ color: 0xff86bb, roughness: 0.85, sheen: 0.7, sheenRoughness: 0.5, sheenColor: 0xff6a78, envMapIntensity: 0.3 }), {
      gain: 0.6, f1: 1.1, size: 0.92, squish: 0.16,
      // rice flour: a dusting on top and a few specks
      dress: { key: 'flour', fn(sh) {
        sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
          vec3 fp = vOb * 26.0, fi = floor(fp);
          float speck = step(0.93, fract(sin(dot(fi, vec3(12.9898, 78.233, 37.719))) * 43758.5453)) * smoothstep(0.5, 0.2, length(fract(fp) - 0.5));
          float dust = smoothstep(-0.1, 0.95, vOb.y) * (0.5 + 0.5 * sin(vOb.x * 7.0 + sin(vOb.z * 5.0) * 2.0) * sin(vOb.z * 6.0 + 1.3));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.96, 0.95), clamp(0.5 * dust + 0.7 * speck, 0.0, 0.85));`);
      } },
    });
  },

  // Holographic foil: pastel rainbows that slide as it moves.
  holo() {
    return paintedOrb(/* glsl */ `
      float f = ndv * 1.3 + 0.4 * wob(vO * 1.2, 1.3, uTime * 1.1) + R.y * 0.4 + uShift;
      vec3 rainbow = 0.5 + 0.5 * cos(6.2831 * (f + vec3(0.0, 0.33, 0.67)));
      vec3 env = min(room(R), vec3(5.0));
      vec3 col = rainbow * (0.24 + 0.5 * pow(1.0 - ndv, 1.2) + 0.4 * env) + env * 0.1 + pow(1.0 - ndv, 3.0) * vec3(1.0, 0.82, 1.0) * 0.45;
      col += vec3(1.0) * uScan * 0.55 * exp(-pow((vO.y - sin(uTime * 2.0) * 0.9) * 4.5, 2.0)); // thinking: a line of light reads it top to bottom
      gl_FragColor = vec4(col, 1.0);
    `, { uShift: { value: 0 }, uScan: { value: 0 } }, {
      pars: 'uniform float uShift, uScan;', gain: 1.1,
      each(c, u) {
        u.uShift.value += c.dt * (0.08 * c.i + 0.15 * c.l + 0.5 * c.k + (0.3 + 1.2 * c.lv + 5 * c.hit) * c.s); // every syllable sweeps a band of colour
        u.uScan.value = c.k;
      },
    });
  },

  // A glowing cloud of colour, the classic voice of an AI.
  aurora() {
    const colors = { uC1: rgb(0x1626ff), uC2: rgb(0x8a35ff), uC3: rgb(0xff4aa0), uC4: rgb(0x2fe6ff) };
    const orb = paintedOrb(/* glsl */ `
      vec3 col = flow(vO, uFlow);
      col *= (0.5 + 0.95 * pow(ndv, 1.4) + uGlow) * (1.0 - 0.45 * uHush);
      col += pow(ndv, 9.0) * 0.18;
      col += vec3(0.75, 0.9, 1.0) * uHush * 1.3 * exp(-pow((ndv - 0.42 - 0.3 * uLv) / 0.1, 2.0)); // listening: a ring that closes in on the voice
      float a = smoothstep(0.0, 0.42, ndv);
      gl_FragColor = vec4(col * a, a);
    `, { ...colors, uFlow: { value: 0 }, uGlow: { value: 0 }, uHush: { value: 0 }, uLv: { value: 0 } }, {
      pars: FLOW + 'uniform float uFlow, uGlow, uHush, uLv;', clear: true, raw: true, gain: 1.5, f1: 1.4, size: 0.86,
      each(c, u) {
        u.uFlow.value += c.dt * (1 * c.i + 1.6 * c.l + 4.5 * c.k + (2 + 5 * c.lv) * c.s);
        u.uGlow.value = 0.25 * c.lv * c.s + 0.3 * c.hit * c.s + 0.15 * c.k * (0.5 + 0.5 * Math.sin(c.t * 7));
        u.uHush.value = c.l;
        u.uLv.value = c.lv;
      },
    });
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.ShaderMaterial({
      uniforms: { uPower: { value: 0.4 }, uTint: rgb(0x6a4cff) },
      vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `uniform float uPower; uniform vec3 uTint; varying vec2 vP;
        void main() { float a = pow(clamp(1.0 - length(vP) / 1.5, 0.0, 1.0), 2.2) * uPower; gl_FragColor = vec4(uTint * a, a * 0.5);
          #include <colorspace_fragment>
        }`,
      ...CLEAR,
    }));
    halo.position.z = -0.4;
    orb.mesh.renderOrder = 1;
    orb.group.add(halo);
    const inner = orb.update;
    orb.update = (c) => {
      inner(c);
      halo.material.uniforms.uPower.value = 0.45 + 0.1 * Math.sin(c.t * 1.6) * c.i + 0.9 * c.lv * (0.4 * c.l + c.s) + 0.3 * c.k;
      halo.scale.setScalar(1 + 0.5 * c.hit * c.s - 0.15 * c.l); // it punches out with every syllable
    };
    return orb;
  },

  // Frosted glass with a warm light moving inside.
  frost() {
    const colors = { uC1: rgb(0xff5a1f), uC2: rgb(0xff2d78), uC3: rgb(0xffc400), uC4: rgb(0x8f3dff) };
    return paintedOrb(/* glsl */ `
      float lamp = pow(max(dot(N, normalize(uL)), 0.0), 3.0); // the light inside, seen through the frost
      vec3 col = flow(vO, uFlow) * (0.3 + 0.35 * pow(ndv, 1.2) + lamp * (0.75 + 1.6 * uGlow));
      float rim = pow(1.0 - ndv, 2.0);
      col = mix(col, vec3(1.0, 0.97, 0.95), rim * 0.6);
      col += room(R) * 0.05 + pow(max(dot(R, KEY), 0.0), 30.0) * 0.5;
      float grain = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
      col *= 0.93 + 0.14 * grain; // sanded glass
      gl_FragColor = vec4(col, 1.0);
    `, { ...colors, uFlow: { value: 0 }, uGlow: { value: 0 }, uL: { value: new THREE.Vector3(0, 0, 1) } }, {
      pars: FLOW + 'uniform float uFlow, uGlow; uniform vec3 uL;', gain: 0.8, f1: 1.3,
      each(c, u) {
        u.uFlow.value += c.dt * (0.9 * c.i + 1.2 * c.l + 2.5 * c.k + (1.8 + 4 * c.lv) * c.s);
        u.uGlow.value = c.lv * (0.5 * c.l + c.s) + 0.5 * c.hit * c.s;
        // where the light is: it drifts, comes to the front to listen, circles to think, and beats in the middle to speak
        const a = c.t * Math.PI;
        u.uL.value.set(
          c.i * 0.6 * Math.sin(c.t * 0.5 + c.seed) + c.k * 0.9 * Math.cos(a),
          c.i * 0.35 * Math.cos(c.t * 0.37) + c.k * 0.9 * Math.sin(a) + c.s * 0.1,
          0.75 * c.i + c.l + 0.45 * c.k + c.s);
      },
    });
  },

  // A gummy sweet: light goes through it and it never stops jiggling.
  jelly() {
    return paintedOrb(/* glsl */ `
      float back = pow(clamp(dot(N, -KEY) * 0.5 + 0.5, 0.0, 1.0), 2.0);
      float thin = pow(1.0 - ndv, 1.3);
      vec3 body = mix(uDeep, uBright, clamp(thin * 0.75 + back * 0.9, 0.0, 1.0)); // a dark heart, light coming through the edges
      // bubbles caught inside, a little below the surface
      vec3 bp = (vO - 0.22 * normalize(vO - vec3(0.0, 0.0, 1.0) * 0.5)) * 3.1 + vec3(0.0, uTime * 0.05, 0.0);
      vec3 bi = floor(bp);
      float pick = step(0.8, fract(sin(dot(bi, vec3(12.9898, 78.233, 37.719))) * 43758.5453));
      float bd = length(fract(bp) - 0.5);
      float bubble = pick * (smoothstep(0.2, 0.16, bd) * 0.35 + smoothstep(0.03, 0.0, abs(bd - 0.17)) * 0.6);
      vec3 col = body * (0.62 + 0.6 * back) + uBright * bubble * 0.5 + min(room(R), vec3(4.0)) * (F * 1.3 + 0.05);
      gl_FragColor = vec4(col, 1.0);
    `, { uDeep: rgb(0x075c14), uBright: rgb(0xc4ff45) }, { pars: 'uniform vec3 uDeep, uBright;', gain: 1.0, f1: 1.5, size: 0.9 });
  },

  // A soap bubble.
  bubble() {
    return paintedOrb(/* glsl */ `
      float edge = pow(1.0 - ndv, 2.4);
      float film = ndv * 2.3 + 0.55 * wob(vO * 1.5, 1.2, uFlow);
      vec3 irid = 0.5 + 0.5 * cos(6.2831 * (film + vec3(0.0, 0.33, 0.67)));
      vec3 env = min(room(R), vec3(5.0));
      vec3 col = irid * (0.2 + 0.55 * edge) + env * (0.2 + 0.8 * edge) * 0.55;
      float a = clamp(0.14 + edge * 0.86 + dot(env, vec3(0.3333)) * 0.5, 0.0, 1.0);
      gl_FragColor = vec4(col, a);
    `, { uFlow: { value: 0 } }, {
      pars: 'uniform float uFlow;', clear: true, gain: 0.8, f1: 1.3,
      // the film swirls faster as it thinks, and the whole bubble swings flat and tall when a syllable lands
      each(c, u, mesh) {
        u.uFlow.value += c.dt * (1.3 * c.i + 0.8 * c.l + 5 * c.k + (2 + 3 * c.lv) * c.s);
        const sw = 0.12 * Math.sin(c.t * 19) * c.hit * c.s;
        mesh.scale.set(1 - sw * 0.5, 1 + sw, 1 - sw * 0.5);
      },
    });
  },

  // A striped sweet that twists.
  candy() {
    return paintedOrb(/* glsl */ `
      float ang = atan(vO.z, vO.x) + vO.y * uTwist;
      float stripe = smoothstep(-0.12, 0.12, sin(ang * 5.0));
      vec3 base = mix(vec3(1.0, 0.96, 0.94), vec3(1.0, 0.16, 0.42), stripe);
      vec3 col = base * (0.75 + 0.35 * max(dot(N, KEY), 0.0)) + min(room(R), vec3(5.0)) * (F * 1.1 + 0.05);
      gl_FragColor = vec4(col, 1.0);
    `, { uTwist: { value: 1.5 } }, {
      pars: 'uniform float uTwist;', gain: 0.7, turn: 0.9,
      each(c, u, mesh) {
        // it winds and unwinds while thinking; talking winds it tighter and spins it
        u.uTwist.value = 1.6 + 0.8 * Math.sin(c.t * 1.3) * c.i + 2.6 * Math.sin(c.t * 4) * c.k + c.l * (-1 + 2.5 * c.lv) + c.s * 2.2 * c.lv;
        u.uRun = (u.uRun || 0) + c.dt * 3 * c.lv * c.s;
        mesh.rotation.y += u.uRun;
      },
    });
  },

  // Blobs of colour that melt into each other.
  lava() {
    const group = new THREE.Group();
    const { B, mat, mesh } = melted(6, '0.3', /* glsl */ `
      vec3 base = mix(uC1, uC2, smoothstep(-0.7, 0.7, pc.y + 0.3 * sin(pc.x * 2.0 + uTime)));
      base = mix(base, uC3, smoothstep(0.1, 1.0, N.x * 0.5 + 0.5) * 0.7);
      col = base * (0.4 + 0.75 * max(dot(N, KEY), 0.0)) + base * 0.3 * pow(1.0 - ndv, 2.0) + room(R) * (F + 0.04);
    `, { uC1: rgb(0xff7a00), uC2: rgb(0xff1f6b), uC3: rgb(0x7a2bff) }, 'uniform vec3 uC1, uC2, uC3;');
    group.add(mesh);
    return {
      group,
      update(c) {
        mat.uniforms.uTime.value = c.t;
        B[0].set(0, 0, 0, 0.52 + 0.03 * Math.sin(c.t * 1.6) + c.l * (-0.1 + 0.2 * c.lv) + c.s * 0.1 * c.lv);
        for (let j = 1; j < 6; j++) {
          const a = c.spin * (0.9 + 0.25 * j) * (j % 2 ? 1 : -1) + j * 1.3;
          const tilt = j * 1.1;
          const reach = c.i * (0.5 + 0.14 * Math.sin(c.t * 1.1 + j * 2)) + c.l * (0.22 + 0.3 * c.lv) + c.k * 0.62 + c.s * (0.3 + 0.6 * c.lv * Math.pow(0.5 + 0.5 * Math.sin(c.t * 7 - j * 1.25), 2));
          const x = Math.cos(a) * reach, y0 = Math.sin(a) * reach;
          const flat = c.k; // while thinking they all run in one ring
          B[j].set(x, y0 * Math.cos(tilt * (1 - flat)), y0 * Math.sin(tilt * (1 - flat)) * 0.8, 0.2 + 0.1 * hash(j * 5.5) + c.s * 0.06 * c.lv);
        }
        group.scale.setScalar(1.12 * breathe(c));
      },
    };
  },

  // A swarm of light.
  stardust() {
    const group = new THREE.Group();
    const N = 460;
    const pos = new Float32Array(N * 3), rnd = new Float32Array(N);
    spread(N, 21).forEach((n, i) => {
      const r = 0.88 - 0.36 * Math.pow(hash(i * 1.9 + 2), 3);
      pos.set([n.x * r, n.y * r, n.z * r], i * 3);
      rnd[i] = hash(i * 7.3 + 5);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 1));
    const u = {
      uTime: { value: 0 }, uA: { value: 0 }, uBurst: { value: 0 }, uShrink: { value: 1 }, uSwirl: { value: 0 }, uFlat: { value: 0 },
      uSide: { value: 400 }, uC1: rgb(0x7fb0ff), uC2: rgb(0xffffff), uC3: rgb(0xc77bff),
    };
    const pts = new THREE.Points(geo, new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: WOB + /* glsl */ `
        attribute float aRnd;
        uniform float uTime, uA, uBurst, uShrink, uSwirl, uFlat, uSide;
        varying float vA, vNear, vTw;
        void main() {
          vec3 n = normalize(position);
          float r = length(position) * uShrink + uA * wob(n * 1.4, 1.0, uTime * 1.2)
            + uBurst * (0.5 + 0.5 * wob(n.zxy * 2.7, 1.0, uTime * 3.0 + aRnd * 3.0));
          vec3 p = n * r;
          p.y *= mix(1.0, 0.16, uFlat);
          float ang = uSwirl * (1.6 - length(p.xz));
          float ca = cos(ang), sa = sin(ang);
          p.xz = mat2(ca, -sa, sa, ca) * p.xz;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          // thinking: the disc grows two arms that wind round
          float arm = pow(0.5 + 0.5 * cos(2.0 * atan(p.z, p.x) - uSwirl * 2.0 - uTime * 2.0), 3.0);
          gl_PointSize = 0.24 * uSide * (0.35 + aRnd) * (1.0 + 0.9 * uFlat * arm) / -mv.z;
          vA = aRnd;
          float cz = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).z;
          vNear = clamp(0.5 + 0.5 * (mv.z - cz) / 0.9, 0.0, 1.0);          // the far side is dimmer
          vTw = 0.55 + 0.45 * sin(uTime * (2.0 + 3.0 * aRnd) + aRnd * 40.0);  // each one twinkles in its own time
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uC1, uC2, uC3; varying float vA, vNear, vTw;
        void main() {
          vec2 q = gl_PointCoord - 0.5;
          float d = length(q);
          float glow = pow(smoothstep(0.5, 0.0, d), 3.0);
          float rays = pow(max(1.0 - abs(q.x) * 2.0, 0.0), 5.0) * pow(max(1.0 - abs(q.y) * 16.0, 0.0), 2.0)
                     + pow(max(1.0 - abs(q.y) * 2.0, 0.0), 5.0) * pow(max(1.0 - abs(q.x) * 16.0, 0.0), 2.0);
          float a = clamp(glow * 1.1 + rays * 0.9, 0.0, 1.0) * vTw * mix(0.18, 0.85, vNear);
          vec3 col = mix(mix(uC1, uC3, step(0.6, vA)), uC2, smoothstep(0.2, 0.0, d));
          gl_FragColor = vec4(col * a, a * 0.6);
          #include <colorspace_fragment>
        }`,
      ...CLEAR,
    }));
    pts.frustumCulled = false;
    group.add(pts);
    return {
      group,
      update(c) {
        u.uTime.value = c.t;
        u.uSide.value = c.side;
        u.uA.value = 0.07 * c.i + 0.04 * c.l + 0.05 * c.k + 0.08 * c.s;
        u.uBurst.value = c.lv * (0.2 * c.l + 0.5 * c.s);
        u.uShrink.value = 1 + c.l * (-0.32 + 0.2 * c.lv) + c.k * 0.12 - c.s * 0.12;
        u.uSwirl.value = c.k * 2.2 * Math.sin(c.t * 1.3) + c.k * 1.2;
        u.uFlat.value = c.k;
        pts.rotation.y = c.spin * 0.7;
        group.rotation.x = 1.05 * c.k + 0.15 * Math.sin(c.spin * 0.4);
        group.rotation.z = 0.3 * c.k;
        group.scale.setScalar(breathe(c));
      },
    };
  },

  // Three rings of light on a gyroscope.
  rings() {
    const group = new THREE.Group();
    const tints = [0x5ef0ff, 0xff52c8, 0xffffff];
    const rings = tints.map((tint) => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.02, 12, 140), new THREE.MeshBasicMaterial({ color: tint, toneMapped: false })));
      g.add(new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.075, 12, 140), new THREE.MeshBasicMaterial({ color: tint, toneMapped: false, transparent: true, opacity: 0.16, depthWrite: false })));
      group.add(g);
      return g;
    });
    const core = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
    group.add(core);
    return {
      group,
      update(c) {
        // idle and thinking: a gyroscope. Listening: a target facing you. Speaking: rings that tip over and beat outward.
        const free = c.i + c.k;
        rings.forEach((g, j) => {
          g.rotation.x = 1.25 * Math.sin(c.spin * 1.1 + j * 2.1) * free + 1.05 * c.s;
          g.rotation.y = 1.25 * Math.cos(c.spin * 0.9 + j * 1.3) * free + 0.35 * Math.sin(c.t * 1.3) * c.s;
          const nest = (0.42 + 0.29 * j) / 0.82;
          g.scale.setScalar(free * (1 + 0.04 * Math.sin(c.t * 2 + j * 2) * c.i)
            + c.l * nest * (1 + 0.04 * Math.sin(c.t * 3 - j * 1.4) + 0.22 * c.lv * Math.sin(c.t * 8 - j * 1.4))
            + c.s * nest * (1 + 0.35 * c.lv * Math.sin(c.t * 9 - j * 2.1) + 0.1 * c.hit));
        });
        core.scale.setScalar(0.09 + 0.02 * Math.sin(c.t * 2.2) + 0.13 * c.lv * (c.l + c.s) + 0.04 * c.k * Math.sin(c.t * 8));
        group.scale.setScalar(breathe(c));
      },
    };
  },

  // A mirror ball with coloured lights going round it.
  disco() {
    const group = new THREE.Group();
    const geo = new THREE.SphereGeometry(1, 48, 30).toNonIndexed();
    geo.computeVertexNormals();
    const dm = new THREE.MeshStandardMaterial({ color: 0xe9edff, metalness: 1, roughness: 0.07, flatShading: true, envMapIntensity: 1.6 });
    dm.defines = { USE_UV: '' };
    dm.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
          vec2 tile = vUv * vec2(48.0, 30.0), tf = fract(tile);
          float grout = smoothstep(0.0, 0.09, min(min(tf.x, 1.0 - tf.x), min(tf.y, 1.0 - tf.y)));
          diffuseColor.rgb *= mix(0.05, 1.0, grout);`)
        .replace('#include <normal_fragment_maps>', /* glsl */ `#include <normal_fragment_maps>
          vec2 ti = floor(vUv * vec2(48.0, 30.0));
          normal = normalize(normal + 0.16 * (vec3(fract(sin(dot(ti, vec2(12.9898, 78.233))) * 43758.5453), fract(sin(dot(ti, vec2(39.346, 11.135))) * 24634.63), 0.5) - 0.5));`);
    };
    dm.customProgramCacheKey = () => 'disco';
    const mesh = new THREE.Mesh(geo, dm);
    const lights = [0xff2f9a, 0x2fd0ff, 0xffd02f].map((tint) => new THREE.PointLight(tint, 60, 0, 2));
    group.add(mesh, ...lights);
    return {
      group,
      update(c) {
        // it turns steadily, and by one mirror at a time while it thinks
        const beat = c.t * 2.4, tick = Math.floor(beat) + 1 - Math.pow(1 - (beat - Math.floor(beat)), 3);
        mesh.rotation.y = c.spin * 0.5 * (1 - c.k) + c.k * tick * (Math.PI * 2 / 48) * 2;
        mesh.rotation.z = 0.25;
        lights.forEach((light, j) => {
          const a = c.t * (1.6 + 0.4 * j) * (j % 2 ? -1 : 1) + j * 2.1;
          light.position.set(Math.cos(a) * 2.3, Math.sin(a * 0.7 + j) * 1.4, 1.6 + Math.sin(a) * 1.2);
          light.intensity = 25 + 90 * c.lv * c.l + 60 * c.k + (40 + 320 * c.hit) * c.s; // the lights flash on every syllable
        });
        mesh.scale.setScalar(0.92 * breathe(c));
      },
    };
  },

  // Red spikes that rise with the voice.
  spikes() {
    return spiky({ count: 230, width: 0.085, pace: 2.6, material: { color: 0xd80f1e, roughness: 0.28, metalness: 0.15, clearcoat: 0.7, clearcoatRoughness: 0.15 } });
  },

  // Dark ferrofluid with an oil sheen: the spikes travel in slow waves.
  ferro() {
    return spiky({ count: 320, width: 0.075, pace: 1.7, smooth: true, material: { color: 0x5a5a70, roughness: 0.2, metalness: 1, envMapIntensity: 1.5, iridescence: 1, iridescenceIOR: 2.1, iridescenceThicknessMinimum: 250, iridescenceThicknessMaximum: 520 } });
  },

  // A cluster of amber beads.
  beads() {
    // Honey-coloured beads packed on a ball, lit from inside like roe held to the light.
    const group = new THREE.Group();
    const N = 110, R = 0.7;
    const pts = spread(N, 5);
    const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.25 });
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = 'varying float vOut;\n' + sh.vertexShader.replace('#include <beginnormal_vertex>',
        '#include <beginnormal_vertex>\n#ifdef USE_INSTANCING\n  vOut = dot(normalize(mat3(instanceMatrix) * objectNormal), normalize(instanceMatrix[3].xyz));\n#else\n  vOut = 1.0;\n#endif');
      sh.fragmentShader = 'varying float vOut;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', /* glsl */ `
        float open = smoothstep(-0.6, 0.45, vOut); // dark where a bead faces its neighbours
        float thin = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 1.5);
        outgoingLight = outgoingLight * mix(0.1, 1.0, open) + diffuseColor.rgb * (0.2 + 0.6 * thin) * mix(0.3, 1.0, open);
        #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => 'roe';
    const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 32, 24), mat, N);
    mesh.frustumCulled = false;
    const size = pts.map((_, i) => 0.15 + 0.035 * hash(i * 4.1 + 3));
    const palette = [0xff9a00, 0xffb320, 0xf07800, 0xffc446, 0xe25d00, 0xffa510];
    const col = new THREE.Color();
    pts.forEach((_, i) => mesh.setColorAt(i, col.setHex(palette[Math.floor(hash(i * 6.7) * palette.length)])));
    group.add(new THREE.Mesh(new THREE.SphereGeometry(R - 0.06, 48, 32), new THREE.MeshStandardMaterial({ color: 0x3a1000, roughness: 0.8 })), mesh);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), sc = new THREE.Vector3(), front = new THREE.Vector3(), inv = new THREE.Quaternion();
    return {
      group,
      update(c) {
        group.rotation.y = c.spin * 0.4;
        group.rotation.x = 0.2 * Math.sin(c.spin * 0.3);
        front.set(0, 0, 1).applyQuaternion(inv.copy(group.quaternion).invert()); // the side that faces the viewer
        for (let i = 0; i < N; i++) {
          const n = pts[i];
          const f = n.dot(front), th = Math.acos(clamp(f, -1, 1));
          const lon = Math.atan2(n.z, n.x);
          const roll = 0.5 + 0.5 * Math.sin(n.y * 3 + lon - c.t * 1.6);
          const wave = Math.pow(0.5 + 0.5 * Math.sin(lon - c.spin * 3.5 + n.y), 4);
          const rip = 0.5 + 0.5 * Math.sin(th * 5 - c.t * 11);
          const near = step(0.1, 1, f);
          const grow = 1 + c.i * (-0.06 + 0.16 * roll) + c.l * (-0.14 + 0.5 * c.lv * near) + c.k * (-0.12 + 0.45 * wave) + c.s * (c.lv * 0.42 * rip + 0.12 * c.hit - 0.05);
          const out = R * (1 + c.i * 0.03 * roll + c.l * (-0.05 + 0.1 * c.lv * near) + c.k * 0.12 * wave + c.s * c.lv * 0.2 * rip);
          sc.setScalar(size[i] * grow);
          pos.copy(n).multiplyScalar(out);
          m.compose(pos, q, sc);
          mesh.setMatrixAt(i, m);
        }
        mesh.instanceMatrix.needsUpdate = true;
        group.scale.setScalar(1.0 * breathe(c));
      },
    };
  },

  // A small cloud: white and drifting, it darkens and flickers while it thinks, and billows when it talks.
  cloud() {
    const group = new THREE.Group();
    const home = [[0, 0.02, 0, 0.5], [-0.55, -0.12, 0.05, 0.37], [0.55, -0.1, 0, 0.39], [-0.24, 0.32, 0.1, 0.38], [0.28, 0.37, -0.05, 0.43], [-0.86, -0.2, 0, 0.25], [0.9, -0.18, 0.05, 0.26], [0, -0.2, 0.25, 0.4]];
    const { B, mat, mesh } = melted(home.length, '0.24', /* glsl */ `
      float lam = dot(N, KEY) * 0.5 + 0.5;
      vec3 lit = vec3(1.0, 0.985, 0.96), shadow = vec3(0.5, 0.62, 0.95);
      col = mix(shadow, lit, smoothstep(0.18, 0.82, lam));
      col *= 0.72 + 0.28 * smoothstep(-0.55, 0.35, pc.y);                      // a heavier belly
      col *= mix(vec3(0.62, 0.7, 0.9), vec3(1.0), clamp(map(pc + N * 0.2) / 0.2, 0.0, 1.0)); // soft creases
      col += vec3(1.0, 0.96, 0.9) * 0.22 * pow(1.0 - ndv, 2.5) * smoothstep(0.3, 0.8, lam);   // light through the edge
      col = mix(col, col * vec3(0.34, 0.38, 0.52), uStorm);
      col += vec3(0.75, 0.85, 1.0) * uFlash * (0.35 + 0.9 * smoothstep(0.9, 0.0, length(pc.xy - uAt)));
      col += vec3(1.0, 0.97, 0.9) * uWarm * 0.1;
    `, { uStorm: { value: 0 }, uFlash: { value: 0 }, uWarm: { value: 0 }, uAt: { value: new THREE.Vector2() } },
    'uniform float uStorm, uFlash, uWarm; uniform vec2 uAt;',
    'float fl = -(p.y + 0.5); float h = clamp(0.5 + 0.5 * (fl - d) / 0.1, 0.0, 1.0); d = mix(d, fl, h) + 0.1 * h * (1.0 - h); // a flat base');
    group.add(mesh);
    return {
      group,
      update(c) {
        mat.uniforms.uTime.value = c.t;
        const fl = Math.pow(noise(c.t * 7, c.seed + 5), 9) * 9 * c.k;
        mat.uniforms.uStorm.value = 0.75 * c.k;
        mat.uniforms.uFlash.value = Math.min(1, fl);
        mat.uniforms.uWarm.value = c.s * c.lv;
        mat.uniforms.uAt.value.set(0.5 * Math.sin(c.t * 3.1), 0.15 * Math.sin(c.t * 4.3));
        for (let j = 0; j < home.length; j++) {
          const [x, y, z, r] = home[j];
          const churn = Math.sin(c.t * 3 + j * 1.9);
          const billow = 0.5 + 0.5 * Math.sin(y * 5 + x * 2 - c.t * 9);
          const pull = 1 + c.i * 0.03 * Math.sin(c.t * 0.7 + j) - 0.1 * c.l + 0.05 * c.k * churn + c.s * 0.14 * c.lv;
          B[j].set(
            x * pull + c.i * 0.03 * Math.sin(c.t * 0.9 + j * 2.3),
            y * pull + c.i * 0.03 * Math.sin(c.t * 1.1 + j * 1.7) + c.s * 0.05 * c.hit,
            z,
            r * (1 + c.i * 0.05 * Math.sin(c.t * 0.9 + j * 2) + c.l * (-0.04 + (j === 7 || j === 0 ? 0.16 : 0.05) * c.lv) + c.k * 0.1 * churn + c.s * (0.3 * c.lv * billow + 0.08 * c.hit)));
        }
        group.scale.setScalar(0.92 * breathe(c));
      },
    };
  },

  // A pink pompom. It puffs up when it talks.
  fur() {
    const s = strands({
      count: 9000, body: 0.5, bodyColor: 0x7a2a4a, len: [0.36, 0.62], thick: 0.013, tilt: 0.42,
      root: 0x8a3254, tip: 0xf29ab4, edge: [0.0, 1.0], rough: 0.95, env: 0.2,
    });
    const wind = s.u.uWind.value;
    return {
      group: s.group,
      update(c) {
        s.mesh.count = c.px >= 180 ? 9000 : c.px >= 80 ? 5200 : 2400;
        s.u.uThick.value = c.px >= 180 ? 0.013 : c.px >= 80 ? 0.017 : 0.026;
        s.u.uTime.value = c.t;
        s.u.uPuff.value = 1 + c.i * 0.05 * Math.sin(c.t * 1.8) + c.l * (-0.3 + 0.5 * c.lv) + c.k * -0.08 + c.s * (-0.15 + 0.7 * c.lv);
        s.u.uJitter.value = 0.06 * c.i + 0.07 * c.l + 0.08 * c.k + (0.06 + 0.2 * c.lv) * c.s;
        s.u.uWave.value = 0.16 * c.i + 0.1 * c.l + 0.12 * c.k + 0.3 * c.lv * c.s;
        const a = c.t * 1.1 * c.i + c.spin * 3 * (1 - c.i);
        const push = 0.3 * c.i + 0.2 * c.l + 0.55 * c.k + 0.25 * c.s;
        // the hair trails behind every move of the ball
        wind.set(Math.cos(a) * push - 2.2 * c.vx, -0.12 + Math.sin(a) * push - 2.2 * c.vy, 0);
        s.group.rotation.y = c.spin * 0.25;
        s.group.scale.setScalar(0.86 * breathe(c));
      },
    };
  },

  // A sea urchin: pale spines with dark tips.
  urchin() {
    const s = strands({
      count: 360, body: 0.54, bodyColor: 0x7d4a55, len: [0.5, 0.8], thick: 0.04, tilt: 0.05, sides: 8, tipWidth: 0.26,
      root: 0xf0cfc6, tip: 0x1c0c12, edge: [0.38, 0.8], rough: 0.5, env: 0.5,
    });
    const wind = s.u.uWind.value;
    return {
      group: s.group,
      update(c) {
        s.mesh.count = c.px >= 180 ? 360 : c.px >= 80 ? 260 : 150;
        s.u.uThick.value = c.px >= 180 ? 0.04 : c.px >= 80 ? 0.046 : 0.06;
        s.u.uTime.value = c.t;
        s.u.uPuff.value = 1 + c.i * 0.03 * Math.sin(c.t * 1.2) + c.l * (-0.45 + 0.6 * c.lv) + c.k * -0.1 + c.s * (-0.2 + 0.6 * c.lv);
        s.u.uJitter.value = 0.03 * c.i + 0.04 * c.l + 0.14 * c.k + (0.04 + 0.16 * c.lv) * c.s;
        s.u.uWave.value = 0.22 * c.i + 0.12 * c.l + 0.5 * c.k + 0.35 * c.lv * c.s;
        const a = c.spin * 2.5;
        wind.set(Math.cos(a) * 0.7 * c.k - 1.2 * c.vx, Math.sin(a) * 0.7 * c.k - 1.2 * c.vy, 0); // thinking sends a wave of spines round
        s.group.rotation.y = c.spin * 0.4;
        s.group.rotation.x = 0.2 * Math.sin(c.spin * 0.3);
        s.group.scale.setScalar(0.88 * breathe(c));
      },
    };
  },

  // A little friend with a face. It blinks, looks around while it thinks and opens its mouth to talk.
  buddy() {
    const group = new THREE.Group();
    const u = blobUniforms(1.3, 4);
    const body = new THREE.Mesh(ball(96), wobbly(new THREE.MeshPhysicalMaterial({ color: 0xffb400, roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.35, sheen: 0.2, sheenColor: 0xfff2c4, envMapIntensity: 0.6 }), u));
    const dot = new THREE.SphereGeometry(1, 24, 16);
    const black = new THREE.MeshPhysicalMaterial({ color: 0x17110d, roughness: 0.12, clearcoat: 1 });
    const white = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    const eyes = [-1, 1].map((side) => {
      const eye = new THREE.Mesh(dot, black);
      const glint = new THREE.Mesh(dot, white);
      glint.position.set(-0.32, 0.36, 0.8);
      glint.scale.setScalar(0.26);
      eye.add(glint);
      eye.userData.side = side;
      group.add(eye);
      return eye;
    });
    const cheeks = [-1, 1].map((side) => {
      const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.13, 28), new THREE.MeshBasicMaterial({ color: 0xff6a7c, transparent: true, opacity: 0.55, depthWrite: false, depthTest: false }));
      cheek.renderOrder = 2;
      const at = new THREE.Vector3(side * 0.52, -0.16, 0.84).normalize();
      cheek.position.copy(at).multiplyScalar(1.04);
      cheek.lookAt(at.multiplyScalar(3));
      group.add(cheek);
      return cheek;
    });
    const mouth = new THREE.Mesh(dot, new THREE.MeshBasicMaterial({ color: 0x5a1712 }));
    group.add(body, mouth);
    const at = new THREE.Vector3();
    return {
      group,
      update(c) {
        wobble(u, c, 0.2);
        const bt = (c.t * 0.31 + c.seed * 0.37) % 1;
        const blink = Math.max(bt > 0.93 ? Math.sin(((bt - 0.93) / 0.07) * Math.PI) : 0, c.since < 0.16 ? Math.sin((c.since / 0.16) * Math.PI) : 0);
        // thinking: the eyes jump from spot to spot and hold, as eyes do
        const g = c.t / 0.62, gi = Math.floor(g), gf = ease(clamp((g - gi) / 0.14));
        const sx = (hash(gi * 1.7 + c.seed) - 0.5) + ((hash(gi * 1.7 + 1.7 + c.seed) - 0.5) - (hash(gi * 1.7 + c.seed) - 0.5)) * gf;
        const sy = hash(gi * 2.9 + c.seed) + (hash(gi * 2.9 + 2.9 + c.seed) - hash(gi * 2.9 + c.seed)) * gf;
        const lookX = c.k * 0.4 * sx + c.i * 0.04 * Math.sin(c.t * 0.7);
        const lookY = c.k * (0.06 + 0.14 * sy) + c.l * 0.03;
        const wide = 1 + 0.25 * c.l + 0.12 * c.s * c.lv;
        for (const eye of eyes) {
          at.set(eye.userData.side * 0.29 + lookX, 0.16 + lookY, 0.93).normalize().multiplyScalar(0.985);
          eye.position.copy(at);
          eye.scale.set(0.1 * wide, 0.14 * wide * (1 - 0.92 * blink) * (1 - 0.35 * c.s * c.lv), 0.05);
        }
        const open = c.s * c.lv;
        at.set(lookX * 0.5, -0.2 + lookY * 0.4, 0.96).normalize().multiplyScalar(0.99);
        mouth.position.copy(at);
        mouth.scale.set(0.13 - 0.045 * c.l - 0.04 * c.k + 0.04 * open, 0.03 + 0.2 * open + 0.05 * c.hit * c.s + 0.035 * c.l + 0.012 * c.k * Math.sin(c.t * 9), 0.04);
        for (const cheek of cheeks) cheek.material.opacity = 0.5 + 0.3 * c.lv * (c.l + c.s);
        group.rotation.y = 0.28 * Math.sin(c.spin * 0.9) * (1 - c.l);
        group.rotation.z = 0.2 * Math.sin(c.t * 3) * c.k;
        group.rotation.x = 0.12 * c.l - 0.1 * c.k;
        group.scale.setScalar(0.9 * breathe(c));
      },
    };
  },

  // A pastel planet with a ring of crumbs.
  saturn() {
    const group = new THREE.Group();
    const planet = painted(/* glsl */ `
      float b = vO.y * 4.5 + 0.6 * wob(vO * 1.5, 1.0, uTime * 0.5);
      float s1 = 0.5 + 0.5 * sin(b * 2.0), s2 = 0.5 + 0.5 * sin(b * 5.3 + 1.0);
      vec3 base = mix(uCa, uCb, smoothstep(0.3, 0.7, s1));
      base = mix(base, uCc, smoothstep(0.55, 0.9, s2) * 0.7);
      vec3 col = base * (0.5 + 0.6 * max(dot(N, KEY), 0.0)) + room(R) * (F * 0.6 + 0.03);
      gl_FragColor = vec4(col, 1.0);
    `, { uCa: rgb(0xff8f6e), uCb: rgb(0xffe9bf), uCc: rgb(0xa97bff) }, { pars: 'uniform vec3 uCa, uCb, uCc;', f1: 1.4 });
    planet.mesh.scale.setScalar(0.6);
    const ring = new THREE.Group();
    const N = 150;
    const crumbs = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }), N);
    crumbs.frustumCulled = false;
    const tints = [0xffffff, 0xffd9c7, 0xd9c7ff, 0xfff3b0];
    const col = new THREE.Color();
    const seeds = Array.from({ length: N }, (_, i) => {
      crumbs.setColorAt(i, col.setHex(tints[i % tints.length]));
      return { a: hash(i * 3.7) * TAU, r: 0.92 + 0.36 * hash(i * 1.9 + 4), s: 0.028 + 0.04 * Math.pow(hash(i * 8.3), 2) };
    });
    ring.add(crumbs);
    group.add(planet.mesh, ring);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), sc = new THREE.Vector3();
    return {
      group,
      update(c) {
        wobble(planet.u, c, 0.8);
        planet.u.uTime.value = c.t;
        planet.mesh.rotation.y = c.spin * 0.6;
        planet.mesh.scale.setScalar(0.66 * (1 + 0.1 * c.lv * (c.l + c.s)));
        const pull = 1 + c.l * (-0.2 + 0.1 * c.lv) + c.s * (0.06 * c.lv + 0.22 * c.hit);
        for (let i = 0; i < N; i++) {
          const p = seeds[i];
          const a = p.a + c.spin * (1.6 - 0.6 * (p.r - 0.92) / 0.36);
          // sixteen places round the ring, each with its own level, like a meter
          const bar = noise(Math.floor((((a / TAU) % 1) + 1) % 1 * 16) * 1.7 + 2, c.t * 6);
          const lift = c.s * c.lv * 0.3 * (bar - 0.3) + c.l * c.lv * 0.1 * Math.sin(a * 3 + c.t * 6) + c.i * 0.025 * Math.sin(a * 2 + c.t * 1.5);
          pos.set(Math.cos(a) * p.r * pull, lift, Math.sin(a) * p.r * pull);
          sc.setScalar(p.s * (1 + c.lv * c.l + c.s * c.lv * 2.2 * bar));
          m.compose(pos, q, sc);
          crumbs.setMatrixAt(i, m);
        }
        crumbs.instanceMatrix.needsUpdate = true;
        ring.rotation.x = 0.42 + 0.5 * Math.sin(c.t * 2.4) * c.k + 0.06 * Math.sin(c.t * 0.8);
        ring.rotation.z = 0.25 + 0.5 * Math.cos(c.t * 2.4) * c.k;
        group.scale.setScalar(0.98 * breathe(c));
      },
    };
  },

  // A ball built from pastel cubes.
  voxel() {
    // A ball of plastic cubes. Layers turn like a puzzle while it thinks; columns jump like a level meter when it talks.
    const group = new THREE.Group();
    const g = 0.2, H = 4;
    const cells = [];
    for (let x = -H; x <= H; x++) for (let y = -H; y <= H; y++) for (let z = -H; z <= H; z++) {
      const p = new THREE.Vector3(x, y, z).multiplyScalar(g);
      const r = p.length();
      if (r > 0.6 && r <= 0.93) cells.push({ p, n: p.clone().normalize(), layer: y + H, col: Math.floor(((Math.atan2(z, x) / (Math.PI * 2) + 1) % 1) * 12) });
    }
    const N = cells.length;
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.2 }), N);
    mesh.frustumCulled = false;
    const ramp = [0x5a2bff, 0x3a4bff, 0x1f7dff, 0x12aef2, 0x10d0d8, 0x1fe6b4, 0x5af59a, 0xa6fb7c, 0xe9ff6a].map((h) => new THREE.Color(h));
    cells.forEach((cell, i) => mesh.setColorAt(i, ramp[cell.layer]));
    group.add(new THREE.Mesh(new THREE.SphereGeometry(0.6, 32, 24), new THREE.MeshStandardMaterial({ color: 0x070b24, roughness: 0.9 })), mesh);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), q0 = new THREE.Quaternion(), pos = new THREE.Vector3(), sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), front = new THREE.Vector3(), inv = new THREE.Quaternion();
    const order = [4, 1, 7, 3, 6, 0, 5, 2, 8];
    const bars = new Float32Array(12);
    let turns = 0;
    const snap = (v) => Math.round(v * 2) / 2; // cubes move by half a cube, never in between
    return {
      group,
      update(c) {
        // one or two layers at a time make a quarter turn; when thinking ends, the turn under way is finished
        const part = turns - Math.floor(turns);
        turns += c.dt * (c.k > 0.5 ? 1.5 + 1.2 * Math.sin(c.t * 2.1) ** 2 : part > 0.001 ? Math.min(4, (1 - part) / Math.max(c.dt, 0.001)) : 0);
        const nth = Math.floor(turns), go = ease(clamp((turns - nth) / 0.8)) * Math.PI / 2;
        const la = order[nth % 9], lb = order[(nth + 4) % 9];
        for (let j = 0; j < 12; j++) bars[j] = c.s * c.lv * (0.35 + 0.65 * noise(j * 1.7 + 3, c.t * 6)) + c.s * 0.25 * c.hit;
        group.rotation.y = c.spin * 0.3;
        group.rotation.x = 0.32 + 0.1 * Math.sin(c.spin * 0.3);
        front.set(0, 0, 1).applyQuaternion(inv.copy(group.quaternion).invert());
        for (let i = 0; i < N; i++) {
          const cell = cells[i], n = cell.n;
          const lon = Math.atan2(n.z, n.x);
          const drift = step(0.72, 0.92, Math.sin(n.y * 3 + lon - c.t * 1.1));
          const near = step(0.35, 1, n.dot(front));
          const push = snap(c.i * drift + c.l * 2.2 * c.lv * near + 3.4 * bars[cell.col] * (1 - n.y * n.y));
          pos.copy(cell.p).addScaledVector(n, g * 0.5 * push);
          const a = cell.layer === la ? go : cell.layer === lb ? -go : 0;
          if (a) { q.setFromAxisAngle(up, a); pos.applyQuaternion(q); } else q.copy(q0);
          sc.setScalar(g * (0.9 + 0.07 * c.l - 0.05 * c.s * c.lv));
          m.compose(pos, q, sc);
          mesh.setMatrixAt(i, m);
        }
        mesh.instanceMatrix.needsUpdate = true;
        group.scale.setScalar(0.95 * breathe(c));
      },
    };
  },
};

// ---------- the engine ----------

const orbs = new Set();
let raf = 0;
let manual = null; // a fixed time, for filming
let count = 0;

const clock = () => (manual === null ? performance.now() / 1000 : manual);

function loop() {
  raf = 0;
  const t = clock();
  for (const o of orbs) if (o.visible) o.draw(t);
  if (orbs.size && manual === null) raf = requestAnimationFrame(loop);
}
const kick = () => {
  if (!raf && manual === null && orbs.size) raf = requestAnimationFrame(loop);
};

// Film helper: freeze the clock at `t` seconds and draw every orb once. Pass null to run live again.
// With draw = false it only moves the animation forward, to skip ahead quickly.
export function setTime(t, draw = true) {
  manual = t;
  if (t === null) return kick();
  for (const o of orbs) o.draw(t, draw);
}

const watcher = typeof IntersectionObserver === 'function'
  ? new IntersectionObserver((entries) => {
      for (const e of entries) {
        const o = e.target.__orb;
        if (o) o.visible = e.isIntersecting;
      }
    }, { rootMargin: '80px' })
  : null;

function dispose(group) {
  group.traverse((x) => {
    x.geometry?.dispose();
    if (x.material) (Array.isArray(x.material) ? x.material : [x.material]).forEach((m) => m.dispose());
  });
}

// How each orb carries itself: how far it travels (far), how quickly its bounce dies (damp, 1 = no bounce),
// how low it reaches (foot), and the colour it throws on the floor (tint, with power).
const BODY = {
  glass: { tint: 0xdfeaff },
  lacquer: { far: 0.8, damp: 0.55, tint: 0x3a56ff },
  chrome: { far: 0.6, damp: 0.7 },
  foil: { far: 1.5, damp: 0.25, tint: 0xff78b6 },
  mochi: { far: 0.7, damp: 0.9, tint: 0xff9cc6 },
  holo: { tint: 0xc9b6ff },
  aurora: { tint: 0x8a6cff, power: 2.4 },
  frost: { tint: 0xffa86a, power: 1.5 },
  jelly: { damp: 0.18, tint: 0x9dff4a },
  bubble: { far: 1.5, damp: 0.25, tint: 0xb9e6ff },
  candy: { tint: 0xff9cc0 },
  lava: { tint: 0xff5a8a, power: 1.6 },
  stardust: { tint: 0xb9a2ff, power: 1.6 },
  rings: { tint: 0x6ae6ff, power: 2 },
  disco: { far: 0.6, damp: 0.7 },
  spikes: { foot: 1.1, tint: 0xff5a4a },
  ferro: { foot: 1.05, tint: 0x9aa0ff },
  beads: { foot: 1.02, tint: 0xffb45a },
  cloud: { far: 1.4, damp: 0.3 },
  fur: { foot: 1.2, tint: 0xff9cc6 },
  urchin: { foot: 1.25, tint: 0xffc2cf },
  buddy: { tint: 0xffc23a },
  saturn: { tint: 0xe6c8ff },
  voxel: { foot: 1.0, tint: 0xbfe6e0 },
};
const KICK = [-0.3, -0.6, 0.3, 0.7]; // the spring's push on arriving in each state: a nod, not a jump
const RATE = [2.5, 5, 4, 5.5];       // how fast each state takes over
const CALM = 0.68;                   // the pace of everything an orb does by itself. At 1 a page of them was restless.

// The floor under an orb, seen from slightly above: a pool of its light with the contact shadow in the middle.
function floor() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { uTint: { value: new THREE.Color(0xffffff) }, uPower: { value: 0 }, uShow: { value: 1 }, uLift: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      uniform vec3 uTint; uniform float uPower, uShow, uLift; varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        float up = clamp(uLift * 5.0, 0.0, 1.0);
        float pool = pow(smoothstep(1.0, 0.0, r), 1.7);
        float shade = exp(-r * r / mix(0.16, 0.42, up)) * mix(0.85, 0.4, up);
        gl_FragColor = vec4(uTint * pool * uPower * (1.0 - shade) * uShow, shade * 0.6 * smoothstep(1.0, 0.5, r) * uShow);
        #include <colorspace_fragment>
        gl_FragColor.a = max(gl_FragColor.a, max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)));
      }`,
    ...CLEAR,
  }));
  m.renderOrder = -10;
  return m;
}

export function voiceOrb(target, options = {}) {
  const opt = { design: 'glass', state: 'idle', size: 0, speed: 1, floor: true, ...options };
  const { renderer, env, camera } = gl();
  const own = !(target instanceof HTMLCanvasElement);
  const canvas = own ? document.createElement('canvas') : target;
  if (own) target.appendChild(canvas);
  canvas.setAttribute('role', 'img');
  canvas.style.display = 'block';
  const ctx = canvas.getContext('2d');
  const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scene = new THREE.Scene();
  scene.environment = env;
  const key = new THREE.DirectionalLight(0xffffff, 1.9);
  key.position.set(-3, 5, 4);
  const fill = new THREE.DirectionalLight(0xfff0e2, 0.8);
  fill.position.set(4, -1, 3);
  const rim = new THREE.DirectionalLight(0xdfe8ff, 1.6); // from behind, to lift the outline off a dark page
  rim.position.set(3, 4, -5);
  const ground = floor();
  scene.add(key, fill, rim, ground);

  const seed = count++;
  const w = [0, 0, 0, 0];
  let state = STATES.indexOf(opt.state);
  if (state < 0) state = 0;
  w[state] = 1;
  let design = designs[opt.design] ? opt.design : 'glass';
  let rig = designs[design]();
  const stage = new THREE.Group(); // floats, hops and squashes whatever orb is on it
  stage.add(rig.group);
  scene.add(stage);
  let pop = 0, popV = 0, sq = 0, sqV = 0;
  let level = null; // null = made up from fakeVoice
  let lv = 0, avg = 0, hit = 0, spin = hash(seed) * 20, last = null;
  let px = 0, side = 0;
  let shown = state, from = state, since = 9, wind = 0, ant = 0; // a change gathers itself (wind) before it lands
  let body = {}, farV = 1, foot = 0.9, lastX = 0, lastY = 0;
  const frame = { t: 0, dt: 0, i: 1, l: 0, k: 0, s: 0, lv: 0, env: 0, hit: 0, pop: 0, since: 9, from: state, vx: 0, vy: 0, spin: 0, px: 0, side: 0, seed };

  // what belongs to the design but lives outside it: its weight, its floor, the turn of its reflections
  function dress() {
    body = BODY[design] || {};
    farV = body.far || 1;
    foot = body.foot || 0.9;
    ground.material.uniforms.uTint.value.set(body.tint || 0xfff1e4);
    ground.material.uniforms.uPower.value = 0.05 * (body.power || 1);
    ground.scale.set(1.3 * Math.max(1, foot / 0.95), 0.24, 1);
    scene.environmentRotation.y = (hash(design.length * 7.3 + design.charCodeAt(0) * 1.9) - 0.5) * 0.7;
  }
  dress();
  const land = () => { shown = state; since = 0; if (!still) popV += KICK[state]; };
  const go = (n) => {
    from = state;
    state = n;
    if (!still && n >= 2) wind = 0.09; else { wind = 0; land(); }
  };

  function measure() {
    const box = own ? target : canvas.parentElement || canvas;
    px = opt.size || Math.max(8, Math.min(box.clientWidth || 0, box.clientHeight || box.clientWidth || 0)) || 64;
    side = Math.min(MAX, Math.round(px * Math.min(2, window.devicePixelRatio || 1)));
    canvas.style.width = canvas.style.height = px + 'px';
    canvas.width = canvas.height = side;
  }

  const o = {
    visible: true,
    draw(t, show = true) {
      const dt = last === null ? 0 : clamp(t - last, 0, 0.05);
      last = t;
      if (wind > 0 && (wind -= dt) <= 0) land();
      const k = still ? 1 : 1 - Math.exp(-dt * RATE[shown]);
      for (let s = 0; s < 4; s++) w[s] += ((s === shown ? 1 : 0) - w[s]) * k;
      ant += ((wind > 0 ? 1 : 0) - ant) * (still ? 1 : 1 - Math.exp(-dt * 40));
      since += dt;

      // the voice, three ways: its level now, its slow average, and the hit of each new syllable
      let want = 0;
      if (shown === 1 || shown === 3) want = level === null ? (still ? 0.5 : fakeVoice(t, seed * 1.37 + shown)) : level;
      const before = lv;
      lv += (want - lv) * (still ? 1 : 1 - Math.exp(-dt * (want > lv ? 12 : 6)));
      avg += (want - avg) * (still ? 1 : 1 - Math.exp(-dt * 1.4));
      const rise = still ? 0 : Math.max(0, lv - before);
      hit = Math.min(1, hit * Math.exp(-dt * 7) + rise * 1.1);

      const tt = t * opt.speed * CALM, ph = seed * 1.7;
      const f = 0.85 + 0.3 * hash(seed * 3.3); // nobody keeps the same time
      // thinking turns in surges, and starts with a twirl
      const surge = 0.5 + 1.0 * Math.pow(0.5 + 0.5 * Math.sin(tt * 2.1 + ph), 2);
      spin += dt * opt.speed * CALM * (0.6 * w[0] + 0.7 * w[1] + 2.2 * surge * w[2] + 1.0 * w[3] + 0.6 * lv * w[3] + (shown === 2 && since < 0.5 ? 1.6 : 0));

      // springs: one kicked by a change of state, one by every syllable (stretch on the attack, squash on landing)
      if (still) { pop = popV = sq = sqV = 0; } else {
        // both settle in one soft swing: they give, they do not wobble
        const om = 6.5, c2 = 2 * Math.max(body.damp || 0, 0.62) * om, h = dt / 2;
        sqV += rise * 1.0 * (w[3] + 0.5 * w[1]);
        for (let n = 0; n < 2; n++) {
          popV += (-om * om * pop - c2 * popV) * h; pop += popV * h;
          sqV += (-110 * sq - 13 * sqV) * h; sq += sqV * h;
        }
      }

      frame.t = tt; frame.dt = dt * opt.speed * CALM;
      frame.i = w[0]; frame.l = w[1]; frame.k = w[2]; frame.s = w[3];
      frame.lv = lv; frame.env = avg; frame.hit = hit; frame.pop = pop; frame.since = since; frame.from = from;
      frame.spin = spin; frame.px = px; frame.side = side;
      if (dt > 0) {
        const kv = 1 - Math.exp(-dt * 18);
        frame.vx += ((stage.position.x - lastX) / dt - frame.vx) * kv;
        frame.vy += ((stage.position.y - lastY) / dt - frame.vy) * kv;
      }
      lastX = stage.position.x; lastY = stage.position.y;
      rig.update(frame);

      // idle is never still, and never busy: now and then a slow sigh, a glance, a small lift
      const per = 4.5 + 4.5 * hash(seed * 7.1 + 3), at = tt / per + hash(seed * 1.9);
      const nth = Math.floor(at), into = (at - nth) * per, kind = Math.floor(hash(nth * 3.7 + seed * 5.3) * 3);
      const bell = into < 1.5 ? Math.pow(Math.sin(Math.PI * into / 1.5), 2) : 0;
      const sigh = kind === 0 ? bell * w[0] : 0;
      const glance = kind === 1 ? bell * w[0] * (hash(nth + seed) < 0.5 ? -1 : 1) : 0;
      const hop = kind === 2 ? 0.45 * bell * w[0] : 0;

      // the whole orb on its stage
      const beat = Math.sin(tt * 4.2 + ph);
      const stretch = sq * (w[3] + 0.6 * w[1]) + 0.025 * lv * w[3] - 0.035 * lv * w[1] + 0.012 * beat * w[2]
        + 0.012 * Math.sin(tt * 1.7 * f + ph) * w[0] + 0.04 * sigh + 0.03 * hop + pop * 0.6 - 0.04 * ant;
      stage.position.set(
        farV * (0.055 * Math.sin(tt * 1.3 * f + ph) * w[2] + 0.02 * Math.sin(tt * 0.9 * f + ph) * w[0] + 0.02 * Math.sin(tt * 1.6 * f + ph) * w[3]),
        farV * (0.045 * Math.sin(tt * 1.5 * f + ph) * (w[0] + 0.4 * w[1]) + 0.025 * Math.sin(tt * 2.4 * f + 2 * ph) * w[2]
          + (0.04 * lv + 0.015 * Math.sin(tt * 2.2 * f + ph)) * w[3] + 0.08 * hop),
        0);
      stage.rotation.set(
        0.14 * w[1], // leans toward whoever is talking
        0.24 * glance,
        0.04 * Math.sin(tt * 1.1 * f + ph) * w[0] + 0.05 * Math.sin(tt * 1.4 * f + ph) * w[2] + 0.025 * Math.sin(tt * 3 + ph) * lv * w[3]);
      const m = 0.93 * (1 + pop) * (1 + 0.04 * sigh + 0.02 * Math.sin(tt * 2.2 + ph) * w[1]) * (1 - 0.02 * ant);
      stage.scale.set(m * (1 - stretch * 0.5), m * (1 + stretch), m * (1 - stretch * 0.5));

      // the floor stays put; the shadow follows and loosens as the orb lifts
      const low = 0.07 * farV;
      ground.visible = opt.floor !== false;
      ground.position.set(stage.position.x * 0.8, -(foot * 0.93 + low), 0);
      ground.material.uniforms.uLift.value = stage.position.y + low;
      ground.material.uniforms.uShow.value = step(44, 110, px);
      if (!show) return;

      renderer.setViewport(0, 0, side, side);
      renderer.setScissor(0, 0, side, side);
      renderer.render(scene, camera);
      ctx.clearRect(0, 0, side, side);
      ctx.drawImage(renderer.domElement, 0, MAX - side, side, side, 0, 0, side, side);
    },
  };

  const redraw = () => (still || manual !== null ? o.draw(clock()) : kick());
  const label = () => canvas.setAttribute('aria-label', `Voice assistant, ${STATES[state]}`);

  canvas.__orb = o;
  measure();
  label();
  orbs.add(o);
  watcher?.observe(canvas);
  const sizer = !opt.size && typeof ResizeObserver === 'function' ? new ResizeObserver(() => { measure(); redraw(); }) : null;
  sizer?.observe(own ? target : canvas.parentElement || canvas);
  o.draw(clock());
  if (!still) kick();

  return {
    canvas,
    state(name) {
      if (name === undefined) return STATES[state];
      const n = STATES.indexOf(name);
      if (n >= 0 && n !== state) { go(n); label(); redraw(); }
      return this;
    },
    // 0..1 from your own audio. Pass null to go back to the made-up voice.
    level(v) { level = v === null ? null : clamp(+v || 0); return this; },
    design(name) {
      if (name === undefined) return design;
      if (designs[name] && name !== design) {
        stage.remove(rig.group);
        dispose(rig.group);
        design = name;
        rig = designs[name]();
        stage.add(rig.group);
        dress();
        popV += 2;
        redraw();
      }
      return this;
    },
    size(v) { opt.size = v || 0; measure(); redraw(); return this; },
    // How fast it lives: 1 is normal, 0.5 half as fast.
    speed(v) { opt.speed = +v || 1; return this; },
    // The pool of light and the shadow under it, on or off.
    floor(on) { opt.floor = on !== false; redraw(); return this; },
    // A little jump, for a tap or a hover.
    poke(force = 1) { popV += 0.9 * force; redraw(); return this; },
    stop() {
      orbs.delete(o);
      watcher?.unobserve(canvas);
      sizer?.disconnect();
      dispose(rig.group);
      if (own) canvas.remove();
    },
  };
}

// Loudness of a microphone (or any MediaStream) as a 0..1 number, for orb.level().
// Returns a stop function.
export function micLevel(stream, onLevel) {
  const AC = window.AudioContext || window.webkitAudioContext;
  const audio = new AC();
  const an = audio.createAnalyser();
  an.fftSize = 512;
  audio.createMediaStreamSource(stream).connect(an);
  const buf = new Uint8Array(an.fftSize);
  let on = true;
  (function tick() {
    if (!on) return;
    an.getByteTimeDomainData(buf);
    let sum = 0;
    for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
    onLevel(clamp(Math.sqrt(sum / buf.length) * 4.5));
    requestAnimationFrame(tick);
  })();
  return () => { on = false; audio.close(); };
}
