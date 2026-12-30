"""Build the CraftArc launch to-do list as HTML and PDF.

Edit TASKS below, then run:  python3 docs/todo/build_todo.py
Writes docs/CraftArc_Launch_ToDo.html and docs/CraftArc_Launch_ToDo.pdf (A4, via the
pre-installed Chromium). Sources point to docs/Claims_Ledger.md (flags), docs/Review_Report.md
and website/tests/launch_check.py.
"""
import html
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT_HTML = ROOT / "docs" / "CraftArc_Launch_ToDo.html"
OUT_PDF = ROOT / "docs" / "CraftArc_Launch_ToDo.pdf"
DATE = "30 December 2026"

B, P, A = "Launch blocker", "Before launch", "After launch"

GROUPS = [
    ("Dash, founder", "Decisions and approvals only you can give.", [
        ("Confirm the email and calendar answer in Trust", "Added on 10 Dec at your approval. Confirm that anyone can disconnect at any time and that the agent uses the review period only, and give the facts the answer still lacks: what is stored, for how long, and how privileged or client-confidential threads stay out (ledger flag 28). Marked for the launch check.", B),
        ("Confirm which HR systems connect today", "The new Trust answer says CraftArc works beside the HR system you already run, \"such as Workday\", and feeds it (ledger flag 30). Marked for the launch check.", B),
        ("Approve the shorter Proof text", "Context and What they tried were shortened on 1 Dec at your request, when Proof had to fit one screen (since 5 Dec it no longer has to). The final copy's versions are kept in website/tests/approved_copy.txt as comments.", P),
        ("Keep or drop the Fast Growth tab", "The final copy's open item. The tab is on the site, marked for the launch check (ledger flag 21).", B),
        ("Clear the product film's claims and its label", "Since 30 Dec (issue 040) the hero plays the product film, 2:32, your script in a stock narrator's voice. Confirm four lines from the script (ledger flags 32 to 35: \"investment firms\" plural, \"dramatically cut the time\" with no number, \"the executive committee's standards\", \"hundreds of conversations\"), and change the label Watch the 90s Story or cut the film to 90 seconds (flag 36).", P),
        ("Decide how to read the headline test", "Since 10 Dec the hero tests your \"Bridge your leadership gap\" against the final copy's question, half of new visitors each. Every request records the version seen. A conversion rate per version also needs page views per version, from an analytics tool, and adding one sends visitor data to a new service, so it is your call. Also decide when to end the test and which version stays.", P),
        ("Choose the slide speed in What makes us distinctive", "The redesigns of 2 and 5 Dec asked for a slide every 3 seconds. The site uses 6, because the longer pain and solution pairs take more than 3 seconds to read. Pause, hover and reduced motion stop it. Say if you want another speed, or no autoplay.", P),
        ("Confirm the redesigns' declined items", "Not applied, because they conflict with earlier decisions: the 2 Dec redesign's footer content, the inline contact section (no call-to-action band, the form opens in its dialog, your answer of 5 Dec), the two-column hero and the two-line headline (video under the bridge line, headline on one line), and blue pill part tags (parts told apart by name and icon). The navy footer look is applied, as you chose on 5 Dec. Say if any should change.", P),
        ("Send the calendar link for discovery calls", "Requests with a timeline of 1–3 months, or the role Decide, should get a button to your booking page. Until the link arrives they get the 24-hour reply, and the launch check fails (ledger flag 25).", B),
        ("Choose how requests reach dash@craftarc.ai", "Pick Formspree, Web3Forms, FormSubmit, a Zapier or Make webhook, or a CRM (options in website/README.md). Today the form opens the visitor's email app, so a request is lost if they do not press send (ledger flag 26).", B),
        ("Approve the seven Proof box headers", "Written by us from each box's content, for example \"Less evaluator time\" and \"First cycle under way\" (ledger flag 27). Since 5 Dec the first six name the results on the Proof cycle, and the seventh heads its status note.", P),
        ("Review the 21 How it works films", "Since issue 029 every step is a film of 40 to 60 seconds, made the same way as the Assess step 1 pilot you approved: the whole app while the CraftArc Agent and the person talk, a zoom on each feature or action, and their own voices. Since issue 030 the three that explain an idea (Define steps 1, 2 and 4) open on a concept frame instead of the app. Check each film's story and wording, and which films should use the concept frame. The check of 11 Dec found six points where a film does not match its step's text: Define 1 (says CraftArc's experts built the framework), Define 2, Define 3, Define 5, Assess 3, and Assess 4 and 5 (\"Executive Committee\" in capitals).", P),
        ("Settle the films' open points", "The voices (made offline with Kokoro: the agent, Jordan Ellis, Morgan Hale, Lena Ortiz and Alex Kim each keep one voice). Define step 4 uses English, French and Spanish, not Japanese and German, and its French speaker borrows an Italian voice. Lena Ortiz's title (Principal or Vice President), Assess step 3's two screens, \"Talk to Owen first\" in Grow step 3, and \"Approved · released\" in Assess step 5.", P),
        ("Confirm the 24-hour reply", "The form promises \"Our team will get back to you within 24 hours.\" Someone has to answer every request within a day (ledger flag 24).", P),
        ("Align the feedback wording", "Professional Services Box 2 and the draft tabs say \"ask for feedback at any time\", How it works says \"request a checkpoint\". The site keeps both as written (ledger flag 22).", P),
        ("Write tab header lines, if wanted", "The final copy has none for the four use-case tabs, so the tabs open straight into their boxes.", A),
        ("Decide Jason's open points from his review", "Jason's review of 8 Dec 2026: blue pill part tags in What makes us distinctive (you declined them on 5 Dec, so they are not applied), and five films he marked for you: Assess step 5 (two versions of the same assessment), Assess steps 6 and 7 (why the agent's chat sits on the My review page), and Grow steps 3 and 4.", P),
        ("Send the current social links, if they changed", "Jason called the footer's YouTube, LinkedIn and X links \"old Gen\". Since 10 Dec they are plain icons, but their addresses are unchanged (ledger flag 31).", A),
        ("Decide who builds CraftArc, on the page", "Reader review point 2, not yet approved: a short block in Proof, where the footer's About link lands, naming you and your background. It needs your surname, and a photo if you want one.", P),
    ]),
    ("Anchor client relationship", "The private equity firm that is the first paying client. The site never names it.", [
        ("Get their OK for the Proof story", "Proof tells their story without naming them (size, what they tried, the experience, the four-year commitment). They could still recognize it (ledger flag 2).", P),
        ("Ask whether they will take reference calls", "A yes or no, and a contact if yes.", A),
    ]),
    ("Engineering", "Website, deployment and lead handling.", [
        ("Confirm the Vercel deployment", "craftarc-website.vercel.app serves the prebuilt website/out from main (vercel.json builds nothing), and the craftarc.ai domain points to it.", B),
        ("Connect a lead endpoint", "The service Dash picks, forwarding to dash@craftarc.ai, set as leadEndpoint in website/public/config.js (then rebuild and commit website/out), so requests arrive without the visitor's email app.", B),
        ("Turn on the calendar step", "Put Dash's booking link in calendarUrl in website/public/config.js, rebuild and commit website/out. The form's calendar step then opens it in a new tab.", B),
        ("Remove noindex and run the launch check", "Delete robots from src/app/layout.tsx and run website/tests/launch_check.py until it prints READY TO LAUNCH.", B),
        ("Add analytics", "Google Tag Manager or the LinkedIn Insight Tag reads the cta_click, lead_submitted, calendar_click and hero_view events the site already sends. hero_view carries the headline version, so the tool gives a conversion rate per version. Dash decides first.", A),
    ]),
    ("Design", "The images and films for the page, on the ARC Visual System, Draft 6 (docs/visual_blend/ARC_Visual_System.html).", [
        ("Confirm the step-image frame from Draft 4", "Draft 4's section 9 drops the app's top bar, doc tabs and header status tag from the website images (issue 024). Keep it, or bring back the full app frame with one setting (SITE_FRAME in AppShell.tsx).", P),
        ("Decide two additions to the Define films", "Should Define step 2 show one real consistency fix, and should Define step 3 show the agent taking notes in a leadership discussion (the copy's first sentence)? Today Define step 2 shows the checks, and Define step 3 shows a self-assessment by voice.", P),
        ("Decide Mute or Dictate while voice is live", "Draft 4's open point 6, for Jason. The website card shows Mute and End voice, the app shows Dictate and End voice. The site keeps Mute for now.", P),
        ("Settle Draft 4's other open points", "Status casing, \"Lines of enquiry\", \"Due in 7 days\", old header labels and two composer heights in the Figma screens (open points 1 to 5, for Dash and Parth). None changes the website today.", A),
        ("Check the Japanese and German text in Define 4", "The two self-assessment turns in the step image, with native speakers.", P),
    ]),
    ("Marketing and content", "Film, figures and reviews.", [
        ("Verify the ON Partners figure at source", "\"94% of leaders say it's already changing the job\". Search results support it (\"The Widening Gap\", May 2026), but the report could not be opened. Record the check in the claims ledger and remove the mark (ledger flag 19).", B),
        ("Source the two general M&A statements, if wanted", "Cultural misalignment as the most cited integration obstacle, and acquired employees leaving at higher rates (ledger flag 23).", A),
        ("Test the new page with CEO readers", "Real CEOs across industries, on the hero, the use-case tabs, Proof and How it works.", P),
    ]),
    ("Legal and compliance", "Policies and the claims the site makes.", [
        ("Confirm the footer legal links cover CraftArc", "Since 10 Dec the footer says its legal links open AgenticPM's Terms of Service, Privacy Policy and Trust Center. Confirm they apply to CraftArc, or publish CraftArc versions.", B),
        ("Publish a full privacy notice", "Replaces the short statement in the footer, and covers the discovery call form and the service that delivers its requests.", B),
        ("Check the trust answers with counsel", "Data isolation, no training on client data (\"written into our contract\"), hosting choice and the fairness tests are public promises now.", P),
        ("Check the EU AI Act answer and AI rules on promotion decisions", "Since 10 Dec a Trust answer says how CraftArc handles the EU AI Act, which treats AI in reviews, promotions and terminations as high-risk from December 2027 (memo). A lawyer reads it before launch (ledger flag 29), and confirms the rules for EU or New York City clients.", B),
        ("Add cookie consent if analytics go live", "Consent banner and settings in line with the analytics Engineering adds.", A),
    ]),
]

