import { curve } from "../curve";
import { env } from "../materials";
import type { SceneModule } from "../types";

/** The street side is cut away and the floors come apart: a section drawing you can look into. */
const CUT = 2.3, FRONT = 9;
export const section: SceneModule = {
  id: "section",
  camera: [
    { p: 0, az: -12, el: 5, r: 46, y: 11.2, tall: 0.34 },
    { p: 0.2, az: -9, el: 7, r: 35, y: 6, tall: 0.62 },
    { p: 0.34, az: -8, el: 7, r: 31, y: 5.6, tall: 0.62 },
    { p: 0.52, az: -5, el: 5, r: 31, y: 15.4, tall: 0.62 },
    { p: 0.6, az: -4, el: 5, r: 31, y: 15.6, tall: 0.62 },
    { p: 0.76, az: -8, el: 6, r: 32, y: 21.5, tall: 0.62 },
    { p: 0.84, az: -8, el: 6, r: 32, y: 21.5, tall: 0.62 },
    { p: 1, az: -6, el: 3, r: 40, y: 11.4, tall: 0.34 },
  ],
  light: [
    { p: 0, sunAz: -16, sunEl: 38, sun: "#fff0df", sunI: 3.3, top: "#6d96b4", horizon: "#e6e7e3", glow: "#3f372e", sky: 1.65, exposure: 1.06 },
    { p: 0.5, sunAz: -30, sunEl: 31, sun: "#ffecd6", sunI: 3.3, top: "#6d95b1", horizon: "#e8e5dd", glow: "#5a4836", sky: 1.7, exposure: 1.08 },
    { p: 1, sunAz: -46, sunEl: 21, sun: "#ffdcb6", sunI: 3.3, top: "#6a90aa", horizon: "#ecdfce", glow: "#8a6544", sky: 1.65, exposure: 1.08 },
  ],
  pace: [[0, 0], [0.16, 0.22], [0.36, 0.34], [0.44, 0.52], [0.62, 0.6], [0.7, 0.76], [0.88, 0.84], [1, 1]],
  create({ at }) {
    const cut = curve([at(0.01), at(0.16), at(0.86), at(0.99)], [FRONT, CUT, CUT, FRONT]);
    const gap = curve([at(0.1), at(0.24), at(0.84), at(0.96)], [0, 1.25, 1.25, 0]);
    // offices, homes, villa: [scene share, middle storey, half span]
    const focus = [[0.05, 0.5, 0.5], [0.34, 0.5, 0.5], [0.46, 3, 0.05], [0.6, 3, 0.05], [0.72, 4.5, 0.5]];
    const mid = curve(focus.map((f) => at(f[0])), focus.map((f) => f[1])), half = curve(focus.map((f) => at(f[0])), focus.map((f) => f[2]));
    return (time) => {
      const c = cut(time);
      env.uCut.value = c > FRONT - 0.001 ? 99 : c;
      env.uFocus.value.set(mid(time), half(time));
      env.uGap.value = gap(time);
    };
  },
};
