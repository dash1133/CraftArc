// End-to-end tests for the CraftArc website (Next.js static export in website/out), built from Dash's final copy.
// Run: node website/tests/e2e.mjs   after `npm run build` in website/ (check_all.sh does both).
// Serves out/ on a local port with a mock lead endpoint that records every POST.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.join(SITE, "out");
const SHOTS = path.join(SITE, "tests", "screenshots");
fs.mkdirSync(SHOTS, { recursive: true });
if (!fs.existsSync(path.join(ROOT, "index.html"))) { console.error("No build found: run `npm run build` in website/ first."); process.exit(1); }

// ---------------------------------------------------------------- server
const leads = [];
let failNext = 0;
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".txt": "text/plain", ".json": "application/json", ".mp4": "video/mp4", ".vtt": "text/vtt", ".jpg": "image/jpeg" };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/api/lead") {
    if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      if (failNext > 0) { failNext--; res.writeHead(500); return res.end("fail"); }
      leads.push({ headers: req.headers, body: JSON.parse(body) });
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end('{"ok":true}');
    });
    return;
  }
  const file = path.join(ROOT, decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  const type = TYPES[path.extname(file)] || "application/octet-stream";
  // Byte ranges, as Vercel serves them, so the step films can seek and loop.
  const range = /bytes=(\d+)-(\d*)/.exec(req.headers.range || "");
  if (range) {
    const size = fs.statSync(file).size;
    const a = Number(range[1]), b = range[2] ? Number(range[2]) : size - 1;
    res.writeHead(206, { "Content-Type": type, "Content-Range": `bytes ${a}-${b}/${size}`, "Accept-Ranges": "bytes", "Content-Length": b - a + 1 });
    return fs.createReadStream(file, { start: a, end: b }).pipe(res);
  }
  res.writeHead(200, { "Content-Type": type, "Accept-Ranges": "bytes" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;

// ---------------------------------------------------------------- harness
const results = [];
// ONLY="some words" runs just the tests whose names include them (for debugging; check_all.sh runs them all).
async function test(name, fn) {
  if (process.env.ONLY && !name.includes(process.env.ONLY)) return;
  try { await fn(); results.push({ name, ok: true }); console.log(`  PASS  ${name}`); }
  catch (e) { results.push({ name, ok: false, err: e.message }); console.log(`  FAIL  ${name}\n        ${e.message}`); if (process.env.ONLY) console.log(e.stack.split("\n").filter((l) => l.includes("e2e.mjs")).slice(0, 2).join("\n")); }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }
function eq(a, b, msg) { if (a !== b) throw new Error(`${msg}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

const browser = await chromium.launch();
const TEST_CONFIG = (extra = {}) => `window.CRAFTARC_CONFIG = ${JSON.stringify({
  leadEndpoint: `${BASE}/api/lead`, leadEmail: "", personalEmailDomains: ["gmail.com", "outlook.com"], ...extra })};`;

async function openPage({ viewport = { width: 1366, height: 900 }, config = TEST_CONFIG(), query = "", path: p = "", reducedMotion } = {}) {
  const ctx = await browser.newContext({ viewport, reducedMotion });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, contentType: "text/css", body: "" }));
  await page.route("**/config.js", (r) => r.fulfill({ contentType: "text/javascript", body: config }));
  await page.goto(`${BASE}/${p}${query}`, { waitUntil: "load" });
  await page.waitForFunction(() => document.readyState === "complete");
  await page.waitForTimeout(250); // hydration
  return { ctx, page, errors };
}

async function openForm(page) {
  await page.click('header [data-cta="header"]');
  await page.waitForSelector("#briefing[open]");
}

// Picks an option the way a visitor does: a click on its visible segmented button (the label around the radio).
const choose = (page, name, value) => page.locator("#briefing label", { has: page.locator(`input[name="${name}"][value="${value}"]`) }).click();

// The default answers route to the follow-up (3–6 months, Recommend). Pass over to change any field.
async function fillValid(page, over = {}) {
  const v = { name: "Alex Morgan", email: "alex.morgan@exampleindustrial.com", firm: "Example Industrial", timeline: "3–6 months", decision_role: "Recommend", must_show: "How the evaluator gets two versions of one assessment.", ...over };
  await page.fill("#bf-name", v.name);
  await page.fill("#bf-email", v.email);
  if (v.firm) await page.fill("#bf-firm", v.firm);
  if (v.timeline) await choose(page, "timeline", v.timeline);
  if (v.decision_role) await choose(page, "decision_role", v.decision_role);
  if (v.must_show) await page.fill("#bf-must-show", v.must_show);
  return v;
}

console.log(`\nCraftArc website tests against ${BASE}\n`);

// ---------------------------------------------------------------- the final copy, as the page must show it
// approved_copy.txt is Dash's final copy as plain text (copy_lint.py checks it against the PDF).
const APPROVED = fs.readFileSync(path.join(SITE, "tests", "approved_copy.txt"), "utf8");
const REGISTRY = fs.readFileSync(path.join(SITE, "src", "content", "imageSlots.ts"), "utf8");
const SLOT_IDS = [...REGISTRY.matchAll(/\{ id: "([a-z0-9-]+)", section: "/g)].map((m) => m[1]);
const PAIRS = { "professional-services": [1, 3, 2, 1], "global-teams": [1, 4, 3, 2], "mergers-acquisitions": [2, 2, 3, 1], "fast-growth": [2, 3, 2, 1] };
const STEPS = { Define: 6, Assess: 7, Plan: 4, Grow: 4 };
const HERO_LINES = ["Set one clear standard for what great looks like at every level.", "Know each leader's strengths and gaps, based on evidence, not opinion.", "Close the gap between the bench you need and the bench you have.", "Prepare leaders for their next role, and spot who's off track."];
const HEADLINE = "Can you show your board today how deep your bench really is?";
const BOARD_LINE = "CraftArc can, without drowning your leaders in process. Built on the methods of leading management consulting firms, its AI agent holds the dialogues, applies your standard consistently, acts as a sounding board, and looks around the corners of your data, to help you:";
// The hero headline test (Dash, 10 Dec 2026): his new headline and line, then the final copy's, then (issue 036,
// Dash, 11 Dec 2026) his third version.
const DEVELOP = ["Develop the leaders you have into the leaders you want", "Bridge the leadership gap efficiently through AI"];
const HERO_VERSIONS = { bridge: ["Bridge your leadership gap", "Develop leaders you have into the leaders you want"], board: [HEADLINE, BOARD_LINE], develop: DEVELOP };
// How each version's line reads on screen. Issue 034 showed "have" and "want" in capitals, and issue 035 (Dash,
// 10 Dec 2026: "wanted emphasis and not capitals") went back to the words as written, with two phrases in bold.
const HERO_SHOWN = { bridge: "Develop leaders you have into the leaders you want", board: BOARD_LINE, develop: DEVELOP[1] };
const CTA_PRIMARY = "Request Discovery Call"; // Dash, 29 Nov 2026 (replaces "Book a Briefing")
const TIMELINES = ["1–3 months", "3–6 months", "6 months +", "No date"];
const ROLES = ["Research", "Recommend", "Decide"];
// approved_copy.txt line kinds: "added:" are the Proof headers we wrote, "outcome:" the outcomes (shown without the period).
// The Proof box headers. The other "added:" lines are the shorter Context and What they tried (Dash, 1 Dec 2026) and
// the words of the four Proof figures (redesign of 2 Dec 2026).
const METRIC_WORDS = ["$5B+", "4-year", "Leaders first", "the senior leaders tested it on themselves"];
// The Proof box headers are the added lines that sit between the "# Proof box headers" comment and the next comment.
const ADDED = APPROVED.split(/^# Proof box headers.*$/m)[1].split(/^#/m)[0].match(/^added: .+$/gm).map((l) => l.slice(7)).filter((l) => !METRIC_WORDS.includes(l));
const OUTCOMES = [...APPROVED.matchAll(/^outcome: (.+)$/gm)].map((m) => m[1]);
// A step's text is the copy's when it is one approved line, or when every sentence comes from the final copy or from
// Dash's later wording ("dash:" lines, for example the new Define steps 3 and 4 of 30 Nov 2026).
const APPROVED_LINES = APPROVED.split("\n").map((l) => l.replace(/^(dash|label|outcome|added): /, "").trim()).filter((l) => l && !l.startsWith("#"));
const fromApproved = (text) => APPROVED.includes(text) || text.split(/(?<=[.!?])\s+/).every((sn) => APPROVED_LINES.some((l) => l.includes(sn)));
const visibleText = (page, sel) => page.locator(sel).first().evaluate((e) => e.innerText.replace(/\s+/g, " ").trim());

// ---------------------------------------------------------------- page
await test("page loads with no console errors, one h1 showing one of the two approved headlines", async () => {
  const { ctx, page, errors } = await openPage();
  eq(await page.locator("h1").count(), 1, "h1 count");
  const h1 = (await page.locator("h1").innerText()).trim();
  assert(Object.values(HERO_VERSIONS).some(([h]) => h === h1), `h1 shows one version: ${h1}`);
  for (const [h, line] of Object.values(HERO_VERSIONS)) assert(APPROVED.includes(h) && APPROVED.includes(line), `"${h}" and its line are in the approved copy`);
  eq(await page.title(), "CraftArc | Bridge your leadership gap", "the tab title uses the version shown first");
  assert((await page.title()).includes("CraftArc"), "title mentions CraftArc");
  const desc = await page.getAttribute('meta[name="description"]', "content");
  assert(desc && desc.length > 60 && desc.length < 170, `meta description length ${desc && desc.length}`);
  const robots = await page.getAttribute('meta[name="robots"]', "content");
  assert(/noindex/.test(robots || ""), "kept out of search engines until launch");
  eq(errors.length, 0, `console errors ${errors.join(" | ")}`);
  await page.screenshot({ path: path.join(SHOTS, "desktop-full.png"), fullPage: true });
  await ctx.close();
});

await test("exactly the final copy's six sections, in its order", async () => {
  const { ctx, page } = await openPage();
  const ids = await page.$$eval("main > section", (els) => els.map((e) => e.id));
  eq(ids.join(","), "top,why-now,distinctive,proof,how,trust", "section order");
  const h2 = await page.$$eval("main > section h2", (els) => els.map((e) => e.textContent.trim()));
  eq(h2.join(" | "), "Why now | What makes us distinctive | Proof | How it works | Built for trust, not automation.", "section headings");
  await ctx.close();
});

await test("navbar: sticky, the five section names as links that land, and Request Discovery Call opens the discovery call form", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  eq(await page.evaluate(() => getComputedStyle(document.querySelector("header")).position), "sticky", "sticky header");
  const links = await page.$$eval("header nav a", (els) => els.map((a) => [a.textContent.trim(), a.getAttribute("href")]));
  eq(links.map((l) => l[0]).join(" | "), "Why now | What makes us distinctive | Proof | How it works | Trust", "nav labels");
  eq(links.map((l) => l[1]).join(" "), "#why-now #distinctive #proof #how #trust", "nav targets");
  for (const [label, href] of links) {
    assert(await page.locator(`header nav a[href="${href}"]`).isVisible(), `${label} visible at desktop`);
    await page.click(`header nav a[href="${href}"]`);
    await page.waitForFunction((h) => { const r = document.querySelector(h).getBoundingClientRect(); return Math.abs(r.top - 80) < 40; }, href, { timeout: 4000 });
  }
  eq((await page.textContent('header [data-cta="header"]')).trim(), CTA_PRIMARY, "header CTA wording (Dash, 29 Nov 2026)");
  // Issue 033 (Jason's review, comments 1 and 4): Dash's CraftArc logo, and the header button in the brand blue.
  const look = await page.evaluate(() => {
    const img = document.querySelector('header a[href="#top"] img');
    return { logo: img.getAttribute("src"), loaded: img.complete && img.naturalWidth > 0,
      header: getComputedStyle(document.querySelector('header [data-cta="header"]')).backgroundColor };
  });
  eq(look.logo, "/brand/craftarc-logo.webp", "the CraftArc logo Dash sent, as on the app screens");
  assert(look.loaded, "the logo loads");
  eq(look.header, "rgb(36, 93, 229)", "the header button in the brand blue");
  await openForm(page);
  await ctx.close();
  // Issue 036: the logo, the five links and the button fit at every desktop and tablet width, with no sideways scroll.
  for (const width of [1024, 1100, 1280]) {
    const { ctx: c2, page: p2 } = await openPage({ viewport: { width, height: 800 } });
    const fit = await p2.evaluate(() => ({ sw: document.documentElement.scrollWidth, btn: Math.round(document.querySelector('header [data-cta="header"]').getBoundingClientRect().right) }));
    assert(fit.sw === width && fit.btn <= width, `the header fits at ${width}px (page ${fit.sw}px, button ends at ${fit.btn}px)`);
    await c2.close();
  }
});

await test("hero: security label, headline, bridge line and the four parts in the final wording, no buttons (issue 034)", async () => {
  const { ctx, page } = await openPage();
  const labels = await page.locator("#top p").first();
  // Dash, 10 Dec 2026 (reader review, point 1): only SOC 2 Type 2 is confirmed, so ISO 27001 is gone.
  eq((await labels.innerText()).replace(/\s+/g, " ").trim(), "SOC 2 Type 2", "the security label Dash approved");
  eq(await page.locator("#top p").first().locator("[data-placeholder]").count(), 0, "nothing left to confirm in the label");
  for (const [v, [h]] of Object.entries(HERO_VERSIONS)) {
    await page.goto(`${BASE}/?hero=${v}`, { waitUntil: "load" });
    const top = await visibleText(page, "#top");
    assert(top.includes(h) && top.includes(HERO_SHOWN[v]), `the ${v} version's headline and line, verbatim`);
  }
  const parts = await page.$$eval("#top ul > li", (els) => els.map((li) => [...li.querySelectorAll("p")].map((p) => p.textContent.trim())));
  eq(parts.map((p) => p[0]).join(" "), "Define Assess Plan Grow", "the four parts in hero order");
  eq(parts[1][1], "Know each leader's strengths and gaps, based on evidence, not opinion.", "Assess hero line");
  // Issue 033 (Jason's review, comments 6 and 7): no background box behind the part names, and the lit circle keeps
  // clear of its name.
  const cyc = await page.evaluate(() => [...document.querySelectorAll("#top .cy-name")].map((n) => {
    const d = n.previousElementSibling.getBoundingClientRect();
    return { bg: getComputedStyle(n).backgroundColor, gap: n.getBoundingClientRect().left + parseFloat(getComputedStyle(n).paddingLeft) - d.right };
  }));
  assert(cyc.every((c) => c.bg === "rgba(0, 0, 0, 0)"), `no background behind the part names (${cyc.map((c) => c.bg).join(", ")})`);
  assert(cyc.every((c) => c.gap >= 12), `each name starts at least 12px after its circle (${cyc.map((c) => Math.round(c.gap)).join(", ")})`);
  // Issue 034 (Dash, 10 Dec 2026): "remove the book discovery and watch 60s button". The header keeps Request
  // Discovery Call, and the film's own Play with sound opens it with sound.
  eq(await page.locator('#top [data-cta="hero"], #top [data-cta="watch"]').count(), 0, "no buttons under the four parts");
  eq(await page.$$eval("#top button", (els) => els.filter((b) => !b.closest("#story") && b.dataset.cta !== "watch-pill").length), 0, "the hero's only button is the film's own (the lightbox aside)");
  eq((await page.textContent('header [data-cta="header"]')).trim(), CTA_PRIMARY, "Request Discovery Call stays in the header");
  // Issue 034: "Develop leaders you HAVE into the leaders you WANT - make it more prominent - still a subtitle". Issue
  // 035: "wanted emphasis and not capitals, switch to bold - leaders you have and leaders you want". The words are
  // unchanged, the two phrases are bold with no capitals, and the line stays well under the headline.
  await page.goto(`${BASE}/?hero=bridge`, { waitUntil: "load" });
  const sub = await page.evaluate(() => {
    const line = document.querySelector('#top h1 + p [data-hero-variant="bridge"]');
    const em = [...line.querySelectorAll("strong")];
    return { text: line.textContent, em: em.map((e) => [e.textContent, getComputedStyle(e).textTransform, getComputedStyle(e).fontWeight].join(" ")),
      size: parseFloat(getComputedStyle(line).fontSize), h1: parseFloat(getComputedStyle(document.querySelector("#top h1")).fontSize), color: getComputedStyle(line).color };
  });
  eq(sub.text, HERO_VERSIONS.bridge[1], "the line's words are unchanged");
  eq(sub.em.join(" | "), "leaders you have none 700 | leaders you want none 700", "the two phrases in bold, no capitals");
  assert(sub.size >= 22 && sub.size <= sub.h1 * 0.45, `more prominent, still a subtitle (${sub.size}px under a ${sub.h1}px headline)`);
  eq(sub.color, "rgb(24, 42, 79)", "in the ink color");
  // Issue 036 (Dash, 11 Dec 2026): the third version's line takes the same prominent style, and its longer headline
  // stays on one line on desktop.
  await page.goto(`${BASE}/?hero=develop`, { waitUntil: "load" });
  const dev = await page.evaluate(() => {
    const line = document.querySelector('#top h1 + p [data-hero-variant="develop"]'); const h1 = document.querySelector("#top h1");
    return { size: parseFloat(getComputedStyle(line).fontSize), h1: parseFloat(getComputedStyle(h1).fontSize), color: getComputedStyle(line).color,
      lines: Math.round(h1.getBoundingClientRect().height / parseFloat(getComputedStyle(h1).lineHeight)), over: h1.scrollWidth - h1.clientWidth };
  });
  assert(dev.size >= 22 && dev.size <= dev.h1 * 0.6, `the develop line is prominent, still a subtitle (${dev.size}px under a ${dev.h1}px headline)`);
  eq(dev.color, "rgb(24, 42, 79)", "the develop line in the ink color");
  assert(dev.lines === 1 && dev.over <= 0, `the develop headline on one line, nothing cut (${dev.lines} lines, ${dev.over}px over)`);
  // Issue 034: "Increase the size of the boxes and its prominence - feel lost near the video". Each part is a white
  // card, one size per row, with its number, name, icon and line, and the parts are never told apart by hue.
  const cards = await page.$$eval("#top ul > li", (els) => els.map((li) => {
    const r = li.getBoundingClientRect(); const cs = getComputedStyle(li);
    return { h: Math.round(r.height), w: Math.round(r.width), bg: cs.backgroundColor, radius: parseFloat(cs.borderTopLeftRadius),
      icon: !!li.querySelector("svg.cy-icon"), name: parseFloat(getComputedStyle(li.querySelector(".cy-name")).fontSize),
      line: parseFloat(getComputedStyle(li.querySelector("p + p")).fontSize) };
  }));
  assert(cards.every((c) => c.bg === "rgb(255, 255, 255)" && c.radius >= 14 && c.icon), `white cards with rounded corners and an icon (${JSON.stringify(cards[0])})`);
  assert(cards.every((c) => c.name >= 20 && c.line >= 15), `names of 20px or more, lines of 15px or more (${cards.map((c) => `${c.name}/${c.line}`).join(", ")})`);
  assert(new Set(cards.map((c) => c.h)).size === 1 && cards.every((c) => c.h >= 120), `one card height, 120px or more (${cards.map((c) => c.h).join(", ")})`);
  await ctx.close();
});

await test("hero order (Dash, 29 Nov): labels, headline, bridge line, the video slot, then the four parts, and on desktop all of it in the first screen (Dash, 1 Dec), for every headline version", async () => {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 1512, height: 845 }, { width: 390, height: 844 }]) for (const v of Object.keys(HERO_VERSIONS)) {
    const { ctx, page } = await openPage({ viewport, query: `?hero=${v}` });
    const h = await page.evaluate(() => {
      const top = document.getElementById("top");
      const els = {
        labels: top.querySelector("p"), h1: top.querySelector("h1"), bridge: top.querySelector("h1 + p"),
        video: document.getElementById("video"), parts: top.querySelector('ul[aria-label="The four parts"]'),
      };
      const names = Object.keys(els);
      const domOrder = names.every((k, i) => i === 0 || (els[names[i - 1]].compareDocumentPosition(els[k]) & Node.DOCUMENT_POSITION_FOLLOWING));
      const r = Object.fromEntries(names.map((k) => [k, els[k].getBoundingClientRect()]));
      const frame = r.video; // the video's frame, around the 16:9 slot
      const box = [...top.children].find((e) => getComputedStyle(e).position !== "absolute"); // past the dot-grid layer
      const content = box.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(box).paddingLeft);
      return {
        domOrder, video: top.contains(els.video),
        y: names.map((k) => [k, Math.round(r[k].top), Math.round(r[k].bottom)]),
        frameW: frame.width, contentW: content.width - 2 * pad, h1Top: r.h1.top, bridgeBottom: r.bridge.bottom, videoTop: r.video.top,
        partsBottom: r.parts.bottom,
        h1Lines: Math.round(r.h1.height / parseFloat(getComputedStyle(els.h1).lineHeight)),
      };
    });
    const at = `at ${viewport.width}px (${v})`;
    assert(h.video, `the video slot sits inside the hero ${at}`);
    assert(h.domOrder, `DOM order labels, h1, bridge, video, parts ${at}`);
    for (let i = 1; i < h.y.length; i++) {
      assert(h.y[i][1] >= h.y[i - 1][2] - 1, `${h.y[i][0]} sits under ${h.y[i - 1][0]} ${at} (${JSON.stringify(h.y)})`);
    }
    if (viewport.width < 1024) {
      assert(h.frameW >= h.contentW * 0.97, `on a phone the video is close to the content width ${at} (${Math.round(h.frameW)} of ${Math.round(h.contentW)}px)`);
    } else {
      // Dash, 1 Dec 2026: "we need to see the video and the four boxes below that". The buttons went in issue 034.
      assert(h.h1Top > 64 && h.partsBottom <= viewport.height - 8, `the whole hero, the four parts included, in the first screen ${at} x ${viewport.height} (the parts end at ${Math.round(h.partsBottom)}px)`);
      assert(h.frameW >= 560, `the video stays at least 560px wide ${at} (${Math.round(h.frameW)}px)`);
      eq(h.h1Lines, 1, `the headline on one line ${at}`);
      if (viewport.width === 1440) await page.screenshot({ path: path.join(SHOTS, `hero-first-screen-${v}.png`) });
    }
    await ctx.close();
  }
});

