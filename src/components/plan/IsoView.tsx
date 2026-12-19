import { HOUSE, SITE } from "@/lib/plan";

// Simple isometric projection. X runs along the front, D runs back into the
// plot, Z is height. The viewer stands in front and to the right.
const S = 4.6;
const C = Math.cos(Math.PI / 6);
const OX = 36;
const OY = 350;

function p(X: number, D: number, Z = 0): [number, number] {
  return [OX + (X + D) * C * S, OY + ((X - D) * 0.5 - Z) * S];
}
function pts(points: Array<[number, number, number]>) {
  return points.map(([x, d, z]) => p(x, d, z).join(",")).join(" ");
}

export function IsoView() {
  const hx = SITE.houseX;
  const hy = SITE.houseY;
  const W = HOUSE.width;
  const Dp = HOUSE.depth;
  const fh = HOUSE.floorHeight;
  const top = fh * 2;
  const eave = top + 0.5;
  const ov = HOUSE.eaveOverhang;
  const rise = (W / 2 + ov) * Math.tan((HOUSE.roofPitchDeg * Math.PI) / 180);
  const ridgeZ = eave + rise;
  // house corners in site coordinates
  const x0 = hx;
  const x1 = hx + W;
  const d0 = hy;
  const d1 = hy + Dp;
  const rx = hx + W / 2;
  const ridgeD0 = d0 - ov + (W / 2 + ov);
  const ridgeD1 = d1 + ov - (W / 2 + ov);

  const frontWin = (a: number, b: number, z0: number, z1: number, key: string, fill = "#bfdbfe") => (
    <polygon key={key} points={pts([[x0 + a, d0, z0], [x0 + b, d0, z0], [x0 + b, d0, z1], [x0 + a, d0, z1]])} fill={fill} stroke="#1f2937" strokeWidth={0.7} />
  );
  const rightWin = (a: number, b: number, z0: number, z1: number, key: string, fill = "#bfdbfe") => (
    <polygon key={key} points={pts([[x1, d0 + a, z0], [x1, d0 + b, z0], [x1, d0 + b, z1], [x1, d0 + a, z1]])} fill={fill} stroke="#1f2937" strokeWidth={0.7} />
  );

  const balusters = [];
  for (let x = 16; x <= 26; x += 1) {
    const [bx, by] = p(x0 + x, d0 - 5.5, fh + 0.75);
    const [tx, ty] = p(x0 + x, d0 - 5.5, fh + 3.5);
    balusters.push(<line key={`f${x}`} x1={bx} y1={by} x2={tx} y2={ty} stroke="#374151" strokeWidth={0.6} />);
  }
  for (let d = -5.5; d <= 0; d += 1) {
    const [bx, by] = p(x0 + 26.5, d0 + d, fh + 0.75);
    const [tx, ty] = p(x0 + 26.5, d0 + d, fh + 3.5);
    balusters.push(<line key={`s${d}`} x1={bx} y1={by} x2={tx} y2={ty} stroke="#374151" strokeWidth={0.6} />);
  }

  const trees: Array<[number, number]> = [
    [3, 97],
    [20, 98],
    [46, 97],
    [3, 3],
    [20, 3],
  ];

  return (
    <svg viewBox="0 0 700 490" className="h-auto w-full" role="img" aria-label="Model view of the house on the 50 by 100 zone">
      <rect width={700} height={490} fill="#fff" />
      {/* remaining land, faded */}
      <polygon points={pts([[SITE.width, 0, 0], [SITE.width + 28, 0, 0], [SITE.width + 28, SITE.depth, 0], [SITE.width, SITE.depth, 0]])} fill="#f4f6f1" stroke="#9ca3af" strokeWidth={0.8} strokeDasharray="6 4" />
      {/* road */}
      <polygon points={pts([[-6, -9, 0], [SITE.width + 28, -9, 0], [SITE.width + 28, 0, 0], [-6, 0, 0]])} fill="#d4d4d8" />
      {/* zone */}
      <polygon points={pts([[0, 0, 0], [SITE.width, 0, 0], [SITE.width, SITE.depth, 0], [0, SITE.depth, 0]])} fill="#e3eedb" stroke="#111827" strokeWidth={1.4} />
      {/* driveway */}
      <polygon points={pts([[34, 0, 0], [50, 0, 0], [50, 30, 0], [34, 30, 0]])} fill="#d6d3d1" stroke="#a8a29e" strokeWidth={0.6} />
      {/* path */}
      <polygon points={pts([[2, 0, 0], [5, 0, 0], [5, 17, 0], [x0 + 16, 17, 0], [x0 + 16, 14, 0], [2, 14, 0]])} fill="#cfcac3" />
      {/* garden */}
      <polygon points={pts([[4, 72, 0], [32, 72, 0], [32, 96, 0], [4, 96, 0]])} fill="#c9dfbb" stroke="#86a97a" strokeWidth={0.6} />
      {/* water tank */}
      <ellipse cx={p(44, 58, 0)[0]} cy={p(44, 58, 0)[1]} rx={3 * S * C} ry={3 * S * 0.5} fill="#93c5fd" stroke="#1f2937" strokeWidth={0.6} />
      <polygon points={pts([[41, 58, 0], [47, 58, 0], [47, 58, 6], [41, 58, 6]])} fill="#bfdbfe" stroke="#1f2937" strokeWidth={0.6} />
      <ellipse cx={p(44, 58, 6)[0]} cy={p(44, 58, 6)[1]} rx={3 * S * C} ry={3 * S * 0.5} fill="#dbeafe" stroke="#1f2937" strokeWidth={0.6} />

      {/* house: right wall then front wall */}
      <polygon points={pts([[x1, d0, 0], [x1, d1, 0], [x1, d1, top], [x1, d0, top]])} fill="#e7e0d3" stroke="#1f2937" strokeWidth={1} />
      <polygon points={pts([[x0, d0, 0], [x1, d0, 0], [x1, d0, top], [x0, d0, top]])} fill="#f5efe6" stroke="#1f2937" strokeWidth={1} />
      {/* plinth */}
      <polygon points={pts([[x0, d0, 0], [x1, d0, 0], [x1, d0, 1.5], [x0, d0, 1.5]])} fill="#a8a29e" />
      <polygon points={pts([[x1, d0, 0], [x1, d1, 0], [x1, d1, 1.5], [x1, d0, 1.5]])} fill="#8f8a84" />
      {/* floor band */}
      <polygon points={pts([[x0, d0, fh], [x1, d0, fh], [x1, d0, fh + 0.75], [x0, d0, fh + 0.75]])} fill="#d6d3d1" />
      <polygon points={pts([[x1, d0, fh], [x1, d1, fh], [x1, d1, fh + 0.75], [x1, d0, fh + 0.75]])} fill="#c4bfb8" />
      {/* rear balcony recess on the right wall */}
      <polygon points={pts([[x1, d0 + 24, fh + 0.75], [x1, d1, fh + 0.75], [x1, d1, top], [x1, d0 + 24, top]])} fill="#b9ae9c" stroke="#1f2937" strokeWidth={0.7} />
      <line x1={p(x1, d0 + 24, fh + 3.5)[0]} y1={p(x1, d0 + 24, fh + 3.5)[1]} x2={p(x1, d1, fh + 3.5)[0]} y2={p(x1, d1, fh + 3.5)[1]} stroke="#1f2937" strokeWidth={1} />
      {/* right wall windows */}
      {rightWin(10, 14, 6, 9, "stair-g")}
      {rightWin(10, 16, 12, 16, "stair-f")}
      {rightWin(26, 32, 3.5, 7, "kitchen")}
      {/* front windows and doors */}
      {frontWin(3, 11, 3, 7, "living")}
      {frontWin(15, 17, 4, 7, "foyer")}
      {frontWin(24, 27, 3, 7, "foyer2")}
      {frontWin(19, 22, 0, 7, "door", "#7c4a1e")}
      {frontWin(3, 11, 13, 17, "master")}
      {frontWin(14.5, 17, 13, 17, "lounge")}
      {frontWin(25, 27, 13, 17, "landing")}
      {frontWin(18, 21, fh + 0.75, 17.5, "balcony-door")}
      {/* porch floor */}
      <polygon points={pts([[x0 + 15.5, d0 - 5.5, 0], [x0 + 26.5, d0 - 5.5, 0], [x0 + 26.5, d0 - 5.5, 0.6], [x0 + 15.5, d0 - 5.5, 0.6]])} fill="#a8a29e" stroke="#1f2937" strokeWidth={0.6} />
      <polygon points={pts([[x0 + 26.5, d0 - 5.5, 0], [x0 + 26.5, d0, 0], [x0 + 26.5, d0, 0.6], [x0 + 26.5, d0 - 5.5, 0.6]])} fill="#8f8a84" stroke="#1f2937" strokeWidth={0.6} />
      <polygon points={pts([[x0 + 15.5, d0 - 5.5, 0.6], [x0 + 26.5, d0 - 5.5, 0.6], [x0 + 26.5, d0, 0.6], [x0 + 15.5, d0, 0.6]])} fill="#d6d3d1" stroke="#1f2937" strokeWidth={0.5} />
      {/* porch columns */}
      {[16, 26].map((x) => (
        <polygon key={x} points={pts([[x0 + x - 0.4, d0 - 5.5, 0], [x0 + x + 0.4, d0 - 5.5, 0], [x0 + x + 0.4, d0 - 5.5, fh], [x0 + x - 0.4, d0 - 5.5, fh]])} fill="#e7e5e4" stroke="#1f2937" strokeWidth={0.7} />
      ))}
      {/* porch slab / balcony floor */}
      <polygon points={pts([[x0 + 15.5, d0 - 5.5, fh], [x0 + 26.5, d0 - 5.5, fh], [x0 + 26.5, d0 - 5.5, fh + 0.75], [x0 + 15.5, d0 - 5.5, fh + 0.75]])} fill="#d6d3d1" stroke="#1f2937" strokeWidth={0.7} />
      <polygon points={pts([[x0 + 26.5, d0 - 5.5, fh], [x0 + 26.5, d0, fh], [x0 + 26.5, d0, fh + 0.75], [x0 + 26.5, d0 - 5.5, fh + 0.75]])} fill="#c4bfb8" stroke="#1f2937" strokeWidth={0.7} />
      <polygon points={pts([[x0 + 15.5, d0 - 5.5, fh + 0.75], [x0 + 26.5, d0 - 5.5, fh + 0.75], [x0 + 26.5, d0, fh + 0.75], [x0 + 15.5, d0, fh + 0.75]])} fill="#e7e5e4" stroke="#1f2937" strokeWidth={0.5} />
      {balusters}
      <polyline points={pts([[x0 + 15.5, d0, fh + 3.5], [x0 + 15.5, d0 - 5.5, fh + 3.5], [x0 + 26.5, d0 - 5.5, fh + 3.5], [x0 + 26.5, d0, fh + 3.5]])} fill="none" stroke="#1f2937" strokeWidth={1.2} />
      {/* roof: right slope then front hip */}
      <polygon points={pts([[x1 + ov, d0 - ov, eave], [x1 + ov, d1 + ov, eave], [rx, ridgeD1, ridgeZ], [rx, ridgeD0, ridgeZ]])} fill="#b91c1c" stroke="#1f2937" strokeWidth={1} />
      <polygon points={pts([[x0 - ov, d0 - ov, eave], [x1 + ov, d0 - ov, eave], [rx, ridgeD0, ridgeZ]])} fill="#dc2626" stroke="#1f2937" strokeWidth={1} />
      {/* eave edge */}
      <polyline points={pts([[x0 - ov, d0 - ov, eave], [x1 + ov, d0 - ov, eave], [x1 + ov, d1 + ov, eave]])} fill="none" stroke="#fff" strokeWidth={2} />
      <polyline points={pts([[x0 - ov, d0 - ov, eave], [x1 + ov, d0 - ov, eave], [x1 + ov, d1 + ov, eave]])} fill="none" stroke="#1f2937" strokeWidth={0.6} />

      {/* trees */}
      {trees.map(([x, d]) => {
        const [bx, by] = p(x, d, 0);
        const [tx, ty] = p(x, d, 9);
        return (
          <g key={`${x}-${d}`}>
            <line x1={bx} y1={by} x2={tx} y2={ty} stroke="#6b4f2a" strokeWidth={1.5} />
            <circle cx={tx} cy={ty - 6} r={11} fill="#7fae6b" stroke="#4f7a3f" strokeWidth={0.8} />
          </g>
        );
      })}

      {/* labels */}
      <g fontSize={9} fill="#111827">
        <text x={24} y={30} fontWeight={700} fontSize={11}>
          Two-storey, 2-bedroom house
        </text>
        <text x={24} y={44} fill="#374151" fontSize={8}>
          {"28' × 34' footprint · hipped roof · front porch and balcony"}
        </text>
        <text x={p(42, 15, 0)[0]} y={p(42, 15, 0)[1] + 4} textAnchor="middle" fill="#374151" fontSize={8}>
          Parking
        </text>
        <text x={p(18, 84, 0)[0]} y={p(18, 84, 0)[1] - 6} textAnchor="middle" fill="#374151" fontSize={8}>
          Kitchen garden
        </text>
        <text x={p(44, 58, 6)[0]} y={p(44, 58, 6)[1] - 12} textAnchor="middle" fill="#374151" fontSize={8}>
          Water tank
        </text>
        <text x={p(SITE.width + 14, 50, 0)[0]} y={p(SITE.width + 14, 50, 0)[1]} textAnchor="middle" fill="#52525b" fontSize={8} fontWeight={600}>
          Remaining land
        </text>
        <text x={p(SITE.width + 14, 50, 0)[0]} y={p(SITE.width + 14, 50, 0)[1] + 11} textAnchor="middle" fill="#6b7280" fontSize={7.5}>
          for the future main house
        </text>
        <text x={p(10, -5, 0)[0]} y={p(10, -5, 0)[1] + 4} fill="#52525b" fontSize={8} letterSpacing={1.5}>
          ROAD
        </text>
        <text x={p(0, 85, 0)[0] - 6} y={p(0, 85, 0)[1] + 3} textAnchor="end" fill="#374151" fontSize={8}>
          {"100' deep"}
        </text>
        <text x={p(25, -5, 0)[0]} y={p(25, -5, 0)[1] + 4} textAnchor="middle" fill="#374151" fontSize={8}>
          {"50' wide"}
        </text>
      </g>
    </svg>
  );
}
