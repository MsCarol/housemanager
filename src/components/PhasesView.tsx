"use client";

import { useState, type FormEvent } from "react";
import type { Phase, Project, Task } from "@/lib/types";
import { NEXT_STATUS } from "@/lib/types";
import { fmtMoney, isOverdue, phaseEstimate, phaseProgress, phaseSpent, phaseState, todayIso } from "@/lib/metrics";
import { newId } from "@/lib/storage";
import { ConfirmButton } from "./ConfirmButton";
import { Field, PhaseBadge, ProgressBar, btnGhost, btnPrimary, btnSecondary, card, input } from "./ui";

type Update = (fn: (p: Project) => Project) => void;

export function PhasesView({ project, update, openPhaseId, onOpenPhase }: { project: Project; update: Update; openPhaseId: string | null; onOpenPhase: (id: string | null) => void }) {
  const [newPhaseName, setNewPhaseName] = useState("");

  function addPhase(e: FormEvent) {
    e.preventDefault();
    const name = newPhaseName.trim();
    if (!name) return;
    const phase: Phase = { id: newId("p"), name, description: "", tasks: [] };
    update((p) => ({ ...p, phases: [...p.phases, phase] }));
    setNewPhaseName("");
    onOpenPhase(phase.id);
  }

  function movePhase(id: string, dir: -1 | 1) {
    update((p) => {
      const i = p.phases.findIndex((x) => x.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= p.phases.length) return p;
      const phases = [...p.phases];
      [phases[i], phases[j]] = [phases[j], phases[i]];
      return { ...p, phases };
    });
  }

  return (
    <div className="flex flex-col gap-3">
      {project.phases.map((phase, idx) => (
        <PhaseCard
          key={phase.id}
          phase={phase}
          project={project}
          update={update}
          open={openPhaseId === phase.id}
          onToggle={() => onOpenPhase(openPhaseId === phase.id ? null : phase.id)}
          canMoveUp={idx > 0}
          canMoveDown={idx < project.phases.length - 1}
          onMove={(dir) => movePhase(phase.id, dir)}
        />
      ))}

      <form onSubmit={addPhase} className={`${card} flex flex-col gap-2 sm:flex-row sm:items-end`}>
        <Field label="New phase" className="flex-1">
          <input className={input} value={newPhaseName} onChange={(e) => setNewPhaseName(e.target.value)} placeholder="e.g. Landscaping" />
        </Field>
        <button type="submit" className={btnPrimary} disabled={!newPhaseName.trim()}>
          Add phase
        </button>
      </form>
    </div>
  );
}

function PhaseCard({ phase, project, update, open, onToggle, canMoveUp, canMoveDown, onMove }: { phase: Phase; project: Project; update: Update; open: boolean; onToggle: () => void; canMoveUp: boolean; canMoveDown: boolean; onMove: (dir: -1 | 1) => void }) {
  const [editing, setEditing] = useState(false);
  const state = phaseState(phase);
  const estimate = phaseEstimate(phase);
  const spent = phaseSpent(phase.id, project.expenses);
  const done = phase.tasks.filter((t) => t.status === "done").length;

  function patchPhase(patch: Partial<Phase>) {
    update((p) => ({ ...p, phases: p.phases.map((x) => (x.id === phase.id ? { ...x, ...patch } : x)) }));
  }

  function patchTask(taskId: string, patch: Partial<Task>) {
    patchPhase({ tasks: phase.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)) });
  }

  function removeTask(taskId: string) {
    patchPhase({ tasks: phase.tasks.filter((t) => t.id !== taskId) });
  }

  function addTask(task: Task) {
    patchPhase({ tasks: [...phase.tasks, task] });
  }

  function removePhase() {
    update((p) => ({
      ...p,
      phases: p.phases.filter((x) => x.id !== phase.id),
      expenses: p.expenses.map((e) => (e.phaseId === phase.id ? { ...e, phaseId: null } : e)),
    }));
  }

  return (
    <section className={card}>
      <button type="button" onClick={onToggle} className="flex w-full flex-col gap-2 text-left" aria-expanded={open}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">{phase.name}</h3>
            {phase.description && <p className="text-sm text-zinc-500 dark:text-zinc-400">{phase.description}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <PhaseBadge state={state} />
            <span className="text-zinc-400" aria-hidden>
              {open ? "▾" : "▸"}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ProgressBar value={phaseProgress(phase)} tone={state === "complete" ? "emerald" : state === "in_progress" ? "amber" : "zinc"} className="flex-1" />
          <span className="shrink-0 text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {done}/{phase.tasks.length} tasks
          </span>
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Estimate {fmtMoney(estimate)} · Spent {fmtMoney(spent)}
          {estimate > 0 && (
            <span className={spent > estimate ? "text-red-700 dark:text-red-400" : ""}>
              {" "}
              · {spent > estimate ? "Over" : "Under"} by {fmtMoney(Math.abs(estimate - spent))}
            </span>
          )}
        </p>
      </button>

      {open && (
        <div className="mt-4 flex flex-col gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={btnSecondary} onClick={() => setEditing((v) => !v)}>
              {editing ? "Done editing" : "Edit phase"}
            </button>
            <button type="button" className={btnGhost} onClick={() => onMove(-1)} disabled={!canMoveUp}>
              Move up
            </button>
            <button type="button" className={btnGhost} onClick={() => onMove(1)} disabled={!canMoveDown}>
              Move down
            </button>
            <span className="flex-1" />
            <ConfirmButton onConfirm={removePhase} label="Delete phase" confirmLabel="Confirm delete phase" />
          </div>

          {editing && (
            <div className="grid gap-2 sm:grid-cols-2">
              <Field label="Phase name">
                <input className={input} value={phase.name} onChange={(e) => patchPhase({ name: e.target.value })} />
              </Field>
              <Field label="Description">
                <input className={input} value={phase.description} onChange={(e) => patchPhase({ description: e.target.value })} />
              </Field>
            </div>
          )}

          {phase.tasks.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">No tasks yet. Add the first one below.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-zinc-100 dark:divide-zinc-800">
              {phase.tasks.map((t) => (
                <TaskRow key={t.id} task={t} project={project} onPatch={(patch) => patchTask(t.id, patch)} onRemove={() => removeTask(t.id)} />
              ))}
            </ul>
          )}

          <AddTaskForm project={project} onAdd={addTask} />
        </div>
      )}
    </section>
  );
}

