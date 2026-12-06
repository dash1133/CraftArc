"use client";
// The standard frame for product films (ARC Visual System, Draft 5, section 10), and the camera that moves over it.
// FilmStage draws the app at 1536 x 864 into a 1920 x 1080 frame and moves the camera from beat to beat: each beat
// names the `data-cam` targets it shows, and the camera frames them, zoomed in no more than MAX_ZOOM. Everything on
// screen is a function of the film time `t`, so the renderer can draw any frame exactly.
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Home, ChevronRight, Bell, ChevronDown, Undo2, Plus, Mic, X } from "lucide-react";
import { ArcLogo, WaveIcon } from "../steps/AppShell";
import { APP_W, CAMERA_MS, WHOLE, camFor, camTargets, camTransform, mixCam, type Box, type Cam, type Timeline } from "./film";

/** Where a beat's camera points. A beat with no `cam` keeps the one before it. */
function camAt(tl: Timeline, i: number, measure: (names: string[]) => Box | null): Cam {
  for (let j = i; j >= 0; j--) {
    const cam = tl.beats[j].cam;
    if (!cam) continue;
    return cam === "whole" ? WHOLE : camFor(measure(camTargets(cam)));
  }
  return WHOLE;
}

export function FilmStage({ tl, t, children }: { tl: Timeline; t: number; children: ReactNode }) {
  const app = useRef<HTMLDivElement>(null);
  const fade = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = app.current;
    if (!root) return;
    const r = root.getBoundingClientRect();
    const k = r.width / APP_W;
    const measure = (names: string[]): Box | null => {
      const rects = names.flatMap((n) => [...root.querySelectorAll(`[data-cam~="${n}"]`)].map((el) => el.getBoundingClientRect()));
      if (!rects.length) return null;
      const x0 = Math.min(...rects.map((b) => b.left));
      const y0 = Math.min(...rects.map((b) => b.top));
      const x1 = Math.max(...rects.map((b) => b.right));
      const y1 = Math.max(...rects.map((b) => b.bottom));
      return { x: (x0 - r.left) / k, y: (y0 - r.top) / k, w: (x1 - x0) / k, h: (y1 - y0) / k };
    };
    const i = Math.max(0, tl.beats.findIndex((b) => t < b.end));
    const idx = t >= tl.total ? tl.beats.length - 1 : i;
    const cur = camAt(tl, idx, measure);
    const prev = idx > 0 ? camAt(tl, idx - 1, measure) : cur;
    const cam = mixCam(prev, cur, (t - tl.beats[idx].start) / CAMERA_MS);
    root.style.transform = camTransform(cam);
    // The film fades in from the page color and out again at the end, so the loop restarts gently.
    if (fade.current) fade.current.style.opacity = String(Math.max(0, 1 - t / 300, (t - (tl.total - 450)) / 450));
  });
  return (
    <div className="ck film-stage">
      <div ref={app} className="film-app">{children}</div>
      <div ref={fade} className="film-fade" aria-hidden="true" />
    </div>
  );
}

type User = { name: string; role: string; initial: string };
/** The app at full size: the 62px top bar (wordmark, home, breadcrumb, bell, person) and the task header (back,
 *  title over "CraftArc Agent"). `overlay` is drawn over the whole card, such as a toast over the header. */
export function FilmFrame({ crumbs, user, title, sub = "CraftArc Agent", overlay, children }: {
  crumbs: string[]; user: User; title: string; sub?: string; overlay?: ReactNode; children: ReactNode;
}) {
  return (
    <div className="film-card">
      <div className="film-top">
        <ArcLogo className="film-logo" />
        <span className="ck-vsep" />
        <span className="ck-iconbtn"><Home className="ck-ico" aria-hidden="true" /></span>
        <span className="ck-crumbs">
          {crumbs.map((c, i) => (
            <span key={c} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <ChevronRight className="ck-ico" aria-hidden="true" />{i === crumbs.length - 1 ? <b>{c}</b> : c}
            </span>
          ))}
        </span>
        <span className="ck-who">
          <span className="ck-bell"><Bell className="ck-ico" aria-hidden="true" /></span>
          <span className="ck-vsep" />
          <span className="ck-avatar">{user.initial}</span>
          <span className="ck-who-nm"><b>{user.name}</b><span>{user.role}</span></span>
          <ChevronDown className="ck-ico" style={{ width: 14, height: 14, color: "var(--ck-muted)" }} aria-hidden="true" />
        </span>
      </div>
      <div className="film-sub">
        <span className="film-back"><Undo2 className="ck-ico" aria-hidden="true" /></span>
        <span className="film-ttl"><b>{title}</b><span>{sub}</span></span>
      </div>
      <div className="film-body">{children}</div>
      {overlay}
    </div>
  );
}

/** Opacity and a small rise for something that appears at `at` ms. Before then it keeps its place in the layout but
 *  is invisible, so nothing moves when it appears. `until` hides it again. */
export function appear(t: number, at: number, until = Infinity, dur = 380): CSSProperties {
  const p = Math.min(1, Math.max(0, (t - at) / dur));
  const q = until === Infinity ? 1 : Math.min(1, Math.max(0, (until - t) / 260));
  const o = Math.min(p, q);
  return { opacity: o, transform: `translateY(${(1 - p) * 5}px)`, visibility: o > 0 ? "visible" : "hidden" };
}

/** A tap: a ring that grows and fades where the person presses, `at` ms. */
export function Tap({ t, at }: { t: number; at: number }) {
  const p = (t - at) / 520;
  if (p < 0 || p > 1) return null;
  return <span className="film-tap" style={{ transform: `scale(${0.6 + p * 0.9})`, opacity: 1 - p }} aria-hidden="true" />;
}

/** The composer: "+" for connectors, then Dictate and Voice mode, or while voice is live, Mute and End voice
 *  (the website variant, Draft 4, open point 6). `tap` places a tap ring on "+" or Voice mode. */
export function FilmComposer({ t, placeholder, live, plusTap, voiceTap }: { t: number; placeholder: string; live: boolean; plusTap?: number; voiceTap?: number }) {
  return (
    <div className="ck-m-comp">
      {!live && (
        <span className="ck-m-plus film-hit" data-cam="plus"><Plus className="ck-ico" aria-hidden="true" />{plusTap !== undefined && <Tap t={t} at={plusTap} />}</span>
      )}
      <span className="ck-m-ph">{placeholder}</span>
      <span className="ck-m-ctl"><span className="ck-m-dic"><Mic className="ck-ico" aria-hidden="true" /></span>{live ? "Mute" : "Dictate"}</span>
      <span className="ck-m-div" />
      {live
        ? <span className="ck-m-ctl" data-cam="voicemode"><span className="ck-m-end"><X className="ck-ico" aria-hidden="true" /></span>End voice</span>
        : <span className="ck-m-ctl film-hit" data-cam="voicemode"><span className="ck-m-vm"><WaveIcon /></span>Voice mode{voiceTap !== undefined && <Tap t={t} at={voiceTap} />}</span>}
    </div>
  );
}

/** An agent turn (slate 100), the person's turn (light blue with their avatar) and a progress line. */
export function AgentTurn({ cam, style, children }: { cam?: string; style?: CSSProperties; children: ReactNode }) {
  return <div className="ck-m-b" data-cam={cam} style={style}>{children}</div>;
}
export function YouTurn({ cam, initial, style, children }: { cam?: string; initial: string; style?: CSSProperties; children: ReactNode }) {
  return <div className="ck-m-you" data-cam={cam} style={style}><span>{children}</span><i aria-hidden="true">{initial}</i></div>;
}
