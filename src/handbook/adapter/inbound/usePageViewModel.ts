import { useEffect, useState } from "react";
import type { Handbook } from "@/handbook/application/handbook";
import type { Page } from "@/handbook/domain/page";

export type PageState =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "failed"; message: string }
  | { status: "ready"; page: Page };

export function usePageViewModel(handbook: Handbook, slug: string): PageState {
  const [state, setState] = useState<PageState>({ status: "loading" });
  useEffect(() => {
    let current = true;
    handbook.readPage(slug).then(
      (page) => current && setState(page ? { status: "ready", page } : { status: "missing" }),
      (error: unknown) =>
        current && setState({ status: "failed", message: error instanceof Error ? error.message : String(error) }),
    );
    return () => {
      current = false;
    };
  }, [handbook, slug]);
  return state;
}

/** 화면 위쪽을 지난 마지막 제목의 id 를 돌려준다. */
export function useCurrentSection(ids: string[]): string | null {
  const [current, setCurrent] = useState<string | null>(null);
  const key = ids.join(" ");
  useEffect(() => {
    const update = () => {
      const passed = key.split(" ").filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 140);
      setCurrent(passed.at(-1) ?? null);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, [key]);
  return current;
}