await test("hero film corners (issue 036): where the film is narrow, Play with sound and the sample badge sit at the top, clear of the captions; where it is wide, at the bottom", async () => {
  for (const [width, height, top] of [[1024, 768, true], [1280, 800, true], [1440, 900, false]]) {
    const { ctx, page } = await openPage({ viewport: { width, height } });
    const r = await page.evaluate(() => {
      const f = document.querySelector(".hero-film").getBoundingClientRect();
      const mid = f.top + f.height / 2;
      return { w: Math.round(f.width), badge: document.querySelector(".hero-film-badge").getBoundingClientRect().bottom < mid, sound: document.querySelector(".hero-film-sound").getBoundingClientRect().bottom < mid };
    });
    eq(`${r.badge} ${r.sound}`, `${top} ${top}`, `at ${width}px (film ${r.w}px wide) the badge and the sound button sit at the ${top ? "top" : "bottom"}`);
    await ctx.close();
  }
});

await test("hero video slot (issues 033, 040): 16:9, the product film plays by itself, muted, on a loop, with captions and the sample badge; Play with sound and the film itself open the lightbox with sound; reduced motion keeps the still poster and its play button", async () => {
  const { ctx, page, errors } = await openPage();
  const slot = page.locator('#video [data-slot="hero-video"]').first();
  const box = await slot.boundingBox();
  assert(Math.abs(box.width / box.height - 16 / 9) < 0.02, `16:9 frame (${(box.width / box.height).toFixed(3)})`);
  // Redesign of 2 Dec 2026: the poster under the film is the real Self-assessment screen, held still, as sample data.
  eq(await slot.getAttribute("data-sample"), "", "the poster is a sample product view");
  eq(await page.locator("#video [data-placeholder]").count(), 0, "the product film is in place, so the slot is no longer an open item (issue 040)");
  // Jason's review, comment 5: "Video should be auto play". It plays by itself, muted, as browsers require.
  const HF = "#video [data-hero-film] video";
  await page.waitForFunction((sel) => { const v = document.querySelector(sel); return v && !v.paused && v.currentTime > 0.5; }, HF, { timeout: 15000 });
  const f = await page.$eval(HF, (v) => ({ muted: v.muted, loop: v.loop, inline: v.hasAttribute("playsinline"), src: v.querySelector("source").getAttribute("src"),
    track: v.querySelector("track").getAttribute("src"), label: v.getAttribute("aria-label") || "", sample: v.closest("[data-hero-film]").hasAttribute("data-sample") }));
  eq(f.src, "/films/product-film.mp4", "the product film plays in the slot (issue 040)");
  assert(f.muted && f.loop && f.inline, `muted, on a loop, inline (${JSON.stringify(f)})`);
  eq(f.track, "/films/product-film.vtt", "with its captions");
  assert(f.label.startsWith("Sample film: ") && f.sample, "labelled as a sample film, in a data-sample frame");
  eq(await page.locator("#video [data-hero-film] .film-sample").textContent(), "Illustrative Sample Data", "with the sample-data badge in view");
  // The film opens on the narrator, whose captions carry no name, so wait for any caption.
  await page.waitForFunction(() => (document.querySelector("#video [data-hero-film] [data-film-cc]")?.textContent || "").length > 10, null, { timeout: 15000 });
  const pill = page.locator('[data-cta="watch-pill"]');
  assert(await pill.isVisible(), "Play with sound is visible");
  eq((await pill.textContent()).trim(), "Play with sound", "its label");
  await page.click("#video [data-hero-film] video");
  await page.waitForSelector("#story[open]");
  const story = page.locator("#story [data-story-video]");
  await story.waitFor();
  eq(await story.evaluate((v) => v.querySelector("source").getAttribute("src")), "/films/product-film.mp4", "the lightbox plays the product film");
  eq(await story.evaluate((v) => [v.querySelector("track").getAttribute("src"), v.querySelector("track").default, v.hasAttribute("controls")].join(" ")), "/films/product-film.vtt false true", "with sound its captions start off, and the player's controls turn them on (issue 037)");
  await page.waitForFunction(() => document.querySelector("#story [data-story-video]").currentTime > 0.5, null, { timeout: 8000 });
  await page.waitForFunction((sel) => document.querySelector(sel).paused, HF, { timeout: 3000 });
  await page.screenshot({ path: path.join(SHOTS, "hero-story-film.png") });
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.getElementById("story").open);
  await page.waitForFunction((sel) => !document.querySelector(sel).paused, HF, { timeout: 5000 });
  await page.click('[data-cta="watch-pill"]');
  await page.waitForSelector("#story[open]");
  await page.mouse.click(5, 5); // backdrop
  await page.waitForFunction(() => !document.getElementById("story").open);
  eq(await page.evaluate(() => document.activeElement.getAttribute("data-cta")), "watch-pill", "focus returns to Play with sound");
  assert(errors.length === 0, `no console errors (${errors.join(" | ")})`);
  await ctx.close();
  // With reduced motion nothing plays by itself: the still poster, its badge and the play button.
  const still = await openPage({ reducedMotion: "reduce" });
  await still.page.waitForTimeout(500);
  eq(await still.page.locator("#video video, #story video").count(), 0, "no film loads until the visitor asks");
  eq(await still.page.locator('#video [data-slot="hero-video"] .ck-step-sample').textContent(), "Illustrative Sample Data", "the poster's sample-data badge");
  eq(await still.page.getAttribute('[data-cta="watch-pill"]', "aria-label"), "Watch the 90s Story", "the play button's label (issue 039)");
  await still.ctx.close();
});

await test("why now: three equal columns on desktop, stacked on phones, led by their opening lines, the ON Partners figure marked, no image", async () => {
  const cols = (page) => page.$$eval("#why-now [data-column]", (els) => els.map((e) => {
    const r = e.getBoundingClientRect();
    return { lead: e.querySelector("h3").textContent.trim(), body: e.querySelector("p").textContent.trim(), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width) };
  }));
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  const c = await cols(page);
  eq(c.map((x) => x.lead).join(" | "), "Your own leaders are asking for it. | Leadership in the AI era. | The hidden cost of inaction.", "one column per lead-in, in order");
  assert(c.every((x) => x.body.length > 100), "each column has its paragraph");
  assert(c.every((x) => x.y === c[0].y), `columns side by side (${c.map((x) => x.y).join(", ")})`);
  assert(c[0].x < c[1].x && c[1].x < c[2].x, "left to right");
  assert(Math.max(...c.map((x) => x.w)) - Math.min(...c.map((x) => x.w)) <= 2, `equal widths (${c.map((x) => x.w).join(", ")})`);
  eq((await page.textContent("#why-now p [data-placeholder]")).trim(),
    "94% of leaders say it's already changing the job (ON Partners, 2026 leadership report).", "figure marked until verified at source");
  eq(await page.locator("#why-now [data-slot], #why-now img").count(), 0, "no image slot in Why now");
  // Issue 033 (Jason's review, comments 8 and 9): larger lead-ins, and the three pictures and paragraphs line up.
  const row = await page.$$eval("#why-now [data-column]", (els) => els.map((e) => {
    const pic = e.querySelector("[data-picture]").getBoundingClientRect();
    return { size: parseFloat(getComputedStyle(e.querySelector("h3")).fontSize), picTop: Math.round(pic.top), picH: Math.round(pic.height), pTop: Math.round(e.querySelector(":scope > p").getBoundingClientRect().top) };
  }));
  assert(row.every((r) => r.size >= 26), `lead-ins at 26px or more (${row.map((r) => r.size).join(", ")})`);
  assert(row.every((r) => r.picTop === row[0].picTop && r.picH === row[0].picH), `the three pictures share one top and one height (${row.map((r) => `${r.picTop}/${r.picH}`).join(", ")})`);
  assert(row.every((r) => r.pTop === row[0].pTop), `the paragraphs start on one line (${row.map((r) => r.pTop).join(", ")})`);
  // Redesign of 2 Dec 2026: each card has its number, its lead-in, a small picture (hidden from screen readers), then the paragraph.
  const cards = await page.$$eval("#why-now [data-column]", (els) => els.map((e) => {
    const pic = e.querySelector('div[aria-hidden="true"]');
    return { n: getComputedStyle(e.querySelector(".why-n"), "::before").content, picUnderLead: !!pic && pic.getBoundingClientRect().top >= e.querySelector("h3").getBoundingClientRect().bottom && pic.getBoundingClientRect().bottom <= e.querySelector("p").getBoundingClientRect().top };
  }));
  eq(cards.map((c) => c.n).join(","), '"01","02","03"', "numbered 01 to 03 from CSS");
  assert(cards.every((c) => c.picUnderLead), "each picture sits between the lead-in and the paragraph");
  eq(await page.locator("#why-now [data-column] > div[aria-hidden] [data-placeholder]").count(), 1, "the 94% picture is marked like the figure it restates");
  await page.locator("#why-now").screenshot({ path: path.join(SHOTS, "why-now-desktop.png") });
  await ctx.close();
  const phone = await openPage({ viewport: { width: 390, height: 844 } });
  const p = await cols(phone.page);
  assert(p.every((x) => x.x === p[0].x) && p[0].y < p[1].y && p[1].y < p[2].y, "stacked on phones");
  await phone.ctx.close();
});