LIVE = [
    "Website: rebuilt on 29 Nov from Dash's final copy, verbatim, in its six sections (Hero, Why now, What makes us distinctive, Proof, How it works, Trust).",
    "Layout from Dash's feedback of 29 Nov (issue 018): the video under the hero's bridge line, Why now in three columns, a slider of numbered outcomes in each use-case tab, and Trust as an accordion.",
    "Dash's third round of 29 Nov (issue 019): Request Discovery Call, one pain and solution per slide under a fixed outcome, a header on each Proof box, How it works as step titles beside the active step's image, and Trust without an image.",
    "How it works (issue 021): the 21 step images, animated screens of the tool with sample data, each under an Illustrative Sample Data badge.",
    "Dynamic hero (issue 038, 11 Dec): a returning visitor sees the next headline on each visit, and every request records the headline at the click, the visit number and the earlier visits' headlines.",
    "Hero product film (issue 040, 30 Dec): the hero plays the product film (2:32), Dash's script read by a stock ElevenLabs narrator, with his prototype's own voice conversations, in place of the Assess step 1 film.",
    "Hero film label (issue 039, 29 Dec): the play button says Watch the 90s Story, for the 90-second product film. The Assess step 1 film played in the slot until the product film arrived (issue 040).",
    "How it works, Option C (issue 037, 11 Dec): the active step's title and text in a navy band joined to the top of its film, and captions off while a film plays with sound, with a CC button to turn them on.",
    "Product films (issues 026 to 030, 6 and 7 Dec): all 21 How it works steps as 16:9 films with the CraftArc logo, in the app's standard frame or, for the three that explain an idea, a concept frame, with zoom only on features and actions, and the voices of the CraftArc Agent and the people, each a silent loop with a sound button.",
    "Light agentic theme (issue 025, 5 Dec): the homepage restyled to the new desktop design, the CraftArc experience as a cycle of six results, and the footer in navy.",
    "Hero headline test (issue 031, 10 Dec, a third version on 11 Dec in issue 036): Dash's \"Bridge your leadership gap\" and \"Develop the leaders you have into the leaders you want\" against the final copy's question, a third each, with the version recorded on every request. The 60s Story button plays the Assess step 1 film, the step films show captions, and films fit phone screens.",
    "Reader review changes (issue 032, 10 Dec): the hero label reads SOC 2 Type 2, Proof shows three figures with Leaders first, Trust has three new answers (email and calendar, the EU AI Act, HR systems) marked to confirm, the form asks for the firm and what the call must cover, and the footer names the four parts.",
    "Hero (issues 034 and 035, 10 Dec): a more prominent line under the headline with \"leaders you have\" and \"leaders you want\" in bold, no buttons in the hero, and the four parts as larger cards.",
    "Jason's review (issue 033, 10 Dec): the CraftArc logo in the header and footer, blue buttons, a highlighted SOC 2 label, a larger headline, the hero film playing by itself, aligned Why now cards, step films without a title bar, the AgenticPM mark and icon links in the footer, and eight films fixed.",
    "Discovery call form: a welcome, Dash's two questions, routing (1–3 months or Decide to the calendar, otherwise a reply within 24 hours), lead scoring and email fallback to dash@craftarc.ai. 58 browser tests pass.",
    "Copy lint: the page is checked against the final copy, line by line, in both directions.",
]

