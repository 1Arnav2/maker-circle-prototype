import { expect, test, type Page } from "@playwright/test";

// One test per path in docs/PATHS.md. Every path ends on the Finish screen, and any console error fails it.
// Runs at 390x844 (phone) and 1440x900 (projector). Set BASE_URL to run against the live site.

let errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(e.message));
});
test.afterEach(() => {
  expect(errors, "console errors").toEqual([]);
});

const STOOL = "A small wooden stool for my reading corner.";
const btn = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" });
const step = (page: Page, id: string) => page.getByTestId(`step-${id}`);
const stepBtn = (page: Page, id: string, name: string) => step(page, id).getByRole("button", { name, exact: true });
const nudgy = (page: Page) => page.getByTestId("nudgy");
const mine = (page: Page) => page.getByTestId("post-p-maya");

async function fresh(page: Page) {
  await page.goto("/?reset=1");
  await expect(page.getByRole("heading", { name: "WHAT ARE YOU MAKING?" })).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
}

async function toScope(page: Page) {
  await btn(page, "Use demo project").click();
  await btn(page, "CHECK IF I CAN BUILD IT").click();
  await expect(page.getByTestId("verdict-card")).toContainText("BUILDABLE WITH CHANGES", { timeout: 8000 });
}

async function toBuild(page: Page, option: "mini" | "full" = "mini") {
  await page.getByTestId(`option-${option}`).click();
  await btn(page, "START BUILDING").click();
  await expect(page).toHaveURL(/\/build$/);
}

/** Start a step, answer Nudgy's risky check if it shows. */
async function startStep(page: Page, id: string) {
  await stepBtn(page, id, "Start").click();
  if (await step(page, id).getByTestId("lamp").count()) {
    await expect(nudgy(page)).toContainText("This one's hard to undo. Want a quick check first?");
    await nudgy(page).getByRole("button", { name: "I've got it" }).click();
    await expect(nudgy(page)).toHaveCount(0);
  }
}

async function doStep(page: Page, id: string) {
  await startStep(page, id);
  await stepBtn(page, id, "Done").click();
  await expect(step(page, id)).toHaveAttribute("data-status", "done");
}

async function stuckAndBring(page: Page, id: string) {
  await startStep(page, id);
  await stepBtn(page, id, "I'm stuck").click();
  await expect(nudgy(page)).toContainText("This might need a second pair of eyes. Bring it to Thursday's circle?");
  await nudgy(page).getByRole("button", { name: "Bring to circle" }).click();
  await expect(page).toHaveURL(/\/circle$/);
  await expect(page.getByTestId("col-need_eyes").locator("article").first()).toHaveAttribute("data-testid", "post-p-maya");
}

/** Ask a helper on Maya's card (the suggestion by default), unblock, finish. */
async function askUnblockFinish(page: Page, helper?: string) {
  const ask = helper ? mine(page).getByRole("button", { name: `Ask ${helper}` }) : mine(page).getByRole("button", { name: /^Ask (?!someone)/ }).first();
  const name = ((await ask.textContent()) ?? "").replace(/^Ask /, "").trim();
  await ask.click();
  await expect(mine(page)).toContainText(`${name} is on it`);
  await mine(page).getByRole("button", { name: "Mark unblocked" }).click();
  await expect(page.getByTestId("col-unblocked").getByTestId("post-p-maya")).toBeVisible();
  await btn(page, "FINISH MY BUILD").click();
  await expect(page).toHaveURL(/\/finish$/);
  return name;
}

async function soloFinish(page: Page, ids = ["s1", "s2", "s3", "s4", "s5"]) {
  for (const id of ids) if ((await step(page, id).getAttribute("data-status")) !== "done") await doStep(page, id);
  await expect(page.getByTestId("all-done")).toContainText("ALL STEPS DONE");
  await btn(page, "FINISH MY BUILD").click();
  await expect(page).toHaveURL(/\/finish$/);
}

async function expectFinish(page: Page, shot?: string) {
  await expect(page).toHaveURL(/\/finish$/);
  await expect(page.getByRole("img", { name: "First finish badge" })).toBeVisible();
  await expect(page.getByText("MAKING ALONE STALLS. MAKING TOGETHER FINISHES.")).toBeVisible();
  if (shot) {
    await page.waitForTimeout(500);
    await page.screenshot({ path: `artifacts/screens/paths/${shot}-${test.info().project.name}.png` });
  }
}

