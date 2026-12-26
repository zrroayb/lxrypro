import { levelOf, type BuildingSpec } from "./building";
import type { Kit, Motion } from "./kit";

/**
 * One string per storey and side; every letter is a bay, spread evenly over that side:
 * P solid panel, W timber slats, N window in a panel, G floor-to-ceiling glass, F glass with fins,
 * B glass with a balcony, O open sliding door with a balcony, "." nothing.
 */
export type FacadeSpec = {
  front: string[];
  back: string[];
  left: string[];
  right: string[];
  roof?: { front: string; back: string; left: string; right: string };
  balcony?: number;
  /** material of the fins */
  fins?: "wood" | "metal";
};
type Side = "front" | "back" | "left" | "right";
type Plate = { x0: number; x1: number; z0: number; z1: number };
const OUT: Record<Side, [number, number]> = { front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0] };

/** Handrail with bars between two points of a floor edge. */
export function railing(k: Kit, x0: number, z0: number, x1: number, z1: number, y: number, a: Motion) {
  const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.125)), t = 0.012;
  k.box("metal", Math.min(x0, x1) - 0.025, y + 1.05, Math.min(z0, z1) - 0.025, Math.max(x0, x1) + 0.025, y + 1.1, Math.max(z0, z1) + 0.025, a);
  k.box("metal", Math.min(x0, x1) - t, y + 0.08, Math.min(z0, z1) - t, Math.max(x0, x1) + t, y + 0.11, Math.max(z0, z1) + t, a);
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * i) / n;
    k.box("metal", x - t / 1.5, y, z - t / 1.5, x + t / 1.5, y + 1.06, z + t / 1.5, a);
  }
}

