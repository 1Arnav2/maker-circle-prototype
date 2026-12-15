import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, rmSync } from "node:fs";
import { expect, test, type Locator } from "@playwright/test";

// Three clips for the film (CHANGE 02): the Visualizer concepts, Nudgy's intro to Leo, the talking map.
// App content only (no phone frame, no demo footer), 1200 ms between actions.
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
  await fast(page.getByRole("button", { name: "Take this on" }));
  await page.waitForTimeout(300);

  // Clip 1 · Idea Visualizer: three knitted maps pop in, pick PATCHWORK, tweak a chip, the missing piece.
  const screen = page.locator("#screen");
  await page.getByRole("button", { name: "SHOW ME WHAT I COULD MAKE" }).click();
  await expect(page).toHaveURL(/\/visualize$/);
  mark();
  await expect(page.locator("[role=radio]")).toHaveCount(3, { timeout: 5000 });
  await beat();
  await tap(page.getByTestId("concept-patchwork"));
  await screen.evaluate((el) => el.scrollTo({ top: 260, behavior: "smooth" }));
  await beat();
  await tap(page.getByTestId("tweak-accent").getByRole("button", { name: "Rust", exact: true }));
  await tap(page.getByTestId("tweak-blocks").getByRole("button", { name: "48", exact: true }));
  await page.getByTestId("missing-piece").evaluate((el) => el.scrollIntoView({ behavior: "smooth", block: "center" }));
  await beat();
  await beat();
  cut("film_visualizer");

  // Get to step 4 quickly.
  await fast(page.getByRole("button", { name: "BUILD WITH NUDGY" }));
  await expect(page).toHaveURL(/\/build$/);
  const nudgy = page.getByTestId("nudgy");
  const stepBtn = (id: string, name: string) => page.getByTestId(`step-${id}`).getByRole("button", { name, exact: true });
  for (const id of ["m1", "m2"]) {
    await fast(stepBtn(id, "Start"));
    await fast(stepBtn(id, "Done"));
    await fast(stepBtn(id, "Save checkpoint"));
  }
  await fast(stepBtn("m3", "Start"));
  await fast(nudgy.getByRole("button", { name: "I've got it" }));
  await expect(nudgy).toHaveCount(0);
  await fast(stepBtn("m3", "Done"));
  await fast(stepBtn("m4", "Start"));
  await fast(nudgy.getByRole("button", { name: "I've got it" }));
  await expect(nudgy).toHaveCount(0);
  await page.getByTestId("step-m4").scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);

  // Clip 2 · Nudgy: stuck on step 4, one hint, then the intro to Leo.
  mark();
  await beat();
  await tap(stepBtn("m4", "I'm stuck"));
  await beat();
  await tap(nudgy.getByRole("button", { name: "Introduce us" }));
  await expect(nudgy.getByTestId("intro-yes")).toBeVisible({ timeout: 4000 });
  await beat();
  await beat();
  cut("film_nudgy_intro");

  // Through the Circle quickly.
  await fast(nudgy.getByRole("button", { name: "Bring it to the Circle" }));
  await expect(page).toHaveURL(/\/circle$/);
  const open = page.getByTestId("col-open").locator("article");
  while (await open.count()) {
    const card = open.first();
    const id = (await card.getAttribute("data-testid"))!;
    await fast(card.getByRole("button", { name: /^Ask (?!someone)/ }).first());
    await fast(page.getByTestId(id).getByRole("button", { name: "Mark done" }));
  }
  await fast(page.getByRole("button", { name: "UNVEIL AT THE LIBRARY" }));
  await expect(page).toHaveURL(/\/finish$/);
  await page.waitForTimeout(800);

  // Clip 3 · The map talks: tap the bodega, then the library.
  mark();
  await beat();
  await tap(page.getByTestId("block-bodega"));
  await expect(page.getByTestId("story-caption")).toContainText("bodega");
  await beat();
  await beat();
  await tap(page.getByTestId("block-library"));
  await beat();
  await beat();
  cut("film_talking_map");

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