async function shot(page: Page, name: string) {
  await page.waitForTimeout(450);
  await page.screenshot({ path: `artifacts/screens/paths/${name}-${test.info().project.name}.png` });
}

/** The main demo path from a fresh Start screen to Count me in. */
async function mainPath(page: Page) {
  await toScope(page);
  await toBuild(page);
  await doStep(page, "s1");
  await stepBtn(page, "s2", "Start").click();
  await nudgy(page).getByRole("button", { name: "Yes, check" }).click();
  await expect(page.getByTestId("help-text")).toHaveText("Measure twice before the first cut.");
  await nudgy(page).getByRole("button", { name: "Got it" }).click();
  await stepBtn(page, "s2", "Done").click();
  await doStep(page, "s3");
  await stepBtn(page, "s3", "Save checkpoint").click();
  await startStep(page, "s4");
  await btn(page, "Show me the last thing that worked").click();
  await expect(page.getByTestId("checkpoint-sheet")).toContainText("Dry fit stands level.");
  await page.getByTestId("checkpoint-sheet").getByRole("button", { name: "Close", exact: true }).click();
  await stepBtn(page, "s4", "I'm stuck").click();
  await nudgy(page).getByRole("button", { name: "Bring to circle" }).click();
  await expect(page).toHaveURL(/\/circle$/);
  await expect(mine(page).getByTestId("suggestion")).toHaveText("Suggested: Sam · woodworking, furniture");
  await askUnblockFinish(page, "Sam");
  await expectFinish(page);
  await btn(page, "Count me in").click();
  await expect(page.getByText("You're on next week's helper list.")).toBeVisible();
}

