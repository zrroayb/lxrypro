import { curve } from "./curve";
import type { Kit, Lines, Motion } from "./kit";

/** Metres. A building is a list of floor plates on a column grid; projects can bring their own. */
export type BuildingSpec = {
  axesX: number[];
  axesZ: number[];
  base: number;
  slab: number;
  core: { x0: number; x1: number; z0: number; z1: number };
  storeys: { height: number; x0: number; x1: number; z0: number; z1: number; /** column grid offset */ shift: number }[];
  pit: { x0: number; x1: number; z0: number; z1: number; depth: number };
  /** light pavilion on the roof: thin plate on steel posts */
  roof?: { x0: number; x1: number; z0: number; z1: number; height: number; postsX: number[]; postsZ: number[] };
};

export const mainBuilding: BuildingSpec = {
  axesX: [-7.6, -2.6, 2.6, 7.6],
  axesZ: [4.6, -0.4, -5.2],
  base: 0.45,
  slab: 0.32,
  core: { x0: -2, x1: 2, z0: -4.6, z1: -1.6 },
  // the plate listed with a storey is the slab above it
  storeys: [
    { height: 4.5, x0: -9, x1: 9, z0: -6, z1: 6, shift: 0 },
    { height: 3.5, x0: -9, x1: 9, z0: -6, z1: 6, shift: 0 },
    { height: 3.5, x0: -10.5, x1: 9, z0: -6, z1: 6, shift: 0 },
    { height: 3.5, x0: -10.5, x1: 7.5, z0: -6, z1: 6, shift: -1.5 },
    { height: 3.5, x0: -10.5, x1: 7.5, z0: -6, z1: 6, shift: -1.5 },
  ],
  pit: { x0: -10.6, x1: 10.6, z0: -7.4, z1: 7.4, depth: 2.6 },
  roof: { x0: -8.6, x1: 5.4, z0: -5.4, z1: 4.6, height: 3.2, postsX: [-7.6, -2.6, 2.4], postsZ: [3.9, -4.6] },
};
/** heights at which the building comes apart in the section */
export const floorsOf = (b: BuildingSpec) => b.storeys.map((_, i) => levelOf(b, i + 1));

export const levelOf = (b: BuildingSpec, i: number) => b.base + b.storeys.slice(0, i).reduce((s, f) => s + f.height, 0);

type Window2 = [number, number];
export type FrameTimes = { dig: Window2; mesh: Window2; raft: Window2; walls: Window2; ground: Window2; storeys: Window2[]; roof: Window2; clear: Window2 };

const part = (w: Window2, a: number, b: number): Window2 => [w[0] + (w[1] - w[0]) * a, w[0] + (w[1] - w[0]) * b];

