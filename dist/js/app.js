import { icon, mountIcons } from "./icons.js";
import { setupDetail } from "./detail.js";
import { ProductView } from "./scene.js";

const $ = (s) => document.querySelector(s);
const collator = new Intl.Collator("vi", {
  numeric: true,
  sensitivity: "base",
});
const key = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]/g, "");
const categories = {
  all: "Tất cả",
  lab: "Xét nghiệm",
  us: "Siêu âm",
  scope: "Nội soi",
  therapy: "Vật lý trị liệu",
  rehab: "Phục hồi chức năng",
  chem: "Hóa chất",
  other: "Khác",
};
const detailed = {
  ...categories,
  cells: "Tách chiết tế bào",
  air: "Lọc không khí",
  bed: "Đệm chống loét",
};
delete detailed.other;
const matches = (p, k) =>
  k === "all" ||
  p.category === k ||
  (k === "other" && ["air", "bed", "cells"].includes(p.category));
const featured = [56, 14, 27, 2, 7];
const priority = [14, 7, 27, 2, 56, 65, 59, 37, 29, 10, 60, 63, 1, 38, 19, 6];
const pageSize = 12;
let items = [],
  slide = 0,
  hero,
  show,
  cat = "all",
  savedOnly = false,
  limit = pageSize;
