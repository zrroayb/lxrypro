/**
 * The 3D map: Bodrum peninsula and the Gulf of Güllük as a white relief model on a navy sea.
 * Framework-free and loaded on demand (three.js is large); lib/motion/engine.ts drives it:
 * scroll sets the intro (setIntro), a pin click flies the camera to an area (focusTo + setBlend).
 *
 * Terrain comes from public/terrain (scripts/terrain.py): per sample, height in metres and
 * distance from the coast out to sea. Pins are HTML elements placed over the canvas each frame.
 */
import {
  DataTexture,
  HalfFloatType,
  LinearFilter,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  RedFormat,
  Scene,
  ShaderMaterial,
  UnsignedByteType,
  Vector3,
  WebGLRenderer,
  Color,
  DataUtils,
} from "three";

export type TerrainMeta = {
  km: [number, number];
  files: Record<"desktop" | "mobile", { src: string; size: [number, number] }>;
  seaKm: number;
};

export type MapPin = { key: string; el: HTMLElement; u: number; v: number };

export type MapOptions = {
  host: HTMLElement;
  terrain: TerrainMeta;
  /** resolves a file path from terrain.json (the preview serves files relative to the page) */
  url: (src: string) => string;
  pins: MapPin[];
  /** fixed point the camera frames, in map coordinates (0..1, north-west origin) */
  anchor: { u: number; v: number };
  mobile: boolean;
  /** camera offsets, for tuning (see CAMERA) */
  camera?: Partial<CameraRig>;
};

type Offsets = [number, number, number];
type CameraRig = {
  /** start: the map from high above; look and camera offsets in km from the anchor */
  overview: { look: Offsets; pos: Offsets };
  /** end of the intro: the relief seen at an angle */
  settled: { look: Offsets; pos: Offsets };
  /** the same on portrait screens: steeper, so north-south runs along the long side */
  settledPortrait: { look: Offsets; pos: Offsets };
  /** an area: camera offset from the area's point */
  area: { pos: Offsets };
};

export const CAMERA: CameraRig = {
  overview: { look: [0, 0, -2], pos: [0, 44, 5] },
  settled: { look: [0.8, 0, -3.6], pos: [-5, 22, 32] },
  settledPortrait: { look: [0, 0, -4], pos: [-1.5, 34, 17] },
  area: { pos: [-2.5, 13, 11] },
};

export type MapHandle = {
  /** 0: flat map seen from above, 1: relief seen at an angle */
  setIntro(t: number): void;
  /** start a camera move to an area (null: back to the overview); progress it with setBlend */
  focusTo(key: string | null): void;
  setBlend(b: number): void;
  /** pointer position, -1..1 on both axes */
  setPointer(x: number, y: number): void;
  /** room the open card takes, as a share of the canvas: x on desktop (right), y on mobile (bottom) */
  setCardRoom(x: number, y: number): void;
  setRunning(on: boolean): void;
  resize(): void;
  destroy(): void;
};

const EXAGGERATE = 2.3; // vertical scale: relief reads better slightly steeper than life

type Pose = { pos: Vector3; look: Vector3 };
const pose = () => ({ pos: new Vector3(), look: new Vector3() });
const copyPose = (a: Pose, b: Pose) => (a.pos.copy(b.pos), a.look.copy(b.look), a);
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

