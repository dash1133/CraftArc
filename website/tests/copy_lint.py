"""Copy checks for the CraftArc website. Reads the built pages (website/out/*.html), so run `npm run build` in
website/ first.

Run:  python3 website/tests/copy_lint.py            (errors fail the run, warnings are for a human)
      python3 website/tests/copy_lint.py --self-test (proves every check still fires)

Since issue 017 the page copy is Dash's final website copy (docs/source/CraftArc_Website_Copy_Final.pdf, 28 Nov 2026),
verbatim: "final wording. do not change." So the lint checks the page against that copy, kept as plain text in
tests/approved_copy.txt:

  1. Every line of approved_copy.txt that comes from the final copy is in the PDF's text
     (docs/source/CraftArc_Website_Copy_Final.txt).
  2. Every copy line of approved_copy.txt appears on the built page, word for word (nothing dropped or changed).
     Outcome lines ("outcome: ") may appear without their final period (Dash, 29 Nov 2026).
  3. Every visible text block in the page body (<main>) comes from approved_copy.txt (nothing invented).
  4. Never on any page, approved or not: the client's name, internal details, or a price (FORBIDDEN).
  5. Dash's writing rules (fingerprints, banned words, word rules, American spelling, ASD-STE100, the number
     allowlist) are errors for text that is not in the approved copy: the navbar, the discovery call form, alt text,
     aria labels, review badges and the footer. For approved copy they are warnings only, because the final
     copy wins (it has semicolons, "centre", long sentences and the client's own attempt).

Since issue 019, approved_copy.txt also holds two kinds of line that are not in the PDF (Dash, 29 Nov 2026):
  - "dash: " lines, Dash's own wording from his later instructions (the call to action "Request Discovery Call" and
    the discovery call form's questions and options). Like the final copy, they may break the writing rules (the
    ranges keep his en dash), so findings are warnings.
  - "added: " lines, text we wrote at Dash's request (the Proof box headers). They count as approved for check 3 and
    must be on the page (check 2), but they are our text, so the writing rules are errors.
The discovery call form's result screens only appear after a request is sent, so they are not in the built page.
The lint also reads the form's text from src/content/copy.ts (MODAL) and applies check 4 and the writing rules to it.

Text inside data-sample is illustrative sample data (exempt from the number allowlist). Since issue 021 the How it
works step images are live product views in the page, each inside data-sample under the "Illustrative Sample Data"
badge: their text is part of a picture, not copy, so it is exempt from check 3 (nothing invented in the page body),
but it is our text, so the writing rules are errors for it. Text inside
data-placeholder is listed as a warning, because launch_check.py blocks it. Text inside data-picture (the small
pictures in Why now, redesign of 2 Dec 2026) must come from the approved copy (check 3), but it is left out of check 2,
so a picture between a lead-in and its paragraph does not break that copy line. Text inside .ph-badge is a review-mode
badge: visitors never see it, so it is exempt from checks 2 and 3, but the writing rules apply.
The product films (How it works, since issue 026) are pictures too, so their words never reach the page's text. The
lint reads every line the CraftArc Agent and the person speak from the film scripts
(src/components/kit/film/scripts/<id>.json) and holds the English ones to the writing rules and the forbidden words, as
errors (product wording, such as "Self-review", is allowed as in the step images).
"""
import html
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

SITE = Path(__file__).resolve().parents[1]
REPO = SITE.parent
OUT = SITE / "out"
APPROVED = SITE / "tests" / "approved_copy.txt"
SOURCE_TXT = REPO / "docs" / "source" / "CraftArc_Website_Copy_Final.txt"
COPY_TS = SITE / "src" / "content" / "copy.ts"
LEAD_EMAIL = "dash@craftarc.ai"  # stands in for {email} in the form's text (public/config.js leadEmail)

