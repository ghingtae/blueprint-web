import Markdown, { type Components } from "react-markdown";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { figurePath, homePath, pagePath } from "@/handbook/adapter/inbound/links";
import { resolveLink } from "@/handbook/domain/page";
import { CodeBlock } from "@/shared/ui/CodeBlock";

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
          <img src={figurePath(name)} alt={alt ?? ""} loading="lazy" />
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

export function Article({ slug, markdown }: { slug: string; markdown: string }) {
  return (
    <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSlug]} components={components(slug)}>
      {markdown}
    </Markdown>
  );
}
