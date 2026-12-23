import { useState } from "react";
import { Icon } from "@/shared/ui/Icon";

export function CopyButton({ text, label, icon = false }: { text: string; label: string; icon?: boolean }) {
  const [result, setResult] = useState<"idle" | "copied" | "failed">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch (error) {
      console.error("클립보드에 쓰지 못했습니다", error);
      setResult("failed");
    }
    setTimeout(() => setResult("idle"), 1800);
  }
  return (
    <button type="button" className="copy" onClick={copy} aria-live="polite">
      {icon && <Icon name={result === "copied" ? "check" : "copy"} />}
      {result === "copied" ? "복사했습니다" : result === "failed" ? "복사하지 못했습니다" : label}
    </button>
  );
}
