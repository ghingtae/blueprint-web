import blackBare from "@/app/icons/black-bare.svg?inline";
import black from "@/app/icons/black.svg?inline";
import blueBare from "@/app/icons/blue-bare.svg?inline";
import blue from "@/app/icons/blue.svg?inline";
import orangeBare from "@/app/icons/orange-bare.svg?inline";
import orange from "@/app/icons/orange.svg?inline";
import type { GroupKey } from "@/handbook/domain/page";

/** 보고 있는 탭은 원 없는 큐브(front), 뒤에 있는 탭은 원 안의 큐브(back)다. */
export type Icon = { front: string; back: string };

const BLACK: Icon = { front: blackBare, back: black };

/**
 * 묶음마다 색이 다른 파비콘. 어느 묶음도 아니면 home 이다.
 * 그림을 페이지 안에 넣는다. 파일로 두면 새로 배포한 뒤 열어 둔 탭이 사라진 파일을 찾고, 브라우저는 주소가 같은 파비콘을 다시 받지 않는다.
 */
export const ICONS: Record<GroupKey | "home", Icon> = {
  home: BLACK,
  methodology: { front: orangeBare, back: orange },
  languages: { front: blueBare, back: blue },
  bcode: BLACK,
};
