// 파비콘을 src/app/icons/ 에 쓴다. 살짝 돌린 2×2 큐브의 뼈대이고 색만 다르다.
// 색마다 두 장이다. <색>.svg 는 원 안의 큐브, <색>-bare.svg 는 원 없이 꽉 찬 큐브다.
// 글 화면의 이름 앞에도 같은 큐브를 쓴다. src/shared/ui/cube.svg 는 그 모양이고, 색은 theme.css 의 .cube 가 글자색으로 칠한다.
// 색은 theme.css 의 --azure, --vermilion, --on-color 를 읽는다. 검은색은 어두운 바탕(--sheet)과 같다.
// 사용법: node scripts/draw-icons.mjs
// HTML 에 적는 PNG 는 맥에서 만든다: sips -s format png -z 128 128 src/app/icons/<색>.svg --out public/icons/<색>-cube.png
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const theme = readFileSync("src/shared/ui/theme.css", "utf8");
const color = (name) => theme.match(new RegExp(`--${name}: (#\\w{6});`))[1];
const BLACK = "#131a26";
const COLORS = {
  blue: { circle: color("azure"), cube: color("on-color"), bare: color("azure") },
  orange: { circle: color("vermilion"), cube: "#ffffff", bare: color("vermilion") },
  // 시크릿 창은 밝은 모드에서도 탭 줄이 어둡고, 페이지는 그것을 알 수 없다. 검은색은 밝은 테두리와 흰 칸으로 어디서나 보이게 한다.
  black: { circle: BLACK, cube: "#ffffff", bare: BLACK, ring: "#cfd5dc", faces: "#ffffff" },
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

const pointAt = (reach) => (p) => project(p).map((v) => (32 + (v * reach) / farthest).toFixed(2)).join(" ");

/** reach 는 폭 64 인 그림의 가운데에서 가장 먼 꼭짓점까지의 거리다. */
function cube({ reach, edge, seam }) {
  const point = pointAt(reach);
  const lines = (steps) =>
    FACES.flatMap((face) => steps.flatMap((s) => [[face(s, -1), face(s, 1)], [face(-1, s), face(1, s)]]))
      .map(([from, to]) => `M${point(from)}L${point(to)}`)
      .join("");
  return `<path stroke-width="${seam}" d="${lines(SEAMS)}"/><path stroke-width="${edge}" d="${lines(EDGES)}"/>`;
}

const IN_CIRCLE = cube({ reach: 22, edge: 2.2, seam: 1.7 });
const BARE_REACH = 30;
const BARE = cube({ reach: BARE_REACH, edge: 4, seam: 3 });
const BARE_FACES = FACES.map((face) => `M${[face(-1, -1), face(-1, 1), face(1, 1), face(1, -1)].map(pointAt(BARE_REACH)).join("L")}Z`).join("");
const svg = (content) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${content}</svg>\n`;

mkdirSync("src/app/icons", { recursive: true });
for (const [name, { circle, cube: line, bare, ring, faces }] of Object.entries(COLORS)) {
  writeFileSync(
    `src/app/icons/${name}.svg`,
    svg(`<circle cx="32" cy="32" r="${ring ? 30.5 : 32}" fill="${circle}"${ring ? ` stroke="${ring}" stroke-width="3"` : ""}/><g fill="none" stroke="${line}" stroke-linecap="round">${IN_CIRCLE}</g>`),
  );
  const filled = faces ? `<path fill="${faces}" d="${BARE_FACES}"/>` : "";
  writeFileSync(`src/app/icons/${name}-bare.svg`, svg(`${filled}<g fill="none" stroke="${bare}" stroke-linecap="round">${BARE}</g>`));
}
writeFileSync("src/shared/ui/cube.svg", svg(`<g fill="none" stroke="#000" stroke-linecap="round">${BARE}</g>`));
