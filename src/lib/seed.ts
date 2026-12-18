import type { Project, Task, TaskStatus } from "./types";

let counter = 0;
const id = (prefix: string) => `${prefix}-${++counter}`;

function task(
  title: string,
  status: TaskStatus,
  dueDate: string,
  estimatedCost: number,
  contractorId: string | null = null,
  notes = "",
): Task {
  return { id: id("t"), title, status, dueDate, contractorId, estimatedCost, notes };
}

export function createSeedProject(): Project {
  counter = 0;
  const c = {
    excavator: "c-1",
    concrete: "c-2",
    framer: "c-3",
    roofer: "c-4",
    electrician: "c-5",
    plumber: "c-6",
    hvac: "c-7",
    drywall: "c-8",
    painter: "c-9",
    cabinets: "c-10",
    inspector: "c-11",
  };

  return {
    name: "Maple Street House",
    address: "42 Maple Street",
    startDate: "2026-09-01",
    targetCompletion: "2027-06-30",
    totalBudget: 385000,
    contractors: [
      { id: c.excavator, name: "Ridgeline Excavating", trade: "Excavation", phone: "555-0101", email: "", notes: "" },
      { id: c.concrete, name: "Solid Base Concrete", trade: "Foundation", phone: "555-0102", email: "", notes: "" },
      { id: c.framer, name: "Hart Framing Co.", trade: "Framing", phone: "555-0103", email: "", notes: "Crew of four." },
      { id: c.roofer, name: "Peak Roofing", trade: "Roofing", phone: "555-0104", email: "", notes: "" },
      { id: c.electrician, name: "Bright Wire Electric", trade: "Electrical", phone: "555-0105", email: "", notes: "" },
      { id: c.plumber, name: "Clearflow Plumbing", trade: "Plumbing", phone: "555-0106", email: "", notes: "" },
      { id: c.hvac, name: "Northwind HVAC", trade: "HVAC", phone: "555-0107", email: "", notes: "" },
      { id: c.drywall, name: "Smoothwall Drywall", trade: "Drywall", phone: "555-0108", email: "", notes: "" },
      { id: c.painter, name: "Fresh Coat Painting", trade: "Painting", phone: "555-0109", email: "", notes: "" },
      { id: c.cabinets, name: "Oakline Cabinetry", trade: "Cabinets & trim", phone: "555-0110", email: "", notes: "" },
      { id: c.inspector, name: "County Building Dept.", trade: "Inspections", phone: "555-0111", email: "", notes: "" },
    ],
    phases: [
      {
        id: "p-1",
        name: "Permits & site prep",
        description: "Approvals, survey, clearing and grading.",
        tasks: [
          task("Building permit approved", "done", "2026-09-05", 4200, c.inspector),
          task("Site survey and staking", "done", "2026-09-10", 1800),
          task("Clear and grade lot", "done", "2026-09-20", 9500, c.excavator),
          task("Temporary power and water", "done", "2026-09-25", 2200, c.electrician),
        ],
      },
      {
        id: "p-2",
        name: "Foundation",
        description: "Footings, stem walls, slab and waterproofing.",
        tasks: [
          task("Excavate footings", "done", "2026-10-05", 6500, c.excavator),
          task("Pour footings", "done", "2026-10-12", 11000, c.concrete),
          task("Footing inspection", "done", "2026-10-13", 0, c.inspector),
          task("Form and pour foundation walls", "done", "2026-10-26", 24000, c.concrete),
          task("Waterproofing and drain tile", "done", "2026-11-02", 5800, c.concrete),
          task("Backfill", "in_progress", "2026-11-09", 3200, c.excavator),
        ],
      },
      {
        id: "p-3",
        name: "Framing",
        description: "Floor system, walls, roof trusses and sheathing.",
        tasks: [
          task("Lumber package delivered", "done", "2026-11-12", 48000, c.framer),
          task("Floor system", "done", "2026-11-20", 9000, c.framer),
          task("Exterior and interior walls", "in_progress", "2026-12-10", 18000, c.framer),
          task("Roof trusses set", "todo", "2026-12-22", 12500, c.framer),
          task("Sheathing and house wrap", "todo", "2027-01-08", 7500, c.framer),
          task("Framing inspection", "todo", "2027-01-12", 0, c.inspector),
        ],
      },
      {
        id: "p-4",
        name: "Roofing & exterior shell",
        description: "Roof covering, windows and exterior doors.",
        tasks: [
          task("Roof underlayment and shingles", "todo", "2027-01-22", 16500, c.roofer),
          task("Windows and exterior doors installed", "todo", "2027-02-01", 21000, c.framer),
          task("Gutters and downspouts", "todo", "2027-02-08", 2800, c.roofer),
        ],
      },
      {
        id: "p-5",
        name: "Rough-ins",
        description: "Plumbing, electrical and HVAC before insulation.",
        tasks: [
          task("Plumbing rough-in", "todo", "2027-02-15", 14500, c.plumber),
          task("HVAC rough-in", "todo", "2027-02-22", 13000, c.hvac),
          task("Electrical rough-in", "todo", "2027-03-01", 15500, c.electrician),
          task("Rough-in inspections", "todo", "2027-03-05", 0, c.inspector),
        ],
      },
      {
        id: "p-6",
        name: "Insulation & drywall",
        description: "Insulation, vapor barrier, drywall hang and finish.",
        tasks: [
          task("Insulation", "todo", "2027-03-15", 8500),
          task("Insulation inspection", "todo", "2027-03-16", 0, c.inspector),
          task("Hang and finish drywall", "todo", "2027-04-05", 19000, c.drywall),
        ],
      },
      {
        id: "p-7",
        name: "Interior finishes",
        description: "Paint, flooring, cabinets, trim, fixtures.",
        tasks: [
          task("Prime and paint", "todo", "2027-04-20", 9800, c.painter),
          task("Cabinets and countertops", "todo", "2027-05-05", 28000, c.cabinets),
          task("Interior doors and trim", "todo", "2027-05-12", 11000, c.cabinets),
          task("Flooring", "todo", "2027-05-22", 16000),
          task("Plumbing and electrical fixtures", "todo", "2027-06-01", 12000, c.plumber),
        ],
      },
      {
        id: "p-8",
        name: "Exterior & closeout",
        description: "Siding, driveway, landscaping and final inspection.",
        tasks: [
          task("Siding", "todo", "2027-05-15", 22000),
          task("Driveway and walkways", "todo", "2027-06-05", 9500, c.concrete),
          task("Final grading and landscaping", "todo", "2027-06-15", 7500, c.excavator),
          task("Final inspection and certificate of occupancy", "todo", "2027-06-25", 0, c.inspector),
        ],
      },
    ],
    expenses: [
      { id: "e-1", date: "2026-09-04", description: "Building permit fee", amount: 4200, phaseId: "p-1", vendor: "County Building Dept." },
      { id: "e-2", date: "2026-09-10", description: "Survey", amount: 1800, phaseId: "p-1", vendor: "Meridian Surveying" },
      { id: "e-3", date: "2026-09-21", description: "Lot clearing and grading", amount: 10200, phaseId: "p-1", vendor: "Ridgeline Excavating" },
      { id: "e-4", date: "2026-09-26", description: "Temp power pole and hookup", amount: 2350, phaseId: "p-1", vendor: "Bright Wire Electric" },
      { id: "e-5", date: "2026-10-06", description: "Footing excavation", amount: 6500, phaseId: "p-2", vendor: "Ridgeline Excavating" },
      { id: "e-6", date: "2026-10-14", description: "Footings, concrete and labor", amount: 11600, phaseId: "p-2", vendor: "Solid Base Concrete" },
      { id: "e-7", date: "2026-10-28", description: "Foundation walls", amount: 24900, phaseId: "p-2", vendor: "Solid Base Concrete" },
      { id: "e-8", date: "2026-11-03", description: "Waterproofing and drain tile", amount: 5800, phaseId: "p-2", vendor: "Solid Base Concrete" },
      { id: "e-9", date: "2026-11-12", description: "Lumber package", amount: 51200, phaseId: "p-3", vendor: "Hart Framing Co." },
      { id: "e-10", date: "2026-11-21", description: "Floor system labor", amount: 9000, phaseId: "p-3", vendor: "Hart Framing Co." },
      { id: "e-11", date: "2026-12-05", description: "Framing labor, draw 1", amount: 9000, phaseId: "p-3", vendor: "Hart Framing Co." },
    ],
  };
}
