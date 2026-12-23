import { useEffect, useState } from "react";
import { decodePath } from "@/handbook/adapter/inbound/links";
import type { Handbook } from "@/handbook/application/handbook";
import type { Page } from "@/handbook/domain/page";

/** 절의 머리가 이 줄을 지나면 그 절을 읽는 중이다. 목차로 옮겨 온 절이 놓이는 자리의 바로 아래다. 글꼴 크기를 따라 움직인다. */
export const readingLine = () => Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 24;

export type PageState =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "failed"; message: string }
  | { status: "ready"; page: Page };

export function usePageViewModel(handbook: Handbook, slug: string): PageState {
  // 어느 글의 상태인지 함께 둔다. 다른 글을 여는 동안 앞의 글을 보이지 않는다.
  const [{ of, state }, setLoaded] = useState<{ of: string; state: PageState }>({ of: slug, state: { status: "loading" } });
  useEffect(() => {
    let current = true;
    const setState = (next: PageState) => setLoaded({ of: slug, state: next });
    handbook.readPage(slug).then(
      (page) => current && setState(page ? { status: "ready", page } : { status: "missing" }),
      (error: unknown) =>
        current && setState({ status: "failed", message: error instanceof Error ? error.message : String(error) }),
    );
    return () => {
      current = false;
    };
  }, [handbook, slug]);
  return of === slug ? state : { status: "loading" };
}

/** 화면 위쪽을 지난 마지막 제목의 id 를 돌려준다. 글 끝의 짧은 절은 위쪽까지 올라오지 못하므로, 끝에 닿으면 주소가 가리키는 절이나 마지막 절로 본다. */
export function useCurrentSection(ids: string[]): string | null {
  const [current, setCurrent] = useState<string | null>(null);
  const key = ids.join(" ");
  useEffect(() => {
    const update = () => {
      const line = readingLine();
      const all = key.split(" ");
      const passed = all.filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < line);
      const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const unreached = all.slice(passed.length);
      const named = decodePath(location.hash.slice(1));
      setCurrent((atEnd && (unreached.includes(named) ? named : unreached.at(-1))) || (passed.at(-1) ?? null));
    };
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, [key]);
  return current;
}
