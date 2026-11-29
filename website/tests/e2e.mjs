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
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".txt": "text/plain", ".json": "application/json" };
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
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;

// ---------------------------------------------------------------- harness
const results = [];
async function test(name, fn) {
  try { await fn(); results.push({ name, ok: true }); console.log(`  PASS  ${name}`); }
  catch (e) { results.push({ name, ok: false, err: e.message }); console.log(`  FAIL  ${name}\n        ${e.message}`); }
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

async function fillValid(page, over = {}) {
  const v = { name: "Alex Morgan", role: "CEO", company: "Example Industrial", email: "alex.morgan@exampleindustrial.com", message: "We want a read on our top 40 leaders.", ...over };
  await page.fill("#bf-name", v.name);
  await page.fill("#bf-role", v.role);
  await page.fill("#bf-company", v.company);
  await page.fill("#bf-email", v.email);
  if (v.message) await page.fill("#bf-message", v.message);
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
const HEADLINE = "Can you show your board today how deep your bench really is?";
const visibleText = (page, sel) => page.locator(sel).first().evaluate((e) => e.innerText.replace(/\s+/g, " ").trim());

// ---------------------------------------------------------------- page
await test("page loads with no console errors, one h1 and the final copy's headline", async () => {
  const { ctx, page, errors } = await openPage();
  eq(await page.locator("h1").count(), 1, "h1 count");
  eq((await page.textContent("h1")).trim(), HEADLINE, "h1 text");
  assert(APPROVED.includes(HEADLINE), "headline is in the approved copy");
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

await test("navbar: sticky, the five section names as links that land, and Book a Briefing opens the form", async () => {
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
  eq((await page.textContent('header [data-cta="header"]')).trim(), "Book a Briefing", "header CTA wording");
  await openForm(page);
  await ctx.close();
});

await test("hero: security labels, headline, bridge line, the four parts, and both buttons in the final wording", async () => {
  const { ctx, page } = await openPage();
  const labels = await page.locator("#top p").first();
  eq((await labels.innerText()).replace(/\s+/g, " ").trim(), "SOC 2 · ISO 27001", "security labels as written");
  eq((await page.locator("#top [data-placeholder]").first().textContent()).trim(), "ISO 27001", "ISO 27001 is marked until Dash confirms it");
  const bridge = "CraftArc can, without drowning your leaders in process. Built on the methods of leading management consulting firms, its AI agent holds the dialogues, applies your standard consistently, acts as a sounding board, and looks around the corners of your data, to help you:";
  assert((await visibleText(page, "#top")).includes(bridge), "bridge line, verbatim");
  const parts = await page.$$eval("#top ul > li", (els) => els.map((li) => [...li.querySelectorAll("p")].map((p) => p.textContent.trim())));
  eq(parts.map((p) => p[0]).join(" "), "Define Assess Plan Grow", "the four parts in hero order");
  eq(parts[1][1], "Know each leader's strengths and gaps, based on evidence, not opinion.", "Assess hero line");
  eq((await page.textContent('#top [data-cta="hero"]')).trim(), "Book a Briefing", "primary button");
  eq((await page.textContent('#top [data-cta="watch"]')).trim(), "Watch the 60s Story", "secondary button");
  await page.click('#top [data-cta="hero"]');
  await page.waitForSelector("#briefing[open]");
  await ctx.close();
});

await test("hero order (Dash, 29 Nov): labels, headline, bridge line, the video slot, the four parts, then the buttons, on desktop and phone", async () => {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const { ctx, page } = await openPage({ viewport });
    const h = await page.evaluate(() => {
      const top = document.getElementById("top");
      const els = {
        labels: top.querySelector("p"), h1: top.querySelector("h1"), bridge: top.querySelector("h1 + p"),
        video: document.getElementById("video"), parts: top.querySelector('ul[aria-label="The four parts"]'), buttons: top.querySelector('[data-cta="hero"]'),
      };
      const names = Object.keys(els);
      const domOrder = names.every((k, i) => i === 0 || (els[names[i - 1]].compareDocumentPosition(els[k]) & Node.DOCUMENT_POSITION_FOLLOWING));
      const r = Object.fromEntries(names.map((k) => [k, els[k].getBoundingClientRect()]));
      const frame = r.video; // the video's frame, around the 16:9 slot
      const content = top.firstElementChild.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(top.firstElementChild).paddingLeft);
      return {
        domOrder, video: top.contains(els.video),
        y: names.map((k) => [k, Math.round(r[k].top), Math.round(r[k].bottom)]),
        frameW: frame.width, contentW: content.width - 2 * pad, h1Top: r.h1.top, bridgeBottom: r.bridge.bottom, videoTop: r.video.top,
      };
    });
    const at = `at ${viewport.width}px`;
    assert(h.video, `the video slot sits inside the hero ${at}`);
    assert(h.domOrder, `DOM order labels, h1, bridge, video, parts, buttons ${at}`);
    for (let i = 1; i < h.y.length; i++) {
      assert(h.y[i][1] >= h.y[i - 1][2] - 1, `${h.y[i][0]} sits under ${h.y[i - 1][0]} ${at} (${JSON.stringify(h.y)})`);
    }
    assert(h.frameW >= h.contentW * 0.97, `the video is close to the content width ${at} (${Math.round(h.frameW)} of ${Math.round(h.contentW)}px)`);
    if (viewport.width === 1440) {
      assert(h.h1Top > 64 && h.bridgeBottom < 900 && h.videoTop < 900 - 140, `headline, bridge line and the top of the video in the first screen (video at ${Math.round(h.videoTop)}px)`);
      await page.screenshot({ path: path.join(SHOTS, "hero-first-screen.png") });
    }
    await ctx.close();
  }
});

await test("hero video slot: 16:9 poster placeholder, Watch the 60s Story and the play button open the lightbox", async () => {
  const { ctx, page } = await openPage();
  const slot = page.locator('#video [data-slot="hero-video"]').first();
  const box = await slot.boundingBox();
  assert(Math.abs(box.width / box.height - 16 / 9) < 0.02, `16:9 frame (${(box.width / box.height).toFixed(3)})`);
  eq(await slot.getAttribute("data-placeholder"), "", "the poster is a placeholder until the film is ready");
  eq(await page.locator("#video img, main video").count(), 0, "no image or video until they are supplied");
  assert(await page.locator('[data-cta="watch-pill"]').isVisible(), "play button visible");
  eq(await page.getAttribute('[data-cta="watch-pill"]', "aria-label"), "Watch the 60s Story", "play button label");
  await page.click('#top [data-cta="watch"]');
  await page.waitForSelector("#story[open]");
  assert(await page.locator('#story [data-slot="hero-video"]').isVisible(), "lightbox shows the same poster until a film is passed");
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.getElementById("story").open);
  await page.click('[data-cta="watch-pill"]');
  await page.waitForSelector("#story[open]");
  await page.mouse.click(5, 5); // backdrop
  await page.waitForFunction(() => !document.getElementById("story").open);
  eq(await page.evaluate(() => document.activeElement.getAttribute("data-cta")), "watch-pill", "focus returns to the play button");
  await ctx.close();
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
  eq((await page.textContent("#why-now [data-placeholder]")).trim(),
    "94% of leaders say it's already changing the job (ON Partners, 2026 leadership report).", "figure marked until verified at source");
  eq(await page.locator("#why-now [data-slot], #why-now img").count(), 0, "no image in Why now");
  await page.locator("#why-now").screenshot({ path: path.join(SHOTS, "why-now-desktop.png") });
  await ctx.close();
  const phone = await openPage({ viewport: { width: 390, height: 844 } });
  const p = await cols(phone.page);
  assert(p.every((x) => x.x === p[0].x) && p[0].y < p[1].y && p[1].y < p[2].y, "stacked on phones");
  await phone.ctx.close();
});

await test("what makes us distinctive: four tabs, click and arrow keys, each tab shows four boxes (slides) of pains, solutions, tags and one outcome", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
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
    const boxes = await panel.locator("[data-box]").evaluateAll((els) => els.map((b) => ({
      pairs: b.querySelectorAll("[data-pair]").length,
      pains: b.querySelectorAll("[data-pain]").length,
      tagged: [...b.querySelectorAll("[data-solution]")].every((s) => s.querySelectorAll("[data-tag]").length >= 1),
      outcomes: b.querySelectorAll("[data-outcome]").length,
    })));
    eq(boxes.length, 4, `${ids[i]}: four boxes`);
    eq(boxes.map((b) => b.pairs).join(","), PAIRS[ids[i]].join(","), `${ids[i]}: each pain paired with its own solution`);
    assert(boxes.every((b) => b.pains === b.pairs && b.tagged && b.outcomes === 1), `${ids[i]}: every solution tagged, one outcome per box`);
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

// The slider in each tab (Dash, 29 Nov 2026): one slide per box, the outcome numbered at the top.
const sliderState = (page, id) => page.evaluate((tab) => {
  const track = document.getElementById(`outcomes-${tab}`);
  const root = track.closest("[data-slider-root]");
  const pos = root.querySelector("[data-slide-pos]");
  return {
    index: Number(root.dataset.index), left: Math.round(track.scrollLeft),
    pos: getComputedStyle(pos, "::before").content,
    prev: root.querySelector("[data-slide-prev]").getAttribute("aria-disabled"),
    next: root.querySelector("[data-slide-next]").getAttribute("aria-disabled"),
  };
}, id);
// Waits until slide i is the active one and the track has come to rest on it.
const sliderAt = (page, id, i) => page.waitForFunction(([tab, n]) => {
  const track = document.getElementById(`outcomes-${tab}`);
  const s = [...track.children];
  const want = Math.min(s[n].offsetLeft - s[0].offsetLeft, track.scrollWidth - track.clientWidth);
  return Number(track.closest("[data-slider-root]").dataset.index) === n && Math.abs(track.scrollLeft - want) < 2;
}, [id, i], { timeout: 4000 });

await test("distinctive slider: one slide per box in every tab, each led by its numbered outcome with its pairs under it, the next slide peeking in", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  for (const id of Object.keys(PAIRS)) {
    await page.locator(`#tab-${id}`).click();
    await sliderAt(page, id, 0);
    const slides = await page.$$eval(`#outcomes-${id} > li`, (els) => els.map((li) => {
      const card = li.firstElementChild;
      const head = card.firstElementChild;
      const badge = head.querySelector(".step-n");
      const hb = head.getBoundingClientRect();
      const pairs = [...li.querySelectorAll("[data-pair]")];
      return {
        box: li.hasAttribute("data-box"), n: badge && badge.dataset.n, shown: badge && getComputedStyle(badge, "::before").content,
        outcomeFirst: head.hasAttribute("data-outcome") && !!head.querySelector("h3"),
        pairsUnder: pairs.length > 0 && pairs.every((p) => p.getBoundingClientRect().top >= hb.bottom - 1),
        pairs: pairs.length, tagged: [...li.querySelectorAll("[data-solution]")].every((s) => s.querySelector("[data-tag]")),
      };
    }));
    eq(slides.length, PAIRS[id].length, `${id}: one slide per box`);
    assert(slides.every((s) => s.box), `${id}: every slide is a box`);
    eq(slides.map((s) => s.n).join(","), slides.map((_, j) => j + 1).join(","), `${id}: outcomes numbered by their place in the tab`);
    eq(slides.map((s) => s.shown).join(","), slides.map((_, j) => `"${j + 1}"`).join(","), `${id}: the number shows on each badge`);
    assert(slides.every((s) => s.outcomeFirst && s.pairsUnder), `${id}: the outcome leads each slide, with the pairs under it`);
    eq(slides.map((s) => s.pairs).join(","), PAIRS[id].join(","), `${id}: all of a box's pairs are on its slide`);
    assert(slides.every((s) => s.tagged), `${id}: every solution keeps its corner tag`);
    const st = await sliderState(page, id);
    eq(st.pos, `"1 / ${PAIRS[id].length}"`, `${id}: the position count starts at 1`);
    eq(`${st.prev},${st.next}`, "true,false", `${id}: at slide 1 only Next is active`);
    const peek = await page.evaluate((tab) => {
      const track = document.getElementById(`outcomes-${tab}`).getBoundingClientRect();
      const second = document.querySelector(`#outcomes-${tab} > li:nth-child(2)`).getBoundingClientRect();
      return { visible: Math.round(track.right - second.left), width: Math.round(second.width) };
    }, id);
    assert(peek.visible >= 60 && peek.visible < peek.width / 2, `${id}: the next slide peeks in at the edge (${peek.visible}px of ${peek.width}px)`);
  }
  await ctx.close();
});

await test("distinctive slider: Next and Previous move one slide, arrow keys work on the focused track, the count follows, and a tab switch resets to slide 1", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  const id = "professional-services";
  const root = `#panel-${id} [data-slider-root]`;
  eq(await page.getAttribute(`${root} [data-slide-next]`, "aria-label"), "Next outcome", "Next button label");
  eq(await page.getAttribute(`${root} [data-slide-prev]`, "aria-label"), "Previous outcome", "Previous button label");
  eq(await page.getAttribute(`${root} [data-slide-next]`, "aria-controls"), `outcomes-${id}`, "the buttons control the track");
  await page.click(`${root} [data-slide-next]`);
  await sliderAt(page, id, 1);
  eq((await sliderState(page, id)).pos, '"2 / 4"', "Next moves to slide 2");
  await page.click(`${root} [data-slide-next]`);
  await sliderAt(page, id, 2);
  await page.click(`${root} [data-slide-prev]`);
  await sliderAt(page, id, 1);
  eq((await sliderState(page, id)).pos, '"2 / 4"', "Previous moves back one slide");
  await page.focus(`#outcomes-${id}`);
  await page.keyboard.press("ArrowRight");
  await sliderAt(page, id, 2);
  await page.keyboard.press("ArrowRight");
  await sliderAt(page, id, 3);
  let st = await sliderState(page, id);
  eq(st.pos, '"4 / 4"', "ArrowRight reaches the last slide");
  eq(`${st.prev},${st.next}`, "false,true", "at the last slide only Previous is active");
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(300);
  eq((await sliderState(page, id)).index, 3, "ArrowRight stops at the last slide");
  await page.keyboard.press("ArrowLeft");
  await sliderAt(page, id, 2);
  await page.keyboard.press("Home");
  await sliderAt(page, id, 0);
  await page.keyboard.press("End");
  await sliderAt(page, id, 3);
  // Scrolling the track, as a swipe does, moves the count too.
  await page.evaluate((tab) => { const t = document.getElementById(`outcomes-${tab}`); const s = [...t.children]; t.scrollTo({ left: s[1].offsetLeft - s[0].offsetLeft, behavior: "instant" }); }, id);
  await sliderAt(page, id, 1);
  // Tab order: tab, then Previous and Next, then the track.
  await page.focus(`#tab-${id}`);
  await page.keyboard.press("Tab");
  eq(await page.evaluate(() => document.activeElement.hasAttribute("data-slide-prev")), true, "Previous follows the tab in the tab order");
  await page.keyboard.press("Tab");
  eq(await page.evaluate(() => document.activeElement.hasAttribute("data-slide-next")), true, "then Next");
  await page.keyboard.press("Tab");
  eq(await page.evaluate(() => document.activeElement.id), `outcomes-${id}`, "then the track");
  await page.click(`${root} [data-slide-next]`);
  await sliderAt(page, id, 2);
  await page.locator(`#panel-${id}`).screenshot({ path: path.join(SHOTS, "distinctive-slider-desktop.png") });
  await page.click("#tab-global-teams");
  await sliderAt(page, "global-teams", 0);
  await page.click("#panel-global-teams [data-slide-next]");
  await sliderAt(page, "global-teams", 1);
  await page.click(`#tab-${id}`);
  await sliderAt(page, id, 0);
  st = await sliderState(page, id);
  eq(`${st.index},${st.left},${st.pos}`, '0,0,"1 / 4"', "switching back to a tab starts it at slide 1");
  await page.click("#tab-global-teams");
  await sliderAt(page, "global-teams", 0);
  eq((await sliderState(page, "global-teams")).left, 0, "and the other tab starts at slide 1 too");
  await ctx.close();
});

