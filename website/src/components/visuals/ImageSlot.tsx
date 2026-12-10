import type { ReactNode } from "react";
import { getSlot, type SlotId } from "@/content/imageSlots";

type Props = {
  /** The slot's id in src/content/imageSlots.ts. */
  id: SlotId;
  /** Overrides the registry's src and alt. */
  src?: string;
  alt?: string;
  /** The empty frame: neutral slate, or dark (for the video lightbox). Never a part or status hue. */
  tone?: "neutral" | "dark";
  className?: string;
  eager?: boolean;
  /** A live product view from the visual kit, or a product film (How it works). It holds sample data, so the slot is
   *  marked data-sample. A film sets its own height: the row with its sound button and sample badge, then the 16:9
   *  video, with no card around it (issue 033). */
  visual?: ReactNode;
};

const ARCS = [34, 58, 84, 112, 142];

/** An image at a fixed aspect ratio. With a visual it shows that live product view (sample data). With a src it shows the image. Without one it shows a calm empty frame with
 *  no text for visitors, marked data-placeholder for the launch check; ?review shows the slot's id and brief.
 *  The same slot may render twice (How it works shows it inline on phones and in the sticky panel on desktop),
 *  so the frame uses no element ids. */
export default function ImageSlot({ id, src, alt, tone = "neutral", className = "", eager = false, visual }: Props) {
  const slot = getSlot(id);
  const image = src ?? slot.src;
  const aspectRatio = slot.aspect.replace("/", " / ");

  if (visual) {
    return (
      <figure data-slot={id} data-sample="" data-film={slot.visual === "film" ? "" : undefined} className={`relative m-0 ${slot.visual === "film" ? "" : "overflow-hidden rounded-lg bg-white ring-1 ring-inset ring-slate-200/80"} ${className}`} style={slot.visual === "film" ? undefined : { aspectRatio }}>
        {visual}
      </figure>
    );
  }

  if (image) {
    return (
      <figure data-slot={id} className={`relative m-0 overflow-hidden rounded-lg bg-canvas ${className}`} style={{ aspectRatio }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={alt ?? slot.alt ?? ""} loading={eager ? "eager" : "lazy"} decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      </figure>
    );
  }

  const dark = tone === "dark";
  const hex = dark ? "#ffffff" : "#64748b";
  const base = dark ? "linear-gradient(135deg, #0f172a, #1e293b)" : "linear-gradient(135deg, #ffffff, #f8fafc)";
  return (
    <div
      data-slot={id}
      data-placeholder=""
      className={`relative overflow-hidden rounded-lg ring-1 ring-inset ${dark ? "ring-white/10" : "ring-slate-200/80"} ${className}`}
      style={{ aspectRatio, background: `radial-gradient(110% 90% at 88% 6%, ${hex}${dark ? "14" : "1c"} 0%, transparent 62%), ${base}` }}
    >
      <div
        className="absolute inset-0"
        aria-hidden="true"
        style={{
          backgroundImage: `radial-gradient(circle, ${dark ? "rgba(255,255,255,0.07)" : "#dbe3ee"} 1px, transparent 1.3px)`,
          backgroundSize: "16px 16px",
          maskImage: "radial-gradient(90% 80% at 70% 30%, #000 0%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(90% 80% at 70% 30%, #000 0%, transparent 75%)",
        }}
      />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {ARCS.map((r, i) => (
          <circle key={r} cx="8" cy="104" r={r} fill="none" stroke={hex} strokeOpacity={(dark ? 0.16 : 0.3) - i * 0.045} strokeWidth="1" vectorEffect="non-scaling-stroke" />
        ))}
        <circle cx="76.3" cy="54.9" r="1.5" fill={hex} fillOpacity={dark ? 0.35 : 0.5} />
      </svg>
      <span className="ph-badge ph-slot">
        <b>Image slot {id}</b> {slot.brief}
      </span>
    </div>
  );
}
