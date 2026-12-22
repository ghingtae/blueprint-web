import { pagePath } from "@/handbook/adapter/inbound/links";
import { CONTENTS } from "@/handbook/domain/page";

export function Contents({ slug }: { slug: string }) {
  return (
    <>
      {CONTENTS.map((group) => (
        <section key={group.title}>
          <h2>{group.title}</h2>
          <ul>
            {group.pages.map((page) => (
              <li key={page.slug}>
                <a href={pagePath(page.slug)} aria-current={page.slug === slug ? "page" : undefined}>
                  {page.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
