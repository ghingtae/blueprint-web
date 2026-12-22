import { placeOf } from "@/architecture/domain/place";
import type { Language, SourceFile, Structure } from "@/architecture/domain/structure";

type Tree = { root: string; notes: Map<string, string> };

/** "├── name   설명" 꼴의 폴더 그림을 읽어 경로마다 설명을 돌려준다. */
export function parseTree(text: string): Tree {
  const [first = "", ...lines] = text.trimEnd().split("\n");
  const root = first.trim().replace(/\/$/, "");
  const notes = new Map<string, string>();
  const parents: string[] = [];
  for (const line of lines) {
    const match = /^([│ ]*)[├└]── (\S+)\s*(.*)$/.exec(line);
    if (!match) throw new Error(`폴더 그림을 읽지 못했습니다: ${line}`);
    const [, indent = "", name = "", note = ""] = match;
    parents.length = indent.length / 4;
    parents.push(name.replace(/\/$/, ""));
    notes.set(parents.join("/"), note);
  }
  return { root, notes };
}

/** 언어 문서의 폴더 그림과 제목 붙은 코드 블록에서 구조를 읽는다. */
export function parseLanguageDocument(language: Language, markdown: string): Structure {
  const section = markdown.split(/^## /m).find((part) => part.startsWith("폴더\n")) ?? "";
  const trees = [...section.matchAll(/^```text\n([\s\S]*?)^```/gm)].map((match) => parseTree(match[1] ?? ""));
  if (trees.length === 0) throw new Error(`${language} 문서에 폴더 그림이 없습니다`);

  const files: SourceFile[] = [];
  for (const match of markdown.matchAll(/^( *)```(\w+) title="([^"]+)"\n([\s\S]*?)^\1```/gm)) {
    const [, indent = "", codeLanguage = "", path = "", body = ""] = match;
    const tree = trees.find(({ root }) => path.startsWith(`${root}/`));
    if (!tree) continue;
    const relative = path.slice(tree.root.length + 1);
    const place = placeOf(relative);
    if (!place) continue;
    files.push({
      path,
      name: relative.split("/").at(-1) ?? relative,
      place,
      note: tree.notes.get(relative) ?? "",
      codeLanguage,
      code: body.replaceAll(new RegExp(`^${indent}`, "gm"), "").trimEnd(),
    });
  }
  const layered = [...(trees.at(-1)?.notes.keys() ?? [])].find((path) => path.endsWith("/infrastructure"));
  if (!layered) throw new Error(`${language} 문서에서 컨텍스트를 찾지 못했습니다`);
  return { language, root: trees.at(-1)?.root ?? "", context: layered.split("/")[0] ?? "", files };
}
