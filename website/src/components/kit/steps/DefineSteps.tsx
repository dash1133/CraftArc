// How it works · Define: one image per step (600x375 design, 16:10). Sample data only.
import { Building2, Landmark, Sparkles, HelpCircle, Lightbulb, MessageSquare, Check, BookOpen, Users } from "lucide-react";
import { FRAMEWORK, EVALUATOR } from "@/content/sampleProduct";
import { Card, StepFrame, Flow, VoiceCircle, SourceChip } from "../parts";
import { StatusPill } from "../primitives";

const LEVEL_NAMES = ["Developing", "Proficient", "Distinctive"] as const;

/** Step 1: start from a proven leadership framework, its core attributes from industry leaders and global institutions. */
export function DefineStep1() {
  const trad = FRAMEWORK.domains.filter((d) => d.group === "Traditional");
  const em = FRAMEWORK.domains.filter((d) => d.group === "Emerging");
  const Source = ({ icon: Icon, title, sub }: { icon: typeof Building2; title: string; sub: string }) => (
    <div className="ck-card" style={{ padding: "11px 12px", display: "grid", gap: 6 }}>
      <span className="ck-theme-ic"><Icon className="ck-ico" aria-hidden="true" /></span>
      <b style={{ fontSize: 13 }}>{title}</b>
      <span className="ck-small" style={{ fontSize: 11.5, lineHeight: 1.35 }}>{sub}</span>
    </div>
  );
  return (
    <StepFrame>
      <div className="ck-row" style={{ alignItems: "center", gap: 10, height: "100%" }}>
        <div className="ck-stack-v" style={{ width: 148, gap: 12 }}>
          <Source icon={Building2} title="Industry leaders" sub="What strong leaders do in leading firms" />
          <Source icon={Landmark} title="Global institutions" sub="Published leadership research" />
        </div>
        <Flow length={30} />
        <Card title="Leadership framework" sub="Starting point · ready to make your own" right={<StatusPill kind="done">Proven base</StatusPill>} style={{ flex: 1 }}>
          <div className="ck-stack-v" style={{ gap: 10 }}>
            <div>
              <div className="ck-sc-gl" style={{ marginBottom: 6 }}>Traditional</div>
              <div className="ck-row" style={{ flexWrap: "wrap", gap: 6 }}>{trad.map((d) => <span key={d.name} className="ck-sc-chip">{d.name}</span>)}</div>
            </div>
            <div>
              <div className="ck-sc-gl" style={{ marginBottom: 6 }}>Emerging</div>
              <div className="ck-row" style={{ flexWrap: "wrap", gap: 6 }}>{em.map((d) => <span key={d.name} className="ck-sc-chip ck-sc-chip-em">{d.name}</span>)}</div>
            </div>
            <div className="ck-line" />
            <div className="ck-row" style={{ justifyContent: "space-between", gap: 6 }}>
              <span className="ck-small" style={{ whiteSpace: "nowrap" }}>7 domains · 21 skills · each on 3 levels</span>
            </div>
            <div className="ck-row" style={{ gap: 5 }}>{LEVEL_NAMES.map((l) => <span key={l} className="ck-lvl ck-lvl-none" style={{ fontSize: 11, padding: "3px 8px" }}>{l}</span>)}</div>
          </div>
        </Card>
      </div>
    </StepFrame>
  );
}

