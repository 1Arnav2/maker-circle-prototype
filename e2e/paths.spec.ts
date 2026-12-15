import { expect, test, type Page } from "@playwright/test";
import {
  bring, btn, doStep, expectUnveil, finishBoard, fresh, introduceAndBring, MAP_IDEA, mapToBuild, nudgy, part, pick,
  quickUnveil, recap, soloFinish, startStep, step, stepBtn, STOOL_IDEA, stuck, take, toBuild, toVisualize, tweak,
} from "./flow";

// One test per path in docs/PATHS.md. Every path ends on the Unveil screen, and any console error fails it.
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

async function shot(page: Page, name: string) {
  await page.waitForTimeout(450);
  await page.screenshot({ path: `artifacts/screens/paths/${name}-${test.info().project.name}.png` });
}

/** The main demo path from a fresh Start screen to Count me in (CHANGE 02 §5). */
async function mainPath(page: Page) {
  await take(page);
  await toVisualize(page);
  await pick(page, "patchwork");
  await tweak(page, "accent", "Rust");
  await toBuild(page);
  await doStep(page, "m1", true);
  await doStep(page, "m2", true);
  await stepBtn(page, "m3", "Start").click();
  await nudgy(page).getByRole("button", { name: "Yes, check" }).click();
  await expect(page.getByTestId("help-text")).toHaveText("Try it on a spare block first.");
  await nudgy(page).getByRole("button", { name: "Got it" }).click();
  await stepBtn(page, "m3", "Done").click();
  await stuck(page, "m4");
  await expect(page.getByTestId("help-text")).toHaveText("Conductive yarn pads connect to a touch board. Test one pad before stitching the rest.");
  await introduceAndBring(page);
  await expect(part(page, "p-switch").getByTestId("intro-note")).toHaveText("Introduced by Nudgy · Leo said yes");
  await expect(part(page, "p-switch").getByTestId("suggestion")).toHaveText("Suggested: Leo · skills match · electronics, sensors");
  await finishBoard(page);
  await expectUnveil(page);
  await page.getByTestId("block-bodega").click();
  await expect(page.getByTestId("story-caption")).toContainText("My father opened this bodega in 1987. The whole block came here for coffee and news.");
  await btn(page, "Count me in").click();
  await expect(page.getByText("You're on next week's helper list.")).toBeVisible();
  await expect(page.getByTestId("city-circles")).toBeVisible();
}

