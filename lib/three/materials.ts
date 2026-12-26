import { BackSide, CanvasTexture, Color, DoubleSide, MeshDepthMaterial, MeshStandardMaterial, RGBADepthPacking, RepeatWrapping, ShaderMaterial, SRGBColorSpace, Vector2, Vector3, Vector4 } from "three";
import type { SceneColors } from "@/site.config";
import { random } from "./curve";

/* ---------------- surfaces, drawn in code: no outside textures ---------------- */

type G = CanvasRenderingContext2D;
const R = random(11);

function paint(size: number, draw: (g: G, s: number) => void) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d")!, size);
  return c;
}
const grey = (a: number) => {
  const v = R.next() > 0.5 ? 255 : 0;
  return `rgba(${v},${v},${v},${a})`;
};
function specks(g: G, s: number, n: number, a: number, size: number) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = grey(R.next() * a);
    const r = R.range(0.4, size);
    g.fillRect(R.next() * s, R.next() * s, r, r);
  }
}
function clouds(g: G, s: number, n: number, a: number) {
  for (let i = 0; i < n; i++) {
    const x = R.next() * s, y = R.next() * s, r = R.range(0.04, 0.2) * s, c = grey(a), z = c.replace(/[\d.]+\)$/, "0)");
    for (const dx of [-s, 0, s])
      for (const dy of [-s, 0, s]) {
        const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        q.addColorStop(0, c);
        q.addColorStop(1, z);
        g.fillStyle = q;
        g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
      }
  }
}
function texture(c: HTMLCanvasElement, metres: number, color = true) {
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(1 / metres, 1 / metres);
  t.anisotropy = 8;
  if (color) t.colorSpace = SRGBColorSpace;
  return t;
}

const concrete = (s: number, base: string) =>
  paint(s, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, s, s);
    clouds(g, s, 50, 0.06);
    for (let i = 0; i < 16; i++) {
      g.fillStyle = grey(R.next() * 0.06);
      g.fillRect((i * s) / 16, 0, s / 16, s);
      g.fillStyle = "rgba(0,0,0,.10)";
      g.fillRect((i * s) / 16, 0, s / 640, s);
    }
    specks(g, s, s * 9, 0.12, s / 480);
    for (let i = 0; i < 110; i++) {
      g.fillStyle = `rgba(0,0,0,${R.range(0.08, 0.3)})`;
      g.beginPath();
      g.arc(R.next() * s, R.next() * s, (R.range(0.5, 2.2) * s) / 1024, 0, 7);
      g.fill();
    }
  });
const earth = (s: number, base: string) =>
  paint(s, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, s, s);
    clouds(g, s, 70, 0.035);
    specks(g, s, s * 22, 0.22, s / 200);
    for (let i = 0; i < 900; i++) {
      const x = R.next() * s, y = R.next() * s, r = (R.range(0.8, 5) * s) / 1024;
      g.fillStyle = "rgba(40,32,24,.35)";
      g.beginPath();
      g.ellipse(x + r * 0.4, y + r * 0.4, r, r * 0.8, 0, 0, 7);
      g.fill();
      g.fillStyle = `rgba(${R.range(190, 225)},${R.range(182, 212)},${R.range(168, 196)},.7)`;
      g.beginPath();
      g.ellipse(x, y, r, r * 0.75, 0, 0, 7);
      g.fill();
    }
  });
const wood = (s: number, base: string) =>
  paint(s, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 420; i++) {
      g.fillStyle = `rgba(${R.next() > 0.5 ? "60,34,14" : "255,232,200"},${R.next() * 0.12})`;
      g.fillRect(R.next() * s, 0, R.range(0.5, 3), s);
    }
    g.strokeStyle = "rgba(30,16,6,.4)";
    g.lineWidth = s / 300;
    g.strokeRect(0, 0, s, s);
  });
