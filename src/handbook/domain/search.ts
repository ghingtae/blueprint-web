import type { Page } from "@/handbook/domain/page";

export type SearchHit = { slug: string; pageTitle: string; sectionId: string; sectionTitle: string; excerpt: string };

const AROUND = 36;

/** 낱말이 모두 들어 있는 절을 찾는다. 제목에 든 것이 본문에 든 것보다 앞선다. */
export function searchPages(pages: Page[], query: string, limit = 12): SearchHit[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const found: { score: number; hit: SearchHit }[] = [];
  for (const page of pages) {
    for (const section of page.sections) {
      const title = `${page.title} ${section.title}`.toLowerCase();
      const text = section.text.toLowerCase();
      if (!words.every((word) => title.includes(word) || text.includes(word))) continue;
      const inTitle = words.filter((word) => section.title.toLowerCase().includes(word)).length;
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