await test("distinctive slider on a phone: the track scrolls sideways inside itself, never the page, and the slide in view sets the height", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 390, height: 844 } });
  const id = "global-teams";
  await page.click(`#tab-${id}`);
  await page.locator(`#outcomes-${id}`).scrollIntoViewIfNeeded();
  const fit = () => page.evaluate((tab) => {
    const t = document.getElementById(`outcomes-${tab}`);
    const li = t.children[Number(t.closest("[data-slider-root]").dataset.index)];
    return Math.abs(t.getBoundingClientRect().height - (li.getBoundingClientRect().height + 24)) < 3;
  }, id);
  await page.waitForTimeout(450);
  assert(await fit(), "the track is as tall as slide 1");
  for (let i = 1; i < PAIRS[id].length; i++) {
    await page.click(`#panel-${id} [data-slide-next]`);
    await sliderAt(page, id, i);
    eq(await page.evaluate(() => document.documentElement.scrollWidth), 390, `no sideways page scroll at slide ${i + 1}`);
  }
  await page.waitForTimeout(450);
  assert(await fit(), "the track is as tall as the last slide");
  const card = await page.locator(`#outcomes-${id} > li:last-child`).boundingBox();
  assert(card.x >= 0 && card.x + card.width <= 390, "the last slide fits the screen");
  await page.locator(`#panel-${id}`).screenshot({ path: path.join(SHOTS, "distinctive-slider-phone.png") });
  await ctx.close();
});

