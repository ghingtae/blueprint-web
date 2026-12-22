import { describe, expect, it } from "vitest";
import { judge } from "@/architecture/domain/dependency";
import { PLACES } from "@/architecture/domain/place";
import checker from "./checker-judgements.json";

// checker-judgements.json 은 bcode 검사기(archcheck.py)의 edge_rule 에서 뽑은 정답표다.
describe("의존 판정은 bcode 검사기와 같다", () => {
  for (const from of PLACES) {
    for (const to of PLACES) {
      if (from === to) continue;
      it(`${from} → ${to}`, () => {
        const judgement = judge(from, to);
        const table: Record<string, Record<string, string | null>> = checker;
        expect(judgement.kind === "blocked" ? judgement.rule : null).toBe(table[from]?.[to]);
      });
    }
  }

  it("domain 은 core 의 기본 타입만 쓴다. core/platform 은 A03 이다", () => {
    expect(judge("domain", "core")).toEqual({ kind: "partly", only: "types" });
  });
});