let saved = new Set();
try {
  saved = new Set(JSON.parse(localStorage.getItem("vietmed:saved") || "[]"));
} catch {}
function save(id) {
  saved.has(id) ? saved.delete(id) : saved.add(id);
  try {
    localStorage.setItem("vietmed:saved", JSON.stringify([...saved]));
  } catch {}
  if (savedOnly) render();
  else updateHearts();
}
function updateHearts() {
  const count = $("#quantity");
  count.hidden = !saved.size;
  count.textContent = saved.size;
  $("#to-saved").setAttribute("aria-pressed", savedOnly);
  document.querySelectorAll("[data-save]").forEach((b) => {
    const active = saved.has(+b.dataset.save);
    b.setAttribute("aria-pressed", active);
    b.setAttribute(
      "aria-label",
      (active ? "Bỏ lưu " : "Lưu ") + b.dataset.title,
    );
  });
}
async function feature(n) {
  slide = (n + featured.length) % featured.length;
  const item = items.find((p) => p.id === featured[slide]);
  $("#hero-title").textContent = item.brand + " " + item.model;
  $("#hero-title").classList.toggle(
    "long",
    $("#hero-title").textContent.length > 18,
  );
  $("#hero-type").textContent = item.label;
  [...$("#dots").children].forEach((b, i) =>
    b.setAttribute("aria-current", i === slide),
  );
  try {
    $(".gesture").hidden = false;
    hero ??= new ProductView($("#spot"), true);
    await hero.set(item);
  } catch (e) {
    console.error(e);
    hero = null;
    $(".gesture").hidden = true;
    const img = new Image();
    img.src = "images/thumbs/" + item.id + ".webp";
    img.alt = item.name;
    $("#spot").replaceChildren(img);
  }
}
function card(p) {
  const el = document.createElement("article");
  el.className = "card";
  el.innerHTML = `<a href="#san-pham/${p.slug}" data-id="${p.id}">
 <div class="image"><img loading="lazy" alt="" src="images/thumbs/${p.id}.webp"><span class="tag">${icon("box")} 3D</span></div>
 <div class="copy"><div class="brand"></div><h3></h3><p></p></div></a>
 <button class="like" data-save="${p.id}">${icon("heart")}</button>
 <div class="card-foot"><button data-id="${p.id}">${icon("box")} Xem 3D</button><button aria-label="Ảnh thực tế" data-id="${p.id}" data-photo>${icon("photo")} Ảnh thật</button></div>`;
  el.querySelector(".brand").textContent = p.brand;
  el.querySelector("h3").textContent = p.model;
  el.querySelector("p").textContent = p.label;
  el.querySelector("img").alt = p.name;
  el.querySelector(".like").dataset.title = p.model;
  return el;
}
function render() {
  const brand = $("#brands").value,
    type = $("#kinds").value,
    sort = $("#order").value;
  const tokens = $("#query").value.trim().split(/\s+/).map(key);
  const list = items.filter(
    (p) =>
      (!savedOnly || saved.has(p.id)) &&
      matches(p, cat) &&
      (!brand || p.brand === brand) &&
      (!type || p.type === type) &&
      tokens.every((t) => p.haystack.includes(t)),
  );
  if (sort === "az" || sort === "za")
    list.sort(
      (a, b) => collator.compare(a.model, b.model) * (sort === "za" ? -1 : 1),
    );
  if (sort === "brand") list.sort((a, b) => collator.compare(a.brand, b.brand));
  $("#count").textContent = list.length;
  $("#products").replaceChildren(...list.slice(0, limit).map(card));
  $("#more").hidden = list.length <= limit;
  $("#empty").hidden = !!list.length;
  $("#empty h3").textContent =
    savedOnly && !saved.size
      ? "Chưa có sản phẩm đã lưu"
      : "Không tìm thấy sản phẩm";
  $("#empty p").textContent =
    savedOnly && !saved.size
      ? "Chọn biểu tượng trái tim để lưu sản phẩm."
      : "Thử tên máy khác hoặc đặt lại bộ lọc.";
  $("#tabs")
    .querySelectorAll("button")
    .forEach((b) =>
      b.setAttribute(
        "aria-pressed",
        b.dataset.category === (categories[cat] ? cat : "other"),
      ),
    );
  const tags = $("#applied");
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
  if (savedOnly) tag("Đã lưu", () => (savedOnly = false));
  if (!categories[cat]) tag(detailed[cat], () => (cat = "all"));
  if (brand) tag(brand, () => ($("#brands").value = ""));
  if (type) tag(type, () => ($("#kinds").value = ""));
  tags.hidden = !tags.children.length;
  const n = [brand, type, sort].filter(Boolean).length;
  $("#filter b").hidden = n === 0;
  $("#filter b").textContent = n;
  $("#apply").textContent = "Xem " + list.length + " sản phẩm";
  updateHearts();
}
function reload() {
  limit = pageSize;
  render();
}
function resetFilter() {
  for (const selector of ["#brands", "#kinds", "#order"])
    $(selector).value = "";
}
function all() {
  savedOnly = false;
  cat = "all";
  $("#query").value = "";
  resetFilter();
}
function goCatalog() {
  collapse();
  $("#san-pham").scrollIntoView({ block: "start" });
}
function collapse() {
  $("#filters").hidden = true;
  $("#categories").hidden = true;
  $("#nav").classList.remove("open");
  for (const s of ["#nav-products", "#menu-toggle", "#filter"])
    $(s).setAttribute("aria-expanded", false);
}
function toggle(trigger, panel) {
  const el = $(panel);
  const prev = el.hidden;
  el.hidden = !prev;
  $(trigger).setAttribute("aria-expanded", prev);
}
function openItem(id, photo = false) {
  const p = items.find((x) => x.id === id);
  if (!p) return;
  try {
    history.pushState({ product: true }, "", "#san-pham/" + p.slug);
  } catch {}
  show(p, photo);
}
function route() {
  const slug = location.hash.split("/")[1];
  const p = items.find((x) => x.slug === slug);
  if (p) show(p);
  else if ($("#detail").open) $("#detail").close();
}
function setup() {
  for (const [selector, field, label] of [
    ["#brands", "brand", "Tất cả thương hiệu"],
    ["#kinds", "type", "Tất cả loại sản phẩm"],
  ]) {
    const sel = $(selector);
    sel.add(new Option(label, ""));
    [...new Set(items.map((p) => p[field]))]
      .sort(collator.compare)
      .forEach((v) => sel.add(new Option(v, v)));
    sel.onchange = reload;
  }
  $("#order").onchange = reload;
  for (const [container, groups] of [
    ["#tabs", categories],
    ["#categories", detailed],
  ]) {
    for (const [id, title] of Object.entries(groups)) {
      const b = document.createElement("button");
      b.dataset.category = id;
      b.innerHTML = icon(categories[id] ? id : "other") + title;
      if (container === "#categories")
        b.innerHTML +=
          "<span>" + items.filter((p) => matches(p, id)).length + "</span>";
      b.onclick = () => {
        if (container === "#categories") all();
        cat = id;
        reload();
        collapse();
        if (container === "#categories") goCatalog();
        else b.scrollIntoView({ block: "nearest", inline: "nearest" });
      };
      $(container).append(b);
    }
  }
  featured.forEach((id, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", items.find((p) => p.id === id).model);
    b.onclick = () => feature(i);
    $("#dots").append(b);
  });
  $("#previous").onclick = () => feature(slide - 1);
  $("#next").onclick = () => feature(slide + 1);
  $("#inspect").onclick = $("#enlarge").onclick = () =>
    openItem(featured[slide]);
  $("#real").onclick = () => openItem(featured[slide], true);
  $("#nav-products").onclick = () => toggle("#nav-products", "#categories");
  $("#filter").onclick = () => toggle("#filter", "#filters");
  $("#menu-toggle").onclick = () => {
    const on = $("#nav").classList.toggle("open");
    $("#menu-toggle").setAttribute("aria-expanded", on);
    $("#categories").hidden = true;
  };
  $("#to-search").onclick = () => {
    all();
    reload();
    goCatalog();
    $("#query").focus({ preventScroll: true });
  };
  $("#to-saved").onclick = () => {
    const enabled = !savedOnly;
    all();
    savedOnly = enabled;
    reload();
    goCatalog();
  };
  $("#query").oninput = reload;
  $("#more").onclick = () => {
    limit += pageSize;
    render();
  };
  $("#reset-filter").onclick = () => {
    resetFilter();
    reload();
  };
  $("#clear").onclick = () => {
    all();
    reload();
  };
  $("#apply").onclick = collapse;
  $("#products").onclick = (e) => {
    const like = e.target.closest("[data-save]"),
      link = e.target.closest("[data-id]");
    if (like) save(+like.dataset.save);
    if (link && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      openItem(+link.dataset.id, link.hasAttribute("data-photo"));
    }
  };
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#filters,#filter")) {
      $("#filters").hidden = true;
      $("#filter").setAttribute("aria-expanded", false);
    }
    if (!e.target.closest("#nav-products,#menu-toggle,#categories")) {
      $("#nav").classList.remove("open");
      $("#categories").hidden = true;
      $("#nav-products").setAttribute("aria-expanded", false);
      $("#menu-toggle").setAttribute("aria-expanded", false);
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
        } catch {}
        $("#detail").close();
      }
    },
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
    if (!response.ok) throw new Error("Không tải được danh mục");
    items = await response.json();
  }
  const rank = (p) =>
    priority.includes(p.id) ? priority.indexOf(p.id) : p.id + 100;
  items.sort((a, b) => rank(a) - rank(b));
  for (const p of items)
    p.haystack = key(
      [p.name, p.model, p.brand, p.label, p.type, detailed[p.category]].join(
        " ",
      ),
    );
  setup();
}
init().catch((e) => {
  console.error(e);
  $("#products").textContent =
    "Không tải được danh mục. Hãy mở trang qua máy chủ web và tải lại.";
});
