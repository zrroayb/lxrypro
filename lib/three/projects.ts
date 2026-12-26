import { buildFrame, type BuildingSpec, type FrameTimes } from "./building";
import { buildFacade, type FacadeSpec } from "./facade";
import { furniture, TINT } from "./interior";
import { Kit } from "./kit";
import { env } from "./materials";
import { surroundings } from "./surroundings";
import type { CameraKey, LightKey, SceneModule } from "./types";
import { levelOf } from "./building";
import type { SceneColors } from "@/site.config";

/** The demo projects: same kit of parts, other plans, facades, materials and light. Rendered to pictures by scripts/projects.cjs. */
type View = { camera: Omit<CameraKey, "p">; light: Omit<LightKey, "p">; night?: number };
export type ProjectModel = { colors: Partial<SceneColors>; blocks: { b: BuildingSpec; f: FacadeSpec }[]; views: View[]; garden: (g: Kit) => void };

const done: [number, number] = [-3, -2];
const pit = (b: { x0: number; x1: number; z0: number; z1: number }) => ({ x0: b.x0 - 1.2, x1: b.x1 + 1.2, z0: b.z0 - 1.2, z1: b.z1 + 1.2, depth: 2.6 });
const plate = (height: number, x0: number, x1: number, z0: number, z1: number) => ({ height, x0, x1, z0, z1, shift: 0 });
const day: Omit<LightKey, "p"> = { sunAz: -38, sunEl: 34, sun: "#ffeeda", sunI: 3.4, top: "#6d96b4", horizon: "#e8e6df", glow: "#4a3d30", sky: 1.65, exposure: 1.06 };

const dusk: Omit<LightKey, "p"> = { ...day, sunAz: -96, sunEl: 3, sun: "#ff9d62", sunI: 0.6, top: "#2b4552", horizon: "#949a98", glow: "#6b5230", sky: 1.05, exposure: 1.16 };

const court = plate(3.3, -13, 2, -6, 4), wing = plate(3.3, 5, 14, -13, 9);
const house = plate(3.3, -4, 9, -5, 3.4);
const tower = plate(3.7, -10, 8, -7, 6);

export const models: Record<string, ProjectModel> = {
  "avlu-konutlari": {
    colors: { skin: "brick", panel: "#95715f", metal: "#43484a", wood: "#b39c80" },
    blocks: [
      {
        b: { axesX: [-11.8, -7.6, -3.4, 0.8], axesZ: [2.8, -1, -4.8], base: 0.3, slab: 0.3, core: { x0: -7.5, x1: -3.5, z0: -4.8, z1: -1.8 }, storeys: [court, court, court, court, court], pit: pit(court) },
        f: { front: ["NNGPNNPGNN", "NBBPNNPBBN", "BBPNNNNPBB", "NBBPNNPBBN", "BBPNNNNPBB"], back: ["PNPNPNPNPN"], left: ["PNPNNP", "PNNPNP"], right: ["NPNNPN", "PNNPNN"] },
      },
      {
        b: { axesX: [6.2, 9.5, 12.8], axesZ: [7.6, 2, -3.6, -9.2], base: 0.3, slab: 0.3, core: { x0: 7.5, x1: 11.5, z0: -9, z1: -6 }, storeys: [wing, wing, wing], pit: pit(wing) },
        f: { front: ["NGGNPN", "NBBPNN", "NNPBBN"], back: ["PNPNPN"], left: ["PNPNPNNGGNPNPN", "NPBBNPNNPBBPNN", "PNNPBBNPNPNNPN"], right: ["PNPNPNPNPNPNPN"] },
      },
    ],
    views: [
      { camera: { az: -26, el: 7, r: 47, y: 7.6, x: 1.5, side: 0 }, light: day },
      { camera: { az: 3, el: -4, r: 30, y: 6.2, x: 1, z: 0, side: 0 }, light: { ...day, sunAz: 30, sunEl: 40 } },
      { camera: { az: -46, el: -8, r: 17, y: 9.6, x: -11, z: 3, side: 0 }, light: day },
    ],
    garden(g) {
      g.box("lawn", -27, 0, -17, 27, 0.09, 17);
      g.box("tiles", 2, 0, -14, 5, 0.12, 17);
      g.box("tiles", -14, 0, 6.5, 5, 0.12, 17);
      for (const x of [-12, -6.4]) {
        g.box("stone", x, 0.1, 8.2, x + 4, 0.55, 10.2);
        g.box("lawn", x + 0.15, 0.1, 8.35, x + 3.85, 0.6, 10.05);
      }
    },
  },
  "yamac-evi": {
    colors: { skin: "travertine", panel: "#d6cab4", wood: "#a38c72", metal: "#45423e" },
    blocks: [
      {
        b: { axesX: [-3.4, 0.4, 4.6, 8.4], axesZ: [2.8, -4.4], base: 0.45, slab: 0.34, core: { x0: 1, x1: 5, z0: -4.6, z1: -1.8 }, storeys: [house, { ...plate(3.3, -11, 5.5, -5, 3.4), shift: -3.4 }], pit: pit(house) },
        f: { front: ["GGGGGGPPP", "WWGGGGGGGWW"], back: ["PNPPNPPNP", "WNWWNWWNWWW"], left: ["GGPPP", "GGGWW"], right: ["PNPPP", "WNWWN"] },
      },
    ],
    views: [
      { camera: { az: -33, el: 5, r: 34, y: 3.5, x: -1.2, side: 0 }, light: { ...day, sunAz: -62, sunEl: 17, sun: "#ffd2a0", horizon: "#efdcc4", glow: "#b0794a", sky: 1.55 } },
      { camera: { az: -28, el: 0, r: 17.5, y: 2.5, x: -5.6, z: 1, side: 0 }, light: { ...day, sunAz: -20, sunEl: 26, sun: "#ffdcb4" } },
      { camera: { az: 14, el: 1, r: 27, y: 3.4, x: 0, z: 0, side: 0 }, light: { ...day, sunAz: -30, sunEl: 30 } },
    ],
    garden(g) {
      g.box("lawn", -27, 0, -17, 27, 0.09, 17);
      g.box("tiles", -13, 0, -5.5, 10.5, 0.3, 5.6);
      // pool: dark basin, coping, water
      g.box("stone", -12.4, 0, 6.2, -1.4, 0.32, 10.4);
      g.box("dark", -12, 0.02, 6.6, -1.8, 0.325, 10);
      g.box("glass", -12, 0.33, 6.6, -1.8, 0.335, 10);
      g.box("stone", -14.6, 0, -8, -14.3, 1.9, 6);
      g.box("stone", 1, 0.1, 6.4, 8.4, 0.2, 7.2);
      g.box("stone", 1, 0.1, 7.6, 8.4, 0.15, 8.4);
    },
  },
  "cadde-ofis": {
    colors: { skin: "plaster", panel: "#8c8f8d", metal: "#43494c", wood: "#a8835b" },
    blocks: [
      {
        b: {
          axesX: [-8.6, -3.4, 1.8, 6.8], axesZ: [4.8, -0.4, -5.8], base: 0.3, slab: 0.34, core: { x0: -3, x1: 1, z0: -5.4, z1: -2.4 }, pit: pit(tower),
          storeys: [plate(4.8, -10, 8, -7, 6), tower, tower, tower, tower, tower, plate(3.7, -10, 3.5, -7, 6), plate(3.7, -10, 3.5, -7, 3)],
        },
        f: { front: ["GGGGGGGGGGGG", "FFFFFFFFFFFF", "FFFFFFFFFFFF", "FFFFFFFFFFFF", "FFFFFFFFFFFF", "FFFFFFFFFFFF", "FFFFFFFFF", "GGGGGGGGG"], back: ["PNPNPNPNPN"], left: ["GGGGPPPP", "FFFFFFFF"], right: ["GGGGPPPP", "PNPNPNGG"], fins: "metal" },
      },
    ],
    views: [
      { camera: { az: 32, el: -3, r: 60, y: 14, x: -1, side: 0 }, light: dusk, night: 0.85 },
      { camera: { az: -24, el: 0, r: 25, y: 3.4, x: -1, z: 4, side: 0 }, light: dusk, night: 0.95 },
      { camera: { az: 34, el: -12, r: 34, y: 20, x: 1, z: 2, side: 0 }, light: { ...day, sunAz: 62, sunEl: 32 } },
    ],
    garden(g) {
      g.box("tiles", -27, 0, -17, 27, 0.12, 17);
      for (const x of [-9, 4]) {
        g.box("stone", x, 0.1, 9, x + 5, 0.6, 10.6);
        g.box("lawn", x + 0.15, 0.1, 9.15, x + 4.85, 0.66, 10.45);
      }
    },
  },
};

