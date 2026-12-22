import { contentsTitle, type Page } from "@/handbook/domain/page";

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

/** 낱말이 모두 들어 있는 절을 찾는다. 제목에 든 것이 본문에 든 것보다 앞선다. */
export function searchPages(pages: Page[], query: string, limit = 12): SearchHit[] {
  const words = wordsOf(query);
  if (words.length === 0) return [];
  const found: { score: number; hit: SearchHit }[] = [];
  for (const page of pages) {
    const names = `${contentsTitle(page.slug)} ${page.title}`;
    for (const [index, section] of page.sections.entries()) {
      const title = `${names} ${section.title}`.toLowerCase();
      // 글 이름으로 찾으면 그 글의 첫 절이 앞에 온다.
      const heading = index === 0 ? title : section.title.toLowerCase();
      const text = section.text.toLowerCase();
      if (!words.every((word) => title.includes(word) || text.includes(word))) continue;
      const inTitle = words.filter((word) => heading.includes(word)).length;
      const at = Math.max(0, text.indexOf(words[0] ?? "") - AROUND);
      const excerpt = `${at > 0 ? "…" : ""}${section.text.slice(at, at + AROUND * 3).trim()}`;
      found.push({
        score: inTitle * 10 - section.level,
        hit: { slug: page.slug, pageTitle: page.title, sectionId: section.id, sectionTitle: section.title, excerpt },
      });
    }
  }
  return found
    .toSorted((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ hit }) => hit);
}
