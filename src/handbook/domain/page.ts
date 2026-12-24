export type PageLink = { slug: string; title: string };
export type GroupKey = "methodology" | "languages" | "bcode";
export type PageGroup = { key: GroupKey; title: string; pages: PageLink[] };

/** bookId 는 원래 책(MkDocs)의 절 주소다. 글 안의 링크와 예전에 나눈 주소가 이것을 쓴다. */
export type Section = { id: string; bookId: string; level: number; title: string; text: string };

export type Page = {
  slug: string;
  title: string;
  subtitle: string;
  byline: string;
  abstract: string;
  markdown: string;
  sections: Section[];
};

export const CONTENTS: PageGroup[] = [
  {
    key: "methodology",
    title: "개발 방법론",
    pages: [
      { slug: "methodology/00-prologue", title: "0편 들어가며" },
      { slug: "methodology/01-clean-architecture", title: "1편 클린 아키텍처" },
      { slug: "methodology/02-ddd", title: "2편 도메인 주도 설계" },
      { slug: "methodology/03-sdd-wbs", title: "3편 명세 주도 개발과 WBS" },
      { slug: "methodology/04-design-system", title: "4편 디자인 시스템" },
      { slug: "methodology/05-ai-harness", title: "5편 AI 하네스" },
    ],
  },
  {
    key: "languages",
    title: "언어별 폴더 구조",
    pages: [
      { slug: "languages/index", title: "한눈에 비교" },
      { slug: "languages/rust", title: "Rust 백엔드" },
      { slug: "languages/node", title: "Node.js 백엔드" },
      { slug: "languages/java", title: "Java 백엔드" },
      { slug: "languages/python", title: "Python AI 서비스" },
      { slug: "languages/react", title: "React 웹" },
      { slug: "languages/next", title: "Next.js 웹" },
      { slug: "languages/swift", title: "Swift iOS 앱" },
      { slug: "languages/kotlin", title: "Kotlin Android 앱" },
    ],
  },
  {
    key: "bcode",
    title: "bcode",
    pages: [
      { slug: "harness/install", title: "설치와 사용" },
      { slug: "harness/index", title: "도구 안내" },
      { slug: "harness/rules", title: "규칙 목록" },
      { slug: "harness/conventions", title: "레포 이름과 워크플로" },
      { slug: "contributing", title: "고치는 방법" },
    ],
  },
];

export function groupOf(slug: string): PageGroup | null {
  return CONTENTS.find((group) => group.pages.some((page) => page.slug === slug)) ?? null;
}

const ORDER = CONTENTS.flatMap((group) => group.pages);

/** 폴더를 가리키면 그 폴더의 index 글이다. */
export function pageSlug(path: string): string {
  const index = `${path}/index`;
  return ORDER.some((page) => page.slug === index) ? index : path;
}

export function neighbors(slug: string): { previous: PageLink | null; next: PageLink | null } {
  const index = ORDER.findIndex((page) => page.slug === slug);
  if (index < 0) return { previous: null, next: null };
  return { previous: ORDER[index - 1] ?? null, next: ORDER[index + 1] ?? null };
}

/** 글 안의 상대 링크(../harness/rules.md#a05)가 가리키는 글을 찾는다. 글이 아니면 null 이다. */
export function resolveLink(fromSlug: string, href: string): { slug: string; hash: string } | null {
  if (/^[a-z]+:/i.test(href) || href.startsWith("#")) return null;
  const [path = "", hash = ""] = href.split("#");
  if (!path.endsWith(".md")) return null;
  const segments = fromSlug.split("/").slice(0, -1);
  for (const part of path.slice(0, -3).split("/")) {
    if (part === "..") segments.pop();
    else if (part !== ".") segments.push(part);
  }
  return { slug: segments.join("/"), hash };
}

/** 접어 둔 요약의 절 주소. */
export const ABSTRACT_ID = "요약";

/** 차례에 적힌 이름. 글의 큰 제목과 다를 수 있다. */
export function contentsTitle(slug: string): string {
  return groupOf(slug)?.pages.find((page) => page.slug === slug)?.title ?? "";
}

/** 제목과 요약까지 담은 글 전체. */
export function wholeText({ title, subtitle, byline, abstract, markdown }: Page): string {
  return [`# ${title}`, subtitle, byline, abstract, markdown.trim()].filter(Boolean).join("\n\n");
}
