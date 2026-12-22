import { pageSlug } from "@/handbook/domain/page";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export const homePath = () => `${BASE}/`;
export const pagePath = (slug: string, hash = "") => `${BASE}/read/${slug}${hash ? `#${hash}` : ""}`;
export const figurePath = (name: string) => `${BASE}/figures/${name}`;

/** 잘못 적힌 주소(%만 남은 것)도 오류를 내지 않고 적힌 그대로 읽는다. */
export function decodePath(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

/** 주소에서 읽을 글을 찾는다. 첫 화면이면 null 이다. /read/ 밖의 모르는 주소는 없는 글이다. */
export function slugFromPath(pathname: string): string | null {
  const path = pathname.slice(BASE.length).replace(/\/$/, "").replace(/\.html$/, "");
  if (path === "" || path === "/index") return null;
  return path.startsWith("/read/") ? pageSlug(decodePath(path.slice("/read/".length))) : "";
}
