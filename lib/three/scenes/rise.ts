import { buildFrame, floorsOf, levelOf, mainBuilding as b, type FrameTimes } from "../building";
import { clamp, curve, smooth } from "../curve";
import { Kit, type Motion } from "../kit";
import { env } from "../materials";
import { crane } from "../surroundings";
import type { SceneModule } from "../types";

/** Foundation and frame: the drawing turns into concrete, floor after floor, as the camera climbs. */
/** story time at which the facade scene clears the site */
export const CLEAR = 2.05;
/** story time at which the crane has set the last panel */
const CRANE_LEAVES = 2.62;
const F0 = 0.36, STEP = 0.105;
export const riseTimes = (o: number): FrameTimes => {
  const w = (a: number, z: number): [number, number] => [o + a, o + z];
  return {
    dig: w(0.01, 0.11),
    mesh: w(0.09, 0.17),
    raft: w(0.17, 0.22),
    walls: w(0.22, 0.3),
    ground: w(0.29, 0.36),
    storeys: b.storeys.map((_, i) => w(F0 + i * STEP, F0 + i * STEP + 0.112)),
    roof: w(0.89, 0.97),
    clear: [CLEAR, CLEAR + 0.05],
  };
};

export const rise: SceneModule = {
  id: "rise",
  camera: [
    { p: 0, az: -27, el: 12, r: 44, y: 6 },
    { p: 0.1, az: -25, el: 30, r: 38, y: 0.5 },
    { p: 0.22, az: -34, el: 32, r: 36, y: 0.2 },
    { p: 0.36, az: -50, el: 21, r: 40, y: 3.5 },
    { p: 0.6, az: -66, el: 13, r: 44, y: 8.5 },
    { p: 0.82, az: -50, el: 11, r: 47, y: 11 },
    { p: 1, az: -34, el: 8, r: 49, y: 11.4 },
  ],
  light: [
    { p: 0, sunAz: 98, sunEl: 17, sun: "#ffd9b8", sunI: 3.4, top: "#6e95b2", horizon: "#ede2d6", glow: "#a8764f", sky: 1.65, exposure: 1.12 },
    { p: 0.4, sunAz: 66, sunEl: 28, sun: "#ffe9d2", sunI: 3.2, top: "#7098b5", horizon: "#e5e5e0", glow: "#54463a", sky: 1.75, exposure: 1.1 },
    { p: 1, sunAz: 34, sunEl: 37, sun: "#fff1e2", sunI: 3.3, top: "#7098b5", horizon: "#e3e7e6", glow: "#3a342e", sky: 1.7, exposure: 1.08 },
  ],
  pace: [[0, 0], [0.13, 0.13], [0.3, 0.215], [0.4, 0.33], [0.55, 0.52], [0.7, 0.62], [0.93, 0.98], [1, 1]],
  create({ scene, materials, at, add }) {
    const t = riseTimes(at(0)), kit = new Kit(floorsOf(b)), site = new Kit(), away: Motion = { out: [CLEAR + 0.04, CLEAR + 0.12] };
    const built = buildFrame(kit, b, t);
    // on the plot: site cabin, plywood stack, bundles of steel
    site.box("cabin", -20, 0.15, -9.5, -13.6, 2.75, -7, away);
    site.box("dark", -19.4, 1, -7.01, -17.9, 2.05, -6.97, away);
    site.box("dark", -16.4, 1, -7.01, -14.9, 2.05, -6.97, away);
    for (let i = 0; i < 9; i++) site.box("formwork", 12.6, 0.1 + i * 0.09, 3.2, 15.1, 0.17 + i * 0.09, 4.5 + (i % 3) * 0.03, away);
    for (let i = 0; i < 24; i++) site.box("rebar", 11.9, 0.1 + ((i / 8) | 0) * 0.07, 6 + (i % 8) * 0.07, 17.6, 0.15 + ((i / 8) | 0) * 0.07, 6.05 + (i % 8) * 0.07, away);
    add(kit.build(materials));
    add(site.build(materials));

    const c = crane(materials);
    c.group.position.set(13.4, 0, -10.6);
    scene.add(c.group);
    // the jib reaches over each floor in turn, then swings back for the next load
    const p: number[] = [0, 0.12], yaw = [2.5, 2.85], reach = [22, 17], hook = [24, 9];
    b.storeys.forEach((_, i) => {
      const s = F0 + i * STEP, y = levelOf(b, i + 1);
      p.push(s + 0.012, s + 0.062);
      yaw.push(3.75, 2.75 + (i % 2) * 0.12);
      reach.push(9, 15 + (i % 2) * 3);
      hook.push(Math.min(27, y + 3.5), Math.min(28, y + 0.9 + 2));
    });
    p.push(1);
    yaw.push(3.4);
    reach.push(20);
    hook.push(27);
    const [cy, cr, ch] = [yaw, reach, hook].map((v) => curve(p, v));

    return (time, local) => {
      c.raise(smooth(0.02, 0.13, time - at(0)) * (1 - smooth(CRANE_LEAVES, CRANE_LEAVES + 0.1, time)));
      env.uBuilt.value = built(time);
      env.uPit.value = clamp((time - t.dig[0]) / (t.dig[1] - t.dig[0]));
      c.set(cy(local), cr(local), ch(local));
    };
  },
};
