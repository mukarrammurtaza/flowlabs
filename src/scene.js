// The 3D inspection line. Page elements marked data-form / data-stage decide what
// the tiles do and where they sit, so layout lives in CSS and not in here.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, InstancedMesh, Mesh, Object3D,
  MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial,
  TorusGeometry, PlaneGeometry, BoxGeometry, DirectionalLight, HemisphereLight,
  PMREMGenerator, CanvasTexture, Color, Vector3, Quaternion, Euler,
  NeutralToneMapping, SRGBColorSpace, PCFShadowMap, BackSide, DynamicDrawUsage, LinearFilter,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const CHECKED = 154;            // agent claims verified in the Lead Agents test
const HELD = 4;                 // false "done" claims planted, all caught
const N = CHECKED + HELD;
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const ramp = (name) => css(name).split(/\s+/).map((c) => new Color(c));

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k;
const ease = (k) => k * k * (3 - 2 * k);
const span = (v, a, b) => ease(clamp((v - a) / (b - a)));
const bump = (v, at, w) => Math.exp(-((v - at) * (v - at)) / (w * w));

// Fixed random values per tile, so every frame is repeatable.
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const R = Array.from({ length: N }, () => Array.from({ length: 6 }, rnd));

/* ---------- formations: (tile, time, out) => position, rotation, scale, colour ---------- */
const TAU = Math.PI * 2;
const held = (i) => i >= CHECKED;
// Moving formations loop. A tile shrinks away at the end of its path (o.f) and grows back at the start.
const loop = (u, d) => span(u, 0, d) * (1 - span(u, 1 - d, 1));
const set = (o, x, y, z, rx = 0, ry = 0, rz = 0, s = 1, checked = 1, hold = 0) => {
  o.p.set(x, y, z); o.e.set(rx, ry, rz); o.s = s; o.c = checked; o.hold = hold; o.h = null; o.f = 1; o.bad = 0;
};

const GATE = 4.6;
function flow(i, t, o) {
  if (held(i)) {
    const j = i - CHECKED;
    return set(o, GATE - 1.75 + j * 1.18, 4.55 + Math.sin(t * 0.9 + j) * 0.07, 0.4, -0.08, -0.32, 0.05 - j * 0.03, 0.82, 1, 1);
  }
  const u = (i / CHECKED + t * 0.018) % 1;
  const x = mix(-19, 17, u);
  const loose = 1 - span(x, -7.5, GATE - 0.4);
  const r = R[i];
  const lane = (i % 3) - 1;
  const swirl = t * 0.12 + r[0] * TAU;
  const ny = ((r[1] - 0.5) * 5.4 - 1.5 + Math.sin(swirl) * 0.35) * loose;
  const nz = (r[2] - 0.5) * 6 * loose;
  const out = span(x, GATE - 1.6, GATE + 3);
  const y = ny + lane * mix(0.12, 1.62, out);
  set(o, x, y + Math.sin(x * 0.28 + 1) * 0.35 * (1 - out), nz,
    (r[3] - 0.5) * 5 * loose + t * 0.22 * loose * (r[4] - 0.5),
    mix(-0.95, (r[4] - 0.5) * 6, loose),
    (r[5] - 0.5) * 4 * loose, mix(1.04, 0.92, loose) + bump(x, GATE + 0.6, 0.8) * 0.16, 1 - loose);
  o.h = clamp((x - GATE + 1.5) / 11 + (lane + 1) * 0.12); o.f = loop(u, 0.04);
}

// The four that couldn't be confirmed stay orange and stay in sight, in a row above whatever is being built.
const parked = (o, t, j, x, y, z = 0.4) => set(o, x + (j - 1.5) * 1.18, y + Math.sin(t * 0.9 + j) * 0.05, z, -0.05, -0.2, 0.04 - j * 0.026, 0.82, 1, 1);

// Agents: one long follow-up sequence. The ring rides up and down it, and each step comes forward as it is read.
const scan = (t) => 0.5 + 0.5 * Math.sin(t * 0.42);
function helix(i, t, o) {
  if (held(i)) return parked(o, t, i - CHECKED, 0, 6.05);
  const k = i / (CHECKED - 1), a = k * TAU * 4.5 + t * 0.16, p = bump(k, scan(t), 0.045), r = 3.3 + p * 0.5;
  set(o, Math.cos(a) * r, (k - 0.5) * 8.2, Math.sin(a) * r, 0.1, -a + Math.PI / 2, 0.06, 0.9 + p * 0.16);
}

