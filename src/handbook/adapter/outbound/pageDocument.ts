import GithubSlugger from "github-slugger";
import { parse as parseToml } from "smol-toml";
import { parse as parseYaml } from "yaml";
import type { Page, Section } from "@/handbook/domain/page";

const RULES_MARK = "<!-- rules.toml -->";

function plain(markdown: string): string {
  return markdown
    .replaceAll(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replaceAll(/[*`]|\|/g, " ")
    .replaceAll(/\s+/g, " ")
    .trim();
}

/** MkDocs(python-markdown)가 절 주소를 짓는 방법. 한글은 버리고, 남은 것이 없거나 겹치면 번호를 붙인다. */
function bookSlugger() {
  const used = new Set<string>();
  return (title: string) => {
    let id = title
      .normalize("NFKD")
      .replaceAll(/[^\x00-\x7f]/g, "")
      .replaceAll(/[^\w\s-]/g, "")
      .trim()
      .toLowerCase()
      .replaceAll(/[-\s]+/g, "-");
    while (!id || used.has(id)) {
      const numbered = /^(.*)_(\d+)$/.exec(id);
      id = numbered ? `${numbered[1]}_${Number(numbered[2]) + 1}` : `${id}_1`;
    }
    used.add(id);
    return id;
  };
}

/** 첫 절 앞의 글은 글 제목을 단 절로 담는다. pageTitle 은 markdown 에서 뗀 큰 제목이다. */
export function parseSections(markdown: string, pageTitle: string, hadHeading: boolean): Section[] {
  const bookId = bookSlugger();
  if (hadHeading) bookId(pageTitle);
  const slugger = new GithubSlugger();
  const sections: Section[] = [];
  let body: string[] = [];
  let fenced = false;
  const close = () => {
    const text = plain(body.join(" "));
    const last = sections.at(-1);
    if (last) last.text = text;
    else if (text) sections.push({ id: "", bookId: "", level: 1, title: pageTitle, text });
    body = [];
  };
  for (const line of markdown.split("\n")) {
    if (/^\s*```/.test(line)) fenced = !fenced;
    const heading = fenced ? null : /^(#{1,6}) (.+)$/.exec(line);
    if (heading) {
      close();
      const title = plain(heading[2] ?? "");
      sections.push({ id: slugger.slug(title), bookId: bookId(title), level: heading[1]?.length ?? 1, title, text: "" });
    } else if (!/^\s*(```|\|?[-:| ]+\|?$)/.test(line)) {
      body.push(line);
    }
  }
  close();
  return sections;
}

export function rulesMarkdown(toml: string): string {
  const rules = parseToml(toml)["rule"];
  if (!Array.isArray(rules)) throw new Error("rules.toml 에 rule 목록이 없습니다");
  return rules
    .map((rule) => {
      const text = (key: string) => String(Reflect.get(Object(rule), key) ?? "");
      return `## ${text("id")}\n\n**${text("title")}**\n\n${text("rule")}\n\n**고치는 법**: ${text("fix")}\n\n**근거**: 개발 방법론 ${text("doc")}`;
    })
    .join("\n\n");
}

/** MkDocs 의 접는 상자(??? note "제목")를 제목과 본문으로 푼다. */
function unfoldDetails(markdown: string): string {
  return markdown.replaceAll(/^\?\?\? \w+ "([^"]+)"\n((?:\n| {4}.*\n?)*)/gm, (_, title: string, body: string) =>
    `**${title}**\n${body.replaceAll(/^ {4}/gm, "")}`,
  );
}

export function parsePage(slug: string, raw: string, rulesToml: string): Page {
  const front = /^---\n([\s\S]*?)\n---\n/.exec(raw);
  const meta: unknown = front ? parseYaml(front[1] ?? "") : {};
  const field = (key: string) => String(Reflect.get(Object(meta), key) ?? "").trim();
  let markdown = unfoldDetails(raw.slice(front?.[0].length ?? 0));
  if (markdown.includes(RULES_MARK)) markdown = markdown.replace(RULES_MARK, () => rulesMarkdown(rulesToml));
  const heading = /^\s*# (.+)\n/.exec(markdown);
  if (heading) markdown = markdown.slice(heading[0].length);
  const title = field("title") || plain(heading?.[1] ?? slug);
  return {
    slug,
    title,
    subtitle: field("subtitle"),
    byline: [field("author"), field("date")].filter(Boolean).join(" · "),
    abstract: field("abstract"),
    markdown,
    sections: parseSections(markdown, heading ? plain(heading[1] ?? "") : title, heading !== null),
  };
}
