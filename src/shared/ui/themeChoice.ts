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
    if (event.key !== THEME_KEY) return;
    chosen = parse(event.newValue);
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
