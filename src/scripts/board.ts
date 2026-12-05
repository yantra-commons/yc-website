/*
  The Yantra Commons board: a circuit board built in three.js, procedurally, from a fixed seed.

  The scroll drives one value, s, from 0 to 2:
    0  the hero      the whole board at an angle, swaying with the pointer, current running
                     along its copper traces
    1  the mission   the camera closes in while the board comes apart into its layers:
                     board, copper, silkscreen, parts (it can be taken apart, so it is)
    2  the vision    the camera pulls back and up, and a field of boards fills the ground to
                     the horizon (open devices everywhere)

  Reduced motion: one still frame of the hero composition, no pulses, no sway, no scroll.
  Phones: a lighter board (fewer parts, a smaller field, bloom at half resolution).
*/
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type V2 = [number, number];
type Path = { pts: V2[]; len: number; cum: number[] };

const COLORS = {
  bg: 0x040806,
  mask: 0x0b3a28,
  maskEdge: 0x072619,
  copper: 0x2f8a5f,
  gold: 0xe2b45a,
  pulse: new THREE.Color(1.0, 0.78, 0.38).multiplyScalar(2.1),
  silk: 0xeeeadb,
  die: 0x111513,
  led: new THREE.Color(0.35, 1.0, 0.6).multiplyScalar(1.6),
};

const W = 8; // board width (x)
const D = 5; // board depth (z)
const T = 0.16; // board thickness
const TOP = T / 2;

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const smooth = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function makePath(pts: V2[]): Path {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  return { pts, len: cum[cum.length - 1], cum };
}
function pointAt(p: Path, d: number, out: THREE.Vector3): number {
  const dist = Math.max(0, Math.min(p.len, d));
  let i = 1;
  while (i < p.cum.length - 1 && p.cum[i] < dist) i++;
  const a = p.pts[i - 1];
  const b = p.pts[i];
  const seg = p.cum[i] - p.cum[i - 1] || 1;
  const t = (dist - p.cum[i - 1]) / seg;
  out.set(lerp(a[0], b[0], t), 0, lerp(a[1], b[1], t));
  return Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
}

/* ---------- Routing: bundles of traces leave the main chip, jog at 45°, end in vias ---------- */

function route(rand: () => number, light: boolean) {
  const paths: Path[] = [];
  const chip = 0.82; // half size of the main chip including its pins
  const pins = light ? 8 : 12;
  const pitch = 0.11;
  const sides: { dir: V2; perp: V2; limit: number }[] = [
    { dir: [1, 0], perp: [0, 1], limit: W / 2 - 0.35 },
    { dir: [-1, 0], perp: [0, 1], limit: W / 2 - 0.35 },
    { dir: [0, 1], perp: [1, 0], limit: D / 2 - 0.3 },
    { dir: [0, -1], perp: [1, 0], limit: D / 2 - 0.3 },
  ];
  for (const s of sides) {
    // split each side's pins into two bundles that jog in opposite directions
    const half = Math.floor(pins / 2);
    for (let b = 0; b < 2; b++) {
      const sign = b === 0 ? -1 : 1;
      const start = b === 0 ? 0 : half;
      const count = b === 0 ? half : pins - half;
      const out0 = 0.25 + rand() * 0.35;
      const jog = 0.35 + rand() * 0.55;
      for (let k = 0; k < count; k++) {
        const j = start + k;
        const o = (j - (pins - 1) / 2) * pitch;
        // the trace furthest along the jog turns first, so the bundle stays parallel
        const rank = sign < 0 ? k : count - 1 - k;
        const a = chip + out0 + rank * pitch * 0.42;
        const end = Math.min(s.limit, a + jog + 0.6 + rand() * (s.limit - a - jog));
        const p0: V2 = [s.dir[0] * chip + s.perp[0] * o, s.dir[1] * chip + s.perp[1] * o];
        const p1: V2 = [s.dir[0] * a + s.perp[0] * o, s.dir[1] * a + s.perp[1] * o];
        const p2: V2 = [
          s.dir[0] * (a + jog) + s.perp[0] * (o + sign * jog),
          s.dir[1] * (a + jog) + s.perp[1] * (o + sign * jog),
        ];
        const p3: V2 = [
          s.dir[0] * end + s.perp[0] * (o + sign * jog),
          s.dir[1] * end + s.perp[1] * (o + sign * jog),
        ];
        const inside = (p: V2) => Math.abs(p[0]) < W / 2 - 0.2 && Math.abs(p[1]) < D / 2 - 0.2;
        if (inside(p2) && inside(p3) && end > a + jog + 0.1) paths.push(makePath([p0, p1, p2, p3]));
      }
    }
  }
  // a few long bus lines along the board, for depth
  const buses = light ? 3 : 6;
  for (let i = 0; i < buses; i++) {
    const z = -D / 2 + 0.45 + i * 0.09;
    const x0 = -W / 2 + 0.6;
    const x1 = W / 2 - 0.6 - rand() * 1.5;
    paths.push(makePath([[x0, z], [x1 - 0.4, z], [x1, z + 0.4]]));
  }
  return paths;
}

