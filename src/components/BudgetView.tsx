"use client";

import { useState, type FormEvent } from "react";
import type { Expense, Project } from "@/lib/types";
import { fmtDate, fmtMoney, phaseEstimate, phaseSpent, projectSummary, todayIso } from "@/lib/metrics";
import { newId } from "@/lib/storage";
import { ConfirmButton } from "./ConfirmButton";
import { Card, Empty, Field, ProgressBar, Stat, btnPrimary, input } from "./ui";

type Update = (fn: (p: Project) => Project) => void;

export function BudgetView({ project, update }: { project: Project; update: Update }) {
  const s = projectSummary(project);
  const spentPct = project.totalBudget ? (s.spent / project.totalBudget) * 100 : 0;
  const estPct = project.totalBudget ? (s.estimated / project.totalBudget) * 100 : 0;
  const unassignedSpent = project.expenses.filter((e) => !e.phaseId).reduce((a, e) => a + e.amount, 0);
  const phaseName = (id: string | null) => project.phases.find((p) => p.id === id)?.name ?? "Unassigned";
  const expenses = [...project.expenses].sort((a, b) => b.date.localeCompare(a.date));

  function addExpense(ex: Expense) {
    update((p) => ({ ...p, expenses: [...p.expenses, ex] }));
  }
  function removeExpense(id: string) {
    update((p) => ({ ...p, expenses: p.expenses.filter((e) => e.id !== id) }));
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <Field label="Total budget">
            <input type="number" min={0} step={1000} className={input} value={project.totalBudget} onChange={(e) => update((p) => ({ ...p, totalBudget: Number(e.target.value) || 0 }))} />
          </Field>
        </div>
        <Stat label="Spent" value={fmtMoney(s.spent)} hint={`${Math.round(spentPct)}% of budget`} tone={s.spent > project.totalBudget ? "bad" : spentPct > 90 ? "warn" : "default"} />
        <Stat label="Estimated total" value={fmtMoney(s.estimated)} hint={`${Math.round(estPct)}% of budget`} tone={s.estimated > project.totalBudget ? "warn" : "default"} />
        <Stat label="Remaining" value={fmtMoney(s.remainingBudget)} hint="Budget minus spent" tone={s.remainingBudget < 0 ? "bad" : "good"} />
      </div>

      <Card title="Budget usage">
        <div className="flex flex-col gap-3 text-sm">
          <div>
            <div className="mb-1 flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span>Spent</span>
              <span className="tabular-nums">{Math.round(spentPct)}%</span>
            </div>
            <ProgressBar value={spentPct} tone={spentPct > 100 ? "red" : spentPct > 90 ? "amber" : "emerald"} />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span>Estimated at completion</span>
              <span className="tabular-nums">{Math.round(estPct)}%</span>
            </div>
            <ProgressBar value={estPct} tone={estPct > 100 ? "red" : estPct > 90 ? "amber" : "zinc"} />
          </div>
        </div>
      </Card>

      <Card title="By phase">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                <th className="py-2 pr-3 font-medium">Phase</th>
                <th className="py-2 pr-3 text-right font-medium">Estimate</th>
                <th className="py-2 pr-3 text-right font-medium">Spent</th>
                <th className="py-2 text-right font-medium">Variance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {project.phases.map((p) => {
                const est = phaseEstimate(p);
                const spent = phaseSpent(p.id, project.expenses);
                const variance = est - spent;
                return (
                  <tr key={p.id}>
                    <td className="py-2 pr-3 font-medium text-zinc-900 dark:text-zinc-100">{p.name}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{fmtMoney(est)}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{fmtMoney(spent)}</td>
                    <td className={`py-2 text-right tabular-nums ${variance < 0 ? "text-red-700 dark:text-red-400" : "text-emerald-700 dark:text-emerald-400"}`}>
                      {variance < 0 ? "-" : "+"}
                      {fmtMoney(Math.abs(variance))}
                    </td>
                  </tr>
                );
              })}
              {unassignedSpent > 0 && (
                <tr>
                  <td className="py-2 pr-3 text-zinc-500 dark:text-zinc-400">Unassigned</td>
                  <td className="py-2 pr-3 text-right tabular-nums">—</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{fmtMoney(unassignedSpent)}</td>
                  <td className="py-2 text-right tabular-nums">—</td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="border-t border-zinc-200 font-semibold dark:border-zinc-700">
                <td className="py-2 pr-3">Total</td>
                <td className="py-2 pr-3 text-right tabular-nums">{fmtMoney(s.estimated)}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{fmtMoney(s.spent)}</td>
                <td className={`py-2 text-right tabular-nums ${s.estimated - s.spent < 0 ? "text-red-700 dark:text-red-400" : "text-emerald-700 dark:text-emerald-400"}`}>
                  {s.estimated - s.spent < 0 ? "-" : "+"}
                  {fmtMoney(Math.abs(s.estimated - s.spent))}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>

      <Card title="Expenses">
        <AddExpenseForm project={project} onAdd={addExpense} />
        {expenses.length === 0 ? (
          <Empty>No expenses recorded yet.</Empty>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  <th className="py-2 pr-3 font-medium">Date</th>
                  <th className="py-2 pr-3 font-medium">Description</th>
                  <th className="py-2 pr-3 font-medium">Vendor</th>
                  <th className="py-2 pr-3 font-medium">Phase</th>
                  <th className="py-2 pr-3 text-right font-medium">Amount</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {expenses.map((e) => (
                  <tr key={e.id}>
                    <td className="py-2 pr-3 whitespace-nowrap text-zinc-500 dark:text-zinc-400">{fmtDate(e.date)}</td>
                    <td className="py-2 pr-3 font-medium text-zinc-900 dark:text-zinc-100">{e.description}</td>
                    <td className="py-2 pr-3 text-zinc-600 dark:text-zinc-300">{e.vendor}</td>
                    <td className="py-2 pr-3 text-zinc-600 dark:text-zinc-300">{phaseName(e.phaseId)}</td>
                    <td className="py-2 pr-3 text-right tabular-nums text-zinc-900 dark:text-zinc-100">{fmtMoney(e.amount)}</td>
                    <td className="py-2 text-right">
                      <ConfirmButton onConfirm={() => removeExpense(e.id)} label="Delete" confirmLabel="Confirm" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function AddExpenseForm({ project, onAdd }: { project: Project; onAdd: (e: Expense) => void }) {
  const [date, setDate] = useState(todayIso());
  const [description, setDescription] = useState("");
  const [vendor, setVendor] = useState("");
  const [phaseId, setPhaseId] = useState("");
  const [amount, setAmount] = useState("");

  const valid = description.trim() && Number(amount) > 0;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid) return;
    onAdd({ id: newId("e"), date, description: description.trim(), vendor: vendor.trim(), phaseId: phaseId || null, amount: Number(amount) });
    setDescription("");
    setVendor("");
    setAmount("");
  }

  return (
    <form onSubmit={submit} className="grid gap-2 rounded-md bg-zinc-50 p-3 sm:grid-cols-2 lg:grid-cols-6 dark:bg-zinc-800/50">
      <Field label="Date">
        <input type="date" className={input} value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>
      <Field label="Description" className="lg:col-span-2">
        <input className={input} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What was paid for" />
      </Field>
      <Field label="Vendor">
        <input className={input} value={vendor} onChange={(e) => setVendor(e.target.value)} list="vendors" placeholder="Who was paid" />
        <datalist id="vendors">
          {project.contractors.map((c) => (
            <option key={c.id} value={c.name} />
          ))}
        </datalist>
      </Field>
      <Field label="Phase">
        <select className={input} value={phaseId} onChange={(e) => setPhaseId(e.target.value)}>
          <option value="">Unassigned</option>
          {project.phases.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </Field>
      <div className="flex items-end gap-2">
        <Field label="Amount" className="flex-1">
          <input type="number" min={0} step={0.01} className={input} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" />
        </Field>
        <button type="submit" className={btnPrimary} disabled={!valid}>
          Add
        </button>
      </div>
    </form>
  );
}
