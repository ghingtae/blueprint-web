# 구조 살펴보기 (architecture)

언어별 폴더 구조와, 어느 자리의 코드가 어느 자리의 코드를 불러도 되는지를 눌러 보며 익히게 한다. 진짜 검사는 bcode 가 하고, 여기서는 같은 판정을 보여 주기만 한다.

## 용어

| 말 | 뜻 | 코드의 이름 |
|---|---|---|
| 계층 | 업무 안에서 코드가 맡은 역할 다섯 가지 | `Layer` |
| 자리 | 계층에 `app`, `shared/ui`, `core`, 다른 업무를 더한 것 | `Place` |
| 판정 | 한 자리가 다른 자리를 불러도 되는지. 같은 자리, 됨, 일부만 됨, 안 됨 | `Judgement` |
| 구조 | 한 언어의 예제 파일들과 그 자리 | `Structure` |

## 규칙

| 규칙 | 어기면 | 코드 |
|---|---|---|
| 계층은 안쪽만 부른다 | A03 | `src/architecture/domain/dependency.ts` |
| 다른 업무를 바로 부르지 않는다 | A04 | `src/architecture/domain/dependency.ts` |
| inbound 와 outbound 는 서로 부르지 않는다 | A05 | `src/architecture/domain/dependency.ts` |
| `app` 은 모두 부를 수 있고, `app` 을 부를 수 있는 곳은 없다. `core` 는 아무것도 부르지 않는다. `shared/ui` 는 `core` 만 부르고, 화면(inbound)과 `app` 만 이것을 부른다 | A07 | `src/architecture/domain/dependency.ts` |
| domain 은 `core` 의 기본 타입만, outbound 는 application 의 포트만 부른다 | 일부만 됨 | `src/architecture/domain/dependency.ts` |
| 판정은 bcode 검사기와 같아야 한다. 검사기로 얻은 답과 견주는 시험이 지킨다 | 시험 실패 | `src/architecture/domain/dependency.ts` |
| 어느 자리에도 맞지 않는 경로는 자리가 없다(`null`) | | `src/architecture/domain/place.ts` |

## 다른 업무와의 관계

다른 업무를 부르지 않는다. 화면을 하나로 모으는 일은 `src/app/` 이 한다.
