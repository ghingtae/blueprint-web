import { Component, type ReactNode } from "react";
import { homePath } from "@/handbook/adapter/inbound/links";

/** 화면을 그리지 못하면 빈 화면 대신 이유와 나갈 길을 보인다. */
export class ScreenBoundary extends Component<{ children: ReactNode }, { message: string | null }> {
  override state = { message: null };

  static getDerivedStateFromError(error: unknown) {
    return { message: error instanceof Error ? error.message : String(error) };
  }

  override render() {
    if (this.state.message === null) return this.props.children;
    return (
      <main className="failed" id="main">
        <h1>화면을 열지 못했습니다</h1>
        <p>인터넷 연결을 확인하고 다시 열어 주세요.</p>
        <p className="quiet">{this.state.message}</p>
        <p>
          <button type="button" onClick={() => location.reload()}>
            다시 열기
          </button>
          <a href={homePath()}>첫 화면으로</a>
        </p>
      </main>
    );
  }
}