test.describe("paths (docs/PATHS.md)", () => {
  test("P01 main path: Take this on, Patchwork, intro to Leo, every part done, the map talks", async ({ page }) => {
    await fresh(page);
    await mainPath(page);
    await expect(recap(page)).toContainText("Idea · seen in 3 versions, picked PATCHWORK");
    await expect(recap(page)).toContainText("Nudgy · saved 2 checkpoints");
    await expect(recap(page)).toContainText("Introduced to · Leo");
    await expect(recap(page)).toContainText("Circle · 4 makers at Thursday's Circle");
    await expect(page.getByTestId("pay-card")).toContainText("Maya · 18 blocks knitted");
    await expect(page.getByTestId("pay-card")).toContainText("Leo · touch switch");
    await shot(page, "P01-unveil");
  });

  test("P01-offline main path with the network off after first load", async ({ page, context }) => {
    test.skip(Boolean(process.env.BASE_URL), "offline is checked on the local production build");
    await fresh(page);
    await page.waitForLoadState("networkidle");
    await context.setOffline(true);
    await mainPath(page);
    await context.setOffline(false);
  });

  test("P02 my own idea, no request: no pay card; a different idea starts fresh", async ({ page }) => {
    await fresh(page);
    await page.locator("textarea").fill("A knitted map of my block");
    await page.getByRole("group", { name: "Your skill" }).getByRole("button", { name: "New" }).click();
    await page.getByRole("group", { name: "Make with others?" }).getByRole("button", { name: "Yes" }).click();
    await page.getByRole("group", { name: "Get paid for my part?" }).getByRole("button", { name: "Yes" }).click();
    await toVisualize(page);
    await pick(page, "warm");
    await page.getByTestId("back-link").click();
    await expect(page).toHaveURL(/\/$/);
    await page.locator("textarea").fill("A knitted map of the whole city");
    await btn(page, "SHOW ME WHAT I COULD MAKE").click();
    await expect(page.getByText("Reading your idea...")).toBeVisible();
    await expect(page.getByTestId("concept-warm")).toHaveAttribute("aria-checked", "false", { timeout: 8000 });
    await pick(page, "cool");
    await toBuild(page);
    await soloFinish(page);
    await expectUnveil(page);
    await expect(page.getByTestId("pay-card")).toHaveCount(0);
  });

  test("P03 empty or blank idea is blocked with a clear message", async ({ page }) => {
    await fresh(page);
    const go = btn(page, "SHOW ME WHAT I COULD MAKE");
    await expect(go).toBeDisabled();
    await expect(page.getByTestId("idea-error")).toHaveText("Describe your idea to continue.");
    await page.locator("textarea").fill("   ");
    await expect(go).toBeDisabled();
    await page.locator("textarea").fill(MAP_IDEA);
    await expect(go).toBeEnabled();
    await expect(page.getByTestId("idea-error")).toHaveCount(0);
    await toVisualize(page);
    await pick(page, "patchwork");
    await toBuild(page);
    await soloFinish(page);
    await expectUnveil(page);
  });

  for (const concept of ["warm", "cool"] as const) {
    test(`P04 the ${concept} map, through the Circle to Unveil`, async ({ page }) => {
      await fresh(page);
      await mapToBuild(page, concept);
      await expect(page.getByRole("heading", { name: `${concept.toUpperCase()} MAP` })).toBeVisible();
      await stuck(page, "m4");
      await introduceAndBring(page);
      await finishBoard(page);
      await expectUnveil(page);
      await expect(recap(page)).toContainText(`picked ${concept.toUpperCase()}`);
      await page.getByTestId("block-library").click();
      await expect(page.getByTestId("story-caption")).toContainText("I learned to read in this library.");
    });
  }

  test("P05 BUILD WITH NUDGY waits for a pick; switching concept keeps progress", async ({ page }) => {
    await fresh(page);
    await take(page);
    await toVisualize(page);
    await expect(btn(page, "BUILD WITH NUDGY")).toBeDisabled();
    await expect(page.getByTestId("pick-error")).toHaveText("Pick a version to continue.");
    await pick(page, "warm");
    await pick(page, "cool");
    await expect(page.getByTestId("concept-warm")).toHaveAttribute("aria-checked", "false");
    await expect(page.getByTestId("missing-piece")).toContainText("MISSING PIECE: touch to play needs electronics.");
    await expect(page.getByTestId("map-pulse")).toBeVisible();
    await toBuild(page);
    await doStep(page, "m1", true);
    await page.getByRole("link", { name: /SEE IT/ }).click();
    await pick(page, "patchwork");
    await toBuild(page);
    await expect(page.getByRole("heading", { name: "PATCHWORK MAP" })).toBeVisible();
    await expect(step(page, "m1")).toHaveAttribute("data-status", "done");
    await soloFinish(page);
    await expectUnveil(page);
  });

  test("P06 tweak chips redraw the map and update the plan", async ({ page }) => {
    await fresh(page);
    await take(page);
    await toVisualize(page);
    await pick(page, "patchwork");
    const plan = page.getByTestId("plan-summary");
    await expect(plan).toHaveText("PATCHWORK · Medium 90 cm · 24 blocks · about 3 weekends");
    const blocks = page.getByTestId("preview").locator("rect[data-knit]");
    await expect(blocks).toHaveCount(24);
    await tweak(page, "blocks", "48");
    await tweak(page, "size", "Large 120 cm");
    await expect(plan).toHaveText("PATCHWORK · Large 120 cm · 48 blocks · about 5 weekends");
    expect(await blocks.count()).toBeGreaterThan(40);
    await tweak(page, "accent", "Charcoal");
    await expect(page.getByTestId("concept-patchwork").getByLabel(/Yarn:/)).toHaveAttribute("aria-label", "Yarn: Brick, Slate, Charcoal");
    await tweak(page, "blocks", "12");
    await expect(blocks).toHaveCount(12);
    await shot(page, "P06-tweaks");
    await toBuild(page);
    await soloFinish(page);
    await expectUnveil(page);
  });

  test("P07 Not now at the intro still brings the part to the Circle", async ({ page }) => {
    await fresh(page);
    await mapToBuild(page);
    await stuck(page, "m4");
    await nudgy(page).getByRole("button", { name: "Not now" }).click();
    await bring(page);
    await expect(part(page, "p-switch").getByTestId("intro-note")).toHaveCount(0);
    await finishBoard(page);
    await expectUnveil(page);
    await expect(recap(page)).not.toContainText("Introduced to");
  });

  test("P08 Just me: no intro, solo finish, Maya is paid for the whole map", async ({ page }) => {
    await fresh(page);
    await take(page);
    await page.getByRole("group", { name: "Make with others?" }).getByRole("button", { name: "Just me" }).click();
    await toVisualize(page);
    await pick(page, "patchwork");
    await toBuild(page);
    await stuck(page, "m4");
    await expect(nudgy(page).getByTestId("skill-fit")).toHaveCount(0);
    await expect(nudgy(page)).toContainText("This might need a second pair of eyes.");
    await nudgy(page).getByRole("button", { name: "Not yet" }).click();
    await soloFinish(page);
    await expectUnveil(page);
    await expect(page.getByTestId("pay-card")).toContainText("Maya · the whole map");
    await expect(recap(page)).toContainText("Circle · made it on my own");
    const states = await page.locator("nav[aria-label=Progress] > *").evaluateAll((els) => els.map((e) => e.getAttribute("data-state")));
    expect(states).toEqual(["done", "done", "done", "future", "current"]);
  });

  test("P08b Just me can still bring a part to the Circle", async ({ page }) => {
    await fresh(page);
    await take(page);
    await page.getByRole("group", { name: "Make with others?" }).getByRole("button", { name: "Just me" }).click();
    await toVisualize(page);
    await pick(page, "warm");
    await toBuild(page);
    await stuck(page, "m4");
    await bring(page);
    await finishBoard(page);
    await expectUnveil(page);
  });

  test("P09 Not now to pay: no pay card on Unveil", async ({ page }) => {
    await fresh(page);
    await take(page);
    await page.getByRole("group", { name: "Get paid for my part?" }).getByRole("button", { name: "Not now" }).click();
    await toVisualize(page);
    await pick(page, "patchwork");
    await toBuild(page);
    await stuck(page, "m4");
    await introduceAndBring(page);
    await finishBoard(page);
    await expectUnveil(page);
    await expect(page.getByTestId("pay-card")).toHaveCount(0);
  });

  test("P10 Share this part puts step 4 on the board", async ({ page }) => {
    await fresh(page);
    await mapToBuild(page);
    await startStep(page, "m4");
    await stepBtn(page, "m4", "Share this part").click();
    await expect(step(page, "m4").getByTestId("shared")).toHaveText("On the Circle board");
    await stepBtn(page, "m4", "I'm stuck").click();
    await introduceAndBring(page);
    await expect(part(page, "p-switch").getByTestId("shared-note")).toHaveText("From Maya's bench · The pad works through thin cotton but not through thick knit.");
    await finishBoard(page);
    await expectUnveil(page);
  });

  test("P11 last thing that worked before a checkpoint, and Ask Nudgy at each level", async ({ page }) => {
    await fresh(page);
    await mapToBuild(page);
    await btn(page, "Show me the last thing that worked").click();
    await expect(page.getByTestId("last-worked-empty")).toHaveText("Nothing saved yet. Finish a step, then tap Save checkpoint.");
    await page.getByTestId("checkpoint-sheet").getByRole("button", { name: "Close", exact: true }).click();
    await doStep(page, "m1");
    await doStep(page, "m2", true);
    await btn(page, "Show me the last thing that worked").click();
    await expect(page.getByTestId("checkpoint-sheet")).toContainText("Brooklyn blocks done. Bodega block has its awning.");
    await expect(page.getByTestId("checkpoint-sheet").getByRole("img", { name: "Checkpoint photo" })).toBeVisible();
    await page.getByTestId("checkpoint-sheet").getByRole("button", { name: "Close", exact: true }).click();
    const texts: Record<string, string> = {
      HINT: "Try it on a spare block first.",
      EXPLAIN: "Conductive yarn is hard to pick out once it is sewn in, so test on a spare.",
      "SHOW ME": "Sew a 3 cm square of conductive yarn on a spare block and leave a 15 cm tail for the board.",
    };
    for (const [level, text] of Object.entries(texts)) {
      await btn(page, level).click();
      await btn(page, "Ask Nudgy").click();
      await expect(page.getByTestId("help-text")).toHaveText(text);
      await nudgy(page).getByRole("button", { name: "Got it" }).click();
    }
    await soloFinish(page);
    await expectUnveil(page);
  });

  test("P12 ask someone else for a part", async ({ page }) => {
    await fresh(page);
    await mapToBuild(page);
    await stuck(page, "m4");
    await introduceAndBring(page);
    const card = part(page, "p-switch");
    await card.getByRole("button", { name: "Ask someone else" }).click();
    await expect(card.getByTestId("others")).toContainText("Ask Jo");
    await expect(card.getByTestId("others")).not.toContainText("Ask Sam");
    await card.getByTestId("others").getByRole("button", { name: "Ask Priya" }).click();
    await expect(card).toContainText("Priya is on it");
    await expect(page.getByTestId("helper-h-priya")).toContainText("1 ask left tonight");
    await expect(page.getByTestId("helper-h-sam")).toContainText("Full tonight");
    await finishBoard(page);
    await expectUnveil(page);
    await expect(page.getByTestId("pay-card")).toContainText("Priya · touch switch");
  });

  test("P13 Maybe later, Start over, and back to Unveil again", async ({ page }) => {
    await fresh(page);
    await quickUnveil(page);
    await btn(page, "Maybe later").click();
    await expect(page.getByTestId("volunteer")).toHaveCount(0);
    await expect(page.getByTestId("closing-line")).toBeVisible();
    await btn(page, "Start over").click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("textarea")).toHaveValue("");
    await expect(page.getByTestId("request-card")).toContainText("OPEN REQUEST");
    await quickUnveil(page);
  });

  test("P14 ?project=stool: the stool story, the Circle, then Unveil", async ({ page }) => {
    await page.goto("/?project=stool");
    await expect(page.getByRole("heading", { name: "WHAT DO YOU WANT TO MAKE?" })).toBeVisible();
    await expect(page.getByTestId("request-card")).toHaveCount(0);
    await btn(page, "Use demo project").click();
    await expect(page.locator("textarea")).toHaveValue(STOOL_IDEA);
    await toVisualize(page);
    await expect(page.locator("[role=radio]")).toHaveCount(2);
    await pick(page, "simple");
    await toBuild(page);
    await expect(page.getByRole("heading", { name: "SIMPLE STOOL" })).toBeVisible();
    await doStep(page, "s1");
    await doStep(page, "s2");
    await doStep(page, "s3", true);
    await stuck(page, "s4");
    await bring(page);
    await expect(part(page, "p-wobble").getByTestId("suggestion")).toHaveText("Suggested: Sam · skills match · woodworking, furniture");
    await expect(page.getByTestId("helper-h-leo")).toContainText("Full tonight");
    await finishBoard(page, "SHOW IT OFF");
    await expectUnveil(page);
    await expect(page.getByText("Ready for the reading corner.")).toBeVisible();
    await expect(page.getByTestId("pay-card")).toHaveCount(0);
    await page.goto("/?project=map");
    await expect(page.getByTestId("request-card")).toBeVisible();
    await quickUnveil(page);
  });

  test("P15 Reset demo mid-flow", async ({ page }) => {
    await fresh(page);
    await mapToBuild(page);
    await doStep(page, "m1");
    await btn(page, "Reset demo").click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("textarea")).toHaveValue("");
    await quickUnveil(page);
  });

  test("P16 refresh mid-flow keeps the record", async ({ page }) => {
    await fresh(page);
    await mapToBuild(page);
    await stuck(page, "m4");
    await introduceAndBring(page);
    await part(page, "p-switch").getByRole("button", { name: "Ask Leo" }).click();
    await page.reload();
    await expect(page).toHaveURL(/\/circle$/);
    await expect(part(page, "p-switch")).toHaveAttribute("data-status", "in_progress");
    const stored = await page.evaluate(() => localStorage.getItem("mc-demo-v2"));
    expect(stored).toContain("\"stage\":\"circle\"");
    await finishBoard(page);
    await expectUnveil(page);
    await page.reload();
    await expectUnveil(page);
  });

  test("P17 browser back and forward keep progress", async ({ page }) => {
    await fresh(page);
    await mapToBuild(page);
    await doStep(page, "m1");
    await page.goBack();
    await expect(page).toHaveURL(/\/visualize$/);
    await expect(page.getByTestId("concept-patchwork")).toHaveAttribute("aria-checked", "true");
    await page.goForward();
    await expect(page).toHaveURL(/\/build$/);
    await expect(step(page, "m1")).toHaveAttribute("data-status", "done");
    await soloFinish(page);
    await expectUnveil(page);
  });

  for (const path of ["/visualize", "/scope", "/build", "/circle", "/finish"]) {
    test(`P18 opening ${path} in a fresh browser goes to Start`, async ({ page }) => {
      await fresh(page);
      await page.goto(path);
      await expect(page).toHaveURL(/\/$/);
      await quickUnveil(page);
    });
  }

  test("P19 /scope is the old name for the visualizer", async ({ page }) => {
    await fresh(page);
    await take(page);
    await toVisualize(page);
    await page.goto("/scope");
    await expect(page).toHaveURL(/\/visualize$/);
    await pick(page, "patchwork");
    await toBuild(page);
    await soloFinish(page);
    await expectUnveil(page);
  });

  test("P20 every talking block tells its story", async ({ page }) => {
    await fresh(page);
    await quickUnveil(page);
    await expect(page.getByTestId("tap-hint")).toHaveText("Tap a block.");
    const lines: Record<string, string> = {
      bodega: "My father opened this bodega in 1987.",
      laundromat: "Saturday mornings, the whole street catches up here",
      library: "I learned to read in this library.",
      bench: "I proposed on this bench in 1974.",
    };
    for (const [id, line] of Object.entries(lines)) {
      await page.getByTestId(`block-${id}`).click();
      await expect(page.getByTestId(`block-${id}`)).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByTestId("story-caption")).toContainText(line);
    }
    await shot(page, "P20-talking");
  });

  test("P21 Not yet, then Keep going, then finish", async ({ page }) => {
    await fresh(page);
    await mapToBuild(page);
    await stuck(page, "m1");
    await nudgy(page).getByRole("button", { name: "Not yet" }).click();
    await expect(step(page, "m1")).toHaveAttribute("data-status", "stuck");
    await stepBtn(page, "m1", "Keep going").click();
    await expect(step(page, "m1")).toHaveAttribute("data-status", "doing");
    await stepBtn(page, "m1", "I'm stuck").click();
    await bring(page);
    await finishBoard(page);
    await expectUnveil(page);
  });

  test("P22 back links and stepper tabs keep progress", async ({ page }) => {
    await fresh(page);
    await mapToBuild(page);
    await page.getByTestId("back-link").click();
    await expect(page).toHaveURL(/\/visualize$/);
    await toBuild(page);
    await stuck(page, "m4");
    await introduceAndBring(page);
    await page.getByTestId("back-link").click();
    await expect(page).toHaveURL(/\/build$/);
    await expect(step(page, "m4")).toHaveAttribute("data-status", "stuck");
    await page.getByRole("link", { name: /CIRCLE/ }).click();
    await expect(page).toHaveURL(/\/circle$/);
    await finishBoard(page);
    await expectUnveil(page);
    await page.getByTestId("back-link").click();
    await expect(page).toHaveURL(/\/circle$/);
    await page.getByRole("link", { name: /UNVEIL/ }).click();
    await expectUnveil(page);
  });
});
