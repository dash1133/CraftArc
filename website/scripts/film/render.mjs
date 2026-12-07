// Renders a product film for How it works to video (ARC Visual System, Draft 5, section 10).
// It bundles the film's scene with the site's compiled styles and fonts, opens it in the pre-installed Chromium at
// 1920 x 1080, draws every frame at its exact film time, and encodes the frames with ffmpeg (H.264, 30 fps). Then it
// lays the CraftArc Agent's voice lines (from scripts/film/make_voice.py) on their cues, and writes the poster and the
// captions. Everything runs on this machine.
// Run from website/ after `npm run build` and make_voice.py:
//   node scripts/film/render.mjs assess-1              the video, poster and captions in public/films/
//   node scripts/film/render.mjs assess-1 --still 0,5000,12000   review frames in .film/<id>/
//   node scripts/film/render.mjs assess-1 --sheet 9    a contact sheet of 9 frames in .film/<id>/sheet.jpg
// The scene is src/components/kit/film/scenes/<id>.tsx (default export, its timeline as `tl`, and optionally `poster`, the
// film time of its poster), and an optional
// scenes/<id>.css holds styles only that scene needs.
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
let stillArg = args.includes("--still") ? args[args.indexOf("--still") + 1] : null;
const sheetN = args.includes("--sheet") ? Number(args[args.indexOf("--sheet") + 1]) : 0;
const SCENES = join(SITE, "src", "components", "kit", "film", "scenes");
if (!existsSync(join(SCENES, `${id}.tsx`))) {
  console.error(`No scene for ${id}: expected src/components/kit/film/scenes/${id}.tsx`);
  process.exit(1);
}
const WORK = join(SITE, ".film", id);
// H.264 quality: 23 keeps text sharp (51 dB against 20 on the pilot) at about two thirds of the size, so 21 films stay
// small enough to serve. The pilot was rendered at 20.
const CRF = 23;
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
const sceneCss = join(SCENES, `${id}.css`);
const filmCss = readFileSync(join(SITE, "src", "components", "kit", "film", "film.css"), "utf8") +
  (existsSync(sceneCss) ? `\n${readFileSync(sceneCss, "utf8")}` : "");

const bundle = await build({
  stdin: {
    contents: `import * as film from "@/components/kit/film/scenes/${id}";\nimport { mountFilm } from "./mount";\nmountFilm(film.default, film.tl, film.poster);\n`,
    resolveDir: join(SITE, "scripts", "film"), sourcefile: `film-${id}.tsx`, loader: "tsx",
  },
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
<body><div id="film-root"></div>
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
const info = await tab.evaluate(() => ({ total: window.film.total, fps: window.film.fps, poster: window.film.poster, vtt: window.film.vtt, cues: window.film.cues, beats: window.film.beats }));
writeFileSync(join(WORK, "timeline.json"), JSON.stringify(info, null, 2));

const frameAt = async (t, file, quality = 95) => {
  await tab.evaluate((ms) => window.film.setT(ms), t);
  return tab.screenshot({ type: "jpeg", quality, path: file });
};

if (sheetN) stillArg = Array.from({ length: sheetN }, (_, i) => Math.round(((i + 0.5) * info.total) / sheetN)).join(",");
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
  if (sheetN) {
    // The stills tiled three across at a third of their size, each labelled with its time, for a quick review.
    const files = stills.map((s) => join(WORK, `still-${String(s).padStart(6, "0")}.jpg`));
    const rows = Math.ceil(files.length / 3);
    const lab = stills.map((s, i) => `[${i}:v]scale=640:360,drawbox=x=0:y=0:w=150:h=34:color=black@0.6:t=fill,drawtext=text='${(s / 1000).toFixed(1)}s':x=10:y=6:fontsize=22:fontcolor=white[v${i}]`).join(";");
    const layout = files.map((_, i) => `${(i % 3) * 640}_${Math.floor(i / 3) * 360}`).join("|");
    await new Promise((r, j) => {
      const p = spawn("ffmpeg", ["-y", "-loglevel", "error", ...files.flatMap((f) => ["-i", f]), "-filter_complex",
        `${lab};${files.map((_, i) => `[v${i}]`).join("")}xstack=inputs=${files.length}:layout=${layout}:fill=white,pad=1920:${rows * 360}`,
        "-frames:v", "1", "-q:v", "3", join(WORK, "sheet.jpg")], { stdio: "inherit" });
      p.on("close", (c) => (c === 0 ? r() : j(new Error(`ffmpeg exited ${c}`))));
    });
    console.log(`sheet: ${join(WORK, "sheet.jpg")}`);
  }
  process.exit(0);
}

// The silent video: every frame, in order, piped to ffmpeg.
const frames = Math.ceil((info.total / 1000) * info.fps);
const silent = join(WORK, "silent.mp4");
const enc = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(info.fps), "-i", "-",
  "-c:v", "libx264", "-preset", "slow", "-crf", String(CRF), "-pix_fmt", "yuv420p", "-r", String(info.fps), silent], { stdio: ["pipe", "inherit", "inherit"] });
const started = Date.now();
for (let n = 0; n < frames; n++) {
  const t = (n * 1000) / info.fps;
  const jpg = await frameAt(t, undefined);
  if (!enc.stdin.write(jpg)) await new Promise((r) => enc.stdin.once("drain", r));
  // the poster: 1 second in, or the time the scene names (a concept film's finished diagram)
  if (n === Math.round((info.poster / 1000) * info.fps)) await frameAt(t, join(PUBLIC, `${id}.jpg`), 85);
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
    "-c:v", "copy", "-c:a", "aac", "-b:a", "96k", "-ac", "1", "-movflags", "+faststart", final], { stdio: "inherit" });
  p.on("close", (c) => (c === 0 ? r() : j(new Error(`ffmpeg exited ${c}`))));
});
writeFileSync(join(PUBLIC, `${id}.vtt`), info.vtt);
console.log(`${id}: ${frames} frames, ${(info.total / 1000).toFixed(1)}s, ${(statSync(final).size / 1e6).toFixed(1)} MB in ${((Date.now() - started) / 1000).toFixed(0)}s`);