await test("part tags and part links share one neutral style, told apart by name and icon, never by a status color", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  const chips = await page.evaluate(() => [...document.querySelectorAll("#distinctive [data-tag], #how [data-part-link]")].map((el) => {
    const s = getComputedStyle(el);
    return { part: el.dataset.tag || el.dataset.partLink, look: `${s.color}|${s.backgroundColor}|${s.boxShadow}`, icon: el.querySelector("svg")?.getAttribute("class") || "" };
  }));
  const tags = chips.filter((c) => c.look && c.part);
  eq(new Set(chips.slice(0, -4).map((c) => c.look)).size, 1, "every corner tag has the same style");
  eq(new Set(chips.slice(-4).map((c) => c.look)).size, 1, "the four part links share one style");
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

await test("proof: context, what they tried, seven experience points with icons, the commitment set large, and the #setup anchor", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  const h3 = await page.$$eval("#proof h3", (els) => els.map((e) => e.textContent.trim()));
  eq(h3.join(" | "), "Context. | What they tried. | The CraftArc experience. | The commitment.", "proof blocks");
  const points = await page.$$eval("#proof [data-point]", (els) => els.map((e) => !!e.querySelector("svg")));
  eq(points.length, 7, "seven points");
  assert(points.every(Boolean), "each point has a line icon");
  const big = page.locator("#proof p", { hasText: /^A four-year commitment\.$/ });
  assert(parseFloat(await big.evaluate((e) => getComputedStyle(e).fontSize)) >= 48, "A four-year commitment. is set large");
  eq(await page.locator("#proof #setup").count(), 1, "#setup anchor sits on Proof (footer About link)");
  eq(await page.locator("#proof [data-slot], #distinctive [data-slot]").count(), 0, "no image slots in What makes us distinctive or Proof");
  await ctx.close();
});

