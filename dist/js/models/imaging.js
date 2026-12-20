// Visual reconstructions of the Alpinion and SonoScape products.
// The units below are local to each model. The products are not dimensioned CAD.
import { RoundedBoxGeometry } from "./rounded.js";
import { print } from "./imaging-display.js";

const T = globalThis.THREE;
const PI = Math.PI;
const half = PI / 2;
const white = 0xf4f5f7,
  milk = 0xe1e4ea,
  silver = 0xa0a7b3,
  steel = 0x646c7a;
const black = 0x13141a,
  charcoal = 0x30333d,
  navy = 0x222b40,
  glass = 0x0e1118;
const cyan = 0x04bad6,
  gold = 0xe1af58;
const sides = [-1, 1];

function group(p, x, y, z, tilt = 0, yaw = 0) {
  const node = new T.Group();
  node.position.set(x, y, z);
  node.rotation.set(tilt, yaw, 0);
  p.add(node);
  return node;
}

// A local cache prevents resources from being shared across disposable viewers.
function parts() {
  const materials = new Map(),
    geometries = new Map();
  function geo(key, create) {
    if (!geometries.has(key)) geometries.set(key, create());
    return geometries.get(key);
  }
  function add(p, geometry, color, x, y, z) {
    if (!materials.has(color)) {
      const bright = color === cyan || color === gold;
      const metal = color === silver || color === steel;
      materials.set(
        color,
        new T.MeshStandardMaterial({
          color,
          roughness: color === glass ? 0.23 : metal ? 0.34 : 0.51,
          metalness: metal ? 0.36 : 0.045,
          emissive: bright ? color : 0,
          emissiveIntensity: 0.2,
        }),
      );
    }
    const mesh = new T.Mesh(geometry, materials.get(color));
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    p.add(mesh);
    return mesh;
  }
  function box(p, c, x, y, z, w, h, d, r = 0) {
    const geometry = geo(["b", w, h, d, r].join(), () =>
      r > 0
        ? new RoundedBoxGeometry(w, h, d, r > 3 ? 3 : 1, r)
        : new T.BoxGeometry(w, h, d),
    );
    return add(p, geometry, c, x, y, z);
  }
  function cylinder(p, c, x, y, z, top, height, axis = "y", bottom = top) {
    const geometry = geo(
      ["c", top, bottom, height].join(),
      () => new T.CylinderGeometry(top, bottom, height, top <= 2 ? 12 : 24),
    );
    const m = add(p, geometry, c, x, y, z);
    if (axis === "x") m.rotation.z = -half;
    if (axis === "z") m.rotation.x = half;
    return m;
  }
  function ball(p, c, x, y, z, radius) {
    return add(
      p,
      geo("s" + radius, () => new T.SphereGeometry(radius, 20, 14)),
      c,
      x,
      y,
      z,
    );
  }
  function cord(p, c, r, points) {
    const path = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)));
    return add(
      p,
      new T.TubeGeometry(path, points.length * 6, r, 8, false),
      c,
      0,
      0,
      0,
    );
  }
  return { box, cylinder, ball, cord };
}

function caster(k, p, x, z, size, light, twin) {
  const { box, cylinder } = k;
  const wheel = group(p, x, 0, z, 0, 0.17);
  cylinder(wheel, silver, 0, 2.05 * size, 0, 0.45 * size, 0.9 * size);
  box(wheel, steel, 0, 1.45 * size, -2, size * 0.44, size, 1.32 * size, 2);
  for (const side of sides) {
    if (twin || side === 1)
      cylinder(
        wheel,
        light ? silver : black,
        twin ? side * size * 0.42 : 0,
        size,
        -4,
        size,
        size * (twin ? 0.61 : 0.89),
        "x",
      );
    cylinder(
      wheel,
      light ? white : steel,
      side * size * (twin ? 0.74 : 0.46),
      size,
      -4,
      size * 0.81,
      1.2,
      "x",
    );
    cylinder(
      wheel,
      light ? milk : charcoal,
      side * size * (twin ? 0.77 : 0.49),
      size,
      -4,
      size * 0.28,
      1.1,
      "x",
    );
  }
  if (!twin)
    box(wheel, steel, 0, size * 1.82, 5, size, 3, 14, 1).rotation.x = 0.18;
}

