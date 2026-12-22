import { type PointerEvent, useEffect, useRef } from "react";
import { hasDot } from "@/shared/ui/dither";

const CELL = 3;
const REVEAL_MS = 1100;
const LAMP_CELLS = 26;

type Point = { x: number; y: number };

type Picture = { columns: number; rows: number; light: Float32Array };

function sample(image: HTMLImageElement, columns: number): Picture | null {
  const rows = Math.round((columns * image.naturalHeight) / image.naturalWidth);
  if (rows === 0) return null;
  const paper = document.createElement("canvas");
  paper.width = columns;
  paper.height = rows;
  const pen = paper.getContext("2d", { willReadFrequently: true });
  if (!pen) return null;
  pen.drawImage(image, 0, 0, columns, rows);
  const { data } = pen.getImageData(0, 0, columns, rows);
  const light = new Float32Array(columns * rows);
  for (let i = 0; i < light.length; i++) light[i] = ((data[i * 4] ?? 0) * (data[i * 4 + 3] ?? 0)) / 65025;
  return { columns, rows, light };
}

/** 회색조 그림의 밝은 곳을 점으로 찍는다. 점의 색은 글자색이고, 마우스 둘레는 더 밝다. */
export function DitherImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<Point | null>(null);
  const redraw = useRef<() => void>(() => undefined);

  useEffect(() => {
    const target = canvas.current;
    const pen = target?.getContext("2d");
    if (!target || !pen) return;
    const image = new Image();
    let picture: Picture | null = null;
    let frame = 0;
    let started = 0;
    let seen = false;

    const paint = (now: number) => {
      frame = 0;
      if (!picture) return;
      started ||= now;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const progress = still ? 1 : Math.min(1, (now - started) / REVEAL_MS);
      const { columns, rows, light } = picture;
      const at = pointer.current;
      pen.clearRect(0, 0, columns, rows);
      pen.fillStyle = getComputedStyle(target).color;
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          let brightness = (light[row * columns + column] ?? 0) * progress;
          if (brightness === 0) continue;
          if (at) brightness *= 1 + 0.8 * Math.max(0, 1 - Math.hypot(column - at.x * columns, row - at.y * rows) / LAMP_CELLS);
          if (hasDot(column, row, brightness)) pen.fillRect(column, row, 1, 1);
        }
      }
      if (progress < 1) request();
    };
    const request = () => {
      if (seen) frame ||= requestAnimationFrame(paint);
    };
    const fit = () => {
      const columns = Math.floor(target.clientWidth / CELL);
      // 크기는 그림을 다 읽기 전에 먼저 알려진다. 그때 뽑으면 빈 그림이 된다.
      if (!image.complete || !image.naturalWidth || columns === 0 || columns === picture?.columns) return;
      picture = sample(image, columns);
      if (!picture) return;
      target.width = picture.columns;
      target.height = picture.rows;
      request();
    };

    const resize = new ResizeObserver(fit);
    resize.observe(target);
    // 화면에 들어올 때 점이 차오르고, 화면 밖에서는 그리지 않는다.
    const enter = new IntersectionObserver((entries) => {
      seen = entries.at(-1)?.isIntersecting ?? false;
      request();
    });
    enter.observe(target);
    image.onload = fit;
    image.onerror = () => console.error("그림을 읽지 못했습니다", src);
    image.src = src;
    redraw.current = request;
    return () => {
      resize.disconnect();
      enter.disconnect();
      cancelAnimationFrame(frame);
      image.onload = null;
      image.onerror = null;
    };
  }, [src]);

  function move(event: PointerEvent<HTMLCanvasElement>) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    pointer.current = { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
    redraw.current();
  }
  function leave() {
    pointer.current = null;
    redraw.current();
  }

  return <canvas ref={canvas} className={className} role="img" aria-label={alt} onPointerMove={move} onPointerLeave={leave} />;
}
