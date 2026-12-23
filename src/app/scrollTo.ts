export type Destination = { y: number } | { id: string };

const GIVE_UP = 60_000;
const SETTLED = 1_000;
const USER_MOVES = ["wheel", "touchmove", "keydown", "pointerdown"];
const MOVING_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Tab"]);

let stop = () => {};
let chasing = false;
let settled = true;

/** 지금 위치가 읽던 자리인가. 목적지에 닿았거나 사람이 직접 스크롤했을 때만 그렇다. 누르기만 한 것은 스크롤이 아니다. */
export const isReadingPlace = () => settled;

export function noteScroll() {
  if (!chasing) settled = true;
}

function reach(destination: Destination): boolean {
  if ("id" in destination) {
    const target = document.getElementById(destination.id);
    if (!target) return false;
    // 요약처럼 접어 둔 자리면 펼친다.
    target.closest("details")?.setAttribute("open", "");
    target.scrollIntoView();
    return true;
  }
  scrollTo(0, destination.y);
  return Math.abs(scrollY - destination.y) < 2;
}

const READING_LINE = 140;

/** 화면 위쪽을 지난 마지막 절. 첫 절보다 위에 있으면 없다. */
function readingPlace(): HTMLElement | undefined {
  return [...document.querySelectorAll<HTMLElement>("#main :is(h2, h3, h4, section)[id]")].findLast(
    (place) => place.getBoundingClientRect().top < READING_LINE,
  );
}

/** 키보드로 온 사람이 그 자리부터 이어서 움직이게 한다. */
function focus(target: HTMLElement) {
  if (target.tabIndex < 0) target.tabIndex = -1;
  target.focus({ preventScroll: true });
}

/** 글과 그림은 늦게 채워진다. 목적지에 닿을 때까지, 닿은 뒤에는 화면이 자리 잡을 때까지 맞춘다. 사람이 움직이면 그만둔다. */
export function scrollToDestination(destination: Destination) {
  stop();
  const began = performance.now();
  let deadline = Date.now() + GIVE_UP;
  chasing = true;
  settled = false;
  const adjust = () => {
    if (Date.now() > deadline) return stop();
    if (reach(destination) && !settled) {
      settled = true;
      deadline = Date.now() + SETTLED;
      const place = "id" in destination ? document.getElementById(destination.id) : readingPlace();
      if (place) focus(place);
    }
  };
  const observer = new ResizeObserver(adjust);
  // 여기로 오게 한 키 입력도 뒤늦게 window 에 닿는다. 그것은 사람이 새로 움직인 것이 아니다.
  const moved = (event: Event) => {
    if (event.timeStamp <= began) return;
    if (event instanceof KeyboardEvent && !MOVING_KEYS.has(event.key)) return;
    // 찾아갈 절이 아직 없을 때 화면을 누른 것은 움직인 것이 아니다. 글이 오면 그 절로 간다.
    if (event.type === "pointerdown" && "id" in destination && !settled) return;
    stop();
  };
  stop = () => {
    chasing = false;
    observer.disconnect();
    for (const type of USER_MOVES) removeEventListener(type, moved);
    stop = () => {};
  };
  for (const type of USER_MOVES) addEventListener(type, moved, { passive: true });
  adjust();
  observer.observe(document.body);
}
