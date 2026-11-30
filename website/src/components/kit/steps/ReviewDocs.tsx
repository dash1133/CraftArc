// The two versions of one assessment, as the CraftArc Agent drafts them for the evaluator (Assess steps 4 and 5),
// modeled on the structure of the sample writeup and note Dash sent (13 Nov 2026): the Executive Committee writeup
// (full and frank, deals named, contributors never named) and the note to the person (the same substance, written for
// them). Sample people and deals. `on` lists the highlighted passages (1 and 2) that carry the same point in both.
import type { ReactNode } from "react";
import { SUBJECT } from "@/content/sampleProduct";

const FIRST = SUBJECT.name.split(" ")[0];

function Mark({ n, on, children }: { n: number; on?: number[]; children: ReactNode }) {
  return <mark className={`ck-mark ${on?.includes(n) ? "ck-on" : ""}`}><i className="ck-mark-n">{n}</i>{children}</mark>;
}
export function EcWriteup({ on }: { on?: number[] }) {
  return (
    <>
      <div className="ck-m-dochead"><span>CraftArc</span><span>Executive Committee writeup</span><span>December 2026</span></div>
      <b className="ck-m-doctitle">Executive Committee Writeup</b>
      <span className="ck-m-docsub">{SUBJECT.name} · Principal · Annual review 2026</span>
      <div className="ck-m-callout-n">
        <b>Clear judgment on live deals. Board reporting is the signal to track.</b>
        This writeup rests on five contributor interviews and {FIRST}&rsquo;s self-review. Three colleagues saw his work on the Harbor deal first-hand, and their accounts agree. One interview, on origination, is still to come. Read the Investment Judgment section before acting on any part of this writeup.
      </div>
      <span className="ck-m-dochd" data-stop="ij">Investment Judgment · Proficient (3 contributors)</span>
      <p className="ck-m-docp">{FIRST}&rsquo;s clearest strength this cycle is making the call under pressure. <Mark n={1} on={on}>When the lender cut the leverage on Harbor a week before signing, he rebuilt the model overnight and repriced the deal. Two colleagues on the deal team saw it first-hand.</Mark> One said, &ldquo;He rebuilt the model overnight, and the price held.&rdquo;</p>
      <p className="ck-m-docp">He tested the lender&rsquo;s terms against three downside cases before he pushed back. That is what we expect of a Principal, and the account is first-hand and uncontested. It says less about how he argued the case at the investment committee. Nobody who was in that room was heard.</p>
      <span className="ck-m-dochd" data-stop="pl">People Leadership · Not enough evidence to finalize</span>
      <p className="ck-m-docp">One colleague saw him coach two associates through their first deals. Three of the five accounts on this competency are opinion rather than observation, so this writeup gives them little weight. His self-review says he now runs a weekly review with the associates. No contributor has confirmed it.</p>
      <span className="ck-m-dochd" data-stop="dev">Development signal worth tracking</span>
      <p className="ck-m-docp"><Mark n={2} on={on}>Two board packs on Cedar reached the board the night before the meeting, and the CFO had no time to review the Q3 pack. One colleague saw it first-hand, and {FIRST} named it himself in his self-review.</Mark> It does not offset the Harbor calls. It bears on whether he holds routine reporting to the standard he holds live deals to.</p>
      <span className="ck-m-dochd" data-stop="next">What would sharpen the picture</span>
      <p className="ck-m-docp">Two checks would move the answer: the origination interview, booked for Thursday, and a direct conversation with {FIRST} on how he leads the associates. Until then, this writeup is not a basis for a promotion, compensation or exit decision.</p>
      <div className="ck-m-docfoot">Confidential · Executive Committee · Not for distribution</div>
    </>
  );
}

export function NoteToSubject({ on }: { on?: number[] }) {
  return (
    <>
      <div className="ck-m-dochead"><span>CraftArc</span><span>Annual review note</span><span>December 2026</span></div>
      <b className="ck-m-doctitle">Your 2026 Annual Review</b>
      <span className="ck-m-docsub">Prepared for {SUBJECT.name}, Principal</span>
      <p className="ck-m-docp">This note draws on what colleagues who worked with you shared this cycle, measured against the standard for a Principal. The input is clear and consistent on how you make calls on live deals.</p>
      <span className="ck-m-dochd">Strengths</span>
      <ul className="ck-m-docbul">
        <li><b>Clear calls under pressure.</b> <Mark n={1} on={on}>When terms changed late on a deal, colleagues saw you rebuild the analysis overnight and reprice with confidence.</Mark></li>
        <li><b>Rigor before you push back.</b> Colleagues saw you test the terms against downside cases first. That discipline is exactly what we look for in a Principal&rsquo;s judgment.</li>
      </ul>
      <span className="ck-m-dochd" data-stop="dev">Areas with mixed or still-developing feedback</span>
      <ul className="ck-m-docbul">
        <li><b>Getting board materials out earlier.</b> <Mark n={2} on={on}>On one portfolio company, board packs reached the board later than they needed to. You raised this yourself, which we appreciate.</Mark> Setting an earlier internal deadline, and telling the team, would let your deal work carry through to the board.</li>
      </ul>
      <span className="ck-m-dochd">What&rsquo;s next</span>
      <p className="ck-m-docp">The input did not yet reach how you lead the associates day to day. That is not a weakness. It is a part of your year we have not heard enough about, and we would like your read on it in a direct conversation. Nothing in this note is a promotion signal in either direction.</p>
      <div className="ck-m-docfoot">Personal &amp; confidential</div>
    </>
  );
}
