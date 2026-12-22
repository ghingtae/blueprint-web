import { useCallback, useEffect, useState } from "react";
import { type Destination, scrollToDestination } from "@/app/scrollTo";
import { decodePath } from "@/handbook/adapter/inbound/links";

// 방문 기록마다 읽던 자리를 기억한다. 새로고침해도 남게 sessionStorage 에 옮겨 둔다.
const STORAGE = "blueprint:positions";
const positions = new Map<string, number>(JSON.parse(sessionStorage.getItem(STORAGE) ?? "[]"));
let entry = "";

const newKey = () => `${Date.now()}-${Math.random()}`;
const keyOf = (state: unknown) => (typeof state === "object" && state !== null && "key" in state ? String(state.key) : null);

function destination(key: string | null): Destination {
  const y = key === null ? undefined : positions.get(key);
  if (y !== undefined) return { y };
  return location.hash ? { id: decodePath(location.hash.slice(1)) } : { y: 0 };
}

/** 키보드로 온 사람이 그 자리부터 이어서 움직이게 초점도 옮긴다. */
function focusTarget(hash: string) {
  const target = document.getElementById(decodePath(hash.slice(1)));
  if (!target) return;
  if (target.tabIndex < 0) target.tabIndex = -1;
  target.focus({ preventScroll: true });
}

/** 같은 사이트의 링크는 새로고침 없이 연다. */
export function useLocation() {
  const [pathname, setPathname] = useState(location.pathname);

  const go = useCallback((path: string) => {
    const target = new URL(path, location.href);
    positions.set(entry, scrollY);
    entry = newKey();
    history.pushState({ key: entry }, "", target);
    setPathname(target.pathname);
    scrollToDestination(destination(null));
    if (target.hash) focusTarget(target.hash);
  }, []);

  useEffect(() => {
    history.scrollRestoration = "manual";
    const arrive = (state: unknown) => {
      const key = keyOf(state);
      entry = key ?? newKey();
      if (key === null) history.replaceState({ key: entry }, "");
      scrollToDestination(destination(key));
    };
    arrive(history.state);

    // popstate 때는 이미 주소가 바뀌었으므로, 떠나기 전 자리는 스크롤할 때마다 적어 둔다.
    const scrolled = () => positions.set(entry, scrollY);
    const back = (event: PopStateEvent) => {
      arrive(event.state);
      setPathname(location.pathname);
    };
    const save = () => sessionStorage.setItem(STORAGE, JSON.stringify([...positions].slice(-50)));
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || link.origin !== location.origin || link.target || link.hasAttribute("download")) return;
      event.preventDefault();
      go(link.href);
    };
    addEventListener("scroll", scrolled, { passive: true });
    addEventListener("popstate", back);
    addEventListener("pagehide", save);
    document.addEventListener("click", click);
    return () => {
      removeEventListener("scroll", scrolled);
      removeEventListener("popstate", back);
      removeEventListener("pagehide", save);
      document.removeEventListener("click", click);
    };
  }, [go]);

  return { pathname, go };
}
