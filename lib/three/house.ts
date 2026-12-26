import { Group, Mesh, PlaneGeometry } from "three";
import type { SceneColors } from "@/site.config";
import { random } from "./curve";
import { furniture, TINT } from "./interior";
import { Kit, type Motion } from "./kit";
import type { KitMaterial, Materials } from "./materials";
import { scatter, trees } from "./surroundings";
import { pool } from "./water";

/**
 * The Bodrum house: two storeys, 6.50 m to the top of the parapet, white plaster, field stone,
 * flat roofs, a pergola and a pool towards the sea (which lies at -z).
 */
export const H = { base: 0.15, storey: 3.05, slab: 0.28, top: 6.5, wall: 0.36 };
export const GROUND = { x0: -8, x1: 8, z0: -5, z1: 4.5 };
export const UPPER = { x0: -0.6, x1: 8, z0: -5, z1: 3.6 };
export const TOWER = { x0: -2.5, x1: -0.6, z0: 1.4, z1: 5.1 };
export const POOL = { x0: -16.6, x1: -10.8, z0: -12.4, z1: 3.2, y: 0.02 };

type Opening = { u0: number; u1: number; y0: number; y1: number; kind?: "slide" | "door" | "shutters" };
type Side = "front" | "back" | "left" | "right";
type Plan = { x0: number; x1: number; z0: number; z1: number };

/** One thick wall with openings; u runs along x or z in house coordinates. */
function wall(k: Kit, mat: KitMaterial, p: Plan, side: Side, y0: number, y1: number, holes: Opening[], a: Motion = {}) {
  const alongX = side === "front" || side === "back", t = H.wall;
  // side walls cover the ends of front and back and stand 3 mm proud, which hides the corner joint
  const from = alongX ? p.x0 : p.z0 + 0.002, to = alongX ? p.x1 : p.z1 - 0.002, proud = alongX ? 0 : 0.003;
  const box = (m: KitMaterial, u0: number, u1: number, v0: number, v1: number, d0: number, d1: number, b = a) => {
    if (u1 - u0 < 1e-3 || v1 - v0 < 1e-3) return;
    // pieces of one wall overlap a little and hide their touching faces, so no joint shows in the plaster
    if (m === mat && !b.hide) {
      const ax = alongX ? "x" : "z", lo = u0 > from, hi = u1 < to;
      b = { ...b, hide: `${lo ? ax + "-" : ""} ${hi ? ax + "+" : ""} .` };
      u0 -= lo ? 0.004 : 0;
      u1 += hi ? 0.004 : 0;
    }
    // d: depth from the outer face inwards
    if (side === "front") k.box(m, u0, v0, p.z1 - d1, u1, v1, p.z1 - d0, b);
    else if (side === "back") k.box(m, u0, v0, p.z0 + d0, u1, v1, p.z0 + d1, b);
    else if (side === "left") k.box(m, p.x0 + d0 - proud, v0, u0, p.x0 + d1, v1, u1, b);
    else k.box(m, p.x1 - d1, v0, u0, p.x1 - d0 + proud, v1, u1, b);
  };
  let u = from;
  for (const h of [...holes].sort((q, r) => q.u0 - r.u0)) {
    box(mat, u, h.u0, y0, y1, 0, t);
    box(mat, h.u0, h.u1, y0, h.y0, 0, t);
    box(mat, h.u0, h.u1, h.y1, y1, 0, t);
    for (const q of [h.u0, h.u1 - 0.012]) box(mat, q, q + 0.012, h.y0, h.y1, 0.003, t, { ...a, hide: "y- y+" });
    u = h.u1;
    const e = 0.055, d = 0.2;
    if (h.kind === "door") {
      const n = Math.round((h.u1 - h.u0) / 0.14);
      for (let i = 0; i < n; i++) box("wood", h.u0 + ((h.u1 - h.u0) * i) / n + 0.004, h.u0 + ((h.u1 - h.u0) * (i + 1)) / n - 0.004, h.y0, h.y1, d, d + 0.07);
      continue;
    }
    const parts = h.kind === "slide" ? Math.round((h.u1 - h.u0) / 1.6) : 1;
    for (let i = 0; i < parts; i++) {
      const a0 = h.u0 + ((h.u1 - h.u0) * i) / parts, a1 = h.u0 + ((h.u1 - h.u0) * (i + 1)) / parts;
      box("metal", a0, a1, h.y0, h.y0 + e, d, d + 0.07);
      box("metal", a0, a1, h.y1 - e, h.y1, d, d + 0.07);
      box("metal", a0, a0 + e, h.y0 + e, h.y1 - e, d, d + 0.07);
      box("metal", a1 - e, a1, h.y0 + e, h.y1 - e, d, d + 0.07);
      box("glass", a0 + e, a1 - e, h.y0 + e, h.y1 - e, d + 0.03, d + 0.04);
    }
    if (h.kind === "shutters") {
      const w = (h.u1 - h.u0) / 2;
      for (const s of [h.u0 - w - 0.02, h.u1 + 0.02]) {
        box("wood", s, s + w, h.y0, h.y1, -0.03, -0.005);
        for (let v = h.y0 + 0.08; v < h.y1 - 0.08; v += 0.075) box("wood", s + 0.05, s + w - 0.05, v, v + 0.05, -0.05, -0.03);
      }
    }
  }
  box(mat, u, to, y0, y1, 0, t);
}