await test("what makes us distinctive: four tabs, click and arrow keys, and every slide is one pain and its one solution, with its corner tag", async () => {
  const { ctx, page } = await openPage({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const tabs = page.locator('#distinctive [role="tab"]');
  eq(await tabs.count(), 4, "four tabs");
  eq((await tabs.evaluateAll((els) => els.map((e) => e.childNodes[0].textContent.trim()))).join(" | "),
    "Professional Services | Global Teams | Mergers & Acquisitions | Fast Growth", "tab names");
  eq(await tabs.nth(0).getAttribute("aria-selected"), "true", "Professional Services first");
  const ids = Object.keys(PAIRS);
  for (let i = 0; i < 4; i++) {
    await tabs.nth(i).click();
    eq(await tabs.nth(i).getAttribute("aria-selected"), "true", `tab ${i + 1} selected`);
    eq(await page.locator('#distinctive [role="tabpanel"]:not([hidden])').count(), 1, "one panel at a time");
    const panel = page.locator(`#panel-${ids[i]}`);
    assert(await panel.isVisible(), `${ids[i]} panel visible`);
    const slides = await panel.locator("[data-slide]").evaluateAll((els) => els.map((li) => ({
      box: Number(li.dataset.box), pains: li.querySelectorAll("[data-pain]").length, solutions: li.querySelectorAll("[data-solution]").length,
      tags: li.querySelectorAll("[data-solution] [data-tag]").length, outcomeInside: !!li.querySelector("[data-outcome]"),
    })));
    const expect = PAIRS[ids[i]].flatMap((n, b) => Array(n).fill(b + 1));
    eq(slides.map((s) => s.box).join(","), expect.join(","), `${ids[i]}: one slide per pair, a box's pairs in a row`);
    assert(slides.every((s) => s.pains === 1 && s.solutions === 1), `${ids[i]}: exactly one pain and one solution per slide`);
    assert(slides.every((s) => s.tags >= 1), `${ids[i]}: every solution keeps its corner tag`);
    assert(slides.every((s) => !s.outcomeInside), `${ids[i]}: the outcome sits above the slides, not in them`);
    eq(await panel.locator("[data-outcome]").count(), PAIRS[ids[i]].length, `${ids[i]}: one outcome per box`);
  }
  await tabs.nth(0).click();
  await tabs.nth(0).focus();
  await page.keyboard.press("ArrowRight");
  eq(await tabs.nth(1).getAttribute("aria-selected"), "true", "ArrowRight moves to Global Teams");
  eq(await page.evaluate(() => document.activeElement.id), "tab-global-teams", "focus follows");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  eq(await tabs.nth(3).getAttribute("aria-selected"), "true", "ArrowLeft wraps to Fast Growth");
  await page.keyboard.press("Home");
  eq(await tabs.nth(0).getAttribute("aria-selected"), "true", "Home goes to the first tab");
  await page.keyboard.press("End");
  eq(await tabs.nth(3).getAttribute("aria-selected"), "true", "End goes to the last tab");
  const tagSets = await page.$$eval('#distinctive [data-tag]', (els) => els.map((e) => e.dataset.tag));
  assert(tagSets.every((t) => ["Define", "Assess", "Plan", "Grow"].includes(t)), "tags are the four parts");
  await ctx.close();
});

// The slider in each tab (Dash, 29 Nov 2026): one pain and solution per slide, the box's outcome fixed above.
const sliderState = (page, id) => page.evaluate((tab) => {
  const track = document.getElementById(`pairs-${tab}`);
  const root = track.closest("[data-slider-root]");
  const pos = root.querySelector("[data-slide-pos]");
  const pc = root.querySelector("[data-pair-count]");
  const on = [...root.querySelectorAll("[data-outcome]")].filter((h) => h.dataset.active === "true" && getComputedStyle(h).visibility === "visible");
  return {
    index: Number(root.dataset.index), left: Math.round(track.scrollLeft),
    pos: getComputedStyle(pos, "::before").content,
    prev: root.querySelector("[data-slide-prev]").getAttribute("aria-disabled"),
    next: root.querySelector("[data-slide-next]").getAttribute("aria-disabled"),
    outcomes: on.map((h) => Number(h.dataset.outcome)), title: on[0] ? on[0].innerText.trim() : "",
    badge: getComputedStyle(root.querySelector("[data-outcome-n]"), "::before").content,
    pairCount: getComputedStyle(pc).display === "none" ? "hidden" : getComputedStyle(pc, "::before").content,
    headerTop: Math.round(root.querySelector("[data-outcome-header]").getBoundingClientRect().top - root.getBoundingClientRect().top),
  };
}, id);
// Waits until slide i is the active one and the track has come to rest on it.
const sliderAt = (page, id, i) => page.waitForFunction(([tab, n]) => {
  const track = document.getElementById(`pairs-${tab}`);
  const s = [...track.children];
  const want = Math.min(s[n].offsetLeft - s[0].offsetLeft, track.scrollWidth - track.clientWidth);
  return Number(track.closest("[data-slider-root]").dataset.index) === n && Math.abs(track.scrollLeft - want) < 2;
}, [id, i], { timeout: 4000 });

await test("distinctive outcome header: fixed above the slides, numbered 1 to 4, a 1/3, 2/3 pair count, changes at the next box, and no period on screen", async () => {
  const { ctx, page } = await openPage({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  for (const id of Object.keys(PAIRS)) {
    await page.locator(`#tab-${id}`).click();
    await sliderAt(page, id, 0);
    const plan = PAIRS[id].flatMap((n, b) => Array.from({ length: n }, (_, k) => ({ box: b + 1, pair: k + 1, pairs: n })));
    let top;
    for (let i = 0; i < plan.length; i++) {
      if (i > 0) { await page.click(`#panel-${id} [data-slide-next]`); await sliderAt(page, id, i); }
      await page.waitForTimeout(350); // the outcome cross-fade
      const st = await sliderState(page, id);
      const want = plan[i];
      eq(st.outcomes.join(","), String(want.box), `${id} slide ${i + 1}: only its box's outcome shows`);
      eq(st.badge, `"${want.box}"`, `${id} slide ${i + 1}: the outcome's number`);
      eq(st.pairCount, want.pairs > 1 ? `"${want.pair}/${want.pairs}"` : "hidden", `${id} slide ${i + 1}: the pair count`);
      assert(!st.title.endsWith("."), `${id} slide ${i + 1}: no period after the outcome title (${st.title})`);
      assert(OUTCOMES.includes(`${st.title}.`), `${id} slide ${i + 1}: the outcome is the copy's, word for word (${st.title})`);
      if (i === 0) top = st.headerTop; else eq(st.headerTop, top, `${id} slide ${i + 1}: the header stays in place`);
    }
  }
  const shown = await page.$$eval("#distinctive [data-outcome]", (els) => els.map((e) => e.textContent.trim()));
  assert(shown.length === 16 && shown.every((t) => !t.endsWith(".")), "no outcome on the page ends with a period");
  await ctx.close();
});

await test("distinctive cards: one constant size for every slide in every tab, at phone, tablet and desktop widths, with no scrolling inside a card", async () => {
  for (const width of [360, 390, 640, 768, 1024, 1440]) {
    const { ctx, page } = await openPage({ viewport: { width, height: 900 } });
    const sizes = [];
    for (const id of Object.keys(PAIRS)) {
      await page.locator(`#tab-${id}`).click();
      await page.waitForTimeout(80);
      sizes.push(...await page.$$eval(`#pairs-${id} [data-card]`, (els) => els.map((c) => {
        const r = c.getBoundingClientRect();
        const kids = [...c.querySelectorAll("*")].filter((e) => /(auto|scroll)/.test(getComputedStyle(e).overflowY));
        const want = parseFloat(getComputedStyle(c.closest(".pair-track")).getPropertyValue("--pair-h"));
        return { w: Math.round(r.width), h: Math.round(r.height), fits: c.scrollHeight <= c.clientHeight + 1, scrollers: kids.length, want };
      })));
    }
    eq(sizes.length, 33, `${width}px: 33 slides across the four tabs (7, 10, 8 and 8)`);
    eq(new Set(sizes.map((s) => s.w)).size, 1, `${width}px: one card width (${[...new Set(sizes.map((s) => s.w))].join(", ")})`);
    eq(new Set(sizes.map((s) => s.h)).size, 1, `${width}px: one card height (${[...new Set(sizes.map((s) => s.h))].join(", ")})`);
    eq(sizes[0].h, Math.round(sizes[0].want), `${width}px: the card keeps its set height, so the longest pair fits`);
    assert(sizes.every((s) => s.fits && s.scrollers === 0), `${width}px: no card overflows or scrolls inside`);
    await ctx.close();
  }
});

await test("distinctive cards: the pain and the solution take the height of their text, and the solution's bold first sentence sits on its own line with space under it", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  const r = await page.$$eval("#pairs-professional-services [data-card]", (els) => els.map((c) => {
    const card = c.getBoundingClientRect();
    const pain = c.querySelector("[data-pain]").getBoundingClientRect();
    const sol = c.querySelector("[data-solution]").getBoundingClientRect();
    const lead = c.querySelector("[data-solution-lead]");
    const rest = lead.nextElementSibling;
    return {
      shorter: Math.min(pain.height, sol.height) < card.height - 40 && Math.max(pain.height, sol.height) <= card.height + 1, start: getComputedStyle(c).alignItems === "start", differ: Math.abs(pain.height - sol.height) > 2,
      block: getComputedStyle(lead).display === "block" && getComputedStyle(lead).fontWeight >= 600,
      gap: rest ? Math.round(rest.getBoundingClientRect().top - lead.getBoundingClientRect().bottom) : 99,
      text: c.querySelector("[data-solution] p:last-child").textContent.replace(/\s+/g, " ").trim(),
    };
  }));
  assert(r.every((x) => x.shorter && x.start), "pain and solution boxes keep the height of their text, never stretched to the card (the solution's column is painted on the card)");
  assert(r.some((x) => x.differ), "the pain and the solution are not forced to one height");
  assert(r.every((x) => x.block && x.gap >= 6), `the bold first sentence is its own line with space under it (${r.map((x) => x.gap).join(", ")}px)`);
  assert(APPROVED.includes(r[0].text), "the solution's words are unchanged");
  await ctx.close();
});

await test("distinctive slider: Next and Previous move one slide, arrow keys work on the focused track, the count follows, and a tab switch resets to slide 1", async () => {
  const { ctx, page } = await openPage({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const id = "professional-services";
  const total = PAIRS[id].reduce((a, b) => a + b, 0);
  const root = `#panel-${id} [data-slider-root]`;
  eq(await page.getAttribute(`${root} [data-slide-next]`, "aria-label"), "Next pain and solution", "Next button label");
  eq(await page.getAttribute(`${root} [data-slide-prev]`, "aria-label"), "Previous pain and solution", "Previous button label");
  eq(await page.getAttribute(`${root} [data-slide-next]`, "aria-controls"), `pairs-${id}`, "the buttons control the track");
  let st = await sliderState(page, id);
  eq(st.pos, `"1 / ${total}"`, "the position count starts at 1");
  eq(`${st.prev},${st.next}`, "true,false", "at slide 1 only Next is active");
  await page.click(`${root} [data-slide-next]`);
  await sliderAt(page, id, 1);
  eq((await sliderState(page, id)).pos, `"2 / ${total}"`, "Next moves to slide 2");
  await page.click(`${root} [data-slide-next]`);
  await sliderAt(page, id, 2);
  await page.click(`${root} [data-slide-prev]`);
  await sliderAt(page, id, 1);
  eq((await sliderState(page, id)).pos, `"2 / ${total}"`, "Previous moves back one slide");
  await page.focus(`#pairs-${id}`);
  await page.keyboard.press("ArrowRight");
  await sliderAt(page, id, 2);
  await page.keyboard.press("End");
  await sliderAt(page, id, total - 1);
  st = await sliderState(page, id);
  eq(st.pos, `"${total} / ${total}"`, "End reaches the last slide");
  eq(`${st.prev},${st.next}`, "false,true", "at the last slide only Previous is active");
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(300);
  eq((await sliderState(page, id)).index, total - 1, "ArrowRight stops at the last slide");
  await page.keyboard.press("ArrowLeft");
  await sliderAt(page, id, total - 2);
  await page.keyboard.press("Home");
  await sliderAt(page, id, 0);
  // Scrolling the track, as a swipe does, moves the count and the outcome too.
  await page.evaluate((tab) => { const t = document.getElementById(`pairs-${tab}`); const s = [...t.children]; t.scrollTo({ left: s[2].offsetLeft - s[0].offsetLeft, behavior: "instant" }); }, id);
  await sliderAt(page, id, 2);
  await page.waitForTimeout(350);
  eq((await sliderState(page, id)).outcomes.join(","), "2", "a swipe to slide 3 shows box 2's outcome");
  // Tab order (Dash, 1 Dec 2026: the controls sit under the card): tab, then the track, then Pause, Previous and Next.
  await page.focus(`#tab-${id}`);
  await page.keyboard.press("Tab");
  eq(await page.evaluate(() => document.activeElement.id), `pairs-${id}`, "the track follows the tab in the tab order");
  await page.keyboard.press("Tab");
  eq(await page.evaluate(() => document.activeElement.hasAttribute("data-slide-play")), true, "then Pause");
  await page.keyboard.press("Tab");
  eq(await page.evaluate(() => document.activeElement.hasAttribute("data-slide-prev")), true, "then Previous");
  await page.keyboard.press("Tab");
  eq(await page.evaluate(() => document.activeElement.hasAttribute("data-slide-next")), true, "then Next");
  await page.click("#tab-global-teams");
  await sliderAt(page, "global-teams", 0);
  await page.click("#panel-global-teams [data-slide-next]");
  await sliderAt(page, "global-teams", 1);
  await page.click(`#tab-${id}`);
  await sliderAt(page, id, 0);
  st = await sliderState(page, id);
  eq(`${st.index},${st.left},${st.pos},${st.outcomes}`, `0,0,"1 / ${total}",1`, "switching back to a tab starts it at slide 1");
  await page.click("#tab-global-teams");
  await sliderAt(page, "global-teams", 0);
  eq((await sliderState(page, "global-teams")).left, 0, "and the other tab starts at slide 1 too");
  await ctx.close();
});

await test("distinctive slider on a phone: one card per screen width, the outcome header above it, the buttons in reach, and no sideways page scroll", async () => {
  const { ctx, page } = await openPage({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });
  const id = "global-teams";
  await page.click(`#tab-${id}`);
  await page.locator(`#pairs-${id}`).scrollIntoViewIfNeeded();
  const total = PAIRS[id].reduce((a, b) => a + b, 0);
  for (let i = 1; i < total; i++) {
    await page.click(`#panel-${id} [data-slide-next]`);
    await sliderAt(page, id, i);
    eq(await page.evaluate(() => document.documentElement.scrollWidth), 390, `no sideways page scroll at slide ${i + 1}`);
  }
  const g = await page.evaluate((tab) => {
    const track = document.getElementById(`pairs-${tab}`);
    const li = track.children[Number(track.closest("[data-slider-root]").dataset.index)].getBoundingClientRect();
    const t = track.getBoundingClientRect();
    const head = track.closest("[data-slider-root]").querySelector("[data-outcome-header]").getBoundingClientRect();
    const next = track.closest("[data-slider-root]").querySelector("[data-slide-next]").getBoundingClientRect();
    const prevSlide = track.children[Number(track.closest("[data-slider-root]").dataset.index) - 1]?.getBoundingClientRect();
    return { liL: li.left, liR: li.right, tL: t.left, tR: t.right, headBottom: head.bottom, liTop: li.top, nextR: next.right, nextW: next.width, prevVisible: prevSlide ? prevSlide.right > t.left + 4 : false };
  }, id);
  assert(g.liL >= 0 && g.liR <= 390, `the card fits the screen (${Math.round(g.liL)} to ${Math.round(g.liR)}, track ${Math.round(g.tL)} to ${Math.round(g.tR)})`);
  assert(g.liR - g.liL >= 390 - 40 - 4, `one card per screen width (${Math.round(g.liR - g.liL)}px)`);
  assert(!g.prevVisible, "no neighbour card peeks in on a phone");
  assert(g.headBottom <= g.liTop, "the outcome header sits above the card");
  assert(g.nextR <= 390 && g.nextW >= 40, "the Next button is on screen and a good tap target");
  await page.locator(`#panel-${id}`).screenshot({ path: path.join(SHOTS, "distinctive-slider-phone.png") });
  await ctx.close();
  // Every tab's controls (dots, count, Pause, Previous, Next) stay inside the card on the narrowest phones we test.
  for (const width of [360, 390]) {
    const o = await openPage({ reducedMotion: "reduce", viewport: { width, height: 800 } });
    for (const tab of Object.keys(PAIRS)) {
      await o.page.click(`#tab-${tab}`);
      const c = await o.page.evaluate((t) => {
        const root = document.querySelector(`#panel-${t} [data-slider-root]`);
        const r = root.getBoundingClientRect();
        const kids = [...root.querySelectorAll("[data-slider-controls] > *")].map((e) => e.getBoundingClientRect());
        return { inside: kids.every((k) => k.left >= r.left - 0.5 && k.right <= r.right + 0.5), scrolled: root.scrollLeft };
      }, tab);
      assert(c.inside && c.scrolled === 0, `${width}px, ${tab}: the slider's controls fit inside the card`);
    }
    await o.ctx.close();
  }
});

await test("distinctive autoplay (redesign of 2 Dec 2026): the slides move on every 6 seconds while the card is in view, Pause stops them, hovering holds them, and reduced motion turns it off", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  const id = "professional-services";
  const root = `#panel-${id} [data-slider-root]`;
  await page.mouse.move(2, 2);
  await page.evaluate(() => { const el = document.getElementById("distinctive"); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: "instant" }); });
  await page.waitForFunction((r) => document.querySelector(r).dataset.playing === "true", root, { timeout: 3000 });
  assert(await page.locator(`${root} .slide-progress`).count() === 1, "a progress line shows the time to the next slide");
  const t0 = Date.now();
  await page.waitForFunction((r) => document.querySelector(r).dataset.index === "1", root, { timeout: 9000 });
  const took = Date.now() - t0;
  assert(took > 4500 && took < 8000, `the next slide comes after about 6 seconds (${took}ms)`);
  eq(await page.getAttribute(`${root} [data-slide-play]`, "aria-label"), "Pause the slides", "the button offers Pause while playing");
  await page.hover(`${root} [data-outcome-header]`);
  eq(await page.getAttribute(root, "data-playing"), "false", "hovering the card holds the slides");
  await page.click(`${root} [data-slide-play]`);
  eq(await page.getAttribute(`${root} [data-slide-play]`, "aria-label"), "Play the slides", "Pause turns into Play");
  await page.mouse.move(2, 2);
  await page.waitForTimeout(6800);
  eq(await page.getAttribute(root, "data-index"), "1", "paused slides stay where they are");
  await ctx.close();
  const still = await openPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await still.page.evaluate(() => { const el = document.getElementById("distinctive"); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: "instant" }); });
  await still.page.waitForTimeout(800);
  eq(await still.page.getAttribute(root, "data-playing"), "false", "with reduced motion the slides do not play themselves");
  eq(await still.page.getAttribute(`${root} [data-slide-play]`, "aria-label"), "Play the slides", "and the button offers Play");
  await still.ctx.close();
});

await test("part tags and part links share one neutral style, told apart by name and icon, never by a status color", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  const chips = await page.evaluate(() => [...document.querySelectorAll("#distinctive [data-tag], #how [data-part-link]")].map((el) => {
    const s = getComputedStyle(el);
    return { part: el.dataset.tag || el.dataset.partLink, look: `${s.color}|${s.backgroundColor}|${s.boxShadow}`, icon: el.querySelector("svg")?.getAttribute("class") || "" };
  }));
  const tags = chips.filter((c) => c.look && c.part);
  eq(new Set(chips.slice(0, -4).map((c) => c.look)).size, 1, "every corner tag has the same style");
  // The part links are now How it works' tabs: the three not selected share one style, and the selected one is navy.
  const links = await page.$$eval("#how [data-part-link]", (els) => els.map((e) => ({ on: e.getAttribute("aria-selected") === "true", look: `${getComputedStyle(e).color}|${getComputedStyle(e).backgroundColor}` })));
  eq(new Set(links.filter((l) => !l.on).map((l) => l.look)).size, 1, "the part tabs not selected share one style");
  eq(links.filter((l) => l.on).length, 1, "one part tab is selected");
  for (const part of ["Define", "Assess", "Plan", "Grow"]) {
    const icons = new Set(tags.filter((c) => c.part === part).map((c) => c.icon.split(" ").find((k) => k.startsWith("lucide-") && k !== "lucide-icon")));
    eq(icons.size, 1, `${part}: one icon everywhere (${[...icons].join(", ")})`);
  }
  const STATUS = ["16, 185, 129", "59, 130, 246", "245, 158, 11", "239, 68, 68", "4, 120, 87", "29, 78, 216", "180, 83, 9", "185, 28, 28"];
  assert(!chips.some((c) => STATUS.some((rgb) => c.look.includes(rgb))), "no status color (emerald, blue, amber, red) on a part tag");
  await ctx.close();
});

