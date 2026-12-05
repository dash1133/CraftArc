// Small building blocks of the CraftArc visual kit (approved blend, Assess base).
// Color always means where a rating sits against that person's standard: below (amber), at (blue), above (green).
import type { ReactNode } from "react";
import { Check, Eye, Users, MessageSquare } from "lucide-react";
import { LEVELS, NOT_ENOUGH_EVIDENCE, type Level } from "@/content/sampleProduct";

export type Status = "below" | "at" | "above" | "none";
export function statusOf(rating: Level | null | undefined, target: Level | null | undefined): Status {
  if (rating == null || target == null) return "none";
  return rating < target ? "below" : rating > target ? "above" : "at";
}

/* ---------- rating marks: the standard (triangle), the person (diamond), the next role (flag) ---------- */
export function MarkStandard({ size = 12 }: { size?: number }) {
  return (
    <svg viewBox="0 0 12 12" width={size} height={size} aria-hidden="true">
      <path d="M1.6 2.2h8.8L6 10.4z" fill="#fff" stroke="#7715d3" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}
export function MarkPerson({ size = 12 }: { size?: number }) {
  return (
    <svg viewBox="0 0 12 12" width={size} height={size} aria-hidden="true">
      <path d="M6 1.2 10.8 6 6 10.8 1.2 6z" fill="#fff" stroke="#245de5" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}
export function MarkNext({ size = 12 }: { size?: number }) {
  return (
    <svg viewBox="0 0 12 12" width={size} height={size} aria-hidden="true">
      <path d="M2.5 11V1.5M2.5 1.8h7l-1.4 2.5 1.4 2.5h-7" fill="none" stroke="#1c2a4c" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The signature rating scale: three levels. Filled up to the person's rating (green when above their standard),
 * a dashed amber gap up to the standard when below it, and the marks above.
 */
export function RatingScale({
  rating = null, target = null, next = null, size = "sm", showLabels = false, labels, className = "",
}: {
  rating?: Level | null; target?: Level | null; next?: Level | null; size?: "sm" | "md"; showLabels?: boolean;
  labels?: readonly [string, string, string]; className?: string;
}) {
  const st = statusOf(rating, target);
  const idx = [0, 1, 2] as const;
  const label = `Rating ${rating == null ? NOT_ENOUGH_EVIDENCE : LEVELS[rating]}${target != null ? `, standard ${LEVELS[target]}` : ""}${next != null ? `, next role ${LEVELS[next]}` : ""}`;
  return (
    <div className={`ck-rs ${size === "md" ? "ck-rs-md" : ""} ${className}`} role="img" aria-label={label}>
      <div className="ck-rs-marks">
        {idx.map((i) => (
          <span key={i}>
            {rating === i && <MarkPerson />}
            {target === i && <MarkStandard />}
            {next === i && <MarkNext />}
          </span>
        ))}
      </div>
      <div className="ck-rs-track">
        {idx.map((i) => {
          const on = rating != null && i <= rating;
          const gap = rating != null && target != null && i > rating && i <= target;
          return <span key={i} className={on ? `ck-on ${st === "above" ? "ck-above" : ""}` : gap ? "ck-gap" : ""} />;
        })}
      </div>
      {showLabels && (
        <div className="ck-rs-nums">
          {(labels ?? LEVELS).map((l) => <span key={l}>{l}</span>)}
        </div>
      )}
    </div>
  );
}

/** A level name. Colored only by status against the person's standard; neutral when there is no person. */
export function LevelChip({ rating, target, suffix, wide }: { rating: Level | null; target?: Level | null; suffix?: string; wide?: boolean }) {
  if (rating == null) return <span className="ck-lvl ck-lvl-unrated" style={wide ? { width: "100%" } : undefined}>{NOT_ENOUGH_EVIDENCE}</span>;
  const st = statusOf(rating, target ?? null);
  return (
    <span className={`ck-lvl ck-lvl-${st}`} style={wide ? { width: "100%" } : undefined}>
      {LEVELS[rating]}{suffix ? ` · ${suffix}` : ""}
    </span>
  );
}

/** A status tag (Draft 4, change 3): 4px corners. Green done, red required, amber due, gray neutral, blue task.
 *  `caps` is for In progress, Active and Read only (Draft 4, open point 1). */
export type PillKind = "done" | "submitted" | "covered" | "progress" | "ontrack" | "task" | "risk" | "probe" | "required" | "pastdue" | "cancelled" | "dev";
export function StatusPill({ kind, children, icon, caps }: { kind: PillKind; children: ReactNode; icon?: boolean; caps?: boolean }) {
  return (
    <span className={`ck-pill ck-pill-${kind}${caps ? " ck-pill-caps" : ""}`}>
      {icon && kind === "done" && <Check className="ck-ico" aria-hidden="true" />}
      {children}
    </span>
  );
}

export function EvidenceTag({ kind, count, label }: { kind: "seen" | "heard" | "opinion"; count?: number; label?: boolean }) {
  const Icon = kind === "seen" ? Eye : kind === "heard" ? Users : MessageSquare;
  const name = kind === "seen" ? "Seen first-hand" : kind === "heard" ? "Heard from others" : "Opinion";
  return (
    <span className={`ck-ev ck-ev-${kind}`} title={name} aria-label={count != null ? `${name}: ${count}` : name}>
      <Icon className="ck-ico" aria-hidden="true" />
      {label ? name : count}
    </span>
  );
}

export function PartTag({ children }: { children: ReactNode }) {
  return <span className="ck-part">{children}</span>;
}

export function RatingLegend() {
  return (
    <div className="ck-legend">
      <span className="ck-legchip" style={{ background: "var(--ck-at-bg)", color: "var(--ck-blue-700)" }}><MarkPerson />Current rating</span>
      <span className="ck-legchip" style={{ background: "var(--ck-std-bg)", color: "var(--ck-std)" }}><MarkStandard />Target for current role</span>
      <span className="ck-legchip" style={{ background: "var(--ck-band)", color: "var(--ck-navy)" }}><MarkNext />Target for next role</span>
    </div>
  );
}

export function StatusLegend() {
  return (
    <div className="ck-legend">
      <span><i className="ck-sq" style={{ background: "var(--ck-below)" }} />Below</span>
      <span><i className="ck-sq" style={{ background: "var(--ck-at)" }} />At</span>
      <span><i className="ck-sq" style={{ background: "var(--ck-above)" }} />Above</span>
    </div>
  );
}

export function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className="ck-prog">
      <div className="ck-prog-top"><b>{done}</b>of {total} done<span className="ck-prog-p">{pct}%</span></div>
      <div className="ck-prog-trk" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}><i style={{ width: `${pct}%` }} /></div>
      <div className="ck-legend" style={{ fontSize: 12 }}>
        <span><i className="ck-dot" style={{ background: "var(--ck-progress)" }} />Done {done}</span>
        <span><i className="ck-dot" style={{ background: "var(--ck-line-2)" }} />Open {total - done}</span>
      </div>
    </div>
  );
}
