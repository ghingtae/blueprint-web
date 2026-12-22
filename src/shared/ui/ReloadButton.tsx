/** 브라우저가 실패한 파일을 기억할 수 있어서, 다시 요청하지 않고 화면을 새로 읽는다. */
export function ReloadButton() {
  return (
    <button type="button" className="reload" onClick={() => location.reload()}>
      다시 열기
    </button>
  );
}
