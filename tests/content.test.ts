import { globSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LAYERS } from "@/architecture/domain/place";
import { filesIn, LANGUAGES } from "@/architecture/domain/structure";
import { loadExplorer } from "@/architecture/infrastructure/assembly";
import { CONTENTS, pageSlug, resolveLink } from "@/handbook/domain/page";
import { QUESTIONS } from "@/handbook/domain/question";
import { handbook } from "@/handbook/infrastructure/assembly";

describe("구조 탐색기", () => {
  it.each(LANGUAGES)("%s 문서에서 다섯 계층의 코드를 모두 읽는다", async (language) => {
    const { structure } = await loadExplorer(language);
    for (const layer of LAYERS) expect(filesIn(structure, layer), layer).not.toHaveLength(0);
    expect(filesIn(structure, "app")).not.toHaveLength(0);
    for (const file of structure.files) expect(file.note || file.name.match(/toml|lib\.rs/), file.path).toBeTruthy();
  });
});

describe("책", () => {
  const slugs = CONTENTS.flatMap((group) => group.pages.map((page) => page.slug));

  it.each(slugs)("%s 를 읽고, 다른 글로 가는 링크가 모두 있는 글을 가리킨다", async (slug) => {
    const page = await handbook.readPage(slug);
    expect(page?.title).toBeTruthy();
    for (const [, href = ""] of page?.markdown.matchAll(/\]\(([^)\s]+)\)/g) ?? []) {
      const target = resolveLink(slug, href);
      if (target) expect([...slugs, "index"], href).toContain(target.slug);
    }
  });

  it.each(QUESTIONS)("질문 “$question”의 근거 절이 있다", async ({ source }) => {
    const page = await handbook.readPage(source.slug);
    expect(page?.sections.map((section) => section.id)).toContain(source.section);
  });

  it("제목에 낱말이 있는 절이 먼저 나온다", async () => {
    const [first] = await handbook.search("의존성 역전");
    expect(first?.sectionTitle).toContain("의존성 역전");
  });

  it.each([
    ["blue", "azure"],
    ["orange", "vermilion"],
  ])("%s 파비콘의 바탕은 theme.css 의 --%s 이다", (icon, name) => {
    const color = readFileSync("src/shared/ui/theme.css", "utf8").match(new RegExp(`--${name}: (#\\w+)`))?.[1];
    expect(color).toBeTruthy();
    expect(readFileSync(`src/app/icons/${icon}.svg`, "utf8")).toContain(`fill="${color}"`);
    expect(readFileSync(`src/app/icons/${icon}-bare.svg`, "utf8")).toContain(`stroke="${color}"`);
  });

  it("폴더 주소는 그 폴더의 첫 글이다", () => {
    expect(pageSlug("languages")).toBe("languages/index");
    expect(pageSlug("languages/rust")).toBe("languages/rust");
    expect(pageSlug("no/such")).toBe("no/such");
  });

  it("없는 글은 null 이다", async () => {
    expect(await handbook.readPage("no/such")).toBeNull();
  });
});

describe("픽셀 글꼴", () => {
  it("화면 코드와 규칙 제목에 쓰는 한글이 모두 들어 있다", () => {
    const kept = new Set(readFileSync("src/shared/ui/fonts/characters.txt", "utf8"));
    const written = [...globSync("src/**/*.{ts,tsx}"), "content/rules.toml"].map((path) => readFileSync(path, "utf8")).join("");
    const missing = [...new Set(written.match(/[가-힣]/g))].filter((char) => !kept.has(char));
    expect(missing, "scripts/subset-fonts.py 를 다시 돌린다").toEqual([]);
  });
});
