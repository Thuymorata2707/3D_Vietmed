// Phương án dự phòng cho trình duyệt không hỗ trợ WebGL.
// Vẫn sử dụng lưới 3D, camera trực giao và OrbitControls. Bộ đệm độ sâu
// giúp các bộ phận ở gần che khuất các bộ phận phía sau khi quay máy.
const T = globalThis.THREE;
const textures = new WeakMap();
function getTexture(map) {
  const image = map?.image;
  if (!image?.getContext) return;
  if (!textures.has(map))
    textures.set(
      map,
      image.getContext("2d").getImageData(0, 0, image.width, image.height),
    );
  return textures.get(map);
}

function paintTriangle(target, a, b, c, tex, material) {
  const { pixels, depth, w, h } = target;
  const xa = a[0],
    ya = a[1],
    xb = b[0],
    yb = b[1],
    xc = c[0],
    yc = c[1];
  const det = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc);
  if (Math.abs(det) < 0.0001 || (det > 0 && material.side === T.FrontSide))
    return;
  const left = Math.max(0, Math.ceil(Math.min(xa, xb, xc)));
  const right = Math.min(w - 1, Math.floor(Math.max(xa, xb, xc)));
  const top = Math.max(0, Math.ceil(Math.min(ya, yb, yc)));
  const bottom = Math.min(h - 1, Math.floor(Math.max(ya, yb, yc)));
  if (left > right || top > bottom) return;
  const sx = (yb - yc) / det,
    sy = (xc - xb) / det,
    tx = (yc - ya) / det,
    ty = (xa - xc) / det;
  const color = material.color;
  const opacity = material.transparent ? material.opacity : 1;
  for (let y = top; y <= bottom; y++) {
    let u = sx * (left - xc) + sy * (y - yc),
      v = tx * (left - xc) + ty * (y - yc);
    for (let x = left; x <= right; x++, u += sx, v += tx) {
      const r = 1 - u - v;
      if (u < -0.000001 || v < -0.000001 || r < -0.000001) continue;
      const z = u * a[2] + v * b[2] + r * c[2];
      const i = y * w + x;
      if (depth[i] < z) continue;
      const f = (u * a[3] + v * b[3] + r * c[3]) * 255;
      let red = color.r * f,
        green = color.g * f,
        blue = color.b * f,
        alpha = opacity;
      if (tex) {
        const px = Math.min(
          tex.width - 1,
          Math.max(0, Math.floor((a[4] * u + b[4] * v + c[4] * r) * tex.width)),
        );
        const py = Math.min(
          tex.height - 1,
          Math.max(
            0,
            Math.floor((1 - a[5] * u - b[5] * v - c[5] * r) * tex.height),
          ),
        );
        const n = 4 * (py * tex.width + px);
        red = tex.data[n];
        green = tex.data[n + 1];
        blue = tex.data[n + 2];
        alpha *= tex.data[n + 3] / 255;
        if (alpha < 0.004) continue;
      }
      if (material.depthWrite) depth[i] = z;
      const j = 4 * i;
      const old = ((1 - alpha) * pixels[j + 3]) / 255,
        total = alpha + old;
      pixels[j] = (red * alpha + old * pixels[j]) / total;
      pixels[j + 1] = (green * alpha + old * pixels[j + 1]) / total;
      pixels[j + 2] = (blue * alpha + old * pixels[j + 2]) / total;
      pixels[j + 3] = total * 255;
    }
  }
}

export class CanvasRenderer {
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
    const ratio = Math.min(this.ratio, Math.sqrt(900000 / (width * height)));
    const w = Math.round(width * ratio),
      h = Math.round(height * ratio);
    if (!w || !h || (this.target?.w === w && this.target?.h === h)) return;
    this.domElement.width = w;
    this.domElement.height = h;
    const image = this.ctx.createImageData(w, h);
    this.target = {
      w,
      h,
      image,
      pixels: image.data,
      depth: new Float32Array(w * h),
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
      camera.matrixWorldInverse,
    );
    const meshes = [];
    scene.traverseVisible((o) => {
      if (o.isMesh) meshes.push(o);
    });
    meshes.sort(
      (a, b) => Number(a.material.transparent) - Number(b.material.transparent),
    );
    const pos = new T.Vector3(),
      norm = new T.Vector3();
    for (const mesh of meshes) {
      const { geometry, material } = mesh;
      const { position, normal, uv } = geometry.attributes,
        indices = geometry.index?.array;
      const tex = getTexture(material.map);
      const matrix = new T.Matrix4().multiplyMatrices(vp, mesh.matrixWorld);
      const nm = new T.Matrix3().getNormalMatrix(mesh.matrixWorld);
      const vs = this.vertices;
      for (let i = 0; i < position.count; i++) {
        const v = (vs[i] ??= new Float64Array(6));
        pos.fromBufferAttribute(position, i).applyMatrix4(matrix);
        v[0] = ((pos.x + 1) * w) / 2;
        v[1] = ((1 - pos.y) * h) / 2;
        v[2] = pos.z;
        if (normal) norm.fromBufferAttribute(normal, i).applyNormalMatrix(nm);
        const light = Math.max(
          0,
          -norm.x * 0.42 + norm.y * 0.65 + norm.z * 0.64,
        );
        v[3] = material.isMeshBasicMaterial
          ? 1
          : Math.min(1.03, 0.725 + light * 0.29 + norm.y * 0.068);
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
          material,
        );
      }
    }
    this.ctx.putImageData(image, 0, 0);
  }
}
