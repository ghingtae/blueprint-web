// 파비콘을 src/app/icons/ 에 쓴다. 살짝 돌린 2×2 큐브의 뼈대이고 색만 다르다.
// 색마다 두 장이다. <색>.svg 는 원 안의 큐브, <색>-bare.svg 는 원 없이 꽉 찬 큐브다.
// 색은 theme.css 의 --azure, --vermilion, --on-color 를 읽는다. 검은색은 어두운 바탕(--sheet)과 같다.
// 사용법: node scripts/draw-icons.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const theme = readFileSync("src/shared/ui/theme.css", "utf8");
const color = (name) => theme.match(new RegExp(`--${name}: (#\\w{6});`))[1];
const BLACK = "#131a26";
const COLORS = {
  blue: { circle: color("azure"), cube: color("on-color"), bare: color("azure") },
  orange: { circle: color("vermilion"), cube: "#ffffff", bare: color("vermilion") },
  black: { circle: BLACK, cube: "#ffffff", bare: BLACK, bareOnDark: "#ffffff" },
};

const CELLS = 2;
const TURN = Math.PI / 6;
const TILT = Math.PI / 6;

function project([x, y, z]) {
  const depth = z * Math.cos(TURN) - x * Math.sin(TURN);
  return [x * Math.cos(TURN) + z * Math.sin(TURN), depth * Math.sin(TILT) - y * Math.cos(TILT)];
}

const farthest = Math.max(...[-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => Math.hypot(...project([x, y, z]))))));
// 보이는 세 면: 왼쪽(x = -1), 위(y = 1), 앞(z = 1).
const FACES = [(a, b) => [-1, a, b], (a, b) => [a, 1, b], (a, b) => [a, b, 1]];
const EDGES = [-1, 1];
const SEAMS = Array.from({ length: CELLS - 1 }, (_, i) => -1 + (2 * (i + 1)) / CELLS);

/** reach 는 폭 64 인 그림의 가운데에서 가장 먼 꼭짓점까지의 거리다. */
function cube({ reach, edge, seam }) {
  const point = (p) => project(p).map((v) => (32 + (v * reach) / farthest).toFixed(2)).join(" ");
  const lines = (steps) =>
    FACES.flatMap((face) => steps.flatMap((s) => [[face(s, -1), face(s, 1)], [face(-1, s), face(1, s)]]))
      .map(([from, to]) => `M${point(from)}L${point(to)}`)
      .join("");
  return `<path stroke-width="${seam}" d="${lines(SEAMS)}"/><path stroke-width="${edge}" d="${lines(EDGES)}"/>`;
}

const IN_CIRCLE = cube({ reach: 22, edge: 2.2, seam: 1.7 });
const BARE = cube({ reach: 30, edge: 4, seam: 3 });
const svg = (content) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${content}</svg>\n`;

mkdirSync("src/app/icons", { recursive: true });
for (const [name, { circle, cube: line, bare, bareOnDark }] of Object.entries(COLORS)) {
  writeFileSync(
    `src/app/icons/${name}.svg`,
    svg(`<circle cx="32" cy="32" r="32" fill="${circle}"/><g fill="none" stroke="${line}" stroke-linecap="round">${IN_CIRCLE}</g>`),
  );
  const dark = bareOnDark ? `<style>@media (prefers-color-scheme: dark){g{stroke:${bareOnDark}}}</style>` : "";
  writeFileSync(`src/app/icons/${name}-bare.svg`, svg(`${dark}<g fill="none" stroke="${bare}" stroke-linecap="round">${BARE}</g>`));
}
