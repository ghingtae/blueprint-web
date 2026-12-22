import { useEffect } from "react";
import house from "@/app/house.svg";
import { Shelf } from "@/app/Shelf";
import { StructureExplorer } from "@/architecture/adapter/inbound/StructureExplorer";
import { loadExplorer } from "@/architecture/infrastructure/assembly";
import { pagePath } from "@/handbook/adapter/inbound/links";
import { Questions } from "@/handbook/adapter/inbound/Questions";
import { QUESTIONS } from "@/handbook/domain/question";
import { DitherEdge } from "@/shared/ui/DitherEdge";
import { DitherImage } from "@/shared/ui/DitherImage";

export function HomeScreen() {
  useEffect(() => {
    document.title = "blueprint";
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);
  return (
    <main id="main">
      <div className="sheet">
        <div className="lead">
          <div>
            <h1>어느 서비스든 같은 설계도로 짓는다</h1>
            <p>업무 하나가 집 한 채입니다. 언어가 달라도 방의 자리는 같습니다.</p>
            <p>
              <a href={pagePath("methodology/00-prologue")}>왜 그렇게 하는지부터 읽기</a>
            </p>
          </div>
          <DitherImage className="house" src={house} alt="지붕을 걷어 낸 집. 가장 안쪽 방에서 빛이 바깥 방으로 번진다" />
        </div>
        <StructureExplorer loadExplorer={loadExplorer} />
      </div>
      <DitherEdge className="sheet-edge" />
      <Shelf />
      <DitherEdge className="sheet-edge sheet-edge-up" />
      <section className="sheet faq" id="faq" aria-label="자주 묻는 질문">
        <Questions title="자주 묻는 질문" questions={QUESTIONS} />
      </section>
    </main>
  );
}
