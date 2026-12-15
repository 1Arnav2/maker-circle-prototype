import { expect, type Locator, type Page, type TestInfo } from "@playwright/test";
import { MAP_IDEA, nudgy, part, step, stepBtn } from "./flow";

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

/** Runs the main click path in CHANGE 02 §5 and asserts what each step shows. */
export async function runDemoPath(page: Page, info: TestInfo, o: PathOptions) {
  const screen = page.locator("#screen");
  const pause = () => (o.pace ? page.waitForTimeout(o.pace) : Promise.resolve());
  const shot = async (name: string) => {
    // Checks on every screen we stop at: at most one solid red card, no em dash in visible text.
    const highlights = await page.evaluate(() => {
      const reds = ["rgb(192, 80, 77)", "rgb(183, 66, 62)"];
      return [...document.querySelectorAll("#screen *")].filter((el) => {
        if (el.matches("[data-screen-bg]") || el.closest("button, a, nav, svg")) return false;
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
  const click = async (target: Locator) => {
    await target.click();
    await pause();
  };
  const b = (name: string) => page.getByRole("button", { name, exact: true });

  await page.goto("/?reset=1");
  await expect(page.getByRole("heading", { name: "WHAT DO YOU WANT TO MAKE?" })).toBeVisible();
  await page.waitForLoadState("networkidle");
  if (o.offline) await page.context().setOffline(true);
  await shot("00-start");

  // 1 · Take this on: the library's paid request fills the demo
  await click(b("Take this on"));
  await expect(page.locator("textarea")).toHaveValue(MAP_IDEA);
  await expect(page.getByRole("img", { name: /yarn shelf/ })).toBeVisible();
  await expect(page.getByRole("group", { name: "Make with others?" }).getByRole("button", { name: "Yes" })).toHaveAttribute("aria-pressed", "true");
  await shot("01-start-taken");

  // 2 · Show me what I could make: knitting thinking state, then three maps
  await page.getByRole("button", { name: "SHOW ME WHAT I COULD MAKE" }).click();
  await expect(page.getByText("Reading your idea...")).toBeVisible();
  await shot("02-visualize-thinking");
  await expect(page.locator("[role=radio]")).toHaveCount(3, { timeout: 5000 });
  await pause();
  await shot("03-visualize-concepts");

  // 3 · Pick PATCHWORK, tweak one chip
  await click(page.getByTestId("concept-patchwork"));
  await expect(page.getByTestId("concept-patchwork")).toHaveAttribute("aria-checked", "true");
  await shot("04-visualize-picked");
  await click(page.getByTestId("tweak-accent").getByRole("button", { name: "Rust", exact: true }));
  await page.getByTestId("missing-piece").scrollIntoViewIfNeeded();
  await expect(page.getByTestId("missing-piece")).toContainText("MISSING PIECE: touch to play needs electronics.");
  await shot("05-visualize-missing-piece");
  await screen.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await shot("05b-visualize-plan");

  // 4 · Build with Nudgy: six steps, lamps on 3 and 4
  await click(page.getByRole("button", { name: "BUILD WITH NUDGY" }));
  await expect(page).toHaveURL(/\/build$/);
  await expect(page.locator("ol[aria-label=Steps] > li")).toHaveCount(6);
  for (const id of ["m3", "m4"]) await expect(step(page, id).getByTestId("lamp")).toBeVisible();
  await shot("06-build");

  // 5 · Steps 1 and 2 with checkpoints, Nudgy quiet
  for (const id of ["m1", "m2"]) {
    await click(stepBtn(page, id, "Start"));
    await expect(nudgy(page)).toHaveCount(0);
    await click(stepBtn(page, id, "Done"));
    await click(stepBtn(page, id, "Save checkpoint"));
  }
  await shot("07-build-checkpoints");

  // 6 · Step 3 is risky: Nudgy asks first
  await click(stepBtn(page, "m3", "Start"));
  await expect(nudgy(page)).toContainText("This one's hard to undo. Want a quick check first?");
  await shot("08-build-nudgy-risky");
  await click(nudgy(page).getByRole("button", { name: "I've got it" }));
  await click(stepBtn(page, "m3", "Done"));

  // 7 · Step 4: stuck, one hint, then the skill-fit intro to Leo
  await click(stepBtn(page, "m4", "Start"));
  await click(nudgy(page).getByRole("button", { name: "I've got it" }));
  await click(stepBtn(page, "m4", "I'm stuck"));
  await expect(page.getByTestId("help-text")).toHaveText("Conductive yarn pads connect to a touch board. Test one pad before stitching the rest.");
  await expect(nudgy(page).getByTestId("skill-fit")).toContainText("Leo, 2 km away, just built a touch sensor. Want me to introduce you?");
  await shot("09-build-skill-fit");
  await click(nudgy(page).getByRole("button", { name: "Introduce us" }));
  await expect(nudgy(page).getByTestId("intro-yes")).toHaveText("Leo said yes. He can try his sensor on your map Thursday.", { timeout: 4000 });
  await shot("10-build-leo-yes");

  // 8 · Thursday Circle: the project board
  await click(nudgy(page).getByRole("button", { name: "Bring it to the Circle" }));
  await expect(page).toHaveURL(/\/circle$/);
  await expect(page.getByRole("heading", { name: "THURSDAY MAKER CIRCLE" })).toBeVisible();
  await expect(part(page, "p-switch").getByTestId("suggestion")).toHaveText("Suggested: Leo · skills match · electronics, sensors");
  await expect(page.getByTestId("helper-h-sam")).toContainText("Full tonight");
  await shot("11-circle");

  // 9 · Every part: ask, then mark done
  const open = page.getByTestId("col-open").locator("article");
  let first = true;
  while (await open.count()) {
    const card = open.first();
    const id = (await card.getAttribute("data-testid"))!;
    await click(card.getByRole("button", { name: /^Ask (?!someone)/ }).first());
    await expect(page.getByTestId(id)).toHaveAttribute("data-status", "in_progress");
    if (first) await shot("12-circle-in-progress");
    first = false;
    await click(page.getByTestId(id).getByRole("button", { name: "Mark done" }));
  }
  await expect(page.getByTestId("finished-banner")).toHaveText("MAP FINISHED. TOGETHER.");
  await expect(page.getByTestId("mini-map")).toHaveAttribute("data-filled", "24");
  await shot("13-circle-finished");

  // 10 · Unveil: the map talks
  await click(page.getByRole("button", { name: "UNVEIL AT THE LIBRARY" }));
  await expect(page).toHaveURL(/\/finish$/);
  await expect(page.getByTestId("tap-hint")).toHaveText("Tap a block.");
  await shot("14-unveil");
  await click(page.getByTestId("block-bodega"));
  await expect(page.getByTestId("story-caption")).toContainText("My father opened this bodega in 1987.");
  await shot("15-unveil-bodega");
  await page.getByTestId("pay-card").scrollIntoViewIfNeeded();
  await expect(page.getByTestId("pay-card")).toContainText("Leo · touch switch");
  await shot("16-unveil-paid");

  // 11 · Count me in: the city lights up
  await click(page.getByRole("button", { name: "Count me in" }));
  await expect(page.getByText("You're on next week's helper list.")).toBeVisible();
  await expect(page.getByTestId("city-circles")).toBeVisible();
  await page.waitForTimeout(o.shots ? 1800 : 0);
  await page.getByTestId("closing-line").scrollIntoViewIfNeeded();
  await shot("17-unveil-city");
}
