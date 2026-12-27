/**
 * The bay of the home page: a real 3D place, drawn live. Seven houses and one empty plot stand around the water; the page's
 * scroll flies the camera, dragging sideways goes from house to house, and a house opens floor by floor.
 * Data: public/dunya (scripts/dunya makes it). No library: one WebGL2 context, a handful of draw calls.
 * With ?tam in the address the picture quality never steps down (used to take the still pictures).
 */
import { GLASS_FS, GLOW_FS, GLOW_VS, LINE_FS, LINE_VS, PLANT_FS, PLANT_VS, SKY_FS, SKY_VS, SOLID_FS, SOLID_VS, WATER_FS, WATER_VS } from "./bay-shaders";

type V3 = [number, number, number];
type House = { yer: [number, number, number, number]; indis: number; kose: number; grup: [number, number, number, number][]; su: number[][] };
type World = { evler: Record<string, House>; cevre: { indis: number; kose: number }; arazi: { indis: number; kose: number }; bitki: number; cizgi: number[][]; fener: number[][] };
type Set = { slugs: string[]; first: number; opens: string };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

// ---- matrices, column by column
type M4 = Float32Array;
const mul = (a: M4, b: M4) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const lens = (fov: number, ratio: number, n: number, f: number, dx: number, dy: number): M4 => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / ratio, 0, 0, 0, 0, t, 0, 0, dx, dy, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
const norm = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const look = (e: V3, t: V3): M4 => {
  const z = norm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = norm(cross([0, 1, 0], z)), y = cross(z, x), d = (a: V3) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1]);
};
const invert = (m: M4) => {
  const a = Array.from({ length: 4 }, (_, r) => [m[r], m[r + 4], m[r + 8], m[r + 12], ...[0, 1, 2, 3].map((c) => (c === r ? 1 : 0))]);
  for (let i = 0; i < 4; i++) { let p = i; for (let r = i; r < 4; r++) if (Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r; [a[i], a[p]] = [a[p], a[i]]; const d = a[i][i]; a[i] = a[i].map((v) => v / d); for (let r = 0; r < 4; r++) if (r !== i) { const k = a[r][i]; a[r] = a[r].map((v, c) => v - k * a[i][c]); } }
  return new Float32Array(16).map((_, i) => a[i % 4][4 + (i >> 2)]);
};

/** olive, cypress and shrub: trunks and a cloud of small leaves, one unit high */
function plant(kind: number, leaves: number) {
  let s = 11 + kind * 7;
  const rnd = () => ((s = (s * 16807) % 2147483647), s / 2147483647), g = () => (rnd() + rnd() + rnd() - 1.5) * 1.15;
  const p: number[] = [], n: number[] = [], c: number[] = [], id: number[] = [];
  const quad = (o: V3, a: V3, b: V3, nn: V3, col: V3, deep: number) => {
    const i = p.length / 3;
    for (const [u, v] of [[-1, 0], [0, -1], [1, 0], [0, 1]]) p.push(o[0] + a[0] * u + b[0] * v, o[1] + a[1] * u + b[1] * v, o[2] + a[2] * u + b[2] * v), n.push(...nn), c.push(...col, deep);
    id.push(i, i + 1, i + 2, i, i + 2, i + 3);
  };
  const tube = (from: V3, to: V3, r0: number, r1: number) => {
    for (let i = 0; i < 6; i++) {
      const o = p.length / 3, t = [i, i + 1].map((k) => (k / 6) * 6.283);
      for (const [q, r] of [[from, r0], [to, r1]] as [V3, number][]) for (const k of t) p.push(q[0] + Math.cos(k) * r, q[1], q[2] + Math.sin(k) * r), n.push(Math.cos(k), 0.1, Math.sin(k)), c.push(0.33, 0.28, 0.24, 0.6);
      id.push(o, o + 2, o + 1, o + 1, o + 2, o + 3);
    }
  };
  const blobs: [V3, V3][] = [];
  if (kind === 0) {
    tube([0, -0.05, 0], [0.05, 0.2, 0.02], 0.055, 0.04);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + rnd(), r = i < 3 ? 0.1 : 0.24 + rnd() * 0.1, y = i < 3 ? 0.78 : 0.5 + rnd() * 0.2; blobs.push([[Math.cos(a) * r, y, Math.sin(a) * r], [0.2, 0.15, 0.2]]); if (i > 2) tube([0.05, 0.19, 0.02], [Math.cos(a) * r * 0.9, y - 0.03, Math.sin(a) * r * 0.9], 0.028, 0.008); }
  } else if (kind === 1) for (let i = 0; i < 12; i++) { const y = 0.06 + (i / 11) * 0.86; blobs.push([[0, y, 0], [0.085 * Math.sin(Math.min(1, (1 - y) * 1.9 + 0.12) * 1.57), 0.07, 0.085 * Math.sin(Math.min(1, (1 - y) * 1.9 + 0.12) * 1.57)]]); }
  else for (let i = 0; i < 4; i++) blobs.push([[g() * 0.35, 0.3 + rnd() * 0.25, g() * 0.35], [0.38, 0.32, 0.38]]);
  const size = (kind === 0 ? 0.036 : kind === 1 ? 0.017 : 0.12) * Math.sqrt((kind === 2 ? 60 : 900) / leaves);
  for (let i = 0; i < leaves; i++) {
    const [o, r] = blobs[Math.floor(rnd() * blobs.length)], d = norm([g(), g(), g()]), k = 0.72 + 0.32 * Math.sqrt(rnd());
    const at: V3 = [o[0] + d[0] * r[0] * k, o[1] + d[1] * r[1] * k, o[2] + d[2] * r[2] * k], f = norm([d[0] + g() * 0.8, d[1] + g() * 0.8, d[2] + g() * 0.8]);
    const a = norm(cross(f, [g(), g(), g()])), b = cross(f, a), w = size * (0.7 + rnd() * 0.7), l = w * (kind === 1 ? 2.4 : 1.5), v = rnd();
    const col: V3 = kind === 0 ? [mix(0.36, 0.52, v), mix(0.40, 0.53, v), mix(0.31, 0.42, v)] : kind === 1 ? [mix(0.17, 0.25, v), mix(0.22, 0.31, v), mix(0.16, 0.20, v)] : [mix(0.30, 0.46, v), mix(0.33, 0.44, v), mix(0.21, 0.30, v)];
    const out = norm(kind === 1 ? [at[0], 0.02, at[2]] : [at[0], (at[1] - (kind ? 0.25 : 0.55)) * 1.4, at[2]]), up = kind === 1 ? 0.75 : clamp((at[1] - (kind ? 0.05 : 0.35)) * 1.9, 0.25, 1);
    quad(at, kind === 1 ? [a[0] * w, l, a[2] * w] : [a[0] * l, a[1] * l, a[2] * l], [b[0] * w, b[1] * w, b[2] * w], norm([out[0] + d[0] * 0.5, out[1] + d[1] * 0.5, out[2] + d[2] * 0.5]), col, up * (0.6 + 0.4 * k));
  }
  return { p, n, c, id };
}

