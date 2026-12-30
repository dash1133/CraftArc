// Pulls the prototype's recorded voice lines (window.VOICE_REC) out of the Plan and Grow modules into rec/<key>.mp3,
// writes their lengths (rec/durations.json), and builds fakeaudio.built.js, the silent stand-in for Audio used by
// capture2.cjs, which recognizes each recording by a slice of its data and "plays" it for its real length.
// Usage: node extract_voices.cjs proto/plan.html proto/grow.html
const fs = require('fs'); const { execFileSync } = require('child_process');
fs.mkdirSync('rec', { recursive: true });
const dur = {}, fp = {};
for (const f of process.argv.slice(2)) {
  const s = fs.readFileSync(f, 'utf8'); const i = s.indexOf('window.VOICE_REC=') + 'window.VOICE_REC='.length;
  const j = s.indexOf('};', i) + 1; const REC = JSON.parse(s.slice(i, j));
  for (const [k, uri] of Object.entries(REC)) {
    const b64 = uri.split('base64,')[1]; fs.writeFileSync(`rec/${k}.mp3`, Buffer.from(b64, 'base64'));
    dur[k] = +(+execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', `rec/${k}.mp3`]).toString()).toFixed(3);
    fp[b64.slice(200, 280)] = [k, dur[k]];
  }
}
fs.writeFileSync('rec/durations.json', JSON.stringify(dur));
fs.writeFileSync('fakeaudio.built.js', fs.readFileSync('fakeaudio.js', 'utf8').replace('__FP__', JSON.stringify(fp)));
console.log(Object.keys(dur).length, 'recordings');
