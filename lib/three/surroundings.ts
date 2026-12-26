import { BoxGeometry, BufferGeometry, Color, CylinderGeometry, Group, InstancedMesh, Mesh, Object3D, PlaneGeometry, Quaternion, Shape, ShapeGeometry, Path, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { random } from "./curve";
import type { Materials } from "./materials";
import type { BuildingSpec } from "./building";

const UP = new Vector3(0, 1, 0);

export function strut(a: Vector3, b: Vector3, r: number, sides = 4) {
  const d = b.clone().sub(a);
  const g = new CylinderGeometry(r, r, d.length(), sides, 1);
  g.applyQuaternion(new Quaternion().setFromUnitVectors(UP, d.normalize()));
  return g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
}

const metreUv = (g: BufferGeometry) => {
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(n.getY(i)) > 0.5) u.setXY(i, p.getX(i), p.getZ(i));
    else if (Math.abs(n.getX(i)) > 0.5) u.setXY(i, p.getZ(i), p.getY(i));
    else u.setXY(i, p.getX(i), p.getY(i));
  }
  return g;
};
const slab = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
  metreUv(new BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));

/** Trees at [x, z, height, ground]: branches merged into one mesh, leaves instanced. */
export function trees(m: Materials, places: [number, number, number, number?][], mobile: boolean, total: number, seed = 5, spread = 1) {
  const R = random(seed), g = new Group(), wood: BufferGeometry[] = [], tips: { p: Vector3; h: number }[] = [];
  for (const [x, z, height, y = 0] of places) {
    const grow = (at: Vector3, dir: Vector3, len: number, r: number, n: number) => {
      const end = at.clone().addScaledVector(dir, len);
      wood.push(strut(at, end, r, 5));
      if (n < 3) tips.push({ p: end, h: height });
      if (!n) return;
      for (let i = 0; i < (n > 3 ? 3 : 2 + (R.next() > 0.5 ? 1 : 0)); i++)
        grow(end, dir.clone().add(new Vector3(R.range(-0.95, 0.95) * spread, R.range(-0.2, 0.4), R.range(-0.95, 0.95) * spread)).normalize(), len * R.range(0.6, 0.86), r * 0.64, n - 1);
    };
    grow(new Vector3(x, y - 0.1, z), new Vector3(R.range(-0.25, 0.25), 1, R.range(-0.25, 0.25)).normalize(), height * 0.24, height * 0.03, mobile ? 4 : 5);
  }
  const trunk = new Mesh(mergeGeometries(wood), m.bark);
  trunk.castShadow = trunk.receiveShadow = true;
  g.add(trunk, scatter(m.leaf, total, mobile ? [0.18, 0.07] : [0.095, 0.03], (i) => {
    const t = tips[i % tips.length], k = t.h * 0.085;
    return [t.p.x + (R.next() + R.next() + R.next() - 1.5) * k * 1.5, t.p.y + (R.next() + R.next() - 1) * k, t.p.z + (R.next() + R.next() + R.next() - 1.5) * k * 1.5];
  }, R));
  return g;
}
/** many small leaves or petals */
export function scatter(mat: Materials["leaf"], total: number, size: [number, number], at: (i: number) => [number, number, number], R = random(9)) {
  const o = new Object3D(), tint = new Color(), mesh = new InstancedMesh(new PlaneGeometry(...size), mat, total);
  for (let i = 0; i < total; i++) {
    o.position.set(...at(i));
    o.rotation.set(R.range(-1.2, 1.2), R.range(0, 6.3), R.range(-0.8, 0.8));
    o.scale.setScalar(R.range(0.8, 1.6));
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
    mesh.setColorAt(i, tint.setScalar(R.range(0.62, 1.28)));
  }
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}

