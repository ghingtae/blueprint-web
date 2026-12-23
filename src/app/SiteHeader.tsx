import { useCallback, useRef, useState } from "react";
import { homePath, pagePath } from "@/handbook/adapter/inbound/links";
import { groupOf } from "@/handbook/domain/page";
import { ThemeButtons } from "@/shared/ui/ThemeButtons";
import { ThemeMenu } from "@/shared/ui/ThemeMenu";
import { useDismiss } from "@/shared/ui/useDismiss";

const MENU = [
  { label: "방법론", slug: "methodology/00-prologue" },
  { label: "언어별 구조", slug: "languages/index" },
  { label: "bcode", slug: "harness/index" },
];

export function SiteHeader({ slug, onSearch }: { slug: string | null; onSearch: () => void }) {
  const here = slug === null ? null : groupOf(slug);
  // 좁은 첫 화면에서만 쓴다. 넓으면 메뉴가 늘 보이고, 좁은 글 화면에서는 책 차례 서랍이 메뉴다.
  const [open, setOpen] = useState(false);

  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, button, menu, close);

  return (
    <header className={slug === null ? "top top-over" : "top"}>
      <a className="tile brand" href={homePath()}>
        blueprint
      </a>
      <button ref={button} type="button" className="tile menu-button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? "닫기" : "메뉴"}
      </button>
      <nav ref={menu} id="menu" aria-label="주요 메뉴" data-open={open || undefined}>
        {MENU.map((item) => (
          <a className="tile" key={item.slug} href={pagePath(item.slug)} aria-current={here && here === groupOf(item.slug) ? "true" : undefined}>
            {item.label}
          </a>
        ))}
        <a className="tile" href={`${homePath()}#faq`}>
          FAQ
        </a>
        <ThemeButtons />
      </nav>
      <div className="top-end">
        <button type="button" className="tile" onClick={onSearch}>
          검색 <kbd>⌘K</kbd>
        </button>
        <a className="tile tile-strong" href={pagePath("harness/install")}>
          설치하기
        </a>
        <ThemeMenu />
      </div>
    </header>
  );
}
