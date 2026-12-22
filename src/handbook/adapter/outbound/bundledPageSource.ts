import { parsePage } from "@/handbook/adapter/outbound/pageDocument";
import type { PageSourcePort } from "@/handbook/application/pageSourcePort";
import { CONTENTS, type Page } from "@/handbook/domain/page";

const documents = import.meta.glob<string>("/content/**/*.md", { query: "?raw", import: "default" });
const loaded = new Map<string, Promise<Page>>();

async function load(slug: string, read: () => Promise<string>): Promise<Page> {
  const [raw, rules] = await Promise.all([read(), import("/content/rules.toml?raw")]);
  return parsePage(slug, raw, rules.default);
}

function page(slug: string): Promise<Page> | null {
  const read = documents[`/content/${slug}.md`];
  if (!read) return null;
  const cached = loaded.get(slug);
  if (cached) return cached;
  const loading = load(slug, read);
  loaded.set(slug, loading);
  loading.catch(() => loaded.delete(slug));
  return loading;
}

export const bundledPageSource: PageSourcePort = {
  page: async (slug) => page(slug),
  all: async () => {
    const pages = await Promise.all(CONTENTS.flatMap((group) => group.pages).map((link) => page(link.slug)));
    return pages.filter((found) => found !== null);
  },
};
