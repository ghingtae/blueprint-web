// 그림의 폭과 높이를 적어 둔다. 그림이 늦게 떠도 자리를 미리 비워, 읽던 글이 밀리지 않게 한다.
// npm run content 가 함께 돌린다. 따로 돌리려면: node scripts/figure-sizes.ts
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const FOLDER = "public/figures";

const READERS: Record<string, (file: Buffer) => (number | undefined)[]> = {
  svg(file) {
    const tag = /<svg[^>]*>/.exec(file.toString("utf8"))?.[0] ?? "";
    return ["width", "height"].map((side) => Number(new RegExp(` ${side}="(\\d+)"`).exec(tag)?.[1]));
  },
  png: (file) => [file.readUInt32BE(16), file.readUInt32BE(20)],
  // 조각(marker)을 건너뛰며 크기가 적힌 SOF 조각을 찾는다.
  jpg(file) {
    for (let at = 2; at < file.length; at += 2 + file.readUInt16BE(at + 2)) {
      const marker = file.readUInt8(at + 1);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [file.readUInt16BE(at + 7), file.readUInt16BE(at + 5)];
    }
    return [];
  },
};

export function figureSizes() {
  const sizes = readdirSync(FOLDER)
    .toSorted()
    .filter((name) => !name.startsWith("."))
    .map((name) => {
      const [width = 0, height = 0] = READERS[name.split(".").at(-1) ?? ""]?.(readFileSync(`${FOLDER}/${name}`)) ?? [];
      if (!(width > 0 && height > 0)) throw new Error(`${name} 의 크기를 읽지 못했습니다`);
      return [name, { width, height }] as const;
    });
  return Object.fromEntries(sizes);
}

export function writeFigureSizes() {
  writeFileSync("src/handbook/adapter/inbound/figureSizes.json", `${JSON.stringify(figureSizes(), null, 2)}\n`);
}

if (import.meta.main) writeFigureSizes();