function monitor(k, p, id, w, h, brand, color = black, active = true) {
  const { box, cylinder } = k;
  box(p, color, 0, 0, 0, w, h, 6.2, 3);
  box(p, glass, 0, 1, 3.07, w - 6, h - 8, 0.43, 0.2);
  if (active) print(p, 0, 1, 3.32, w - 8, h - 10, id);
  box(p, color, 0, 0, -4.2, w * 0.71, h * 0.78, 4.8, 2.3);
  box(p, steel, 0, 0, -7, 27, 26, 3, 1.2);
  for (let i = -9; i <= 9; i++)
    box(p, glass, i * 3.5, h * 0.28, -6.65, 1.3, h * 0.13, 0.3);
  cylinder(p, cyan, w * 0.39, -h / 2 + 2.4, 3.15, 0.59, 0.3, "z");
  print(
    p,
    0,
    -h / 2 + 2.8,
    3.14,
    22,
    3.75,
    brand,
    color === white ? "#333846" : "#f4f5fa",
  );
}

function keyboard(k, p, x, z, step, dark, y = 0.8) {
  const { box } = k;
  box(p, dark ? black : silver, x, y, z, step * 12.7, 1.3, step * 4.4, 0.6);
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 12; i++) {
      const space = row === 3 && i === 3;
      if (row === 3 && i >= 4 && i <= 8) continue;
      box(
        p,
        dark ? 0x474957 : milk,
        x + ((space ? 5.5 : i) - 5.5) * step,
        y + 0.95,
        z + (row - 1.5) * step,
        step * (space ? 5.83 : 0.8),
        0.92,
        step * 0.76,
        0.3,
      );
    }
  }
}

function dial(k, p, x, z, r, bg, cap) {
  k.cylinder(p, bg, x, 0.8, z, r + 0.91, 2);
  k.cylinder(p, cap, x, 3.1, z, r, 3.5);
  k.box(p, bg, x, 4.9, z - r * 0.65, 0.58, 0.24, r * 0.59);
}

function trackball(k, p, x, z, r, dark) {
  k.cylinder(p, dark ? black : silver, x, 1, z, r * 1.48, 2.5);
  k.cylinder(p, dark ? silver : charcoal, x, 2.26, z, r * 1.17, 0.65);
  k.ball(p, milk, x, 1, z, r);
}

const cubes = { 6: "50", 16: "60", 8: "70", 14: "90" };

