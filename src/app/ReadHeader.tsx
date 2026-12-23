import { homePath, pagePath } from "@/handbook/adapter/inbound/links";
import { groupOf } from "@/handbook/domain/page";
import { Icon, type IconName } from "@/shared/ui/Icon";
import { ThemeMenu } from "@/shared/ui/ThemeMenu";

const TABS: { label: string; slug: string; icon: IconName }[] = [
  { label: "방법론", slug: "methodology/00-prologue", icon: "book" },
  { label: "언어별 구조", slug: "languages/index", icon: "folder" },
  { label: "bcode", slug: "harness/index", icon: "terminal" },
];

/** 글 화면의 머리. 윗줄은 이름과 검색, 아랫줄은 갈래다. 좁으면 아랫줄 자리에 차례 서랍을 여는 줄이 온다. */
export function ReadHeader({ slug, onSearch }: { slug: string; onSearch: () => void }) {
  const here = groupOf(slug);
  return (
    <header className="docs-top">
      <div className="docs-bar">
        <a className="docs-brand" href={homePath()}>
          <Icon name="cube" size={20} />
          blueprint
        </a>
        <button type="button" className="docs-search" aria-label="검색" onClick={onSearch}>
          <Icon name="search" />
          <span>검색</span>
          <kbd>⌘K</kbd>
        </button>
        <div className="docs-end">
          <a className="docs-install" href={pagePath("harness/install")}>
            설치하기
          </a>
          <ThemeMenu />
        </div>
      </div>
      <nav className="docs-tabs" aria-label="주요 메뉴">
        {TABS.map((tab) => (
          <a key={tab.slug} href={pagePath(tab.slug)} aria-current={here && here === groupOf(tab.slug) ? "true" : undefined}>
            <Icon name={tab.icon} />
            {tab.label}
          </a>
        ))}
        <a href={`${homePath()}#faq`}>
          <Icon name="question" />
          FAQ
        </a>
      </nav>
    </header>
  );
}
