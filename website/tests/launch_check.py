"""Go or no-go for publishing the website. Run: python3 website/tests/launch_check.py (after `npm run build`).

Fails while anything that must not go live is still in place: placeholders (the 22 empty image slots, the 60s film,
the ON Partners figure until verified at source, the Fast Growth tab until Dash decides, the three Trust answers of
10 Dec 2026 until their facts are confirmed),
the noindex tag, an unconnected lead form, a missing calendar link for discovery calls, or a named client without
written permission. It is meant to fail until those are done. A lead form that only has the email fallback is a
warning: it works, but each request depends on the visitor pressing send in their email app.
"""
import re
import sys
from collections import Counter
from pathlib import Path

SITE = Path(__file__).resolve().parents[1]
OUT = SITE / "out"
if not (OUT / "index.html").exists():
    print("FAIL  Site is built  ->  run `npm run build` in website/")
    sys.exit(1)
PAGES = [p for p in sorted(OUT.glob("*.html")) if p.name != "404.html"]
# The visible markup only: Next.js repeats the page in an inline script payload, which would count everything twice.
html = re.sub(r"<script[\s\S]*?</script>", "", "\n".join(p.read_text() for p in PAGES))
config = (SITE / "public" / "config.js").read_text()
registry = (SITE / "src" / "content" / "imageSlots.ts").read_text()

# Image slots: count ids, so a slot that ever renders twice still counts once.
slot_sections = dict(re.findall(r'\{ id: "([a-z0-9-]+)", section: "([^"]+)"', registry))
empty_slots = sorted(set(re.findall(r'<div data-slot="([a-z0-9-]+)" data-placeholder=""', html)))
filled_slots = sorted(set(re.findall(r'<figure data-slot="([a-z0-9-]+)"', html)))
by_section = Counter(slot_sections.get(s, "unknown") for s in empty_slots)

# Other placeholders: every data-placeholder that is not an empty image slot.
other = len(re.findall(r"data-placeholder", html)) - len(re.findall(r'data-slot="[a-z0-9-]+" data-placeholder', html))

checks = []
checks.append(("Every image slot filled", not empty_slots,
               f"{len(empty_slots)} of {len(slot_sections)} empty (" + ", ".join(f"{k} {v}" for k, v in by_section.items())
               + "): add src and alt in src/content/imageSlots.ts"))
checks.append(("No other placeholders left (60s film, figures and answers to confirm, draft decisions)", other == 0,
               f"{other} still marked data-placeholder (see the open items below)"))
endpoint = re.search(r'leadEndpoint:\s*"([^"]*)"', config).group(1)
email = re.search(r'leadEmail:\s*"([^"]*)"', config).group(1)
checks.append(("Lead form is connected", bool(endpoint or email), "set leadEndpoint or leadEmail in public/config.js"))
checks.append(("Leads arrive without the visitor's email app", bool(endpoint),
               "only leadEmail is set, so the form opens the visitor's email app; set leadEndpoint (for example Formspree)"))
calendar = (re.search(r'calendarUrl:\s*"([^"]*)"', config) or [None, ""])[1]
checks.append(("Calendar link set for discovery calls (1–3 months or Decide)", calendar.startswith("https://"),
               "set calendarUrl in public/config.js to Dash's booking link; until then those leads get the 24-hour reply"))
for term in ("fixed for four years", "build-out", "three to four meetings", "$2,000", "35,000"):
    checks.append((f'Unapproved term absent: "{term}"', term not in html.lower(), "remove it from src/content/copy.ts"))
checks.append(("Search indexing allowed (noindex removed)", not re.search(r'name="robots" content="noindex', html),
               "remove robots from metadata in src/app/layout.tsx"))
if "data-sample" in html:
    checks.append(("Every chart labeled as sample data", "Illustrative Sample Data" in html, "add the sample-data badge"))
ledger = (SITE.parent / "docs" / "Claims_Ledger.md").read_text()
if "brightstar" in html.lower():
    granted = re.search(r"^PERMISSION RECORDED: Brightstar\b", ledger, flags=re.M) is not None
    checks.append(("Client named with written permission", granted,
                   "get written permission, then add 'PERMISSION RECORDED: Brightstar (date, who approved)' to docs/Claims_Ledger.md"))

# Open items, grouped by the badge each placeholder shows (visible with ?review). Image slots are one line.
badges = sorted({b for b in re.findall(r'<span class="ph-badge[^"]*">([^<]+)</span>', html)})

hard_fail = False
for name, ok, fix in checks:
    soft = name.startswith("Leads arrive without")
    status = "PASS" if ok else ("WARN" if soft else "FAIL")
    hard_fail |= (not ok and not soft)
    print(f"{status:5} {name}" + ("" if ok else f"  ->  {fix}"))
if badges or empty_slots:
    print("\nOpen items (add ?review to the address to see them on the page):")
    if empty_slots:
        print(f"  - Image slots: {len(empty_slots)} empty, {len(filled_slots)} filled ("
              + ", ".join(f"{k} {v}" for k, v in by_section.items()) + "). Briefs in src/content/imageSlots.ts")
    for b in badges:
        if b == "Draft":
            n = len(re.findall(r'<span class="ph-badge[^"]*">Draft</span>', html))
            b = f"Draft: {n} use-case tabs are drafts Dash chose not to review line by line"
        print(f"  - {b.replace('&#x27;', chr(39))}")
print("\nREADY TO LAUNCH" if not hard_fail else "\nNOT READY TO LAUNCH")
sys.exit(1 if hard_fail else 0)
