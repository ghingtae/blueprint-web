import { type MouseEvent, useEffect, useRef } from "react";
import { Contents } from "@/handbook/adapter/inbound/Contents";
import { homePath } from "@/handbook/adapter/inbound/links";
import { groupOf } from "@/handbook/domain/page";
import { Icon } from "@/shared/ui/Icon";
import { ThemeButtons } from "@/shared/ui/ThemeButtons";

/** 좁은 화면의 차례. 지금 어디인지 보이는 줄을 누르면 왼쪽에서 서랍이 나온다. */
export function ContentsDrawer({ slug }: { slug: string }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const group = groupOf(slug);
  const link = group?.pages.find((page) => page.slug === slug);

  // 뒤로 가기로 글이 바뀌어도 닫는다.
  useEffect(() => drawer.current?.close(), [slug]);

  function open() {
    drawer.current?.showModal();
    drawer.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
  }

  function click(event: MouseEvent) {
    const outside = event.target === drawer.current;
    if (outside || (event.target instanceof Element && event.target.closest("a"))) drawer.current?.close();
  }

  return (
    <>
      <button type="button" className="whereabouts" aria-haspopup="dialog" onClick={open}>
        <Icon name="menu" />
        <span className="hidden-text">책 차례 열기, </span>
        <span>{group?.title ?? "책 차례"}</span>
        {link && <Icon name="next" />}
        {link && <strong>{link.title}</strong>}
      </button>
      <dialog ref={drawer} className="drawer" aria-label="책 차례" onClick={click}>
        <div className="drawer-body">
          <div className="drawer-top">
            <a className="docs-brand" href={homePath()}>
              <Icon name="cube" size={20} />
              blueprint
            </a>
            <ThemeButtons />
            <button type="button" className="icon-button" aria-label="닫기" onClick={() => drawer.current?.close()}>
              <Icon name="close" />
            </button>
          </div>
          <nav aria-label="책 차례">
            <Contents slug={slug} />
            <section>
              <h2>도움말</h2>
              <ul>
                <li>
                  <a href={`${homePath()}#faq`}>자주 묻는 질문</a>
                </li>
              </ul>
            </section>
          </nav>
        </div>
      </dialog>
    </>
  );
}
