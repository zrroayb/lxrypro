import { CanvasTexture, SRGBColorSpace, Sprite, SpriteMaterial, Vector3 } from "three";
import { drawBuilding, mainBuilding as b, type FrameTimes } from "../building";
import { smooth } from "../curve";
import { Kit, Lines } from "../kit";
import { surroundings } from "../surroundings";
import type { SceneModule } from "../types";
import { CLEAR, riseTimes } from "./rise";

/** An empty plot at sunrise. Setting-out strings on the ground, then the drawing stands up. */
export const intro = { value: 1 };
export const linePx = { value: new Vector3(1, 1, 1) };

function letter(text: string, color: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.strokeStyle = g.fillStyle = color;
  g.lineWidth = 4;
  g.beginPath();
  g.arc(64, 64, 58, 0, 7);
  g.stroke();
  g.font = "600 64px Archivo, Arial";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 64, 69);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export const opening: SceneModule = {
  id: "opening",
  camera: [
    { p: 0, az: -30, el: -8.2, r: 47, y: 9.4 },
    { p: 0.6, az: -30, el: -6.5, r: 47, y: 9.6 },
    { p: 1, az: -27, el: 12, r: 44, y: 6 },
  ],
  light: [
    { p: 0, sunAz: 128, sunEl: 7, sun: "#ffc79e", sunI: 3.4, top: "#5f86a8", horizon: "#f3dcc8", glow: "#e39a5e", sky: 1.5, exposure: 1.2 },
    { p: 1, sunAz: 98, sunEl: 17, sun: "#ffd9b8", sunI: 3.4, top: "#6e95b2", horizon: "#ede2d6", glow: "#a8764f", sky: 1.65, exposure: 1.12 },
  ],
  create({ scene, materials, mobile, at, add }) {
    const site = surroundings(materials, b, mobile);
    scene.add(site);

    const kit = new Kit(), l = new Lines(), dim = { value: 1 };
    // hoarding around the plot, open to the street
    const off: [number, number] = [CLEAR, CLEAR + 0.08];
    for (let x = -26.9; x < 26; x += 2.44) kit.box("cabin", x, 0.08, -15.4, x + 2.4, 2.1, -15.34, { out: off });
    for (const x of [-26.9, 26.84]) for (let z = -15.3; z < 13; z += 2.44) kit.box("cabin", x, 0.08, z, x + 0.06, 2.1, z + 2.4, { out: off });
    for (let x = -26.9; x < 27; x += 2.44) kit.box("steel", x - 0.05, 0, -15.32, x + 0.03, 2.2, -15.22, { out: off });
    // setting-out: stakes with strings stretched along the column axes
    const X = [-13.4, 13.4], Z = [-10.4, 11.4], h = 0.55, gone: [number, number] = [at(1.02), at(1.1)];
    const now: [number, number] = [-1, 0];
    b.axesX.forEach((x, i) => {
      for (const z of Z) for (const d of [-0.45, 0.45]) kit.box("formwork", x + d - 0.03, 0, z - 0.03, x + d + 0.03, h + 0.12, z + 0.03, { out: gone });
      for (const z of Z) kit.box("formwork", x - 0.6, h - 0.05, z - 0.02, x + 0.6, h + 0.05, z + 0.02, { out: gone });
      l.line([x, h + 0.06, Z[1]], [x, h + 0.06, Z[0]], now, gone, { intro: [0.05 + i * 0.09, 0.5 + i * 0.09] });
    });
    b.axesZ.forEach((z, i) => {
      for (const x of X) for (const d of [-0.45, 0.45]) kit.box("formwork", x - 0.03, 0, z + d - 0.03, x + 0.03, h + 0.12, z + d + 0.03, { out: gone });
      for (const x of X) kit.box("formwork", x - 0.02, h - 0.05, z - 0.6, x + 0.02, h + 0.05, z + 0.6, { out: gone });
      l.line([X[0], h + 0.06, z], [X[1], h + 0.06, z], now, gone, { intro: [0.2 + i * 0.09, 0.65 + i * 0.09] });
    });
    const f = b.storeys[0];
    l.rect(f.x0, f.x1, f.z0, f.z1, 0.03, now, gone, { intro: [0.45, 0.95] });

    drawBuilding(l, b, [at(0.02), at(0.62)], riseTimes(at(1)) as FrameTimes);
    add(kit.build(materials));
    scene.add(l.build(materials.drawing, { uIntro: intro, uDim: dim, uPx: linePx }));

    // axis marks, as on a plan
    const color = `#${materials.drawing.getHexString()}`;
    const marks = [...b.axesX.map((x, i) => [String(i + 1), x, Z[1] + 1.3] as const), ...b.axesZ.map((z, i) => ["ABC"[i], X[0] - 1.3, z] as const)].map(([t, x, z]) => {
      const s = new Sprite(new SpriteMaterial({ map: letter(t, color), transparent: true, depthWrite: false, fog: false }));
      s.position.set(x, 1.05, z);
      s.scale.setScalar(1.15);
      scene.add(s);
      return s;
    });
    return (time) => {
      dim.value = 1 - 0.55 * smooth(at(0.8), at(1.06), time);
      const o = smooth(0.55, 1, intro.value) * (1 - smooth(at(0.95), at(1.05), time));
      for (const s of marks) {
        s.material.opacity = o;
        s.visible = o > 0.01;
      }
    };
  },
};
