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
    if (o.shots) await page.screenshot({ path: `artifacts/screens/${name}-${info.project.name}${o.tag}.png` });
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
  return { page, pause, shot, click };
}
