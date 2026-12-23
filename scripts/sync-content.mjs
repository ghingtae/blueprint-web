// blueprint 레포의 글과 규칙을 content/ 와 public/ 으로 복사한다. 글은 이 레포에서 고치지 않는다.
// 사용법: npm run content -- <blueprint 레포 경로>
import { cpSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { writeFigureSizes } from "./figure-sizes.ts";

const blueprint = process.argv[2] ?? "../tool-rust-blueprint-bcode";
const docs = join(blueprint, "Docs");
statSync(join(blueprint, "rules/rules.toml"));

rmSync("content", { recursive: true, force: true });
rmSync("public/figures", { recursive: true, force: true });
cpSync(docs, "content", {
  recursive: true,
  filter: (path) => statSync(path).isDirectory() || path.endsWith(".md"),
});
cpSync(join(blueprint, "rules/rules.toml"), "content/rules.toml");
cpSync(join(docs, "methodology/Figures"), "public/figures", { recursive: true });
writeFigureSizes();
