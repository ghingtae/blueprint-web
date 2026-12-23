<!-- bcode 가 만든 문서다. 손으로 고치지 않는다. -->

# 구조

소스 폴더에서 만든다. 폴더가 바뀌면 함께 바뀐다.

## 업무 단위

- [architecture](domains/architecture.md)
- [handbook](domains/handbook.md)

## `src` (typescript)

```text
src/
  app/                            여러 컨텍스트를 모으는 시작점
  architecture/                   업무 단위
    adapter/                      바깥과 만나는 코드
      inbound/                    바깥이 먼저 부르는 코드
      outbound/                   바깥을 부르는 코드
    application/                  유스케이스와 포트
    domain/                       업무 규칙
    infrastructure/               설정과 조립
  core/                           공통 기본 타입
    platform/                     공통 절차
  handbook/                       업무 단위
    adapter/                      바깥과 만나는 코드
      inbound/                    바깥이 먼저 부르는 코드
      outbound/                   바깥을 부르는 코드
    application/                  유스케이스와 포트
    domain/                       업무 규칙
    infrastructure/               설정과 조립
  shared/                         함께 쓰는 화면 부품
    ui/
```
