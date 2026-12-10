"use client";
// The standard frame for product films (ARC Visual System, Draft 5, section 10), and the camera that moves over it.
// FilmStage draws the app at 1536 x 864 into a 1920 x 1080 frame and moves the camera from shot to shot: each beat
// names the `data-cam` targets it shows, and the camera frames them, zoomed in no more than MAX_ZOOM. While the agent
// and the person talk the camera stays on the whole app, and it zooms only on features and actions (film.ts,
// buildShots). Everything on screen is a function of the film time `t`, so the renderer can draw any frame exactly.
// The shared parts for every scene are here: the frame (FilmFrame, with the task header's tabs and status), the body
// (FilmBody), the agent's column (AgentColumn: the conversation, the orb, quick replies and the composer), the
// person's words in step with their voice (Spoken), and the timeline helpers (cues). A film that explains an idea
// starts on the concept frame instead (ConceptFrame, and ConceptThenApp to move from it into the app).
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Home, ChevronRight, Bell, ChevronDown, Undo2, Plus, Mic, X, FileText } from "lucide-react";
import { VoiceOrb, type OrbState } from "../parts";
import { CraftArcLogo, WaveIcon, QuickReplies } from "../steps/AppShell";
import { APP_W, WHOLE, camFor, camTargets, camTransform, cameraAt, voiceStart, voiceEnd, speakingAt, type Box, type Timeline, type TimedBeat } from "./film";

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
    const cam = cameraAt(tl, t, (c) => (c === "whole" ? WHOLE : camFor(measure(camTargets(c)))));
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
/** A tab in the task header or a work panel. `tap` draws a tap on it at that film time (needs the frame's `t`). */
export type FilmTab = { label: string; on?: boolean; plain?: boolean; cam?: string; tap?: number };
/** The app at full size: the 62px top bar (the CraftArc logo top left, home, breadcrumb, bell, person) and the task header (back,
 *  title over "CraftArc Agent", then the document tabs and a status tag, as in the app). `overlay` is drawn over the whole
 *  card, such as a toast over the header. */