await test("draft tabs: review-mode Draft badges on tabs 2 to 4, and Fast Growth marked as an open decision", async () => {
  const { ctx, page } = await openPage();
  const drafts = await page.$$eval('#distinctive [role="tab"]', (els) => els.map((e) => !!e.querySelector(".ph-badge")));
  eq(drafts.join(","), "false,true,true,true", "Draft badge on tabs 2 to 4 only");
  eq(await page.getAttribute("#panel-fast-growth", "data-placeholder"), "", "Fast Growth blocks launch until Dash decides");
  eq(await page.locator("#panel-professional-services[data-placeholder]").count(), 0, "the locked tab is not a placeholder");
  await ctx.close();
});

await test("proof: context, what they tried and the commitment as a numbered story, the four figures, the CraftArc experience as a cycle of six results with First cycle under way as a status note, and the #setup anchor", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const h3 = await page.$$eval("#proof h3", (els) => els.map((e) => e.textContent.trim()));
  eq(h3.join(" | "), "Context. | What they tried. | The commitment. | The CraftArc experience.", "proof blocks");
  eq(ADDED.length, 7, "approved_copy.txt lists the seven headers as added lines");
  assert(ADDED.every((h) => h.split(" ").length >= 2 && h.split(" ").length <= 5 && !/[.!?;:]$/.test(h)), "headers are 2 to 5 words, with no end punctuation");
  // Light agentic theme (Dash, 5 Dec 2026: "Use the circle"): the first six results on a ring, the seventh as a status note.
  const nodes = await page.$$eval("#proof [data-exp-node]", (els) => els.map((e) => ({ name: e.getAttribute("aria-label"), role: e.getAttribute("role"), n: getComputedStyle(e, "::before").content, controls: e.getAttribute("aria-controls") })));
  eq(nodes.map((x) => x.name).join(" | "), ADDED.slice(0, 6).join(" | "), "six results on the ring, each named by its header, in order");
  eq(nodes.map((x) => x.n).join(","), '"01","02","03","04","05","06"', "numbered 01 to 06 from CSS");
  assert(nodes.every((x, i) => x.role === "tab" && x.controls === `exp-panel-${i}`), "each result is a tab that controls its panel in the center");
  const panels = await page.$$eval("#proof [data-exp-panel]", (els) => els.map((e) => ({ h: e.querySelector("h4").textContent.trim(), p: e.querySelector("p").textContent.trim() })));
  eq(panels.map((x) => x.h).join(" | "), ADDED.slice(0, 6).join(" | "), "each panel carries its header");
  assert(panels.every((x) => APPROVED.includes(x.p)), "all six results' texts are in the page, word for word");
  const status = await page.evaluate(() => { const e = document.querySelector("#proof [data-status]"); return { h: e.querySelector("[data-point-header]").textContent.trim(), p: e.querySelectorAll("p")[1].textContent.trim(), dot: !!e.querySelector(".live-dot") }; });
  eq(status.h, ADDED[6], "the status note carries the seventh header");
  assert(status.p.includes("first cycle of reviews") && APPROVED.includes(status.p) && status.dot, "the status note carries the seventh point, word for word, with a live dot");
  const center = () => page.evaluate(() => {
    const on = [...document.querySelectorAll("#proof [data-exp-panel]")].filter((e) => e.checkVisibility({ visibilityProperty: true }));
    return { shown: on.map((e) => e.dataset.expPanel).join(","), step: on[0] ? getComputedStyle(on[0].querySelector(".exp-step"), "::before").content : "", selected: [...document.querySelectorAll("#proof [data-exp-node]")].filter((e) => e.getAttribute("aria-selected") === "true").map((e) => e.dataset.expNode).join(",") };
  });
  await page.locator("#proof [data-exp-cycle]").scrollIntoViewIfNeeded();
  eq(JSON.stringify(await center()), JSON.stringify({ shown: "0", step: '"Step 1 of 6"', selected: "0" }), "result 1 shows in the center at first, as Step 1 of 6");
  await page.click("#exp-node-3");
  await page.waitForTimeout(600);
  eq(JSON.stringify(await center()), JSON.stringify({ shown: "3", step: '"Step 4 of 6"', selected: "3" }), "a click on result 4 shows it");
  await page.locator("#proof [data-exp-cycle] span[aria-hidden]", { hasText: ADDED[1] }).click();
  await page.waitForTimeout(600);
  eq((await center()).shown, "1", "a click on a result's label shows it too");
  await page.focus("#exp-node-1");
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(600);
  eq((await center()).shown, "2", "ArrowRight moves to the next result");
  eq(await page.evaluate(() => document.activeElement.id), "exp-node-2", "focus follows");
  await page.waitForTimeout(5600);
  eq((await center()).shown, "2", "with reduced motion the cycle does not move on by itself");
  // Dash, 10 Dec 2026 (reader review, point 3): three figures, "Leaders first" in place of "2027" and "1st".
  const metrics = await page.$$eval("#proof [data-metric]", (els) => els.map((e) => `${e.querySelector("dt").textContent.trim()} ${e.querySelector("dd").textContent.trim()}`));
  eq(metrics.join(" | "), "$5B+ in assets under management | 4-year commitment | Leaders first the senior leaders tested it on themselves", "the three Proof figures");
  const proofText = await page.textContent("#proof [data-story]");
  for (const w of ["$5 billion in assets under management", "four-year commitment", "The senior leaders chose to test it on themselves first"]) assert(proofText.includes(w), `the figures restate the story's "${w}"`);
  const row = await page.$$eval("#proof [data-metric]", (els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  assert(row.every((t) => t === row[0]), "the three figures sit in one row on desktop");
  const nums = await page.$$eval("#proof .proof-n", (els) => els.map((e) => getComputedStyle(e, "::before").content));
  eq(nums.join(","), '"1","2","3"', "the story is a numbered track, 1 to 3, numbers from CSS");
  const big = page.locator("#proof p", { hasText: /^A four-year commitment\.$/ });
  assert(parseFloat(await big.evaluate((e) => getComputedStyle(e).fontSize)) >= 24, "A four-year commitment. is set large");
  eq(await page.locator("#proof #setup").count(), 1, "#setup anchor sits on Proof (footer About link)");
  eq(await page.locator("#proof [data-slot], #distinctive [data-slot]").count(), 0, "no image slots in What makes us distinctive or Proof");
  await page.locator("#proof").screenshot({ path: path.join(SHOTS, "proof-desktop.png") });
  await ctx.close();
});

await test("proof cycle: moves on every 5 seconds while in view, hovering holds it, Pause stops it, and on phones the results are a list beside a detail card", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  const active = () => page.getAttribute("#proof [data-exp-root]", "data-active");
  await page.mouse.move(5, 5);
  await page.locator("#proof [data-exp-cycle]").scrollIntoViewIfNeeded();
  eq(await active(), "0", "result 1 first");
  await page.waitForFunction(() => document.querySelector("#proof [data-exp-root]").dataset.active === "1", null, { timeout: 7000 });
  const arc = await page.$eval("#proof .exp-arc", (e) => e.style.strokeDasharray);
  assert(/^33\.3/.test(arc), `the orange arc grows to two sixths (${arc})`);
  await page.hover("#exp-node-1");
  await page.waitForTimeout(5800);
  eq(await active(), "1", "hovering the cycle holds it");
  await page.click('#proof [data-exp-cycle] [data-exp-play]');
  await page.mouse.move(5, 5);
  eq(await page.getAttribute('#proof [data-exp-cycle] [data-exp-play]', "aria-label"), "Play the results", "Pause turns into Play");
  await page.waitForTimeout(5800);
  eq(await active(), "1", "Pause stops it");
  await ctx.close();
  const phone = await openPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const p = phone.page;
  eq(await p.locator("#proof [data-exp-cycle]").isVisible(), false, "no ring on phones");
  const items = await p.$$eval("#proof [data-exp-item]", (els) => els.map((e) => e.textContent.trim()));
  eq(items.join(" | "), ADDED.slice(0, 6).join(" | "), "the six results as a list");
  await p.locator("#exp-item-4").scrollIntoViewIfNeeded();
  await p.click("#exp-item-4");
  const card = await p.evaluate(() => { const c = document.getElementById("exp-card"); return { h: c.querySelector("h4").textContent.trim(), label: getComputedStyle(c.querySelector(".exp-result"), "::before").content, big: getComputedStyle(c.querySelector(".exp-big"), "::before").content, w: Math.round(c.getBoundingClientRect().width) }; });
  eq(`${card.h}|${card.label}|${card.big}`, `${ADDED[4]}|"Result 5 of 6"|"05"`, "a tap shows that result in the card");
  assert(card.w <= 390 - 32, `the card fits the screen (${card.w}px)`);
  await phone.ctx.close();
});

// How it works (Dash, 29 Nov 2026): each part has its step titles on the left and the active step's image on the right,
// with the step's text under the image. Redesign of 2 Dec 2026: the four parts are tabs, and one part shows at a time.
const howState = (page, part) => page.evaluate((p) => {
  const root = document.querySelector(`[data-part="${p}"]`);
  const shown = [...root.querySelectorAll("[data-step-panel]")].filter((e) => e.checkVisibility({ visibilityProperty: true }));
  return {
    step: root.dataset.activeStep, shown: shown.map((e) => e.dataset.stepPanel),
    expanded: [...root.querySelectorAll("button[data-step]")].filter((b) => b.getAttribute("aria-expanded") === "true").map((b) => b.dataset.step),
    height: Math.round(root.getBoundingClientRect().height),
  };
}, part);
const howTab = (page) => page.evaluate(() => ({
  selected: [...document.querySelectorAll('#how [role="tab"]')].filter((t) => t.getAttribute("aria-selected") === "true").map((t) => t.querySelector("[data-part-name]").textContent.trim()).join(","),
  shown: [...document.querySelectorAll("#how [data-part]")].filter((e) => !e.hidden).map((e) => e.dataset.part).join(","),
}));

await test("how it works: four part tabs in hero order (01 to 04), one part shown at a time with its hero line, 21 step titles, and each step's own image slot and text in the page", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  const tabs = await page.$$eval('#how [role="tab"]', (els) => els.map((e) => ({ name: e.querySelector("[data-part-name]").textContent.trim(), line: e.querySelector("[data-part-line]").textContent.trim(), n: getComputedStyle(e.querySelector(".how-tab-n"), "::before").content, controls: e.getAttribute("aria-controls"), icon: !!e.querySelector("svg") })));
  eq(tabs.map((t) => t.name).join(" "), "Define Assess Plan Grow", "four part tabs in hero order");
  eq(tabs.map((t) => t.n).join(","), '"01","02","03","04"', "numbered 01 to 04 from CSS");
  eq(tabs.map((t) => t.controls).join(" "), "how-define how-assess how-plan how-grow", "each tab controls its part");
  assert(tabs.every((t) => t.icon), "each tab has its part icon");
  eq(JSON.stringify(await howTab(page)), JSON.stringify({ selected: "Define", shown: "Define" }), "Define is selected at first, and only its part shows");
  const parts = await page.$$eval("#how [data-part]", (els) => els.map((e) => ({ name: e.dataset.part, role: e.getAttribute("role"), heading: e.querySelector("h3").textContent.trim(), steps: e.querySelectorAll("button[data-step]").length })));
  eq(parts.map((p) => p.name).join(" "), "Define Assess Plan Grow", "all four parts stay in the page, in hero order");
  assert(parts.every((p) => p.role === "tabpanel"), "each part is a tab panel");
  eq(tabs[0].line, "Set one clear standard for what great looks like at every level.", "Define's tab carries its hero line under its name");
  eq(tabs.map((t) => t.line).join(" | "), HERO_LINES.join(" | "), "each tab carries its part's hero line");
  eq(parts.map((p) => p.heading).join(" "), "Define Assess Plan Grow", "each part keeps its own heading");
  eq(parts.map((p) => p.steps).join(","), Object.values(STEPS).join(","), "6, 7, 4 and 4 steps");
  const stepIds = Object.entries(STEPS).flatMap(([p, n]) => Array.from({ length: n }, (_, i) => `how-${p.toLowerCase()}-${i + 1}`));
  eq(stepIds.length, 21, "21 step slots");
  for (const id of stepIds) {
    const s = await page.evaluate((x) => {
      const b = document.getElementById(`${x}-title`);
      const panel = document.getElementById(`${x}-panel`);
      return { button: !!b && b.tagName === "BUTTON" && b.dataset.step === x, controls: b && b.getAttribute("aria-controls") === `${x}-panel`,
        labelled: panel && panel.getAttribute("aria-labelledby") === `${x}-title`, slots: panel ? panel.querySelectorAll(`[data-slot="${x}"]`).length : 0,
        title: b ? b.textContent.trim() : "", caption: panel ? panel.querySelector("[data-step-text]").textContent.trim() : "",
        band: panel ? panel.querySelector(".how-band-title").textContent.trim() : "", bandHidden: panel ? panel.querySelector(".how-band-title").getAttribute("aria-hidden") : "" };
    }, id);
    assert(s.button && s.controls && s.labelled, `${id}: a title button that controls its own panel`);
    eq(s.slots, 1, `${id}: its own image slot in its panel`);
    assert(SLOT_IDS.includes(id), `${id} is in the registry`);
    assert(fromApproved(`${s.title} ${s.caption}`), `${id}: the title and the step's text are the copy's step, word for word`);
    eq(`${s.band}|${s.bandHidden}`, `${s.title}|true`, `${id}: the band above the film repeats the step title for sighted readers only (issue 037)`);
  }
  // The footer linked to these until 10 Dec 2026. They stay, so older links still open the right part.
  for (const [anchor, part] of [["review-cycle", "how-assess"], ["cockpit", "how-plan"], ["development-arc", "how-grow"]]) {
    eq(await page.locator(`#${part} #${anchor}`).count(), 1, `older anchor #${anchor} sits on ${part}`);
  }
  eq(await page.locator("#how [data-panel], #how [data-panel-slot]").count(), 0, "the old scroll-driven sticky panel is gone");
  await page.focus("#tab-how-define");
  await page.keyboard.press("ArrowRight");
  eq(JSON.stringify(await howTab(page)), JSON.stringify({ selected: "Assess", shown: "Assess" }), "ArrowRight selects the next part");
  eq(await page.evaluate(() => document.activeElement.id), "tab-how-assess", "focus follows");
  await page.keyboard.press("End");
  eq((await howTab(page)).shown, "Grow", "End selects the last part");
  await page.keyboard.press("ArrowRight");
  eq((await howTab(page)).shown, "Define", "ArrowRight wraps to the first part");
  await page.click("#tab-how-plan");
  eq((await howTab(page)).shown, "Plan", "a click selects a part");
  await ctx.close();
});

