import { DataTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, TextureLoader } from "three";
import { levelOf, mainBuilding as b } from "../building";
import { smooth } from "../curve";
import { GALLERY as g } from "../interior";
import { env } from "../materials";
import type { SceneModule } from "../types";

/** In through an open window. The next frame, on the wall behind it, holds a project. */
const y = levelOf(b, g.storey) + g.eye, [x1, x2, x3] = g.xs, near = { az: 0, el: 0, r: 4.5, y, z: g.z, side: 0.92, tall: 0.2 };
export const enter: SceneModule = {
  id: "enter",
  camera: [
    { p: 0, az: -6, el: 3, r: 40, y: 11.4, tall: 0.34 },
    { p: 0.14, az: -2, el: 1, r: 18, y: y + 0.1, x: -4.6, z: g.z, side: 0.25 },
    { p: 0.24, az: 0, el: 0, r: 7.6, y, x: -4.6, z: g.z, side: 0.3 },
    { p: 0.34, ...near, x: x1 },
    { p: 0.46, ...near, x: x1 },
    { p: 0.6, ...near, x: x2 },
    { p: 0.7, ...near, x: x2 },
    { p: 0.84, ...near, x: x3 },
    { p: 1, ...near, x: x3 },
  ],
  light: [
    { p: 0, sunAz: -46, sunEl: 21, sun: "#ffdcb6", sunI: 3.3, top: "#6a90aa", horizon: "#ecdfce", glow: "#8a6544", sky: 1.65, exposure: 1.08 },
    { p: 0.4, sunAz: -34, sunEl: 17, sun: "#ffd3a4", sunI: 3, top: "#6488a2", horizon: "#ecd8c2", glow: "#a57348", sky: 1.7, exposure: 1.1 },
    { p: 1, sunAz: -58, sunEl: 8, sun: "#ffc596", sunI: 2.2, top: "#4f7089", horizon: "#dcc6b0", glow: "#b0784c", sky: 1.5, exposure: 1.12 },
  ],
  pace: [[0, 0], [0.26, 0.34], [0.44, 0.45], [0.52, 0.6], [0.68, 0.69], [0.76, 0.84], [1, 1]],
  create({ scene, pictures, at, refresh, waiting, panes: spots }) {
    const shape = new PlaneGeometry(g.width, g.height), loader = new TextureLoader();
    // stands in for the picture, so that its arrival needs no new shader
    const blank = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    blank.colorSpace = SRGBColorSpace;
    blank.needsUpdate = true;
    const panes = g.xs.map((x, i) => {
      const mesh = new Mesh(shape, new MeshBasicMaterial({ map: blank, color: "#b9bfbe", toneMapped: false, fog: false }));
      mesh.position.set(x, y, g.z + 0.05);
      mesh.visible = false;
      scene.add(mesh);
      spots.push([x - g.width / 2, x + g.width / 2, y - g.height / 2, y + g.height / 2, g.z + 0.05]);
      return { mesh, src: pictures[i] as string | undefined };
    });
    let asked = false;
    return (time) => {
      // fetched only by visitors who get this far
      if (!asked && time > at(-1.7)) {
        asked = true;
        for (const { mesh, src } of panes)
          if (src)
            waiting.push(loader.loadAsync(src).then((map) => {
              map.colorSpace = SRGBColorSpace;
              map.anisotropy = 8;
              const m = mesh.material as MeshBasicMaterial;
              m.map = map;
              m.color.set("#ffffff");
              refresh();
            }).catch(() => {})); // without a picture the pane stays plain glass
      }
      for (const { mesh } of panes) {
        mesh.visible = time > at(-1.52);
        mesh.position.y = y + env.uGap.value * g.storey;
      }
      // eyes get used to the room
      env.uRoom.value = 0.3 + 0.85 * smooth(at(0.1), at(0.32), time) * (1 - smooth(at(1.1), at(1.35), time));
    };
  },
};