export function startBay(el: HTMLElement): () => void {
  const root = document.documentElement, canvas = el.querySelector("canvas")!, set: Set = JSON.parse(el.dataset.bay!), abort = new AbortController(), { signal } = abort;
  const full = new URLSearchParams(location.search).has("tam"), phone = window.matchMedia("(max-width: 767px)").matches, small = phone && !full ? "-small" : "";
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
  const stay = () => { root.classList.remove("live"); }; // the page with still pictures
  if (!gl) return stay(), () => {};
  const G = gl;

  // ---- programs
  const build = (vs: string, fs: string) => {
    const p = G.createProgram()!;
    for (const [t, s] of [[G.VERTEX_SHADER, vs], [G.FRAGMENT_SHADER, fs]] as const) { const h = G.createShader(t)!; G.shaderSource(h, s); G.compileShader(h); G.attachShader(p, h); }
    G.linkProgram(p);
    if (!G.getProgramParameter(p, G.LINK_STATUS)) throw new Error("bay: " + G.getProgramInfoLog(p) + G.getAttachedShaders(p)!.map((h) => G.getShaderInfoLog(h)).join("\n"));
    const u: Record<string, WebGLUniformLocation> = {};
    for (let i = 0, n = G.getProgramParameter(p, G.ACTIVE_UNIFORMS); i < n; i++) { const a = G.getActiveUniform(p, i)!; u[a.name] = G.getUniformLocation(p, a.name)!; }
    return { p, u };
  };
  const solid = build(SOLID_VS, SOLID_FS), glass = build(SOLID_VS, GLASS_FS), green = build(PLANT_VS, PLANT_FS), air = build(SKY_VS, SKY_FS), water = build(WATER_VS, WATER_FS), ink = build(LINE_VS, LINE_FS), glow = build(GLOW_VS, GLOW_FS);

  // ---- data
  const base = "/dunya/", get = (f: string) => fetch(base + f, { signal }).then((r) => { if (!r.ok) throw new Error(f); return r; });
  const picture = (f: string) => get(f).then((r) => r.blob()).then((b) => createImageBitmap(b, { colorSpaceConversion: "none", premultiplyAlpha: "none" }));
  const more = G.getExtension("EXT_texture_filter_anisotropic");
  const texture = (type: number, repeat: boolean, mips = true) => {
    const t = G.createTexture()!; G.bindTexture(type, t);
    G.texParameteri(type, G.TEXTURE_MIN_FILTER, mips ? G.LINEAR_MIPMAP_LINEAR : G.LINEAR); G.texParameteri(type, G.TEXTURE_MAG_FILTER, G.LINEAR);
    for (const w of [G.TEXTURE_WRAP_S, G.TEXTURE_WRAP_T]) G.texParameteri(type, w, repeat ? G.REPEAT : G.CLAMP_TO_EDGE);
    if (more && mips) G.texParameterf(type, more.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(repeat ? 8 : 4, G.getParameter(more.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    return t;
  };
  const light = async (name: string) => {
    const b = await picture(`l-${name}${small}.webp`); if (signal.aborted) throw 0;
    const t = texture(G.TEXTURE_2D, false); G.texImage2D(G.TEXTURE_2D, 0, G.RGBA8, G.RGBA, G.UNSIGNED_BYTE, b); b.close(); G.generateMipmap(G.TEXTURE_2D);
    G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MAX_LEVEL, name === "arazi" ? 6 : 2); // thin parts keep their own light
    return t;
  };
  type Part = { vao: WebGLVertexArrayObject; light: WebGLTexture; count: number; scale: number; house?: House; name: string };
  const part = async (name: string, m: { indis: number; kose: number }, scale: number, house?: House): Promise<Part> => {
    const [buf, l] = await Promise.all([get(`${name}.bin`).then((r) => r.arrayBuffer()), light(name)]); if (signal.aborted) throw 0;
    const vao = G.createVertexArray()!; G.bindVertexArray(vao);
    G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ARRAY_BUFFER, new Uint8Array(buf, m.indis * 4), G.STATIC_DRAW);
    ([[0, 3, G.SHORT, 0], [1, 2, G.BYTE, 6], [2, 2, G.UNSIGNED_SHORT, 8], [3, 4, G.UNSIGNED_BYTE, 12]] as const).forEach(([i, n, t, o]) => { G.enableVertexAttribArray(i); G.vertexAttribPointer(i, n, t, false, 16, o); });
    G.bindBuffer(G.ELEMENT_ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ELEMENT_ARRAY_BUFFER, new Uint32Array(buf, 0, m.indis), G.STATIC_DRAW); G.bindVertexArray(null);
    return { vao, light: l, count: m.indis, scale, house, name };
  };
  let world: World, parts: Part[] = [], land: Part, tiles: WebGLTexture, ready = false;
  type Lod = { vao: WebGLVertexArrayObject; ids: WebGLBuffer; count: number; n: number; data: Float32Array };
  let lamps: WebGLVertexArrayObject, green_: { kind: number; list: Float32Array; lod: Lod[] }[] = [], lines: WebGLVertexArrayObject, lineCount = 0, lineFill = 0;
  const sort = (vp: M4, e: V3) => green_.forEach((g) => {
    const near2 = [58, 58, 34][g.kind] ** 2, l = g.list; g.lod.forEach((o) => (o.n = 0));
    for (let i = 0; i < l.length; i += 7) {
      const x = l[i], y = l[i + 1] + l[i + 3] * 0.5, z = l[i + 2], r = l[i + 3], w = vp[3] * x + vp[7] * y + vp[11] * z + vp[15], u = vp[0] * x + vp[4] * y + vp[8] * z + vp[12];
      if (w < -r || Math.abs(u) > w + r * 1.6) continue;
      const d = (x - e[0]) ** 2 + (y - e[1]) ** 2 + (z - e[2]) ** 2, o = g.lod[d < near2 ? 0 : 1];
      for (let k = 0; k < 7; k++) o.data[o.n * 7 + k] = l[i + k];
      o.n++;
    }
    g.lod.forEach((o) => { if (o.n) G.bindBuffer(G.ARRAY_BUFFER, o.ids), G.bufferSubData(G.ARRAY_BUFFER, 0, o.data, 0, o.n * 7); });
  });
  let sea: WebGLVertexArrayObject, seaCount = 0;
  const load = async () => {
    world = await get("dunya.json").then((r) => r.json());
    const names = Object.keys(world.evler).sort((a, b) => Math.abs(set.slugs.indexOf(a) - set.first) - Math.abs(set.slugs.indexOf(b) - set.first));
    const px = small ? 512 : 1024;
    const [pics, all, bits] = await Promise.all([Promise.all([0, 1, 2, 3, 4, 5, 6].map((i) => picture(`m${i}${small}.webp`))), Promise.all([part("arazi", world.arazi, 0.01), part("cevre", world.cevre, 0.005), ...names.slice(0, 5).map((n) => part(n, world.evler[n], 0.001, world.evler[n]))]), get("bitki.bin").then((r) => r.arrayBuffer())]);
    if (signal.aborted) return;
    tiles = texture(G.TEXTURE_2D_ARRAY, true); G.texStorage3D(G.TEXTURE_2D_ARRAY, Math.log2(px) + 1, G.SRGB8_ALPHA8, px, px, 7);
    pics.forEach((b, i) => { G.texSubImage3D(G.TEXTURE_2D_ARRAY, 0, 0, 0, i, px, px, 1, G.RGBA, G.UNSIGNED_BYTE, b); b.close(); }); G.generateMipmap(G.TEXTURE_2D_ARRAY);
    land = all[0]; parts = all;
    // plants: near ones with many small leaves, far ones with few; only those in view are drawn
    const f = new Float32Array(bits); green_ = [];
    for (let kind = 0; kind < 3; kind++) {
      const list: number[] = []; for (let i = 0; i < f.length; i += 7) if (f[i + 6] === kind && !(phone && kind === 2 && (i / 7) % 2)) list.push(...f.subarray(i, i + 7));
      const lod = [phone ? [900, 260] : [2600, 520], phone ? [700, 220] : [1800, 420], phone ? [150, 30] : [330, 64]][kind].map((leaves) => {
        const m = plant(kind, leaves), vao = G.createVertexArray()!, ids = G.createBuffer()!; G.bindVertexArray(vao);
        const attr = (i: number, data: number[], n: number) => { G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ARRAY_BUFFER, new Float32Array(data), G.STATIC_DRAW); G.enableVertexAttribArray(i); G.vertexAttribPointer(i, n, G.FLOAT, false, 0, 0); };
        attr(0, m.p, 3); attr(1, m.n, 3); attr(2, m.c, 4);
        G.bindBuffer(G.ARRAY_BUFFER, ids); G.bufferData(G.ARRAY_BUFFER, list.length * 4, G.DYNAMIC_DRAW);
        for (const [i, n, o] of [[3, 4, 0], [4, 3, 16]]) { G.enableVertexAttribArray(i); G.vertexAttribPointer(i, n, G.FLOAT, false, 28, o); G.vertexAttribDivisor(i, 1); }
        G.bindBuffer(G.ELEMENT_ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ELEMENT_ARRAY_BUFFER, new Uint32Array(m.id), G.STATIC_DRAW); G.bindVertexArray(null);
        return { vao, ids, count: m.id.length, n: 0, data: new Float32Array(list.length) };
      });
      green_.push({ kind, list: new Float32Array(list), lod });
    }
    // the house drawn on the empty plot
    const plot = world.evler.arsa, lw: number[] = []; world.cizgi.forEach((q, i, all) => { const o = (i / all.length) * 0.85; lw.push(...place(plot, [q[0], q[1] + 0.1, q[2]]), o, ...place(plot, [q[3], q[4] + 0.1, q[5]]), o + 0.12); });
    for (const [x, y, z, w, h, d] of [[-7, 0, -5, 11, 3, 6.4], [4, 0, -4, 3.6, 3.3, 7], [-7, 3, -5, 6, 3, 6.4]]) { // its volumes, barely there
      const v = (i: number) => place(plot, [x + (i & 1) * w, y + 0.1 + ((i >> 1) & 1) * h, z + (i >> 2) * d]);
      for (const q of [[4, 5, 7, 6], [1, 5, 7, 3], [0, 4, 6, 2], [2, 3, 7, 6]]) for (const k of [0, 1, 2, 0, 2, 3]) lw.push(...v(q[k]), -1);
    }
    lines = G.createVertexArray()!; G.bindVertexArray(lines); G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ARRAY_BUFFER, new Float32Array(lw), G.STATIC_DRAW); G.enableVertexAttribArray(0); G.vertexAttribPointer(0, 4, G.FLOAT, false, 0, 0); G.bindVertexArray(null); lineCount = world.cizgi.length * 2; lineFill = lw.length / 4 - lineCount;
    lamps = G.createVertexArray()!; G.bindVertexArray(lamps); G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ARRAY_BUFFER, new Float32Array(world.fener.flat()), G.STATIC_DRAW); G.enableVertexAttribArray(0); G.vertexAttribPointer(0, 3, G.FLOAT, false, 0, 0); G.bindVertexArray(null);
    // sea and pools
    const w: number[] = [], big = 1400; for (const [a, b] of [[-1, -1], [1, 1], [1, -1], [-1, -1], [-1, 1], [1, 1]]) w.push(a * big, 0, b * big, 0);
    for (const h of Object.values(world.evler)) for (const [x, y, z, sx, sz] of h.su) for (const [a, b] of [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]) w.push(...place(h, [x + a * sx, y + 0.01, z + b * sz]), 1);
    sea = G.createVertexArray()!; G.bindVertexArray(sea); G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ARRAY_BUFFER, new Float32Array(w), G.STATIC_DRAW); G.enableVertexAttribArray(0); G.vertexAttribPointer(0, 4, G.FLOAT, false, 0, 0); G.bindVertexArray(null); seaCount = w.length / 4;
    ready = true; wake();
    // the ends of the bay are out of sight at first and follow later
    for (const m of names.slice(5)) { const q = await part(m, world.evler[m], 0.001, world.evler[m]); if (signal.aborted) return; parts.push(q); }
  };
  /** from the place of a house to the world; its front looks to the middle of the bay */
  const place = (h: House, p: V3): V3 => { const [t, x, y, z] = h.yer, c = Math.cos(t), s = Math.sin(t); return [x + p[0] * c - p[2] * s, y + p[1], z + p[0] * s + p[2] * c]; };

  // ---- where the camera is
  const n = set.slugs.length, parts_ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
  const items = [...el.querySelectorAll<HTMLElement>("[data-model]")], notes = [...el.querySelectorAll<HTMLElement>("[data-floor]")];
  const chapter = { fly: parts_("[data-fly]"), row: parts_("[data-row]"), open: parts_("[data-unfold]"), solid: parts_("[data-solid]"), end: parts_("[data-end]") };
  // pos: which house; near: 1 when it has come close; turn: walked around it by hand; mx, my: pointer
  let pos = set.first, goal = set.first, near = 0, wantNear = 0, turn = 0, wantTurn = 0, mx = 0, my = 0, px = 0, py = 0, at = 0, active = -1, fly = 0, unfold = 0, end = 0, row = 0, born = 0;
  let W = 1, H = 1, dpr = 1, raf = 0, last = 0, alive = true, hidden = false, quality = 0;
  const wide = () => clamp((W / H - 0.5) / 1.1); // 0 on a phone held upright
  const span = (e: HTMLElement) => { const r = e.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - H)); };
  const read = () => {
    fly = span(chapter.fly); row = chapter.row.getBoundingClientRect().top < H * 0.5 ? 1 : 0; unfold = span(chapter.open); end = clamp(1 - chapter.end.getBoundingClientRect().top / H);
    const s = chapter.solid.getBoundingClientRect(); hidden = s.top <= 0 && s.bottom >= H;
  };
  const angle = (p: number) => { const a = clamp(Math.floor(p), 0, n - 1), b = Math.min(n - 1, a + 1), t = p - a, y = (i: number) => world.evler[set.slugs[i]].yer; return [0, 1, 2, 3].map((k) => mix(y(a)[k], y(b)[k], t)) as House["yer"]; };
  const homeOf = (p: number) => world.evler[set.slugs[clamp(Math.round(p), 0, n - 1)]];
  type Cam = { e: V3; t: V3; f: number };
  const blend = (a: Cam, b: Cam, t: number): Cam => ({ e: mix3(a.e, b.e, t), t: mix3(a.t, b.t, t), f: mix(a.f, b.f, t) });
  const camera = (): Cam => {
    const w = wide(), yer = angle(pos), h = { yer } as House, gap = Math.abs(pos - Math.round(pos)) * 2;
    const start: Cam = { e: [mix(4, 17, w), mix(12, 7.5, w), mix(38, 26, w)], t: [mix(0, -3, w), mix(4, 8.5, w), -70], f: mix(0.95, 0.72, w) };
    const big = set.slugs[Math.round(pos)] === "yamac" ? 1.12 : 1;
    // from the water, low: the house, its neighbours and their reflections
    const a = turn, d = mix(76, 59, w) * big + gap * 6, house: Cam = { e: place(h, [Math.sin(-0.2 + a * 0.5) * d, mix(9, 5.2, w) + gap * 2, Math.cos(-0.2 + a * 0.5) * d]), t: place(h, [0, mix(-3, -0.6, w), 0]), f: mix(0.66, 0.68, w) };
    const dn = mix(50, 32, w) * (big > 1 ? 1.4 : 1), close: Cam = { e: place(h, [Math.sin(-0.5 + a) * dn, mix(21, 14.5, w), Math.cos(-0.5 + a) * dn]), t: place(h, [mix(0, -7.5, w), mix(-3.5, 2.6, w), 0]), f: mix(0.72, 0.62, w) };
    let c = house;
    if (near) c = blend(c, close, smooth(near));
    if (fly < 1) { const t = smooth(fly); c = blend(start, c, t); c.e[1] -= Math.sin(t * Math.PI) * mix(4, 3.4, w); }
    if (unfold) { // the house opens while the camera walks around it
      const u = smooth(unfold * 3.2), v = smooth((unfold - 0.1) / 0.9), k = -0.42 + v * 1.0, r = mix(54, 37, w);
      c = blend(c, { e: place(h, [Math.sin(k) * r, mix(21, 12, w) + v * 4, Math.cos(k) * r]), t: place(h, [mix(0, 5.5, w), mix(4.4, 5.2, w), 0]), f: mix(0.74, 0.64, w) }, u);
    }
    if (end) { const p = world.evler.arsa, q: Cam = { e: place(p, [mix(-3, -16, w), mix(26, 17, w), mix(60, 46, w)]), t: place(p, [mix(0, 3, w), mix(-5, -1, w), -2]), f: mix(0.7, 0.6, w) }, r: Cam = { e: place(p, [10, 44, 74]), t: place(p, [2, 0, 0]), f: 0.6 }; c = blend(r, q, smooth(end)); }
    const s = clamp(Math.hypot(c.e[0] - c.t[0], c.e[1] - c.t[1], c.e[2] - c.t[2]) / 60, 0.3, 1.2), f = norm([c.t[0] - c.e[0], 0, c.t[2] - c.e[2]]);
    c.e = [c.e[0] - f[2] * mx * 4.2 * s, c.e[1] - my * 2.4 * s, c.e[2] + f[0] * mx * 4.2 * s]; c.e[1] = Math.max(2, c.e[1]);
    return c;
  };
  const lifts = (name: string, kat: number) => {
    if (!kat || world.evler[name].grup.length < 2) return 0;
    const top = world.evler[name].grup.length - 1, here = name === set.slugs[Math.round(pos)];
    const f = name === set.opens ? unfold : 0, hand = here ? smooth(near * 1.6 - 0.6) : 0;
    // roof first, then the upper floor
    const roof = Math.max(smooth((f - 0.08) / 0.26), hand), mid = top > 1 ? Math.max(smooth((f - 0.42) / 0.26), 0) : 0;
    return kat === top ? roof * mix(3.6, 5, wide()) + mid * mix(3.6, 4.2, wide()) : mid * mix(3.6, 4.2, wide());
  };

  // ---- drawing
  let mirror: { f: WebGLFramebuffer; t: WebGLTexture; w: number; h: number } | null = null;
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; W = w; H = h;
    dpr = Math.min(window.devicePixelRatio || 1, full ? 2 : phone ? 1.75 : 1.5) * [1, 0.8, 0.62][Math.min(quality, 2)];
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    if (mirror) G.deleteFramebuffer(mirror.f), G.deleteTexture(mirror.t);
    const mw = Math.round(canvas.width / 2), mh = Math.round(canvas.height / 2), t = texture(G.TEXTURE_2D, false, false); G.texImage2D(G.TEXTURE_2D, 0, G.RGBA8, mw, mh, 0, G.RGBA, G.UNSIGNED_BYTE, null);
    const f = G.createFramebuffer()!, r = G.createRenderbuffer(); G.bindFramebuffer(G.FRAMEBUFFER, f); G.framebufferTexture2D(G.FRAMEBUFFER, G.COLOR_ATTACHMENT0, G.TEXTURE_2D, t, 0); G.bindRenderbuffer(G.RENDERBUFFER, r); G.renderbufferStorage(G.RENDERBUFFER, G.DEPTH_COMPONENT24, mw, mh); G.framebufferRenderbuffer(G.FRAMEBUFFER, G.DEPTH_ATTACHMENT, G.RENDERBUFFER, r); G.bindFramebuffer(G.FRAMEBUFFER, null);
    mirror = { f, t, w: mw, h: mh }; read(); wake();
  };
  const bind = (unit: number, type: number, t: WebGLTexture) => { G.activeTexture(G.TEXTURE0 + unit); G.bindTexture(type, t); };
  const scene = (vp: M4, eye: V3, time: number, flip: boolean) => {
    G.enable(G.DEPTH_TEST); G.disable(G.BLEND); G.depthMask(true);
    G.useProgram(solid.p); const u = solid.u; G.uniformMatrix4fv(u.vp, false, vp); G.uniform3fv(u.eye, eye); G.uniform1f(u.mirror, flip ? 1 : 0); G.uniform1f(u.dim, 1); G.uniform1i(u.tex, 0); G.uniform1i(u.light, 1); bind(0, G.TEXTURE_2D_ARRAY, tiles);
    G.enable(G.CULL_FACE); G.cullFace(flip ? G.FRONT : G.BACK);
    for (const p of parts) {
      bind(1, G.TEXTURE_2D, p.light); G.bindVertexArray(p.vao); G.uniform1f(u.scale, p.scale); G.uniform4fv(u.at, p.house ? p.house.yer : [0, 0, 0, 0]);
      if (p.house) { G.disable(G.CULL_FACE); p.house.grup.forEach(([a, c], k) => { G.uniform1f(u.lift, lifts(p.name, k)); G.drawElements(G.TRIANGLES, c, G.UNSIGNED_INT, a * 4); }); G.enable(G.CULL_FACE); }
      else { if (p === land) G.disable(G.CULL_FACE); G.uniform1f(u.lift, 0); G.drawElements(G.TRIANGLES, p.count, G.UNSIGNED_INT, 0); G.enable(G.CULL_FACE); }
    }
    G.disable(G.CULL_FACE);
    G.useProgram(green.p); G.uniformMatrix4fv(green.u.vp, false, vp); G.uniform3fv(green.u.eye, eye); G.uniform1f(green.u.time, time); G.uniform1f(green.u.mirror, flip ? 1 : 0); G.uniform1i(green.u.light, 1); bind(1, G.TEXTURE_2D, land.light);
    green_.forEach((g) => { if (!flip || g.kind < 2) g.lod.forEach((p) => { if (p.n) G.bindVertexArray(p.vao), G.drawElementsInstanced(G.TRIANGLES, p.count, G.UNSIGNED_INT, 0, p.n); }); });
    G.useProgram(air.p); G.uniformMatrix4fv(air.u.inv, false, invert(vp)); G.uniform3fv(air.u.eye, eye); G.bindVertexArray(sky); G.depthFunc(G.LEQUAL); G.drawArrays(G.TRIANGLES, 0, 3); G.depthFunc(G.LESS);
  };
  const sky = G.createVertexArray()!;
  /** lanterns along the jetty and in front of the houses */
  const lanterns = (vp: M4, eye: V3, h: number) => { G.enable(G.BLEND); G.blendFunc(G.ONE, G.ONE); G.depthMask(false); G.useProgram(glow.p); G.uniformMatrix4fv(glow.u.vp, false, vp); if (glow.u.eye) G.uniform3fv(glow.u.eye, eye); G.uniform1f(glow.u.tall, h * 1.6); G.bindVertexArray(lamps); G.drawArrays(G.POINTS, 0, world.fener.length); G.depthMask(true); G.disable(G.BLEND); };
  const windows = (vp: M4, eye: V3) => {
    G.enable(G.BLEND); G.blendFunc(G.SRC_ALPHA, G.ONE_MINUS_SRC_ALPHA); G.depthMask(false);
    G.useProgram(glass.p); const u = glass.u; G.uniformMatrix4fv(u.vp, false, vp); G.uniform3fv(u.eye, eye); G.uniform1f(u.mirror, 0); G.uniform1f(u.scale, 0.001);
    for (const p of parts) if (p.house) { G.bindVertexArray(p.vao); G.uniform4fv(u.at, p.house.yer); p.house.grup.forEach(([, , a, c], k) => { if (c) G.uniform1f(u.lift, lifts(p.name, k)), G.drawElements(G.TRIANGLES, c, G.UNSIGNED_INT, a * 4); }); }
    G.depthMask(true); G.disable(G.BLEND);
  };
  let shown: { vp: M4 } | null = null;
  const draw = (time: number) => {
    const c = camera(), P = lens(c.f, W / H, 0.6, 1500, 0, 0), vp = mul(P, look(c.e, c.t)); shown = { vp }; sort(vp, c.e);
    if (mirror && quality < 3) { // the bay seen from under the water
      const e: V3 = [c.e[0], -c.e[1], c.e[2]], flip = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
      G.bindFramebuffer(G.FRAMEBUFFER, mirror.f); G.viewport(0, 0, mirror.w, mirror.h); G.clear(G.DEPTH_BUFFER_BIT);
      scene(mul(vp, flip), e, time, true); lanterns(mul(vp, flip), e, mirror.h); G.bindFramebuffer(G.FRAMEBUFFER, null);
    }
    G.viewport(0, 0, canvas.width, canvas.height); G.clearColor(0.02, 0.07, 0.08, 1); G.clear(G.DEPTH_BUFFER_BIT | G.COLOR_BUFFER_BIT); scene(vp, c.e, time, false);
    G.enable(G.BLEND); G.blendFunc(G.SRC_ALPHA, G.ONE_MINUS_SRC_ALPHA); G.useProgram(water.p); const u = water.u; G.uniformMatrix4fv(u.vp, false, vp); G.uniform3fv(u.eye, c.e); G.uniform1f(u.time, time); G.uniform2f(u.view, canvas.width, canvas.height); G.uniform1f(u.hasRefl, mirror && quality < 3 ? 1 : 0); G.uniform1i(u.refl, 2); if (mirror) bind(2, G.TEXTURE_2D, mirror.t);
    G.bindVertexArray(sea); G.drawArrays(G.TRIANGLES, 0, seaCount); G.disable(G.BLEND);
    windows(vp, c.e); lanterns(vp, c.e, canvas.height);
    if (end > 0.3) { G.enable(G.BLEND); G.depthMask(false); G.useProgram(ink.p); G.uniformMatrix4fv(ink.u.vp, false, vp); G.uniform1f(ink.u.grow, smooth((end - 0.45) / 0.55)); G.bindVertexArray(lines); G.drawArrays(G.TRIANGLES, lineCount, lineFill); G.drawArrays(G.LINES, 0, lineCount); G.depthMask(true); G.disable(G.BLEND); }
  };
  const words = () => {
    const now = clamp(Math.round(pos), 0, n - 1), calm = Math.abs(pos - now) < 0.22 && fly > 0.93 && unfold < 0.02;
    if (now !== active) { active = now; items.forEach((e, i) => e.toggleAttribute("inert", i !== now)); el.dataset.now = String(now); chapter.row.querySelectorAll<HTMLButtonElement>("[data-go]").forEach((b) => (b.disabled = Number(b.dataset.go) < 0 ? now === 0 : now === n - 1)); }
    items.forEach((e, i) => e.classList.toggle("is-on", i === now && calm)); el.classList.toggle("is-near", wantNear > 0); el.classList.toggle("is-flown", fly > 0.02);
    // the notes hang on the floors of the open house
    const h = world.evler[set.opens], top = h.grup.length - 1;
    notes.forEach((e, i) => {
      const kat = top - i, on = unfold > [0.2, 0.52, 0.8][i] && unfold < 0.985, p = shown!.vp, [x, y, z] = place(h, [[7.4, 7.6, 7.2][i], [6.3, 4.3, 1.4][i] + lifts(set.opens, kat), 1]);
      const q = p[3] * x + p[7] * y + p[11] * z + p[15], sx = ((p[0] * x + p[4] * y + p[8] * z + p[12]) / q * 0.5 + 0.5) * W, sy = (0.5 - ((p[1] * x + p[5] * y + p[9] * z + p[13]) / q) * 0.5) * H;
      e.classList.toggle("is-on", on); e.classList.toggle("is-last", phone && i < 2 && unfold > [0.52, 0.8][i]); if (!phone) { const x0 = W * 0.71; e.style.transform = `translate3d(${x0.toFixed(1)}px,${sy.toFixed(1)}px,0)`; e.style.setProperty("--reach", `${Math.max(40, x0 - sx).toFixed(0)}px`); }
    });
  };

  // ---- one step
  const slow: number[] = [];
  const tick = (t: number) => {
    raf = 0; if (!alive || !ready || hidden || document.hidden) return (last = 0), undefined;
    const real = last ? t - last : 16, dt = Math.min(real, 50) / 1000; last = t;
    const to = (v: number, g: number, k: number) => (Math.abs(g - v) < 0.0004 ? g : v + (g - v) * (1 - Math.exp(-k * dt)));
    if (unfold > 0.01) (goal = set.slugs.indexOf(set.opens)), (wantNear = 0), (wantTurn = 0); // the open house is always the same one
    if (fly < 0.9) (goal = set.first), (wantNear = 0), (wantTurn = 0);
    pos = to(pos, goal + at, 4.2); near = to(near, wantNear, 2.6); turn = to(turn, wantTurn, 6); mx = to(mx, px, 2.6); my = to(my, py, 2.6);
    if (!born) born = t;
    draw((t - born) / 1000); words();
    if (!el.classList.contains("is-ready")) el.classList.add("is-ready");
    // a machine that cannot keep up gets fewer pixels, then no reflections, then the still pictures
    if (!full) { slow.push(real); if (slow.length > 40) { const s = [...slow].sort((a, b) => a - b)[20]; slow.length = 0; if (s > 24 && quality < 3) quality++, size(); else if (s > 70 && quality === 3) return stop(), stay(); } }
    raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (alive && ready && !raf) (last = 0), (raf = requestAnimationFrame(tick)); };

  // ---- hands
  const go = (d: number) => { goal = clamp(goal + d, 0, n - 1); wantNear = 0; wantTurn = 0; wake(); };
  const on = <K extends keyof HTMLElementEventMap>(e: HTMLElement | Window, k: K | string, f: (e: never) => void, o: AddEventListenerOptions = {}) => e.addEventListener(k, f as EventListener, { signal, ...o });
  let drag: { x: number; y: number; turn: number; id: number; sure: boolean } | null = null, v = 0, lx = 0;
  const stage = chapter.row;
  on(stage, "pointerdown", (e: PointerEvent) => { if (e.button || (e.target as Element).closest("button,a")) return; drag = { x: e.clientX, y: e.clientY, turn: wantTurn, id: e.pointerId, sure: false }; lx = e.clientX; v = 0; });
  on(window, "pointermove", (e: PointerEvent) => {
    if (e.pointerType === "mouse") (px = (e.clientX / W) * 2 - 1), (py = (e.clientY / H) * 2 - 1);
    if (!drag || e.pointerId !== drag.id) return;
    const d = e.clientX - drag.x; v = v * 0.6 + (e.clientX - lx) * 0.4; lx = e.clientX;
    if (!drag.sure) { if (Math.abs(d) < 7) return; if (Math.abs(e.clientY - drag.y) > Math.abs(d)) { drag = null; return; } drag.sure = true; stage.classList.add("is-held"); }
    if (wantNear) wantTurn = clamp(drag.turn - (d / W) * 3.2, -1.1, 2.1); else { at = clamp(-d / (W * (phone ? 0.85 : 0.5)), -goal - 0.3, n - 1 - goal + 0.3); }
  });
  const drop = () => { if (!drag) return; const sure = drag.sure; drag = null; stage.classList.remove("is-held"); if (!sure || wantNear) return; const step = Math.abs(at) > 0.5 ? Math.round(at) : Math.abs(at) > 0.12 || Math.abs(v) > 5 ? Math.sign(at) : 0; at = 0; goal = clamp(goal + step, 0, n - 1); };
  on(window, "pointerup", drop); on(window, "pointercancel", drop);
  let swipe = 0, rest = 0;
  on(stage, "wheel", (e: WheelEvent) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.2) return; e.preventDefault(); if (e.timeStamp < rest) return; swipe += e.deltaX; if (Math.abs(swipe) > 60) go(Math.sign(swipe)), (swipe = 0), (rest = e.timeStamp + 650); }, { passive: false });
  stage.querySelectorAll<HTMLElement>("[data-go]").forEach((b) => on(b, "click", () => go(Number(b.dataset.go))));
  stage.querySelectorAll<HTMLElement>("[data-open]").forEach((b) => on(b, "click", () => { wantNear = 1; stage.querySelector<HTMLElement>("[data-back]")!.focus({ preventScroll: true }); wake(); }));
  on(stage.querySelector<HTMLElement>("[data-back]")!, "click", () => { wantNear = 0; wantTurn = 0; items[active]?.querySelector<HTMLElement>("[data-open]")?.focus({ preventScroll: true }); });
  on(window, "keydown", (e: KeyboardEvent) => {
    if (!row || unfold > 0.01 || end || /input|textarea|select/i.test((e.target as Element).tagName)) return;
    if (e.key === "Escape") wantNear = 0; else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const d = e.key === "ArrowRight" ? 1 : -1; if (wantNear) wantTurn = clamp(wantTurn + d * 0.3, -1.1, 2.1); else go(d); }
  });
  on(window, "scroll", () => { read(); wake(); }, { passive: true });
  document.addEventListener("visibilitychange", wake, { signal });
  on(canvas, "webglcontextlost", () => { stop(); stay(); });
  const watch = new ResizeObserver(size); watch.observe(canvas);
  const stop = () => { alive = false; cancelAnimationFrame(raf); abort.abort(); watch.disconnect(); };
  size(); load().catch((e) => { if (alive) stop(), stay(), console.error(e); });
  return stop;
}
