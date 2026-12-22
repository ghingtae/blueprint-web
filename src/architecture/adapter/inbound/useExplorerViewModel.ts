import { useEffect, useState } from "react";
import type { Explorer, LoadExplorer } from "@/architecture/application/loadExplorer";
import type { Place } from "@/architecture/domain/place";
import type { Language } from "@/architecture/domain/structure";

export type ExplorerState =
  | { status: "loading" }
  | { status: "failed"; message: string }
  | { status: "ready"; explorer: Explorer };

export function useExplorerViewModel(loadExplorer: LoadExplorer) {
  const [language, setLanguage] = useState<Language>("rust");
  const [from, setFrom] = useState<Place>("inbound");
  const [to, setTo] = useState<Place | null>("application");
  const [state, setState] = useState<ExplorerState>({ status: "loading" });

  useEffect(() => {
    let current = true;
    loadExplorer(language).then(
      (explorer) => current && setState({ status: "ready", explorer }),
      (error: unknown) =>
        current && setState({ status: "failed", message: error instanceof Error ? error.message : String(error) }),
    );
    return () => {
      current = false;
    };
  }, [language, loadExplorer]);

  return {
    // 새 언어를 읽는 동안은 화면에 있는 언어를 가리킨다.
    language: state.status === "ready" ? state.explorer.structure.language : language,
    from,
    to,
    state,
    chooseLanguage: setLanguage,
    enter(place: Place) {
      setFrom(place);
      setTo(null);
    },
    point(place: Place) {
      setTo((now) => (now === place || place === from ? null : place));
    },
  };
}
