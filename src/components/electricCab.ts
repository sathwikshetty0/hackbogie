import * as T from "three";

// The body and eaves follow the same rounded plan. Wrapping the UVs around
// the corners keeps the painted stripe continuous across the cab.
function shell(parent: T.Group, low: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = low ? 2048 : 4096;
  canvas.height = low ? 256 : 512;
  const c = canvas.getContext("2d")!;
  c.scale(canvas.width / 4096, canvas.height / 512);
  let seed = 314159;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const gradient = c.createLinearGradient(0, 0, 0, 512);
  for (const [y, color] of [
    [0, "#535457"],
    [0.09, "#9d9586"],
    [0.156, "#716f69"],
    [0.17, "#d8d4bf"],
    [0.22, "#fffbea"],
    [0.602, "#f1ebd9"],
    [0.626, "#c9c3ae"],
    [0.632, "#bf3118"],
    [0.649, "#f14b23"],
    [0.739, "#d73318"],
    [0.747, "#952310"],
    [0.752, "#fff9e2"],
    [0.91, "#d9d1bc"],
    [1, "#887f70"],
  ] as const)
    gradient.addColorStop(y, color);
  c.fillStyle = gradient;
  c.fillRect(0, 0, 4096, 512);
  // Runoff streaks, panel wear, lower-body road dust and fastener shadows.
  for (let i = 0; i < 3400; i++) {
    const x = 4096 * rand(),
      y = rand() < 0.65 ? 80 : rand() * 490;
    const len = 14 + rand() * 179,
      g = c.createLinearGradient(0, y, 0, y + len);
    g.addColorStop(0, "rgba(53,37,29," + (0.015 + rand() * 0.12) + ")");
    g.addColorStop(1, "rgba(58,52,41,0)");
    c.fillStyle = g;
    c.fillRect(x, y, rand() * 3 + 0.5, len);
  }
  for (let i = 0; i < 72000; i++) {
    const y = rand() * 512;
    c.fillStyle = rand() < 0.75 ? "#4b3e2c" : "#fff";
    c.globalAlpha = (0.04 + rand() * 0.24) * (y > 440 ? 1 : 0.52);
    c.fillRect(rand() * 4096, y, rand() * 3 + 0.4, rand() * 2 + 0.5);
  }
  c.globalAlpha = 1;
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const positions: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  const profile = [
    [1.355, 0],
    [1.405, 0.018],
    [3.785, 0.018],
    [3.83, 0],
    [3.89, -0.047],
    [4.07, -0.61],
    [4.126, -0.86],
    [4.145, -1.28],
  ];
  const steps = 9,
    N = 4 * (steps + 1);
  for (const [row, [y, inset]] of profile.entries()) {
    for (let corner = 0; corner < 4; corner++) {
      const sx = corner === 0 || corner === 3 ? 1 : -1,
        sz = corner < 2 ? 1 : -1;
      const r = Math.min(0.282, 1.58 + inset);
      for (let j = 0; j <= steps; j++) {
        const a = (corner + j / steps) * Math.PI * 0.5;
        const x = 45 + sx * (11 + inset - r) + r * Math.cos(a);
        const z = sz * (1.58 + inset - r) + r * Math.sin(a);
        const start = [0, 0.435, 0.5, 0.935][corner];
        positions.push(x, y, z);
        uv.push(start + (0.01 * j) / steps, (y - 1.355) / 2.79);
      }
    }
    positions.push(
      ...positions.slice(row * (N + 1) * 3, row * (N + 1) * 3 + 3),
    );
    uv.push(1, (y - 1.355) / 2.79);
    for (let j = 0; row && j < N; j++) {
      const b = row * (N + 1) + j,
        a = b - N - 1;
      indices.push(a, b, b + 1, a, b + 1, a + 1);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  parent.add(
    new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({
        map,
        metalness: 0.19,
        roughness: 0.43,
        side: T.DoubleSide,
      }),
    ),
  );
}
type Part = (
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  g?: T.BufferGeometry,
  rx?: number,
  rz?: number,
) => void;
type Plate = (
  label: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  bg?: string,
) => T.Mesh;
export function electricCab(
  train: T.Group,
  low: boolean,
  part: Part,
  plate: Plate,
  box: T.BufferGeometry,
  trim: T.BufferGeometry,
  cyl: T.BufferGeometry,
) {
  shell(train, low);
  const black = 0x111922,
    slate = 0x303944,
    steel = 0x90969b,
    rust = 0x875433,
    red = 0xbd321e,
    ivory = 0xece5d1;
  const disc = (
    x: number,
    y: number,
    z: number,
    d: number,
    length: number,
    color: number,
  ) => part(color, x, y, z, d, length, d, cyl, 0, Math.PI / 2);
  const face = (
    label: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg: string,
  ) => {
    const m = plate(label, x, y, z, w, h, bg);
    m.rotation.y = Math.PI / 2;
    return m;
  };
  const nose = document.createElement("canvas");
  nose.width = 1536;
  nose.height = 512;
  const c = nose.getContext("2d")!;
  c.fillStyle = "#181919";
  c.font = "bold 94px Arial";
  c.textAlign = "center";
  c.fillText("WAP-7", 238, 473);
  c.fillText("37027", 1286, 473);
  c.font = "bold 39px Arial";
  c.fillText("SWR", 768, 468);
  c.fillStyle = "#ff8d24";
  c.fillRect(279, 134, 305, 55);
  c.fillStyle = "#fff";
  c.fillRect(279, 189, 305, 55);
  c.fillStyle = "#118047";
  c.fillRect(279, 244, 305, 55);
  c.strokeStyle = "#10297f";
  c.lineWidth = 3;
  c.beginPath();
  c.arc(431, 216, 25, 0, Math.PI * 2);
  c.stroke();
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    c.beginPath();
    c.moveTo(431, 216);
    c.lineTo(431 + 24 * Math.cos(a), 216 + 24 * Math.sin(a));
    c.stroke();
  }
  const markings = new T.CanvasTexture(nose);
  markings.colorSpace = T.SRGBColorSpace;
  markings.anisotropy = 4;
  const print = new T.Mesh(
    new T.PlaneGeometry(2.69, 1.17),
    new T.MeshBasicMaterial({
      map: markings,
      transparent: true,
      depthWrite: false,
    }),
  );
  print.position.set(56.026, 2.056, 0);
  print.rotation.y = Math.PI / 2;
  train.add(print);
  // Windshield reflections, cab lights, console and shadow of the driving desk.
  const pane = document.createElement("canvas");
  pane.width = 512;
  pane.height = 384;
  const g = pane.getContext("2d")!,
    sky = g.createLinearGradient(0, 0, 64, 384);
  sky.addColorStop(0, "#020b13");
  sky.addColorStop(0.35, "#29445b");
  sky.addColorStop(0.7, "#142936");
  sky.addColorStop(1, "#0a121a");
  g.fillStyle = sky;
  g.fillRect(0, 0, 512, 384);
  const light = g.createRadialGradient(336, 74, 0, 336, 74, 205);
  light.addColorStop(0, "#ffd68c9c");
  light.addColorStop(1, "#ff962300");
  g.fillStyle = light;
  g.fillRect(0, 0, 512, 384);
  g.fillStyle = "#09151b";
  g.fillRect(0, 307, 512, 77);
  g.fillRect(165, 274, 212, 40);
  g.fillStyle = "#f7c884";
  g.fillRect(277, 62, 126, 6);
  for (let j = 0; j < 13; j++) {
    g.fillStyle = j % 3 ? "#49cad9" : "#ffc14c";
    g.fillRect(182 + j * 13, 291, 7, 4);
  }
  g.fillStyle = "#baddff30";
  g.beginPath();
  g.moveTo(28, 0);
  g.lineTo(201, 0);
  g.lineTo(424, 384);
  g.lineTo(291, 384);
  g.fill();
  const glass = new T.CanvasTexture(pane);
  glass.colorSpace = T.SRGBColorSpace;
  // The central dual sealed-beam housing sits over the waist stripe.
  part(black, 56.065, 2.17, 0, 0.129, 0.393, 0.626, trim);
  part(steel, 56.132, 2.17, 0, 0.025, 0.338, 0.576, trim);
  part(black, 56.148, 2.17, 0, 0.021, 0.306, 0.55, trim);
  const lens = new T.CircleGeometry(0.098, 32);
  const glow = new T.MeshBasicMaterial({ color: 0xfff8ce });
  const polished = 0xbcc4ba;
  part(slate, 56.025, 1.252, 0, 0.14, 0.342, 3.14, trim);
  part(black, 56.105, 1.38, 0, 0.098, 0.08, 3.14);
  part(steel, 56.126, 1.408, 0, 0.06, 0.023, 3.078);
  part(black, 56.1, 1.24, 0, 0.32, 0.424, 0.57, trim);
  part(0x3d3831, 56.334, 1.209, 0, 0.33, 0.242, 0.32, trim);
  part(slate, 56.512, 1.23, 0.054, 0.19, 0.302, 0.279, trim);
  part(black, 56.584, 1.228, -0.041, 0.092, 0.142, 0.176);
  for (const side of [-1, 1]) {
    const z = side * 0.709;
    part(0x716f65, 56.035, 3.185, z, 0.086, 1.057, 1.284, trim);
    part(black, 56.078, 3.185, z, 0.058, 1.005, 1.232, trim);
    const window = new T.Mesh(
      new T.PlaneGeometry(1.155, 0.891),
      new T.MeshBasicMaterial({ map: glass }),
    );
    window.rotation.y = Math.PI / 2;
    window.position.set(56.113, 3.191, z);
    train.add(window);
    part(
      black,
      56.126,
      3.042,
      z + 0.084 * side,
      0.027,
      0.715,
      0.035,
      box,
      side * 0.36,
    );
    part(
      black,
      56.13,
      3.277,
      z - 0.044 * side,
      0.031,
      0.476,
      0.037,
      box,
      side * 0.73,
    );
    for (const k of [-1, 1]) {
      part(
        steel,
        56.187,
        3.187 + k * 0.385,
        z,
        0.026,
        1.222,
        0.026,
        cyl,
        Math.PI / 2,
      );
      part(steel, 56.186, 3.19, z + k * 0.6, 0.026, 0.858, 0.026, cyl);
      part(black, 56.141, 2.712, z + k * 0.415, 0.075, 0.07, 0.115);
    }
    for (let i = -7; i <= 7; i++)
      part(0x78828a, 56.177, 3.192, z + i * 0.077, 0.014, 0.946, 0.014, cyl);
    part(slate, 56.11, 3.74, z, 0.224, 0.052, 1.334, trim);
    part(steel, 56.208, 3.763, z, 0.029, 0.017, 1.306);
    // Top handrail and four standoffs.
    part(
      steel,
      56.11,
      2.593,
      side * 0.631,
      0.029,
      1.263,
      0.029,
      cyl,
      Math.PI / 2,
    );
    part(steel, 56.11, 2.094, side * 1.26, 0.03, 1.013, 0.03, cyl);
    for (const y of [1.603, 2.584])
      part(slate, 56.068, y, side * 1.26, 0.119, 0.045, 0.054);
    part(slate, 56.074, 2.58, side * 0.452, 0.135, 0.038, 0.038);
    for (const [dx, d, col] of [
      [0.17, 0.261, slate],
      [0.191, 0.224, polished],
      [0.206, 0.197, black],
    ])
      disc(56 + dx, 2.17, 0.137 * side, d, 0.022, col);
    const lamp = new T.Mesh(lens, glow);
    lamp.rotation.y = Math.PI / 2;
    lamp.position.set(56.221, 2.17, 0.137 * side);
    train.add(lamp);
    // Soft edge falloff along each headlight beam in the night mist.
    const throwLight = new T.Mesh(
      new T.CylinderGeometry(0.82, 0.1, 7.6, 32, 1, true),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader: `varying float power;
        void main(){
          vec4 point=modelViewMatrix*vec4(position,1.);
          float facing=dot(normalize(normalMatrix*normal),normalize(-point.xyz));
          power=pow(1.-uv.y,2.)*smoothstep(0.,.65,facing);
          gl_Position=projectionMatrix*point;
        }`,
        fragmentShader: `varying float power;
        void main(){gl_FragColor=vec4(1.,.82,.51,power*.18);}`,
      }),
    );
    throwLight.rotation.z = -Math.PI / 2 - 0.074;
    throwLight.position.set(60.01, 1.888, side * 0.137);
    train.add(throwLight);
    part(black, 56.069, 2.145, 1.082 * side, 0.098, 0.43, 0.216, trim);
    for (const k of [-1, 1]) {
      const y = 2.147 + k * 0.094;
      disc(56.127, y, 1.082 * side, 0.17, 0.034, steel);
      disc(56.152, y, 1.082 * side, 0.13, 0.022, k === 1 ? 0x9c261c : 0xffe8be);
    }
    // Flanged buffer shafts, spring sleeves, rubber faces and air hoses.
    const bz = side * 0.937;
    part(black, 56.13, 1.208, bz, 0.112, 0.444, 0.494, trim);
    for (const d of [-1, 1])
      for (const k of [-1, 1])
        disc(56.198, 1.208 + 0.166 * k, bz + d * 0.188, 0.043, 0.042, steel);
    for (let i = 0; i < 6; i++)
      disc(
        56.196 + i * 0.049,
        1.196,
        bz,
        0.322 - i * 0.012,
        0.046,
        i % 2 ? slate : black,
      );
    disc(56.476, 1.196, bz, 0.49, 0.09, steel);
    disc(56.535, 1.196, bz, 0.465, 0.067, 0x22252a);
    disc(56.57, 1.196, bz, 0.36, 0.01, 0x161a20);
    part(red, 56.178, 1.041, side * 0.483, 0.116, 0.106, 0.092);
    const hose = new T.CatmullRomCurve3(
      [
        [56.18, 1.04, 0.49],
        [56.41, 0.785, 0.49],
        [56.4, 0.55, 0.349],
        [56.3, 0.65, 0.237],
        [56.25, 1.024, 0.184],
      ].map(([x, y, v]) => new T.Vector3(x, y, v * side)),
    );
    train.add(
      new T.Mesh(
        new T.TubeGeometry(hose, 22, 0.031, 7, false),
        new T.MeshStandardMaterial({ color: 0x171b21 }),
      ),
    );
    part(rust, 56.422, 0.772, side * 0.48, 0.08, 0.081, 0.08);
    // Air horns
    const horn = new T.Mesh(
      new T.CylinderGeometry(0.095, 0.031, 0.39, 18),
      new T.MeshStandardMaterial({
        color: 0x384049,
        metalness: 0.5,
        roughness: 0.4,
      }),
    );
    horn.rotation.z = -Math.PI / 2;
    horn.position.set(55.57, 4.158, side * 0.677);
    train.add(horn);
    disc(55.771, 4.158, side * 0.677, 0.151, 0.014, black);
    part(slate, 55.481, 4.018, side * 0.677, 0.083, 0.22, 0.098);
  }
  part(black, 55.922, 4.04, 0, 0.329, 0.299, 1.193, trim);
  face("HACK BOGIE", 56.09, 4.042, 0, 1.136, 0.244, "#ffbb2d");
  for (let j = 0; j < 6; j++)
    part(0x384048, 56.056, 0.362 + j * 0.112, 0, 0.122, 0.042, 2.794);
  for (let j = -9; j <= 9; j++)
    part(0x232833, 56.128, 0.618, j * 0.146, 0.068, 0.609, 0.025);
  for (let j = -7; j <= 7; j++)
    disc(56.113, 1.301, j * 0.189, 0.04, 0.033, steel);
  part(slate, 45, 1.135, 0, 22, 0.468, 3.194, trim);
  part(steel, 45, 4.127, 0, 19.526, 0.066, 0.69);
  part(0x42494f, 55.335, 4.047, 0, 1.036, 0.286, 0.808, trim);
  part(0x626867, 55.518, 4.174, 0, 0.709, 0.108, 0.737, trim);
  // Recessed intake panels, service doors, roof insulators and ladder steps.
  for (const s of [-1, 1]) {
    for (const end of [-1, 1]) {
      const x = 45 + end * 9.695,
        door = 45 + end * 8.155;
      part(black, x, 3.187, s * 1.595, 1.499, 0.994, 0.08, trim);
      part(0x1e3e55, x, 3.187, s * 1.635, 1.377, 0.877, 0.025, trim);
      part(steel, x, 3.192, s * 1.656, 0.029, 0.91, 0.032);
      part(slate, x, 3.717, s * 1.64, 1.57, 0.064, 0.218);
      part(slate, door, 2.615, s * 1.601, 0.945, 2.314, 0.042);
      part(ivory, door, 2.615, s * 1.629, 0.874, 2.258, 0.023);
      part(black, door, 3.161, s * 1.648, 0.711, 0.788, 0.02, trim);
      part(0x25445c, door, 3.161, s * 1.667, 0.641, 0.711, 0.02, trim);
      part(red, door, 2.218, s * 1.647, 0.873, 0.319, 0.021);
      for (const k of [-1, 1]) {
        part(
          polished,
          door + k * 0.471,
          2.092,
          s * 1.738,
          0.036,
          1.792,
          0.036,
          cyl,
        );
        for (const y of [1.208, 2.97])
          part(slate, door + k * 0.471, y, s * 1.673, 0.058, 0.055, 0.181);
      }
      for (let j = 0; j < 5; j++)
        part(steel, door, 0.457 + j * 0.212, s * 1.665, 0.777, 0.048, 0.152);
      for (let j = 0; j < 5; j++)
        part(slate, door, 1.591 + j * 0.069, s * 1.645, 0.573, 0.019, 0.022);
      part(slate, door + 0.269, 2.532, s * 1.683, 0.126, 0.049, 0.062);
      for (let k = 0; k < 6; k++)
        part(0x88877a, x, 1.648 + k * 0.043, s * 1.609, 1.45, 0.018, 0.024);
    }
    for (let j = 0; j < 6; j++) {
      const x = 38.89 + j * 2.44;
      part(steel, x, 3.295, s * 1.597, 2.244, 0.876, 0.046, trim);
      part(black, x, 3.295, s * 1.622, 2.17, 0.814, 0.032);
      for (let k = 0; k < 12; k++)
        part(
          0x47505b,
          x,
          2.953 + k * 0.062,
          s * 1.647,
          2.137,
          0.021,
          0.04,
          box,
          -s * 0.35,
        );
      for (const k of [-1, 0, 1])
        part(0x82837d, x + k * 0.58, 3.299, s * 1.659, 0.025, 0.814, 0.025);
      part(0x9c978b, x + 1.19, 2.068, s * 1.601, 0.013, 1.358, 0.012);
    }
    for (let j = 0; j < 7; j++)
      part(0xa29e91, 45, 1.504 + j * 0.061, s * 1.602, 15, 0.024, 0.024);
    for (const x of [38, 41, 47, 49, 51, 52]) {
      part(slate, x, 4.186, s * 0.58, 0.113, 0.432, 0.113, cyl);
      for (let j = 0; j < 6; j++)
        part(
          0x814733,
          x,
          4.127 + j * 0.047,
          s * 0.58,
          0.211,
          0.027,
          0.211,
          cyl,
        );
    }
    part(rust, 45, 4.427, s * 0.58, 14, 0.031, 0.032);
    for (let j = 0; j < 4; j++)
      part(0x6a7177, 43 + j * 1.26, 4.109, s * 0.541, 1.18, 0.112, 0.941, trim);
    for (let j = 0; j < 6; j++)
      part(black, 44.9, 4.172, s * (0.21 + j * 0.126), 4.82, 0.014, 0.041);
  }
  plate("INDIAN RAILWAYS", 45, 2.221, 1.62, 7.8, 0.309, "#ed5827");
  plate("37027", 54.696, 2.026, 1.616, 1.013, 0.249, "#e9dfc8");
  plate("WAP-7", 54.696, 2.61, 1.616, 0.754, 0.19, "#f7edd8");
  // Articulated current collector and a folded spare.
  for (const [x, direction, height] of [
    [50, -1, 0.78],
    [39, 1, 0.125],
  ]) {
    const run = height > 0.2 ? 1.29 : 1.8,
      len = Math.hypot(height, run);
    part(slate, x, 4.394, 0, 2.49, 0.123, 1.55);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 2; j++)
        part(
          0x474953,
          x + (direction * run) / 2,
          4.423 + height * (j + 0.5),
          side * 0.479,
          len,
          0.058,
          0.057,
          box,
          0,
          direction * (j ? -1 : 1) * Math.atan2(height, run),
        );
      part(
        black,
        x + direction * run,
        4.423 + height,
        side * 0.479,
        0.14,
        0.107,
        0.14,
        cyl,
        Math.PI / 2,
      );
      part(
        slate,
        x,
        4.443 + 2 * height,
        side * 1.127,
        0.046,
        0.05,
        0.39,
        box,
        side * 0.45,
      );
    }
    part(slate, x, 4.423 + 2 * height, 0, 0.158, 0.077, 2.02);
  }
}