const paving = (s: number, base: string) =>
  paint(s, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, s, s);
    clouds(g, s, 40, 0.05);
    specks(g, s, s * 9, 0.1, s / 500);
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 2; k++) {
        g.fillStyle = grey(R.next() * 0.07);
        g.fillRect((k * s) / 2 + ((r % 2) * s) / 4, (r * s) / 4, s / 2, s / 4);
        g.fillStyle = "rgba(0,0,0,.42)";
        g.fillRect((k * s) / 2 + ((r % 2) * s) / 4, (r * s) / 4, s / 340, s / 4);
        g.fillRect(0, (r * s) / 4, s, s / 340);
      }
  });

/* ---------------- light that one lamp cannot give ----------------
 * How much open sky a point sees is worked out from the building's floor plates, so rooms
 * and undersides darken with depth without a second render pass. */
export const env = {
  uT: { value: 0 },
  /** height of the topmost finished slab */
  uBuilt: { value: -10 },
  /** plan of the lower and the upper floors: x0, x1, z0, z1 */
  uPlanA: { value: new Vector4(-9, 9, -6, 6) },
  uPlanB: { value: new Vector4(-10.5, 7.5, -6, 6) },
  uSplit: { value: 11.5 },
  uPit: { value: 0 },
  /** section cut: everything of the building in front of this depth is removed */
  uCut: { value: 99 },
  /** metres between the storeys when the building comes apart */
  uGap: { value: 0 },
  /** 0 day, 1 every room lit */
  uNight: { value: 0 },
  /** daylight kept inside rooms, raised while the camera is indoors */
  uRoom: { value: 0.3 },
  /** storeys the section is talking about: middle and half the span; their cut is drawn in the accent colour */
  uFocus: { value: new Vector2(2.5, 9) },
  uPoche: { value: new Color("#d8341f").convertLinearToSRGB() },
};
/** the sky, shared by the dome and by reflections in the glass */
export const sky = {
  uTop: { value: new Color() },
  uHor: { value: new Color() },
  uGlow: { value: new Color() },
  uSun: { value: new Vector3(0, 1, 0) },
};
const LAMP = /* glsl */ `
float roomLit(vec3 p){float f=p.y<4.9?0.:1.+floor((p.y-4.9)/3.5);float s=step(0.,p.x)+2.*step(-1.6,p.z);float h=fract(sin(f*12.7+s*7.31)*437.5);return smoothstep(h*.7,h*.7+.22,uNight)*(.72+.28*fract(h*7.));}
`;

const VIS = /* glsl */ `
uniform float uBuilt,uSplit,uPit,uCut,uGap,uNight,uRoom;uniform vec3 uPoche;uniform vec2 uFocus;uniform vec4 uPlanA,uPlanB;varying vec3 vW,vB,vTint;varying float vFresh,vOpen,vUnit;
float openSky(vec3 p){
  vec4 b=p.y>uSplit?uPlanB:uPlanA;
  vec2 q=min(p.xz-b.xz,b.yw-p.xz);
  float d=min(q.x,q.y),v=1.;
  if(d>0.&&p.y<uBuilt-.25)v=mix(.2+.1*uGap,1.,exp(-d*.4));
  if(d<=0.)v=1.-.34*exp(d*.33)*clamp(uBuilt*.12,0.,1.)*clamp(1.2-p.y*.06,0.,1.);
  if(p.y<-.02&&uBuilt<0.)v*=mix(1.,.55,clamp(-p.y*.5,0.,1.)*uPit);
  return v;}
`;

/* Every part is one instance of a unit box; the graphics card grows, slides or removes it from
 * its own time window, so scrolling back plays the build backwards. */