/** Excavation, raft and concrete frame. Returns the height of the last finished slab for any time. */
export function buildFrame(k: Kit, b: BuildingSpec, t: FrameTimes) {
  const { pit, core } = b, cs = 0.2, bottom = -pit.depth;
  const heart: [number, number, number] = [(core.x0 + core.x1) / 2, 0, (core.z0 + core.z1) / 2];

  // the ground sinks to the bottom of the pit
  k.box("dug", pit.x0, bottom - 1, pit.z0, pit.x1, bottom, pit.z1, { in: t.dig, how: "sink", from: [0, 0.001, 0] });
  k.box("dug", pit.x0 - 0.4, bottom - 1, pit.z0 - 0.4, pit.x0, 0, pit.z1 + 0.4);
  k.box("dug", pit.x1, bottom - 1, pit.z0 - 0.4, pit.x1 + 0.4, 0, pit.z1 + 0.4);
  k.box("dug", pit.x0, bottom - 1, pit.z0 - 0.4, pit.x1, 0, pit.z0);
  k.box("dug", pit.x0, bottom - 1, pit.z1, pit.x1, 0, pit.z1 + 0.4);

  // steel mat, laid bar by bar, then the raft poured over it
  const rx0 = pit.x0 + 0.8, rx1 = pit.x1 - 0.8, rz0 = pit.z0 + 0.7, rz1 = pit.z1 - 0.7, my = bottom + 0.35;
  for (let x = rx0 + 0.2, i = 0; x < rx1; x += 0.4, i++) {
    const s = ((x - rx0) / (rx1 - rx0)) * 0.6;
    k.box("rebar", x, my, rz0 + 0.1, x + 0.035, my + 0.035, rz1 - 0.1, { in: part(t.mesh, s, s + 0.4), how: "spread", from: [x, 0, i % 2 ? rz0 : rz1] });
  }
  for (let z = rz0 + 0.2, i = 0; z < rz1; z += 0.4, i++) {
    const s = ((z - rz0) / (rz1 - rz0)) * 0.6;
    k.box("rebar", rx0 + 0.1, my + 0.035, z, rx1 - 0.1, my + 0.07, z + 0.035, { in: part(t.mesh, s, s + 0.4), how: "spread", from: [i % 2 ? rx0 : rx1, 0, z] });
  }
  k.box("formwork", rx0 - 0.05, bottom, rz0 - 0.05, rx0, bottom + 0.75, rz1 + 0.05, { in: part(t.mesh, 0, 0.3), how: "grow", out: t.walls });
  k.box("formwork", rx1, bottom, rz0 - 0.05, rx1 + 0.05, bottom + 0.75, rz1 + 0.05, { in: part(t.mesh, 0, 0.3), how: "grow", out: t.walls });
  k.box("formwork", rx0, bottom, rz0 - 0.05, rx1, bottom + 0.75, rz0, { in: part(t.mesh, 0, 0.3), how: "grow", out: t.walls });
  k.box("formwork", rx0, bottom, rz1, rx1, bottom + 0.75, rz1 + 0.05, { in: part(t.mesh, 0, 0.3), how: "grow", out: t.walls });
  const raftTop = bottom + 0.7;
  k.box("concrete", rx0, bottom, rz0, rx1, raftTop, rz1, { in: t.raft, how: "grow" });

  const column = (x: number, z: number, y0: number, y1: number, w: Window2, starters: Window2) => {
    for (const dx of [-0.13, 0, 0.13]) for (const dz of [-0.13, 0, 0.13]) if (dx || dz) k.box("rebar", x + dx - 0.012, y0 - 0.02, z + dz - 0.012, x + dx + 0.012, y0 + 1.15, z + dz + 0.012, { in: starters, how: "grow", out: [w[1], w[1] + 1e-3] });
    k.box("concrete", x - cs, y0, z - cs, x + cs, y1, z + cs, { in: w, how: "grow" });
  };
  const coreWalls = (y0: number, y1: number, w: Window2) => {
    const a: Motion = { in: w, how: "grow" }, d = 0.25;
    k.box("concrete", core.x0, y0, core.z0, core.x1, y1, core.z0 + d, a);
    k.box("concrete", core.x0, y0, core.z0 + d, core.x0 + d, y1, core.z1, a);
    k.box("concrete", core.x1 - d, y0, core.z0 + d, core.x1, y1, core.z1, a);
    k.box("concrete", heart[0] - 0.12, y0, core.z0 + d, heart[0] + 0.12, y1, core.z1, a);
    k.box("concrete", core.x0 + d, y0, core.z1 - d, heart[0] - 1.25, y1, core.z1, a);
    k.box("concrete", heart[0] + 1.25, y0, core.z1 - d, core.x1 - d, y1, core.z1, a);
    k.box("concrete", heart[0] - 1.25, y0 + 2.3, core.z1 - d, heart[0] + 1.25, y1, core.z1, { ...a, in: part(w, 0.6, 1) });
  };

  // basement and ground slab
  const g0 = b.base - b.slab, first = b.storeys[0];
  for (const z of b.axesZ) for (const x of b.axesX) column(x, z, raftTop, g0, part(t.walls, 0.1, 0.8), part(t.raft, 0.6, 1));
  coreWalls(raftTop, g0, t.walls);
  const wall: Motion = { in: t.walls, how: "grow" };
  k.box("concrete", first.x0, raftTop, first.z0, first.x1, g0, first.z0 + 0.25, wall);
  k.box("concrete", first.x0, raftTop, first.z1 - 0.25, first.x1, g0, first.z1, wall);
  k.box("concrete", first.x0, raftTop, first.z0 + 0.25, first.x0 + 0.25, g0, first.z1 - 0.25, wall);
  k.box("concrete", first.x1 - 0.25, raftTop, first.z0 + 0.25, first.x1, g0, first.z1 - 0.25, wall);
  k.box("concrete", first.x0 - 0.1, g0, first.z0 - 0.1, first.x1 + 0.1, b.base, first.z1 + 0.1, { in: t.ground, how: "spread", from: heart });
  // earth back against the walls
  for (const [x0, x1, z0, z1] of [[pit.x0, first.x0, pit.z0, pit.z1], [first.x1, pit.x1, pit.z0, pit.z1], [first.x0, first.x1, pit.z0, first.z0], [first.x0, first.x1, first.z1, pit.z1]])
    k.box("dug", x0, bottom, z0, x1, -0.004, z1, { in: t.ground, how: "grow" });

  b.storeys.forEach((s, i) => {
    const w = t.storeys[i], y0 = levelOf(b, i), y1 = y0 + s.height, under = y1 - b.slab;
    const next = t.storeys[i + 2]?.[0] ?? t.clear[0];
    const strike: Window2 = [next, next + (w[1] - w[0]) * 0.45];
    b.axesZ.forEach((z, zi) =>
      b.axesX.forEach((x, xi) => {
        if (x + s.shift > s.x1 || x + s.shift < s.x0 || z > s.z1 || z < s.z0) return; // storey steps back
        const d = ((xi + zi * 0.5) / (b.axesX.length + 1)) * 0.16;
        column(x + s.shift, z, y0, under, part(w, d, d + 0.3), i === 0 ? part(t.ground, 0.7, 1) : part(t.storeys[i - 1], 0.88, 1));
      }),
    );
    coreWalls(y0, under, part(w, 0, 0.42));
    // props and plywood deck carry the wet slab
    for (let x = s.x0 + 0.8; x < s.x1; x += 1.7)
      for (let z = s.z0 + 0.8; z < s.z1; z += 1.7) {
        if (x > core.x0 - 0.2 && x < core.x1 + 0.2 && z > core.z0 - 0.2 && z < core.z1 + 0.2) continue;
        const d = Math.hypot(x, z) * 0.012;
        k.box("steel", x - 0.03, y0, z - 0.03, x + 0.03, under - 0.12, z + 0.03, { in: part(w, 0.28 + d, 0.5 + d), how: "grow", out: strike });
      }
    for (let z = s.z0 + 0.8; z < s.z1; z += 1.7) k.box("formwork", s.x0 - 0.1, under - 0.12, z - 0.04, s.x1 + 0.1, under - 0.03, z + 0.04, { in: part(w, 0.42, 0.6), how: "spread", from: heart, out: strike });
    k.box("formwork", s.x0 - 0.35, under - 0.03, s.z0 - 0.35, s.x1 + 0.35, under, s.z1 + 0.35, { in: part(w, 0.45, 0.68), how: "spread", from: heart, out: strike });
    k.box("concrete", s.x0, under, s.z0, s.x1, y1, s.z1, { in: part(w, 0.62, 0.98), how: "spread", from: heart });
    // edge protection until the facade closes the floor
    const post: Motion = { in: part(w, 0.9, 1.05), how: "grow", out: t.clear };
    const rail = (y: number, r: number) => {
      k.box("steel", s.x0, y, s.z1 - 0.06, s.x1, y + r, s.z1 - 0.06 + r, post);
      k.box("steel", s.x0, y, s.z0 + 0.06, s.x1, y + r, s.z0 + 0.06 + r, post);
      k.box("steel", s.x0 + 0.04, y, s.z0, s.x0 + 0.04 + r, y + r, s.z1, post);
      k.box("steel", s.x1 - 0.06, y, s.z0, s.x1 - 0.06 + r, y + r, s.z1, post);
    };
    {
      for (let x = s.x0; x <= s.x1 + 0.01; x += (s.x1 - s.x0) / 9) for (const z of [s.z0 + 0.04, s.z1 - 0.08]) k.box("steel", x - 0.02, y1, z, x + 0.02, y1 + 1.1, z + 0.04, post);
      for (let z = s.z0; z <= s.z1 + 0.01; z += (s.z1 - s.z0) / 6) for (const x of [s.x0 + 0.02, s.x1 - 0.06]) k.box("steel", x, y1, z - 0.02, x + 0.04, y1 + 1.1, z + 0.02, post);
      rail(y1 + 1.06, 0.04);
      rail(y1 + 0.55, 0.03);
    }
  });

  // roof pavilion: slim steel posts under one thin plate
  const top = levelOf(b, b.storeys.length), r = b.roof, py = top + (r?.height ?? 0), w = t.roof;
  for (const x of r?.postsX ?? []) for (const z of r!.postsZ) k.box("steel", x - 0.07, top, z - 0.07, x + 0.07, py, z + 0.07, { in: part(w, 0, 0.45), how: "grow" });
  if (r) k.box("concrete", r.x0, py, r.z0, r.x1, py + 0.26, r.z1, { in: part(w, 0.4, 1), how: "spread", from: heart });

  // height of the last finished slab over time
  const at = [t.ground[0], t.ground[1]], h = [-3, b.base];
  b.storeys.forEach((_, i) => {
    at.push(part(t.storeys[i], 0.62, 1)[0], t.storeys[i][1]);
    h.push(levelOf(b, i), levelOf(b, i + 1));
  });
  at.push(w[1]);
  h.push(py + 0.26);
  return curve(at, h);
}

