import { describe, expect, it } from "vitest";
import { DRAWING_ORDER, type Point, ROOMS, wayBetween } from "@/architecture/adapter/inbound/planGeometry";
import { PLACES } from "@/architecture/domain/place";

/** 그 점에서 눈에 보이는 방. 나중에 그린 방이 위에 놓인다. */
const roomAt = ({ x, y }: Point) =>
  DRAWING_ORDER.findLast((place) => {
    const room = ROOMS[place];
    return x >= room.x && x <= room.x + room.w && y >= room.y && y <= room.y + room.h;
  });

const pairs = PLACES.flatMap((from) => PLACES.filter((to) => to !== from).map((to) => [from, to] as const));

describe("평면도의 화살표", () => {
  it.each(pairs)("%s 에서 나와 %s 에 닿는다", (from, to) => {
    const way = wayBetween(from, to, false);
    expect(roomAt(way[0] as Point)).toBe(from);
    expect(roomAt(way.at(-1) as Point)).toBe(to);
  });
});
