// Concept plan data. All dimensions in feet. Floor plan origin is the
// front-left corner of the house; x runs left to right across the front,
// y runs from the front (road side) toward the back.

export type RoomKind = "living" | "bed" | "wet" | "service" | "circulation" | "stairs" | "outdoor";

export interface Room {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: RoomKind;
  note?: string;
}

export interface Door {
  x: number; // hinge point
  y: number;
  len: number;
  orient: "h" | "v"; // wall orientation the door sits in
  swing: 1 | -1; // +1 swings toward +y (h) or +x (v)
  opening?: boolean; // open archway, no leaf
}

export interface Window {
  x: number;
  y: number;
  len: number;
  orient: "h" | "v";
}

export interface Floor {
  name: string;
  rooms: Room[];
  doors: Door[];
  windows: Window[];
  openPlan: Array<{ x1: number; y1: number; x2: number; y2: number }>;
  railings?: Array<{ x1: number; y1: number; x2: number; y2: number }>;
  stairs: { x: number; y: number; w: number; h: number; label: string; dir: "up" | "down" };
  outdoor: Room[]; // porches and balconies outside the main footprint
  dimsTop: number[];
  dimsLeft: number[];
}

export const HOUSE = {
  width: 28,
  depth: 34,
  floorHeight: 10,
  slab: 0.75,
  roofPitchDeg: 25,
  eaveOverhang: 1.5,
};

export const SITE = {
  width: 50,
  depth: 100,
  houseX: 6, // left side passage
  houseY: 18, // front setback
  remainingLandWidth: 60, // indicative, shown to the right of the 50 x 100 zone
};

export const GROUND: Floor = {
  name: "Ground floor",
  rooms: [
    { name: "Living room", x: 0, y: 0, w: 14, h: 15, kind: "living" },
    { name: "Dining", x: 0, y: 15, w: 14, h: 12, kind: "living" },
    { name: "Study", x: 0, y: 27, w: 8, h: 7, kind: "living" },
    { name: "Utility / laundry", x: 8, y: 27, w: 6, h: 7, kind: "service" },
    { name: "Foyer", x: 14, y: 0, w: 14, h: 6, kind: "circulation" },
    { name: "Corridor", x: 14, y: 6, w: 4, h: 18, kind: "circulation" },
    { name: "Guest WC", x: 18, y: 6, w: 6, h: 8, kind: "wet" },
    { name: "Pantry / store", x: 18, y: 14, w: 6, h: 10, kind: "service" },
    { name: "Stairs", x: 24, y: 6, w: 4, h: 18, kind: "stairs" },
    { name: "Kitchen", x: 14, y: 24, w: 14, h: 10, kind: "service" },
  ],
  outdoor: [{ name: "Porch", x: 16, y: -5, w: 10, h: 5, kind: "outdoor" }],
  doors: [
    { x: 19, y: 0, len: 3, orient: "h", swing: 1 }, // front door
    { x: 14, y: 1, len: 4, orient: "v", swing: 1, opening: true }, // foyer to living
    { x: 14, y: 7, len: 3, orient: "v", swing: -1 }, // corridor to living
    { x: 14, y: 16, len: 3, orient: "v", swing: -1 }, // corridor to dining
    { x: 18, y: 8, len: 3, orient: "v", swing: 1 }, // guest WC
    { x: 14.5, y: 24, len: 3, orient: "h", swing: 1, opening: true }, // corridor to kitchen
    { x: 19, y: 24, len: 3, orient: "h", swing: -1 }, // pantry from kitchen
    { x: 14, y: 24, len: 3, orient: "v", swing: -1 }, // dining to kitchen
    { x: 2, y: 27, len: 3, orient: "h", swing: 1 }, // study
    { x: 10, y: 27, len: 3, orient: "h", swing: 1 }, // utility
    { x: 10, y: 34, len: 3, orient: "h", swing: -1 }, // utility back door
    { x: 24, y: 34, len: 3, orient: "h", swing: -1 }, // kitchen back door
  ],
  windows: [
    { x: 3, y: 0, len: 8, orient: "h" },
    { x: 0, y: 4, len: 7, orient: "v" },
    { x: 0, y: 18, len: 6, orient: "v" },
    { x: 0, y: 29, len: 4, orient: "v" },
    { x: 2, y: 34, len: 4, orient: "h" },
    { x: 16, y: 34, len: 5, orient: "h" },
    { x: 28, y: 26, len: 6, orient: "v" },
    { x: 28, y: 10, len: 4, orient: "v" },
    { x: 15, y: 0, len: 2, orient: "h" },
    { x: 24, y: 0, len: 3, orient: "h" },
  ],
  openPlan: [{ x1: 0, y1: 15, x2: 14, y2: 15 }],
  stairs: { x: 24, y: 6, w: 4, h: 18, label: "UP", dir: "up" },
  dimsTop: [14, 14],
  dimsLeft: [15, 12, 7],
};