await test("how it works: a link to a part, or to a footer anchor on it, opens that part's tab and brings it into view", async () => {
  for (const [hash, part] of [["review-cycle", "Assess"], ["cockpit", "Plan"], ["development-arc", "Grow"], ["how-plan", "Plan"]]) {
    const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 }, query: `#${hash}` });
    await page.waitForFunction((p) => { const e = document.querySelector(`[data-part="${p}"]`); return !!e && !e.hidden; }, part, { timeout: 3000 });
    await page.waitForTimeout(900);
    eq((await howTab(page)).shown, part, `#${hash} opens ${part}`);
    const top = await page.evaluate(() => document.querySelector('#how [role="tablist"]').getBoundingClientRect().top);
    assert(top >= 64 && top < 900, `#${hash}: the part tabs are in view (${Math.round(top)}px)`);
    await ctx.close();
  }
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  // The footer's links point to index.html#..., so the click loads the page again with that hash. Since 10 Dec 2026
  // they name the four parts (Dash lifted the footer lock, reader review, point 9).
  await Promise.all([page.waitForURL(/index\.html#how-grow$/), page.click('.site-footer a[href$="#how-grow"]')]);
  await page.waitForFunction(() => { const e = document.querySelector('[data-part="Grow"]'); return !!e && !e.hidden; }, null, { timeout: 3000 });
  eq((await howTab(page)).shown, "Grow", "the footer's Grow link opens Grow");
  await ctx.close();
});

await test("how it works on desktop: titles on the left, the active step's film on the right under a navy band with its title and text (Option C, issue 037), its place in the part above the titles, step 1 first, a click or the keyboard swaps them", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  for (const part of Object.keys(STEPS)) {
    await page.click(`#tab-how-${part.toLowerCase()}`);
    const st = await howState(page, part);
    const first = `how-${part.toLowerCase()}-1`;
    eq(`${st.step}|${st.shown}|${st.expanded}`, `${first}|${first}|${first}`, `${part}: step 1 is active at first, and only its panel shows`);
  }
  await page.click("#tab-how-define");
  const geo = await page.evaluate(() => {
    const t1 = document.getElementById("how-define-1-title").getBoundingClientRect();
    const b = document.getElementById("how-define-2-title").getBoundingClientRect();
    const panel = document.getElementById("how-define-1-panel");
    const img = panel.querySelector("[data-slot]").getBoundingClientRect();
    const pos = document.querySelector('[data-part="Define"] .how-pos').getBoundingClientRect();
    const band = panel.querySelector(".how-band");
    const br = band.getBoundingClientRect();
    const card = panel.querySelector(".how-card").getBoundingClientRect();
    const bar = panel.querySelector(".film-bar").getBoundingClientRect();
    const vid = panel.querySelector("[data-film-video]").getBoundingClientRect();
    const title = panel.querySelector(".how-band-title");
    return { titleRight: b.right, imgLeft: img.left, imgTop: img.top, imgBottom: img.bottom, posBottom: pos.bottom, posRight: pos.right, t1Top: t1.top,
      bandTop: br.top, bandBottom: br.bottom, bandLeft: br.left, bandRight: br.right, cardTop: card.top, cardLeft: card.left, cardRight: card.right, cardBottom: card.bottom,
      barTop: bar.top, vidTop: vid.top, vidBottom: vid.bottom, bandBg: getComputedStyle(band).backgroundColor, titleShown: title.checkVisibility(), titleColor: getComputedStyle(title).color,
      textColor: getComputedStyle(panel.querySelector("[data-step-text]")).color };
  });
  assert(geo.titleRight <= geo.cardLeft, "the titles sit to the left of the step's card");
  eq(geo.bandBg, "rgb(24, 42, 79)", "the band is navy");
  assert(Math.abs(geo.bandTop - geo.cardTop) < 2 && Math.abs(geo.bandLeft - geo.cardLeft) < 2 && Math.abs(geo.bandRight - geo.cardRight) < 2, "the band runs across the top of the card");
  assert(geo.bandBottom <= geo.barTop && geo.barTop < geo.vidTop && geo.vidBottom <= geo.cardBottom, "the film, with its sound button and badge, sits under the band, inside the same card");
  assert(geo.titleShown && geo.titleColor === "rgb(255, 255, 255)" && geo.textColor === "rgb(213, 221, 239)", "the band shows the step title in white and its text in light slate");
  assert(geo.posBottom <= geo.t1Top && geo.posRight <= geo.imgLeft, "the step's place in its part sits above the step titles (light agentic theme, 5 Dec 2026)");
  const place = (id) => page.evaluate((x) => {
    const root = document.getElementById(`${x}-panel`).closest("[data-part]");
    return { label: getComputedStyle(root.querySelector(".how-pos-label"), "::before").content, filled: [...root.querySelectorAll(".how-pos i")].map((i) => i.classList.contains("bg-brand") ? 1 : 0).join("") };
  }, id);
  let pl = await place("how-define-1");
  eq(`${pl.label}|${pl.filled}`, '"Define · Step 1 of 6"|100000', "step 1 reads Define · Step 1 of 6, with one of six segments filled");
  const before = (await howState(page, "Define")).height;
  // The new step shows at once; the old one fades out over 0.35s, then hides.
  const settled = (part, id) => page.waitForFunction(([p, x]) => {
    const shown = [...document.querySelectorAll(`[data-part="${p}"] [data-step-panel]`)].filter((e) => e.checkVisibility({ visibilityProperty: true }));
    return shown.length === 1 && shown[0].dataset.stepPanel === x;
  }, [part, id], { timeout: 3000 });
  await page.click("#how-define-4-title");
  assert(await page.locator("#how-define-4-panel [data-step-text]").isVisible(), "the chosen step shows at once");
  await settled("Define", "how-define-4");
  let st = await howState(page, "Define");
  eq(`${st.step}|${st.shown}|${st.expanded}`, "how-define-4|how-define-4|how-define-4", "a click on title 4 shows step 4's image and text");
  eq(st.height, before, "the part keeps its height when the step changes");
  pl = await place("how-define-4");
  eq(`${pl.label}|${pl.filled}`, '"Define · Step 4 of 6"|111100', "step 4 reads Step 4 of 6, with four segments filled");
  eq((await page.textContent("#how-define-4-panel [data-step-text]")).trim(), "The agent carries the standard, the relevant policies, and the certified leadership discussions into every language, reliably.", "step 4's text in the band above its film");
  await page.click("#tab-how-assess");
  await page.focus("#how-assess-1-title");
  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(200);
  eq((await howState(page, "Assess")).step, "how-assess-2", "ArrowDown moves to the next title");
  eq(await page.evaluate(() => document.activeElement.id), "how-assess-2-title", "focus follows");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await page.waitForTimeout(200);
  eq((await howState(page, "Assess")).step, "how-assess-7", "ArrowUp wraps to the last title");
  await page.keyboard.press("Home");
  await page.waitForTimeout(200);
  eq((await howState(page, "Assess")).step, "how-assess-1", "Home goes to the first title");
  await page.keyboard.press("End");
  await page.waitForTimeout(200);
  eq((await howState(page, "Assess")).step, "how-assess-7", "End goes to the last title");
  await page.focus("#how-assess-5-title");
  await page.keyboard.press("Enter");
  await settled("Assess", "how-assess-5");
  st = await howState(page, "Assess");
  eq(`${st.step}|${st.shown}`, "how-assess-5|how-assess-5", "Enter on a title shows its step");
  await page.click("#tab-how-define");
  eq((await howState(page, "Define")).step, "how-define-4", "each part keeps its own active step");
  await page.click("#tab-how-assess");
  await page.locator("#how").screenshot({ path: path.join(SHOTS, "how-it-works-desktop.png") });
  await ctx.close();
});

await test("how it works on a phone: one column, the active step's image and text open under its title, a tap opens another, and the image keeps a readable width in its own sideways frame", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 390, height: 844 } });
  await page.locator("#tab-how-plan").scrollIntoViewIfNeeded();
  await page.click("#tab-how-plan");
  const order = (id) => page.evaluate((x) => {
    const b = document.getElementById(`${x}-title`).getBoundingClientRect();
    const panel = document.getElementById(`${x}-panel`);
    const r = panel.getBoundingClientRect();
    const nextTitle = panel.nextElementSibling ? panel.nextElementSibling.getBoundingClientRect() : null;
    const frame = panel.querySelector(".how-frame");
    return { shown: panel.checkVisibility(), under: r.top >= b.bottom - 1, before: !nextTitle || nextTitle.top >= r.bottom - 1, width: Math.round(r.width),
      slotW: Math.round(panel.querySelector("[data-slot]").getBoundingClientRect().width), frameScrolls: frame.scrollWidth > frame.clientWidth };
  }, id);
  let o = await order("how-plan-1");
  assert(o.shown && o.under && o.before, "step 1's film and text sit between its title and the next title");
  const band = await page.evaluate(() => { const p = document.getElementById("how-plan-1-panel"); return { title: p.querySelector(".how-band-title").checkVisibility(), text: p.querySelector("[data-step-text]").checkVisibility(),
    above: p.querySelector(".how-band").getBoundingClientRect().bottom <= p.querySelector(".film-bar").getBoundingClientRect().top }; });
  assert(!band.title && band.text && band.above, "on a phone the band shows the step's text alone, above the film, because the title button sits right above it (issue 037)");
  assert(o.slotW <= o.width && !o.frameScrolls, `the film fits the width (${o.slotW}px of ${o.width}px), with no sideways scroll in its frame (issue 031)`);
  assert(!(await page.locator("#how-plan-2-panel").isVisible()), "other steps are closed");
  await page.locator("#how-plan-3-title").scrollIntoViewIfNeeded();
  await page.click("#how-plan-3-title");
  await page.waitForTimeout(300);
  o = await order("how-plan-3");
  assert(o.shown && o.under && o.before && o.width >= 300, "a tap opens step 3 under its title");
  assert(!(await page.locator("#how-plan-1-panel").isVisible()), "and closes step 1");
  const top = await page.locator("#how-plan-3-title").evaluate((e) => e.getBoundingClientRect().top);
  assert(top >= 60, `the tapped title stays in view under the header (${Math.round(top)}px)`);
  const tabs = await page.$$eval('#how [role="tab"]', (els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ l: r.left, r: r.right, h: r.height })));
  assert(tabs.every((t) => t.l >= 0 && t.r <= 390 && t.h >= 40), "the four part tabs fit the screen as good tap targets");
  eq(await page.evaluate(() => document.documentElement.scrollWidth), 390, "no sideways page scroll");
  await ctx.close();
});

await test("trust: the headline, the eight questions as an accordion (first open, more than one open, aria-expanded), no image, and the #faq anchor", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  eq((await page.textContent("#trust h2")).trim(), "Built for trust, not automation.", "headline");
  const rows = await page.$$eval("#trust [data-qa] h3 > button", (els) => els.map((b) => {
    const panel = document.getElementById(b.getAttribute("aria-controls"));
    return { q: b.textContent.trim(), type: b.type, expanded: b.getAttribute("aria-expanded"), icon: !!b.querySelector("svg"),
      panel: !!panel, labelled: panel && panel.getAttribute("aria-labelledby") === b.id, answer: panel ? panel.textContent.trim() : "" };
  }));
  // The final copy's five, then the three Dash added on 10 Dec 2026 (reader review, points 4 to 6), the email one beside
  // the data question.
  eq(rows.map((r) => r.q).join(" | "), "Who makes the call? | Is it fair? | Where does our data go? | What does the agent read in my email and calendar? | What happens to what I say? | Will people know AI is involved? | How does it handle the EU AI Act? | Does it replace our HR system?", "eight questions, in order, each a button");
  assert(rows.every((r) => r.type === "button" && r.icon && r.panel && r.labelled), "real buttons with a plus icon, aria-controls their answer, which is labelled by its question");
  assert(rows.every((r) => r.answer.length > 80), "every answer is on the page, open or closed");
  assert(rows[0].answer.startsWith("People do, always."), "people make the call");
  eq(rows.map((r) => r.expanded).join(","), "true,false,false,false,false,false,false,false", "the first question is open on arrival");
  const marked = await page.$$eval("#trust [data-qa][data-placeholder] h3 button", (els) => els.map((b) => b.textContent.trim()));
  eq(marked.join(" | "), "What does the agent read in my email and calendar? | How does it handle the EU AI Act? | Does it replace our HR system?", "the three new answers are marked until their facts are confirmed");
  const answerShown = (i) => page.locator(`#trust-a-${i}`).isVisible();
  // Redesign of 2 Dec 2026: a blue plus that turns into a minus (it used to turn into an x).
  const iconTurned = (i) => page.locator(`#trust-q-${i} > span[aria-hidden="true"] svg`).evaluate((e) => e.classList.contains("lucide-minus"));
  assert(await answerShown(0) && !(await answerShown(1)), "only the first answer shows at first");
  assert(await iconTurned(0) && !(await iconTurned(1)), "the open question's plus turns into a minus");
  await page.click("#trust-q-1");
  await page.waitForTimeout(450);
  eq(await page.getAttribute("#trust-q-1", "aria-expanded"), "true", "a click opens a question");
  assert(await answerShown(1) && await answerShown(0), "more than one answer can be open");
  await page.click("#trust-q-0");
  await page.waitForTimeout(450);
  eq(await page.getAttribute("#trust-q-0", "aria-expanded"), "false", "a second click closes it");
  assert(!(await answerShown(0)), "the closed answer is hidden");
  await page.focus("#trust-q-3");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(450);
  eq(await page.getAttribute("#trust-q-3", "aria-expanded"), "true", "Enter opens a question");
  await page.keyboard.press("Space");
  await page.waitForTimeout(450);
  eq(await page.getAttribute("#trust-q-3", "aria-expanded"), "false", "Space closes it");
  eq(await page.locator("#trust [data-slot], #trust img, #trust figure").count(), 0, "no image in Trust (Dash, 29 Nov 2026)");
  const [head, acc] = await Promise.all([page.locator("#trust h2").boundingBox(), page.locator("#trust [data-accordion]").boundingBox()]);
  assert(head.x + head.width <= acc.x && head.y < acc.y + acc.height, "the headline sits beside the accordion on desktop");
  eq(await page.locator("#trust #faq").count(), 1, "#faq anchor (footer FAQ link)");
  await page.locator("#trust").screenshot({ path: path.join(SHOTS, "trust-desktop.png") });
  await ctx.close();
  const phone = await openPage({ viewport: { width: 390, height: 844 } });
  const [ph, pa] = await Promise.all([phone.page.locator("#trust h2").boundingBox(), phone.page.locator("#trust [data-accordion]").boundingBox()]);
  assert(ph.y + ph.height <= pa.y, "on phones the headline sits above the accordion");
  await phone.ctx.close();
});

await test("image slots: 22 in the registry and on the page (the hero film and the 21 steps), all 22 show live sample views, and no slot is empty", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  eq(SLOT_IDS.length, 22, "22 slots: the hero film and 21 steps (no Why now image since issue 018, no Trust image since issue 019)");
  assert(!SLOT_IDS.includes("why-now") && !SLOT_IDS.includes("trust"), "no why-now or trust slot in the registry");
  eq(new Set(await page.$$eval("[data-slot]", (els) => els.map((e) => e.dataset.slot))).size, 22, "22 slots on the page");
  for (const id of SLOT_IDS) assert((await page.locator(`[data-slot="${id}"]`).count()) >= 1, `${id} on the page`);
  const empty = await page.$$eval("[data-slot][data-placeholder]", (els) => els.map((e) => {
    const copy = e.cloneNode(true);
    copy.querySelectorAll(".ph-badge").forEach((b) => b.remove());
    return { text: copy.textContent.trim(), badgesHidden: [...e.querySelectorAll(".ph-badge")].every((b) => getComputedStyle(b).display === "none"), img: !!e.querySelector("img") };
  }));
  assert(empty.every((e) => e.text === "" && e.badgesHidden && !e.img), "empty frames show no text and no image to visitors");
  eq(empty.length, 0, "no slot is empty: the hero poster is the Self-assessment screen since the redesign of 2 Dec 2026");
  eq(await page.locator('#video [data-slot="hero-video"][data-sample] .ck-canvas[role="img"]').count(), 1, "the hero poster is a labelled sample view");
  // Issue 021: each step slot shows its product view from the visual kit, marked as sample data, with a label for
  // screen readers (the registry's alt) and the "Illustrative Sample Data" badge (since issue 033, above the film).
  // Issue 026: Assess step 1 became a product film, labelled on the video ("Sample film: "). Since issue 029 all 21 steps
  // are films (Dash approved the pilot on 7 Dec 2026: "yes - please proceed").
  const steps = await page.$$eval('#how [data-slot^="how-"]', (els) => els.map((e) => {
    const canvas = e.querySelector(".ck-canvas");
    const video = e.querySelector("video[data-film-video]");
    const labelled = video || canvas;
    return { id: e.dataset.slot, film: !!video, sample: e.hasAttribute("data-sample"), placeholder: e.hasAttribute("data-placeholder"), role: canvas && canvas.getAttribute("role"),
      label: labelled ? labelled.getAttribute("aria-label") : "", badge: (e.querySelector(".film-sample, .ck-step-sample") || {}).textContent || "", title: (e.querySelector(".ck-step-head b") || {}).textContent || "",
      titleBar: !!e.querySelector(".ck-step-head") };
  }));
  eq(steps.length, 21, "21 step slots");
  eq(steps.filter((s) => s.film).length, 21, "every step is a product film");
  for (const s of steps) {
    assert(s.sample && !s.placeholder, `${s.id}: a sample-data view, not a placeholder`);
    if (s.film) assert(s.label.startsWith("Sample film: "), `${s.id}: the film is labelled for screen readers (${s.label})`);
    else assert(s.role === "img" && s.label.startsWith("Sample screens: "), `${s.id}: labelled for screen readers (${s.label})`);
    eq(s.badge, "Illustrative Sample Data", `${s.id}: the sample-data badge`);
    // Issue 033 (Jason's review, comment 11): a film has no title bar. A still step image keeps its own.
    if (s.film) assert(!s.titleBar, `${s.id}: no title bar over the film`);
    else assert(s.title.length > 3, `${s.id}: the step's title bar`);
    assert(REGISTRY.includes(s.label), `${s.id}: its label is the registry's alt`);
  }
  // The film fills the slot's width, and the badge is visible.
  const fit = await page.evaluate(() => {
    const slot = document.querySelector('#how-define-1-panel [data-slot="how-define-1"]');
    const inner = slot.querySelector("video[data-film-video]");
    const badge = slot.querySelector(".film-sample").getBoundingClientRect();
    return { slotW: slot.getBoundingClientRect().width, innerW: inner.getBoundingClientRect().width, badgeW: badge.width };
  });
  assert(Math.abs(fit.slotW - fit.innerW) < 2, `the film fills the slot's width (${fit.innerW} of ${fit.slotW})`);
  assert(fit.badgeW > 20, "the badge shows");
  await ctx.close();
});

// ---------------------------------------------------------------- the step films (issue 026 pilot, all 21 since issue 029)
await test("every step film: its video, poster and captions are served, the captions open with the CraftArc Agent's first line and name every speaker", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  const films = await page.$$eval('#how [data-slot^="how-"] video[data-film-video]', (vs) => vs.map((v) => ({
    id: v.closest("[data-slot]").dataset.slot, src: v.querySelector("source").getAttribute("src"), poster: v.getAttribute("poster"),
    track: v.querySelector('track[kind="captions"]').getAttribute("src"), preload: v.getAttribute("preload") })));
  eq(films.length, 21, "21 step films");
  for (const f of films) {
    const id = f.id.replace(/^how-/, "");
    eq(f.src, `/films/${id}.mp4`, `${f.id}: its video`);
    eq(f.poster, `/films/${id}.jpg`, `${f.id}: its poster`);
    eq(f.track, `/films/${id}.vtt`, `${f.id}: its captions`);
    eq(f.preload, "none", `${f.id}: nothing loads until it plays (the poster shows), so 21 films never hold up the page`);
    for (const u of [f.src, f.poster]) eq((await page.request.head(`${BASE}${u}`)).status(), 200, `${u} is served`);
    const vtt = await (await page.request.get(`${BASE}${f.track}`)).text();
    const cues = vtt.split(/\n\n/).slice(1).filter((c) => c.trim());
    assert(vtt.startsWith("WEBVTT") && cues.length >= 3, `${f.id}: captions with at least three voice lines (${cues.length})`);
    assert(cues[0].split("\n")[1].startsWith("CraftArc Agent: "), `${f.id}: the film opens with the agent's first line, spoken (Dash, 7 Dec 2026)`);
    for (const c of cues) assert(/^[A-Z][\w ]+: \S/.test(c.split("\n")[1] || ""), `${f.id}: every caption names its speaker (${c.slice(0, 60)})`);
  }
  await ctx.close();
});

