import * as T from "three";
import { peopleRig } from "./peopleRig";

// Coordinates are local to each bay. Builders face the centre from opposite berths.
export function workshop(train: T.Group, pitch: number, low: boolean) {
  const { shape, pivot, sphere, cube, soft, tube, motions, rig, finish } =
    peopleRig(train, 10, low);
  const ink = 0x141c30,
    hair = 0x221822,
    white = 0xe2eaf2,
    yellow = 0xffb32e;
  const Y = new T.Vector3(0, 1, 0);
  function bone(parent: T.Object3D, c: number, r: number) {
    const n = shape(parent, sphere, c, 0, 0, 0, r, 1, r);
    const delta = new T.Vector3();
    return (a: T.Vector3, b: T.Vector3) => {
      delta.subVectors(b, a);
      n.position.lerpVectors(a, b, 0.5);
      n.scale.y = delta.length() + r * 0.68;
      n.quaternion.setFromUnitVectors(Y, delta.normalize());
    };
  }
  function builder(bay: T.Group, side: number, z: number, i: number) {
    const body = pivot(bay, side * 0.58, 1.81, z);
    if (side === 1) body.rotation.y = Math.PI;
    const skin = [
      0x995033, 0xd98b58, 0xb56642, 0x85432c, 0xbb7850, 0xa95937, 0xd18155,
    ][i % 7];
    const shirt = [
      0xe86b29, 0x008a88, 0x7651bf, 0x2564b8, 0xc44a54, 0x567a43, 0x3d5579,
      0xe39c26, 0x1d797c,
    ][i % 9];
    const dark = i % 2 ? 0x182539 : 0x283957;
    shape(body, soft, shirt, 0.05, 0.33, 0, 0.255, 0.52, 0.363, -0.16);
    shape(body, sphere, shirt, 0.083, 0.512, 0, 0.26, 0.175, 0.432);
    shape(body, tube, skin, 0.11, 0.612, 0, 0.106, 0.18, 0.106);
    shape(body, sphere, shirt, -0.043, 0.511, 0, 0.18, 0.178, 0.316);
    // Badge and woven neck strap
    for (const sign of [-1, 1]) {
      const strap = shape(
        body,
        cube,
        yellow,
        0.208,
        0.466,
        sign * 0.055,
        0.012,
        0.227,
        0.017,
        -0.165,
      );
      strap.rotation.x = sign * 0.49;
    }
    shape(body, soft, white, 0.199, 0.326, 0, 0.015, 0.105, 0.075, -0.16);
    shape(body, cube, ink, 0.21, 0.344, 0, 0.008, 0.032, 0.065, -0.16);
    const head = pivot(body, 0.137, 0.745, 0);
    shape(head, sphere, skin, 0, 0, 0, 0.214, 0.265, 0.207);
    shape(head, sphere, skin, 0.035, -0.045, 0, 0.158, 0.17, 0.172);
    shape(head, sphere, skin, 0.108, -0.019, 0, 0.042, 0.044, 0.032);
    shape(head, sphere, hair, -0.022, 0.069, 0, 0.242, 0.182, 0.232);
    shape(head, sphere, hair, -0.077, 0.015, 0, 0.099, 0.177, 0.218);
    shape(head, sphere, hair, 0.061, 0.098, 0.018, 0.132, 0.082, 0.206, -0.21);
    shape(head, sphere, 0x642b2b, 0.107, -0.068, 0, 0.01, 0.011, 0.062);
    if (i % 2 === 0) {
      shape(head, sphere, hair, -0.132, 0.107, 0, 0.142, 0.143, 0.147);
      shape(head, sphere, hair, -0.13, -0.047, 0, 0.117, 0.295, 0.119, 0.18);
    }
    for (const k of [-1, 1]) {
      shape(head, sphere, skin, -0.014, -0.012, k * 0.102, 0.045, 0.066, 0.028);
      shape(head, sphere, ink, 0.097, 0.006, k * 0.043, 0.013, 0.022, 0.016);
      shape(head, sphere, hair, 0.093, 0.029, k * 0.044, 0.014, 0.01, 0.041);
      if (i % 2) {
        shape(head, soft, ink, 0.108, 0.007, k * 0.046, 0.012, 0.058, 0.081);
        shape(
          head,
          soft,
          0x487796,
          0.115,
          0.007,
          k * 0.046,
          0.006,
          0.042,
          0.068,
        );
        shape(head, cube, ink, 0.049, 0.014, k * 0.092, 0.127, 0.012, 0.011);
        shape(head, cube, ink, 0.11, 0.009, 0, 0.009, 0.01, 0.022);
      }
      if (i % 4 === 0) {
        shape(head, sphere, ink, -0.013, 0, k * 0.117, 0.109, 0.129, 0.062);
        shape(head, sphere, yellow, -0.013, 0, k * 0.145, 0.07, 0.08, 0.016);
        shape(head, soft, ink, -0.015, 0.075, k * 0.107, 0.043, 0.166, 0.025);
        shape(head, soft, ink, -0.015, 0.151, 0, 0.046, 0.027, 0.214);
      }
      // Seated legs, shoes and articulated sleeves.
      shape(body, soft, dark, 0.144, 0.074, k * 0.091, 0.43, 0.154, 0.16);
      shape(
        body,
        soft,
        dark,
        0.333,
        -0.134,
        k * 0.099,
        0.129,
        0.503,
        0.125,
        -0.085,
      );
      shape(body, soft, ink, 0.374, -0.408, k * 0.099, 0.238, 0.115, 0.118);
      shape(body, soft, white, 0.374, -0.461, k * 0.099, 0.245, 0.029, 0.121);
      const upper = bone(body, shirt, 0.118),
        lower = bone(body, skin, 0.079);
      const hand = pivot(body, 0, 0, 0);
      shape(hand, sphere, skin, 0.023, 0, 0, 0.104, 0.046, 0.075);
      for (let f = 0; f < 4; f++)
        shape(
          hand,
          sphere,
          skin,
          0.08,
          -0.012,
          (f - 1.5) * 0.017,
          0.073,
          0.021,
          0.015,
          -0.28,
        );
      const shoulder = new T.Vector3(0.089, 0.511, k * 0.19),
        elbow = new T.Vector3(),
        wrist = new T.Vector3();
      motions.push((t) => {
        const pause = Math.pow(Math.max(0, Math.sin(t * 0.84 + i)), 5);
        const tap = Math.sin(t * 14 + k * 2 + i);
        const gesture = i % 4 === 1 && k === 1 ? pause : 0;
        elbow.set(
          0.146,
          0.274 + gesture * 0.091,
          k * (0.205 + 0.008 * Math.cos(t * 3 + i)),
        );
        wrist.set(
          0.304 + 0.017 * Math.sin(t * 3 + i + k) + 0.09 * gesture,
          0.346 + 0.011 * tap * (1 - pause) + 0.184 * gesture,
          k * (0.078 + 0.015 * Math.sin(t * 2 + i + k)),
        );
        upper(shoulder, elbow);
        lower(elbow, wrist);
        hand.position.copy(wrist);
        hand.rotation.z = gesture * 0.41;
      });
    }
    motions.push((t) => {
      const look = Math.pow(Math.max(0, Math.sin(t * 0.84 + i)), 4);
      head.rotation.set(
        0.03 * Math.sin(t + i),
        0.32 * look * side,
        -0.36 + 0.38 * look + 0.035 * Math.cos(t * 3 + i),
      );
    });
    const desk = pivot(body, 0.35, 0.288, 0);
    desk.rotation.y = -side * 0.49;
    shape(desk, soft, 0x54627a, 0, 0, 0, 0.247, 0.02, 0.356);
    shape(desk, cube, ink, 0.021, 0.013, 0, 0.141, 0.006, 0.324);
    shape(desk, soft, 0x9aaabd, -0.079, 0.011, 0, 0.069, 0.004, 0.107);
    for (let f = 0; f < 5; f++)
      shape(
        desk,
        cube,
        0x9aaabd,
        f * 0.026 - 0.031,
        0.017,
        0,
        0.006,
        0.003,
        0.29,
      );
    const lid = pivot(desk, 0.133, 0.112, 0);
    lid.rotation.z = -0.185;
    shape(lid, soft, ink, 0, 0, 0, 0.017, 0.221, 0.354);
    shape(lid, soft, 0x122f50, -0.01, 0, 0, 0.004, 0.194, 0.324);
    shape(lid, soft, yellow, 0.01, 0, 0, 0.005, 0.044, 0.065);
    for (let line = 0; line < 9; line++) {
      const width = 0.056 + ((line * 7 + i) % 9) * 0.019;
      shape(
        lid,
        cube,
        [0x65ffe4, 0xffc33b, 0x9acaff][line % 3],
        -0.014,
        0.074 - line * 0.017,
        0.133 - width / 2,
        0.004,
        0.006,
        width,
      );
    }
    const cursor = shape(
      lid,
      cube,
      white,
      -0.014,
      -0.077,
      0.12,
      0.005,
      0.008,
      0.018,
    );
    motions.push((t) => (cursor.position.z = 0.125 - ((t * 0.064 + i) % 0.25)));
  }
  // Each team stays in its bay, even when seen through the windows.
  for (let j = 0; j < 9; j++) {
    const bay = pivot(rig, (j - 4) * pitch, 0, 0);
    for (const sign of [-1, 1]) {
      const side = pivot(bay, sign * 0.51, 1.794, 1.288);
      side.rotation.y = Math.PI / 2;
      const skin = [0xb26a3c, 0xdf955d, 0x8e4728][(j + sign + 1) % 3];
      const fabric = [0x115969, 0x8d4268, 0x4652af, 0xd75223, 0x26917e][
        (j + sign + 1) % 5
      ];
      shape(side, soft, fabric, 0.035, 0.329, 0, 0.234, 0.51, 0.36, -0.11);
      shape(side, sphere, fabric, 0.036, 0.49, 0, 0.24, 0.194, 0.417);
      shape(side, tube, skin, 0.069, 0.604, 0, 0.111, 0.2, 0.111);
      const head = pivot(side, 0.102, 0.749, 0);
      shape(head, sphere, skin, 0, 0, 0, 0.223, 0.275, 0.21);
      shape(head, sphere, hair, -0.018, 0.073, 0, 0.242, 0.176, 0.236);
      shape(head, sphere, hair, -0.073, 0.015, 0, 0.11, 0.22, 0.224);
      if ((j + sign) % 2)
        shape(head, sphere, hair, -0.118, -0.054, 0, 0.115, 0.32, 0.138);
      shape(head, sphere, skin, 0.105, -0.018, 0, 0.045, 0.042, 0.036);
      shape(head, sphere, 0x783922, 0.093, -0.067, 0, 0.011, 0.011, 0.065);
      const phone = pivot(side, 0.306, 0.378, 0);
      shape(phone, soft, ink, 0, 0, 0, 0.021, 0.163, 0.088, -0.45);
      shape(
        phone,
        cube,
        0x8ecefb,
        -0.012,
        0.006,
        0,
        0.006,
        0.134,
        0.079,
        -0.45,
      );
      for (const k of [-1, 1]) {
        shape(head, sphere, ink, 0.1, 0.012, k * 0.043, 0.012, 0.019, 0.014);
        shape(
          head,
          sphere,
          skin,
          -0.022,
          -0.006,
          k * 0.105,
          0.042,
          0.053,
          0.021,
        );
        shape(
          side,
          soft,
          0x232c46,
          0.158,
          0.078,
          k * 0.088,
          0.414,
          0.155,
          0.161,
        );
        shape(side, soft, 0x232c46, 0.321, -0.143, k * 0.09, 0.133, 0.48, 0.13);
        shape(side, soft, ink, 0.36, -0.416, k * 0.09, 0.209, 0.107, 0.12);
        shape(side, soft, white, 0.36, -0.464, k * 0.09, 0.215, 0.023, 0.122);
        shape(
          side,
          sphere,
          fabric,
          0.092,
          0.398,
          k * 0.18,
          0.118,
          0.319,
          0.115,
          -0.41,
        );
        const arm = bone(side, skin, 0.075);
        const elbow = new T.Vector3(0.151, 0.264, k * 0.176),
          hand = new T.Vector3();
        shape(
          phone,
          sphere,
          skin,
          -0.006,
          -0.032,
          k * 0.05,
          0.08,
          0.089,
          0.047,
        );
        motions.push((t) =>
          arm(elbow, hand.set(0.293, phone.position.y - 0.034, k * 0.062)),
        );
      }
      motions.push((t) => {
        const glance = Math.sin(t * 0.91 + j * 2 + sign);
        head.rotation.set(0, 0.29 * glance, -0.4 + 0.14 * glance);
        phone.position.y = 0.38 + 0.018 * Math.cos(t * 2 + j);
      });
    }
    shape(bay, soft, 0x875438, 0, 2.064, -0.705, 0.741, 0.045, 1.435);
    shape(bay, tube, 0x4a5866, 0, 1.665, -0.705, 0.073, 0.766, 0.073);
    for (const side of [-1, 1])
      for (const row of [0, 1])
        builder(
          bay,
          side,
          -0.355 - row * 0.716,
          (side === 1 ? 1 : 0) + row * 2 + (j === 3 ? 0 : j * 3 + 2),
        );
    // A microcontroller prototype and a row of test LEDs between the keyboards.
    shape(bay, soft, 0x176353, 0, 2.105, -0.712, 0.224, 0.028, 0.196);
    shape(bay, cube, ink, 0.037, 2.134, -0.7, 0.084, 0.036, 0.092);
    for (let i = 0; i < 6; i++)
      shape(
        bay,
        cube,
        white,
        -0.072,
        2.126,
        -0.78 + i * 0.025,
        0.047,
        0.014,
        0.013,
      );
  }
  return finish();
}