const KIT = /* glsl */ `
attribute vec3 iMin,iSize,iFrom;attribute vec4 iTime;attribute vec2 iKind;uniform float uT,uGap;
#define iMode mod(iKind.x,8.)
float hiddenFace(vec3 n){float i=abs(n.x)>.5?step(0.,n.x):abs(n.y)>.5?2.+step(0.,n.y):4.+step(0.,n.z);return mod(floor(iKind.x/(8.*exp2(i))+.001),2.);}
float ease(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}
vec3 kitPos(vec3 c){
  float p=ease((uT-iTime.x)/max(iTime.y-iTime.x,1e-4)),q=1.-ease((uT-iTime.z)/max(iTime.w-iTime.z,1e-4));
  vec3 a=iMin,b=iMin+iSize;
  if(iMode<.5){}
  else if(iMode<1.5){b.y=mix(a.y,b.y,p);}
  else if(iMode<2.5){vec3 o=clamp(iFrom,a,b);a.xz=mix(o.xz,a.xz,p);b.xz=mix(o.xz,b.xz,p);}
  else if(iMode<3.5){vec3 o=iFrom*(1.-p),m=(a+b)*.5;float g=smoothstep(0.,.35,p);a=mix(m,a,g)+o;b=mix(m,b,g)+o;}
  else{b.y=mix(iFrom.y,b.y,p);}
  if(iMode>.5&&iMode<3.5&&p<=0.)b=a;
  b.y=mix(a.y,b.y,q);if(q<=0.)b=a;
  return mix(a,b,c+.5);}
`;

type Opts = { kit?: boolean; vary?: boolean; city?: boolean; /** can be cut by the section plane */ cut?: boolean; /** lit from inside at night */ room?: number };

export function patch(m: MeshStandardMaterial, o: Opts = {}) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, env);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vW,vB,vTint;varying float vFresh,vOpen,vUnit;${o.kit ? "attribute vec3 iTint;uniform float uCut;" + KIT : ""}`)
      .replace(
        "#include <uv_vertex>",
        o.kit
          ? `#include <uv_vertex>
vec3 kp=iMin+(position+.5)*iSize;vec2 ku=abs(normal.y)>.5?kp.xz:(abs(normal.x)>.5?kp.zy:kp.xy);
${o.vary ? "ku+=fract(iMin.xz*.37+iMin.y*.61)*5.;" : ""}
#ifdef USE_MAP
vMapUv=(mapTransform*vec3(ku,1.)).xy;
#endif
#ifdef USE_BUMPMAP
vBumpMapUv=(bumpMapTransform*vec3(ku,1.)).xy;
#endif`
          : "#include <uv_vertex>",
      )
      .replace("#include <begin_vertex>", o.kit ? "vec3 transformed=hiddenFace(normal)>.5?iMin:kitPos(position);transformed.y+=uGap*iKind.y;vFresh=iMode<.5||iMode>2.5?0.:1.-smoothstep(iTime.y,iTime.y+.09,uT);" : "#include <begin_vertex>\nvFresh=0.;")
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
vec4 ww=vec4(transformed,1.);
#ifdef USE_INSTANCING
ww=instanceMatrix*ww;
#endif
vW=vB=(modelMatrix*ww).xyz;vTint=vec3(1.);vOpen=vUnit=0.;
${o.kit ? "vB.y-=uGap*iKind.y;vTint=iTint;vUnit=iKind.y;vOpen=step(iMin.z,uCut)*step(uCut,iMin.z+iSize.z);" : ""}`,
      );
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\n${VIS}${LAMP}`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
${o.kit ? "diffuseColor.rgb*=vTint;" : ""}
${o.vary ? "diffuseColor.rgb*=mix(vec3(1.),vec3(.7,.72,.74),vFresh);" : ""}
${
  o.city
    ? `float nightWin=0.;vec3 fn=normalize(cross(dFdx(vW),dFdy(vW)));if(abs(fn.y)<.5){vec2 c=vec2(dot(vW.xz,vec2(-fn.z,fn.x))/3.4,vW.y/3.3);vec2 f=abs(fract(c)-.5);float px=length(fwidth(c));float w=(1.-smoothstep(.17-px,.17+px,f.x))*(1.-smoothstep(.27-px,.27+px,f.y));diffuseColor.rgb*=1.-.3*w*clamp(1.4-px*1.6,0.,1.)*.55;vec2 ci=floor(c);nightWin=w*step(.62,fract(sin(dot(ci,vec2(12.9,78.2))+fn.x*9.)*43758.5));}else diffuseColor.rgb*=vec3(.98,.93,.9);`
    : ""
}`,
      )
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
float ov=openSky(vB);${o.room ? "ov=max(ov,uRoom);" : ""}reflectedLight.indirectDiffuse*=ov;`)
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
${o.room ? `totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.75,.52)*roomLit(vB)*${o.room.toFixed(2)};` : o.city ? "totalEmissiveRadiance+=vec3(1.,.7,.4)*nightWin*uNight*.3;" : "{vec2 q=min(vB.xz-uPlanB.xz,uPlanA.yw-vB.xz);float dd=max(0.,-min(q.x,q.y));totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.62,.32)*uNight*.85*exp(-dd*.42)*(1.-smoothstep(1.,5.5,vB.y));}"}`,
      );
    if (o.cut)
      s.fragmentShader = s.fragmentShader
        .replace("#include <clipping_planes_fragment>", "if(vW.z>uCut||(!gl_FrontFacing&&vOpen<.5))discard;")
        .replace("#include <dithering_fragment>", "#include <dithering_fragment>\nif(!gl_FrontFacing)gl_FragColor=vec4(mix(vec3(.13,.145,.15),uPoche,1.-smoothstep(uFocus.y,uFocus.y+.45,abs(vUnit-uFocus.x))),1.);");
  };
  m.customProgramCacheKey = () => JSON.stringify(o);
  return m;
}

/** shadow pass for kit parts: same movement and same cut as the visible pass */
export function kitDepth(cut: boolean) {
  const m = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = env.uT;
    s.uniforms.uGap = env.uGap;
    s.uniforms.uCut = env.uCut;
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying float vZ;${KIT}`).replace("#include <begin_vertex>", "vec3 transformed=kitPos(position);transformed.y+=uGap*iKind.y;vZ=transformed.z;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vZ;uniform float uCut;").replace("#include <clipping_planes_fragment>", cut ? "if(vZ>uCut)discard;" : "");
  };
  m.customProgramCacheKey = () => `kit-depth-${cut}`;
  return m;
}

