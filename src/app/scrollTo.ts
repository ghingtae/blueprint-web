export type Destination = { y: number } | { id: string };

const GIVE_UP = 60_000;
const SETTLED = 1_000;
const USER_MOVES = ["wheel", "touchstart", "keydown", "pointerdown"];

let stop = () => {};

function reach(destination: Destination): boolean {
  if ("id" in destination) {
    const target = document.getElementById(destination.id);
    if (!target) return false;
    target.scrollIntoView();
    return true;
  }
  scrollTo(0, destination.y);
  return Math.abs(scrollY - destination.y) < 2;
}

/** 키보드로 온 사람이 그 자리부터 이어서 움직이게 한다. */
function focus(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  if (target.tabIndex < 0) target.tabIndex = -1;
  target.focus({ preventScroll: true });
}

/** 글과 그림은 늦게 채워진다. 목적지에 닿을 때까지, 닿은 뒤에는 화면이 자리 잡을 때까지 맞춘다. 사람이 움직이면 그만둔다. */
export function scrollToDestination(destination: Destination) {
  stop();
  const began = performance.now();
  let deadline = Date.now() + GIVE_UP;
  let reached = false;
  const adjust = () => {
    if (Date.now() > deadline) return stop();
    if (reach(destination) && !reached) {
      reached = true;
      deadline = Date.now() + SETTLED;
      if ("id" in destination) focus(destination.id);
    }
  };
  const observer = new ResizeObserver(adjust);
  // 여기로 오게 한 키 입력도 뒤늦게 window 에 닿는다. 그것은 사람이 새로 움직인 것이 아니다.
  const moved = (event: Event) => {
    if (event.timeStamp > began) stop();
  };
  stop = () => {
    observer.disconnect();
    for (const type of USER_MOVES) removeEventListener(type, moved);
    stop = () => {};
  };
  for (const type of USER_MOVES) addEventListener(type, moved, { passive: true });
  adjust();
  observer.observe(document.body);
}