function TaskRow({ task, project, onPatch, onRemove }: { task: Task; project: Project; onPatch: (patch: Partial<Task>) => void; onRemove: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const overdue = isOverdue(task, todayIso());
  const statusBtn: Record<Task["status"], string> = {
    todo: "border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-900",
    in_progress: "border-amber-500 bg-amber-100 dark:bg-amber-900",
    done: "border-emerald-600 bg-emerald-600 text-white",
  };

  return (
    <li className="py-2">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onPatch({ status: NEXT_STATUS[task.status] })}
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] ${statusBtn[task.status]}`}
          title={`Status: ${task.status.replace("_", " ")}. Click to advance.`}
          aria-label={`Change status of ${task.title}`}
        >
          {task.status === "done" ? "✓" : task.status === "in_progress" ? "•" : ""}
        </button>
        <input
          className={`min-w-0 flex-1 bg-transparent text-sm font-medium text-zinc-900 focus:outline-none dark:text-zinc-100 ${task.status === "done" ? "line-through opacity-60" : ""}`}
          value={task.title}
          onChange={(e) => onPatch({ title: e.target.value })}
          aria-label="Task title"
        />
        <span className={`hidden shrink-0 text-xs tabular-nums sm:inline ${overdue ? "font-medium text-red-700 dark:text-red-400" : "text-zinc-500 dark:text-zinc-400"}`}>{task.dueDate || "No date"}</span>
        <span className="hidden shrink-0 text-xs tabular-nums text-zinc-500 md:inline dark:text-zinc-400">{fmtMoney(task.estimatedCost)}</span>
        <button type="button" className={btnGhost} onClick={() => setExpanded((v) => !v)} aria-expanded={expanded}>
          {expanded ? "Less" : "Details"}
        </button>
      </div>

      {expanded && (
        <div className="mt-2 grid gap-2 pl-8 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Due date">
            <input type="date" className={input} value={task.dueDate} onChange={(e) => onPatch({ dueDate: e.target.value })} />
          </Field>
          <Field label="Contractor">
            <select className={input} value={task.contractorId ?? ""} onChange={(e) => onPatch({ contractorId: e.target.value || null })}>
              <option value="">Unassigned</option>
              {project.contractors.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Estimated cost">
            <input type="number" min={0} step={100} className={input} value={task.estimatedCost} onChange={(e) => onPatch({ estimatedCost: Number(e.target.value) || 0 })} />
          </Field>
          <Field label="Notes" className="sm:col-span-2 lg:col-span-1">
            <input className={input} value={task.notes} onChange={(e) => onPatch({ notes: e.target.value })} placeholder="Anything to remember" />
          </Field>
          <div className="flex items-end sm:col-span-2 lg:col-span-4">
            <ConfirmButton onConfirm={onRemove} label="Delete task" confirmLabel="Confirm delete task" />
          </div>
        </div>
      )}
    </li>
  );
}

function AddTaskForm({ project, onAdd }: { project: Project; onAdd: (t: Task) => void }) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [contractorId, setContractorId] = useState("");
  const [cost, setCost] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({ id: newId("t"), title: title.trim(), status: "todo", dueDate, contractorId: contractorId || null, estimatedCost: Number(cost) || 0, notes: "" });
    setTitle("");
    setDueDate("");
    setContractorId("");
    setCost("");
  }

  return (
    <form onSubmit={submit} className="grid gap-2 rounded-md bg-zinc-50 p-3 sm:grid-cols-2 lg:grid-cols-5 dark:bg-zinc-800/50">
      <Field label="New task" className="sm:col-span-2 lg:col-span-2">
        <input className={input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task title" />
      </Field>
      <Field label="Due date">
        <input type="date" className={input} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </Field>
      <Field label="Contractor">
        <select className={input} value={contractorId} onChange={(e) => setContractorId(e.target.value)}>
          <option value="">Unassigned</option>
          {project.contractors.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <div className="flex items-end gap-2">
        <Field label="Est. cost" className="flex-1">
          <input type="number" min={0} step={100} className={input} value={cost} onChange={(e) => setCost(e.target.value)} placeholder="0" />
        </Field>
        <button type="submit" className={btnPrimary} disabled={!title.trim()}>
          Add
        </button>
      </div>
    </form>
  );
}
