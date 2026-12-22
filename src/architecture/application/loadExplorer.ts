import type { StructureSourcePort } from "@/architecture/application/structureSourcePort";
import type { Language, Rule, Structure } from "@/architecture/domain/structure";

export type Explorer = { structure: Structure; rules: Rule[] };
export type LoadExplorer = (language: Language) => Promise<Explorer>;

export function createLoadExplorer(source: StructureSourcePort): LoadExplorer {
  return async (language) => {
    const [structure, rules] = await Promise.all([source.structure(language), source.rules()]);
    return { structure, rules };
  };
}
