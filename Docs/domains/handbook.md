# 책 읽기 (handbook)

책의 글을 차례대로 보여 주고, 찾고, 글 사이를 이동하게 한다. 글 자체는 여기서 쓰지 않고 `content/` 에 가져온 것을 읽기만 한다.

## 용어

| 말 | 뜻 | 코드의 이름 |
|---|---|---|
| 글 | 책의 한 편. 주소(slug)로 가리킨다 | `Page` |
| 절 | 글 안의 제목 하나와 그 아래 글 | `Section` |
| 차례 | 글을 읽는 순서. 세 묶음으로 나뉜다 | `CONTENTS`, `PageGroup` |
| 요약 | 글 앞에 접어 둔 짧은 글 | `ABSTRACT_ID` |
| 질문 | 첫 화면의 자주 묻는 질문. 답마다 근거가 되는 절이 있다 | `Question` |

## 규칙

| 규칙 | 코드 |
|---|---|
| 앞 글과 다음 글은 차례의 순서를 따르고, 묶음이 바뀌어도 이어진다. 처음과 끝에는 한쪽이 없다 | `src/handbook/domain/page.ts` |
| 폴더를 가리키는 주소는 그 폴더의 `index` 글이다 | `src/handbook/domain/page.ts` |
| 글 안의 상대 링크는 `.md` 로 끝날 때만 책의 글로 본다. 바깥 주소와 같은 글 안의 링크는 그대로 둔다 | `src/handbook/domain/page.ts` |
| 없는 글은 오류가 아니라 "없음"(`null`)이다 | `src/handbook/application/pageSourcePort.ts` |
| 찾기는 적은 낱말이 모두 들어 있어야 나온다. 절은 글 이름의 도움을 받지만 낱말 하나는 스스로 담고 있어야 한다 | `src/handbook/domain/search.ts` |
| 제목에 든 것이 본문에 든 것보다 앞에 나오고, 많아도 12개까지 보인다 | `src/handbook/domain/search.ts` |
| 접어 둔 요약에만 있는 낱말로 찾았으면 요약을 펼친 자리로 보낸다 | `src/handbook/domain/search.ts` |

## 다른 업무와의 관계

다른 업무를 부르지 않는다. 화면을 하나로 모으는 일은 `src/app/` 이 한다.
