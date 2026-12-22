import { lazy, Suspense, useEffect, useState } from "react";
import { HomeScreen } from "@/app/HomeScreen";
import { ICONS } from "@/app/icons";
import { ScreenBoundary } from "@/app/ScreenBoundary";
import { SiteFooter } from "@/app/SiteFooter";
import { SiteHeader } from "@/app/SiteHeader";
import { useFavicon } from "@/app/useFavicon";
import { useLocation } from "@/app/useLocation";
import { slugFromPath } from "@/handbook/adapter/inbound/links";
import { SearchDialog } from "@/handbook/adapter/inbound/SearchDialog";
import { groupOf } from "@/handbook/domain/page";
import { handbook } from "@/handbook/infrastructure/assembly";

const ReadScreen = lazy(async () => {
  const { ReadScreen: screen } = await import("@/handbook/adapter/inbound/ReadScreen");
  return { default: screen };
});

export function App() {
  const { pathname, go } = useLocation();
  const [searching, setSearching] = useState(false);
  const slug = slugFromPath(pathname);
  useFavicon(ICONS[(slug !== null && groupOf(slug)?.key) || "home"]);

  useEffect(() => {
    const open = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        // 차례 서랍 위에서 찾으면 서랍은 닫는다. 고른 절을 가리지 않게 한다.
        document.querySelector<HTMLDialogElement>("dialog[open]:not(.search)")?.close();
        setSearching(true);
      }
    };
    addEventListener("keydown", open);
    return () => removeEventListener("keydown", open);
  }, []);

  return (
    <>
      <span id="start" tabIndex={-1} />
      <a className="skip" href="#main">
        본문으로 건너뛰기
      </a>
      <SiteHeader slug={slug} onSearch={() => setSearching(true)} />
      {slug === null ? (
        <HomeScreen />
      ) : (
        <ScreenBoundary>
          <Suspense fallback={<main className="page" id="main" />}>
            <ReadScreen handbook={handbook} slug={slug} />
          </Suspense>
        </ScreenBoundary>
      )}
      <SiteFooter afterPaper={slug !== null} />
      {searching && (
        <SearchDialog
          handbook={handbook}
          onClose={() => setSearching(false)}
          onGo={(path) => {
            setSearching(false);
            go(path);
          }}
        />
      )}
    </>
  );
}