test.describe("paths (docs/PATHS.md)", () => {
  test("P01 main path: stuck on step 4, Sam helps, Count me in", async ({ page }) => {
    await fresh(page);
    await mainPath(page);
    await expect(page.getByRole("list", { name: "Build recap" })).toContainText("Helped by · Sam at Thursday's circle");
    await expectFinish(page, "P01-finish");
  });

  test("P01-offline main path with the network off after first load", async ({ page, context }) => {
    test.skip(Boolean(process.env.BASE_URL), "offline is checked on the local production build");
    await fresh(page);
    await page.waitForLoadState("networkidle");
    await context.setOffline(true);
    await mainPath(page);
    await expectFinish(page);
  });

  test("P02 my own idea and skill level, then a different idea starts fresh", async ({ page }) => {
    await fresh(page);
    await page.locator("textarea").fill("A bookshelf for my hallway.");
    for (const s of ["New", "Experienced", "Some experience"]) {
      await btn(page, s).click();
      await expect(btn(page, s)).toHaveAttribute("aria-pressed", "true");
    }
    await btn(page, "CHECK IF I CAN BUILD IT").click();
    await expect(page.getByTestId("verdict-card")).toContainText("BUILDABLE WITH CHANGES", { timeout: 8000 });
    await toBuild(page);
    await doStep(page, "s1");
    await page.getByRole("link", { name: /SCOPE/ }).click();
    await btn(page, "Change my idea").click();
    await expect(page.locator("textarea")).toHaveValue("A bookshelf for my hallway.");
    await page.locator("textarea").fill(STOOL);
    await btn(page, "CHECK IF I CAN BUILD IT").click();
    await expect(page.getByText("Checking your parts...")).toBeVisible();
    await expect(btn(page, "START BUILDING")).toBeDisabled({ timeout: 8000 });
    await toBuild(page);
    await expect(step(page, "s1")).toHaveAttribute("data-status", "todo");
    await soloFinish(page);
    await expectFinish(page);
  });

  test("P03 empty idea is blocked with a clear message", async ({ page }) => {
    await fresh(page);
    await expect(page.getByTestId("idea-error")).toHaveText("Describe your idea to continue.");
    await expect(btn(page, "CHECK IF I CAN BUILD IT")).toBeDisabled();
    await page.locator("textarea").fill("   ");
    await expect(page.getByTestId("idea-error")).toBeVisible();
    await expect(btn(page, "CHECK IF I CAN BUILD IT")).toBeDisabled();
    await shot(page, "P03-empty-idea");
    await page.locator("textarea").fill("");
    await mainPath(page);
    await expectFinish(page);
  });

  test("P04 both versions, switching, Start building disabled until picked", async ({ page }) => {
    await fresh(page);
    await toScope(page);
    await expect(btn(page, "START BUILDING")).toBeDisabled();
    for (const o of ["full", "mini", "full"]) await page.getByTestId(`option-${o}`).click();
    await expect(page.getByTestId("option-full")).toHaveAttribute("aria-checked", "true");
    await expect(page.getByTestId("option-mini")).toHaveAttribute("aria-checked", "false");
    await btn(page, "START BUILDING").click();
    await expect(page.locator("ol[aria-label=Steps] > li")).toHaveCount(5);
    await expect(step(page, "f3").getByTestId("lamp")).toBeVisible();
    await doStep(page, "f1");
    await stepBtn(page, "f1", "Save checkpoint").click();
    await page.getByRole("link", { name: /SCOPE/ }).click();
    await toBuild(page, "mini");
    await expect(step(page, "s1")).toBeVisible();
    await btn(page, "Show me the last thing that worked").click();
    await expect(page.getByTestId("last-worked-empty")).toBeVisible();
    await page.getByTestId("checkpoint-sheet").getByRole("button", { name: "Close", exact: true }).click();
    await soloFinish(page);
    await expectFinish(page);
  });

  test("P04b the angled-leg stool all the way through the circle", async ({ page }) => {
    await fresh(page);
    await toScope(page);
    await toBuild(page, "full");
    await doStep(page, "f1");
    await stuckAndBring(page, "f4");
    await expect(mine(page)).toContainText("Stuck on: Drill angled holes and glue the legs");
    await askUnblockFinish(page);
    await expect(page.getByRole("list", { name: "Build recap" })).toContainText("Scoped · ANGLED-LEG STOOL");
    await expectFinish(page);
  });

  test("P05 Change my idea goes back to Start and keeps progress", async ({ page }) => {
    await fresh(page);
    await toScope(page);
    await page.getByTestId("option-mini").click();
    await btn(page, "Change my idea").click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("textarea")).toHaveValue(STOOL);
    await btn(page, "CHECK IF I CAN BUILD IT").click();
    await expect(page.getByTestId("option-mini")).toHaveAttribute("aria-checked", "true");
    await btn(page, "START BUILDING").click();
    await stuckAndBring(page, "s4");
    await askUnblockFinish(page);
    await expectFinish(page);
  });

  test("P06 steps in any order, checkpoint on any step", async ({ page }) => {
    await fresh(page);
    await toScope(page);
    await toBuild(page);
    for (const id of ["s5", "s3", "s1"]) await doStep(page, id);
    await stepBtn(page, "s5", "Save checkpoint").click();
    await page.waitForTimeout(50); // the newer checkpoint must have a later time
    await stepBtn(page, "s1", "Save checkpoint").click();
    await expect(step(page, "s5").getByText("Checkpoint saved")).toBeVisible();
    await btn(page, "Show me the last thing that worked").click();
    await expect(page.getByTestId("checkpoint-sheet")).toContainText("Measure and mark the seat and four legs. It works.");
    await page.getByTestId("checkpoint-sheet").getByRole("button", { name: "Close", exact: true }).click();
    await soloFinish(page, ["s4", "s2"]);
    await expectFinish(page);
  });

  test("P07 last thing that worked before any checkpoint shows an empty state", async ({ page }) => {
    await fresh(page);
    await toScope(page);
    await toBuild(page);
    await btn(page, "Show me the last thing that worked").click();
    const sheet = page.getByTestId("checkpoint-sheet");
    await expect(sheet).toContainText("THE LAST THING THAT WORKED");
    await expect(sheet.getByTestId("last-worked-empty")).toHaveText("Nothing saved yet. Finish a step, then tap Save checkpoint.");
    await shot(page, "P07-last-worked-empty");
    await sheet.getByRole("button", { name: "Close", exact: true }).click();
    await expect(sheet).toHaveCount(0);
    await soloFinish(page);
    await expectFinish(page);
  });

  test("P08 Ask Nudgy at Hint, Explain and Show me", async ({ page }) => {
    await fresh(page);
    await toScope(page);
    await toBuild(page);
    const texts: Record<string, string> = {
      HINT: "Mark all four legs from the same end.",
      EXPLAIN: "Measuring every leg from one reference edge keeps them the same length.",
      "SHOW ME": "Clamp the board, measure 45 cm from the squared end four times, and mark each line with a square.",
    };
    for (const [level, text] of Object.entries(texts)) {
      await btn(page, level).click();
      await btn(page, "Ask Nudgy").click();
      await expect(page.getByTestId("help-text")).toHaveText(text);
      await nudgy(page).getByRole("button", { name: "Got it" }).click();
    }
    await page.reload();
    await expect(btn(page, "SHOW ME")).toHaveAttribute("aria-pressed", "true");
    await soloFinish(page);
    await expect(page).toHaveURL(/\/finish$/);
    await page.goBack();
    await expect(btn(page, "Ask Nudgy")).toBeDisabled();
    await page.goForward();
    await expectFinish(page);
  });

  for (const [id, who] of [["s1", "Sam"], ["s2", "Sam"], ["s3", "Sam"], ["s4", "Sam"], ["s5", "Priya"]] as const) {
    test(`P09 stuck on ${id}, Bring to circle, ${who} helps`, async ({ page }) => {
      await fresh(page);
      await toScope(page);
      await toBuild(page);
      await stuckAndBring(page, id);
      expect(await askUnblockFinish(page)).toBe(who);
      await expectFinish(page);
    });
  }

  test("P10 Not yet, then Keep going, then finish", async ({ page }) => {
    await fresh(page);
    await toScope(page);
    await toBuild(page);
    await startStep(page, "s3");
    await stepBtn(page, "s3", "I'm stuck").click();
    await nudgy(page).getByRole("button", { name: "Not yet" }).click();
    await expect(step(page, "s3")).toHaveAttribute("data-status", "stuck");
    await shot(page, "P10-stuck-step");
    await stepBtn(page, "s3", "Keep going").click();
    await expect(step(page, "s3")).toHaveAttribute("data-status", "doing");
    await stepBtn(page, "s3", "Done").click();
    await soloFinish(page);
    await expectFinish(page);
  });

  test("P11 solo finish without the circle", async ({ page }) => {
    await fresh(page);
    await toScope(page);
    await toBuild(page);
    await expect(btn(page, "FINISH MY BUILD")).toHaveCount(0);
    await soloFinish(page);
    await expect(page.getByRole("list", { name: "Build recap" })).toContainText("Helped by · On my own");
    const states = await page.locator("nav[aria-label=Progress] > *").evaluateAll((els) => els.map((e) => e.getAttribute("data-state")));
    expect(states).toEqual(["done", "done", "future", "current"]);
    await expectFinish(page, "P11-solo-finish");
  });

  test("P12 ask someone else instead of the suggestion", async ({ page }) => {
    await fresh(page);
    await toScope(page);
    await toBuild(page);
    await stuckAndBring(page, "s4");
    await mine(page).getByRole("button", { name: "Ask someone else" }).click();
    const others = page.getByTestId("other-helpers");
    await expect(others.getByRole("button")).toHaveText(["Ask Priya", "Ask Dana"]);
    await expect(others.getByRole("button", { name: "Ask Leo" })).toHaveCount(0);
    await shot(page, "P12-ask-someone-else");
    await askUnblockFinish(page, "Priya");
    await expect(page.getByRole("list", { name: "Build recap" })).toContainText("Helped by · Priya at Thursday's circle");
    await expectFinish(page);
  });

  test("P13 a step nobody's skills match falls back to a free helper", async ({ page }) => {
    await fresh(page);
    await toScope(page);
    await toBuild(page);
    await stuckAndBring(page, "s5");
    await expect(mine(page).getByTestId("suggestion")).toHaveText("Suggested: Priya · free to help tonight");
    await expect(page.getByTestId("helper-h-leo")).toContainText("Full tonight");
    await shot(page, "P13-fallback-helper");
    await askUnblockFinish(page, "Priya");
    await expectFinish(page);
  });

  test("P14 back to Build from the circle and return", async ({ page }) => {
    await fresh(page);
    await toScope(page);
    await toBuild(page);
    await stuckAndBring(page, "s2");
    await page.getByRole("link", { name: /BUILD/ }).click();
    await expect(page).toHaveURL(/\/build$/);
    await expect(step(page, "s2")).toHaveAttribute("data-status", "stuck");
    await page.getByRole("link", { name: /CIRCLE/ }).click();
    await expect(page).toHaveURL(/\/circle$/);
    await mine(page).getByRole("button", { name: "Ask Sam" }).click();
    await page.getByRole("link", { name: /BUILD/ }).click();
    await stepBtn(page, "s2", "Keep going").click();
    await stepBtn(page, "s2", "Done").click();
    await page.getByRole("link", { name: /CIRCLE/ }).click();
    await expect(mine(page)).toContainText("Sam is on it");
    await mine(page).getByRole("button", { name: "Mark unblocked" }).click();
    await expect(mine(page)).toContainText("Sam: looked at it with Maya at the bench. Back on track.");
    await btn(page, "FINISH MY BUILD").click();
    await expectFinish(page);
  });

  test("P15 Maybe later, then Start over, then finish again", async ({ page }) => {
    await fresh(page);
    await toScope(page);
    await toBuild(page);
    await soloFinish(page);
    await btn(page, "Maybe later").click();
    await expect(page.getByTestId("volunteer")).toHaveCount(0);
    await expectFinish(page, "P15-maybe-later");
    await btn(page, "Start over").click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("textarea")).toHaveValue("");
    await mainPath(page);
    await expectFinish(page);
  });

  test("P16 Reset demo mid-flow", async ({ page }) => {
    await fresh(page);
    await toScope(page);
    await toBuild(page);
    await doStep(page, "s1");
    await btn(page, "Reset demo").click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("textarea")).toHaveValue("");
    await mainPath(page);
    await expectFinish(page);
  });

  test("P17 refresh mid-flow keeps the record", async ({ page }) => {
    await fresh(page);
    await toScope(page);
    await page.reload();
    await expect(page.getByTestId("verdict-card")).toBeVisible();
    await toBuild(page);
    await doStep(page, "s1");
    await page.reload();
    await expect(step(page, "s1")).toHaveAttribute("data-status", "done");
    await stuckAndBring(page, "s4");
    await mine(page).getByRole("button", { name: "Ask Sam" }).click();
    await page.reload();
    await expect(mine(page)).toContainText("Sam is on it");
    await mine(page).getByRole("button", { name: "Mark unblocked" }).click();
    await btn(page, "FINISH MY BUILD").click();
    await expect(page).toHaveURL(/\/finish$/);
    await page.reload();
    await expectFinish(page);
  });

  test("P18 browser back and forward", async ({ page }) => {
    await fresh(page);
    await toScope(page);
    await toBuild(page);
    await page.goBack();
    await expect(page).toHaveURL(/\/scope$/);
    await expect(page.getByTestId("option-mini")).toHaveAttribute("aria-checked", "true");
    await page.goForward();
    await expect(page).toHaveURL(/\/build$/);
    await stuckAndBring(page, "s4");
    await page.goBack();
    await expect(page).toHaveURL(/\/build$/);
    await expect(step(page, "s4")).toHaveAttribute("data-status", "stuck");
    await page.goForward();
    await askUnblockFinish(page);
    await page.goBack();
    await expect(page).toHaveURL(/\/circle$/);
    await page.goForward();
    await expectFinish(page);
  });

  for (const path of ["/scope", "/build", "/circle", "/finish"]) {
    test(`P19 opening ${path} in a fresh browser goes to Start`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(/\/$/);
      await expect(page.getByRole("heading", { name: "WHAT ARE YOU MAKING?" })).toBeVisible();
      const future = await page.locator("nav[aria-label=Progress] [data-state=future]").count();
      expect(future).toBe(4);
      await mainPath(page);
      await expectFinish(page);
    });
  }
});
