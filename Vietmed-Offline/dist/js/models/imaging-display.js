// Procedural instrument display illustrations. No patient data or source photos.
const T = globalThis.THREE;

function speckle(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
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
  g.fillText("B   /   CF       2D      ◀      ▶", 435, 17);
  for (let i = 0; i < 12; ++i) {
    g.fillStyle = i === 3 ? "#126492" : "#15202c";
    g.fillRect(7, 32 + 24 * i, 85, 20);
    g.fillStyle = "#658ca6";
    g.fillRect(18, 41 + 24 * i, 16 + (i % 4) * 10, 3);
    g.fillRect(530, 42 + 11 * i, 12 + (i % 5) * 13, 2);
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
      const gray =
        12 + noise() * (50 + 46 * Math.cos(u / 8) + 57 * Math.sin(u / 24) ** 2);
      const color = linear
        ? Math.abs(u - 131) < 21
        : Math.abs(y - 153 - Math.sin(x / 51) * 36) <
          10 + 12 * Math.sin(x / 11);
      g.fillStyle = color
        ? linear || (id === 6 && x < 329)
          ? "rgb(" + (145 + gray) + ",49,20)"
          : "rgb(0," + gray + ",245)"
        : "rgb(" + gray + "," + gray + "," + (gray + 5) + ")";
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
      const d =
        r *
        (1 +
          0.09 * Math.sin(3 * a + r / 75) +
          0.02 * Math.cos(12 * a + r / 40));
      g.lineTo(cx + Math.cos(a) * d * 1.19, cy + Math.sin(a) * d);
    }
    const v =
      id === 29 || id === 30
        ? 61
        : 13 + Math.min(r * 0.28, 46) + 10 * Math.cos(r / 19);
    g.fillStyle = "hsl(" + hue + ",55%," + (v + 4 * noise()) + "%)";
    g.fill();
  }
  for (let i = 0; i < 10000; ++i) {
    g.fillStyle = i % 2 ? "#46120829" : "#ffeed028";
    g.fillRect(noise() * 640, noise() * 360, 3, 2);
  }
}

// Plane geometry is reserved for ink and the pixels on actual solid monitor bodies.
export function print(p, x, y, z, w, h, value, ink = "#edf5fc", yaw = 0) {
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
  const map = new T.CanvasTexture(c);
  map.encoding = T.sRGBEncoding;
  map.anisotropy = 4;
  const mesh = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: !screen, toneMapped: false }),
  );
  mesh.position.set(x, y, z);
  mesh.rotation.y = yaw;
  p.add(mesh);
}
