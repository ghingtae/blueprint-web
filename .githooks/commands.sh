# 커밋과 푸시 전에 돌릴 명령. 레포에 맞게 고친다. 한 줄이라도 실패하면 멈춘다.
# in_project <소스 루트> <파일> <명령>...: 소스 루트에서 위로 올라가며 <파일>이 있는 폴더를 찾아 거기서 명령을 돌린다.

lint() {
  # npx 는 패키지가 깔려 있지 않으면 이름만 같은 다른 패키지(tsc)를 받아 실행한다.
  [ -x node_modules/.bin/tsc ] || { echo "패키지가 없다. 먼저 npm ci 를 실행한다." >&2; return 1; }
  node_modules/.bin/tsc --noEmit
}

run_tests() {
  npm test
}

build() {
  # package.json 과 lock 이 어긋나면 배포의 npm ci 가 실패한다.
  npm ci --dry-run --ignore-scripts --prefer-offline --no-audit --no-fund >/dev/null
  npm run build
}
