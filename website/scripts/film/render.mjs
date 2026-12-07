// Renders a product film for How it works to video (ARC Visual System, Draft 5, section 10).
// It bundles the film's scene with the site's compiled styles and fonts, opens it in the pre-installed Chromium at
// 1920 x 1080, draws every frame at its exact film time, and encodes the frames with ffmpeg (H.264, 30 fps). Then it
// lays the CraftArc Agent's voice lines (from scripts/film/make_voice.py) on their cues, and writes the poster and the
// captions. Everything runs on this machine.
// Run from website/ after `npm run build` and make_voice.py:
//   node scripts/film/render.mjs assess-1              the video, poster and captions in public/films/
//   node scripts/film/render.mjs assess-1 --still 0,5000,12000   review frames in .film/<id>/
import { build } from "esbuild";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Playwright is the machine's pre-installed copy (found through NODE_PATH), as in the tests.
const { chromium } = createRequire(import.meta.url)("playwright");
const SITE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(SITE, "out");
const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith("--")) ?? "assess-1";
const stillArg = args.includes("--still") ? args[args.indexOf("--still") + 1] : null;
const WORK = join(SITE, ".film", id);
const PUBLIC = join(SITE, "public", "films");
mkdirSync(WORK, { recursive: true });
mkdirSync(PUBLIC, { recursive: true });

if (!existsSync(join(OUT, "index.html"))) {
  console.error("No build found: run `npm run build` first.");
  process.exit(1);
}

// The site's compiled CSS (the kit's styles and the fonts), the font variables on <html>, and the film frame's CSS.
const index = readFileSync(join(OUT, "index.html"), "utf8");
const htmlClass = (index.match(/<html[^>]*class="([^"]+)"/) || [])[1] || "";
const cssFiles = [...index.matchAll(/<link rel="stylesheet" href="(\/_next\/static\/css\/[^"]+)"/g)].map((m) => m[1]);
let css = cssFiles.map((f) => readFileSync(join(OUT, f), "utf8")).join("\n");
css = css.replace(/url\((\/_next\/static\/media\/[^)]+\.woff2)\)/g, (_, f) =>
  `url(data:font/woff2;base64,${readFileSync(join(OUT, f)).toString("base64")})`);
const filmCss = readFileSync(join(SITE, "src", "components", "kit", "film", "film.css"), "utf8");

const bundle = await build({
  entryPoints: [join(SITE, "scripts", "film", "entry.tsx")],
  bundle: true, write: false, format: "iife", target: "es2020", jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  alias: { "@": join(SITE, "src") },
  logLevel: "error",
});
// Brand images (the CraftArc logo) are embedded, because the page is opened from a file.
const js = bundle.outputFiles[0].text.replace(/"\/brand\/([\w.-]+\.webp)"/g, (_, f) =>
  `"data:image/webp;base64,${readFileSync(join(SITE, "public", "brand", f)).toString("base64")}"`);
const page = `<!doctype html><html lang="en-US" class="${htmlClass}"><head><meta charset="utf-8">
<style>${css}\n${filmCss}\nhtml, body { margin: 0; background: #eef2f7; }</style></head>
<body><div id="film-root"></div><script>window.FILM_ID = ${JSON.stringify(id)};</script>
<script>${js.replaceAll("</script", "<\\/script")}</script></body></html>`;
const pageFile = join(WORK, "page.html");
writeFileSync(pageFile, page);

const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const errors = [];
tab.on("pageerror", (e) => errors.push(String(e)));
tab.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
await tab.goto(pathToFileURL(pageFile).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
if (errors.length) { console.error(errors.join("\n")); await browser.close(); process.exit(1); }
const info = await tab.evaluate(() => ({ total: window.film.total, fps: window.film.fps, vtt: window.film.vtt, cues: window.film.cues, beats: window.film.beats }));
writeFileSync(join(WORK, "timeline.json"), JSON.stringify(info, null, 2));

const frameAt = async (t, file, quality = 95) => {
  await tab.evaluate((ms) => window.film.setT(ms), t);
  return tab.screenshot({ type: "jpeg", quality, path: file });
};

if (stillArg) {
  // Frames must be drawn in order, so the animations' start times are right: step through to each review time.
  const stills = stillArg.split(",").map(Number).sort((a, b) => a - b);
  let t = 0;
  for (const s of stills) {
    for (; t < s; t += 1000 / info.fps) await tab.evaluate((ms) => window.film.setT(ms), t);
    await frameAt(s, join(WORK, `still-${String(s).padStart(6, "0")}.jpg`), 90);
    console.log(`still ${s}ms`);
  }
  await browser.close();
  process.exit(0);
}

// The silent video: every frame, in order, piped to ffmpeg.
const frames = Math.ceil((info.total / 1000) * info.fps);
const silent = join(WORK, "silent.mp4");
const enc = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(info.fps), "-i", "-",
  "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", "-r", String(info.fps), silent], { stdio: ["pipe", "inherit", "inherit"] });
const started = Date.now();
for (let n = 0; n < frames; n++) {
  const t = (n * 1000) / info.fps;
  const jpg = await frameAt(t, undefined);
  if (!enc.stdin.write(jpg)) await new Promise((r) => enc.stdin.once("drain", r));
  if (n === Math.round(1000 / info.fps)) await frameAt(t, join(PUBLIC, `${id}.jpg`), 85);
  if (n % 150 === 0) console.log(`frame ${n}/${frames} (${((Date.now() - started) / 1000).toFixed(0)}s)`);
}
enc.stdin.end();
await new Promise((r, j) => enc.on("close", (c) => (c === 0 ? r() : j(new Error(`ffmpeg exited ${c}`)))));
await browser.close();

// The voice: each agent line on its cue, mixed into one track as long as the video.
const voiceDir = join(SITE, ".film", "voice", id);
const inputs = info.cues.flatMap((c) => ["-i", join(voiceDir, `${c.id}.wav`)]);
const delays = info.cues.map((c, i) => `[${i + 1}:a]aresample=48000,adelay=${c.start}|${c.start}[a${i}]`).join(";");
const mix = `${delays};${info.cues.map((_, i) => `[a${i}]`).join("")}amix=inputs=${info.cues.length}:normalize=0,apad,atrim=0:${(frames / info.fps).toFixed(3)}[voice]`;
const final = join(PUBLIC, `${id}.mp4`);
await new Promise((r, j) => {
  const p = spawn("ffmpeg", ["-y", "-loglevel", "error", "-i", silent, ...inputs, "-filter_complex", mix, "-map", "0:v", "-map", "[voice]",
    "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-ac", "1", "-movflags", "+faststart", final], { stdio: "inherit" });
  p.on("close", (c) => (c === 0 ? r() : j(new Error(`ffmpeg exited ${c}`))));
});
writeFileSync(join(PUBLIC, `${id}.vtt`), info.vtt);
console.log(`${id}: ${frames} frames, ${(info.total / 1000).toFixed(1)}s, ${(statSync(final).size / 1e6).toFixed(1)} MB in ${((Date.now() - started) / 1000).toFixed(0)}s`);
