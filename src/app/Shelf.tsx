import { pagePath } from "@/handbook/adapter/inbound/links";
import { CONTENTS } from "@/handbook/domain/page";

/** 책의 차례. */
export function Shelf() {
  return (
    <div className="shelf">
      {CONTENTS.map((group) => (
        <section key={group.key}>
          <h2>{group.title}</h2>
          <ul>
            {group.pages.map((page) => (
              <li key={page.slug}>
                <a href={pagePath(page.slug)}>
                  <span>{page.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