/** Glass: reflects the shared sky and a hint of city, clearer when you look straight at it. */
function glass() {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    uniforms: { ...sky, uT: env.uT, uGap: env.uGap, uCut: env.uCut, uNight: env.uNight },
    vertexShader: `varying vec3 w,n;${KIT}void main(){vec3 t=kitPos(position);t.y+=uGap*iKind.y;w=t;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(t,1.);}`,
    fragmentShader: /* glsl */ `varying vec3 w,n;uniform vec3 uTop,uHor,uGlow,uSun;uniform float uCut,uNight;
float hs(float x){return fract(sin(x*12.9898)*43758.5);}
void main(){if(w.z>uCut)discard;vec3 v=normalize(w-cameraPosition),k=normalize(n);k=normalize(k+.006*vec3(sin(w.y*1.3+w.x*.7),sin(w.x*1.9+w.y),0.));
float c=abs(dot(v,k)),F=.07+.93*pow(1.-c,5.);vec3 d=reflect(v,k);float h=clamp(abs(d.y),0.,1.);
vec3 s=mix(uHor,uTop,pow(h,.55))+uGlow*.6*pow(max(dot(d,uSun),0.),5.);
float a=atan(d.z,d.x)*14.,hh=.05+.09*hs(floor(a))+.03*hs(floor(a*3.));s=mix(s,s*.55,(1.-smoothstep(hh-.004,hh+.004,d.y))*.8);
gl_FragColor=vec4(s,clamp(F+.04,0.,1.)*(1.-.45*uNight));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  });
}

/* ---------------- facade surfaces ---------------- */
const brick = (s: number, base: string) =>
  paint(s, (g) => {
    g.fillStyle = "#93897f";
    g.fillRect(0, 0, s, s);
    const rows = 20, h = s / rows, w = s / 5, q = new Color();
    for (let r = 0; r < rows; r++)
      for (let k = -1; k < 6; k++) {
        q.set(base).multiplyScalar(0.74 + 0.5 * (((r * 31 + ((k + 5) % 5) * 17) % 13) / 13));
        g.fillStyle = `#${q.getHexString()}`;
        g.fillRect(k * w + ((r % 2) * w) / 2 + s / 340, r * h + s / 340, w - s / 170, h - s / 170);
      }
    specks(g, s, s * 12, 0.15, s / 450);
    clouds(g, s, 30, 0.05);
  });
