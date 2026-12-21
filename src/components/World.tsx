import { platformCrowd } from "./platformCrowd";
import { electricCab } from "./electricCab";
import { workshop } from "./workshop";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei";
import { useMemo, useEffect, useRef } from "react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const blue = 0x144980,
  band = 0x89bee0,
  iron = 0x282e39,
  chrome = 0x99adbc,
  gold = 0xffbd31,
  cream = 0xd7d1b7;
function build(low: boolean) {
  const root = new T.Group(),
    land = new T.Group(),
    platform = new T.Group(),
    train = new T.Group();
  root.add(land, platform, train);
  const box = new T.BoxGeometry(),
    round = new RoundedBoxGeometry(1, 1, 1, low ? 1 : 2, 0.08),
    cyl = new T.CylinderGeometry(0.5, 0.5, 1, 16),
    hill = new T.SphereGeometry(0.5, low ? 8 : 14, low ? 6 : 10);
  const batches = new Map<
    T.Group,
    Map<T.BufferGeometry, Array<[T.Matrix4, number]>>
  >();
  let group = train;
  function part(
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    g: T.BufferGeometry = box,
    rx = 0,
    rz = 0,
  ) {
    if (!batches.has(group)) batches.set(group, new Map());
    const map = batches.get(group)!;
    if (!map.has(g)) map.set(g, []);
    const obj = new T.Object3D();
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.rotation.set(rx, 0, rz);
    obj.updateMatrix();
    map.get(g)!.push([obj.matrix, color]);
  }
  function plate(
    label: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg = "#ffbe19",
  ) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = "#101c28";
    ctx.strokeStyle = "#101c28";
    ctx.lineWidth = 5;
    ctx.strokeRect(6, 6, 500, 116);
    ctx.font = "bold 79px Arial, Nirmala UI";
    ctx.textAlign = "center";
    ctx.fillText(label, 256, 93, 475);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map }),
    );
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  }
  function bogie(x: number, engine = false) {
    for (const z of [-1.14, 1.14]) {
      for (const a of engine ? [-1.54, 0, 1.54] : [-1, 1]) {
        const wheel = new T.Mesh(
          new T.CylinderGeometry(0.49, 0.49, 0.22, 22),
          new T.MeshStandardMaterial({
            color: iron,
            metalness: 0.46,
            roughness: 0.39,
          }),
        );
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(x + a, 0.633, z);
        group.add(wheel);
        wheels.push(wheel);
        const lug = new T.Mesh(
          new T.BoxGeometry(0.06, 0.25, 0.09),
          new T.MeshStandardMaterial({ color: chrome }),
        );
        lug.position.x = 0.31;
        wheel.add(lug);
        part(chrome, x + a, 0.633, z * 1.12, 0.41, 0.1, 0.41, cyl, Math.PI / 2);
        for (let k = 0; k < 5; k++)
          part(
            chrome,
            x + a * 0.55,
            0.52 + k * 0.065,
            z,
            0.31,
            0.035,
            0.31,
            cyl,
          );
      }
      part(iron, x, 0.86, z, 3.5, 0.25, 0.42, round);
    }
  }
  // Nine ICF bays. The centreline of the clear aisle is at z=.59.
  const pitch = 17.6 / 9;
  const steel = 0xb7c6c9,
    enamel = 0xabc7cb,
    navy = 0x102a47;
  const pad = new RoundedBoxGeometry(1, 1, 1, low ? 1 : 2, 0.126);
  const trim = low ? box : new RoundedBoxGeometry(1, 1, 1, 1, 0.038);
  const ring = new T.TorusGeometry(0.48, 0.022, 5, low ? 16 : 28);
  const tags = document.createElement("canvas");
  tags.width = 1024;
  tags.height = 1024;
  const ink = tags.getContext("2d")!;
  const labelVertices: number[] = [],
    labelUV: number[] = [];
  function tag(n: number, x: number, y: number, z: number, side = false) {
    const col = (n - 1) % 8,
      row = Math.floor((n - 1) / 8);
    const u = col * 128,
      v = row * 110;
    ink.fillStyle = "#153759";
    ink.fillRect(u, v, 128, 110);
    ink.strokeStyle = "#e5dfcd";
    ink.lineWidth = 4;
    ink.strokeRect(u + 4, v + 4, 120, 102);
    ink.fillStyle = "#fff7db";
    ink.textAlign = "center";
    ink.font = "bold 64px Arial";
    ink.fillText(String(n), u + 64, v + 65);
    ink.font = "bold 26px Arial";
    ink.fillText(
      [
        "LOWER",
        "MIDDLE",
        "UPPER",
        "LOWER",
        "MIDDLE",
        "UPPER",
        "SIDE L",
        "SIDE U",
      ][col],
      u + 64,
      v + 94,
    );
    const dir = side ? -1 : 1;
    for (const [a, b] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
      [1, 1],
      [0, 1],
    ]) {
      labelVertices.push(x + (a - 0.5) * 0.135 * dir, y + (b - 0.5) * 0.112, z);
      labelUV.push((u + 2 + a * 124) / 1024, 1 - (v + 108 - b * 106) / 1024);
    }
  }
  function finishLabels() {
    const geo = new T.BufferGeometry();
    geo.setAttribute(
      "position",
      new T.Float32BufferAttribute(labelVertices, 3),
    );
    geo.setAttribute("uv", new T.Float32BufferAttribute(labelUV, 2));
    const map = new T.CanvasTexture(tags);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    train.add(new T.Mesh(geo, new T.MeshBasicMaterial({ map })));
  }
  // Recessed steel magazine pockets on the inside faces of the dividers.
  const netCanvas = document.createElement("canvas");
  netCanvas.width = 256;
  netCanvas.height = 128;
  const net = netCanvas.getContext("2d")!;
  net.strokeStyle = "#435766";
  net.lineWidth = 3;
  for (let i = -8; i <= 24; i++) {
    net.beginPath();
    net.moveTo(i * 16, 0);
    net.lineTo(i * 16 + 96, 128);
    net.moveTo(i * 16, 0);
    net.lineTo(i * 16 - 96, 128);
    net.stroke();
  }
  const pocket = new T.CanvasTexture(netCanvas);
  pocket.colorSpace = T.SRGBColorSpace;
  const pocketMesh = new T.InstancedMesh(
    new T.PlaneGeometry(0.34, 0.158),
    new T.MeshStandardMaterial({
      map: pocket,
      alphaTest: 0.45,
      side: T.DoubleSide,
    }),
    18,
  );
  train.add(pocketMesh);
  function interior(x: number, j: number) {
    const first = j * 8 + 1;
    const cushion = j % 3 === 0 ? 0x215b90 : 0x245588;
    const wall = x - pitch / 2;
    // Back-to-back bay dividers, steel edging and a continuous aisle runner.
    part(0xc2d0cb, wall, 2.54, -0.65, 0.053, 2.54, 1.738);
    part(steel, wall, 2.54, 0.235, 0.059, 2.55, 0.047, cyl);
    part(0x384b55, x, 1.281, 0.595, pitch, 0.018, 0.68);
    for (const z of [0.265, 0.918])
      part(steel, x, 1.294, z, pitch, 0.012, 0.023);
    part(enamel, wall, 2.53, 1.242, 0.046, 2.52, 0.574);
    part(steel, wall, 2.54, 0.951, 0.042, 2.52, 0.042, cyl);
    for (const sign of [-1, 1]) {
      const mid = x + sign * 0.634;
      const id = first + (sign === 1 ? 3 : 0);
      const face = x + sign * 0.929;
      const hand = sign === 1 ? 0 : 1;
      const pocketY = 2.702;
      pocketMesh.setMatrixAt(
        j * 2 + hand,
        new T.Matrix4()
          .makeRotationY(Math.PI / 2)
          .setPosition(face - sign * 0.034, pocketY, -0.637),
      );
      for (const edge of [-1, 1]) {
        part(
          steel,
          face - sign * 0.035,
          pocketY + edge * 0.084,
          -0.637,
          0.022,
          0.014,
          0.364,
        );
        part(
          iron,
          face - sign * 0.02,
          pocketY,
          -0.637 + edge * 0.177,
          0.056,
          0.183,
          0.016,
        );
        part(0x808f91, face, 2.765, -0.637 + edge * 0.695, 0.022, 0.55, 0.016);
        part(
          steel,
          face - sign * 0.033,
          2.86,
          -0.637 + edge * 0.514,
          0.08,
          0.024,
          0.03,
        );
        part(
          steel,
          face - sign * 0.077,
          2.884,
          -0.637 + edge * 0.514,
          0.021,
          0.064,
          0.028,
        );
      }
      // Ivory reading lights, amber switches and steel mounts.
      part(0x576675, face, 2.923, -0.637, 0.04, 0.078, 0.35, trim);
      part(
        0xffdf9c,
        face - sign * 0.027,
        2.904,
        -0.637,
        0.022,
        0.04,
        0.292,
        trim,
      );
      part(cream, x + sign * 0.53, 2.746, -1.475, 0.157, 0.208, 0.043, trim);
      part(0x515862, x + sign * 0.53, 2.76, -1.449, 0.068, 0.077, 0.013);
      part(0xe99631, x + sign * 0.53, 2.69, -1.448, 0.047, 0.021, 0.016);
      // The hinged middle berth folds against the partition in day seating bays.
      for (const [k, y] of [1.735, 2.457, 3.156].entries()) {
        if (k === 1) {
          part(navy, x + sign * 0.895, 2.16, -0.64, 0.069, 0.68, 1.73, trim);
          part(cushion, x + sign * 0.839, 2.16, -0.64, 0.109, 0.62, 1.7, pad);
          for (let a = 0; a < 3; a++)
            part(
              0x3373a8,
              x + sign * 0.78,
              2.15,
              -1.2 + a * 0.56,
              0.031,
              0.57,
              0.529,
              trim,
            );
          part(navy, x + sign * 0.811, 2.347, 0.239, 0.152, 0.119, 0.031, trim);
          tag(id + k, x + sign * 0.811, 2.347, 0.259);
          continue;
        }
        part(steel, mid, y - 0.079, -0.64, 0.608, 0.049, 1.758, trim);
        part(navy, mid, y - 0.042, -0.64, 0.613, 0.056, 1.759, trim);
        part(cushion, mid, y + 0.013, -0.64, 0.608, 0.124, 1.75, pad);
        part(0x5990b8, mid, y + 0.021, -0.64, 0.61, 0.006, 1.747, pad);
        part(0x16416e, mid, y + 0.048, 0.221, 0.521, 0.014, 0.015);
        part(navy, mid, y, 0.242, 0.152, 0.123, 0.022, trim);
        tag(id + k, mid, y, 0.255);
        if (!low)
          for (const dz of [-1.31, -0.69, -0.06])
            part(0x6a8291, mid, y - 0.115, dz, 0.59, 0.027, 0.041);
        if (k === 0)
          for (const off of [-0.17, 0.17])
            part(iron, mid + off, 1.47, -0.64, 0.045, 0.4, 1.57);
        if (k === 2) {
          for (const dz of [-1.28, -0.68])
            part(
              steel,
              x + sign * 0.348,
              y + 0.15,
              dz,
              0.022,
              0.197,
              0.022,
              cyl,
            );
          part(
            steel,
            x + sign * 0.348,
            y + 0.24,
            -0.98,
            0.023,
            0.623,
            0.023,
            cyl,
            Math.PI / 2,
          );
        }
      }
      // Handholds and climbing ladder at each end of the main bay.
      for (const a of [0.53, 0.84])
        part(steel, x + sign * a, 2.59, 0.299, 0.029, 1.85, 0.029, cyl);
      for (let k = 0; k < 5; k++)
        part(
          steel,
          x + sign * 0.685,
          1.92 + k * 0.29,
          0.298,
          0.025,
          0.335,
          0.025,
          cyl,
          0,
          Math.PI / 2,
        );
      for (const y of [1.73, 2.46, 3.16])
        for (const a of [0.53, 0.84])
          part(iron, x + sign * a, y, 0.28, 0.043, 0.049, 0.083);
    }
    // Longitudinal side berths, split lower cushions, guard rail and grab handles.
    for (const [k, y] of [1.727, 3.13].entries()) {
      part(steel, x, y - 0.082, 1.236, 1.884, 0.05, 0.591, trim);
      part(navy, x, y - 0.043, 1.236, 1.89, 0.064, 0.597, trim);
      const count = k === 0 ? 3 : 1;
      for (let a = 0; a < count; a++) {
        const cx = x + ((a - (count - 1) * 0.5) * 1.877) / count;
        part(cushion, cx, y + 0.02, 1.236, 1.865 / count, 0.139, 0.585, pad);
        part(0x608fba, cx, y + 0.019, 1.236, 1.864 / count, 0.006, 0.586, pad);
      }
      part(navy, x, y, 0.929, 0.153, 0.123, 0.019, trim);
      tag(first + 6 + k, x, y, 0.918, true);
    }
    for (const dx of [-0.8, 0.8]) {
      part(0x2c5673, x + dx, 1.48, 1.22, 0.055, 0.42, 0.53);
      part(steel, x + dx, 2.5, 0.944, 0.031, 1.32, 0.031, cyl);
      part(steel, x + dx, 3.36, 0.99, 0.023, 0.282, 0.023, cyl);
      part(cushion, x + dx * 1.095, 2.05, 1.25, 0.123, 0.53, 0.516, pad);
    }
    part(steel, x, 3.49, 0.99, 0.023, 1.624, 0.023, cyl, 0, Math.PI / 2);
    for (const y of [2.07, 2.41, 2.75])
      part(
        steel,
        wall + 0.101,
        y,
        0.931,
        0.025,
        0.21,
        0.025,
        cyl,
        0,
        Math.PI / 2,
      );
    part(steel, wall + 0.212, 2.41, 0.931, 0.027, 0.75, 0.027, cyl);
    // Longitudinal luggage rails above the side upper.
    for (const z of [1.19, 1.29, 1.39, 1.49])
      part(steel, x, 3.546, z, 0.016, 1.86, 0.016, cyl, 0, Math.PI / 2);
    for (const dx of [-0.744, 0.744])
      part(iron, x + dx, 3.541, 1.36, 0.018, 0.022, 0.342);
    // Seat-edge piping, fold-out table locks, ribbed steel underside and grab rails.
    for (const side of [-1, 1]) {
      part(0x1d4871, x + side * 0.308, 1.812, 1.239, 0.007, 0.009, 0.49);
      part(steel, x + side * 0.49, 2.12, 1.472, 0.083, 0.035, 0.036, trim);
      part(0x647782, x + side * 0.515, 3.012, 1.23, 0.039, 0.034, 0.56);
      part(steel, x + side * 0.825, 2.804, 1.42, 0.027, 0.33, 0.026, cyl);
      for (const y of [2.65, 2.96])
        part(steel, x + side * 0.825, y, 1.468, 0.026, 0.026, 0.103);
      for (const y of [2.28, 2.84])
        part(
          steel,
          x + side * 0.79,
          y,
          -1.486,
          0.056,
          0.056,
          0.033,
          cyl,
          Math.PI / 2,
        );
    }
    part(0x99b5be, x, 2.064, 1.482, 0.475, 0.167, 0.031, trim);
    part(steel, x, 1.974, 1.445, 0.472, 0.024, 0.076);
    if (j % 3 === 0) {
      const bag = x - 0.31;
      part(
        j === 3 ? 0x854029 : 0x226662,
        bag,
        1.447,
        1.221,
        0.626,
        0.291,
        0.433,
        pad,
      );
      for (const dx of [-0.189, 0.189])
        part(iron, bag + dx, 1.447, 1.22, 0.042, 0.297, 0.44, trim);
      part(iron, bag, 1.478, 0.99, 0.153, 0.027, 0.043);
    }
    // Window shelf, power socket, reading fixture and ceiling fan cage.
    part(0x627987, x, 2.017, -1.356, 0.583, 0.043, 0.318, trim);
    for (const sign of [-1, 1]) {
      part(0x49606b, x + sign * 0.206, 1.936, -1.426, 0.028, 0.129, 0.171);
      part(0x49606b, x + sign * 0.32, 2.177, -1.46, 0.041, 0.071, 0.068);
    }
    part(steel, x, 2.05, -1.203, 0.575, 0.024, 0.017);
    part(cream, x, 1.857, -1.5, 0.216, 0.115, 0.034, trim);
    for (const dx of [-0.032, 0, 0.032])
      part(iron, x + dx, dx === 0 ? 1.884 : 1.84, -1.477, 0.013, 0.013, 0.012);
    part(0x75878a, x, 3.648, 0.6, 1.07, 0.091, 0.185, trim);
    beam(x, 3.594, 0.6, 0.955, 0.03, 0.103, 0xffefd2);
    part(steel, wall, 3.638, 0.58, 0.057, 0.085, 1.04);
    part(steel, x, 3.594, -0.645, 0.124, 0.255, 0.124, cyl);
    for (const d of [0.14, 0.255, 0.36, 0.45])
      part(0x465764, x, 3.454, -0.645, d, d, d, ring, Math.PI / 2);
    for (let i = 0; i < 5; i++)
      part(
        steel,
        x,
        3.452,
        -0.645,
        0.009,
        0.451,
        0.008,
        cyl,
        Math.PI / 2,
        (i * Math.PI) / 5,
      );
    part(iron, x, 3.46, -0.645, 0.105, 0.069, 0.105, cyl);
    for (const side of [-1, 1]) {
      part(
        0x305167,
        x + side * 0.143,
        3.492,
        -0.645,
        0.149,
        0.026,
        0.064,
        trim,
      );
      part(
        0x305167,
        x,
        3.492,
        -0.645 + side * 0.143,
        0.064,
        0.026,
        0.149,
        trim,
      );
    }
  }
  function sleeper(cx: number, n: number) {
    part(iron, cx, 1.14, 0, 21.6, 0.2, 3.15);
    part(0x626972, cx, 1.25, 0, 21.6, 0.04, 3.15);
    part(chrome, cx, 4, 0, 0.67, 21.7, 3.28, cyl, 0, Math.PI / 2);
    for (const side of [-1, 1]) {
      part(blue, cx + side * 10.76, 2.57, 0, 0.09, 2.75, 3.15);
      part(iron, cx + side * 10.86, 2.47, 0, 0.31, 2.52, 1.27, round);
      part(chrome, cx, 3.93, side * 1.6, 21.67, 0.095, 0.095);
    }
    part(cream, cx, 3.9, 0, 21.6, 0.08, 3.12);
    part(iron, cx, 0.72, 0, 7, 0.76, 2.22, round);
    part(iron, cx + 11, 1, 0, 0.8, 0.34, 0.4);
    for (const s of [-1, 1]) {
      bogie(cx + 7.4 * s);
      let z = s * 1.58;
      part(blue, cx, 1.61, z, 17.6, 1.03, 0.11);
      part(blue, cx, 3.52, z, 17.6, 0.82, 0.11);
      part(band, cx, 2.13, z, 17.6, 0.16, 0.12);
      part(band, cx, 3.08, z, 17.6, 0.15, 0.12);
      for (let j = 0; j < 9; j++) {
        const x = cx + (j - 4) * pitch;
        const inner = z - s * 0.078;
        if (n === 1 && s === 1) interior(x, j);
        // Seated passengers behind the bars of the adjoining coaches.
        if (n !== 1)
          for (const k of [-1, 1]) {
            const px = x + k * 0.44,
              pz = z - s * 0.34;
            part(
              [0xbe6846, 0x17867c, 0x454b89, 0xe6aa49][(j + n + k) % 4],
              px,
              2.19,
              pz,
              0.41,
              0.53,
              0.28,
              hill,
            );
            part(0xbd7851, px, 2.52, pz - s * 0.03, 0.22, 0.29, 0.23, hill);
            part(0x231d23, px, 2.58, pz + s * 0.012, 0.24, 0.23, 0.225, hill);
          }
        const opening = s > 0 ? 1.445 : 0.78;
        const jamb = (pitch - opening) / 2;
        for (const sign of [-1, 1]) {
          const edge = x + (sign * (opening + jamb)) / 2;
          part(band, edge, 2.606, z, jamb, 0.85, 0.117);
          part(iron, x + (sign * opening) / 2, 2.609, z, 0.055, 0.902, 0.169);
          if (n === 1) part(enamel, edge, 2.61, inner, jamb, 0.827, 0.05);
          part(0x254157, x, 2.61 + sign * 0.417, z, opening, 0.052, 0.166);
          part(
            chrome,
            x,
            2.61 + sign * 0.39,
            z + s * 0.091,
            opening,
            0.016,
            0.015,
          );
        }
        if (s === 1) part(0x415764, x, 2.61, z, 0.034, 0.85, 0.16);
        if (n === 1) {
          part(enamel, x, 1.73, inner, pitch, 0.93, 0.052);
          part(enamel, x, 3.44, inner, pitch, 0.804, 0.052);
          part(steel, x, 2.163, inner, pitch, 0.052, 0.098);
          for (let k = 0; k < 4; k++)
            part(
              0x5b7986,
              x,
              3.08 + k * 0.031,
              inner - s * 0.025,
              opening,
              0.017,
              0.016,
            );
        }
        for (let k = 0; k < 5; k++)
          part(
            chrome,
            x,
            2.294 + k * 0.156,
            z + s * 0.068,
            0.023,
            opening,
            0.023,
            cyl,
            0,
            Math.PI / 2,
          );
        part(
          0x163e66,
          x - pitch / 2,
          1.587,
          z + s * 0.059,
          0.009,
          0.911,
          0.011,
        );
        part(0x28659b, x, 1.363, z + s * 0.059, pitch, 0.017, 0.022);
        if (!low)
          for (let k = 0; k < 10; k++)
            part(
              0x6e9eb9,
              x - 0.88 + k * 0.193,
              1.33,
              z + s * 0.06,
              0.018,
              0.018,
              0.018,
            );
      }
      if (n === 1 && s === 1) {
        finishLabels();
        for (const sign of [-1, 1]) {
          part(cream, sign * 8.8, 2.53, -0.649, 0.074, 2.467, 1.752);
          part(cream, sign * 8.8, 2.53, 1.245, 0.074, 2.467, 0.569);
          part(0x427ba5, sign * 10.669, 2.46, 0.575, 0.074, 2.34, 1.214);
          part(iron, sign * 10.613, 2.746, 0.575, 0.049, 0.628, 0.743, trim);
          part(0x29485e, sign * 10.58, 2.746, 0.575, 0.04, 0.56, 0.686, trim);
          part(steel, sign * 10.56, 2.2, 0.967, 0.047, 0.24, 0.04, cyl);
        }
      }
      for (const a of [-1, 1]) {
        let x = cx + a * 9.42;
        part(blue, cx + a * 10.4, 2.49, z, 0.83, 2.8, 0.12);
        part(blue, x, 3.68, z, 1.28, 0.44, 0.12);
        for (const m of [-1, 1]) {
          part(0x123152, x + m * 0.57, 2.33, z + s * 0.067, 0.061, 2.26, 0.097);
          for (const h of [1.32, 2.08, 3.14])
            part(steel, x + m * 0.57, h, z + s * 0.108, 0.071, 0.057, 0.179);
        }
        for (let l = 0; l < 3; l++)
          part(
            chrome,
            x,
            1.235 + l * 0.022,
            z + s * 0.022,
            1.094,
            0.015,
            0.127,
          );
        if (n !== 1 || s === -1) {
          part(0x173967, x, 2.34, z, 1.23, 2.3, 0.11);
          part(steel, x, 2.77, z + s * 0.051, 0.583, 0.651, 0.045, round);
          part(
            chrome,
            x - 0.392,
            2.167,
            z + s * 0.123,
            0.031,
            0.28,
            0.031,
            cyl,
          );
          for (let k = 0; k < 9; k++)
            part(
              0x0d2b47,
              x,
              1.46 + k * 0.047,
              z + s * 0.077,
              0.684,
              0.021,
              0.026,
            );
          part(iron, x, 2.77, z + s * 0.06, 0.52, 0.6, 0.04, round);
        }
        for (let k = 0; k < 7; k++)
          part(
            iron,
            cx + a * 10.4,
            2.45 + 0.05 * k,
            z + s * 0.08,
            0.54,
            0.024,
            0.03,
          );
        for (const b of [-0.57, 0.57])
          part(chrome, x + b, 2.22, z + s * 0.15, 0.045, 1.96, 0.045, cyl);
        for (let k = 0; k < 3; k++)
          part(chrome, x, 0.53 + k * 0.28, z + s * 0.17, 1.13, 0.06, 0.32);
      }
    }
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        part(
          0x6486a1,
          cx,
          3.956 + j * 0.036,
          side * (1.59 - j * 0.044),
          21.57,
          0.014,
          0.023,
        );
      for (let j = 0; j < 18; j++)
        part(
          0x143862,
          cx - 8.52 + j * 0.995,
          3.53,
          side * 1.642,
          0.008,
          0.706,
          0.014,
        );
    }
    // Blue sleeper shell, pressed waist ribs, ventilators and brake equipment.
    for (let i = 0; i < 9; i++) {
      const x = cx + (i - 4) * pitch;
      part(0x596978, x, 4.309, 0, 0.789, 0.161, 0.652, trim);
      part(0x879398, x, 4.405, 0, 0.853, 0.058, 0.695, trim);
      for (const s of [-1, 1]) {
        part(0x092745, x, 4.323, s * 0.332, 0.643, 0.068, 0.02);
        for (const k of [-1, 1])
          part(0x305b85, x + k * 0.926, 3.526, s * 1.641, 0.014, 0.74, 0.021);
        for (const y of [2.144, 3.05])
          part(0xd1d9c8, x, y, s * 1.651, 1.81, 0.018, 0.02);
        for (const k of [-1, 1])
          part(0x103451, x + k * 0.78, 2.61, s * 1.651, 0.026, 0.956, 0.033);
      }
    }
    for (const sign of [-1, 1]) {
      for (const y of [
        1.223, 1.263, 1.34, 1.417, 1.494, 1.571, 1.648, 1.725, 1.802, 1.879,
        1.956,
      ]) {
        part(
          y < 1.3 ? 0x102339 : 0x205a91,
          cx,
          y,
          sign * 1.638,
          17.57,
          0.028,
          0.034,
        );
      }
      part(0x102435, cx, 1.126, sign * 1.609, 21.46, 0.086, 0.103);
      part(0x7b8991, cx, 0.971, sign * 1.449, 20.89, 0.032, 0.039);
      for (const k of [-1, 1]) {
        part(
          0x303943,
          cx + k * 4.3,
          0.728,
          sign * 1.161,
          0.546,
          1.912,
          0.546,
          cyl,
          0,
          Math.PI / 2,
        );
        for (const a of [-1, 1])
          part(
            0x666970,
            cx + k * 4.3 + a * 0.593,
            0.728,
            sign * 1.161,
            0.572,
            0.074,
            0.572,
            cyl,
            0,
            Math.PI / 2,
          );
      }
      for (let j = 0; j < 6; j++) {
        part(
          0x596372,
          cx + (j - 2.5) * 0.922,
          0.743,
          sign * 1.187,
          0.856,
          0.543,
          0.14,
          trim,
        );
        part(
          0x272e39,
          cx + (j - 2.5) * 0.922,
          0.763,
          sign * 1.267,
          0.473,
          0.061,
          0.045,
        );
      }
    }
    plate("शयनयान", cx + 6.5, 3.515, 1.659, 1.534, 0.274, "#fbc936");
    plate("SLEEPER", cx + 4.55, 3.515, 1.647, 1.41, 0.245, "#fbc936");
    plate(
      "SW   " + (146520 + n),
      cx + 0.43,
      3.52,
      1.648,
      1.382,
      0.23,
      "#e2d49c",
    );
    plate("S" + n, cx - 7, 3.5, 1.65, 0.65, 0.41);
    plate("TUMAKURU   •   TALAGUPPA", cx - 3.4, 3.53, 1.65, 3.9, 0.38);
  }
  function beam(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    parent = train,
  ) {
    const light = new T.Mesh(
      new T.BoxGeometry(w, h, d),
      new T.MeshBasicMaterial({ color }),
    );
    light.position.set(x, y, z);
    parent.add(light);
  }
  function locomotive() {
    electricCab(exterior, low, part, plate, box, trim, cyl);
    // Drawbar and brake connections across the gap to S2.
    part(0x34383c, 33.54, 1.118, 0, 1.55, 0.273, 0.347, trim);
    for (const sign of [-1, 1]) {
      part(
        iron,
        33.48,
        1.238,
        sign * 0.924,
        0.262,
        1.361,
        0.262,
        cyl,
        0,
        Math.PI / 2,
      );
      part(
        iron,
        33.48,
        1.238,
        sign * 0.924,
        0.42,
        0.103,
        0.42,
        cyl,
        0,
        Math.PI / 2,
      );
      part(0x323641, 33.52, 0.88, sign * 0.441, 1.56, 0.073, 0.073);
    }
    bogie(37, true);
    bogie(53, true);
    for (const side of [-1, 1]) {
      // Sill seams, vent slats, step rails and air tanks along the underframe.
      for (const x of [37, 53]) {
        part(iron, x, 0.812, side * 1.43, 3.44, 0.18, 0.145, trim);
        for (const a of [-1.54, 0, 1.54]) {
          part(0x404855, x + a, 0.601, side * 1.439, 0.54, 0.36, 0.15, trim);
          part(
            chrome,
            x + a,
            0.62,
            side * 1.529,
            0.217,
            0.047,
            0.217,
            cyl,
            Math.PI / 2,
          );
          part(
            iron,
            x + a,
            0.62,
            side * 1.562,
            0.112,
            0.037,
            0.112,
            cyl,
            Math.PI / 2,
          );
          for (let r = 0; r < 4; r++)
            part(
              0x596676,
              x + a * 0.56,
              0.51 + r * 0.08,
              side * 1.42,
              0.32,
              0.039,
              0.32,
              cyl,
            );
        }
      }
      part(
        0x343a46,
        45,
        0.691,
        side * 1.376,
        0.392,
        5.33,
        0.392,
        cyl,
        0,
        Math.PI / 2,
      );
      for (let i = 0; i < 4; i++)
        part(
          0x6d7379,
          42.8 + i * 1.45,
          0.691,
          side * 1.376,
          0.421,
          0.06,
          0.421,
          cyl,
          0,
          Math.PI / 2,
        );
    }
    for (let i = 0; i < 4; i++)
      part(iron, 41 + i * 2, 0.61, 0, 1.81, 0.54, 2.52, round);
    for (const x of [-22, 0, 22]) {
      if (low && x === -22) continue;
      if (x !== 0)
        for (let i = 0; i < 9; i++) {
          beam(
            x + (i - 4) * pitch,
            2.6,
            1.18,
            1.48,
            0.834,
            0.04,
            i % 4 ? 0xf5aa5e : 0x4e6274,
          );
        }
    }
  }
  const bridge = new T.Group();
  root.add(bridge);
  function tracks() {
    group = bridge;
    for (let j = -132; j < 181; j += 12) {
      for (const side of [-1, 1]) {
        part(0x592e20, j, -0.43, side * 1.7, 12, 0.44, 0.32);
        part(0x623224, j, -3.2, side * 1.7, 12, 0.35, 0.3);
        for (const d of [-1, 1])
          part(
            0x884732,
            j + 3 * d,
            -1.85,
            side * 1.7,
            6.7,
            0.25,
            0.24,
            box,
            0,
            d * 0.43,
          );
        part(0x4e3331, j, -1.85, side * 1.7, 0.32, 3, 0.29);
        for (const k of [-4, -2, 0, 2, 4, 6])
          part(iron, j + k, 0.47, side * 1.88, 0.042, 1, 0.042);
        part(chrome, j, 0.89, side * 1.88, 12, 0.055, 0.055);
      }
      if (j % 36 === 0) {
        part(0x655949, j, -32, 0, 2.6, 58, 3.9);
        part(0x554940, j, -3.6, 0, 4, 0.91, 4.45);
        wires(j);
      }
    }
    part(iron, 18, 6, 0, 310, 0.028, 0.028);
    for (let i = -135; i < 185; i++)
      part(0x625953, i, 0.01, 0, 0.35, 0.13, 3.4);
    for (const z of [-1.14, 1.14]) part(chrome, 20, 0.1, z, 320, 0.13, 0.13);
  }
  function wires(x: number) {
    part(iron, x, 3, -3, 0.17, 8, 0.17);
    part(iron, x, 6.8, -1, 0.12, 0.14, 4.5);
  }
  function signal() {
    part(iron, 18, 2, 2, 0.13, 5, 0.13);
    part(iron, 18, 4, 2, 0.56, 1.5, 0.4, round);
    part(0xff3030, 18, 4.4, 2.25, 0.32, 0.32, 0.15, hill);
  }
  function station() {
    tracks();
    group = platform;
    signal();
    for (let x = -30; x < 35; x += 9) {
      for (let k = 0; k < 5; k++)
        part(0x884828, x, 1.34, 7 + k * 0.095, 2.5, 0.075, 0.08);
      for (let k = 0; k < 4; k++)
        part(0x884828, x, 1.48 + k * 0.1, 7.43, 2.5, 0.075, 0.08);
      for (const dx of [-1, 1]) part(iron, x + dx, 1.1, 7.18, 0.08, 0.52, 0.47);
    }
    for (let x = -40; x < 40; x += 4)
      part(0xb4ad92, x, 0.9, 5.1, 0.015, 0.008, 5.25);
    plate("TUMAKURU", 6, 3.3, 4, 4, 1);
    part(0x77767a, 0, 0.44, 7, 105, 0.9, 9);
    part(gold, 0, 0.91, 3, 105, 0.03, 0.17);
    for (let i = -40; i < 50; i += 8) {
      wires(i);
      part(iron, i, 3, 9, 0.21, 6, 0.21);
      part(iron, i, 6, 6, 0.2, 0.16, 7);
      part(gold, i, 5.8, 4, 1.45, 0.08, 0.27);
      const lamp = new T.Mesh(
        new T.BoxGeometry(1.32, 0.07, 0.25),
        new T.MeshBasicMaterial({ color: 0xffe2a0 }),
      );
      lamp.position.set(i, 5.73, 4);
      platform.add(lamp);
      if (!low && i >= -16 && i <= 8) {
        const pool = new T.PointLight(0xffbe75, 24, 8);
        pool.position.set(i, 5, 4);
        platform.add(pool);
      }
    }
    part(iron, 0, 6.15, 7, 100, 0.12, 8);
    part(iron, 0, 6, 0, 104, 0.033, 0.033);
  }
  const panorama = new T.TextureLoader().load("/ghats.webp");
  panorama.colorSpace = T.SRGBColorSpace;
  // ghats.webp contains a sun at u=0.68. Fold the horizon
  // at quarter turns so every viewing direction samples only the left half.
  const horizon = new T.SphereGeometry(88, 80, 48);
  const uv = horizon.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) {
    const u = T.MathUtils.euclideanModulo(2 * uv.getX(i), 1);
    uv.setX(i, Math.min(u, 1 - u));
  }
  const view = new T.Mesh(
    horizon,
    new T.MeshBasicMaterial({ map: panorama, side: T.BackSide, fog: false }),
  );
  view.position.y = -1;
  view.scale.y = 0.5;
  root.add(view);
  const mist = new T.Group();
  root.add(mist);
  const wheels: T.Mesh[] = [];
  // Backlit horizon. The sun stays in world space behind the window bars.
  function disc(warm: boolean) {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const ctx = c.getContext("2d")!;
    const fade = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
    for (const [i, color] of (warm
      ? ["#fffddf", "#fff8c6", "#ffbd55bd", "#ff903677", "#ff5a1900"]
      : ["#ffffea", "#faf7da", "#f9e7be8a", "#8fbcff32", "#639fff00"]
    ).entries())
      fade.addColorStop([0, 0.105, 0.114, 0.28, 1][i], color);
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 512, 512);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    const item = new T.Sprite(
      new T.SpriteMaterial({
        map: tex,
        transparent: true,
        fog: false,
        depthWrite: false,
      }),
    );
    root.add(item);
    return item;
  }
  const moon = disc(false),
    sun = disc(true);
  moon.scale.setScalar(45);
  sun.scale.setScalar(24);
  const stars = new T.Group();
  root.add(stars);
  group = stars;
  for (let k = 0; k < (low ? 130 : 360); k++) {
    const a = k * 2.39996,
      scale = 0.02 + 0.052 * Math.cos(a * 11) ** 2;
    part(
      0xb6d9ff,
      44 * Math.sin(a),
      6 + Math.sin(7.77 * k) ** 2 * 22,
      44 * Math.cos(a),
      scale,
      scale,
      scale,
    );
  }
  group = train;

  function scenery() {
    group = land;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "#fffffff0");
    grad.addColorStop(0.12, "#ffcf8d77");
    grad.addColorStop(0.43, "#ffae4630");
    grad.addColorStop(1, "#ff8e2100");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new T.CanvasTexture(canvas);
    function halo(
      x: number,
      y: number,
      z: number,
      size: number,
      parent: T.Group,
    ) {
      const sprite = new T.Sprite(
        new T.SpriteMaterial({
          map: tex,
          blending: T.AdditiveBlending,
          transparent: true,
          depthWrite: false,
        }),
      );
      sprite.position.set(x, y, z);
      sprite.scale.set(size, size, 1);
      parent.add(sprite);
    }
    for (let i = -40; i < 50; i += 8) halo(i, 5.55, 4, 5, platform);
    halo(56.31, 2.17, 0, 2.4, train);
    for (const side of [-1, 1]) halo(56.214, 2.053, side * 1.082, 0.716, train);
    for (let i = -85; i < 125; i += 3) {
      const r = Math.sin(i * 17) ** 2;
      for (const z of [-1, 1]) {
        if (r > 0.6) halo(i, -4 - r * 6, z * (18 + r * 9), 0.8 + r, land);
      }
    }
    for (let n = 0; n < 28; n += low ? 3 : 1) {
      const fog = new T.Sprite(
        new T.SpriteMaterial({
          map: tex,
          opacity: 0.3,
          transparent: true,
          depthWrite: false,
          fog: false,
        }),
      );
      fog.scale.set(52, 22, 1);
      fog.position.set(
        (n % 14) * 11 - 58,
        -11 + Math.sin(n * 17) * 3,
        n < 14 ? -29 : 29,
      );
      mist.add(fog);
    }
  }
  // Keep the engine and adjoining coaches out of the cabin draw batches.
  const exterior = new T.Group();
  train.add(exterior);
  sleeper(0, 1);
  group = exterior;
  sleeper(22, 2);
  if (!low) sleeper(-22, 3);
  locomotive();
  station();
  scenery();
  const size = low ? 128 : 256;
  const pixels = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const uv = (i % size) / size,
      t = Math.floor(i / size) / size;
    const value =
      243 -
      7 * Math.sin(i * 356) -
      49 * Math.pow(Math.max(Math.abs(uv - 0.5), Math.abs(t - 0.5)) * 2, 10) -
      4 * Math.sin(uv * 847);
    pixels.set([value, value, value, 255], i * 4);
  }
  const surface = new T.DataTexture(pixels, size, size);
  surface.magFilter = T.LinearFilter;
  surface.minFilter = T.LinearMipMapLinearFilter;
  surface.generateMipmaps = true;
  surface.needsUpdate = true;
  // Darken seams in local UV space and add fine vinyl grain to the berth cushions.
  const leather = new Uint8Array(pixels.length);
  const grain = new T.DataTexture(leather, size, size);
  grain.magFilter = T.LinearFilter;
  grain.minFilter = T.LinearMipMapLinearFilter;
  grain.generateMipmaps = true;
  for (let i = 0; i < size * size; i++) {
    const u = (i % size) / size,
      v = Math.floor(i / size) / size;
    const edge = Math.min(u, 1 - u, v, 1 - v);
    const value =
      229 +
      12 * Math.sin(i * 81.2 + Math.sin(i * 1.72) * 13) -
      62 * Math.exp(-edge * 19);
    leather.set([value, value, value, 255], i * 4);
  }
  grain.needsUpdate = true;
  for (const [parent, map] of batches)
    for (const [geo, list] of map) {
      const mesh = new T.InstancedMesh(
        geo,
        new T.MeshStandardMaterial({
          map: geo === pad ? grain : surface,
          roughness: geo === pad ? 0.62 : geo === cyl ? 0.32 : 0.51,
          metalness: geo === pad ? 0.035 : geo === cyl ? 0.46 : 0.21,
        }),
        list.length,
      );
      list.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, new T.Color(color));
      });
      parent.add(mesh);
    }
  return {
    updateSky(
      progress: number,
      dawn: number,
      portrait: boolean,
      arrival: number,
      x: number,
    ) {
      sun.position.set(
        -2.75,
        4.24 + 4 * T.MathUtils.smoothstep(progress, 0.53, 0.594),
        26,
      );
      sun.material.opacity = dawn;
      // Frame the solar disc just above the ridge between the window bars.
      view.position.y = -1 - 12 * dawn;
      moon.position.set(5.8, portrait ? 17 : 18, -13);
      moon.material.opacity = arrival;
      stars.position.setX(x);
      stars.visible = progress < 0.2;
      exterior.visible = !low || progress <= 0.332 || progress >= 0.642;
    },
    updateTeam: workshop(train, pitch, low),
    updateCrowd: platformCrowd(platform, low),
    root,
    land,
    platform,
    train,
    view,
    wheels,
    bridge,
    mist,
  };
}
// Scroll fraction, eye, target, field of view, bank in radians
const path = [
  [0, 61.86, 1.79, 6.32, 51.22, 2.28, 0.37, 44, -0.024],
  [0.032, 59.88, 2.24, 6.92, 53, 2.34, 0.43, 53, -0.031],
  [0.069, 41, 5.15, 11, 36, 2.17, 0.77, 66, 0.032],
  [0.106, 5, 2.41, 6.9, 9, 2.46, 1, 61, 0],
  [0.14, -17, 2.18, 6.4, -10, 2.57, 1.55, 64, -0.025],
  [0.22, -11, 2.75, 5.8, -9.4, 2.5, 1.5, 60, 0.02],
  [0.2857, -9.42, 2.56, 3.65, -9.42, 2.61, 1.05, 72, 0],
  [0.33, -9.42, 2.59, 1.35, -9.14, 2.6, 0.53, 76, 0],
  [0.37, -9.28, 2.59, 0.6, -6, 2.51, 0.62, 73, -0.013],
  [0.429, -6.16, 2.49, 0.621, -1, 2.407, 0.611, 77, 0],
  [0.453, -4.44, 2.565, 0.61, -1.94, 2.438, 0.395, 78, 0.012],
  [0.473, -1.91, 2.46, 0.86, -1.956, 2.28, -0.88, 78, 0],
  [0.489, -1.956, 2.405, 0.67, -1.956, 2.302, -0.83, 72, 0],
  [0.505, -1.97, 2.525, 0.52, -1.79, 2.252, -0.77, 78, 0],
  [0.528, 0.08, 2.46, 0.596, 2.51, 2.43, 0.81, 75, 0],
  [0.546, 1.844, 2.455, 0.548, 2.32, 2.409, 1.69, 88, 0.006],
  [0.555, 1.955, 2.487, 0.24, 1.962, 2.54, 1.63, 79, 0],
  [0.573, 1.958, 2.56, 0.931, 1.998, 2.678, 2.77, 62, 0],
  [0.582, 2.06, 2.506, 0.557, 2.66, 2.469, 1.67, 81, 0.008],
  [0.597, 4.37, 2.57, 0.594, 7.023, 2.49, 0.83, 75, 0],
  [0.625, 8.99, 2.58, 0.599, 10.2, 2.55, 0.927, 71, 0],
  [0.643, 9.42, 2.62, 0.95, 9.42, 2.62, 3, 74, 0],
  [0.666, 9.42, 2.6, 3.35, 10.36, 2.65, 4, 75, -0.04],
  [0.694, 10.5, 4.15, 9.8, 21, 2.43, 0.8, 71, -0.08],
  [0.735, 16, 8.4, 23, 29, 1.8, 0, 49, -0.045],
  [0.79, 44, 5.45, 15, 38, 2, 0, 60, 0.03],
  [0.857, 63, 2.7, 7.4, 54, 2.42, 0, 55, 0.025],
  [0.898, 58, 5.35, 11, 51, 2, 0, 63, 0.04],
  [0.938, 37, 3.68, 7, 25, 2.35, 0, 65, 0.015],
  [1, 16, 2.58, 6, 10, 2.48, 1, 63, 0],
];
function sample(t: number) {
  const i = Math.max(
      1,
      path.findIndex((k) => k[0] >= t),
    ),
    a = path[i - 1],
    b = path[i];
  const x = (t - a[0]) / (b[0] - a[0]),
    before = path[Math.max(0, i - 2)],
    after = path[Math.min(path.length - 1, i + 1)];
  return a.map((v, j) => {
    const diff = b[j] - v;
    const tangent = (d: number, span: number) =>
      diff * d <= 0
        ? 0
        : Math.sign(d) *
          Math.min(Math.abs(diff) * 1.6, (Math.abs(d) * (b[0] - a[0])) / span);
    const m = tangent(v - before[j], a[0] - before[0]),
      n = tangent(after[j] - b[j], after[0] - b[0]);
    return v + diff * x * x * (3 - 2 * x) + x * (1 - x) * ((1 - x) * m - x * n);
  });
}
function Ride({
  progress,
  readProgress,
  focus,
  low,
}: {
  progress: number;
  readProgress: () => number;
  focus: number;
  low: boolean;
}) {
  const scene = useMemo(() => build(low), [low]);
  const setFrameloop = useThree((state) => state.setFrameloop);
  useEffect(() => {
    let timer: number | undefined;
    function depart() {
      setFrameloop("never");
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setFrameloop("always"), 3000);
    }
    window.addEventListener("booking-start", depart);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("booking-start", depart);
    };
  }, [setFrameloop]);
  useEffect(
    () => () => {
      scene.root.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Sprite) {
          o.geometry.dispose();
          o.material.map?.dispose();
          o.material.dispose();
          if (o instanceof T.InstancedMesh) o.dispose();
        }
      });
    },
    [scene],
  );
  const daylight = T.MathUtils.smoothstep(progress, 0.465, 0.598);
  const drift = useRef({ x: 0, y: 0, d: 0 });
  useEffect(() => {
    function look(e: PointerEvent) {
      if (e.pointerType === "mouse") {
        drift.current.x = e.clientX / innerWidth - 0.5;
        drift.current.y = e.clientY / innerHeight - 0.5;
      }
    }
    addEventListener("pointermove", look);
    return () => removeEventListener("pointermove", look);
  }, []);
  const frustum = useMemo(() => new T.Frustum(), []);
  const projection = useMemo(() => new T.Matrix4(), []);
  const key = useRef<T.PointLight>(null);
  const fill = useRef<T.PointLight>(null);
  const position = useRef(readProgress());
  const pan = useRef(new T.Vector2());
  useFrame(({ camera, clock, size }, dt) => {
    const target = readProgress();
    position.current =
      !low || target === 1 || Math.abs(target - position.current) < 0.00003
        ? target
        : T.MathUtils.damp(position.current, target, 17, Math.min(dt, 0.08));
    const ride = position.current;
    const v = sample(ride);
    const arrival = 1 - T.MathUtils.smoothstep(ride, 0, 0.082);
    const portrait = size.width < size.height;
    if (portrait) {
      v[4] += arrival * 4.13;
      v[5] -= arrival * 1.78;
      v[1] += arrival * 2.12;
      v[7] += arrival * 5;
      // Frame the platform above the coach selector, then look across the aisle.
      const station =
        T.MathUtils.smoothstep(ride, 0.093, 0.136) *
        (1 - T.MathUtils.smoothstep(ride, 0.18, 0.245));
      v[3] += station * 1.35;
      v[5] -= station * 1.52;
      const aisle =
        T.MathUtils.smoothstep(ride, 0.36, 0.42) *
        (1 - T.MathUtils.smoothstep(ride, 0.435, 0.471));
      v[6] -= aisle * 0.58;
      v[7] += aisle * 8;
      const crossing =
        T.MathUtils.smoothstep(ride, 0.67, 0.711) *
        (1 - T.MathUtils.smoothstep(ride, 0.757, 0.805));
      v[4] += crossing * 6;
      v[3] += crossing * 5;
      v[5] -= crossing * 2.2;
      v[8] *= 0.52;
    }
    const dawn =
      T.MathUtils.smoothstep(ride, 0.49, 0.555) *
      (1 - T.MathUtils.smoothstep(ride, 0.617, 0.71));
    scene.updateSky(ride, dawn, portrait, arrival, v[1]);
    const moving =
      arrival * 0.64 +
      T.MathUtils.smoothstep(ride, 0.36, 0.46) *
        (1 - T.MathUtils.smoothstep(ride, 0.87, 0.95));
    drift.current.d += moving * Math.min(dt, 0.06) * 9;
    const travel = drift.current.d + ride * 114;
    scene.bridge.position.setX(-(travel % 36));
    scene.land.position.setX(-travel % 21);
    scene.mist.position.setY(-100 * (1 - daylight));
    scene.mist.position.setX(9 * Math.sin(clock.elapsedTime * 0.13));
    scene.view.position.setX(v[1]);
    scene.view.material.color.setRGB(
      0.025 + 0.975 * daylight,
      0.045 + 0.955 * daylight,
      0.11 + 0.89 * daylight,
    );
    // Rotate the mesh so the crop remains intact even on long or repeated rides.
    scene.view.rotation.set(
      0,
      1 - Math.PI * (-0.25 + ride * 0.5 + drift.current.d * 0.0005),
      0,
    );
    scene.wheels.forEach((w) => w.rotation.set(Math.PI / 2, -travel / 0.49, 0));
    scene.train.position.setY(0.008 * moving * Math.sin(clock.elapsedTime * 6));
    scene.platform.position.setX(
      -130 * T.MathUtils.smoothstep(ride, 0.36, 0.49) +
        260 * T.MathUtils.smoothstep(ride, 0.86, 0.89) -
        130 * T.MathUtils.smoothstep(ride, 0.937, 1),
    );
    scene.platform.position.setY(ride < 0.5 || ride > 0.934 ? 0 : -180);
    if (ride < 0.113)
      scene.platform.position.setX(
        -130 * (1 - T.MathUtils.smoothstep(ride, 0.069, 0.113)),
      );
    pan.current.x = T.MathUtils.damp(pan.current.x, drift.current.x, 4, dt);
    pan.current.y = T.MathUtils.damp(pan.current.y, drift.current.y, 4, dt);
    camera.position.set(
      v[1] + arrival * 0.24 * Math.sin(clock.elapsedTime * 0.51),
      v[2] + 0.014 * Math.sin(clock.elapsedTime * 1.5),
      v[3],
    );
    if (size.width < size.height)
      camera.position.z +=
        0.54 *
        T.MathUtils.smoothstep(ride, 0.457, 0.473) *
        (1 - T.MathUtils.smoothstep(ride, 0.505, 0.525));
    camera.lookAt(v[4], v[5], v[6]);
    camera.rotateY(-pan.current.x * (0.29 - 0.22 * arrival));
    camera.rotateX(-pan.current.y * (0.21 - 0.15 * arrival));
    camera.rotateZ(v[8] - 0.01 * pan.current.x);
    if (camera instanceof T.PerspectiveCamera)
      camera.fov = v[7] + (size.width < size.height ? 11 : 0);
    camera.zoom = T.MathUtils.damp(camera.zoom, focus === -1 ? 1 : 1.55, 8, dt);
    if (focus >= 0) camera.rotateY((2.5 - focus) * 0.095 * (camera.zoom - 1));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    if (low)
      frustum.setFromProjectionMatrix(
        projection.multiplyMatrices(
          camera.projectionMatrix,
          camera.matrixWorldInverse,
        ),
      );
    scene.updateTeam(
      clock.elapsedTime,
      low ? frustum : undefined,
      Math.abs(v[1]) < 35,
    );
    scene.updateCrowd(
      clock.elapsedTime,
      low ? frustum : undefined,
      Math.abs(scene.platform.position.x - v[1]) < 60 &&
        scene.platform.position.y === 0,
    );
    // Keep the same shader program throughout the mobile ride.
    if (key.current && fill.current) {
      const cab = T.MathUtils.smoothstep(v[1], 34, 51);
      const outdoor = T.MathUtils.smoothstep(v[3], 1.6, 5);
      key.current.position.set(
        T.MathUtils.lerp(v[1] + 1, 58, cab),
        3.42 + outdoor * 0.9,
        0.5 + outdoor * 3.1,
      );
      key.current.intensity = 5 + outdoor * 9 + cab * 4;
      fill.current.position.set(
        T.MathUtils.lerp(v[1] - 3, 49, cab),
        3.4 + outdoor * 2,
        0.6 + outdoor * 4,
      );
      fill.current.intensity = 5 + cab * 42;
    }
  });
  const sky = new T.Color("#081831")
    .lerp(new T.Color("#ffc58a"), daylight)
    .lerp(new T.Color("#b4d9e6"), daylight ** 4);
  return (
    <>
      <color attach="background" args={[sky]} />
      <fog attach="fog" args={[sky, 9, 58 + daylight * 46]} />
      <hemisphereLight
        intensity={2.0 + daylight * 0.22}
        groundColor="#abb3bd"
      />
      <directionalLight
        color={daylight > 0.5 ? "#ffe3bc" : "#aacaff"}
        position={[5, 8, 3]}
        intensity={1.2 + daylight * 1.65}
      />
      {low ? (
        <>
          <pointLight ref={key} color="#ffdcac" distance={13} />
          <pointLight ref={fill} color="#abcfff" distance={17} />
        </>
      ) : (
        <>
          {[-8, -3, 2, 7].map((x) => (
            <pointLight
              key={x}
              position={[x, 3.361, 0.598]}
              color="#ffdcac"
              intensity={4.9}
              distance={5}
            />
          ))}
          {progress > 0.38 && progress < 0.61 && (
            <pointLight
              position={[-1.956, 2.4, -0.56]}
              color="#8feaff"
              intensity={0.36}
              distance={1.63}
            />
          )}
          {progress < 0.1 && (
            <>
              <pointLight
                color="#ffac52"
                position={[56.96, 1.91, -0.12]}
                distance={3.7}
                intensity={0.58}
              />
              <pointLight
                color="#94b1db"
                position={[56, 0.79, 3.1]}
                distance={6}
                intensity={5.4}
              />
              <pointLight
                color="#ffca94"
                position={[58, 4.8, 4.1]}
                distance={13}
                intensity={18}
              />
              <pointLight
                color="#84adff"
                position={[49, 6, 5]}
                intensity={47}
                distance={17}
              />
            </>
          )}
          {progress > 0.49 && progress < 0.65 && (
            <pointLight
              position={[1.85, 2.8, 1.35]}
              color="#ff993f"
              intensity={2.1}
              distance={4.1}
            />
          )}
        </>
      )}
      <primitive object={scene.root} />
      {!low && <AdaptiveDpr />}
    </>
  );
}
function lightweight() {
  return (
    innerWidth < 800 ||
    matchMedia("(pointer: coarse)").matches ||
    navigator.hardwareConcurrency <= 4
  );
}

export default function World({
  progress,
  readProgress,
  focus,
  fail,
}: {
  progress: number;
  readProgress: () => number;
  focus: number;
  fail: () => void;
}) {
  const low = useMemo(() => lightweight(), []);
  const recovery = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(recovery.current), []);
  return (
    <Canvas
      frameloop={progress === 1 ? "demand" : "always"}
      dpr={[1, low ? 1.75 : 1.5]}
      gl={{ antialias: !low, alpha: false }}
      camera={{ fov: 67, near: 0.025, far: 190 }}
      fallback={<span />}
      onCreated={({ gl, invalidate }) => {
        gl.domElement.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
          clearTimeout(recovery.current);
          recovery.current = window.setTimeout(fail, 5000);
        });
        gl.domElement.addEventListener("webglcontextrestored", () => {
          clearTimeout(recovery.current);
          invalidate();
        });
      }}
    >
      <Ride
        readProgress={readProgress}
        focus={focus}
        progress={progress}
        low={low}
      />
    </Canvas>
  );
}
