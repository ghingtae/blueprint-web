import { memo } from "react";
import Markdown, { type Components } from "react-markdown";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import FIGURE_SIZES from "@/handbook/adapter/inbound/figureSizes.json";
import { figurePath, homePath, pagePath } from "@/handbook/adapter/inbound/links";
import { type Page, resolveLink } from "@/handbook/domain/page";
import { CodeBlock } from "@/shared/ui/CodeBlock";

/** 다크에서 뒤집어 보일 선 그림인가. 토큰 그림에는 실제 색 견본이 있어 뒤집으면 내용이 틀린다. */
const invertible = (name: string) => name.endsWith(".svg") && name !== "ds_2_token_flow.svg";

const sizeOf = (name: string) => (FIGURE_SIZES as Record<string, { width: number; height: number }>)[name];

function components(slug: string): Components {
  return {
    a({ href = "", children }) {
      const target = resolveLink(slug, href);
      if (!target) return <a href={href}>{children}</a>;
      return <a href={target.slug === "index" ? homePath() : pagePath(target.slug, target.hash)}>{children}</a>;
    },
    img({ src, alt }) {
      const name = typeof src === "string" ? (src.split("/").at(-1) ?? "") : "";
      return (
        <span className="figure">
          <img className={invertible(name) ? "drawing" : undefined} src={figurePath(name)} {...sizeOf(name)} alt={alt ?? ""} loading="lazy" />
          {alt && <span className="caption">{alt}</span>}
        </span>
      );
    },
    table({ children }) {
      return (
        <div className="table" tabIndex={0} role="group" aria-label="표">
          <table>{children}</table>
        </div>
      );
    },
    pre({ node }) {
      const code = node?.children[0];
      if (code?.type !== "element") return null;
      const text = code.children.map((child) => (child.type === "text" ? child.value : "")).join("");
      const names = code.properties["className"];
      const language = Array.isArray(names) ? String(names[0] ?? "").replace("language-", "") : "";
      const title = /title="([^"]+)"/.exec(code.data?.meta ?? "")?.[1];
      return <CodeBlock code={text.trimEnd()} language={language} title={title} />;
    },
  };
}

type HeadingNode = { type: string; properties?: Record<string, unknown>; children?: unknown[] };

/** 제목마다 원래 책의 절 주소로도 찾아오게 빈 표식을 붙인다. */
function bookAnchors(sections: Page["sections"]) {
  const ids = new Set(sections.map((section) => section.id));
  const bookIds = new Map(sections.filter((section) => section.bookId && !ids.has(section.bookId)).map((section) => [section.id, section.bookId]));
  return () => (tree: { children: HeadingNode[] }) => {
    for (const node of tree.children) {
      const id = bookIds.get(String(node.properties?.["id"] ?? ""));
      if (id) node.children?.unshift({ type: "element", tagName: "span", properties: { id }, children: [] });
    }
  };
}

/** 읽는 절이 바뀔 때마다 다시 그리면 표와 코드의 초점과 가로 스크롤이 풀린다. 글이 바뀔 때만 그린다. */
export const Article = memo(function Article({ page }: { page: Page }) {
  return (
    <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSlug, bookAnchors(page.sections)]} components={components(page.slug)}>
      {page.markdown}
    </Markdown>
  );
});
