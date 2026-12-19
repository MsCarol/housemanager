import type { Door, Floor, Room, RoomKind, Window } from "@/lib/plan";
import { HOUSE, fmtFt, roomArea } from "@/lib/plan";

const S = 10; // px per foot
const M = 56; // margin for dimension strings
const EXT = 0.8; // exterior wall thickness, ft
const INT = 0.35; // interior wall thickness, ft

const FILL: Record<RoomKind, string> = {
  living: "#fdf6e3",
  bed: "#e9f3e4",
  wet: "#dfeefc",
  service: "#f1efe9",
  circulation: "#f7f7f5",
  stairs: "#f7f7f5",
  outdoor: "url(#hatch)",
};

function segments(dims: number[]) {
  return dims.reduce<Array<{ from: number; to: number }>>((acc, d) => {
    const from = acc.length ? acc[acc.length - 1].to : 0;
    return [...acc, { from, to: from + d }];
  }, []);
}

function arcPoints(cx: number, cy: number, r: number, a0: number, a1: number) {
  const pts: string[] = [];
  const n = 10;
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(a)) * S},${(cy + r * Math.sin(a)) * S}`);
  }
  return pts.join(" ");
}

function DoorMark({ d }: { d: Door }) {
  const gap = 0.95;
  if (d.orient === "h") {
    const leafEnd = { x: d.x, y: d.y + d.swing * d.len };
    return (
      <g>
        <rect x={d.x * S} y={(d.y - gap / 2) * S} width={d.len * S} height={gap * S} fill="#fff" />
        {d.opening ? (
          <line x1={d.x * S} y1={d.y * S} x2={(d.x + d.len) * S} y2={d.y * S} stroke="#9ca3af" strokeWidth={1} strokeDasharray="3 3" />
        ) : (
          <>
            <line x1={d.x * S} y1={d.y * S} x2={leafEnd.x * S} y2={leafEnd.y * S} stroke="#1f2937" strokeWidth={1.5} />
            <polyline points={arcPoints(d.x, d.y, d.len, d.swing * 90, 0)} fill="none" stroke="#6b7280" strokeWidth={0.8} />
          </>
        )}
      </g>
    );
  }
  const leafEnd = { x: d.x + d.swing * d.len, y: d.y };
  return (
    <g>
      <rect x={(d.x - gap / 2) * S} y={d.y * S} width={gap * S} height={d.len * S} fill="#fff" />
      {d.opening ? (
        <line x1={d.x * S} y1={d.y * S} x2={d.x * S} y2={(d.y + d.len) * S} stroke="#9ca3af" strokeWidth={1} strokeDasharray="3 3" />
      ) : (
        <>
          <line x1={d.x * S} y1={d.y * S} x2={leafEnd.x * S} y2={leafEnd.y * S} stroke="#1f2937" strokeWidth={1.5} />
          <polyline points={arcPoints(d.x, d.y, d.len, d.swing > 0 ? 0 : 180, 90)} fill="none" stroke="#6b7280" strokeWidth={0.8} />
        </>
      )}
    </g>
  );
}

function WindowMark({ w }: { w: Window }) {
  const t = EXT;
  const r = w.orient === "h" ? { x: w.x, y: w.y - t / 2, w: w.len, h: t } : { x: w.x - t / 2, y: w.y, w: t, h: w.len };
  return (
    <g>
      <rect x={r.x * S} y={r.y * S} width={r.w * S} height={r.h * S} fill="#dbeafe" stroke="#1f2937" strokeWidth={1} />
      {w.orient === "h" ? (
        <line x1={r.x * S} y1={w.y * S} x2={(r.x + r.w) * S} y2={w.y * S} stroke="#1f2937" strokeWidth={0.8} />
      ) : (
        <line x1={w.x * S} y1={r.y * S} x2={w.x * S} y2={(r.y + r.h) * S} stroke="#1f2937" strokeWidth={0.8} />
      )}
    </g>
  );
}

function Stairs({ s }: { s: Floor["stairs"] }) {
  const treads = [];
  for (let y = s.y + 1; y < s.y + s.h; y += 1) {
    treads.push(<line key={y} x1={s.x * S} y1={y * S} x2={(s.x + s.w) * S} y2={y * S} stroke="#6b7280" strokeWidth={0.8} />);
  }
  const cx = s.x + s.w / 2;
  const from = s.dir === "up" ? s.y + s.h - 1 : s.y + 1;
  const to = s.dir === "up" ? s.y + 1 : s.y + s.h - 1;
  const head = s.dir === "up" ? 1 : -1;
  return (
    <g>
      {treads}
      <line x1={cx * S} y1={from * S} x2={cx * S} y2={to * S} stroke="#1f2937" strokeWidth={1.2} />
      <polyline points={`${(cx - 0.6) * S},${(to + head * 0.9) * S} ${cx * S},${to * S} ${(cx + 0.6) * S},${(to + head * 0.9) * S}`} fill="none" stroke="#1f2937" strokeWidth={1.2} />
    </g>
  );
}

export function FloorPlan({ floor }: { floor: Floor }) {
  const W = HOUSE.width;
  const D = HOUSE.depth;
  const yMin = Math.min(0, ...floor.outdoor.map((o) => o.y));
  const yMax = Math.max(D, ...floor.outdoor.map((o) => o.y + o.h));
  const span = yMax - yMin;
  const width = M * 2 + W * S;
  const height = M * 2 + span * S;
  // Flip so the front of the house is at the bottom of the drawing.
  const sy = (y: number) => M + (yMax - y) * S;
  const sx = (x: number) => M + x * S;

  const labelFor = (r: Room) => {
    const small = r.w <= 7 || r.h < 6;
    const cx = sx(r.x + r.w / 2);
    const cy = sy(r.y + r.h / 2);
    if (r.kind === "stairs") return null;
    return (
      <g key={r.name} textAnchor="middle" fill="#111827">
        <text x={cx} y={cy - (small ? 2 : 6)} fontSize={small ? 7 : 9} fontWeight={600}>
          {r.name}
        </text>
        <text x={cx} y={cy + (small ? 7 : 5)} fontSize={small ? 6.5 : 7.5} fill="#374151">
          {fmtFt(r.w)} × {fmtFt(r.h)}
        </text>
        {!small && (
          <text x={cx} y={cy + 15} fontSize={7} fill="#6b7280">
            {roomArea(r)} sq ft{r.note ? ` · ${r.note}` : ""}
          </text>
        )}
      </g>
    );
  };

  const topDims = segments(floor.dimsTop);
  const leftDims = segments(floor.dimsLeft);
  const dimY = M - 18;
  const dimX = M - 18;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label={`${floor.name} plan`}>
      <defs>
        <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#9ca3af" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width={width} height={height} fill="#fff" />

      <g transform={`translate(${M} ${M + yMax * S}) scale(1 -1)`}>
        {floor.outdoor.map((o) => (
          <rect key={o.name} x={o.x * S} y={o.y * S} width={o.w * S} height={o.h * S} fill="url(#hatch)" stroke="#6b7280" strokeWidth={1} strokeDasharray="4 3" />
        ))}
        {floor.rooms.map((r) => (
          <rect key={r.name} x={r.x * S} y={r.y * S} width={r.w * S} height={r.h * S} fill={FILL[r.kind]} stroke="#1f2937" strokeWidth={INT * S} />
        ))}
        {floor.openPlan.map((o, i) => (
          <g key={i}>
            <line x1={o.x1 * S} y1={o.y1 * S} x2={o.x2 * S} y2={o.y2 * S} stroke={FILL.living} strokeWidth={INT * S + 1} />
            <line x1={o.x1 * S} y1={o.y1 * S} x2={o.x2 * S} y2={o.y2 * S} stroke="#9ca3af" strokeWidth={1} strokeDasharray="4 4" />
          </g>
        ))}
        <rect x={0} y={0} width={W * S} height={D * S} fill="none" stroke="#111827" strokeWidth={EXT * S} />
        {(floor.railings ?? []).map((r, i) => (
          <g key={`rail-${i}`}>
            <line x1={r.x1 * S} y1={r.y1 * S} x2={r.x2 * S} y2={r.y2 * S} stroke="#fff" strokeWidth={EXT * S + 1} />
            <line x1={r.x1 * S} y1={r.y1 * S} x2={r.x2 * S} y2={r.y2 * S} stroke="#1f2937" strokeWidth={1.2} />
            <line x1={r.x1 * S} y1={r.y1 * S} x2={r.x2 * S} y2={r.y2 * S} stroke="#1f2937" strokeWidth={0.6} strokeDasharray="2 2" transform={r.y1 === r.y2 ? "translate(0 3)" : "translate(-3 0)"} />
          </g>
        ))}
        <Stairs s={floor.stairs} />
        {floor.windows.map((w, i) => (
          <WindowMark key={i} w={w} />
        ))}
        {floor.doors.map((d, i) => (
          <DoorMark key={i} d={d} />
        ))}
      </g>

      {floor.rooms.map(labelFor)}
      {floor.outdoor.map((o) => (
        <text key={o.name} x={sx(o.x + o.w / 2)} y={sy(o.y + o.h / 2) + 3} fontSize={8} textAnchor="middle" fill="#374151">
          {o.name} {fmtFt(o.w)} × {fmtFt(o.h)}
        </text>
      ))}
      <text x={sx(floor.stairs.x + floor.stairs.w / 2)} y={sy(floor.stairs.y + floor.stairs.h / 2) + 3} fontSize={7} fontWeight={700} textAnchor="middle" fill="#111827" style={{ paintOrder: "stroke" }} stroke="#fff" strokeWidth={3}>
        {floor.stairs.label}
      </text>

      {/* width dimensions along the top (back of house) */}
      <g stroke="#374151" strokeWidth={0.8} fill="#374151" fontSize={7.5} textAnchor="middle">
        {topDims.map((d, i) => (
          <g key={i}>
            <line x1={sx(d.from)} y1={dimY} x2={sx(d.to)} y2={dimY} />
            <line x1={sx(d.from)} y1={dimY - 3} x2={sx(d.from)} y2={dimY + 3} />
            <line x1={sx(d.to)} y1={dimY - 3} x2={sx(d.to)} y2={dimY + 3} />
            <text x={sx((d.from + d.to) / 2)} y={dimY - 4} stroke="none">
              {fmtFt(d.to - d.from)}
            </text>
          </g>
        ))}
        <line x1={sx(0)} y1={dimY - 16} x2={sx(W)} y2={dimY - 16} />
        <line x1={sx(0)} y1={dimY - 19} x2={sx(0)} y2={dimY - 13} />
        <line x1={sx(W)} y1={dimY - 19} x2={sx(W)} y2={dimY - 13} />
        <text x={sx(W / 2)} y={dimY - 20} stroke="none" fontWeight={600}>
          {fmtFt(W)} overall
        </text>
      </g>

      {/* depth dimensions along the left */}
      <g stroke="#374151" strokeWidth={0.8} fill="#374151" fontSize={7.5} textAnchor="middle">
        {leftDims.map((d, i) => (
          <g key={i}>
            <line x1={dimX} y1={sy(d.from)} x2={dimX} y2={sy(d.to)} />
            <line x1={dimX - 3} y1={sy(d.from)} x2={dimX + 3} y2={sy(d.from)} />
            <line x1={dimX - 3} y1={sy(d.to)} x2={dimX + 3} y2={sy(d.to)} />
            <text transform={`translate(${dimX - 4} ${sy((d.from + d.to) / 2)}) rotate(-90)`} stroke="none">
              {fmtFt(d.to - d.from)}
            </text>
          </g>
        ))}
        <line x1={dimX - 16} y1={sy(0)} x2={dimX - 16} y2={sy(D)} />
        <line x1={dimX - 19} y1={sy(0)} x2={dimX - 13} y2={sy(0)} />
        <line x1={dimX - 19} y1={sy(D)} x2={dimX - 13} y2={sy(D)} />
        <text transform={`translate(${dimX - 20} ${sy(D / 2)}) rotate(-90)`} stroke="none" fontWeight={600}>
          {fmtFt(D)} overall
        </text>
      </g>

      <text x={sx(W / 2)} y={height - 14} fontSize={8} textAnchor="middle" fill="#6b7280" letterSpacing={1.5}>
        FRONT · ROAD SIDE
      </text>
      <g transform={`translate(${width - 26} ${M - 30})`} fill="#374151" stroke="#374151">
        <line x1={0} y1={14} x2={0} y2={-8} strokeWidth={1.2} />
        <polygon points="-4,-4 0,-10 4,-4" stroke="none" />
        <text x={0} y={24} fontSize={8} textAnchor="middle" stroke="none">
          N
        </text>
      </g>
    </svg>
  );
}