async function decode(url: string) {
  const blob = await (await fetch(url)).blob();
  const bmp = await createImageBitmap(blob, { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const c = document.createElement("canvas");
  c.width = bmp.width;
  c.height = bmp.height;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(bmp, 0, 0);
  return { w: bmp.width, h: bmp.height, px: g.getImageData(0, 0, bmp.width, bmp.height).data };
}

const VERT = /* glsl */ `
uniform sampler2D hTex;
uniform float vscale;
varying vec2 vD;
varying vec3 vW;
float edgeFade(vec2 d) { return smoothstep(0.0, 0.1, min(min(d.x, 1.0 - d.x), min(d.y, 1.0 - d.y))); }
void main() {
  vD = vec2(uv.x, 1.0 - uv.y);
  vec3 p = position;
  p.y = texture2D(hTex, vD).r * vscale * edgeFade(vD);
  vec4 w = modelMatrix * vec4(p, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */ `
uniform sampler2D hTex;
uniform sampler2D sTex;
uniform vec2 texel;
uniform vec2 km;
uniform float vscale;
uniform float lines;
uniform float time;
uniform vec3 paper, navy, shallow, accent, contour, sunDir;
uniform vec2 focusXZ;
uniform float vigR0, vigR1;
varying vec2 vD;
varying vec3 vW;
float edgeFade(vec2 d) { return smoothstep(0.0, 0.1, min(min(d.x, 1.0 - d.x), min(d.y, 1.0 - d.y))); }
float lineAt(float v, float w) { return 1.0 - min(abs(fract(v - 0.5) - 0.5) / max(fwidth(v) * w, 1e-5), 1.0); }
void main() {
  float h = texture2D(hTex, vD).r;
  float edge = edgeFade(vD);
  float s = vscale * edge;
  float hl = texture2D(hTex, vD - vec2(texel.x, 0.0)).r;
  float hr = texture2D(hTex, vD + vec2(texel.x, 0.0)).r;
  float hn = texture2D(hTex, vD - vec2(0.0, texel.y)).r;
  float hs = texture2D(hTex, vD + vec2(0.0, texel.y)).r;
  vec3 n = normalize(vec3((hl - hr) * s / (2.0 * texel.x * km.x), 1.0, (hn - hs) * s / (2.0 * texel.y * km.y)));

  float diff = max(dot(n, sunDir), 0.0);
  vec3 land = paper * (0.5 + 0.42 * diff + 0.12 * n.y);
  land = mix(land, contour, (lineAt(h / 25.0, 1.0) * 0.16 + lineAt(h / 100.0, 1.3) * 0.3) * lines * step(4.0, h));

  float d = texture2D(sTex, vD).r;
  vec3 sea = mix(shallow, navy, smoothstep(0.0, 0.28, d));
  sea = mix(sea, accent, lineAt(d * 16.0 - time * 0.04, 1.0) * 0.14 * (1.0 - smoothstep(0.05, 0.32, d)) * step(0.012, d));

  vec3 col = mix(sea, land, smoothstep(0.7, 1.7, h));
  float coast = 1.0 - min(abs(h - 1.2) / max(fwidth(h) * 1.1, 1e-4), 1.0);
  col = mix(col, accent, coast * 0.85);

  float vig = smoothstep(vigR0, vigR1, length(vW.xz - focusXZ));
  col = mix(col, navy, max(vig, 1.0 - edge));
  gl_FragColor = vec4(col, 1.0);
}`;

export async function createMap(o: MapOptions): Promise<MapHandle> {
  const file = o.terrain.files[o.mobile ? "mobile" : "desktop"];
  const img = await decode(o.url(file.src));
  const [W, H] = [img.w, img.h];
  const [kmW, kmH] = o.terrain.km;

  // heights (m) as half floats so the GPU can filter them; sea distance as a byte texture
  const heights = new Float32Array(W * H);
  const half = new Uint16Array(W * H);
  const sea = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const m = ((img.px[i * 4] << 8) | img.px[i * 4 + 1]) / 50;
    heights[i] = m;
    half[i] = DataUtils.toHalfFloat(m);
    sea[i] = img.px[i * 4 + 2];
  }
  const hTex = new DataTexture(half, W, H, RedFormat, HalfFloatType);
  const sTex = new DataTexture(sea, W, H, RedFormat, UnsignedByteType);
  for (const t of [hTex, sTex]) {
    t.minFilter = t.magFilter = LinearFilter;
    t.needsUpdate = true;
  }

  const vscale = EXAGGERATE / 1000; // metres -> km, exaggerated
  const heightAt = (u: number, v: number) => {
    const x = Math.min(W - 1.001, Math.max(0, u * (W - 1)));
    const y = Math.min(H - 1.001, Math.max(0, v * (H - 1)));
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
    const a = heights[y0 * W + x0], b = heights[y0 * W + x0 + 1];
    const c = heights[(y0 + 1) * W + x0], d = heights[(y0 + 1) * W + x0 + 1];
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
  };
  const world = (u: number, v: number, lift = 0) => new Vector3((u - 0.5) * kmW, heightAt(u, v) * vscale + lift, (v - 0.5) * kmH);

  const renderer = new WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, o.mobile ? 1.5 : 1.75));
  renderer.setClearColor("#10263A");
  o.host.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 400);
  const srgb = (hex: string) => new Color(hex).convertLinearToSRGB(); // shader writes display values
  const material = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      hTex: { value: hTex },
      sTex: { value: sTex },
      texel: { value: [1 / W, 1 / H] },
      km: { value: [kmW, kmH] },
      vscale: { value: 0 },
      lines: { value: 0 },
      time: { value: 0 },
      paper: { value: srgb("#EEF0F0") },
      navy: { value: srgb("#10263A") },
      shallow: { value: srgb("#1D486A") },
      accent: { value: srgb("#448CC1") },
      contour: { value: srgb("#6F7F8C") },
      sunDir: { value: new Vector3(-0.55, 0.62, -0.56).normalize() },
      focusXZ: { value: [0, 0] },
      vigR0: { value: 15 },
      vigR1: { value: 30 },
    },
  });
  const seg = o.mobile ? [300, Math.round((300 * kmH) / kmW)] : [560, Math.round((560 * kmH) / kmW)];
  const geometry = new PlaneGeometry(kmW, kmH, seg[0], seg[1]).rotateX(-Math.PI / 2);
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  scene.add(mesh);

  // camera poses ---------------------------------------------------------
  const anchor = world(o.anchor.u, o.anchor.v);
  anchor.y = 0;
  let fit = 1; // pulls the camera back on narrow screens
  const overview = pose();
  const settled = pose();
  const rig: CameraRig = { ...CAMERA, ...o.camera };
  const v3 = (a: Offsets, k = 1) => new Vector3(a[0] * k, a[1] * k, a[2] * k);
  const placePoses = () => {
    const aspect = camera.aspect;
    fit = aspect >= 1.3 ? 1 : aspect >= 0.9 ? 1.25 : 1.6;
    camera.fov = aspect >= 0.9 ? 30 : 40;
    overview.look.copy(anchor).add(v3(rig.overview.look));
    overview.pos.copy(overview.look).add(v3(rig.overview.pos, fit));
    const end = aspect < 0.9 ? rig.settledPortrait : rig.settled;
    settled.look.copy(anchor).add(v3(end.look));
    // narrow screens: centre on the pins across, so none falls off the sides
    if (aspect < 0.9 && o.pins.length) {
      const xs = o.pins.map((p) => (p.u - 0.5) * kmW);
      settled.look.x = (Math.min(...xs) + Math.max(...xs)) / 2;
    }
    // then find the nearest distance at which every pin and its tag sit in the clear part of the
    // screen (portrait: above the title, which sits low); portrait starts close and backs off
    const portrait = aspect < 0.9;
    const safe = portrait ? { x0: 0.14, x1: 0.86, y0: 0.27, y1: 0.62 } : { x0: 0.06, x1: 0.94, y0: 0.22, y1: 0.92 };
    const probe = camera.clone();
    const pts = o.pins.map((p) => world(p.u, p.v));
    const bounds = () => {
      probe.position.copy(settled.pos);
      probe.lookAt(settled.look);
      probe.updateMatrixWorld();
      probe.updateProjectionMatrix();
      const b = { x0: 1, x1: 0, y0: 1, y1: 0 };
      for (const w of pts) {
        const q = w.clone().project(probe);
        const x = q.x * 0.5 + 0.5, y = -q.y * 0.5 + 0.5;
        b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x);
        b.y0 = Math.min(b.y0, y); b.y1 = Math.max(b.y1, y);
      }
      return b;
    };
    const slide = (dz: number) => {
      settled.look.z += dz;
      settled.pos.z += dz;
    };
    let back = portrait ? fit * 0.55 : fit;
    for (let k = 0; k < 24; k++) {
      settled.pos.copy(settled.look).add(v3(end.pos, back));
      let b = bounds();
      // portrait: slide the view north or south so the pins sit in the middle of the clear part
      for (let j = 0; portrait && pts.length && j < 4; j++) {
        const mid = (b.y0 + b.y1) / 2;
        const err = mid - (safe.y0 + safe.y1) / 2;
        if (Math.abs(err) < 0.004) break;
        slide(0.5);
        const moved = bounds();
        const rate = ((moved.y0 + moved.y1) / 2 - mid) / 0.5; // screen height per world unit
        slide(-0.5);
        if (Math.abs(rate) < 1e-6) break;
        slide(-err / rate);
        b = bounds();
      }
      if (b.x0 > safe.x0 && b.x1 < safe.x1 && b.y0 > safe.y0 && b.y1 < safe.y1) break;
      back *= 1.08;
    }
  };
  const areaPose = (key: string): Pose => {
    const pin = o.pins.find((p) => p.key === key)!;
    const look = world(pin.u, pin.v);
    look.y = 0;
    // phones show the area in the strip above the card: stand further off to keep its coast in view
    return { look, pos: look.clone().add(v3(rig.area.pos, camera.aspect < 0.9 ? fit * 1.35 : fit)) };
  };

  let intro = 0;
  const base = pose();
  const from = pose();
  let to: Pose | null = null; // area pose while one is chosen
  let blend = 1;
  let room = { x: 0, y: 0 }; // card room, eased in with the blend
  let roomFrom = { x: 0, y: 0 };
  let roomTo = { x: 0, y: 0 };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const cam = pose();

  const pinWorld = o.pins.map((p) => ({ ...p, w: world(p.u, p.v, 0.03) })).sort((a, b) => b.v - a.v);
  const tmp = new Vector3();
  let width = 1, height = 1;

  const LEVELS = [52, 96, 140, 184];
  const sizes = new Map<string, { w: number; h: number }>();
  const levels = new Map<string, number>();
  const placed: { x0: number; x1: number; y0: number; y1: number }[] = [];
  const placePins = () => {
    placed.length = 0;
    for (const p of pinWorld) {
      tmp.copy(p.w);
      tmp.y = heightAt(p.u, p.v) * material.uniforms.vscale.value + 0.03;
      tmp.project(camera);
      const x = (tmp.x * 0.5 + 0.5) * width;
      const y = (-tmp.y * 0.5 + 0.5) * height;
      const off = tmp.z > 1 || x < -40 || x > width + 40 || y < -40 || y > height + 40;
      p.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      p.el.classList.toggle("is-off", off);
      if (off) continue;
      let size = sizes.get(p.key);
      if (!size) {
        const tag = p.el.firstElementChild as HTMLElement | null;
        size = { w: tag?.offsetWidth ?? 0, h: tag?.offsetHeight ?? 0 };
        if (size.w) sizes.set(p.key, size);
      }
      let level = LEVELS[0];
      for (const l of LEVELS) {
        level = l;
        const r = { x0: x - size.w / 2 - 8, x1: x + size.w / 2 + 8, y0: y - l - 6 - size.h - 6, y1: y - l - 6 };
        if (!placed.some((q) => r.x0 < q.x1 && r.x1 > q.x0 && r.y0 < q.y1 && r.y1 > q.y0)) {
          placed.push(r);
          break;
        }
      }
      if (levels.get(p.key) !== level) {
        levels.set(p.key, level);
        p.el.style.setProperty("--stem", `${level}px`);
      }
    }
  };

  const frame = (now: number) => {
    const t = smooth(clamp01(intro));
    // relief rises as the camera tilts down
    material.uniforms.vscale.value = vscale * (0.04 + 0.96 * smooth(clamp01((intro - 0.1) / 0.75)));
    material.uniforms.lines.value = clamp01((intro - 0.45) / 0.4);
    material.uniforms.time.value = now / 1000;

    base.pos.lerpVectors(overview.pos, settled.pos, t);
    base.look.lerpVectors(overview.look, settled.look, t);
    // slow drift and pointer parallax once settled
    pointer.sx += (pointer.x - pointer.sx) * 0.05;
    pointer.sy += (pointer.y - pointer.sy) * 0.05;
    const drift = Math.sin(now / 9000) * 0.6 * t;
    base.pos.x += drift + pointer.sx * 1.4 * t;
    base.pos.y += pointer.sy * 0.8 * t;

    const target = to ?? base;
    const b = smooth(blend);
    cam.pos.lerpVectors(from.pos, target.pos, b);
    cam.look.lerpVectors(from.look, target.look, b);
    cam.pos.y += Math.sin(Math.PI * b) * (blend < 1 ? 3 * fit : 0); // arc over the hills
    room.x = roomFrom.x + (roomTo.x - roomFrom.x) * b;
    room.y = roomFrom.y + (roomTo.y - roomFrom.y) * b;

    camera.position.copy(cam.pos);
    camera.lookAt(cam.look);
    // keep the chosen area clear of the card: shift the image centre
    camera.setViewOffset(width, height, (room.x * width) / 2, (room.y * height) / 2, width, height);
    material.uniforms.focusXZ.value = [cam.look.x, cam.look.z];
    // the model fades into the sea around what the camera looks at, so its square edges never show
    const dist = cam.pos.distanceTo(cam.look);
    const wide = camera.aspect < 0.9 ? 1.12 : 1;
    material.uniforms.vigR0.value = Math.min(dist * 0.42, 12.5 * wide);
    material.uniforms.vigR1.value = Math.min(dist * 0.85, 22 * wide);

    renderer.render(scene, camera);
    placePins();
  };

  let raf = 0;
  let running = false;
  const loop = (now: number) => {
    frame(now);
    raf = requestAnimationFrame(loop);
  };

  const resize = () => {
    width = o.host.clientWidth || 1;
    height = o.host.clientHeight || 1;
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = width / height;
    placePoses();
    camera.updateProjectionMatrix();
    if (!running) frame(performance.now());
  };
  resize();
  copyPose(from, base);

  return {
    setIntro(t) {
      intro = t;
    },
    focusTo(key) {
      copyPose(from, cam);
      roomFrom = { ...room };
      to = key ? areaPose(key) : null;
      roomTo = key ? roomTo : { x: 0, y: 0 };
      blend = 0;
    },
    setBlend(b) {
      blend = b;
    },
    setPointer(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    setCardRoom(x, y) {
      roomTo = { x, y };
    },
    setRunning(on) {
      if (on === running) return;
      running = on;
      if (on) raf = requestAnimationFrame(loop);
      else cancelAnimationFrame(raf);
    },
    resize,
    destroy() {
      cancelAnimationFrame(raf);
      running = false;
      geometry.dispose();
      material.dispose();
      hTex.dispose();
      sTex.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
