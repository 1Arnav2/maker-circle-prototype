import { expect, test, type Page } from "@playwright/test";
import { finishBoard, fresh, introduceAndBring, mapToBuild, soloFinish, stuck } from "./flow";

async function toBuild(page: Page) {
  await fresh(page);
  await mapToBuild(page);
}

test.describe("global P0 checks", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "phone", "phone only"));

  test("G1 phone frame: full-bleed on phone, 390x844 framed at desktop", async ({ page }) => {
    await page.goto("/?reset=1");
    const frame = page.getByTestId("phone-frame");
    const phone = await frame.boundingBox();
    expect(phone?.width).toBe(390);
    expect(await frame.evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe("0px");
    await page.setViewportSize({ width: 1440, height: 900 });
    const desk = await frame.boundingBox();
    expect(desk?.width).toBe(390);
    expect(desk?.height).toBe(844);
    expect(Math.round((desk?.x ?? 0) + 195)).toBe(720);
    // Chrome snaps 1.5 px borders to whole device pixels at DPR 1.
    expect(await frame.evaluate((el) => getComputedStyle(el).borderTopWidth)).toMatch(/^1(\.5)?px$/);
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(238, 236, 225)");
  });

  test("fonts: Bungee for headings and labels, Space Mono for body", async ({ page }) => {
    await page.goto("/?reset=1");
    const fam = (sel: string) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).fontFamily);
    expect(await fam("h1")).toMatch(/^Bungee/);
    expect(await fam("nav span")).toMatch(/^Bungee/);
    expect(await fam("textarea")).toMatch(/Space Mono/);
    expect(await page.evaluate(() => document.fonts.check("16px Bungee") && document.fonts.check("16px 'Space Mono'"))).toBe(true);
  });

  test("G2 stepper states and going back keeps progress", async ({ page }) => {
    await toBuild(page);
    await page.getByTestId("step-m1").getByRole("button", { name: "Start", exact: true }).click();
    const nav = page.getByRole("navigation", { name: "Progress" });
    await expect(nav.locator("[data-state=current]")).toHaveText("BUILD");
    await expect(nav.locator("[data-state=done]")).toHaveText(["IDEA", "SEE IT"]);
    await expect(nav.locator("[data-state=future]")).toHaveText(["CIRCLE", "UNVEIL"]);
    await nav.getByRole("link", { name: /SEE IT/ }).click();
    await expect(page).toHaveURL(/\/visualize$/);
    await expect(page.getByText("Reading your idea...")).toHaveCount(0);
    await expect(page.getByTestId("concept-patchwork")).toHaveAttribute("aria-checked", "true");
    await expect(nav.locator("[data-state=done]")).toHaveText(["IDEA", "BUILD"]);
    await page.getByRole("button", { name: "BUILD WITH NUDGY" }).click();
    await expect(page.getByTestId("step-m1")).toHaveAttribute("data-status", "doing");
  });

  test("G3 refresh keeps the record", async ({ page }) => {
    await toBuild(page);
    await page.getByTestId("step-m1").getByRole("button", { name: "Start", exact: true }).click();
    await page.getByRole("button", { name: "EXPLAIN" }).click();
    await page.reload();
    await expect(page).toHaveURL(/\/build$/);
    await expect(page.getByTestId("step-m1")).toHaveAttribute("data-status", "doing");
    await expect(page.getByRole("button", { name: "EXPLAIN" })).toHaveAttribute("aria-pressed", "true");
    const stored = await page.evaluate(() => localStorage.getItem("mc-demo-v2"));
    expect(stored).toContain("\"stage\":\"build\"");
  });

  test("G4 reset from footer and from ?reset=1", async ({ page }) => {
    await toBuild(page);
    await page.getByRole("button", { name: "Reset demo" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("textarea")).toHaveValue("");
    await expect(page.getByRole("button", { name: "SHOW ME WHAT I COULD MAKE" })).toBeDisabled();
    await toBuild(page);
    await page.goto("/build?reset=1");
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("textarea")).toHaveValue("");
  });

  test("stage guards send an empty record back to start", async ({ page }) => {
    await page.goto("/?reset=1");
    await expect(page.locator("textarea")).toBeVisible();
    for (const path of ["/visualize", "/build", "/circle", "/finish"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/$/);
    }
  });

  test("S-3 primary button needs text first", async ({ page }) => {
    await page.goto("/?reset=1");
    const btn = page.getByRole("button", { name: "SHOW ME WHAT I COULD MAKE" });
    await expect(btn).toBeDisabled();
    await page.locator("textarea").fill("A lamp");
    await expect(btn).toBeEnabled();
  });

  test("B-8 Ask Nudgy shows help at the chosen level for the current step", async ({ page }) => {
    await toBuild(page);
    await page.getByRole("button", { name: "SHOW ME", exact: true }).click();
    await page.getByRole("button", { name: "Ask Nudgy" }).click();
    await expect(page.getByTestId("help-text")).toHaveText("Cast on 20 stitches, knit 28 rows in stockinette, bind off, and pin each block to 10 cm.");
  });

  test("S-4 a picked parts photo is compressed under 300 KB", async ({ page }) => {
    await page.goto("/?reset=1");
    const png = await page.evaluate(() => {
      const c = document.createElement("canvas");
      c.width = 2400; c.height = 1800;
      const g = c.getContext("2d")!;
      for (let i = 0; i < 4000; i++) { g.fillStyle = `hsl(${i % 360} 60% 50%)`; g.fillRect((i * 37) % 2400, (i * 53) % 1800, 40, 40); }
      return c.toDataURL("image/png").split(",")[1];
    });
    await page.getByTestId("parts-file").setInputFiles({ name: "parts.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
    const img = page.getByRole("img", { name: /Parts photo/ });
    await expect(img).toBeVisible();
    const size = await img.evaluate((el) => (el as HTMLImageElement).src.length * 0.75);
    expect(size).toBeLessThan(300_000);
  });
});

