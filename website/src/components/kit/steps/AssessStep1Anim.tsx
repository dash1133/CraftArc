"use client";
// How it works · Assess step 1, animated (Dash, 30 Nov 2026): the self-review in the tool. Connectors in the composer
// (Gmail and Outlook calendar switch on), then the CraftArc Agent reads the year's email and meetings so the person does
// not have to remember everything: key accomplishments with their sources, the people they worked with most, and who
// to ask for feedback. Sample people, deals and numbers.
import { Mail, CalendarDays, MessageSquare, Users } from "lucide-react";
import { SUBJECT } from "@/content/sampleProduct";
import { StepFrame, stepHeading, SourceChip } from "../parts";
import { StatusPill } from "../primitives";
import { useLoopClock } from "../useLoopClock";
import { AppShell, AgentPane, Bubble, YouSay, DoneNote } from "./AppShell";

const PERIOD = 16500;

export function AssessStep1() {
  const { ref, t } = useLoopClock(PERIOD, 10500);
  const popOpen = t >= 400 && t < 3000;
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Assess", 1)}>
        <div style={{ height: 302 }}>
          <AppShell crumbs={["My Reviews", "Self-review"]} user={{ name: SUBJECT.name, role: SUBJECT.role, initial: SUBJECT.initial }} title="Self-review" status={<StatusPill kind="progress">In progress</StatusPill>}>
            <AgentPane placeholder="Tell me about your work this review period…" connectors>
              <Bubble>Before we start, connect your email and calendar. I will pull your year together, so you don&rsquo;t have to remember everything.</Bubble>
              {popOpen && <div style={{ height: 112, flex: "none" }} aria-hidden="true" />}
              {t >= 3000 && <DoneNote>Gmail and Outlook calendar connected</DoneNote>}
              {t >= 3500 && (
                <Bubble>
                  I read <b>1,240 emails</b> and <b>86 meetings</b> from this review period. Here is a first pass at your year.
                  <div className="ck-m-card">
                    <span className="ck-m-card-h">Key accomplishments</span>
                    {[
                      ["Harbor deal: pushed back on the lender terms and repriced before signing", "14 emails"],
                      ["Cedar deal: led the churn analysis, and the team walked away", "9 meetings"],
                      ["Coached two associates through their first deals", "22 emails"],
                    ].map(([a, s], i) => (
                      <span key={a} className="ck-m-li ck-fade-in" style={{ animationDelay: `${i * 0.25}s` }}>{a}<SourceChip>{s}</SourceChip></span>
                    ))}
                  </div>
                </Bubble>
              )}
              {t >= 7800 && (
                <Bubble>
                  <span className="ck-row" style={{ gap: 4, fontWeight: 600, color: "var(--ck-ink)", marginBottom: 4 }}><Users className="ck-ico" style={{ width: 11, height: 11 }} aria-hidden="true" />People you worked with most</span>
                  <span className="ck-row" style={{ gap: 4, flexWrap: "wrap", marginBottom: 5 }}>
                    {[["Lena Ortiz", 46], ["Sam Patel", 38], ["Ravi Menon", 21], ["Mia Chen", 17]].map(([n, c]) => <span key={n} className="ck-m-chip">{n}<em>{c}</em></span>)}
                  </span>
                  I would ask Lena, Sam and Ravi for feedback. They saw your deal work first-hand.
                  <span className="ck-m-btn">Add to my nominations</span>
                </Bubble>
              )}
              {t >= 12000 && <YouSay>Add all three.</YouSay>}
            </AgentPane>
            <div className="ck-m-pop" style={{ left: 10, bottom: 50, width: 200, opacity: popOpen ? 1 : 0, transform: popOpen ? "none" : "translateY(6px)", transition: "opacity .3s ease, transform .3s ease" }} aria-hidden={!popOpen}>
              <span className="ck-m-pop-h">Connectors</span>
              <span className="ck-m-pop-row"><Mail className="ck-ico" aria-hidden="true" />Gmail<span className={`ck-m-toggle ${t >= 1300 ? "ck-on" : ""}`} style={{ marginLeft: "auto" }} /></span>
              <span className="ck-m-pop-row"><CalendarDays className="ck-ico" aria-hidden="true" />Outlook calendar<span className={`ck-m-toggle ${t >= 2000 ? "ck-on" : ""}`} style={{ marginLeft: "auto" }} /></span>
              <span className="ck-m-pop-row"><MessageSquare className="ck-ico" aria-hidden="true" />Slack<em style={{ color: "var(--ck-blue)" }}>Connect</em></span>
            </div>
          </AppShell>
        </div>
      </StepFrame>
    </div>
  );
}
