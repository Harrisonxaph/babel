const scope = new URL(self.registration.scope);
const prefix = scope.pathname === "/" ? "babel-" : "babel@" + encodeURIComponent(scope.pathname) + "-";
const digest = "85d0e43ee93d643134253d9beb66a97b0a39e2638ff9135f782235de3371b58c";
const key = prefix + digest;
const files = ["index.html","mark.svg","manifest.webmanifest","assets/Academy-COL_UBHt.js","assets/DocumentWorkspace-A8vkZJRG.js","assets/TransformerLab-CGbiKmmL.js","assets/WorkspaceLesson-DqvTlPqf.js","assets/academyWorker-DVdq-slB.js","assets/index-CU8wiZyO.css","assets/index-NfoRt6Nn.js","assets/workspaceImport-2VZ_FOp6.js","icons/apple-touch-icon.png","icons/babel-192.png","icons/babel-512.png","icons/babel-maskable.png","licenses/Babel.txt","licenses/CPython.txt","licenses/Pyodide.txt","licenses/frontend.md"];
const pythonCache = prefix + "python-0.27.7";
const pythonFiles = ["python/0.27.7/pyodide.mjs","python/0.27.7/pyodide.asm.js","python/0.27.7/pyodide.asm.wasm","python/0.27.7/pyodide-lock.json","python/0.27.7/python_stdlib.zip"];
const retiredCache = /^(?:[a-f0-9]{64}|python-\d+\.\d+\.\d+)$/;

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
