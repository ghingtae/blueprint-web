import front from "@/app/icons/black-bare.svg?inline";
import back from "@/app/icons/black.svg?inline";

/**
 * 보고 있는 탭은 원 없는 큐브(front), 뒤에 있는 탭은 원 안의 큐브(back)다.
 * 그림을 페이지 안에 넣는다. 파일로 두면 새로 배포한 뒤 열어 둔 탭이 사라진 파일을 찾고, 브라우저는 주소가 같은 파비콘을 다시 받지 않는다.
 */
export const FAVICON = { front, back };
