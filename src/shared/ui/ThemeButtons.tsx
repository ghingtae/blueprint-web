import { PixelIcon } from "@/shared/ui/PixelIcon";
import { chooseTheme, type Theme, THEMES, useTheme } from "@/shared/ui/themeChoice";

const NAMES: Record<Theme, string> = { system: "시스템", light: "라이트", dark: "다크" };

const ICONS: Record<Theme, readonly string[]> = {
  system: ["########", "#......#", "#......#", "#......#", "########", "...##...", "..####.."],
  light: ["...#...", ".#...#.", "..###..", "#.###.#", "..###..", ".#...#.", "...#..."],
  dark: ["..###..", ".##....", "##.....", "##.....", "##....#", ".#####.", "..###.."],
};

export function ThemeIcon({ theme }: { theme: Theme }) {
  return <PixelIcon rows={ICONS[theme]} />;
}

/** 화면 색을 고르는 세 단추. named 면 이름도 보인다. */
export function ThemeButtons({ named = false }: { named?: boolean }) {
  const theme = useTheme();
  return (
    <div className={named ? "themes themes-named" : "themes"} role="group" aria-label="화면 색">
      {THEMES.map((candidate) => (
        <button key={candidate} type="button" aria-pressed={candidate === theme} aria-label={NAMES[candidate]} onClick={() => chooseTheme(candidate)}>
          <ThemeIcon theme={candidate} />
          {named && NAMES[candidate]}
        </button>
      ))}
    </div>
  );
}
