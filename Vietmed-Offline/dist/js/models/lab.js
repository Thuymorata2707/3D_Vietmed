/**
 * Hình học minh hoạ thiết bị xét nghiệm theo ảnh trên Vietmed.
 * Mã số trùng với id trong danh mục. Trục Y thẳng đứng, mặt thao tác hướng +Z.
 * Tỷ lệ cục bộ chỉ để hiển thị, không dùng để suy ra kích thước lắp đặt.
 */
import { RoundedBoxGeometry } from "./rounded.js";

const models = {
  7: "BC-5380",
  9: "BS-240E",
  10: "BC-20s",
  11: "CL-960i",
  12: "BS-360E",
  13: "BS-600M",
  18: "CL-2600i",
  19: "BC-700(B)",
  20: "BC-760(B)",
  21: "UA-5600",
  22: "UA-600",
  23: "BC-30s",
  35: "LUMIPULSE G600II",
  37: "LUMIPULSE G1200",
  38: "HURO PATH S",
  41: "BA-88A",
  42: "UA-66",
  43: "BS-430",
  44: "CL-1000i",
  55: "EU-5600 Pro",
  57: "BC-6000",
  58: "BC-6800 Plus",
  59: "BS-1000M",
  68: "HURO PATH T",
};
const white = 0xf0f1f3,
  porcelain = 0xf9fafb,
  gray = 0xd4dade,
  silver = 0x9da9b3,
  edge = 0x4e5966,
  black = 0x151e29,
  steel = 0x9cabb5,
  lightBlue = 0x82b4d8,
  chrome = 0xbbc5cb,
  navy = 0x233445,
  cyan = 0x09bbda,
  green = 0x42dc94,
  amber = 0xeca845,
  purple = 0x955497,
  blue = 0x186694,
  clear = "window",
  smoke = "hood";
const half = Math.PI / 2;

// Giao diện hiển thị trên thân máy được vẽ cục bộ bằng Canvas.
function paintDisplay(ctx, type) {
  const fill = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  const ui = type === "ui",
    grid = type === "grid";
  fill(0, 0, 512, 320, "#edf2f6");
  fill(0, 0, 512, 34, ui ? "#128e9e" : "#213248");
  for (let i = 0; i < 9; i++) fill(15 + 55 * i, 12, 30, 7, "#d4e2ed");
  if (ui || grid) {
    for (let i = 0; i < 3; i++) {
      const x = i * 164 + 12;
      fill(x, 48, 156, 246, "#ffffff");
      fill(x, 48, 156, 40, grid ? "#31435b" : "#18afb1");
      fill(x + 12, 63, 85, 9, "white");
      for (let j = 0; j < 5; j++) {
        fill(
          x + 13,
          107 + j * 37,
          18,
          16,
          ["#6db9dc", "#d5b161", "#77b695"][j % 3],
        );
        fill(x + 43, 110 + j * 37, 92 - i * 8, 6, "#617a91");
        fill(x + 43, 120 + j * 37, 72 - j * 9, 3, "#bfccd8");
      }
    }
    return;
  }
  const count = type === "cbc" ? 4 : 3;
  const w = count === 4 ? 282 : 512,
    h = count === 4 ? 320 : 216;
  for (let j = 0; j < 14; j++) {
    fill(
      0,
      36 + (j * (h - 36)) / 14,
      w,
      (h - 36) / 14 - 1,
      j === 2 ? "#7fc8eb" : j % 2 ? "#e1e8f1" : "#fff",
    );
    for (let i = 0; i < 6; i++)
      fill(
        5 + (i * w) / 6,
        40 + (j * (h - 36)) / 14,
        w * (0.04 + ((i + 3 * j) % 7) * 0.009),
        4,
        "#687991",
      );
  }
  for (let i = 0; i < count; i++) {
    const pw = count === 4 ? 115 : 170,
      ph = count === 4 ? 143 : 85;
    const x = count === 4 ? 282 + (i % 2) * 115 : i * 170,
      y = count === 4 ? 35 + Math.floor(i / 2) * 143 : 216;
    fill(x, y, pw - 1, ph - 1, "#101724");
    for (let k = 1; k <= 4; k++) {
      fill(x + (pw * k) / 5, y, 1, ph, "#506074");
      fill(x, y + (ph * k) / 5, pw, 1, "#506074");
    }
    const c = ["#f16e75", "#54b7ff", "#96dd68", "#c188f2"][i];
    if (count === 4 && i < 2) {
      for (let k = 0; k < 500; k++)
        fill(
          x + 22 + Math.cos(k * 61) * (5 + k * 0.03) + k * 0.122,
          y + 85 + Math.sin(k * 1.97) * (2 + k * 0.04) - k * 0.075,
          2,
          2,
          c,
        );
    } else
      for (let k = 0; k < pw; k++) {
        const height =
          (0.66 * Math.exp(-Math.pow(k / pw - 0.26 - 0.09 * i, 2) * 97) +
            0.22 * Math.exp(-Math.pow(k / pw - 0.69, 2) * 105) +
            0.03) *
          ph;
        fill(x + k, y + ph - height - 4, 1, height, c);
      }
  }
  if (count === 3) fill(0, 301, 512, 19, "#efa534");
}

