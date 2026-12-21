import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const ink = 0x142842,
  blue = 0x277bd1,
  mint = 0x21b397,
  ice = 0x8ededf,
  cream = 0xfff1d6,
  red = 0xf45239,
  gold = 0xffb52b,
  brown = 0xa65f38,
  rock = 0x636883,
  leaf = 0x167d69;
const palette = [red, gold, mint, blue, cream];
export function model(id: string) {
  const group = new T.Group();
  const motion: ((t: number, beat: number) => void)[] = [];
  function movingSet(
    start: number,
    animate: (node: T.Group, t: number, beat: number) => void,
  ) {
    const node = new T.Group();
    node.add(...group.children.slice(start));
    group.add(node);
    motion.push((t, b) => animate(node, t, b));
  }
  const points: { position: T.Vector3; text: string }[] = [];
  const pin = (x: number, y: number, z: number, text: string) =>
    points.push({ position: new T.Vector3(x, y, z), text });
  const materials = new Map<number, T.MeshStandardMaterial>();
  function add(
    g: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    color: number,
  ) {
    if (!materials.has(color))
      materials.set(
        color,
        new T.MeshStandardMaterial({ color, roughness: 0.72 }),
      );
    const mesh = new T.Mesh(g, materials.get(color));
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    r = 0.04,
  ) {
    return add(
      r
        ? new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2, h / 2, d / 2))
        : new T.BoxGeometry(w, h, d),
      x,
      y,
      z,
      c,
    );
  }
  function drum(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    c: number,
    top = r,
    n = 24,
  ) {
    return add(new T.CylinderGeometry(top, r, h, n), x, y, z, c);
  }
  function ball(x: number, y: number, z: number, r: number, c: number) {
    return add(new T.SphereGeometry(r, 16, 12), x, y, z, c);
  }
  const repeat = (n: number, f: (i: number) => void) => {
    for (let i = 0; i < n; i++) f(i);
  };
  function person(x: number, z: number, i = 0, y = 0) {
    const start = group.children.length;
    const skin = [0xb3663a, 0xe59460, 0x8a4631][i % 3];
    drum(x, y + 0.46, z, 0.17, 0.45, palette[i % 5], 0.21);
    ball(x, y + 0.82, z, 0.18, skin);
    ball(x, y + 0.918, z - 0.025, 0.17, ink).scale.y = 0.66;
    if (i % 3 === 1) {
      ball(x, y + 0.982, z, 0.175, blue).scale.y = 0.46;
      box(x, y + 0.967, z + 0.146, 0.29, 0.028, 0.164, blue);
    } else if (i % 3 === 2) {
      ball(x, y + 0.93, z - 0.169, 0.104, ink);
    }
    box(x, y + 0.766, z + 0.17, 0.064, 0.012, 0.01, 0x71332c);
    box(x, y + 0.47, z - 0.2, 0.29, 0.32, 0.15, ink, 0.046);
    for (const k of [-1, 1]) {
      box(x + k * 0.103, y + 0.58, z + 0.147, 0.033, 0.19, 0.038, ink);
      box(x + k * 0.09, y + 0.045, z + 0.035, 0.14, 0.08, 0.228, ink);
      ball(x + k * 0.171, y + 0.814, z, 0.036, skin);
      drum(x + k * 0.203, y + 0.573, z, 0.062, 0.154, palette[i % 5]);
      drum(x + k * 0.09, y + 0.135, z, 0.066, 0.27, ink);
      drum(x + k * 0.205, y + 0.48, z, 0.05, 0.29, skin);
      ball(x + k * 0.061, y + 0.84, z + 0.165, 0.019, ink);
    }
    movingSet(start, (node, t, b) => {
      node.position.y = 0.014 * Math.sin(t * 3 + i);
      if (id === "G2") node.visible = b !== 1 || i === 0;
      if (id === "R2" || id === "R3")
        node.position.z = 0.11 * Math.sin(t * 1.5 + i);
    });
  }
  function tree(x: number, z: number, y = 0, s = 1) {
    drum(x, y + 0.32 * s, z, 0.075 * s, 0.62 * s, brown);
    repeat(3, (i) =>
      drum(
        x,
        y + (0.67 + i * 0.32) * s,
        z,
        (0.49 - 0.08 * i) * s,
        0.8 * s,
        i === 1 ? mint : leaf,
        0,
        8,
      ),
    );
  }
  function bottle(x: number, z: number, y = 0) {
    drum(x, y + 0.23, z, 0.136, 0.46, ice);
    drum(x, y + 0.5, z, 0.136, 0.1, ice, 0.06);
    drum(x, y + 0.58, z, 0.067, 0.095, blue);
    drum(x, y + 0.27, z, 0.14, 0.18, cream);
  }
  function cup(x: number, z: number, y = 0) {
    drum(x, y + 0.18, z, 0.13, 0.36, cream, 0.18);
    drum(x, y + 0.36, z, 0.155, 0.01, brown);
    drum(x, y + 0.2, z, 0.164, 0.1, red);
  }
  function cabin() {
    // Sleeper fittings, with a passing horizon behind each barred window.
    box(0, 2.34, -1.48, 4.94, 0.07, 0.16, cream);
    box(0, 2.35, -1.36, 1.9, 0.085, 0.12, 0xffdc86);
    for (const side of [-1, 1]) {
      box(2.41 * side, 1.2, -1.4, 0.07, 2.35, 0.08, ink);
      repeat(4, (i) =>
        box(side * 2.29, 0.37 + i * 0.43, -0.14, 0.3, 0.055, 0.08, ink),
      );
      for (const x of [2.13, 2.45])
        drum(side * x, 1.12, -0.14, 0.032, 2.26, cream);
      box(side * 1.38, 0.59, -0.11, 1.61, 0.026, 0.043, ice);
      box(side * 1.38, 1.15, -1.32, 1.36, 0.12, 0.04, leaf);
      repeat(3, (i) => {
        const patch = box(
          side * 1.38,
          1.34 + i * 0.09,
          -1.34,
          0.24,
          0.07,
          0.025,
          0x4f9c92,
        );
        motion.push((t) => {
          patch.position.x =
            side * 1.38 + ((i * 0.42 + t * 0.36) % 1.06) - 0.53;
        });
      });
    }
    box(0, 1.25, -1.6, 5, 2.5, 0.15, 0xb8dbdc);
    box(0, 2.5, -1.6, 5.08, 0.14, 0.23, blue);
    for (const x of [-1.38, 1.38]) {
      box(x, 1.59, -1.47, 1.55, 1.15, 0.15, ink, 0.1);
      box(x, 1.59, -1.38, 1.39, 0.96, 0.05, ice);
      repeat(3, (i) => box(x, 1.28 + i * 0.23, -1.32, 1.44, 0.04, 0.07, ink));
      box(x, 0.49, -0.72, 1.65, 0.22, 1.26, blue, 0.105);
      box(x, 0.84, -1.24, 1.65, 0.59, 0.21, blue, 0.09);
      for (const k of [-1, 1])
        box(x + 0.69 * k, 0.21, -0.7, 0.09, 0.42, 1, ink);
    }
  }
  function rails(z: number) {
    repeat(12, (i) => box(-2.31 + i * 0.42, 0.045, z, 0.2, 0.1, 0.98, brown));
    for (const k of [-1, 1]) box(0, 0.128, z + k * 0.31, 5, 0.08, 0.08, ink);
  }
  function train(x: number, z: number) {
    for (const k of [-1, 1])
      drum(x + k * 0.79, 0.34, z, 0.19, 0.82, ink).rotation.x = Math.PI / 2;
    box(x, 0.88, z, 2.45, 1, 0.94, blue, 0.13);
    box(x, 1.36, z, 2.48, 0.16, 0.98, cream, 0.08);
    box(x, 0.73, z, 2.46, 0.105, 0.95, gold);
    repeat(5, (i) => box(x - 0.94 + 0.464 * i, 1.05, z, 0.31, 0.31, 0.96, ink));
    box(x + 1.22, 1, z, 0.04, 0.4, 0.76, ice);
    for (const k of [-1, 1]) {
      box(x, 1.46, z + k * 0.26, 1.87, 0.035, 0.05, ink);
      ball(x + 1.24, 0.68, z + k * 0.32, 0.062, 0xffde92);
      repeat(5, (i) =>
        box(
          x - 0.94 + i * 0.464,
          1.06,
          z + k * 0.49,
          0.235,
          0.19,
          0.018,
          0xffd682,
        ),
      );
    }
  }
  function kiosk(x: number, z: number) {
    box(x, 0.47, z, 1.83, 0.94, 1, brown);
    box(x, 0.95, z, 1.93, 0.12, 1.08, cream);
    for (const k of [-1, 1])
      box(x + k * 0.82, 1.55, z - 0.35, 0.09, 1.4, 0.09, ink);
    repeat(
      9,
      (i) =>
        (box(
          x - 0.96 + i * 0.24,
          2.12,
          z,
          0.24,
          0.22,
          1.35,
          i % 2 ? cream : red,
        ).rotation.x = 0.15),
    );
    cup(x - 0.57, z, 1);
    cup(x - 0.2, z, 1);
    bottle(x + 0.47, z, 1);
  }
  function cliff(x: number, z: number, h: number, w = 1) {
    repeat(5, (i) =>
      drum(
        x,
        (h * (i + 0.5)) / 5,
        z,
        w * (1 - i * 0.04),
        h / 5 + 0.02,
        [rock, 0xbd7151, 0xe4ac76, rock, leaf][i],
        w * (0.98 - i * 0.04),
        7,
      ),
    );
  }
  function falls(w: number) {
    cliff(-1.61, -0.88, 2.22, 0.95);
    cliff(0.06, -1.05, 1.75, 1.12);
    cliff(1.63, -1, 2.57, 0.91);
    tree(1.72, -1.1, 2.55, 0.57);
    tree(-1.7, -0.83, 2.22, 0.52);
    drum(0, 0.025, 0.43, 1.41, 0.08, blue).scale.z = 0.77;
    repeat(18, (i) => {
      const drop = ball(0, 0, 0, 0.032 + (i % 3) * 0.009, 0xd7faff);
      motion.push((t, b) => {
        const phase = (t * 0.92 + i * 0.381) % 1;
        drop.visible = !(id === "G2" && b === 1 && i > 2);
        drop.position.set(
          Math.sin(i * 18) * w * 0.5,
          0.13 + Math.sin(phase * Math.PI) * 0.32,
          phase * 0.66,
        );
      });
    });
    repeat(6, (i) => {
      const stream = box(
        ((i - 2.5) * w) / 6,
        0.93,
        -0.22,
        w / 6 + 0.01,
        1.83,
        0.18,
        i % 2 ? ice : 0x27cafe,
      );
      const x = stream.position.x;
      motion.push((t, b) => {
        const flow = id === "G2" && b === 1 ? 0.085 : 1;
        stream.position.x = x * flow;
        stream.scale.x = flow;
        stream.position.y = 0.93 + 0.045 * Math.sin(t * 9 + i);
      });
      ball(((i - 2.5) * w) / 5, 0.14, -0.07, 0.2, cream);
    });
  }
  function stallClock(x: number, y: number, z: number) {
    for (const [r, c, d] of [
      [0.66, ink, 0],
      [0.59, cream, 0.05],
    ])
      drum(x, y, z + d, r, 0.14, c).rotation.x = Math.PI / 2;
    repeat(
      12,
      (i) =>
        (box(
          x + 0.5 * Math.sin((i * Math.PI) / 6),
          y + 0.5 * Math.cos((i * Math.PI) / 6),
          z + 0.13,
          0.035,
          0.09,
          0.03,
          ink,
        ).rotation.z = (-i * Math.PI) / 6),
    );
    const hand = box(x, y + 0.2, z + 0.16, 0.055, 0.45, 0.05, red);
    motion.push((t) => {
      const a = t * (id === "R7" ? 0.105 : 0.96);
      hand.rotation.z = -a;
      hand.position.set(x + 0.2 * Math.sin(a), y + 0.2 * Math.cos(a), z + 0.16);
    });
    box(x + 0.14, y, z + 0.16, 0.34, 0.064, 0.05, ink);
    ball(x, y, z + 0.18, 0.06, red);
  }
  const outdoor =
    id.startsWith("G") || id === "S3" || ["R6", "R8"].includes(id);
  box(0, -0.26, 0, 5.13, 0.45, 3.83, ink, 0.18);
  box(0, -0.088, 0, 5.08, 0.18, 3.78, outdoor ? 0x74be89 : 0xc0ccd9, 0.08);
  if (!outdoor)
    repeat(10, (i) =>
      box(-2.26 + 0.5 * i, 0.012, 1.68, 0.31, 0.022, 0.09, gold),
    );
  // Brass trim and rivets around the cutaway base.
  box(0, -0.195, 0, 5.14, 0.036, 3.85, gold, 0.012);
  for (const k of [-1, 1])
    for (const x of [-2.27, 2.27])
      drum(x, 0.018, k * 1.57, 0.056, 0.035, cream);
  let start = 0;
  switch (id) {
    case "R1":
      cabin();
      start = group.children.length;
      ball(-0.3, 0.03, 0.85, 0.73, 0x42bce0).scale.set(1.4, 0.04, 0.78);
      movingSet(start, (node, t, b) => {
        const s = b === 0 ? 0.4 : 1 + 0.03 * Math.sin(t * 4);
        node.scale.set(s, 1, s);
      });
      repeat(
        9,
        (i) =>
          (box(
            Math.sin(i * 8) * 1.98,
            0.064,
            Math.cos(i * 3) * 0.64 + 0.58,
            0.36,
            0.058,
            0.21,
            i % 2 ? cream : red,
          ).rotation.y = i * 0.64),
      );
      person(1.71, 0.65);
      pin(
        -1.45,
        0.42,
        0.18,
        "Wrappers collect under berths after the midnight cleaning round.",
      );
      pin(
        0.26,
        0.37,
        1,
        "By dawn, the wet aisle needs attention. Who can alert the crew?",
      );
      break;
    case "R2":
      box(-1.24, 1.2, -1.32, 2.31, 2.4, 0.22, mint);
      box(-1.25, 1.05, -0.96, 1.19, 1.14, 0.46, cream, 0.14);
      drum(-1.25, 0.45, -0.12, 0.37, 0.87, cream, 0.68);
      add(
        new T.TorusGeometry(0.58, 0.115, 10, 32),
        -1.25,
        0.91,
        -0.12,
        cream,
      ).rotation.x = Math.PI / 2;
      drum(-1.25, 0.9, -0.12, 0.49, 0.04, ink);
      bottle(-1.18, -0.22, 0.93);
      box(-1.55, 1, -0.01, 0.34, 0.1, 0.22, red);
      repeat(4, (i) => person(0.32 + i * 0.55, 0.85 - i * 0.52, i));
      pin(
        -1.25,
        1.8,
        -0.12,
        "A discarded bottle blocks the bio-toilet. There is no obvious disposal point.",
      );
      pin(
        1.12,
        1.41,
        0.46,
        "The queue grows while the train moves. Repairs must wait.",
      );
      break;
    case "R3":
      cabin();
      repeat(7, (i) =>
        person(-0.4 + (i % 4) * 0.65, 0.29 + Math.floor(i / 4) * 0.71, i),
      );
      person(-1.61, -0.57, 3, 0.6);
      box(-1.34, 1.23, -0.24, 0.48, 0.24, 0.06, gold);
      pin(
        -1.55,
        1.86,
        -0.33,
        "Arjun has a reservation but cannot use his full berth.",
      );
      pin(
        0.84,
        1.42,
        0.78,
        "The aisle fills up. A single ticket examiner faces a crowd.",
      );
      break;
    case "R4":
      box(-0.18, 1.23, -0.85, 4.52, 2.46, 0.27, blue);
      box(-1.32, 1.34, -0.55, 1.44, 1.55, 0.23, cream, 0.1);
      for (const k of [-1, 1]) ball(-1.32 + k * 0.31, 1.17, -0.48, 0.13, ink);
      ball(-1.32, 1.68, -0.48, 0.15, ink);
      drum(1, 1.39, -0.61, 0.86, 0.21, ink).rotation.x = Math.PI / 2;
      start = group.children.length;
      repeat(3, (i) => {
        const a = (i * Math.PI * 2) / 3;
        box(
          1 + 0.4 * Math.sin(a),
          1.39 + 0.4 * Math.cos(a),
          -0.42,
          0.36,
          0.74,
          0.1,
          ice,
          0.09,
        ).rotation.z = -a;
      });
      movingSet(start, (node, t) => {
        const a = t * 4 + 0.18 * Math.sin(7 * t);
        node.rotation.z = a;
        node.position.set(
          1 - Math.cos(a) + 1.39 * Math.sin(a),
          1.39 - Math.sin(a) - 1.39 * Math.cos(a),
          0.03 * Math.sin(8 * t),
        );
      });
      ball(1, 1.39, -0.4, 0.18, gold);
      box(-0.47, 0.13, 0.76, 1.95, 0.18, 0.98, ink);
      box(-0.47, 0.232, 0.76, 1.73, 0.036, 0.78, ice);
      box(-1.15, 0.26, 0.76, 0.24, 0.05, 0.41, red);
      pin(
        -1.4,
        2.29,
        -0.31,
        "Priya’s phone is running low and the socket is dead.",
      );
      pin(
        1.02,
        1.29,
        -0.05,
        "The fan also wobbles. How will the next passenger know if anyone fixed it?",
      );
      break;
    case "R5":
      kiosk(-1.32, -0.64);
      person(0.16, -0.42, 1);
      drum(1.21, 0.17, 0.75, 0.95, 0.28, rock);
      drum(1.21, 0.32, 0.75, 0.86, 0.04, cream);
      repeat(3, (i) =>
        drum(0.81 + 0.41 * i, 0.43, 0.49, 0.19, 0.17, [red, gold, leaf][i]),
      );
      ball(1.24, 0.38, 1.05, 0.38, 0xffcb68).scale.y = 0.5;
      pin(
        -1.39,
        1.39,
        -0.1,
        "The vendor quotes two prices and gives Suresh no bill.",
      );
      pin(
        1.36,
        1,
        0.9,
        "With departure minutes away, Suresh cannot check the meal’s freshness.",
      );
      break;
    case "R6":
      rails(0.51);
      train(-0.85, 0.51);
      tree(-2, -1.1);
      stallClock(0.34, 2, -0.99);
      drum(1.8, 1.07, 0.45, 0.08, 2.1, ink);
      box(1.8, 1.82, 0.45, 0.47, 1, 0.38, ink, 0.17);
      ball(1.8, 2, 0.63, 0.162, red);
      ball(1.8, 1.59, 0.63, 0.14, rock);
      pin(
        -0.78,
        1.73,
        0.65,
        "Anita’s train has stood still for forty minutes without an announcement.",
      );
      pin(
        1.8,
        2.62,
        0.52,
        "The app still says on time. Her family and driver are waiting.",
      );
      break;
    case "R7":
      rails(1);
      train(-1.2, 1);
      kiosk(1.3, -0.62);
      stallClock(-1.44, 1.98, -1.1);
      pin(
        -1.52,
        1.98,
        0.91,
        "At 3 AM Rahul has only two minutes before departure.",
      );
      pin(
        1.22,
        1.45,
        0.05,
        "Tea is close by, but leaving the coach risks missing the train.",
      );
      break;
    case "R8":
      rails(1);
      start = group.children.length;
      train(0.8, 1);
      movingSet(
        start,
        (node, t, b) =>
          (node.position.x = b === 0 ? -1.7 + 0.2 * Math.sin(t) : 0.25),
      );
      drum(-1.91, 1.24, -0.67, 0.18, 2.42, ink, 0.053);
      ball(-1.91, 2.48, -0.67, 0.15, red);
      repeat(2, (i) =>
        drum(-1.91, 2.08 + i * 0.2, -0.67, 0.66 - i * 0.21, 0.055, gold),
      );
      start = group.children.length;
      repeat(4, (i) =>
        box(
          -1.23 + 0.32 * i,
          0.3 + i * 0.18,
          -0.63,
          0.24,
          0.6 + i * 0.36,
          0.27,
          mint,
        ),
      );
      movingSet(start, (node, t, b) => (node.scale.y = b === 1 ? 0.08 : 1));
      cliff(0.67, -0.76, 2.22, 0.86);
      tree(1.88, -0.82);
      pin(
        -1.94,
        1.76,
        -0.4,
        "At the station Karthik has enough signal for a video call.",
      );
      pin(
        1.33,
        1.86,
        0.92,
        "Coverage vanishes mid-call. A friend on another SIM still has one bar.",
      );
      break;

    case "S1":
      cabin();
      repeat(6, (i) =>
        ball(
          -1.91 + (i % 3) * 0.46,
          0.83 + Math.floor(i / 3) * 0.35,
          -0.52,
          0.23,
          0xff8723,
        ),
      );
      start = group.children.length;
      repeat(14, (i) => {
        const x = Math.sin(i * 5) * 1.96,
          z = 0.87 + Math.cos(i * 8) * 0.54;
        if (i % 2) ball(x, 0.11, z, 0.14, cream).scale.set(1, 0.67, 0.74);
        else
          add(
            new T.TorusGeometry(0.18, 0.066, 8, 12, 4),
            x,
            0.09,
            z,
            gold,
          ).rotation.set(1.47, i, 0);
      });
      movingSet(start, (node, t, b) => {
        node.children.forEach((obj, i) => (obj.visible = b !== 0 || i < 1));
        node.position.x = 0.024 * Math.sin(3 * t);
      });
      pin(
        -1.29,
        1.53,
        -0.43,
        "The family brings fruit and eggs for the overnight trip.",
      );
      pin(
        0.9,
        0.52,
        1,
        "Peels and shells soon cover the aisle. The smell spreads before morning.",
      );
      break;
    case "S2":
      rails(0.96);
      train(-1.23, 0.96);
      drum(1.38, 0.61, -0.42, 0.51, 1.22, mint, 0.66);
      drum(1.38, 1.19, -0.42, 0.71, 0.16, ink);
      repeat(7, (i) =>
        cup(
          1.38 + Math.sin(i * 5) * 0.37,
          -0.42 + Math.cos(i * 5) * 0.37,
          1.26 + (i % 3) * 0.13,
        ),
      );
      start = group.children.length;
      cup(0.23, 0.53, 0.2);
      cup(1.6, 1.34, 0.19);
      box(0.97, 0.25, 1, 0.44, 0.08, 0.29, red).rotation.y = 0.32;
      movingSet(start, (node, t, b) => {
        node.children.forEach((obj, i) => (obj.visible = b !== 0 || i < 1));
        node.position.x = 0.024 * Math.sin(3 * t);
      });
      pin(
        1.48,
        2.26,
        -0.42,
        "Meera’s nearest bin is two coaches away and overflowing.",
      );
      pin(
        0.65,
        0.77,
        1.26,
        "One cup under a seat, one wrapper outside. Hundreds of trips leave a trail.",
      );
      break;
    case "S3":
      kiosk(-1.44, -0.83);
      tree(0.45, -1.1);
      tree(1.88, -0.99, 0, 1.3);
      repeat(8, (i) =>
        drum(
          -2 + i * 0.55,
          0.05,
          0.93 + 0.38 * Math.sin(i),
          0.45,
          0.09,
          0xe7b879,
          0.42,
          7,
        ),
      );
      start = group.children.length;
      repeat(4, (i) =>
        bottle(-0.68 + i * 0.85, 0.94 + 0.37 * Math.sin(i * 4), 0.1),
      );
      movingSet(start, (node, t, b) => {
        node.children.forEach((obj, i) => (obj.visible = b !== 0 || i < 1));
        node.position.x = 0.024 * Math.sin(3 * t);
      });
      pin(
        -1.41,
        1.52,
        -0.25,
        "The shop sells bottled water, but takes no empties back.",
      );
      pin(
        1.57,
        0.96,
        1,
        "Volunteers clear bottles every weekend. By the next one, they’re back.",
      );
      break;
    case "G1":
      falls(1.11);
      person(-1.66, 1, 1);
      person(-1.07, 1.13, 3);
      pin(
        -1.52,
        1.53,
        1,
        "A family photographs Jog Falls with no guide or phone signal.",
      );
      pin(
        1.6,
        1.95,
        -0.52,
        "The exposed rock layers raise questions about the gorge’s age and formation.",
      );
      break;
    case "G2":
      falls(1.42);
      box(0, 0.21, 1.21, 4.65, 0.26, 0.85, brown);
      repeat(9, (i) =>
        person(-1.98 + i * 0.49, 1.24 + 0.16 * Math.sin(i * 4), i, 0.34),
      );
      pin(-1.18, 1.77, 1.35, "In monsoon, the wet viewing deck is packed.");
      pin(
        0.37,
        2.09,
        -0.04,
        "By March the falls can slow to a trickle. Visitors and local businesses feel the change.",
      );
      break;
    case "G3":
      for (const x of [-1.67, -0.25, 1.17]) {
        box(x, 0.52, -0.73, 1.21, 1.04, 1.16, cream);
        drum(x, 1.37, -0.73, 1.08, 0.72, red, 0.03, 4).rotation.y = Math.PI / 4;
        box(x, 0.37, -0.13, 0.34, 0.74, 0.07, brown);
        box(x + 0.4, 0.61, -0.13, 0.31, 0.34, 0.07, blue);
      }
      box(0, 0.043, 1.05, 5, 0.06, 1.29, rock);
      repeat(6, (i) =>
        box(-2.14 + 0.85 * i, 0.084, 1.54, 0.39, 0.025, 0.067, cream),
      );
      start = group.children.length;
      train(0.82, 0.99);
      movingSet(
        start,
        (node, t, b) =>
          (node.position.x = b === 1 ? -0.5 : 0.24 * Math.sin(t * 0.92)),
      );
      person(-1.73, 0.58, 1);
      pin(
        1.32,
        1.72,
        1,
        "Visitors arrive for a few hours and leave with the same operator.",
      );
      pin(
        -1.31,
        1.65,
        -0.2,
        "Nearby guides, homestays and producers miss out on the spending.",
      );
      break;
    case "G4":
      falls(0.14);
      start = group.children.length;
      repeat(
        5,
        (i) =>
          (ball(
            -2 + i * 0.51,
            2.05 + 0.2 * Math.sin(i * 3),
            -0.04,
            0.55,
            0xe8f3ff,
          ).scale.y = 0.62),
      );
      movingSet(
        start,
        (node, t) => (node.position.x = 0.35 * Math.sin(t * 0.8)),
      );
      for (const k of [-1, 1])
        box(1.14 + k * 0.65, 0.47, 1, 0.115, 0.96, 0.12, brown);
      repeat(7, (i) =>
        box(
          0.26 + i * 0.29,
          0.78,
          1,
          0.285,
          0.34,
          0.16,
          i % 2 ? cream : red,
          0,
        ),
      );
      pin(
        -1.53,
        2.13,
        0.29,
        "Ravi finds the viewpoint hidden by cloud and very little water at the falls.",
      );
      pin(
        1.16,
        1.34,
        1,
        "Rain has closed the trail. The online guide did not warn him before he drove here.",
      );
      break;
    case "G5":
      repeat(4, (i) => {
        const x = -1.87 + i * 1.23,
          z = -0.65 + 0.44 * Math.sin(i * 4);
        cliff(x, z, [0.93, 1.88, 1.24, 2.14][i], 0.6);
        const marker = drum(x, 0.09, 0.51, 0.23, 0.17, gold);
        motion.push((t) => {
          marker.position.y =
            0.09 + 0.23 * Math.pow(Math.max(0, Math.sin(t * 2 - i * 1.5)), 6);
        });
        if (i < 3)
          repeat(3, (j) =>
            box(x + 0.38 + j * 0.23, 0.08, 0.51, 0.13, 0.08, 0.08, cream),
          );
      });
      box(-0.2, 0.14, 1.32, 2.16, 0.13, 1, blue);
      for (const k of [-1, 1]) {
        box(-0.2 + 0.49 * k, 0.24, 1.32, 0.94, 0.09, 0.86, cream);
        drum(
          -0.2 + 0.49 * k,
          0.3,
          1.32,
          0.22,
          0.04,
          k === 1 ? mint : red,
          0.22,
          6,
        );
      }
      pin(
        -0.62,
        2.29,
        -0.68,
        "Four viewpoints, four photos. The family misses the story behind each formation.",
      );
      pin(
        0.33,
        0.72,
        1.39,
        "By stop three, Nisha’s son wants to leave. What could make each stop memorable?",
      );
      break;
  }
  return {
    group,
    outdoor,
    points,
    animate(t: number, beat: number) {
      motion.forEach((f) => f(t, beat));
    },
    dispose() {
      group.traverse((o) => {
        if (o instanceof T.Mesh) o.geometry.dispose();
      });
      materials.forEach((m) => m.dispose());
    },
  };
}
