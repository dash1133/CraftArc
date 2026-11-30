"use client";
// A document pane that scrolls itself: it stops at the top, then at each element marked data-stop="key", from the
// given number of ms into the scene. "end" stops at the bottom. Offsets are measured once, in unscaled layout units.
import { useLayoutEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";

export function ScrollDoc({ stops, t, children, style }: { stops: [number, string][]; t: number; children: ReactNode; style?: CSSProperties }) {
  const viewport = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [offsets, setOffsets] = useState<Record<string, number>>({ top: 0 });
  useLayoutEffect(() => {
    const vp = viewport.current, el = inner.current;
    if (!vp || !el) return;
    const max = Math.max(0, el.offsetHeight - vp.clientHeight + 20);
    const next: Record<string, number> = { top: 0, end: max };
    el.querySelectorAll<HTMLElement>("[data-stop]").forEach((m) => { next[m.dataset.stop!] = Math.min(max, Math.max(0, m.offsetTop - 4)); });
    setOffsets(next);
  }, []);
  const stop = [...stops].reverse().find(([at]) => t >= at)?.[1] ?? "top";
  const y = offsets[stop] ?? 0;
  const mask = y > 0 ? { WebkitMaskImage: "linear-gradient(to bottom, transparent 0, #000 12px)", maskImage: "linear-gradient(to bottom, transparent 0, #000 12px)" } : undefined;
  return (
    <div className="ck-m-docview" ref={viewport} style={{ ...mask, ...style }}>
      <div ref={inner} style={{ position: "relative", transform: `translateY(${-y}px)`, transition: "transform .9s ease" }}>{children}</div>
    </div>
  );
}