export function FilmFrame({ t = 0, crumbs, user, title, sub = "CraftArc Agent", tabs, status, overlay, children }: {
  t?: number; crumbs: string[]; user: User; title: string; sub?: string; tabs?: FilmTab[]; status?: ReactNode; overlay?: ReactNode; children: ReactNode;
}) {
  return (
    <div className="film-card">
      <div className="film-top">
        <CraftArcLogo className="film-logo" />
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
        {tabs && (
          <span className="film-z film-tabs">
            {tabs.map((tb) => (
              <span key={tb.label} className={`ck-m-tab film-hit ${tb.on ? "ck-on" : ""}`} data-cam={tb.cam}>
                {!tb.plain && <FileText className="ck-ico" aria-hidden="true" />}{tb.label}
                {tb.tap !== undefined && <Tap t={t} at={tb.tap} />}
              </span>
            ))}
          </span>
        )}
        {status && <span className="film-z film-status">{status}</span>}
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

/* ---------------- shared by every scene ---------------- */

/** Timeline helpers for one film: a beat by id, when it starts (plus `ms`), its words, and when its voice starts and
 *  ends. A typo in an id throws, so a scene never shows something at the wrong time without notice. */
export function cues(tl: Timeline) {
  const beat = (id: string): TimedBeat => {
    const b = tl.beats.find((x) => x.id === id);
    if (!b) throw new Error(`No beat "${id}" in the film's script`);
    return b;
  };
  return {
    beat,
    at: (id: string, ms = 0) => beat(id).start + ms,
    end: (id: string) => beat(id).end,
    line: (id: string) => (beat(id) as { text: string }).text,
    vStart: (id: string) => voiceStart(beat(id)),
    vEnd: (id: string) => voiceEnd(beat(id)),
  };
}

/** The orb's state at `t`: Speaking while the agent talks, Thinking in the `thinking` windows (such as just before an
 *  answer from the person's data), and Listening otherwise. */
export function orbAt(tl: Timeline, t: number, thinking: [number, number][] = []): OrbState {
  if (speakingAt(tl, t)) return "speaking";
  return thinking.some(([a, b]) => t >= a && t < b) ? "thinking" : "listening";
}

/** The person's words appear as they say them, in step with their voice line (each word when the share of the line's
 *  letters before it has been spoken). Every word keeps its place, so the turn never changes size. */
export function Spoken({ tl, t, id }: { tl: Timeline; t: number; id: string }) {
  const b = cues(tl).beat(id);
  const words = (b as { text: string }).text.split(" ");
  const total = words.join("").length;
  const p = (t - voiceStart(b)) / (b.voiceMs ?? 1);
  let before = 0;
  return (
    <>
      {words.map((w, i) => {
        const shown = p >= 0 && before / total <= p;
        before += w.length;
        return <span key={i} style={{ visibility: shown ? "visible" : "hidden" }}>{w}{i < words.length - 1 ? " " : ""}</span>;
      })}
    </>
  );
}

/** True once film time `t` reaches `at`: for parts that are only drawn from then on, such as a new turn in a
 *  conversation that scrolls. */
export const shown = (t: number, at: number, until = Infinity) => t >= at && t < until;

/** The app's body under the task header, in the kit's step-image pixels zoomed to their Draft 4 size (film-z). It is
 *  BODY_W x BODY_H of those pixels: lay out panels, tables and charts to that size. */
export const BODY_W = 1512 / 1.2273;
export const BODY_H = 716 / 1.2273;
export function FilmBody({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div className="film-z film-bodyz" style={style}>{children}</div>;
}

/** The quick replies' height above the composer, in the kit's pixels. */
export const TRAY_H = 44;
/** The orb's height with its label and the room under it, which the conversation keeps clear. */
export const ORB_H = 84;

/** The CraftArc Agent's column: the conversation (`children`), then, docked at the bottom, the voice orb (while voice is
 *  live), the quick replies, the connectors menu and the composer, as in the pilot. The conversation keeps its newest
 *  turn in view: while the turns fit they sit at the top, and when they no longer fit the older ones move up out of
 *  view. Draw a turn only once it has appeared (`shown`), so turns still to come take no room.
 *  The orb and the quick replies sit over the end of the conversation, so the conversation keeps their height clear
 *  (`ORB_H`, plus `TRAY_H` while the replies show), the orb rises above the replies while they show, and an older turn
 *  cut at the top fades out rather than ending hard.
 *  `width` is in the kit's pixels (600 for a conversation on its own, centered; about 400 beside a work panel). */
export function AgentColumn({ t, width = 600, placeholder, live = false, orb, orbStyle, orbRoom = ORB_H, replies, menu, plusTap, voiceTap, side, children }: {
  t: number; width?: number; placeholder: string; live?: boolean;
  /** The orb's state while voice is live, and its style (such as `appear(...)`). */
  orb?: OrbState; orbStyle?: CSSProperties;
  /** The room the conversation keeps clear for the orb (ORB_H by default). A conversation that fills the column down to
   *  the orb gives it more, so the orb's ring and label never touch the newest turn (Jason, 8 Dec 2026, Define step 3). */
  orbRoom?: number;
  /** Quick replies docked on the composer: the options, the one picked, and their style (such as `appear(...)`). */
  replies?: { options: string[]; picked?: number; style?: CSSProperties };
  menu?: { node: ReactNode; style?: CSSProperties };
  plusTap?: number; voiceTap?: number;
  /** True beside a work panel: a line on its right and some room on its left. */
  side?: boolean;
  children: ReactNode;
}) {
  // How far the quick replies are in (0 to 1): the orb rises by that share of their height, and the conversation
  // keeps the same room clear.
  const lift = replies ? Math.min(1, Math.max(0, Number(replies.style?.opacity ?? 1))) : 0;
  return (
    <div className={`film-col ${side ? "film-side" : ""}`} style={{ width }}>
      <div className="film-feed film-scroll" style={{ paddingBottom: (orb ? orbRoom : 8) + TRAY_H * lift }}>
        {children}
        <div className="film-fill" />
      </div>
      <div className="film-dock">
        <div className="film-above">
          {orb && <div className="film-orb" data-cam="orb" style={{ paddingBottom: 12 + TRAY_H * lift, ...orbStyle }}><VoiceOrb state={orb} size={52} label /></div>}
          {replies && (
            <div data-cam="tray" style={{ ...replies.style, position: "absolute", left: 0, right: 0, bottom: 0 }}>
              <QuickReplies options={replies.options} picked={replies.picked} />
            </div>
          )}
        </div>
        {menu && <div className="film-menu" data-cam="menu" style={menu.style}>{menu.node}</div>}
        <div data-cam="tray">
          <FilmComposer t={t} placeholder={placeholder} live={live} plusTap={plusTap} voiceTap={voiceTap} />
        </div>
        <div className="ck-m-note">AI-generated · you own the final wording</div>
      </div>
    </div>
  );
}

/* ---------------- the concept frame ---------------- */

/** The concept frame (ARC Visual System, section 10). Dash, 7 Dec 2026: a film that explains an idea, rather than what a
 *  person does in the app, must not start in the app frame. It has no app chrome. It shows a light canvas with the
 *  site's dot grid, the CraftArc logo top left where the app's top bar has it, and the CraftArc Agent top right. The
 *  agent's orb shows that the agent is the voice that explains. The diagram uses the site's look (Space Grotesk titles,
 *  navy, the brand blue), at a size that reads without zooming. */
export function ConceptFrame({ tl, t, children }: { tl: Timeline; t: number; children: ReactNode }) {
  const state = orbAt(tl, t);
  return (
    <div className="film-concept">
      <div className="film-concept-top">
        <CraftArcLogo className="film-logo" />
        <span className="film-concept-agent">
          <VoiceOrb state={state} size={30} />
          <span><b>CraftArc Agent</b><span>{state === "speaking" ? "Speaking" : "Listening"}</span></span>
        </span>
      </div>
      <div className="film-concept-body">{children}</div>
    </div>
  );
}

/** A film that starts on the concept frame and then shows what the person sees in the app. From `from`, the concept
 *  fades out and the app fades in over `ms`, while the camera stays on the whole frame. The logo stays where it is. */
export function ConceptThenApp({ t, from, ms = 800, concept, app }: { t: number; from: number; ms?: number; concept: ReactNode; app: ReactNode }) {
  const k = Math.min(1, Math.max(0, (t - from) / ms));
  return (
    <>
      {k < 1 && <div className="film-layer" style={{ opacity: 1 - k }}>{concept}</div>}
      {k > 0 && <div className="film-layer" style={{ opacity: k }}>{app}</div>}
    </>
  );
}

type Pt = [number, number];
/** The control points of a connector from `a` to `b` in a concept diagram: it leaves and arrives level, or upright
 *  when `down` (from a box above to a box below). */
function controls(a: Pt, b: Pt, down = false): Pt[] {
  if (down) {
    const my = (a[1] + b[1]) / 2;
    return [a, [a[0], my], [b[0], my], b];
  }
  const mx = (a[0] + b[0]) / 2;
  return [a, [mx, a[1]], [mx, b[1]], b];
}
/** A point on that connector, at `u` from 0 to 1. */
export function curvePoint(a: Pt, b: Pt, u: number, down = false): Pt {
  const p = controls(a, b, down);
  const v = 1 - u;
  const w = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
  return [w.reduce((s, k, i) => s + k * p[i][0], 0), w.reduce((s, k, i) => s + k * p[i][1], 0)];
}
/** The SVG path of that connector. */
export const curvePath = (a: Pt, b: Pt, down = false) => {
  const [, c1, c2] = controls(a, b, down);
  return `M${a[0]} ${a[1]} C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${b[0]} ${b[1]}`;
};
/** Small dots that travel along a connector between `from` and `until` (film time), showing what flows where. */
export function Flowing({ t, a, b, from, until, every = 1100, n = 3, down }: { t: number; a: Pt; b: Pt; from: number; until: number; every?: number; n?: number; down?: boolean }) {
  if (t < from || t >= until) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const u = ((t - from) / every + i / n) % 1;
        const [x, y] = curvePoint(a, b, u, down);
        return <circle key={i} cx={x} cy={y} r={5} className="cf-token" style={{ opacity: Math.min(1, u * 6, (1 - u) * 6) }} />;
      })}
    </>
  );
}

/** The work area beside the agent's column: a panel with a header line and sub-tabs, as in the app. */
export function WorkPanel({ t = 0, title, right, tabs, children, style }: {
  t?: number; title: ReactNode; right?: ReactNode; tabs?: FilmTab[]; children: ReactNode; style?: CSSProperties;
}) {
  return (
    <div className="film-work" style={style}>
      <div className="ck-m-panel">
        <div className="ck-m-panel-h"><span>{title}</span>{right}</div>
        {tabs ? (
          <div className="ck-m-subtabs">
            {tabs.map((tb) => (
              <span key={tb.label} className={`film-hit ${tb.on ? "ck-on" : ""}`} data-cam={tb.cam}>{tb.label}{tb.tap !== undefined && <Tap t={t} at={tb.tap} />}</span>
            ))}
          </div>
        ) : <span />}
        <div className="ck-m-panel-b">{children}</div>
      </div>
    </div>
  );
}