await test("how it works: four parts with their hero lines, 21 steps, and every step keeps its own image slot id", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  const parts = await page.$$eval("#how [data-part]", (els) => els.map((e) => ({ name: e.dataset.part, line: e.querySelector("header p").textContent.trim(), steps: e.querySelectorAll("li[data-step]").length })));
  eq(parts.map((p) => p.name).join(" "), "Define Assess Plan Grow", "parts in hero order");
  eq(parts[0].line, "Set one clear standard for what great looks like at every level.", "Define opens with its hero line");
  eq(parts.map((p) => p.steps).join(","), Object.values(STEPS).join(","), "6, 7, 4 and 4 steps");
  const stepIds = Object.entries(STEPS).flatMap(([p, n]) => Array.from({ length: n }, (_, i) => `how-${p.toLowerCase()}-${i + 1}`));
  eq(stepIds.length, 21, "21 step slots");
  for (const id of stepIds) {
    eq(await page.locator(`li#${id}[data-step="${id}"]`).count(), 1, `step ${id}`);
    assert((await page.locator(`[data-slot="${id}"]`).count()) >= 1, `slot ${id} exists`);
    assert(SLOT_IDS.includes(id), `${id} is in the registry`);
  }
  for (const [anchor, part] of [["review-cycle", "how-assess"], ["cockpit", "how-plan"], ["development-arc", "how-grow"]]) {
    eq(await page.locator(`#${part} #${anchor}`).count(), 1, `footer anchor #${anchor} sits on ${part}`);
  }
  await ctx.close();
});

