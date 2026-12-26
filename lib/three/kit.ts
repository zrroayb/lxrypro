import { BoxGeometry, DoubleSide, Float32BufferAttribute, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, NormalBlending, ShaderMaterial, Color, type Vector3 } from "three";
import { env, kitDepth, type KitMaterial, type Materials } from "./materials";

type V3 = [number, number, number];
export type Motion = {
  /** story time in which the part arrives */
  in?: [number, number];
  /** story time in which the part is taken away again */
  out?: [number, number];
  /** grow: rises from its base. spread: grows sideways from a point. slide: arrives from an offset. sink: top moves from y */
  how?: "grow" | "spread" | "slide" | "sink";
  from?: V3;
  /** colour of this part, for the "room" material */
  tint?: string;
  /** storey it belongs to when the building comes apart; worked out from its height if missing */
  unit?: number;
  /** faces that touch a neighbour and are never drawn, e.g. "x- z+"; keeps joints out of smooth plaster */
  hide?: string;
};
const FACES = ["x-", "x+", "y-", "y+", "z-", "z+"];
const MODE = { grow: 1, spread: 2, slide: 3, sink: 4 };
const NEVER: [number, number] = [1e6, 1e6 + 1];

/** Collects boxes and turns them into one instanced draw per material. */
export class Kit {
  private parts = new Map<KitMaterial, number[][]>();
  private color = new Color();

  /** floors: heights at which each storey starts; without them the parts never move apart */
  constructor(private floors: number[] = []) {}

  box(m: KitMaterial, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, a: Motion = {}) {
    if (!this.parts.has(m)) this.parts.set(m, []);
    this.parts.get(m)!.push([x0, y0, z0, x1 - x0, y1 - y0, z1 - z0, ...(a.from ?? [0, 0, 0]), ...(a.in ?? [-1, 0]), ...(a.out ?? NEVER), (a.how ? MODE[a.how] : 0) + FACES.reduce((s, f, i) => s + (a.hide?.includes(f) ? 8 << i : 0), 0), a.unit ?? this.floors.filter((f) => y0 > f - 0.6).length, ...this.color.set(a.tint ?? "#ffffff").toArray()]);
  }

  build(materials: Materials) {
    const group = new Group(), depth = [kitDepth(false), kitDepth(true)], unit = new BoxGeometry(1, 1, 1);
    for (const [name, list] of this.parts) {
      const g = new InstancedBufferGeometry();
      g.index = unit.index;
      for (const k of ["position", "normal", "uv"]) g.setAttribute(k, unit.attributes[k]);
      const attr = (key: string, at: number, size: number) =>
        g.setAttribute(key, new InstancedBufferAttribute(new Float32Array(list.flatMap((p) => p.slice(at, at + size))), size));
      attr("iMin", 0, 3);
      attr("iSize", 3, 3);
      attr("iFrom", 6, 3);
      attr("iTime", 9, 4);
      attr("iKind", 13, 2);
      attr("iTint", 15, 3);
      g.instanceCount = list.length;
      const mesh = new Mesh(g, materials[name]);
      mesh.customDepthMaterial = depth[["dug", "cabin", "dark", "tiles", "stone", "lawn"].includes(name) ? 0 : 1];
      mesh.castShadow = mesh.receiveShadow = name !== "glass";
      if (name === "glass") mesh.renderOrder = 5;
      mesh.frustumCulled = false;
      group.add(mesh);
    }
    return group;
  }
}

/** Fine architectural lines with a constant width on screen; each draws itself and fades in its own time. */
export class Lines {
  private data: number[][] = [];

  /** draw / fade: story time windows. intro > 0: also waits for the opening's own clock (share 0..1) */
  line(a: V3, b: V3, draw: [number, number], fade: [number, number] = NEVER, o: { intro?: [number, number]; alpha?: number } = {}) {
    this.data.push([...a, ...b, ...draw, ...fade, ...(o.intro ?? [-1, 0]), o.alpha ?? 1]);
  }
  rect(x0: number, x1: number, z0: number, z1: number, y: number, draw: [number, number], fade?: [number, number], o?: { intro?: [number, number]; alpha?: number }) {
    this.line([x0, y, z1], [x1, y, z1], draw, fade, o);
    this.line([x1, y, z1], [x1, y, z0], draw, fade, o);
    this.line([x1, y, z0], [x0, y, z0], draw, fade, o);
    this.line([x0, y, z0], [x0, y, z1], draw, fade, o);
  }

  build(color: Color, u: { uIntro: { value: number }; uDim: { value: number }; uPx: { value: Vector3 } }) {
    const g = new InstancedBufferGeometry();
    g.setIndex([0, 1, 2, 2, 1, 3]);
    g.setAttribute("position", new Float32BufferAttribute([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0], 3));
    const attr = (key: string, at: number, size: number) => g.setAttribute(key, new InstancedBufferAttribute(new Float32Array(this.data.flatMap((p) => p.slice(at, at + size))), size));
    attr("a", 0, 3);
    attr("b", 3, 3);
    attr("tm", 6, 4);
    attr("ex", 10, 3);
    g.instanceCount = this.data.length;
    const m = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      blending: NormalBlending,
      uniforms: { uT: env.uT, uIntro: u.uIntro, uDim: u.uDim, uPx: u.uPx, uC: { value: color.clone().convertLinearToSRGB() } },
      vertexShader: /* glsl */ `attribute vec3 a,b,ex;attribute vec4 tm;uniform float uT,uIntro,uDim;uniform vec3 uPx;varying float vA;
float e(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
void main(){float d=min(e((uT-tm.x)/max(tm.y-tm.x,1e-4)),e((uIntro-ex.x)/max(ex.y-ex.x,1e-4)));
vA=(1.-e((uT-tm.z)/max(tm.w-tm.z,1e-4)))*ex.z*uDim;
vec4 p=projectionMatrix*viewMatrix*vec4(a,1.),q=projectionMatrix*viewMatrix*vec4(mix(a,b,d),1.);
if(p.w<.1&&q.w<.1||d<=0.||vA<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
if(p.w<.1)p=mix(p,q,(.1-p.w)/(q.w-p.w));if(q.w<.1)q=mix(q,p,(.1-q.w)/(p.w-q.w));
vec2 s=normalize((q.xy/q.w-p.xy/p.w)*uPx.xy+1e-6);vec4 c=position.x<.5?p:q;
c.xy+=vec2(-s.y,s.x)*position.y*uPx.z/uPx.xy*c.w;c.z-=.0004*c.w;gl_Position=c;}`,
      fragmentShader: `uniform vec3 uC;varying float vA;void main(){gl_FragColor=vec4(uC,vA);}`,
    });
    const mesh = new Mesh(g, m);
    mesh.frustumCulled = false;
    mesh.renderOrder = 10;
    return mesh;
  }
}
