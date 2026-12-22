import type { Language, Rule, Structure } from "@/architecture/domain/structure";

export interface StructureSourcePort {
  structure(language: Language): Promise<Structure>;
  rules(): Promise<Rule[]>;
}
