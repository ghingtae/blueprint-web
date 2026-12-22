import { type RefObject, useEffect } from "react";

/** 펼친 메뉴를 닫는다. Esc, 메뉴 안팎의 클릭, 메뉴 밖으로 나간 초점에 닫고, Esc 면 초점을 여닫는 단추로 돌린다. */
export function useDismiss(open: boolean, toggle: RefObject<HTMLElement | null>, panel: RefObject<HTMLElement | null>, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const within = (area: HTMLElement | null, event: Event) => event.target instanceof Node && !!area?.contains(event.target);
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      toggle.current?.focus();
      close();
    };
    const click = (event: Event) => {
      if (!within(toggle.current, event)) close();
    };
    const focus = (event: Event) => {
      if (!within(toggle.current, event) && !within(panel.current, event)) close();
    };
    addEventListener("keydown", key);
    document.addEventListener("click", click);
    document.addEventListener("focusin", focus);
    return () => {
      removeEventListener("keydown", key);
      document.removeEventListener("click", click);
      document.removeEventListener("focusin", focus);
    };
  }, [open, toggle, panel, close]);
}