export const projectScene = (m: ProjectModel, v: View): SceneModule => ({
  id: "project",
  camera: [{ p: 0, ...v.camera }],
  light: [{ p: 0, ...v.light }],
  create({ scene, materials, mobile, add }) {
    const main = m.blocks[0].b, s = main.storeys;
    scene.add(surroundings(materials, main, mobile));
    const time: FrameTimes = { dig: done, mesh: done, raft: done, walls: done, ground: done, storeys: [], roof: done, clear: done };
    for (const { b, f } of m.blocks) {
      const k = new Kit();
      buildFrame(k, b, { ...time, storeys: b.storeys.map(() => done) });
      buildFacade(k, b, f);
      const f2 = furniture(k, {});
      b.storeys.forEach((p, i) => {
        const y = levelOf(b, i), h = y + p.height - b.slab;
        f2.floor(p, y);
        // a few rooms, so the windows have something behind them
        for (let x = p.x0 + 4.5, n = 0; x < p.x1 - 2; x += 4.5, n++) if ((n + i) % 2) f2.wall(x, p.z0 + 0.4, x + 0.1, p.z1 - 1.6, y, h);
        f2.wall(p.x0 + 0.4, (p.z0 + p.z1) / 2 - 1.2, p.x1 - 0.4, (p.z0 + p.z1) / 2 - 1.1, y, h, i % 2 ? TINT.wall : TINT.linen);
        for (let x = p.x0 + 2.4, n = i; x < p.x1 - 1.4; x += 4.5, n++) (n % 2 ? f2.sofa : f2.table)(x, p.z1 - 2.6, y, 2.2, n % 2 ? (TINT.moss as never) : (0.9 as never), 2);
      });
      add(k.build(materials));
    }
    const g = new Kit();
    m.garden(g);
    add(g.build(materials));
    env.uBuilt.value = 100;
    env.uPlanA.value.set(s[0].x0, s[0].x1, s[0].z0, s[0].z1);
    const top = s[Math.min(1, s.length - 1)];
    env.uPlanB.value.set(top.x0, top.x1, top.z0, top.z1);
    env.uSplit.value = levelOf(main, 1) - 0.5;
    env.uNight.value = v.night ?? 0;
    return () => {};
  },
});