await test("how it works: the sticky panel shows the active step's slot, changing on click, on the panel buttons and on scroll", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  const activeSlot = (part) => page.evaluate((p) => {
    const on = [...document.querySelectorAll(`[data-panel="${p}"] [data-panel-slot]`)].filter((e) => e.dataset.active === "true");
    return on.map((e) => e.dataset.panelSlot).join(",") + "|" + (on[0] ? Math.round(parseFloat(getComputedStyle(on[0]).opacity)) : "");
  }, part);
  eq(await activeSlot("Define"), "how-define-1|1", "step 1 shown first");
  assert(await page.locator('[data-panel="Define"]').isVisible(), "panel visible at desktop");
  await page.locator("#how-define-3").click();
  await page.waitForTimeout(600);
  eq(await activeSlot("Define"), "how-define-3|1", "click selects step 3");
  eq(await page.getAttribute("#how-define-3", "aria-current"), "step", "the step is marked current");
  eq(await page.locator('[data-panel="Define"] [data-panel-slot="how-define-3"] [data-slot="how-define-3"]').count(), 1, "the panel shows that step's own slot");
  await page.locator('[data-panel="Assess"] button').nth(4).click();
  await page.waitForTimeout(600);
  eq(await activeSlot("Assess"), "how-assess-5|1", "panel button selects Assess step 5");
  await page.evaluate(() => document.getElementById("how-grow-3").scrollIntoView({ block: "center" }));
  await page.waitForFunction(() => document.querySelector('[data-part="Grow"]').dataset.activeStep === "how-grow-3", null, { timeout: 4000 });
  await page.waitForTimeout(500);
  eq(await page.getAttribute('[data-part="Grow"]', "data-active-step"), "how-grow-3", "scrolling to step 3 keeps step 3 active");
  eq(await activeSlot("Grow"), "how-grow-3|1", "the panel shows step 3's slot");
  await page.evaluate(() => document.getElementById("how-grow-1").scrollIntoView({ block: "center" }));
  await page.waitForFunction(() => document.querySelector('[data-part="Grow"]').dataset.activeStep === "how-grow-1", null, { timeout: 4000 });
  await page.evaluate(() => document.getElementById("how-grow-3").scrollIntoView({ block: "center" }));
  await page.waitForFunction(() => document.querySelector('[data-part="Grow"]').dataset.activeStep === "how-grow-3", null, { timeout: 4000 });
  await page.waitForTimeout(700);
  const top = await page.locator('[data-panel="Grow"]').evaluate((e) => e.getBoundingClientRect().top);
  assert(top >= 60 && top <= 140, `the panel sticks under the header while scrolling (${top}px)`);
  await page.screenshot({ path: path.join(SHOTS, "how-it-works-desktop.png") });
  await ctx.close();
});

