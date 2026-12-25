import tasks from "./academy_tasks.json" with { type: "json" };

export type AcademyTask = (typeof tasks)[number];
export const academyTasks = tasks;
export const defaultAcademyTask = tasks[0].id;
export const taskById = (id: string) => tasks.find((task) => task.id === id);
export type AcademyEvent = { task: string; time: number } & (
  | { kind: "Hint" | "Solution" }
  | { kind: "Attempt"; assisted: boolean; pass: boolean }
);
export type AcademyProgress = {
  task: string;
  resume: boolean;
  events: AcademyEvent[];
};
export const emptyAcademy: AcademyProgress = {
  task: defaultAcademyTask,
  resume: false,
  events: [],
};

export function attemptLevel(task: AcademyTask, event: AcademyEvent) {
  if (event.kind !== "Attempt" || !event.pass) return 0;
  if (event.assisted) return 1;
  if (task.phase === "Debug") return 5;
  if (task.phase === "Implement") return 6;
  if (task.phase === "Transfer") return 7;
  return 1;
}

export const levelLabels: Record<number, string> = {
  0: "No passing check yet",
  1: "Assisted practice",
  5: "Tested diagnosis",
  6: "Independent implementation",
  7: "Independent transfer",
};

export function parseAcademy(value: AcademyProgress): AcademyProgress {
  if (
    !value ||
    !taskById(value.task) ||
    typeof value.resume !== "boolean" ||
    !Array.isArray(value.events)
  )
    throw Error("Invalid academy history");
  const hints = new Set<string>();
  const events = value.events.map((event): AcademyEvent => {
    const task = event && taskById(event.task);
    if (
      !task ||
      !Number.isSafeInteger(event.time) ||
      event.time < 0 ||
      event.time > 8640000000000000
    )
      throw Error("Invalid academy record");
    const { kind, time } = event;
    if (kind === "Hint" || kind === "Solution") {
      hints.add(task.id);
      return { kind, task: task.id, time };
    }
    if (
      kind !== "Attempt" ||
      typeof event.pass !== "boolean" ||
      typeof event.assisted !== "boolean" ||
      (!event.assisted && (task.phase === "Complete" || hints.has(task.id)))
    )
      throw Error("Invalid academy attempt");
    return {
      kind,
      task: task.id,
      time,
      pass: event.pass,
      assisted: event.assisted,
    };
  });
  return { task: value.task, resume: value.resume, events };
}
