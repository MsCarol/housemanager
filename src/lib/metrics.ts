import type { Expense, Phase, Project, Task } from "./types";

export const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function fmtMoney(n: number) {
  return currency.format(Math.round(n));
}

export function parseDate(iso: string): Date | null {
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function fmtDate(iso: string) {
  const d = parseDate(iso);
  if (!d) return "No date";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function todayIso() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function daysBetween(fromIso: string, toIso: string) {
  const a = parseDate(fromIso);
  const b = parseDate(toIso);
  if (!a || !b) return null;
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

export function isOverdue(task: Task, today = todayIso()) {
  return task.status !== "done" && !!task.dueDate && task.dueDate < today;
}

export function allTasks(project: Project): Array<Task & { phaseId: string; phaseName: string }> {
  return project.phases.flatMap((p) =>
    p.tasks.map((t) => ({ ...t, phaseId: p.id, phaseName: p.name })),
  );
}

export function phaseEstimate(phase: Phase) {
  return phase.tasks.reduce((s, t) => s + (t.estimatedCost || 0), 0);
}

export function phaseSpent(phaseId: string, expenses: Expense[]) {
  return expenses.filter((e) => e.phaseId === phaseId).reduce((s, e) => s + (e.amount || 0), 0);
}

export type PhaseState = "not_started" | "in_progress" | "complete";

export function phaseState(phase: Phase): PhaseState {
  if (phase.tasks.length === 0) return "not_started";
  if (phase.tasks.every((t) => t.status === "done")) return "complete";
  if (phase.tasks.some((t) => t.status !== "todo")) return "in_progress";
  return "not_started";
}

export function phaseProgress(phase: Phase) {
  if (phase.tasks.length === 0) return 0;
  const done = phase.tasks.filter((t) => t.status === "done").length;
  return Math.round((done / phase.tasks.length) * 100);
}

export function projectSummary(project: Project) {
  const tasks = allTasks(project);
  const today = todayIso();
  const done = tasks.filter((t) => t.status === "done").length;
  const inProgress = tasks.filter((t) => t.status === "in_progress").length;
  const overdue = tasks.filter((t) => isOverdue(t, today)).length;
  const spent = project.expenses.reduce((s, e) => s + (e.amount || 0), 0);
  const estimated = project.phases.reduce((s, p) => s + phaseEstimate(p), 0);
  const daysLeft = daysBetween(today, project.targetCompletion);
  const currentPhase =
    project.phases.find((p) => phaseState(p) === "in_progress") ??
    project.phases.find((p) => phaseState(p) === "not_started") ??
    null;
  return {
    total: tasks.length,
    done,
    inProgress,
    overdue,
    progressPct: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
    spent,
    estimated,
    remainingBudget: project.totalBudget - spent,
    daysLeft,
    currentPhase,
  };
}
