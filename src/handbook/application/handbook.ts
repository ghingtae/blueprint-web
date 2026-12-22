import type { PageSourcePort } from "@/handbook/application/pageSourcePort";
import type { Page } from "@/handbook/domain/page";
import { searchPages, type SearchHit } from "@/handbook/domain/search";

export type Handbook = {
  readPage(slug: string): Promise<Page | null>;
  search(query: string): Promise<SearchHit[]>;
};

export function createHandbook(source: PageSourcePort): Handbook {
  return {
    readPage: (slug) => source.page(slug),
    search: async (query) => searchPages(await source.all(), query),
  };
}
