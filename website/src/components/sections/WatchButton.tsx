"use client";

import { Play } from "lucide-react";

/** Opens the hero story lightbox (HeroDemoVideo listens for the event). */
export default function WatchButton({ children }: { children: React.ReactNode }) {
  return (
    <button
      type="button"
      data-cta="watch"
      onClick={() => window.dispatchEvent(new Event("craftarc:watch"))}
      className="inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-lg border border-[#d6deee] bg-white pl-2 pr-6 text-[16px] font-semibold text-ink transition hover:border-ink sm:w-auto"
    >
      <span className="grid h-[38px] w-[38px] place-items-center rounded-md bg-ink text-white" aria-hidden="true"><Play size={13} strokeWidth={1.5} fill="currentColor" /></span>
      {children}
    </button>
  );
}