PILL = {B: "blocker", P: "before", A: "after"}


def esc(s):
    return html.escape(s, quote=False)


def build_html():
    counts = {k: sum(1 for _, _, ts in GROUPS for t in ts if t[2] == k) for k in (B, P, A)}
    total = sum(counts.values())
    logo = (ROOT / "website" / "public" / "assets" / "img" / "logo-mark.svg").read_text()
    summary_rows = "".join(
        f"<tr><td>{esc(g)}</td><td>{sum(1 for t in ts if t[2] == B)}</td><td>{sum(1 for t in ts if t[2] == P)}</td>"
        f"<td>{sum(1 for t in ts if t[2] == A)}</td><td class='blank'></td></tr>" for g, _, ts in GROUPS)
    sections, n = [], 0
    for g, desc, ts in GROUPS:
        rows = ""
        for title, done, pri in ts:
            n += 1
            rows += (f"<tr><td class='box'><span></span></td><td class='num'>{n}</td>"
                     f"<td><strong>{esc(title)}</strong><div class='done'>Done when: {esc(done)}</div></td>"
                     f"<td><span class='pill {PILL[pri]}'>{esc(pri)}</span></td><td class='blank'></td></tr>")
        sections.append(f"""
      <section class="group">
        <div class="ghead"><h2>{esc(g)}</h2><p>{esc(desc)}</p></div>
        <table class="tasks">
          <thead><tr><th></th><th>#</th><th>Task</th><th>Priority</th><th>Assigned to</th></tr></thead>
          <tbody>{rows}</tbody>
        </table>
      </section>""")
    live = "".join(f"<li>{esc(x)}</li>" for x in LIVE)
    return f"""<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><title>CraftArc launch to-do list</title>
<style>
  @page {{ size: A4; margin: 16mm 14mm 16mm 14mm; }}
  * {{ box-sizing: border-box; }}
  body {{ font-family: Inter, Arial, sans-serif; color: #0f172a; font-size: 9.6pt; line-height: 1.4; margin: 0; }}
  .top {{ display: flex; align-items: center; justify-content: space-between; border-bottom: 3px solid; border-image: linear-gradient(90deg, #245de5, #7c5cff, #f58220) 1; padding-bottom: 10px; margin-bottom: 14px; }}
  .brand {{ display: flex; align-items: center; gap: 10px; }}
  .brand svg {{ width: 34px; height: 34px; }}
  .wordmark {{ font-weight: 800; letter-spacing: 0.18em; font-size: 12pt; }}
  .wordmark b {{ color: #f58220; }}
  .meta {{ text-align: right; color: #64748b; font-size: 8.5pt; }}
  h1 {{ font-size: 20pt; margin: 0 0 4px; letter-spacing: -0.02em; }}
  .lede {{ color: #3b4a61; margin: 0 0 12px; max-width: 160mm; }}
  .cols {{ display: grid; grid-template-columns: 1.1fr 1fr; gap: 12px; margin-bottom: 14px; }}
  .card {{ border: 1px solid #e3e8f2; border-radius: 8px; padding: 10px 12px; background: #f6f8fc; }}
  .card h3 {{ margin: 0 0 6px; font-size: 9.5pt; text-transform: uppercase; letter-spacing: 0.08em; color: #f58220; }}
  .card ul {{ margin: 0; padding-left: 14px; }}
  .card li {{ margin: 2px 0; }}
  table {{ width: 100%; border-collapse: collapse; }}
  .summary th, .summary td {{ text-align: left; padding: 3px 4px; border-bottom: 1px solid #e3e8f2; font-size: 8.8pt; }}
  .summary th {{ color: #64748b; font-weight: 600; }}
  .legend {{ display: flex; gap: 14px; margin: 0 0 10px; font-size: 8.5pt; color: #3b4a61; align-items: center; }}
  .group {{ margin: 0 0 11px; break-inside: auto; }}
  .ghead {{ display: flex; align-items: baseline; gap: 10px; border-left: 4px solid #245de5; padding-left: 8px; margin-bottom: 6px; break-after: avoid; }}
  .ghead h2 {{ font-size: 12.5pt; margin: 0; }}
  .ghead p {{ margin: 0; color: #64748b; font-size: 8.8pt; }}
  .tasks th {{ text-align: left; font-size: 8pt; color: #64748b; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; padding: 4px; border-bottom: 1.5px solid #cbd5e1; }}
  .tasks td {{ padding: 4.5px 4px; border-bottom: 1px solid #e3e8f2; vertical-align: top; }}
  .tasks tr {{ break-inside: avoid; }}
  .tasks td.box {{ width: 18px; }}
  .tasks td.box span {{ display: inline-block; width: 11px; height: 11px; border: 1.3px solid #94a3b8; border-radius: 2px; margin-top: 2px; }}
  .tasks td.num {{ width: 20px; color: #64748b; }}
  .tasks td:nth-child(4) {{ width: 92px; }}
  td.blank {{ width: 34mm; border-bottom: 1px solid #94a3b8 !important; }}
  .done {{ color: #3b4a61; font-size: 8.4pt; margin-top: 2px; }}
  .pill {{ display: inline-block; border-radius: 999px; padding: 2px 8px; font-size: 7.6pt; font-weight: 700; white-space: nowrap; }}
  .pill.blocker {{ background: #fee2e2; color: #991b1b; }}
  .pill.before {{ background: #e3ecff; color: #1a47b8; }}
  .pill.after {{ background: #f1f5f9; color: #475569; }}
  .foot {{ margin-top: 10px; color: #64748b; font-size: 8pt; border-top: 1px solid #e3e8f2; padding-top: 6px; }}
</style></head>
<body>
  <div class="top">
    <div class="brand">{logo}<span class="wordmark">CRAFT <b>ARC</b></span></div>
    <div class="meta">Launch to-do list<br>{DATE}</div>
  </div>
  <h1>CraftArc website and video: launch to-do list</h1>
  <p class="lede">{total} tasks, grouped by who owns them. Write a name in "Assigned to" and share this page with each owner. Launch blockers must be done before the site is made public, and the launch check in website/tests/launch_check.py enforces the ones that live on the site.</p>
  <div class="cols">
    <div class="card"><h3>Live now</h3><ul>{live}</ul></div>
    <div class="card"><h3>By owner</h3>
      <table class="summary"><thead><tr><th>Owner</th><th>Blockers</th><th>Before</th><th>After</th><th>Assigned to</th></tr></thead><tbody>{summary_rows}
      <tr><td><strong>Total</strong></td><td><strong>{counts[B]}</strong></td><td><strong>{counts[P]}</strong></td><td><strong>{counts[A]}</strong></td><td></td></tr></tbody></table>
    </div>
  </div>
  <div class="legend"><span class="pill blocker">{B}</span> must be done before going public <span class="pill before">{P}</span> should be done before going public <span class="pill after">{A}</span> can follow the launch</div>
  {''.join(sections)}
  <p class="foot">Sources: docs/Claims_Ledger.md (flags), docs/Review_Report.md (Needs Dash) and website/tests/launch_check.py. Generated from docs/todo/build_todo.py.</p>
</body></html>"""


def main():
    OUT_HTML.write_text(build_html())
    js = f"""
const {{ chromium }} = require('playwright');
(async () => {{
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://{OUT_HTML}', {{ waitUntil: 'load' }});
  await p.pdf({{ path: '{OUT_PDF}', format: 'A4', printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:7pt;color:#94a3b8;width:100%;text-align:center;font-family:Arial">CraftArc launch to-do list, {DATE}. Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>' }});
  await b.close();
}})();"""
    subprocess.run(["node", "-e", js], check=True)
    print("wrote", OUT_HTML, "and", OUT_PDF)


if __name__ == "__main__":
    main()
