import { floorsOf, mainBuilding as b } from "../building";
import { buildFacade, mainFacade } from "../facade";
import { furnishMain, GALLERY } from "../interior";
import { levelOf } from "../building";
import { Kit, type Motion } from "../kit";
import type { SceneModule } from "../types";

/** Glass, panels and balconies are set in place from the street up; the plot becomes a garden. */
export const facade: SceneModule = {
  id: "facade",
  camera: [
    { p: 0, az: -34, el: 8, r: 49, y: 11.4 },
    { p: 0.35, az: -40, el: 3, r: 42, y: 11, tall: 0.34 },
    { p: 0.7, az: -26, el: 1, r: 42, y: 11.2, tall: 0.34 },
    { p: 1, az: -12, el: 5, r: 46, y: 11.2, tall: 0.34 },
  ],
  light: [
    { p: 0, sunAz: 34, sunEl: 37, sun: "#fff1e2", sunI: 3.3, top: "#7098b5", horizon: "#e3e7e6", glow: "#3a342e", sky: 1.7, exposure: 1.08 },
    { p: 0.5, sunAz: 12, sunEl: 40, sun: "#fff3e6", sunI: 3.3, top: "#6d96b4", horizon: "#e3e7e6", glow: "#3a342e", sky: 1.65, exposure: 1.06 },
    { p: 1, sunAz: -16, sunEl: 38, sun: "#fff0df", sunI: 3.3, top: "#6d96b4", horizon: "#e6e7e3", glow: "#3f372e", sky: 1.65, exposure: 1.06 },
  ],
  pace: [[0, 0], [0.08, 0.1], [0.3, 0.26], [0.36, 0.36], [0.58, 0.55], [0.64, 0.66], [0.88, 0.94], [1, 1]],
  create({ materials, at, add }) {
    const kit = new Kit(floorsOf(b)), t: [number, number] = [at(0.05), at(0.72)];
    buildFacade(kit, b, mainFacade, t);
    furnishMain(kit, b, [at(0.3), at(0.5)]);
    // the frames of the gallery are the windows of the house, hung indoors
    const y = levelOf(b, GALLERY.storey) + GALLERY.eye, { width: w, height: h, z } = GALLERY, hang: Motion = { in: [at(0.3), at(0.5)], how: "grow", tint: "#3b4143" }, e = 0.045;
    for (const x of GALLERY.xs) {
      kit.box("room", x - w / 2 - e, y - h / 2 - e, z, x + w / 2 + e, y - h / 2, z + 0.1, hang);
      kit.box("room", x - w / 2 - e, y + h / 2, z, x + w / 2 + e, y + h / 2 + e, z + 0.1, hang);
      for (const q of [x - w / 2 - e, x + w / 2]) kit.box("room", q, y - h / 2, z, q + e, y + h / 2, z + 0.1, hang);
    }
    add(kit.build(materials));

    // garden, paths and steps
    const g = new Kit(), lay = (a: number): Motion => ({ in: [at(a), at(a + 0.18)], how: "spread", from: [0, 0, 7] });
    g.box("lawn", -27, 0, -15.4, -13, 0.09, 17, lay(0.6));
    g.box("lawn", 13, 0, -15.4, 27, 0.09, 17, lay(0.6));
    g.box("lawn", -13, 0, -15.4, 13, 0.09, -8.6, lay(0.62));
    g.box("tiles", -13, 0, -8.6, 13, 0.1, 17, lay(0.54));
    for (let i = 0; i < 2; i++) g.box("stone", -5 - 0.35 * (2 - i), 0.1 + i * 0.12, 6, 6.5 + 0.35 * (2 - i), 0.22 + i * 0.12, 7.9 - i * 0.4, lay(0.66));
    for (const [x0, x1] of [[-12.4, -6.6], [8, 12.4]]) {
      g.box("stone", x0, 0.1, 8.6, x1, 0.55, 8.78, lay(0.66));
      g.box("stone", x0, 0.1, 10.8, x1, 0.55, 10.98, lay(0.66));
      g.box("stone", x0, 0.1, 8.78, x0 + 0.18, 0.55, 10.8, lay(0.66));
      g.box("stone", x1 - 0.18, 0.1, 8.78, x1, 0.55, 10.8, lay(0.66));
      g.box("lawn", x0 + 0.18, 0.1, 8.78, x1 - 0.18, 0.5, 10.8, lay(0.66));
    }
    g.box("stone", -27, 0, -15.6, 27, 1.5, -15.4, lay(0.58));
    add(g.build(materials));
    return () => {};
  },
};
