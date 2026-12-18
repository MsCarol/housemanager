import type { ReactNode } from "react";
import type { TaskStatus } from "@/lib/types";
import { STATUS_LABEL } from "@/lib/types";
import type { PhaseState } from "@/lib/metrics";

export const btn =
  "inline-flex items-center justify-center rounded-md border px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
export const btnPrimary = `${btn} border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800`;
export const btnSecondary = `${btn} border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800`;
export const btnDanger = `${btn} border-red-300 bg-white text-red-700 hover:bg-red-50 dark:border-red-900 dark:bg-zinc-900 dark:text-red-400 dark:hover:bg-red-950`;
export const btnGhost =
  "inline-flex items-center rounded-md px-2 py-1 text-sm text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100";

export const input =
  "w-full rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

export const card =
  "rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900";

export function Card({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`${card} ${className}`}>
      {(title || action) && (
        <header className="mb-3 flex items-center justify-between gap-2">
          {title && <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">{title}</h2>}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function ProgressBar({ value, tone = "emerald", className = "" }: { value: number; tone?: "emerald" | "amber" | "red" | "zinc"; className?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  const colors = {
    emerald: "bg-emerald-600",
    amber: "bg-amber-500",
    red: "bg-red-600",
    zinc: "bg-zinc-400",
  };
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800 ${className}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full ${colors[tone]} transition-all`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: "default" | "warn" | "bad" | "good" }) {
  const valueColor =
    tone === "bad" ? "text-red-700 dark:text-red-400" : tone === "warn" ? "text-amber-700 dark:text-amber-400" : tone === "good" ? "text-emerald-700 dark:text-emerald-400" : "text-zinc-900 dark:text-zinc-50";
  return (
    <div className={card}>
      <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className={`mt-1 text-2xl font-semibold tabular-nums ${valueColor}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{hint}</p>}
    </div>
  );
}

const statusStyles: Record<TaskStatus, string> = {
  todo: "bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700",
  in_progress: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-900",
  done: "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-900",
};

export function StatusBadge({ status, onClick, title }: { status: TaskStatus; onClick?: () => void; title?: string }) {
  const cls = `inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-xs font-medium ${statusStyles[status]}`;
  if (onClick) {
    return (
      <button type="button" className={`${cls} hover:opacity-80`} onClick={onClick} title={title ?? "Click to change status"}>
        {STATUS_LABEL[status]}
      </button>
    );
  }
  return <span className={cls}>{STATUS_LABEL[status]}</span>;
}

const phaseStyles: Record<PhaseState, string> = {
  not_started: statusStyles.todo,
  in_progress: statusStyles.in_progress,
  complete: statusStyles.done,
};
const phaseLabels: Record<PhaseState, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  complete: "Complete",
};

export function PhaseBadge({ state }: { state: PhaseState }) {
  return <span className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-xs font-medium ${phaseStyles[state]}`}>{phaseLabels[state]}</span>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-md border border-dashed border-zinc-300 p-4 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">{children}</p>;
}

export function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400 ${className}`}>
      {label}
      {children}
    </label>
  );
}