// Finding clients: a loose field of businesses. The ring glides over it like a lens, and the ones inside
// straighten up and come forward to be read.
const lens = (t) => [Math.sin(t * 0.34) * 3.5, Math.sin(t * 0.53 + 1) * 2.35];
function find(i, t, o) {
  if (held(i)) return parked(o, t, i - CHECKED, 0, 6.0);
  const c = i % 14, row = Math.floor(i / 14), r = R[i], [lx, ly] = lens(t);
  const gx = (c - 6.5) * 0.92, gy = (5 - row) * 0.9, dx = gx - lx, dy = gy - ly, d = (dx * dx + dy * dy) / 4.2;
  const near = Math.exp(-d * d), off = 1 - near;
  set(o, gx + (r[0] - 0.5) * 0.7 * off, gy + (r[1] - 0.5) * 0.6 * off, near * 0.9 + (r[2] - 0.5) * 1.6 * off,
    (r[3] - 0.5) * 2.2 * off, (r[4] - 0.5) * 2.8 * off, (r[5] - 0.5) * 1.6 * off + Math.sin(t * 0.4 + r[0] * TAU) * 0.08 * off,
    mix(0.5, 0.62, near), near);
}

// Pipelines: scattered on the left, five clean lanes on the right, bad inputs in a row of their own.
function lanes(i, t, o) {
  if (held(i)) return parked(o, t, i - CHECKED, 3.3, 5.05);   // bad inputs, set aside
  const u = (i / CHECKED + t * 0.02) % 1, x = mix(-6, 6, u), r = R[i];
  const loose = 1 - span(x, -4.5, 0.6), lane = (i % 5) - 2;
  set(o, x, mix(lane * 1.55, (r[1] - 0.5) * 9, loose), (r[2] - 0.5) * 6 * loose,
    (r[3] - 0.5) * 5 * loose, mix(-0.85, (r[4] - 0.5) * 6, loose), (r[5] - 0.5) * 4 * loose, 0.94, 1 - loose);
  o.h = (lane + 2) / 4; o.f = loop(u, 0.06);
}

// ERP and tools: everything in one place, a curved wall of records that turn over as they update.
function wall(i, t, o) {
  if (held(i)) return parked(o, t, i - CHECKED, 0, 6.0);
  const cols = 16, c = i % cols, row = Math.floor(i / cols);
  const a = (c / (cols - 1) - 0.5) * 2.1;
  const turn = ease(clamp((((t * 0.16 - c * 0.035 - row * 0.012) % 1) + 1) % 1 * 5));
  const lift = Math.sin(turn * Math.PI) * 0.9;
  set(o, Math.sin(a) * (6.6 - lift), (4.5 - row) * 1.0, -Math.cos(a) * (6.6 - lift) + 4.6, 0, -a + turn * TAU, 0, 0.7);
}

// Integrations: two systems with records travelling between them.
function bridge(i, t, o) {
  if (held(i)) return parked(o, t, i - CHECKED, 0, 4.5);
  const r = R[i];
  if (i % 4 === 0) {
    const u = (i / N + t * 0.035) % 1, dir = i % 8 === 0 ? 1 : -1;
    set(o, mix(-3.2, 3.2, u) * dir, dir * 0.62 + Math.sin(u * Math.PI) * dir * 0.45, 0, 0, -0.75, 0, 0.72);
    o.f = loop(u, 0.08); return;
  }
  const side = i % 2 ? 1 : -1, k = (i * 0.618) % 1, y = 1 - 2 * ((i + 0.5) / N);
  const rad = Math.sqrt(1 - y * y), a = i * 2.39996 + t * 0.1 * side;
  set(o, side * 4.1 + Math.cos(a) * rad * 2.5, y * 2.8, Math.sin(a) * rad * 2.5, Math.asin(-y), Math.PI / 2 - a, 0, 0.62 + k * 0.08);
  o.c = 1 - r[0] * 0.3;
}

