// Rehabilitation devices, reconstructed from product photography. +Z faces the operator.
import { RoundedBoxGeometry } from "./rounded.js";
const T = globalThis.THREE;
const pearl = 0xf4f4f0,
  gray = 0xc3cad1,
  steel = 0x9da8b2,
  dark = 0x27303c,
  black = 0x151a21,
  lilac = 0x999cd7,
  purple = 0xb8ace0,
  green = 0x53d59e,
  orange = 0xffb344;
const sides = [-1, 1],
  V = (a) => new T.Vector3(...a);
function group(parent, x = 0, y = 0, z = 0, rx = 0, ry = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.set(rx, ry, 0);
  parent.add(g);
  return g;
}
function mesh(g, geo, x, y, z, c) {
  const m = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({
      color: c,
      roughness: c === steel ? 0.31 : 0.53,
      metalness: c === steel ? 0.52 : 0.04,
    }),
  );
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return m;
}
function box(g, x, y, z, w, h, d, c = pearl, r = 0.035, rx = 0) {
  const geo = r
    ? new RoundedBoxGeometry(w, h, d, 2, r)
    : new T.BoxGeometry(w, h, d);
  const m = mesh(g, geo, x, y, z, c);
  m.rotation.x = rx;
  return m;
}
function rod(g, a, b, r = 0.025, c = steel) {
  const v = V(b).sub(V(a)),
    mid = V(a).lerp(V(b), 0.5);
  const m = mesh(
    g,
    new T.CylinderGeometry(r, r, v.length(), r > 0.08 ? 28 : 14),
    ...mid.toArray(),
    c,
  );
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  return m;
}
function hose(g, points, r = 0.01, c = dark) {
  const path = new T.CatmullRomCurve3(points.map(V));
  return mesh(
    g,
    new T.TubeGeometry(path, points.length * 7, r, 8, false),
    0,
    0,
    0,
    c,
  );
}
function label(g, text, x, y, z, w, color = "#344357") {
  if (typeof document === "undefined") return;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 100;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.font = "bold 75px Arial";
  ctx.fillText(text, 256, 77, 500);
  const map = new T.CanvasTexture(canvas);
  map.encoding = T.sRGBEncoding;
  const m = new T.Mesh(
    new T.PlaneGeometry(w, w * 0.2),
    new T.MeshStandardMaterial({ map, transparent: true, depthWrite: false }),
  );
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
function caster(g, x, z, r = 0.075) {
  const p = group(g, x, r, z, 0, x * 0.65);
  rod(p, [0, 0, 0], [0, r * 1.65, 0], r * 0.26, steel);
  for (const i of sides) {
    rod(p, [0, 0, 0], [i * r * 0.48, 0, 0], r, black);
    rod(p, [i * r * 0.48, 0, 0], [i * r * 0.54, 0, 0], r * 0.73, gray);
    rod(p, [i * r * 0.54, 0, 0], [i * r * 0.58, 0, 0], r * 0.23, steel);
  }
}
function base(g, w, d, c = gray, r = 0.075) {
  box(g, 0, r * 2, 0, w, 0.09, d, c);
  for (const i of sides)
    for (const j of sides)
      caster(g, i * (w / 2 - 0.07), j * (d / 2 - 0.045), r);
}
function panel(g, x, y, z, w, h, rx = -0.4, channels = 2) {
  const p = group(g, x, y, z, rx);
  box(p, 0, 0, 0, w, h, 0.07, dark, 0.028);
  box(p, 0, 0, 0.036, w * 0.92, h * 0.88, 0.005, 0x102038, 0);
  const a = (w * 0.8) / channels;
  for (let i = 0; i < channels; i++) {
    const q = group(p, (i - (channels - 1) / 2) * a, 0, 0.042);
    const c = [0x36befe, 0xff809e, green, orange][i % 4];
    box(q, 0, h * 0.29, 0, a * 0.83, h * 0.1, 0.004, c, 0);
    for (let j = 0; j < 3; j++)
      box(
        q,
        -j * a * 0.065,
        h * (0.1 - j * 0.12),
        0,
        a * (0.73 - j * 0.13),
        h * 0.036,
        0.004,
        0xa0bfe0,
        0,
      );
    for (const s of sides)
      box(
        q,
        s * a * 0.175,
        -h * 0.3,
        0,
        a * 0.28,
        h * 0.105,
        0.004,
        s > 0 ? c : green,
        0,
      );
  }
  return p;
}
function consolePad(g, x, y, z) {
  const p = group(g, x, y, z, -0.98);
  box(p, 0, 0, 0, 0.35, 0.26, 0.07);
  panel(p, 0, 0.025, 0.014, 0.25, 0.15, 0);
  [-0.1, -0.05, 0, 0.05, 0.1].forEach((a, i) =>
    rod(
      p,
      [a, -0.08, 0.033],
      [a, -0.08, 0.05],
      0.018,
      i === 0 ? orange : steel,
    ),
  );
}
// Super Trac
function recliner(g) {
  for (const s of sides) {
    box(g, s * 0.3, 0.144, 0, 0.105, 0.11, 1.19, gray);
    for (const j of sides) caster(g, s * 0.3, j * 0.52, 0.054);
  }
  box(g, 0, 0.26, -0.11, 0.68, 0.28, 0.69, gray, 0.09);
  rod(g, [-0.37, 0.36, 0], [0.37, 0.36, 0], 0.18, pearl);
  const seat = group(g, 0, 0.51, 0.09, 0.17);
  box(seat, 0, -0.07, 0, 0.75, 0.17, 0.67, pearl, 0.07);
  box(seat, 0, 0.035, 0, 0.74, 0.12, 0.73, lilac, 0.055);
  const back = group(seat, 0, 0.07, -0.3, -0.53);
  box(back, 0, 0.52, -0.06, 0.62, 1.16, 0.17, gray, 0.08);
  box(back, 0, 0.49, 0.045, 0.64, 0.93, 0.165, lilac, 0.08);
  box(back, 0, 0.83, 0.14, 0.43, 0.21, 0.115, purple, 0.052);
  rod(back, [0, 1, -0.06], [0, 1.21, 0.12], 0.039);
  rod(back, [0, 1.21, 0.12], [0, 1.1, 0.33], 0.029);
  for (const s of sides) {
    box(seat, s * 0.402, 0.18, 0.025, 0.135, 0.165, 0.62, lilac, 0.065);
    box(seat, s * 0.357, 0.255, 0.225, 0.092, 0.14, 0.11, gray);
    box(seat, s * 0.177, -0.05, 0.411, 0.345, 0.31, 0.205, lilac, 0.093, -0.36);
    hose(
      back,
      [
        [0, 1.1, 0.33],
        [s * 0.17, 1.04, 0.32],
        [s * 0.15, 0.83, 0.32],
        [0, 0.74, 0.36],
      ],
      0.018,
      steel,
    );
    hose(
      back,
      [
        [s * 0.29, 0.6, -0.06],
        [s * 0.38, 0.9, 0.01],
        [s * 0.34, 0.92, 0.28],
        [s * 0.29, 0.76, 0.38],
      ],
      0.018,
      pearl,
    );
    box(back, s * 0.29, 0.72, 0.38, 0.082, 0.221, 0.092, gray, 0.04, 0.18);
  }
  label(back, "ST-2CL", 0, 1.026, 0.03, 0.245);
}
function aquatizer(g) {
  box(g, 0, 0.27, 0, 1, 0.54, 2.22, 0xe5e2dd, 0.085);
  box(g, 0, 0.495, 0, 0.97, 0.11, 2.19, gray, 0.05);
  box(g, 0, 0.55, 0, 0.89, 0.09, 2.11, 0xc1b9df, 0.043);
  for (let i = 0; i < 6; i++)
    box(g, 0, 0.103 + i * 0.054, 1.111, 0.675, 0.031, 0.012, dark, 0.005);
  box(g, 0, 0.698, 0.864, 0.761, 0.34, 0.334, pearl, 0.107);
  box(g, 0, 0.688, 0.724, 0.721, 0.323, 0.16, lilac, 0.075);
  rod(g, [0, 0.84, 0.86], [0, 0.95, 0.86], 0.034);
  consolePad(g, 0, 1.016, 0.88);
  label(g, "MINATO", 0, 0.715, 1.034, 0.225);
  for (const s of sides) {
    hose(
      g,
      [
        [s * 0.419, 0.55, -0.99],
        [s * 0.423, 0.736, -0.867],
        [s * 0.425, 0.783, -0.64],
        [s * 0.425, 0.764, -0.45],
      ],
      0.064,
      gray,
    );
  }
  box(g, 0, 0.786, -0.659, 0.85, 0.115, 0.588, black, 0.053);
  box(g, 0, 0.821, -0.659, 0.885, 0.087, 0.579, pearl, 0.041);
  for (const s of sides) {
    const side = group(g, s * 0.501, 0.395, -0.676, 0, (s * Math.PI) / 2);
    label(side, "QZ-240", 0, 0, 0, 0.342);
    box(side, 0, -0.045, 0, 0.384, 0.009, 0.003, lilac, 0);
  }
}
// Minato electrotherapy consoles
function current(g, large) {
  for (const s of sides) {
    box(g, s * 0.289, 0.182, 0, 0.114, 0.103, 0.68, purple);
    for (const j of sides) caster(g, s * 0.289, j * 0.286);
  }
  box(g, 0, 0.379, 0, 0.51, 0.39, 0.465, pearl, 0.067);
  box(g, 0, 0.784, -0.042, 0.47, 0.725, 0.39, pearl, 0.061);
  box(g, 0, 0.365, 0.228, 0.336, 0.36, 0.063, black);
  box(g, 0, 0.794, 0.157, 0.33, 0.735, 0.08, black);
  box(g, 0, 1.124, 0, large ? 0.72 : 0.5, 0.154, 0.528, pearl, 0.049);
  box(g, 0, 1.25, -0.14, 0.184, 0.197, 0.057, dark);
  panel(
    g,
    0,
    large ? 1.52 : 1.409,
    -0.091,
    large ? 0.35 : 0.308,
    large ? 0.478 : 0.196,
    -0.186,
    large ? 3 : 2,
  );
  label(g, large ? "KT-108" : "KT-104", 0, 0.87, 0.199, 0.15, "white");
  if (!large)
    hose(
      g,
      [
        [-0.227, 1, -0.166],
        [-0.34, 1.18, -0.189],
        [0, 1.207, -0.19],
        [0.34, 1.18, -0.189],
        [0.227, 1, -0.166],
      ],
      0.016,
      black,
    );
  for (const s of large ? sides : [0]) {
    const p = group(g, s * 0.177, 1.109, 0.256, -0.82);
    box(p, 0, 0, 0, large ? 0.356 : 0.491, 0.205, 0.092);
    panel(p, 0, 0.032, 0.021, large ? 0.311 : 0.429, 0.111, 0, 4);
    for (let i = 0; i < 4; i++)
      rod(
        p,
        [(i - 1.5) * 0.074, -0.055, 0.041],
        [(i - 1.5) * 0.074, -0.055, 0.079],
        0.022,
        dark,
      );
    if (large) {
      box(g, s * 0.311, 0.413, -0.056, 0.143, 0.232, 0.29, 0xddddeb);
      [0x00b3ff, 0xffdb17, 0xf4719c, 0x35cfb4, 0xa790ff].forEach((c, i) => {
        const z = i * 0.061 - 0.13;
        hose(
          g,
          [
            [s * 0.169, 1.195, z],
            [s * 0.39, 1.185, z],
            [s * (0.428 + 0.012 * i), 0.926, z],
            [s * 0.393, 0.519 + 0.022 * i, z],
            [s * 0.303, 0.561, z],
          ],
          0.009,
          c,
        );
        box(g, s * 0.169, 1.195, z, 0.074, 0.041, 0.044, c, 0.01);
      });
    }
  }
}
function infrared(g, micro) {
  base(g, 0.643, 0.571, gray, 0.052);
  box(g, 0, 0.551, 0, 0.538, 0.845, 0.494, 0xe9eae5, 0.046);
  box(g, 0, 0.932, 0, 0.84, 0.054, 0.499, purple);
  box(g, 0, 1, 0, 0.539, 0.116, 0.482, pearl);
  panel(g, 0, 1.061, 0.055, 0.427, 0.256, -1.29, 3);
  label(g, micro ? "MT-5D" : "ALB-200H", 0, 0.808, 0.249, 0.27);
  for (const s of sides) {
    const a = [s * 0.36, 0.96, 0],
      b = [s * (micro ? 0.475 : 0.606), 1.537, 0],
      d = [s * (micro ? 0.545 : 0.361), 2.06, 0.052];
    rod(g, a, b, 0.049);
    rod(g, [a[0] - 0.06, 0.98, 0], [a[0] + 0.06, 0.98, 0], 0.072, dark);
    if (micro) {
      const h = s < 0 ? 0.69 : 0.272;
      rod(g, b, [d[0], 1.638, 0.136], 0.042, dark);
      box(g, d[0], 1.633, 0.153, 0.212, h, 0.123, steel, 0.059);
      box(g, d[0], 1.633, 0.199, 0.183, h - 0.021, 0.066, pearl, 0.031);
      box(g, d[0], 1.633 + h * 0.5 - 0.05, 0.235, 0.09, 0.034, 0.008, orange);
      hose(
        g,
        [
          [s * 0.259, 0.903, -0.1],
          [s * 0.653, 0.677, -0.12],
          [s * 0.701, 1.083, -0.106],
          [d[0], 1.59, 0.131],
        ],
        0.009,
        gray,
      );
    } else {
      rod(g, b, d, 0.054);
      rod(g, [d[0] - 0.13 * s, 2.054, 0.108], d, 0.026);
      for (const p of [b, d])
        rod(g, [p[0], p[1], -0.057], [p[0], p[1], 0.077], 0.058, pearl);
      rod(g, [s * 0.237, 2.062, 0.109], [s * 0.162, 1.867, 0.202], 0.044, dark);
      rod(g, [s * 0.162, 1.867, 0.202], [s * 0.146, 1.832, 0.221], 0.02);
      hose(
        g,
        [
          [s * 0.245, 0.76, 0],
          [s * 0.49, 0.861, -0.03],
          [s * 0.653, 1.517, -0.01],
          [s * 0.403, 2.071, 0.063],
          [s * 0.247, 2.056, 0.12],
        ],
        0.009,
        steel,
      );
    }
  }
}
function traction(g) {
  const unit = group(g, -0.738, 0, 0);
  base(unit, 0.426, 0.436, gray, 0.036);
  box(unit, 0, 0.434, 0, 0.394, 0.687, 0.409);
  box(unit, 0, 0.765, 0, 0.414, 0.053, 0.423, lilac);
  panel(unit, 0, 0.805, 0.05, 0.32, 0.223, -1.335, 4);
  rod(unit, [0, 0.776, -0.129], [0, 1.877, -0.129], 0.023);
  rod(unit, [0, 1.814, -0.129], [-0.734, 1.814, -0.129], 0.019);
  rod(unit, [0, 1.628, -0.129], [-0.354, 1.82, -0.129], 0.014);
  rod(unit, [0, 1.195, -0.129], [0.143, 1.195, 0.02], 0.018);
  for (const x of [0, -0.68])
    rod(unit, [x, 1.815, -0.151], [x, 1.815, -0.102], 0.054, dark);
  hose(
    unit,
    [
      [-0.683, 1.795, -0.13],
      [-0.683, 1.358, -0.079],
      [-0.685, 1.092, 0.013],
    ],
    0.006,
  );
  hose(
    unit,
    [
      [-0.679, 1.114, 0.016],
      [-0.826, 1.028, 0.015],
      [-0.802, 0.791, 0.094],
      [-0.684, 0.778, 0.131],
      [-0.565, 0.799, 0.094],
      [-0.54, 1.035, 0.015],
      [-0.679, 1.114, 0.016],
    ],
    0.018,
    steel,
  );
  box(unit, -0.684, 0.776, 0.113, 0.186, 0.078, 0.084, dark);
  label(unit, "TC-30D", 0, 0.655, 0.206, 0.229);
  box(g, 0.454, 0.559, 0, 1.893, 0.081, 0.685, pearl);
  box(g, 0.454, 0.644, 0, 1.885, 0.106, 0.677, lilac, 0.049);
  for (const s of sides) {
    const x = 0.453 + s * 0.806;
    hose(
      g,
      [
        [x, 0.034, -0.281],
        [x, 0.495, -0.235],
        [x, 0.497, 0.235],
        [x, 0.034, 0.281],
      ],
      0.026,
      gray,
    );
    box(g, x, 0.034, 0, 0.088, 0.046, 0.67, gray);
    for (const i of sides)
      box(g, x, 0.015, i * 0.285, 0.084, 0.029, 0.054, dark);
    box(g, 0.212, 0.702, s * 0.235, 0.521, 0.127, 0.092, gray);
    rod(g, [-0.596, 1.195, 0.02], [0.223, 0.746, s * 0.236], 0.005);
  }
  box(g, 1.161, 0.724, 0, 0.303, 0.09, 0.473, purple, 0.043);
}
function heatCart(g) {
  for (const a of sides)
    for (const b of sides) {
      rod(g, [0, 0.173, 0], [a * 0.304, 0.159, b * 0.272], 0.034, gray);
      caster(g, a * 0.304, b * 0.272);
    }
  box(g, 0, 0.603, 0, 0.198, 0.918, 0.225);
  rod(g, [0, 1.032, 0], [0, 1.218, 0], 0.03);
  consolePad(g, 0, 1.231, 0);
  for (const s of sides) {
    box(g, s * 0.244, 0.811, 0, 0.265, 0.03, 0.35, gray);
    for (const j of sides) {
      const c = s > 0 ? 0x54b1e2 : 0xc65770;
      box(
        g,
        s * 0.24,
        0.942,
        j * 0.059,
        0.211,
        0.237,
        0.11,
        c,
        0.048,
        -j * 0.13,
      );
      box(
        g,
        s * 0.24,
        0.942,
        j * 0.075,
        0.204,
        0.218,
        0.102,
        steel,
        0.047,
        -j * 0.13,
      );
      box(g, s * 0.254, 0.885, j * 0.154, 0.227, 0.018, 0.024, steel);
      rod(
        g,
        [s * 0.365, 0.815, j * 0.143],
        [s * 0.365, 0.978, j * 0.143],
        0.012,
      );
      hose(
        g,
        [
          [s * 0.336, 0.986, j * 0.117],
          [s * 0.388, 0.868, j * 0.182],
          [s * 0.348, 0.552, j * 0.19],
          [s * 0.198, 0.535, j * 0.161],
          [s * 0.152, 0.809, j * 0.136],
        ],
        0.006,
        black,
      );
    }
  }
}
function heater(g) {
  base(g, 0.601, 0.532, gray, 0.039);
  box(g, 0, 0.432, 0, 0.602, 0.689, 0.538, 0xe0e4e5, 0.028);
  for (const s of sides)
    box(g, s * 0.268, 0.427, 0.269, 0.025, 0.666, 0.009, gray, 0.001);
  box(g, 0, 0.746, 0, 0.639, 0.076, 0.57, steel);
  box(g, 0, 0.794, 0, 0.617, 0.03, 0.547, dark);
  box(g, 0, 0.821, 0, 0.625, 0.049, 0.557, 0xbab9ac, 0.017);
  box(g, -0.281, 0.844, 0.198, 0.333, 0.032, 0.067, steel);
  rod(g, [-0.507, 0.85, 0.197], [-0.33, 0.85, 0.197], 0.026, gray);
  panel(g, 0, 0.612, 0.263, 0.303, 0.115, 0, 1);
  for (const s of sides)
    for (let i = 0; i < 7; i++)
      box(
        g,
        s * 0.301,
        0.154 + i * 0.021,
        -0.04,
        0.004,
        0.008,
        0.247,
        steel,
        0,
      );
  const p = group(g, 0, 0.849, 0, -Math.PI / 2);
  label(p, "MINATO", 0, 0, 0, 0.263);
}
function bars(g) {
  for (const s of sides) {
    box(g, 0, 0.022, s * 1.031, 0.984, 0.044, 0.176, steel, 0.012);
    rod(g, [s * 0.375, 1.024, -1.595], [s * 0.375, 1.024, 1.595], 0.034, lilac);
    for (const j of sides) {
      const x = s * 0.375,
        z = j * 1.031;
      box(g, x, 0.397, z, 0.109, 0.718, 0.122, pearl, 0.016);
      box(g, x, 0.739, z, 0.124, 0.046, 0.13, gray);
      rod(g, [x, 0.753, z], [x, 0.997, z], 0.038);
      rod(g, [x, 0.954, z], [x, 1.021, z], 0.053, gray);
      rod(g, [x, 0.662, z], [x + s * 0.086, 0.662, z], 0.019, dark);
    }
  }
}
function stairs(g) {
  box(g, 0, 0.294, 0, 0.933, 0.584, 0.793, pearl, 0.016);
  box(g, 0, 0.585, 0, 0.946, 0.043, 0.79, steel, 0.008);
  for (const s of sides) {
    const n = s > 0 ? 4 : 3,
      run = 0.279,
      rise = 0.6 / (n + 1);
    for (let i = 0; i < n; i++) {
      const z = s * (0.394 + (i + 0.5) * run),
        h = (n - i) * rise;
      box(g, 0, h / 2, z, 0.925, h, run, pearl, 0.01);
      box(g, 0, h, z, 0.939, 0.031, run, 0x68727c, 0.005);
      box(g, 0, h + 0.016, z + s * 0.11, 0.931, 0.009, 0.022, 0xdb9e64, 0);
      for (const j of sides)
        box(g, j * 0.46, h / 2, z + s * 0.135, 0.016, h, 0.014, dark, 0);
    }
    for (const j of sides) {
      const x = j * 0.421;
      for (const i of [0, n - 1]) {
        const z = s * (0.395 + run * (i + 0.5)),
          h = (n - i) * rise;
        rod(g, [x, h, z], [x, 0.77 + h, z], 0.024, lilac);
        rod(g, [x, h + 0.72, z], [x, h + 0.917, z], 0.016);
        rod(g, [x, h + 0.695, z], [x + j * 0.058, h + 0.695, z], 0.02, dark);
      }
      rod(
        g,
        [x, 1.517, s * (0.395 - run * 0.5)],
        [x, 0.917, s * (0.395 + (n + 0.5) * run)],
        0.02,
      );
    }
    rod(g, [s * 0.421, 1.517, -0.256], [s * 0.421, 1.517, 0.256], 0.02);
  }
}
function uprightPad(g, x, z) {
  rod(g, [x, 0.008, z], [x, 0.047, z], 0.174, gray);
  rod(g, [x, 0.045, z], [x, 0.945, z], 0.02, steel);
  consolePad(g, x, 0.967, z);
}
// Weltonic training stations share a drivetrain, feet and floor control terminal.
function weltonic(g, id, pad = lilac) {
  const press = id === 50,
    pull = id === 52,
    center = pull ? 0.514 : -0.063,
    end = press ? 1.02 : 0.65;
  box(g, 0, 0.178, -0.488, 0.558, 0.31, 0.389, pearl, 0.088);
  box(g, 0, 0.167, -0.421, 0.573, 0.281, 0.046, gray);
  box(g, 0, 0.124, 0.137, 0.158, 0.105, 1.045 + (press ? 0.502 : 0), pearl);
  if (press) box(g, 0, 0.116, 0.749, 0.153, 0.102, 0.597);
  label(g, "Weltonic", 0, 0.176, -0.685, 0.271)?.rotateY(Math.PI);
  box(g, 0, 0.078, end, 0.545, 0.088, 0.097);
  for (const s of sides) {
    for (const z of [end, -0.539]) {
      box(g, s * 0.22, 0.068, z, 0.092, 0.069, 0.13, dark, 0.021);
      rod(g, [s * 0.22, 0.002, z], [s * 0.22, 0.038, z], 0.025, dark);
    }
    if (!pull) box(g, s * 0.265, 0.558, center, 0.05, 0.052, 0.299, dark);
  }
  box(g, 0, 0.304, center, 0.126, 0.302, 0.132);
  box(g, 0, 0.431, center, 0.482, 0.071, 0.451);
  box(g, 0, 0.49, center, 0.474, 0.082, 0.443, pad, 0.039);
  const back = group(
    g,
    0,
    0.493,
    center + (pull ? 0.18 : -0.184),
    pull ? 0.24 : -0.365,
  );
  box(
    back,
    0,
    pull ? 0.154 : 0.377,
    0,
    0.438,
    pull ? 0.286 : 0.797,
    0.123,
    pad,
    0.059,
  );
  box(
    back,
    0,
    pull ? 0.152 : 0.365,
    pull ? 0.048 : -0.041,
    0.414,
    pull ? 0.241 : 0.735,
    0.097,
    pearl,
    0.046,
  );
  if (press) {
    box(g, 0, 0.312, 0.549, 0.49, 0.308, 0.136);
    box(g, 0, 0.485, 0.549, 0.56, 0.048, 0.13, dark);
    rod(g, [0, 0.094, 1.021], [0, 0.761, 0.827], 0.069, pearl);
    box(g, 0, 0.689, 0.815, 0.634, 0.771, 0.111, pearl, 0.054, 0.238);
    box(g, 0, 0.631, 0.871, 0.29, 0.468, 0.121, gray, 0.057, 0.238);
    label(g, "Weltonic", 0, 0.749, 0.965, 0.181);
  } else if (id === 51) {
    rod(g, [-0.363, 0.49, 0.208], [0.363, 0.49, 0.208], 0.169, pearl);
    for (const s of sides) {
      box(g, s * 0.328, 0.312, 0.33, 0.095, 0.476, 0.103, gray, 0.046, -0.61);
      rod(g, [s * 0.304, 0.489, 0.207], [s * 0.381, 0.489, 0.207], 0.134, gray);
      rod(g, [0, 0.228, 0.523], [s * 0.266, 0.228, 0.523], 0.089, pad);
      rod(g, [s * 0.25, 0.228, 0.523], [s * 0.29, 0.228, 0.523], 0.087, dark);
      rod(g, [s * 0.283, 0.228, 0.523], [s * 0.334, 0.228, 0.523], 0.04);
    }
  } else if (pull) {
    box(g, 0, 0.69, -0.421, 0.121, 0.781, 0.123);
    box(g, 0, 0.177, -0.016, 0.562, 0.064, 0.46, dark);
    box(g, 0, 0.29, -0.299, 0.561, 0.073, 0.282, dark, 0.029, 1.045);
    box(g, 0, 1.219, -0.109, 0.218, 0.29, 0.147, pad, 0.069);
    box(g, 0, 1.143, -0.242, 0.593, 0.061, 0.233);
    for (const s of sides) {
      const x = s * 0.291;
      hose(
        g,
        [
          [x, 0.18, 0.205],
          [x, 0.167, -0.308],
          [x, 0.272, -0.527],
          [x, 0.86, -0.449],
          [x, 1.231, -0.337],
          [x, 1.239, -0.212],
        ],
        0.022,
        pearl,
      );
      rod(g, [x, 1.08, -0.168], [x, 1.354, -0.239], 0.031, dark);
      rod(g, [0, 1.08, -0.168], [x, 1.08, -0.168], 0.019);
    }
  } else {
    for (const s of sides) {
      const leg = group(g, s * 0.133, 0.496, 0.118, 0, s * 0.26);
      box(leg, 0, -0.127, 0.186, 0.157, 0.121, 0.536, pad, 0.058, 0.662);
      box(leg, s * 0.081, 0.116, 0.061, 0.117, 0.228, 0.173, pad, 0.056);
      box(leg, s * 0.137, 0.062, 0.056, 0.042, 0.279, 0.103, pearl);
      rod(leg, [0, -0.071, -0.153], [s * 0.13, -0.071, 0.047], 0.03);
    }
  }
  uprightPad(g, -0.598, press ? 0.19 : -0.137);
}
// Magnetic stimulators
function coilCart(g) {
  base(g, 0.728, 0.624, pearl, 0.077);
  for (const s of sides)
    box(g, s * 0.303, 0.585, -0.088, 0.086, 0.864, 0.418, pearl, 0.028);
  box(g, 0, 0.319, -0.058, 0.401, 0.233, 0.42, pearl);
  box(g, 0, 0.419, -0.058, 0.354, 0.074, 0.347, dark);
  box(g, 0, 0.255, 0.163, 0.316, 0.024, 0.03, black);
  box(g, 0, 0.248, 0.244, 0.274, 0.012, 0.21, gray, 0.004, 0.082);
  box(g, 0, 0.794, 0.025, 0.616, 0.413, 0.523, pearl, 0.079);
  for (const s of sides) {
    box(g, 0, 0.793 + s * 0.103, 0.268, 0.575, 0.198, 0.087, black, 0.04);
    box(
      g,
      0,
      0.793 + s * 0.103,
      0.017,
      0.619,
      0.011,
      0.394,
      s > 0 ? green : dark,
      0,
    );
  }
  box(g, 0, 0.793, 0, 0.624, 0.019, 0.509, dark);
  hose(
    g,
    [
      [-0.284, 0.808, 0.294],
      [-0.276, 0.97, 0.294],
      [-0.235, 0.993, 0.294],
      [0.235, 0.993, 0.294],
      [0.276, 0.97, 0.294],
      [0.284, 0.808, 0.294],
    ],
    0.006,
    green,
  );
  for (const s of sides)
    for (const h of [0.729, 0.89])
      for (let i = 0; i < 5; i++)
        box(g, s * 0.309, h, i * 0.046 - 0.107, 0.004, 0.064, 0.009, steel, 0);
  box(g, 0, 1.009, 0, 0.664, 0.044, 0.521, pearl);
  box(g, 0, 1.159, -0.068, 0.135, 0.269, 0.143);
  const p = group(g, 0, 1.396, -0.025, -0.143);
  box(p, 0, 0, 0, 0.506, 0.359, 0.114);
  panel(p, 0, 0.018, 0.046, 0.469, 0.267, 0);
  rod(p, [-0.194, -0.147, 0.054], [-0.194, -0.147, 0.066], 0.016, 0xe2414a);
  label(g, "MagNeuro", -0.089, 0.884, 0.314, 0.252, "white");
  box(g, 0.151, 0.702, 0.315, 0.147, 0.044, 0.009, dark);
  for (let i = 0; i < 4; i++)
    box(g, 0.103 + i * 0.031, 0.706, 0.321, 0.011, 0.011, 0.005, green, 0);
}
function magneticSeat(g, pelvic) {
  const cushion = pelvic ? 0xe8ded0 : 0xb9b6b3;
  box(g, 0, 0.042, -0.04, 0.683, 0.083, 0.727, gray);
  box(g, 0, 0.277, -0.067, 0.601, 0.414, 0.594, gray, 0.077, -0.154);
  box(g, 0, 0.434, 0.018, 0.664, 0.175, 0.714, cushion, 0.087);
  box(g, 0, 0.711, -0.255, 0.641, 0.656, 0.177, cushion, 0.085, -0.161);
  box(g, 0, 1.066, -0.316, 0.288, 0.231, 0.16, cushion, 0.078, -0.125);
  box(
    g,
    0,
    0.285,
    0.306,
    0.642,
    0.459,
    0.169,
    cushion,
    0.083,
    pelvic ? 0 : 0.223,
  );
  for (const s of sides) {
    const x = s * 0.346;
    if (!pelvic) box(g, x, 0.489, -0.019, 0.111, 0.328, 0.544, cushion, 0.05);
    box(
      g,
      x,
      0.665,
      -0.019,
      0.162,
      pelvic ? 0.066 : 0.118,
      0.583,
      pelvic ? gray : cushion,
      0.031,
    );
    if (pelvic) {
      box(g, x, 0.568, -0.224, 0.116, 0.19, 0.128, pearl);
      box(g, x, 0.574, -0.224, 0.121, 0.023, 0.137, green, 0);
    }
  }
  if (pelvic) {
    rod(g, [0, 0.51, 0.272], [0, 0.524, 0.272], 0.041, green);
    rod(g, [-0.504, 0, -0.16], [-0.504, 0.922, -0.16], 0.018);
    rod(g, [-0.504, 0.027, -0.16], [-0.274, 0.027, -0.16], 0.022);
    panel(g, -0.504, 0.938, -0.132, 0.252, 0.197, -0.113);
  }
}
function magnetic(g, pelvic) {
  for (const s of sides) {
    const x = s * 0.281;
    box(g, x, 0.16, 0, 0.071, 0.065, 0.51, gray);
    for (const j of sides) {
      caster(g, x, j * 0.217, 0.072);
      hose(
        g,
        [
          [x, 0.164, j * 0.217],
          [x, 0.206, j * 0.14],
          [s * 0.237, 0.285, j * 0.128],
          [s * 0.218, 0.964, j * 0.131],
          [s * 0.179, 1.016, j * 0.086],
        ],
        0.02,
        steel,
      );
    }
  }
  box(g, 0, 0.155, 0, 0.566, 0.063, 0.36, gray);
  box(g, 0, 0.353, 0, 0.376, 0.419, 0.397, 0xe1e3e6, 0.111);
  box(g, 0, 0.673, 0, 0.432, 0.726, 0.439, pelvic ? pearl : 0xcdd0d4, 0.089);
  box(
    g,
    0,
    0.625,
    0.198,
    0.343,
    0.766,
    0.062,
    pelvic ? 0xebe9ea : 0xdde0e3,
    0.03,
  );
  for (const s of sides) {
    box(g, s * 0.196, 0.676, 0.185, 0.045, 0.695, 0.039, steel, 0.019);
    box(g, s * 0.208, 0.946, 0.208, 0.013, 0.027, 0.007, green, 0);
  }
  const brand = pelvic ? "MagBelle" : "MagGraver";
  label(g, brand, 0.096, 0.533, 0.232, 0.354, "white")?.rotateZ(Math.PI / 2);
  if (pelvic) {
    box(g, 0, 0.995, 0.187, 0.156, 0.169, 0.135, dark, 0.051);
    rod(g, [0, 0.992, 0.25], [0, 0.992, 0.264], 0.041, black);
    rod(g, [0, 0.992, 0.263], [0, 0.992, 0.268], 0.032, steel);
    panel(g, 0, 1.123, 0.135, 0.459, 0.273, -0.933, 3);
  } else {
    box(g, 0, 1.023, 0, 0.222, 0.074, 0.091, dark);
    const head = group(g, 0, 1.218, 0, -0.19);
    box(head, 0, 0, 0, 0.301, 0.431, 0.05, black, 0.021);
    label(head, brand, 0, 0, 0.027, 0.246, "white");
    for (const s of sides) {
      const x = s * 0.258;
      hose(
        g,
        [
          [s * 0.213, 0.748, -0.094],
          [x, 0.717, -0.082],
          [s * 0.311, 0.713, 0.031],
          [x, 0.723, 0.107],
          [s * 0.213, 0.762, 0.113],
        ],
        0.012,
        steel,
      );
      box(g, x, 0.768, 0.01, 0.051, 0.147, 0.132, gray, 0.021, -0.252);
      hose(
        g,
        [
          [x, 0.715, 0.018],
          [s * 0.299, 0.541, 0.018],
          [s * 0.276, 0.32, -0.049],
          [s * 0.265, 0.345, -0.171],
          [s * 0.217, 0.6, -0.093],
        ],
        0.015,
        steel,
      );
    }
  }
}

export function build(id) {
  const g = new T.Group();
  g.name = "Vietmed " + id;
  switch (id) {
    case 1:
      recliner(g);
      break;
    case 2:
      aquatizer(group(g, 0, 0, 0, 0, -0.43));
      break;
    case 3:
    case 46:
      current(g, id === 46);
      break;
    case 4:
    case 39:
      infrared(g, id === 39);
      break;
    case 5:
      traction(g);
      break;
    case 25:
      heatCart(g);
      break;
    case 45:
      heater(g);
      break;
    case 47:
      bars(group(g, 0, 0, 0, 0, -0.55));
      break;
    case 48:
      stairs(group(g, 0, 0, 0, 0, -0.48));
      break;
    case 49:
      weltonic(group(g, -1.12, 0, -0.616, 0, 0.349), 50, orange);
      weltonic(group(g, 0.415, 0, -0.598, 0, -0.138), 52, orange);
      weltonic(group(g, -0.082, 0, 1.16, 0, -0.267), 53, orange);
      break;
    case 50:
    case 51:
    case 52:
    case 53:
      weltonic(group(g, 0, 0, 0, 0, id === 50 ? -0.58 : -0.18), id);
      break;
    case 54:
      recliner(group(g, -0.857, 0, -0.026, 0, 0.257));
      aquatizer(group(g, 0.667, 0, 0, 0, -0.447));
      break;
    case 65:
      magneticSeat(group(g, -0.57, 0, 0), false);
      coilCart(group(g, 0.446, 0, -0.026));
      hose(
        g,
        [
          [0.198, 1.049, -0.186],
          [0.074, 1.351, -0.318],
          [-0.283, 1.336, -0.34],
          [-0.432, 1.114, -0.284],
        ],
        0.024,
        gray,
      );
      for (const z of [-0.313, -0.212]) {
        rod(g, [-0.448, 1.102, z], [-0.389, 1.102, z], 0.079, pearl);
        rod(g, [-0.399, 1.102, z], [-0.381, 1.102, z], 0.028, gray);
      }
      break;
    case 66:
      magneticSeat(group(g, -0.493, 0, -0.03), true);
      magnetic(group(g, 0.47, 0, 0.06), true);
      break;
    case 67:
      magnetic(g, false);
      break;
    default:
      throw new RangeError("Unknown rehabilitation device " + id);
  }
  return g;
}