function alpinion(k, root, id) {
  const { box, cylinder, cord } = k;
  const premium = id === 8 || id === 14;
  const accent = premium ? charcoal : navy;
  const sockets = id === 6 ? 4 : 5;

  // Split lower chassis, rounded outboard wheel carriers and recessed port bay.
  for (const s of sides) {
    for (const t of sides) {
      caster(k, root, s * 62, t * 65, 16.5, false, true);
      box(root, white, s * 56, 46, t * 53, 33, 15, 63, 7);
    }
    box(root, milk, s * 55, 43, 0, 18, 15, 106, 6);
  }
  box(root, accent, 0, 44, 54, 95, 15, 60, 5);
  box(root, white, 0, 99, -2, 106, 115, 106, 10);
  box(root, milk, 0, 145, -2, 107, 4, 107, 1.75);
  box(root, white, 0, 151, -2, 107, 15, 107, 7);
  box(root, accent, 0, 100, 53, 87, 99, 9, 4);
  box(root, black, 0, 131, 58, 80, 10, 3, 1.45);
  box(root, silver, 0, 131, 59.8, 78, 7, 2.6, 1.2);
  print(root, 0, 131, 61.14, 29, 5.3, "ALPINION", "#202733");
  print(root, 53.08, 111, -3, 62, 12, "X-CUBE " + cubes[id], "#192234", half);
  box(root, steel, 0, 94, -55, 83, 84, 2, 1);
  for (let j = 0; j < 12; j++)
    box(root, charcoal, 0, 71 + j * 4.5, -56.2, 62, 1.7, 0.6);
  for (const s of sides) {
    for (const z of [-25, 25])
      cylinder(root, silver, s * 53.5, 137, z, 2.6, 2, "x");
    cylinder(
      root,
      black,
      (id === 6 ? -34 : 25) + s * 5.3,
      152,
      51.3,
      3.2,
      2,
      "z",
    );
  }

  // Rear mast, articulated display arm and handles.
  box(root, accent, 0, 204, -33, 41, 96, 35, 4);
  box(root, charcoal, 0, 184, -13, 38, 23, 10, 2);
  for (const s of sides) {
    cylinder(root, black, s * 8.6, 184, -7.5, 6.6, 1.4, "z");
    cord(root, accent, 4, [
      [s * 16, 193, -33],
      [s * 44, 197, -33],
      [s * 54, 240, -47],
      [s * 62, 252, -49],
      [s * 88, 252, -49],
    ]);
  }
  box(root, silver, 0, 252, -36, 25, 32, 24, 4);
  box(root, milk, 0, 282, -43, 17, 51, 17, 4).rotation.x = -0.3;
  cylinder(root, steel, 0, 306, -51, 10, 25, "x");
  box(root, silver, 0, 332, -37, 16, 64, 17, 5).rotation.x = 0.48;
  cylinder(root, milk, 0, 360, -23, 9, 25, "x");
  const screen = group(root, 0, 360, -11, -0.09);
  monitor(
    k,
    screen,
    id,
    id === 14 ? 163 : premium ? 153 : 142,
    premium ? 95 : 93,
    "ALPINION",
    black,
    id === 6 || id === 14,
  );

  // Floating console and parked probes.
  box(root, accent, 0, 215, 9, 42, 27, 99, 5);
  const deck = group(root, 0, 234, 41, 0.14);
  const width = premium ? 152 : 142;
  box(deck, accent, 0, -7, 0, width, 15, 107, 7.4);
  box(deck, premium ? silver : steel, 0, -3, 0, width + 1, 2, 107, 0.9);
  box(deck, milk, 0, 0, 2, width - 18, 3, 82, 1.45);
  if (!premium) {
    box(deck, charcoal, 0, -21, 9, 106, 14, 73, 5);
    box(deck, black, 0, -21, 47, 85, 6, 5, 2.5);
  }
  for (const s of sides) {
    box(deck, black, s * 49, 1, 47, 29, 2, 5, 1);
    for (let j = 0; j < 2; j++) {
      const x = s * (width / 2 + 5),
        z = -18 + j * 22;
      box(deck, accent, s * (width / 2), -5, z, 16, 9, 16, 3);
      cylinder(deck, premium ? white : charcoal, x, -6, z, 9.2, 20, "y", 6.7);
      cylinder(deck, black, x, 4, z, 7, 0.9);
      if (id === 14) continue;
      const wand = group(deck, x, 5, z);
      wand.rotation.z = -0.21 * s;
      cylinder(wand, white, 0, 5, 0, 5, 17, "y", 3.5);
      box(wand, milk, 0, 15, 0, j ? 18 : 13, 8, 9, 3);
      box(wand, steel, 0, 19, 0, j ? 16 : 11, 2, 7, 0.9);
    }
  }
  const sub = group(deck, 0, 24, -28, -0.49);
  box(sub, black, 0, 0, 0, 86, 51, 5.8, 2);
  box(sub, glass, 0, 0, 3, 80, 45, 0.6, 0.25);
  if (id === 6 || id === 14) print(sub, 0, 0, 3.33, 80, 45, "settings");
  for (let i = -4; i <= 4; ++i)
    dial(k, deck, i * 13, 0, 3.7, steel, i % 2 ? silver : white);
  trackball(k, deck, premium ? (id === 8 ? 15 : -15) : 0, 24, 6.4, false);
  if (premium) {
    keyboard(k, deck, id === 8 ? -34 : 33, 16, 4.15, true, 1.8);
    box(deck, white, -3, 2.2, 39, 70, 3.2, 19, 1.5);
  }
  for (const s of sides) {
    if (premium && (id === 8 ? s < 0 : s > 0)) continue;
    for (let j = 0; j < 3; ++j)
      for (let i = 0; i < 4; ++i) {
        box(
          deck,
          i === 3 ? steel : white,
          s * (25 + i * 10),
          2.65,
          12 + j * 9,
          8,
          2.6,
          6,
          1,
        );
      }
  }
  for (let i = 0; i < sockets; i++) {
    const x = (i - (sockets - 1) / 2) * 15;
    box(root, black, x, 77, 58, 11, 36, 4, 1.9);
    box(root, steel, x, 77, 60.2, 4, 29, 1);
    if (id === 14 || i === 4) continue;
    const side = i < 2 ? -1 : 1;
    box(root, milk, x, 77, 65, 11.5, 27, 13, 4);
    cylinder(root, white, x, 94, 65, 2.5, 11, "y", 4);
    cord(root, milk, 1.27, [
      [x, 99, 65],
      [x - 7, 107 + i * 2, 66],
      [-49, 119 + i * 3, 64 + i],
      [-59, 144, -4 + i * 4],
      [-40, 165, -46],
      [side * 68, 185, -20 + i * 7],
      [side * (width / 2 + 5), 218, 23 + (i % 2) * 22],
    ]);
  }
}

