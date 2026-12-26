import {
  BackSide, Color, CustomToneMapping, DirectionalLight, Fog, HemisphereLight, Mesh, PCFSoftShadowMap, PerspectiveCamera, Scene,
  ShaderChunk, ShaderMaterial, SphereGeometry, Vector3, WebGLRenderer, type Texture,
} from "three";
import type { SceneColors } from "@/site.config";
import { clamp, curve } from "./curve";
import { createMaterials, env, pause, sky } from "./materials";
import { scenes } from "./scenes";
import { intro, linePx } from "./scenes/opening";
import type { CameraKey, LightKey, SceneModule } from "./types";

export type StageOptions = {
  host: HTMLElement;
  story: string[];
  colors: SceneColors;
  mobile: boolean;
  /** project pictures for the gallery scene */
  pictures?: string[];
  /** other scenes than those in ./scenes (used to render the project pictures) */
  library?: Record<string, SceneModule>;
  /** keep full quality whatever the frame rate (stills, recordings) */
  fixedQuality?: boolean;
  /** the device cannot keep up even at the lowest quality */
  onTooSlow?: () => void;
};
export type Stage = {
  /** scene index and scroll share inside it */
  scrollTo: (scene: number, share: number) => void;
  introTo: (v: number) => void;
  pointer: (x: number, y: number) => void;
  setActive: (on: boolean) => void;
  tick: (now: number) => void;
  renderNow: () => void;
  /** where a gallery picture is on screen, in CSS pixels of the stage */
  paneRect: (i: number) => { left: number; top: number; width: number; height: number } | null;
  /** resolves when every requested picture is there */
  settled: () => Promise<unknown>;
  stats: () => { calls: number; triangles: number; tier: number };
  destroy: () => void;
};

const RAD = Math.PI / 180;

// AgX, then a touch more contrast and colour: done in the surface shaders, so no extra pass is needed
let graded = false;
function grade() {
  if (graded) return;
  graded = true;
  ShaderChunk.tonemapping_pars_fragment = ShaderChunk.tonemapping_pars_fragment.replace(
    /vec3 CustomToneMapping\( vec3 color \) \{ return color; \}/,
    `vec3 CustomToneMapping( vec3 color ) { vec3 c = AgXToneMapping(color); c = mix(c*12.92, 1.055*pow(c, vec3(1./2.4))-.055, step(.0031308, c)); float l = dot(c, vec3(.2126,.7152,.0722)); c = clamp(mix(vec3(l), c, 1.22), 0., 1.); c = mix(c, c*c*(3.-2.*c), .85); return mix(c/12.92, pow((c+.055)/1.055, vec3(2.4)), step(.04045, c)); }`,
  );
}

