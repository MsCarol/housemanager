"use client";

import { useState, type FormEvent } from "react";
import type { Contractor, Project } from "@/lib/types";
import { allTasks } from "@/lib/metrics";
import { newId } from "@/lib/storage";
import { ConfirmButton } from "./ConfirmButton";
import { Empty, Field, btnPrimary, card, input } from "./ui";

type Update = (fn: (p: Project) => Project) => void;

export function ContractorsView({ project, update }: { project: Project; update: Update }) {
  const tasks = allTasks(project);

  function patch(id: string, patchObj: Partial<Contractor>) {
    update((p) => ({ ...p, contractors: p.contractors.map((c) => (c.id === id ? { ...c, ...patchObj } : c)) }));
  }
  function remove(id: string) {
    update((p) => ({
      ...p,
      contractors: p.contractors.filter((c) => c.id !== id),
      phases: p.phases.map((ph) => ({ ...ph, tasks: ph.tasks.map((t) => (t.contractorId === id ? { ...t, contractorId: null } : t)) })),
    }));
  }
  function add(c: Contractor) {
    update((p) => ({ ...p, contractors: [...p.contractors, c] }));
  }

  return (
    <div className="flex flex-col gap-4">
      <AddContractorForm onAdd={add} />
      {project.contractors.length === 0 ? (
        <Empty>No contractors yet.</Empty>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {project.contractors.map((c) => {
            const assigned = tasks.filter((t) => t.contractorId === c.id);
            const open = assigned.filter((t) => t.status !== "done").length;
            return (
              <li key={c.id} className={`${card} flex flex-col gap-2`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <input className="w-full bg-transparent text-base font-semibold text-zinc-900 focus:outline-none dark:text-zinc-50" value={c.name} onChange={(e) => patch(c.id, { name: e.target.value })} aria-label="Contractor name" />
                    <input className="w-full bg-transparent text-sm text-zinc-500 focus:outline-none dark:text-zinc-400" value={c.trade} onChange={(e) => patch(c.id, { trade: e.target.value })} placeholder="Trade" aria-label="Trade" />
                  </div>
                  <ConfirmButton onConfirm={() => remove(c.id)} label="Remove" confirmLabel="Confirm" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Phone">
                    <input className={input} value={c.phone} onChange={(e) => patch(c.id, { phone: e.target.value })} />
                  </Field>
                  <Field label="Email">
                    <input className={input} type="email" value={c.email} onChange={(e) => patch(c.id, { email: e.target.value })} />
                  </Field>
                </div>
                <Field label="Notes">
                  <textarea className={`${input} min-h-[56px] resize-y`} value={c.notes} onChange={(e) => patch(c.id, { notes: e.target.value })} />
                </Field>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {assigned.length} task{assigned.length === 1 ? "" : "s"} assigned · {open} open
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function AddContractorForm({ onAdd }: { onAdd: (c: Contractor) => void }) {
  const [name, setName] = useState("");
  const [trade, setTrade] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({ id: newId("c"), name: name.trim(), trade: trade.trim(), phone: phone.trim(), email: email.trim(), notes: "" });
    setName("");
    setTrade("");
    setPhone("");
    setEmail("");
  }

  return (
    <form onSubmit={submit} className={`${card} grid gap-2 sm:grid-cols-2 lg:grid-cols-5`}>
      <Field label="Name">
        <input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Company or person" />
      </Field>
      <Field label="Trade">
        <input className={input} value={trade} onChange={(e) => setTrade(e.target.value)} placeholder="e.g. Electrical" />
      </Field>
      <Field label="Phone">
        <input className={input} value={phone} onChange={(e) => setPhone(e.target.value)} />
      </Field>
      <Field label="Email">
        <input className={input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <div className="flex items-end">
        <button type="submit" className={`${btnPrimary} w-full`} disabled={!name.trim()}>
          Add contractor
        </button>
      </div>
    </form>
  );
}
