"use client";
// Records which hero version this visitor saw (src/lib/heroTest.ts) in window.dataLayer, once per page view, with the
// visit number. Nothing leaves the browser: an analytics tool would read it only if Dash adds one. When the visitor
// leaves the tab, the visit is marked as still going, so the 30 minutes before the next headline count from then.
import { useEffect } from "react";
import { heroVariant, heroVisit, touchHeroVisit } from "@/lib/heroTest";
import { track } from "@/lib/leads";

export default function HeroTestBeacon() {
  useEffect(() => {
    track("hero_view", { hero_variant: heroVariant(), hero_visit: heroVisit() });
    const onHide = () => { if (document.visibilityState === "hidden") touchHeroVisit(); };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", touchHeroVisit);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", touchHeroVisit);
    };
  }, []);
  return null;
}
