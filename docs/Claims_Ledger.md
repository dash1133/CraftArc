# CraftArc Claims Ledger

Every claim in the VSL (`vsl/src/script.py`) and the website (`website/index.html`) traces to a line here, and every line traces to the **CraftArc VSL Fact Set** (13 Nov 2026), a cleaned product screen, or the agreed scope in `docs/ARC_Roadmap_Scope.md`.

**Rule applied.** Only `[Live]` and `[CT]` items are stated as fact. `[Claim]` items appear only as a question to the viewer or as Dash's stated view ("We believe", "I modelled"). `[To build]` and `[Internal]` items do not appear in public copy. Offer terms that only Dash can approve are written, but hidden (website `data-pending`, switched on in `config.js`) and left out of the video. `website/tests/copy_lint.py` enforces the forbidden list and the number allowlist automatically.

Revised on 18 Nov 2026 after the claims review: offer terms withdrawn to approved items, [Claim] lines framed as Dash's view, "could not hold the framework" replaced (no claim that a named AI lacks a feature), coverage and writeup lines tied to what the screens show.

Status key: **OK** = sourced and safe to publish. **FLAG** = sourced, but Dash must confirm before launch (see the end of this file).

## Final website copy (29 Nov 2026, issue 017)

Source: **CraftArc Website Copy, Final** (Dash, 28 Nov 2026, `docs/source/CraftArc_Website_Copy_Final.pdf`). Dash, 29 Nov 2026: "final wording. do not change." Every line on the page is that copy, verbatim; `website/tests/approved_copy.txt` holds it as plain text and `copy_lint.py` checks the page against it. It supersedes the copy of issue 013 below: the urgency strip (U01 to U03), the three promises, the four-part cycle, forms versus conversation, the board view (M04, M05), the setup band and the storyboard (H01) are no longer on the site.

