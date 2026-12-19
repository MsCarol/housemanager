import type { Metadata } from "next";
import Link from "next/link";
import { FIRST, GROUND, HOUSE, SITE, SQFT_TO_M2, FT_TO_M, floorArea, fmtFt, roomArea } from "@/lib/plan";
import { FloorPlan } from "@/components/plan/FloorPlan";
import { SitePlan } from "@/components/plan/SitePlan";
import { FrontElevation } from "@/components/plan/Elevation";
import { IsoView } from "@/components/plan/IsoView";

export const metadata: Metadata = {
  title: "Concept plan · House Build Manager",
  description: "Concept plan for a two-storey, two-bedroom house on a 50 by 100 ft zone.",
};

const m = (ft: number) => (ft * FT_TO_M).toFixed(1);
const m2 = (sqft: number) => Math.round(sqft * SQFT_TO_M2);

function Sheet({ id, title, caption, children }: { id: string; title: string; caption?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-700 sm:p-6">
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-zinc-900">{title}</h2>
        {caption && <p className="text-sm text-zinc-500">{caption}</p>}
      </header>
      {children}
    </section>
  );
}

export default function PlanPage() {
  const groundArea = floorArea(GROUND);
  const firstArea = floorArea(FIRST);
  const total = groundArea + firstArea;
  const zoneArea = SITE.width * SITE.depth;
  const footprint = HOUSE.width * HOUSE.depth;
  const coverage = Math.round((footprint / zoneArea) * 100);

  const stats = [
    { label: "Footprint", value: `${fmtFt(HOUSE.width)} × ${fmtFt(HOUSE.depth)}`, hint: `${m(HOUSE.width)} × ${m(HOUSE.depth)} m` },
    { label: "Floor area", value: `${total.toLocaleString()} sq ft`, hint: `${m2(total)} m² over two floors` },
    { label: "House zone", value: `${fmtFt(SITE.width)} × ${fmtFt(SITE.depth)}`, hint: `${zoneArea.toLocaleString()} sq ft · ${coverage}% covered` },
    { label: "Rooms", value: "2 bed · 2.5 bath", hint: "plus study, lounge, pantry" },
  ];

  const sections = [
    ["model", "Model view"],
    ["site", "Site plan"],
    ["ground", "Ground floor"],
    ["first", "First floor"],
    ["elevation", "Front elevation"],
    ["schedule", "Room schedule"],
    ["notes", "Notes"],
  ];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 py-6 sm:py-8">
      <header className="flex flex-col gap-3">
        <Link href="/" className="print:hidden text-sm text-emerald-700 hover:underline dark:text-emerald-400">
          ← Back to build manager
        </Link>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Concept plan</p>
          <h1 className="mt-1 text-2xl font-bold text-zinc-900 sm:text-3xl dark:text-zinc-50">Two-storey, two-bedroom house</h1>
          <p className="mt-1 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
            A compact first house set on a {fmtFt(SITE.width)} × {fmtFt(SITE.depth)} portion of the land, positioned so the rest of the parcel stays clear for a larger main house later.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-lg border border-zinc-200 bg-white p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">{s.label}</p>
              <p className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-50">{s.value}</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{s.hint}</p>
            </div>
          ))}
        </div>
        <nav className="flex flex-wrap gap-x-4 gap-y-1 text-sm print:hidden" aria-label="Plan sections">
          {sections.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="text-zinc-600 hover:text-emerald-700 hover:underline dark:text-zinc-400 dark:hover:text-emerald-400">
              {label}
            </a>
          ))}
        </nav>
      </header>

      <Sheet id="model" title="Model view" caption="How the house sits on the 50 × 100 ft zone, seen from the road">
        <IsoView />
      </Sheet>

      <Sheet id="site" title="Site plan" caption={`Scale drawing of the ${fmtFt(SITE.width)} × ${fmtFt(SITE.depth)} zone`}>
        <SitePlan />
        <ul className="mt-3 grid gap-1 text-sm text-zinc-700 sm:grid-cols-2">
          <li>Front setback {fmtFt(SITE.houseY)}, rear yard {fmtFt(SITE.depth - SITE.houseY - HOUSE.depth)}.</li>
          <li>Side passage {fmtFt(SITE.houseX)} on the left, {fmtFt(SITE.width - SITE.houseX - HOUSE.width)} driveway on the right.</li>
          <li>Parking for two cars inside the gate, with a separate pedestrian gate and path to the porch.</li>
          <li>Water tank, drying line, kitchen garden and septic are all kept inside the zone.</li>
        </ul>
      </Sheet>

      <Sheet id="ground" title="Ground floor" caption={`${groundArea} sq ft · ${m2(groundArea)} m²`}>
        <FloorPlan floor={GROUND} />
        <p className="mt-3 text-sm text-zinc-700">
          Open-plan living and dining along the left, with the kitchen at the back opening onto the yard. A study, utility room, guest WC and pantry complete the floor. The front door opens into a foyer with the stairs beside it.
        </p>
      </Sheet>

      <Sheet id="first" title="First floor" caption={`${firstArea} sq ft · ${m2(firstArea)} m²`}>
        <FloorPlan floor={FIRST} />
        <p className="mt-3 text-sm text-zinc-700">
          The master bedroom sits at the front with an en-suite and walk-in closet. Bedroom 2 is at the back next to the shared bathroom. A family lounge opens onto the front balcony above the porch, and a covered rear balcony doubles as a drying area.
        </p>
      </Sheet>

      <Sheet id="elevation" title="Front elevation" caption="Facing the road">
        <FrontElevation />
        <ul className="mt-3 grid gap-1 text-sm text-zinc-700 sm:grid-cols-2">
          <li>Floor-to-floor height {fmtFt(HOUSE.floorHeight)} on both floors.</li>
          <li>Hipped roof at {HOUSE.roofPitchDeg}° with {fmtFt(HOUSE.eaveOverhang)} eaves.</li>
          <li>Rendered and painted masonry walls on a stone plinth.</li>
          <li>Porch with two columns carrying the balcony above.</li>
        </ul>
      </Sheet>

      <Sheet id="schedule" title="Room schedule">
        <div className="grid gap-6 md:grid-cols-2">
          {[GROUND, FIRST].map((f) => (
            <table key={f.name} className="w-full text-sm">
              <caption className="mb-2 text-left font-semibold text-zinc-900">{f.name}</caption>
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-zinc-500">
                  <th className="py-1 pr-2 font-medium">Room</th>
                  <th className="py-1 pr-2 text-right font-medium">Size</th>
                  <th className="py-1 text-right font-medium">Area</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-zinc-800">
                {f.rooms.map((r) => (
                  <tr key={r.name}>
                    <td className="py-1 pr-2">{r.name}</td>
                    <td className="py-1 pr-2 text-right tabular-nums whitespace-nowrap">
                      {fmtFt(r.w)} × {fmtFt(r.h)}
                    </td>
                    <td className="py-1 text-right tabular-nums">{roomArea(r)} sq ft</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-zinc-200 font-semibold text-zinc-900">
                  <td className="py-1 pr-2">Enclosed total</td>
                  <td />
                  <td className="py-1 text-right tabular-nums">{floorArea(f)} sq ft</td>
                </tr>
              </tfoot>
            </table>
          ))}
        </div>
      </Sheet>

      <Sheet id="notes" title="Notes and assumptions">
        <ul className="list-disc space-y-1 pl-5 text-sm text-zinc-700">
          <li>This is a concept layout to agree the size and arrangement. Construction drawings must be prepared and stamped by a registered architect and structural engineer and approved by the county before building starts.</li>
          <li>The house sits on a 50 × 100 ft zone at one side of the parcel, with the access road along the 50 ft side. The remaining land is shown indicatively; confirm its dimensions from the title deed or survey.</li>
          <li>The house faces the road. The north arrow is assumed; rotate the layout on site so bedrooms get morning sun and the lounge avoids the hot afternoon side.</li>
          <li>Structure: reinforced concrete frame and slabs with masonry infill walls, on strip or pad foundations depending on soil tests.</li>
          <li>Services: rainwater to the tank behind the kitchen, septic or bio-digester at the rear corner, electrical meter at the gate pillar.</li>
          <li>Total enclosed area {total.toLocaleString()} sq ft ({m2(total)} m²). Porch, balconies and the covered drying area are extra.</li>
        </ul>
      </Sheet>
    </div>
  );
}
