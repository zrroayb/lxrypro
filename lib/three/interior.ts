import { levelOf, type BuildingSpec } from "./building";
import type { Kit, Motion } from "./kit";

/** Rooms and simple furniture in metres; enough to read what each floor is for. */
export const TINT = { wall: "#e9e5dd", oak: "#b5a085", dark: "#2f3436", linen: "#cfc8bb", clay: "#a4583f", moss: "#6f7a5e", white: "#f2f0ea", stone: "#a9a9a3" };

export function furniture(k: Kit, a: Motion) {
  const b = (tint: string, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => k.box("room", x0, y0, z0, x1, y1, z1, { ...a, tint });
  const legs = (x0: number, x1: number, z0: number, z1: number, y: number, h: number, t = 0.04, c = TINT.dark) => {
    for (const x of [x0, x1 - t]) for (const z of [z0, z1 - t]) b(c, x, y, z, x + t, y + h, z + t);
  };
  /** facing: 1 looks to the street, -1 to the back */
  const chair = (x: number, z: number, y: number, facing: 1 | -1, c = TINT.dark) => {
    legs(x - 0.22, x + 0.22, z - 0.22, z + 0.22, y, 0.43, 0.03);
    b(c, x - 0.23, y + 0.43, z - 0.23, x + 0.23, y + 0.48, z + 0.23);
    b(c, x - 0.23, y + 0.48, z - facing * 0.22 - 0.02, x + 0.23, y + 0.88, z - facing * 0.22 + 0.02);
  };
  return {
    floor: (s: { x0: number; x1: number; z0: number; z1: number }, y: number, c = TINT.oak) => b(c, s.x0 + 0.31, y, s.z0 + 0.31, s.x1 - 0.31, y + 0.03, s.z1 - 0.31),
    wall: (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, c = TINT.wall) => b(c, x0, y0, z0, x1, y1, z1),
    box: b,
    chair,
    desk(x: number, z: number, y: number) {
      b(TINT.oak, x - 0.8, y + 0.71, z - 0.4, x + 0.8, y + 0.75, z + 0.4);
      legs(x - 0.78, x + 0.78, z - 0.38, z + 0.38, y, 0.71);
      b(TINT.dark, x - 0.32, y + 0.9, z - 0.2, x + 0.32, y + 1.26, z - 0.17);
      b(TINT.dark, x - 0.04, y + 0.75, z - 0.21, x + 0.04, y + 0.95, z - 0.17);
      chair(x, z + 0.72, y, -1, TINT.moss);
    },
    table(x: number, z: number, y: number, w: number, d: number, seats: number, c = TINT.oak, lamp = true) {
      b(c, x - w / 2, y + 0.71, z - d / 2, x + w / 2, y + 0.76, z + d / 2);
      legs(x - w / 2 + 0.08, x + w / 2 - 0.08, z - d / 2 + 0.08, z + d / 2 - 0.08, y, 0.71, 0.06);
      for (let i = 0; i < seats; i++) {
        const q = x - w / 2 + ((i + 0.5) * w) / seats;
        chair(q, z - d / 2 - 0.25, y, 1);
        chair(q, z + d / 2 + 0.25, y, -1);
      }
      if (!lamp) return;
      b(TINT.white, x - w / 3, y + 1.75, z - 0.05, x + w / 3, y + 1.83, z + 0.05);
      for (const q of [-w / 3 + 0.05, w / 3 - 0.05]) b(TINT.dark, x + q - 0.006, y + 1.83, z - 0.006, x + q + 0.006, y + 3.1, z + 0.006);
    },
    sofa(x: number, z: number, y: number, w = 2.4, c = TINT.linen) {
      b(c, x - w / 2, y + 0.12, z - 0.45, x + w / 2, y + 0.42, z + 0.45);
      b(c, x - w / 2, y + 0.42, z - 0.45, x + w / 2, y + 0.8, z - 0.23);
      for (const q of [x - w / 2, x + w / 2 - 0.18]) b(c, q, y + 0.42, z - 0.23, q + 0.18, y + 0.6, z + 0.45);
      b(TINT.clay, x - w / 2 + 0.25, y + 0.42, z - 0.22, x - w / 2 + 0.7, y + 0.78, z - 0.06);
      legs(x - w / 2 + 0.05, x + w / 2 - 0.05, z - 0.4, z + 0.4, y, 0.12);
    },
    low(x: number, z: number, y: number, w: number, d: number, c = TINT.oak) {
      b(c, x - w / 2, y + 0.3, z - d / 2, x + w / 2, y + 0.36, z + d / 2);
      legs(x - w / 2 + 0.05, x + w / 2 - 0.05, z - d / 2 + 0.05, z + d / 2 - 0.05, y, 0.3);
    },
    rug: (x: number, z: number, y: number, w: number, d: number, c = TINT.stone) => b(c, x - w / 2, y + 0.03, z - d / 2, x + w / 2, y + 0.045, z + d / 2),
    bed(x: number, z: number, y: number) {
      b(TINT.oak, x - 0.95, y + 0.1, z - 1.05, x + 0.95, y + 0.3, z + 1.05);
      b(TINT.white, x - 0.9, y + 0.3, z - 1, x + 0.9, y + 0.52, z + 1);
      b(TINT.moss, x - 0.92, y + 0.4, z - 0.25, x + 0.92, y + 0.55, z + 1.02);
      b(TINT.oak, x - 1.2, y + 0.1, z - 1.12, x + 1.2, y + 1.1, z - 1.05);
      for (const q of [-0.45, 0.45]) b(TINT.linen, x + q - 0.33, y + 0.52, z - 0.95, x + q + 0.33, y + 0.64, z - 0.5);
    },
    kitchen(x0: number, x1: number, z: number, y: number) {
      b(TINT.oak, x0, y + 0.1, z, x1, y + 0.86, z + 0.6);
      b(TINT.white, x0 - 0.02, y + 0.86, z, x1 + 0.02, y + 0.9, z + 0.62);
      b(TINT.white, x0, y + 1.45, z, x1, y + 2.2, z + 0.35);
      b(TINT.dark, (x0 + x1) / 2 - 0.3, y + 0.9, z + 0.05, (x0 + x1) / 2 + 0.3, y + 0.91, z + 0.55);
    },
    shelf(x0: number, x1: number, z: number, y: number, h = 2.3) {
      for (let v = 0; v <= 5; v++) b(TINT.oak, x0, y + (v * h) / 5, z, x1, y + (v * h) / 5 + 0.03, z + 0.32);
      const n = Math.max(1, Math.round((x1 - x0) / 0.9));
      for (let i = 0; i <= n; i++) b(TINT.oak, x0 + ((x1 - x0 - 0.03) * i) / n, y, z, x0 + ((x1 - x0 - 0.03) * i) / n + 0.03, y + h, z + 0.32);
      const set = [TINT.clay, TINT.white, TINT.moss, TINT.dark, TINT.linen];
      for (let v = 0; v < 5; v++) for (let i = 0; i < n * 3; i++) if ((i * 7 + v * 5) % 4) {
        const q = x0 + 0.06 + ((x1 - x0) * i) / (n * 3);
        b(set[(i * 3 + v) % 5], q, y + (v * h) / 5 + 0.03, z + 0.06, q + 0.12 + ((i + v) % 3) * 0.05, y + (v * h) / 5 + 0.26 + ((i * v) % 3) * 0.04, z + 0.27);
      }
    },
  };
}

/** The wall with the project pictures, on the storey the camera enters. */
export const GALLERY = { storey: 2, z: -1.5, xs: [-5.1, 0, 5.1], width: 2.8, height: 2.1, eye: 1.62 };

export function furnishMain(k: Kit, b: BuildingSpec, t: [number, number]) {
  const f = furniture(k, { in: t, how: "grow" });
  const y = b.storeys.map((_, i) => levelOf(b, i)), top = b.storeys.map((s, i) => y[i] + s.height - b.slab - 0.04);

  // 0 lobby and meeting room
  f.floor(b.storeys[0], y[0], TINT.stone);
  f.box(TINT.oak, -1.7, y[0] + 0.03, -0.9, 1.7, y[0] + 1.05, -0.3);
  f.box(TINT.white, -1.75, y[0] + 1.05, -0.95, 1.75, y[0] + 1.1, -0.25);
  f.rug(-5.4, 0.2, y[0], 4, 2.8);
  f.sofa(-5.4, -0.5, y[0], 2.8);
  f.low(-5.4, 0.9, y[0], 1.2, 0.6);
  f.shelf(-8.4, -2.4, -4.9, y[0], 3);
  f.wall(3.4, -5.6, 3.48, 1.9, y[0], y[0] + 3);
  f.table(6, -0.9, y[0], 3.4, 1.2, 4);

  // 1 open office
  f.floor(b.storeys[1], y[1], "#8f918d");
  for (const x of [-7.6, -5.5, -3.4, 3.6, 5.7, 7.8]) for (const z of [0.6, -2.4]) f.desk(x, z, y[1]);
  f.shelf(-8.4, -2.4, -5.5, y[1]);
  f.shelf(2.4, 8.4, -5.5, y[1]);

  // 2 gallery
  const g = b.storeys[2];
  f.floor(g, y[2]);
  f.wall(g.x0 + 0.31, GALLERY.z - 0.1, g.x1 - 0.31, GALLERY.z, y[2] + 0.03, top[2], TINT.white);
  for (const x of GALLERY.xs) f.box(TINT.oak, x - 0.9, y[2] + 0.03, GALLERY.z + 0.12, x + 0.9, y[2] + 0.3, GALLERY.z + 0.5);

  // 3 two homes, left and right of the stair core
  const h = b.storeys[3];
  f.floor(h, y[3]);
  f.kitchen(-9.9, -6.6, -3.2, y[3]);
  f.wall(-10.1, -3.3, -2.2, -3.2, y[3], top[3]);
  f.table(-8.2, -0.8, y[3], 2, 0.9, 3);
  f.rug(-4.4, 0, y[3], 3, 2.6, TINT.clay);
  f.sofa(-4.4, -1.2, y[3], 2.6);
  f.low(-4.4, 0.2, y[3], 1.1, 0.6);
  f.wall(2.1, -3.3, 7.2, -3.2, y[3], top[3]);
  f.bed(5, -1.9, y[3]);
  f.box(TINT.oak, 6.4, y[3], -3.15, 7.1, y[3] + 2.3, -1.2);
  f.wall(2.3, -1.6, 2.38, 1.9, y[3], top[3]);

  // 4 one large home across the whole floor, with the pavilion above it
  const v = b.storeys[4];
  f.floor(v, y[4]);
  f.kitchen(-9.8, -5.6, -4.6, y[4]);
  f.box(TINT.stone, -9.4, y[4], -2.6, -6.4, y[4] + 0.92, -1.7);
  f.table(-7.6, 0.4, y[4], 2.8, 1, 4);
  f.shelf(-1.9, 1.9, -1.55, y[4], 2.7);
  f.rug(-0.4, 0.9, y[4], 4.4, 2.2);
  f.box(TINT.dark, 2.6, y[4], -3.4, 5.6, top[4], -3);
  f.box("#1a1c1d", 3.4, y[4] + 0.5, -3.02, 4.8, y[4] + 1, -2.99);
  f.sofa(4.4, -0.2, y[4], 3.2, TINT.moss);
  f.low(4.4, 1.2, y[4], 1.4, 0.7);

  const r = y[4] + v.height;
  f.box(TINT.oak, v.x0 + 0.3, r, v.z0 + 0.3, v.x1 - 0.3, r + 0.04, v.z1 - 0.3);
  f.sofa(-4.6, -1.4, r + 0.04, 3);
  f.low(-4.6, 0.2, r + 0.04, 1.4, 0.7);
  f.table(0.6, -0.6, r + 0.04, 2.4, 1, 3);
}
