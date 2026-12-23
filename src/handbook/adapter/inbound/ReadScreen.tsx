import { useEffect, useRef } from "react";
import { Article } from "@/handbook/adapter/inbound/Article";
import { Contents } from "@/handbook/adapter/inbound/Contents";
import { ContentsDrawer } from "@/handbook/adapter/inbound/ContentsDrawer";
import { pagePath } from "@/handbook/adapter/inbound/links";
import { useCurrentSection, usePageViewModel } from "@/handbook/adapter/inbound/usePageViewModel";
import type { Handbook } from "@/handbook/application/handbook";
import { ABSTRACT_ID, groupOf, neighbors, type Page, wholeText } from "@/handbook/domain/page";
import { CopyButton } from "@/shared/ui/CopyButton";
import { Icon } from "@/shared/ui/Icon";
import { ReloadButton } from "@/shared/ui/ReloadButton";

// 한글은 낱말 안에서 줄을 바꾸지 않지만 닫는 괄호 뒤는 예외다. "(SDD)과"가 갈라지지 않게 붙인다.
const joined = (title: string) => title.replace(/\)(?=[가-힣])/g, ")\u2060");

/** 읽는 절의 앞뒤 절도 보이게 목차의 끝에서 이만큼 띄운다. */
const EDGE = 48;

function PageView({ page }: { page: Page }) {
  const outline = page.sections.filter((section) => section.level === 2 || section.level === 3);
  const current = useCurrentSection(outline.map((section) => section.id));
  const { previous, next } = neighbors(page.slug);

  useEffect(() => {
    document.title = `${page.title} · blueprint`;
  }, [page]);

  // 목차가 길면 읽는 절이 목차 밖에 있을 수 있다. 화면은 두고 목차만 움직인다.
  const contents = useRef<HTMLElement>(null);
  useEffect(() => {
    const box = contents.current?.getBoundingClientRect();
    const item = contents.current?.querySelector("[aria-current]")?.getBoundingClientRect();
    if (!box || !item) return;
    const above = item.top - EDGE - box.top;
    const below = item.bottom + EDGE - box.bottom;
    if (above < 0) contents.current?.scrollBy(0, above);
    else if (below > 0) contents.current?.scrollBy(0, below);
  }, [current]);

  return (
    <>
      <main className="page" id="main">
        <header>
          <p className="page-group">{groupOf(page.slug)?.title}</p>
          <div className="page-title">
            <h1>{joined(page.title)}</h1>
            <CopyButton text={wholeText(page)} label="글 전체 복사" icon />
          </div>
          {page.subtitle && <p className="subtitle">{page.subtitle}</p>}
          {page.byline && <p className="byline">{page.byline}</p>}
          {page.abstract && (
            <details className="abstract" id={ABSTRACT_ID}>
              <summary>요약 보기</summary>
              <p>{page.abstract}</p>
            </details>
          )}
        </header>
        <article>
          <Article page={page} />
        </article>
        <nav className="neighbors" aria-label="이전과 다음 글">
          {previous && (
            <a href={pagePath(previous.slug)} rel="prev">
              {previous.title}
              <span>
                <Icon name="previous" size={14} /> 이전
              </span>
            </a>
          )}
          {next && (
            <a href={pagePath(next.slug)} rel="next">
              {next.title}
              <span>
                다음 <Icon name="next" size={14} />
              </span>
            </a>
          )}
        </nav>
        <footer className="page-end">
          <a href={pagePath("contributing")}>책 고치는 방법</a>
          <a href="https://github.com/ghingtae/tool-rust-blueprint-bcode">GitHub</a>
        </footer>
      </main>
      <nav ref={contents} className="outline" aria-label="이 글의 목차">
        <h2>이 글의 목차</h2>
        <ol>
          {outline.map((section) => (
            <li key={section.id} data-level={section.level}>
              <a href={`#${section.id}`} aria-current={section.id === current ? "location" : undefined}>
                {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

export function ReadScreen({ handbook, slug }: { handbook: Handbook; slug: string }) {
  const state = usePageViewModel(handbook, slug);
  return (
    <div className="reading">
      <nav className="contents" aria-label="책 차례">
        <Contents slug={slug} />
      </nav>
      <ContentsDrawer slug={slug} />
      {state.status === "ready" ? (
        <PageView key={state.page.slug} page={state.page} />
      ) : (
        // 여는 동안에는 id 를 비워 둔다. 본문으로 건너뛴 초점이 곧 사라질 자리에 앉지 않고 글을 기다린다.
        <main className="page" id={state.status === "loading" ? undefined : "main"}>
          {state.status === "loading" && <p className="quiet">글을 여는 중입니다.</p>}
          {state.status === "missing" && <h1>이 주소에는 글이 없습니다</h1>}
          {state.status === "failed" && (
            <div role="alert">
              <p>글을 열지 못했습니다. {state.message}</p>
              <ReloadButton />
            </div>
          )}
        </main>
      )}
    </div>
  );
}
