// Mô hình CL-8000i từ bản mô phỏng phòng làm việc. Tệp chỉ chứa máy.
let template;
function loadMachine() {
  const loader = new THREE.GLTFLoader();
  if (!globalThis.VIETMED_LOCAL)
    return loader.loadAsync(`${globalThis.VIETMED_ASSET_ROOT || "/dist"}/data/cl-8000i.glb`);
  const str = atob(globalThis.VIETMED_LOCAL.cl8000);
  const bytes = Uint8Array.from(str, (c) => c.charCodeAt(0));
  return loader.parseAsync(bytes.buffer, "");
}
export async function build() {
  template ??= loadMachine().catch((err) => {
    template = null;
    throw err;
  });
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
