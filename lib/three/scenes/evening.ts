import { levelOf, mainBuilding as b } from "../building";
import { smooth } from "../curve";
import { GALLERY as g } from "../interior";
import { env } from "../materials";
import type { SceneModule } from "../types";

/** Back out into the evening; the rooms light up one after the other. */
const y = levelOf(b, g.storey) + g.eye;
export const evening: SceneModule = {
  id: "evening",
  camera: [
    { p: 0, az: 0, el: 0, r: 4.5, y, x: g.xs[2], z: g.z, side: 0.92, tall: 0.2 },
    { p: 0.14, az: 0, el: 0, r: 7.6, y, x: 4.6, z: g.z, side: 0.4 },
    { p: 0.34, az: 5, el: 1, r: 20, y, x: 3, z: -1, side: 0.4 },
    { p: 0.7, az: 20, el: 2, r: 45, y: 10.6, x: 0, z: 0, tall: 0.34 },
    { p: 1, az: 26, el: 3, r: 48, y: 10.6, x: 0, z: 0, tall: 0.34 },
  ],
  light: [
    { p: 0, sunAz: -58, sunEl: 8, sun: "#ffc596", sunI: 2.2, top: "#4f7089", horizon: "#dcc6b0", glow: "#b0784c", sky: 1.5, exposure: 1.12 },
    { p: 0.4, sunAz: -78, sunEl: 3, sun: "#ff9d62", sunI: 0.8, top: "#35525f", horizon: "#a8a69c", glow: "#7a5c36", sky: 1, exposure: 1.14 },
    { p: 1, sunAz: -96, sunEl: 2, sun: "#e58a5c", sunI: 0.15, top: "#1d333e", horizon: "#6c7f85", glow: "#443822", sky: 0.72, exposure: 1.18 },
  ],
  pace: [[0, 0], [0.62, 0.82], [1, 1]],
  create({ at }) {
    return (time) => {
      env.uNight.value = smooth(at(0.12), at(0.8), time);
    };
  },
};
