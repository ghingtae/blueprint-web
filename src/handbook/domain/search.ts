import { ABSTRACT_ID, contentsTitle, type Page } from "@/handbook/domain/page";

export type SearchHit = { slug: string; pageTitle: string; sectionId: string; sectionTitle: string; excerpt: string };

const AROUND = 36;

const wordsOf = (query: string) => query.toLowerCase().split(/\s+/).filter(Boolean);

/** 글을 찾은 낱말과 나머지로 나눈다. 겹치면 긴 낱말을 먼저 본다. */
export function splitByMatch(text: string, query: string): { text: string; matched: boolean }[] {
  const words = wordsOf(query).toSorted((a, b) => b.length - a.length);
  if (words.length === 0) return [{ text, matched: false }];
  const pattern = new RegExp(`(${words.map((word) => word.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return text
    .split(pattern)
    .map((part, index) => ({ text: part, matched: index % 2 === 1 }))
    .filter((part) => part.text);
}

type Entry = { id: string; title: string; text: string; level: number };

const flat = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(" ").replaceAll(/\s+/g, " ");

/** 글 자체도 한 자리로 찾는다. 이름은 차례의 이름이고, 본문은 부제와 요약과 첫 절 앞의 글이다. */
function entriesOf(page: Page): Entry[] {
  const opening = page.sections.find((section) => section.id === "")?.text ?? "";
  return [
    { id: "", title: contentsTitle(page.slug) || page.title, text: flat(page.subtitle, page.abstract, opening), level: 1 },
    ...page.sections.filter((section) => section.id !== ""),
  ];
}

/** 요약은 접혀 있다. 요약에만 있는 낱말로 찾았으면 요약을 펼치는 주소로 보낸다. */
function needsAbstract(page: Page, words: string[]): boolean {
  const opening = page.sections.find((section) => section.id === "")?.text;
  const visible = flat(contentsTitle(page.slug), page.title, page.subtitle, opening).toLowerCase();
  return !!page.abstract && words.some((word) => !visible.includes(word));
}

/**
 * 낱말이 모두 들어 있는 글과 절을 찾는다. 제목에 든 것이 본문에 든 것보다 앞선다.
 * 절은 글 이름의 도움을 받되("rust 폴더") 낱말 하나는 스스로 담고 있어야 한다. 글 이름만 맞으면 글만 나온다.
 */
export function searchPages(pages: Page[], query: string, limit = 12): SearchHit[] {
  const words = wordsOf(query);
  if (words.length === 0) return [];
  const found: { score: number; hit: SearchHit }[] = [];
  for (const page of pages) {
    const names = `${contentsTitle(page.slug)} ${page.title}`.toLowerCase();
    for (const entry of entriesOf(page)) {
      const title = entry.id === "" ? names : entry.title.toLowerCase();
      const text = entry.text.toLowerCase();
      const own = words.filter((word) => title.includes(word) || text.includes(word));
      if (own.length === 0 || !words.every((word) => own.includes(word) || names.includes(word))) continue;
      const inTitle = words.filter((word) => title.includes(word)).length;
      const first = words.find((word) => text.includes(word)) ?? "";
      const at = Math.max(0, text.indexOf(first) - AROUND);
      const excerpt = `${at > 0 ? "…" : ""}${entry.text.slice(at, at + AROUND * 3).trim()}`;
      found.push({
        score: inTitle * 10 - entry.level,
        hit: { slug: page.slug, pageTitle: page.title, sectionId: entry.id || (needsAbstract(page, words) ? ABSTRACT_ID : ""), sectionTitle: entry.title, excerpt },
      });
    }
  }
  return found
    .toSorted((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ hit }) => hit);
}
