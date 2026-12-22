import type { KeyboardEvent } from "react";
import { judgementLabel, PLACE_TEXT } from "@/architecture/adapter/inbound/placeText";
import { judge } from "@/architecture/domain/dependency";
import { PLACES, type Place } from "@/architecture/domain/place";
import { filesIn, type Structure } from "@/architecture/domain/structure";
import { dotPath } from "@/shared/ui/dither";

type Room = { x: number; y: number; w: number; h: number };

// 업무 하나가 집 한 채다. 안쪽 방일수록 바깥을 모른다. 뒤에 그리는 방이 앞의 방 위에 놓인다.
const ROOMS: Record<Place, Room> = {
  app: { x: 10, y: 10, w: 140, h: 316 },
  infrastructure: { x: 174, y: 10, w: 652, h: 316 },
  inbound: { x: 192, y: 76, w: 186, h: 236 },
  application: { x: 402, y: 76, w: 196, h: 236 },
  domain: { x: 416, y: 176, w: 168, h: 112 },
  outbound: { x: 622, y: 76, w: 186, h: 236 },
  otherContext: { x: 850, y: 10, w: 140, h: 316 },
  sharedUi: { x: 10, y: 350, w: 368, h: 58 },
  core: { x: 402, y: 350, w: 588, h: 58 },
};
const DRAWING_ORDER: Place[] = ["infrastructure", "application", ...PLACES.filter((p) => p !== "infrastructure" && p !== "application")];

// 막힌 방에 찍는 점. 글자가 있는 위쪽은 비우고 아래로 갈수록 촘촘하다.
const DOTS = new Map(
  PLACES.map((place) => {
    const { x, y, w, h } = ROOMS[place];
    const text = h > 100 ? 80 : 0;
    return [place, dotPath({ x, y: y + text, w, h: h - text }, 4, (across, down) => (text ? down * 0.5 : (across - 0.3) * 0.5))];
  }),
);

type Point = { x: number; y: number };

function contains(outer: Room, inner: Room): boolean {
  return outer.x <= inner.x && outer.y <= inner.y && outer.x + outer.w >= inner.x + inner.w && outer.y + outer.h >= inner.y + inner.h;
}

// 파일 이름을 가리지 않고 옆방으로 건너가는 높이. domain 아래와 application 바닥 사이다.
const CORRIDOR_Y = 300;

/** 방 안에서 화살표가 닿는 점. 안팎으로 겹친 방은 이름이 없는 오른쪽에서 위아래로 잇는다. */
function contact(room: Room, other: Room): Point {
  if (contains(room, other)) return { x: other.x + other.w - 14, y: room.y + 40 };
  if (contains(other, room)) return { x: room.x + room.w - 14, y: room.y + 32 };
  const wraps = Object.values(ROOMS).some((inner) => inner !== room && inner.h > 200 && contains(room, inner));
  // 화살촉이 테두리에 겹치지 않을 만큼 들어간다.
  const insetX = wraps ? 26 : room.w > 300 ? 130 : 30;
  const insetY = wraps ? 7 : room.h < 100 ? 32 : 12;
  const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
  return {
    x: clamp(other.x + other.w / 2, room.x + insetX, room.x + room.w - insetX),
    y: clamp(other.y > CORRIDOR_Y ? other.y + other.h / 2 : CORRIDOR_Y, room.y + insetY, room.y + room.h - insetY),
  };
}

// 위쪽 방들과 아래쪽 방들 사이의 복도.
const HALL_Y = 338;

/** 길은 가로세로로만 간다. */
function route(from: Room, to: Room): Point[] {
  const start = contact(from, to);
  const end = contact(to, from);
  if (start.x === end.x || start.y === end.y) return [start, end];
  return [start, { x: start.x, y: HALL_Y }, { x: end.x, y: HALL_Y }, end];
}

/** 두 방을 가르는 벽 가운데 길이 마지막으로 만나는 곳까지만 남긴다. 막힌 길은 그 벽에서 끝난다. */
function untilWall(points: Point[], from: Room, to: Room): Point[] {
  const walls = Object.values(ROOMS).filter((room) => contains(room, from) !== contains(room, to));
  for (let i = points.length - 1; i > 0; i--) {
    const a = points[i - 1] as Point;
    const b = points[i] as Point;
    const crossings = walls
      .flatMap(({ x, y, w, h }) => (a.y === b.y ? [x, x + w].map((wall) => ({ x: wall, y: a.y })) : [y, y + h].map((wall) => ({ x: a.x, y: wall }))))
      .filter((p) => (p.x - a.x) * (p.x - b.x) <= 0 && (p.y - a.y) * (p.y - b.y) <= 0)
      .sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y));
    if (crossings[0]) return [...points.slice(0, i), crossings[0]];
  }
  return points;
}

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
  const way = to && judgement && route(ROOMS[from], ROOMS[to]);
  const line = way && to && judgement?.kind === "blocked" ? untilWall(way, ROOMS[from], ROOMS[to]) : way;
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
                  {file.name.length > 20 ? `${file.name.slice(0, 19)}…` : file.name}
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
