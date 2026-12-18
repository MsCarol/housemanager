"use client";

import type { Project } from "@/lib/types";
import { allTasks, fmtDate, fmtMoney, isOverdue, phaseProgress, phaseState, projectSummary, todayIso } from "@/lib/metrics";
import { Card, Empty, PhaseBadge, ProgressBar, Stat, StatusBadge } from "./ui";

export function OverviewView({ project, onOpenPhase }: { project: Project; onOpenPhase: (phaseId: string) => void }) {
  const s = projectSummary(project);
  const today = todayIso();
  const open = allTasks(project)
    .filter((t) => t.status !== "done")
    .sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999"));
  const overdue = open.filter((t) => isOverdue(t, today));
  const upcoming = open.filter((t) => !isOverdue(t, today)).slice(0, 6);
  const recentExpenses = [...project.expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const budgetPct = project.totalBudget ? (s.spent / project.totalBudget) * 100 : 0;
  const contractorName = (id: string | null) => project.contractors.find((c) => c.id === id)?.name ?? "Unassigned";

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Build progress" value={`${s.progressPct}%`} hint={`${s.done} of ${s.total} tasks done`} />
        <Stat
          label="Spent to date"
          value={fmtMoney(s.spent)}
          hint={`${Math.round(budgetPct)}% of ${fmtMoney(project.totalBudget)} budget`}
          tone={s.spent > project.totalBudget ? "bad" : budgetPct > 90 ? "warn" : "default"}
        />
        <Stat
          label="Days to target"
          value={s.daysLeft === null ? "—" : String(s.daysLeft)}
          hint={project.targetCompletion ? `Target ${fmtDate(project.targetCompletion)}` : "No target date set"}
          tone={s.daysLeft !== null && s.daysLeft < 0 ? "bad" : "default"}
        />
        <Stat label="Overdue tasks" value={String(s.overdue)} hint={`${s.inProgress} in progress`} tone={s.overdue > 0 ? "bad" : "good"} />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card title="Phases" className="lg:col-span-3">
          <ul className="flex flex-col divide-y divide-zinc-100 dark:divide-zinc-800">
            {project.phases.map((p) => {
              const pct = phaseProgress(p);
              const state = phaseState(p);
              const isCurrent = s.currentPhase?.id === p.id;
              return (
                <li key={p.id} className="py-2.5 first:pt-0 last:pb-0">
                  <button type="button" onClick={() => onOpenPhase(p.id)} className="group flex w-full flex-col gap-1.5 text-left">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-sm font-medium text-zinc-900 group-hover:underline dark:text-zinc-100">
                        {p.name}
                        {isCurrent && <span className="rounded bg-emerald-700 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">Current</span>}
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                          {p.tasks.filter((t) => t.status === "done").length}/{p.tasks.length}
                        </span>
                        <PhaseBadge state={state} />
                      </span>
                    </div>
                    <ProgressBar value={pct} tone={state === "complete" ? "emerald" : state === "in_progress" ? "amber" : "zinc"} />
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card title={overdue.length ? `Overdue (${overdue.length})` : "Overdue"}>
            {overdue.length === 0 ? (
              <Empty>Nothing overdue.</Empty>
            ) : (
              <ul className="flex flex-col gap-2">
                {overdue.map((t) => (
                  <li key={t.id} className="flex items-start justify-between gap-2 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">{t.title}</p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {t.phaseName} · {contractorName(t.contractorId)}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-red-700 dark:text-red-400">{fmtDate(t.dueDate)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Up next">
            {upcoming.length === 0 ? (
              <Empty>No open tasks.</Empty>
            ) : (
              <ul className="flex flex-col gap-2">
                {upcoming.map((t) => (
                  <li key={t.id} className="flex items-start justify-between gap-2 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">{t.title}</p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {t.phaseName} · {fmtDate(t.dueDate)}
                      </p>
                    </div>
                    <StatusBadge status={t.status} />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <Card title="Recent expenses">
        {recentExpenses.length === 0 ? (
          <Empty>No expenses recorded yet.</Empty>
        ) : (
          <table className="w-full text-sm">
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {recentExpenses.map((e) => (
                <tr key={e.id}>
                  <td className="py-2 pr-3 text-zinc-500 dark:text-zinc-400">{fmtDate(e.date)}</td>
                  <td className="py-2 pr-3 font-medium text-zinc-900 dark:text-zinc-100">{e.description}</td>
                  <td className="hidden py-2 pr-3 text-zinc-500 sm:table-cell dark:text-zinc-400">{e.vendor}</td>
                  <td className="py-2 text-right tabular-nums text-zinc-900 dark:text-zinc-100">{fmtMoney(e.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