/** The plot, the street, trees, grass and the city behind. */
export function surroundings(m: Materials, b: BuildingSpec, mobile: boolean) {
  const g = new Group(), R = random(23);
  const add = (geo: BufferGeometry, mat: Mesh["material"], cast = false) => {
    const mesh = new Mesh(geo, mat);
    mesh.receiveShadow = true;
    mesh.castShadow = cast;
    g.add(mesh);
  };

  // open ground with a hole where the pit will be
  const s = new Shape([[-27, 15.5], [27, 15.5], [27, -17], [-27, -17]].map(([x, y]) => new Vector3(x, y) as never));
  const h = new Path();
  const p = b.pit;
  h.moveTo(p.x0, -p.z1).lineTo(p.x0, -p.z0).lineTo(p.x1, -p.z0).lineTo(p.x1, -p.z1).closePath();
  s.holes.push(h);
  add(metreUv(new ShapeGeometry(s).rotateX(-Math.PI / 2)), m.earth);
  for (const [x0, x1, z0, z1] of [[-420, -27, -420, 17], [27, 420, -420, 17], [-27, 27, -420, -15.5]]) add(slab(x0, x1, -0.3, 0, z0, z1), m.field);
  add(slab(-420, 420, -0.3, 0.12, 17, 17.3), m.kerb, true);
  add(slab(-420, 420, -0.3, 0.1, 17.3, 20.3), m.paving);
  add(slab(-420, 420, -0.3, 0.12, 20.3, 20.6), m.kerb, true);
  add(slab(-420, 420, -0.3, -0.03, 20.6, 30), m.asphalt);
  add(slab(-420, 420, -0.3, 0.1, 30, 420), m.paving);

  // trees: branches merged into one mesh, leaves instanced
  const places: [number, number, number][] = [[-25, -18.5, 9.6], [-14.5, -21, 11], [-3, -23, 10.2], [6.5, -20, 9], [21, -19, 10.4], [31, -5, 9.4], [32, 8, 7.8], [-34, -9, 10]];
  const wood: BufferGeometry[] = [], tips: { p: Vector3; h: number }[] = [];
  for (const [x, z, height] of places) {
    const grow = (at: Vector3, dir: Vector3, len: number, r: number, n: number) => {
      const end = at.clone().addScaledVector(dir, len);
      wood.push(strut(at, end, r, 5));
      if (n < 3) tips.push({ p: end, h: height });
      if (!n) return;
      for (let i = 0; i < (n > 3 ? 3 : 2 + (R.next() > 0.5 ? 1 : 0)); i++)
        grow(end, dir.clone().add(new Vector3(R.range(-0.75, 0.75), R.range(-0.08, 0.45), R.range(-0.75, 0.75))).normalize(), len * R.range(0.62, 0.84), r * 0.62, n - 1);
    };
    grow(new Vector3(x, -0.1, z), new Vector3(R.range(-0.08, 0.08), 1, R.range(-0.08, 0.08)).normalize(), height * 0.3, height * 0.014, mobile ? 4 : 5);
  }
  add(mergeGeometries(wood), m.bark, true);
  const o = new Object3D(), tint = new Color();
  const total = mobile ? 14000 : 46000;
  const leaves = new InstancedMesh(new PlaneGeometry(mobile ? 0.22 : 0.125, mobile ? 0.12 : 0.07), m.leaf, total);
  for (let i = 0; i < total; i++) {
    const t = tips[i % tips.length], k = t.h * 0.065;
    o.position.set(t.p.x + (R.next() + R.next() + R.next() - 1.5) * k * 1.5, t.p.y + (R.next() + R.next() - 1) * k, t.p.z + (R.next() + R.next() + R.next() - 1.5) * k * 1.5);
    o.rotation.set(R.range(-1.2, 1.2), R.range(0, 6.3), R.range(-0.8, 0.8));
    o.scale.setScalar(R.range(0.8, 1.6));
    o.updateMatrix();
    leaves.setMatrixAt(i, o.matrix);
    leaves.setColorAt(i, tint.setScalar(R.range(0.62, 1.28)));
  }
  leaves.castShadow = leaves.receiveShadow = true;
  leaves.frustumCulled = false;
  g.add(leaves);

  // rough grass in clumps along the edges of the plot
  const blade = new PlaneGeometry(0.03, 1, 1, 2).translate(0, 0.5, 0), bp = blade.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const y = bp.getY(i);
    bp.setX(i, bp.getX(i) * (1 - y * 0.85));
    bp.setZ(i, y * y * 0.4);
  }
  blade.computeVertexNormals();
  const blades = mobile ? 5000 : 20000, clumps = Array.from({ length: 260 }, () => {
    for (;;) {
      const x = R.range(-40, 40), z = R.range(-34, 16.6);
      const edge = Math.max(Math.abs(x) - 13, Math.abs(z + 0.5) - 9.5);
      if (edge > 0 && R.next() < 0.12 + edge * 0.09) return [x, z, R.range(0.25, 1.2)];
    }
  });
  const grass = new InstancedMesh(blade, m.grass, blades);
  for (let i = 0; i < blades; i++) {
    const [x, z, r] = clumps[i % clumps.length], a = R.range(0, 6.3), d = Math.sqrt(R.next()) * r;
    o.position.set(x + Math.cos(a) * d, -0.02, Math.min(16.9, z + Math.sin(a) * d));
    o.rotation.set(0, R.range(0, 6.3), R.range(-0.35, 0.35));
    o.scale.set(1, R.range(0.12, 0.5) * (1.25 - (d / r) * 0.7), 1);
    o.updateMatrix();
    grass.setMatrixAt(i, o.matrix);
    grass.setColorAt(i, tint.setRGB(R.range(0.75, 1.35), R.range(0.75, 1.2), R.range(0.6, 0.95)));
  }
  grass.receiveShadow = true;
  grass.castShadow = !mobile;
  grass.frustumCulled = false;
  g.add(grass);

  // the city: plain blocks on rising ground, leaving the street side open
  const blocks: BufferGeometry[] = [];
  for (let i = 0; i < 1500 && blocks.length < 560; i++) {
    const a = R.range(0, Math.PI * 2), d = 88 + 250 * R.next() ** 1.25, x = Math.sin(a) * d, z = Math.cos(a) * d;
    if (z > -34 && !(Math.abs(x) > 44 && z < 12) && !(z > 60)) continue;
    const rise = Math.max(0, d - 120) * 0.075 * (1 + 0.6 * Math.sin(a * 5)), height = R.range(6, d < 130 ? 12 : 17), w = R.range(9, 18);
    const box = new BoxGeometry(w, height + 24, R.range(9, 15)).rotateY(Math.round(a * 4) * 0.12);
    blocks.push(box.translate(x, rise + height / 2 - 12, z));
  }
  add(mergeGeometries(blocks), m.city);
  return g;
}

