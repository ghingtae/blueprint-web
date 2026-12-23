import town from "@/app/town.svg";
import { pagePath } from "@/handbook/adapter/inbound/links";
import { CONTENTS } from "@/handbook/domain/page";
import { DitherImage } from "@/shared/ui/DitherImage";
import { DitherText } from "@/shared/ui/DitherText";

/** 첫 화면의 맺음. */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-body">
        <nav aria-label="맺음 메뉴">
          {CONTENTS.map((group) => (
            <a key={group.key} href={pagePath(group.pages[0]?.slug ?? "")}>
              {group.title}
            </a>
          ))}
          <a href={pagePath("contributing")}>책 고치는 방법</a>
          <a href="https://github.com/ghingtae/tool-rust-blueprint-bcode">GitHub</a>
        </nav>
      </div>
      <DitherText className="wordmark" text="blueprint" width={760} />
      <DitherImage className="town" src={town} alt="평면이 같은 집들이 이어진 마을" />
    </footer>
  );
}