function portable(k, root, id) {
  const { box, cylinder } = k;
  const i9 = id === 15;
  const body = i9 ? silver : steel;
  for (const x of [-73, 73])
    for (const z of [-56, 56]) cylinder(root, charcoal, x, 1.5, z, 6, 3);
  box(root, body, 0, 13, 0, 172, 22, 144, 9);
  box(root, i9 ? navy : 0x42434c, 0, 23, -1, 164, 5, 140, 2.45);
  box(root, black, 0, 16, 69, 95, 7, 6, 2);
  box(root, milk, 0, 13, 73, 72, 5, 6, 2);
  for (let i = 0; i < 20; i++)
    box(root, black, -86, 13, -39 + 4 * i, 1, 9, 1.7);
  if (i9) {
    for (const z of [-27, 27]) {
      box(root, black, 86, 13, z, 3, 14, 42, 1.4);
      box(root, silver, 87.5, 13, z, 2, 11, 37, 0.9);
      box(root, charcoal, 88.4, 13, z, 1, 6, 33);
      for (let i = -6; i <= 6; i++)
        cylinder(root, gold, 89, 13, z + 2.35 * i, 0.6, 1, "x");
    }
    for (const z of [-53, 0, 53]) cylinder(root, steel, 87, 13, z, 3.1, 3, "x");
  } else {
    for (let i = 0; i < 9; i++)
      box(root, black, 86, 13, 10 + i * 4, 1, 9, 1.75);
    for (const z of [-43, -22]) box(root, black, 86, 13, z, 2, 7, 14, 0.9);
    cylinder(root, black, 86, 13, -4, 3, 2, "x");
  }
  const deck = group(root, 0, 25.5, 0);
  keyboard(k, deck, 4, -22, 8.2, true);
  for (const x of [-62, -52, 62]) {
    for (let j = 0; j < 7; ++j)
      box(deck, silver, x, 1.35, -37 + j * 5, 6.7, 2.1, 2.7, 0.7);
  }
  for (let i = -4; i <= 4; i++) dial(k, deck, 15 * i, -49, 3.9, black, steel);
  for (const side of sides) {
    for (let j = 0; j < 4; ++j)
      for (let i = 0; i < 2; ++i) {
        box(
          deck,
          j === 2 && !i ? milk : steel,
          side * (55 + i * 12),
          1.3,
          8 + j * 12,
          9.5,
          2.6,
          7.4,
          1.2,
        );
      }
    for (let j = 0; j < 2; ++j)
      dial(k, deck, side * 35, 14 + j * 23, 6.8, black, steel);
    for (let i = 0; i < 3; ++i)
      cylinder(
        deck,
        i === 1 ? silver : milk,
        side * (7 + i * 8),
        1.6,
        10 + i * 6,
        3.1,
        2.8,
      );
  }
  box(deck, black, 0, 0.55, 57, 106, 2.3, 13, 1.1);
  trackball(k, deck, 0, 35, 9.8, true);
  cylinder(root, black, 0, 25, -64, 5, 140, "x");
  const lid = group(root, 0, 25, -64, i9 ? -0.28 : -0.38);
  box(lid, black, 0, 56, 0, 171, 115, 8, 4);
  box(lid, charcoal, 0, 56, 3.75, 166, 110, 1.6, 0.8);
  box(lid, glass, 0, 65, 4.62, 157, 79, 0.7, 0.3);
  if (!i9) print(lid, 0, 65, 5, 155, 77, id);
  print(lid, 0, 14, 4.63, 35, 6, "ALPINION");
  print(
    lid,
    0,
    58,
    -4.08,
    64,
    12,
    i9 ? "X-CUBE i9" : "X-CUBE i8",
    "#c1c9db",
    PI,
  );
  if (i9) box(lid, 0x5baf88, 73, 15, 4.7, 8, 9, 0.4);
}

