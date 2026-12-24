import type { Judgement } from "@/architecture/domain/dependency";
import type { Place } from "@/architecture/domain/place";
import type { Language } from "@/architecture/domain/structure";

export const LANGUAGE_NAMES: Record<Language, string> = {
  rust: "Rust",
  node: "Node.js",
  java: "Java",
  python: "Python",
  react: "React",
  next: "Next.js",
  swift: "Swift",
  kotlin: "Kotlin",
};

export const PLACE_TEXT: Record<Place, { folder: string; role: string }> = {
  domain: { folder: "domain", role: "업무 규칙. 프레임워크, DB, HTTP를 모른다." },
  application: { folder: "application", role: "일의 순서(유스케이스)와, 바깥에 바라는 약속(포트)." },
  inbound: { folder: "adapter/inbound", role: "바깥이 먼저 부르는 코드. API 핸들러, 화면." },
  outbound: { folder: "adapter/outbound", role: "바깥을 부르는 코드. DB, 외부 API, 모델 추론." },
  infrastructure: { folder: "infrastructure", role: "조립. 어느 약속에 어느 구현을 끼울지 정한다." },
  app: { folder: "app", role: "실행 시작점. 여러 업무를 한데 모은다." },
  sharedUi: { folder: "shared/ui", role: "여러 화면이 함께 쓰는 디자인 부품." },
  core: { folder: "core", role: "모두가 쓰는 기본 타입(types)과 공통 절차(platform)." },
  otherContext: { folder: "다른 업무", role: "결제처럼 따로 나뉜 업무. 서로의 코드를 직접 쓰지 않는다." },
};

export function judgementLabel(judgement: Judgement): string {
  switch (judgement.kind) {
    case "same":
      return "여기";
    case "allowed":
      return "쓸 수 있음";
    case "partly":
      return judgement.only === "port" ? "약속(포트)만" : "기본 타입만";
    case "blocked":
      return `막힘 ${judgement.rule}`;
  }
}