export function buildHouse(k: Kit) {
  const g = GROUND, u = UPPER, t = H.wall, f0 = H.base, c0 = f0 + H.storey - H.slab, f1 = f0 + H.storey, c1 = f1 + H.storey - H.slab, roof = f1 + H.storey, doors = 2.35;
  // floors and roofs
  k.box("stone", g.x0, -0.6, g.z0, g.x1, f0 - 0.02, g.z1);
  k.box("panel", g.x0 + t, c0, g.z0 + t, g.x1 - t, f1, g.z1 - t);
  k.box("tiles", g.x0 + t, f1, g.z0 + t, u.x0, f1 + 0.03, g.z1 - t);
  k.box("tiles", u.x0, f1, u.z1, g.x1 - t, f1 + 0.03, g.z1 - t);
  k.box("panel", u.x0 + t, c1, u.z0 + t, u.x1 - t, roof, u.z1 - t);
  // ground storey; its walls end in a low parapet around the roof terrace
  const lip = f1 + 0.85;
  wall(k, "panel", { ...g, x1: TOWER.x0 }, "front", -0.1, lip, [{ u0: -7.1, u1: -3.1, y0: f0, y1: f0 + doors + 0.1, kind: "slide" }]);
  wall(k, "panel", { ...g, x0: TOWER.x1 }, "front", -0.1, f1 + 0.22, [
    { u0: 0.4, u1: 1.7, y0: f0, y1: f0 + 2.4, kind: "door" },
    { u0: 3.2, u1: 4.1, y0: f0 + 0.55, y1: f0 + 2.3, kind: "shutters" },
    { u0: 6, u1: 6.9, y0: f0 + 0.55, y1: f0 + 2.3, kind: "shutters" },
  ]);
  wall(k, "panel", g, "left", -0.1, lip, [{ u0: -3.6, u1: 2.8, y0: f0, y1: f0 + doors + 0.1, kind: "slide" }]);
  wall(k, "panel", g, "right", -0.1, f1, [{ u0: -3, u1: -2, y0: f0 + 0.9, y1: f0 + 2.3 }, { u0: 1, u1: 2, y0: f0 + 0.9, y1: f0 + 2.3 }]);
  wall(k, "panel", { ...g, x1: u.x0 }, "back", -0.1, lip, [{ u0: -7, u1: -2.2, y0: f0, y1: f0 + doors, kind: "slide" }]);
  wall(k, "panel", { ...g, x0: u.x0 }, "back", -0.1, f1, [{ u0: 1, u1: 7, y0: f0, y1: f0 + doors, kind: "slide" }]);
  // upper storey
  wall(k, "panel", u, "front", f1, H.top, [
    { u0: 1.1, u1: 2.1, y0: f1 + 0.05, y1: f1 + doors - 0.05, kind: "shutters" },
    { u0: 4.9, u1: 5.9, y0: f1 + 0.05, y1: f1 + doors - 0.05, kind: "shutters" },
  ]);
  wall(k, "panel", u, "left", f1, H.top, [{ u0: -3.9, u1: 0.9, y0: f1 + 0.05, y1: f1 + doors, kind: "slide" }]);
  wall(k, "panel", u, "right", f1, H.top, [{ u0: -2.6, u1: -1.7, y0: f1 + 0.8, y1: f1 + 2.2 }]);
  wall(k, "panel", u, "back", f1, H.top, [{ u0: 1, u1: 7, y0: f1 + 0.05, y1: f1 + doors, kind: "slide" }]);
  // stone mass with the stairs, between the two white cubes
  const s = TOWER;
  const st = H.top - 0.25;
  k.box("masonry", s.x0 + 0.002, -0.3, s.z1 - 0.45, s.x1 - 0.002, st, s.z1);
  k.box("masonry", s.x0, -0.3, s.z0, s.x0 + 0.45, st, s.z1 - 0.002);
  k.box("masonry", s.x1 - 0.45, -0.3, s.z0, s.x1, st, s.z1 - 0.002);
  k.box("masonry", s.x0 + 0.45, f1, s.z0 + 0.002, s.x1 - 0.45, st, s.z0 + 0.4);
  k.box("panel", s.x0 + 0.4, H.top - 0.55, s.z0 + 0.35, s.x1 - 0.4, H.top - 0.4, s.z1 - 0.4);

  // pergola in chestnut poles over the dining terrace
  const px0 = -9.6, px1 = -2.7, pz0 = g.z1, pz1 = 8.3, py = 2.72;
  for (const x of [px0 + 0.1, (px0 + px1) / 2, px1 - 0.1]) k.box("wood", x - 0.08, 0.1, pz1 - 0.2, x + 0.08, py, pz1 - 0.04);
  k.box("wood", px0 - 0.25, py, pz1 - 0.22, px1 + 0.25, py + 0.18, pz1 - 0.02);
  k.box("wood", g.x0, py, pz0 + 0.01, px1 + 0.2, py + 0.18, pz0 + 0.1);
  for (let x = px0; x <= px1 + 0.01; x += 0.345) k.box("wood", x - 0.035, py + 0.18, pz0 + 0.02, x + 0.035, py + 0.3, pz1 + 0.3);

  // rooms, enough to look into
  const f = furniture(k, {}), z = { x0: g.x0 + 0.06, x1: g.x1 - 0.06, z0: g.z0 + 0.06, z1: g.z1 - 0.06 };
  f.floor(z, f0 - 0.02, "#d8cfc0");
  f.floor({ ...z, x0: u.x0 + 0.06, z1: u.z1 - 0.06 }, f1, TINT.oak);
  f.sofa(-5, -2.4, f0, 3.2, TINT.linen);
  f.low(-5, -0.9, f0, 1.4, 0.8);
  f.rug(-5, -1.2, f0, 4.6, 3, "#c9b79c");
  f.shelf(-2.3, -0.8, 0.9, f0, 2.3);
  f.kitchen(1, 4.6, 0.2, f0);
  f.wall(-0.5, -4.6, -0.4, -1.2, f0, c0);
  f.wall(2.6, 1.4, 7.6, 1.5, f0, c0);
  f.bed(5.4, -1.4, f1);
  f.wall(3, -4.6, 3.1, 3.2, f1, c1);
  // under the pergola and by the pool
  f.table(-6.2, 6.4, 0.1, 2.8, 1, 4, TINT.oak, false);
  for (const zz of [-6.4, -4.2, 0.4]) {
    f.box(TINT.oak, -10, 0.12, zz, -8.6 + 0.5, 0.34, zz + 0.72);
    f.box(TINT.white, -9.96, 0.34, zz + 0.03, -8.6 + 0.46, 0.45, zz + 0.69);
    f.box(TINT.white, -8.75, 0.45, zz + 0.05, -8.2, 0.62, zz + 0.67);
  }
}

