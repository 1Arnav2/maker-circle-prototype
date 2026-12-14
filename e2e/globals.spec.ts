import { expect, test, type Page } from "@playwright/test";

async function toBuild(page: Page) {
  await page.goto("/?reset=1");
  await page.getByRole("button", { name: "Use demo project" }).click();
  await page.getByRole("button", { name: "CHECK IF I CAN BUILD IT" }).click();
  await expect(page.getByTestId("verdict-card")).toContainText("BUILDABLE WITH CHANGES");
  await page.getByTestId("option-mini").click();
  await page.getByRole("button", { name: "START BUILDING" }).click();
  await expect(page).toHaveURL(/\/build$/);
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
    await page.getByTestId("step-s1").getByRole("button", { name: "Start", exact: true }).click();
    const nav = page.getByRole("navigation", { name: "Progress" });
    await expect(nav.locator("[data-state=current]")).toHaveText("BUILD");
    await expect(nav.locator("[data-state=done]")).toHaveText(["SCOPE"]);
    await expect(nav.locator("[data-state=future]")).toHaveText(["CIRCLE", "FINISH"]);
    await nav.getByRole("link", { name: /SCOPE/ }).click();
    await expect(page).toHaveURL(/\/scope$/);
    await expect(page.getByText("Checking your parts...")).toHaveCount(0);
    await expect(page.getByTestId("option-mini")).toHaveAttribute("aria-checked", "true");
    await expect(nav.locator("[data-state=done]")).toHaveText(["BUILD"]);
    await page.getByRole("button", { name: "START BUILDING" }).click();
    await expect(page.getByTestId("step-s1")).toHaveAttribute("data-status", "doing");
    // Picking the other option regenerates the steps.
    await nav.getByRole("link", { name: /SCOPE/ }).click();
    await page.getByTestId("option-full").click();
    await page.getByRole("button", { name: "START BUILDING" }).click();
    await expect(page.getByTestId("step-f1")).toHaveAttribute("data-status", "todo");
  });

  test("G3 refresh keeps the record", async ({ page }) => {
    await toBuild(page);
    await page.getByTestId("step-s1").getByRole("button", { name: "Start", exact: true }).click();
    await page.getByRole("button", { name: "EXPLAIN" }).click();
    await page.reload();
    await expect(page).toHaveURL(/\/build$/);
    await expect(page.getByTestId("step-s1")).toHaveAttribute("data-status", "doing");
    await expect(page.getByRole("button", { name: "EXPLAIN" })).toHaveAttribute("aria-pressed", "true");
    const stored = await page.evaluate(() => localStorage.getItem("mc-demo-v1"));
    expect(stored).toContain("\"stage\":\"build\"");
  });

  test("G4 reset from footer and from ?reset=1", async ({ page }) => {
    await toBuild(page);
    await page.getByRole("button", { name: "Reset demo" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("textarea")).toHaveValue("");
    await expect(page.getByRole("button", { name: "CHECK IF I CAN BUILD IT" })).toBeDisabled();
    await toBuild(page);
    await page.goto("/build?reset=1");
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("textarea")).toHaveValue("");
  });

  test("stage guards send an empty record back to start", async ({ page }) => {
    await page.goto("/?reset=1");
    await expect(page.locator("textarea")).toBeVisible();
    for (const path of ["/scope", "/build", "/circle", "/finish"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/$/);
    }
  });

  test("S-3 primary button needs text first", async ({ page }) => {
    await page.goto("/?reset=1");
    const btn = page.getByRole("button", { name: "CHECK IF I CAN BUILD IT" });
    await expect(btn).toBeDisabled();
    await page.locator("textarea").fill("A lamp");
    await expect(btn).toBeEnabled();
  });

  test("B-8 Ask Nudgy shows help at the chosen level for the current step", async ({ page }) => {
    await toBuild(page);
    await page.getByRole("button", { name: "SHOW ME" }).click();
    await page.getByRole("button", { name: "Ask Nudgy" }).click();
    await expect(page.getByTestId("help-text")).toHaveText("Clamp the board, measure 45 cm from the squared end four times, and mark each line with a square.");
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
    const img = page.getByRole("img", { name: "Parts photo" });
    await expect(img).toBeVisible();
    const size = await img.evaluate((el) => (el as HTMLImageElement).src.length * 0.75);
    expect(size).toBeLessThan(300_000);
  });
});
