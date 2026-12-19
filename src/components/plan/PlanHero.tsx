import Link from "next/link";
import { FIRST, GROUND, HOUSE, SITE, SQFT_TO_M2, floorArea, fmtFt } from "@/lib/plan";
import { IsoView } from "./IsoView";

export function PlanHero() {
  const total = floorArea(GROUND) + floorArea(FIRST);
  const facts = [
    ["Footprint", `${fmtFt(HOUSE.width)} × ${fmtFt(HOUSE.depth)}`],
    ["Floors", "2 storeys · 2 bedrooms"],
    ["Floor area", `${total.toLocaleString()} sq ft · ${Math.round(total * SQFT_TO_M2)} m²`],
    ["House zone", `${fmtFt(SITE.width)} × ${fmtFt(SITE.depth)} · road on the ${fmtFt(SITE.width)} side`],
  ];
  return (
    <section className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950" aria-labelledby="plan-hero-title">
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 sm:py-8 lg:grid-cols-5 lg:items-center">
        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm lg:col-span-3 dark:border-zinc-700">
          <IsoView />
        </div>
        <div className="flex flex-col gap-4 lg:col-span-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Concept plan</p>
            <h2 id="plan-hero-title" className="mt-1 text-2xl font-bold text-zinc-900 sm:text-3xl dark:text-zinc-50">
              Two-storey, two-bedroom house
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              A compact first house on a {fmtFt(SITE.width)} × {fmtFt(SITE.depth)} portion of the land, placed so the rest of the parcel stays free for a larger main house later.
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-3">
            {facts.map(([k, v]) => (
              <div key={k} className="rounded-md border border-zinc-200 p-3 dark:border-zinc-800">
                <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">{k}</dt>
                <dd className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-2">
            <Link href="/plan" className="inline-flex items-center rounded-md border border-emerald-700 bg-emerald-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-800">
              View full drawings
            </Link>
            <a href="#manager" className="inline-flex items-center rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800">
              Go to build tracker
            </a>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Site plan, both floor plans, front elevation and room schedule are on the drawings page.</p>
        </div>
      </div>
    </section>
  );
}
