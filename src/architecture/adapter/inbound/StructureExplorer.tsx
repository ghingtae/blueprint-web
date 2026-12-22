import { useState } from "react";
import { FloorPlan } from "@/architecture/adapter/inbound/FloorPlan";
import { judgementLabel, LANGUAGE_NAMES, PLACE_TEXT } from "@/architecture/adapter/inbound/placeText";
import { useExplorerViewModel } from "@/architecture/adapter/inbound/useExplorerViewModel";
import type { LoadExplorer } from "@/architecture/application/loadExplorer";
import { judge } from "@/architecture/domain/dependency";
import { PLACES, type Place } from "@/architecture/domain/place";
import { filesIn, LANGUAGES, type Rule, type SourceFile } from "@/architecture/domain/structure";
import { CodeBlock } from "@/shared/ui/CodeBlock";
import { ReloadButton } from "@/shared/ui/ReloadButton";

function Verdict({ from, to, rules, onEnter }: { from: Place; to: Place | null; rules: Rule[]; onEnter: (place: Place) => void }) {
  if (!to) return <p className="verdict">흰 방은 지금 있는 자리입니다. 다른 방을 누르면 그 방의 코드를 가져다 써도 되는지 알려 줍니다.</p>;
  const judgement = judge(from, to);
  const rule = judgement.kind === "blocked" ? rules.find((candidate) => candidate.id === judgement.rule) : undefined;
  return (
    <div className={`verdict verdict-${judgement.kind}`} role="status">
      <div>
        <p className="verdict-route">
          {PLACE_TEXT[from].folder} → {PLACE_TEXT[to].folder}
        </p>
        <p className="verdict-title">{judgement.kind === "blocked" ? `막힙니다. ${rule?.title ?? ""}` : "가져다 쓸 수 있습니다"}</p>
        {rule && (
          <p>
            <strong>고치는 법</strong> {rule.fix}
          </p>
        )}
        {judgement.kind === "partly" && (
          <p>
            {judgement.only === "port"
              ? "단, 약속(포트, 저장소)만 가져옵니다. 유스케이스를 가져오면 A06 위반입니다."
              : "단, 기본 타입(core/types)만 가져옵니다. 공통 절차(core/platform)를 가져오면 A03 위반입니다."}
          </p>
        )}
        {judgement.kind === "allowed" && <p>{PLACE_TEXT[to].role}</p>}
      </div>
      {to !== "otherContext" && (
        <button type="button" onClick={() => onEnter(to)}>
          이 방으로 자리 옮기기
        </button>
      )}
    </div>
  );
}

function Files({ files }: { files: SourceFile[] }) {
  const [chosen, choose] = useState<string | null>(null);
  const file = files.find((candidate) => candidate.path === chosen) ?? files[0];
  if (!file) return <p className="quiet">이 예제에는 이 자리의 코드가 없습니다. 필요할 때 만듭니다.</p>;
  return (
    <div className="files">
      <div className="file-tabs" role="group" aria-label="파일">
        {files.map((candidate) => (
          <button key={candidate.path} type="button" aria-pressed={candidate === file} onClick={() => choose(candidate.path)}>
            {candidate.name}
          </button>
        ))}
      </div>
      <p className="file-path">
        {file.path}
        {file.note && <span>{file.note}</span>}
      </p>
      <CodeBlock code={file.code} language={file.codeLanguage} />
    </div>
  );
}

export function StructureExplorer({ loadExplorer }: { loadExplorer: LoadExplorer }) {
  const { language, from, to, state, chooseLanguage, enter, point } = useExplorerViewModel(loadExplorer);

  return (
    <section className="explorer" aria-label="구조 탐색기">
      <div className="explorer-bar">
        <div className="languages" role="group" aria-label="언어">
          {LANGUAGES.map((candidate) => (
            <button key={candidate} type="button" aria-pressed={candidate === language} onClick={() => chooseLanguage(candidate)}>
              {LANGUAGE_NAMES[candidate]}
            </button>
          ))}
        </div>
        <p>
          지금 있는 곳은 <strong>{PLACE_TEXT[from].folder}</strong>입니다. 다른 방의 코드를 가져다 써도 될까요?
        </p>
      </div>
      {state.status === "loading" && <p className="quiet">구조를 읽는 중입니다.</p>}
      {state.status === "failed" && (
        <div role="alert">
          <p>구조를 읽지 못했습니다. {state.message}</p>
          <ReloadButton />
        </div>
      )}
      {state.status === "ready" && (
        <>
          <FloorPlan structure={state.explorer.structure} from={from} to={to} onPoint={point} />
          <ul className="room-list" aria-label="방 목록">
            {PLACES.filter((place) => place !== from).map((place) => {
              const judgement = judge(from, place);
              return (
                <li key={place}>
                  <button type="button" className={`access access-${judgement.kind}`} aria-pressed={place === to} onClick={() => point(place)}>
                    <span>{PLACE_TEXT[place].folder}</span>
                    <span>{judgementLabel(judgement)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <Verdict from={from} to={to} rules={state.explorer.rules} onEnter={enter} />
          <div className="room-detail">
            <div>
              <h2>{PLACE_TEXT[from].folder}</h2>
              <p>{PLACE_TEXT[from].role}</p>
            </div>
            <Files key={`${state.explorer.structure.language}:${from}`} files={filesIn(state.explorer.structure, from)} />
          </div>
        </>
      )}
    </section>
  );
}
