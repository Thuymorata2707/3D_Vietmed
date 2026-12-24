import { CanvasRenderer } from "./canvas-renderer.js";
const T = globalThis.THREE;
const importers = {
  lab: () => import("./models/lab.js"),
  imaging: () => import("./models/imaging.js"),
  therapy: () => import("./models/therapy.js"),
  other: () => import("./models/other.js"),
  mindray: () => import("./models/mindray.js"),
};
export async function modelOf(item) {
  const lib = await importers[item.module]();
  const object = await lib.build(item.id);
  const bounds = new T.Box3().setFromObject(object, true);
  if (bounds.isEmpty() || !Number.isFinite(bounds.min.x))
    throw new Error("Thiếu hình học " + item.model);
  const size = bounds.getSize(new T.Vector3());
  const scale = 2 / Math.max(size.x, size.y, size.z);
  object.position.sub(bounds.getCenter(new T.Vector3()));
  const pivot = new T.Group();
  pivot.add(object);
  pivot.scale.setScalar(scale);
  return { pivot, size: size.multiplyScalar(scale) };
}
function disposeTree(model) {
  const seen = new Set();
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
  const map = new T.CanvasTexture(c);
  const mesh = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map,
      opacity: 0.39,
      transparent: true,
      depthWrite: false,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}
export class ProductView {
  constructor(el, hero = false) {
    this.el = el;
    this.hero = hero;
    this.version = 0;
    this.scene = new T.Scene();
    this.camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.01, 80);
    try {
      this.render = new T.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      this.render = new CanvasRenderer();
    }
    this.render.outputEncoding = T.sRGBEncoding;
    this.render.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    this.render.shadowMap.enabled = true;
    this.render.shadowMap.type = T.PCFSoftShadowMap;
    const canvas = this.render.domElement;
    el.replaceChildren(canvas);
    this.controls = new T.OrbitControls(this.camera, canvas);
    this.controls.enablePan = false;
    canvas.tabIndex = 0;
    canvas.setAttribute(
      "aria-keyshortcuts",
      "ArrowLeft ArrowRight ArrowUp ArrowDown",
    );
    canvas.addEventListener("keydown", (event) => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      const spherical = new T.Spherical().setFromVector3(this.camera.position);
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
            spherical.phi + 0.12,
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
    this.controls.enableZoom = !hero;
    this.controls.minZoom = 0.45;
    this.controls.maxZoom = 4;
    this.controls.maxPolarAngle = Math.PI * 0.518;
    this.controls.rotateSpeed = 0.83;
    this.controls.autoRotateSpeed =
      this.render instanceof CanvasRenderer ? 3.1 : 1.65;
    this.controls.addEventListener("change", () => this.draw());
    this.scene.add(new T.HemisphereLight(0xf2f8ff, 0xc4d1df, 0.66));
    const key = new T.DirectionalLight(0xfff9ed, 0.65);
    key.position.set(3.5, 6, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1536, 1536);
    Object.assign(key.shadow.camera, {
      left: -2,
      right: 2,
      bottom: -2,
      top: 2,
      near: 1,
      far: 14,
    });
    key.shadow.bias = -0.00035;
    key.shadow.normalBias = 0.003;
    this.scene.add(key);
    const fill = new T.DirectionalLight(0xd8ecff, 0.23);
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
    this.el
      .querySelector("canvas")
      .setAttribute("aria-label", "Mô hình " + item.name);
    this.reset();
    this.resize();
  }
  reset() {
    this.spin(false);
    this.controls.target.set(0, 0, 0);
    this.camera.zoom = 1;
    const angle = this.hero ? 0.4 : 0.52;
    this.camera.position
      .set(Math.sin(angle), this.hero ? 0.265 : 0.355, Math.cos(angle))
      .multiplyScalar(7);
    this.camera.updateProjectionMatrix();
    this.controls.update();
    this.draw();
  }
  resize() {
    if (!this.size) return;
    const w = this.el.clientWidth,
      h = this.el.clientHeight;
    if (!w || !h) return;
    this.render.setSize(w, h, false);
    const s = this.size,
      aspect = w / h;
    const wide = Math.hypot(s.x, s.z);
    const height = s.y + (this.hero ? 0.21 : 0.3) * Math.max(s.z, s.x);
    const v = Math.max(
      height / (this.hero ? 0.97 : 0.86),
      wide / aspect / (this.hero ? 0.91 : 0.85),
    );
    Object.assign(this.camera, {
      left: (-v * aspect) / 2,
      right: (v * aspect) / 2,
      top: v / 2,
      bottom: -v / 2,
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
  dispose() {
    this.version++;
    this.spin(false);
    cancelAnimationFrame(this.pending);
    this.observer?.disconnect();
    this.controls?.dispose();
    disposeTree(this.scene);
    this.render?.dispose?.();
    this.el?.replaceChildren();
    this.model = null;
  }
}