// ---------------------------------------------------------------- the Assess step 1 film (Dash, 6 Dec 2026, issue 026)
const FILM = '#how-assess-1-panel [data-film-video]';
const filmState = (page) => page.$eval(FILM, (v) => ({ paused: v.paused, muted: v.muted, loop: v.loop, t: v.currentTime, sound: v.dataset.sound,
  button: document.querySelector("#how-assess-1-panel [data-film-sound]").textContent.trim() }));
async function showFilm(page) {
  await page.click('#how [role="tab"][data-part-link="Assess"]');
  await page.locator(FILM).scrollIntoViewIfNeeded();
}

await test("Assess step 1 film: the standard frame at 16:9, with no title bar of its own (issue 033), its poster, captions and files; a muted loop while on screen", async () => {
  const { ctx, page, errors } = await openPage({ viewport: { width: 1440, height: 900 } });
  for (const f of ["/films/assess-1.mp4", "/films/assess-1.jpg", "/films/assess-1.vtt"]) {
    eq((await page.request.get(`${BASE}${f}`)).status(), 200, `${f} is served`);
  }
  const vtt = await (await page.request.get(`${BASE}/films/assess-1.vtt`)).text();
  assert(vtt.startsWith("WEBVTT") && (vtt.match(/CraftArc Agent: /g) || []).length === 4, "captions for the agent's four lines, from its first (Dash, 7 Dec 2026)");
  eq((vtt.match(/Jordan Ellis: /g) || []).length, 2, "and the person's two lines, named (Dash, 7 Dec 2026: the person speaks too)");
  await showFilm(page);
  const box = await page.$eval(FILM, (v) => {
    const r = v.getBoundingClientRect();
    const fig = v.closest("[data-slot]");
    return { ratio: r.width / r.height, poster: v.getAttribute("poster"), src: v.querySelector("source").getAttribute("src"), track: v.querySelector('track[kind="captions"]').getAttribute("src"),
      playsinline: v.hasAttribute("playsinline"), sample: fig.hasAttribute("data-sample"), film: fig.hasAttribute("data-film"), titleBar: !!fig.querySelector(".ck-step-head"),
      card: getComputedStyle(fig).boxShadow !== "none" || getComputedStyle(fig).backgroundColor !== "rgba(0, 0, 0, 0)",
      barAbove: fig.querySelector(".film-bar").getBoundingClientRect().bottom <= r.top + 1, badge: fig.querySelector(".film-bar .film-sample").textContent };
  });
  assert(Math.abs(box.ratio - 16 / 9) < 0.01, `the video is 16:9 (${box.ratio.toFixed(3)})`);
  eq(box.poster, "/films/assess-1.jpg", "poster");
  eq(box.src, "/films/assess-1.mp4", "video");
  eq(box.track, "/films/assess-1.vtt", "captions track");
  assert(box.playsinline && box.sample && box.film, "plays inline, in a data-sample slot marked as a film");
  assert(!box.titleBar && !box.card, "no title bar on the film and no second card around it (Jason's review, comment 11; the step's card holds it since issue 037)");
  assert(box.barAbove, "the sound button and the sample badge sit in a row above the film");
  eq(box.badge, "Illustrative Sample Data", "the sample-data badge");
  await page.waitForFunction((sel) => { const v = document.querySelector(sel); return v && !v.paused && v.currentTime > 0.8; }, FILM, { timeout: 15000 }); // it loads only when it plays
  const st = await filmState(page);
  assert(st.muted && st.loop && st.sound === "off", `a muted loop (${JSON.stringify(st)})`);
  eq(st.button, "Play with sound", "the sound button");
  eq(await page.$$eval("video[data-film-video]", (vs) => vs.filter((v) => !v.paused).length), 1, "only the film in view plays, of the 21");
  // Out of view, it pauses.
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForFunction((sel) => document.querySelector(sel).paused, FILM, { timeout: 3000 });
  assert(errors.length === 0, `no console errors (${errors.join(" | ")})`);
  await ctx.close();
});

await test("Assess step 1 film: the sound button starts it from the beginning with the agent's voice, Sound off and the end return to the muted loop", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  await showFilm(page);
  await page.waitForFunction((sel) => { const v = document.querySelector(sel); return !v.paused && v.currentTime > 2; }, FILM, { timeout: 10000 });
  await page.click("#how-assess-1-panel [data-film-sound]");
  await page.waitForTimeout(400);
  let st = await filmState(page);
  assert(!st.muted && !st.loop && !st.paused && st.t < 1.5, `from the start, with sound, played once (${JSON.stringify(st)})`);
  eq(st.button, "Sound off", "the button turns the sound off");
  await page.click("#how-assess-1-panel [data-film-sound]");
  await page.waitForTimeout(300);
  st = await filmState(page);
  assert(st.muted && st.loop && !st.paused, `Sound off: back to the muted loop (${JSON.stringify(st)})`);
  // At the end of a play with sound it goes back to the muted loop.
  await page.click("#how-assess-1-panel [data-film-sound]");
  await page.waitForTimeout(300);
  await page.$eval(FILM, (v) => { v.currentTime = v.duration - 0.4; });
  await page.waitForFunction((sel) => { const v = document.querySelector(sel); return v.muted && v.loop && !v.paused; }, FILM, { timeout: 5000 });
  eq((await filmState(page)).button, "Play with sound", "after the end, the button offers sound again");
  await ctx.close();
});

await test("step films: changing the step stops the last film and its sound, and the new step's film plays muted", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  await showFilm(page);
  await page.waitForFunction((sel) => !document.querySelector(sel).paused, FILM, { timeout: 10000 });
  await page.click("#how-assess-1-panel [data-film-sound]");
  await page.waitForFunction((sel) => { const v = document.querySelector(sel); return !v.paused && !v.muted; }, FILM, { timeout: 5000 });
  await page.click("#how-assess-2-title");
  const next = "#how-assess-2-panel [data-film-video]";
  await page.waitForFunction((sel) => { const v = document.querySelector(sel); return !v.paused && v.muted; }, next, { timeout: 10000 });
  const st = await filmState(page);
  assert(st.paused && st.muted && st.button === "Play with sound", `the last film is paused and silent (${JSON.stringify(st)})`);
  const playing = await page.$$eval("[data-film-video]", (vs) => vs.filter((v) => !v.paused).map((v) => v.closest("[data-step-panel]").dataset.stepPanel));
  eq(JSON.stringify(playing), JSON.stringify(["how-assess-2"]), "only the new step's film plays");
  await ctx.close();
});

await test("Assess step 1 film: with reduced motion it shows the poster and waits for the sound button", async () => {
  const { ctx, page } = await openPage({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  await showFilm(page);
  await page.waitForTimeout(1500);
  let st = await filmState(page);
  assert(st.paused && st.t === 0, `no autoplay (${JSON.stringify(st)})`);
  await page.click("#how-assess-1-panel [data-film-sound]");
  await page.waitForFunction((sel) => { const v = document.querySelector(sel); return !v.paused && !v.muted; }, FILM, { timeout: 5000 });
  await page.click("#how-assess-1-panel [data-film-sound]");
  await page.waitForTimeout(300);
  st = await filmState(page);
  assert(st.paused && st.muted, `Sound off returns to the poster (${JSON.stringify(st)})`);
  await ctx.close();
});

await test("step films show the line being spoken as a caption, in the silent loop too, with the speaker in bold (issue 031)", async () => {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const { ctx, page } = await openPage({ viewport });
    await showFilm(page);
    const cc = page.locator("#how-assess-1-panel [data-film-cc]");
    await cc.waitFor({ timeout: 10000 });
    eq(await cc.locator("b").textContent(), "CraftArc Agent", `the speaker in bold at ${viewport.width}px`);
    assert((await cc.textContent()).includes("connect your email and calendar"), "the agent's first line");
    eq(await page.evaluate(() => document.querySelector("#how-assess-1-panel [data-film-video]").textTracks[0].mode), "hidden", "the browser does not draw a second caption");
    eq(await page.evaluate(() => document.querySelector("#how-assess-1-panel [data-film-video]").muted), true, "while the film plays as a silent loop");
    const r = await page.evaluate(() => { const c = document.querySelector("#how-assess-1-panel [data-film-cc]").getBoundingClientRect(); const v = document.querySelector("#how-assess-1-panel [data-film-video]").getBoundingClientRect(); return c.left >= v.left && c.right <= v.right && c.bottom <= v.bottom; });
    assert(r, "the caption sits inside the film");
    await page.locator("#how-assess-1-panel [data-slot]").screenshot({ path: path.join(SHOTS, `film-caption-${viewport.width}.png`) });
    await ctx.close();
  }
});

await test("step films with sound (issue 037, Dash: \"switch off CC in the play mode\"): the captions go off, a CC button beside Sound off turns them on, and the silent loop shows them again", async () => {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const { ctx, page } = await openPage({ viewport });
    await showFilm(page);
    await page.locator("#how-assess-1-panel [data-film-cc]").waitFor({ timeout: 10000 });
    eq(await page.locator("#how-assess-1-panel [data-film-cc-toggle]").count(), 0, `no CC button in the silent loop at ${viewport.width}px, where the captions always show`);
    await page.click("#how-assess-1-panel [data-film-sound]");
    await page.waitForFunction((sel) => { const v = document.querySelector(sel); return !v.paused && !v.muted && v.currentTime > 1.5; }, FILM, { timeout: 8000 });
    eq(await page.locator("#how-assess-1-panel [data-film-cc]").count(), 0, "with sound, no caption over the film");
    const cc = page.locator("#how-assess-1-panel [data-film-cc-toggle]");
    eq(`${(await cc.textContent()).trim()}|${await cc.getAttribute("aria-pressed")}|${await cc.getAttribute("aria-label")}`, "CC|false|CC captions", "a CC button, not pressed");
    const row = await page.evaluate(() => { const p = document.getElementById("how-assess-1-panel"); const r = (s) => p.querySelector(s).getBoundingClientRect();
      return { a: r("[data-film-sound]"), b: r("[data-film-cc-toggle]"), g: r(".film-sample"), v: r("[data-film-video]") }; });
    assert(Math.abs(row.a.top - row.b.top) < 6 && row.b.left >= row.a.right && row.b.bottom <= row.v.top + 1, "the CC button sits beside Sound off, above the film");
    assert(row.g.right <= viewport.width && (row.b.right <= row.g.left || row.g.top >= row.b.bottom), "and clear of the sample badge");
    await cc.click();
    eq(await cc.getAttribute("aria-pressed"), "true", "pressed, it shows");
    await page.locator("#how-assess-1-panel [data-film-cc]").waitFor({ timeout: 10000 });
    await page.locator("#how-assess-1-panel [data-slot]").screenshot({ path: path.join(SHOTS, `film-sound-cc-${viewport.width}.png`) });
    await cc.click();
    await page.waitForFunction(() => !document.querySelector("#how-assess-1-panel [data-film-cc]"), null, { timeout: 3000 });
    await page.click("#how-assess-1-panel [data-film-sound]");
    await page.locator("#how-assess-1-panel [data-film-cc]").waitFor({ timeout: 10000 });
    eq(await page.locator("#how-assess-1-panel [data-film-cc-toggle]").count(), 0, "Sound off: back to the silent loop, with its captions and no CC button");
    await page.click("#how-assess-1-panel [data-film-sound]");
    await page.waitForFunction((sel) => !document.querySelector(sel).muted, FILM, { timeout: 5000 });
    eq(await page.locator("#how-assess-1-panel [data-film-cc-toggle]").getAttribute("aria-pressed"), "false", "each play with sound starts with the captions off");
    await ctx.close();
  }
});

await test("step films on a phone (issue 031): the film fits the width, the sound button and the sample badge sit on one row above it, and every film's sound button is in view", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 390, height: 844 } });
  await showFilm(page);
  const r = await page.evaluate(() => {
    const v = document.querySelector("#how-assess-1-panel [data-film-video]").getBoundingClientRect();
    const b = document.querySelector("#how-assess-1-panel [data-film-sound]").getBoundingClientRect();
    const g = document.querySelector("#how-assess-1-panel .film-sample").getBoundingClientRect();
    const fr = document.querySelector("#how-assess-1-panel .how-frame");
    return { w: v.width, bRight: b.right, vw: innerWidth, sideways: document.documentElement.scrollWidth - innerWidth, oneRow: Math.abs(g.top - b.top) < 12, above: b.bottom <= v.top + 1, frameScrolls: fr.scrollWidth > fr.clientWidth + 1 };
  });
  assert(r.w >= 280 && r.w <= r.vw - 32 && !r.frameScrolls, `the film fits the width (${Math.round(r.w)}px), with no sideways scroll`);
  assert(r.oneRow && r.above, "the sound button and the sample badge share one row above the film");
  assert(r.bRight <= r.vw, `the sound button is on screen (${r.bRight} of ${r.vw})`);
  eq(r.sideways, 0, "no sideways page scroll");
  // Every film, long titles too: the sound button starts inside the visible part of its frame.
  for (const part of ["define", "assess", "plan", "grow"]) {
    await page.click(`#tab-how-${part}`);
    const n = await page.locator(`[data-part] [data-step-panel^="how-${part}-"]`).count();
    for (let i = 1; i <= n; i++) {
      await page.click(`#how-${part}-${i}-title`);
      const f = await page.evaluate((id) => {
        const frame = document.querySelector(`#${id}-panel .how-frame`).getBoundingClientRect();
        const b = document.querySelector(`#${id}-panel [data-film-sound]`).getBoundingClientRect();
        return { bRight: Math.round(b.right), fRight: Math.round(frame.right) };
      }, `how-${part}-${i}`);
      assert(f.bRight <= f.fRight, `how-${part}-${i}: the sound button is in view in its frame (${f.bRight} of ${f.fRight})`);
    }
  }
  await ctx.close();
});

// ---------------------------------------------------------------- discovery call form (Dash, 29 Nov 2026)
await test("discovery call form: an accessible dialog that welcomes the visitor, focus on the name, Dash's questions as radio groups, Escape closes and returns focus", async () => {
  const { ctx, page } = await openPage();
  await page.focus('header [data-cta="header"]');
  await page.keyboard.press("Enter");
  await page.waitForSelector("#briefing[open]");
  eq(await page.getAttribute("#briefing", "aria-modal"), "true", "aria-modal");
  eq(await page.getAttribute("#briefing", "aria-labelledby"), "bf-title", "labelled by its heading");
  eq((await page.textContent("#bf-title")).trim(), "Glad you're here.", "the welcome");
  assert((await page.textContent("#briefing-form > p")).includes("the right next step"), "one line on what happens next");
  await page.waitForFunction(() => document.activeElement && document.activeElement.id === "bf-name");
  const f = await page.evaluate(() => ({
    unlabeled: [...document.querySelectorAll("#briefing-form input:not([type=radio]), #briefing-form textarea")].filter((el) => !document.querySelector(`label[for="${el.id}"]`)).map((el) => el.id),
    groups: [...document.querySelectorAll("#briefing-form fieldset")].map((fs) => ({
      legend: fs.querySelector("legend").childNodes[0].textContent.trim(),
      options: [...fs.querySelectorAll("input[type=radio]")].map((r) => ({ v: r.value, label: r.closest("label").textContent.trim(), name: r.name })),
    })),
    labels: [...document.querySelectorAll("#briefing-form label[for]")].map((l) => l.childNodes[0].textContent.trim()),
    submit: document.getElementById("bf-submit").textContent.trim(),
  }));
  eq(f.unlabeled.length, 0, `unlabeled fields ${f.unlabeled.join(", ")}`);
  // Dash, 10 Dec 2026 (reader review, point 8): an optional Firm field, and "call" in place of "demo".
  eq(f.labels.slice(0, 4).join(" | "), "Name | Email | Firm | One thing this call must cover?", "the text fields, with the question Dash approved");
  eq(await page.getAttribute("#bf-firm", "required"), null, "Firm is optional");
  eq(await page.getAttribute("#bf-firm", "autocomplete"), "organization", "Firm autofills from the browser");
  eq(f.groups.map((g) => g.legend).join(" | "), "Need a solution by? | Your role:", "two radio groups with legends, in Dash's words");
  eq(f.groups[0].options.map((o) => o.v).join(" | "), TIMELINES.join(" | "), "exactly Dash's timeline options, with his en dash");
  eq(f.groups[1].options.map((o) => o.v).join(" | "), ROLES.join(" | "), "exactly Dash's role options");
  assert(f.groups.every((g) => g.options.every((o) => o.label === o.v && o.name === g.options[0].name)), "each option is labelled by its own text, one name per group");
  eq(f.submit, "Request discovery call", "submit button");
  await ctx.close();
  // Escape closes and returns focus to the opener (a fresh page, so focus starts on the button).
  const again = await openPage();
  await again.page.focus('header [data-cta="header"]');
  await again.page.keyboard.press("Enter");
  await again.page.waitForSelector("#briefing[open]");
  await again.page.keyboard.press("Escape");
  await again.page.waitForFunction(() => !document.getElementById("briefing").open);
  eq(await again.page.evaluate(() => document.activeElement.getAttribute("data-cta")), "header", "focus returns to the button that opened it");
  await again.ctx.close();
});

