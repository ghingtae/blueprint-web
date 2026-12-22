import { parse } from "smol-toml";
import { parseLanguageDocument } from "@/architecture/adapter/outbound/languageDocument";
import type { StructureSourcePort } from "@/architecture/application/structureSourcePort";
import type { Rule } from "@/architecture/domain/structure";

const documents = import.meta.glob<string>("/content/languages/*.md", { query: "?raw", import: "default" });

export function parseRules(toml: string): Rule[] {
  const list = parse(toml)["rule"];
  if (!Array.isArray(list)) throw new Error("rules.toml 에 rule 목록이 없습니다");
  return list.map((item) => {
    if (typeof item !== "object" || item === null) throw new Error("rules.toml 의 규칙이 표가 아닙니다");
    const text = (key: string): string => {
      const value: unknown = Reflect.get(item, key);
      if (typeof value !== "string") throw new Error(`rules.toml 의 규칙에 ${key} 가 없습니다`);
      return value;
    };
    return { id: text("id"), title: text("title"), rule: text("rule"), fix: text("fix") };
  });
}

export const bundledStructureSource: StructureSourcePort = {
  async structure(language) {
    const load = documents[`/content/languages/${language}.md`];
    if (!load) throw new Error(`${language} 문서가 없습니다`);
    return parseLanguageDocument(language, await load());
  },
  async rules() {
    const { default: toml } = await import("/content/rules.toml?raw");
    return parseRules(toml);
  },
};
