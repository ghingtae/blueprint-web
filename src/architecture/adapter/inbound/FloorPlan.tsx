import type { KeyboardEvent } from "react";
import { judgementLabel, PLACE_TEXT } from "@/architecture/adapter/inbound/placeText";
import { DRAWING_ORDER, type Point, ROOMS, wayBetween } from "@/architecture/adapter/inbound/planGeometry";
import { judge } from "@/architecture/domain/dependency";
import { PLACES, type Place } from "@/architecture/domain/place";
import { filesIn, type Structure } from "@/architecture/domain/structure";
import { dotPath } from "@/shared/ui/dither";

// 막힌 방에 찍는 점. 글자가 있는 위쪽은 비우고 아래로 갈수록 촘촘하다.
const DOTS = new Map(
  PLACES.map((place) => {
    const { x, y, w, h } = ROOMS[place];
    const text = h > 100 ? 80 : 0;
    return [place, dotPath({ x, y: y + text, w, h: h - text }, 4, (across, down) => (text ? down * 0.5 : (across - 0.3) * 0.5))];
  }),
);

const pathOf = (points: Point[]) => points.map(({ x, y }, index) => `${index ? "L" : "M"}${x} ${y}`).join("");

const PIXEL = 3;
const pixels = (rows: string[]) =>
  rows.flatMap((row, y) => [...row].map((dot, x) => (dot === "#" ? `M${x * PIXEL} ${y * PIXEL}h${PIXEL}v${PIXEL}h-${PIXEL}z` : ""))).join("");
const ARROW = pixels(["#...", "##..", "###.", "####", "###.", "##..", "#..."]);
const CROSS = pixels(["#...#", ".#.#.", "..#..", ".#.#.", "#...#"]);

export function FloorPlan(props: {
  structure: Structure;
  from: Place;
  to: Place | null;
  onPoint: (place: Place) => void;
}) {
  const { structure, from, to, onPoint } = props;
  const judgement = to ? judge(from, to) : null;
  const line = to && judgement && wayBetween(from, to, judgement.kind === "blocked");
  const start = line?.[0];
  const end = line?.at(-1);

  const press = (place: Place) => (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onPoint(place);
  };

  return (
    <svg className="plan" viewBox="10 8 980 402" role="group" aria-label={`${structure.context} 업무의 평면도`}>
      <defs>
        <marker id="arrow" viewBox="0 0 12 21" refX="12" refY="10.5" markerWidth="10" markerHeight="17.5" markerUnits="userSpaceOnUse" orient="auto">
          <path d={ARROW} shapeRendering="crispEdges" />
        </marker>
      </defs>
      {DRAWING_ORDER.map((place) => {
        const { x, y, w, h } = ROOMS[place];
        const verdict = judge(from, place);
        const files = filesIn(structure, place).filter((file) => !file.name.endsWith(".toml"));
        const title = place === "infrastructure" ? `${structure.context}/infrastructure` : PLACE_TEXT[place].folder;
        const shown = files.slice(0, place === "application" ? 1 : place === "domain" ? 2 : 3);
        // 화면이 좁을수록 글자가 방에 견줘 커진다. 그때도 벽을 넘지 않는 길이다. app 방은 다른 방보다 좁다.
        const longest = place === "app" ? 16 : 20;
        return (
          <g
            key={place}
            className={`room room-${verdict.kind}`}
            data-pointed={place === to || undefined}
            role="button"
            tabIndex={0}
            aria-pressed={place === to}
            aria-label={`${title}, ${judgementLabel(verdict)}`}
            onClick={() => onPoint(place)}
            onKeyDown={press(place)}
          >
            <rect className="floor" x={x} y={y} width={w} height={h} />
            {verdict.kind === "blocked" && <path className="dots" d={DOTS.get(place)} />}
            <text className="room-name" x={x + 12} y={y + 25}>
              {title}
            </text>
            <text className="room-verdict" x={x + 12} y={y + 44}>
              {judgementLabel(verdict)}
            </text>
            {place !== "infrastructure" &&
              h >= 100 &&
              shown.map((file, index) => (
                <text key={file.path} className="room-file" x={x + 12} y={y + 68 + index * 18}>
                  {file.name.length > longest ? `${file.name.slice(0, longest - 3)}…` : file.name}
                </text>
              ))}
          </g>
        );
      })}
      {line && start && end && judgement && (
        <g className={`route route-${judgement.kind}`} shapeRendering="crispEdges" aria-hidden="true">
          <path className="route-line" d={pathOf(line)} markerEnd={judgement.kind === "blocked" ? undefined : "url(#arrow)"} />
          <rect x={start.x - 4.5} y={start.y - 4.5} width="9" height="9" />
          {judgement.kind === "blocked" && (
            <g transform={`translate(${end.x - 7.5} ${end.y - 7.5})`}>
              <rect x="-3" y="-3" width="21" height="21" />
              <path className="route-stop" d={CROSS} />
            </g>
          )}
        </g>
      )}
    </svg>
  );
}