/** Tower crane. The jib only turns with the scroll, to bring material to the floor being built. */
export function crane(m: Materials) {
  const group = new Group(), H = 31, w = 0.8, v = (x: number, y: number, z: number) => new Vector3(x, y, z);
  const mast: BufferGeometry[] = [], jib: BufferGeometry[] = [];
  const corners = [[-w, -w], [w, -w], [w, w], [-w, w]];
  for (const [x, z] of corners) mast.push(strut(v(x, 0, z), v(x, H, z), 0.075));
  for (let y = 0, k = 0; y < H - 1; y += 1.6, k++)
    corners.forEach(([x, z], i) => {
      const [x2, z2] = corners[(i + 1) % 4];
      mast.push(strut(v(x, y, z), v(x2, y, z2), 0.035), k % 2 ? strut(v(x, y, z), v(x2, y + 1.6, z2), 0.035) : strut(v(x2, y, z2), v(x, y + 1.6, z), 0.035));
    });
  mast.push(new BoxGeometry(4.4, 0.8, 4.4).translate(0, 0.3, 0));
  const truss = (x0: number, x1: number, top: number) => {
    jib.push(strut(v(x0, 0, -0.6), v(x1, 0, -0.6), 0.06), strut(v(x0, 0, 0.6), v(x1, 0, 0.6), 0.06), strut(v(x0, top, 0), v(x1, top, 0), 0.06));
    const n = Math.round(Math.abs(x1 - x0) / 1.5), d = (x1 - x0) / n;
    for (let i = 0; i < n; i++)
      for (const z of [-0.6, 0.6]) jib.push(strut(v(x0 + i * d, 0, z), v(x0 + (i + 0.5) * d, top, 0), 0.03), strut(v(x0 + (i + 0.5) * d, top, 0), v(x0 + (i + 1) * d, 0, z), 0.03));
  };
  truss(0.8, 30, 1.1);
  truss(-0.8, -10, 0.8);
  jib.push(strut(v(0, 0, 0), v(0, 5.4, 0), 0.14), strut(v(0, 5.4, 0), v(20, 1.1, 0), 0.03), strut(v(0, 5.4, 0), v(-9, 0.8, 0), 0.03));
  jib.push(new BoxGeometry(2.4, 1.6, 1.3).translate(-8.6, -0.7, 0), new BoxGeometry(1.3, 1.7, 1.2).translate(1.2, -1, 1.2));
  const strip = (g: BufferGeometry[]) => mergeGeometries(g.map((x) => x.toNonIndexed()));
  const tower = new Mesh(strip(mast), m.crane), arm = new Mesh(strip(jib), m.crane);
  arm.position.y = H;
  const cable = new Mesh(new BoxGeometry(0.05, 1, 0.05).translate(0, -0.5, 0), m.crane);
  const load = new Mesh(mergeGeometries([new BoxGeometry(0.4, 0.5, 0.4).translate(0, 0.9, 0), new BoxGeometry(3.2, 0.35, 1.4)]), m.crane);
  arm.add(cable, load);
  for (const x of [tower, arm, cable, load]) x.castShadow = x.receiveShadow = true;
  group.add(tower, arm);
  return {
    group,
    /** 0..1: the mast telescopes up before work starts */
    raise(p: number) {
      group.visible = p > 0.001;
      tower.scale.y = Math.max(0.001, p);
      arm.position.y = H * p;
    },
    /** yaw in radians, reach along the jib, hook height above ground */
    set(yaw: number, reach: number, hook: number) {
      arm.rotation.y = yaw;
      cable.position.set(reach, 0, 0);
      cable.scale.y = H - hook - 1;
      load.position.set(reach, hook - H, 0);
      load.rotation.y = -yaw;
    },
  };
}
