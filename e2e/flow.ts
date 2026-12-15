import { expect, type Page } from "@playwright/test";

/** Shared steps for the e2e tests. Every helper waits for what the screen should show next. */

export const MAP_IDEA = "A knitted map of NYC. Press a block and it tells a story about that place.";
export const STOOL_IDEA = "A small wooden stool for my reading corner.";
export const MAP_STEPS = ["m1", "m2", "m3", "m4", "m5", "m6"];

export const btn = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" });
export const step = (page: Page, id: string) => page.getByTestId(`step-${id}`);
export const stepBtn = (page: Page, id: string, name: string) => step(page, id).getByRole("button", { name, exact: true });
export const nudgy = (page: Page) => page.getByTestId("nudgy");
export const part = (page: Page, id: string) => page.getByTestId(`part-${id}`);

export async function fresh(page: Page, query = "") {
  await page.goto(`/?reset=1${query}`);
  await expect(page.getByRole("heading", { name: "WHAT DO YOU WANT TO MAKE?" })).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
}

export async function take(page: Page) {
  await btn(page, "Take this on").click();
  await expect(page.locator("textarea")).toHaveValue(MAP_IDEA);
}

export async function toVisualize(page: Page) {
  await btn(page, "SHOW ME WHAT I COULD MAKE").click();
  await expect(page).toHaveURL(/\/visualize$/);
  await expect(page.locator("[role=radio]").first()).toBeVisible({ timeout: 8000 });
}

export async function pick(page: Page, id: string) {
  await page.getByTestId(`concept-${id}`).click();
  await expect(page.getByTestId(`concept-${id}`)).toHaveAttribute("aria-checked", "true");
}

export async function tweak(page: Page, tweakId: string, label: string) {
  const chip = page.getByTestId(`tweak-${tweakId}`).getByRole("button", { name: label, exact: true });
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
}

export async function toBuild(page: Page) {
  await btn(page, "BUILD WITH NUDGY").click();
  await expect(page).toHaveURL(/\/build$/);
}

/** Take the request, see the map, pick a concept, go to Build. */
export async function mapToBuild(page: Page, concept = "patchwork") {
  await take(page);
  await toVisualize(page);
  await pick(page, concept);
  await toBuild(page);
}

/** Start a step, answering Nudgy's risky check with I've got it if it shows. */
export async function startStep(page: Page, id: string) {
  await stepBtn(page, id, "Start").click();
  if (await step(page, id).getByTestId("lamp").count()) {
    await expect(nudgy(page)).toContainText("This one's hard to undo. Want a quick check first?");
    await nudgy(page).getByRole("button", { name: "I've got it" }).click();
    await expect(nudgy(page)).toHaveCount(0);
  }
}

export async function doStep(page: Page, id: string, save = false) {
  await startStep(page, id);
  await stepBtn(page, id, "Done").click();
  await expect(step(page, id)).toHaveAttribute("data-status", "done");
  if (save) {
    await stepBtn(page, id, "Save checkpoint").click();
    await expect(step(page, id).getByText("Checkpoint saved")).toBeVisible();
  }
}

export async function stuck(page: Page, id: string) {
  await startStep(page, id);
  await stepBtn(page, id, "I'm stuck").click();
  await expect(nudgy(page)).toBeVisible();
}

/** Nudgy's skill-fit intro: Introduce us, Leo says yes, bring it to the Circle. */
export async function introduceAndBring(page: Page) {
  await expect(nudgy(page).getByTestId("skill-fit")).toContainText("Leo, 2 km away, just built a touch sensor. Want me to introduce you?");
  await nudgy(page).getByRole("button", { name: "Introduce us" }).click();
  await expect(nudgy(page)).toContainText("Asking Leo...");
  await expect(nudgy(page).getByTestId("intro-yes")).toHaveText("Leo said yes. He can try his sensor on your map Thursday.", { timeout: 4000 });
  await nudgy(page).getByRole("button", { name: "Bring it to the Circle" }).click();
  await expect(page).toHaveURL(/\/circle$/);
}

/** The plain hand-off (no intro): bring it to the Circle. */
export async function bring(page: Page) {
  await expect(nudgy(page)).toContainText("This might need a second pair of eyes. Bring it to Thursday's circle?");
  await nudgy(page).getByRole("button", { name: "Bring it to the Circle" }).click();
  await expect(page).toHaveURL(/\/circle$/);
}

/** Ask the suggested helper for every open part and mark each done. */
export async function finishBoard(page: Page, unveil = "UNVEIL AT THE LIBRARY") {
  const going = page.getByTestId("col-in_progress").locator("article");
  while (await going.count()) await going.first().getByRole("button", { name: "Mark done" }).click();
  const open = page.getByTestId("col-open").locator("article");
  while (await open.count()) {
    const card = open.first();
    const id = await card.getAttribute("data-testid");
    await card.getByRole("button", { name: /^Ask (?!someone)/ }).first().click();
    const moved = page.getByTestId(id!);
    await expect(moved).toHaveAttribute("data-status", "in_progress");
    await moved.getByRole("button", { name: "Mark done" }).click();
    await expect(moved).toHaveAttribute("data-status", "done");
  }
  await expect(page.getByTestId("finished-banner")).toBeVisible();
  await btn(page, unveil).click();
  await expect(page).toHaveURL(/\/finish$/);
}

/** Finish every step alone, then unveil from Build. */
export async function soloFinish(page: Page, ids = MAP_STEPS, unveil = "UNVEIL AT THE LIBRARY") {
  for (const id of ids) {
    const status = await step(page, id).getAttribute("data-status");
    if (status === "done") continue;
    if (status === "stuck") {
      await stepBtn(page, id, "Done").click();
      continue;
    }
    if (status === "doing") await stepBtn(page, id, "Done").click();
    else await doStep(page, id);
  }
  await expect(page.getByTestId("all-done")).toContainText("ALL STEPS DONE");
  await btn(page, unveil).click();
  await expect(page).toHaveURL(/\/finish$/);
}

/** From a fresh Start screen, the shortest way to Unveil. */
export async function quickUnveil(page: Page) {
  await mapToBuild(page);
  await soloFinish(page);
  await expectUnveil(page);
}

export async function expectUnveil(page: Page) {
  await expect(page).toHaveURL(/\/finish$/);
  await expect(page.getByRole("heading", { name: "UNVEILED" })).toBeVisible();
  await expect(page.getByTestId("closing-line")).toHaveText("MAKING ALONE STALLS. MAKING TOGETHER FINISHES.");
}

export const recap = (page: Page) => page.getByRole("list", { name: "Build recap" });
