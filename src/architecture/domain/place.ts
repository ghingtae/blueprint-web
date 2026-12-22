export const LAYERS = ["domain", "application", "inbound", "outbound", "infrastructure"] as const;
export type Layer = (typeof LAYERS)[number];

export const PLACES = [...LAYERS, "app", "sharedUi", "core", "otherContext"] as const;
export type Place = (typeof PLACES)[number];

export function isLayer(place: Place): place is Layer {
  return LAYERS.some((layer) => layer === place);
}

/** 소스 루트 아래의 경로가 어느 자리에 속하는지 정한다. 자리가 아니면 null 이다. */
export function placeOf(path: string): Place | null {
  const [top, second, third] = path.split("/");
  if (top === "app" || top === "core") return top;
  if (top === "shared") return second === "ui" ? "sharedUi" : null;
  if (second === "adapter") return third === "inbound" || third === "outbound" ? third : null;
  if (second === "domain" || second === "application" || second === "infrastructure") return second;
  return null;
}