await test("how it works on a phone: each step shows its own slot under its text, and the sticky panel is hidden", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 390, height: 844 } });
  assert(!(await page.locator('[data-panel="Define"]').isVisible()), "panel hidden on phones");
  for (const id of ["how-define-1", "how-assess-7", "how-plan-2", "how-grow-4"]) {
    const inline = page.locator(`li#${id} [data-slot="${id}"]`);
    await inline.scrollIntoViewIfNeeded();
    assert(await inline.isVisible(), `${id} slot inline under its step`);
    const [t, s] = await Promise.all([page.locator(`li#${id} p`).boundingBox(), inline.boundingBox()]);
    assert(s.y >= t.y + t.height - 1, `${id} slot sits under its text`);
  }
  await ctx.close();
});

await test("trust: the headline, the five questions as an accordion (first open, more than one open, aria-expanded), one image slot beside it and the #faq anchor", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  eq((await page.textContent("#trust h2")).trim(), "Built for trust, not automation.", "headline");
  const rows = await page.$$eval("#trust [data-qa] h3 > button", (els) => els.map((b) => {
    const panel = document.getElementById(b.getAttribute("aria-controls"));
    return { q: b.textContent.trim(), type: b.type, expanded: b.getAttribute("aria-expanded"), icon: !!b.querySelector("svg"),
      panel: !!panel, labelled: panel && panel.getAttribute("aria-labelledby") === b.id, answer: panel ? panel.textContent.trim() : "" };
  }));
  eq(rows.map((r) => r.q).join(" | "), "Who makes the call? | Is it fair? | Where does our data go? | What happens to what I say? | Will people know AI is involved?", "five questions, in order, each a button");
  assert(rows.every((r) => r.type === "button" && r.icon && r.panel && r.labelled), "real buttons with a plus icon, aria-controls their answer, which is labelled by its question");
  assert(rows.every((r) => r.answer.length > 150), "every answer is on the page, open or closed");
  assert(rows[0].answer.startsWith("People do, always."), "people make the call");
  eq(rows.map((r) => r.expanded).join(","), "true,false,false,false,false", "the first question is open on arrival");
  const answerShown = (i) => page.locator(`#trust-a-${i}`).isVisible();
  const iconTurned = (i) => page.locator(`#trust-q-${i} > span[aria-hidden="true"]`).evaluate((e) => {
    const s = getComputedStyle(e);
    return (s.rotate && s.rotate !== "none" && s.rotate !== "0deg") || s.transform !== "none";
  });
  assert(await answerShown(0) && !(await answerShown(1)), "only the first answer shows at first");
  assert(await iconTurned(0) && !(await iconTurned(1)), "the open question's plus turns into an x");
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
  eq(await page.locator('#trust [data-slot="trust"]').count(), 1, "one image slot");
  const [img, acc] = await Promise.all([page.locator('#trust [data-slot="trust"]').boundingBox(), page.locator("#trust [data-accordion]").boundingBox()]);
  assert(img.x + img.width <= acc.x && img.y < acc.y + acc.height, "the image sits beside the accordion on desktop");
  eq(await page.locator("#trust #faq").count(), 1, "#faq anchor (footer FAQ link)");
  await page.locator("#trust").screenshot({ path: path.join(SHOTS, "trust-desktop.png") });
  await ctx.close();
  const phone = await openPage({ viewport: { width: 390, height: 844 } });
  const [pi, pa] = await Promise.all([phone.page.locator('#trust [data-slot="trust"]').boundingBox(), phone.page.locator("#trust [data-accordion]").boundingBox()]);
  assert(pi.y + pi.height <= pa.y && Math.abs(pi.x - pa.x) < 2, "on phones the image stacks above the accordion");
  await phone.ctx.close();
});

