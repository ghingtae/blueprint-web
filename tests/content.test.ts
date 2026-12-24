import { globSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LAYERS } from "@/architecture/domain/place";
import { filesIn, LANGUAGES } from "@/architecture/domain/structure";
import { loadExplorer } from "@/architecture/infrastructure/assembly";
import FIGURE_SIZES from "@/handbook/adapter/inbound/figureSizes.json";
import { slugFromPath } from "@/handbook/adapter/inbound/links";
import { CONTENTS, pageSlug, resolveLink, wholeText } from "@/handbook/domain/page";
import { QUESTIONS } from "@/handbook/domain/question";
import { splitByMatch } from "@/handbook/domain/search";
import { handbook } from "@/handbook/infrastructure/assembly";
import { THEME_KEY } from "@/shared/ui/themeChoice";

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
      if (!target) continue;
      expect([...slugs, "index"], href).toContain(target.slug);
      if (!target.hash) continue;
      const sections = (await handbook.readPage(target.slug))?.sections ?? [];
      expect(sections.flatMap((section) => [section.id, section.bookId]), href).toContain(target.hash);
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

  it("파비콘의 검은색은 theme.css 의 --sheet 이다", () => {
    const color = readFileSync("src/shared/ui/theme.css", "utf8").match(/--sheet: (#\w+)/)?.[1];
    expect(color).toBeTruthy();
    expect(readFileSync("src/app/icons/black.svg", "utf8")).toContain(`fill="${color}"`);
    expect(readFileSync("src/app/icons/black-bare.svg", "utf8")).toContain(`stroke="${color}"`);
  });

  it("첫 절보다 앞에 있는 글도 찾는다", async () => {
    const hits = await handbook.search("폴더를 설명합니다");
    expect(hits.map((hit) => [hit.slug, hit.sectionId])).toContainEqual(["languages/rust", ""]);
  });

  it("원래 책의 절 주소로도 같은 절을 찾는다", async () => {
    const page = await handbook.readPage("languages/rust");
    expect(page?.sections.find((section) => section.bookId === "_2")?.title).toBe("폴더");
    for (const slug of ["methodology/00-prologue", "methodology/01-clean-architecture", "methodology/04-design-system"]) {
      const article = await handbook.readPage(slug);
      expect(article?.sections.find((section) => section.bookId === "_2")?.title, slug).toBe("참고문헌");
    }
  });

  it.each([
    ["/", null],
    ["/index.html", null],
    ["/read/languages/rust", "languages/rust"],
    ["/read/languages/rust.html", "languages/rust"],
    ["/read/languages/", "languages/index"],
    ["/read/%", "%"],
    ["/foo", ""],
  ])("주소 %s 는 글 %s 이다", (path, slug) => {
    expect(slugFromPath(path)).toBe(slug);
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

describe("찾은 낱말 표시", () => {
  const matched = (text: string, query: string) => splitByMatch(text, query).filter((part) => part.matched).map((part) => part.text);

  it("대소문자를 가리지 않고 원래 글자 그대로 나눈다", () => {
    expect(matched("Port 와 port, 포트", "port 포트")).toEqual(["Port", "port", "포트"]);
    expect(splitByMatch("core/types", "core").map((part) => part.text).join("")).toBe("core/types");
  });

  it("정규식 기호와 빈 검색어를 글자로 다룬다", () => {
    expect(matched("a.b(c) axb", "a.b(c)")).toEqual(["a.b(c)"]);
    expect(matched("글", " ")).toEqual([]);
  });
});

describe("찾은 결과의 수", () => {
  it("흔한 낱말로 찾아도 12개까지만 나온다", async () => {
    expect(await handbook.search("다")).toHaveLength(12);
  });
});

describe("차례의 이름", () => {
  it.each(CONTENTS.flatMap((group) => group.pages))("$title 로 찾으면 그 글이 맨 앞에 나온다", async ({ slug, title }) => {
    const hits = await handbook.search(title);
    expect(hits[0]).toMatchObject({ slug, sectionId: "", sectionTitle: title });
    for (const hit of hits) {
      const shown = [hit.sectionTitle, hit.pageTitle, hit.excerpt].flatMap((text) => splitByMatch(text, title));
      expect(shown.some((part) => part.matched), `${hit.slug}#${hit.sectionId}`).toBe(true);
    }
  });
});

it("글 전체 복사에 부제와 요약도 들어 있다", async () => {
  const page = await handbook.readPage("methodology/01-clean-architecture");
  if (!page) throw new Error("글이 없습니다");
  for (const part of [page.title, page.subtitle, page.byline, page.abstract]) {
    expect(part).toBeTruthy();
    expect(wholeText(page)).toContain(part);
  }
});

it("글 이름만 맞으면 글 하나만 나오고, 부제와 요약으로도 찾는다", async () => {
  expect(await handbook.search("0편")).toHaveLength(1);
  expect((await handbook.search("옛이야기"))[0]?.slug).toBe("methodology/00-prologue");
  expect((await handbook.search("코드를 작성하는 시간보다"))[0]?.slug).toBe("methodology/01-clean-architecture");
  expect((await handbook.search("rust 폴더")).some((hit) => hit.slug === "languages/rust" && hit.sectionTitle === "폴더")).toBe(true);
});

it("요약에만 있는 말로 찾으면 요약을 펼치는 주소로 간다", async () => {
  expect(await handbook.search("58%가")).toMatchObject([{ slug: "methodology/01-clean-architecture", sectionId: "요약" }]);
  // 부제와 요약에 걸친 낱말도 한 글로 찾는다.
  expect(await handbook.search("58%가 적용")).toMatchObject([{ slug: "methodology/01-clean-architecture", sectionId: "요약" }]);
  for (const link of CONTENTS.flatMap((group) => group.pages)) {
    expect((await handbook.readPage(link.slug))?.sections.map((section) => section.id), link.slug).not.toContain("요약");
  }
});

it.each([
  { stored: null, systemLight: true, theme: "dark" },
  { stored: "light", systemLight: false, theme: "light" },
  { stored: "dark", systemLight: true, theme: "dark" },
  { stored: "system", systemLight: true, theme: "light" },
  { stored: "system", systemLight: false, theme: "dark" },
])("그려지기 전에 $stored 를 읽으면 $theme 로 연다 (시스템 라이트: $systemLight)", ({ stored, systemLight, theme }) => {
  const script = /<script>([\s\S]*?)<\/script>/.exec(readFileSync("index.html", "utf8"))?.[1]?.replace("%BASE_URL%", "/") ?? "";
  const open = (pathname: string) => {
    const dataset: Record<string, string> = {};
    const localStorage = { getItem: (key: string) => (key === THEME_KEY ? stored : null) };
    const names = ["document", "localStorage", "matchMedia", "location"];
    new Function(...names, script)({ documentElement: { dataset } }, localStorage, () => ({ matches: systemLight }), { pathname });
    return dataset;
  };
  for (const path of ["/", "/index", "/index.html", "//", "/foo", "/foo/", "/read/", "/read/languages/rust", "/read/languages/rust.html"]) {
    expect(open(path), path).toEqual({ screen: slugFromPath(path) === null ? "home" : "read", theme });
  }
});

it("그림마다 적어 둔 크기가 실제 크기와 같다", async () => {
  const { figureSizes } = await import("../scripts/figure-sizes.ts");
  expect(FIGURE_SIZES, "node scripts/figure-sizes.ts 를 다시 돌린다").toEqual(figureSizes());
});
