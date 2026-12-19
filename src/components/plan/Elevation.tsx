import { HOUSE, fmtFt } from "@/lib/plan";

const S = 8; // px per foot
const M = 40;

export function FrontElevation() {
  const W = HOUSE.width;
  const fh = HOUSE.floorHeight;
  const wallTop = fh * 2;
  const eave = wallTop + 0.5;
  const ov = HOUSE.eaveOverhang;
  const rise = (W / 2 + ov) * Math.tan((HOUSE.roofPitchDeg * Math.PI) / 180);
  const ridge = eave + rise;
  const width = M * 2 + (W + ov * 2) * S + 50;
  const height = M * 2 + ridge * S;
  const sx = (x: number) => M + (x + ov) * S;
  const sz = (z: number) => M + (ridge - z) * S;

  const win = (x: number, z: number, w: number, h: number, key: string) => (
    <g key={key}>
      <rect x={sx(x)} y={sz(z + h)} width={w * S} height={h * S} fill="#dbeafe" stroke="#1f2937" strokeWidth={1} />
      <line x1={sx(x + w / 2)} y1={sz(z + h)} x2={sx(x + w / 2)} y2={sz(z)} stroke="#1f2937" strokeWidth={0.6} />
      <line x1={sx(x)} y1={sz(z + h / 2)} x2={sx(x + w)} y2={sz(z + h / 2)} stroke="#1f2937" strokeWidth={0.6} />
    </g>
  );

  const balusters = [];
  for (let x = 16; x <= 26; x += 0.5) {
    balusters.push(<line key={x} x1={sx(x)} y1={sz(fh + 0.75)} x2={sx(x)} y2={sz(fh + 3.5)} stroke="#4b5563" strokeWidth={0.6} />);
  }

  const tiles = [];
  for (let z = eave + 1; z < ridge; z += 1) {
    const t = (z - eave) / rise;
    const half = (W / 2 + ov) * (1 - t);
    tiles.push(<line key={z} x1={sx(W / 2 - half)} y1={sz(z)} x2={sx(W / 2 + half)} y2={sz(z)} stroke="#7f1d1d" strokeWidth={0.5} opacity={0.5} />);
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="Front elevation">
      <rect width={width} height={height} fill="#fff" />
      {/* ground */}
      <line x1={M - 20} y1={sz(0)} x2={width - 20} y2={sz(0)} stroke="#111827" strokeWidth={2} />
      <text x={M - 18} y={sz(0) + 11} fontSize={7} fill="#6b7280">
        GL
      </text>
      {/* walls */}
      <rect x={sx(0)} y={sz(wallTop)} width={W * S} height={wallTop * S} fill="#f5efe6" stroke="#1f2937" strokeWidth={1.2} />
      <rect x={sx(0)} y={sz(1.5)} width={W * S} height={1.5 * S} fill="#a8a29e" stroke="#1f2937" strokeWidth={0.8} />
      <rect x={sx(0)} y={sz(fh + 0.75)} width={W * S} height={0.75 * S} fill="#d6d3d1" stroke="#1f2937" strokeWidth={0.6} />
      {/* roof */}
      <polygon points={`${sx(-ov)},${sz(eave)} ${sx(W + ov)},${sz(eave)} ${sx(W / 2)},${sz(ridge)}`} fill="#b91c1c" stroke="#1f2937" strokeWidth={1.2} />
      {tiles}
      <rect x={sx(-ov)} y={sz(eave)} width={(W + ov * 2) * S} height={0.5 * S} fill="#fff" stroke="#1f2937" strokeWidth={0.8} />
      {/* ground floor openings */}
      {win(3, 3, 8, 4, "living")}
      {win(15, 4, 2, 3, "foyer")}
      {win(24, 3, 3, 4, "foyer2")}
      <rect x={sx(19)} y={sz(7)} width={3 * S} height={7 * S} fill="#7c4a1e" stroke="#1f2937" strokeWidth={1} />
      <circle cx={sx(21.5)} cy={sz(3.5)} r={1.5} fill="#1f2937" />
      {/* porch columns and slab */}
      <rect x={sx(15.5)} y={sz(fh + 0.75)} width={11 * S} height={0.75 * S} fill="#d6d3d1" stroke="#1f2937" strokeWidth={0.8} />
      <rect x={sx(15.6)} y={sz(fh)} width={0.8 * S} height={fh * S} fill="#e7e5e4" stroke="#1f2937" strokeWidth={0.8} />
      <rect x={sx(25.6)} y={sz(fh)} width={0.8 * S} height={fh * S} fill="#e7e5e4" stroke="#1f2937" strokeWidth={0.8} />
      {/* balcony railing */}
      {balusters}
      <line x1={sx(15.5)} y1={sz(fh + 3.5)} x2={sx(26.5)} y2={sz(fh + 3.5)} stroke="#1f2937" strokeWidth={1.4} />
      {/* first floor openings */}
      {win(3, 13, 8, 4, "master")}
      {win(14.5, 13, 2.5, 4, "lounge")}
      {win(25, 13, 2, 4, "landing")}
      <rect x={sx(18)} y={sz(17.5)} width={3 * S} height={6.75 * S} fill="#dbeafe" stroke="#1f2937" strokeWidth={1} />
      <line x1={sx(19.5)} y1={sz(17.5)} x2={sx(19.5)} y2={sz(fh + 0.75)} stroke="#1f2937" strokeWidth={0.6} />
      {/* height dimensions */}
      <g stroke="#374151" strokeWidth={0.8} fill="#374151" fontSize={7.5} textAnchor="middle">
        {[
          [0, fh, fmtFt(fh)],
          [fh, wallTop, fmtFt(fh)],
          [wallTop, ridge, fmtFt(ridge - wallTop)],
        ].map(([a, b, label]) => (
          <g key={String(label) + a}>
            <line x1={sx(W + ov) + 16} y1={sz(Number(a))} x2={sx(W + ov) + 16} y2={sz(Number(b))} />
            <line x1={sx(W + ov) + 12} y1={sz(Number(a))} x2={sx(W + ov) + 20} y2={sz(Number(a))} />
            <line x1={sx(W + ov) + 12} y1={sz(Number(b))} x2={sx(W + ov) + 20} y2={sz(Number(b))} />
            <text transform={`translate(${sx(W + ov) + 26} ${sz((Number(a) + Number(b)) / 2)}) rotate(-90)`} stroke="none">
              {label}
            </text>
          </g>
        ))}
        <text transform={`translate(${sx(W + ov) + 40} ${sz(ridge / 2)}) rotate(-90)`} stroke="none" fontWeight={600}>
          {fmtFt(ridge)} to ridge
        </text>
        <line x1={sx(0)} y1={height - 14} x2={sx(W)} y2={height - 14} />
        <line x1={sx(0)} y1={height - 18} x2={sx(0)} y2={height - 10} />
        <line x1={sx(W)} y1={height - 18} x2={sx(W)} y2={height - 10} />
        <text x={sx(W / 2)} y={height - 17} stroke="none" fontWeight={600}>
          {fmtFt(W)}
        </text>
      </g>
    </svg>
  );
}
