// Small shared pieces for the page.
import { ClipboardCheck, Route, Ruler, Sprout, type LucideIcon } from "lucide-react";
import type { PartName } from "@/content/copy";

/** One small line icon per part. The four parts share one neutral style and are told apart by their name and
 *  this icon, never by hue: emerald, blue, amber and red are reserved for leadership data (Dash, 29 Nov 2026). */
export const PART_ICON: Record<PartName, LucideIcon> = { Define: Ruler, Assess: ClipboardCheck, Plan: Route, Grow: Sprout };

/** The one neutral chip style shared by every part tag and the How it works part links. */
export const PART_CHIP = "bg-white text-ink ring-slate-300";

/** A part's icon, sized for its context. */
export function PartIcon({ part, size = 13, className = "" }: { part: PartName; size?: number; className?: string }) {
  const Icon = PART_ICON[part];
  return <Icon size={size} strokeWidth={1.75} className={className} aria-hidden="true" />;
}

/** A small corner label naming a part: a neutral outline chip with the part's icon and name. */
export function TagChip({ part }: { part: PartName }) {
  return (
    <span data-tag={part} className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold leading-4 ring-1 ring-inset ${PART_CHIP}`}>
      <PartIcon part={part} size={11} className="text-ink-2" />
      {part}
    </span>
  );
}
