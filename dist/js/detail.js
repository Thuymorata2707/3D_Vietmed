import { ProductView } from "./scene.js";
import { icon } from "./icons.js";
const $ = (s) => document.querySelector(s);
const dialog = $("#detail");
let view,
  product,
  photoMode,
  photoZoom = 1,
  request = 0;

const button = (name) => dialog.querySelector('[data-control="' + name + '"]');
function setZoom(level) {
  photoZoom = Math.min(3, Math.max(1, level));
  $("#large-photo").style.transform = "scale(" + photoZoom + ")";
  $("#large-photo").style.cursor = photoZoom === 1 ? "zoom-in" : "zoom-out";
}
function showPhoto(n) {
  setZoom(1);
  const image = $("#large-photo");
  image.src = product.photos[n].file;
  image.alt = product.name + " · Ảnh Vietmed " + (n + 1);
  image.style.transformOrigin = "50% 50%";
  $("#hint").textContent =
    (product.photos[n].crop ? "Ảnh cắt từ Vietmed  ·  " : "Ảnh Vietmed  ·  ") +
    (n + 1) +
    " / " +
    product.photos.length;
  [...$("#strip").children].forEach((b, i) =>
    b.setAttribute("aria-pressed", n === i),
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
  $("#hint").textContent = "Đang tải mô hình…";
  try {
    view ??= new ProductView($("#object"));
    await view.set(product);
    if (id === request)
      $("#hint").textContent = "Kéo để xoay · Cuộn để thu phóng";
  } catch (e) {
    console.error(e);
    if (id !== request) return;
    await mode(true);
    $("#hint").textContent = "Chưa tải được mô hình 3D.";
  }
}
function resizeDialog(expanded) {
  dialog.classList.toggle("full", expanded);
  button("expand").setAttribute("aria-label", expanded ? "Thu gọn" : "Mở rộng");
  button("expand").setAttribute("aria-pressed", expanded);
}
export function setupDetail({ toggle, has, close }) {
  const update = () => {
    const saved = has(product.id);
    $("#save-item").innerHTML =
      icon("heart") + (saved ? "Đã lưu" : "Lưu sản phẩm");
    $("#save-item").setAttribute("aria-pressed", saved);
  };
  $("#save-item").onclick = () => {
    toggle(product.id);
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
    if (
      e.target === dialog &&
      (e.clientX < b.left ||
        e.clientX > b.right ||
        e.clientY < b.top ||
        e.clientY > b.bottom)
    )
      close();
  };
  dialog.onclose = () => {
    ++request;
    spin(false);
    resizeDialog(false);
  };
  $("#large-photo").onclick = (e) => {
    const el = e.currentTarget;
    el.style.transformOrigin =
      (100 * e.offsetX) / el.offsetWidth +
      "% " +
      (100 * e.offsetY) / el.offsetHeight +
      "%";
    setZoom(photoZoom === 1 ? 1.8 : 1);
  };
  $("#large-photo").onpointermove = (e) => {
    if (photoZoom > 1 && e.pointerType === "mouse") {
      const b = $("#gallery").getBoundingClientRect();
      e.target.style.transformOrigin =
        (100 * (e.clientX - b.left)) / b.width +
        "% " +
        (100 * (e.clientY - b.top)) / b.height +
        "%";
    }
  };
  button("in").onclick = () =>
    photoMode ? setZoom(photoZoom + 0.3) : view?.zoom(1.18);
  button("out").onclick = () =>
    photoMode ? setZoom(photoZoom - 0.3) : view?.zoom(1 / 1.18);
  button("reset").onclick = () => {
    spin(false);
    if (photoMode) setZoom(1);
    else view?.reset();
  };
  button("spin").onclick = () =>
    spin(button("spin").getAttribute("aria-pressed") !== "true");
  button("expand").onclick = () =>
    resizeDialog(!dialog.classList.contains("full"));
  $("#view-model").onclick = () => mode(false);
  $("#view-photo").onclick = () => mode(true);
  return (p, photos = false) => {
    // Với ảnh giới thiệu có cả chữ, cho phép xem riêng phần hình thiết bị.
    product =
      p.photos.length === 1
        ? {
            ...p,
            photos: [
              { file: "images/thumbs/" + p.id + ".webp", crop: true },
              ...p.photos,
            ],
          }
        : p;
    $("#maker").textContent = p.brand;
    $("#name").textContent = p.model;
    $("#kind").textContent = p.label;
    $("#source").href = p.url;
    const description = p.description.length
      ? p.description
      : [
          p.name +
            " thuộc nhóm " +
            p.type.toLowerCase() +
            " của " +
            p.brand +
            ".",
          "Xem ảnh và tài liệu của Vietmed để đối chiếu cấu hình sản phẩm.",
        ];
    $("#desc").replaceChildren(
      ...description.map((block) => {
        const el = document.createElement("p");
        el.textContent = block;
        return el;
      }),
    );
    $("#strip").replaceChildren(
      ...product.photos.map(({ file }, i) => {
        const b = document.createElement("button");
        b.setAttribute("aria-label", "Ảnh " + (i + 1));
        const img = new Image();
        img.src = file;
        img.alt = "";
        b.append(img);
        b.onclick = () => showPhoto(i);
        return b;
      }),
    );
    update();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $(".info").scrollTop = 0;
    mode(photos);
  };
}