function minisono(k, root) {
  const { box, cylinder, cord } = k;
  const display = group(root, 0, 2, -30, -0.42);
  box(display, steel, 0, 56, 0, 171, 113, 7, 3.45);
  box(display, black, 0, 56, 2.9, 170, 112, 2.2, 1.08);
  box(display, glass, 0, 56, 4, 154, 96, 0.4);
  print(display, 0, 56, 4.21, 154, 96, 24);
  cylinder(display, navy, 0, 108, 4, 1.2, 0.4, "z");
  print(display, 0, 79, -3.55, 55, 9, "miniSONO", "#e2f9fa", PI);
  box(root, charcoal, 0, 28, -88, 149, 82, 3.4, 1.5).rotation.x = 0.83;
  cylinder(root, silver, 0, 54, -58, 2.2, 150, "x");
  for (let i = 0; i < 2; ++i) {
    const x = i === 0 ? -24 : 51;
    const yaw = i ? -0.45 : -1.01;
    const wand = group(root, x, 8, i ? 81 : 55, 0, yaw);
    const tip = i ? 30 : 23;
    box(wand, milk, 0, 0, 0, 24, 15, 69, 7);
    box(wand, white, 0, 0.8, 5, 22, 14.5, 59, 7);
    box(wand, white, 0, 0, 30, tip, 15, 18, 6);
    box(wand, steel, 0, 0, 38, tip - 3, 11, 6, 2.9);
    cylinder(wand, white, 0, 0, -40, 6, 20, "z", 3);
    const logo = group(wand, 0, 8.15, -8, -half);
    print(logo, 0, 0, 0, 21, 5.1, "miniSONO", "#4e7e84");
    box(display, white, 90, 45 + i * 15, 0, 14, 8, 5, 2);
    const plug = display.localToWorld(new T.Vector3(96, 45 + i * 15, 0));
    cord(root, milk, 1.75, [
      [x - Math.sin(yaw) * 49, 8, (i ? 81 : 55) - Math.cos(yaw) * 49],
      [99 + i * 9, 5, 19 - i * 7],
      [135 + i * 6, 21, -22],
      [127 + i * 3, plug.y - 3, -46],
      plug.toArray(),
    ]);
  }
}

const scopes = {
  26: "HD-350",
  27: "HD-550",
  28: "HD-500",
  29: "HD-650",
  30: "X-2200",
  31: "X-2600",
};