BANNED_WORDS = [
    "delve", "leverage", "unlock", "seamless", "robust", "game-changer", "game changer", "landscape", "navigate",
    "tapestry", "elevate", "empower", "harness", "cutting-edge", "transformative", "synergy", "paradigm", "journey",
    "realm", "supercharge", "turbo-charge", "in today's fast-paced world", "it's worth noting", "let's dive in",
    "in conclusion", "at the end of the day", "thrilled", "humbled", "guaranteed", "100%", "revolutionary",
    "best-in-class", "world-class", "ai decides", "replace your",
]
# AI-writing fingerprints from Dash's edit-pass checklist (dash-writing, part A).
FINGERPRINTS = [
    (r"[—–‒―]", "A1 em or en dash"),
    (r"\s--\s", "A1 double hyphen used as a dash"),
    (r"\bit'?s not (just )?[^.,]{1,40}, it'?s\b", "A2 'it's not X, it's Y' framing"),
    (r"\bnot just\b", "A2 'not just' framing"),
    (r"\b(the result|the kicker|the catch|the twist|the answer|why does this matter|what does this mean)\?", "A5 set-up question answered straight away"),
    (r"\bhere'?s (the thing|the kicker|the catch|why)\b", "A6 colon teaser"),
    (r"[→←⇒⟶➜➔]|->", "A7 arrow in prose"),
    (r"\b(could|might|may) potentially\b|\bmay help to\b|\bcan help to\b", "A9 stacked hedge"),
    (r"\bin (today's|this) (fast-paced|ever-changing|rapidly evolving)\b", "A4 stock phrase"),
    (r"!", "exclamation mark (not in Dash's voice)"),
]
# Never on any page, even inside approved copy: the client's name, confidential or internal detail, prices.
FORBIDDEN = [
    "bcp", "brightstar", "candida", "$35", "$50", "35,000", "50,000", "$2,000", "$2k", "chatgpt", "stage 2",
    "succession economy", "seven domains", "32 skills", "sandbox",
    # the client's competency framework gives the client away (Dash, 29 Nov 2026): use the masked sample set only
    "lp-capital test", "lp capital test", "culture test", "culture carrier", "driving ai", "sourcing-focused",
]
# A money figure outside the approved copy is treated as a price (the approved copy's "$5 billion in assets under
# management" is the client's size, not a price).
PRICE = re.compile(r"[$€£]\s?\d|\b\d[\d,.]*\s?(usd|dollars|per (seat|user|head|leader|year|month))\b", re.I)
# Rules for the words (the build instructions and the memo). (pattern, message, case_sensitive)
RULES = [
    (r"\b(the agent|ai|craftarc|the platform)\s+(decides|makes (the|every) (call|decision)|promotes|fires)\b",
     "never imply the AI makes employment decisions: people make every call", False),
    (r"\bmove up\b(?! or move out)", "always the pair 'move up or move out'", False),
    (r"\bbased on evidence\b(?!, not opinion)", "always in full: 'based on evidence, not opinion'", False),
    (r"\bsenior time\b", "say 'leadership time' (one term per concept)", False),
    (r"\bself-reviews?\b", "say 'self-assessment'", False),
    (r"\b360[- ]?(reviews?|surveys?)\b", "say '360-degree dialogues'", False),
    (r"\bpredict", "never write that CraftArc predicts when a leader will be ready", False),
    (r"\bappraisal\b|\bratings? tools?\b", "never position CraftArc as (or against) an appraisal or ratings tool", False),
    (r"\bsome (companies|organizations|firms)\b|\bmany (companies |organizations |firms )?struggle", "no hedges ('some companies', 'many struggle')", False),
    (r"\b60 to 100\b|\b350 lines\b|\b24-month\b|\b(eight|8) to (ten|10) (client )?interviews\b", "no result or figure from the first client beyond the final copy", False),
    (r"\bdo-it-yourself\b|\bDIY\b", "the client's own attempt appears only in the final copy's words ('What they tried')", False),
    # Dash, 29 Nov 2026: one name for the agent, and one three-level rating scale
    (r"\bAI (executive )?coach\b|\bask arc\b|\bdeal advisor\b", "the AI agent is always called 'CraftArc Agent'", False),
    (r"\b(1|one) ?(to|-) ?(4|5|four|five)(-point| point)? (rating )?scale\b|\b(4|5|four|five)-point (rating )?scale\b",
     "ratings have three levels (Developing, Proficient, Distinctive), never a 1 to 4 or 1 to 5 scale", False),
]
BRITISH_SPELLINGS = {
    "organisation": "organization", "organise": "organize", "judgement": "judgment", "licence": "license",
    "colour": "color", "behaviour": "behavior", "centre": "center", "programme": "program", "favourite": "favorite",
    "labour": "labor", "modelled": "modeled", "modelling": "modeling", "analyse": "analyze", "optimise": "optimize",
    "prioritise": "prioritize", "recognise": "recognize", "realise": "realize", "summarise": "summarize",
    "anonymise": "anonymize", "anonymised": "anonymized", "standardise": "standardize", "customise": "customize",
    "minimise": "minimize", "maximise": "maximize", "emphasise": "emphasize", "specialise": "specialize",
    "honour": "honor", "favour": "favor", "neighbour": "neighbor", "endeavour": "endeavor", "catalogue": "catalog",
    "travelling": "traveling", "cancelled": "canceled", "defence": "defense", "offence": "offense", "ageing": "aging",
    "whilst": "while", "amongst": "among", "learnt": "learned", "spelt": "spelled", "grey": "gray", "cheque": "check",
    "enrol": "enroll", "fulfil": "fulfill", "practise": "practice", "candour": "candor",
}
STE_MAX_DESCRIPTIVE = 25   # ASD-STE100: descriptive sentences, 25 words at most
STE_MAX_PROCEDURAL = 20    # instructions, 20 words at most
STE_MAX_PARAGRAPH = 6      # paragraphs, 6 sentences at most
IMPERATIVE_STARTS = ("book", "bring", "write", "see", "read", "watch", "choose", "enter", "please", "tell", "ask",
                     "start", "set", "add", "remove", "run", "check", "confirm", "send", "call", "email", "request", "schedule")
