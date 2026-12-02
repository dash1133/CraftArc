"use client";
// A looping clock for the kit's short animations. It ticks only while the element is on screen.
// With reduced motion, it holds at `stillAt` so the viewer sees one complete frame.
import { createContext, useContext, useEffect, useRef, useState } from "react";

/** True where a step image is shown as a still, such as the hero film's poster: the clock holds at `stillAt`. */
export const StillContext = createContext(false);

export function useLoopClock(periodMs: number, stillAt: number, tickMs = 100) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useContext(StillContext);
  const [t, setT] = useState(stillAt);
  useEffect(() => {
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || still) { setT(stillAt); return; }
    let visible = false;
    let start = performance.now();
    let offset = 0;
    setT(0);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !visible) { start = performance.now() - offset; visible = true; }
      else if (!e.isIntersecting && visible) { offset = performance.now() - start; visible = false; }
    }, { threshold: 0.2 });
    if (ref.current) io.observe(ref.current);
    const id = window.setInterval(() => { if (visible) setT((performance.now() - start) % periodMs); }, tickMs);
    return () => { io.disconnect(); window.clearInterval(id); };
  }, [periodMs, stillAt, tickMs, still]);
  return { ref, t };
}
