import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import config from "./academy_runtime.json" with { type: "json" };

const source = "node_modules/pyodide";
const version = JSON.parse(readFileSync(join(source, "package.json"))).version;
if (version !== config.version)
  throw new Error("Update the academy runtime manifest.");

const destination = join("public/python", config.version);
mkdirSync(destination, { recursive: true });
for (const file of config.files)
  copyFileSync(join(source, file), join(destination, file));