await test("image slots: every registry slot is on the page, empty slots are calm frames with no visitor text", async () => {
  const { ctx, page } = await openPage({ viewport: { width: 1440, height: 900 } });
  eq(SLOT_IDS.length, 23, "23 slots: hero, trust and 21 steps (Why now has no image since issue 018)");
  assert(!SLOT_IDS.includes("why-now"), "no why-now slot in the registry");
  for (const id of SLOT_IDS) assert((await page.locator(`[data-slot="${id}"]`).count()) >= 1, `${id} on the page`);
  const empty = await page.$$eval("[data-slot][data-placeholder]", (els) => els.map((e) => {
    const copy = e.cloneNode(true);
    copy.querySelectorAll(".ph-badge").forEach((b) => b.remove());
    return { text: copy.textContent.trim(), badgesHidden: [...e.querySelectorAll(".ph-badge")].every((b) => getComputedStyle(b).display === "none"), img: !!e.querySelector("img") };
  }));
  assert(empty.every((e) => e.text === "" && e.badgesHidden && !e.img), "empty frames show no text and no image to visitors");
  await ctx.close();
});

// ---------------------------------------------------------------- briefing form
await test("briefing form: accessible dialog, focus on the first field, Escape closes and returns focus", async () => {
  const { ctx, page } = await openPage();
  await page.focus('#top [data-cta="hero"]');
  await page.keyboard.press("Enter");
  await page.waitForSelector("#briefing[open]");
  eq(await page.getAttribute("#briefing", "aria-modal"), "true", "aria-modal");
  assert(await page.getAttribute("#briefing", "aria-labelledby"), "labelled");
  await page.waitForFunction(() => document.activeElement && document.activeElement.id === "bf-name");
  const unlabeled = await page.evaluate(() => [...document.querySelectorAll("#briefing-form input, #briefing-form textarea")]
    .filter((el) => !document.querySelector(`label[for="${el.id}"]`)).map((el) => el.id));
  eq(unlabeled.length, 0, `unlabeled fields ${unlabeled.join(", ")}`);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.getElementById("briefing").open);
  eq(await page.evaluate(() => document.activeElement.getAttribute("data-cta")), "hero", "focus returns to the button that opened it");
  await ctx.close();
});

await test("briefing form: empty submit shows every required error, focuses the first, sends nothing", async () => {
  const before = leads.length;
  const { ctx, page } = await openPage();
  await openForm(page);
  await page.click("#bf-submit");
  for (const id of ["name", "role", "company", "email"]) {
    assert(await page.locator(`#bf-${id}-err`).isVisible(), `${id} error visible`);
    eq(await page.getAttribute(`#bf-${id}`, "aria-invalid"), "true", `${id} aria-invalid`);
  }
  eq(await page.evaluate(() => document.activeElement.id), "bf-name", "focus on first invalid field");
  assert((await page.textContent("#bf-status")).includes("check"), "status explains the problem");
  eq(leads.length, before, "no lead sent");
  await page.screenshot({ path: path.join(SHOTS, "form-errors.png") });
  await ctx.close();
});

await test("briefing form: valid submission posts the lead, scores it and thanks the visitor", async () => {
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
  for (const k of ["name", "role", "company", "email", "message"]) eq(b[k], v[k], `field ${k}`);
  eq(b.email_type, "work", "email type");
  eq(b.priority, "hot", "a CEO with a work email is a hot lead");
  eq(b.utm_source, "linkedin", "utm_source");
  eq(b.li_fat_id, "abc123", "li_fat_id");
  eq(b.source, "craftarc-website", "source");
  assert(!("company_website" in b), "honeypot not sent");
  assert(!Number.isNaN(Date.parse(b.submitted_at)), "timestamp");
  eq(await page.evaluate(() => document.activeElement.id), "bf-thanks", "focus moves to the thank-you");
  const events = await page.evaluate(() => (window.dataLayer || []).map((e) => e.event));
  assert(events.includes("lead_submitted") && events.includes("cta_click"), "analytics events pushed");
  await page.screenshot({ path: path.join(SHOTS, "form-thanks.png") });
  await ctx.close();
});