/** Built in small steps and compiled in the background, so the page never freezes while the 3D gets ready. */
export async function createStage(o: StageOptions): Promise<Stage> {
  grade();
  const library = o.library ?? scenes;
  const list = o.story.map((id) => {
    if (!library[id]) throw new Error(`Unknown scene "${id}" in site.config.ts`);
    return library[id];
  });
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = CustomToneMapping;
  renderer.info.autoReset = false;
  o.host.appendChild(renderer.domElement);

  const scene = new Scene();
  const fog = (scene.fog = new Fog("#dde1e0", 48, 235));
  const camera = new PerspectiveCamera(36, 1, 0.5, 1500);
  const materials = await createMaterials(o.colors, o.mobile);

  const dome = new Mesh(
    new SphereGeometry(900, 40, 20),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      uniforms: sky,
      vertexShader: "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: /* glsl */ `varying vec3 v;uniform vec3 uTop,uHor,uGlow,uSun;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.07+7.;a*=.5;}return s;}
void main(){vec3 d=normalize(v);float h=clamp(d.y,0.,1.);vec3 c=mix(uHor,uTop,pow(h,.55));
float s=max(dot(d,uSun),0.);c+=uGlow*(.8*pow(s,4.)+1.5*pow(s,40.));
vec2 q=d.xz/(d.y+.16);float cl=smoothstep(.46,.86,fb(q*vec2(.55,1.5)+3.))*smoothstep(.02,.22,d.y);
c=mix(c,uHor*1.05+uGlow*.35*pow(s,2.),cl*.5);
c+=(h2(gl_FragCoord.xy)-.5)*.004;
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
    }),
  );
  dome.frustumCulled = false;
  scene.add(dome);

  const sun = new DirectionalLight("#fff", 1), fill = new HemisphereLight("#fff", "#a29f97", 1);
  sun.castShadow = true;
  const sc = sun.shadow.camera;
  sc.left = -31; sc.right = 31; sc.top = 31; sc.bottom = -24; sc.near = 10; sc.far = 190;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.035;
  sun.target.position.set(0, 7, 0);
  scene.add(sun, sun.target, fill);

  const panes: [number, number, number, number, number][] = [];
  const waiting: Promise<unknown>[] = [];
  let time = -1, wanted = 0, dirty = true, shadows = true, moved = false, odd = false, active = true, width = 0, height = 0;

  // string the scenes together ------------------------------------------------
  const updates: ReturnType<SceneModule["create"]>[] = [];
  for (const [i, s] of list.entries()) {
    updates.push(s.create({ scene, colors: o.colors, materials, mobile: o.mobile, at: (p) => i + p, add: (g) => scene.add(g), pictures: o.pictures ?? [], refresh: () => void (dirty = true), waiting, panes }));
    await pause();
  }
  const keys = <K extends { p: number }>(pick: (s: (typeof list)[number]) => K[]) => {
    const all = list.flatMap((s, i) => pick(s).map((k) => ({ ...k, p: k.p + i })));
    return all.filter((k, i) => !i || k.p > all[i - 1].p + 1e-6);
  };
  const ck = keys<CameraKey>((s) => s.camera), lk = keys<LightKey>((s) => s.light);
  const track = <K extends { p: number }>(ks: K[], f: (k: K) => number) => curve(ks.map((k) => k.p), ks.map(f));
  const cam = { az: track(ck, (k) => k.az), el: track(ck, (k) => k.el), r: track(ck, (k) => k.r), y: track(ck, (k) => k.y), fov: track(ck, (k) => k.fov ?? 36), x: track(ck, (k) => k.x ?? 0), z: track(ck, (k) => k.z ?? 0), side: track(ck, (k) => k.side ?? 1), tall: track(ck, (k) => k.tall ?? 0.24 * clamp((k.r - 6) / 24)) };
  const tone = (f: (k: LightKey) => string) => {
    const c = lk.map((k) => new Color(f(k)));
    const ch = (["r", "g", "b"] as const).map((x) => curve(lk.map((k) => k.p), c.map((v) => v[x])));
    return (t: number, out: Color) => out.setRGB(ch[0](t), ch[1](t), ch[2](t));
  };
  const lit = {
    az: track(lk, (k) => k.sunAz), el: track(lk, (k) => k.sunEl), i: track(lk, (k) => k.sunI), sky: track(lk, (k) => k.sky), exp: track(lk, (k) => k.exposure),
    sun: tone((k) => k.sun), top: tone((k) => k.top), hor: tone((k) => k.horizon), glow: tone((k) => k.glow),
  };
  const pace = list.map((s) => (s.pace ? curve(s.pace.map((p) => p[0]), s.pace.map((p) => p[1])) : (x: number) => x));

  // state ----------------------------------------------------------------------
  const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  const TIERS = o.mobile ? [1.6, 1.25, 1, 0.8] : [1.75, 1.35, 1, 0.8];
  let tier = 0;

  const resize = () => {
    width = o.host.clientWidth;
    height = o.host.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, o.fixedQuality ? 2 : TIERS[tier]);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    const size = o.mobile ? 2048 : tier < 2 ? 4096 : 2048;
    if (sun.shadow.mapSize.x !== size) {
      sun.shadow.mapSize.set(size, size);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
    // line width in clip units: a little over one CSS pixel
    linePx.value.set(width, height, 0.62 * 2);
    camera.aspect = width / height;
    dirty = shadows = true;
  };

  const place = (t: number) => {
    const portrait = clamp((1.15 - camera.aspect) / 0.6);
    const az = (cam.az(t) + ptr.sx * 2.6) * RAD, el = (cam.el(t) - ptr.sy * 1.3) * RAD, near = clamp((cam.r(t) - 6) / 24), r = cam.r(t) * (1 + portrait * cam.tall(t)), x = cam.x(t), z = cam.z(t), side = cam.side(t);
    const y = cam.y(t);
    camera.position.set(x + r * Math.sin(az) * Math.cos(el), Math.max(1.5, y + r * Math.sin(el)), z + r * Math.cos(az) * Math.cos(el));
    camera.lookAt(x, y, z);
    camera.near = Math.min(0.5, 0.05 + near * 2);
    camera.fov = cam.fov(t) + portrait * (17 + 13 * (1 - near));
    // the building stands right of the text on wide screens and below it on phones
    camera.setViewOffset(width, height, -0.16 * width * (1 - portrait) * side, -0.1 * height * portrait * side, width, height);
  };
  const light = (t: number) => {
    const az = lit.az(t) * RAD, el = lit.el(t) * RAD;
    sky.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    sun.position.copy(sky.uSun.value).multiplyScalar(95).add(sun.target.position);
    lit.sun(t, sun.color);
    sun.intensity = lit.i(t);
    lit.top(t, sky.uTop.value);
    lit.hor(t, sky.uHor.value);
    lit.glow(t, sky.uGlow.value);
    fill.color.copy(sky.uTop.value).lerp(sky.uHor.value, 0.62);
    fill.intensity = lit.sky(t);
    fog.color.copy(sky.uHor.value).lerp(sky.uTop.value, 0.22);
    renderer.toneMappingExposure = lit.exp(t);
  };

  const draw = () => {
    if (!width) resize();
    if (!width) return;
    if (wanted !== time) {
      time = wanted;
      env.uT.value = time;
      list.forEach((_, i) => updates[i](time, clamp(time - i)));
      light(time);
      moved = true;
    }
    // phones draw the shadows anew on every second frame while the story moves
    odd = !odd;
    if (moved && (!o.mobile || o.fixedQuality || odd)) shadows = true;
    place(time);
    renderer.info.reset();
    renderer.shadowMap.needsUpdate = shadows;
    renderer.render(scene, camera);
    if (shadows) moved = false;
    dirty = moved;
    shadows = false;
  };

  // quality follows the measured frame rate -------------------------------------
  let last = 0, run = 0, sum = 0, frozen = 0;
  const budget = o.mobile ? 30 : 19;
  const measure = (now: number) => {
    const d = now - last;
    last = now;
    if (o.fixedQuality) return;
    if (d > 250) {
      // one long gap is a pause, several in a row are a device that cannot do it
      run = sum = 0;
      if (++frozen >= 4) o.onTooSlow?.();
      return;
    }
    frozen = 0;
    sum += d;
    if (++run < 45) return;
    const avg = sum / run;
    run = sum = 0;
    if (avg <= budget) return;
    if (tier < TIERS.length - 1) {
      tier++;
      resize();
    } else if (avg > 75) o.onTooSlow?.();
  };

  const observer = new ResizeObserver(resize);
  observer.observe(o.host);
  resize();
  // textures and shaders go to the GPU before the first frame, one by one
  for (const m of Object.values(materials))
    for (const key of ["map", "bumpMap"] as const) {
      const map = (m as Partial<Record<typeof key, Texture | null>>)[key];
      if (!map) continue;
      renderer.initTexture(map);
      await pause();
    }
  place(0);
  light(0);
  await renderer.compileAsync(scene, camera);
  // first draw material by material (behind the still picture), so no single step is long
  if (!o.fixedQuality) {
    const groups = new Map<unknown, Mesh[]>();
    scene.traverse((x) => {
      const m = x as Mesh;
      if (m.isMesh && m.visible) groups.set(m.material, [...(groups.get(m.material) ?? []), m]);
    });
    const all = [...groups.values()].flat();
    all.forEach((m) => (m.visible = false));
    renderer.setSize(16, 16, false);
    for (const g of groups.values()) {
      g.forEach((m) => (m.visible = true));
      renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
      g.forEach((m) => (m.visible = false));
      await pause();
    }
    all.forEach((m) => (m.visible = true));
    resize();
  }

  renderer.domElement.addEventListener("webglcontextlost", () => o.onTooSlow?.(), { once: true });

  return {
    scrollTo(i, share) {
      const n = Math.min(list.length - 1, Math.max(0, i));
      const t = n + pace[n](clamp(share));
      if (t !== wanted) {
        wanted = t;
        dirty = true;
      }
    },
    introTo(v) {
      intro.value = v;
      updates.forEach((u, i) => u(Math.max(0, time), clamp(time - i)));
      dirty = true;
    },
    pointer(x, y) {
      ptr.x = x;
      ptr.y = y;
    },
    setActive(on) {
      active = on;
      run = sum = 0;
      if (on) dirty = true;
    },
    tick(now) {
      if (!active || document.hidden) return;
      const dx = ptr.x - ptr.sx, dy = ptr.y - ptr.sy;
      if (Math.abs(dx) + Math.abs(dy) > 0.002) {
        ptr.sx += dx * 0.05;
        ptr.sy += dy * 0.05;
        dirty = true;
      }
      if (!dirty) {
        last = now;
        run = sum = 0;
        return;
      }
      measure(now);
      draw();
    },
    renderNow: draw,
    paneRect(i) {
      if (!panes[i]) return null;
      const [x0, x1, y0, y1, z] = panes[i], a = new Vector3(x0, y1, z).project(camera), b = new Vector3(x1, y0, z).project(camera);
      const left = ((a.x + 1) / 2) * width, top = ((1 - a.y) / 2) * height;
      return { left, top, width: ((b.x + 1) / 2) * width - left, height: ((1 - b.y) / 2) * height - top };
    },
    settled: () => Promise.all(waiting),
    stats: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, tier }),
    destroy() {
      observer.disconnect();
      scene.traverse((x) => (x as Mesh).geometry?.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
