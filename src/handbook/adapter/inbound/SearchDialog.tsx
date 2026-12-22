import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { pagePath } from "@/handbook/adapter/inbound/links";
import type { Handbook } from "@/handbook/application/handbook";
import { type SearchHit, splitByMatch } from "@/handbook/domain/search";

function Marked({ text, query }: { text: string; query: string }) {
  return splitByMatch(text, query).map((part, index) => (part.matched ? <mark key={index}>{part.text}</mark> : part.text));
}

export function SearchDialog({ handbook, onClose, onGo }: { handbook: Handbook; onClose: () => void; onGo: (path: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [searched, setSearched] = useState("");
  const [chosen, setChosen] = useState(0);
  const [failure, setFailure] = useState("");

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  useEffect(() => {
    let current = true;
    handbook.search(query).then(
      (found) => {
        if (!current) return;
        setFailure("");
        setHits(found);
        setSearched(query);
        setChosen(0);
      },
      (error: unknown) => current && setFailure(error instanceof Error ? error.message : String(error)),
    );
    return () => {
      current = false;
    };
  }, [handbook, query]);

  useEffect(() => {
    document.getElementById(`hit-${chosen}`)?.scrollIntoView({ block: "nearest" });
  }, [chosen, hits]);

  function move(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setChosen((now) => Math.max(0, Math.min(hits.length - 1, now + (event.key === "ArrowDown" ? 1 : -1))));
    }
    const hit = hits[chosen];
    if (event.key === "Enter" && hit) onGo(pagePath(hit.slug, hit.sectionId));
  }

  const empty = query.trim() !== "" && hits.length === 0 && !failure;
  const nothing = empty && (searched === query ? "맞는 글이 없습니다. 더 짧은 낱말로 찾아보세요." : "찾는 중입니다.");

  return (
    <dialog ref={dialog} className="search" onClose={onClose} onClick={(event) => event.target === dialog.current && onClose()} aria-label="책 검색">
      <input
        type="search"
        autoFocus
        placeholder="포트, 유스케이스, A03"
        aria-label="검색어"
        role="combobox"
        aria-expanded={hits.length > 0}
        aria-controls="search-hits"
        aria-activedescendant={hits[chosen] ? `hit-${chosen}` : undefined}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={move}
      />
      <ul id="search-hits" role="listbox" aria-label="찾은 곳">
        {hits.map((hit, index) => (
          <li key={`${hit.slug}#${hit.sectionId}`} role="presentation">
            <a
              id={`hit-${index}`}
              role="option"
              aria-selected={index === chosen}
              href={pagePath(hit.slug, hit.sectionId)}
              data-chosen={index === chosen || undefined}
              onClick={onClose}
            >
              <strong><Marked text={hit.sectionTitle} query={searched} /></strong>
              <span>
                <Marked text={hit.pageTitle} query={searched} />
              </span>
              <small><Marked text={hit.excerpt} query={searched} /></small>
            </a>
          </li>
        ))}
      </ul>
      {failure && <p role="alert">검색하지 못했습니다. {failure}</p>}
      {nothing && (
        <p className="quiet" aria-hidden="true">
          {nothing}
        </p>
      )}
      {hits.length > 0 && (
        <p className="search-keys" aria-hidden="true">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> 고르기
          </span>
          <span>
            <kbd>Enter</kbd> 열기
          </span>
          <span>
            <kbd>Esc</kbd> 닫기
          </span>
        </p>
      )}
      <span className="hidden-text" role="status">
        {hits.length > 0 ? `찾은 곳 ${hits.length}개를 보입니다. 위아래 화살표로 고르고 Enter로 엽니다.` : nothing}
      </span>
    </dialog>
  );
}
