import { useEffect, useState } from "react";
import { homePath, pagePath } from "@/handbook/adapter/inbound/links";
import { groupOf } from "@/handbook/domain/page";

const MENU = [
  { label: "방법론", slug: "methodology/00-prologue" },
  { label: "언어별 구조", slug: "languages/index" },
  { label: "bcode", slug: "harness/index" },
];

export function SiteHeader({ slug, onSearch }: { slug: string | null; onSearch: () => void }) {
  const here = slug === null ? null : groupOf(slug);
  // 휴대폰에서만 쓴다. 더 넓으면 메뉴가 늘 보인다.
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !(event.target instanceof Element && event.target.closest(".menu-button"))) setOpen(false);
    };
    addEventListener("keydown", close);
    document.addEventListener("click", close);
    return () => {
      removeEventListener("keydown", close);
      document.removeEventListener("click", close);
    };
  }, [open]);

  return (
    <header className={slug === null ? "top top-over" : "top"}>
      <a className="tile brand" href={homePath()}>
        blueprint
      </a>
      <button type="button" className="tile menu-button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? "닫기" : "메뉴"}
      </button>
      <nav id="menu" aria-label="주요 메뉴" data-open={open || undefined}>
        {MENU.map((item) => (
          <a className="tile" key={item.slug} href={pagePath(item.slug)} aria-current={here && here === groupOf(item.slug) ? "true" : undefined}>
            {item.label}
          </a>
        ))}
        <a className="tile" href={`${homePath()}#faq`}>
          FAQ
        </a>
      </nav>
      <div className="top-end">
        <button type="button" className="tile" onClick={onSearch}>
          검색 <kbd>⌘K</kbd>
        </button>
        <a className="tile tile-strong" href={pagePath("harness/install")}>
          설치하기
        </a>
      </div>
    </header>
  );
}
