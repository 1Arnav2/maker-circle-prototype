// Pre-generates the talking map's story clips with macOS `say` and ffmpeg: npm run stories.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const STORIES = [
  ["bodega", "Eddy (English (US))", "My father opened this bodega in 1987. The whole block came here for coffee and news."],
  ["laundromat", "Samantha", "Saturday mornings, the whole street catches up here while the dryers spin."],
  ["library", "Flo (English (US))", "I learned to read in this library. Now I read to kids here every Tuesday."],
  ["bench", "Grandpa (English (US))", "I proposed on this bench in 1974. We still sit here every Sunday."],
];

const tmp = mkdtempSync(path.join(tmpdir(), "stories-"));
for (const [id, voice, line] of STORIES) {
  const aiff = path.join(tmp, `${id}.aiff`);
  execFileSync("say", ["-v", voice, "-r", "165", "-o", aiff, line]);
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", aiff, "-ac", "1", "-ar", "22050", "-b:a", "48k", `public/stories/${id}.mp3`]);
}
rmSync(tmp, { recursive: true, force: true });
console.log("wrote public/stories/*.mp3");
