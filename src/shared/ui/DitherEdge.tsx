import { useId } from "react";
import { dotPath } from "@/shared/ui/dither";

const CELL = 4;
const TILE = { x: 0, y: 0, w: 8 * CELL, h: 24 * CELL };
const DOTS = dotPath(TILE, CELL, (_, down) => 1 - down);

/** 위쪽 면의 색이 아래로 갈수록 점으로 흩어진다. 점의 색은 글자색이다. */
export function DitherEdge({ className }: { className?: string }) {
  const dots = useId();
  return (
    <svg className={className} width="100%" height={TILE.h} shapeRendering="crispEdges" aria-hidden="true">
      <pattern id={dots} width={TILE.w} height={TILE.h} patternUnits="userSpaceOnUse">
        <path d={DOTS} fill="currentColor" />
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${dots})`} />
    </svg>
  );
}
