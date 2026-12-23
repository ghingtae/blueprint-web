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
      const all = key.split(" ");
      const top = (id: string) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity;
      const line = readingLine();
      const passed = all.filter((id) => top(id) < line).at(-1) ?? null;
      const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      if (!atEnd) return setCurrent(passed);
      // 주소는 원래 책의 절 번호일 수 있다. 그 표식은 제목 안에 있다.
      const named = document.getElementById(decodePath(location.hash.slice(1)))?.closest("h2, h3, h4")?.id ?? "";
      setCurrent(all.includes(named) && top(named) >= 0 ? named : (all.at(-1) ?? null));
    };
    update();
    addEventListener("scroll", update, { passive: true });
    // 글 끝에서는 다른 절로 가도 스크롤이 일어나지 않는다. 그때도 초점은 그 절로 옮겨 간다.
    addEventListener("focusin", update);
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("focusin", update);
      removeEventListener("resize", update);
    };
  }, [key]);
  return current;
}
