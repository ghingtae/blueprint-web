import type { Page } from "@/handbook/domain/page";

export interface PageSourcePort {
  /** 없는 글이면 null 이다. */
  page(slug: string): Promise<Page | null>;
  all(): Promise<Page[]>;
}
