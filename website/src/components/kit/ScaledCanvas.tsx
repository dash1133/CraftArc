"use client";
// Renders a fixed-size design (for example 600x375) and scales it to the width of its container.
// The wrapper keeps the aspect ratio before scripts run, so nothing jumps when the scale is applied.
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

const useIsoLayoutEffect = typeof window === "undefined" ? () => {} : useLayoutEffect;

export default function ScaledCanvas({ width, height, children, className = "", label }: { width: number; height: number; children: ReactNode; className?: string; label?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useIsoLayoutEffect(() => {
    const el = outer.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / width || 1);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={outer} className={`ck ck-canvas ${className}`} style={{ aspectRatio: `${width} / ${height}` }} role={label ? "img" : undefined} aria-label={label}>
      <div className="ck-canvas-in" style={{ width, height, transform: `scale(${scale})` }} aria-hidden={label ? true : undefined}>
        {children}
      </div>
    </div>
  );
}
