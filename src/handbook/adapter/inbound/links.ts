import { pageSlug } from "@/handbook/domain/page";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export const homePath = () => `${BASE}/`;
export const pagePath = (slug: string, hash = "") => `${BASE}/read/${slug}${hash ? `#${hash}` : ""}`;
export const figurePath = (name: string) => `${BASE}/figures/${name}`;

/** 주소에서 읽을 글을 찾는다. 첫 화면이면 null 이다. */
export function slugFromPath(pathname: string): string | null {
  const prefix = `${BASE}/read/`;
  return pathname.startsWith(prefix) ? pageSlug(decodeURIComponent(pathname.slice(prefix.length).replace(/\/$/, ""))) : null;
}