// Fixing: one record goes dark, is pulled out and turned round, goes back sound, and the wall stays
// whole for a while. The next look finds a different one.
const FAULTS = [72, 37, 103, 58, 89, 26];
const LOOK = 8, look = (t) => { const n = (t + 1.6) / LOOK; return [FAULTS[Math.floor(n) % FAULTS.length], n % 1]; };
const pulled = (p) => span(p, 0.1, 0.22) * (1 - span(p, 0.6, 0.72));
function fault(i, t, o) {
  if (held(i)) return parked(o, t, i - CHECKED, 0, 6.0);
  const cols = 16, c = i % cols, row = Math.floor(i / cols), [bad, p] = look(t), out = pulled(p);
  const dc = c - (bad % cols), dr = row - Math.floor(bad / cols), push = Math.exp(-(dc * dc + dr * dr) / 5) * out;
  const x = (c - 7.5) * 0.78, y = (4.5 - row) * 1.0;
  if (i === bad) {
    set(o, x, y, (1.35 + Math.sin(t * 0.9) * 0.08) * out, 0, -0.3 * out + span(p, 0.44, 0.6) * TAU, 0.05 * out, mix(0.7, 1.2, out));
    o.bad = span(p, 0.02, 0.08) * (1 - span(p, 0.49, 0.55)); return;
  }
  set(o, x + dc * push * 0.22, y - dr * push * 0.22, -push * 0.7, dr * push * 0.28, dc * push * 0.28, 0, 0.7);
}

// Results: 154 you can count, 14 across and 11 down, read off in order, and the 4 that were held.
function count(i, t, o) {
  if (held(i)) return set(o, (i - CHECKED - 1.5) * 1.12 - 5.6, -6.75, 0.3, 0, 0, 0, 0.82, 1, 1);
  const c = i % 14, row = Math.floor(i / 14);
  const w = Math.sin(c * 0.45 + row * 0.35 - t * 0.7) * 0.06, p = bump(i / CHECKED, ((t * 0.13) % 1.4) - 0.2, 0.045);
  set(o, (c - 6.5) * 1.12, (5 - row) * 1.08 + 0.35, w + p * 0.7, w - p * 0.18, w * 1.6, 0, 0.72 + p * 0.1);
}

// w, h: the world size each formation wants to fill its stage with. cy: where its middle is.
// tall: how far tiles reach up and down, so the ring can be made big enough to pass over them.
// ring: x, y, z, turn about x, turn about y, size.
const HIDDEN = [0, 0, 0, 0, 1.15, 0.001];
const FORMS = {
  flow:   { at: flow,   w: 21, narrow: 14, h: 10.4, cy: 0, tall: 5, ring: () => [GATE, 0, 0, 0.1, 1.02, 1.0], tilt: 0 },
  helix:  { at: helix,  w: 12, narrow: 11, h: 11.8, cy: 0.75, tall: 4.7, ring: (t) => [0, (scan(t) - 0.5) * 8.2, 0, 1.32, 0, 1.62], tilt: 0.12 },
  find:   { at: find,   yaw: -0.1, w: 13, h: 12, cy: 0.75, tall: 5, ring: (t) => [...lens(t), 0.5, 0, 0.12, 0.8], tilt: 0.08 },
  lanes:  { at: lanes,  w: 12.5, h: 10.8, cy: 0.35, tall: 4.7, ring: () => [0.4, 0, 0, 0, 1.25, 1.35], tilt: 0 },
  wall:   { at: wall,   yaw: -0.16, w: 12, h: 12, cy: 0.75, tall: 5, ring: () => HIDDEN, tilt: 0.1 },
  bridge: { at: bridge, w: 13.4, h: 9.4, cy: 0.8, tall: 3.4, ring: () => [0, 0, 0, 0, 1.2, 0.78], tilt: 0.06 },
  fault:  { at: fault,  yaw: -0.14, w: 13, h: 12, cy: 0.75, tall: 5, tilt: 0.12, ring: (t) => {
    const [bad, p] = look(t), c = bad % 16, row = Math.floor(bad / 16);
    return [(c - 7.5) * 0.78, 4.5 - row, 1.5, 0, -0.35, Math.max(0.001, 0.4 * pulled(p))];
  } },
  count:  { at: count,  w: 16, h: 14.6, cy: 0, tall: 6.3, ring: () => HIDDEN, tilt: 0 },
  close:  { at: flow,   w: 21, narrow: 14, h: 10.4, cy: 0, tall: 5, ring: () => [GATE, 0, 0, 0.1, 1.02, 1.0], tilt: 0 },
};

