import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@fontsource-variable/jetbrains-mono";
import "@/shared/ui/theme.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@/app/App";

// 열어 둔 탭은 새로 배포하면 사라진 파일을 찾는다. 주소는 이미 바뀌었으니 새로 읽으면 그 글이 열린다.
// 새로 읽어도 파일이 없으면 되풀이하지 않고 오류를 보여 준다.
const RELOADED = "blueprint:reloaded-at";
addEventListener("vite:preloadError", () => {
  if (Date.now() - Number(sessionStorage.getItem(RELOADED)) < 10_000) return;
  sessionStorage.setItem(RELOADED, String(Date.now()));
  location.reload();
});

const root = document.getElementById("root");
if (!root) throw new Error("index.html에 #root가 없습니다");
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
