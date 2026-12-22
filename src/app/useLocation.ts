import { useCallback, useEffect, useState } from "react";

/** 같은 사이트의 링크는 새로고침 없이 연다. */
export function useLocation() {
  const [pathname, setPathname] = useState(location.pathname);

  const go = useCallback((path: string) => {
    const target = new URL(path, location.href);
    history.pushState(null, "", target);
    setPathname(target.pathname);
    if (target.hash) document.getElementById(decodeURIComponent(target.hash.slice(1)))?.scrollIntoView();
    else scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const back = () => setPathname(location.pathname);
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || link.origin !== location.origin || link.target || link.hasAttribute("download")) return;
      event.preventDefault();
      go(link.href);
    };
    addEventListener("popstate", back);
    document.addEventListener("click", click);
    return () => {
      removeEventListener("popstate", back);
      document.removeEventListener("click", click);
    };
  }, [go]);

  return { pathname, go };
}