PASSIVE = re.compile(r"\b(is|are|was|were|be|been|being)\s+(\w+ed|\w+en)\s+by\b", re.I)
# Numbers allowed in text that is NOT approved copy (numbers inside the approved copy come from Dash's final copy).
# Each traces to docs/Claims_Ledger.md.
ALLOWED_NUMBERS = {
    "2026": "copyright year in the footer",
    "24": "the discovery call form's reply within 24 hours, Dash 29 Nov 2026 (docs/Claims_Ledger.md, D02)",
    "4": "the 4-year Proof figure, the final copy's four-year commitment (docs/Claims_Ledger.md, F04)",
    "5": "more than $5 billion in assets under management, the final copy's Proof figure, kept word for word in the shortened Context (docs/Claims_Ledger.md, F04)",
}


VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}
BLOCK = {"p", "li", "h1", "h2", "h3", "h4", "summary", "figcaption", "label", "option", "button", "a", "title", "dt", "dd",
         "th", "td", "div", "span", "section", "article", "header", "footer", "main", "nav", "ol", "ul", "table", "tr", "dialog", "form", "aside"}


class TextGrab(HTMLParser):
    """Collects text blocks with flags (sample data, placeholder, review badge, inside <main>), tracking nesting."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []  # (tag, skip, sample, placeholder, badge, main, picture)
        self.items = []  # dicts: kind, text, badge, main
        self.cur = []

    def state(self):
        return self.stack[-1][1:] if self.stack else (False, False, False, False, False, False)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        skip, sample, ph, badge, main, picture = self.state()
        picture = picture or "data-picture" in a
        skip = skip or tag in ("script", "style", "svg", "noscript", "template")
        sample = sample or "data-sample" in a
        ph = ph or "data-placeholder" in a
        badge = badge or "ph-badge" in (a.get("class") or "").split()
        main = main or tag == "main"
        if tag in BLOCK:
            self.flush()
        for k in ("alt", "aria-label", "title"):
            if a.get(k) and not skip:
                self.items.append({"kind": "attr", "text": a[k], "badge": badge, "main": main})
        if tag == "meta" and (a.get("name") == "description" or (a.get("property") or "").startswith("og:d")):
            self.items.append({"kind": "attr", "text": a.get("content") or "", "badge": False, "main": False})
        if tag not in VOID:
            self.stack.append((tag, skip, sample, ph, badge, main, picture))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID and self.stack and self.stack[-1][0] == tag:
            self.stack.pop()

    def handle_endtag(self, tag):
        if tag in BLOCK:
            self.flush()
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break

    def handle_data(self, data):
        skip, sample, ph, badge, main, picture = self.state()
        if not skip:
            self.cur.append((data, sample, ph, badge, main, picture))

    def flush(self):
        if not self.cur:
            return
        text = re.sub(r"\s+", " ", "".join(c[0] for c in self.cur)).strip()
        if text:
            sample = any(c[1] for c in self.cur)
            ph = any(c[2] for c in self.cur)
            self.items.append({"kind": "placeholder" if ph else "sample" if sample else "site", "text": text,
                               "badge": any(c[3] for c in self.cur), "main": any(c[4] for c in self.cur),
                               "picture": any(c[5] for c in self.cur)})
        self.cur = []


def norm(s):
    return re.sub(r"\s+", " ", s.replace(" ", " ").replace("​", "")).strip()


class Approved:
    """approved_copy.txt, by kind of line (see the file's header): copy, labels and outcomes from the final copy PDF,
    Dash's later wording ("dash: ") and text we added at his request ("added: ")."""

    PREFIXES = {"label: ": "labels", "outcome: ": "outcomes", "dash: ": "dash", "added: ": "added"}

    def __init__(self, text=""):
        self.copy, self.labels, self.outcomes, self.dash, self.added = [], [], [], [], []
        for ln in text.split("\n"):
            s = ln.strip()
            if not s or s.startswith("#"):
                continue
            prefix = next((p for p in self.PREFIXES if s.startswith(p)), None)
            if prefix:
                getattr(self, self.PREFIXES[prefix]).append(norm(s[len(prefix):]))
            else:
                self.copy.append(norm(s))

    @property
    def final(self):
        """Lines from the final copy PDF (checked against its text)."""
        return self.copy + self.outcomes + self.labels

    @property
    def soft(self):
        """Approved text whose writing-rule findings are warnings: the final copy and Dash's own wording."""
        return self.final + self.dash

    @property
    def corpus(self):
        """Everything the page body may show."""
        return self.soft + self.added


def source_text(raw):
    """The PDF's text as one string: page headers and footers dropped, layout line breaks joined."""
    out = ""
    for ln in raw.replace("​", "").split("\n"):
        s = ln.strip()
        if not s or s == "CraftArc Website Copy — Final" or re.fullmatch(r"Page \d+ of \d+", s):
            continue
        out = out + s if re.search(r"[A-Za-z]-$", out) else (out + " " + s if out else s)
    return norm(out)


def has_words(line, t):
    return re.search(r"(?<!\w)" + re.escape(t) + r"(?!\w)", line) is not None


def sentences(text):
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+", text) if s.strip()]


def is_approved(text, corpus):
    """True if the text comes from the approved copy: inside one approved line, or sentence by sentence."""
    t = norm(text)
    if not re.search(r"[A-Za-z0-9]", t):
        return True
    if any(has_words(line, t) for line in corpus):
        return True
    parts = sentences(t)
    return len(parts) > 1 and all(any(has_words(line, s) for line in corpus) for s in parts)


def pages():
    return [p for p in sorted(OUT.glob("*.html")) if p.name != "404.html"]


def site_items():
    items = []
    for page in pages():
        g = TextGrab()
        g.feed(page.read_text())
        g.flush()
        for it in g.items:
            it["text"] = html.unescape(it["text"])
            it["page"] = page.name
            items.append(it)
    return items


def style_findings(t, kind, badge):
    """Dash's writing rules for one text block. Returns a list of messages."""
    found, low = [], t.lower()
    if ";" in t:
        found.append("semicolon")
    if re.search(r"\s-\s", t):
        found.append("spaced hyphen used as a dash")
    for pat, label in FINGERPRINTS:
        if re.search(pat, t, flags=re.I):
            found.append(label)
    for w in BANNED_WORDS:
        if re.search(r"(?<![a-z])" + re.escape(w) + r"(?![a-z])", low):
            found.append(f"banned word '{w}'")
    for pat, msg, case in RULES:
        # Labels inside sample product views use the product's own wording (CLAUDE.md): the tool says "Self-review".
        if kind == "sample" and msg == "say 'self-assessment'":
            continue
        if re.search(pat, t, flags=0 if case else re.I):
            found.append(msg)
    for gb, us in BRITISH_SPELLINGS.items():
        if re.search(r"\b" + gb + r"(s|d|ing)?\b", low):
            found.append(f"British spelling '{gb}', use '{us}'")
    sents = sentences(t)
    if kind != "attr" and len(sents) > STE_MAX_PARAGRAPH:
        found.append(f"STE: paragraph of {len(sents)} sentences, max {STE_MAX_PARAGRAPH}")
    if kind != "attr":
        for s in sents:
            n_words = len(s.split())
            procedural = s.lower().startswith(IMPERATIVE_STARTS)
            limit = STE_MAX_PROCEDURAL if procedural else STE_MAX_DESCRIPTIVE
            if n_words > limit:
                found.append(f"STE: {'procedural' if procedural else 'descriptive'} sentence of {n_words} words, max {limit}")
    return found


FILM_SCRIPTS = SITE / "src" / "components" / "kit" / "film" / "scripts"
HERO_FILM_VTT = SITE / "public" / "films" / "product-film.vtt"


def film_lines(scripts=None):
    """Every spoken line in the film scripts: (film id, beat id, text). Lines voiced in another language are left out,
    because the writing rules are for English."""
    out = []
    for f in sorted(FILM_SCRIPTS.glob("*.json")) if scripts is None else []:
        if f.name.endswith(".voice.json"):
            continue
        scripts_ = json.loads(f.read_text(encoding="utf-8"))
        out += film_lines([scripts_])
    # The hero's product film (issue 040) is edited offline (docs/video/product_film), so its spoken lines are read
    # from its captions: one cue per line, with the speaker's name before a colon when it is not the narrator.
    if scripts is None and HERO_FILM_VTT.exists():
        cues = HERO_FILM_VTT.read_text(encoding="utf-8").split("\n\n")[1:]
        for k, cue in enumerate(cues):
            text = " ".join(cue.strip().split("\n")[1:])
            out.append(("product-film", f"cue {k + 1}", re.sub(r"^(?:[A-Z][\w ]+): ", "", text)))
    for sc in scripts or []:
        voices = {"agent": sc.get("voice", {}), "you": sc.get("youVoice") or {}}
        for b in sc.get("beats", []):
            if b.get("kind") not in voices:
                continue
            lang = (b.get("voice") or voices[b["kind"]]).get("lang", "en-us")
            if lang.startswith("en"):
                out.append((sc.get("id", "?"), b.get("id", "?"), b.get("text", "")))
    return out


def forbidden_in(word, low):
    """True if a forbidden word stands on its own in the lowercased text ("candida" is not in "candidates")."""
    return re.search(r"(?<![a-z0-9])" + re.escape(word) + r"(?![a-z0-9])", low) is not None


def film_errors(lines):
    """The writing rules, forbidden words and prices for the films' spoken lines."""
    errs = []
    for fid, bid, t in lines:
        where = f"film {fid}, {bid}"
        for msg in style_findings(t.replace("\u2019", "'"), "sample", False):
            errs.append(f"[{msg}] {where}: {t[:90]}")
        for w in FORBIDDEN:
            if forbidden_in(w, t.lower()):
                errs.append(f"[forbidden '{w}'] {where}: {t[:90]}")
        if PRICE.search(t):
            errs.append(f"[a price or money figure] {where}: {t[:90]}")
    return errs


def form_items():
    """The discovery call form's text from copy.ts (MODAL). Its result screens only appear after a request is sent,
    so the built page does not hold them. "{email}" stands for the lead email."""
    src = COPY_TS.read_text(encoding="utf-8")
    m = re.search(r"export const MODAL = \{(.*?)\n\} as const;", src, flags=re.S)
    if not m:
        return []
    block = re.sub(r"/\*.*?\*/|//[^\n]*", "", m.group(1), flags=re.S)
    return [{"kind": "site", "text": s.replace("{email}", LEAD_EMAIL), "badge": False, "main": False, "page": "copy.ts MODAL"}
            for s in re.findall(r'"((?:[^"\\]|\\.)*)"', block)]


def on_page(line, body, outcome=False):
    """True if the line is in the page body, word for word. An outcome may leave off its final period."""
    if line in body:
        return True
    return outcome and line.endswith(".") and re.search(re.escape(line[:-1]) + r"(?!\w)", body) is not None


def check(items, ap, source=None):
    errors, warnings = [], []
    corpus, soft = ap.corpus, ap.soft
    # 1. approved_copy.txt against the PDF's text (Dash's later wording and our additions are not in the PDF)
    if source is not None:
        for line in ap.final:
            if line not in source:
                errors.append(f"[approved_copy.txt line not found in the final copy PDF text] {line[:90]}")
    for it in items:
        t, kind = it["text"], it["kind"]
        where = f"{it['page']} {'badge' if it['badge'] else kind}{' main' if it['main'] else ''}"
        low = t.lower()
        approved = not it["badge"] and is_approved(t, corpus)
        # Our additions ("added: ") are approved for the page body, but the writing rules still apply in full.
        approved_soft = approved and is_approved(t, soft)
        if kind == "placeholder" and not it["badge"]:
            warnings.append(f"[placeholder, blocked by launch_check.py] {t[:90]}")
        # 4. never on any page
        for w in FORBIDDEN:
            if forbidden_in(w, low):
                errors.append(f"[forbidden '{w}'] {where}: {t[:90]}")
        if not approved and PRICE.search(t):
            errors.append(f"[a price or money figure that is not in the approved copy] {where}: {t[:90]}")
        # 3. nothing invented in the page body
        # A sample product view (data-sample) is a picture of the product, not copy: exempt, but the writing rules apply.
        if it["main"] and not it["badge"] and kind not in ("attr", "sample") and not approved:
            errors.append(f"[not in the approved copy: the page body is Dash's final copy, verbatim] {where}: {t[:90]}")
        # 5. writing rules: errors for our own text, warnings for the approved copy
        found = style_findings(t, kind, it["badge"])
        if PASSIVE.search(t):
            warnings.append(f"[STE: passive voice, prefer active] {where}: {t[:90]}")
        if approved_soft:
            warnings += [f"[approved copy kept verbatim: {m}] {where}: {t[:90]}" for m in found]
            continue
        errors += [f"[{m}] {where}: {t[:90]}" for m in found]
        if kind not in ("sample", "placeholder") and not it["badge"]:
            for n in re.findall(r"(?<![\w.])\d+(?:,\d{3})*", t):
                if n not in ALLOWED_NUMBERS:
                    errors.append(f"[number '{n}' not in the approved copy or the claims ledger] {where}: {t[:90]}")
    # 2. every copy line (and every addition) on the homepage, word for word. Outcomes may leave off the final period.
    # A sample product view sits between a step's title and its caption, and is a picture, so it is left out here.
    # So is a data-picture (Why now's small pictures, which sit between a lead-in and its paragraph): check 3 still
    # holds every word of it to the approved copy, but it does not count as the copy being on the page.
    body = " ".join(norm(it["text"]) for it in items
                    if it.get("page") == "index.html" and it["main"] and not it["badge"] and not it.get("picture")
                    and it["kind"] not in ("attr", "sample"))
    for line in ap.copy + ap.added:
        if not on_page(line, body):
            errors.append(f"[approved copy missing or changed on the page] {line[:90]}")
    for line in ap.outcomes:
        if not on_page(line, body, outcome=True):
            errors.append(f"[approved copy missing or changed on the page] {line[:90]}")
    return errors, warnings


def main():
    if not (OUT / "index.html").exists():
        print("copy lint: no build found, run `npm run build` in website/ first")
        sys.exit(1)
    ap = Approved(APPROVED.read_text(encoding="utf-8"))
    source = source_text(SOURCE_TXT.read_text(encoding="utf-8"))
    items = site_items() + form_items()
    errors, warnings = check(items, ap, source)
    films = film_lines()
    errors += film_errors(films)
    approved_items = sum(1 for it in items if not it["badge"] and is_approved(it["text"], ap.corpus))
    n_copy = len(ap.copy) + len(ap.outcomes)
    report = {"errors": errors, "warnings": warnings, "checked_items": len(items), "approved_items": approved_items,
              "approved_copy_lines": n_copy, "dash_lines": len(ap.dash), "added_lines": len(ap.added),
              "sample_items": sum(1 for it in items if it["kind"] == "sample")}
    (SITE / "tests" / "copy-lint-results.json").write_text(json.dumps(report, indent=1))
    print(f"copy lint: {len(items)} text blocks checked ({approved_items} from the approved copy), "
          f"{n_copy} final copy lines all checked against the PDF text and the page, "
          f"{len(ap.added)} added lines on the page, {len(ap.dash)} lines of Dash's later wording, "
          f"{len(films)} spoken lines in {len({f for f, _, _ in films})} films, {len(errors)} errors, {len(warnings)} warnings")
    for e in errors:
        print("  ERROR", e)
    for w in warnings:
        print("  WARN ", w)
    sys.exit(1 if errors else 0)


FINGERPRINT_SAMPLES = {
    "A1 em or en dash": "Leaders grow — and so do firms.",
    "A1 double hyphen used as a dash": "Leaders grow -- and so do firms.",
    "A2 'it's not X, it's Y' framing": "It's not a tool, it's a partner.",
    "A2 'not just' framing": "This is not just software.",
    "A5 set-up question answered straight away": "The result? Faster reviews.",
    "A6 colon teaser": "Here's the thing: reviews are slow.",
    "A7 arrow in prose": "Define your standard -> run the cycle.",
    "A9 stacked hedge": "It could potentially help.",
    "A4 stock phrase": "In today's fast-paced world, leaders matter.",
    "exclamation mark (not in Dash's voice)": "Book now!",
}
RULE_SAMPLES = {
    "never imply the AI makes employment decisions: people make every call": "The agent decides who is promoted.",
    "always the pair 'move up or move out'": "Decide who should move up next year.",
    "always in full: 'based on evidence, not opinion'": "Every call is based on evidence.",
    "say 'leadership time' (one term per concept)": "Without blocking days of senior time.",
    "never write that CraftArc predicts when a leader will be ready": "CraftArc predicts when a leader is ready.",
    "no result or figure from the first client beyond the final copy": "They spent 60 to 100 hours on it.",
    "the AI agent is always called 'CraftArc Agent'": "Ask ARC drafts the review with your AI coach.",
    "ratings have three levels (Developing, Proficient, Distinctive), never a 1 to 4 or 1 to 5 scale": "Each competency is rated on a 1 to 5 scale.",
}


def self_test():
    """Prove every check still fires, that a clean sentence passes, and that the approved copy is told apart."""
    failed = [label for label, text in FINGERPRINT_SAMPLES.items()
              if label not in [l for p, l in FINGERPRINTS if re.search(p, text, flags=re.I)]]
    for msg, text in RULE_SAMPLES.items():
        if not any(m == msg and re.search(p, text, flags=0 if c else re.I) for p, m, c in RULES):
            failed.append(f"rule: {msg}")
    clean = "The agent gathers evidence and drafts. Evaluators and boards decide."
    if style_findings(clean, "site", False):
        failed.append("clean sentence was flagged")
    if [m for p, m, c in RULES if re.search(p, "The agent never makes the call. The evaluator does.", flags=re.I)]:
        failed.append("'never makes the call' was flagged")

    def grab(markup):
        g = TextGrab()
        g.feed(markup)
        g.flush()
        for it in g.items:
            it["page"] = "index.html"
        return g.items

    def run(markup, a):
        """Errors for one sample, leaving out the coverage check (it has its own case below)."""
        errs, warns = check(grab(markup), a)
        return [e for e in errs if "missing or changed on the page" not in e], warns

    # sample data is exempt from the number allowlist, our own text is not
    ap = Approved("label: Pain\nReviews used to be written ad hoc; a drafting agent now brings consistency.\n"
                  "A fast-growing US private equity firm with more than $5 billion in assets under management.\n"
                  "Brightstar runs on CraftArc.\nThe firm is in its first cycle of reviews.\n"
                  "outcome: One leadership culture, not two.\ndash: 1–3 months\nadded: Faster reviews; less time")
    errs, _ = check(grab('<p>We have 99 leaders.</p><div data-sample><p>56% below target.</p></div><p data-placeholder>[slot 42]</p>'), Approved())
    nums = [e for e in errs if "number" in e]
    if len(nums) != 1 or "99" not in nums[0]:
        failed.append(f"sample-data number exemption ({nums})")
    # approved copy keeps its semicolon (warning), our own text may not (error)
    errs, warns = run("<main><p>Reviews used to be written ad hoc; a drafting agent now brings consistency.</p></main>", ap)
    if errs or not any("semicolon" in w for w in warns):
        failed.append(f"approved copy with a semicolon should warn, not fail ({errs})")
    errs, _ = run("<nav><a>Call us; we reply.</a></nav>", ap)
    if not any("[semicolon]" in e for e in errs):
        failed.append("semicolon in our own text")
    # a sample product view in the page body is a picture, not copy, but its text still follows the writing rules
    errs, _ = run('<main><figure data-sample><p>Read 45 reviews across five cycles.</p><p>Read the memo; then decide.</p></figure></main>', ap)
    if any("not in the approved copy" in e for e in errs) or not any("[semicolon]" in e for e in errs):
        failed.append(f"sample product view: exempt from the copy check, not from the writing rules ({errs})")
    errs, _ = run('<main><figure data-sample><p>Self-review</p></figure></main><nav><a>Start your self-review.</a></nav>', ap)
    if len([e for e in errs if "self-assessment" in e]) != 1:
        failed.append(f"the product's own 'Self-review' label is fine in a sample view, not in our text ({errs})")
    # a data-picture reuses the copy's words: it does not break the copy line around it, but it may not invent text
    pic = Approved("Asked for it. They ask for more dialogue.")
    errs, _ = check(grab('<main><h3>Asked for it.</h3><div data-picture><span>more dialogue</span></div><p>They ask for more dialogue.</p></main>'), pic)
    if errs:
        failed.append(f"a picture between a lead-in and its paragraph ({errs})")
    errs, _ = check(grab('<main><h3>Asked for it.</h3><div data-picture><span>a brand new claim</span></div><p>They ask for more dialogue.</p></main>'), pic)
    if not any("not in the approved copy" in e and "brand new claim" in e for e in errs):
        failed.append(f"invented text in a picture ({errs})")
    # nothing invented in the page body, but labels and review badges are fine
    errs, _ = run('<main><h2>Four parts, one agent.</h2><p>Pain</p><span class="ph-badge">Draft</span></main>', ap)
    if len([e for e in errs if "not in the approved copy" in e]) != 1:
        failed.append(f"invented headline in the page body ({errs})")
    # the client's name fails even inside approved copy
    errs, _ = run("<main><p>Brightstar runs on CraftArc.</p></main>", ap)
    if not any("forbidden 'brightstar'" in e for e in errs):
        failed.append("client name inside approved copy")
    # a price fails, the approved copy's $5 billion does not
    errs, _ = run("<footer><p>From $35,000 a year.</p></footer>", ap)
    if not any("price" in e for e in errs):
        failed.append("price in our own text")
    errs, _ = run("<main><p>A fast-growing US private equity firm with more than $5 billion in assets under management.</p></main>", ap)
    if any("price" in e for e in errs):
        failed.append("the approved $5 billion was flagged as a price")
    # an approved line missing from the page is reported
    errs, _ = check(grab("<main><p>Pain</p></main>"), ap)
    if not any("missing or changed on the page" in e and "first cycle" in e for e in errs):
        failed.append("missing approved line")
    # an outcome may leave off its final period (Dash, 29 Nov 2026), but it may not be missing
    errs, _ = check(grab("<main><h3>One leadership culture, not two</h3></main>"), ap)
    if any("leadership culture" in e for e in errs):
        failed.append(f"outcome without its final period ({errs})")
    if not any("missing or changed" in e and "leadership culture" in e for e in check(grab("<main><p>Pain</p></main>"), ap)[0]):
        failed.append("missing outcome")
    # Dash's later wording keeps his en dash (warning), our additions follow the writing rules (error)
    errs, warns = run("<dialog><label><span>1–3 months</span></label></dialog>", ap)
    if errs or not any("en dash" in w for w in warns):
        failed.append(f"Dash's wording with an en dash should warn, not fail ({errs})")
    errs, _ = run("<main><h4>Faster reviews; less time</h4></main>", ap)
    if not any("[semicolon]" in e for e in errs) or any("not in the approved copy" in e for e in errs):
        failed.append(f"an added line is approved for the page but keeps the writing rules ({errs})")
    if not any("missing or changed" in e and "Faster reviews" in e for e in check(grab("<main><p>Pain</p></main>"), ap)[0]):
        failed.append("missing added line")
    # approved_copy.txt is checked against the PDF text, with layout hyphen breaks joined
    src = source_text("CraftArc Website Copy — Final\n  with single sign-\n  on and login.\n Page 3 of 14\n")
    if src != "with single sign-on and login.":
        failed.append(f"PDF text join ({src})")
    errs, _ = check([], Approved("Not in the PDF.\ndash: Request Discovery Call\nadded: A header we wrote"), source=src)
    pdf = [e for e in errs if "not found in the final copy PDF text" in e]
    if len(pdf) != 1 or "Not in the PDF" not in pdf[0]:
        failed.append(f"approved line not in the PDF, Dash's later wording and our additions exempt ({pdf})")
    form = [it["text"] for it in form_items()]
    if "Glad you're here." not in form or not any("24 hours" in t for t in form) or any("{email}" in t for t in form):
        failed.append("the form's text is read from copy.ts")
    if not style_findings("our organisations grow", "site", False):
        failed.append("British spelling check")
    if len(sentences("One. Two. Three. Four. Five. Six. Seven.")) <= STE_MAX_PARAGRAPH:
        failed.append("STE paragraph limit")
    if not PASSIVE.search("The memo is drafted by the agent."):
        failed.append("STE passive voice check")
    # the films' spoken lines keep the writing rules, product wording is allowed, other languages are left out
    fake = {"id": "x-1", "voice": {"lang": "en-us"}, "youVoice": {"lang": "en-gb"}, "beats": [
        {"id": "a", "kind": "agent", "text": "Open your Self-review; the agent decides who is promoted."},
        {"id": "b", "kind": "you", "text": "Fine, add all three."},
        {"id": "c", "kind": "agent", "text": "Bonjour; merci.", "voice": {"lang": "fr-fr"}}]}
    fe = film_errors(film_lines([fake]))
    if not any("[semicolon] film x-1, a" in e for e in fe) or not any("people make every call" in e for e in fe) \
            or any("self-assessment" in e or ", b:" in e or ", c:" in e for e in fe):
        failed.append(f"film scripts ({fe})")
    total = len(FINGERPRINT_SAMPLES) + len(RULE_SAMPLES) + 24
    print(f"self-test: {total - len(failed)} of {total} checks fire (AI fingerprints, word rules, approved copy, "
          f"outcomes without a period, Dash's later wording, our additions, the form's text, client name, price, "
          f"coverage, pictures, PDF text, sample data, spelling, ASD-STE100, film scripts)"
          + ("" if not failed else f", FAILED: {failed}"))
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    self_test() if "--self-test" in sys.argv else main()