| ID | Claim as used | Where | Source | Status |
|---|---|---|---|---|
| F01 | "94% of leaders say it's already changing the job (ON Partners, 2026 leadership report)." | Why now, "Leadership in the AI era." | Final copy. Search results on 29 Nov 2026 support it: ON Partners, "The Widening Gap" (May 2026), "94% of executives report their roles are already evolving because of AI"; the same report says only 9% of organizations substantially rethink a leadership role before filling it. The report and its press release (accessnewswire.com, hrexecutive.com) could not be opened from this environment. Note the wording: the report says "executives" and "roles evolving", the copy says "leaders" and "changing the job". One summary (pulse.bot) words the 94% differently; do not confuse it with the WEF figure that 94% of HR leaders plan to redefine roles | **FLAG 19: verify at source.** Marked `data-placeholder`, so the launch check blocks it |
| F02 | "SOC 2 Type 2" above the headline (since issue 032, in place of the final copy's "SOC 2 · ISO 27001"). | Hero | Dash, 10 Dec 2026 (reader review, point 1): only SOC 2 Type 2 is confirmed, the same claim as F03. An `added:` line | OK. FLAG 20 closed: ISO 27001 is gone |
| F03 | "our controls are independently audited to SOC 2 Type 2." | Trust, "Where does our data go?" | Final copy; confirmed by Dash (copy open items) | OK |
| F04 | The Proof story: "A fast-growing US private equity firm with more than $5 billion in assets under management" (still word for word in the Context that Dash asked us to shorten on 1 Dec 2026), what they tried (shortened the same day, both reasons kept), the seven points of the CraftArc experience, "A four-year commitment", partners first, then principals and managing directors, other groups planned for 2027. Since issue 023 (2 Dec 2026) figures with the Proof heading restate these, with no new fact (issue 025, 5 Dec 2026, shows the first six experience points on a cycle and the seventh as a status note, with no new fact either). Since issue 032 (10 Dec 2026, Dash, reader review, point 3) there are three: "$5B+ in assets under management", "4-year commitment" and "Leaders first", labeled "the senior leaders tested it on themselves" (the final copy's "The senior leaders chose to test it on themselves first"). "2027 other groups planned" and "1st cycle of reviews under way" are gone, because they read as a roadmap. The copy lint allows the number 4 for them under this ID. | Proof | Final copy (Dash). The three figures are ours (`added:` lines), approved by Dash on 10 Dec 2026. The firm is never named, in the copy, alt text, ids or comments | OK as Dash's copy. **FLAG 2 still applies:** the client could recognize its own story; get their OK even for the anonymous version |
| F05 | The four use-case tabs. Professional Services is locked; Global Teams, Mergers & Acquisitions and Fast Growth are drafts Dash chose not to review line by line. | What makes us distinctive | Final copy. The M&A tab says cultural misalignment is "the most commonly cited obstacle in integration" and acquired employees "leave at higher rates than comparable hires", without a source | OK as Dash's copy. Draft badges in review mode. **FLAG 21: keep or drop Fast Growth** (marked `data-placeholder`). **FLAG 23:** the two unsourced M&A statements are general claims; add a source if Dash wants one |
| F06 | The four parts and their steps (Define 6, Assess 7, Plan 4, Grow 4), and the trust answers. | How it works, Trust | Final copy | OK |
| F07 | Image slots: 22 (Why now has had no image since issue 018, Trust since issue 019). Since issue 021 the 21 How it works slots show the step images (sample data, see S21 below), and only the hero poster is empty. | Hero, How it works | Dash, 29 Nov 2026. Briefs in `website/src/content/imageSlots.ts` follow the copy beside each slot, call the agent "CraftArc Agent", use only the three rating levels and the masked sample competencies, and never show the client | Placeholders (block launch) |
| F08 | The hero film: the product film (issue 040, 2:32), in place of the final copy's 60-second film and the 90-second film of issue 039. | Hero video slot | Dash, 30 Dec 2026: "can you push it to the wesite". Its claims are PF01 to PF07 below | OK, with FLAGS 32 to 36 |

**Issue 018 (29 Nov 2026).** Layout changes from Dash's feedback, with no new claims and no copy changes: the hero video sits under the bridge line, Why now is three columns with no image, each use-case tab is a slider with one slide per box led by its numbered outcome, and Trust is an accordion. The slide numbers and the position count are drawn by CSS, so they add no numbers to the copy. Leading each slide with its outcome replaces the final copy's layout note that each box "closes with one outcome" (Dash's newer instruction).

**Issue 019 (29 Nov 2026), Dash's third round.** Sources: Dash's instructions of 29 Nov 2026. No new figure about the client or the market. Issue 032 (10 Dec 2026) adds D07 to D10 below, from the changes Dash approved after the reader review (points 1, 3, 4, 5, 6, 8 and 9). No new figure about the client or the market.

| ID | Claim or text as used | Where | Source | Status |
|---|---|---|---|---|
| D01 | "Request Discovery Call" replaces "Book a Briefing" on the navbar and hero buttons. | Navbar, Hero | Dash, 29 Nov 2026: "Request Discovery Call". This settles the final copy's open item on button wording (FLAG 22, button part) | OK |
| D02 | "Our team will get back to you within 24 hours." (and, with the email fallback, "Once you send it, our team will get back to you within 24 hours.") | Discovery call form, result screen | Dash, 29 Nov 2026: "Otherwise say our team will get back to you within 24 hours." The number 24 is on the copy lint's allowlist under this ID | OK as Dash's promise. **FLAG 24:** it is a service promise, so someone must answer every request within a day |
| D03 | The form's questions and options: "Need a solution by?" (1–3 months, 3–6 months, 6 months +, No date), "Your role:" (Research, Recommend, Decide), "One thing this call must cover?" (since issue 032, Dash's approval of 10 Dec 2026, in place of his "One thing this demo must show you?"), and an optional Firm field (issue 032). Routing: 1–3 months or Decide to a calendar, otherwise the 24-hour reply. Every request to dash@craftarc.ai. | Discovery call form | Dash, 29 Nov 2026, his words kept as written (`dash:` lines in `approved_copy.txt`). Leads to dash@craftarc.ai as decided on 18 Nov 2026 | OK. **FLAG 25:** the calendar link is not set yet (Dash will send it), so the calendar route shows the 24-hour reply. **FLAG 26:** no lead endpoint, so each request depends on the visitor pressing send in their email app |
| D04 | The seven Proof box headers: "A stronger competency framework", "Less evaluator time", "Self-view against colleagues' view", "Consistent reviews for the committee", "Feedback that supports growth", "Evidence for hard calls", "First cycle under way". | Proof, The CraftArc experience | Written by us at Dash's request ("a header for each box"), each restating only its own box, with no number, no new claim and no client name (`added:` lines in `approved_copy.txt`) | **FLAG 27: Dash to approve the wording** |
| D06 | How it works, Define step 3: "The leadership framework, the relevant policies, and the certified leadership discussions become a knowledge base, available as context in every self-assessment, every review, and every conversation the agent has across your organization." Define step 4: "The agent carries the standard, the relevant policies, and the certified leadership discussions into every language, reliably." | How it works, Define | Dash, 30 Nov 2026, his wording (`dash:` lines in `approved_copy.txt`), replacing the final copy's two sentences on leadership discussions | OK. The step images say "approved leadership discussions", at Dash's request |
| D07 | Trust: "What does the agent read in my email and calendar? Only what each person connects. Connecting Outlook or Teams is a choice, and anyone can disconnect at any time. The agent uses the review period only, shows the source of every fact it drafts, and lets you correct it." | Trust (issue 032) | Written by us, approved by Dash on 10 Dec 2026 (reader review, point 4). Connecting Outlook mail and calendar is the person's step in the Assess step 1 film (S26). "Shows the source of every fact" and "lets you correct it": Concept Memo, "Main risks" ("Every fact links to its source; the evaluator checks every draft") and the final copy's Trust answer ("you can correct it"). Disconnecting at any time and the review-period limit have no written source | **FLAG 28: confirm** disconnecting, the review-period limit, what is stored and for how long, and how privileged or client-confidential threads stay out. Marked `data-placeholder` with a Confirm badge |
| D08 | Trust: "How does it handle the EU AI Act? The EU AI Act treats AI used in performance reviews, promotions and terminations as high-risk. CraftArc keeps people in charge and the record open. A person makes every call, every view traces back to its evidence, and every exchange is logged. The agent always says it is an agent." | Trust (issue 032) | Written by us, approved by Dash on 10 Dec 2026 (reader review, point 5). Concept Memo, "Trust, privacy and risk" (the EU AI Act's high-risk class, per Ogletree, and "A person makes every call", "Every view can be traced back to the facts behind it", "Every exchange is logged, and the agent always says it is an agent"). The memo says it is not legal advice, and that the rules apply from December 2027 (Cooley) | **FLAG 29: a lawyer's read** before launch. Marked `data-placeholder` with a Confirm badge |
| D09 | Trust: "Does it replace our HR system? No. CraftArc works beside the HR system you already run, such as Workday, and feeds it." | Trust (issue 032) | Written by us, approved by Dash on 10 Dec 2026 (reader review, point 6). Concept Memo, "What CraftArc is not" ("feeds whatever HR system the client already runs. It does not try to replace that system") and the competition section ("CraftArc should feed Workday and Lattice, not fight them") | **FLAG 30: confirm which HR systems connect today**, and that Workday is one. Marked `data-placeholder` with a Confirm badge |
| D10 | Footer: the Product links read Define, Assess, Plan and Grow, and the Legal links read "AgenticPM Terms of Service", "AgenticPM Privacy Policy" and "AgenticPM Trust Center". | Footer (issue 032) | Dash, 10 Dec 2026 (reader review, point 9): "delete the no footer change rule". The part names are the final copy's. The legal labels only say whose pages the links already opened | OK. FLAG 9 still applies |
| D11 | Header and footer: the CraftArc logo (a light version in the navy footer), the AgenticPM mark beside "Part of the AgenticPM family", and the AgenticPM social links as icons | Header, footer (issue 033) | Jason's review of 8 Dec 2026, comments 1, 12, 13 and 14, which Dash asked us to process on 10 Dec 2026. The logo is the one Dash sent on 7 Dec 2026 (docs/brand/CraftArc_Logo.webp). The light version only changes the color of CRAFT and of the line under it. The AgenticPM mark is the glyph from the APM design system. The social links' addresses are unchanged from the pre-rebuild footer | OK. FLAG 31: Jason called the social links "old Gen". If AgenticPM's YouTube, LinkedIn or X addresses changed, send the new ones |
| D12 | The hero headline test: "Bridge your leadership gap" over "Develop leaders you have into the leaders you want" (issue 031), and "Develop the leaders you have into the leaders you want" over "Bridge the leadership gap efficiently through AI" (issue 036), beside the final copy's question and bridge line | Hero | Dash's own wording, 10 Dec 2026 and 11 Dec 2026, kept exactly as he wrote it (`dash:` lines in `approved_copy.txt`). No number and no result. "Through AI" restates the final copy's "its AI agent" | OK |
| D05 | The welcome ("Glad you're here." and "Tell us a little about what you need, and we'll set up the right next step."), the calendar step ("Thank you. Let's find a time.", "Choose a time"), the field help and errors. | Discovery call form | Our text, from Dash's brief ("a new screen pops up explaining how glad we are you're here"). No claims | OK |

Layout changes in issue 019 add no claims: one pain and solution per slide with the outcome fixed above (its final period left off on screen, the copy unchanged), How it works as step titles beside the active step's image and text, Trust without an image.

**Open items carried from the final copy.** Button wording: settled by Dash on 29 Nov 2026, "Request Discovery Call" on every button (D01). Professional Services Box 2 and the draft tabs say "ask for feedback at any time" while How it works says "request a checkpoint" (FLAG 22, kept verbatim). Tab header lines for the four tabs do not exist yet, so the tabs have none. The board view and forms versus conversation sections are not on the site.

**Dash's rules of 29 Nov 2026 for text outside the verbatim copy.** The agent is always "CraftArc Agent". Ratings have three levels, with masked names (Developing, Proficient, Distinctive, plus "Not enough evidence"). Sample competencies come only from the masked set (Origination & Relationships, Investment Judgment, Deal Execution, Portfolio Value Creation, People Leadership; AI & Data Fluency, Transformation Leadership). The four parts never use the status colors. `copy_lint.py` enforces the agent name, the rating scale and the client's framework terms.

## Next.js rebuild (26 Nov 2026, issue 013)

Sources: **CraftArc Concept Memo, Draft v1** (Dash, 25 Nov 2026, `docs/source/`) and **the build instructions** (Dash, 26 Nov 2026, `docs/Website_Build_Instructions.md`). Their copy is used as written, except where Dash's writing rules required a change (noted below). They replace the Website Guidance of 24 Nov 2026 and its term list. The memo's own caution applies: "Figures were taken from search results of these pages as of November 2026. Verify the key numbers against the full documents before external use."

| ID | Claim as used | Where | Source | Status |
|---|---|---|---|---|
| U01 | "1 in 4" CEO successions are unprepared. | Urgency strip | Korn Ferry CEO succession study (press release "New Korn Ferry Study Finds CEO Transitions Are Outpacing Succession Readiness"); memo cites "Ready or Not: one in four CEO successions are unprepared". Confirmed in search results on 26 Nov 2026 (about 1 in 4 transitions in 2025 unprepared, 3,600+ large and mid cap companies). The Korn Ferry site could not be opened from this environment | **FLAG 15: verify at source** |
| U02 | "17%" of organizations review succession plans every quarter, though 60% of directors and CEOs say it should be continuous. | Urgency strip | Korn Ferry 2026 CEO and Board Survey (250 directors and CEOs). Search results on 26 Nov 2026 give "most (60%) agree succession works best as an ongoing process, few organizations (17%) review succession plans quarterly", and date the survey to July 2026, not November as the memo says. The spec said "of boards"; the copy follows the survey's wording | **FLAG 15** |
| U03 | "1/3+" of US companies lack a CEO with the capabilities they need in the near term. | Urgency strip | Heidrick & Struggles, Route to the Top US 2026. Search results on 26 Nov 2026 give "more than a third of US companies still don't have a CEO with the capabilities the company needs to succeed in the near term" | **FLAG 15** |
| M01 | Four parts, one cycle, one AI agent, by voice or text. Part names in the memo's order. | Cycle section, hero story | Memo, "What we agreed" items 5 and 6 | OK |
| M02 | The framework shape: 3 levels, 7 competencies (5 traditional, 2 emerging), a target for each competency at each level. | Part 1 preview | Memo item 15 | OK (preview data is sample) |
| M03 | The three promises and their outcomes; the comparison table; the trust guardrails; proof ("Live and in production at a private equity firm"); setup is part of the product. | Promises, difference, trust, setup | Memo (pages 5, 6, 12, 13, 16) and the build instructions | OK |
| M04 | Part 4 and the board view are not built. | Part 4 tag and board view, "In development" | Memo, "What is live today": Part 4 "Nothing yet"; Business model: board view "Not built yet" | **FLAG 16: what to show as live** (the memo's open question) |
| M05 | The board view numbers (56%, 18%, 0%, 80%, +16 pts, 16 / 7 / 7 / 2, 29% to 33%, 4%, 28%, 5 and 3, 32 months, 8 and 6, 29% of hours, about 6x) and the five measurement rules. | Board view, hero preview, part previews | Memo, "What the sample dashboard shows": made-up sample data. Values the memo does not give (for example the at-target shares and the per-year exits) were filled in to match it | OK as sample data, labeled "Illustrative Sample Data" everywhere |
| H01 | "Watch the 90s Story" (the play button's label for screen readers and the lightbox's name). | Hero | Dash, 29 Dec 2026 (issue 039), in place of the build instructions' "Watch the 60s Story (1:00)". Since issue 040 the film it opens runs 2:32 | **FLAG 36: the label says 90s** and the film runs 2:32 |

**Changes to the spec's wording.** Em dashes became commas, colons or full stops (hero resolution, Part 3 and Part 4 lines, the forms subtext, the HR stack pillar, the dialogue tag). The hero resolution was split into three sentences, because the spec's second sentence had 26 words. "Without blocking days of senior time" became "leadership time" (one term per concept). "In 5–7 years" became "ready in 5 to 7 years" (the memo's horizons). The urgency figure 2 follows the survey's wording ("organizations", "directors and CEOs"). The Know promise keeps the memo's "One clear standard for what great looks like at each leadership level", using `STANDARD_WORD`.

**Removed with issue 013.** All product screenshots and the private equity video (Dash: "remove all visuals"), the industry pages, the About and Book a demo pages, the founder note and the proof line under the hero.

## Website guidance refresh (24 Nov 2026, issue 010)

Source: **CraftArc Website Guidance** (Dash, 24 Nov 2026). It sets the page order, the words and the rules, and it defers to **CraftArc Approved Copy**, a master document not yet received. Lines the guidance marks *Approved* are used word for word. Copy that must come from Approved Copy, and copy the guidance marks *Needs approval*, is on the site as a draft: each draft shows a visible badge and carries `data-placeholder`, so `launch_check.py` fails until Dash signs it off. The guidance supersedes the content v5 items below where they conflict.

| ID | Claim as used | Where | Source | Status |
|---|---|---|---|---|
| W01 | Approved lines: the hero question, answer and time line; the problem statement and "The craft stays in a few heads."; the two method lines; "Up and running before your next review cycle."; "If that commitment is not there yet, we will say so." | Homepage (and the time line on every industry page) | Guidance, sections 1, 3, 4, 9, 10, labelled Approved. `copy_lint.py` checks them word for word | OK |
| W02 | Terms used one way: Leadership Cockpit, Review Cycle, Development Arc; Know, Grow, Without the time; 360-degree dialogues; a slate of successors; move up or move out; based on evidence, not opinion; leadership time; development commitments; a private equity firm | Every page | Guidance, "Use these terms, always the same way". Enforced by `GUIDANCE_RULES` in `copy_lint.py` | OK |
| W03 | "We have just come out of stealth with our first paying client, a private equity firm." | Homepage proof, Private Equity and VC page proof, About, other industry pages | Guidance section 7, Approved. Replaces naming the client (V1 withdrawn) | OK |
| W04 | A slate of successors with horizons: ready now, ready in 3 years, ready in 5 to 7 years | Three claims (Know), Leadership Cockpit card | Guidance terms. The Leadership Cockpit is **not built**, so its card says what the agent "will" do and carries a "Not yet live" tag | **FLAG 10: tag wording** (guidance gap 1) |
| W05 | Module status: Review Cycle live with the first client, Development Arc partly live, Leadership Cockpit not built | Solution section | Guidance, "What is live today". Only the Cockpit is tagged. The Development Arc card describes development commitments and progress tracking in the present tense, which matches the Stage 1 scope (`docs/ARC_Roadmap_Scope.md`, stages 8 and 9) | **FLAG 11: confirm which parts of the Development Arc are live** |
| W06 | The eight Review Cycle steps and what the agent does in each | How it works (homepage, Private Equity and VC page) | **Draft until Approved Copy arrives.** Built from the nine Stage 1 stages in `docs/ARC_Roadmap_Scope.md`, leaving out stage 7 (the development dialogue), which has no system capability in Stage 1. "About 25 minutes" is L24 | Draft, **FLAG 12** |
| W07 | The three claims' headlines and outcomes, and the "Delivered by" mapping (Know: Leadership Cockpit, Grow: Development Arc, Without the time: Review Cycle) | Three claims, every homepage-structured page | **Draft until Approved Copy section 3 arrives.** Outcomes restate W01, W02, W04 and the product facts in this ledger | Draft |
| W08 | Solution opening paragraph, module cards ("Who uses it", "What the agent does") and the agent band | Solution section | **Draft until Approved Copy section 4 arrives.** Facts from the product screens and the Stage 1 scope | Draft, and guidance gap 7 (CEO reader test, see `docs/CEO_Reader_Test.md`) |
| W09 | Industry card copy and industry page heroes, naming each sector's next role (partner, managing director, division head, CTO, COO) | Homepage industries, five industry pages | Guidance section 8 and "Industry pages": only the roles and the proof change per industry. Claude's drafts | Draft, guidance gap 3 |
| W10 | How you start: assess, write down the standard, set CraftArc up, run your next cycle | Homepage | Dash's steer in guidance section 9 (same four steps as V3) | Draft, guidance gap 4 |
| W11 | Who it is for lead-in, the seven FAQ answers, the Book a demo copy and form | Homepage, Book a demo page | Guidance sections 10 to 12. FAQ answers reuse sourced lines: L24 (about 25 minutes), the unlimited participants and free contributors offer lines, P07 (we help write down the standard), the anonymity decision (flag 7) | Draft, guidance gap 5 |
| W12 | About page: a stand-in pitch made only of approved lines (W01) and the founder note from Dash's content v5 | About page | Guidance "About": elevator pitch from Approved Copy section 1, founder note by Dash | Placeholders, guidance gap 6 |

**Issue 011 (24 Nov 2026).** At Dash's request the homepage hero plays the existing private equity video, badged as a placeholder until the new product video is ready, and the hero has no button in the body. No new claims.

**Issue 012 (24 Nov 2026).** A proof line sits under every hero: "Our first paying client is a private equity firm." (W03) and "Built by a founder who worked at McKinsey, Microsoft and Siemens." (Dash's founder note, content v5). The founder note also appears in the proof band. The Book a demo page lists what the demo shows (the Review Cycle in the product with sample data, the write-ups for one leader, how to start), which assumes the demo instance is ready (flag 5). All three are drafts, visible with `?review`.

**Withdrawn from the site with issue 010** (the guidance says never name the client, never use a result or figure from the first client, and organizes the homepage around twelve sections): V1 (Brightstar named), V2 (six to eight weeks), V4, V5, V7, L01 (60 to 100 hours, about 350 lines), P02 (24-month license), the client interview count, G1 and G2 (Gallup), and R1 and R2 on the web pages. R1 and R2 remain in the video until the revamp.

## Industry-neutral homepage (21 Nov 2026)

The homepage now speaks to every industry. The private equity story, evidence (R1, R2), product screens, proof slots and video moved to `website/private-equity.html` unchanged. On 22 Nov 2026 Dash switched the website to American spelling and set ASD-STE100, S1000D and Alex Hormozi's standards for its copy (CLAUDE.md, checklist item 2). Claim wording in this ledger keeps its original spelling. On the same day Dash renamed the first group "Private Markets", with Private Equity, Venture Capital and Investment Banks beneath it. It is listed like every other industry, with no "Live today" label. The industries menu follows Dash's launch list: Private Equity and VC Firms (live), Financial Services, Healthcare & Life Sciences, Technology, Manufacturing & Industrial and Professional Services, each with three sub-sectors. The five non-PE pages are placeholders, marked as such, until the sector template is built.

| ID | Claim as used | Where | Source | Status |
|---|---|---|---|---|
| G1 | Gallup estimates that managers account for at least 70% of the variance in employee engagement across business units. | Homepage evidence | Gallup, State of the American Manager (2015); gallup.com/workplace/236570 ("at least 70%"; some Gallup summaries say "up to 70%", so the copy quotes the report body) | OK |
| G2 | Gallup finds that companies fail to choose the candidate with the right talent for a manager role 82% of the time. | Homepage evidence | Gallup, State of the American Manager (2015); gallup.com/workplace/231593. Gallup's own analytics estimate | OK |
| N06 | Homepage thesis: what separates great organisations is how they grow their next set of leaders. | Homepage hero | Dash's thesis, generalised from N04 | OK, Dash's view |

## Homepage content v5 (22 Nov 2026, Dash's copy)

Dash supplied the homepage copy. It was converted to American spelling and the checklist terms, and three long sentences were split. Claims new to the site:

| ID | Claim as used | Where | Source | Status |
|---|---|---|---|---|
| V1 | Brightstar Capital Partners is named as the client, and it "runs development for its managing directors and partners on CraftArc". | Homepage hero, case study, industries, FAQ; Private Markets page proof | Dash's content v5. The Fact Set says naming the client needs its permission | **FLAG: permission.** `launch_check.py` fails until the line "PERMISSION RECORDED: Brightstar (date, who approved)" is added here |
| V2 | "Ready for your next review cycle in six to eight weeks." | Homepage hero, how organizations start | Dash's content v5. Not in the Fact Set | **FLAG: Dash's commitment.** Confirm delivery can meet it |
| V3 | Onboarding in four steps: assess, write down the craft, set up CraftArc, run the next cycle. | How organizations start | Dash's content v5, consistent with the [CT] services | OK, Dash's offer |
| V4 | "Trace each one's arc from cycle to cycle." | Homepage hero promise | Dash's content v5. Cross-cycle trends are Stage 2 (June 2027) in the agreed scope | **FLAG: Stage 2** (see flag 8) |
| V5 | "The firm started with its senior investment team and plans to extend CraftArc across the firm." | Case study | Dash's content v5. Not in the Fact Set | **FLAG: confirm with Brightstar** |
| V6 | "We will show you how it would run on CraftArc." | Book a demo | Dash's content v5 | FLAG 5: confirm the demo instance is ready |
| V7 | The headline "What separates great organizations from the rest? It is how they grow their next set of leaders." | Why it matters | Dash's content v5 and thesis N06 | OK, Dash's device. Style note: Dash's writing rule A5 discourages questions answered straight away; kept as his deliberate hook |

## Research and narrative (rewrite of 18 Nov 2026, Dash's structure)

| ID | Claim as used | Where | Source | Status |
|---|---|---|---|---|
| R1 | In a study of nearly 4,000 buyout managers at about 800 firms (1970 to 2017), the individual mattered about four times as much as the firm in explaining returns. | VSL evidence card; site evidence section | Braun, Dorau, Jenkinson and Urban, working paper, as reported by Institutional Investor ("about four times as important as the organization"). A working paper, so it is named as one on screen | OK, cite as working paper |
| R2 | When senior partners leave, raising the next fund gets harder. | VSL evidence card; site evidence section | Ivashina and Lerner, "Pay now or pay later? The economics within the private equity partnership", Journal of Financial Economics 131 (2019); NBER w22660: senior partner departures have negative effects on the ability to raise additional capital | OK |
| N04 | What separates great funds from mediocre ones is not investment judgement alone, but how they grow their next set of leaders. Leadership turns a fund into an institution. | VSL opening; site hero | Dash's thesis (brief, 18 Nov 2026), framed as the answer the evidence (R1, R2) points to | OK, Dash's view |
| N05 | Most PE firms have never written down their craft. Few help each leader trace their arc. Feedback arrives once a year, too late to use. | VSL problem; site problem | Fact Set §1 "Most firms cannot say in writing" [Live] (T2); §2 [Claim] (T1, T2); Dash's brief | OK, Dash's view |
| P07 | We bring the expertise to frame your competency model with you. | VSL why; site why | Dash's brief; Fact Set §5 (built with a sitting PE COO, calibrated in 8 to 10 interviews) [Live] | OK |
| D02 | Agent lines in the five conversations are sample dialogue, except "I'm drafting the review documents now…" and "To get started, what have you worked on over the period?", which are the product's own words on screens 06 and 07. | VSL journey; site how | Screens 06 and 07 | OK, disclosed as sample |

## Story and pain

| ID | Claim as used | Where | Source and tag | Status |
|---|---|---|---|---|
| L01 | One firm spent 60 to 100 hours of senior time trying to make a general AI assistant run its reviews, then gave up. After about 350 lines of instructions it still had no process the whole firm could run. | VSL hook, epiphany, proof; site story, proof, FAQ | Fact Set §2 and §4 [Live] (T2). "No process the whole firm could run" restates "it could not be shared", without saying the AI lacks a feature | **FLAG 1** (the source names Claude) |
| L02 | The firm's COO had written down, on one page, what a great senior deal professional does. | VSL epiphany; site story | Fact Set §4 [Live] (T2) | **FLAG 2** (client story, anonymised) |
| L03 | A framework on paper cannot interview anyone, gather evidence or write a review. | VSL epiphany; site story | Fact Set §2: "A framework on paper is not a working process; it does not run, share or remember on its own" [Live] (T2) | OK |
| N01 | Audience: private equity leaders building their firm's next partners. | VSL hook; site hero | Fact Set §1 niche (buyer is a business leader who wants to build the next set of leaders) [Claim], used as a call-out, not a fact | OK |
| N02 | Pain as the viewer's own questions: where principals stand on each competency; whether feedback arrives in time for the next deal; evidence behind a partner-readiness call; gaps noticed before close. | VSL pain; site questions | Fact Set §2 "For the person reviewed" [Claim] (T1, T2), asked, never asserted | OK |
| N03 | "We believe" your framework is the asset. It needs a system that interviews, gathers evidence and drafts the write-up. | VSL insight; site story | Fact Set §4 "The insight" [Claim], framed as Dash's view | OK |

## Product (all shown in the cleaned screens or tagged Live)

| ID | Claim as used | Source and tag | Status |
|---|---|---|---|
| L05 | Runs on the firm's own competency framework. Roles, competencies and steps live in plain English, so it adapts without code. | Fact Set §6 [Live] (T1); §4 second insight [Live] (T1) | OK |
| L06 | One home shows what changed since the last visit and what is waiting on each person. | Fact Set §6 [Live] (T2); screen 01 | OK |
| L07 | Five steps per person: launch, self-review, contributor interviews, evaluation coordinator feedback, development plan. | Fact Set §6 [Live] (T1); screen 02 | OK (see conflict C1) |
| L08 | An AI coach interviews each person for the self-review by voice or text, maps answers to competencies live, asks for what is missing and writes the summary. | Fact Set §6 [Live] (T1); CT "executive coach AI agent" | OK |
| L09 | Voice mode and dictation in the agent pane. The VSL labels it "Voice or text, in every agent conversation", because screen 04 is the coordinator's agent pane, not a self-review. | Screen 04 | OK (no self-review screen exists yet, see Needs Dash) |
| L10 | AI-led contributor interviews, anonymised as the firm chooses. Transcripts stored securely. | Fact Set §6 [Live] (T1); CT Stage 1; Dash, 18 Nov 2026: "it can be anonymized as desired" | OK |
| L11 | The agent grades every fact as directly observed, hearsay or third party. | Fact Set §5 [Live] (T1). No screen shows the grades, so the VSL shows a designed card, not product UI | OK |
| L12 | The agent checks coverage for every competency and flags the gaps before you complete the survey (screen: no contributor saw the banker meetings). | Fact Set §6 [Live] (T1, "before launch"); screens 04 and 05 show the check offered before the survey is completed | OK |
| L13 | The agent drafts the Executive Committee writeup, the note to the person and the scorecard. | Screen 06 | OK (see conflict C2) |
| L14 | "Here" / "in the sample", the writeup opens by naming the question the evidence could not answer. Worded as what the sample shows, not as a rule. | Screen 06 ("This cycle closed with its central question unanswered") | OK |
| L15 | The evaluation coordinator owns the final wording. | Screens 04 and 06 ("AI-generated · you own the final wording") | OK |
| L16 | People can nominate contributors during the self-review. | Fact Set §6 [Live] (T1) | OK |
| L17 | The evaluation coordinator designs the survey with the agent: central questions, who to ask, what each person saw. | Fact Set §6 [Live] (T1) | OK |
| L18 | One chance to explain, no nagging. Asks once or twice, then lets go. | Fact Set §5 and §8 [Live] (T1) | OK |
| L19 | Only the person and their evaluation coordinator see the self-review. | Fact Set §8 [Live] (T1) | OK |
| L20 | Voice on one side, live working document on the other. | Fact Set §6 [Live] (T1) | OK |
| L21 | Goals in the development plan come from the evaluator's write-up. | `ARC_Roadmap_Scope.md` stage 8, Stage 1 scope [CT] | OK |
| L22 | (Removed) "feeds whichever review process you run" | Fact Set §8 [Claim] | Not used |
| L23 | The evaluation coordinator runs each review and forms the view with the agent, from graded facts. | Fact Set §8 FAQ [Live] (T1) | OK |
| L24 | A conversation with the coach takes about 25 minutes, by voice or text. | Dash, 18 Nov 2026 ("25 min") | OK |
| L25 | Self-review screen: the coach's welcome message and the voice controls are the live product (Dash's screenshot, 18 Nov 2026). The four conversation turns are sample text. The coach asks whether the person wants to nominate a contributor: the person nominates ([Live]); agent-suggested contributors are Stage 2 and are not shown. | `vsl/assets/screens/clean/EDITS.md` (07); fine print says "sample data and a sample conversation" | OK, sample disclosed |
| PH1 | Proof slots on the website: "[First-cycle result from the live firm goes here]" and "[Approved client quote goes here]". | Dash, 18 Nov 2026: "make up for now". Built as visible slots, not invented figures or quotes: a made-up "21 of 22" would read as real, and an unattributed COO quote could only be the anchor client's, which Dash's rule "never invent numbers" and the claims gate both forbid. Badged, kept out of the video, page marked noindex, and `launch_check.py` fails until both are real | **PLACEHOLDER** |

## Proof and credibility

| ID | Claim as used | Source and tag | Status |
|---|---|---|---|
| P01 | A mid-tier private equity firm runs its senior deal team (principals, MDs and partners) on CraftArc. | Fact Set §7 [CT] [Live] (T2) | **FLAG 2** |
| P02 | On a 24-month licence. | Fact Set §7 [CT] | **FLAG 2** |
| P03 | Built with that firm's COO, who designed the framework. The firm tried the DIY AI route first. | Fact Set §5, §7 [Live] (T2) | **FLAG 2** |
| P04 | Dash worked at McKinsey, Microsoft and Siemens, and founded AgenticPM, which builds AI agents for private equity deal teams. | Fact Set §5 [Live] | OK |
| P05 | "I modelled CraftArc on how the best management consulting firms develop and select their leaders" (founder card, first person). | Fact Set §5 [Claim] (T2), framed as Dash's own account | **FLAG 3** |
| P06 | Eight to ten client interviews shaped how competencies are weighted and probed. | Fact Set §5 [Live] (T1) | OK |

## Offer, risk reversal, urgency, call to action

| ID | Claim as used | Source and tag | Status |
|---|---|---|---|
| O01 | You start with your senior deal team only, which keeps the disruption low. | Fact Set §10 [Live] (T2) | OK |
| O02 | An implementation consultant adapts your framework, language and process in three to four meetings. | Fact Set §6 [Claim] (T2), and it conflicts with the [CT] hourly custom services (§13) | **NOT PUBLISHED, FLAG 4** |
| O03 | Participants and evaluators are unlimited. Contributors are never charged. | Fact Set §6 core product [CT] ("Unlimited users; respondents never charged") | **FLAG 4** (it rules out the per-person pricing idea in §13) |
| O03b | One flat annual fee, fixed for four years, with no build-out fee. | Fact Set §9 [CT] for one client; as a public offer it is §11 early-partner terms [To build] | **NOT PUBLISHED, FLAG 4** |
| O04 | Exit right: if we miss a stage we agreed to deliver and do not fix it, you can leave with prepaid fees refunded pro rata. | Fact Set §10 [CT] | **FLAG 4** (a contract term; publishing it makes it the public promise) |
| O06 | It works best when leadership commits to running the cycle. If not, we will say so. | Fact Set §10 [Claim] (T2), Dash's stance | OK |
| O07 | Every launch includes a hands-on implementation consultant, so we take on a small number of firms at a time. | Fact Set §11 [To build] | **NOT PUBLISHED, FLAG 4** |
| O08 | We recommend an internal business champion who owns the cycle. | Fact Set §8 [Claim] (T2), framed as a recommendation | OK |
| U01 | If your next review cycle starts in the new year, plan it now. | Fact Set §11 [Claim] (T1), stated as a condition, not a fact | OK |
| C01 | Book a demo. Bring your framework, and we will talk through how it would run on CraftArc. | Fact Set §12; a conversation, not a promise of a sandbox run | OK (FLAG 5 if the sandbox demo is offered) |
| D01 | The voiceover is AI generated. Product screens show sample data. | Dash's writing rule; screen edits in `vsl/assets/screens/clean/EDITS.md` (names replaced, chips invented and listed, two areas blurred) | OK |

## Deliberately left out

Candida's demo reactions (she is joining as CEO, so a quote reads as a testimonial from an insider). Brightstar's name (needs permission). Every price figure ($35K agreed, $50K list idea, $2K per head, the $163K four-year total). Stage 2 and roadmap items (email and chat evidence, trend write-ups, transcript capture, firm-wide insights, calibration across evaluators, reciprocity design, managing-out flavour, scores for individuals, expansion below principal). The 95% fit estimate. Succession-economy and $2B "sweet spot" market claims, which have no source yet. The client framework's structure and its "two central tests" (the screens showed them, so the writeup body and the lines of inquiry are now blurred). Post-deal and pulse feedback ([Claim]). Outcome metrics, which do not exist yet.

## Conflicts with the fact set, and how the copy resolves them

- **C1, five steps or nine.** The live product shows five steps, so the copy says five. The nine-stage plan in `ARC_Roadmap_Scope.md` is the contract scope. (The raw screens named a cycle "Standard nine-step journey" while showing five steps. The cleaned screens rename it.) If Dash wants the nine stages in market copy, `STEPS` in `script.py` and step 1 to 5 on the site change together.
- **C2, two drafts or three documents.** Commercial terms say "two drafts". The screen shows three documents (Executive Committee writeup, note to the person, scorecard). The copy follows the screen.
- **C3, product name.** The copy uses **CraftArc** (Fact Set title, "CraftArc Agent" in the product) and the **CRAFT ARC** wordmark from the app. Not ARC360, not "Agentic Executive Development".

## Dash's decisions, 18 Nov 2026

- Leads go to dash@craftarc.ai (`website/config.js`, and on the video's end card).
- The withheld offer terms stay out of all public copy (flag 4 closed: not published).
- Proof: placeholder slots for now (PH1). Replace them with a real result and an approved quote before launch.
- A coach conversation takes about 25 minutes (L24). The self-review screen is built from Dash's template (L25).
- Contributor interviews are anonymised as the firm chooses (L10, flag 7 closed).
- The voiceover stays AI generated for now. Dash will record it later.

## Flags for Dash to clear before launch

1. **"A general AI assistant".** It stands in for Claude, the AI assistant named in the source story. No copy names a vendor or says an AI assistant lacks a feature. Treat the line as a risk wherever it appears.
2. **The anchor client.** The DIY story, the 24-month licence and "built with their COO" come from one client. They are anonymised ("a mid-tier private equity firm"), but the client could still recognise its story. Get their OK even for the anonymous version. The Fact Set notes that naming them needs permission.
3. **"How the best management consulting firms groom and select leaders"** is a design claim with no external source. It is phrased as the Fact Set advises.
4. **Offer terms.** Decided on 18 Nov: not published. They are absent from the page source. If that changes, the candidate wording is ready to add to `tools/build_site.py` (the config setting `extraOfferItems` was removed in issue 010 because the guidance has no offer section) and to `OFFER_ITEMS` in `vsl/src/script.py`:
   - "An implementation consultant who adapts your framework, language and process in three to four meetings."
   - "One flat annual fee, fixed for four years, with no build-out fee."
   - "Every launch includes a hands-on implementation consultant, so we take on a small number of firms at a time."
   The exit right and "participants and evaluators are unlimited" are live in both pieces. Confirm the exit right is a standard term, not one client's, and that unlimited users is the pricing you want (it rules out the per-person idea).
5. **Demo readiness.** The call to action now promises a conversation about the buyer's framework. If you want to promise a full cycle on a sample firm, confirm the demo instance is ready first.
6. **Sample names and framework.** The screens now use invented names (Arjun, Anushka, Varun, Kabir, Daniel Shaw). The competency names (Deal Sourcing & Origination, Investment Judgment, Portfolio Value Creation) are still readable. Confirm they are not a client's confidential framework.
7. **Anonymity.** Closed: Dash confirmed interviews are anonymised as the firm chooses (L10).
8. **"Tracks how each leader is progressing."** This is Dash's brief (18 Nov). The agreed Stage 1 scope has no view across review cycles (write-ups are "anchored to this cycle only"), so today progress is tracked within the year against the development plan. Cross-cycle trends arrive in Stage 2 (June 2027). Keep the line as Dash's commitment, or say "within the year" until Stage 2 ships.
9. **Footer links to AgenticPM pages (21 Nov 2026).** The footer says CraftArc is "part of the AgenticPM family". Its legal links, the Resources link, and the YouTube, LinkedIn and X icons point to AgenticPM's own pages and accounts. Since issue 032 the legal links say so ("AgenticPM Terms of Service", "AgenticPM Privacy Policy", "AgenticPM Trust Center", D10). Confirm the AgenticPM terms, privacy policy and trust center cover CraftArc, or publish CraftArc versions and change the links in `website/src/content/footer.ts`.
10. **Leadership Cockpit tag (24 Nov 2026).** The guidance says the Cockpit is not built and must carry a clear tag that it is not yet live. The site shows "Not yet live" as a placeholder. Approve the wording, or decide to leave the Cockpit off the homepage for now (guidance gap 1).
11. **Development Arc status.** The guidance calls it partly live. Confirm that development commitments and progress tracking on a phone are live, or say which part is not, so the card can be worded to match.
12. **The eight Review Cycle steps.** The guidance points to eight steps in Approved Copy. Until that document arrives, the site shows Claude's draft built from the Stage 1 scope. Replace it word for word when Approved Copy arrives.
13. **The video (24 Nov 2026).** The video on the Private Equity and VC page predates the guidance: it says "development plan", "evaluator" and "goals", and tells five conversations rather than eight steps. A visible "Video revamp in progress" note sits under it, and the lint reports the old terms as warnings. The revamp clears this.
14. **Investment Banks under Private Equity and VC.** The guidance names the group "Private Equity and VC". The menu keeps Investment Banks as a third sub-sector (Dash, 22 Nov), marked coming soon. Confirm it stays there.
15. **The three urgency figures (26 Nov 2026).** They appear in search results for the cited reports, but the Korn Ferry and Heidrick & Struggles sites could not be opened from the build environment. Read the full reports, then add "VERIFIED AT SOURCE: urgency figures (date, who checked)" here and remove the placeholder mark in `UrgencyStrip.tsx`. The memo dates the Korn Ferry survey to November; search results date it to July 2026.
16. **What to show as live.** The memo leaves open whether to show Part 4 (the board view) before it is built. The site shows it, tagged "In development", on sample data. Decide whether it stays.
17. **The hero question.** The memo calls "Can you tell how close each leader is to their next role?" the approved opening. The build instructions use "Can you tell if your company has a gap in leadership depth?". The site follows the build instructions. Confirm.
18. **Footer text.** Closed on 10 Dec 2026: Dash lifted the footer lock, and the Product links now name the four parts (D10). The note "Product screens show sample data and a sample conversation, and the video voiceover is AI generated" fits the 21 product films, which use sample data and synthetic voices, so it stays.

19. **The ON Partners figure (29 Nov 2026, F01).** Search results support it, but the report could not be opened from the build environment, and its wording differs from the copy ("executives" and "roles evolving"). Read the report, then add "VERIFIED AT SOURCE: ON Partners figure (date, who checked)" here and remove the `verify` mark in `website/src/content/copy.ts`.
20. **ISO 27001 (F02).** Closed on 10 Dec 2026: Dash approved "SOC 2 Type 2" as the hero label.
21. **Fast Growth tab (F05).** Keep or drop. Until then it is marked `data-placeholder`.
22. **Button wording and feedback wording.** Button wording closed on 29 Nov 2026: "Request Discovery Call" (D01). Still open: "ask for feedback at any time" or "request a checkpoint". The site keeps the final copy as written until Dash decides.
23. **Two general M&A statements (F05)** carry no source in the copy. Add one if Dash wants them sourced.
24. **The 24-hour reply (D02).** A public service promise: confirm someone answers every discovery call request within a day.
25. **The calendar link (D03).** Dash will send the booking link. Put it in `calendarUrl` in `website/public/config.js`, rebuild and commit `website/out`. Until then, leads with 1–3 months or Decide get the 24-hour reply. The launch check fails while it is empty.
26. **Lead delivery (D03).** With no `leadEndpoint`, the form opens the visitor's email app addressed to dash@craftarc.ai, so a request is lost if they do not press send. Pick a service (Formspree, Web3Forms, FormSubmit, a Zapier or Make webhook, or a CRM). The options are in `website/README.md`. Nothing has been signed up for.
27. **The Proof box headers (D04).** Written by us. Approve or change the seven headers.
28. **The email and calendar answer (D07).** Confirm disconnecting at any time and the review-period limit, and add what is stored, for how long, and how privileged or client-confidential threads stay out.
29. **The EU AI Act answer (D08).** A lawyer's read before launch.
30. **The HR systems answer (D09).** Confirm which HR systems connect today, and that Workday is one.
31. **The social links (D11).** Jason called the footer's social links "old Gen" (review of 8 Dec 2026). Their addresses are unchanged. If AgenticPM's YouTube, LinkedIn or X addresses changed, send the new ones.
32. **"Leading management consulting and investment firms" (PF02).** Dash's script says firms, plural, and the only proof is one private equity firm. Confirm the methods come from more than one firm, or say which.
33. **"Dramatically cut the time evaluators spent on reviews" (PF03).** A result from the first client with no number behind it. Confirm the client is happy to have it said, and add the figure if there is one.
34. **"The executive committee's standards" (PF04).** The client's own term. The films already use "Executive Committee writeup". Confirm it does not point to the client.
35. **"Hundreds of conversations" (PF05).** No count on the site supports it: the Define step 5 film shows 70 conversations in its sample cycle, so the product film's shot leaves that number out of frame. Confirm the first client's cycle reached hundreds.
36. **The hero film's label (H01).** "Watch the 90s Story" names a 90-second film, and the product film runs 2:32. Change the label, or cut the film to 90 seconds.

## Issue 021: the How it works step images (30 Nov 2026)

| ID | Claim or figure | Where | Source | Status |
|---|---|---|---|---|
| S21 | Every person, deal, date and number inside the 21 step images (Jordan Ellis, Morgan Hale, Lena Ortiz, Sam Patel, Ravi Menon, Priya Shah, Owen Brooks, Mia Chen and others; the Harbor, Cedar, Birch, Linden and Maple deals; Annual review 2025 and 2026; quarterly checkpoints). | How it works, all 21 images | Invented sample data. Each image sits in `data-sample` under "Illustrative Sample Data" | OK as sample data |
| S22 | Plan figures: 5 of 9 Partners, 4 of 22 Principals, 0 of 14 MDs and 9 of 45 below target; the competency by level table (for example 89% for AI & Data Fluency at Partner); 44% to 20% since FY24; +0.03 to +0.19 levels a year by kinds of development combined, 171 person-years. | Plan images 1 to 4 | The Plan PDF (ARC Leadership Insights), its own sample for a made-up 45-person firm | OK as sample data |
| S23 | Plan figures we added to the PDF's sample: the points of the gap each lever closed (9, 5, 4, 3, 2, 1 of 24), the FY25 trend points, the Q1 2027 focus-area figures (67%, 27%, 67%) and goals (50%, 20%, 33%). | Plan images 3 and 4 | Made up to fit the PDF's sample (Plan is still in development, Dash) | OK as sample data, flagged to Dash |
| S24 | The structure of the contributor interview file, the Executive Committee writeup and the note to the person. | Assess images 3, 4 and 5 | Modeled on Dash's samples (25 Nov and 13 Nov 2026), with the client's name, deals, people, rubric, level names and the outcome scale masked | OK, nothing copied |
| S25 | The Japanese and German self-assessment turns. | Define image 4 | Written by us | Native speaker check before launch |

## Issue 026: the Assess step 1 product film (6 Dec 2026)

| ID | Claim or figure | Where | Source | Status |
|---|---|---|---|---|
| S26 | Everything in the 21 How it works films (issue 026 pilot, all steps since issue 029): the people (Jordan Ellis, Morgan Hale, Lena Ortiz, Alex Kim, Owen Brooks, Mia Chen, Sam Patel, Ravi Menon, Priya Nair, Julien Moreau, Diego Navarro and others), the deals (Harbor, Birch, Cedar, Linden, Maple, Olive), the source chips, Outlook mail and calendar, every figure on the films' screens (such as roster counts, focus-area shares, lever points and board update figures), and the spoken lines of the CraftArc Agent and the people. | How it works, all 21 steps (films, posters and captions) | Invented sample data, from the same set as S21. Each slot sits in `data-sample` under "Illustrative Sample Data". No figure is a result from the first client. The voices are synthetic, made offline (Kokoro): the agent's and each person's. None is a real person | OK as sample data. Dash to approve the films and the voices |

## Issue 040: the hero's product film (30 Dec 2026)

Dash asked for the film on 30 Dec 2026 ("generate the voice using eleven lab api ... It is a voice first application - it should come through") and for it on the website the same day. The narration is his script, word for word, read by a stock ElevenLabs voice (Ken Franson) at his request ("use another person voice"). Its tooling is in `docs/video/product_film`, and its spoken lines are in `website/public/films/product-film.vtt`, which `copy_lint.py` checks with the writing rules.

| ID | Claim or figure | Where | Source | Status |
|---|---|---|---|---|
| PF01 | The narration: Dash's script, draft 7, word for word. | Hero film | `docs/video/CraftArc_Product_Film_90s_Script.md`, Dash's own wording, 29 and 30 Dec 2026 | OK, Dash's wording |
| PF02 | "It's built on the methods of leading management consulting and investment firms." | Hero film | Dash's script (his edit 1, 30 Dec 2026) | **FLAG 32: plural** |
| PF03 | "At one private equity firm with more than five billion dollars under management, the agent dramatically cut the time evaluators spent on reviews." | Hero film | The firm's size is the final copy's Proof text ("more than $5 billion in assets under management"). "Dramatically cut the time" is Dash's script, with no figure | **FLAG 33: a client result with no number** |
| PF04 | "CraftArc brings the executive committee's standards, and the nuance behind them, into every review conversation." | Hero film | Dash's script | **FLAG 34: the client's term** |
| PF05 | "After each cycle, it tells you what hundreds of conversations revealed." | Hero film | Dash's script. The site shows no count this large | **FLAG 35: hundreds** |
| PF06 | "$5B+ in assets under management" on a card, with "One private equity firm". | Hero film | The Proof figure in `copy.ts` (issue 032) | OK |
| PF07 | Everything in the product shots: Dash's prototype (`CraftArc.html`, 30 Dec 2026) with its own recorded voices (Morgan Hale, Jordan Ellis, the CraftArc Agent), its people (Priya Nair, Helen Park) and figures (36 of 45, 80%, 5 of 9, 4 of 22, 11, 2 of 7, the dates), and cuts from the How it works films (S26). | Hero film | Made-up sample data | OK as sample data, under "Illustrative Sample Data" for the whole film |