/* ---------- between formations ----------
   Nothing changes shape without passing the check, in one of two ways.
   Sweep: two formations share a stage, so the ring grows and travels across it. A tile sets off as the
   ring goes by, and never overtakes it.
   Drop: the next stage is further down the page, so the ring lies flat over it and every tile falls
   through the middle, nearest first. */
const EDGE = [-6.2, 7.6], HOLE = 2.59;   // HOLE: inside radius of a size-1 ring
const SWEEP = [0.1, 0.72], LAND = 0.24;
// It enters edge-on, so the glass stays clear of the words beside it, and swings open as it travels.
const turned = (x) => mix(1.76, 1.15, ease(clamp((x - EDGE[0]) / 5)));
const level = (p, x) => p.x + p.z / Math.tan(turned(x));
const passes = (p) => mix(SWEEP[0], SWEEP[1], clamp((level(p, level(p, p.x)) - EDGE[0]) / (EDGE[1] - EDGE[0])));   // when the ring is level with p
const DROP = { y: 0.35, z: 2.4, turn: 1.2, size: 1.05 }, FLIGHT = 0.4, RUN = 3.6;
const DOWN = new Vector3(0, -Math.sin(DROP.turn), Math.cos(DROP.turn));
// Two curves that meet in the middle of the ring, both square to it, so a whole tile clears the glass.
function through(a, b, cx, cy, u, i) {
  const v = u < 0.5 ? u * 2 : 2 - u * 2, w = 1 - v, end = u < 0.5 ? a : b, dir = u < 0.5 ? -1 : 1;   // v: 0 at the far end, 1 at the ring
  const p = w * w * w, q = 3 * w * w * v, r = 3 * w * v * v, s = v * v * v;
  const off = Math.sin(i * 2.39996) * 0.9 * (r + s), deep = Math.cos(i * 2.39996) * 0.5 * (r + s);
  const x = end.x * p + mix(cx, end.x, 0.35) * q + cx * (r + s) + off;
  const y = end.y * p + mix(end.y, cy + DOWN.y * RUN * dir, 0.6) * q + (cy + DOWN.y * RUN * 0.5 * dir) * r + cy * s;
  const z = end.z * p + (DROP.z + DOWN.z * RUN * dir) * q + (DROP.z + DOWN.z * RUN * 0.5 * dir) * r + DROP.z * s + deep;
  a.set(x, y, z);
}

/* ---------- materials ---------- */
function tilePrint() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 336;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 336);
  g.fillStyle = '#0a3b5c'; g.fillRect(34, 40, 84, 20);
  g.fillStyle = '#94b7cb';
  [104, 136, 168, 200, 232].forEach((y, k) => g.fillRect(34, y, [188, 164, 188, 130, 176][k], 9));
  g.fillStyle = '#2f6484'; g.fillRect(152, 276, 70, 14);
  const tex = new CanvasTexture(c); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

// The ground colour with a soft glow at the left and right edges, deepest behind the middle.
function backdrop(aspect) {
  const h = 360, w = Math.round(h * aspect), c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), [top, low] = css('--sky').split(/\s+/), glow = css('--glow');
  const base = g.createLinearGradient(0, 0, 0, h); base.addColorStop(0, top); base.addColorStop(1, low);
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const r = Math.max(h * 0.62, w * 0.36);
  [-0.06, 1.06].forEach((x) => {
    const lamp = g.createRadialGradient(x * w, h * 0.34, 0, x * w, h * 0.34, r);
    const [near, mid] = aspect < 1 ? ['99', '45'] : ['f0', '68'];
    lamp.addColorStop(0, glow + near); lamp.addColorStop(0.45, glow + mid); lamp.addColorStop(1, `${glow}00`);
    g.fillStyle = lamp; g.fillRect(0, 0, w, h);
  });
  const tex = new CanvasTexture(c); tex.colorSpace = SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = LinearFilter;
  return tex;
}