/** paving, dry walls, planting beds and the pool shell */
export function buildTerrace(k: Kit) {
  const p = POOL;
  // terrace of pale stone around the house and the pool, held by dry walls
  const X0 = -19.5, X1 = 15, Z0 = -12.4, Z1 = 10;
  k.box("tiles", X0, -0.4, p.z1, X1, 0.1, Z1);
  k.box("tiles", p.x1, -0.4, Z0, X1, 0.1, p.z1 + 0.004, { hide: "z+" });
  k.box("tiles", X0, -0.4, Z0, p.x0, 0.1, p.z1 + 0.004, { hide: "z+" });
  k.box("masonry", X0 - 0.5, -7, Z0 - 0.5, X0, 0.12, Z1 + 0.5);
  k.box("masonry", X1, -7, Z0 - 0.5, X1 + 0.5, 0.55, Z1 + 0.5);
  k.box("masonry", X0, -7, Z0 - 0.5, p.x0, 0.12, Z0);
  k.box("masonry", p.x1, -7, Z0 - 0.5, X1, 0.12, Z0);
  k.box("masonry", p.x0, -7, Z0 - 0.3, p.x1, -0.01, Z0);
  k.box("stone", p.x0, -1.6, Z0 + 0.001, p.x1, -1.5, p.z1);
  // coping
  k.box("stone", p.x0 - 0.35, 0.1, p.z0, p.x0, 0.14, p.z1 + 0.35);
  k.box("stone", p.x1, 0.1, p.z0, p.x1 + 0.35, 0.14, p.z1 + 0.35);
  k.box("stone", p.x0, 0.1, p.z1, p.x1, 0.14, p.z1 + 0.35);
  // planted beds in the foreground
  for (const [x0, x1, z0, z1, h] of [[-19.4, -11, 8.2, 9.9, 0.38], [2.4, 14.8, 7.6, 9.8, 0.5]]) {
    k.box("masonry", x0, 0, z1 - 0.35, x1, h, z1);
    k.box("masonry", x0, 0, z0, x1, h, z0 + 0.35);
    k.box("masonry", x0, 0, z0 + 0.35, x0 + 0.35, h, z1 - 0.35);
    k.box("masonry", x1 - 0.35, 0, z0 + 0.35, x1, h, z1 - 0.35);
    k.box("dug", x0 + 0.35, 0, z0 + 0.35, x1 - 0.35, h - 0.08, z1 - 0.35);
  }
}

