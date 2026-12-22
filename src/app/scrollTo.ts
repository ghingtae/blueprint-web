export type Destination = { y: number } | { id: string };

const GIVE_UP = 5_000;
const SETTLED = 1_000;
const USER_MOVES = ["wheel", "touchstart", "keydown", "pointerdown"];

let stop = () => {};

function reach(destination: Destination): boolean {
  if ("id" in destination) {
    const target = document.getElementById(destination.id);
    target?.scrollIntoView();
    return target !== null;
  }
  scrollTo(0, destination.y);
  return Math.abs(scrollY - destination.y) < 2;
}

/** 글과 그림은 늦게 채워진다. 목적지에 닿을 때까지, 닿은 뒤에는 화면이 자리 잡을 때까지 맞춘다. 사람이 움직이면 그만둔다. */
export function scrollToDestination(destination: Destination) {
  stop();
  let deadline = Date.now() + GIVE_UP;
  let reached = false;
  const adjust = () => {
    if (Date.now() > deadline) return stop();
    if (reach(destination) && !reached) {
      reached = true;
      deadline = Date.now() + SETTLED;
    }
  };
  const observer = new ResizeObserver(adjust);
  stop = () => {
    observer.disconnect();
    for (const type of USER_MOVES) removeEventListener(type, stop);
    stop = () => {};
  };
  for (const type of USER_MOVES) addEventListener(type, stop, { passive: true });
  adjust();
  observer.observe(document.body);
}