function processor(k, p, id, lower) {
  const { box, cylinder } = k;
  const xSeries = id >= 30;
  const light = id === 26 || xSeries;
  const h = xSeries ? 46 : 32;
  const w = xSeries ? 98 : 102;
  const face = light ? white : black;
  for (const s of sides)
    for (const t of sides) {
      cylinder(p, steel, s * 38, -h / 2 - 1.4, t * 35, 4, 3.3);
    }
  box(p, milk, 0, 0, 0, w, h, 94, 4.7);
  box(p, face, 0, 0, 46, w - 2, h - 2, 8, 3.9);
  for (let i = -2; i <= 2; ++i) {
    for (let j = 0; j < 5; ++j)
      box(p, steel, w / 2, 6 - j * 3, i * 15, 0.45, 1.65, 10);
  }
  box(p, silver, 0, 0, -47, 88, h - 4, 1);
  for (let j = -4; j <= 4; j++) box(p, charcoal, j * 8, 0, -47.65, 3.3, 12, 1);
  print(
    p,
    -29,
    h / 2 - 5,
    50.12,
    26,
    4,
    "SonoScape",
    light ? "#262b39" : "#f9f9f9",
  );
  print(
    p,
    29,
    h / 2 - 5,
    50.12,
    23,
    4,
    scopes[id],
    light ? "#262b39" : "#f1f2f5",
  );
  const ports = xSeries ? [-10, 8] : [0];
  for (const y of ports) {
    cylinder(
      p,
      id === 29 ? cyan : silver,
      -29,
      y,
      51,
      xSeries ? 8.3 : 10,
      3,
      "z",
    );
    cylinder(
      p,
      lower && id === 26 ? cyan : black,
      -29,
      y,
      53,
      xSeries ? 6.4 : 8,
      3,
      "z",
    );
    if ((id === 26 && lower) || (id === 31 && y > 0)) continue;
    cylinder(p, steel, -29, y, 57, 5.4, 8, "z");
    cylinder(p, charcoal, -29, y, 64, 4, 8, "z", 5.6);
    for (let i = 0; i < 4; i++)
      cylinder(p, black, -29, y, 61 + i * 2.2, 5.4, 1.1, "z");
  }
  if (id === 31) {
    box(p, black, 13, -1, 50.6, 57, 32, 2, 0.98);
    print(p, 13, -1, 51.65, 53, 29, "settings");
    return;
  }
  for (let i = 0; i < 5; ++i) {
    for (let j = 0; j < 2; ++j)
      cylinder(
        p,
        j && i === 2 ? cyan : light ? silver : steel,
        -8 + 8 * i,
        (j - 0.5) * 8 - 2,
        50.4,
        xSeries ? 2.8 : 2.1,
        1.4,
        "z",
      );
  }
  cylinder(p, light ? cyan : gold, 37, 0, 50.4, 5.1, 1.6, "z");
  cylinder(p, face, 37, 0, 51.1, 4.2, 1.4, "z");
  cylinder(p, light ? steel : white, 37, 0, 52, 1, 0.5, "z");
}

