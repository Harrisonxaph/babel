import config from "./academy_runtime.json" with { type: "json" };

const base = import.meta.env.BASE_URL;
const cachePrefix =
  base === "/" ? "babel-" : "babel@" + encodeURIComponent(base) + "-";
export const PYTHON_URL = base + "python/" + config.version + "/";
export const PYTHON_CACHE = cachePrefix + "python-" + config.version;
const runtimeFiles = config.files.map((file) => PYTHON_URL + file);

export type JudgeResult =
  { issue: string } | { outcomes: { pass: boolean; actual?: string }[] };
export type WorkerReply =
  | { type: "ready"; version: string }
  | { type: "result"; result: JudgeResult }
  | { type: "error"; stage: WorkerCommand["type"] };
export type WorkerCommand =
  { type: "load" } | { type: "run"; task: string; source: string };

export async function hasOfflinePython() {
  if (!("caches" in globalThis)) return false;
  const found = await Promise.all(
    runtimeFiles.map((file) => caches.match(file, { cacheName: PYTHON_CACHE })),
  );
  return found.every(Boolean);
}

export async function saveOfflinePython(signal: AbortSignal) {
  const cache = await caches.open(PYTHON_CACHE);
  await cache.addAll(runtimeFiles.map((file) => new Request(file, { signal })));
}