export function garden(m: Materials, colors: SceneColors, mobile: boolean) {
  const g = new Group(), k = new Kit(), p = POOL, R = random(77);
  buildTerrace(k);
  g.add(k.build(m));
  const water = new Mesh(new PlaneGeometry(p.x1 - p.x0, p.z1 - p.z0).rotateX(-Math.PI / 2).translate((p.x0 + p.x1) / 2, p.y, (p.z0 + p.z1) / 2), pool(colors.pool, [p.x0, p.x1, p.z0, p.z1]));
  water.receiveShadow = true;
  g.add(water);

  g.add(trees(m, [[-18.6, -15.4, 5.6, -1.4], [12.2, 8.7, 4.8, 0.4], [18.5, -2, 6.2], [21, -10, 6.4, -1], [27, 4, 5.6], [33, -7, 6], [40, 3, 5.4], [31, 14, 5]], mobile, mobile ? 16000 : 90000, 12));
  // bougainvillea over the pergola and the stone
  const cloud = (list: number[][]) => () => {
    const [x, y, z, a, b, c] = list[Math.floor(R.next() * list.length)], q = () => (R.next() + R.next() + R.next()) / 1.5 - 1;
    return [x + q() * a, y + q() * b, z + q() * c] as [number, number, number];
  };
  const vine = [[-2.9, 3.05, 6.9, 0.9, 0.35, 1.6], [-3.6, 3.15, 5.6, 1.3, 0.3, 1], [-2.6, 1.6, 8, 0.32, 1.5, 0.32], [-2.3, 3.9, 5.2, 0.7, 0.8, 0.25], [-1.8, 4.6, 5.2, 0.5, 0.6, 0.2], [-4.6, 3.1, 7.6, 1.2, 0.22, 0.7], [8.05, 2, 4.4, 0.35, 1.7, 0.6]];
  g.add(scatter(m.bloom, mobile ? 3500 : 11000, mobile ? [0.13, 0.1] : [0.075, 0.06], cloud(vine)), scatter(m.leaf, mobile ? 1500 : 5000, [0.09, 0.05], cloud(vine)));
  // lavender and grey shrubs
  const beds = Array.from({ length: 46 }, (_, i) => (i % 2 ? [R.range(-18.8, -11.6), 0.56, R.range(8.75, 9.4)] : [R.range(3, 14.3), 0.72, R.range(8.1, 9.3)]).concat([0.42, 0.34, 0.42]));
  g.add(scatter(m.leaf, mobile ? 7000 : 40000, mobile ? [0.05, 0.12] : [0.022, 0.1], cloud(beds)));
  return g;
}
