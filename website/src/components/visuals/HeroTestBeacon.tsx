"use client";
// Records which hero version this visitor saw (src/lib/heroTest.ts) in window.dataLayer, once per page view. Nothing
// leaves the browser: an analytics tool would read it only if Dash adds one.
import { useEffect } from "react";
import { heroVariant } from "@/lib/heroTest";
import { track } from "@/lib/leads";

export default function HeroTestBeacon() {
  useEffect(() => { track("hero_view", { hero_variant: heroVariant() }); }, []);
  return null;
}