/** Step 2: make the framework your own. The agent turns the team's discussion into a framework and checks it. */
export function DefineStep2() {
  const notes = [
    { who: "MH", text: "Our best partners open doors for the whole team." },
    { who: "PN", text: "Coaching gets dropped when deals heat up." },
    { who: "TW", text: "A great MD builds people others ask to work with." },
  ];
  const rows = [
    { l: "Developing", t: "Gives feedback when asked." },
    { l: "Proficient", t: "Coaches the team through live deals." },
    { l: "Distinctive", t: "Builds leaders others ask to work with." },
  ];
  return (
    <StepFrame>
      <div className="ck-row" style={{ alignItems: "center", gap: 12, height: "100%" }}>
        <div className="ck-stack-v" style={{ width: 200, gap: 10 }}>
          <span className="ck-caps" style={{ fontSize: 10.5 }}>Leadership team discussion</span>
          {notes.map((n, i) => (
            <div key={n.who} className="ck-note" style={{ marginLeft: i === 1 ? 14 : 0, marginRight: i === 1 ? 0 : 14 }}>
              <div className="ck-who"><span className="ck-ini">{n.who}</span>Leadership offsite</div>
              {n.text}
            </div>
          ))}
        </div>
        <div className="ck-stack-v" style={{ justifyItems: "center", gap: 6 }}>
          <VoiceCircle state="thinking" size={34} />
          <Flow length={34} />
        </div>
        <Card title="People Leadership" sub="Drafted from your discussion" style={{ flex: 1 }} pad={12}>
          <div className="ck-stack-v" style={{ gap: 7 }}>
            {rows.map((r) => (
              <div key={r.l} style={{ display: "grid", gridTemplateColumns: "84px minmax(0,1fr)", gap: 8, alignItems: "center" }}>
                <span className="ck-lvl ck-lvl-none" style={{ fontSize: 11, padding: "4px 6px" }}>{r.l}</span>
                <span style={{ fontSize: 12.5, color: "var(--ck-ink-2)", lineHeight: 1.35 }}>{r.t}</span>
              </div>
            ))}
            <div className="ck-line" style={{ margin: "3px 0" }} />
            <div className="ck-row" style={{ fontSize: 12, color: "var(--ck-ink-2)", gap: 7 }}>
              <span className="ck-pill ck-pill-probe" style={{ padding: "4px 8px" }}>Consistency check</span>
              2 overlaps flagged for your call
            </div>
          </div>
        </Card>
      </div>
    </StepFrame>
  );
}

/** Step 3: the agent takes part in leadership discussions, takes notes and offers an independent view. */
export function DefineStep3() {
  const notes = [
    ["14:02", "Raise the bar on AI & Data Fluency for Partners"],
    ["14:09", "Coaching counts at MD level, not only Partner"],
    ["14:15", "Keep Deal Execution as it is"],
  ];
  return (
    <StepFrame>
      <Card
        icon={<VoiceCircle state="listening" size={28} />}
        title="Leadership discussion"
        sub="CraftArc Agent is taking notes"
        right={<span className="ck-row" style={{ gap: 3 }}>{["MH", "PN", "TW", "RS"].map((x) => <span key={x} className="ck-ini">{x}</span>)}<span className="ck-livetag" style={{ marginLeft: 8 }}><i />Live</span></span>}
      >
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.05fr) minmax(0,1fr)", gap: 14 }}>
          <div className="ck-stack-v" style={{ gap: 0 }}>
            <span className="ck-caps" style={{ fontSize: 10.5, marginBottom: 4 }}>Notes</span>
            {notes.map(([t, n]) => (
              <div key={t} style={{ display: "grid", gridTemplateColumns: "40px minmax(0,1fr)", gap: 6, padding: "7px 0", borderBottom: "1px solid var(--ck-line)", fontSize: 12.5 }}>
                <span className="ck-tnum" style={{ color: "var(--ck-muted)" }}>{t}</span><span style={{ color: "var(--ck-ink-2)" }}>{n}</span>
              </div>
            ))}
          </div>
          <div className="ck-read" style={{ alignContent: "start" }}>
            <Sparkles className="ck-ico" aria-hidden="true" />
            <div><b style={{ color: "var(--ck-ink)", display: "block", marginBottom: 3 }}>Independent view</b>Your draft holds Principals and Partners to the same AI &amp; Data Fluency standard. Should Partners be held higher?</div>
          </div>
        </div>
        <div className="ck-row" style={{ marginTop: 14, gap: 8, fontSize: 12, color: "var(--ck-ink-2)" }}>
          <span className="ck-theme-ic" style={{ width: 22, height: 22 }}><BookOpen className="ck-ico" style={{ width: 12, height: 12 }} aria-hidden="true" /></span>
          Saved to the knowledge base · used as context in every review
        </div>
      </Card>
    </StepFrame>
  );
}

