type Area = "sessionStorage" | "localStorage";

/** 사이트 데이터 저장을 막은 브라우저에서는 저장소를 만지기만 해도 오류가 난다. 책은 저장 없이도 읽을 수 있어야 한다. */
export function readStored(area: Area, key: string): string | null {
  try {
    return window[area].getItem(key);
  } catch (error) {
    console.warn("저장한 값을 읽지 못했습니다", error);
    return null;
  }
}

/** 저장했으면 true. */
export function writeStored(area: Area, key: string, value: string): boolean {
  try {
    window[area].setItem(key, value);
    return true;
  } catch (error) {
    console.warn("값을 저장하지 못했습니다", error);
    return false;
  }
}
