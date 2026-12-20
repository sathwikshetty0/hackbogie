import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function peopleRig(parent: T.Group, radius: number) {
  const room = new T.Group();
  parent.add(room);
  const sphere = new T.SphereGeometry(0.5, 12, 9),
    cube = new T.BoxGeometry(),
    soft = new RoundedBoxGeometry(1, 1, 1, 1, 0.17),
    tube = new T.CylinderGeometry(0.5, 0.5, 1, 14);
  const bins = new Map<
    T.BufferGeometry,
    { node: T.Object3D; color: number }[]
  >();
  const motions: ((t: number) => void)[] = [];
  function shape(
    parent: T.Object3D,
    g: T.BufferGeometry,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rz = 0,
  ) {
    const node = new T.Object3D();
    parent.add(node);
    node.position.set(x, y, z);
    node.scale.set(w, h, d);
    node.rotation.z = rz;
    if (!bins.has(g)) bins.set(g, []);
    bins.get(g)!.push({ node, color: c });
    return node;
  }
  const rig = new T.Group();
  function pivot(parent: T.Object3D, x: number, y: number, z: number) {
    const n = new T.Group();
    parent.add(n);
    n.position.set(x, y, z);
    return n;
  }
  function finish() {
    const batches = Array.from(bins, ([g, list]) => {
      const mesh = new T.InstancedMesh(
        g,
        new T.MeshStandardMaterial({ roughness: 0.72 }),
        list.length,
      );
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      // The whole group moves with its parent. Bound all positions on the route.
      mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 2, 0), radius);
      list.forEach(({ color }, i) => mesh.setColorAt(i, new T.Color(color)));
      room.add(mesh);
      return { list, mesh };
    });
    function update(t: number) {
      motions.forEach((f) => f(t));
      rig.updateMatrixWorld();
      for (const { list, mesh } of batches) {
        list.forEach(({ node }, i) => mesh.setMatrixAt(i, node.matrixWorld));
        mesh.instanceMatrix.needsUpdate = true;
      }
    }
    update(0);
    return update;
  }
  return { shape, pivot, sphere, cube, soft, tube, motions, rig, finish };
}
