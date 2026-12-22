import { CopyButton } from "@/shared/ui/CopyButton";
import { highlight } from "@/shared/ui/highlight";

export function CodeBlock({ code, language, title }: { code: string; language: string; title?: string | undefined }) {
  const html = highlight(code, language);
  return (
    <figure className="code">
      {title && <figcaption>{title}</figcaption>}
      <pre tabIndex={0}>{html === null ? <code>{code}</code> : <code dangerouslySetInnerHTML={{ __html: html }} />}</pre>
      <CopyButton text={code} label="복사" />
    </figure>
  );
}