function endoscopy(k, root, id) {
  const { box, cylinder, cord } = k;
  const compact = id === 26 || id >= 30;
  const advanced = id === 29;
  const name = scopes[id];
  const floor = 39;
  for (const s of sides) {
    for (const t of sides) {
      caster(k, root, s * 55, t * 49, 15, !compact && !advanced, false);
      box(
        root,
        compact ? charcoal : silver,
        s * 54,
        floor,
        t * 49,
        27,
        12,
        27,
        5.8,
      );
    }
    if (compact) cylinder(root, steel, s * 59, 162, 34, 3.3, 238);
    else box(root, white, s * 56, 162, -38, 12, 237, 32, 4);
  }
  box(root, white, 0, floor + 1, 0, 133, 16, 120, 8);
  box(root, milk, 0, floor + 1, 60, 83, 14, 8, 4);
  print(root, 0, floor, 64.1, 31, 5, "SonoScape", "#333a48");
  box(root, milk, 0, 159, -48, compact ? 37 : 106, 225, 14, 3);
  box(root, silver, 0, 159, -56, compact ? 26 : 91, 206, 5, 2);
  if (compact) {
    for (const x of [-15, 15]) cylinder(root, steel, x, 159, -48, 4, 223);
  } else {
    for (let i = -4; i <= 4; i++) {
      for (let j = 0; j < 3; ++j)
        box(root, steel, i * 10, 80 + j * 5, -40.8, 6.8, 2.2, 0.6);
    }
    print(root, 62.1, 110, -36, 30, 5, name, "#4b5261", half);
  }
  const shelf = (y) => {
    box(root, white, 0, y, 2, 115, 7, 107, 3.4);
    for (const s of sides) box(root, silver, 53 * s, y, 45, 10, 7.5, 21, 2);
  };
  shelf(112);
  shelf(compact ? 173 : 166);
  if (compact) {
    processor(k, group(root, 0, id === 26 ? 230 : 201, 3), id, false);
    if (id === 26) {
      processor(k, group(root, 0, 195, 3), id, true);
    }
  } else {
    processor(k, group(root, 0, 188, 3), id, true);
    processor(k, group(root, 0, 223, 3), id, false);
  }
  if (advanced) {
    box(root, charcoal, 0, 130, 8, 79, 28, 71, 2);
    box(root, black, 0, 131, 44, 77, 24, 3, 1);
    box(root, cyan, 26, 125, 46, 7, 2, 0.7);
    for (const x of [-25, 12]) {
      box(root, charcoal, x, 71, 8, 35, 45, 79, 3);
      box(root, black, x, 70, 48, 30, 38, 3, 1);
      cylinder(root, silver, x, 64, 50, 4, 3, "z");
      for (let i = -1; i <= 1; ++i)
        box(root, silver, x + i * 6, 79, 50, 3, 2, 1);
    }
    cylinder(root, white, 42, 69, 33, 11, 42);
    cylinder(root, cyan, 42, 91, 33, 10, 5);
  }

  // Sliding keyboard tray and VESA support.
  box(root, white, 0, 273, 0, 131, 15, 117, 7.4);
  box(root, silver, 0, 257, 13, 86, 5, 85, 2.4);
  keyboard(k, group(root, 0, 260, 30), 0, 0, 6.4, false);
  box(root, silver, 0, 270, 57, 79, 5, 9, 2.4);
  print(root, 0, 277, 58.7, 27, 4.4, "SonoScape", "#313946");
  const width = id === 26 ? 139 : id === 27 ? 148 : advanced ? 190 : 167;
  const height = width * 0.59;
  const cy = compact ? 359 : 350;
  const offset = id === 30 ? -26 : 0;
  if (compact || id === 27) {
    cylinder(root, steel, 0, 295, -40, 6, 30);
    cord(root, silver, 5, [
      [0, 307, -40],
      [offset - 30, 316, -34],
      [offset - 32, cy, -30],
      [offset, cy, -18],
    ]);
  } else {
    for (const s of sides) {
      cylinder(root, silver, s * 49, 316, -23, 6.6, 72);
      box(root, steel, s * 49, 349, -16, 14, 19, 10, 2.8);
    }
  }
  const display = group(root, offset, cy, -8, -0.035, id === 30 ? -0.12 : 0);
  monitor(
    k,
    display,
    id,
    width,
    height,
    "SonoScape",
    id === 26 ? white : black,
  );

  // Offset hanger, control head, flexible insertion tube and the processor cables.
  const right = width / 2 + (id === 30 ? -4 : 19);
  const top = id === 27 ? 396 : 410;
  cord(root, silver, 3.15, [
    [52, 273, -30],
    [right - 4, 280, -31],
    [right, 303, -30],
    [right, top, -30],
  ]);
  box(root, milk, right, top - 3, -22, 14, 19, 22, 4);
  box(root, silver, right + 6, top - 2, -6, 34, 6, 22, 2);
  const stem = group(root, right + 12, top, 5, 0.08);
  cylinder(stem, charcoal, 0, -9, 0, 6, 38, "y", 4);
  cylinder(stem, steel, 0, 6, 0, 7, 9);
  cylinder(stem, black, 0, 15, 0, 5, 13);
  for (let i = 0; i < 2; i++) {
    cylinder(stem, i ? steel : black, 0, 8, 7 + i * 4, 8 - 2 * i, 5, "z");
    cylinder(stem, silver, 7, 5 + i * 7, -1, 2, 7, "x");
  }
  cord(root, black, 1.43, [
    [right + 12, top - 22, 3],
    [right + 11, 345, -2],
    [right + 7, 243, -9],
    [right + 4, 121, -10],
  ]);
  const y = compact ? (id === 26 ? 230 : 191) : 223;
  const route = compact
    ? [
        [-29, y, 70],
        [-57, y - 4, 87],
        [-79, y + 18, 79],
        [-64, y + 55, 65],
        [32, 285, 65],
        [right + 13, 352, 33],
        [right + 15, top + 7, 7],
      ]
    : [
        [-29, y, 70],
        [-9, y - 21, 86],
        [40, y - 32, 87],
        [right + 27, 235, 62],
        [right + 35, 342, 35],
        [right + 15, top + 7, 7],
      ];
  cord(root, black, 2, route);
  if (id === 30) {
    cord(root, charcoal, 1.8, [
      [-29, 209, 71],
      [-56, 205, 86],
      [-85, 223, 57],
      [-65, 261, -3],
      [-51, 260, -40],
    ]);
  } else if (!compact) {
    cord(root, charcoal, 1.7, [
      [-29, 188, 71],
      [-12, 164, 86],
      [47, 171, 76],
      [66, 211, 38],
      [66, 262, 21],
    ]);
    cylinder(root, steel, 66, 271, 21, 5.5, 29);
    cylinder(root, black, 66, 294, 21, 4.4, 21);
    box(root, silver, 65, 271, 22, 19, 5, 14, 1.8);
  }
}

