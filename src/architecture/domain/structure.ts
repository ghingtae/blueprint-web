import type { Place } from "@/architecture/domain/place";

export const LANGUAGES = ["rust", "node", "java", "python", "react", "next", "swift", "kotlin"] as const;
export type Language = (typeof LANGUAGES)[number];

export type SourceFile = {
  path: string;
  name: string;
  place: Place;
  note: string;
  codeLanguage: string;
  code: string;
};

export type Structure = {
  language: Language;
  root: string;
  context: string;
  files: SourceFile[];
};

export type Rule = { id: string; title: string; rule: string; fix: string };

export function filesIn(structure: Structure, place: Place): SourceFile[] {
  return structure.files.filter((file) => file.place === place);
}
