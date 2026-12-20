// Tạo bản xem bằng cách mở tệp trực tiếp. Không thay đổi mã nguồn trong dist.
import { cpSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { build } = createRequire(import.meta.url)("esbuild");
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(root, "dist");
const out = resolve(root, "Vietmed-Offline");
mkdirSync(out, { recursive: true });
for (const folder of ["css", "images", "fonts", "lib"]) {
  cpSync(resolve(source, folder), resolve(out, folder), { recursive: true });
}
const html = readFileSync(resolve(source, "index.html"), "utf8")
  .replace(
    /<script type="module" src="\.\/js\/app\.js"><\/script>/,
    '<script defer src="./data.js"></script>\n<script defer src="./app.js"></script>',
  )
  .replace('href="./"', 'href="./Mo-Vietmed.html"')
  .replace(/<link\s+rel="preload"[^>]+>/g, "");
if (html.includes('type="module"'))
  throw new Error("Cần cập nhật đường dẫn module trong scripts/offline.mjs");
writeFileSync(resolve(out, "Mo-Vietmed.html"), html);
const local = {
  products: JSON.parse(readFileSync(resolve(source, "data/products.json"))),
  cl8000: readFileSync(resolve(source, "data/cl-8000i.glb")).toString("base64"),
};
writeFileSync(
  resolve(out, "data.js"),
  "globalThis.VIETMED_LOCAL=" + JSON.stringify(local) + ";\n",
);
await build({
  entryPoints: [resolve(source, "js/app.js")],
  bundle: true,
  target: "es2020",
  format: "iife",
  outfile: resolve(out, "app.js"),
});
console.log("Đã tạo Vietmed-Offline/Mo-Vietmed.html");
