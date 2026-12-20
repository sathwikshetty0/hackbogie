import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function peopleRig(parent: T.Group, radius: number, low: boolean) {
  const room = new T.Group();
  parent.add(room);
  const sphere = new T.SphereGeometry(0.5, low ? 8 : 12, low ? 6 : 9),
    cube = new T.BoxGeometry(),
    soft = low ? new T.BoxGeometry() : new RoundedBoxGeometry(1, 1, 1, 1, 0.17),
    tube = new T.CylinderGeometry(0.5, 0.5, 1, low ? 8 : 14);
  const bins = new Map<
    T.BufferGeometry,
    { node: T.Object3D; color: T.Color }[]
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
    bins.get(g)!.push({ node, color: new T.Color(c) });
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
        low
          ? new T.MeshLambertMaterial()
          : new T.MeshStandardMaterial({ roughness: 0.72 }),
        list.length,
      );
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      // The whole group moves with its parent. Bound all positions on the route.
      mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 2, 0), radius);
      list.forEach(({ color }, i) => mesh.setColorAt(i, color));
      room.add(mesh);
      return { list, mesh };
    });
    const bounds = new T.Sphere();
    let frozen = false;
    function update(t: number, frustum?: T.Frustum, nearby = true) {
      // Restore all seats once before freezing the rig for long shots.
      if (!nearby && frozen) return;
      frozen = !nearby;
      if (nearby) {
        motions.forEach((f) => f(t));
        rig.updateMatrixWorld();
      }
      for (const { list, mesh } of batches) {
        // Compact only visible instances. The rigs keep their seats and poses.
        let count = 0;
        for (const { node, color } of list) {
          if (frustum && nearby) {
            bounds.center
              .setFromMatrixPosition(node.matrixWorld)
              .add(parent.position);
            bounds.radius = node.matrixWorld.getMaxScaleOnAxis() * 0.87;
            if (!frustum.intersectsSphere(bounds)) continue;
          }
          if (frustum) mesh.setColorAt(count, color);
          mesh.setMatrixAt(count++, node.matrixWorld);
        }
        mesh.count = count;
        if (frustum && mesh.instanceColor)
          mesh.instanceColor.needsUpdate = true;
        mesh.instanceMatrix.needsUpdate = true;
      }
    }
    update(0);
    return update;
  }
  return { shape, pivot, sphere, cube, soft, tube, motions, rig, finish };
}
