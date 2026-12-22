import { useEffect } from "react";
import type { Icon } from "@/app/icons";

/** 탭을 고르면 원이 사라지고 큐브만 크게 남는다. 다른 탭으로 가면 원이 돌아온다. */
export function useFavicon({ front, back }: Icon) {
  useEffect(() => {
    const show = () => document.querySelector('link[rel="icon"]')?.setAttribute("href", document.hidden ? back : front);
    show();
    document.addEventListener("visibilitychange", show);
    return () => document.removeEventListener("visibilitychange", show);
  }, [front, back]);
}