/** Hangs the facade on the frame. With a time window the parts arrive storey by storey, from their own side. */
export function buildFacade(k: Kit, b: BuildingSpec, f: FacadeSpec, t?: [number, number]) {
  const reach = f.balcony ?? 1.4, rows = b.storeys.length + (b.roof ? 1 : 0);

  const side = (s: Side, p: Plate, y0: number, y1: number, pattern: string, row: number) => {
    const alongX = s === "front" || s === "back", [ox, oz] = OUT[s];
    const length = alongX ? p.x1 - p.x0 : p.z1 - p.z0, m = length / pattern.length;
    // u runs along the side, d points outwards from the slab edge
    const box = (mat: Parameters<Kit["box"]>[0], u0: number, u1: number, v0: number, v1: number, d0: number, d1: number, a: Motion) => {
      if (!alongX) [u0, u1] = [Math.max(u0, 0.24), Math.min(u1, length - 0.24)]; // corners belong to front and back
      if (s === "front") k.box(mat, p.x0 + u0, v0, p.z1 + d0, p.x0 + u1, v1, p.z1 + d1, a);
      else if (s === "back") k.box(mat, p.x0 + u0, v0, p.z0 - d1, p.x0 + u1, v1, p.z0 - d0, a);
      else if (s === "left") k.box(mat, p.x0 - d1, v0, p.z0 + u0, p.x0 - d0, v1, p.z0 + u1, a);
      else k.box(mat, p.x1 + d0, v0, p.z0 + u0, p.x1 + d1, v1, p.z0 + u1, a);
    };
    const when = (u: number, late = 0): Motion => {
      if (!t) return { unit: row };
      const w = t[1] - t[0], at = t[0] + w * ((row / rows) * 0.56 + (u / length) * 0.14 + (alongX ? 0 : 0.05) + late);
      return { in: [at, at + w * 0.2], how: "slide", from: [ox * 5, 0, oz * 5], unit: row };
    };
    const glazing = (u0: number, u1: number, v0: number, v1: number, a: Motion, pane = true) => {
      const e = 0.055;
      box("metal", u0, u1, v0, v0 + e, -0.2, -0.1, a);
      box("metal", u0, u1, v1 - e, v1, -0.2, -0.1, a);
      box("metal", u0, u0 + e, v0 + e, v1 - e, -0.2, -0.1, a);
      box("metal", u1 - e, u1, v0 + e, v1 - e, -0.2, -0.1, a);
      if (pane) box("glass", u0 + e, u1 - e, v0 + e, v1 - e, -0.16, -0.14, a);
    };
    const wall = (u0: number, u1: number, v0: number, v1: number, a: Motion) => {
      box("panel", u0, u1, v0, v1, -0.26, -0.03, a);
      box("room", Math.max(u0, 0.06), Math.min(u1, length - 0.06), v0, v1, -0.3, -0.26, { ...a, tint: "#e6e2da" });
    };

    [...pattern].forEach((c, i) => {
      const u0 = i * m, u1 = u0 + m, a = when(u0), j = 0.008;
      if (c === "P") wall(u0 + j, u1 - j, y0, y1, a);
      if (c === "W") {
        wall(u0, u1, y0, y1, a);
        const n = Math.round(m / 0.14);
        for (let q = 0; q < n; q++) box("wood", u0 + (q * m) / n + 0.02, u0 + ((q + 1) * m) / n - 0.02, y0, y1, -0.03, 0.03, a);
      }
      if (c === "N") {
        const jamb = Math.min(0.32, m * 0.18), sill = y0 + 0.75, head = y1 - 0.3;
        wall(u0 + j, u1 - j, y0, sill, a);
        wall(u0 + j, u1 - j, head, y1, a);
        wall(u0 + j, u0 + jamb, sill, head, a);
        wall(u1 - jamb, u1 - j, sill, head, a);
        glazing(u0 + jamb, u1 - jamb, sill, head, a);
        box("metal", u0 + jamb - 0.03, u1 - jamb + 0.03, sill - 0.03, sill + 0.01, -0.1, 0.03, a);
      }
      if ("GFB".includes(c)) glazing(u0, u1, y0, y1, a);
      if (c === "O") {
        box("metal", u0, u1, y0, y0 + 0.02, -0.2, -0.1, a);
        box("metal", u0, u1, y1 - 0.055, y1, -0.2, -0.1, a);
      }
      if (c === "F") for (const q of [0, 0.5]) box(f.fins ?? "wood", u0 + q * m - 0.03, u0 + q * m + 0.03, y0 - 0.2, y1 + 0.12, -0.02, 0.36, when(u0, 0.06));
    });

    // neighbouring balcony bays share one plate
    for (const run of pattern.matchAll(/[BO]+/g)) {
      const u0 = run.index * m + 0.04, u1 = (run.index + run[0].length) * m - 0.04, a = when(u0, 0.08);
      box("concrete", u0, u1, y0 - 0.24, y0 - 0.02, 0.005, reach, a);
      box("soffit", u0 + 0.06, u1 - 0.06, y0 - 0.27, y0 - 0.24, 0.02, reach - 0.06, a);
      const at = (u: number, d: number): [number, number] => (s === "front" ? [p.x0 + u, p.z1 + d] : s === "back" ? [p.x0 + u, p.z0 - d] : s === "left" ? [p.x0 - d, p.z0 + u] : [p.x1 + d, p.z0 + u]);
      const e = reach - 0.06, q = [at(u0 + 0.05, 0), at(u0 + 0.05, e), at(u1 - 0.05, e), at(u1 - 0.05, 0)];
      for (let i = 0; i < 3; i++) railing(k, ...q[i], ...q[i + 1], y0 - 0.02, a);
    }
  };

  b.storeys.forEach((s, i) => {
    const y0 = levelOf(b, i), y1 = y0 + s.height - b.slab;
    for (const n of ["front", "back", "left", "right"] as Side[]) side(n, s, y0, y1, f[n][i % f[n].length], i);
    // timber ceiling, running out under the overhang
    const a: Motion = t ? { in: [t[0] + (t[1] - t[0]) * (0.1 + (i / rows) * 0.56), t[0] + (t[1] - t[0]) * (0.3 + (i / rows) * 0.56)], how: "spread", from: [0, 0, -3], unit: i + 1 } : { unit: i + 1 };
    k.box("soffit", s.x0 + 0.31, y1 - 0.04, s.z0 + 0.31, s.x1 - 0.31, y1, s.z1 - 0.31, a);
    const up = b.storeys[i + 1];
    if (up) {
      // a storey that reaches further out than the one below brings its own piece of floor
      if (up.x0 < s.x0 - 0.3) k.box("concrete", up.x0, y1, up.z0, s.x0, y1 + b.slab, up.z1, a);
      if (up.x1 > s.x1 + 0.3) k.box("concrete", s.x1, y1, up.z0, up.x1, y1 + b.slab, up.z1, a);
      if (up.x0 < s.x0 - 0.3) k.box("soffit", up.x0 + 0.05, y1 - 0.04, up.z0 + 0.05, s.x0 - 0.03, y1, up.z1 - 0.05, a);
      if (up.x1 > s.x1 + 0.3) k.box("soffit", s.x1 + 0.03, y1 - 0.04, up.z0 + 0.05, up.x1 - 0.05, y1, up.z1 - 0.05, a);
    }
    // terraces where the storey above steps back, and the roof edge
    if (!up && !b.roof) return;
    const top = y0 + s.height, r: Motion = { ...a, how: "grow", from: undefined }, e = 0.09;
    const n = up ?? { x0: 1e3, x1: -1e3, z0: 1e3, z1: -1e3 };
    if (n.z1 < s.z1 - 0.5) railing(k, s.x0 + e, s.z1 - e, s.x1 - e, s.z1 - e, top, r);
    else {
      if (n.x1 < s.x1 - 0.5) railing(k, n.x1, s.z1 - e, s.x1 - e, s.z1 - e, top, r);
      if (n.x0 > s.x0 + 0.5) railing(k, s.x0 + e, s.z1 - e, n.x0, s.z1 - e, top, r);
    }
    if (n.z0 > s.z0 + 0.5) railing(k, s.x0 + e, s.z0 + e, s.x1 - e, s.z0 + e, top, r);
    if (n.x1 < s.x1 - 0.5) railing(k, s.x1 - e, s.z0 + e, s.x1 - e, s.z1 - e, top, r);
    if (n.x0 > s.x0 + 0.5) railing(k, s.x0 + e, s.z0 + e, s.x0 + e, s.z1 - e, top, r);
  });

  if (b.roof && f.roof) {
    const r = b.roof, i = b.storeys.length, y0 = levelOf(b, i);
    const p = { x0: r.x0 + 0.7, x1: r.x1 - 0.7, z0: r.z0 + 0.6, z1: r.z1 - 0.5 };
    for (const n of ["front", "back", "left", "right"] as Side[]) side(n, p, y0, y0 + r.height, f.roof[n], i);
    k.box("soffit", r.x0 + 0.05, y0 + r.height - 0.04, r.z0 + 0.05, r.x1 - 0.05, y0 + r.height, r.z1 - 0.05, t ? { in: [t[0] + (t[1] - t[0]) * 0.72, t[0] + (t[1] - t[0]) * 0.9], how: "spread", from: [0, 0, -3], unit: i } : { unit: i });
  }
}

export const mainFacade: FacadeSpec = {
  front: ["PGGGGGGGGGGW", "PGGGPGGGPGGG", "WGPOOPGGPOOPW", "BBPGGWPGGPBB", "PGGGGGPWBBBP"],
  back: ["PNPNPPPPNPNP", "PNNPPPPPPNNP"],
  left: ["PPNPNPGG", "PNPNPPGG", "PNPPNPGG"],
  right: ["GGGPPNPP", "GGPNPNPP"],
  roof: { front: "GGGGGGGW", back: "PPPPPP", left: "PPGGG", right: "GGGPP" },
};
