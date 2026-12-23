import { useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { currentPlace, type Destination, isReadingPlace, noteScroll, type Place, scrollToDestination } from "@/app/scrollTo";
import { readStored, writeStored } from "@/core/platform/browserStorage";
import { decodePath } from "@/handbook/adapter/inbound/links";

// 방문 기록마다 읽던 자리를 기억한다. 새로고침해도 남게 sessionStorage 에 옮겨 둔다.
const STORAGE = "blueprint:places";
const positions = new Map<string, Place>(JSON.parse(readStored("sessionStorage", STORAGE) ?? "[]"));
let entry = "";

const newKey = () => `${Date.now()}-${Math.random()}`;
const keyOf = (state: unknown) => (typeof state === "object" && state !== null && "key" in state ? String(state.key) : null);

function destination(key: string | null): Destination {
  const place = key === null ? undefined : positions.get(key);
  if (place) return place;
  return location.hash ? { id: decodePath(location.hash.slice(1)) } : { y: 0, open: [] };
}

/** 목적지에 닿기 전의 위치를 적으면 다음에 돌아왔을 때 그 절로 가지 못한다. */
function remember() {
  if (isReadingPlace()) positions.set(entry, currentPlace());
}

/** 새 화면은 처음부터 읽는다. 키보드의 다음 Tab 이 앞 화면의 링크가 아니라 맨 위에서 시작하게 한다. */
const focusStart = () => document.getElementById("start")?.focus({ preventScroll: true });

/** 같은 사이트의 링크는 새로고침 없이 연다. */
export function useLocation() {
  const [pathname, setPathname] = useState(location.pathname);

  // 앞의 글에도 같은 id 가 있을 수 있다. 목적지를 찾기 전에 화면부터 바꾼다.
  const show = useCallback((next: string) => {
    flushSync(() => setPathname(next));
  }, []);

  const go = useCallback((path: string) => {
    const target = new URL(path, location.href);
    remember();
    entry = newKey();
    history.pushState({ key: entry }, "", target);
    show(target.pathname);
    if (!target.hash) focusStart();
    scrollToDestination(destination(null));
  }, [show]);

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
    const scrolled = () => {
      noteScroll();
      remember();
    };
    const back = (event: PopStateEvent) => {
      // 검색창이나 차례 서랍이 바뀐 화면을 가리지 않게 한다.
      for (const dialog of document.querySelectorAll<HTMLDialogElement>("dialog[open]")) dialog.close();
      show(location.pathname);
      focusStart();
      arrive(event.state);
    };
    const save = () => {
      writeStored("sessionStorage", STORAGE, JSON.stringify([...positions].slice(-50)));
    };
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || link.origin !== location.origin || link.target || link.hasAttribute("download")) return;
      event.preventDefault();
      go(link.href);
    };
    addEventListener("scroll", scrolled, { passive: true });
    // 접는 글을 여닫는 것은 스크롤 없이도 자리를 바꾼다. toggle 은 위로 올라오지 않는다.
    document.addEventListener("toggle", remember, true);
    addEventListener("popstate", back);
    addEventListener("pagehide", save);
    document.addEventListener("click", click);
    return () => {
      removeEventListener("scroll", scrolled);
      document.removeEventListener("toggle", remember, true);
      removeEventListener("popstate", back);
      removeEventListener("pagehide", save);
      document.removeEventListener("click", click);
    };
  }, [go, show]);

  return { pathname, go };
}
