import { useEffect } from "react";
import { Article } from "@/handbook/adapter/inbound/Article";
import { pagePath } from "@/handbook/adapter/inbound/links";
import { useCurrentSection, usePageViewModel } from "@/handbook/adapter/inbound/usePageViewModel";
import type { Handbook } from "@/handbook/application/handbook";
import { CONTENTS, neighbors, type Page } from "@/handbook/domain/page";
import { CopyButton } from "@/shared/ui/CopyButton";

function Contents({ slug }: { slug: string }) {
  return (
    <>
      {CONTENTS.map((group) => (
        <section key={group.title}>
          <h2>{group.title}</h2>
          <ul>
            {group.pages.map((page) => (
              <li key={page.slug}>
                <a href={pagePath(page.slug)} aria-current={page.slug === slug ? "page" : undefined}>
                  {page.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function PageView({ page }: { page: Page }) {
  const outline = page.sections.filter((section) => section.level === 2 || section.level === 3);
  const current = useCurrentSection(outline.map((section) => section.id));
  const { previous, next } = neighbors(page.slug);

  useEffect(() => {
    document.title = `${page.title} · blueprint`;
    const id = decodeURIComponent(location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, [page]);

  return (
    <>
      <main className="page" id="main">
        <header>
          <h1>{page.title}</h1>
          {page.subtitle && <p className="subtitle">{page.subtitle}</p>}
          <div className="page-meta">
            {page.byline && <span>{page.byline}</span>}
            <CopyButton text={`# ${page.title}\n\n${page.markdown}`} label="글 전체 복사" />
          </div>
          {page.abstract && (
            <details className="abstract">
              <summary>요약 보기</summary>
              <p>{page.abstract}</p>
            </details>
          )}
        </header>
        <article>
          <Article slug={page.slug} markdown={page.markdown} />
        </article>
        <nav className="neighbors" aria-label="이전과 다음 글">
          {previous && (
            <a href={pagePath(previous.slug)} rel="prev">
              <span>이전</span>
              {previous.title}
            </a>
          )}
          {next && (
            <a href={pagePath(next.slug)} rel="next">
              <span>다음</span>
              {next.title}
            </a>
          )}
        </nav>
      </main>
      <nav className="ruler" aria-label="이 글의 목차">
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
      <details className="contents-small">
        <summary>책 차례</summary>
        <Contents slug={slug} />
      </details>
      {state.status === "ready" ? (
        <PageView key={state.page.slug} page={state.page} />
      ) : (
        <main className="page" id="main">
          {state.status === "loading" && <p className="quiet">글을 여는 중입니다.</p>}
          {state.status === "missing" && <h1>이 주소에는 글이 없습니다</h1>}
          {state.status === "failed" && <p role="alert">글을 열지 못했습니다. {state.message}</p>}
        </main>
      )}
    </div>
  );
}
