import { cpSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { build } = createRequire(import.meta.url)("esbuild");
const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const source = resolve(root, "dist");
const out = resolve(root, "Vietmed-Offline");
const assetDir = resolve(out, "dist");
mkdirSync(assetDir, { recursive: true });
for (const folder of ["data", "fonts", "images", "js", "lib"]) {
  cpSync(resolve(source, folder), resolve(assetDir, folder), { recursive: true });
}

const result = await build({
  entryPoints: [resolve(root, "src/main.jsx")],
  bundle: true,
  write: false,
  target: "es2020",
  format: "iife",
  outfile: resolve(out, "app.js"),
  assetNames: "assets/[name]-[hash]",
  external: ["/dist/*"],
});
for (const file of result.outputFiles) {
  const name = basename(file.path);
  const output = file.path.endsWith(".css")
    ? file.text.replaceAll("/dist/", "./dist/")
    : file.text;
  writeFileSync(resolve(out, name), output);
}
const local = {
  products: JSON.parse(readFileSync(resolve(source, "data/products.json"), "utf8")),
  cl8000: readFileSync(resolve(source, "data/cl-8000i.glb")).toString("base64"),
};
writeFileSync(resolve(out, "data.js"), "globalThis.VIETMED_LOCAL=" + JSON.stringify(local) + ";\n");
writeFileSync(
  resolve(out, "Mo-Vietmed.html"),
  `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#fff"><title>VIETMED | Thư viện thiết bị y tế</title><link rel="stylesheet" href="./app.css"><script>globalThis.VIETMED_ASSET_ROOT='./dist';</script><script defer src="./dist/lib/three.min.js"></script><script defer src="./dist/lib/OrbitControls.js"></script><script defer src="./dist/lib/GLTFLoader.js"></script><script defer src="./data.js"></script><script defer src="./app.js"></script></head><body><div id="root"></div></body></html>\n`,
);
console.log("Đã tạo Vietmed-Offline/Mo-Vietmed.html");