export function build(id) {
  const T = globalThis.THREE,
    root = new T.Group(),
    code = models[id];
  if (!code) throw new RangeError("Chưa có hình học xét nghiệm cho " + id);
  root.name = code;
  const materials = new Map(),
    geometries = new Map(),
    decals = new Map();
  const cache = (map, key, create) => {
    if (!map.has(key)) map.set(key, create());
    return map.get(key);
  };
  function surface(c) {
    return cache(materials, c, () => {
      const glass = c === smoke || c === clear;
      const metal = c === chrome || c === steel;
      return new T.MeshStandardMaterial({
        color: glass ? (c === smoke ? 0x23384b : 0xa9cfe0) : c,
        roughness: glass ? 0.17 : metal ? 0.28 : 0.37,
        metalness: metal ? 0.51 : 0.035,
        transparent: glass,
        depthWrite: !glass,
        opacity: glass ? (c === clear ? 0.37 : 0.74) : 1,
        side: glass ? T.DoubleSide : T.FrontSide,
      });
    });
  }
  function put(parent, obj, x, y, z) {
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  function group(x, y, z, rx = 0, parent = root) {
    const g = put(parent, new T.Group(), x, y, z);
    g.rotation.x = rx;
    return g;
  }
  function box(x, y, z, w, h, d, c = white, r = 0, parent = root) {
    const geo = cache(geometries, [w, h, d, r].join("/"), () =>
      r
        ? new RoundedBoxGeometry(
            w,
            h,
            d,
            r > 2 ? 3 : 1,
            Math.min(r, 0.493 * Math.min(w, h, d)),
          )
        : new T.BoxGeometry(w, h, d),
    );
    return put(parent, new T.Mesh(geo, surface(c)), x, y, z);
  }
  function cyl(x, y, z, r, h, c, front = false, parent = root) {
    const geo = cache(
      geometries,
      "c" + r + "/" + h,
      () => new T.CylinderGeometry(r, r, h, r > 4 ? 40 : 16),
    );
    const o = put(parent, new T.Mesh(geo, surface(c)), x, y, z);
    if (front) o.rotation.x = half;
    return o;
  }
  function rod(x, y, z, a, b, c, r, mat = steel, parent = root) {
    const v = new T.Vector3(a - x, b - y, c - z);
    const tube = cyl(
      (x + a) / 2,
      (y + b) / 2,
      (z + c) / 2,
      r,
      v.length(),
      mat,
      false,
      parent,
    );
    tube.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  }
  function print(
    parent,
    x,
    y,
    z,
    w,
    h,
    word,
    color = "#26313d",
    display = false,
  ) {
    if (typeof document === "undefined") return;
    const mat = cache(decals, [word, color, w, h].join(":"), () => {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = display ? 320 : Math.max(44, Math.round((512 * h) / w));
      const ctx = canvas.getContext("2d");
      if (!ctx) return surface(silver);
      if (display) paintDisplay(ctx, word);
      else {
        ctx.font =
          "bold " + Math.floor(canvas.height * 0.86) + "px Arial, sans-serif";
        ctx.fillStyle = color;
        ctx.textBaseline = "middle";
        ctx.textAlign = "center";
        ctx.fillText(word, 256, canvas.height * 0.51, 505);
      }
      const map = new T.CanvasTexture(canvas);
      map.encoding = T.sRGBEncoding;
      map.anisotropy = 4;
      return new T.MeshStandardMaterial({
        map,
        transparent: !display,
        alphaTest: display ? 0 : 0.15,
        roughness: 0.34,
        emissive: display ? 0x383838 : 0,
        emissiveMap: display ? map : null,
      });
    });
    const mesh = put(
      parent,
      new T.Mesh(new T.PlaneGeometry(w, h), mat),
      x,
      y,
      z,
    );
    mesh.castShadow = false;
    return mesh;
  }
  const label = (x, y, z, w, h, word, color) =>
    print(root, x, y, z, w, h, word, color);
  function lcd(parent, x, y, z, w, h, type = "ui", rim = black) {
    box(x, y, z, w, h, 1.15, rim, 0.55, parent);
    print(parent, x, y, z + 0.6, w * 0.944, h * 0.895, type, null, true);
  }
  function feet(w, d) {
    for (const x of [-1, 1])
      for (const z of [-1, 1])
        cyl(x * w * 0.405, 0.82, z * d * 0.397, 2.6, 1.64, edge);
  }
  function vents(x, y, z, n = 8, width = 18) {
    for (let i = 0; i < n; i++)
      box(x, y + i * 1.35, z, 0.16, 0.59, width, edge);
  }
  function back(w, d, h) {
    const z = -d / 2;
    box(w * 0.18, h * 0.36, z - 0.13, 12, 8, 0.46, edge, 0.2);
    box(w * 0.18, h * 0.36, z - 0.45, 7, 4, 0.4, black);
    for (let i = 0; i < 4; i++)
      box(-w * 0.2, h * 0.25 + i * 1.5, z - 0.06, 14, 0.56, 0.24, silver);
  }
  function rack(x, y, z, w, cap = purple, cols = 9, rows = 2) {
    const step = w / cols;
    box(x, y + 2, z, w + 1, 4, rows * step + 0.7, gray, 0.65);
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const X = x + (i - (cols - 1) / 2) * step,
          Z = z + (j - (rows - 1) / 2) * step;
        cyl(X, y + 5.7, Z, step * 0.32, 9, porcelain);
        cyl(
          X,
          y + 9.4,
          Z,
          step * 0.315,
          1.45,
          cap === amber ? amber : 0x73505a,
        );
        cyl(X, y + 11.4, Z, step * 0.39, 2.5, cap);
        if (!j) continue;
        box(X, y + 4.8, Z + step * 0.33, 0.63, 4.7, 0.23, edge);
      }
    }
    box(x, y + 7, z + rows * step * 0.5, w, 0.94, 1, white);
    for (let i = 0; i <= cols; i++)
      box(
        x + (i - cols / 2) * step,
        y + 4.6,
        z + rows * step * 0.5,
        0.62,
        5.5,
        0.88,
        white,
      );
  }
  function consoleArm(x, y, z, side = 1) {
    const X = x + side * 26;
    cyl(x, y + 7, z, 2.85, 16, gray);
    rod(x, y + 14, z, X, y + 14, z + 7, 2.15, gray);
    cyl(X, y + 18, z + 7, 2.55, 17, gray);
    box(X, y + 14, z + 14, 43, 1.7, 17, gray, 0.67);
    box(X - 3, y + 15.1, z + 15, 27, 1.1, 9, black, 0.4);
    for (let i = 0; i < 5; i++)
      box(X - 3, y + 15.8, z + 12 + i * 1.45, 26, 0.23, 0.59, edge);
    box(X + 15, y + 16, z + 15, 4.7, 2.8, 7, black, 1.3);
    box(X, y + 35, z + 8, 37, 24, 3.7, black, 0.88);
    lcd(root, X, y + 35, z + 9.8, 36, 23, id === 44 ? "table" : "ui");
    box(X + 14, y + 23.3, z + 9.9, 1, 0.38, 0.34, green);
  }
  function assayDeck(y, x = 0, size = 1) {
    const g = group(x, y, 0);
    g.scale.setScalar(size);
    for (const [a, b, r] of [
      [-19, 4, 13],
      [9, -4, 12],
      [20, 12, 6],
    ]) {
      cyl(a, 0.6, b, r, 1.3, silver, false, g);
      cyl(a, 1.45, b, r - 0.7, 0.7, lightBlue, false, g);
      cyl(a, 1.95, b, r - 1.4, 0.76, white, false, g);
      box(a, 2.77, b, 5, 1, 2, steel, 0.35, g);
    }
    for (const [a, b, h] of [
      [-11, -11, 15],
      [13, 4, 12],
      [22, -10, 16],
    ]) {
      cyl(a, h / 2, b, 1.1, h, steel, false, g);
      box(a - 4, h, b, 12, 3.4, 4, white, 0.9, g);
      cyl(a - 9, h / 2 + 2, b, 0.19, h - 3, steel, false, g);
    }
    box(27, 5, -9, 8, 10, 11, gray, 1, g);
    for (let i = 0; i < 5; i++)
      box(25 + i * 1.03, 9.75, -8, 0.55, 0.72, 6, edge, 0, g);
    box(16, 1, 21, 19, 1.42, 4.6, gray, 0.55, g);
    for (let i = 0; i < 5; i++)
      cyl(
        10 + i * 3,
        1.92,
        21,
        0.85,
        0.52,
        [green, blue, amber, steel, silver][i],
        false,
        g,
      );
  }
  function hingedLid(x, y, z, w, d, glass = clear, frame = edge) {
    const g = group(x, y, z, -1.025);
    box(0, 0, d / 2, w - 3, 2.3, d - 2, glass, 1, g);
    for (const side of [-1, 1]) {
      box(side * (w / 2 - 1.5), 0, d / 2, 3, 6, d, frame, 1.1, g);
      box(
        side * (w / 2 - 1.5),
        -4.7,
        d * 0.48,
        1.25,
        7,
        d * 0.86,
        glass,
        0.5,
        g,
      );
      const xx = x + side * (w / 2 - 2);
      rod(xx, y - 18, z + 6, xx, y + d * 0.32, z + d * 0.21, 0.58, chrome);
      rod(xx, y - 18, z + 6, xx, y - 2, z + 6, 1.06, black);
    }
    box(0, 0, d - 0.8, w, 5, 3, frame, 1, g);
    box(0, 0.6, d + 0.6, w * 0.19, 2.2, 0.92, black, 0.4, g);
    box(0, 0, 0, w, 4, 3, frame, 1, g);
  }

  // Huyết học, các máy lấy mẫu đơn.
  function bloodSingle() {
    const modern = id === 19,
      angled = id === 10;
    const d = modern ? 104 : 132;
    feet(100, d);
    back(100, d, 130);
    box(0, 66, -5, 100, 129, d - 10, white, 5);
    const z = d / 2;
    box(0, 66, z - 12, 99.5, 127, 12, porcelain, 4);
    vents(50, 16, -d * 0.28, 12, 26);
    if (modern) {
      box(0, 38, z - 6, 31, 68, 11, gray, 5);
      box(0, 33, z, 18, 37, 3, blue, 1.45);
      box(0, 33, z + 1.4, 15.7, 34.4, 2.5, cyan, 1.19);
      box(0, 33, z + 2.8, 12.8, 31, 1, porcelain, 0.45);
      box(0, 31, z + 3.5, 4, 15, 0.8, gray, 0.3);
      box(0, 26, z + 4, 3, 6, 0.5, 0xc53742);
      box(0, 93, z, 99, 79, 14, black, 6);
      lcd(root, 0, 94, z + 7, 94, 58, "cbc");
      label(0, 60, z + 7.08, 22, 5.8, "mindray", "#ffffff");
      box(0, 127, z + 7, 18, 0.9, 0.5, green);
      label(-33, 14, z - 5.91, 21, 4.6, code);
    } else {
      const g = group(0, 99, z - 1, angled ? -0.135 : -0.04);
      box(0, 0, 0, 99, 62, 18, angled ? 0x9fadc3 : 0x404550, 4, g);
      lcd(g, angled ? -12 : 0, 1, 9.1, angled ? 68 : 78, 53, "table", edge);
      print(
        g,
        angled ? 34 : 0,
        angled ? 21 : -28.2,
        9.1,
        17,
        4.1,
        "mindray",
        angled ? "#394353" : "#ffffff",
      );
      box(37, -24, 9, 12, 1, 0.7, green, 0, g);
      box(15, 38, z - 5, 30, 37, 4, silver, 1.9);
      for (const [r, col, off] of [
        [14, edge, -3],
        [12.5, 0x466ea0, -2],
        [11.2, gray, -1],
        [10.2, silver, 0],
      ])
        cyl(16, 33, z + off, r, 2.2, col, true);
      box(35, 23, z - 5, 4, 5, 0.45, amber);
      label(-32, 10, z - 5.92, 16, 4.3, code);
    }
  }

  // Bệ có hai khay ống lấy mẫu, hình dáng đầu đọc thay đổi theo đời máy.
  function rackAnalyzer() {
    const compact = id === 20,
      frontScreen = id === 57 || id === 58,
      urine = id === 55;
    const h = compact
      ? 148
      : id === 57
        ? 95
        : frontScreen
          ? 106
          : urine
            ? 85
            : 101;
    const d = compact ? 110 : 80;
    feet(100, d);
    back(100, d, h);
    box(0, 10, 0, 100, 17, d, white, 2.8);
    box(0, h / 2 + 6, -10, 99, h - 12, d - 20, white, 3.3);
    box(0, 19, d / 2 - 10, 93, 2, 19, edge, 0.88);
    for (let s of [-1, 1])
      rack(
        s * 27,
        20,
        d / 2 - 10,
        35,
        urine ? blue : purple,
        compact ? 7 : 10,
        compact ? 2 : 3,
      );
    vents(49.6, 26, -d / 2 + 14, 10, 17);
    const bottom = compact ? 54 : 36;
    box(0, (bottom + h) / 2, d / 2 - 15, 99, h - bottom, 23, white, 3);
    box(
      0,
      compact ? 37 : 28,
      d / 2 - 8,
      compact ? 18 : 22,
      compact ? 38 : 19,
      18,
      gray,
      2.2,
    );
    box(
      0,
      compact ? 38 : 28,
      d / 2 - 0.5,
      compact ? 17 : 21,
      compact ? 37 : 23,
      4.8,
      white,
      1.85,
    ).rotation.x = -0.28;
    if (urine) {
      box(-31.5, 61, 34, 36, 49, 12, porcelain, 1.7);
      box(36, 47, 34, 27, 20, 13, white, 1);
      box(36, 53, 39, 27, 6.5, 4, black, 0.72);
      box(36, 73, 26, 27, 22, 5, gray, 0.7);
      box(4, 61, 34, 35, 50, 13, 0x313740, 1.6);
      box(6, 42, 40.6, 10, 0.6, 0.55, green);
      label(-31, 80, 40.1, 16, 4, "mindray");
      label(36, 65, 28.56, 19, 4.8, code);
    } else if (id === 7) {
      box(0, 66, 34, 46, 66, 13, 0xe1e6ea, 1.8);
      box(0, 38, 40.5, 45, 8, 0.95, edge, 0.41);
      cyl(0, 38, 41.3, 0.61, 0.5, amber, true);
      for (let i of [32, 41]) cyl(i, 40, 36.9, 1.52, 1, silver, true);
      label(0, 84, 40.59, 19, 5, "mindray");
      label(32, 10, 40.08, 18, 4.3, code);
    } else if (compact) {
      box(0, 104, 51, 97, 84, 15, black, 5);
      box(0, 104, 46, 99, 87, 10, gray, 4);
      lcd(root, 0, 104, 58.6, 90, 62, "cbc");
      box(0, 141, 58.5, 16, 1, 0.8, green);
      label(0, 67, 58.62, 18, 4.6, "mindray", "#ffffff");
      label(30, 10, 55.07, 18, 4, code);
    } else {
      const x = id === 57 ? -7 : 0,
        w = id === 57 ? 44 : 49;
      box(0, (h + 49) / 2, 26, 98, h - 49, 18, porcelain, 3.2);
      box(x, (h + 33) / 2, 35, w, h - 33, 18, white, 3.5);
      box(x, (h + 34) / 2, 44, w - 3, h - 35, 3, 0xb9cacc, 1.2);
      lcd(root, x, h - 18, 45.62, w - 7, 25, "cbc", gray);
      box(x + 6, 44, 45.57, 14, 0.72, 0.33, green);
      label(x, h - 3, 45.6, 16, 3.8, "mindray");
      label(id === 57 ? 30 : -36, h - 7, 35.06, 18, 3.6, code);
      if (id === 58) box(0, 3, 0, 100.4, 3, 80.4, edge, 1);
    }
  }

  function chemistryBench() {
    const closed = id === 9,
      w = 116;
    feet(w, 79);
    back(w, 79, 69);
    box(0, 22, 0, w, 41, 79, white, 3.5);
    box(0, 47, -31, w, 41, 17, white, 3.7);
    box(0, 41, 36, 30, 3, 5.2, gray, 1.4);
    for (const x of [-48, 48]) cyl(x, 44, -25, 2.6, 3, steel);
    box(0, 39, 39.36, 23, 3, 1.2, silver, 0.58);
    vents(58.06, 48, -32, 7, 8);
    box(58.05, 13, -13, 0.45, 12, 19, gray, 0.21);
    box(58.36, 13, -12, 0.32, 7, 8, black);
    assayDeck(42, 0, 1.23);
    if (closed) {
      box(0, 51, 6, 115, 17, 65, smoke, 3.8);
      box(0, 61, 3, 114, 8.2, 68, 0x637180, 3.7).rotation.x = 0.16;
      box(0, 59, 34, 110, 4.7, 10, 0x6e7a86, 2).rotation.x = 0.47;
    } else {
      hingedLid(0, 65, -24, 115, 59);
      box(27, 55, -21, 11, 18, 4, 0x9c6c47, 1);
    }
    label(-43, 36, 39.57, 19, 4.5, "mindray");
    label(42, 36, 39.57, 18, 4.1, code);
  }

  function immunoBench() {
    const compact = id === 11,
      w = compact ? 138 : 147;
    feet(w, 77);
    box(0, 4, 0, w, 5, 77, compact ? gray : navy, 1.6);
    box(0, 24, 0, w, 41, 77, white, 2);
    box(7, 24, 38.57, 0.44, 39, 0.23, edge);
    box(0, 52, -28, w - 5, 61, 20, compact ? 0x3c6292 : white, 2.5);
    back(w - 5, 77, 70);
    vents(w / 2, 11, -20, 10, 20);
    if (compact) {
      box(-30, 55, 10, 71, 22, 56, 0x337db3, 2.5);
      box(-30, 55, 12, 68, 20, 55, smoke, 2.1);
      box(-30, 65.66, 11, 66, 1.4, 53, lightBlue, 0.64);
      label(-53, 76, -17.89, 17, 4.3, "mindray", "#ffffff");
      label(53, 37, 38.6, 16, 4, code);
      for (let i = 0; i < 6; i++)
        cyl(
          47 + (i % 3) * 5,
          76 - Math.floor(i / 3) * 5,
          -17.91,
          0.84,
          0.45,
          white,
          true,
        );
      cyl(35, 46, 8, 17, 3.6, gray);
      cyl(35, 48, 8, 14, 1.2, porcelain);
    } else {
      assayDeck(45, -13, 1.29);
      hingedLid(-1, 81, -19, 132, 57, smoke, navy);
      box(-33, 52, 16, 57, 13, 37, clear, 2.3);
      label(-47, 33, 38.61, 20, 5, "mindray");
      label(55, 36, 38.61, 19, 4.2, code);
      consoleArm(64, 45, -10);
      for (let i = 0; i < 4; i++)
        box(-16 + 3 * i, 35, 38.55, 1.7, 0.82, 0.34, i === 0 ? green : gray);
    }
  }

  function chemistryFloor() {
    const xLarge = id === 59,
      cuboid = id === 43,
      side = id === 18 ? -1 : 1;
    const w = cuboid ? 96 : xLarge ? 200 : id === 13 ? 164 : 137;
    const h = cuboid ? 86 : xLarge ? 89 : id === 13 ? 99 : 104,
      d = cuboid ? 87 : 91;
    const cap = cuboid ? white : navy,
      front = d / 2;
    feet(w, d);
    back(w, d, h);
    box(0, h / 2, -2, w, h - 4, d - 4, white, 3.2);
    box(0, h / 2 + 1, front - 5.5, w - 1, h - 2, 10, cap, 2.5);
    box(0, h - 2, 0, w, 5, d - 1, porcelain, 2.2);
    const ratio = 0.715;
    const doors =
      cuboid || id === 18 ? [0.5, 0.5] : [ratio / 2, ratio / 2, 1 - ratio];
    let start = -w / 2 + 2;
    for (const ratio of doors) {
      const span = (w - 4) * ratio;
      box(
        start + span / 2,
        (h - 14) / 2 + 2,
        front - 1.45,
        span - 0.55,
        h - 15,
        5,
        porcelain,
        1.74,
      );
      start += span;
    }
    const rail = group(0, h - 7.5, front - 0.4, -0.115);
    box(0, 0, 0, w - 2, 12, 5, cuboid ? white : edge, 1.9, rail);
    print(
      rail,
      -w / 2 + 15,
      1,
      2.57,
      18,
      4.5,
      "mindray",
      cuboid ? "#232d38" : "white",
    );
    print(
      rail,
      w / 2 - 14,
      1,
      2.57,
      17,
      3.9,
      code,
      cuboid ? "#232d38" : "white",
    );
    box(-10, -5.1, 2.58, 24, 1.2, 0.45, black, 0, rail);
    box(0, 4, front, w - 5, 4, 2, gray, 0.7);
    vents(w / 2, 20, -d * 0.26, 14, 25);
    const dx = cuboid ? 0 : xLarge ? -15 : id === 13 ? -10 : 3;
    box(dx, h + 13, -35, w * 0.87, 28, 17, white, 2.4);
    assayDeck(h + 0.5, dx, cuboid ? 1.18 : 1.44);
    if (xLarge) {
      box(dx, h + 14, 4, 123, 27, 69, smoke, 5);
      box(dx, h + 26, 4, 120, 4.4, 68, 0x53606a, 2);
      box(dx, h + 28.35, -21, 32, 1.4, 5, cyan, 0.67);
      box(70, h - 3, 22, 54, 5, 47, black, 1.9);
    } else {
      hingedLid(
        dx,
        h + 26,
        -28,
        cuboid ? 90 : w * 0.738,
        cuboid ? 50 : 51,
        cuboid ? clear : smoke,
        cuboid ? gray : edge,
      );
      if (cuboid) {
        for (const x of [-39, 39]) cyl(x, h + 2, 28, 3, 1.6, lightBlue);
      }
    }
    if (!cuboid) consoleArm(side * (w / 2 - 5), h + 0.3, -7, side);
    if (id === 18) {
      box(-50, h - 2, 36, 31, 10, 18, navy, 1.8);
      for (let i = 0; i < 9; i++) box(-62 + i * 3, h + 3, 37, 1, 1, 14, silver);
    }
  }

  function urineLoader() {
    feet(135, 102);
    back(135, 102, 90);
    box(0, 9, 0, 135, 16, 102, white, 1.7);
    box(0, 42, -24, 134, 57, 54, white, 2);
    box(-29, 68, -15, 77, 46, 72, porcelain, 2.35);
    box(-29, 46, -14, 77, 6, 72, black, 1.35);
    box(30, 60, -24, 58, 59, 54, white, 2.8);
    box(37, 49, 8, 60, 22, 44, gray, 1.38);
    box(37, 61, 8, 60, 6, 44, black, 1.6);
    box(65, 29, 8, 5, 25, 44, white, 1.4);
    box(-1, 17.1, 27, 127, 1, 43, edge);
    rack(-38, 17.5, 34, 45, amber, 11, 4);
    rack(38, 17.5, 34, 45, amber, 11, 4);
    box(0, 21, 28, 25, 8, 44, white, 1.8);
    box(0, 25, 28, 15, 2, 42, gray, 0.82);
    box(-28, 47, 22, 16, 0.8, 0.6, green);
    cyl(48, 51, 30, 2.5, 1.2, steel, true);
    label(-31, 82, 21.06, 24, 5.1, "mindray");
    label(19, 52, 30.11, 15, 4, code);
    vents(67.1, 24, -29, 7);
  }

  function lumipulse() {
    const floor = id === 37;
    const w = floor ? 152 : 114,
      h = floor ? 96 : 24,
      d = floor ? 82 : 77;
    feet(w, d);
    back(w, d, h);
    box(0, h / 2 + 1, 0, w, h - 1, d, white, 2);
    if (floor) {
      for (let x of [-48, -14, 18, 38]) {
        box(x, 43, d / 2, 0.65, 84, 0.43, edge);
        box(x - 2, 80, d / 2 + 0.25, 1.25, 7, 1.3, steel, 0.51);
      }
      box(0, 97, 0, 151, 13, 80, white, 2);
      box(-50, 96, d / 2, 51, 11, 1.6, black, 0.62);
      box(25, 94, d / 2, 99, 6, 1.65, blue, 0.5);
      box(-29, 96, d / 2 + 1, 6, 13, 1.72, amber, 0.56);
      box(-32, 113, -11, 83, 46, 57, porcelain, 1.75);
      box(-20, 114, 15, 54, 21, 9, smoke, 1);
      box(26, 110, 21, 88, 14, 31, white, 1.65);
      box(36, 119, -14, 51, 15, 23, gray, 1.32);
      label(-52, 127, 17.59, 32, 4.5, code);
      box(-1, 128, 17.54, 11, 1.4, 1, blue);
      box(38, 117.2, 27, 47, 2, 11, black, 0.72);
      cyl(57, 133, -10, 3.5, 43, steel);
      box(57, 148, -10, 48, 39, 5, black, 1.38);
      lcd(root, 57, 148, -7.5, 46, 37, "grid");
    } else {
      box(0, 20, 0, 114, 10, 78, edge, 1);
      box(0, 48, -15, 110, 49, 45, white, 2.7);
      box(-38, 46, 19, 36, 45, 37, smoke, 4);
      box(-38, 69, 16, 37, 10, 43, porcelain, 2.3);
      box(-28, 14, 37, 18, 20, 13, silver, 1.3);
      box(-28, 18, 44, 4, 8, 2, amber);
      box(-3, 27, 21, 29, 9, 36, edge, 1.6);
      box(34, 28, 21, 45, 14, 36, gray, 2);
      box(35, 49, -6, 38, 49, 31, porcelain, 1.85);
      const g = group(35, 36, 23, -1.24);
      box(0, 0, 0, 45, 31, 4, white, 1.1, g);
      lcd(g, -6, 0, 2.15, 21, 17, "grid");
      box(13, 0, 2, 9, 6, 2, edge, 0.4, g);
      label(34, 65, 9.59, 29, 4, code);
      for (let i = 0; i < 3; i++)
        box(6, 32, 12 + 7 * i, 4, 0.94, 1.2, [green, amber, lightBlue][i]);
    }
    vents(w / 2, h * 0.18, -19, Math.max(4, Math.floor(h / 7)));
  }

  // Máy để bàn với cụm hiển thị có độ nghiêng khác nhau.
  function benchtop() {
    const ua600 = id === 22,
      ua66 = id === 42;
    const w = 100,
      d = ua600 ? 113 : ua66 ? 83 : 85,
      h = ua600 ? 27 : ua66 ? 19 : 16;
    feet(w, d);
    box(0, 4, 0, w, 6, d, ua600 ? edge : silver, 1.5);
    box(0, h * 0.5 + 2, 0, w, h - 2, d, white, 2.8);
    vents(50.1, 6, -d * 0.19, 6, 22);
    const pitch = ua600 ? -0.32 : ua66 ? -0.21 : -0.145;
    const tilt = group(0, h - 1.4, 0, pitch);
    box(0, 0, 0, w - 2, 11, d - 6, gray, 2.4, tilt);
    box(0, 0, -d * 0.23, w - 2, h * 0.46, d * 0.45, white, 1.3, tilt);
    box(0, 6, -d * 0.25, w - 4, 6, d * 0.4, white, 1.8, tilt);
    const top = group(0, 8, 0, -half, tilt);
    if (ua600) {
      const screen = group(-21, 12, -25, -0.93, tilt);
      box(0, 0, 0, 50, 41, 17, edge, 2.4, screen);
      box(0, 7, 8, 39, 17, 3, black, 1.25, screen);
      box(0, 7, 9.4, 36, 14, 0.78, 0x2a4362, 0.32, screen);
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 8; i++)
          box(
            -19 + i * 5.4,
            -11 + j * 5,
            9,
            4.45,
            3.5,
            1.6,
            i === 6 && j === 1 ? amber : silver,
            0.42,
            screen,
          );
      box(10, -15, 2, 69, 60, 13, white, 2.7, top);
      box(10, -14, 8, 59, 49, 4, gray, 1.9, top);
      box(10, -14, 10, 53, 43, 3, porcelain, 1.3, top);
      box(-35, -24, 0, 22, 39, 4, black, 0.72, top);
      for (let i = 0; i < 7; i++)
        box(-32, -39 + i * 5, 2, 15, 2, 0.52, edge, 0, top);
      box(23, 25, 3, 24, 1, 1, black, 0, top);
      print(top, 23, 17, 2.3, 19, 5, "mindray");
    } else if (ua66) {
      box(-14, 1, 0, 62, 72, 6, white, 1.6, top);
      box(-14, -9, 3, 47, 37, 1.6, 0x1687bb, 0.73, top);
      box(-14, -6, 4, 35, 19, 0.68, 0x384456, 0.26, top);
      box(-14, -6, 4.5, 33, 17, 0.6, 0x61798a, 0.25, top);
      for (let i = 0; i < 5; i++)
        cyl(-30 + i * 8, -22, 4.6, 2.45, 1.6, white, true, top);
      box(-15, 24, 3, 32, 23, 2, gray, 0.7, top);
      box(-15, 16, 4.5, 27, 1.6, 0.7, black, 0, top);
      box(-15, 22, 4.9, 22, 11, 1, porcelain, 0, top);
      box(31, -21, -1, 16, 32, 4, black, 0.72, top);
      box(31, -21, 1.1, 1.3, 28, 1.2, white, 0, top);
      for (let x of [20, 42]) box(x, -19, 1.4, 8, 35, 8, gray, 1.1, top);
      box(31, 14, 1, 32, 34, 8, gray, 1.4, top);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++)
          cyl(20 + i * 7, 3 + j * 6, 5.1, 0.7, 0.3, edge, true, top);
      print(top, 31, 27, 5.2, 18, 4, "mindray");
    } else {
      box(12, 0, 1, 56, 68, 9, white, 2.3, top);
      lcd(top, 12, 7, 5.5, 43, 32, "grid", gray);
      print(top, 12, -21, 5.56, 18, 5, "mindray");
      box(-33, 0, 2, 24, 75, 12, gray, 1.85, top);
      box(-33, 19, 8, 20, 8, 2, black, 0.88, top);
      box(-33, -13, 8, 23, 42, 2, white, 0.72, top);
      cyl(-33, 14, 42, 3.6, 4.65, steel, true);
    }
    label(w * 0.32, 8, d * 0.5 + 0.07, 18, 3.4, code);
  }

  function cellProcessor() {
    const red = id === 68,
      d = red ? 129 : 148,
      h = red ? 46 : 34;
    feet(100, d);
    box(0, 4, 0, 97, 6, d - 3, gray, 2.9);
    box(0, h / 2, 0, 98, h - 3, d - 4, red ? 0xc5202e : gray, 5);
    box(0, h * 0.5, 2, 94, h, d - 4, white, 4.9);
    if (red) {
      box(0, 51, -19, 90, 20, 78, 0xc8cbd1, 4.3);
      box(0, 50, 20, 57, 6, 2.7, black, 1.2);
      for (let x of [-9, 9]) {
        box(x, 49, 24, 16, 2, 13, edge, 0.53);
        box(x, 50, 27, 10, 1.4, 11, white, 0.34);
        cyl(x, 63, -2, 6.4, 9, clear);
        cyl(x, 61, -2, 5.9, 1, white);
      }
      const panel = group(0, 45, 42, -1.42);
      box(0, 0, 0, 87, 41, 4.3, 0xc01024, 1.92, panel);
      lcd(panel, 0, -1, 2.2, 38, 30, "grid", white);
      print(panel, -30, 14, 2.19, 20, 4, "CellTraZone", "#ffffff");
      print(group(0, 61.1, 0, -half), 25, 43, 0, 22, 4, "CellTraZone");
    } else {
      box(0, 31, 0, 100, 11, 147, white, 4.3);
      box(0, 22, 72, 93, 12, 2.3, gray, 0.87);
      box(17, 24, 74, 42, 7, 2.1, black, 0.82);
      box(17, 24, 81, 36, 2.7, 15, edge, 0.91);
      box(17, 25, 85, 13, 2.15, 25, porcelain, 0.7);
      const top = group(0, 37, 0, -half);
      box(0, 30, 0, 84, 68, 2.4, 0x04bfda, 1.14, top);
      lcd(top, 0, 30, 1.24, 48, 35, "ui", white);
      print(top, -21, 56, 1.29, 24, 5, "CellTraZone", "#ffffff");
      cyl(18, 37, 30, 8.4, 2, edge);
      cyl(18, 43, 30, 7.3, 14, clear);
      cyl(18, 37.6, 30, 6.5, 1.4, porcelain);
      for (let i = 0; i < 6; i++)
        box(
          -24,
          36.68,
          24 + i * 4,
          i % 2 ? 17 : 20,
          0.32,
          1.42,
          i % 2 ? gray : silver,
        );
      print(top, -27, -55, 0, 26, 5, code);
    }
    vents(49.16, 8, -20, 8, 18);
    box(0, 14, -d / 2 + 1.1, 20, 9, 4, edge, 1);
    box(0, 14, -d / 2 - 1.1, 9, 6, 1, black, 0.4);
  }

  if ([10, 19, 23].includes(id)) bloodSingle();
  else if ([7, 20, 55, 57, 58].includes(id)) rackAnalyzer();
  else if ([9, 12].includes(id)) chemistryBench();
  else if ([11, 44].includes(id)) immunoBench();
  else if ([13, 18, 43, 59].includes(id)) chemistryFloor();
  else if (id === 21) urineLoader();
  else if ([35, 37].includes(id)) lumipulse();
  else if ([22, 41, 42].includes(id)) benchtop();
  else if ([38, 68].includes(id)) cellProcessor();
  root.updateMatrixWorld(true);
  return root;
}
