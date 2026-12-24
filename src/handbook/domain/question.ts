export type Question = {
  question: string;
  answer: string;
  /** 답의 근거가 되는 글과 절. */
  source: { slug: string; section: string; label: string };
};

export const QUESTIONS: Question[] = [
  {
    question: "blueprint와 bcode는 무엇이 다른가요?",
    answer:
      "blueprint는 모든 서비스가 함께 쓰는 설계도이고, bcode는 AI가 그 설계도대로 짓는지 검사하는 Claude Code 플러그인입니다. 이 책은 설계도를 설명하고, bcode는 그 내용을 지키게 합니다.",
    source: { slug: "methodology/00-prologue", section: "8-사람이-매번-확인하지-않는다-bcode", label: "0편에서 bcode가 나온 이유 읽기" },
  },
  {
    question: "언어가 달라도 정말 폴더가 같나요?",
    answer:
      "업무 폴더 안의 계층은 모든 언어에서 같습니다. 달라지는 것은 맨 위 폴더 이름과 파일을 묶는 단위입니다. Rust는 계층마다 crate를, Swift는 target을 두고, 나머지 언어는 폴더로 나눕니다. 다만 Kotlin은 domain을 따로 빌드합니다.",
    source: { slug: "languages/index", section: "같은-자리-다른-파일", label: "언어마다 나란히 보기" },
  },
  {
    question: "화면 두 개짜리 작은 서비스도 이렇게 나눠야 하나요?",
    answer:
      "네. 처음에는 무겁게 느껴지지만 서비스 크기로 규칙을 바꾸지 않습니다. 작은 서비스도 기능이 붙으며 커지고, 그때 구조를 맞추는 비용이 처음부터 지키는 비용보다 크기 때문입니다.",
    source: { slug: "methodology/05-ai-harness", section: "22-비용과-대응", label: "5편에서 비용과 대응 읽기" },
  },
  {
    question: "규칙을 지키기 어려운 코드는 예외로 둘 수 있나요?",
    answer:
      "예외 목록은 없습니다. 지킬 수 없는 자리를 찾으면 그 자리를 고쳐 같은 구조로 맞춥니다. 맞는 코드를 검사기가 막았다면 코드가 아니라 검사기를 고칩니다.",
    source: { slug: "methodology/05-ai-harness", section: "23-예외를-두지-않는다", label: "예외를 두지 않는 이유 읽기" },
  },
  {
    question: "이미 만든 서비스에도 쓸 수 있나요?",
    answer:
      "네. 레포에 설정 파일을 두고 업무 목록을 적으면 구조 검사가 시작됩니다. 기존 코드를 옮길 때는 AI에게 “이 서비스를 우리 구조로 다시 만들어 줘”라고 말하면 됩니다.",
    source: { slug: "harness/install", section: "서비스-레포에-적용하기", label: "있던 레포에 적용하는 순서 보기" },
  },
  {
    question: "bcode를 켜면 무엇이 달라지나요?",
    answer:
      "설정한 레포에서는 AI가 파일을 저장할 때마다 구조를 검사하고, 어긋나면 바로 알려 고치게 합니다. .env나 키 파일처럼 AI가 보면 안 되는 파일은 모든 레포에서 막습니다.",
    source: { slug: "harness/install", section: "켜지면-일어나는-일", label: "켜지면 일어나는 일 모두 보기" },
  },
  {
    question: "어떤 언어를 쓸 수 있나요?",
    answer:
      "Rust, Node.js, Java, Python, React, Next.js, Swift, Kotlin을 다룹니다. Go, C#, Vue처럼 여기에 없는 언어와 프레임워크는 아직 이 책과 bcode가 다루지 않습니다.",
    source: { slug: "languages/index", section: "아직-없는-언어", label: "아직 없는 언어 보기" },
  },
];
