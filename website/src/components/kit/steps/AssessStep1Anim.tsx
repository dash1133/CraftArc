"use client";
// How it works · Assess step 1, animated (Dash, 30 Nov 2026): the self-review in the tool, told as a conversation. The
// person connects one source (Outlook), the CraftArc Agent tells the story of their year from it, with sources, and asks
// what to add. The person adds something hard, the agent takes it on board and suggests who to ask for feedback.
// Sample people, deals and wording.
import { Mail, Users } from "lucide-react";
import { SUBJECT } from "@/content/sampleProduct";
import { StepFrame, stepHeading, SourceChip } from "../parts";
import { StatusPill } from "../primitives";
import { useLoopClock } from "../useLoopClock";
import { AppShell, AgentPane, Bubble, YouSay, DoneNote } from "./AppShell";

const PERIOD = 18500;

export function AssessStep1() {
  const { ref, t } = useLoopClock(PERIOD, 13200);
  const popOpen = t >= 400 && t < 2600;
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Assess", 1)}>
        <div style={{ height: 302 }}>
          <AppShell crumbs={["My Reviews", "Self-review"]} user={{ name: SUBJECT.name, role: SUBJECT.role, initial: SUBJECT.initial }} title="Self-review" status={<StatusPill kind="progress">In progress</StatusPill>}>
            <AgentPane placeholder="Tell me about your work this review period…" connectors>
              <Bubble>Before we start, connect your email and calendar. I&rsquo;ll pull your year together, so you don&rsquo;t have to remember everything.</Bubble>
              {popOpen && <div style={{ height: 78, flex: "none" }} aria-hidden="true" />}
              {t >= 2600 && <DoneNote>Outlook connected</DoneNote>}
              {t >= 3100 && (
                <Bubble>
                  I&rsquo;ve been through your email and calendar for this review period. Your year was shaped by two deals. On <b>Harbor</b>, the lender cut the leverage a week before signing. You rebuilt the model overnight, pushed back on the terms and repriced before the investment committee met. <SourceChip>Lender thread · Mar</SourceChip>
                </Bubble>
              )}
              {t >= 5600 && (
                <Bubble>
                  On <b>Birch</b>, your churn analysis made the case to walk away, and the team agreed. <SourceChip>IC notes · Jun</SourceChip> You also coached two associates through their first deals. <SourceChip>Weekly 1:1s</SourceChip> Is that a fair picture? What would you add?
                </Bubble>
              )}
              {t >= 8400 && <YouSay>It&rsquo;s fair. I&rsquo;d add the Cedar board packs. Two went out late, and I want to own that.</YouSay>}
              {t >= 10400 && (
                <Bubble>
                  Thanks for raising it. I&rsquo;ve added it as something to work on this year. For feedback, these colleagues saw your deal work first-hand:
                  <span className="ck-row" style={{ gap: 4, flexWrap: "wrap", margin: "4px 0 2px" }}>
                    <Users className="ck-ico" style={{ width: 11, height: 11, color: "var(--ck-ink-2)" }} aria-hidden="true" />
                    {["Lena Ortiz", "Sam Patel", "Ravi Menon"].map((n) => <span key={n} className="ck-m-chip">{n}</span>)}
                  </span>
                  <span className="ck-m-btn">Add to my nominations</span>
                </Bubble>
              )}
              {t >= 14200 && <YouSay>Yes, add all three.</YouSay>}
            </AgentPane>
            <div className="ck-m-pop" style={{ left: 10, bottom: 50, width: 250, opacity: popOpen ? 1 : 0, transform: popOpen ? "none" : "translateY(6px)", transition: "opacity .3s ease, transform .3s ease" }} aria-hidden={!popOpen}>
              <span className="ck-m-pop-h">Connect your email and calendar</span>
              <span className="ck-m-pop-row"><Mail className="ck-ico" aria-hidden="true" />Outlook · email and calendar<span className={`ck-m-toggle ${t >= 1500 ? "ck-on" : ""}`} style={{ marginLeft: "auto" }} /></span>
              <span className="ck-m-pop-row" style={{ opacity: t >= 1500 ? 0.45 : 1, transition: "opacity .3s" }}><Mail className="ck-ico" aria-hidden="true" />Gmail · email and calendar<span className="ck-m-toggle" style={{ marginLeft: "auto" }} /></span>
            </div>
          </AppShell>
        </div>
      </StepFrame>
    </div>
  );
}
