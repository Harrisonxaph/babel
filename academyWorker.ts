import type { loadPyodide } from "pyodide";
import runner from "./academy_runner.py?raw";
import cases from "./academy_cases.json" with { type: "json" };
import {
  PYTHON_URL,
  type JudgeResult,
  type WorkerCommand,
  type WorkerReply,
} from "./academyRuntime";

let python: Awaited<ReturnType<typeof loadPyodide>> | undefined;
const send = (reply: WorkerReply) => self.postMessage(reply);

self.onmessage = async (event: MessageEvent<WorkerCommand>) => {
  const request = event.data;
  try {
    if (request.type === "load") {
      const moduleUrl = new URL(
        PYTHON_URL + "pyodide.mjs",
        self.location.origin,
      );
      const runtime = (await import(/* @vite-ignore */ moduleUrl.href)) as {
        loadPyodide: typeof loadPyodide;
      };
      python = await runtime.loadPyodide({
        indexURL: new URL(PYTHON_URL, self.location.origin).href,
        jsglobals: Object.create(null),
      });
      python.runPython(runner);
      const version = python.runPython("sys.version.split()[0]") as string;
      send({ type: "ready", version });
    } else if (python && Object.hasOwn(cases, request.task)) {
      const task = cases[request.task as keyof typeof cases];
      const grade = python.globals.get("judge_json");
      try {
        const result = JSON.parse(
          grade(request.source, JSON.stringify(task)),
        ) as JudgeResult;
        send({ type: "result", result });
      } finally {
        grade.destroy();
      }
    }
  } catch (error) {
    if (request.type === "load") console.error("Babel Python startup", error);
    send({ type: "error", stage: request.type });
  }
};
