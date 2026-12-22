/** 사이트 데이터 저장을 막은 브라우저에서는 sessionStorage 를 만지기만 해도 오류가 난다. 책은 저장 없이도 읽을 수 있어야 한다. */
export function readTab(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch (error) {
    console.warn("탭 저장소를 읽지 못했습니다", error);
    return null;
  }
}

/** 저장했으면 true. */
export function writeTab(key: string, value: string): boolean {
  try {
    sessionStorage.setItem(key, value);
    return true;
  } catch (error) {
    console.warn("탭 저장소에 쓰지 못했습니다", error);
    return false;
  }
}
