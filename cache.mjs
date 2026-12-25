import {
  copyFileSync,
  readFileSync,
  writeFileSync,
  readdirSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import python from "./academy_runtime.json" with { type: "json" };

const output = process.argv[2] ?? "dist";
copyFileSync("LICENSE", join(output, "licenses/Babel.txt"));
const files = [
  "index.html",
  "mark.svg",
  "manifest.webmanifest",
  ...["assets", "icons", "licenses"].flatMap((directory) =>
    readdirSync(join(output, directory))
      .sort()
      .map((name) => directory + "/" + name),
  ),
];
const hash = createHash("sha256");
for (const path of files)
  hash.update(path + "\0").update(readFileSync(join(output, path)));
writeFileSync(
  join(output, "sw.js"),
  `const scope = new URL(self.registration.scope);
const prefix = scope.pathname === "/" ? "babel-" : "babel@" + encodeURIComponent(scope.pathname) + "-";
const digest = "${hash.digest("hex")}";
const key = prefix + digest;
const files = ${JSON.stringify(files)};
const pythonCache = prefix + "python-${python.version}";
const pythonFiles = ${JSON.stringify(python.files.map((file) => "python/" + python.version + "/" + file))};
const retiredCache = /^(?:[a-f0-9]{64}|python-\\d+\\.\\d+\\.\\d+)$/;

self.oninstall = (event) => {
  event.waitUntil(caches.open(key).then((cache) =>
    cache.addAll(files.map((path) => new Request(new URL(path, scope), { cache: "reload" }))),
  ));
};
self.onactivate = (event) => {
  event.waitUntil(caches.keys().then(async (keys) => {
    await Promise.all(keys
      .filter((name) => name !== key && name !== pythonCache && name.startsWith(prefix)
        && retiredCache.test(name.slice(prefix.length)))
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  }));
};
self.onfetch = (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)
    || event.request.method !== "GET") return;
  const path = url.pathname.slice(scope.pathname.length) || "index.html";
  const cacheName = files.includes(path) ? key : pythonFiles.includes(path) ? pythonCache : undefined;
  if (cacheName) {
    event.respondWith(caches.match(new URL(path, scope), { cacheName, ignoreVary: true })
      .then((response) => response || fetch(event.request)));
  }
};
`,
);