const travertine = (s: number, base: string) =>
  paint(s, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, s, s);
    clouds(g, s, 40, 0.04);
    for (let i = 0; i < 260; i++) {
      const y = R.next() * s, t = (R.range(1, 14) * s) / 1024;
      g.fillStyle = `rgba(${R.next() > 0.45 ? "120,90,60" : "255,248,236"},${R.next() * 0.09})`;
      for (let x = 0; x < s; x += 16) g.fillRect(x, y + Math.sin((x / s) * Math.PI * 2 + i) * 4, 16, t);
    }
  });
const plaster = (s: number, base: string) =>
  paint(s, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, s, s);
    clouds(g, s, 60, 0.03);
    specks(g, s, s * 14, 0.06, s / 500);
  });
/** field stone laid in rough courses, as in the old walls around Bodrum */
const rubble = (s: number, base: string) =>
  paint(s, (g) => {
    g.fillStyle = "#8d8272";
    g.fillRect(0, 0, s, s);
    const q = new Color(), hsl = { h: 0, s: 0, l: 0 };
    for (let y = 0; y < s - 1; ) {
      const h = Math.min(s - y, R.range(0.05, 0.13) * s), row = h < s * 0.03 ? s - y : h;
      const cuts: number[] = [];
      for (let x = R.range(0, 0.1) * s; x < s; x += R.range(0.06, 0.26) * s) cuts.push(x);
      cuts.forEach((x0, i) => {
        const x1 = cuts[i + 1] ?? cuts[0] + s, m = s * 0.005, j = () => R.range(-0.006, 0.006) * s;
        q.set(base).getHSL(hsl);
        q.setHSL(hsl.h + R.range(-0.025, 0.02), hsl.s * R.range(0.2, 0.95), hsl.l * R.range(0.74, 1.2));
        g.fillStyle = `#${q.getHexString()}`;
        const w = R.range(-0.012, 0.012) * s, c = [[x0 + m + j(), y + m + j() / 2], [x1 - m + j() + w, y + m + j()], [x1 - m + j(), y + row - m + j() / 2], [x0 + m + j(), y + row - m + j() / 2]], r = s * 0.02;
        for (const o of [0, -s]) {
          g.beginPath();
          g.moveTo((c[0][0] + c[3][0]) / 2 + o, (c[0][1] + c[3][1]) / 2);
          for (let v = 0; v < 4; v++) g.arcTo(c[v][0] + o, c[v][1], c[(v + 1) % 4][0] + o, c[(v + 1) % 4][1], r);
          g.closePath();
          g.fill();
        }
      });
      y += row;
    }
    clouds(g, s, 60, 0.07);
    specks(g, s, s * 16, 0.16, s / 300);
  });
/** closed boxes: their inside faces become the cut surface of the section */
const CUT = { side: DoubleSide, shadowSide: BackSide };
const SKIN = { concrete: [concrete, 2.4], brick: [brick, 1.25], travertine: [travertine, 1.9], plaster: [plaster, 3] } as const;
export type Skin = keyof typeof SKIN;

/** lets the browser answer taps and scrolling between two pieces of work */
export const pause = () => new Promise<void>((ok) => setTimeout(ok));