/* ---------- Geometry helpers ---------- */

function traceGeometry(paths: Path[], width: number) {
  const parts: THREE.BufferGeometry[] = [];
  for (const p of paths) {
    for (let i = 1; i < p.pts.length; i++) {
      const [ax, az] = p.pts[i - 1];
      const [bx, bz] = p.pts[i];
      const len = Math.hypot(bx - ax, bz - az);
      const g = new THREE.BoxGeometry(len + width, 0.014, width);
      g.rotateY(Math.atan2(-(bz - az), bx - ax));
      g.translate((ax + bx) / 2, TOP + 0.007, (az + bz) / 2);
      parts.push(g);
    }
  }
  return mergeGeometries(parts);
}

function instanced(geo: THREE.BufferGeometry, mat: THREE.Material, mats: THREE.Matrix4[]) {
  const m = new THREE.InstancedMesh(geo, mat, mats.length);
  mats.forEach((x, i) => m.setMatrixAt(i, x));
  m.instanceMatrix.needsUpdate = true;
  return m;
}
const at = (x: number, y: number, z: number, ry = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)),
    new THREE.Vector3(sx, sy, sz),
  );

/* ---------- Silkscreen: outlines and designators drawn once on a canvas ---------- */

type Foot = { x: number; z: number; w: number; d: number; ref: string };
function silkTexture(feet: Foot[], year: number) {
  const s = 256; // pixels per unit
  const c = document.createElement('canvas');
  c.width = W * s;
  c.height = D * s;
  const g = c.getContext('2d')!;
  g.strokeStyle = '#eeeadb';
  g.fillStyle = '#eeeadb';
  g.lineWidth = 3;
  const X = (x: number) => (x + W / 2) * s;
  const Z = (z: number) => (z + D / 2) * s;
  g.font = '600 26px "Martian Mono Variable", ui-monospace, monospace';
  for (const f of feet) {
    g.strokeRect(X(f.x - f.w / 2 - 0.04), Z(f.z - f.d / 2 - 0.04), (f.w + 0.08) * s, (f.d + 0.08) * s);
    g.fillText(f.ref, X(f.x - f.w / 2 - 0.04), Z(f.z - f.d / 2 - 0.08));
  }
  // board legend
  g.font = '600 64px "Martian Mono Variable", ui-monospace, monospace';
  g.fillText('YANTRA COMMONS', X(-W / 2 + 0.35), Z(D / 2 - 0.42));
  g.font = '500 30px "Martian Mono Variable", ui-monospace, monospace';
  g.fillText(`OPEN HARDWARE · REV ${year}`, X(-W / 2 + 0.36), Z(D / 2 - 0.25));
  // pin-1 marks and a board outline inset
  g.lineWidth = 2;
  g.setLineDash([14, 10]);
  g.strokeRect(X(-W / 2 + 0.12), Z(-D / 2 + 0.12), (W - 0.24) * s, (D - 0.24) * s);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/* A flat picture of the copper, for the far boards of the field (cheap: one texture) */
function fieldTexture(paths: Path[]) {
  const s = 96;
  const c = document.createElement('canvas');
  c.width = W * s;
  c.height = D * s;
  const g = c.getContext('2d')!;
  g.fillStyle = '#0b3a28';
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = '#3aa874';
  g.lineWidth = 3;
  g.lineJoin = 'round';
  for (const p of paths) {
    g.beginPath();
    p.pts.forEach(([x, z], i) => (i ? g.lineTo((x + W / 2) * s, (z + D / 2) * s) : g.moveTo((x + W / 2) * s, (z + D / 2) * s)));
    g.stroke();
  }
  g.fillStyle = '#121715';
  g.fillRect((W / 2 - 0.7) * s, (D / 2 - 0.7) * s, 1.4 * s, 1.4 * s);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------- The scene ---------- */

export type Board = { setProgress(s: number): void; dispose(): void };

export async function mountBoard(canvas: HTMLCanvasElement, opts: { reduced: boolean }): Promise<Board> {
  const light = Math.min(window.innerWidth, window.innerHeight) < 700 || (navigator.hardwareConcurrency || 8) <= 4;
  const rand = rng(20261206);
  const year = new Date().getFullYear();
  if (document.fonts?.ready) await document.fonts.ready;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, light ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.bg);
  scene.fog = new THREE.FogExp2(COLORS.bg, 0.028);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);

  scene.add(new THREE.HemisphereLight(0x9fd6b8, 0x020403, 0.6));
  const key = new THREE.DirectionalLight(0xfff1d6, 2.2);
  key.position.set(5, 9, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x5fd1a0, 1.4);
  rim.position.set(-6, 3, -6);
  scene.add(rim);

  /* materials */
  const mMask = new THREE.MeshStandardMaterial({ color: COLORS.mask, roughness: 0.55, metalness: 0.05 });
  const mEdge = new THREE.MeshStandardMaterial({ color: COLORS.maskEdge, roughness: 0.8 });
  const mCopper = new THREE.MeshStandardMaterial({ color: COLORS.copper, roughness: 0.4, metalness: 0.35, emissive: 0x0a2a1b });
  const mGold = new THREE.MeshStandardMaterial({ color: COLORS.gold, roughness: 0.28, metalness: 1 });
  const mHole = new THREE.MeshBasicMaterial({ color: 0x010302 });
  const mDie = new THREE.MeshStandardMaterial({ color: COLORS.die, roughness: 0.62, metalness: 0.1 });
  const mCeramic = new THREE.MeshStandardMaterial({ color: 0xb59a6a, roughness: 0.5 });
  const mSilver = new THREE.MeshStandardMaterial({ color: 0xb9bcb8, roughness: 0.38, metalness: 1 });
  const mPulse = new THREE.MeshBasicMaterial({ color: COLORS.pulse, toneMapped: false });
  const mLed = new THREE.MeshBasicMaterial({ color: COLORS.led, toneMapped: false });

  /* the board, in layers that come apart */
  const board = new THREE.Group();
  const lSub = new THREE.Group();
  const lCopper = new THREE.Group();
  const lSilk = new THREE.Group();
  const lParts = new THREE.Group();
  board.add(lSub, lCopper, lSilk, lParts);
  scene.add(board);

  const slab = new THREE.Mesh(new THREE.BoxGeometry(W, T, D), [mEdge, mEdge, mMask, mMask, mEdge, mEdge]);
  lSub.add(slab);
  // mounting holes
  const holes: THREE.Matrix4[] = [];
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as V2[]) holes.push(at(x * (W / 2 - 0.3), TOP + 0.004, z * (D / 2 - 0.3)));
  lSub.add(instanced(new THREE.CylinderGeometry(0.16, 0.16, 0.012, 40), mGold, holes));
  lSub.add(instanced(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 32), mHole, holes));

  /* copper */
  const paths = route(rand, light);
  lCopper.add(new THREE.Mesh(traceGeometry(paths, 0.032), mCopper));
  const viaM = paths.map((p) => {
    const e = p.pts[p.pts.length - 1];
    return at(e[0], TOP + 0.012, e[1]);
  });
  lCopper.add(instanced(new THREE.CylinderGeometry(0.055, 0.055, 0.018, 20), mGold, viaM));
  lCopper.add(instanced(new THREE.CylinderGeometry(0.024, 0.024, 0.024, 12), mHole, viaM));

  /* current: short comets of light running out along the traces */
  const comets = paths.map((p, i) => ({
    path: p,
    speed: 0.9 + rand() * 1.1,
    offset: rand() * 10,
    gap: 1.5 + rand() * 3,
    live: i % (light ? 3 : 2) === 0,
  })).filter((c) => c.live);
  const TAIL = 4;
  const pulseMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.02, 0.036), mPulse, comets.length * TAIL);
  pulseMesh.position.y = TOP + 0.02;
  lCopper.add(pulseMesh);

  /* parts */
  const feet: Foot[] = [];
  // the main chip: a QFP with pins on four sides
  const qfp = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.16, 1.44), mDie);
  qfp.position.y = TOP + 0.09;
  lParts.add(qfp);
  const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.005, 20), new THREE.MeshStandardMaterial({ color: 0x2a302d, roughness: 0.6 }));
  dot.position.set(-0.55, TOP + 0.172, -0.55);
  lParts.add(dot);
  feet.push({ x: 0, z: 0, w: 1.64, d: 1.64, ref: 'U1' });
  const qPins: THREE.Matrix4[] = [];
  const pins = light ? 8 : 12;
  for (let j = 0; j < pins; j++) {
    const o = (j - (pins - 1) / 2) * 0.11;
    qPins.push(at(0.79, TOP + 0.03, o), at(-0.79, TOP + 0.03, o), at(o, TOP + 0.03, 0.79, Math.PI / 2), at(o, TOP + 0.03, -0.79, Math.PI / 2));
  }
  lParts.add(instanced(new THREE.BoxGeometry(0.16, 0.03, 0.045), mGold, qPins));

  // small chips (SOIC-8), placed clear of the traces' main runs
  const soic: V2[] = light ? [[-2.6, -1.4], [2.6, 1.3]] : [[-2.6, -1.4], [2.6, 1.3], [-2.7, 1.2], [2.8, -1.3]];
  const soicPins: THREE.Matrix4[] = [];
  soic.forEach(([x, z], i) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.42), mDie);
    b.position.set(x, TOP + 0.07, z);
    lParts.add(b);
    feet.push({ x, z, w: 0.62, d: 0.62, ref: `U${i + 2}` });
    for (let k = 0; k < 4; k++) {
      const px = x - 0.24 + k * 0.16;
      soicPins.push(at(px, TOP + 0.02, z + 0.26, Math.PI / 2), at(px, TOP + 0.02, z - 0.26, Math.PI / 2));
    }
  });
  lParts.add(instanced(new THREE.BoxGeometry(0.12, 0.025, 0.04), mGold, soicPins));

  // passives: 0805 resistors and capacitors scattered along free ground
  const passive: THREE.Matrix4[] = [];
  const caps: THREE.Matrix4[] = [];
  const ends: THREE.Matrix4[] = [];
  const nP = light ? 18 : 40;
  let tries = 0;
  while (passive.length + caps.length < nP && tries++ < 600) {
    const x = (rand() - 0.5) * (W - 1);
    const z = (rand() - 0.5) * (D - 0.9);
    if (Math.abs(x) < 1.3 && Math.abs(z) < 1.3) continue;
    if (Math.abs(z + D / 2 - 0.6) < 0.35) continue; // keep the bus lines clear
    if (soic.some(([sx, sz]) => Math.abs(sx - x) < 0.6 && Math.abs(sz - z) < 0.5)) continue;
    const rot = rand() < 0.5 ? 0 : Math.PI / 2;
    const isCap = rand() < 0.45;
    (isCap ? caps : passive).push(at(x, TOP + 0.03, z, rot));
    const ox = rot ? 0 : 0.085;
    const oz = rot ? 0.085 : 0;
    ends.push(at(x + ox, TOP + 0.03, z + oz, rot), at(x - ox, TOP + 0.03, z - oz, rot));
    if (rand() < 0.35) feet.push({ x, z, w: rot ? 0.12 : 0.24, d: rot ? 0.24 : 0.12, ref: `${isCap ? 'C' : 'R'}${feet.length + 1}` });
  }
  lParts.add(instanced(new THREE.BoxGeometry(0.15, 0.05, 0.09), mDie, passive));
  lParts.add(instanced(new THREE.BoxGeometry(0.15, 0.05, 0.09), mCeramic, caps));
  lParts.add(instanced(new THREE.BoxGeometry(0.03, 0.055, 0.095), mSilver, ends));

  // two electrolytic capacitors, a crystal, a USB connector, a pin header and a status LED
  for (const [x, z] of [[-3.2, 0.1], [-3.2, -0.55]] as V2[]) {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.48, 40), mSilver);
    can.position.set(x, TOP + 0.24, z);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.01, 40), new THREE.MeshStandardMaterial({ color: 0x1a3a7a, roughness: 0.4 }));
    top.position.set(x, TOP + 0.485, z);
    lParts.add(can, top);
    feet.push({ x, z, w: 0.48, d: 0.48, ref: `C${feet.length + 1}` });
  }
  const xtal = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.18), mSilver);
  xtal.position.set(1.35, TOP + 0.06, -1.15);
  lParts.add(xtal);
  feet.push({ x: 1.35, z: -1.15, w: 0.42, d: 0.18, ref: 'Y1' });
  const usb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 0.62), mSilver);
  usb.position.set(-W / 2 + 0.22, TOP + 0.12, 1.25);
  lParts.add(usb);
  feet.push({ x: -W / 2 + 0.22, z: 1.25, w: 0.55, d: 0.62, ref: 'J1' });
  const header = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 0.22), mDie);
  header.position.set(1.2, TOP + 0.05, -D / 2 + 0.28);
  lParts.add(header);
  const hPins: THREE.Matrix4[] = [];
  for (let k = 0; k < 10; k++) hPins.push(at(0.03 + k * 0.26, TOP + 0.25, -D / 2 + 0.28));
  lParts.add(instanced(new THREE.BoxGeometry(0.05, 0.4, 0.05), mGold, hPins));
  feet.push({ x: 1.2, z: -D / 2 + 0.28, w: 2.6, d: 0.22, ref: 'J2' });
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.09), mLed);
  led.position.set(2.2, TOP + 0.05, 0.95);
  lParts.add(led);
  feet.push({ x: 2.2, z: 0.95, w: 0.16, d: 0.09, ref: 'D1' });

  /* silkscreen */
  const silk = new THREE.Mesh(
    new THREE.PlaneGeometry(W, D),
    new THREE.MeshBasicMaterial({ map: silkTexture(feet, year), transparent: true, opacity: 0.85, depthWrite: false, color: 0xb9b5a6 }),
  );
  silk.rotation.x = -Math.PI / 2;
  silk.position.y = TOP + 0.003;
  lSilk.add(silk);

  /* the field: many boards to the horizon, for the vision */
  const fieldMat = new THREE.MeshStandardMaterial({ map: fieldTexture(paths), roughness: 0.6, metalness: 0.05, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 });
  fieldMat.emissiveMap = fieldMat.map;
  const span = light ? 4 : 7;
  const cells: { x: number; z: number; d: number; y: number; r: number }[] = [];
  for (let i = -span; i <= span; i++) {
    for (let j = -span; j <= span; j++) {
      if (i === 0 && j === 0) continue;
      const x = i * (W + 1.6);
      const z = j * (D + 1.6);
      cells.push({ x, z, d: Math.hypot(i, j) / (span * 1.42), y: -0.25 - rand() * 0.3, r: (rand() - 0.5) * 0.05 });
    }
  }
  const field = new THREE.InstancedMesh(new THREE.BoxGeometry(W, T, D), fieldMat, cells.length);
  field.visible = false;
  scene.add(field);

  /* post */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.7, 0.5, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* camera keyframes: [position, target] */
  const K = [
    { p: new THREE.Vector3(0, 6.8, 11), t: new THREE.Vector3(0, -0.4, 0) },
    { p: new THREE.Vector3(7.2, 3.6, 7.6), t: new THREE.Vector3(0.2, 1.05, 0) },
    { p: new THREE.Vector3(0, 27, 22), t: new THREE.Vector3(0, 0, -2) },
  ];
  const camP = new THREE.Vector3();
  const camT = new THREE.Vector3();

  let w = 0;
  let h = 0;
  let shift = 0;
  let lift = 0;
  let far = 1;
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloom.resolution.set(light ? w / 2 : w, light ? h / 2 : h);
    camera.aspect = w / h;
    // on wide screens the board sits right of centre, leaving the left for the words
    shift = w >= 900 ? w * 0.2 : 0;
    // on narrow screens the words sit low, so the board rides in the upper half
    lift = w < 900 ? h * 0.17 : 0;
    far = w / h < 1 ? Math.pow(h / w, 0.55) : 1;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  let target = 0;
  let s = 0;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const onMove = (e: PointerEvent) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  if (!opts.reduced) window.addEventListener('pointermove', onMove, { passive: true });

  const tmp = new THREE.Vector3();
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const sc = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const clock = new THREE.Clock();

  function frame() {
    const t = clock.getElapsedTime();
    s += (target - s) * (opts.reduced ? 1 : 0.06);
    pointer.sx += (pointer.x - pointer.sx) * 0.05;
    pointer.sy += (pointer.y - pointer.sy) * 0.05;

    const a = smooth(Math.min(s, 1));
    const b = smooth(Math.max(0, s - 1));
    const explode = s <= 1 ? a : 1 - b;
    const v = b;

    // camera
    if (s <= 1) {
      camP.lerpVectors(K[0].p, K[1].p, a);
      camT.lerpVectors(K[0].t, K[1].t, a);
    } else {
      camP.lerpVectors(K[1].p, K[2].p, b);
      camT.lerpVectors(K[1].t, K[2].t, b);
    }
    // tall screens see less across, so the camera stands further back
    if (far > 1) camP.sub(camT).multiplyScalar(far).add(camT);
    camera.position.copy(camP);
    camera.lookAt(camT);
    camera.setViewOffset(w, h, -shift * (1 + v * 0.45), lift, w, h);

    // the board sways with the pointer and breathes when idle
    const calm = 1 - v * 0.8;
    board.rotation.y = (opts.reduced ? -0.18 : Math.sin(t * 0.16) * 0.14 - 0.18 + pointer.sx * 0.22) * calm;
    board.rotation.x = opts.reduced ? 0 : pointer.sy * 0.06 * calm;

    // the layers come apart
    lCopper.position.y = explode * 0.7;
    lSilk.position.y = explode * 1.35;
    lParts.position.y = explode * 2.0;
    // lifted, the silkscreen thins so it does not flare
    (silk.material as THREE.MeshBasicMaterial).opacity = 0.85 - explode * 0.4;

    // current
    let n = 0;
    for (const c of comets) {
      const cycle = c.path.len + c.gap;
      const head = opts.reduced ? c.path.len * 0.6 : ((t * c.speed + c.offset) % cycle);
      for (let k = 0; k < TAIL; k++) {
        const d = head - k * 0.06;
        // pulses are born a little way out from the chip, so they do not pile up at its pins
        const visible = d > 0.35 && d < c.path.len;
        const ang = pointAt(c.path, d, tmp);
        q.setFromAxisAngle(up, ang);
        const fall = 1 - k / TAIL;
        sc.set(visible ? fall : 0, visible ? 1 : 0, visible ? fall : 0);
        m4.compose(tmp, q, sc);
        pulseMesh.setMatrixAt(n++, m4);
      }
    }
    pulseMesh.instanceMatrix.needsUpdate = true;

    // the field rises out of the dark, nearest boards first
    field.visible = v > 0.001;
    if (field.visible) {
      cells.forEach((c, i) => {
        const g = smooth((v - c.d * 0.55) / 0.45);
        tmp.set(c.x, c.y - (1 - g) * 2.5, c.z);
        q.setFromAxisAngle(up, c.r);
        sc.set(g, g, g);
        m4.compose(tmp, q, sc);
        field.setMatrixAt(i, m4);
      });
      field.instanceMatrix.needsUpdate = true;
      fieldMat.emissiveIntensity = 0.35 * v;
    }

    composer.render();
  }

  let running = false;
  const loop = () => {
    if (!running) return;
    frame();
    requestAnimationFrame(loop);
  };
  const play = () => {
    if (running || opts.reduced) return;
    running = true;
    requestAnimationFrame(loop);
  };
  const pause = () => {
    running = false;
  };
  const onVis = () => (document.hidden ? pause() : play());
  document.addEventListener('visibilitychange', onVis);

  frame();
  if (opts.reduced) {
    window.addEventListener('resize', () => frame());
  } else {
    play();
  }

  return {
    setProgress(p: number) {
      target = opts.reduced ? 0 : p;
    },
    dispose() {
      pause();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      renderer.dispose();
    },
  };
}
