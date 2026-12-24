import { RoundedBoxGeometry } from "./rounded.js";

// Đơn vị cục bộ theo từng sản phẩm, dùng để so sánh hình dáng.
const T = globalThis.THREE;
const white = 0xf4f6f9,
  gray = 0x9ba8b4,
  black = 0x17232d;
function part(g, geometry, color, x, y, z, shine = 0.43) {
  const m = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({ color, roughness: shine }),
  );
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
function box(g, x, y, z, w, h, d, color, r = 0.025) {
  const geometry = r
    ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2))
    : new T.BoxGeometry(w, h, d);
  return part(g, geometry, color, x, y, z);
}
function cylinder(g, x, y, z, r, h, color) {
  return part(g, new T.CylinderGeometry(r, r, h, 32), color, x, y, z);
}
function panel(g, value, x, y, z, width, height, color = "#ffffff") {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = color;
  ctx.font = "bold 65px Arial";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText(value, 256, 50, 500);
  const map = new T.CanvasTexture(canvas);
  map.encoding = T.sRGBEncoding;
  const obj = new T.Mesh(
    new T.PlaneGeometry(width, height),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  obj.position.set(x, y, z);
  g.add(obj);
}
function bottle(g, x, z, h, cap = 0x563580, r = 0.17) {
  cylinder(g, x, h * 0.395, z, r, h * 0.79, 0xe6e9eb);
  part(
    g,
    new T.CylinderGeometry(r * 0.68, r, h * 0.09, 32),
    0xe6e9eb,
    x,
    h * 0.832,
    z,
  );
  cylinder(g, x, h * 0.91, z, r * 0.68, h * 0.14, white);
  cylinder(g, x, h * 0.956, z, r * 0.76, h * 0.1, 0xd4dbe0);
  cylinder(g, x, h * 0.39, z, r + 0.002, h * 0.47, white);
  cylinder(g, x, h * 0.58, z, r + 0.006, h * 0.11, cap);
  for (let i = 0; i < 3; i++)
    box(
      g,
      x,
      h * (0.46 - i * 0.065),
      z + r + 0.005,
      r * 1.3,
      h * 0.018,
      0.003,
      gray,
      0,
    );
  for (let i = 0; i < 24; i++)
    box(
      g,
      x + r * 0.76 * Math.cos((i * Math.PI) / 12),
      h * 0.95,
      z + r * 0.76 * Math.sin((i * Math.PI) / 12),
      0.009,
      0.07 * h,
      0.009,
      0xdadfe5,
      0,
    );
}
function pack(g, x, z, code, color) {
  box(g, x, 0.55, z, 1.25, 1.1, 0.8, color, 0.014);
  box(g, x, 1.1, z, 0.04, 0.008, 0.8, gray, 0.003);
  box(g, x, 0.65, z + 0.4, 1, 0.5, 0.01, white, 0.003);
  box(g, x, 0.815, z + 0.412, 1, 0.15, 0.01, 0x63418c, 0.002);
  panel(g, code, x, 0.819, z + 0.421, 0.63, 0.121);
  for (let k = 0; k < 4; k++)
    box(g, x - 0.09, 0.684 - 0.062 * k, z + 0.415, 0.68, 0.014, 0.004, gray, 0);
}
function supplies(id, g) {
  if (id === 32) {
    for (let i = -3; i <= 3; i++) pack(g, i * 1.3, -0.5, "mindray", white);
    for (let i = -4; i <= 4; i++) {
      pack(g, i * 1.3, 0.5, "mindray", white);
      bottle(g, i * 0.8, 1.39, 0.8, 0x624580, 0.216);
    }
  } else if (id === 36) {
    pack(g, -0.42, 0, "FUJIREBIO", white);
    pack(g, 0.89, -0.05, "FUJIREBIO", white);
    for (let j = 0; j < 6; j++) {
      box(g, j * 0.39 - 0.74, 0.105, 0.98, 0.35, 0.21, 1.07, 0xd3e3e4);
      box(g, j * 0.39 - 0.74, 0.226, 0.98, 0.31, 0.036, 1.02, 0xf5f7fb);
      for (let i = 0; i < 4; i++)
        cylinder(
          g,
          j * 0.39 - 0.74,
          0.25,
          0.68 + 0.216 * i,
          0.079,
          0.02,
          0x819cac,
        );
    }
  } else if (id === 40) {
    for (let j = -2; j <= 2; j++)
      bottle(
        g,
        0.55 * j,
        j % 2 ? -0.18 : 0,
        1.25 - 0.16 * Math.abs(j),
        [0x6a4859, 0xbb5262, 0xd8b737, 0xc3be46, 0x497ca7][j + 2],
        0.254,
      );
  } else {
    pack(g, 0.28, 0, id === 33 ? "M-30" : "M-53", 0xb09273);
    const caps =
      id === 33
        ? [0x523994, 0x523994]
        : [0xbd4444, 0x476ec0, 0x7554af, 0x1a7766];
    caps.forEach((c, j) =>
      bottle(
        g,
        -0.63 + 0.39 * j,
        0.55 + 0.13 * (j % 2),
        0.77 - 0.14 * (j % 2),
        c,
      ),
    );
  }
}
function air(id, g) {
  const flat = id === 60;
  const h = flat ? 1 : id === 61 ? 2.85 : 3.22,
    w = flat ? 1.88 : 0.86,
    d = flat ? 0.47 : 0.79;
  box(g, 0, h / 2, 0, w, h, d, flat ? 0x464c53 : 0xe2ebf2, 0.055);
  box(g, 0, h / 2, d / 2, w * 0.945, h * 0.952, 0.045, 0x101920, 0.021);
  box(
    g,
    0,
    h * 0.49,
    d / 2 + 0.024,
    w * 0.87,
    h * (flat ? 0.44 : 0.19),
    0.017,
    0x151a1e,
  );
  panel(
    g,
    "C L E A N B I O",
    0,
    h * (flat ? 0.51 : 0.83),
    d / 2 + 0.046,
    w * 0.52,
    0.074,
  );
  const front = d / 2 + 0.042;
  for (let i = -2; i <= 2; i++) {
    const x = flat ? i * 0.139 : 0,
      y = flat ? 0.39 : h * 0.68 - i * 0.108;
    const led = cylinder(
      g,
      x,
      y,
      front,
      0.019,
      0.009,
      i === 0 ? 0x3ddafe : 0x5782a2,
    );
    led.rotation.x = Math.PI / 2;
  }
  if (!flat) {
    box(g, 0, h - 0.05, 0, w + 0.012, 0.043, d + 0.012, 0x85d5eb);
    box(g, 0, 0.037, 0, w * 0.98, 0.074, d * 0.98, black);
  }
  for (let i = 0; i < 17; i++) {
    box(
      g,
      0,
      h + 0.002,
      d * 0.35 - i * d * 0.043,
      w * 0.76,
      0.004,
      d * 0.02,
      black,
      0.001,
    );
    box(g, 0, 0.1 + i * 0.033, -d / 2, w * 0.72, 0.015, 0.009, gray, 0);
  }
}
function mattress(id, g) {
  const panelColor = id === 63 ? 0x8cbaf0 : 0x87d3eb;
  const arc = new T.Group();
  g.add(arc);
  const count = id === 63 ? 21 : 36;
  const depth = 4 / count;
  for (let j = 0; j < count; j++) {
    const angle = j >= count * 0.63 ? 0.56 : 0;
    const rise = Math.max(0, (j - count * 0.63) * depth);
    const z = 1.9 - j * depth + rise * (1 - Math.cos(angle));
    const y = 0.14 + 0.531 * rise;
    box(arc, 0, y, z, 1.94, 0.2, depth + 0.009, 0x33577c, 0.024).rotation.x =
      angle;
    const ridge = box(
      arc,
      0,
      y + 0.156,
      z,
      1.96,
      0.203,
      depth + 0.003,
      id === 63 && j % 2 ? 0x629ddd : panelColor,
      id === 63 ? 0.085 : 0.016,
    );
    ridge.rotation.x = angle;
    if (id === 63)
      for (const x of [-0.39, 0.39])
        box(
          arc,
          x,
          y + 0.258,
          z,
          0.061,
          0.014,
          depth + 0.005,
          white,
          0.006,
        ).rotation.x = angle;
  }
  box(g, 1.4, 0.36, 1.4, 0.66, 0.72, 0.33, white, 0.057);
  box(g, 1.4, 0.627, 1.572, 0.59, 0.14, 0.03, 0xa3c6d8);
  panel(g, "NAGOMI", 1.4, 0.45, 1.576, 0.4, 0.082, "#29628c");
  const tube = new T.CatmullRomCurve3([
    new T.Vector3(0.86, 0.14, 1.25),
    new T.Vector3(1.17, 0.092, 0.85),
    new T.Vector3(1.41, 0.22, 1.28),
  ]);
  part(g, new T.TubeGeometry(tube, 22, 0.027, 8, false), gray, 0, 0, 0);
}
export function build(id) {
  const g = new T.Group();
  if ([60, 61, 62].includes(id)) air(id, g);
  else if (id === 63 || id === 64) mattress(id, g);
  else supplies(id, g);
  return g;
}
