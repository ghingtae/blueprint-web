import town from "@/app/town.svg";
import { pagePath } from "@/handbook/adapter/inbound/links";
import { CONTENTS } from "@/handbook/domain/page";
import { DitherEdge } from "@/shared/ui/DitherEdge";
import { DitherImage } from "@/shared/ui/DitherImage";
import { DitherText } from "@/shared/ui/DitherText";

/** 위가 밝은 종이면 그 색을 점으로 흩어 잇는다. */
export function SiteFooter({ afterPaper }: { afterPaper: boolean }) {
  return (
    <footer className="site-footer">
      {afterPaper && <DitherEdge className="sheet-edge" />}
      <div className="site-footer-body">
        <nav aria-label="맺음 메뉴">
          {CONTENTS.map((group) => (
            <a key={group.key} href={pagePath(group.pages[0]?.slug ?? "")}>
              {group.title}
            </a>
          ))}
          <a href={pagePath("contributing")}>책 고치는 방법</a>
          <a href="https://github.com/ghingtae/blueprint">GitHub</a>
        </nav>
      </div>
      <DitherText className="wordmark" text="blueprint" width={760} />
      <DitherImage className="town" src={town} alt="평면이 같은 집들이 이어진 마을" />
    </footer>
  );
}
