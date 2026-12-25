import { useEffect, useRef, useState } from "react";
import {
  hasOfflinePython,
  PYTHON_CACHE,
  saveOfflinePython,
  type JudgeResult,
  type WorkerCommand,
  type WorkerReply,
} from "./academyRuntime";

export function useAcademyPython() {
  const [state, setState] = useState<"idle" | "loading" | "ready" | "running">(
    "idle",
  );
  const [version, setVersion] = useState("");
  const [notice, setNotice] = useState("");
  const [offline, setOffline] = useState(false);
  const [saving, setSaving] = useState(false);
  const worker = useRef<Worker | null>(null);
  const deadline = useRef<number>(0);
  const download = useRef<AbortController | null>(null);
  const receive = useRef<((result: JudgeResult) => void) | null>(null);

  useEffect(() => {
    let mounted = true;
    hasOfflinePython()
      .then((saved) => mounted && setOffline(saved))
      .catch(() => {});
    return () => {
      mounted = false;
      window.clearTimeout(deadline.current);
      worker.current?.terminate();
      download.current?.abort();
      worker.current = null;
      download.current = null;
    };
  }, []);

  function stop(message: string) {
    window.clearTimeout(deadline.current);
    worker.current?.terminate();
    worker.current = null;
    receive.current = null;
    setState("idle");
    setNotice(message);
  }

  function send(command: WorkerCommand, timeout: number, message: string) {
    deadline.current = window.setTimeout(() => stop(message), timeout);
    worker.current?.postMessage(command);
  }

  function enable() {
    if (worker.current) return;
    setNotice("");
    try {
      const process = new Worker(
        new URL("./academyWorker.ts", import.meta.url),
        { type: "module" },
      );
      worker.current = process;
      setState("loading");
      process.onmessage = (event: MessageEvent<WorkerReply>) => {
        if (worker.current !== process) return;
        window.clearTimeout(deadline.current);
        const data = event.data;
        if (data.type === "ready") {
          setVersion(data.version);
          setState("ready");
        } else if (data.type === "result") {
          const callback = receive.current;
          receive.current = null;
          setState("ready");
          callback?.(data.result);
        } else {
          stop(
            data.stage === "load"
              ? "Python could not start. Check your connection or the saved offline copy."
              : "Python could not run the checks. Start it again and retry.",
          );
        }
      };
      process.onerror = () => {
        if (worker.current === process)
          stop(
            "Python could not start. Check your connection or try another browser.",
          );
      };
      send(
        { type: "load" },
        45_000,
        "Python did not start in time. Check your connection and try again.",
      );
    } catch {
      stop("This browser could not start the Python worker.");
    }
  }

  function run(
    task: string,
    source: string,
    callback: (result: JudgeResult) => void,
  ) {
    if (!worker.current || state !== "ready" || receive.current) return;
    receive.current = callback;
    setState("running");
    send(
      { type: "run", task, source },
      3_000,
      "Time limit reached. Start Python again and try a shorter loop.",
    );
  }

  async function save() {
    if (download.current) return;
    const controller = new AbortController();
    download.current = controller;
    setSaving(true);
    setNotice("");
    try {
      await saveOfflinePython(controller.signal);
      if (!controller.signal.aborted) {
        setOffline(true);
        setNotice("Python is saved for offline use on this browser.");
      }
    } catch {
      if (!controller.signal.aborted)
        setNotice(
          "The offline copy could not be saved. You can still use Python while it is open.",
        );
    } finally {
      if (download.current === controller) {
        download.current = null;
        setSaving(false);
      }
    }
  }

  function cancelSave() {
    download.current?.abort();
    download.current = null;
    setSaving(false);
    setNotice("Offline download cancelled.");
  }

  async function remove() {
    stop("");
    try {
      await caches.delete(PYTHON_CACHE);
      setOffline(false);
      setNotice("The offline Python copy was removed.");
    } catch {
      setNotice("The browser could not remove the offline copy.");
    }
  }

  return {
    state,
    version,
    notice,
    offline,
    saving,
    enable,
    run,
    stop,
    save,
    cancelSave,
    remove,
  };
}
