import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { CONTENTS, type GroupKey } from "./src/handbook/domain/page.ts";

// 처음 뜨는 파비콘. 화면이 뜨면 useFavicon 이 이어받는다.
const ICON = "icons/black-frame.png";
const GROUP_ICONS: Record<GroupKey, string> = { methodology: "icons/orange-frame.png", languages: "icons/blue-frame.png", bcode: ICON };

/**
 * GitHub Pages 는 파일이 있는 주소만 연다. /read/<글> 로 바로 들어와도 열리게 글마다 <글>.html 을 둔다.
 * 없는 주소는 404.html 이 받아 "이 주소에는 글이 없습니다"를 보인다.
 */
function pageFiles(): Plugin {
  return {
    name: "page-files",
    enforce: "post",
    generateBundle(_, bundle) {
      const index = bundle["index.html"];
      if (index?.type !== "asset") throw new Error("index.html 이 빌드 결과에 없습니다");
      const html = String(index.source);
      const title = "<title>blueprint</title>";
      for (const part of [title, ICON]) if (!html.includes(part)) throw new Error(`index.html 에 ${part} 이 없습니다`);
      this.emitFile({ type: "asset", fileName: "404.html", source: html });
      for (const group of CONTENTS) {
        for (const page of group.pages) {
          const source = html.replace(title, `<title>${page.title} · blueprint</title>`).replace(ICON, GROUP_ICONS[group.key]);
          this.emitFile({ type: "asset", fileName: `read/${page.slug}.html`, source });
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), pageFiles()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
});
