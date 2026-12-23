/** id 는 주소가 가리키는 절이다. 돌아온 화면은 y 로 가되, 그 절이 접힌 자리면 똑같이 펼친다. */
export type Destination = { y: number; id?: string } | { id: string };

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

/** 글을 여는 중인 화면에는 #main 이 없다. */
const hasContent = () => document.getElementById("main") !== null;

function reach(destination: Destination): boolean {
  if (!hasContent()) return false;
  const target = destination.id === undefined ? null : document.getElementById(destination.id);
  target?.closest("details")?.setAttribute("open", "");
  if (!("y" in destination)) {
    target?.scrollIntoView();
    return target !== null;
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
      const place = "y" in destination ? readingPlace() : document.getElementById(destination.id);
      if (place) focus(place);
    }
  };
  const observer = new ResizeObserver(adjust);
  // 여기로 오게 한 키 입력도 뒤늦게 window 에 닿는다. 그것은 사람이 새로 움직인 것이 아니다.
  const moved = (event: Event) => {
    if (event.timeStamp <= began) return;
    if (event instanceof KeyboardEvent && !MOVING_KEYS.has(event.key)) return;
    // 글이 오기 전에 화면을 누른 것은 움직인 것이 아니다. 스크롤 막대를 잡은 것(대상이 html)은 움직인 것이다.
    if (event.type === "pointerdown" && !hasContent() && event.target !== document.documentElement) return;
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