await test("discovery call form: empty submit shows every required error (name, email, timeline, role), focuses the first, sends nothing", async () => {
  const before = leads.length;
  const { ctx, page } = await openPage();
  await openForm(page);
  await page.click("#bf-submit");
  for (const id of ["name", "email", "timeline", "role"]) assert(await page.locator(`#bf-${id}-err`).isVisible(), `${id} error visible`);
  eq(await page.getAttribute("#bf-name", "aria-invalid"), "true", "name aria-invalid");
  eq(await page.getAttribute("#bf-email", "aria-invalid"), "true", "email aria-invalid");
  eq(await page.getAttribute('fieldset[data-group="timeline"]', "aria-describedby"), "bf-timeline-err", "the timeline group describes its error");
  eq(await page.getAttribute('fieldset[data-group="decision_role"]', "aria-describedby"), "bf-role-err", "the role group describes its error");
  eq(await page.evaluate(() => document.activeElement.id), "bf-name", "focus on first invalid field");
  assert((await page.textContent("#bf-status")).includes("check"), "status explains the problem");
  eq(leads.length, before, "no lead sent");
  await page.screenshot({ path: path.join(SHOTS, "form-errors.png") });
  // Filling the text fields moves the focus to the first missing choice on the next try.
  await page.fill("#bf-name", "Alex Morgan");
  await page.fill("#bf-email", "alex@exampleindustrial.com");
  await page.click("#bf-submit");
  eq(await page.evaluate(() => document.activeElement.id), "bf-timeline-0", "focus moves to the first timeline option");
  await choose(page, "timeline", "No date");
  assert(!(await page.locator("#bf-timeline-err").isVisible()), "choosing a timeline clears its error");
  await page.click("#bf-submit");
  eq(await page.evaluate(() => document.activeElement.id), "bf-role-0", "then to the first role option");
  eq(leads.length, before, "still nothing sent");
  await ctx.close();
});

await test("discovery call form: the arrow keys move between the options of a group, as native radios do", async () => {
  const { ctx, page } = await openPage();
  await openForm(page);
  await page.focus("#bf-timeline-0");
  await page.keyboard.press("Space");
  eq(await page.isChecked("#bf-timeline-0"), true, "Space picks the focused option");
  await page.keyboard.press("ArrowRight");
  eq(await page.isChecked("#bf-timeline-1"), true, "ArrowRight picks the next option");
  eq(await page.evaluate(() => document.activeElement.id), "bf-timeline-1", "and focuses it");
  const ring = await page.evaluate(() => getComputedStyle(document.querySelector("#bf-timeline-1 + span")).boxShadow);
  assert(ring && ring !== "none", "the focused option shows a focus ring");
  await ctx.close();
});

await test("discovery call form: a valid request posts the full lead (name, email, firm, timeline, role, must cover, route, page, time, attribution) and shows the 24-hour reply", async () => {
  const before = leads.length;
  const { ctx, page } = await openPage({ query: "?utm_source=linkedin&utm_medium=paid&utm_campaign=ceo-q1&li_fat_id=abc123" });
  await openForm(page);
  const v = await fillValid(page);
  await page.click("#bf-submit");
  await page.waitForSelector("#bf-thanks", { timeout: 5000 });
  eq(leads.length, before + 1, "exactly one lead stored");
  const lead = leads[leads.length - 1];
  eq(lead.headers["content-type"], "application/json", "content type");
  const b = lead.body;
  for (const k of ["name", "email", "firm", "timeline", "decision_role", "must_show"]) eq(b[k], v[k], `field ${k}`);
  eq(b.route, "follow_up", "3–6 months and Recommend go to the follow-up");
  eq(b.priority, "warm", "3–6 months or Recommend is a warm lead");
  assert(Number.isInteger(b.fit_score) && b.fit_score > 0 && b.fit_score <= 100, `fit score ${b.fit_score}`);
  eq(b.email_type, "work", "email type");
  eq(b.utm_source, "linkedin", "utm_source");
  eq(b.li_fat_id, "abc123", "li_fat_id");
  eq(b.source, "craftarc-website", "source");
  assert(b.page.startsWith(BASE), "page");
  assert(!("company_website" in b), "honeypot not sent");
  assert(!Number.isNaN(Date.parse(b.submitted_at)), "timestamp");
  eq(await page.getAttribute("#bf-thanks", "data-screen"), "follow_up", "the follow-up screen");
  eq((await page.textContent("#bf-title")).trim(), "Thank you.", "thanks");
  eq((await page.textContent("#bf-thanks-msg")).trim(), "Our team will get back to you within 24 hours.", "the 24-hour reply");
  eq(await page.locator("#bf-calendar").count(), 0, "no calendar link on the follow-up route");
  eq(await page.evaluate(() => document.activeElement.id), "bf-thanks", "focus moves to the thank-you");
  const events = await page.evaluate(() => (window.dataLayer || []).map((e) => `${e.event}${e.route ? `:${e.route}` : ""}`));
  assert(events.includes("lead_submitted:follow_up") && events.includes("cta_click"), `analytics events pushed (${events.join(", ")})`);
  await page.screenshot({ path: path.join(SHOTS, "form-thanks.png") });
  await ctx.close();
});

// Routing (Dash, 29 Nov 2026): 1–3 months or Decide goes to the calendar, everything else to the 24-hour reply.
const CAL = "https://calendar.example.com/craftarc/discovery";
async function submitWith(over, config = TEST_CONFIG({ calendarUrl: CAL }), query = "") {
  const before = leads.length;
  const { ctx, page } = await openPage({ config, query });
  await openForm(page);
  await fillValid(page, over);
  await page.click("#bf-submit");
  await page.waitForSelector("#bf-thanks", { timeout: 5000 });
  const screen = await page.evaluate(() => {
    const a = document.getElementById("bf-calendar");
    return { screen: document.getElementById("bf-thanks").dataset.screen, title: document.getElementById("bf-title").textContent.trim(),
      msg: document.getElementById("bf-thanks-msg").textContent.trim(), href: a && a.getAttribute("href"), target: a && a.target, rel: a && a.rel, text: a && a.textContent.trim() };
  });
  return { ctx, page, screen, lead: leads.length > before ? leads[leads.length - 1].body : null };
}

await test("hero headline test (Dash, 10 Dec 2026): ?hero shows a version, a new visitor gets one at random and keeps it for the visit, only that version shows, and the lead records it", async () => {
  for (const [v, [h, line]] of Object.entries(HERO_VERSIONS)) {
    const { ctx, page, errors } = await openPage({ query: `?hero=${v}` });
    eq(await page.evaluate(() => document.documentElement.dataset.hero), v, `?hero=${v} picks that version`);
    eq((await page.locator("h1").innerText()).trim(), h, `the ${v} headline, and only it`);
    eq((await page.locator("#top h1 + p").innerText()).trim(), HERO_SHOWN[v], `the ${v} line, and only it`);
    eq((await page.locator(`#top h1 + p [data-hero-variant="${v}"]`).textContent()).trim(), line, `the ${v} line's words, unchanged`);
    eq(await page.evaluate(() => (window.dataLayer || []).filter((e) => e.event === "hero_view").map((e) => `${e.hero_variant} ${e.hero_visit}`).join()), `${v} 1`, "one hero_view with the version and the visit number, for an analytics tool");
    await page.goto(`${BASE}/`, { waitUntil: "load" });
    eq(await page.evaluate(() => document.documentElement.dataset.hero), v, "the version is kept for the rest of the visit");
    eq(errors.length, 0, `console errors ${errors.join(" | ")}`);
    await ctx.close();
  }
  const seen = new Set();
  for (let i = 0; i < 60 && seen.size < 3; i++) {
    const { ctx, page } = await openPage();
    seen.add(await page.evaluate(() => document.documentElement.dataset.hero));
    await ctx.close();
  }
  eq([...seen].sort().join(), "board,bridge,develop", "new visitors get all three versions");
  const { ctx, lead } = await submitWith({ timeline: "6 months +", decision_role: "Research" }, TEST_CONFIG({ calendarUrl: CAL }), "?hero=board");
  eq(lead.hero_variant, "board", "the discovery call request records the version seen");
  await ctx.close();
});

// The dynamic hero (issue 038, Dash, 11 Dec 2026: "We need to keep the content fresh").
const HERO_KEY = "craftarc_hero";
const heroState = (page) => page.evaluate((k) => ({ v: document.documentElement.dataset.hero, visit: document.documentElement.dataset.heroVisit,
  before: document.documentElement.dataset.heroBefore, h1: document.querySelector("#top h1").innerText.trim(), stored: JSON.parse(localStorage.getItem(k)) }), HERO_KEY);
/** Moves the visitor's last activity back by `min` minutes, as if they had been away. */
const awayFor = (page, min) => page.evaluate(([k, m]) => { const s = JSON.parse(localStorage.getItem(k)); s.at -= m * 60000; localStorage.setItem(k, JSON.stringify(s)); }, [HERO_KEY, min]);
const HERO_ORDER = Object.keys(HERO_VERSIONS);
/** A return visit in a new tab. A reload would not do: leaving a page marks the visit as still going. */
async function newTab(ctx, query = "", config = TEST_CONFIG()) {
  const p = await ctx.newPage();
  await p.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, contentType: "text/css", body: "" }));
  await p.route("**/config.js", (r) => r.fulfill({ contentType: "text/javascript", body: config }));
  await p.goto(`${BASE}/${query}`, { waitUntil: "load" });
  await p.waitForTimeout(250); // hydration
  return p;
}

await test("dynamic hero (issue 038): the first visit gets a version at random, each later visit the next one in turn, and the version holds through a visit", async () => {
  let { ctx, page, errors } = await openPage();
  let st = await heroState(page);
  const first = st.v;
  assert(HERO_ORDER.includes(first), `a version on the first visit (${first})`);
  eq(`${st.visit}|${st.before}`, "1|", "visit 1, with no earlier visits");
  eq(st.h1, HERO_VERSIONS[first][0], "its headline shows");
  await page.reload({ waitUntil: "load" });
  eq((await heroState(page)).v, first, "a reload keeps the headline");
  await awayFor(page, 10);
  let tab = await newTab(ctx);
  st = await heroState(tab);
  eq(`${st.v}|${st.visit}`, `${first}|1`, "back within 30 minutes: the same visit, the same headline");
  await tab.close();
  const seen = [first];
  for (let visit = 2; visit <= 4; visit++) {
    await awayFor(page, 31);
    tab = await newTab(ctx);
    await page.close();
    page = tab;
    st = await heroState(page);
    const want = HERO_ORDER[(HERO_ORDER.indexOf(seen[seen.length - 1]) + 1) % HERO_ORDER.length];
    eq(`${st.v}|${st.visit}`, `${want}|${visit}`, `after 31 minutes away: visit ${visit} shows the next version in turn`);
    eq(st.h1, HERO_VERSIONS[want][0], `visit ${visit}: its headline, and only it`);
    eq(st.before, seen.join(" "), `visit ${visit}: the earlier visits' versions, oldest first`);
    seen.push(want);
  }
  eq([...new Set(seen.slice(0, 3))].sort().join(), "board,bridge,develop", "three visits show all three headlines");
  // Leaving the tab marks the visit as still going, so the 30 minutes count from then.
  await awayFor(page, 50);
  await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  tab = await newTab(ctx);
  eq((await heroState(tab)).v, seen[seen.length - 1], "the visitor left the page just now: still the same visit");
  await tab.close();
  // A campaign or review link shows its version for that visit, and the turn goes on from it.
  await page.goto(`${BASE}/?hero=board`, { waitUntil: "load" });
  eq((await heroState(page)).v, "board", "?hero=board shows Board in the middle of a visit");
  await awayFor(page, 31);
  tab = await newTab(ctx);
  eq((await heroState(tab)).v, HERO_ORDER[(HERO_ORDER.indexOf("board") + 1) % HERO_ORDER.length], "the next visit goes on from it");
  eq(errors.length, 0, `console errors ${errors.join(" | ")}`);
  await ctx.close();
  // A visitor from before issue 038 has only a version id stored: they move on to the next version.
  const old = await openPage();
  await old.page.evaluate((k) => localStorage.setItem(k, "board"), HERO_KEY);
  await old.page.reload({ waitUntil: "load" });
  const o = await heroState(old.page);
  eq(`${o.v}|${o.visit}|${o.before}`, `${HERO_ORDER[(HERO_ORDER.indexOf("board") + 1) % HERO_ORDER.length]}|2|board`, "an earlier visitor's stored version counts as their first visit");
  await old.ctx.close();
});

await test("dynamic hero (issue 038): the discovery call request records the headline at the click, its words, the visit number and the earlier visits' headlines", async () => {
  const before = leads.length;
  const { ctx, page: first } = await openPage({ config: TEST_CONFIG({ calendarUrl: CAL }) });
  await first.evaluate((k) => localStorage.setItem(k, JSON.stringify({ v: "board", at: Date.now() - 31 * 60000, h: ["bridge", "board"], n: 2 })), HERO_KEY);
  const page = await newTab(ctx, "", TEST_CONFIG({ calendarUrl: CAL }));
  await openForm(page);
  await fillValid(page, { timeline: "6 months +", decision_role: "Research" });
  await page.click("#bf-submit");
  await page.waitForSelector("#bf-thanks", { timeout: 5000 });
  assert(leads.length > before, "the lead arrived");
  const lead = leads[leads.length - 1].body;
  eq(`${lead.hero_variant}|${lead.hero_headline}|${lead.hero_visit}|${(lead.hero_earlier || []).join(",")}`,
    "develop|Develop the leaders you have into the leaders you want|3|bridge,board", "the headline at the click, its words, visit 3, and visits 1 and 2");
  await ctx.close();
});

await test("audience links (issue 031): ?tab= opens a Distinctive tab where the visitor lands, and #tab-id opens it and scrolls to the section", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 }, query: "?tab=global-teams" });
  eq(await page.getAttribute("#tab-global-teams", "aria-selected"), "true", "?tab=global-teams opens Global Teams");
  eq(await page.evaluate(() => Math.round(scrollY)), 0, "the visitor still lands at the top");
  await page.goto(`${BASE}/#mergers-acquisitions`, { waitUntil: "load" });
  await page.waitForFunction(() => document.getElementById("tab-mergers-acquisitions").getAttribute("aria-selected") === "true");
  await page.waitForFunction(() => Math.abs(document.getElementById("distinctive").getBoundingClientRect().top - 80) < 60, null, { timeout: 4000 });
  await page.evaluate(() => { location.hash = "fast-growth"; });
  await page.waitForFunction(() => document.getElementById("tab-fast-growth").getAttribute("aria-selected") === "true");
  await ctx.close();
});

await test("routing: a timeline of 1–3 months goes to the calendar step, which opens the calendar link in a new tab", async () => {
  const { ctx, page, screen, lead } = await submitWith({ timeline: "1–3 months", decision_role: "Research" });
  eq(lead.route, "calendar", "lead route");
  eq(lead.priority, "hot", "1–3 months is a hot lead");
  eq(screen.screen, "calendar", "the calendar step");
  eq(screen.title, "Thank you. Let's find a time.", "calendar title");
  eq(`${screen.href}|${screen.target}`, `${CAL}|_blank`, "the button opens calendarUrl in a new tab");
  assert(screen.rel.includes("noopener"), "opens safely");
  eq(screen.text, "Choose a time", "a clear button");
  await page.screenshot({ path: path.join(SHOTS, "form-calendar.png") });
  await ctx.close();
});

await test("routing: the role Decide goes to the calendar step, whatever the timeline", async () => {
  const { ctx, screen, lead } = await submitWith({ timeline: "No date", decision_role: "Decide" });
  eq(`${lead.route}|${lead.priority}|${screen.screen}`, "calendar|hot|calendar", "Decide with no date");
  eq(screen.href, CAL, "calendar link");
  await ctx.close();
});

await test("routing: 6 months + with Research goes to the 24-hour reply, with no calendar link", async () => {
  const { ctx, screen, lead } = await submitWith({ timeline: "6 months +", decision_role: "Research" });
  eq(`${lead.route}|${lead.priority}|${screen.screen}`, "follow_up|nurture|follow_up", "route, priority and screen");
  eq(screen.msg, "Our team will get back to you within 24 hours.", "the 24-hour reply");
  eq(screen.href, null, "no calendar link");
  await ctx.close();
});

await test("routing: the calendar route falls back to the 24-hour reply while no calendar link is set (or it is not an https link)", async () => {
  for (const calendarUrl of ["", "javascript:alert(1)"]) {
    const { ctx, screen, lead } = await submitWith({ timeline: "1–3 months", decision_role: "Decide" }, TEST_CONFIG({ calendarUrl }));
    eq(lead.route, "calendar", `the lead still says calendar (calendarUrl ${JSON.stringify(calendarUrl)})`);
    eq(screen.screen, "follow_up", "but the visitor sees the follow-up screen");
    eq(screen.msg, "Our team will get back to you within 24 hours.", "the 24-hour reply");
    eq(screen.href, null, "no calendar link");
    await ctx.close();
  }
});

