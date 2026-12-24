// Bộ biểu tượng nét dùng chung. Tọa độ 24 × 24.
const paths = {
  search: "M20.5 20.5l-5-5 M17.5 10A7.5 7.5 0 1 1 2.5 10a7.5 7.5 0 1 1 15 0Z",
  heart:
    "M12 21C7 16.7 2 13.2 2 8a5.4 5.4 0 0 1 10-2.8A5.4 5.4 0 0 1 22 8c0 5.2-5 8.7-10 13Z",
  phone:
    "M6.8 2.8 10 7.9 7.9 11c1.2 2.3 2.9 4 5.2 5.1l3-2 5.1 3.1-.6 3.4c-.4 1-2.9 1.1-4.3.8A18.2 18.2 0 0 1 2.6 7.7c-.4-1.4-.2-4 .8-4.3Z",
  box: "m12 2 9 5v10l-9 5-9-5V7Zm0 10L3.3 7.2M12 12l8.7-4.8M12 12v10M7.5 4.6l9 5",
  photo:
    "M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM3 17l5-5 4 4 4-5 5 5M10.5 8.8a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 1 1 3.2 0Z",
  expand: "M3 9V4h5M16 4h5v5M21 15v5h-5M8 20H3v-5",
  down: "m6 9 6 6 6-6",
  left: "m15 6-6 6 6 6",
  right: "m9 6 6 6-6 6",
  rotate:
    "M16.5 17c3.3-.8 5.5-2.6 5.5-5 0-3-4.5-5.5-10-5.5S2 9 2 12s4.5 5.5 10 5.5M8.5 14l3.5 3.5L8.5 21",
  reset: "M4 5v5h5M4 10a8.5 8.5 0 1 1 1.4 7",
  minus: "M5 12h14",
  plus: "M5 12h14M12 5v14",
  close: "m6 6 12 12M6 18 18 6",
  menu: "M3 6h18M3 12h18M3 18h18",
  filter:
    "M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z",
  all: "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  lab: "M8 3h8m-6 0v7l-6 9q-.8 2 1.5 2h13q2.3 0 1.5-2l-6-9V3M7.4 14h9.2",
  us: "M3 4h18v13H3zM12 17v4m-5 0h10M6 10h3l2-3 2 6 2-3h3",
  scope:
    "m4 4 3-2 3 4-3 2zM8 8l5 8q3 5 7 1t-2-7l-2-1M5 13l2 4q2 4 5 4M14 8l2-3 3 2-2 3z",
  therapy: "M2 12h5l3-9 4 18 3-9h5",
  rehab:
    "M13 5a2 2 0 1 0 0-4 2 2 0 1 0 0 4ZM5 8h5l4 2 4-3M11 9l-1 5 5 1 2 6M10 14l-5 6",
  chem: "M5 3h14M7 3v8l-3 8q0 2 2 2h12q2 0 2-2l-3-8V3M6 14h12M10 17h.2",
  other:
    "M6 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0Zm7 0a1 1 0 1 1-2 0 1 1 0 1 1 2 0Zm7 0a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z",
};
export const icon = (name) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
export function mountIcons() {
  document
    .querySelectorAll("[data-icon]")
    .forEach((el) => (el.outerHTML = icon(el.dataset.icon)));
}
