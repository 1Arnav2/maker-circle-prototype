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
  await shot("00-start-empty");

  // 1 · Use demo project
  await click(page.getByRole("button", { name: "Use demo project" }));
  await expect(page.locator("textarea")).toHaveValue("A desk flower that opens and lights up when I take a break from work.");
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

  // 4 · Pick ONE-PETAL TEST
  const start = page.getByRole("button", { name: "START BUILDING" });
  await expect(start).toBeDisabled();
  await click(page.getByTestId("option-mini"));
  await expect(page.getByTestId("option-mini")).toHaveAttribute("aria-checked", "true");
  await expect(start).toBeEnabled();
  await shot("04-scope-option");
  await screen.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await shot("04b-scope-details");

  // 5 · Start building
  await click(start);
  await expect(page).toHaveURL(/\/build$/);
  const steps = page.locator("ol[aria-label=Steps] > li");
  await expect(steps).toHaveCount(5);
  await expect(page.getByTestId("step-s3").getByTestId("lamp")).toBeVisible();
  await expect(page.getByTestId("step-s4").getByTestId("lamp")).toBeVisible();
  for (const id of ["s1", "s2", "s5"]) await expect(page.getByTestId(`step-${id}`).getByTestId("lamp")).toHaveCount(0);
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

  // 7 · Step 2 Start, Done, Save checkpoint
  await expect(page.getByRole("button", { name: "Show me the last thing that worked" })).toHaveCount(0);
  await click(stepBtn("s2", "Start"));
  await click(stepBtn("s2", "Done"));
  await click(stepBtn("s2", "Save checkpoint"));
  await expect(page.getByTestId("step-s2").getByText("Checkpoint saved")).toBeVisible();
  await expect(page.getByRole("button", { name: "Show me the last thing that worked" })).toBeVisible();
  await shot("07-build-checkpoint-saved");

  // 8 · Step 3 Start: risky check
  await click(stepBtn("s3", "Start"));
  await expect(nudgy).toBeVisible();
  await expect(nudgy).toContainText("This one's hard to undo. Want a quick check first?");
  await shot("08-build-nudgy-risky");

  // 9 · Yes, check: hint for step 3
  await click(nudgy.getByRole("button", { name: "Yes, check" }));
  await expect(page.getByTestId("help-text")).toHaveText("Check the open and closed position before the glue sets.");
  await shot("09-build-nudgy-hint");

  // 10 · Close, step 3 Done, step 4 Start, I've got it
  await click(nudgy.getByRole("button", { name: "Got it" }));
  await expect(nudgy).toHaveCount(0);
  await click(stepBtn("s3", "Done"));
  await click(stepBtn("s4", "Start"));
  await expect(nudgy).toContainText("This one's hard to undo. Want a quick check first?");
  await shot("10-build-nudgy-risky-s4");
  await click(nudgy.getByRole("button", { name: "I've got it" }));
  await expect(nudgy).toHaveCount(0);

  // 11 · Show me the last thing that worked
  await click(page.getByRole("button", { name: "Show me the last thing that worked" }));
  const cpSheet = page.getByTestId("checkpoint-sheet");
  await expect(cpSheet).toContainText("Servo moves. Lights off.");
  await expect(cpSheet.getByRole("img", { name: /Checkpoint photo/ })).toBeVisible();
  await shot("11-build-last-worked");
  await click(cpSheet.getByRole("button", { name: "Close", exact: true }));
  await expect(cpSheet).toHaveCount(0);

  // 12 · Step 4 I'm stuck
  await click(stepBtn("s4", "I'm stuck"));
  await expect(nudgy).toContainText("This might need a second pair of eyes. Bring it to Thursday's circle?");
  await shot("12-build-nudgy-handoff");
  return { page, pause, shot, click, nudgy };
}
