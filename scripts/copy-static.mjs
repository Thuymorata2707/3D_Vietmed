import { cpSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const source = resolve("dist");
const target = resolve("build/dist");
mkdirSync(target, { recursive: true });
for (const folder of ["data", "fonts", "images", "js", "lib"]) {
  cpSync(resolve(source, folder), resolve(target, folder), { recursive: true });
}