/** The same building as a fine drawing. Lines leave as soon as their concrete stands. */
export function drawBuilding(l: Lines, b: BuildingSpec, draw: Window2, t: FrameTimes) {
  const n = b.storeys.length + 1;
  const slot = (i: number, a = 0, e = 1): Window2 => part(draw, (i + a) / (n + 1), Math.min(1, (i + e + 0.6) / (n + 1)));
  const gone = (w: Window2): Window2 => part(w, 0.75, 1);
  l.rect(b.storeys[0].x0, b.storeys[0].x1, b.storeys[0].z0, b.storeys[0].z1, b.base, slot(0), gone(t.ground));
  b.storeys.forEach((s, i) => {
    const y0 = levelOf(b, i), y1 = y0 + s.height, under = y1 - b.slab, w = t.storeys[i];
    for (const x of b.axesX) for (const z of b.axesZ) for (const [dx, dz] of [[-0.2, 0.2], [0.2, 0.2], [0.2, -0.2]]) l.line([x + s.shift + dx, y0, z + dz], [x + s.shift + dx, under, z + dz], slot(i, 0, 0.7), part(w, 0.25, 0.45), { alpha: 0.7 });
    l.rect(s.x0, s.x1, s.z0, s.z1, under, slot(i, 0.5), gone(w));
    l.rect(s.x0, s.x1, s.z0, s.z1, y1, slot(i, 0.6), gone(w));
    for (const [x, z] of [[s.x0, s.z1], [s.x1, s.z1], [s.x0, s.z0], [s.x1, s.z0]]) l.line([x, under, z], [x, y1, z], slot(i, 0.6), gone(w));
  });
  const r = b.roof;
  if (!r) return;
  const top = levelOf(b, b.storeys.length), y = top + r.height, w = slot(n - 1);
  for (const x of r.postsX) for (const z of r.postsZ) l.line([x, top, z], [x, y, z], w, part(t.roof, 0.2, 0.5));
  l.rect(r.x0, r.x1, r.z0, r.z1, y, w, gone(t.roof));
  l.rect(r.x0, r.x1, r.z0, r.z1, y + 0.26, w, gone(t.roof));
}
