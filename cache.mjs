import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import python from "./academy_runtime.json" with { type: "json" };
const files = [
  "index.html",
  "mark.svg",
  "manifest.webmanifest",
  ...readdirSync("dist/assets").map((x) => "assets/" + x),
];
const hash = createHash("sha256");
files.forEach((x) => hash.update(readFileSync("dist/" + x)));
writeFileSync(
  "dist/sw.js",
  `const key="babel-${hash.digest("hex")}",files=${JSON.stringify(files)}
const pythonCache="babel-python-${python.version}",pythonFiles=${JSON.stringify(python.files.map((file) => "python/" + python.version + "/" + file))}
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files)))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("babel-")&&k!==key&&k!==pythonCache).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{
const url=new URL(e.request.url)
const path=url.pathname==='/'?'index.html':url.pathname.slice(1)
if(url.origin!==location.origin||e.request.method!=="GET")return
if(files.includes(path))e.respondWith(caches.open(key).then(c=>c.match(path)).then(r=>r||fetch(e.request)))
else if(pythonFiles.includes(path))e.respondWith(caches.match(path,{cacheName:pythonCache,ignoreVary:true}).then(r=>r||fetch(e.request)))
}`,
);
