import { PLACES, type Place } from "@/architecture/domain/place";

type Room = { x: number; y: number; w: number; h: number };

// 업무 하나가 집 한 채다. 안쪽 방일수록 바깥을 모른다. 뒤에 그리는 방이 앞의 방 위에 놓인다.
export const ROOMS: Record<Place, Room> = {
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
export const DRAWING_ORDER: Place[] = ["infrastructure", "application", ...PLACES.filter((p) => p !== "infrastructure" && p !== "application")];

export type Point = { x: number; y: number };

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
  // 화살촉이 테두리에 겹치지 않을 만큼 들어간다. 다른 방을 품은 방은 안쪽 방에 닿기 전의 좁은 틈에 놓는다.
  const insetX = wraps ? 9 : room.w > 300 ? 130 : 30;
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
      .flatMap(({ x, y, w, h }) => {
        if (a.y === b.y) return a.y >= y && a.y <= y + h ? [x, x + w].map((wall) => ({ x: wall, y: a.y })) : [];
        return a.x >= x && a.x <= x + w ? [y, y + h].map((wall) => ({ x: a.x, y: wall })) : [];
      })
      .filter((p) => (p.x - a.x) * (p.x - b.x) <= 0 && (p.y - a.y) * (p.y - b.y) <= 0)
      .sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y));
    if (crossings[0]) return [...points.slice(0, i), crossings[0]];
  }
  return points;
}

/** 두 방을 잇는 길. 막힌 길은 막는 벽에서 끝난다. */
export function wayBetween(from: Place, to: Place, blocked: boolean): Point[] {
  const way = route(ROOMS[from], ROOMS[to]);
  return blocked ? untilWall(way, ROOMS[from], ROOMS[to]) : way;
}
