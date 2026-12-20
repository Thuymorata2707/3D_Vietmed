// Kiểm tra dữ liệu, tệp ảnh và hình học của tất cả mô hình với Node.js 20 trở lên.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import "../dist/lib/three.min.js";
import "../dist/lib/GLTFLoader.js";
import { modelOf } from "../dist/js/scene.js";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../dist");
const read = (file) => readFileSync(resolve(root, file));
const data = JSON.parse(read("data/products.json"));
const ids = new Set(),
  slugs = new Set();
let photos = 0,
  triangles = 0;
// Texture động dùng canvas. Kiểm tra hình học không đòi hỏi trình duyệt hoặc GPU.
const ctx = new Proxy(
  {},
  {
    get: (_, property) =>
      property === "measureText"
        ? (s) => ({ width: 10 * s.length })
        : () => ctx,
  },
);
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
globalThis.ProgressEvent ??= class {};
globalThis.Request = class {
  constructor(url) {
    this.url = url;
  }
};
globalThis.fetch = async ({ url }) => new Response(read(url));
function checkPhoto(file) {
  const img = read(file);
  assert.equal(img.subarray(8, 12).toString(), "WEBP", file);
  assert(img.length > 250, file);
}
for (const item of data) {
  assert(!ids.has(item.id) && !slugs.has(item.slug), item.name);
  ids.add(item.id);
  slugs.add(item.slug);
  assert.equal(new URL(item.url).pathname, "/products/" + item.slug);
  assert(
    item.photos.length > 0 &&
      item.model &&
      item.brand &&
      item.label &&
      item.type,
  );
  checkPhoto("images/thumbs/" + item.id + ".webp");
  item.photos.forEach(({ file }) => checkPhoto(file));
  photos += item.photos.length;
  const { pivot, size } = await modelOf(item);
  assert(
    size.toArray().every((n) => Number.isFinite(n) && n > 0 && n <= 2.001),
    item.name,
  );
  const center = new THREE.Box3()
    .setFromObject(pivot, true)
    .getCenter(new THREE.Vector3());
  assert(center.length() < 1e-3, "Kiểm tra vị trí tâm " + item.name);
  let faces = 0;
  pivot.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const { attributes, index } = mesh.geometry;
    for (const attribute of Object.values(attributes))
      assert(attribute.array.every(Number.isFinite), item.name);
    if (index)
      assert(
        index.array.every((i) => i < attributes.position.count),
        item.name,
      );
    faces += (index ?? attributes.position).count / 3;
  });
  assert(faces >= 12, item.name);
  triangles += faces;
}
console.log(
  "Đã kiểm tra",
  ids.size,
  "sản phẩm,",
  photos,
  "ảnh và",
  triangles,
  "tam giác.",
);
