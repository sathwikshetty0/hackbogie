import type { Group } from "three";
import { peopleRig } from "./peopleRig";

export function platformCrowd(platform: Group, low: boolean) {
  const { shape, pivot, sphere, soft, tube, rig, motions, finish } = peopleRig(
    platform,
    45,
    low,
  );
  const ink = 0x182134,
    hair = 0x211823,
    rubber = 0x171923;
  const shirts = [
    0xd45234, 0x218e82, 0xf1aa31, 0x38578d, 0xd9cbb3, 0x99395b, 0x599bb8,
  ];
  let id = 0;
  function traveller(x: number, z: number, yaw: number, walking = false) {
    const i = id++;
    const skin = [0xa25b39, 0xe19761, 0x864533, 0xc38052][i % 4],
      shirt = shirts[i % shirts.length],
      pants = i % 3 ? ink : 0x4f5866;
    const root = pivot(rig, x, 0.9, z);
    root.rotation.y = yaw;
    root.scale.setScalar(0.93 + ((i * 7) % 13) * 0.01);
    const body = pivot(root, 0, 0.915, 0);
    shape(root, sphere, 0x46444b, 0, -0.001, 0, 0.82, 0.015, 0.57);
    shape(body, soft, shirt, 0, 0.265, 0, 0.268, 0.57, 0.407);
    shape(body, sphere, shirt, 0, 0.49, 0, 0.285, 0.212, 0.465);
    shape(body, tube, skin, 0, 0.595, 0, 0.134, 0.173, 0.134);
    const head = pivot(body, 0.02, 0.743, 0);
    shape(head, sphere, skin, 0, 0, 0, 0.225, 0.285, 0.218);
    shape(head, sphere, hair, -0.015, 0.076, 0, 0.248, 0.173, 0.243);
    shape(head, sphere, hair, -0.075, 0.017, 0, 0.12, 0.22, 0.224);
    shape(head, sphere, skin, 0.107, -0.014, 0, 0.041, 0.048, 0.043);
    shape(head, sphere, 0x63312c, 0.102, -0.058, 0, 0.013, 0.012, 0.063);
    if (i % 3 === 0) {
      shape(head, sphere, hair, -0.134, 0.02, 0, 0.135, 0.14, 0.136);
      shape(body, tube, 0xfad48a, 0, 0.56, 0, 0.323, 0.087, 0.404);
      shape(body, soft, 0xfad48a, 0.144, 0.339, 0.104, 0.034, 0.45, 0.094);
    } else if (i % 5 === 1) {
      shape(head, sphere, shirt, 0, 0.103, 0, 0.26, 0.138, 0.25);
      shape(head, soft, shirt, 0.114, 0.081, 0, 0.189, 0.018, 0.196);
    }
    const pack = i % 3 === 1;
    if (pack) {
      shape(body, soft, ink, -0.202, 0.3, 0, 0.205, 0.48, 0.348);
      shape(body, soft, 0x415678, -0.303, 0.228, 0, 0.071, 0.22, 0.285);
    }
    for (const k of [-1, 1]) {
      shape(head, sphere, ink, 0.102, 0.014, 0.05 * k, 0.017, 0.021, 0.016);
      shape(head, sphere, skin, -0.016, -0.012, 0.11 * k, 0.045, 0.07, 0.027);
      if (pack)
        shape(
          body,
          soft,
          ink,
          0.117,
          0.437,
          k * 0.136,
          0.067,
          0.344,
          0.048,
          0.15,
        );
      const leg = pivot(body, 0, 0, 0.097 * k);
      shape(leg, soft, pants, 0, -0.199, 0, 0.183, 0.45, 0.165);
      const knee = pivot(leg, 0, -0.402, 0);
      shape(knee, soft, pants, 0, -0.195, 0, 0.143, 0.45, 0.14);
      shape(knee, soft, rubber, 0.047, -0.45, 0, 0.255, 0.115, 0.148);
      shape(knee, soft, 0xc1bdb3, 0.047, -0.5, 0, 0.266, 0.025, 0.152);
      const arm = pivot(body, 0, 0.483, 0.23 * k);
      shape(arm, soft, shirt, 0, -0.139, 0, 0.134, 0.316, 0.135);
      const elbow = pivot(arm, 0, -0.277, 0);
      shape(elbow, tube, skin, 0, -0.128, 0, 0.096, 0.274, 0.096);
      shape(elbow, sphere, skin, 0, -0.299, 0, 0.102, 0.14, 0.098);
      motions.push((t) => {
        const wave = walking ? Math.sin(5.6 * t + i) * k : 0;
        leg.rotation.z = 0.405 * wave;
        knee.rotation.z = walking
          ? -0.06 - 0.43 * Math.max(0, Math.cos(t * 5.6 + i) * k)
          : 0;
        arm.rotation.z = -0.31 * wave - 0.116;
        elbow.rotation.z = 0.21 - 0.097 * wave;
      });
    }
    if (!walking) {
      const bag = pivot(root, -0.04, 0, 0.492);
      shape(bag, soft, shirts[(i + 3) % 7], 0, 0.319, 0, 0.292, 0.546, 0.367);
      for (const k of [-1, 1]) {
        shape(bag, sphere, rubber, 0, 0.05, k * 0.124, 0.089, 0.096, 0.079);
        shape(bag, tube, 0xb5bdc7, 0, 0.739, k * 0.092, 0.019, 0.33, 0.019);
      }
      shape(bag, soft, ink, 0, 0.908, 0, 0.04, 0.04, 0.235);
    }
    motions.push((t) => {
      body.position.y =
        0.915 +
        (walking
          ? 0.039 * Math.sin(t * 5.6 + i) ** 2
          : 0.005 * Math.sin(t * 2 + i));
      body.rotation.y =
        (walking ? 0.1 : 0.045) * Math.sin(t * (walking ? 5.6 : 1) + i);
      head.rotation.y = 0.4 * Math.sin(t * 0.85 + i);
      head.rotation.z = -0.068 + 0.059 * Math.sin(t * 1.35 + i);
    });
    return root;
  }
  // Two circuits leave the boarding door clear. Round the ends at walking speed.
  for (const [left, right, count] of [
    [-41, -13, 10],
    [-6, 42, 19],
  ]) {
    const span = right - left,
      r = 0.49,
      arc = Math.PI * r,
      half = span + arc;
    for (let n = 0; n < count; n++) {
      const person = traveller(0, 0, 0, true);
      const offset = (2 * half * (n + 0.21 * Math.sin(4 * n))) / count;
      motions.push((t) => {
        const distance = (offset + t * 1.21) % (2 * half);
        const sign = distance < half ? 1 : -1;
        const along = distance % half;
        const angle = Math.max(0, along - span) / r;
        person.position.x =
          (sign === 1 ? left : right) +
          sign * (Math.min(span, along) + r * Math.sin(angle));
        person.position.z = 4.76 - sign * r * Math.cos(angle);
        person.rotation.y = (sign === 1 ? 0 : Math.PI) - angle;
      });
    }
  }
  for (const x of [-32, -25, -19, -15, -7.6, -5, -1, 4, 9, 14, 22, 27, 33]) {
    traveller(x, 3.48, 1.79);
    if (Math.abs(x % 2) === 1) traveller(x + 1.22, 3.52, 1.15);
  }
  return finish();
}
