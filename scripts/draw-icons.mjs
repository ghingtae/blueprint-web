// 파비콘을 src/app/icons/ 에 쓴다. 살짝 돌린 2×2×2 큐브의 뼈대다. 어느 글에서나 검은색 하나다.
// 청사진처럼 안쪽을 지나는 줄까지 27줄을 모두 그린다. 앞은 굵고 진하게, 안쪽과 뒤는 가늘고 흐리게 그려 속이 비어 보이게 한다.
// 두 장이다. black.svg 는 원 안의 큐브, black-bare.svg 는 원 없이 꽉 찬 큐브다.
// 글 화면의 이름 앞에도 같은 큐브를 쓴다. src/shared/ui/cube.svg 는 그 모양이고, 색은 theme.css 의 .cube 가 글자색으로 칠한다.
// 사용법: node scripts/draw-icons.mjs
// HTML 에 적는 PNG 는 맥에서 만든다: sips -s format png -z 128 128 src/app/icons/black.svg --out public/icons/black-frame.png
// 홈 화면 아이콘은 이렇게 만든다: sips -s format png -z 180 180 src/app/icons/touch.svg --out public/icons/touch-frame.png
import { mkdirSync, writeFileSync } from "node:fs";

/** theme.css 의 --sheet 와 같은 색이다. */
const BLACK = "#131a26";
const WHITE = "#ffffff";

const TURN = (24 * Math.PI) / 180;
const TILT = (22 * Math.PI) / 180;

function project([x, y, z]) {
  const depth = z * Math.cos(TURN) - x * Math.sin(TURN);
  return [x * Math.cos(TURN) + z * Math.sin(TURN), depth * Math.sin(TILT) - y * Math.cos(TILT)];
}

const STEPS = [-1, 0, 1];
const farthest = Math.max(...[-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => Math.hypot(...project([x, y, z]))))));

/** 축 하나를 따라가는 줄. 나머지 두 축의 자리가 모서리인지, 면의 가운데인지, 큐브의 가운데인지로 나눈다. */
const LINES = [0, 1, 2].flatMap((axis) =>
  STEPS.flatMap((a) =>
    STEPS.map((b) => {
      const at = (along) => [a, b].toSpliced(axis, 0, along);
      const [x, y, z] = at(0);
      // 보이는 세 면: 왼쪽(x = -1), 위(y = 1), 앞(z = 1).
      const front = x === -1 || y === 1 || z === 1;
      const middles = [a, b].filter((step) => step === 0).length;
      const kind = middles === 2 ? "core" : middles === 1 ? (front ? "seam" : "backSeam") : front ? "edge" : "backEdge";
      return { from: at(-1), to: at(1), kind };
    }),
  ),
);

/** 먼저 그린 것이 뒤에 깔린다. */
const STROKES = [
  { kind: "backEdge", width: 2, opacity: 0.6 },
  { kind: "backSeam", width: 1.5, opacity: 0.45 },
  { kind: "core", width: 1.5, opacity: 0.6 },
  { kind: "seam", width: 2, opacity: 0.85 },
  { kind: "edge", width: 3.2, opacity: 1 },
];

/** reach 는 폭 64 인 그림의 가운데에서 가장 먼 꼭짓점까지의 거리다. */
function lines(kind, reach) {
  const point = (p) => project(p).map((v) => (32 + (v * reach) / farthest).toFixed(2)).join(" ");
  return LINES.filter((line) => line.kind === kind)
    .map((line) => `M${point(line.from)}L${point(line.to)}`)
    .join("");
}

const frame = (reach, weight = 1) =>
  STROKES.map(({ kind, width, opacity }) => `<path stroke-width="${(width * weight).toFixed(2)}" opacity="${opacity}" d="${lines(kind, reach)}"/>`).join("");

const BARE_REACH = 30;
const BARE = frame(BARE_REACH);
const IN_CIRCLE = frame(24, 0.75);
const svg = (content) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${content}</svg>\n`;
const drawn = (stroke, content) => `<g class="cube" fill="none" stroke="${stroke}" stroke-linecap="round">${content}</g>`;

// 어두운 모드의 탭 줄에서는 검은 큐브를 흰색으로 그린다. 시크릿 창은 밝은 모드에서도 탭 줄이 어둡고 그것을 알 길이 없다.
// 그때도 윤곽은 보이도록 바깥 줄에 흰 테를 두른다. 밝은 탭 줄에서는 테가 보이지 않는다.
const ON_ANY_TAB =
  `<style>@media (prefers-color-scheme: dark) { .cube { stroke: ${WHITE} } .rim { display: none } }</style>` +
  `<path class="rim" fill="none" stroke="${WHITE}" stroke-width="5.4" stroke-linecap="round" d="${lines("edge", BARE_REACH)}"/>`;

mkdirSync("src/app/icons", { recursive: true });
const DISC = `<circle cx="32" cy="32" r="30.5" fill="${BLACK}" stroke="#cfd5dc" stroke-width="3"/>`;
writeFileSync("src/app/icons/black.svg", svg(DISC + drawn(WHITE, IN_CIRCLE)));
writeFileSync("src/app/icons/black-bare.svg", svg(ON_ANY_TAB + drawn(BLACK, BARE)));
writeFileSync("src/app/icons/touch.svg", svg(`<path fill="${BLACK}" d="M0 0h64v64H0z"/>${drawn(WHITE, IN_CIRCLE)}`));
writeFileSync("src/shared/ui/cube.svg", svg(drawn("#000", BARE)));
