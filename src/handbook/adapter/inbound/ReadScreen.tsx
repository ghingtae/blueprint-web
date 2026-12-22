import { useCallback, useEffect, useRef, useState } from "react";
import { Article } from "@/handbook/adapter/inbound/Article";
import { pagePath } from "@/handbook/adapter/inbound/links";
import { useCurrentSection, usePageViewModel } from "@/handbook/adapter/inbound/usePageViewModel";
import type { Handbook } from "@/handbook/application/handbook";
import { CONTENTS, groupOf, neighbors, type Page } from "@/handbook/domain/page";
import { CopyButton } from "@/shared/ui/CopyButton";
import { ReloadButton } from "@/shared/ui/ReloadButton";
import { useDismiss } from "@/shared/ui/useDismiss";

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

/** 좁은 화면의 차례. 지금 어디인지 보이는 줄을 누르면 펼쳐진다. */
function FoldedContents({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  const row = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, row, sheet, close);
  const group = groupOf(slug);
  const link = group?.pages.find((page) => page.slug === slug);
  return (
    <details className="contents-small" open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary ref={row} aria-label={["책 차례", group?.title, link?.title].filter(Boolean).join(", ")}>
        <span>{group?.title ?? "책 차례"}</span>
        {link && <strong>{link.title}</strong>}
      </summary>
      <div className="contents-sheet" ref={sheet}>
        <Contents slug={slug} />
      </div>
    </details>
  );
}

// 한글은 낱말 안에서 줄을 바꾸지 않지만 닫는 괄호 뒤는 예외다. "(SDD)과"가 갈라지지 않게 붙인다.
const joined = (title: string) => title.replace(/\)(?=[가-힣])/g, ")\u2060");

function PageView({ page }: { page: Page }) {
  const outline = page.sections.filter((section) => section.level === 2 || section.level === 3);
  const current = useCurrentSection(outline.map((section) => section.id));
  const { previous, next } = neighbors(page.slug);

  useEffect(() => {
    document.title = `${page.title} · blueprint`;
  }, [page]);

  return (
    <>
      <main className="page" id="main">
        <header>
          <p className="page-group">{groupOf(page.slug)?.title}</p>
          <div className="page-title">
            <h1>{joined(page.title)}</h1>
            <CopyButton text={`# ${page.title}\n\n${page.markdown}`} label="글 전체 복사" />
          </div>
          {page.subtitle && <p className="subtitle">{page.subtitle}</p>}
          {page.byline && <p className="byline">{page.byline}</p>}
          {page.abstract && (
            <details className="abstract">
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
      <FoldedContents key={`contents:${slug}`} slug={slug} />
      {state.status === "ready" ? (
        <PageView key={state.page.slug} page={state.page} />
      ) : (
        <main className="page" id="main">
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