/** Nothing wider than the screen: no sideways scroll on the page or inside the app. */
async function expectNoSideScroll(page: Page, where: string) {
  const o = await page.evaluate(() => {
    const s = document.getElementById("screen")!;
    return { page: document.documentElement.scrollWidth - innerWidth, screen: s.scrollWidth - s.clientWidth };
  });
  expect(o, `side scroll on ${where}`).toEqual({ page: 0, screen: 0 });
}

test.describe("end to end without getting stuck", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "phone", "phone only"));

  test("all steps done on Build leads to Unveil, circle shown as skipped", async ({ page }) => {
    await toBuild(page);
    await expect(page.getByRole("button", { name: "UNVEIL AT THE LIBRARY" })).toHaveCount(0);
    await soloFinish(page);
    const recap = page.getByRole("list", { name: "Build recap" });
    await expect(recap).toContainText("Idea · seen in 3 versions, picked PATCHWORK");
    await expect(recap).toContainText("Circle · made it on my own");
    const states = await page.locator("nav[aria-label=Progress] > *").evaluateAll((els) => els.map((e) => e.getAttribute("data-state")));
    expect(states).toEqual(["done", "done", "done", "future", "current"]);
    await page.reload();
    await expect(page).toHaveURL(/\/finish$/);
    await page.getByRole("button", { name: "Count me in" }).click();
    await expect(page.getByText("You're on next week's helper list.")).toBeVisible();
  });

  test("reduced motion: the map still works with animations off", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await toBuild(page);
    await stuck(page, "m4");
    await introduceAndBring(page);
    await finishBoard(page);
    const ring = page.getByTestId("block-bodega").locator(".mc-ring");
    expect(await ring.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
  });
});

test.describe("phone widths", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "phone", "phone only"));

  for (const [w, h] of [[320, 640], [360, 740], [430, 932]] as const) {
    test(`every screen fits ${w}x${h} with no sideways scroll`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("/?reset=1");
      await page.getByRole("button", { name: "Take this on" }).click();
      await expectNoSideScroll(page, "start");
      await page.getByRole("button", { name: "SHOW ME WHAT I COULD MAKE" }).click();
      await page.getByTestId("concept-patchwork").click();
      await expectNoSideScroll(page, "visualize");
      await page.getByRole("button", { name: "BUILD WITH NUDGY" }).click();
      await expectNoSideScroll(page, "build");
      await stuck(page, "m4");
      await expectNoSideScroll(page, "build with Nudgy");
      await introduceAndBring(page);
      await expectNoSideScroll(page, "circle");
      await finishBoard(page);
      await expectNoSideScroll(page, "unveil");
      await expect(page.getByRole("button", { name: "Count me in" })).toBeVisible();
      await page.waitForTimeout(600); // let the page fade-in settle
      await page.screenshot({ path: `artifacts/screens/w${w}-finish.png` });
    });
  }
});