// The viewer rotates each complete instrument. Bake its fixed hardware into
// one indexed draw per finish, preserving the screen and text UVs separately.
function batchHardware(root) {
  const batches = new Map(),
    result = new T.Group();
  root.updateMatrixWorld(true);
  root.traverse((mesh) => {
    if (!mesh.isMesh) return;
    if (mesh.material.map) {
      const decal = mesh.clone();
      mesh.matrixWorld.decompose(decal.position, decal.quaternion, decal.scale);
      result.add(decal);
      return;
    }
    if (!batches.has(mesh.material)) batches.set(mesh.material, []);
    batches.get(mesh.material).push(mesh);
  });
  const v = new T.Vector3(),
    matrix = new T.Matrix3();
  for (const [material, items] of batches) {
    let vertices = 0,
      indices = 0;
    for (const { geometry } of items) {
      vertices += geometry.attributes.position.count;
      indices += geometry.index?.count ?? geometry.attributes.position.count;
    }
    const positions = new Float32Array(vertices * 3);
    const normals = new Float32Array(vertices * 3);
    const index =
      vertices > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
    let offset = 0,
      next = 0;
    for (const { geometry, matrixWorld } of items) {
      matrix.getNormalMatrix(matrixWorld);
      const { position, normal } = geometry.attributes;
      for (let i = 0; i < position.count; ++i) {
        v.fromBufferAttribute(position, i)
          .applyMatrix4(matrixWorld)
          .toArray(positions, (offset + i) * 3);
        v.fromBufferAttribute(normal, i)
          .applyNormalMatrix(matrix)
          .toArray(normals, (offset + i) * 3);
      }
      const count = geometry.index?.count ?? position.count;
      for (let i = 0; i < count; ++i)
        index[next++] = offset + (geometry.index ? geometry.index.getX(i) : i);
      offset += position.count;
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.BufferAttribute(positions, 3));
    geometry.setAttribute("normal", new T.BufferAttribute(normals, 3));
    geometry.setIndex(new T.BufferAttribute(index, 1));
    const merged = new T.Mesh(geometry, material);
    merged.receiveShadow = merged.castShadow = true;
    result.add(merged);
  }
  return result;
}

export function build(id) {
  const root = new T.Group();
  const k = parts();
  if (cubes[id]) alpinion(k, root, id);
  else if (id === 15 || id === 17) portable(k, root, id);
  else if (id === 24) minisono(k, root);
  else if (scopes[id]) endoscopy(k, root, id);
  else throw new Error("Unknown imaging model " + id);
  return batchHardware(root);
}
