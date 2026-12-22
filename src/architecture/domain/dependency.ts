import { isLayer, type Layer, type Place } from "@/architecture/domain/place";

export type RuleId = "A03" | "A04" | "A05" | "A07";

export type Judgement =
  | { kind: "same" }
  | { kind: "allowed" }
  | { kind: "partly"; only: "port" | "types" }
  | { kind: "blocked"; rule: RuleId };

const INWARD: Record<Layer, readonly Layer[]> = {
  domain: ["domain"],
  application: ["domain", "application"],
  inbound: ["domain", "application", "inbound"],
  outbound: ["domain", "application", "outbound"],
  infrastructure: ["domain", "application", "inbound", "outbound", "infrastructure"],
};

const blocked = (rule: RuleId): Judgement => ({ kind: "blocked", rule });
const allowed: Judgement = { kind: "allowed" };

/** from 의 코드가 to 의 코드를 import 해도 되는가. bcode 검사기의 판정과 같다(tests/dependency.test.ts). */
export function judge(from: Place, to: Place): Judgement {
  if (from === to) return { kind: "same" };
  if (from === "app") return allowed;
  if (to === "app") return blocked("A07");
  if (from === "core") return blocked("A07");
  if (from === "sharedUi") return to === "core" ? allowed : blocked("A07");
  if (to === "core") return from === "domain" ? { kind: "partly", only: "types" } : allowed;
  if (to === "sharedUi") return from === "inbound" ? allowed : blocked("A07");
  if (from === "otherContext" || to === "otherContext") return blocked("A04");
  if (!isLayer(from) || !isLayer(to)) return allowed;
  if ((from === "inbound" && to === "outbound") || (from === "outbound" && to === "inbound")) return blocked("A05");
  if (!INWARD[from].includes(to)) return blocked("A03");
  if (from === "outbound" && to === "application") return { kind: "partly", only: "port" };
  return allowed;
}
