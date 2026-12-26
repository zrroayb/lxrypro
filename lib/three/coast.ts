import { BufferGeometry, BoxGeometry, Color, Float32BufferAttribute, Group, IcosahedronGeometry, InstancedMesh, Mesh, Object3D, PlaneGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { SceneColors } from "@/site.config";
import { random } from "./curve";
import type { Materials } from "./materials";
import { scatter } from "./surroundings";
import { farLand, sea } from "./water";

export const SEA = -34;
const smooth = (a: number, b: number, x: number) => ((x = Math.min(1, Math.max(0, (x - a) / (b - a)))), x * x * (3 - 2 * x));
const wave = (x: number, z: number) => Math.sin(x * 0.031 + 1.3) * Math.cos(z * 0.027) + 0.5 * Math.sin(x * 0.083 + z * 0.061) + 0.25 * Math.sin(x * 0.19 - z * 0.17);

/** The slope below the garden: level around the house, then down to the water at the back. */
export const slope = (x: number, z: number) => {
  const d = Math.max(0, -13.5 - z), side = Math.max(0, Math.abs(x) - 26);
  return -0.35 - 40 * smooth(0, 150, d) - smooth(0, 12, d) * 3 + (smooth(6, 40, d) + smooth(0, 30, side) * 0.8) * wave(x, z) * 1.6 + (z > -13.5 ? side * 0.05 : 0);
};

function relief(w: number, d: number, nx: number, nz: number, height: (x: number, z: number) => number, x = 0, z = 0) {
  const g = new PlaneGeometry(w, d, nx, nz).rotateX(-Math.PI / 2).translate(x, 0, z), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    p.setY(i, height(p.getX(i), p.getZ(i)));
    uv.setXY(i, p.getX(i), p.getZ(i));
  }
  g.computeVertexNormals();
  return g;
}
const painted = (g: BufferGeometry, color: string) => {
  const c = new Color(color), n = g.attributes.position.count;
  g.setAttribute("color", new Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => [c.r, c.g, c.b][i % 3]), 3));
  return g;
};

/** Hillside, scrub, the bay, islands and a white village across the water. */
export function coast(m: Materials, colors: SceneColors, mobile: boolean) {
  const g = new Group(), R = random(31);
  const land = new Mesh(relief(520, 330, mobile ? 90 : 150, mobile ? 60 : 100, slope, 0, -115), m.field);
  land.receiveShadow = true;
  const water = new Mesh(new PlaneGeometry(1760, 1000).rotateX(-Math.PI / 2).translate(0, SEA, -560), sea(colors.sea));
  g.add(land, water);

  // maquis on the slope: loose leaves close to the house, plain bushes further down
  const near: number[][] = [];
  for (let i = 0; i < 300; i++) {
    const x = R.range(-46, 52), z = R.next() < 0.7 ? R.range(-32, -14.5) : R.range(-14, 9);
    if (z > -14.5 && x > -22.5 && x < 18) continue;
    const s = R.range(0.45, 1.3);
    near.push([x, slope(x, z) + s * 0.35, z, s * 1.1, s * 0.7]);
  }
  g.add(scatter(m.leaf, mobile ? 16000 : 60000, mobile ? [0.26, 0.12] : [0.17, 0.07], (i) => {
    const [x, y, z, a, b] = near[i % near.length], u = R.range(0, 6.3), v = R.range(-0.4, 1), r = R.range(0.75, 1), c = Math.sqrt(1 - v * v);
    return [x + Math.cos(u) * c * a * r, y + v * b * r, z + Math.sin(u) * c * a * r];
  }));
  const n = mobile ? 500 : 1400, bush = new InstancedMesh(new IcosahedronGeometry(1, 1), m.leaf, n), o = new Object3D(), tint = new Color();
  for (let i = 0; i < n; i++) {
    let x = 0, z = 0;
    do {
      x = R.range(-150, 150);
      z = -15 - 125 * R.next() ** 1.2;
    } while (slope(x, z) < SEA + 1.5 || (z > -34 && x > -48 && x < 42));
    const s = R.range(0.5, 1.7);
    o.position.set(x, slope(x, z) + s * 0.2, z);
    o.rotation.set(R.range(0, 3), R.range(0, 6), 0);
    o.scale.set(s * R.range(0.8, 1.5), s * R.range(0.55, 0.9), s);
    o.updateMatrix();
    bush.setMatrixAt(i, o.matrix);
    bush.setColorAt(i, tint.setRGB(R.range(0.42, 0.6), R.range(0.46, 0.6), R.range(0.36, 0.5)));
  }
  bush.receiveShadow = true;
  bush.frustumCulled = false;
  g.add(bush);

  // dry tufts in front of the house
  const tufts = Array.from({ length: 420 }, () => [R.range(-50, 40), R.range(11, 40), R.range(0.12, 0.42)]);
  g.add(scatter(m.grass, mobile ? 9000 : 42000, mobile ? [0.03, 0.3] : [0.014, 0.24], (i) => {
    const [x, z, r] = tufts[i % tufts.length], px = x + (R.next() + R.next() - 1) * r * 1.6, pz = z + (R.next() + R.next() - 1) * r * 1.6;
    return [px, slope(px, pz) + 0.05 + R.next() * r * 0.35, pz];
  }));

  // [middle x, middle z, half length, half depth, height, houses]
  const far: BufferGeometry[] = [];
  for (const [cx, cz, a, b, h, houses] of [[330, -560, 300, 110, 92, 430], [-60, -740, 170, 50, 46, 0], [-330, -640, 190, 60, 62, 150], [130, -800, 120, 40, 34, 0], [-560, -520, 170, 80, 84, 200]]) {
    const top = (x: number, z: number) => {
      const u = (x - cx) / a, v = (z - cz) / b, q = Math.max(0, 1 - u * u) * Math.max(0, 1 - v * v);
      return SEA - 3 + h * q * (0.72 + 0.22 * wave(x * 0.75 + cz, z * 0.8) + 0.08 * Math.sin(x * 0.11));
    };
    far.push(painted(relief(a * 2, b * 2, mobile ? 40 : 80, 24, top, cx, cz), "#56583c").toNonIndexed());
    for (let i = 0, k = 0; k < houses && i < houses * 14; i++) {
      const x = cx + a * R.range(-0.95, 0.95), z = cz + b * R.range(0.05, 0.97), y = top(x, z);
      if (y < SEA + 2.5 || y > SEA + h * 0.3 * (0.7 + 0.25 * Math.sin(x * 0.05)) || Math.sin(x * 0.034 + cz) + Math.sin(x * 0.09) * 0.5 + R.next() * 1.6 < 0.75) continue;
      k++;
      const w = R.range(5.5, 9), d = R.range(5.5, 8), shade = ["#f1ede4", "#e9e4d9", "#ddd6c8"][k % 3];
      far.push(painted(new BoxGeometry(w, 9, d).translate(x, y - 0.6, z), shade).toNonIndexed());
      if (R.next() > 0.5) far.push(painted(new BoxGeometry(w * 0.55, 3, d * 0.8).translate(x + w * 0.2, y + 5.2, z - 0.6), shade).toNonIndexed());
    }
  }
  g.add(new Mesh(mergeGeometries(far), farLand()));
  return g;
}
