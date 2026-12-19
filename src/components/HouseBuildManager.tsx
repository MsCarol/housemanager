"use client";

import { useRef, useState, type ChangeEvent } from "react";
import Link from "next/link";
import type { Project } from "@/lib/types";
import { useProject } from "@/lib/storage";
import { fmtDate, projectSummary } from "@/lib/metrics";
import { OverviewView } from "./OverviewView";
import { PhasesView } from "./PhasesView";
import { BudgetView } from "./BudgetView";
import { ContractorsView } from "./ContractorsView";
import { ConfirmButton } from "./ConfirmButton";
import { Field, ProgressBar, btnPrimary, btnSecondary, input } from "./ui";

type Tab = "overview" | "phases" | "budget" | "contractors";

const TABS: Array<{ id: Tab; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "phases", label: "Phases & tasks" },
  { id: "budget", label: "Budget" },
  { id: "contractors", label: "Contractors" },
];

export function HouseBuildManager() {
  const { project, update, reset, replace } = useProject();
  const [tab, setTab] = useState<Tab>("overview");
  const [openPhaseId, setOpenPhaseId] = useState<string | null>(null);
  const [editingProject, setEditingProject] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!project) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10 text-sm text-zinc-500 dark:text-zinc-400" aria-busy>
        Loading your project…
      </div>
    );
  }

  const s = projectSummary(project);

  function openPhase(id: string) {
    setOpenPhaseId(id);
    setTab("phases");
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(project?.name || "house-build").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importJson(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as Project;
      if (!parsed || !Array.isArray(parsed.phases) || !Array.isArray(parsed.expenses) || !Array.isArray(parsed.contractors)) {
        throw new Error("not a project file");
      }
      replace(parsed);
      setImportError(null);
    } catch {
      setImportError("That file is not a valid project export.");
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-6 sm:py-8">
      <header className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">House build manager</p>
            <h1 className="mt-1 truncate text-2xl font-bold text-zinc-900 sm:text-3xl dark:text-zinc-50">{project.name || "Untitled project"}</h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {project.address || "No address"} · Started {fmtDate(project.startDate)} · Target {fmtDate(project.targetCompletion)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/plan" className={btnPrimary}>
              House plan
            </Link>
            <button type="button" className={btnSecondary} onClick={() => setEditingProject((v) => !v)}>
              {editingProject ? "Done" : "Edit project"}
            </button>
            <button type="button" className={btnSecondary} onClick={exportJson}>
              Export
            </button>
            <button type="button" className={btnSecondary} onClick={() => fileRef.current?.click()}>
              Import
            </button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={importJson} />
            <ConfirmButton onConfirm={reset} label="Reset to sample" confirmLabel="Confirm reset" />
          </div>
        </div>

        {importError && <p className="text-sm text-red-700 dark:text-red-400">{importError}</p>}

        {editingProject && (
          <div className="grid gap-2 rounded-lg border border-zinc-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-900">
            <Field label="Project name">
              <input className={input} value={project.name} onChange={(e) => update((p) => ({ ...p, name: e.target.value }))} />
            </Field>
            <Field label="Address">
              <input className={input} value={project.address} onChange={(e) => update((p) => ({ ...p, address: e.target.value }))} />
            </Field>
            <Field label="Start date">
              <input type="date" className={input} value={project.startDate} onChange={(e) => update((p) => ({ ...p, startDate: e.target.value }))} />
            </Field>
            <Field label="Target completion">
              <input type="date" className={input} value={project.targetCompletion} onChange={(e) => update((p) => ({ ...p, targetCompletion: e.target.value }))} />
            </Field>
          </div>
        )}

        <div className="flex items-center gap-3">
          <ProgressBar value={s.progressPct} className="flex-1" />
          <span className="shrink-0 text-sm font-medium tabular-nums text-zinc-700 dark:text-zinc-300">{s.progressPct}% complete</span>
        </div>

        <nav className="flex gap-1 overflow-x-auto border-b border-zinc-200 dark:border-zinc-800" aria-label="Sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                tab === t.id ? "border-emerald-700 text-emerald-800 dark:border-emerald-400 dark:text-emerald-300" : "border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
              aria-current={tab === t.id ? "page" : undefined}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1">
        {tab === "overview" && <OverviewView project={project} onOpenPhase={openPhase} />}
        {tab === "phases" && <PhasesView project={project} update={update} openPhaseId={openPhaseId} onOpenPhase={setOpenPhaseId} />}
        {tab === "budget" && <BudgetView project={project} update={update} />}
        {tab === "contractors" && <ContractorsView project={project} update={update} />}
      </main>

      <footer className="pt-4 text-xs text-zinc-400 dark:text-zinc-500">Data is saved in this browser. Use Export to back it up or move it to another device.</footer>
    </div>
  );
}
