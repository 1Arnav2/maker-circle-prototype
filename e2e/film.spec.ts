import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, rmSync } from "node:fs";
import { expect, test, type Locator } from "@playwright/test";

// Three clips for the film: app content only (no phone frame, no demo footer), 1200 ms between actions.
// One paced run is recorded, then each clip is cut out of it with ffmpeg at the marked times.
const STEP = 1200;
const FILM_DIRS = ["artifacts/film", "../Film/screen recordings"];

test.use({
  viewport: { width: 390, height: 844 },
  video: { mode: "on", size: { width: 390, height: 844 } },
});

test("record the film clips to artifacts/film", async ({ page }, info) => {
  test.skip(info.project.name !== "phone", "recorded once, at phone size");
  try { execFileSync("ffmpeg", ["-version"], { stdio: "ignore" }); } catch { throw new Error("npm run film needs ffmpeg on PATH (brew install ffmpeg)"); }
  const t0 = Date.now();
  const now = () => (Date.now() - t0) / 1000;
  const clips: { name: string; from: number; to: number }[] = [];
  let from = 0;
  const mark = () => { from = now(); };
  const cut = (name: string) => clips.push({ name, from, to: now() });
  const beat = () => page.waitForTimeout(STEP);
  const tap = async (target: Locator) => { await target.click(); await beat(); };
  const fast = (target: Locator) => target.click();

  // The demo footer (wordmark, Reset demo) is not app content.
  await page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => {
      const s = document.createElement("style");
      s.textContent = "[data-testid=phone-frame] > footer { display: none !important; }";
      document.head.appendChild(s);
    });
  });

  await page.goto("/?reset=1");
  await page.waitForLoadState("networkidle");
  await fast(page.getByRole("button", { name: "Use demo project" }));
  await page.waitForTimeout(300);

  // Clip 1 · Scope: verdict appears, tap SIMPLE STOOL, show the parts and risky steps.
  const screen = page.locator("#screen");
  await page.getByRole("button", { name: "CHECK IF I CAN BUILD IT" }).click();
  await expect(page).toHaveURL(/\/scope$/);
  mark();
  await expect(page.getByTestId("verdict-card")).toContainText("BUILDABLE WITH CHANGES", { timeout: 5000 });
  await beat();
  await tap(page.getByTestId("option-mini"));
  // Parts first, then the risky steps at the bottom.
  await screen.evaluate((el) => el.scrollTo({ top: Math.min(140, el.scrollHeight), behavior: "smooth" }));
  await beat();
  await screen.evaluate((el) => el.scrollTo({ top: el.scrollHeight, behavior: "smooth" }));
  await beat();
  await beat();
  cut("film_scope");

  // Get to step 4 quickly: step 2 risky check, checkpoint after step 3.
  await fast(page.getByRole("button", { name: "START BUILDING" }));
  await expect(page).toHaveURL(/\/build$/);
  const nudgy = page.getByTestId("nudgy");
  const stepBtn = (id: string, name: string) => page.getByTestId(`step-${id}`).getByRole("button", { name, exact: true });
  await fast(stepBtn("s1", "Start"));
  await fast(stepBtn("s1", "Done"));
  await fast(stepBtn("s2", "Start"));
  await fast(nudgy.getByRole("button", { name: "I've got it" }));
  await expect(nudgy).toHaveCount(0);
  await fast(stepBtn("s2", "Done"));
  await fast(stepBtn("s3", "Start"));
  await fast(stepBtn("s3", "Done"));
  await fast(stepBtn("s3", "Save checkpoint"));
  await fast(stepBtn("s4", "Start"));
  await fast(nudgy.getByRole("button", { name: "I've got it" }));
  await expect(nudgy).toHaveCount(0);
  await screen.evaluate((el) => el.scrollTo(0, 0));
  await page.waitForTimeout(600);

  // Clip 2 · Build: Show me the last thing that worked, hold the checkpoint sheet 2 s.
  mark();
  await beat();
  await tap(page.getByRole("button", { name: "Show me the last thing that worked" }));
  const cpSheet = page.getByTestId("checkpoint-sheet");
  await expect(cpSheet).toContainText("Dry fit stands level.");
  await page.waitForTimeout(2000);
  cut("film_last_worked");
  await fast(cpSheet.getByRole("button", { name: "Close", exact: true }));
  await expect(cpSheet).toHaveCount(0);

  // To the circle.
  await fast(stepBtn("s4", "I'm stuck"));
  await fast(nudgy.getByRole("button", { name: "Bring to circle" }));
  await expect(page).toHaveURL(/\/circle$/);
  const mine = page.getByTestId("post-p-maya");
  await expect(mine.getByTestId("suggestion")).toHaveText("Suggested: Sam · woodworking, furniture");
  await page.waitForTimeout(800);

  // Clip 3 · Circle: Suggested Sam, Ask Sam, matched, Mark unblocked.
  mark();
  await beat();
  await tap(mine.getByRole("button", { name: "Ask Sam" }));
  await expect(mine).toContainText("Sam is on it");
  await beat();
  await tap(mine.getByRole("button", { name: "Mark unblocked" }));
  await expect(page.getByTestId("col-unblocked").getByTestId("post-p-maya")).toBeVisible();
  await page.getByTestId("col-unblocked").getByTestId("post-p-maya").scrollIntoViewIfNeeded();
  await beat();
  await beat();
  cut("film_circle");

  const video = page.video();
  await page.close();
  const raw = "test-results/film-raw.webm";
  await video?.saveAs(raw);

  for (const dir of FILM_DIRS) mkdirSync(dir, { recursive: true });
  for (const c of clips) {
    const out = `artifacts/film/${c.name}.webm`;
    rmSync(out, { force: true });
    execFileSync("ffmpeg", [
      "-loglevel", "error", "-y", "-i", raw,
      "-ss", Math.max(0, c.from - 0.2).toFixed(2), "-to", (c.to + 0.2).toFixed(2),
      "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "30", "-an", out,
    ]);
    copyFileSync(out, `${FILM_DIRS[1]}/${c.name}.webm`);
  }
});
