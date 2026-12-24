import { CanvasTexture, Color, DoubleSide, MeshDepthMaterial, MeshStandardMaterial, RGBADepthPacking, RepeatWrapping, SRGBColorSpace, Vector4 } from "three";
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
};

const VIS = /* glsl */ `
uniform float uBuilt,uSplit,uPit;uniform vec4 uPlanA,uPlanB;varying vec3 vW;varying float vFresh;
float openSky(vec3 p){
  vec4 b=p.y>uSplit?uPlanB:uPlanA;
  vec2 q=min(p.xz-b.xz,b.yw-p.xz);
  float d=min(q.x,q.y),v=1.;
  if(d>0.&&p.y<uBuilt-.25)v=mix(.2,1.,exp(-d*.4));
  if(d<=0.)v=1.-.34*exp(d*.33)*clamp(uBuilt*.12,0.,1.)*clamp(1.2-p.y*.06,0.,1.);
  if(p.y<-.02&&uBuilt<0.)v*=mix(1.,.55,clamp(-p.y*.5,0.,1.)*uPit);
  return v;}
`;

/* Every part is one instance of a unit box; the graphics card grows, slides or removes it from
 * its own time window, so scrolling back plays the build backwards. */
const KIT = /* glsl */ `
attribute vec3 iMin,iSize,iFrom;attribute vec4 iTime;attribute float iMode;uniform float uT;
float ease(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}
vec3 kitPos(vec3 c){
  float p=ease((uT-iTime.x)/max(iTime.y-iTime.x,1e-4)),q=1.-ease((uT-iTime.z)/max(iTime.w-iTime.z,1e-4));
  vec3 a=iMin,b=iMin+iSize;
  if(iMode<.5){}
  else if(iMode<1.5){b.y=mix(a.y,b.y,p);}
  else if(iMode<2.5){vec3 o=clamp(iFrom,a,b);a.xz=mix(o.xz,a.xz,p);b.xz=mix(o.xz,b.xz,p);}
  else if(iMode<3.5){vec3 o=iFrom*(1.-p);a+=o;b+=o;}
  else{b.y=mix(iFrom.y,b.y,p);}
  if(iMode>.5&&iMode<3.5&&p<=0.)b=a;
  b.y=mix(a.y,b.y,q);if(q<=0.)b=a;
  return mix(a,b,c+.5);}
`;

type Opts = { kit?: boolean; vary?: boolean; city?: boolean };

export function patch(m: MeshStandardMaterial, o: Opts = {}) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, env);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vW;varying float vFresh;${o.kit ? KIT : ""}`)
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
      .replace("#include <begin_vertex>", o.kit ? "vec3 transformed=kitPos(position);vFresh=iMode<.5||iMode>2.5?0.:1.-smoothstep(iTime.y,iTime.y+.09,uT);" : "#include <begin_vertex>\nvFresh=0.;")
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
vec4 ww=vec4(transformed,1.);
#ifdef USE_INSTANCING
ww=instanceMatrix*ww;
#endif
vW=(modelMatrix*ww).xyz;`,
      );
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\n${VIS}`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
${o.vary ? "diffuseColor.rgb*=mix(vec3(1.),vec3(.7,.72,.74),vFresh);" : ""}
${
  o.city
    ? `vec3 fn=normalize(cross(dFdx(vW),dFdy(vW)));if(abs(fn.y)<.5){vec2 c=vec2(dot(vW.xz,vec2(-fn.z,fn.x))/3.4,vW.y/3.3);vec2 f=abs(fract(c)-.5);float px=length(fwidth(c));float w=(1.-smoothstep(.17-px,.17+px,f.x))*(1.-smoothstep(.27-px,.27+px,f.y));diffuseColor.rgb*=1.-.3*w*clamp(1.4-px*1.6,0.,1.)*.55;}else diffuseColor.rgb*=vec3(.98,.93,.9);`
    : ""
}`,
      )
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nfloat ov=openSky(vW);reflectedLight.indirectDiffuse*=ov;");
  };
  m.customProgramCacheKey = () => JSON.stringify(o);
  return m;
}

/** shadow pass for kit parts: same movement as the visible pass */
export function kitDepth() {
  const m = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = env.uT;
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${KIT}`).replace("#include <begin_vertex>", "vec3 transformed=kitPos(position);");
  };
  return m;
}

export function createMaterials(c: SceneColors, mobile: boolean) {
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
  return {
    // parts of the kit
    concrete: std(concrete(S, c.concrete), 2.4, 1.2, "", 0.87, { kit: true, vary: true }),
    formwork: std(wood(S / 2, c.formwork), 1.25, 0, "", 0.75, { kit: true }),
    steel: std(null, 1, 0, c.steel, 0.5, { kit: true }, { metalness: 0.3 }),
    rebar: std(null, 1, 0, c.rebar, 0.85, { kit: true }),
    dug: std(earthC, 6, 2.5, "", 1, { kit: true }),
    cabin: std(null, 1, 0, "#d9dcda", 0.6, { kit: true }),
    dark: std(null, 1, 0, "#59666a", 0.35, { kit: true }),
    // ordinary meshes
    earth: std(earthC, 6, 2.5, "", 1, {}),
    field: std(earth(S / 2, c.field), 7, 1.5, "", 1, {}),
    paving: std(paving(S, c.paving), 2.4, 0.8, "", 0.85, {}),
    asphalt: std(earth(S / 2, c.asphalt), 3, 0.6, "", 0.95, {}),
    kerb: std(concrete(S / 2, c.concrete), 2.4, 0, "", 0.9, {}),
    crane: std(null, 1, 0, "#dfe1de", 0.55, {}),
    city: std(null, 1, 0, c.city, 1, { city: true }),
    leaf: std(null, 1, 0, c.leaf, 0.8, {}, { side: DoubleSide }),
    bark: std(null, 1, 0, c.bark, 1, {}),
    grass: std(null, 1, 0, c.grass, 0.95, {}, { side: DoubleSide }),
    drawing: new Color(c.drawing),
  };
}
export type Materials = ReturnType<typeof createMaterials>;
export type KitMaterial = "concrete" | "formwork" | "steel" | "rebar" | "dug" | "cabin" | "dark";