await test("discovery call form: bad email is rejected, and fixing it clears the error", async () => {
  const before = leads.length;
  const { ctx, page } = await openPage();
  await openForm(page);
  await fillValid(page, { email: "alex@nodomain" });
  await page.click("#bf-submit");
  assert(await page.locator("#bf-email-err").isVisible(), "email error visible");
  eq(leads.length, before, "no lead sent");
  await page.fill("#bf-email", "alex@exampleindustrial.com");
  assert(!(await page.locator("#bf-email-err").isVisible()), "email error cleared");
  await ctx.close();
});

await test("discovery call form: honeypot filled by a bot sends nothing but looks successful", async () => {
  const before = leads.length;
  const { ctx, page } = await openPage();
  await openForm(page);
  await fillValid(page);
  await page.evaluate(() => { document.getElementById("bf-website").value = "http://spam.example"; });
  await page.click("#bf-submit");
  await page.waitForSelector("#bf-thanks");
  await page.waitForTimeout(300);
  eq(leads.length, before, "bot lead dropped");
  await ctx.close();
});

await test("discovery call form: double click sends one lead only", async () => {
  const before = leads.length;
  const { ctx, page } = await openPage();
  await openForm(page);
  await fillValid(page);
  await page.locator("#bf-submit").dblclick();
  await page.waitForSelector("#bf-thanks");
  await page.waitForTimeout(400);
  eq(leads.length, before + 1, "one lead after double click");
  await ctx.close();
});

await test("discovery call form: server error keeps the input, explains, and a retry succeeds", async () => {
  const before = leads.length;
  const { ctx, page } = await openPage();
  await openForm(page);
  await fillValid(page);
  failNext = 1;
  await page.click("#bf-submit");
  await page.waitForFunction(() => document.getElementById("bf-status").textContent.includes("not sent"));
  eq(await page.inputValue("#bf-name"), "Alex Morgan", "input kept");
  eq(await page.isChecked('#briefing input[name="timeline"][value="3–6 months"]'), true, "choice kept");
  eq((await page.textContent("#bf-submit")).trim(), "Request discovery call", "button label restored");
  await page.click("#bf-submit");
  await page.waitForSelector("#bf-thanks");
  eq(leads.length, before + 1, "retry stored the lead");
  await ctx.close();
});

await test("discovery call form: network failure offers the fallback email", async () => {
  const { ctx, page } = await openPage({ config: TEST_CONFIG({ leadEndpoint: "http://127.0.0.1:9/api/lead", leadEmail: "demo@example.com" }) });
  await openForm(page);
  await fillValid(page);
  await page.click("#bf-submit");
  await page.waitForFunction(() => document.getElementById("bf-status").textContent.includes("demo@example.com"));
  assert(await page.locator("#briefing-form").isVisible(), "form still visible");
  await ctx.close();
});

await test("discovery call form: with only an email configured it opens a filled-in email to that address, and still routes", async () => {
  for (const [over, cal, screenWant] of [
    [{}, CAL, "follow_up"],
    [{ timeline: "1–3 months" }, CAL, "calendar"],
  ]) {
    const { ctx, page } = await openPage({ config: TEST_CONFIG({ leadEndpoint: "", leadEmail: "demo@example.com", calendarUrl: cal }) });
    await page.evaluate(() => { window.__craftarcNavigate = (h) => { window.__lastMailto = h; }; });
    await openForm(page);
    const v = await fillValid(page, over);
    await page.click("#bf-submit");
    await page.waitForSelector("#bf-thanks");
    const url = decodeURIComponent(await page.evaluate(() => window.__lastMailto || ""));
    assert(url.startsWith("mailto:demo@example.com"), `mailto opened: ${url.slice(0, 60)}`);
    for (const part of [v.name, v.email, `Firm: ${v.firm}`, v.timeline, v.decision_role, `One thing this call must cover: ${v.must_show}`]) assert(url.includes(part), `the email carries "${part}"`);
    const shown = await page.evaluate(() => document.documentElement.dataset.hero);
    assert(url.includes(`Headline at click (visit 1): "${HERO_VERSIONS[shown][0]}"`), "the email quotes the headline on screen at the click, in its words (issue 038)");
    assert(url.includes("Headlines on earlier visits: (none)"), "and the earlier visits' headlines (none on a first visit)");
    assert((await page.textContent("#bf-title")).includes("press send"), "asks the visitor to press send");
    assert((await page.textContent("#bf-thanks")).includes("demo@example.com"), "names the address in case the email app did not open");
    eq(await page.getAttribute("#bf-thanks", "data-screen"), screenWant, `email fallback, ${screenWant} route`);
    eq(await page.locator("#bf-calendar").count(), screenWant === "calendar" ? 1 : 0, "calendar button only on the calendar route");
    if (screenWant === "follow_up") assert((await page.textContent("#bf-thanks-msg")).includes("within 24 hours"), "promises the 24-hour reply once sent");
    await ctx.close();
  }
});

await test("discovery call form: with no endpoint and no email it fails loudly, never silently", async () => {
  const before = leads.length;
  const { ctx, page, errors } = await openPage({ config: TEST_CONFIG({ leadEndpoint: "", leadEmail: "" }) });
  await openForm(page);
  await fillValid(page);
  await page.click("#bf-submit");
  assert((await page.textContent("#bf-status")).includes("not connected"), "visitor told");
  assert(errors.some((e) => e.includes("leadEndpoint")), "console error for the site owner");
  eq(leads.length, before, "nothing sent");
  await ctx.close();
});

await test("lead scoring and routing: Decide or 1–3 months is hot and goes to the calendar, Recommend or 3–6 months is warm, the rest is nurture", async () => {
  const { ctx, page } = await openPage();
  const s = await page.evaluate(() => {
    const c = window.__craftarc;
    const one = (timeline, decision_role, email_type = "work") => ({ ...c.scoreLead({ timeline, decision_role, email_type }), route: c.routeFor({ timeline, decision_role }) });
    return {
      soonResearch: one("1–3 months", "Research"), laterDecide: one("6 months +", "Decide"), noDateRecommend: one("No date", "Recommend"),
      midResearch: one("3–6 months", "Research"), laterResearch: one("6 months +", "Research", "personal"), best: one("1–3 months", "Decide"),
    };
  });
  eq(`${s.soonResearch.priority}|${s.soonResearch.route}`, "hot|calendar", "1–3 months, Research");
  eq(`${s.laterDecide.priority}|${s.laterDecide.route}`, "hot|calendar", "6 months +, Decide");
  eq(`${s.noDateRecommend.priority}|${s.noDateRecommend.route}`, "warm|follow_up", "No date, Recommend");
  eq(`${s.midResearch.priority}|${s.midResearch.route}`, "warm|follow_up", "3–6 months, Research");
  eq(`${s.laterResearch.priority}|${s.laterResearch.route}`, "nurture|follow_up", "6 months +, Research, personal email");
  eq(s.best.fit_score, 100, "1–3 months, Decide and a work email score 100");
  assert(s.laterResearch.fit_score < s.midResearch.fit_score && s.midResearch.fit_score < s.soonResearch.fit_score, "the score orders leads by timeline");
  await ctx.close();
});

await test("attribution survives a reload in the same session", async () => {
  const before = leads.length;
  const { ctx, page } = await openPage({ query: "?utm_source=newsletter&utm_campaign=nov" });
  await page.goto(`${BASE}/`);
  await page.waitForTimeout(250);
  await openForm(page);
  await fillValid(page);
  await page.click("#bf-submit");
  await page.waitForSelector("#bf-thanks");
  eq(leads.length, before + 1, "one lead");
  eq(leads[leads.length - 1].body.utm_source, "newsletter", "first-touch utm kept");
  await ctx.close();
});

await test("?briefing=open opens the discovery call form on arrival", async () => {
  const { ctx, page } = await openPage({ query: "?briefing=open" });
  await page.waitForSelector("#briefing[open]");
  eq((await page.textContent("#bf-title")).trim(), "Glad you're here.", "the discovery call form");
  await ctx.close();
});

// ---------------------------------------------------------------- footer
// Dash lifted his footer lock on 10 Dec 2026. The snapshot still guards against an accidental change: a deliberate
// one updates tests/footer.snapshot.html too.
await test("footer: matches tests/footer.snapshot.html, names the four parts, says its legal links are AgenticPM's, in the navy look Dash chose on 5 Dec 2026", async () => {
  const { ctx, page } = await openPage();
  const norm = (h) => h.replace(/&copy;/g, "©").replace(/>\s+</g, "><").replace(/\s+/g, " ").trim();
  const live = norm(await page.evaluate(() => document.querySelector(".site-footer").outerHTML));
  // Parse the snapshot in the browser too, so both sides are serialized the same way.
  const raw = fs.readFileSync(path.join(SITE, "tests", "footer.snapshot.html"), "utf8");
  const snap = norm(await page.evaluate((h) => { const t = document.createElement("template"); t.innerHTML = h.trim(); return t.content.firstElementChild.outerHTML; }, raw));
  eq(live === snap, true, "footer markup matches tests/footer.snapshot.html");
  const f = await page.evaluate(() => ({
    heads: [...document.querySelectorAll(".footer-head")].map((h) => h.textContent.trim()),
    bg: getComputedStyle(document.querySelector(".site-footer")).backgroundColor,
    cols: getComputedStyle(document.querySelector(".footer-cols")).gridTemplateColumns.split(" ").length,
    cols4: [...document.querySelectorAll(".footer-cols > div")].map((d) => [...d.querySelectorAll("a")].map((a) => a.textContent.trim()).join(",")),
  }));
  eq(f.cols4[0], "Define,Assess,Plan,Grow", "the Product links name the four parts, in hero order");
  eq(f.cols4[3], "AgenticPM Terms of Service,AgenticPM Privacy Policy,AgenticPM Trust Center", "the legal links say whose pages they open");
  eq(f.heads.join(","), "Product,Company,Get Started,Legal", "column headings");
  eq(f.bg, "rgb(17, 30, 58)", "navy background (Dash, 5 Dec 2026)");
  eq(f.cols, 4, "four link columns on desktop");
  // Issue 033 (Jason's review, comments 12 to 14): Dash's logo in its light version, the AgenticPM mark, plain icons.
  const g = await page.evaluate(() => {
    const img = document.querySelector(".footer-logo img");
    return { logo: img.getAttribute("src"), loaded: img.complete && img.naturalWidth > 0, mark: !!document.querySelector(".footer-family .apm-mark svg"),
      social: [...document.querySelectorAll(".footer-social a")].map((a) => `${a.getAttribute("aria-label")}|${a.textContent.trim()}|${a.querySelectorAll("svg").length}`) };
  });
  eq(g.logo, "brand/craftarc-logo-light.webp", "the CraftArc logo, light version for the navy");
  assert(g.loaded, "the logo loads");
  assert(g.mark, "the AgenticPM mark beside the family line");
  eq(g.social.join(","), "AgenticPM on YouTube||1,AgenticPM on LinkedIn||1,AgenticPM on X||1", "three social links as labelled icons, no text");
  await ctx.close();
});

await test("every footer link resolves: anchors on the page, pages that redirect, external links that open safely", async () => {
  const { ctx, page } = await openPage();
  const links = await page.$$eval(".site-footer a[href]", (els) => els.map((a) => ({ href: a.getAttribute("href"), target: a.target, rel: a.rel })));
  for (const l of links) {
    if (l.href.startsWith("http")) {
      assert(l.href.startsWith("https://") && l.target === "_blank" && l.rel.includes("noopener"), `external link opens safely: ${l.href}`);
    } else if (l.href.startsWith("mailto:")) {
      eq(l.href, "mailto:dash@craftarc.ai", "contact link");
    } else {
      const [file, hash] = l.href.split("#");
      const res = await fetch(`${BASE}/${file}`);
      eq(res.status, 200, `${file || "index.html"} loads`);
      if (hash && (file === "" || file === "index.html")) assert(await page.evaluate((h) => !!document.getElementById(h), hash), `#${hash} exists on the page`);
    }
  }
  await ctx.close();
});

await test("old page addresses from the footer land on the right part of the single page", async () => {
  const cases = [
    ["book-a-demo.html", (u) => u.searchParams.get("briefing") === "open"],
    ["private-equity.html", (u) => u.hash === "#video"],
    ["about.html", (u) => u.hash === "#setup"],
  ];
  for (const [p, ok] of cases) {
    const { ctx, page } = await openPage({ path: p, query: "?utm_source=footer-test" });
    await page.waitForURL((u) => !u.pathname.endsWith(".html") || u.pathname.endsWith("index.html"), { timeout: 5000 });
    const u = new URL(page.url());
    assert(ok(u), `${p} lands correctly (${page.url()})`);
    eq(u.searchParams.get("utm_source"), "footer-test", `${p} keeps campaign tags`);
    if (p === "book-a-demo.html") await page.waitForSelector("#briefing[open]");
    await ctx.close();
  }
});

// ---------------------------------------------------------------- layout, review mode, safety
await test("phones (375 and 390), tablet (820) and desktop (1440): no sideways scroll, form fits the screen", async () => {
  for (const width of [375, 390, 820, 1440]) {
    const { ctx, page } = await openPage({ viewport: { width, height: 844 } });
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    assert(sw <= width, `page is ${sw}px wide at ${width}px`);
    if (width === 390 || width === 375) {
      if (width === 390) await page.screenshot({ path: path.join(SHOTS, "mobile-full.png"), fullPage: true });
      await openForm(page);
      const box = await page.locator("#briefing").boundingBox();
      assert(box.width <= width && box.x >= 0, "form dialog fits the screen");
      const sb = await page.locator("#bf-submit").boundingBox();
      assert(sb.height >= 44, "submit button is a good tap target");
      const opts = await page.$$eval("#briefing-form label:has(input[type=radio]) > span", (els) => els.map((e) => ({ w: e.scrollWidth <= e.clientWidth + 1, h: e.getBoundingClientRect().height })));
      assert(opts.length === 7 && opts.every((o) => o.w && o.h >= 44), "every option fits its button and is a good tap target");
      eq(await page.evaluate(() => document.documentElement.scrollWidth), width, "the open form adds no sideways scroll");
    }
    await ctx.close();
  }
});

await test("review mode: visitors see no labels, and ?review shows every badge", async () => {
  // textContent, because innerText applies the badge's uppercase style.
  const visible = (page, sel) => page.$$eval(sel, (els) => els.filter((e) => getComputedStyle(e).display !== "none" && e.getClientRects().length > 0).map((e) => e.textContent.trim()));
  const pub = await openPage({ viewport: { width: 1440, height: 900 } });
  eq((await visible(pub.page, ".ph-badge")).length, 0, "no labels for visitors");
  assert((await pub.page.locator("[data-placeholder]").count()) > 0, "placeholders are still marked for the launch check");
  await pub.ctx.close();
  const rv = await openPage({ viewport: { width: 1440, height: 900 }, query: "?review" });
  const shown = await visible(rv.page, ".ph-badge");
  for (const b of ["Verify the ON Partners figure at source", "Draft", "Headline test: the "]) {
    assert(shown.some((s) => s.startsWith(b)), `review badge "${b}" visible`);
  }
  // Since issue 040 the hero plays its own product film, so it is no longer marked interim.
  assert(!shown.some((s) => s.startsWith("Interim") || s.includes("product film")), "no interim badge on the hero film");
  // No image slot is empty any more (redesign of 2 Dec 2026), so there is no slot id and brief left to show.
  eq(await rv.page.locator("[data-slot][data-placeholder]").count(), 0, "no empty image slot left to brief");
  await rv.page.locator('#distinctive [role="tab"]').nth(3).click();
  assert(await rv.page.locator("#panel-fast-growth .ph-badge").isVisible(), "Fast Growth note shown");
  await rv.page.screenshot({ path: path.join(SHOTS, "review-mode.png") });
  await rv.ctx.close();
});

await test("the page never names the client, uses no figure beyond the final copy, and shows no price", async () => {
  const raw = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const html = raw.toLowerCase();
  for (const t of ["brightstar", "bcp", "candida", "60 to 100", "350 lines", "24-month", "$35", "35,000", "$2,000", "chatgpt"]) {
    const re = new RegExp(`(?<![a-z0-9])${t.replace(/[$]/g, "\\$")}(?![a-z0-9])`);
    assert(!re.test(html), `page contains "${t}"`);
  }
  const visible = raw.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
  const money = [...visible.matchAll(/[$€£]\s?\d[\d,.]*\s?\w*/g)].map((m) => m[0].trim());
  eq(money.join(" | "), "$5B | $5 billion", "the only money figures are the final copy's $5 billion and the Proof figure $5B+ that restates it (assets under management, not a price)");
});

await test("production config.js is valid and documents how to connect leads", async () => {
  const src = fs.readFileSync(path.join(SITE, "public", "config.js"), "utf8");
  assert(src.includes("leadEndpoint") && src.includes("leadEmail"), "keys present");
  const sandbox = {};
  new Function("window", src)(sandbox);
  assert(Array.isArray(sandbox.CRAFTARC_CONFIG.personalEmailDomains), "domains list");
  assert(sandbox.CRAFTARC_CONFIG.leadEmail === "dash@craftarc.ai" || sandbox.CRAFTARC_CONFIG.leadEndpoint, "leads go somewhere");
});

await browser.close();
server.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length} passed, ${failed.length} failed`);
fs.writeFileSync(path.join(SITE, "tests", "e2e-results.json"), JSON.stringify({ run_at: new Date().toISOString(), results }, null, 1));
process.exit(failed.length ? 1 : 0);