await test("briefing form: bad email is rejected, and fixing it clears the error", async () => {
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

await test("briefing form: honeypot filled by a bot sends nothing but looks successful", async () => {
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

await test("briefing form: double click sends one lead only", async () => {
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

await test("briefing form: server error keeps the input, explains, and a retry succeeds", async () => {
  const before = leads.length;
  const { ctx, page } = await openPage();
  await openForm(page);
  await fillValid(page);
  failNext = 1;
  await page.click("#bf-submit");
  await page.waitForFunction(() => document.getElementById("bf-status").textContent.includes("not sent"));
  eq(await page.inputValue("#bf-name"), "Alex Morgan", "input kept");
  eq((await page.textContent("#bf-submit")).trim(), "Request my briefing", "button label restored");
  await page.click("#bf-submit");
  await page.waitForSelector("#bf-thanks");
  eq(leads.length, before + 1, "retry stored the lead");
  await ctx.close();
});

await test("briefing form: network failure offers the fallback email", async () => {
  const { ctx, page } = await openPage({ config: TEST_CONFIG({ leadEndpoint: "http://127.0.0.1:9/api/lead", leadEmail: "demo@example.com" }) });
  await openForm(page);
  await fillValid(page);
  await page.click("#bf-submit");
  await page.waitForFunction(() => document.getElementById("bf-status").textContent.includes("demo@example.com"));
  assert(await page.locator("#briefing-form").isVisible(), "form still visible");
  await ctx.close();
});

await test("briefing form: with only an email configured it opens a filled-in email", async () => {
  const { ctx, page } = await openPage({ config: TEST_CONFIG({ leadEndpoint: "", leadEmail: "demo@example.com" }) });
  await page.evaluate(() => { window.__craftarcNavigate = (h) => { window.__lastMailto = h; }; });
  await openForm(page);
  await fillValid(page);
  await page.click("#bf-submit");
  await page.waitForSelector("#bf-thanks");
  const url = await page.evaluate(() => window.__lastMailto || "");
  assert(url.startsWith("mailto:demo%40example.com"), `mailto opened: ${url.slice(0, 60)}`);
  assert(decodeURIComponent(url).includes("Example Industrial"), "mail has the lead details");
  assert((await page.textContent("#bf-thanks")).includes("press send"), "asks the visitor to press send");
  await ctx.close();
});

await test("briefing form: with no endpoint and no email it fails loudly, never silently", async () => {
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

await test("lead scoring favors business leaders over HR, and personal email scores lower", async () => {
  const { ctx, page } = await openPage();
  const s = await page.evaluate(() => ({
    ceo: window.__craftarc.scoreLead({ role: "Chief Executive Officer", email_type: "work", message: "", company: "Acme", email: "a@acme.com" }),
    hr: window.__craftarc.scoreLead({ role: "HR Manager", email_type: "personal", message: "", company: "Acme", email: "a@gmail.com" }),
  }));
  eq(s.ceo.priority, "hot", "CEO, work email");
  eq(s.hr.priority, "nurture", "HR, personal email");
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

await test("?briefing=open opens the form on arrival", async () => {
  const { ctx, page } = await openPage({ query: "?briefing=open" });
  await page.waitForSelector("#briefing[open]");
  await ctx.close();
});

// ---------------------------------------------------------------- footer (Dash: never change it)
await test("footer is byte-for-byte the footer the site had before the rebuild", async () => {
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
  }));
  eq(f.heads.join(","), "Product,Company,Get Started,Legal", "column headings");
  eq(f.bg, "rgb(241, 245, 249)", "light slate background");
  eq(f.cols, 4, "four link columns on desktop");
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
    if (width === 390) {
      await page.screenshot({ path: path.join(SHOTS, "mobile-full.png"), fullPage: true });
      await openForm(page);
      const box = await page.locator("#briefing").boundingBox();
      assert(box.width <= width && box.x >= 0, "form dialog fits the screen");
      const sb = await page.locator("#bf-submit").boundingBox();
      assert(sb.height >= 44, "submit button is a good tap target");
    }
    await ctx.close();
  }
});

await test("review mode: visitors see no labels, ?review shows every badge and each image slot's id and brief", async () => {
  // textContent, because innerText applies the badge's uppercase style.
  const visible = (page, sel) => page.$$eval(sel, (els) => els.filter((e) => getComputedStyle(e).display !== "none" && e.getClientRects().length > 0).map((e) => e.textContent.trim()));
  const pub = await openPage({ viewport: { width: 1440, height: 900 } });
  eq((await visible(pub.page, ".ph-badge")).length, 0, "no labels for visitors");
  assert((await pub.page.locator("[data-placeholder]").count()) > 0, "placeholders are still marked for the launch check");
  await pub.ctx.close();
  const rv = await openPage({ viewport: { width: 1440, height: 900 }, query: "?review" });
  const shown = await visible(rv.page, ".ph-badge");
  for (const b of ["Confirm ISO 27001", "Verify the ON Partners figure at source", "Draft", "Placeholder: the 60-second film plays here when it is ready"]) {
    assert(shown.some((s) => s.startsWith(b)), `review badge "${b}" visible`);
  }
  const slotBadge = await visible(rv.page, '#trust [data-slot="trust"] .ph-badge');
  assert(slotBadge.length === 1 && slotBadge[0].includes("trust") && slotBadge[0].includes("approving an assessment"), `slot id and brief shown (${slotBadge[0]})`);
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
  eq(money.join(" | "), "$5 billion", "the only money figure is the final copy's $5 billion (assets under management, not a price)");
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