export const FIRST: Floor = {
  name: "First floor",
  rooms: [
    { name: "Master bedroom", x: 0, y: 0, w: 14, h: 14, kind: "bed" },
    { name: "En-suite", x: 0, y: 14, w: 7, h: 7, kind: "wet" },
    { name: "Walk-in closet", x: 7, y: 14, w: 7, h: 7, kind: "bed" },
    { name: "Bedroom 2", x: 0, y: 21, w: 14, h: 13, kind: "bed" },
    { name: "Family lounge", x: 14, y: 0, w: 10, h: 14, kind: "living" },
    { name: "Landing", x: 24, y: 0, w: 4, h: 6, kind: "circulation" },
    { name: "Corridor", x: 14, y: 14, w: 4, h: 10, kind: "circulation" },
    { name: "Bathroom", x: 18, y: 14, w: 6, h: 10, kind: "wet" },
    { name: "Stairs", x: 24, y: 6, w: 4, h: 18, kind: "stairs" },
    { name: "Rear balcony / drying", x: 14, y: 24, w: 14, h: 10, kind: "outdoor", note: "covered" },
  ],
  outdoor: [{ name: "Balcony", x: 16, y: -5, w: 10, h: 5, kind: "outdoor" }],
  doors: [
    { x: 18, y: 0, len: 3, orient: "h", swing: 1 }, // balcony door
    { x: 14, y: 9, len: 3, orient: "v", swing: -1 }, // master
    { x: 2, y: 14, len: 3, orient: "h", swing: 1 }, // en-suite
    { x: 9, y: 14, len: 3, orient: "h", swing: 1 }, // closet
    { x: 14, y: 21, len: 3, orient: "v", swing: -1 }, // bedroom 2
    { x: 18, y: 17, len: 3, orient: "v", swing: 1 }, // bathroom
    { x: 14.5, y: 24, len: 3, orient: "h", swing: 1 }, // rear balcony
  ],
  windows: [
    { x: 3, y: 0, len: 8, orient: "h" },
    { x: 0, y: 3, len: 7, orient: "v" },
    { x: 0, y: 15, len: 3, orient: "v" },
    { x: 0, y: 24, len: 7, orient: "v" },
    { x: 3, y: 34, len: 8, orient: "h" },
    { x: 14.5, y: 0, len: 2.5, orient: "h" },
    { x: 25, y: 0, len: 2, orient: "h" },
    { x: 28, y: 10, len: 6, orient: "v" },
  ],
  openPlan: [],
  railings: [
    { x1: 14, y1: 34, x2: 28, y2: 34 },
    { x1: 28, y1: 24, x2: 28, y2: 34 },
  ],
  stairs: { x: 24, y: 6, w: 4, h: 18, label: "DN", dir: "down" },
  dimsTop: [14, 10, 4],
  dimsLeft: [14, 7, 13],
};

export function roomArea(r: Room) {
  return r.w * r.h;
}

export function floorArea(f: Floor) {
  return f.rooms.filter((r) => r.kind !== "outdoor").reduce((s, r) => s + roomArea(r), 0);
}

export const SQFT_TO_M2 = 0.092903;
export const FT_TO_M = 0.3048;

export function fmtFt(n: number) {
  const whole = Math.floor(n);
  const inches = Math.round((n - whole) * 12);
  if (inches === 0) return `${whole}'`;
  if (inches === 12) return `${whole + 1}'`;
  return `${whole}'${inches}"`;
}
