import { useId } from "react";
import { dotPath } from "@/shared/ui/dither";

const CELL = 4;
const TILE = { x: 0, y: 0, w: 8 * CELL, h: 40 * CELL };
const DOTS = dotPath(TILE, CELL, (_, down) => 1.35 - down * 1.2);

/** 한 줄의 큰 글자. 아래로 갈수록 점으로 흩어진다. width 는 글자가 차지할 폭이고, 화면에는 부모 폭에 맞춰 그린다. */
export function DitherText({ text, width, className }: { text: string; width: number; className?: string }) {
  const dots = useId();
  return (
    <svg className={className} viewBox={`0 0 ${width} ${TILE.h}`} aria-hidden="true">
      <pattern id={dots} width={TILE.w} height={TILE.h} patternUnits="userSpaceOnUse">
        <path d={DOTS} fill="currentColor" shapeRendering="crispEdges" />
      </pattern>
      <text x="0" y={TILE.h * 0.76} textLength={width} fill={`url(#${dots})`}>
        {text}
      </text>
    </svg>
  );
}
