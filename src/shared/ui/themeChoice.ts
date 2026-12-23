import { useSyncExternalStore } from "react";
import { readStored, writeStored } from "@/core/platform/browserStorage";

export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

/** index.html 의 첫 스크립트도 같은 이름으로 읽는다. 화면이 그려지기 전에 색을 정해 번쩍이지 않게 한다. */
export const THEME_KEY = "blueprint:theme";

const isTheme = (value: string | null): value is Theme => THEMES.some((theme) => theme === value);
const parse = (value: string | null): Theme => (isTheme(value) ? value : "dark");

const systemLight = () => matchMedia("(prefers-color-scheme: light)");
const listeners = new Set<() => void>();
let chosen: Theme | null = null;

const current = (): Theme => (chosen ??= parse(readStored("localStorage", THEME_KEY)));

function apply() {
  const light = current() === "light" || (current() === "system" && systemLight().matches);
  document.documentElement.dataset["theme"] = light ? "light" : "dark";
  for (const listener of listeners) listener();
}

export function chooseTheme(theme: Theme) {
  chosen = theme;
  writeStored("localStorage", THEME_KEY, theme);
  apply();
}

/** 시스템 색이 바뀌거나 다른 탭에서 고르면 따라간다. */
export function followTheme() {
  systemLight().addEventListener("change", apply);
  addEventListener("storage", (event) => {
    // 저장소를 통째로 비우면 key 가 null 이다.
    if (event.key !== null && event.key !== THEME_KEY) return;
    // 이벤트는 늦게 올 수 있다. 담겨 온 값 대신 지금 저장된 값을 읽는다.
    chosen = null;
    apply();
  });
  apply();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useTheme = () => useSyncExternalStore(subscribe, current);
