import {
  copyFileSync,
  readFileSync,
  writeFileSync,
  readdirSync,
} from "node:fs";
import { createHash } from "node:crypto";
import python from "./academy_runtime.json" with { type: "json" };

copyFileSync("LICENSE", "dist/licenses/Babel.txt");
const files = [
  "index.html",
  "mark.svg",
  "manifest.webmanifest",
  ...["assets", "icons", "licenses"].flatMap((directory) =>
    readdirSync("dist/" + directory)
      .sort()
      .map((name) => directory + "/" + name),
  ),
];
const hash = createHash("sha256");
for (const path of files)
  hash.update(path + "\0").update(readFileSync("dist/" + path));
writeFileSync(
  "dist/sw.js",
  `const key = "babel-${hash.digest("hex")}";
const files = ${JSON.stringify(files)};
const pythonCache = "babel-python-${python.version}";
const pythonFiles = ${JSON.stringify(python.files.map((file) => "python/" + python.version + "/" + file))};
const retiredCache = /^babel-(?:[a-f0-9]{64}|python-\\d+\\.\\d+\\.\\d+)$/;

self.oninstall = (event) => {
  event.waitUntil(caches.open(key).then((cache) =>
    cache.addAll(files.map((path) => new Request(path, { cache: "reload" }))),
  ));
};
self.onactivate = (event) => {
  event.waitUntil(caches.keys().then(async (keys) => {
    await Promise.all(keys
      .filter((name) => name !== key && name !== pythonCache && retiredCache.test(name))
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  }));
};
self.onfetch = (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== location.origin || event.request.method !== "GET") return;
  const path = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  const cacheName = files.includes(path) ? key : pythonFiles.includes(path) ? pythonCache : undefined;
  if (cacheName) {
    event.respondWith(caches.match(path, { cacheName, ignoreVary: true })
      .then((response) => response || fetch(event.request)));
  }
};
`,
);