export async function createMaterials(c: SceneColors, mobile: boolean) {
  const [skin, skinSize] = SKIN[c.skin as Skin];
  const S = mobile ? 512 : 1024;
  const std = (canvas: HTMLCanvasElement | null, metres: number, bump: number, color: string, rough: number, o: Opts, extra = {}) =>
    patch(
      new MeshStandardMaterial({
        color: canvas ? "#ffffff" : color,
        map: canvas ? texture(canvas, metres) : null,
        bumpMap: canvas && bump && !mobile ? texture(canvas, metres, false) : null,
        bumpScale: bump,
        roughness: rough,
        ...extra,
      }),
      o,
    );
  const earthC = earth(S, c.earth);
  await pause();
  return {
    // parts of the kit
    concrete: std(concrete(S, c.concrete), 2.4, 1.2, "", 0.87, { kit: true, vary: true, cut: true }, CUT),
    formwork: (await pause(), std(wood(S / 2, c.formwork), 1.25, 0, "", 0.75, { kit: true, cut: true }, CUT)),
    steel: std(null, 1, 0, c.steel, 0.5, { kit: true, cut: true }, { ...CUT, metalness: 0.3 }),
    rebar: std(null, 1, 0, c.rebar, 0.85, { kit: true, cut: true }, CUT),
    dug: (await pause(), std(earthC, 6, 2.5, "", 1, { kit: true })),
    cabin: std(null, 1, 0, "#d9dcda", 0.6, { kit: true }),
    dark: std(null, 1, 0, "#59666a", 0.35, { kit: true }),
    panel: (await pause(), std(skin(S, c.panel), skinSize, c.skin === "plaster" ? 0 : 1.3, "", 0.85, { kit: true, vary: c.skin !== "plaster", cut: true }, CUT)),
    wood: (await pause(), std(wood(S / 2, c.wood), 0.6, 0, "", 0.6, { kit: true, vary: true, cut: true }, CUT)),
    soffit: (await pause(), std(wood(S / 2, c.wood), 0.6, 0, "", 0.6, { kit: true, cut: true, room: 0.5 }, CUT)),
    metal: std(null, 1, 0, c.metal, 0.42, { kit: true, cut: true }, { ...CUT, metalness: 0.25 }),
    /** walls, furniture and everything else indoors; coloured per part */
    room: std(null, 1, 0, "#ffffff", 0.9, { kit: true, cut: true, room: 1.05 }, CUT),
    tiles: (await pause(), std(paving(S, c.paving), 2.4, 0.8, "", 0.85, { kit: true })),
    stone: (await pause(), std(concrete(S / 2, c.concrete), 2.4, 0, "", 0.9, { kit: true })),
    lawn: (await pause(), std(earth(S / 2, c.lawn), 5, 1.5, "", 1, { kit: true })),
    masonry: (await pause(), std(rubble(S, c.masonry), 2.6, 3, "", 0.95, { kit: true, vary: false, cut: true }, CUT)),
    bloom: std(null, 1, 0, c.bloom, 0.8, {}, { side: DoubleSide }),
    glass: glass(),
    // ordinary meshes
    earth: (await pause(), std(earthC, 6, 2.5, "", 1, {})),
    field: std(earth(S / 2, c.field), 7, 1.5, "", 1, {}),
    paving: (await pause(), std(paving(S, c.paving), 2.4, 0.8, "", 0.85, {})),
    asphalt: (await pause(), std(earth(S / 2, c.asphalt), 3, 0.6, "", 0.95, {})),
    kerb: (await pause(), std(concrete(S / 2, c.concrete), 2.4, 0, "", 0.9, {})),
    crane: std(null, 1, 0, "#dfe1de", 0.55, {}),
    city: std(null, 1, 0, c.city, 1, { city: true }),
    leaf: std(null, 1, 0, c.leaf, 0.8, {}, { side: DoubleSide }),
    bark: std(null, 1, 0, c.bark, 1, {}),
    grass: std(null, 1, 0, c.grass, 0.95, {}, { side: DoubleSide }),
    drawing: new Color(c.drawing),
  };
}
export type Materials = Awaited<ReturnType<typeof createMaterials>>;
export type KitMaterial = "concrete" | "formwork" | "steel" | "rebar" | "dug" | "cabin" | "dark" | "panel" | "wood" | "soffit" | "metal" | "room" | "tiles" | "stone" | "lawn" | "masonry" | "glass";