/** Step 4: the same standard and message, in each person's own language. */
export function DefineStep4() {
  const cards = [
    { code: "EN", text: "Makes a clear call on every deal they lead, and explains the reasoning." },
    { code: "DE", text: "Trifft bei jedem Deal, den die Person leitet, eine klare Entscheidung und begründet sie." },
    { code: "ES", text: "Toma una decisión clara en cada operación que dirige y explica su razonamiento." },
    { code: "FR", text: "Prend une décision claire sur chaque opération qu'il dirige et en explique le raisonnement." },
  ];
  return (
    <StepFrame>
      <div className="ck-row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
        <div className="ck-card-t"><b style={{ fontSize: 14 }}>Investment Judgment · Proficient</b><span>Underwriting Discipline</span></div>
        <span className="ck-pill ck-pill-done" style={{ padding: "5px 9px" }}><Check className="ck-ico" aria-hidden="true" />One standard, 4 languages</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {cards.map((c) => (
          <div key={c.code} className="ck-card" style={{ padding: "11px 13px", display: "grid", gap: 7, alignContent: "start", minHeight: 118 }}>
            <span className={`ck-lang ${c.code === "EN" ? "ck-lang-on" : ""}`} style={{ justifySelf: "start" }}>{c.code}</span>
            <span style={{ fontSize: 13, color: "var(--ck-ink-2)", lineHeight: 1.45 }}>{c.text}</span>
          </div>
        ))}
      </div>
    </StepFrame>
  );
}

/** Step 5: close the learning loop. After each cycle the agent groups every conversation by theme. */
export function DefineStep5() {
  const themes = [
    { icon: HelpCircle, t: "Points of confusion", s: "“What counts as a qualified lead?” came up most.", n: "12" },
    { icon: Lightbulb, t: "Suggested new competencies", s: "Data storytelling, and client empathy.", n: "7" },
    { icon: MessageSquare, t: "How people experienced it", s: "Most found the dialogue fairer than the old forms.", n: "38/45" },
  ];
  return (
    <StepFrame>
      <Card title="FY26 cycle · what the conversations said" sub="CraftArc Agent · grouped by theme" right={<SourceChip>45 conversations</SourceChip>} style={{ height: "100%" }} pad={12}>
        <div>
          {themes.map(({ icon: Icon, t, s, n }) => (
            <div key={t} className="ck-theme">
              <span className="ck-theme-ic"><Icon className="ck-ico" aria-hidden="true" /></span>
              <div><b>{t}</b><span>{s}</span></div>
              <span className="ck-n">{n}</span>
            </div>
          ))}
        </div>
        <div className="ck-row" style={{ marginTop: 10, justifyContent: "space-between" }}>
          <span className="ck-small">Proposed for version 3 · your leadership team decides</span>
          <span className="ck-btn ck-btn-primary" style={{ padding: "7px 11px", fontSize: 12.5 }}>Review changes</span>
        </div>
      </Card>
    </StepFrame>
  );
}

/** Step 6: roll out every change with far less effort. The new standard reaches every conversation. */
export function DefineStep6() {
  const reach = [
    ["Self-assessments", "45"],
    ["Contributor interviews", "120"],
    ["Coaching conversations", "45"],
  ];
  return (
    <StepFrame>
      <div className="ck-row" style={{ alignItems: "center", gap: 12, height: "100%" }}>
        <Card title="Version 3" sub={`Approved by ${EVALUATOR.name} · 2 Dec`} right={<StatusPill kind="done" icon>Approved</StatusPill>} style={{ width: 252 }} pad={12}>
          <div className="ck-stack-v" style={{ gap: 7, fontSize: 12.5, lineHeight: 1.45 }}>
            <span className="ck-caps" style={{ fontSize: 10.5 }}>Origination &amp; Relationships · Proficient</span>
            <span className="ck-diff-old">Builds a network of advisors.</span>
            <span className="ck-diff-new">Brings two qualified leads a quarter from their own network.</span>
          </div>
        </Card>
        <Flow length={34} />
        <Card title="Carried into every conversation" sub="Applied the same way, from today" style={{ flex: 1 }} pad={10}>
          <div>
            {reach.map(([k, v]) => (
              <div key={k} className="ck-okrow"><span className="ck-ok"><Check className="ck-ico" aria-hidden="true" /></span>{k}<b>{v}</b></div>
            ))}
            <div className="ck-okrow" style={{ background: "var(--ck-wash)", margin: "4px -10px -10px", padding: "9px 10px" }}>
              <span className="ck-ok" style={{ background: "#fff", color: "var(--ck-ink-2)", boxShadow: "inset 0 0 0 1px var(--ck-line-2)" }}><Users className="ck-ico" aria-hidden="true" /></span>
              Guides rewritten, people retrained<b style={{ fontSize: 16 }}>0</b>
            </div>
          </div>
        </Card>
      </div>
    </StepFrame>
  );
}

export const DEFINE_STEPS = [DefineStep1, DefineStep2, DefineStep3, DefineStep4, DefineStep5, DefineStep6];