function studio(renderer) {
  const s = new Scene();
  s.add(new Mesh(new BoxGeometry(40, 40, 40), new MeshBasicMaterial({ color: '#bfd0da', side: BackSide })));
  const panel = (color, power, x, y, z, w, h) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  panel('#ffffff', 5.5, 0, 17, 5, 22, 12);
  panel('#ffffff', 3, 13, 5, 13, 7, 16);
  panel('#8fe0ff', 2.2, -17, 3, 7, 6, 20);
  panel('#49c8ff', 2.4, 17, -2, -6, 7, 20);
  panel('#bfeaff', 2, -9, -13, 9, 14, 6);
  panel('#2f9fe0', 1.8, -8, 6, -17, 12, 10);
  panel('#0a2c42', 1, 4, -4, 18, 3, 26);
  panel('#0a2c42', 1, 18, 8, 3, 3, 20);
  const pm = new PMREMGenerator(renderer);
  const env = pm.fromScene(s, 0.02).texture; pm.dispose();
  s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  return env;
}

// Formations that move along a path use the time that pauses.
const STREAMS = new Set([FORMS.flow, FORMS.close, FORMS.lanes, FORMS.bridge]);

export function start(canvas, { still = false, manual = false } = {}) {
  const small = Math.min(innerWidth, innerHeight) < 640;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  renderer.transmissionResolutionScale = small || !manual ? 0.5 : 1;

  const scene = new Scene();
  const OK = ramp('--ok'), RAW = ramp('--raw'), HOLD = new Color(css('--hold')), BAD = new Color(css('--bad'));
  scene.environment = studio(renderer); scene.environmentIntensity = 0.66;
  const camera = new PerspectiveCamera(26, 1, 1, 120); camera.position.z = 34;
  const VIEW = 2 * 34 * Math.tan((13 * Math.PI) / 180);
  const world = new Group(); scene.add(world);

  scene.add(new HemisphereLight('#ffffff', '#a3c4d6', 0.5));
  const sun = new DirectionalLight('#ffffff', 2.1);
  sun.position.set(-11, 13, 13); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : manual ? 2048 : 1536); sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 14, bottom: -14, near: 1, far: 50 });
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const paper = { roughness: 0.3 };
  const plain = new MeshStandardMaterial(paper);
  const face = new MeshStandardMaterial({ ...paper, map: tilePrint() });
  const sheet = new RoundedBoxGeometry(1.06, 1.4, 0.07, 3, 0.035);
  // The four rims sit next to each other in the buffer, so they can be one draw instead of four.
  const [first, , , , front, rear] = sheet.groups; sheet.clearGroups();
  sheet.addGroup(first.start, front.start, 0); sheet.addGroup(front.start, front.count, 1); sheet.addGroup(rear.start, rear.count, 0);
  const tiles = new InstancedMesh(sheet, [plain, face], N);
  tiles.instanceMatrix.setUsage(DynamicDrawUsage);
  tiles.castShadow = tiles.receiveShadow = true; tiles.frustumCulled = false;
  world.add(tiles);

  const ring = new Mesh(new TorusGeometry(3.05, 0.46, small ? 28 : 48, small ? 96 : 180), new MeshPhysicalMaterial({
    color: css('--glass') || '#ffffff', roughness: 0.03, transmission: 1, thickness: 1.5, ior: 1.32, dispersion: 5,
    iridescence: 1, iridescenceIOR: 1.5, iridescenceThicknessMaximum: 560, clearcoat: 1,
    attenuationColor: new Color(css('--glass-deep') || '#a8e8ff'), attenuationDistance: 5.5,
    envMap: scene.environment, envMapIntensity: 1.7,   // its own map, so the glass can shine more than the tiles
  }));
  world.add(ring);

  const stops = [...document.querySelectorAll('[data-form]')].map((el) => ({
    el, form: FORMS[el.dataset.form], stage: () => {
      const own = el.querySelector('[data-stage]');
      if (own && own.offsetParent !== null) return own;
      const shared = el.closest('[data-stages]')?.querySelector('[data-stage-shared]');
      return shared && shared.offsetParent !== null ? shared : own || el;
    },
  }));
  const label = document.querySelector('[data-held-label]');
  const covers = [...document.querySelectorAll('[data-cover]')];

  let W = 0, H = 0, sharp = small ? 1.5 : 1.75, late = 0, seen = 0;
  const resize = () => {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, manual ? 3 : sharp));
    renderer.setSize(W, H, false);
    scene.background?.dispose(); scene.background = backdrop(W / H);
    camera.aspect = W / H; camera.updateProjectionMatrix(); dirty = true;
  };

  const A = { p: new Vector3(), e: new Euler() }, B = { p: new Vector3(), e: new Euler() };
  const qa = new Quaternion(), qb = new Quaternion(), qf = new Quaternion(), lean = new Euler(), hand = new Vector3(), dummy = new Object3D(), col = new Color(), v = new Vector3();
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, on: false };
  let reach = 0, speed = 0, burst = still || manual ? 0 : 1;
  let wasForming = false, dirty = true, pos = null, last = 0, time = 9, drift = 9;

  const place = (stop) => {
    const r = stop.stage().getBoundingClientRect(), f = stop.form, unit = VIEW / H;
    const s = Math.min((r.width * unit) / (W < 700 && f.narrow ? f.narrow : f.w), (r.height * unit) / f.h);
    return {
      x: (r.left + r.width / 2 - W / 2) * unit, y: -(r.top + r.height / 2 - H / 2) * unit - f.cy * s, s,
    };
  };

  // Where the reader is, as a number between two neighbouring stops.
  const readScroll = () => {
    const mid = H / 2;
    const ys = stops.map((s) => { const r = s.el.getBoundingClientRect(); return r.top + r.height / 2; });
    let a = 0; while (a < stops.length - 2 && ys[a + 1] <= mid) a++;
    return a + clamp((mid - ys[a]) / (ys[a + 1] - ys[a]));
  };

  function draw(t, dt, show = true) {
    const goal = readScroll(), before = pos;
    if (pos === null || still || Math.abs(goal - pos) > 2.5) pos = goal;
    else pos += (goal - pos) * (1 - Math.exp(-dt * 7));
    // how fast the reader is moving, smoothed: the scene leans into it and the stream runs quicker
    const rush = before === null || still || !dt ? 0 : clamp((pos - before) / dt, -2, 2);
    speed += (rush - speed) * (1 - Math.exp(-dt * 5));
    const a = Math.min(stops.length - 2, Math.floor(pos)), raw = clamp((pos - a - 0.12) / 0.76);
    const k = still ? Math.round(raw) : ease(raw);
    const sa = stops[a], sb = stops[a + 1], pa = place(sa), pb = place(sb), fa = sa.form, fb = sb.form;

    pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 6));
    pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 6));
    world.position.set(mix(pa.x, pb.x, k), mix(pa.y, pb.y, k), 0);
    world.scale.setScalar(mix(pa.s, pb.s, k));
    world.rotation.set(mix(fa.tilt, fb.tilt, k) + pointer.y * 0.05 - speed * 0.05, mix(fa.yaw || 0, fb.yaw || 0, k) + pointer.x * 0.12 + Math.sin(t * 0.23) * 0.035, 0);
    reach += ((pointer.on ? 1 : 0) - reach) * (1 - Math.exp(-dt * 4));
    if (reach > 0.01) {
      const unit = VIEW / H; world.updateMatrixWorld();
      hand.set(pointer.x * W * unit, -pointer.y * H * unit, 0); world.worldToLocal(hand);
    }

    const swap = sa.stage() !== sb.stage(), ta = STREAMS.has(fa) ? drift : t, tb = STREAMS.has(fb) ? drift : t;
    const sw = world.scale.x, ka = pa.s / sw, kb = pb.s / sw;   // each formation keeps its own place on the page
    const ax = (pa.x - world.position.x) / sw, ay = (pa.y - world.position.y) / sw, bx = (pb.x - world.position.x) / sw, by = (pb.y - world.position.y) / sw;
    const gate = by + (fb.cy + fb.h / 2 + DROP.y) * kb;
    const along = mix(EDGE[0], EDGE[1], clamp((k - SWEEP[0]) / (SWEEP[1] - SWEEP[0])));

    for (let i = 0; i < N; i++) {
      fa.at(i, ta, A); A.px = A.p.x;
      let s = A.s * A.f, c = A.c, hold = A.hold;
      A.p.multiplyScalar(ka); A.p.x += ax; A.p.y += ay; s *= ka;
      qa.setFromEuler(A.e);
      if (k > 0) {
        fb.at(i, tb, B); B.px = B.p.x; B.p.multiplyScalar(kb); B.p.x += bx; B.p.y += by; qb.setFromEuler(B.e);
        let ki;
        if (held(i)) {   // held tiles never go through the check: they move over to the next place and wait
          ki = ease(clamp((k - 0.1 - (i - CHECKED) * 0.04) / 0.62)); A.p.lerp(B.p, ki); A.p.z += Math.sin(ki * Math.PI) * 2.2;
          if (swap) {   // down the outside of the ring, then in to their place once it has gone
            const last = fb === FORMS.count, back = last ? span(ki, 0.6, 1) : span(k, 0.9, 1);
            A.p.x = mix(A.p.x, bx + (last ? -4.6 : 4.6) * kb, span(ki, 0, 0.4) * (1 - back));
          } else { const d = (A.p.x - along) / 2.6; A.p.z += 3.8 * Math.exp(-d * d) * span(k, 0, 0.1) * (1 - span(k, 0.76, 1)); }   // step forward as the glass goes by behind
          qa.slerp(qb, ki);
        } else if (swap) {
          const near = fa === FORMS.flow ? Math.min(1, Math.abs(A.px - GATE) / 23) : clamp((A.px + fa.w / 2) / fa.w) * 0.3 + clamp((ay + fa.tall * ka - A.p.y) / (fa.tall * 2 * ka)) * -0.7 + 0.7;
          ki = ease(clamp((k - 0.08 - near * (0.84 - FLIGHT)) / FLIGHT));
          through(A.p, B.p, bx, gate, ki, i);
          qf.setFromEuler(lean.set(-0.5, R[i][0] * 0.6 - 0.3, Math.sin(i) * 0.3));
          if (ki < 0.5) qa.slerp(qf, ease(ki * 2)); else qa.copy(qf).slerp(qb, ease(ki * 2 - 1));
        } else {
          const from = passes(A.p), to = Math.max(from, passes(B.p)) + LAND;
          ki = ease(clamp((k - from) / (to - from)));
          A.p.lerp(B.p, ki); A.p.z += Math.sin(ki * Math.PI) * 1.3; qa.slerp(qb, ki);
        }
        c = mix(A.c, B.c, ki); hold = mix(A.hold, B.hold, ki); A.bad = mix(A.bad, B.bad, ki);
        s = mix(A.s * ka, B.s * kb, ki) * mix(A.f, 1, span(ki, 0.6, 1)) * mix(1, B.f, span(ki, 0, 0.4));
      }
      if (reach > 0.01) {   // tiles part gently around the pointer
        const dx = A.p.x - hand.x, dy = A.p.y - hand.y, near = Math.exp(-(dx * dx + dy * dy) / 2.6) * reach;
        A.p.x += dx * near * 0.35; A.p.y += dy * near * 0.35; A.p.z += near * 0.9;
        lean.set(-dy * near * 0.3, dx * near * 0.3, 0); qa.multiply(qf.setFromEuler(lean));
      }
      dummy.position.copy(A.p); dummy.quaternion.copy(qa); dummy.scale.setScalar(s); dummy.updateMatrix();
      tiles.setMatrixAt(i, dummy.matrix);
      const hue = (o, w) => (o.h === null ? clamp(o.px / w + 0.5) : o.h);
      const h = k > 0 ? mix(hue(A, fa.w), hue(B, fb.w), clamp(k)) : hue(A, fa.w);
      const seg = h * (OK.length - 1), n = Math.min(OK.length - 2, Math.floor(seg));
      col.copy(OK[n]).lerp(OK[n + 1], seg - n);
      if (c < 1) col.lerp(RAW[i % RAW.length], 1 - c);
      if (hold > 0) col.lerp(HOLD, hold);
      if (A.bad > 0) col.lerp(BAD, A.bad);
      tiles.setColorAt(i, col);
    }
    tiles.instanceMatrix.needsUpdate = true; tiles.instanceColor.needsUpdate = true;

    // The ring leaves what it was doing, does its part of the change, then settles for the next formation.
    const put = (g, x, y, z) => [g[0] * z + x, g[1] * z + y, g[2] * z, g[3], g[4], g[5] * z];
    const ra = put(fa.ring(ta), ax, ay, ka), rb = put(fb.ring(tb), bx, by, kb);
    const busy = swap ? [bx, gate, DROP.z, DROP.turn, 0, DROP.size]
      : [along, 0, 0, 0, turned(along), Math.max(fa.tall, fb.tall) / HOLE];
    const meet = span(k, 0, 0.11), leave = swap ? span(k, 0.8, 0.95) : span(k, 0.76, 1);
    const m = (n) => mix(mix(ra[n], busy[n], meet), rb[n], leave);
    ring.position.set(m(0), m(1), m(2)); ring.rotation.set(m(3), m(4) + Math.sin(t * 0.35) * 0.05, 0);
    ring.scale.setScalar(m(5)); ring.visible = m(5) > 0.02;

    const forming = !still && raw > 0 && raw < 1;
    if (forming !== wasForming) document.documentElement.classList.toggle('is-forming', wasForming = forming);
    if (!show) return;
    renderer.render(scene, camera);

    if (label) {
      const left = W <= 900;   // on narrow screens there is only room on the left of the held tiles
      v.set(left ? GATE - 2.3 : GATE + 2.45, 4.55, 0.4); world.updateMatrixWorld(); world.localToWorld(v); v.project(camera);
      label.style.transform = `translate(${(v.x * 0.5 + 0.5) * W}px, ${(-v.y * 0.5 + 0.5) * H}px) translate(${left ? '-100%' : '0'}, -50%)`;
      label.style.opacity = a === 0 ? 1 - clamp(raw * 4) : 0;
    }
  }

  const covered = () => covers.some((el) => { const r = el.getBoundingClientRect(); return r.top <= 0 && r.bottom >= H; });
  // If frames keep arriving late, draw fewer pixels. Never goes back up, so it can't flicker between sizes.
  const pace = (ms) => {
    if (document.hidden || ms > 400) return;
    seen++; if (ms > 21) late++;
    if (seen < 45) return;
    if (late > 18 && sharp > 1) { sharp = Math.max(1, sharp - 0.3); resize(); }
    seen = late = 0;
  };
  // Streams hold still while tiles are changing places, so the order they leave in can't shuffle.
  let going = 1;
  const step = (dt, rate = 1) => {
    going += ((wasForming ? 0 : 1) - going) * (1 - Math.exp(-dt * 9));
    time += dt * rate; drift += dt * rate * going;
  };
  const rest = () => { pos = null; if (label) label.style.opacity = 0; };
  const tick = (now) => {
    const gap = now - last, dt = Math.min(0.05, last ? gap / 1000 : 0.016), first = !last; last = now;
    if (covered()) { rest(); return; }
    if (!still && !first) pace(gap);
    if (still) { if (dirty) { draw(time, 1); dirty = false; } return; }
    // The stream arrives fast and settles; after that it only hurries while the reader scrolls.
    burst *= Math.exp(-dt * 2.6);
    step(dt, 1 + burst * 9 + Math.abs(speed) * 1.5); draw(time, dt);
  };

  new ResizeObserver(resize).observe(canvas); resize();
  addEventListener('scroll', () => { dirty = true; }, { passive: true });
  if (!still && matchMedia('(pointer: fine)').matches) addEventListener('pointermove', (e) => {
    pointer.tx = e.clientX / W - 0.5; pointer.ty = e.clientY / H - 0.5; pointer.on = true;
  }, { passive: true });
  document.addEventListener('pointerleave', () => { pointer.on = false; });
  document.addEventListener('visibilitychange', () => {
    if (manual) return;
    last = 0; renderer.setAnimationLoop(document.hidden ? null : tick);
  });
  draw(time, 1);
  if (!manual) renderer.setAnimationLoop(tick);
  // For the recorder: step by hand. With show off it only keeps the motion going, so any frame can be reached exactly.
  return { seek: (t) => { time = drift = t; }, frame: (dt, show = true) => { if (!still) step(dt); if (!covered()) draw(time, dt, show); else rest(); } };
}
