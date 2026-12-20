(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __export = (target, all2) => {
    for (var name in all2)
      __defProp(target, name, { get: all2[name], enumerable: true });
  };

  // dist/js/models/rounded.js
  function getUv(faceDirVector, normal, uvAxis, projectionAxis, radius, sideLength) {
    const totArcLength = 2 * Math.PI * radius / 4;
    const centerLength = Math.max(sideLength - 2 * radius, 0);
    const halfArc = Math.PI / 4;
    _tempNormal.copy(normal);
    _tempNormal[projectionAxis] = 0;
    _tempNormal.normalize();
    const arcUvRatio = 0.5 * totArcLength / (totArcLength + centerLength);
    const arcAngleRatio = 1 - _tempNormal.angleTo(faceDirVector) / halfArc;
    if (Math.sign(_tempNormal[uvAxis]) === 1) {
      return arcAngleRatio * arcUvRatio;
    } else {
      const lenUv = centerLength / (totArcLength + centerLength);
      return lenUv + arcUvRatio + arcUvRatio * (1 - arcAngleRatio);
    }
  }
  var BoxGeometry, Vector3, _tempNormal, RoundedBoxGeometry;
  var init_rounded = __esm({
    "dist/js/models/rounded.js"() {
      ({ BoxGeometry, Vector3 } = globalThis.THREE);
      _tempNormal = new Vector3();
      RoundedBoxGeometry = class extends BoxGeometry {
        constructor(width = 1, height = 1, depth = 1, segments = 2, radius = 0.1) {
          segments = segments * 2 + 1;
          radius = Math.min(width / 2, height / 2, depth / 2, radius);
          super(1, 1, 1, segments, segments, segments);
          if (segments === 1) return;
          const geometry2 = this.toNonIndexed();
          this.index = null;
          this.attributes.position = geometry2.attributes.position;
          this.attributes.normal = geometry2.attributes.normal;
          this.attributes.uv = geometry2.attributes.uv;
          const position = new Vector3();
          const normal = new Vector3();
          const box3 = new Vector3(width, height, depth).divideScalar(2).subScalar(radius);
          const positions = this.attributes.position.array;
          const normals = this.attributes.normal.array;
          const uvs = this.attributes.uv.array;
          const faceTris = positions.length / 6;
          const faceDirVector = new Vector3();
          const halfSegmentSize = 0.5 / segments;
          for (let i = 0, j = 0; i < positions.length; i += 3, j += 2) {
            position.fromArray(positions, i);
            normal.copy(position);
            normal.x -= Math.sign(normal.x) * halfSegmentSize;
            normal.y -= Math.sign(normal.y) * halfSegmentSize;
            normal.z -= Math.sign(normal.z) * halfSegmentSize;
            normal.normalize();
            positions[i + 0] = box3.x * Math.sign(position.x) + normal.x * radius;
            positions[i + 1] = box3.y * Math.sign(position.y) + normal.y * radius;
            positions[i + 2] = box3.z * Math.sign(position.z) + normal.z * radius;
            normals[i + 0] = normal.x;
            normals[i + 1] = normal.y;
            normals[i + 2] = normal.z;
            const side = Math.floor(i / faceTris);
            switch (side) {
              case 0:
                faceDirVector.set(1, 0, 0);
                uvs[j + 0] = getUv(faceDirVector, normal, "z", "y", radius, depth);
                uvs[j + 1] = 1 - getUv(faceDirVector, normal, "y", "z", radius, height);
                break;
              case 1:
                faceDirVector.set(-1, 0, 0);
                uvs[j + 0] = 1 - getUv(faceDirVector, normal, "z", "y", radius, depth);
                uvs[j + 1] = 1 - getUv(faceDirVector, normal, "y", "z", radius, height);
                break;
              case 2:
                faceDirVector.set(0, 1, 0);
                uvs[j + 0] = 1 - getUv(faceDirVector, normal, "x", "z", radius, width);
                uvs[j + 1] = getUv(faceDirVector, normal, "z", "x", radius, depth);
                break;
              case 3:
                faceDirVector.set(0, -1, 0);
                uvs[j + 0] = 1 - getUv(faceDirVector, normal, "x", "z", radius, width);
                uvs[j + 1] = 1 - getUv(faceDirVector, normal, "z", "x", radius, depth);
                break;
              case 4:
                faceDirVector.set(0, 0, 1);
                uvs[j + 0] = 1 - getUv(faceDirVector, normal, "x", "y", radius, width);
                uvs[j + 1] = 1 - getUv(faceDirVector, normal, "y", "x", radius, height);
                break;
              case 5:
                faceDirVector.set(0, 0, -1);
                uvs[j + 0] = getUv(faceDirVector, normal, "x", "y", radius, width);
                uvs[j + 1] = 1 - getUv(faceDirVector, normal, "y", "x", radius, height);
                break;
            }
          }
        }
      };
    }
  });

  // dist/js/models/lab.js
  var lab_exports = {};
  __export(lab_exports, {
    build: () => build
  });
  function paintDisplay(ctx, type) {
    const fill = (x, y, w2, h2, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w2, h2);
    };
    const ui = type === "ui", grid = type === "grid";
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
            ["#6db9dc", "#d5b161", "#77b695"][j % 3]
          );
          fill(x + 43, 110 + j * 37, 92 - i * 8, 6, "#617a91");
          fill(x + 43, 120 + j * 37, 72 - j * 9, 3, "#bfccd8");
        }
      }
      return;
    }
    const count = type === "cbc" ? 4 : 3;
    const w = count === 4 ? 282 : 512, h = count === 4 ? 320 : 216;
    for (let j = 0; j < 14; j++) {
      fill(
        0,
        36 + j * (h - 36) / 14,
        w,
        (h - 36) / 14 - 1,
        j === 2 ? "#7fc8eb" : j % 2 ? "#e1e8f1" : "#fff"
      );
      for (let i = 0; i < 6; i++)
        fill(
          5 + i * w / 6,
          40 + j * (h - 36) / 14,
          w * (0.04 + (i + 3 * j) % 7 * 9e-3),
          4,
          "#687991"
        );
    }
    for (let i = 0; i < count; i++) {
      const pw = count === 4 ? 115 : 170, ph = count === 4 ? 143 : 85;
      const x = count === 4 ? 282 + i % 2 * 115 : i * 170, y = count === 4 ? 35 + Math.floor(i / 2) * 143 : 216;
      fill(x, y, pw - 1, ph - 1, "#101724");
      for (let k = 1; k <= 4; k++) {
        fill(x + pw * k / 5, y, 1, ph, "#506074");
        fill(x, y + ph * k / 5, pw, 1, "#506074");
      }
      const c = ["#f16e75", "#54b7ff", "#96dd68", "#c188f2"][i];
      if (count === 4 && i < 2) {
        for (let k = 0; k < 500; k++)
          fill(
            x + 22 + Math.cos(k * 61) * (5 + k * 0.03) + k * 0.122,
            y + 85 + Math.sin(k * 1.97) * (2 + k * 0.04) - k * 0.075,
            2,
            2,
            c
          );
      } else
        for (let k = 0; k < pw; k++) {
          const height = (0.66 * Math.exp(-Math.pow(k / pw - 0.26 - 0.09 * i, 2) * 97) + 0.22 * Math.exp(-Math.pow(k / pw - 0.69, 2) * 105) + 0.03) * ph;
          fill(x + k, y + ph - height - 4, 1, height, c);
        }
    }
    if (count === 3) fill(0, 301, 512, 19, "#efa534");
  }
  function build(id) {
    const T7 = globalThis.THREE, root = new T7.Group(), code = models[id];
    if (!code) throw new RangeError("Ch\u01B0a c\xF3 h\xECnh h\u1ECDc x\xE9t nghi\u1EC7m cho " + id);
    root.name = code;
    const materials = /* @__PURE__ */ new Map(), geometries = /* @__PURE__ */ new Map(), decals = /* @__PURE__ */ new Map();
    const cache = (map, key2, create) => {
      if (!map.has(key2)) map.set(key2, create());
      return map.get(key2);
    };
    function surface(c) {
      return cache(materials, c, () => {
        const glass2 = c === smoke || c === clear;
        const metal = c === chrome || c === steel;
        return new T7.MeshStandardMaterial({
          color: glass2 ? c === smoke ? 2308171 : 11128800 : c,
          roughness: glass2 ? 0.17 : metal ? 0.28 : 0.37,
          metalness: metal ? 0.51 : 0.035,
          transparent: glass2,
          depthWrite: !glass2,
          opacity: glass2 ? c === clear ? 0.37 : 0.74 : 1,
          side: glass2 ? T7.DoubleSide : T7.FrontSide
        });
      });
    }
    function put(parent, obj, x, y, z) {
      obj.position.set(x, y, z);
      parent.add(obj);
      return obj;
    }
    function group3(x, y, z, rx = 0, parent = root) {
      const g = put(parent, new T7.Group(), x, y, z);
      g.rotation.x = rx;
      return g;
    }
    function box3(x, y, z, w, h, d, c = white, r = 0, parent = root) {
      const geo = cache(
        geometries,
        [w, h, d, r].join("/"),
        () => r ? new RoundedBoxGeometry(
          w,
          h,
          d,
          r > 2 ? 3 : 1,
          Math.min(r, 0.493 * Math.min(w, h, d))
        ) : new T7.BoxGeometry(w, h, d)
      );
      return put(parent, new T7.Mesh(geo, surface(c)), x, y, z);
    }
    function cyl(x, y, z, r, h, c, front = false, parent = root) {
      const geo = cache(
        geometries,
        "c" + r + "/" + h,
        () => new T7.CylinderGeometry(r, r, h, r > 4 ? 40 : 16)
      );
      const o = put(parent, new T7.Mesh(geo, surface(c)), x, y, z);
      if (front) o.rotation.x = half;
      return o;
    }
    function rod2(x, y, z, a, b, c, r, mat = steel, parent = root) {
      const v = new T7.Vector3(a - x, b - y, c - z);
      const tube = cyl(
        (x + a) / 2,
        (y + b) / 2,
        (z + c) / 2,
        r,
        v.length(),
        mat,
        false,
        parent
      );
      tube.quaternion.setFromUnitVectors(new T7.Vector3(0, 1, 0), v.normalize());
    }
    function print2(parent, x, y, z, w, h, word, color = "#26313d", display = false) {
      if (typeof document === "undefined") return;
      const mat = cache(decals, [word, color, w, h].join(":"), () => {
        const canvas = document.createElement("canvas");
        canvas.width = 512;
        canvas.height = display ? 320 : Math.max(44, Math.round(512 * h / w));
        const ctx = canvas.getContext("2d");
        if (!ctx) return surface(silver);
        if (display) paintDisplay(ctx, word);
        else {
          ctx.font = "bold " + Math.floor(canvas.height * 0.86) + "px Arial, sans-serif";
          ctx.fillStyle = color;
          ctx.textBaseline = "middle";
          ctx.textAlign = "center";
          ctx.fillText(word, 256, canvas.height * 0.51, 505);
        }
        const map = new T7.CanvasTexture(canvas);
        map.encoding = T7.sRGBEncoding;
        map.anisotropy = 4;
        return new T7.MeshStandardMaterial({
          map,
          transparent: !display,
          alphaTest: display ? 0 : 0.15,
          roughness: 0.34,
          emissive: display ? 3684408 : 0,
          emissiveMap: display ? map : null
        });
      });
      const mesh2 = put(
        parent,
        new T7.Mesh(new T7.PlaneGeometry(w, h), mat),
        x,
        y,
        z
      );
      mesh2.castShadow = false;
      return mesh2;
    }
    const label2 = (x, y, z, w, h, word, color) => print2(root, x, y, z, w, h, word, color);
    function lcd(parent, x, y, z, w, h, type = "ui", rim = black) {
      box3(x, y, z, w, h, 1.15, rim, 0.55, parent);
      print2(parent, x, y, z + 0.6, w * 0.944, h * 0.895, type, null, true);
    }
    function feet(w, d) {
      for (const x of [-1, 1])
        for (const z of [-1, 1])
          cyl(x * w * 0.405, 0.82, z * d * 0.397, 2.6, 1.64, edge);
    }
    function vents(x, y, z, n = 8, width = 18) {
      for (let i = 0; i < n; i++)
        box3(x, y + i * 1.35, z, 0.16, 0.59, width, edge);
    }
    function back(w, d, h) {
      const z = -d / 2;
      box3(w * 0.18, h * 0.36, z - 0.13, 12, 8, 0.46, edge, 0.2);
      box3(w * 0.18, h * 0.36, z - 0.45, 7, 4, 0.4, black);
      for (let i = 0; i < 4; i++)
        box3(-w * 0.2, h * 0.25 + i * 1.5, z - 0.06, 14, 0.56, 0.24, silver);
    }
    function rack(x, y, z, w, cap = purple, cols = 9, rows = 2) {
      const step = w / cols;
      box3(x, y + 2, z, w + 1, 4, rows * step + 0.7, gray, 0.65);
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const X = x + (i - (cols - 1) / 2) * step, Z = z + (j - (rows - 1) / 2) * step;
          cyl(X, y + 5.7, Z, step * 0.32, 9, porcelain);
          cyl(
            X,
            y + 9.4,
            Z,
            step * 0.315,
            1.45,
            cap === amber ? amber : 7557210
          );
          cyl(X, y + 11.4, Z, step * 0.39, 2.5, cap);
          if (!j) continue;
          box3(X, y + 4.8, Z + step * 0.33, 0.63, 4.7, 0.23, edge);
        }
      }
      box3(x, y + 7, z + rows * step * 0.5, w, 0.94, 1, white);
      for (let i = 0; i <= cols; i++)
        box3(
          x + (i - cols / 2) * step,
          y + 4.6,
          z + rows * step * 0.5,
          0.62,
          5.5,
          0.88,
          white
        );
    }
    function consoleArm(x, y, z, side = 1) {
      const X = x + side * 26;
      cyl(x, y + 7, z, 2.85, 16, gray);
      rod2(x, y + 14, z, X, y + 14, z + 7, 2.15, gray);
      cyl(X, y + 18, z + 7, 2.55, 17, gray);
      box3(X, y + 14, z + 14, 43, 1.7, 17, gray, 0.67);
      box3(X - 3, y + 15.1, z + 15, 27, 1.1, 9, black, 0.4);
      for (let i = 0; i < 5; i++)
        box3(X - 3, y + 15.8, z + 12 + i * 1.45, 26, 0.23, 0.59, edge);
      box3(X + 15, y + 16, z + 15, 4.7, 2.8, 7, black, 1.3);
      box3(X, y + 35, z + 8, 37, 24, 3.7, black, 0.88);
      lcd(root, X, y + 35, z + 9.8, 36, 23, id === 44 ? "table" : "ui");
      box3(X + 14, y + 23.3, z + 9.9, 1, 0.38, 0.34, green);
    }
    function assayDeck(y, x = 0, size = 1) {
      const g = group3(x, y, 0);
      g.scale.setScalar(size);
      for (const [a, b, r] of [
        [-19, 4, 13],
        [9, -4, 12],
        [20, 12, 6]
      ]) {
        cyl(a, 0.6, b, r, 1.3, silver, false, g);
        cyl(a, 1.45, b, r - 0.7, 0.7, lightBlue, false, g);
        cyl(a, 1.95, b, r - 1.4, 0.76, white, false, g);
        box3(a, 2.77, b, 5, 1, 2, steel, 0.35, g);
      }
      for (const [a, b, h] of [
        [-11, -11, 15],
        [13, 4, 12],
        [22, -10, 16]
      ]) {
        cyl(a, h / 2, b, 1.1, h, steel, false, g);
        box3(a - 4, h, b, 12, 3.4, 4, white, 0.9, g);
        cyl(a - 9, h / 2 + 2, b, 0.19, h - 3, steel, false, g);
      }
      box3(27, 5, -9, 8, 10, 11, gray, 1, g);
      for (let i = 0; i < 5; i++)
        box3(25 + i * 1.03, 9.75, -8, 0.55, 0.72, 6, edge, 0, g);
      box3(16, 1, 21, 19, 1.42, 4.6, gray, 0.55, g);
      for (let i = 0; i < 5; i++)
        cyl(
          10 + i * 3,
          1.92,
          21,
          0.85,
          0.52,
          [green, blue, amber, steel, silver][i],
          false,
          g
        );
    }
    function hingedLid(x, y, z, w, d, glass2 = clear, frame = edge) {
      const g = group3(x, y, z, -1.025);
      box3(0, 0, d / 2, w - 3, 2.3, d - 2, glass2, 1, g);
      for (const side of [-1, 1]) {
        box3(side * (w / 2 - 1.5), 0, d / 2, 3, 6, d, frame, 1.1, g);
        box3(
          side * (w / 2 - 1.5),
          -4.7,
          d * 0.48,
          1.25,
          7,
          d * 0.86,
          glass2,
          0.5,
          g
        );
        const xx = x + side * (w / 2 - 2);
        rod2(xx, y - 18, z + 6, xx, y + d * 0.32, z + d * 0.21, 0.58, chrome);
        rod2(xx, y - 18, z + 6, xx, y - 2, z + 6, 1.06, black);
      }
      box3(0, 0, d - 0.8, w, 5, 3, frame, 1, g);
      box3(0, 0.6, d + 0.6, w * 0.19, 2.2, 0.92, black, 0.4, g);
      box3(0, 0, 0, w, 4, 3, frame, 1, g);
    }
    function bloodSingle() {
      const modern = id === 19, angled = id === 10;
      const d = modern ? 104 : 132;
      feet(100, d);
      back(100, d, 130);
      box3(0, 66, -5, 100, 129, d - 10, white, 5);
      const z = d / 2;
      box3(0, 66, z - 12, 99.5, 127, 12, porcelain, 4);
      vents(50, 16, -d * 0.28, 12, 26);
      if (modern) {
        box3(0, 38, z - 6, 31, 68, 11, gray, 5);
        box3(0, 33, z, 18, 37, 3, blue, 1.45);
        box3(0, 33, z + 1.4, 15.7, 34.4, 2.5, cyan, 1.19);
        box3(0, 33, z + 2.8, 12.8, 31, 1, porcelain, 0.45);
        box3(0, 31, z + 3.5, 4, 15, 0.8, gray, 0.3);
        box3(0, 26, z + 4, 3, 6, 0.5, 12924738);
        box3(0, 93, z, 99, 79, 14, black, 6);
        lcd(root, 0, 94, z + 7, 94, 58, "cbc");
        label2(0, 60, z + 7.08, 22, 5.8, "mindray", "#ffffff");
        box3(0, 127, z + 7, 18, 0.9, 0.5, green);
        label2(-33, 14, z - 5.91, 21, 4.6, code);
      } else {
        const g = group3(0, 99, z - 1, angled ? -0.135 : -0.04);
        box3(0, 0, 0, 99, 62, 18, angled ? 10464707 : 4212048, 4, g);
        lcd(g, angled ? -12 : 0, 1, 9.1, angled ? 68 : 78, 53, "table", edge);
        print2(
          g,
          angled ? 34 : 0,
          angled ? 21 : -28.2,
          9.1,
          17,
          4.1,
          "mindray",
          angled ? "#394353" : "#ffffff"
        );
        box3(37, -24, 9, 12, 1, 0.7, green, 0, g);
        box3(15, 38, z - 5, 30, 37, 4, silver, 1.9);
        for (const [r, col, off] of [
          [14, edge, -3],
          [12.5, 4615840, -2],
          [11.2, gray, -1],
          [10.2, silver, 0]
        ])
          cyl(16, 33, z + off, r, 2.2, col, true);
        box3(35, 23, z - 5, 4, 5, 0.45, amber);
        label2(-32, 10, z - 5.92, 16, 4.3, code);
      }
    }
    function rackAnalyzer() {
      const compact = id === 20, frontScreen = id === 57 || id === 58, urine = id === 55;
      const h = compact ? 148 : id === 57 ? 95 : frontScreen ? 106 : urine ? 85 : 101;
      const d = compact ? 110 : 80;
      feet(100, d);
      back(100, d, h);
      box3(0, 10, 0, 100, 17, d, white, 2.8);
      box3(0, h / 2 + 6, -10, 99, h - 12, d - 20, white, 3.3);
      box3(0, 19, d / 2 - 10, 93, 2, 19, edge, 0.88);
      for (let s of [-1, 1])
        rack(
          s * 27,
          20,
          d / 2 - 10,
          35,
          urine ? blue : purple,
          compact ? 7 : 10,
          compact ? 2 : 3
        );
      vents(49.6, 26, -d / 2 + 14, 10, 17);
      const bottom = compact ? 54 : 36;
      box3(0, (bottom + h) / 2, d / 2 - 15, 99, h - bottom, 23, white, 3);
      box3(
        0,
        compact ? 37 : 28,
        d / 2 - 8,
        compact ? 18 : 22,
        compact ? 38 : 19,
        18,
        gray,
        2.2
      );
      box3(
        0,
        compact ? 38 : 28,
        d / 2 - 0.5,
        compact ? 17 : 21,
        compact ? 37 : 23,
        4.8,
        white,
        1.85
      ).rotation.x = -0.28;
      if (urine) {
        box3(-31.5, 61, 34, 36, 49, 12, porcelain, 1.7);
        box3(36, 47, 34, 27, 20, 13, white, 1);
        box3(36, 53, 39, 27, 6.5, 4, black, 0.72);
        box3(36, 73, 26, 27, 22, 5, gray, 0.7);
        box3(4, 61, 34, 35, 50, 13, 3225408, 1.6);
        box3(6, 42, 40.6, 10, 0.6, 0.55, green);
        label2(-31, 80, 40.1, 16, 4, "mindray");
        label2(36, 65, 28.56, 19, 4.8, code);
      } else if (id === 7) {
        box3(0, 66, 34, 46, 66, 13, 14804714, 1.8);
        box3(0, 38, 40.5, 45, 8, 0.95, edge, 0.41);
        cyl(0, 38, 41.3, 0.61, 0.5, amber, true);
        for (let i of [32, 41]) cyl(i, 40, 36.9, 1.52, 1, silver, true);
        label2(0, 84, 40.59, 19, 5, "mindray");
        label2(32, 10, 40.08, 18, 4.3, code);
      } else if (compact) {
        box3(0, 104, 51, 97, 84, 15, black, 5);
        box3(0, 104, 46, 99, 87, 10, gray, 4);
        lcd(root, 0, 104, 58.6, 90, 62, "cbc");
        box3(0, 141, 58.5, 16, 1, 0.8, green);
        label2(0, 67, 58.62, 18, 4.6, "mindray", "#ffffff");
        label2(30, 10, 55.07, 18, 4, code);
      } else {
        const x = id === 57 ? -7 : 0, w = id === 57 ? 44 : 49;
        box3(0, (h + 49) / 2, 26, 98, h - 49, 18, porcelain, 3.2);
        box3(x, (h + 33) / 2, 35, w, h - 33, 18, white, 3.5);
        box3(x, (h + 34) / 2, 44, w - 3, h - 35, 3, 12176076, 1.2);
        lcd(root, x, h - 18, 45.62, w - 7, 25, "cbc", gray);
        box3(x + 6, 44, 45.57, 14, 0.72, 0.33, green);
        label2(x, h - 3, 45.6, 16, 3.8, "mindray");
        label2(id === 57 ? 30 : -36, h - 7, 35.06, 18, 3.6, code);
        if (id === 58) box3(0, 3, 0, 100.4, 3, 80.4, edge, 1);
      }
    }
    function chemistryBench() {
      const closed = id === 9, w = 116;
      feet(w, 79);
      back(w, 79, 69);
      box3(0, 22, 0, w, 41, 79, white, 3.5);
      box3(0, 47, -31, w, 41, 17, white, 3.7);
      box3(0, 41, 36, 30, 3, 5.2, gray, 1.4);
      for (const x of [-48, 48]) cyl(x, 44, -25, 2.6, 3, steel);
      box3(0, 39, 39.36, 23, 3, 1.2, silver, 0.58);
      vents(58.06, 48, -32, 7, 8);
      box3(58.05, 13, -13, 0.45, 12, 19, gray, 0.21);
      box3(58.36, 13, -12, 0.32, 7, 8, black);
      assayDeck(42, 0, 1.23);
      if (closed) {
        box3(0, 51, 6, 115, 17, 65, smoke, 3.8);
        box3(0, 61, 3, 114, 8.2, 68, 6517120, 3.7).rotation.x = 0.16;
        box3(0, 59, 34, 110, 4.7, 10, 7240326, 2).rotation.x = 0.47;
      } else {
        hingedLid(0, 65, -24, 115, 59);
        box3(27, 55, -21, 11, 18, 4, 10251335, 1);
      }
      label2(-43, 36, 39.57, 19, 4.5, "mindray");
      label2(42, 36, 39.57, 18, 4.1, code);
    }
    function immunoBench() {
      const compact = id === 11, w = compact ? 138 : 147;
      feet(w, 77);
      box3(0, 4, 0, w, 5, 77, compact ? gray : navy, 1.6);
      box3(0, 24, 0, w, 41, 77, white, 2);
      box3(7, 24, 38.57, 0.44, 39, 0.23, edge);
      box3(0, 52, -28, w - 5, 61, 20, compact ? 3957394 : white, 2.5);
      back(w - 5, 77, 70);
      vents(w / 2, 11, -20, 10, 20);
      if (compact) {
        box3(-30, 55, 10, 71, 22, 56, 3374515, 2.5);
        box3(-30, 55, 12, 68, 20, 55, smoke, 2.1);
        box3(-30, 65.66, 11, 66, 1.4, 53, lightBlue, 0.64);
        label2(-53, 76, -17.89, 17, 4.3, "mindray", "#ffffff");
        label2(53, 37, 38.6, 16, 4, code);
        for (let i = 0; i < 6; i++)
          cyl(
            47 + i % 3 * 5,
            76 - Math.floor(i / 3) * 5,
            -17.91,
            0.84,
            0.45,
            white,
            true
          );
        cyl(35, 46, 8, 17, 3.6, gray);
        cyl(35, 48, 8, 14, 1.2, porcelain);
      } else {
        assayDeck(45, -13, 1.29);
        hingedLid(-1, 81, -19, 132, 57, smoke, navy);
        box3(-33, 52, 16, 57, 13, 37, clear, 2.3);
        label2(-47, 33, 38.61, 20, 5, "mindray");
        label2(55, 36, 38.61, 19, 4.2, code);
        consoleArm(64, 45, -10);
        for (let i = 0; i < 4; i++)
          box3(-16 + 3 * i, 35, 38.55, 1.7, 0.82, 0.34, i === 0 ? green : gray);
      }
    }
    function chemistryFloor() {
      const xLarge = id === 59, cuboid = id === 43, side = id === 18 ? -1 : 1;
      const w = cuboid ? 96 : xLarge ? 200 : id === 13 ? 164 : 137;
      const h = cuboid ? 86 : xLarge ? 89 : id === 13 ? 99 : 104, d = cuboid ? 87 : 91;
      const cap = cuboid ? white : navy, front = d / 2;
      feet(w, d);
      back(w, d, h);
      box3(0, h / 2, -2, w, h - 4, d - 4, white, 3.2);
      box3(0, h / 2 + 1, front - 5.5, w - 1, h - 2, 10, cap, 2.5);
      box3(0, h - 2, 0, w, 5, d - 1, porcelain, 2.2);
      const ratio = 0.715;
      const doors = cuboid || id === 18 ? [0.5, 0.5] : [ratio / 2, ratio / 2, 1 - ratio];
      let start = -w / 2 + 2;
      for (const ratio2 of doors) {
        const span = (w - 4) * ratio2;
        box3(
          start + span / 2,
          (h - 14) / 2 + 2,
          front - 1.45,
          span - 0.55,
          h - 15,
          5,
          porcelain,
          1.74
        );
        start += span;
      }
      const rail = group3(0, h - 7.5, front - 0.4, -0.115);
      box3(0, 0, 0, w - 2, 12, 5, cuboid ? white : edge, 1.9, rail);
      print2(
        rail,
        -w / 2 + 15,
        1,
        2.57,
        18,
        4.5,
        "mindray",
        cuboid ? "#232d38" : "white"
      );
      print2(
        rail,
        w / 2 - 14,
        1,
        2.57,
        17,
        3.9,
        code,
        cuboid ? "#232d38" : "white"
      );
      box3(-10, -5.1, 2.58, 24, 1.2, 0.45, black, 0, rail);
      box3(0, 4, front, w - 5, 4, 2, gray, 0.7);
      vents(w / 2, 20, -d * 0.26, 14, 25);
      const dx = cuboid ? 0 : xLarge ? -15 : id === 13 ? -10 : 3;
      box3(dx, h + 13, -35, w * 0.87, 28, 17, white, 2.4);
      assayDeck(h + 0.5, dx, cuboid ? 1.18 : 1.44);
      if (xLarge) {
        box3(dx, h + 14, 4, 123, 27, 69, smoke, 5);
        box3(dx, h + 26, 4, 120, 4.4, 68, 5464170, 2);
        box3(dx, h + 28.35, -21, 32, 1.4, 5, cyan, 0.67);
        box3(70, h - 3, 22, 54, 5, 47, black, 1.9);
      } else {
        hingedLid(
          dx,
          h + 26,
          -28,
          cuboid ? 90 : w * 0.738,
          cuboid ? 50 : 51,
          cuboid ? clear : smoke,
          cuboid ? gray : edge
        );
        if (cuboid) {
          for (const x of [-39, 39]) cyl(x, h + 2, 28, 3, 1.6, lightBlue);
        }
      }
      if (!cuboid) consoleArm(side * (w / 2 - 5), h + 0.3, -7, side);
      if (id === 18) {
        box3(-50, h - 2, 36, 31, 10, 18, navy, 1.8);
        for (let i = 0; i < 9; i++) box3(-62 + i * 3, h + 3, 37, 1, 1, 14, silver);
      }
    }
    function urineLoader() {
      feet(135, 102);
      back(135, 102, 90);
      box3(0, 9, 0, 135, 16, 102, white, 1.7);
      box3(0, 42, -24, 134, 57, 54, white, 2);
      box3(-29, 68, -15, 77, 46, 72, porcelain, 2.35);
      box3(-29, 46, -14, 77, 6, 72, black, 1.35);
      box3(30, 60, -24, 58, 59, 54, white, 2.8);
      box3(37, 49, 8, 60, 22, 44, gray, 1.38);
      box3(37, 61, 8, 60, 6, 44, black, 1.6);
      box3(65, 29, 8, 5, 25, 44, white, 1.4);
      box3(-1, 17.1, 27, 127, 1, 43, edge);
      rack(-38, 17.5, 34, 45, amber, 11, 4);
      rack(38, 17.5, 34, 45, amber, 11, 4);
      box3(0, 21, 28, 25, 8, 44, white, 1.8);
      box3(0, 25, 28, 15, 2, 42, gray, 0.82);
      box3(-28, 47, 22, 16, 0.8, 0.6, green);
      cyl(48, 51, 30, 2.5, 1.2, steel, true);
      label2(-31, 82, 21.06, 24, 5.1, "mindray");
      label2(19, 52, 30.11, 15, 4, code);
      vents(67.1, 24, -29, 7);
    }
    function lumipulse() {
      const floor = id === 37;
      const w = floor ? 152 : 114, h = floor ? 96 : 24, d = floor ? 82 : 77;
      feet(w, d);
      back(w, d, h);
      box3(0, h / 2 + 1, 0, w, h - 1, d, white, 2);
      if (floor) {
        for (let x of [-48, -14, 18, 38]) {
          box3(x, 43, d / 2, 0.65, 84, 0.43, edge);
          box3(x - 2, 80, d / 2 + 0.25, 1.25, 7, 1.3, steel, 0.51);
        }
        box3(0, 97, 0, 151, 13, 80, white, 2);
        box3(-50, 96, d / 2, 51, 11, 1.6, black, 0.62);
        box3(25, 94, d / 2, 99, 6, 1.65, blue, 0.5);
        box3(-29, 96, d / 2 + 1, 6, 13, 1.72, amber, 0.56);
        box3(-32, 113, -11, 83, 46, 57, porcelain, 1.75);
        box3(-20, 114, 15, 54, 21, 9, smoke, 1);
        box3(26, 110, 21, 88, 14, 31, white, 1.65);
        box3(36, 119, -14, 51, 15, 23, gray, 1.32);
        label2(-52, 127, 17.59, 32, 4.5, code);
        box3(-1, 128, 17.54, 11, 1.4, 1, blue);
        box3(38, 117.2, 27, 47, 2, 11, black, 0.72);
        cyl(57, 133, -10, 3.5, 43, steel);
        box3(57, 148, -10, 48, 39, 5, black, 1.38);
        lcd(root, 57, 148, -7.5, 46, 37, "grid");
      } else {
        box3(0, 20, 0, 114, 10, 78, edge, 1);
        box3(0, 48, -15, 110, 49, 45, white, 2.7);
        box3(-38, 46, 19, 36, 45, 37, smoke, 4);
        box3(-38, 69, 16, 37, 10, 43, porcelain, 2.3);
        box3(-28, 14, 37, 18, 20, 13, silver, 1.3);
        box3(-28, 18, 44, 4, 8, 2, amber);
        box3(-3, 27, 21, 29, 9, 36, edge, 1.6);
        box3(34, 28, 21, 45, 14, 36, gray, 2);
        box3(35, 49, -6, 38, 49, 31, porcelain, 1.85);
        const g = group3(35, 36, 23, -1.24);
        box3(0, 0, 0, 45, 31, 4, white, 1.1, g);
        lcd(g, -6, 0, 2.15, 21, 17, "grid");
        box3(13, 0, 2, 9, 6, 2, edge, 0.4, g);
        label2(34, 65, 9.59, 29, 4, code);
        for (let i = 0; i < 3; i++)
          box3(6, 32, 12 + 7 * i, 4, 0.94, 1.2, [green, amber, lightBlue][i]);
      }
      vents(w / 2, h * 0.18, -19, Math.max(4, Math.floor(h / 7)));
    }
    function benchtop() {
      const ua600 = id === 22, ua66 = id === 42;
      const w = 100, d = ua600 ? 113 : ua66 ? 83 : 85, h = ua600 ? 27 : ua66 ? 19 : 16;
      feet(w, d);
      box3(0, 4, 0, w, 6, d, ua600 ? edge : silver, 1.5);
      box3(0, h * 0.5 + 2, 0, w, h - 2, d, white, 2.8);
      vents(50.1, 6, -d * 0.19, 6, 22);
      const pitch = ua600 ? -0.32 : ua66 ? -0.21 : -0.145;
      const tilt = group3(0, h - 1.4, 0, pitch);
      box3(0, 0, 0, w - 2, 11, d - 6, gray, 2.4, tilt);
      box3(0, 0, -d * 0.23, w - 2, h * 0.46, d * 0.45, white, 1.3, tilt);
      box3(0, 6, -d * 0.25, w - 4, 6, d * 0.4, white, 1.8, tilt);
      const top = group3(0, 8, 0, -half, tilt);
      if (ua600) {
        const screen = group3(-21, 12, -25, -0.93, tilt);
        box3(0, 0, 0, 50, 41, 17, edge, 2.4, screen);
        box3(0, 7, 8, 39, 17, 3, black, 1.25, screen);
        box3(0, 7, 9.4, 36, 14, 0.78, 2769762, 0.32, screen);
        for (let j = 0; j < 2; j++)
          for (let i = 0; i < 8; i++)
            box3(
              -19 + i * 5.4,
              -11 + j * 5,
              9,
              4.45,
              3.5,
              1.6,
              i === 6 && j === 1 ? amber : silver,
              0.42,
              screen
            );
        box3(10, -15, 2, 69, 60, 13, white, 2.7, top);
        box3(10, -14, 8, 59, 49, 4, gray, 1.9, top);
        box3(10, -14, 10, 53, 43, 3, porcelain, 1.3, top);
        box3(-35, -24, 0, 22, 39, 4, black, 0.72, top);
        for (let i = 0; i < 7; i++)
          box3(-32, -39 + i * 5, 2, 15, 2, 0.52, edge, 0, top);
        box3(23, 25, 3, 24, 1, 1, black, 0, top);
        print2(top, 23, 17, 2.3, 19, 5, "mindray");
      } else if (ua66) {
        box3(-14, 1, 0, 62, 72, 6, white, 1.6, top);
        box3(-14, -9, 3, 47, 37, 1.6, 1476539, 0.73, top);
        box3(-14, -6, 4, 35, 19, 0.68, 3687510, 0.26, top);
        box3(-14, -6, 4.5, 33, 17, 0.6, 6388106, 0.25, top);
        for (let i = 0; i < 5; i++)
          cyl(-30 + i * 8, -22, 4.6, 2.45, 1.6, white, true, top);
        box3(-15, 24, 3, 32, 23, 2, gray, 0.7, top);
        box3(-15, 16, 4.5, 27, 1.6, 0.7, black, 0, top);
        box3(-15, 22, 4.9, 22, 11, 1, porcelain, 0, top);
        box3(31, -21, -1, 16, 32, 4, black, 0.72, top);
        box3(31, -21, 1.1, 1.3, 28, 1.2, white, 0, top);
        for (let x of [20, 42]) box3(x, -19, 1.4, 8, 35, 8, gray, 1.1, top);
        box3(31, 14, 1, 32, 34, 8, gray, 1.4, top);
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 4; j++)
            cyl(20 + i * 7, 3 + j * 6, 5.1, 0.7, 0.3, edge, true, top);
        print2(top, 31, 27, 5.2, 18, 4, "mindray");
      } else {
        box3(12, 0, 1, 56, 68, 9, white, 2.3, top);
        lcd(top, 12, 7, 5.5, 43, 32, "grid", gray);
        print2(top, 12, -21, 5.56, 18, 5, "mindray");
        box3(-33, 0, 2, 24, 75, 12, gray, 1.85, top);
        box3(-33, 19, 8, 20, 8, 2, black, 0.88, top);
        box3(-33, -13, 8, 23, 42, 2, white, 0.72, top);
        cyl(-33, 14, 42, 3.6, 4.65, steel, true);
      }
      label2(w * 0.32, 8, d * 0.5 + 0.07, 18, 3.4, code);
    }
    function cellProcessor() {
      const red = id === 68, d = red ? 129 : 148, h = red ? 46 : 34;
      feet(100, d);
      box3(0, 4, 0, 97, 6, d - 3, gray, 2.9);
      box3(0, h / 2, 0, 98, h - 3, d - 4, red ? 12918830 : gray, 5);
      box3(0, h * 0.5, 2, 94, h, d - 4, white, 4.9);
      if (red) {
        box3(0, 51, -19, 90, 20, 78, 13159377, 4.3);
        box3(0, 50, 20, 57, 6, 2.7, black, 1.2);
        for (let x of [-9, 9]) {
          box3(x, 49, 24, 16, 2, 13, edge, 0.53);
          box3(x, 50, 27, 10, 1.4, 11, white, 0.34);
          cyl(x, 63, -2, 6.4, 9, clear);
          cyl(x, 61, -2, 5.9, 1, white);
        }
        const panel3 = group3(0, 45, 42, -1.42);
        box3(0, 0, 0, 87, 41, 4.3, 12587044, 1.92, panel3);
        lcd(panel3, 0, -1, 2.2, 38, 30, "grid", white);
        print2(panel3, -30, 14, 2.19, 20, 4, "CellTraZone", "#ffffff");
        print2(group3(0, 61.1, 0, -half), 25, 43, 0, 22, 4, "CellTraZone");
      } else {
        box3(0, 31, 0, 100, 11, 147, white, 4.3);
        box3(0, 22, 72, 93, 12, 2.3, gray, 0.87);
        box3(17, 24, 74, 42, 7, 2.1, black, 0.82);
        box3(17, 24, 81, 36, 2.7, 15, edge, 0.91);
        box3(17, 25, 85, 13, 2.15, 25, porcelain, 0.7);
        const top = group3(0, 37, 0, -half);
        box3(0, 30, 0, 84, 68, 2.4, 311258, 1.14, top);
        lcd(top, 0, 30, 1.24, 48, 35, "ui", white);
        print2(top, -21, 56, 1.29, 24, 5, "CellTraZone", "#ffffff");
        cyl(18, 37, 30, 8.4, 2, edge);
        cyl(18, 43, 30, 7.3, 14, clear);
        cyl(18, 37.6, 30, 6.5, 1.4, porcelain);
        for (let i = 0; i < 6; i++)
          box3(
            -24,
            36.68,
            24 + i * 4,
            i % 2 ? 17 : 20,
            0.32,
            1.42,
            i % 2 ? gray : silver
          );
        print2(top, -27, -55, 0, 26, 5, code);
      }
      vents(49.16, 8, -20, 8, 18);
      box3(0, 14, -d / 2 + 1.1, 20, 9, 4, edge, 1);
      box3(0, 14, -d / 2 - 1.1, 9, 6, 1, black, 0.4);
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
  var models, white, porcelain, gray, silver, edge, black, steel, lightBlue, chrome, navy, cyan, green, amber, purple, blue, clear, smoke, half;
  var init_lab = __esm({
    "dist/js/models/lab.js"() {
      init_rounded();
      models = {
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
        68: "HURO PATH T"
      };
      white = 15790579;
      porcelain = 16382715;
      gray = 13949662;
      silver = 10332595;
      edge = 5134694;
      black = 1383977;
      steel = 10267573;
      lightBlue = 8565976;
      chrome = 12305867;
      navy = 2307141;
      cyan = 637914;
      green = 4381844;
      amber = 15509573;
      purple = 9786519;
      blue = 1599124;
      clear = "window";
      smoke = "hood";
      half = Math.PI / 2;
    }
  });

  // dist/js/models/imaging-display.js
  function speckle(seed) {
    return () => {
      seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
      return seed / 4294967296;
    };
  }
  function ultrasound(g, id) {
    const noise = speckle(id);
    g.fillStyle = "#070c13";
    g.fillRect(0, 0, 640, 360);
    g.fillStyle = "#1e303d";
    g.fillRect(0, 0, 640, 24);
    g.fillRect(0, 325, 640, 35);
    g.fillStyle = "#bee4ff";
    g.font = "bold 14px Arial";
    g.fillText(id === 24 ? "miniSONO" : "ALPINION", 10, 17);
    g.fillText("B   /   CF       2D      \u25C0      \u25B6", 435, 17);
    for (let i = 0; i < 12; ++i) {
      g.fillStyle = i === 3 ? "#126492" : "#15202c";
      g.fillRect(7, 32 + 24 * i, 85, 20);
      g.fillStyle = "#658ca6";
      g.fillRect(18, 41 + 24 * i, 16 + i % 4 * 10, 3);
      g.fillRect(530, 42 + 11 * i, 12 + i % 5 * 13, 2);
      g.fillRect(14 + i * 52, 340, 37, 3);
    }
    if (id === "settings") {
      for (let y = 0; y < 4; ++y)
        for (let x = 0; x < 4; ++x) {
          g.fillStyle = y === x ? "#16698d" : "#263643";
          g.fillRect(110 + 102 * x, 42 + 70 * y, 93, 60);
          g.fillStyle = "#a4c7da";
          g.fillRect(130 + 102 * x, 69 + 70 * y, 51, 5);
        }
      return;
    }
    const linear = id === 17 || id === 24;
    g.save();
    g.beginPath();
    if (linear) g.rect(184, 42, 263, id === 24 ? 134 : 238);
    else {
      g.moveTo(310, 12);
      g.arc(310, 12, 295, 0.94, 2.2);
      g.closePath();
    }
    g.clip();
    for (let y = 26; y < 315; y += 2)
      for (let x = 126; x < 490; x += 2) {
        const r = Math.hypot((x - 320) * 0.71, y - 175);
        const u = linear ? y + x / 11 : r + 12 * Math.sin(x / 33 + y / 42);
        const gray4 = 12 + noise() * (50 + 46 * Math.cos(u / 8) + 57 * Math.sin(u / 24) ** 2);
        const color = linear ? Math.abs(u - 131) < 21 : Math.abs(y - 153 - Math.sin(x / 51) * 36) < 10 + 12 * Math.sin(x / 11);
        g.fillStyle = color ? linear || id === 6 && x < 329 ? "rgb(" + (145 + gray4) + ",49,20)" : "rgb(0," + gray4 + ",245)" : "rgb(" + gray4 + "," + gray4 + "," + (gray4 + 5) + ")";
        g.fillRect(x, y, 2, 2);
      }
    g.restore();
    if (id === 24) {
      g.fillStyle = "#c2c9d9";
      for (let x = 120; x < 500; x++) {
        const t = x % 91;
        g.fillRect(x, 293, 1, -(80 * Math.exp(-t / 17) + noise() * 18));
      }
    }
  }
  function endoscopy(g, id) {
    const noise = speckle(id);
    if (id === 27) {
      const sky = g.createRadialGradient(270, 161, 10, 300, 150, 338);
      sky.addColorStop(0, "#70819d");
      sky.addColorStop(1, "#061120");
      g.fillStyle = sky;
      g.fillRect(0, 0, 640, 360);
      g.fillStyle = "white";
      g.font = "italic bold 42px Arial";
      g.fillText("SonoScape", 204, 186);
      return;
    }
    g.fillStyle = "#080b0d";
    g.fillRect(0, 0, 640, 360);
    g.beginPath();
    if (id >= 29) g.arc(306, 179, 204, 0, Math.PI * 2);
    else g.rect(0, 0, 640, 360);
    g.clip();
    const cx = id === 26 ? 417 : 269;
    const cy = id === 28 ? 83 : 205;
    const hue = id === 31 ? 25 : 11;
    for (let r = 550; r >= 0; r -= 1.8) {
      g.beginPath();
      for (let a = 0; a < 6.4; a += 0.08) {
        const d = r * (1 + 0.09 * Math.sin(3 * a + r / 75) + 0.02 * Math.cos(12 * a + r / 40));
        g.lineTo(cx + Math.cos(a) * d * 1.19, cy + Math.sin(a) * d);
      }
      const v = id === 29 || id === 30 ? 61 : 13 + Math.min(r * 0.28, 46) + 10 * Math.cos(r / 19);
      g.fillStyle = "hsl(" + hue + ",55%," + (v + 4 * noise()) + "%)";
      g.fill();
    }
    for (let i = 0; i < 1e4; ++i) {
      g.fillStyle = i % 2 ? "#46120829" : "#ffeed028";
      g.fillRect(noise() * 640, noise() * 360, 3, 2);
    }
  }
  function print(p, x, y, z, w, h, value, ink = "#edf5fc", yaw = 0) {
    if (typeof document === "undefined") return;
    const c = document.createElement("canvas");
    const screen = typeof value === "number" || value === "settings";
    c.width = screen ? 640 : 512;
    c.height = screen ? 360 : 96;
    const g = c.getContext("2d");
    if (!g) return;
    if (screen) (value >= 26 ? endoscopy : ultrasound)(g, value);
    else {
      g.fillStyle = ink;
      g.font = "italic bold 73px Arial, sans-serif";
      g.textAlign = "center";
      g.fillText(value, 256, 74, 505);
    }
    const map = new T2.CanvasTexture(c);
    map.encoding = T2.sRGBEncoding;
    map.anisotropy = 4;
    const mesh2 = new T2.Mesh(
      new T2.PlaneGeometry(w, h),
      new T2.MeshBasicMaterial({ map, transparent: !screen, toneMapped: false })
    );
    mesh2.position.set(x, y, z);
    mesh2.rotation.y = yaw;
    p.add(mesh2);
  }
  var T2;
  var init_imaging_display = __esm({
    "dist/js/models/imaging-display.js"() {
      T2 = globalThis.THREE;
    }
  });

  // dist/js/models/imaging.js
  var imaging_exports = {};
  __export(imaging_exports, {
    build: () => build2
  });
  function group(p, x, y, z, tilt = 0, yaw = 0) {
    const node = new T3.Group();
    node.position.set(x, y, z);
    node.rotation.set(tilt, yaw, 0);
    p.add(node);
    return node;
  }
  function parts() {
    const materials = /* @__PURE__ */ new Map(), geometries = /* @__PURE__ */ new Map();
    function geo(key2, create) {
      if (!geometries.has(key2)) geometries.set(key2, create());
      return geometries.get(key2);
    }
    function add(p, geometry, color, x, y, z) {
      if (!materials.has(color)) {
        const bright = color === cyan2 || color === gold;
        const metal = color === silver2 || color === steel2;
        materials.set(
          color,
          new T3.MeshStandardMaterial({
            color,
            roughness: color === glass ? 0.23 : metal ? 0.34 : 0.51,
            metalness: metal ? 0.36 : 0.045,
            emissive: bright ? color : 0,
            emissiveIntensity: 0.2
          })
        );
      }
      const mesh2 = new T3.Mesh(geometry, materials.get(color));
      mesh2.position.set(x, y, z);
      mesh2.castShadow = mesh2.receiveShadow = true;
      p.add(mesh2);
      return mesh2;
    }
    function box3(p, c, x, y, z, w, h, d, r = 0) {
      const geometry = geo(
        ["b", w, h, d, r].join(),
        () => r > 0 ? new RoundedBoxGeometry(w, h, d, r > 3 ? 3 : 1, r) : new T3.BoxGeometry(w, h, d)
      );
      return add(p, geometry, c, x, y, z);
    }
    function cylinder2(p, c, x, y, z, top, height, axis = "y", bottom = top) {
      const geometry = geo(
        ["c", top, bottom, height].join(),
        () => new T3.CylinderGeometry(top, bottom, height, top <= 2 ? 12 : 24)
      );
      const m = add(p, geometry, c, x, y, z);
      if (axis === "x") m.rotation.z = -half2;
      if (axis === "z") m.rotation.x = half2;
      return m;
    }
    function ball(p, c, x, y, z, radius) {
      return add(
        p,
        geo("s" + radius, () => new T3.SphereGeometry(radius, 20, 14)),
        c,
        x,
        y,
        z
      );
    }
    function cord(p, c, r, points) {
      const path = new T3.CatmullRomCurve3(points.map((v) => new T3.Vector3(...v)));
      return add(
        p,
        new T3.TubeGeometry(path, points.length * 6, r, 8, false),
        c,
        0,
        0,
        0
      );
    }
    return { box: box3, cylinder: cylinder2, ball, cord };
  }
  function caster(k, p, x, z, size, light, twin) {
    const { box: box3, cylinder: cylinder2 } = k;
    const wheel = group(p, x, 0, z, 0, 0.17);
    cylinder2(wheel, silver2, 0, 2.05 * size, 0, 0.45 * size, 0.9 * size);
    box3(wheel, steel2, 0, 1.45 * size, -2, size * 0.44, size, 1.32 * size, 2);
    for (const side of sides) {
      if (twin || side === 1)
        cylinder2(
          wheel,
          light ? silver2 : black2,
          twin ? side * size * 0.42 : 0,
          size,
          -4,
          size,
          size * (twin ? 0.61 : 0.89),
          "x"
        );
      cylinder2(
        wheel,
        light ? white2 : steel2,
        side * size * (twin ? 0.74 : 0.46),
        size,
        -4,
        size * 0.81,
        1.2,
        "x"
      );
      cylinder2(
        wheel,
        light ? milk : charcoal,
        side * size * (twin ? 0.77 : 0.49),
        size,
        -4,
        size * 0.28,
        1.1,
        "x"
      );
    }
    if (!twin)
      box3(wheel, steel2, 0, size * 1.82, 5, size, 3, 14, 1).rotation.x = 0.18;
  }
  function monitor(k, p, id, w, h, brand, color = black2, active = true) {
    const { box: box3, cylinder: cylinder2 } = k;
    box3(p, color, 0, 0, 0, w, h, 6.2, 3);
    box3(p, glass, 0, 1, 3.07, w - 6, h - 8, 0.43, 0.2);
    if (active) print(p, 0, 1, 3.32, w - 8, h - 10, id);
    box3(p, color, 0, 0, -4.2, w * 0.71, h * 0.78, 4.8, 2.3);
    box3(p, steel2, 0, 0, -7, 27, 26, 3, 1.2);
    for (let i = -9; i <= 9; i++)
      box3(p, glass, i * 3.5, h * 0.28, -6.65, 1.3, h * 0.13, 0.3);
    cylinder2(p, cyan2, w * 0.39, -h / 2 + 2.4, 3.15, 0.59, 0.3, "z");
    print(
      p,
      0,
      -h / 2 + 2.8,
      3.14,
      22,
      3.75,
      brand,
      color === white2 ? "#333846" : "#f4f5fa"
    );
  }
  function keyboard(k, p, x, z, step, dark2, y = 0.8) {
    const { box: box3 } = k;
    box3(p, dark2 ? black2 : silver2, x, y, z, step * 12.7, 1.3, step * 4.4, 0.6);
    for (let row = 0; row < 4; row++) {
      for (let i = 0; i < 12; i++) {
        const space = row === 3 && i === 3;
        if (row === 3 && i >= 4 && i <= 8) continue;
        box3(
          p,
          dark2 ? 4671831 : milk,
          x + ((space ? 5.5 : i) - 5.5) * step,
          y + 0.95,
          z + (row - 1.5) * step,
          step * (space ? 5.83 : 0.8),
          0.92,
          step * 0.76,
          0.3
        );
      }
    }
  }
  function dial(k, p, x, z, r, bg, cap) {
    k.cylinder(p, bg, x, 0.8, z, r + 0.91, 2);
    k.cylinder(p, cap, x, 3.1, z, r, 3.5);
    k.box(p, bg, x, 4.9, z - r * 0.65, 0.58, 0.24, r * 0.59);
  }
  function trackball(k, p, x, z, r, dark2) {
    k.cylinder(p, dark2 ? black2 : silver2, x, 1, z, r * 1.48, 2.5);
    k.cylinder(p, dark2 ? silver2 : charcoal, x, 2.26, z, r * 1.17, 0.65);
    k.ball(p, milk, x, 1, z, r);
  }
  function alpinion(k, root, id) {
    const { box: box3, cylinder: cylinder2, cord } = k;
    const premium = id === 8 || id === 14;
    const accent = premium ? charcoal : navy2;
    const sockets = id === 6 ? 4 : 5;
    for (const s of sides) {
      for (const t of sides) {
        caster(k, root, s * 62, t * 65, 16.5, false, true);
        box3(root, white2, s * 56, 46, t * 53, 33, 15, 63, 7);
      }
      box3(root, milk, s * 55, 43, 0, 18, 15, 106, 6);
    }
    box3(root, accent, 0, 44, 54, 95, 15, 60, 5);
    box3(root, white2, 0, 99, -2, 106, 115, 106, 10);
    box3(root, milk, 0, 145, -2, 107, 4, 107, 1.75);
    box3(root, white2, 0, 151, -2, 107, 15, 107, 7);
    box3(root, accent, 0, 100, 53, 87, 99, 9, 4);
    box3(root, black2, 0, 131, 58, 80, 10, 3, 1.45);
    box3(root, silver2, 0, 131, 59.8, 78, 7, 2.6, 1.2);
    print(root, 0, 131, 61.14, 29, 5.3, "ALPINION", "#202733");
    print(root, 53.08, 111, -3, 62, 12, "X-CUBE " + cubes[id], "#192234", half2);
    box3(root, steel2, 0, 94, -55, 83, 84, 2, 1);
    for (let j = 0; j < 12; j++)
      box3(root, charcoal, 0, 71 + j * 4.5, -56.2, 62, 1.7, 0.6);
    for (const s of sides) {
      for (const z of [-25, 25])
        cylinder2(root, silver2, s * 53.5, 137, z, 2.6, 2, "x");
      cylinder2(
        root,
        black2,
        (id === 6 ? -34 : 25) + s * 5.3,
        152,
        51.3,
        3.2,
        2,
        "z"
      );
    }
    box3(root, accent, 0, 204, -33, 41, 96, 35, 4);
    box3(root, charcoal, 0, 184, -13, 38, 23, 10, 2);
    for (const s of sides) {
      cylinder2(root, black2, s * 8.6, 184, -7.5, 6.6, 1.4, "z");
      cord(root, accent, 4, [
        [s * 16, 193, -33],
        [s * 44, 197, -33],
        [s * 54, 240, -47],
        [s * 62, 252, -49],
        [s * 88, 252, -49]
      ]);
    }
    box3(root, silver2, 0, 252, -36, 25, 32, 24, 4);
    box3(root, milk, 0, 282, -43, 17, 51, 17, 4).rotation.x = -0.3;
    cylinder2(root, steel2, 0, 306, -51, 10, 25, "x");
    box3(root, silver2, 0, 332, -37, 16, 64, 17, 5).rotation.x = 0.48;
    cylinder2(root, milk, 0, 360, -23, 9, 25, "x");
    const screen = group(root, 0, 360, -11, -0.09);
    monitor(
      k,
      screen,
      id,
      id === 14 ? 163 : premium ? 153 : 142,
      premium ? 95 : 93,
      "ALPINION",
      black2,
      id === 6 || id === 14
    );
    box3(root, accent, 0, 215, 9, 42, 27, 99, 5);
    const deck = group(root, 0, 234, 41, 0.14);
    const width = premium ? 152 : 142;
    box3(deck, accent, 0, -7, 0, width, 15, 107, 7.4);
    box3(deck, premium ? silver2 : steel2, 0, -3, 0, width + 1, 2, 107, 0.9);
    box3(deck, milk, 0, 0, 2, width - 18, 3, 82, 1.45);
    if (!premium) {
      box3(deck, charcoal, 0, -21, 9, 106, 14, 73, 5);
      box3(deck, black2, 0, -21, 47, 85, 6, 5, 2.5);
    }
    for (const s of sides) {
      box3(deck, black2, s * 49, 1, 47, 29, 2, 5, 1);
      for (let j = 0; j < 2; j++) {
        const x = s * (width / 2 + 5), z = -18 + j * 22;
        box3(deck, accent, s * (width / 2), -5, z, 16, 9, 16, 3);
        cylinder2(deck, premium ? white2 : charcoal, x, -6, z, 9.2, 20, "y", 6.7);
        cylinder2(deck, black2, x, 4, z, 7, 0.9);
        if (id === 14) continue;
        const wand = group(deck, x, 5, z);
        wand.rotation.z = -0.21 * s;
        cylinder2(wand, white2, 0, 5, 0, 5, 17, "y", 3.5);
        box3(wand, milk, 0, 15, 0, j ? 18 : 13, 8, 9, 3);
        box3(wand, steel2, 0, 19, 0, j ? 16 : 11, 2, 7, 0.9);
      }
    }
    const sub = group(deck, 0, 24, -28, -0.49);
    box3(sub, black2, 0, 0, 0, 86, 51, 5.8, 2);
    box3(sub, glass, 0, 0, 3, 80, 45, 0.6, 0.25);
    if (id === 6 || id === 14) print(sub, 0, 0, 3.33, 80, 45, "settings");
    for (let i = -4; i <= 4; ++i)
      dial(k, deck, i * 13, 0, 3.7, steel2, i % 2 ? silver2 : white2);
    trackball(k, deck, premium ? id === 8 ? 15 : -15 : 0, 24, 6.4, false);
    if (premium) {
      keyboard(k, deck, id === 8 ? -34 : 33, 16, 4.15, true, 1.8);
      box3(deck, white2, -3, 2.2, 39, 70, 3.2, 19, 1.5);
    }
    for (const s of sides) {
      if (premium && (id === 8 ? s < 0 : s > 0)) continue;
      for (let j = 0; j < 3; ++j)
        for (let i = 0; i < 4; ++i) {
          box3(
            deck,
            i === 3 ? steel2 : white2,
            s * (25 + i * 10),
            2.65,
            12 + j * 9,
            8,
            2.6,
            6,
            1
          );
        }
    }
    for (let i = 0; i < sockets; i++) {
      const x = (i - (sockets - 1) / 2) * 15;
      box3(root, black2, x, 77, 58, 11, 36, 4, 1.9);
      box3(root, steel2, x, 77, 60.2, 4, 29, 1);
      if (id === 14 || i === 4) continue;
      const side = i < 2 ? -1 : 1;
      box3(root, milk, x, 77, 65, 11.5, 27, 13, 4);
      cylinder2(root, white2, x, 94, 65, 2.5, 11, "y", 4);
      cord(root, milk, 1.27, [
        [x, 99, 65],
        [x - 7, 107 + i * 2, 66],
        [-49, 119 + i * 3, 64 + i],
        [-59, 144, -4 + i * 4],
        [-40, 165, -46],
        [side * 68, 185, -20 + i * 7],
        [side * (width / 2 + 5), 218, 23 + i % 2 * 22]
      ]);
    }
  }
  function portable(k, root, id) {
    const { box: box3, cylinder: cylinder2 } = k;
    const i9 = id === 15;
    const body = i9 ? silver2 : steel2;
    for (const x of [-73, 73])
      for (const z of [-56, 56]) cylinder2(root, charcoal, x, 1.5, z, 6, 3);
    box3(root, body, 0, 13, 0, 172, 22, 144, 9);
    box3(root, i9 ? navy2 : 4342604, 0, 23, -1, 164, 5, 140, 2.45);
    box3(root, black2, 0, 16, 69, 95, 7, 6, 2);
    box3(root, milk, 0, 13, 73, 72, 5, 6, 2);
    for (let i = 0; i < 20; i++)
      box3(root, black2, -86, 13, -39 + 4 * i, 1, 9, 1.7);
    if (i9) {
      for (const z of [-27, 27]) {
        box3(root, black2, 86, 13, z, 3, 14, 42, 1.4);
        box3(root, silver2, 87.5, 13, z, 2, 11, 37, 0.9);
        box3(root, charcoal, 88.4, 13, z, 1, 6, 33);
        for (let i = -6; i <= 6; i++)
          cylinder2(root, gold, 89, 13, z + 2.35 * i, 0.6, 1, "x");
      }
      for (const z of [-53, 0, 53]) cylinder2(root, steel2, 87, 13, z, 3.1, 3, "x");
    } else {
      for (let i = 0; i < 9; i++)
        box3(root, black2, 86, 13, 10 + i * 4, 1, 9, 1.75);
      for (const z of [-43, -22]) box3(root, black2, 86, 13, z, 2, 7, 14, 0.9);
      cylinder2(root, black2, 86, 13, -4, 3, 2, "x");
    }
    const deck = group(root, 0, 25.5, 0);
    keyboard(k, deck, 4, -22, 8.2, true);
    for (const x of [-62, -52, 62]) {
      for (let j = 0; j < 7; ++j)
        box3(deck, silver2, x, 1.35, -37 + j * 5, 6.7, 2.1, 2.7, 0.7);
    }
    for (let i = -4; i <= 4; i++) dial(k, deck, 15 * i, -49, 3.9, black2, steel2);
    for (const side of sides) {
      for (let j = 0; j < 4; ++j)
        for (let i = 0; i < 2; ++i) {
          box3(
            deck,
            j === 2 && !i ? milk : steel2,
            side * (55 + i * 12),
            1.3,
            8 + j * 12,
            9.5,
            2.6,
            7.4,
            1.2
          );
        }
      for (let j = 0; j < 2; ++j)
        dial(k, deck, side * 35, 14 + j * 23, 6.8, black2, steel2);
      for (let i = 0; i < 3; ++i)
        cylinder2(
          deck,
          i === 1 ? silver2 : milk,
          side * (7 + i * 8),
          1.6,
          10 + i * 6,
          3.1,
          2.8
        );
    }
    box3(deck, black2, 0, 0.55, 57, 106, 2.3, 13, 1.1);
    trackball(k, deck, 0, 35, 9.8, true);
    cylinder2(root, black2, 0, 25, -64, 5, 140, "x");
    const lid = group(root, 0, 25, -64, i9 ? -0.28 : -0.38);
    box3(lid, black2, 0, 56, 0, 171, 115, 8, 4);
    box3(lid, charcoal, 0, 56, 3.75, 166, 110, 1.6, 0.8);
    box3(lid, glass, 0, 65, 4.62, 157, 79, 0.7, 0.3);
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
      PI
    );
    if (i9) box3(lid, 6008712, 73, 15, 4.7, 8, 9, 0.4);
  }
  function minisono(k, root) {
    const { box: box3, cylinder: cylinder2, cord } = k;
    const display = group(root, 0, 2, -30, -0.42);
    box3(display, steel2, 0, 56, 0, 171, 113, 7, 3.45);
    box3(display, black2, 0, 56, 2.9, 170, 112, 2.2, 1.08);
    box3(display, glass, 0, 56, 4, 154, 96, 0.4);
    print(display, 0, 56, 4.21, 154, 96, 24);
    cylinder2(display, navy2, 0, 108, 4, 1.2, 0.4, "z");
    print(display, 0, 79, -3.55, 55, 9, "miniSONO", "#e2f9fa", PI);
    box3(root, charcoal, 0, 28, -88, 149, 82, 3.4, 1.5).rotation.x = 0.83;
    cylinder2(root, silver2, 0, 54, -58, 2.2, 150, "x");
    for (let i = 0; i < 2; ++i) {
      const x = i === 0 ? -24 : 51;
      const yaw = i ? -0.45 : -1.01;
      const wand = group(root, x, 8, i ? 81 : 55, 0, yaw);
      const tip = i ? 30 : 23;
      box3(wand, milk, 0, 0, 0, 24, 15, 69, 7);
      box3(wand, white2, 0, 0.8, 5, 22, 14.5, 59, 7);
      box3(wand, white2, 0, 0, 30, tip, 15, 18, 6);
      box3(wand, steel2, 0, 0, 38, tip - 3, 11, 6, 2.9);
      cylinder2(wand, white2, 0, 0, -40, 6, 20, "z", 3);
      const logo = group(wand, 0, 8.15, -8, -half2);
      print(logo, 0, 0, 0, 21, 5.1, "miniSONO", "#4e7e84");
      box3(display, white2, 90, 45 + i * 15, 0, 14, 8, 5, 2);
      const plug = display.localToWorld(new T3.Vector3(96, 45 + i * 15, 0));
      cord(root, milk, 1.75, [
        [x - Math.sin(yaw) * 49, 8, (i ? 81 : 55) - Math.cos(yaw) * 49],
        [99 + i * 9, 5, 19 - i * 7],
        [135 + i * 6, 21, -22],
        [127 + i * 3, plug.y - 3, -46],
        plug.toArray()
      ]);
    }
  }
  function processor(k, p, id, lower) {
    const { box: box3, cylinder: cylinder2 } = k;
    const xSeries = id >= 30;
    const light = id === 26 || xSeries;
    const h = xSeries ? 46 : 32;
    const w = xSeries ? 98 : 102;
    const face = light ? white2 : black2;
    for (const s of sides)
      for (const t of sides) {
        cylinder2(p, steel2, s * 38, -h / 2 - 1.4, t * 35, 4, 3.3);
      }
    box3(p, milk, 0, 0, 0, w, h, 94, 4.7);
    box3(p, face, 0, 0, 46, w - 2, h - 2, 8, 3.9);
    for (let i = -2; i <= 2; ++i) {
      for (let j = 0; j < 5; ++j)
        box3(p, steel2, w / 2, 6 - j * 3, i * 15, 0.45, 1.65, 10);
    }
    box3(p, silver2, 0, 0, -47, 88, h - 4, 1);
    for (let j = -4; j <= 4; j++) box3(p, charcoal, j * 8, 0, -47.65, 3.3, 12, 1);
    print(
      p,
      -29,
      h / 2 - 5,
      50.12,
      26,
      4,
      "SonoScape",
      light ? "#262b39" : "#f9f9f9"
    );
    print(
      p,
      29,
      h / 2 - 5,
      50.12,
      23,
      4,
      scopes[id],
      light ? "#262b39" : "#f1f2f5"
    );
    const ports = xSeries ? [-10, 8] : [0];
    for (const y of ports) {
      cylinder2(
        p,
        id === 29 ? cyan2 : silver2,
        -29,
        y,
        51,
        xSeries ? 8.3 : 10,
        3,
        "z"
      );
      cylinder2(
        p,
        lower && id === 26 ? cyan2 : black2,
        -29,
        y,
        53,
        xSeries ? 6.4 : 8,
        3,
        "z"
      );
      if (id === 26 && lower || id === 31 && y > 0) continue;
      cylinder2(p, steel2, -29, y, 57, 5.4, 8, "z");
      cylinder2(p, charcoal, -29, y, 64, 4, 8, "z", 5.6);
      for (let i = 0; i < 4; i++)
        cylinder2(p, black2, -29, y, 61 + i * 2.2, 5.4, 1.1, "z");
    }
    if (id === 31) {
      box3(p, black2, 13, -1, 50.6, 57, 32, 2, 0.98);
      print(p, 13, -1, 51.65, 53, 29, "settings");
      return;
    }
    for (let i = 0; i < 5; ++i) {
      for (let j = 0; j < 2; ++j)
        cylinder2(
          p,
          j && i === 2 ? cyan2 : light ? silver2 : steel2,
          -8 + 8 * i,
          (j - 0.5) * 8 - 2,
          50.4,
          xSeries ? 2.8 : 2.1,
          1.4,
          "z"
        );
    }
    cylinder2(p, light ? cyan2 : gold, 37, 0, 50.4, 5.1, 1.6, "z");
    cylinder2(p, face, 37, 0, 51.1, 4.2, 1.4, "z");
    cylinder2(p, light ? steel2 : white2, 37, 0, 52, 1, 0.5, "z");
  }
  function endoscopy2(k, root, id) {
    const { box: box3, cylinder: cylinder2, cord } = k;
    const compact = id === 26 || id >= 30;
    const advanced = id === 29;
    const name = scopes[id];
    const floor = 39;
    for (const s of sides) {
      for (const t of sides) {
        caster(k, root, s * 55, t * 49, 15, !compact && !advanced, false);
        box3(
          root,
          compact ? charcoal : silver2,
          s * 54,
          floor,
          t * 49,
          27,
          12,
          27,
          5.8
        );
      }
      if (compact) cylinder2(root, steel2, s * 59, 162, 34, 3.3, 238);
      else box3(root, white2, s * 56, 162, -38, 12, 237, 32, 4);
    }
    box3(root, white2, 0, floor + 1, 0, 133, 16, 120, 8);
    box3(root, milk, 0, floor + 1, 60, 83, 14, 8, 4);
    print(root, 0, floor, 64.1, 31, 5, "SonoScape", "#333a48");
    box3(root, milk, 0, 159, -48, compact ? 37 : 106, 225, 14, 3);
    box3(root, silver2, 0, 159, -56, compact ? 26 : 91, 206, 5, 2);
    if (compact) {
      for (const x of [-15, 15]) cylinder2(root, steel2, x, 159, -48, 4, 223);
    } else {
      for (let i = -4; i <= 4; i++) {
        for (let j = 0; j < 3; ++j)
          box3(root, steel2, i * 10, 80 + j * 5, -40.8, 6.8, 2.2, 0.6);
      }
      print(root, 62.1, 110, -36, 30, 5, name, "#4b5261", half2);
    }
    const shelf = (y2) => {
      box3(root, white2, 0, y2, 2, 115, 7, 107, 3.4);
      for (const s of sides) box3(root, silver2, 53 * s, y2, 45, 10, 7.5, 21, 2);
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
      box3(root, charcoal, 0, 130, 8, 79, 28, 71, 2);
      box3(root, black2, 0, 131, 44, 77, 24, 3, 1);
      box3(root, cyan2, 26, 125, 46, 7, 2, 0.7);
      for (const x of [-25, 12]) {
        box3(root, charcoal, x, 71, 8, 35, 45, 79, 3);
        box3(root, black2, x, 70, 48, 30, 38, 3, 1);
        cylinder2(root, silver2, x, 64, 50, 4, 3, "z");
        for (let i = -1; i <= 1; ++i)
          box3(root, silver2, x + i * 6, 79, 50, 3, 2, 1);
      }
      cylinder2(root, white2, 42, 69, 33, 11, 42);
      cylinder2(root, cyan2, 42, 91, 33, 10, 5);
    }
    box3(root, white2, 0, 273, 0, 131, 15, 117, 7.4);
    box3(root, silver2, 0, 257, 13, 86, 5, 85, 2.4);
    keyboard(k, group(root, 0, 260, 30), 0, 0, 6.4, false);
    box3(root, silver2, 0, 270, 57, 79, 5, 9, 2.4);
    print(root, 0, 277, 58.7, 27, 4.4, "SonoScape", "#313946");
    const width = id === 26 ? 139 : id === 27 ? 148 : advanced ? 190 : 167;
    const height = width * 0.59;
    const cy = compact ? 359 : 350;
    const offset = id === 30 ? -26 : 0;
    if (compact || id === 27) {
      cylinder2(root, steel2, 0, 295, -40, 6, 30);
      cord(root, silver2, 5, [
        [0, 307, -40],
        [offset - 30, 316, -34],
        [offset - 32, cy, -30],
        [offset, cy, -18]
      ]);
    } else {
      for (const s of sides) {
        cylinder2(root, silver2, s * 49, 316, -23, 6.6, 72);
        box3(root, steel2, s * 49, 349, -16, 14, 19, 10, 2.8);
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
      id === 26 ? white2 : black2
    );
    const right = width / 2 + (id === 30 ? -4 : 19);
    const top = id === 27 ? 396 : 410;
    cord(root, silver2, 3.15, [
      [52, 273, -30],
      [right - 4, 280, -31],
      [right, 303, -30],
      [right, top, -30]
    ]);
    box3(root, milk, right, top - 3, -22, 14, 19, 22, 4);
    box3(root, silver2, right + 6, top - 2, -6, 34, 6, 22, 2);
    const stem = group(root, right + 12, top, 5, 0.08);
    cylinder2(stem, charcoal, 0, -9, 0, 6, 38, "y", 4);
    cylinder2(stem, steel2, 0, 6, 0, 7, 9);
    cylinder2(stem, black2, 0, 15, 0, 5, 13);
    for (let i = 0; i < 2; i++) {
      cylinder2(stem, i ? steel2 : black2, 0, 8, 7 + i * 4, 8 - 2 * i, 5, "z");
      cylinder2(stem, silver2, 7, 5 + i * 7, -1, 2, 7, "x");
    }
    cord(root, black2, 1.43, [
      [right + 12, top - 22, 3],
      [right + 11, 345, -2],
      [right + 7, 243, -9],
      [right + 4, 121, -10]
    ]);
    const y = compact ? id === 26 ? 230 : 191 : 223;
    const route2 = compact ? [
      [-29, y, 70],
      [-57, y - 4, 87],
      [-79, y + 18, 79],
      [-64, y + 55, 65],
      [32, 285, 65],
      [right + 13, 352, 33],
      [right + 15, top + 7, 7]
    ] : [
      [-29, y, 70],
      [-9, y - 21, 86],
      [40, y - 32, 87],
      [right + 27, 235, 62],
      [right + 35, 342, 35],
      [right + 15, top + 7, 7]
    ];
    cord(root, black2, 2, route2);
    if (id === 30) {
      cord(root, charcoal, 1.8, [
        [-29, 209, 71],
        [-56, 205, 86],
        [-85, 223, 57],
        [-65, 261, -3],
        [-51, 260, -40]
      ]);
    } else if (!compact) {
      cord(root, charcoal, 1.7, [
        [-29, 188, 71],
        [-12, 164, 86],
        [47, 171, 76],
        [66, 211, 38],
        [66, 262, 21]
      ]);
      cylinder2(root, steel2, 66, 271, 21, 5.5, 29);
      cylinder2(root, black2, 66, 294, 21, 4.4, 21);
      box3(root, silver2, 65, 271, 22, 19, 5, 14, 1.8);
    }
  }
  function batchHardware(root) {
    const batches = /* @__PURE__ */ new Map(), result = new T3.Group();
    root.updateMatrixWorld(true);
    root.traverse((mesh2) => {
      if (!mesh2.isMesh) return;
      if (mesh2.material.map) {
        const decal = mesh2.clone();
        mesh2.matrixWorld.decompose(decal.position, decal.quaternion, decal.scale);
        result.add(decal);
        return;
      }
      if (!batches.has(mesh2.material)) batches.set(mesh2.material, []);
      batches.get(mesh2.material).push(mesh2);
    });
    const v = new T3.Vector3(), matrix = new T3.Matrix3();
    for (const [material, items2] of batches) {
      let vertices = 0, indices = 0;
      for (const { geometry: geometry2 } of items2) {
        vertices += geometry2.attributes.position.count;
        indices += geometry2.index?.count ?? geometry2.attributes.position.count;
      }
      const positions = new Float32Array(vertices * 3);
      const normals = new Float32Array(vertices * 3);
      const index = vertices > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
      let offset = 0, next = 0;
      for (const { geometry: geometry2, matrixWorld } of items2) {
        matrix.getNormalMatrix(matrixWorld);
        const { position, normal } = geometry2.attributes;
        for (let i = 0; i < position.count; ++i) {
          v.fromBufferAttribute(position, i).applyMatrix4(matrixWorld).toArray(positions, (offset + i) * 3);
          v.fromBufferAttribute(normal, i).applyNormalMatrix(matrix).toArray(normals, (offset + i) * 3);
        }
        const count = geometry2.index?.count ?? position.count;
        for (let i = 0; i < count; ++i)
          index[next++] = offset + (geometry2.index ? geometry2.index.getX(i) : i);
        offset += position.count;
      }
      const geometry = new T3.BufferGeometry();
      geometry.setAttribute("position", new T3.BufferAttribute(positions, 3));
      geometry.setAttribute("normal", new T3.BufferAttribute(normals, 3));
      geometry.setIndex(new T3.BufferAttribute(index, 1));
      const merged = new T3.Mesh(geometry, material);
      merged.receiveShadow = merged.castShadow = true;
      result.add(merged);
    }
    return result;
  }
  function build2(id) {
    const root = new T3.Group();
    const k = parts();
    if (cubes[id]) alpinion(k, root, id);
    else if (id === 15 || id === 17) portable(k, root, id);
    else if (id === 24) minisono(k, root);
    else if (scopes[id]) endoscopy2(k, root, id);
    else throw new Error("Unknown imaging model " + id);
    return batchHardware(root);
  }
  var T3, PI, half2, white2, milk, silver2, steel2, black2, charcoal, navy2, glass, cyan2, gold, sides, cubes, scopes;
  var init_imaging = __esm({
    "dist/js/models/imaging.js"() {
      init_rounded();
      init_imaging_display();
      T3 = globalThis.THREE;
      PI = Math.PI;
      half2 = PI / 2;
      white2 = 16053751;
      milk = 14804202;
      silver2 = 10528691;
      steel2 = 6581370;
      black2 = 1250330;
      charcoal = 3158845;
      navy2 = 2239296;
      glass = 921880;
      cyan2 = 309974;
      gold = 14790488;
      sides = [-1, 1];
      cubes = { 6: "50", 16: "60", 8: "70", 14: "90" };
      scopes = {
        26: "HD-350",
        27: "HD-550",
        28: "HD-500",
        29: "HD-650",
        30: "X-2200",
        31: "X-2600"
      };
    }
  });

  // dist/js/models/therapy.js
  var therapy_exports = {};
  __export(therapy_exports, {
    build: () => build3
  });
  function group2(parent, x = 0, y = 0, z = 0, rx = 0, ry = 0) {
    const g = new T4.Group();
    g.position.set(x, y, z);
    g.rotation.set(rx, ry, 0);
    parent.add(g);
    return g;
  }
  function mesh(g, geo, x, y, z, c) {
    const m = new T4.Mesh(
      geo,
      new T4.MeshStandardMaterial({
        color: c,
        roughness: c === steel3 ? 0.31 : 0.53,
        metalness: c === steel3 ? 0.52 : 0.04
      })
    );
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  }
  function box(g, x, y, z, w, h, d, c = pearl, r = 0.035, rx = 0) {
    const geo = r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T4.BoxGeometry(w, h, d);
    const m = mesh(g, geo, x, y, z, c);
    m.rotation.x = rx;
    return m;
  }
  function rod(g, a, b, r = 0.025, c = steel3) {
    const v = V(b).sub(V(a)), mid = V(a).lerp(V(b), 0.5);
    const m = mesh(
      g,
      new T4.CylinderGeometry(r, r, v.length(), r > 0.08 ? 28 : 14),
      ...mid.toArray(),
      c
    );
    m.quaternion.setFromUnitVectors(new T4.Vector3(0, 1, 0), v.normalize());
    return m;
  }
  function hose(g, points, r = 0.01, c = dark) {
    const path = new T4.CatmullRomCurve3(points.map(V));
    return mesh(
      g,
      new T4.TubeGeometry(path, points.length * 7, r, 8, false),
      0,
      0,
      0,
      c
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
    const map = new T4.CanvasTexture(canvas);
    map.encoding = T4.sRGBEncoding;
    const m = new T4.Mesh(
      new T4.PlaneGeometry(w, w * 0.2),
      new T4.MeshStandardMaterial({ map, transparent: true, depthWrite: false })
    );
    m.position.set(x, y, z);
    g.add(m);
    return m;
  }
  function caster2(g, x, z, r = 0.075) {
    const p = group2(g, x, r, z, 0, x * 0.65);
    rod(p, [0, 0, 0], [0, r * 1.65, 0], r * 0.26, steel3);
    for (const i of sides2) {
      rod(p, [0, 0, 0], [i * r * 0.48, 0, 0], r, black3);
      rod(p, [i * r * 0.48, 0, 0], [i * r * 0.54, 0, 0], r * 0.73, gray2);
      rod(p, [i * r * 0.54, 0, 0], [i * r * 0.58, 0, 0], r * 0.23, steel3);
    }
  }
  function base(g, w, d, c = gray2, r = 0.075) {
    box(g, 0, r * 2, 0, w, 0.09, d, c);
    for (const i of sides2)
      for (const j of sides2)
        caster2(g, i * (w / 2 - 0.07), j * (d / 2 - 0.045), r);
  }
  function panel(g, x, y, z, w, h, rx = -0.4, channels = 2) {
    const p = group2(g, x, y, z, rx);
    box(p, 0, 0, 0, w, h, 0.07, dark, 0.028);
    box(p, 0, 0, 0.036, w * 0.92, h * 0.88, 5e-3, 1056824, 0);
    const a = w * 0.8 / channels;
    for (let i = 0; i < channels; i++) {
      const q = group2(p, (i - (channels - 1) / 2) * a, 0, 0.042);
      const c = [3587838, 16744606, green2, orange][i % 4];
      box(q, 0, h * 0.29, 0, a * 0.83, h * 0.1, 4e-3, c, 0);
      for (let j = 0; j < 3; j++)
        box(
          q,
          -j * a * 0.065,
          h * (0.1 - j * 0.12),
          0,
          a * (0.73 - j * 0.13),
          h * 0.036,
          4e-3,
          10534880,
          0
        );
      for (const s of sides2)
        box(
          q,
          s * a * 0.175,
          -h * 0.3,
          0,
          a * 0.28,
          h * 0.105,
          4e-3,
          s > 0 ? c : green2,
          0
        );
    }
    return p;
  }
  function consolePad(g, x, y, z) {
    const p = group2(g, x, y, z, -0.98);
    box(p, 0, 0, 0, 0.35, 0.26, 0.07);
    panel(p, 0, 0.025, 0.014, 0.25, 0.15, 0);
    [-0.1, -0.05, 0, 0.05, 0.1].forEach(
      (a, i) => rod(
        p,
        [a, -0.08, 0.033],
        [a, -0.08, 0.05],
        0.018,
        i === 0 ? orange : steel3
      )
    );
  }
  function recliner(g) {
    for (const s of sides2) {
      box(g, s * 0.3, 0.144, 0, 0.105, 0.11, 1.19, gray2);
      for (const j of sides2) caster2(g, s * 0.3, j * 0.52, 0.054);
    }
    box(g, 0, 0.26, -0.11, 0.68, 0.28, 0.69, gray2, 0.09);
    rod(g, [-0.37, 0.36, 0], [0.37, 0.36, 0], 0.18, pearl);
    const seat = group2(g, 0, 0.51, 0.09, 0.17);
    box(seat, 0, -0.07, 0, 0.75, 0.17, 0.67, pearl, 0.07);
    box(seat, 0, 0.035, 0, 0.74, 0.12, 0.73, lilac, 0.055);
    const back = group2(seat, 0, 0.07, -0.3, -0.53);
    box(back, 0, 0.52, -0.06, 0.62, 1.16, 0.17, gray2, 0.08);
    box(back, 0, 0.49, 0.045, 0.64, 0.93, 0.165, lilac, 0.08);
    box(back, 0, 0.83, 0.14, 0.43, 0.21, 0.115, purple2, 0.052);
    rod(back, [0, 1, -0.06], [0, 1.21, 0.12], 0.039);
    rod(back, [0, 1.21, 0.12], [0, 1.1, 0.33], 0.029);
    for (const s of sides2) {
      box(seat, s * 0.402, 0.18, 0.025, 0.135, 0.165, 0.62, lilac, 0.065);
      box(seat, s * 0.357, 0.255, 0.225, 0.092, 0.14, 0.11, gray2);
      box(seat, s * 0.177, -0.05, 0.411, 0.345, 0.31, 0.205, lilac, 0.093, -0.36);
      hose(
        back,
        [
          [0, 1.1, 0.33],
          [s * 0.17, 1.04, 0.32],
          [s * 0.15, 0.83, 0.32],
          [0, 0.74, 0.36]
        ],
        0.018,
        steel3
      );
      hose(
        back,
        [
          [s * 0.29, 0.6, -0.06],
          [s * 0.38, 0.9, 0.01],
          [s * 0.34, 0.92, 0.28],
          [s * 0.29, 0.76, 0.38]
        ],
        0.018,
        pearl
      );
      box(back, s * 0.29, 0.72, 0.38, 0.082, 0.221, 0.092, gray2, 0.04, 0.18);
    }
    label(back, "ST-2CL", 0, 1.026, 0.03, 0.245);
  }
  function aquatizer(g) {
    box(g, 0, 0.27, 0, 1, 0.54, 2.22, 15065821, 0.085);
    box(g, 0, 0.495, 0, 0.97, 0.11, 2.19, gray2, 0.05);
    box(g, 0, 0.55, 0, 0.89, 0.09, 2.11, 12696031, 0.043);
    for (let i = 0; i < 6; i++)
      box(g, 0, 0.103 + i * 0.054, 1.111, 0.675, 0.031, 0.012, dark, 5e-3);
    box(g, 0, 0.698, 0.864, 0.761, 0.34, 0.334, pearl, 0.107);
    box(g, 0, 0.688, 0.724, 0.721, 0.323, 0.16, lilac, 0.075);
    rod(g, [0, 0.84, 0.86], [0, 0.95, 0.86], 0.034);
    consolePad(g, 0, 1.016, 0.88);
    label(g, "MINATO", 0, 0.715, 1.034, 0.225);
    for (const s of sides2) {
      hose(
        g,
        [
          [s * 0.419, 0.55, -0.99],
          [s * 0.423, 0.736, -0.867],
          [s * 0.425, 0.783, -0.64],
          [s * 0.425, 0.764, -0.45]
        ],
        0.064,
        gray2
      );
    }
    box(g, 0, 0.786, -0.659, 0.85, 0.115, 0.588, black3, 0.053);
    box(g, 0, 0.821, -0.659, 0.885, 0.087, 0.579, pearl, 0.041);
    for (const s of sides2) {
      const side = group2(g, s * 0.501, 0.395, -0.676, 0, s * Math.PI / 2);
      label(side, "QZ-240", 0, 0, 0, 0.342);
      box(side, 0, -0.045, 0, 0.384, 9e-3, 3e-3, lilac, 0);
    }
  }
  function current(g, large) {
    for (const s of sides2) {
      box(g, s * 0.289, 0.182, 0, 0.114, 0.103, 0.68, purple2);
      for (const j of sides2) caster2(g, s * 0.289, j * 0.286);
    }
    box(g, 0, 0.379, 0, 0.51, 0.39, 0.465, pearl, 0.067);
    box(g, 0, 0.784, -0.042, 0.47, 0.725, 0.39, pearl, 0.061);
    box(g, 0, 0.365, 0.228, 0.336, 0.36, 0.063, black3);
    box(g, 0, 0.794, 0.157, 0.33, 0.735, 0.08, black3);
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
      large ? 3 : 2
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
          [0.227, 1, -0.166]
        ],
        0.016,
        black3
      );
    for (const s of large ? sides2 : [0]) {
      const p = group2(g, s * 0.177, 1.109, 0.256, -0.82);
      box(p, 0, 0, 0, large ? 0.356 : 0.491, 0.205, 0.092);
      panel(p, 0, 0.032, 0.021, large ? 0.311 : 0.429, 0.111, 0, 4);
      for (let i = 0; i < 4; i++)
        rod(
          p,
          [(i - 1.5) * 0.074, -0.055, 0.041],
          [(i - 1.5) * 0.074, -0.055, 0.079],
          0.022,
          dark
        );
      if (large) {
        box(g, s * 0.311, 0.413, -0.056, 0.143, 0.232, 0.29, 14540267);
        [46079, 16767767, 16019868, 3526580, 10981631].forEach((c, i) => {
          const z = i * 0.061 - 0.13;
          hose(
            g,
            [
              [s * 0.169, 1.195, z],
              [s * 0.39, 1.185, z],
              [s * (0.428 + 0.012 * i), 0.926, z],
              [s * 0.393, 0.519 + 0.022 * i, z],
              [s * 0.303, 0.561, z]
            ],
            9e-3,
            c
          );
          box(g, s * 0.169, 1.195, z, 0.074, 0.041, 0.044, c, 0.01);
        });
      }
    }
  }
  function infrared(g, micro) {
    base(g, 0.643, 0.571, gray2, 0.052);
    box(g, 0, 0.551, 0, 0.538, 0.845, 0.494, 15330021, 0.046);
    box(g, 0, 0.932, 0, 0.84, 0.054, 0.499, purple2);
    box(g, 0, 1, 0, 0.539, 0.116, 0.482, pearl);
    panel(g, 0, 1.061, 0.055, 0.427, 0.256, -1.29, 3);
    label(g, micro ? "MT-5D" : "ALB-200H", 0, 0.808, 0.249, 0.27);
    for (const s of sides2) {
      const a = [s * 0.36, 0.96, 0], b = [s * (micro ? 0.475 : 0.606), 1.537, 0], d = [s * (micro ? 0.545 : 0.361), 2.06, 0.052];
      rod(g, a, b, 0.049);
      rod(g, [a[0] - 0.06, 0.98, 0], [a[0] + 0.06, 0.98, 0], 0.072, dark);
      if (micro) {
        const h = s < 0 ? 0.69 : 0.272;
        rod(g, b, [d[0], 1.638, 0.136], 0.042, dark);
        box(g, d[0], 1.633, 0.153, 0.212, h, 0.123, steel3, 0.059);
        box(g, d[0], 1.633, 0.199, 0.183, h - 0.021, 0.066, pearl, 0.031);
        box(g, d[0], 1.633 + h * 0.5 - 0.05, 0.235, 0.09, 0.034, 8e-3, orange);
        hose(
          g,
          [
            [s * 0.259, 0.903, -0.1],
            [s * 0.653, 0.677, -0.12],
            [s * 0.701, 1.083, -0.106],
            [d[0], 1.59, 0.131]
          ],
          9e-3,
          gray2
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
            [s * 0.247, 2.056, 0.12]
          ],
          9e-3,
          steel3
        );
      }
    }
  }
  function traction(g) {
    const unit = group2(g, -0.738, 0, 0);
    base(unit, 0.426, 0.436, gray2, 0.036);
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
        [-0.685, 1.092, 0.013]
      ],
      6e-3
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
        [-0.679, 1.114, 0.016]
      ],
      0.018,
      steel3
    );
    box(unit, -0.684, 0.776, 0.113, 0.186, 0.078, 0.084, dark);
    label(unit, "TC-30D", 0, 0.655, 0.206, 0.229);
    box(g, 0.454, 0.559, 0, 1.893, 0.081, 0.685, pearl);
    box(g, 0.454, 0.644, 0, 1.885, 0.106, 0.677, lilac, 0.049);
    for (const s of sides2) {
      const x = 0.453 + s * 0.806;
      hose(
        g,
        [
          [x, 0.034, -0.281],
          [x, 0.495, -0.235],
          [x, 0.497, 0.235],
          [x, 0.034, 0.281]
        ],
        0.026,
        gray2
      );
      box(g, x, 0.034, 0, 0.088, 0.046, 0.67, gray2);
      for (const i of sides2)
        box(g, x, 0.015, i * 0.285, 0.084, 0.029, 0.054, dark);
      box(g, 0.212, 0.702, s * 0.235, 0.521, 0.127, 0.092, gray2);
      rod(g, [-0.596, 1.195, 0.02], [0.223, 0.746, s * 0.236], 5e-3);
    }
    box(g, 1.161, 0.724, 0, 0.303, 0.09, 0.473, purple2, 0.043);
  }
  function heatCart(g) {
    for (const a of sides2)
      for (const b of sides2) {
        rod(g, [0, 0.173, 0], [a * 0.304, 0.159, b * 0.272], 0.034, gray2);
        caster2(g, a * 0.304, b * 0.272);
      }
    box(g, 0, 0.603, 0, 0.198, 0.918, 0.225);
    rod(g, [0, 1.032, 0], [0, 1.218, 0], 0.03);
    consolePad(g, 0, 1.231, 0);
    for (const s of sides2) {
      box(g, s * 0.244, 0.811, 0, 0.265, 0.03, 0.35, gray2);
      for (const j of sides2) {
        const c = s > 0 ? 5550562 : 12998512;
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
          -j * 0.13
        );
        box(
          g,
          s * 0.24,
          0.942,
          j * 0.075,
          0.204,
          0.218,
          0.102,
          steel3,
          0.047,
          -j * 0.13
        );
        box(g, s * 0.254, 0.885, j * 0.154, 0.227, 0.018, 0.024, steel3);
        rod(
          g,
          [s * 0.365, 0.815, j * 0.143],
          [s * 0.365, 0.978, j * 0.143],
          0.012
        );
        hose(
          g,
          [
            [s * 0.336, 0.986, j * 0.117],
            [s * 0.388, 0.868, j * 0.182],
            [s * 0.348, 0.552, j * 0.19],
            [s * 0.198, 0.535, j * 0.161],
            [s * 0.152, 0.809, j * 0.136]
          ],
          6e-3,
          black3
        );
      }
    }
  }
  function heater(g) {
    base(g, 0.601, 0.532, gray2, 0.039);
    box(g, 0, 0.432, 0, 0.602, 0.689, 0.538, 14738661, 0.028);
    for (const s of sides2)
      box(g, s * 0.268, 0.427, 0.269, 0.025, 0.666, 9e-3, gray2, 1e-3);
    box(g, 0, 0.746, 0, 0.639, 0.076, 0.57, steel3);
    box(g, 0, 0.794, 0, 0.617, 0.03, 0.547, dark);
    box(g, 0, 0.821, 0, 0.625, 0.049, 0.557, 12237228, 0.017);
    box(g, -0.281, 0.844, 0.198, 0.333, 0.032, 0.067, steel3);
    rod(g, [-0.507, 0.85, 0.197], [-0.33, 0.85, 0.197], 0.026, gray2);
    panel(g, 0, 0.612, 0.263, 0.303, 0.115, 0, 1);
    for (const s of sides2)
      for (let i = 0; i < 7; i++)
        box(
          g,
          s * 0.301,
          0.154 + i * 0.021,
          -0.04,
          4e-3,
          8e-3,
          0.247,
          steel3,
          0
        );
    const p = group2(g, 0, 0.849, 0, -Math.PI / 2);
    label(p, "MINATO", 0, 0, 0, 0.263);
  }
  function bars(g) {
    for (const s of sides2) {
      box(g, 0, 0.022, s * 1.031, 0.984, 0.044, 0.176, steel3, 0.012);
      rod(g, [s * 0.375, 1.024, -1.595], [s * 0.375, 1.024, 1.595], 0.034, lilac);
      for (const j of sides2) {
        const x = s * 0.375, z = j * 1.031;
        box(g, x, 0.397, z, 0.109, 0.718, 0.122, pearl, 0.016);
        box(g, x, 0.739, z, 0.124, 0.046, 0.13, gray2);
        rod(g, [x, 0.753, z], [x, 0.997, z], 0.038);
        rod(g, [x, 0.954, z], [x, 1.021, z], 0.053, gray2);
        rod(g, [x, 0.662, z], [x + s * 0.086, 0.662, z], 0.019, dark);
      }
    }
  }
  function stairs(g) {
    box(g, 0, 0.294, 0, 0.933, 0.584, 0.793, pearl, 0.016);
    box(g, 0, 0.585, 0, 0.946, 0.043, 0.79, steel3, 8e-3);
    for (const s of sides2) {
      const n = s > 0 ? 4 : 3, run = 0.279, rise = 0.6 / (n + 1);
      for (let i = 0; i < n; i++) {
        const z = s * (0.394 + (i + 0.5) * run), h = (n - i) * rise;
        box(g, 0, h / 2, z, 0.925, h, run, pearl, 0.01);
        box(g, 0, h, z, 0.939, 0.031, run, 6845052, 5e-3);
        box(g, 0, h + 0.016, z + s * 0.11, 0.931, 9e-3, 0.022, 14392932, 0);
        for (const j of sides2)
          box(g, j * 0.46, h / 2, z + s * 0.135, 0.016, h, 0.014, dark, 0);
      }
      for (const j of sides2) {
        const x = j * 0.421;
        for (const i of [0, n - 1]) {
          const z = s * (0.395 + run * (i + 0.5)), h = (n - i) * rise;
          rod(g, [x, h, z], [x, 0.77 + h, z], 0.024, lilac);
          rod(g, [x, h + 0.72, z], [x, h + 0.917, z], 0.016);
          rod(g, [x, h + 0.695, z], [x + j * 0.058, h + 0.695, z], 0.02, dark);
        }
        rod(
          g,
          [x, 1.517, s * (0.395 - run * 0.5)],
          [x, 0.917, s * (0.395 + (n + 0.5) * run)],
          0.02
        );
      }
      rod(g, [s * 0.421, 1.517, -0.256], [s * 0.421, 1.517, 0.256], 0.02);
    }
  }
  function uprightPad(g, x, z) {
    rod(g, [x, 8e-3, z], [x, 0.047, z], 0.174, gray2);
    rod(g, [x, 0.045, z], [x, 0.945, z], 0.02, steel3);
    consolePad(g, x, 0.967, z);
  }
  function weltonic(g, id, pad = lilac) {
    const press = id === 50, pull = id === 52, center = pull ? 0.514 : -0.063, end = press ? 1.02 : 0.65;
    box(g, 0, 0.178, -0.488, 0.558, 0.31, 0.389, pearl, 0.088);
    box(g, 0, 0.167, -0.421, 0.573, 0.281, 0.046, gray2);
    box(g, 0, 0.124, 0.137, 0.158, 0.105, 1.045 + (press ? 0.502 : 0), pearl);
    if (press) box(g, 0, 0.116, 0.749, 0.153, 0.102, 0.597);
    label(g, "Weltonic", 0, 0.176, -0.685, 0.271)?.rotateY(Math.PI);
    box(g, 0, 0.078, end, 0.545, 0.088, 0.097);
    for (const s of sides2) {
      for (const z of [end, -0.539]) {
        box(g, s * 0.22, 0.068, z, 0.092, 0.069, 0.13, dark, 0.021);
        rod(g, [s * 0.22, 2e-3, z], [s * 0.22, 0.038, z], 0.025, dark);
      }
      if (!pull) box(g, s * 0.265, 0.558, center, 0.05, 0.052, 0.299, dark);
    }
    box(g, 0, 0.304, center, 0.126, 0.302, 0.132);
    box(g, 0, 0.431, center, 0.482, 0.071, 0.451);
    box(g, 0, 0.49, center, 0.474, 0.082, 0.443, pad, 0.039);
    const back = group2(
      g,
      0,
      0.493,
      center + (pull ? 0.18 : -0.184),
      pull ? 0.24 : -0.365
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
      0.059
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
      0.046
    );
    if (press) {
      box(g, 0, 0.312, 0.549, 0.49, 0.308, 0.136);
      box(g, 0, 0.485, 0.549, 0.56, 0.048, 0.13, dark);
      rod(g, [0, 0.094, 1.021], [0, 0.761, 0.827], 0.069, pearl);
      box(g, 0, 0.689, 0.815, 0.634, 0.771, 0.111, pearl, 0.054, 0.238);
      box(g, 0, 0.631, 0.871, 0.29, 0.468, 0.121, gray2, 0.057, 0.238);
      label(g, "Weltonic", 0, 0.749, 0.965, 0.181);
    } else if (id === 51) {
      rod(g, [-0.363, 0.49, 0.208], [0.363, 0.49, 0.208], 0.169, pearl);
      for (const s of sides2) {
        box(g, s * 0.328, 0.312, 0.33, 0.095, 0.476, 0.103, gray2, 0.046, -0.61);
        rod(g, [s * 0.304, 0.489, 0.207], [s * 0.381, 0.489, 0.207], 0.134, gray2);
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
      for (const s of sides2) {
        const x = s * 0.291;
        hose(
          g,
          [
            [x, 0.18, 0.205],
            [x, 0.167, -0.308],
            [x, 0.272, -0.527],
            [x, 0.86, -0.449],
            [x, 1.231, -0.337],
            [x, 1.239, -0.212]
          ],
          0.022,
          pearl
        );
        rod(g, [x, 1.08, -0.168], [x, 1.354, -0.239], 0.031, dark);
        rod(g, [0, 1.08, -0.168], [x, 1.08, -0.168], 0.019);
      }
    } else {
      for (const s of sides2) {
        const leg = group2(g, s * 0.133, 0.496, 0.118, 0, s * 0.26);
        box(leg, 0, -0.127, 0.186, 0.157, 0.121, 0.536, pad, 0.058, 0.662);
        box(leg, s * 0.081, 0.116, 0.061, 0.117, 0.228, 0.173, pad, 0.056);
        box(leg, s * 0.137, 0.062, 0.056, 0.042, 0.279, 0.103, pearl);
        rod(leg, [0, -0.071, -0.153], [s * 0.13, -0.071, 0.047], 0.03);
      }
    }
    uprightPad(g, -0.598, press ? 0.19 : -0.137);
  }
  function coilCart(g) {
    base(g, 0.728, 0.624, pearl, 0.077);
    for (const s of sides2)
      box(g, s * 0.303, 0.585, -0.088, 0.086, 0.864, 0.418, pearl, 0.028);
    box(g, 0, 0.319, -0.058, 0.401, 0.233, 0.42, pearl);
    box(g, 0, 0.419, -0.058, 0.354, 0.074, 0.347, dark);
    box(g, 0, 0.255, 0.163, 0.316, 0.024, 0.03, black3);
    box(g, 0, 0.248, 0.244, 0.274, 0.012, 0.21, gray2, 4e-3, 0.082);
    box(g, 0, 0.794, 0.025, 0.616, 0.413, 0.523, pearl, 0.079);
    for (const s of sides2) {
      box(g, 0, 0.793 + s * 0.103, 0.268, 0.575, 0.198, 0.087, black3, 0.04);
      box(
        g,
        0,
        0.793 + s * 0.103,
        0.017,
        0.619,
        0.011,
        0.394,
        s > 0 ? green2 : dark,
        0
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
        [0.284, 0.808, 0.294]
      ],
      6e-3,
      green2
    );
    for (const s of sides2)
      for (const h of [0.729, 0.89])
        for (let i = 0; i < 5; i++)
          box(g, s * 0.309, h, i * 0.046 - 0.107, 4e-3, 0.064, 9e-3, steel3, 0);
    box(g, 0, 1.009, 0, 0.664, 0.044, 0.521, pearl);
    box(g, 0, 1.159, -0.068, 0.135, 0.269, 0.143);
    const p = group2(g, 0, 1.396, -0.025, -0.143);
    box(p, 0, 0, 0, 0.506, 0.359, 0.114);
    panel(p, 0, 0.018, 0.046, 0.469, 0.267, 0);
    rod(p, [-0.194, -0.147, 0.054], [-0.194, -0.147, 0.066], 0.016, 14827850);
    label(g, "MagNeuro", -0.089, 0.884, 0.314, 0.252, "white");
    box(g, 0.151, 0.702, 0.315, 0.147, 0.044, 9e-3, dark);
    for (let i = 0; i < 4; i++)
      box(g, 0.103 + i * 0.031, 0.706, 0.321, 0.011, 0.011, 5e-3, green2, 0);
  }
  function magneticSeat(g, pelvic) {
    const cushion = pelvic ? 15261392 : 12170931;
    box(g, 0, 0.042, -0.04, 0.683, 0.083, 0.727, gray2);
    box(g, 0, 0.277, -0.067, 0.601, 0.414, 0.594, gray2, 0.077, -0.154);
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
      pelvic ? 0 : 0.223
    );
    for (const s of sides2) {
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
        pelvic ? gray2 : cushion,
        0.031
      );
      if (pelvic) {
        box(g, x, 0.568, -0.224, 0.116, 0.19, 0.128, pearl);
        box(g, x, 0.574, -0.224, 0.121, 0.023, 0.137, green2, 0);
      }
    }
    if (pelvic) {
      rod(g, [0, 0.51, 0.272], [0, 0.524, 0.272], 0.041, green2);
      rod(g, [-0.504, 0, -0.16], [-0.504, 0.922, -0.16], 0.018);
      rod(g, [-0.504, 0.027, -0.16], [-0.274, 0.027, -0.16], 0.022);
      panel(g, -0.504, 0.938, -0.132, 0.252, 0.197, -0.113);
    }
  }
  function magnetic(g, pelvic) {
    for (const s of sides2) {
      const x = s * 0.281;
      box(g, x, 0.16, 0, 0.071, 0.065, 0.51, gray2);
      for (const j of sides2) {
        caster2(g, x, j * 0.217, 0.072);
        hose(
          g,
          [
            [x, 0.164, j * 0.217],
            [x, 0.206, j * 0.14],
            [s * 0.237, 0.285, j * 0.128],
            [s * 0.218, 0.964, j * 0.131],
            [s * 0.179, 1.016, j * 0.086]
          ],
          0.02,
          steel3
        );
      }
    }
    box(g, 0, 0.155, 0, 0.566, 0.063, 0.36, gray2);
    box(g, 0, 0.353, 0, 0.376, 0.419, 0.397, 14803942, 0.111);
    box(g, 0, 0.673, 0, 0.432, 0.726, 0.439, pelvic ? pearl : 13488340, 0.089);
    box(
      g,
      0,
      0.625,
      0.198,
      0.343,
      0.766,
      0.062,
      pelvic ? 15460842 : 14541027,
      0.03
    );
    for (const s of sides2) {
      box(g, s * 0.196, 0.676, 0.185, 0.045, 0.695, 0.039, steel3, 0.019);
      box(g, s * 0.208, 0.946, 0.208, 0.013, 0.027, 7e-3, green2, 0);
    }
    const brand = pelvic ? "MagBelle" : "MagGraver";
    label(g, brand, 0.096, 0.533, 0.232, 0.354, "white")?.rotateZ(Math.PI / 2);
    if (pelvic) {
      box(g, 0, 0.995, 0.187, 0.156, 0.169, 0.135, dark, 0.051);
      rod(g, [0, 0.992, 0.25], [0, 0.992, 0.264], 0.041, black3);
      rod(g, [0, 0.992, 0.263], [0, 0.992, 0.268], 0.032, steel3);
      panel(g, 0, 1.123, 0.135, 0.459, 0.273, -0.933, 3);
    } else {
      box(g, 0, 1.023, 0, 0.222, 0.074, 0.091, dark);
      const head = group2(g, 0, 1.218, 0, -0.19);
      box(head, 0, 0, 0, 0.301, 0.431, 0.05, black3, 0.021);
      label(head, brand, 0, 0, 0.027, 0.246, "white");
      for (const s of sides2) {
        const x = s * 0.258;
        hose(
          g,
          [
            [s * 0.213, 0.748, -0.094],
            [x, 0.717, -0.082],
            [s * 0.311, 0.713, 0.031],
            [x, 0.723, 0.107],
            [s * 0.213, 0.762, 0.113]
          ],
          0.012,
          steel3
        );
        box(g, x, 0.768, 0.01, 0.051, 0.147, 0.132, gray2, 0.021, -0.252);
        hose(
          g,
          [
            [x, 0.715, 0.018],
            [s * 0.299, 0.541, 0.018],
            [s * 0.276, 0.32, -0.049],
            [s * 0.265, 0.345, -0.171],
            [s * 0.217, 0.6, -0.093]
          ],
          0.015,
          steel3
        );
      }
    }
  }
  function build3(id) {
    const g = new T4.Group();
    g.name = "Vietmed " + id;
    switch (id) {
      case 1:
        recliner(g);
        break;
      case 2:
        aquatizer(group2(g, 0, 0, 0, 0, -0.43));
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
        bars(group2(g, 0, 0, 0, 0, -0.55));
        break;
      case 48:
        stairs(group2(g, 0, 0, 0, 0, -0.48));
        break;
      case 49:
        weltonic(group2(g, -1.12, 0, -0.616, 0, 0.349), 50, orange);
        weltonic(group2(g, 0.415, 0, -0.598, 0, -0.138), 52, orange);
        weltonic(group2(g, -0.082, 0, 1.16, 0, -0.267), 53, orange);
        break;
      case 50:
      case 51:
      case 52:
      case 53:
        weltonic(group2(g, 0, 0, 0, 0, id === 50 ? -0.58 : -0.18), id);
        break;
      case 54:
        recliner(group2(g, -0.857, 0, -0.026, 0, 0.257));
        aquatizer(group2(g, 0.667, 0, 0, 0, -0.447));
        break;
      case 65:
        magneticSeat(group2(g, -0.57, 0, 0), false);
        coilCart(group2(g, 0.446, 0, -0.026));
        hose(
          g,
          [
            [0.198, 1.049, -0.186],
            [0.074, 1.351, -0.318],
            [-0.283, 1.336, -0.34],
            [-0.432, 1.114, -0.284]
          ],
          0.024,
          gray2
        );
        for (const z of [-0.313, -0.212]) {
          rod(g, [-0.448, 1.102, z], [-0.389, 1.102, z], 0.079, pearl);
          rod(g, [-0.399, 1.102, z], [-0.381, 1.102, z], 0.028, gray2);
        }
        break;
      case 66:
        magneticSeat(group2(g, -0.493, 0, -0.03), true);
        magnetic(group2(g, 0.47, 0, 0.06), true);
        break;
      case 67:
        magnetic(g, false);
        break;
      default:
        throw new RangeError("Unknown rehabilitation device " + id);
    }
    return g;
  }
  var T4, pearl, gray2, steel3, dark, black3, lilac, purple2, green2, orange, sides2, V;
  var init_therapy = __esm({
    "dist/js/models/therapy.js"() {
      init_rounded();
      T4 = globalThis.THREE;
      pearl = 16053488;
      gray2 = 12831441;
      steel3 = 10332338;
      dark = 2568252;
      black3 = 1382945;
      lilac = 10067159;
      purple2 = 12102880;
      green2 = 5494174;
      orange = 16757572;
      sides2 = [-1, 1];
      V = (a) => new T4.Vector3(...a);
    }
  });

  // dist/js/models/other.js
  var other_exports = {};
  __export(other_exports, {
    build: () => build4
  });
  function part(g, geometry, color, x, y, z, shine = 0.43) {
    const m = new T5.Mesh(
      geometry,
      new T5.MeshStandardMaterial({ color, roughness: shine })
    );
    m.position.set(x, y, z);
    g.add(m);
    return m;
  }
  function box2(g, x, y, z, w, h, d, color, r = 0.025) {
    const geometry = r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2)) : new T5.BoxGeometry(w, h, d);
    return part(g, geometry, color, x, y, z);
  }
  function cylinder(g, x, y, z, r, h, color) {
    return part(g, new T5.CylinderGeometry(r, r, h, 32), color, x, y, z);
  }
  function panel2(g, value, x, y, z, width, height, color = "#ffffff") {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 96;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = color;
    ctx.font = "bold 65px Arial";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(value, 256, 50, 500);
    const map = new T5.CanvasTexture(canvas);
    map.encoding = T5.sRGBEncoding;
    const obj = new T5.Mesh(
      new T5.PlaneGeometry(width, height),
      new T5.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
    );
    obj.position.set(x, y, z);
    g.add(obj);
  }
  function bottle(g, x, z, h, cap = 5649792, r = 0.17) {
    cylinder(g, x, h * 0.395, z, r, h * 0.79, 15133163);
    part(
      g,
      new T5.CylinderGeometry(r * 0.68, r, h * 0.09, 32),
      15133163,
      x,
      h * 0.832,
      z
    );
    cylinder(g, x, h * 0.91, z, r * 0.68, h * 0.14, white3);
    cylinder(g, x, h * 0.956, z, r * 0.76, h * 0.1, 13949920);
    cylinder(g, x, h * 0.39, z, r + 2e-3, h * 0.47, white3);
    cylinder(g, x, h * 0.58, z, r + 6e-3, h * 0.11, cap);
    for (let i = 0; i < 3; i++)
      box2(
        g,
        x,
        h * (0.46 - i * 0.065),
        z + r + 5e-3,
        r * 1.3,
        h * 0.018,
        3e-3,
        gray3,
        0
      );
    for (let i = 0; i < 24; i++)
      box2(
        g,
        x + r * 0.76 * Math.cos(i * Math.PI / 12),
        h * 0.95,
        z + r * 0.76 * Math.sin(i * Math.PI / 12),
        9e-3,
        0.07 * h,
        9e-3,
        14344165,
        0
      );
  }
  function pack(g, x, z, code, color) {
    box2(g, x, 0.55, z, 1.25, 1.1, 0.8, color, 0.014);
    box2(g, x, 1.1, z, 0.04, 8e-3, 0.8, gray3, 3e-3);
    box2(g, x, 0.65, z + 0.4, 1, 0.5, 0.01, white3, 3e-3);
    box2(g, x, 0.815, z + 0.412, 1, 0.15, 0.01, 6504844, 2e-3);
    panel2(g, code, x, 0.819, z + 0.421, 0.63, 0.121);
    for (let k = 0; k < 4; k++)
      box2(g, x - 0.09, 0.684 - 0.062 * k, z + 0.415, 0.68, 0.014, 4e-3, gray3, 0);
  }
  function supplies(id, g) {
    if (id === 32) {
      for (let i = -3; i <= 3; i++) pack(g, i * 1.3, -0.5, "mindray", white3);
      for (let i = -4; i <= 4; i++) {
        pack(g, i * 1.3, 0.5, "mindray", white3);
        bottle(g, i * 0.8, 1.39, 0.8, 6440320, 0.216);
      }
    } else if (id === 36) {
      pack(g, -0.42, 0, "FUJIREBIO", white3);
      pack(g, 0.89, -0.05, "FUJIREBIO", white3);
      for (let j = 0; j < 6; j++) {
        box2(g, j * 0.39 - 0.74, 0.105, 0.98, 0.35, 0.21, 1.07, 13886436);
        box2(g, j * 0.39 - 0.74, 0.226, 0.98, 0.31, 0.036, 1.02, 16119803);
        for (let i = 0; i < 4; i++)
          cylinder(
            g,
            j * 0.39 - 0.74,
            0.25,
            0.68 + 0.216 * i,
            0.079,
            0.02,
            8494252
          );
      }
    } else if (id === 40) {
      for (let j = -2; j <= 2; j++)
        bottle(
          g,
          0.55 * j,
          j % 2 ? -0.18 : 0,
          1.25 - 0.16 * Math.abs(j),
          [6965337, 12276322, 14202679, 12828230, 4816039][j + 2],
          0.254
        );
    } else {
      pack(g, 0.28, 0, id === 33 ? "M-30" : "M-53", 11571827);
      const caps = id === 33 ? [5388692, 5388692] : [12403780, 4681408, 7689391, 1734502];
      caps.forEach(
        (c, j) => bottle(
          g,
          -0.63 + 0.39 * j,
          0.55 + 0.13 * (j % 2),
          0.77 - 0.14 * (j % 2),
          c
        )
      );
    }
  }
  function air(id, g) {
    const flat = id === 60;
    const h = flat ? 1 : id === 61 ? 2.85 : 3.22, w = flat ? 1.88 : 0.86, d = flat ? 0.47 : 0.79;
    box2(g, 0, h / 2, 0, w, h, d, flat ? 4607059 : 14871538, 0.055);
    box2(g, 0, h / 2, d / 2, w * 0.945, h * 0.952, 0.045, 1055008, 0.021);
    box2(
      g,
      0,
      h * 0.49,
      d / 2 + 0.024,
      w * 0.87,
      h * (flat ? 0.44 : 0.19),
      0.017,
      1382942
    );
    panel2(
      g,
      "C L E A N B I O",
      0,
      h * (flat ? 0.51 : 0.83),
      d / 2 + 0.046,
      w * 0.52,
      0.074
    );
    const front = d / 2 + 0.042;
    for (let i = -2; i <= 2; i++) {
      const x = flat ? i * 0.139 : 0, y = flat ? 0.39 : h * 0.68 - i * 0.108;
      const led = cylinder(
        g,
        x,
        y,
        front,
        0.019,
        9e-3,
        i === 0 ? 4053758 : 5735074
      );
      led.rotation.x = Math.PI / 2;
    }
    if (!flat) {
      box2(g, 0, h - 0.05, 0, w + 0.012, 0.043, d + 0.012, 8771051);
      box2(g, 0, 0.037, 0, w * 0.98, 0.074, d * 0.98, black4);
    }
    for (let i = 0; i < 17; i++) {
      box2(
        g,
        0,
        h + 2e-3,
        d * 0.35 - i * d * 0.043,
        w * 0.76,
        4e-3,
        d * 0.02,
        black4,
        1e-3
      );
      box2(g, 0, 0.1 + i * 0.033, -d / 2, w * 0.72, 0.015, 9e-3, gray3, 0);
    }
  }
  function mattress(id, g) {
    const panelColor = id === 63 ? 9222896 : 8901611;
    const arc = new T5.Group();
    g.add(arc);
    const count = id === 63 ? 21 : 36;
    const depth = 4 / count;
    for (let j = 0; j < count; j++) {
      const angle = j >= count * 0.63 ? 0.56 : 0;
      const rise = Math.max(0, (j - count * 0.63) * depth);
      const z = 1.9 - j * depth + rise * (1 - Math.cos(angle));
      const y = 0.14 + 0.531 * rise;
      box2(arc, 0, y, z, 1.94, 0.2, depth + 9e-3, 3364732, 0.024).rotation.x = angle;
      const ridge = box2(
        arc,
        0,
        y + 0.156,
        z,
        1.96,
        0.203,
        depth + 3e-3,
        id === 63 && j % 2 ? 6462941 : panelColor,
        id === 63 ? 0.085 : 0.016
      );
      ridge.rotation.x = angle;
      if (id === 63)
        for (const x of [-0.39, 0.39])
          box2(
            arc,
            x,
            y + 0.258,
            z,
            0.061,
            0.014,
            depth + 5e-3,
            white3,
            6e-3
          ).rotation.x = angle;
    }
    box2(g, 1.4, 0.36, 1.4, 0.66, 0.72, 0.33, white3, 0.057);
    box2(g, 1.4, 0.627, 1.572, 0.59, 0.14, 0.03, 10733272);
    panel2(g, "NAGOMI", 1.4, 0.45, 1.576, 0.4, 0.082, "#29628c");
    const tube = new T5.CatmullRomCurve3([
      new T5.Vector3(0.86, 0.14, 1.25),
      new T5.Vector3(1.17, 0.092, 0.85),
      new T5.Vector3(1.41, 0.22, 1.28)
    ]);
    part(g, new T5.TubeGeometry(tube, 22, 0.027, 8, false), gray3, 0, 0, 0);
  }
  function build4(id) {
    const g = new T5.Group();
    if ([60, 61, 62].includes(id)) air(id, g);
    else if (id === 63 || id === 64) mattress(id, g);
    else supplies(id, g);
    return g;
  }
  var T5, white3, gray3, black4;
  var init_other = __esm({
    "dist/js/models/other.js"() {
      init_rounded();
      T5 = globalThis.THREE;
      white3 = 16054009;
      gray3 = 10201268;
      black4 = 1516333;
    }
  });

  // dist/js/models/mindray.js
  var mindray_exports = {};
  __export(mindray_exports, {
    build: () => build5
  });
  function loadMachine() {
    const loader = new THREE.GLTFLoader();
    if (!globalThis.VIETMED_LOCAL) return loader.loadAsync("./data/cl-8000i.glb");
    const str = atob(globalThis.VIETMED_LOCAL.cl8000);
    const bytes = Uint8Array.from(str, (c) => c.charCodeAt(0));
    return loader.parseAsync(bytes.buffer, "");
  }
  async function build5() {
    template ?? (template = loadMachine().catch((err) => {
      template = null;
      throw err;
    }));
    const file = await template;
    const model = file.scene.clone(true);
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry = o.geometry.clone();
      o.material = o.material.clone();
      if (o.material.transparent) o.material.depthWrite = false;
    });
    return model;
  }
  var template;
  var init_mindray = __esm({
    "dist/js/models/mindray.js"() {
    }
  });

  // dist/js/icons.js
  var paths = {
    search: "M20.5 20.5l-5-5 M17.5 10A7.5 7.5 0 1 1 2.5 10a7.5 7.5 0 1 1 15 0Z",
    heart: "M12 21C7 16.7 2 13.2 2 8a5.4 5.4 0 0 1 10-2.8A5.4 5.4 0 0 1 22 8c0 5.2-5 8.7-10 13Z",
    phone: "M6.8 2.8 10 7.9 7.9 11c1.2 2.3 2.9 4 5.2 5.1l3-2 5.1 3.1-.6 3.4c-.4 1-2.9 1.1-4.3.8A18.2 18.2 0 0 1 2.6 7.7c-.4-1.4-.2-4 .8-4.3Z",
    box: "m12 2 9 5v10l-9 5-9-5V7Zm0 10L3.3 7.2M12 12l8.7-4.8M12 12v10M7.5 4.6l9 5",
    photo: "M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM3 17l5-5 4 4 4-5 5 5M10.5 8.8a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 1 1 3.2 0Z",
    expand: "M3 9V4h5M16 4h5v5M21 15v5h-5M8 20H3v-5",
    down: "m6 9 6 6 6-6",
    left: "m15 6-6 6 6 6",
    right: "m9 6 6 6-6 6",
    rotate: "M16.5 17c3.3-.8 5.5-2.6 5.5-5 0-3-4.5-5.5-10-5.5S2 9 2 12s4.5 5.5 10 5.5M8.5 14l3.5 3.5L8.5 21",
    reset: "M4 5v5h5M4 10a8.5 8.5 0 1 1 1.4 7",
    minus: "M5 12h14",
    plus: "M5 12h14M12 5v14",
    close: "m6 6 12 12M6 18 18 6",
    menu: "M3 6h18M3 12h18M3 18h18",
    filter: "M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z",
    all: "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
    lab: "M8 3h8m-6 0v7l-6 9q-.8 2 1.5 2h13q2.3 0 1.5-2l-6-9V3M7.4 14h9.2",
    us: "M3 4h18v13H3zM12 17v4m-5 0h10M6 10h3l2-3 2 6 2-3h3",
    scope: "m4 4 3-2 3 4-3 2zM8 8l5 8q3 5 7 1t-2-7l-2-1M5 13l2 4q2 4 5 4M14 8l2-3 3 2-2 3z",
    therapy: "M2 12h5l3-9 4 18 3-9h5",
    rehab: "M13 5a2 2 0 1 0 0-4 2 2 0 1 0 0 4ZM5 8h5l4 2 4-3M11 9l-1 5 5 1 2 6M10 14l-5 6",
    chem: "M5 3h14M7 3v8l-3 8q0 2 2 2h12q2 0 2-2l-3-8V3M6 14h12M10 17h.2",
    other: "M6 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0Zm7 0a1 1 0 1 1-2 0 1 1 0 1 1 2 0Zm7 0a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z"
  };
  var icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  function mountIcons() {
    document.querySelectorAll("[data-icon]").forEach((el) => el.outerHTML = icon(el.dataset.icon));
  }

  // dist/js/canvas-renderer.js
  var T = globalThis.THREE;
  var textures = /* @__PURE__ */ new WeakMap();
  function getTexture(map) {
    const image = map?.image;
    if (!image?.getContext) return;
    if (!textures.has(map))
      textures.set(
        map,
        image.getContext("2d").getImageData(0, 0, image.width, image.height)
      );
    return textures.get(map);
  }
  function paintTriangle(target, a, b, c, tex, material) {
    const { pixels, depth, w, h } = target;
    const xa = a[0], ya = a[1], xb = b[0], yb = b[1], xc = c[0], yc = c[1];
    const det = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc);
    if (Math.abs(det) < 1e-4 || det > 0 && material.side === T.FrontSide)
      return;
    const left = Math.max(0, Math.ceil(Math.min(xa, xb, xc)));
    const right = Math.min(w - 1, Math.floor(Math.max(xa, xb, xc)));
    const top = Math.max(0, Math.ceil(Math.min(ya, yb, yc)));
    const bottom = Math.min(h - 1, Math.floor(Math.max(ya, yb, yc)));
    if (left > right || top > bottom) return;
    const sx = (yb - yc) / det, sy = (xc - xb) / det, tx = (yc - ya) / det, ty = (xa - xc) / det;
    const color = material.color;
    const opacity = material.transparent ? material.opacity : 1;
    for (let y = top; y <= bottom; y++) {
      let u = sx * (left - xc) + sy * (y - yc), v = tx * (left - xc) + ty * (y - yc);
      for (let x = left; x <= right; x++, u += sx, v += tx) {
        const r = 1 - u - v;
        if (u < -1e-6 || v < -1e-6 || r < -1e-6) continue;
        const z = u * a[2] + v * b[2] + r * c[2];
        const i = y * w + x;
        if (depth[i] < z) continue;
        const f = (u * a[3] + v * b[3] + r * c[3]) * 255;
        let red = color.r * f, green3 = color.g * f, blue2 = color.b * f, alpha = opacity;
        if (tex) {
          const px = Math.min(
            tex.width - 1,
            Math.max(0, Math.floor((a[4] * u + b[4] * v + c[4] * r) * tex.width))
          );
          const py = Math.min(
            tex.height - 1,
            Math.max(
              0,
              Math.floor((1 - a[5] * u - b[5] * v - c[5] * r) * tex.height)
            )
          );
          const n = 4 * (py * tex.width + px);
          red = tex.data[n];
          green3 = tex.data[n + 1];
          blue2 = tex.data[n + 2];
          alpha *= tex.data[n + 3] / 255;
          if (alpha < 4e-3) continue;
        }
        if (material.depthWrite) depth[i] = z;
        const j = 4 * i;
        const old = (1 - alpha) * pixels[j + 3] / 255, total = alpha + old;
        pixels[j] = (red * alpha + old * pixels[j]) / total;
        pixels[j + 1] = (green3 * alpha + old * pixels[j + 1]) / total;
        pixels[j + 2] = (blue2 * alpha + old * pixels[j + 2]) / total;
        pixels[j + 3] = total * 255;
      }
    }
  }
  var CanvasRenderer = class {
    constructor() {
      this.domElement = document.createElement("canvas");
      this.ctx = this.domElement.getContext("2d");
      this.shadowMap = {};
      this.ratio = 1;
      this.vertices = [];
    }
    setPixelRatio(dpr) {
      this.ratio = Math.max(1.35, dpr);
    }
    setSize(width, height) {
      const ratio = Math.min(this.ratio, Math.sqrt(9e5 / (width * height)));
      const w = Math.round(width * ratio), h = Math.round(height * ratio);
      if (!w || !h || this.target?.w === w && this.target?.h === h) return;
      this.domElement.width = w;
      this.domElement.height = h;
      const image = this.ctx.createImageData(w, h);
      this.target = {
        w,
        h,
        image,
        pixels: image.data,
        depth: new Float32Array(w * h)
      };
    }
    render(scene, camera) {
      if (!this.target) return;
      const { w, h, depth, pixels, image } = this.target;
      depth.fill(Infinity);
      pixels.fill(0);
      scene.updateMatrixWorld();
      camera.updateMatrixWorld();
      const vp = new T.Matrix4().multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse
      );
      const meshes = [];
      scene.traverseVisible((o) => {
        if (o.isMesh) meshes.push(o);
      });
      meshes.sort(
        (a, b) => Number(a.material.transparent) - Number(b.material.transparent)
      );
      const pos = new T.Vector3(), norm = new T.Vector3();
      for (const mesh2 of meshes) {
        const { geometry, material } = mesh2;
        const { position, normal, uv } = geometry.attributes, indices = geometry.index?.array;
        const tex = getTexture(material.map);
        const matrix = new T.Matrix4().multiplyMatrices(vp, mesh2.matrixWorld);
        const nm = new T.Matrix3().getNormalMatrix(mesh2.matrixWorld);
        const vs = this.vertices;
        for (let i = 0; i < position.count; i++) {
          const v = vs[i] ?? (vs[i] = new Float64Array(6));
          pos.fromBufferAttribute(position, i).applyMatrix4(matrix);
          v[0] = (pos.x + 1) * w / 2;
          v[1] = (1 - pos.y) * h / 2;
          v[2] = pos.z;
          if (normal) norm.fromBufferAttribute(normal, i).applyNormalMatrix(nm);
          const light = Math.max(
            0,
            -norm.x * 0.42 + norm.y * 0.65 + norm.z * 0.64
          );
          v[3] = material.isMeshBasicMaterial ? 1 : Math.min(1.03, 0.725 + light * 0.29 + norm.y * 0.068);
          if (tex && uv) {
            v[4] = uv.getX(i);
            v[5] = uv.getY(i);
          }
        }
        const count = indices?.length ?? position.count;
        for (let i = 0; i < count; i += 3) {
          paintTriangle(
            this.target,
            vs[indices ? indices[i] : i],
            vs[indices ? indices[i + 1] : i + 1],
            vs[indices ? indices[i + 2] : i + 2],
            tex,
            material
          );
        }
      }
      this.ctx.putImageData(image, 0, 0);
    }
  };

  // dist/js/scene.js
  var T6 = globalThis.THREE;
  var importers = {
    lab: () => Promise.resolve().then(() => (init_lab(), lab_exports)),
    imaging: () => Promise.resolve().then(() => (init_imaging(), imaging_exports)),
    therapy: () => Promise.resolve().then(() => (init_therapy(), therapy_exports)),
    other: () => Promise.resolve().then(() => (init_other(), other_exports)),
    mindray: () => Promise.resolve().then(() => (init_mindray(), mindray_exports))
  };
  async function modelOf(item) {
    const lib = await importers[item.module]();
    const object = await lib.build(item.id);
    const bounds = new T6.Box3().setFromObject(object, true);
    if (bounds.isEmpty() || !Number.isFinite(bounds.min.x))
      throw new Error("Thi\u1EBFu h\xECnh h\u1ECDc " + item.model);
    const size = bounds.getSize(new T6.Vector3());
    const scale = 2 / Math.max(size.x, size.y, size.z);
    object.position.sub(bounds.getCenter(new T6.Vector3()));
    const pivot = new T6.Group();
    pivot.add(object);
    pivot.scale.setScalar(scale);
    return { pivot, size: size.multiplyScalar(scale) };
  }
  function disposeTree(model) {
    const seen = /* @__PURE__ */ new Set();
    function release(a) {
      if (a && !seen.has(a)) {
        a.dispose();
        seen.add(a);
      }
    }
    model.traverse((o) => {
      if (o.isMesh || o.isLine) {
        release(o.geometry);
        for (const mat of [].concat(o.material)) {
          release(mat.map);
          release(mat);
        }
      }
    });
  }
  function blob() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 384;
    const ctx = c.getContext("2d");
    ctx.filter = "blur(26px)";
    ctx.fillStyle = "#243f60";
    ctx.fillRect(50, 60, 412, 264);
    const map = new T6.CanvasTexture(c);
    const mesh2 = new T6.Mesh(
      new T6.PlaneGeometry(1, 1),
      new T6.MeshBasicMaterial({
        map,
        opacity: 0.39,
        transparent: true,
        depthWrite: false
      })
    );
    mesh2.rotation.x = -Math.PI / 2;
    return mesh2;
  }
  var ProductView = class {
    constructor(el, hero2 = false) {
      this.el = el;
      this.hero = hero2;
      this.version = 0;
      this.scene = new T6.Scene();
      this.camera = new T6.OrthographicCamera(-2, 2, 2, -2, 0.01, 80);
      try {
        this.render = new T6.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "high-performance"
        });
      } catch {
        this.render = new CanvasRenderer();
      }
      this.render.outputEncoding = T6.sRGBEncoding;
      this.render.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      this.render.shadowMap.enabled = true;
      this.render.shadowMap.type = T6.PCFSoftShadowMap;
      const canvas = this.render.domElement;
      el.replaceChildren(canvas);
      this.controls = new T6.OrbitControls(this.camera, canvas);
      this.controls.enablePan = false;
      canvas.tabIndex = 0;
      canvas.setAttribute(
        "aria-keyshortcuts",
        "ArrowLeft ArrowRight ArrowUp ArrowDown"
      );
      canvas.addEventListener("keydown", (event) => {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        const spherical = new T6.Spherical().setFromVector3(this.camera.position);
        switch (event.key) {
          case "ArrowLeft":
            spherical.theta -= Math.PI / 15;
            break;
          case "ArrowRight":
            spherical.theta += Math.PI / 15;
            break;
          case "ArrowUp":
            spherical.phi = Math.max(0.01, spherical.phi - 0.12);
            break;
          case "ArrowDown":
            spherical.phi = Math.min(
              this.controls.maxPolarAngle,
              spherical.phi + 0.12
            );
            break;
          default:
            return;
        }
        event.preventDefault();
        this.camera.position.setFromSpherical(spherical);
        this.controls.update();
        this.draw();
      });
      this.controls.enableZoom = !hero2;
      this.controls.minZoom = 0.45;
      this.controls.maxZoom = 4;
      this.controls.maxPolarAngle = Math.PI * 0.518;
      this.controls.rotateSpeed = 0.83;
      this.controls.autoRotateSpeed = this.render instanceof CanvasRenderer ? 3.1 : 1.65;
      this.controls.addEventListener("change", () => this.draw());
      this.scene.add(new T6.HemisphereLight(15923455, 12898783, 0.66));
      const key2 = new T6.DirectionalLight(16775661, 0.65);
      key2.position.set(3.5, 6, 4);
      key2.castShadow = true;
      key2.shadow.mapSize.set(1536, 1536);
      Object.assign(key2.shadow.camera, {
        left: -2,
        right: 2,
        bottom: -2,
        top: 2,
        near: 1,
        far: 14
      });
      key2.shadow.bias = -35e-5;
      key2.shadow.normalBias = 3e-3;
      this.scene.add(key2);
      const fill = new T6.DirectionalLight(14216447, 0.23);
      fill.position.set(-4, 2, 2);
      this.scene.add(fill);
      this.contact = blob();
      this.scene.add(this.contact);
      this.observer = new ResizeObserver(() => this.resize());
      this.observer.observe(el);
    }
    async set(item) {
      const stamp = ++this.version;
      const { pivot, size } = await modelOf(item);
      if (stamp !== this.version) {
        disposeTree(pivot);
        return;
      }
      if (this.model) {
        this.scene.remove(this.model);
        disposeTree(this.model);
      }
      this.size = size;
      this.model = pivot;
      this.scene.add(pivot);
      pivot.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = !o.material.transparent;
          o.receiveShadow = !o.material.transparent;
        }
      });
      this.contact.position.y = -size.y / 2 - 0.01;
      this.contact.scale.set(size.x * 1.35, size.z * 1.5, 1);
      this.el.querySelector("canvas").setAttribute("aria-label", "M\xF4 h\xECnh " + item.name);
      this.reset();
      this.resize();
    }
    reset() {
      this.spin(false);
      this.controls.target.set(0, 0, 0);
      this.camera.zoom = 1;
      const angle = this.hero ? 0.4 : 0.52;
      this.camera.position.set(Math.sin(angle), this.hero ? 0.265 : 0.355, Math.cos(angle)).multiplyScalar(7);
      this.camera.updateProjectionMatrix();
      this.controls.update();
      this.draw();
    }
    resize() {
      if (!this.size) return;
      const w = this.el.clientWidth, h = this.el.clientHeight;
      if (!w || !h) return;
      this.render.setSize(w, h, false);
      const s = this.size, aspect = w / h;
      const wide = Math.hypot(s.x, s.z);
      const height = s.y + (this.hero ? 0.21 : 0.3) * Math.max(s.z, s.x);
      const v = Math.max(
        height / (this.hero ? 0.97 : 0.86),
        wide / aspect / (this.hero ? 0.91 : 0.85)
      );
      Object.assign(this.camera, {
        left: -v * aspect / 2,
        right: v * aspect / 2,
        top: v / 2,
        bottom: -v / 2
      });
      this.camera.updateProjectionMatrix();
      this.draw();
    }
    draw() {
      if (this.pending || !this.model || !this.el.clientWidth) return;
      this.pending = requestAnimationFrame(() => {
        this.pending = 0;
        this.contact.visible = this.camera.position.y >= 0;
        this.render.render(this.scene, this.camera);
      });
    }
    zoom(factor) {
      this.camera.zoom = Math.min(4, Math.max(0.45, this.camera.zoom * factor));
      this.camera.updateProjectionMatrix();
      this.draw();
    }
    spin(on) {
      this.controls.autoRotate = on;
      cancelAnimationFrame(this.turn);
      const tick = () => {
        if (!on || !this.controls.autoRotate) return;
        this.controls.update();
        this.turn = requestAnimationFrame(tick);
      };
      tick();
    }
  };

  // dist/js/detail.js
  var $ = (s) => document.querySelector(s);
  var dialog = $("#detail");
  var view;
  var product;
  var photoMode;
  var photoZoom = 1;
  var request = 0;
  var button = (name) => dialog.querySelector('[data-control="' + name + '"]');
  function setZoom(level) {
    photoZoom = Math.min(3, Math.max(1, level));
    $("#large-photo").style.transform = "scale(" + photoZoom + ")";
    $("#large-photo").style.cursor = photoZoom === 1 ? "zoom-in" : "zoom-out";
  }
  function showPhoto(n) {
    setZoom(1);
    const image = $("#large-photo");
    image.src = product.photos[n].file;
    image.alt = product.name + " \xB7 \u1EA2nh Vietmed " + (n + 1);
    image.style.transformOrigin = "50% 50%";
    $("#hint").textContent = (product.photos[n].crop ? "\u1EA2nh c\u1EAFt t\u1EEB Vietmed  \xB7  " : "\u1EA2nh Vietmed  \xB7  ") + (n + 1) + " / " + product.photos.length;
    [...$("#strip").children].forEach(
      (b, i) => b.setAttribute("aria-pressed", n === i)
    );
  }
  function spin(active) {
    button("spin").setAttribute("aria-pressed", active);
    if (view) view.spin(active);
  }
  async function mode(photos) {
    const id = ++request;
    spin(false);
    photoMode = photos;
    $("#view-photo").setAttribute("aria-pressed", photos);
    $("#view-model").setAttribute("aria-pressed", !photos);
    $("#gallery").hidden = !photos;
    $("#object").hidden = photos;
    button("spin").hidden = photos;
    if (photos) {
      showPhoto(0);
      return;
    }
    $("#hint").textContent = "\u0110ang t\u1EA3i m\xF4 h\xECnh\u2026";
    try {
      view ?? (view = new ProductView($("#object")));
      await view.set(product);
      if (id === request)
        $("#hint").textContent = "K\xE9o \u0111\u1EC3 xoay \xB7 Cu\u1ED9n \u0111\u1EC3 thu ph\xF3ng";
    } catch (e) {
      console.error(e);
      if (id !== request) return;
      await mode(true);
      $("#hint").textContent = "Ch\u01B0a t\u1EA3i \u0111\u01B0\u1EE3c m\xF4 h\xECnh 3D.";
    }
  }
  function resizeDialog(expanded) {
    dialog.classList.toggle("full", expanded);
    button("expand").setAttribute("aria-label", expanded ? "Thu g\u1ECDn" : "M\u1EDF r\u1ED9ng");
    button("expand").setAttribute("aria-pressed", expanded);
  }
  function setupDetail({ toggle: toggle2, has, close }) {
    const update = () => {
      const saved2 = has(product.id);
      $("#save-item").innerHTML = icon("heart") + (saved2 ? "\u0110\xE3 l\u01B0u" : "L\u01B0u s\u1EA3n ph\u1EA9m");
      $("#save-item").setAttribute("aria-pressed", saved2);
    };
    $("#save-item").onclick = () => {
      toggle2(product.id);
      update();
    };
    $("#close").onclick = close;
    dialog.oncancel = (e) => {
      e.preventDefault();
      if (dialog.classList.contains("full")) resizeDialog(false);
      else close();
    };
    dialog.onclick = (e) => {
      const b = dialog.getBoundingClientRect();
      if (e.target === dialog && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom))
        close();
    };
    dialog.onclose = () => {
      ++request;
      spin(false);
      resizeDialog(false);
    };
    $("#large-photo").onclick = (e) => {
      const el = e.currentTarget;
      el.style.transformOrigin = 100 * e.offsetX / el.offsetWidth + "% " + 100 * e.offsetY / el.offsetHeight + "%";
      setZoom(photoZoom === 1 ? 1.8 : 1);
    };
    $("#large-photo").onpointermove = (e) => {
      if (photoZoom > 1 && e.pointerType === "mouse") {
        const b = $("#gallery").getBoundingClientRect();
        e.target.style.transformOrigin = 100 * (e.clientX - b.left) / b.width + "% " + 100 * (e.clientY - b.top) / b.height + "%";
      }
    };
    button("in").onclick = () => photoMode ? setZoom(photoZoom + 0.3) : view?.zoom(1.18);
    button("out").onclick = () => photoMode ? setZoom(photoZoom - 0.3) : view?.zoom(1 / 1.18);
    button("reset").onclick = () => {
      spin(false);
      if (photoMode) setZoom(1);
      else view?.reset();
    };
    button("spin").onclick = () => spin(button("spin").getAttribute("aria-pressed") !== "true");
    button("expand").onclick = () => resizeDialog(!dialog.classList.contains("full"));
    $("#view-model").onclick = () => mode(false);
    $("#view-photo").onclick = () => mode(true);
    return (p, photos = false) => {
      product = p.photos.length === 1 ? {
        ...p,
        photos: [
          { file: "images/thumbs/" + p.id + ".webp", crop: true },
          ...p.photos
        ]
      } : p;
      $("#maker").textContent = p.brand;
      $("#name").textContent = p.model;
      $("#kind").textContent = p.label;
      $("#source").href = p.url;
      const description = p.description.length ? p.description : [
        p.name + " thu\u1ED9c nh\xF3m " + p.type.toLowerCase() + " c\u1EE7a " + p.brand + ".",
        "Xem \u1EA3nh v\xE0 t\xE0i li\u1EC7u c\u1EE7a Vietmed \u0111\u1EC3 \u0111\u1ED1i chi\u1EBFu c\u1EA5u h\xECnh s\u1EA3n ph\u1EA9m."
      ];
      $("#desc").replaceChildren(
        ...description.map((block) => {
          const el = document.createElement("p");
          el.textContent = block;
          return el;
        })
      );
      $("#strip").replaceChildren(
        ...product.photos.map(({ file }, i) => {
          const b = document.createElement("button");
          b.setAttribute("aria-label", "\u1EA2nh " + (i + 1));
          const img = new Image();
          img.src = file;
          img.alt = "";
          b.append(img);
          b.onclick = () => showPhoto(i);
          return b;
        })
      );
      update();
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      $(".info").scrollTop = 0;
      mode(photos);
    };
  }

  // dist/js/app.js
  var $2 = (s) => document.querySelector(s);
  var collator = new Intl.Collator("vi", {
    numeric: true,
    sensitivity: "base"
  });
  var key = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/đ/g, "d").replace(/[^a-z0-9]/g, "");
  var categories = {
    all: "T\u1EA5t c\u1EA3",
    lab: "X\xE9t nghi\u1EC7m",
    us: "Si\xEAu \xE2m",
    scope: "N\u1ED9i soi",
    therapy: "V\u1EADt l\xFD tr\u1ECB li\u1EC7u",
    rehab: "Ph\u1EE5c h\u1ED3i ch\u1EE9c n\u0103ng",
    chem: "H\xF3a ch\u1EA5t",
    other: "Kh\xE1c"
  };
  var detailed = {
    ...categories,
    cells: "T\xE1ch chi\u1EBFt t\u1EBF b\xE0o",
    air: "L\u1ECDc kh\xF4ng kh\xED",
    bed: "\u0110\u1EC7m ch\u1ED1ng lo\xE9t"
  };
  delete detailed.other;
  var matches = (p, k) => k === "all" || p.category === k || k === "other" && ["air", "bed", "cells"].includes(p.category);
  var featured = [56, 14, 27, 2, 7];
  var priority = [14, 7, 27, 2, 56, 65, 59, 37, 29, 10, 60, 63, 1, 38, 19, 6];
  var pageSize = 12;
  var items = [];
  var slide = 0;
  var hero;
  var show;
  var cat = "all";
  var savedOnly = false;
  var limit = pageSize;
  var saved = /* @__PURE__ */ new Set();
  try {
    saved = new Set(JSON.parse(localStorage.getItem("vietmed:saved") || "[]"));
  } catch {
  }
  function save(id) {
    saved.has(id) ? saved.delete(id) : saved.add(id);
    try {
      localStorage.setItem("vietmed:saved", JSON.stringify([...saved]));
    } catch {
    }
    if (savedOnly) render();
    else updateHearts();
  }
  function updateHearts() {
    const count = $2("#quantity");
    count.hidden = !saved.size;
    count.textContent = saved.size;
    $2("#to-saved").setAttribute("aria-pressed", savedOnly);
    document.querySelectorAll("[data-save]").forEach((b) => {
      const active = saved.has(+b.dataset.save);
      b.setAttribute("aria-pressed", active);
      b.setAttribute(
        "aria-label",
        (active ? "B\u1ECF l\u01B0u " : "L\u01B0u ") + b.dataset.title
      );
    });
  }
  async function feature(n) {
    slide = (n + featured.length) % featured.length;
    const item = items.find((p) => p.id === featured[slide]);
    $2("#hero-title").textContent = item.brand + " " + item.model;
    $2("#hero-title").classList.toggle(
      "long",
      $2("#hero-title").textContent.length > 18
    );
    $2("#hero-type").textContent = item.label;
    [...$2("#dots").children].forEach(
      (b, i) => b.setAttribute("aria-current", i === slide)
    );
    try {
      $2(".gesture").hidden = false;
      hero ?? (hero = new ProductView($2("#spot"), true));
      await hero.set(item);
    } catch (e) {
      console.error(e);
      hero = null;
      $2(".gesture").hidden = true;
      const img = new Image();
      img.src = "images/thumbs/" + item.id + ".webp";
      img.alt = item.name;
      $2("#spot").replaceChildren(img);
    }
  }
  function card(p) {
    const el = document.createElement("article");
    el.className = "card";
    el.innerHTML = `<a href="#san-pham/${p.slug}" data-id="${p.id}">
 <div class="image"><img loading="lazy" alt="" src="images/thumbs/${p.id}.webp"><span class="tag">${icon("box")} 3D</span></div>
 <div class="copy"><div class="brand"></div><h3></h3><p></p></div></a>
 <button class="like" data-save="${p.id}">${icon("heart")}</button>
 <div class="card-foot"><button data-id="${p.id}">${icon("box")} Xem 3D</button><button aria-label="\u1EA2nh th\u1EF1c t\u1EBF" data-id="${p.id}" data-photo>${icon("photo")} \u1EA2nh th\u1EADt</button></div>`;
    el.querySelector(".brand").textContent = p.brand;
    el.querySelector("h3").textContent = p.model;
    el.querySelector("p").textContent = p.label;
    el.querySelector("img").alt = p.name;
    el.querySelector(".like").dataset.title = p.model;
    return el;
  }
  function render() {
    const brand = $2("#brands").value, type = $2("#kinds").value, sort = $2("#order").value;
    const tokens = $2("#query").value.trim().split(/\s+/).map(key);
    const list = items.filter(
      (p) => (!savedOnly || saved.has(p.id)) && matches(p, cat) && (!brand || p.brand === brand) && (!type || p.type === type) && tokens.every((t) => p.haystack.includes(t))
    );
    if (sort === "az" || sort === "za")
      list.sort(
        (a, b) => collator.compare(a.model, b.model) * (sort === "za" ? -1 : 1)
      );
    if (sort === "brand") list.sort((a, b) => collator.compare(a.brand, b.brand));
    $2("#count").textContent = list.length;
    $2("#products").replaceChildren(...list.slice(0, limit).map(card));
    $2("#more").hidden = list.length <= limit;
    $2("#empty").hidden = !!list.length;
    $2("#empty h3").textContent = savedOnly && !saved.size ? "Ch\u01B0a c\xF3 s\u1EA3n ph\u1EA9m \u0111\xE3 l\u01B0u" : "Kh\xF4ng t\xECm th\u1EA5y s\u1EA3n ph\u1EA9m";
    $2("#empty p").textContent = savedOnly && !saved.size ? "Ch\u1ECDn bi\u1EC3u t\u01B0\u1EE3ng tr\xE1i tim \u0111\u1EC3 l\u01B0u s\u1EA3n ph\u1EA9m." : "Th\u1EED t\xEAn m\xE1y kh\xE1c ho\u1EB7c \u0111\u1EB7t l\u1EA1i b\u1ED9 l\u1ECDc.";
    $2("#tabs").querySelectorAll("button").forEach(
      (b) => b.setAttribute(
        "aria-pressed",
        b.dataset.category === (categories[cat] ? cat : "other")
      )
    );
    const tags = $2("#applied");
    tags.replaceChildren();
    const tag = (name, remove) => {
      const btn = document.createElement("button");
      btn.textContent = name;
      btn.insertAdjacentHTML("beforeend", icon("close"));
      btn.onclick = () => {
        remove();
        reload();
      };
      tags.append(btn);
    };
    if (savedOnly) tag("\u0110\xE3 l\u01B0u", () => savedOnly = false);
    if (!categories[cat]) tag(detailed[cat], () => cat = "all");
    if (brand) tag(brand, () => $2("#brands").value = "");
    if (type) tag(type, () => $2("#kinds").value = "");
    tags.hidden = !tags.children.length;
    const n = [brand, type, sort].filter(Boolean).length;
    $2("#filter b").hidden = n === 0;
    $2("#filter b").textContent = n;
    $2("#apply").textContent = "Xem " + list.length + " s\u1EA3n ph\u1EA9m";
    updateHearts();
  }
  function reload() {
    limit = pageSize;
    render();
  }
  function resetFilter() {
    for (const selector of ["#brands", "#kinds", "#order"])
      $2(selector).value = "";
  }
  function all() {
    savedOnly = false;
    cat = "all";
    $2("#query").value = "";
    resetFilter();
  }
  function goCatalog() {
    collapse();
    $2("#san-pham").scrollIntoView({ block: "start" });
  }
  function collapse() {
    $2("#filters").hidden = true;
    $2("#categories").hidden = true;
    $2("#nav").classList.remove("open");
    for (const s of ["#nav-products", "#menu-toggle", "#filter"])
      $2(s).setAttribute("aria-expanded", false);
  }
  function toggle(trigger, panel3) {
    const el = $2(panel3);
    const prev = el.hidden;
    el.hidden = !prev;
    $2(trigger).setAttribute("aria-expanded", prev);
  }
  function openItem(id, photo = false) {
    const p = items.find((x) => x.id === id);
    if (!p) return;
    try {
      history.pushState({ product: true }, "", "#san-pham/" + p.slug);
    } catch {
    }
    show(p, photo);
  }
  function route() {
    const slug = location.hash.split("/")[1];
    const p = items.find((x) => x.slug === slug);
    if (p) show(p);
    else if ($2("#detail").open) $2("#detail").close();
  }
  function setup() {
    for (const [selector, field, label2] of [
      ["#brands", "brand", "T\u1EA5t c\u1EA3 th\u01B0\u01A1ng hi\u1EC7u"],
      ["#kinds", "type", "T\u1EA5t c\u1EA3 lo\u1EA1i s\u1EA3n ph\u1EA9m"]
    ]) {
      const sel = $2(selector);
      sel.add(new Option(label2, ""));
      [...new Set(items.map((p) => p[field]))].sort(collator.compare).forEach((v) => sel.add(new Option(v, v)));
      sel.onchange = reload;
    }
    $2("#order").onchange = reload;
    for (const [container, groups] of [
      ["#tabs", categories],
      ["#categories", detailed]
    ]) {
      for (const [id, title] of Object.entries(groups)) {
        const b = document.createElement("button");
        b.dataset.category = id;
        b.innerHTML = icon(categories[id] ? id : "other") + title;
        if (container === "#categories")
          b.innerHTML += "<span>" + items.filter((p) => matches(p, id)).length + "</span>";
        b.onclick = () => {
          if (container === "#categories") all();
          cat = id;
          reload();
          collapse();
          if (container === "#categories") goCatalog();
          else b.scrollIntoView({ block: "nearest", inline: "nearest" });
        };
        $2(container).append(b);
      }
    }
    featured.forEach((id, i) => {
      const b = document.createElement("button");
      b.setAttribute("aria-label", items.find((p) => p.id === id).model);
      b.onclick = () => feature(i);
      $2("#dots").append(b);
    });
    $2("#previous").onclick = () => feature(slide - 1);
    $2("#next").onclick = () => feature(slide + 1);
    $2("#inspect").onclick = $2("#enlarge").onclick = () => openItem(featured[slide]);
    $2("#real").onclick = () => openItem(featured[slide], true);
    $2("#nav-products").onclick = () => toggle("#nav-products", "#categories");
    $2("#filter").onclick = () => toggle("#filter", "#filters");
    $2("#menu-toggle").onclick = () => {
      const on = $2("#nav").classList.toggle("open");
      $2("#menu-toggle").setAttribute("aria-expanded", on);
      $2("#categories").hidden = true;
    };
    $2("#to-search").onclick = () => {
      all();
      reload();
      goCatalog();
      $2("#query").focus({ preventScroll: true });
    };
    $2("#to-saved").onclick = () => {
      const enabled = !savedOnly;
      all();
      savedOnly = enabled;
      reload();
      goCatalog();
    };
    $2("#query").oninput = reload;
    $2("#more").onclick = () => {
      limit += pageSize;
      render();
    };
    $2("#reset-filter").onclick = () => {
      resetFilter();
      reload();
    };
    $2("#clear").onclick = () => {
      all();
      reload();
    };
    $2("#apply").onclick = collapse;
    $2("#products").onclick = (e) => {
      const like = e.target.closest("[data-save]"), link = e.target.closest("[data-id]");
      if (like) save(+like.dataset.save);
      if (link && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        openItem(+link.dataset.id, link.hasAttribute("data-photo"));
      }
    };
    document.addEventListener("click", (e) => {
      if (!e.target.closest("#filters,#filter")) {
        $2("#filters").hidden = true;
        $2("#filter").setAttribute("aria-expanded", false);
      }
      if (!e.target.closest("#nav-products,#menu-toggle,#categories")) {
        $2("#nav").classList.remove("open");
        $2("#categories").hidden = true;
        $2("#nav-products").setAttribute("aria-expanded", false);
        $2("#menu-toggle").setAttribute("aria-expanded", false);
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") collapse();
    });
    window.addEventListener("hashchange", route);
    show = setupDetail({
      toggle: save,
      has: (id) => saved.has(id),
      close() {
        if (history.state?.product) history.back();
        else {
          try {
            history.replaceState(null, "", location.href.split("#")[0]);
          } catch {
          }
          $2("#detail").close();
        }
      }
    });
    feature(0);
    render();
    route();
  }
  mountIcons();
  async function init() {
    if (globalThis.VIETMED_LOCAL) {
      items = globalThis.VIETMED_LOCAL.products;
    } else {
      const response = await fetch("./data/products.json");
      if (!response.ok) throw new Error("Kh\xF4ng t\u1EA3i \u0111\u01B0\u1EE3c danh m\u1EE5c");
      items = await response.json();
    }
    const rank = (p) => priority.includes(p.id) ? priority.indexOf(p.id) : p.id + 100;
    items.sort((a, b) => rank(a) - rank(b));
    for (const p of items)
      p.haystack = key(
        [p.name, p.model, p.brand, p.label, p.type, detailed[p.category]].join(
          " "
        )
      );
    setup();
  }
  init().catch((e) => {
    console.error(e);
    $2("#products").textContent = "Kh\xF4ng t\u1EA3i \u0111\u01B0\u1EE3c danh m\u1EE5c. H\xE3y m\u1EDF trang qua m\xE1y ch\u1EE7 web v\xE0 t\u1EA3i l\u1EA1i.";
  });
})();
