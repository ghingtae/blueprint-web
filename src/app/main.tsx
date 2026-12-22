import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@fontsource-variable/jetbrains-mono";
import "@/shared/ui/theme.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@/app/App";
import { readTab, writeTab } from "@/app/tabStorage";

// 열어 둔 탭은 새로 배포하면 사라진 파일을 찾는다. 주소는 이미 바뀌었으니 새로 읽으면 그 글이 열린다.
// 배포본마다 한 번만 새로 읽는다. 그래도 파일이 없거나 읽었다고 적어 둘 수 없으면 ScreenBoundary 가 알린다.
const RELOADED = "blueprint:reloaded-from";
addEventListener("vite:preloadError", () => {
  if (readTab(RELOADED) === import.meta.url) return;
  if (writeTab(RELOADED, import.meta.url)) location.reload();
});

const root = document.getElementById("root");
if (!root) throw new Error("index.html에 #root가 없습니다");
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
