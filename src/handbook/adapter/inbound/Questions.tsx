import { useEffect, useId, useRef, useState } from "react";
import { pagePath } from "@/handbook/adapter/inbound/links";
import type { Question } from "@/handbook/domain/question";

/** 하나를 펼치면 펼쳐져 있던 것이 접힌다. 답의 자리는 가장 긴 답에 맞춰 늘 같아서, 무엇을 펼쳐도 아래 화면이 움직이지 않는다. */
export function Questions({ title, questions }: { title: string; questions: Question[] }) {
  const [opened, setOpened] = useState<number | null>(0);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();

  useEffect(() => {
    const target = list.current;
    if (!target) return;
    const answers = [...target.querySelectorAll<HTMLElement>(".answer")];
    const observer = new ResizeObserver(() => {
      target.style.setProperty("--answer", `${Math.max(...answers.map((answer) => answer.offsetHeight))}px`);
    });
    for (const answer of answers) observer.observe(answer);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="faq-body">
      <h2>{title}</h2>
      <ul className="questions" ref={list} data-closed={opened === null || undefined}>
        {questions.map(({ question, answer, source }, index) => {
          const open = index === opened;
          return (
            <li key={question} data-open={open || undefined}>
              <h3>
                <button type="button" aria-expanded={open} aria-controls={`${id}${index}`} onClick={() => setOpened(open ? null : index)}>
                  {question}
                  <svg viewBox="0 0 24 24" width="24" height="24" shapeRendering="crispEdges" aria-hidden="true">
                    <path d="M6 9h2v2h2v2h4v-2h2v-2h2v2h-2v2h-2v2h-4v-2h-2v-2h-2z" />
                  </svg>
                </button>
              </h3>
              <div className="answer-room" id={`${id}${index}`} inert={!open}>
                <div className="answer">
                  <p>{answer}</p>
                  <a href={pagePath(source.slug, source.section)}>{source.label}</a>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
