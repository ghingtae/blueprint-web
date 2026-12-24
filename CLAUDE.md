# frontend-react-blueprint-book

blueprint 책을 읽고, 구조를 직접 눌러 보며 익히는 웹

이 레포는 팀 공통 아키텍처를 쓴다. 코드를 쓰기 전에 bcode 의 mode 스킬을 읽는다.
규칙은 서비스 크기와 관계없이 같고, 예외를 두지 않는다.

## 컨텍스트

소스 루트는 `src` 다. 컨텍스트를 더하면 `archcheck.toml` 에도 더한다.

- `handbook`: 책의 글을 읽고 찾고 이동한다
- `architecture`: 언어별 폴더 구조와 계층 사이의 의존 규칙을 보여 준다

## 브랜치

- 작업은 `develop` 에서 가지를 내고 `develop` 으로 PR 을 연다. `main` 과 `develop` 에 바로 푸시하지 않는다.
- GitHub 는 PR 을 검사하지 않는다. 푸시할 때 `.githooks/pre-push` 가 구조, 타입, 테스트, 빌드를 이 컴퓨터에서 검사한다.
- 환경은 공개 사이트(`prod`) 하나다. `main` 에 합쳐도 배포되지 않는다. `main` 에 `v1.2.3` 꼴의 태그를 붙이고 `deploy-prod` 를 그 태그로 실행한다. 되돌릴 때는 예전 태그로 실행한다.
- 배포는 사람이 하자고 한 뒤에만 한다. 배포 순서는 `_deploy.yml` 에만 적는다.
- 급한 수정만 `main` 에서 `hotfix/` 가지를 내고, 합친 뒤 `develop` 에도 넣는다.

## 명령

- 빌드: `npm run build`. 구조를 어기면 실패한다. 검사하는 bcode 의 버전은 `package.json` 에 적은 태그다
- bcode 올리기: `npm install -D bcode@github:ghingtae/tool-rust-blueprint-bcode#v<버전>`. `package.json` 의 숫자만 바꾸면 옛 것이 그대로 남는다
- 테스트: `npm test`
- 책의 글 가져오기: `npm run content -- <blueprint 레포 경로>`. `content/` 는 여기서 고치지 않는다
- 그림 크기 다시 적기: `node scripts/figure-sizes.ts`. 글을 가져올 때는 저절로 돈다
- 파비콘 다시 그리기: `node scripts/draw-icons.mjs`
- 픽셀 글꼴 다시 만들기: `python3 scripts/subset-fonts.py <galmuri dist>`. 테스트가 빠진 글자를 알리면 돌린다
- 문서: `Docs/structure.md` 는 코드에서 만든다. 손으로 고치지 않고 bcode 의 docs 스킬로 다시 만든다. `Docs/domains/` 는 업무 규칙이 바뀌면 함께 고친다
- 커밋·푸시 전 검사: 새로 받은 컴퓨터에서 한 번 켠다. `git config core.hooksPath .githooks`
- 구조 검사: `node_modules/bcode/bin/bcode check`
