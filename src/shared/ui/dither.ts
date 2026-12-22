// 8x8 순서 디더링(Bayer). 밝기가 칸마다 다른 문턱을 넘으면 점을 찍는다.
const BAYER = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

/** brightness 는 0(점 없음)에서 1(빈틈없음)이다. */
export function hasDot(column: number, row: number, brightness: number): boolean {
  return brightness > ((BAYER[row % 8]?.[column % 8] ?? 0) + 0.5) / 64;
}

/** 넓이를 cell 크기의 칸으로 나눠 점을 찍은 SVG path 를 돌려준다. brightness 는 칸 한가운데의 비율(0~1) 자리를 받는다. */
export function dotPath(
  area: { x: number; y: number; w: number; h: number },
  cell: number,
  brightness: (across: number, down: number) => number,
): string {
  const columns = Math.floor(area.w / cell);
  const rows = Math.floor(area.h / cell);
  let path = "";
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      if (!hasDot(column, row, brightness((column + 0.5) / columns, (row + 0.5) / rows))) continue;
      path += `M${area.x + column * cell} ${area.y + row * cell}h${cell}v${cell}h-${cell}z`;
    }
  }
  return path;
}
