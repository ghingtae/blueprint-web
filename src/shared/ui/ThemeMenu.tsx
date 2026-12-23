import { useCallback, useRef, useState } from "react";
import { Icon } from "@/shared/ui/Icon";
import { ThemeButtons } from "@/shared/ui/ThemeButtons";
import { useTheme } from "@/shared/ui/themeChoice";
import { useDismiss } from "@/shared/ui/useDismiss";

/** 넓은 화면의 오른쪽 위. 지금 색을 보이고, 누르면 셋 가운데 고른다. */
export function ThemeMenu() {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, toggle, panel, close);
  return (
    <div className="theme-menu">
      <button ref={toggle} type="button" className="icon-button" aria-label="화면 색 고르기" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name={theme} />
      </button>
      {open && (
        <div ref={panel} className="theme-panel" onClick={() => toggle.current?.focus()}>
          <ThemeButtons named />
        </div>
      )}
    </div>
  );
}
