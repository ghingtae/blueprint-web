# 커밋과 푸시 전에 돌릴 명령. 레포에 맞게 고친다. 한 줄이라도 실패하면 멈춘다.
# in_project <소스 루트> <파일> <명령>...: 소스 루트에서 위로 올라가며 <파일>이 있는 폴더를 찾아 거기서 명령을 돌린다.

lint() {
  npx tsc --noEmit
}

run_tests() {
  npm test
}

build() {
  npm run build
}
