import { expect, type Page, type TestInfo } from "@playwright/test";

export interface PathOptions {
  /** ms to wait after each click, to move at human speed */
  pace: number;
  /** take a screenshot after each step */
  shots: boolean;
  /** suffix for screenshot names */
  tag: string;
  /** go offline after first load */
  offline: boolean;
}

/** Runs the click path in docs/04 §2 and asserts what each step shows. */
export async function runDemoPath(page: Page, info: TestInfo, o: PathOptions) {
  const screen = page.locator("#screen");
  const pause = () => (o.pace ? page.waitForTimeout(o.pace) : Promise.resolve());
  const shot = async (name: string) => {
    // Checks on every screen we stop at: at most one solid red card, no em dash in visible text.
    const highlights = await page.evaluate(() => {
      const reds = ["rgb(192, 80, 77)", "rgb(183, 66, 62)"];
      return [...document.querySelectorAll("#screen *")].filter((el) => {
        if (el.matches("[data-screen-bg]") || el.closest("button, a, nav")) return false;
        const r = el.getBoundingClientRect();
        if (r.width < 120 || r.height < 60 || r.bottom < 0 || r.top > innerHeight) return false;
        return reds.includes(getComputedStyle(el).backgroundColor);
      }).length;
    });
    expect(highlights, `solid red cards on ${name}`).toBeLessThanOrEqual(1);
    const text = await page.locator("body").innerText();
    expect(text.includes(String.fromCharCode(0x2014)), `em dash on ${name}`).toBe(false);
    if (!o.shots) return;
    await page.waitForTimeout(400); // let slide and fade animations settle
    await page.screenshot({ path: `artifacts/screens/${name}-${info.project.name}${o.tag}.png` });
  };
  const click = async (target: ReturnType<Page["locator"]>) => {
    await target.click();
    await pause();
  };

  await page.goto("/?reset=1");
  await expect(page.getByRole("heading", { name: "WHAT ARE YOU MAKING?" })).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await page.waitForLoadState("networkidle");
  if (o.offline) await page.context().setOffline(true);
  await expect(page.getByRole("button", { name: "Some experience" })).toHaveAttribute("aria-pressed", "false");
  await shot("00-start-empty");

  // 1 · Use demo project
  await click(page.getByRole("button", { name: "Use demo project" }));
  await expect(page.locator("textarea")).toHaveValue("A small wooden stool for my reading corner.");
  await expect(page.getByRole("img", { name: /Parts photo/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Some experience" })).toHaveAttribute("aria-pressed", "true");
  await shot("01-start-filled");

  // 2 · Check if I can build it
  await page.getByRole("button", { name: "CHECK IF I CAN BUILD IT" }).click();
  await expect(page.getByText("Checking your parts...")).toBeVisible();
  await shot("02-scope-thinking");

  // 3 · Verdict
  const verdict = page.getByTestId("verdict-card");
  await expect(verdict).toContainText("BUILDABLE WITH CHANGES", { timeout: 5000 });
  await pause();
  await shot("03-scope-verdict");

  // 4 · Pick SIMPLE STOOL
  const start = page.getByRole("button", { name: "START BUILDING" });
  await expect(start).toBeDisabled();
  await click(page.getByTestId("option-mini"));
  await expect(page.getByTestId("option-mini")).toHaveAttribute("aria-checked", "true");
  await expect(page.getByTestId("option-mini")).toContainText("SIMPLE STOOL");
  await expect(start).toBeEnabled();
  await shot("04-scope-option");
  await screen.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await shot("04b-scope-details");

  // 5 · Start building: steps 2 and 4 are risky
  await click(start);
  await expect(page).toHaveURL(/\/build$/);
  const steps = page.locator("ol[aria-label=Steps] > li");
  await expect(steps).toHaveCount(5);
  await expect(page.getByTestId("step-s2").getByTestId("lamp")).toBeVisible();
  await expect(page.getByTestId("step-s4").getByTestId("lamp")).toBeVisible();
  for (const id of ["s1", "s3", "s5"]) await expect(page.getByTestId(`step-${id}`).getByTestId("lamp")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "HINT" })).toHaveAttribute("aria-pressed", "true");
  await shot("05-build");

  const nudgy = page.getByTestId("nudgy");
  const stepBtn = (id: string, name: string) => page.getByTestId(`step-${id}`).getByRole("button", { name, exact: true });

  // 6 · Step 1 Start, Done. Nudgy stays quiet on a non-risky step.
  await click(stepBtn("s1", "Start"));
  await expect(nudgy).toHaveCount(0);
  await click(stepBtn("s1", "Done"));
  await expect(page.getByTestId("step-s1")).toHaveAttribute("data-status", "done");
  await shot("06-build-step1-done");

  // 7 · Step 2 Start: risky check
  await expect(page.getByRole("button", { name: "Show me the last thing that worked" })).toHaveCount(0);
  await click(stepBtn("s2", "Start"));
  await expect(nudgy).toBeVisible();
  await expect(nudgy).toContainText("This one's hard to undo. Want a quick check first?");
  await shot("07-build-nudgy-risky");

  // 8 · Yes, check: hint for step 2
  await click(nudgy.getByRole("button", { name: "Yes, check" }));
  await expect(page.getByTestId("help-text")).toHaveText("Measure twice before the first cut.");
  await shot("08-build-nudgy-hint");

  // 9 · Close, step 2 Done; step 3 Start, Done, Save checkpoint
  await click(nudgy.getByRole("button", { name: "Got it" }));
  await expect(nudgy).toHaveCount(0);
  await click(stepBtn("s2", "Done"));
  await click(stepBtn("s3", "Start"));
  await expect(nudgy).toHaveCount(0);
  await click(stepBtn("s3", "Done"));
  await click(stepBtn("s3", "Save checkpoint"));
  await expect(page.getByTestId("step-s3").getByText("Checkpoint saved")).toBeVisible();
  await expect(page.getByRole("button", { name: "Show me the last thing that worked" })).toBeVisible();
  await shot("09-build-checkpoint-saved");

  // 10 · Step 4 Start, I've got it
  await click(stepBtn("s4", "Start"));
  await expect(nudgy).toContainText("This one's hard to undo. Want a quick check first?");
  await shot("10-build-nudgy-risky-s4");
  await click(nudgy.getByRole("button", { name: "I've got it" }));
  await expect(nudgy).toHaveCount(0);

  // 11 · Show me the last thing that worked
  await click(page.getByRole("button", { name: "Show me the last thing that worked" }));
  const cpSheet = page.getByTestId("checkpoint-sheet");
  await expect(cpSheet).toContainText("Dry fit stands level.");
  await expect(cpSheet.getByRole("img", { name: /Checkpoint photo/ })).toBeVisible();
  await shot("11-build-last-worked");
  await click(cpSheet.getByRole("button", { name: "Close", exact: true }));
  await expect(cpSheet).toHaveCount(0);

  // 12 · Step 4 I'm stuck
  await click(stepBtn("s4", "I'm stuck"));
  await expect(nudgy).toContainText("This might need a second pair of eyes. Bring it to Thursday's circle?");
  await shot("12-build-nudgy-handoff");

  // 13 · Bring to circle
  await click(nudgy.getByRole("button", { name: "Bring to circle" }));
  await expect(page).toHaveURL(/\/circle$/);
  const mine = page.getByTestId("post-p-maya");
  const needEyes = page.getByTestId("col-need_eyes");
  await expect(needEyes.locator("article").first()).toHaveAttribute("data-testid", "post-p-maya");
  await expect(mine.getByText("Yours")).toBeVisible();
  await expect(mine).toContainText("Stool wobbles. One leg sits higher than the others.");
  await expect(mine).toContainText("Tried: Re-measured every leg, sanded the long one, still rocks.");
  await expect(mine.getByRole("img", { name: /Checkpoint photo/ })).toBeVisible();
  await expect(page.getByText("THURSDAY MAKER CIRCLE")).toBeVisible();
  await expect(page.getByText("Shared workshop · Brooklyn")).toBeVisible();
  await shot("13-circle");

  // 14 · Suggested match, Leo full
  await expect(mine.getByTestId("suggestion")).toHaveText("Suggested: Sam · woodworking, furniture");
  await expect(page.getByTestId("helper-h-leo")).toContainText("Full tonight");
  await expect(page.getByTestId("helper-h-leo")).toHaveAttribute("data-full", "true");
  await expect(page.getByTestId("helper-h-sam")).toContainText("2 asks left tonight");
  await mine.scrollIntoViewIfNeeded();
  await shot("14-circle-suggested");

  // 15 · Ask Sam
  await click(mine.getByRole("button", { name: "Ask Sam" }));
  await expect(mine).toHaveAttribute("data-status", "matched");
  await expect(mine).toContainText("Sam is on it");
  await expect(needEyes.locator("article").first()).toHaveAttribute("data-testid", "post-p-maya");
  await expect(page.getByTestId("helper-h-sam")).toContainText("1 ask left tonight");
  await shot("15-circle-matched");

  // 16 · Mark unblocked
  await click(mine.getByRole("button", { name: "Mark unblocked" }));
  const unblockedCol = page.getByTestId("col-unblocked");
  await expect(unblockedCol.getByTestId("post-p-maya")).toBeVisible();
  await expect(unblockedCol.getByTestId("post-p-maya")).toContainText("Sam: set it on a flat bench, found the high leg, trimmed 2 mm. Solid now.");
  const finishBtn = page.getByRole("button", { name: "FINISH MY BUILD" });
  await expect(finishBtn).toBeVisible();
  await shot("16-circle-unblocked");

  // 17 · Finish my build
  await click(finishBtn);
  await expect(page).toHaveURL(/\/finish$/);
  await expect(page.getByRole("img", { name: "First finish badge" })).toBeVisible();
  const recap = page.getByRole("list", { name: "Build recap" });
  await expect(recap).toContainText("Scoped · SIMPLE STOOL");
  await expect(recap).toContainText("Checkpoints · 1 saved");
  await expect(recap).toContainText("Helped by · Sam at Thursday's circle");
  await expect(recap).toContainText("Finished · ");
  await expect(page.getByText("MAKING ALONE STALLS. MAKING TOGETHER FINISHES.")).toBeVisible();
  await shot("17-finish");

  // 18 · Count me in
  await click(page.getByRole("button", { name: "Count me in" }));
  await expect(page.getByText("You're on next week's helper list.")).toBeVisible();
  await shot("18-finish-volunteered");
}
