import { HOUSE, SITE, fmtFt } from "@/lib/plan";

const S = 3.4; // px per foot
const M = 44;

export function SitePlan() {
  const { width: ZW, depth: ZD, houseX, houseY, remainingLandWidth: RW } = SITE;
  const HW = HOUSE.width;
  const HD = HOUSE.depth;
  const roadDepth = 10;
  const totalW = ZW + RW;
  const width = M * 2 + totalW * S;
  const height = M * 2 + (ZD + roadDepth) * S;
  const sx = (x: number) => M + x * S;
  const sy = (y: number) => M + (ZD - y) * S; // flip so the road is at the bottom

  const porch = { x: houseX + 16, y: houseY - 5, w: 10, h: 5 };
  const drive = { x: 34, y: 0, w: 16, h: 30 };
  const garden = { x: 4, y: 72, w: 28, h: 24 };
  const tank = { cx: 44, cy: 58, r: 3 };
  const septic = { x: 40, y: 88, w: 8, h: 8 };
  const trees = [
    [3, 97],
    [20, 98],
    [46, 97],
    [3, 3],
    [20, 3],
  ];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="Site plan">
      <defs>
        <pattern id="site-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#9ca3af" strokeWidth="1" />
        </pattern>
        <pattern id="paving" width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill="#e5e7eb" />
          <path d="M0 4 H8 M4 0 V8" stroke="#d1d5db" strokeWidth="0.8" />
        </pattern>
        <pattern id="garden" width="7" height="7" patternUnits="userSpaceOnUse">
          <rect width="7" height="7" fill="#dcebd3" />
          <circle cx="3.5" cy="3.5" r="1" fill="#86a97a" />
        </pattern>
      </defs>
      <rect width={width} height={height} fill="#fff" />

      <g transform={`translate(${M} ${M + ZD * S}) scale(1 -1)`}>
        {/* remaining land */}
        <rect x={ZW * S} y={0} width={RW * S} height={ZD * S} fill="#f5f7f2" stroke="#9ca3af" strokeWidth={1} strokeDasharray="6 4" />
        {/* road */}
        <rect x={-M + 6} y={-roadDepth * S} width={totalW * S + M * 2 - 12} height={roadDepth * S} fill="#d4d4d8" />
        {/* zone */}
        <rect x={0} y={0} width={ZW * S} height={ZD * S} fill="#eaf2e4" stroke="#111827" strokeWidth={2} />
        {/* driveway and parking */}
        <rect x={drive.x * S} y={drive.y * S} width={drive.w * S} height={drive.h * S} fill="url(#paving)" stroke="#9ca3af" strokeWidth={0.8} />
        {/* path from pedestrian gate to porch */}
        <polyline points={`${3.5 * S},0 ${3.5 * S},${15.5 * S} ${(houseX + 16) * S},${15.5 * S}`} fill="none" stroke="#c4c4c0" strokeWidth={3 * S} strokeLinejoin="round" />
        <polyline points={`${3.5 * S},0 ${3.5 * S},${15.5 * S} ${(houseX + 16) * S},${15.5 * S}`} fill="none" stroke="#9ca3af" strokeWidth={0.8} strokeDasharray="3 3" />
        {/* rear apron */}
        <rect x={(houseX + 22) * S} y={(houseY + HD) * S} width={6 * S} height={4 * S} fill="url(#paving)" stroke="#9ca3af" strokeWidth={0.8} />
        {/* kitchen garden */}
        <rect x={garden.x * S} y={garden.y * S} width={garden.w * S} height={garden.h * S} fill="url(#garden)" stroke="#86a97a" strokeWidth={0.8} />
        {/* clothes line */}
        {[60, 62, 64].map((y) => (
          <line key={y} x1={8 * S} y1={y * S} x2={20 * S} y2={y * S} stroke="#6b7280" strokeWidth={0.6} strokeDasharray="2 2" />
        ))}
        <line x1={8 * S} y1={59 * S} x2={8 * S} y2={65 * S} stroke="#6b7280" strokeWidth={1.2} />
        <line x1={20 * S} y1={59 * S} x2={20 * S} y2={65 * S} stroke="#6b7280" strokeWidth={1.2} />
        {/* water tank */}
        <circle cx={tank.cx * S} cy={tank.cy * S} r={tank.r * S} fill="#dbeafe" stroke="#1f2937" strokeWidth={1} />
        {/* septic */}
        <rect x={septic.x * S} y={septic.y * S} width={septic.w * S} height={septic.h * S} fill="none" stroke="#1f2937" strokeWidth={1} strokeDasharray="4 3" />
        {/* trees */}
        {trees.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x * S} cy={y * S} r={2.5 * S} fill="#b7d3a8" stroke="#6f9a5f" strokeWidth={0.8} />
        ))}
        {/* porch and house */}
        <rect x={porch.x * S} y={porch.y * S} width={porch.w * S} height={porch.h * S} fill="url(#site-hatch)" stroke="#374151" strokeWidth={1} />
        <rect x={houseX * S} y={houseY * S} width={HW * S} height={HD * S} fill="#fff" stroke="#111827" strokeWidth={2.5} />
        {/* gates: break in the boundary */}
        <line x1={34 * S} y1={0} x2={46 * S} y2={0} stroke="#fff" strokeWidth={3} />
        <line x1={34 * S} y1={0} x2={46 * S} y2={0} stroke="#1f2937" strokeWidth={1} strokeDasharray="4 2" />
        <line x1={2 * S} y1={0} x2={5 * S} y2={0} stroke="#fff" strokeWidth={3} />
        <line x1={2 * S} y1={0} x2={5 * S} y2={0} stroke="#1f2937" strokeWidth={1} strokeDasharray="4 2" />
      </g>

      {/* labels */}
      <g fill="#111827" fontSize={8} textAnchor="middle">
        <text x={sx(houseX + HW / 2)} y={sy(houseY + HD / 2) - 6} fontWeight={700} fontSize={9}>
          Two-storey house
        </text>
        <text x={sx(houseX + HW / 2)} y={sy(houseY + HD / 2) + 6} fill="#374151">
          {fmtFt(HW)} × {fmtFt(HD)} · 2 bedrooms
        </text>
        <text x={sx(houseX + HW / 2)} y={sy(houseY + HD / 2) + 17} fill="#6b7280" fontSize={7}>
          Porch and balcony to the front
        </text>
        <text x={sx(drive.x + drive.w / 2)} y={sy(drive.y + drive.h / 2)} fill="#374151">
          Parking
        </text>
        <text x={sx(drive.x + drive.w / 2)} y={sy(drive.y + drive.h / 2) + 10} fill="#6b7280" fontSize={7}>
          2 cars
        </text>
        <text x={sx(garden.x + garden.w / 2)} y={sy(garden.y + garden.h / 2) + 3} fill="#374151">
          Kitchen garden
        </text>
        <text x={sx(tank.cx)} y={sy(tank.cy - tank.r) + 9} fill="#374151" fontSize={7}>
          Water tank
        </text>
        <text x={sx(septic.x + septic.w / 2)} y={sy(septic.y + septic.h / 2) + 3} fill="#374151" fontSize={7}>
          Septic
        </text>
        <text x={sx(14)} y={sy(57)} fill="#6b7280" fontSize={7}>
          Drying line
        </text>
        <text x={sx(24)} y={sy(7)} fill="#374151" fontSize={7}>
          Front garden
        </text>
        <text x={sx(40)} y={sy(3)} fill="#374151" fontSize={7}>
          {"Gate 12'"}
        </text>
        <text x={sx(ZW + RW / 2)} y={sy(-roadDepth / 2) + 3} fill="#52525b" letterSpacing={1.5} fontSize={8}>
          ACCESS ROAD
        </text>
        <text transform={`translate(${sx(3)} ${sy(40)}) rotate(-90)`} fill="#6b7280" fontSize={7}>
          {"6' side passage"}
        </text>
        <g fill="#52525b">
          <text x={sx(ZW + RW / 2)} y={sy(56)} fontWeight={600} fontSize={9}>
            Remaining land
          </text>
          <text x={sx(ZW + RW / 2)} y={sy(52)} fontSize={7.5}>
            reserved for the future main house
          </text>
          <text x={sx(ZW + RW / 2)} y={sy(48)} fontSize={7} fill="#6b7280">
            (dimensions to be confirmed on the title deed)
          </text>
        </g>
      </g>

      {/* dimensions */}
      <g stroke="#374151" strokeWidth={0.8} fill="#374151" fontSize={8} textAnchor="middle">
        <line x1={sx(0)} y1={M - 16} x2={sx(ZW)} y2={M - 16} />
        <line x1={sx(0)} y1={M - 20} x2={sx(0)} y2={M - 12} />
        <line x1={sx(ZW)} y1={M - 20} x2={sx(ZW)} y2={M - 12} />
        <text x={sx(ZW / 2)} y={M - 20} stroke="none" fontWeight={600}>
          {fmtFt(ZW)} (15.2 m)
        </text>
        <line x1={M - 16} y1={sy(0)} x2={M - 16} y2={sy(ZD)} />
        <line x1={M - 20} y1={sy(0)} x2={M - 12} y2={sy(0)} />
        <line x1={M - 20} y1={sy(ZD)} x2={M - 12} y2={sy(ZD)} />
        <text transform={`translate(${M - 20} ${sy(ZD / 2)}) rotate(-90)`} stroke="none" fontWeight={600}>
          {fmtFt(ZD)} (30.5 m)
        </text>
        {/* setbacks */}
        <line x1={sx(houseX + 1)} y1={sy(0)} x2={sx(houseX + 1)} y2={sy(houseY)} strokeDasharray="2 2" />
        <text x={sx(houseX + 1) + 10} y={sy(houseY / 2) + 3} stroke="none" fontSize={7}>
          {fmtFt(houseY)}
        </text>
        <line x1={sx(36)} y1={sy(houseY + HD)} x2={sx(36)} y2={sy(ZD)} strokeDasharray="2 2" />
        <text x={sx(36) + 10} y={sy((houseY + HD + ZD) / 2) + 3} stroke="none" fontSize={7}>
          {fmtFt(ZD - houseY - HD)}
        </text>
        <line x1={sx(houseX + HW)} y1={sy(houseY + 6)} x2={sx(ZW)} y2={sy(houseY + 6)} strokeDasharray="2 2" />
        <text x={sx(houseX + HW + (ZW - houseX - HW) / 2)} y={sy(houseY + 6) - 3} stroke="none" fontSize={7}>
          {fmtFt(ZW - houseX - HW)}
        </text>
      </g>

      <g transform={`translate(${width - 22} ${M - 26})`} fill="#374151" stroke="#374151">
        <line x1={0} y1={14} x2={0} y2={-8} strokeWidth={1.2} />
        <polygon points="-4,-4 0,-10 4,-4" stroke="none" />
        <text x={0} y={24} fontSize={8} textAnchor="middle" stroke="none">
          N
        </text>
      </g>
    </svg>
  );
}
