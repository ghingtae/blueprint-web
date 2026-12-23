/** "#" 하나가 한 칸인 도트 그림. */
export function PixelIcon({ rows, size = 2 }: { rows: readonly string[]; size?: number }) {
  const width = Math.max(...rows.map((row) => row.length));
  const d = rows.flatMap((row, y) => [...row].map((dot, x) => (dot === "#" ? `M${x} ${y}h1v1h-1z` : ""))).join("");
  return (
    <svg width={width * size} height={rows.length * size} viewBox={`0 0 ${width} ${rows.length}`} shapeRendering="crispEdges" aria-hidden="true">
      <path d={d} fill="currentColor" />
    </svg>
  );
}
