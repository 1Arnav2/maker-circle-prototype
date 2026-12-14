// Dev helper: screenshot a path at 390x844 and 1440x900 and report fonts and console errors.
// Usage: node scripts/shot.mjs <name> <path> [setup-js]
import { chromium } from "@playwright/test";

const [name, path = "/", setup] = process.argv.slice(2);
const base = process.env.BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch();
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(base + path);
  if (setup) await page.evaluate(setup);
  if (setup) await page.goto(base + path);
  await page.waitForTimeout(1800);
  const fonts = await page.evaluate(() => {
    const f = (sel) => { const el = document.querySelector(sel); return el ? getComputedStyle(el).fontFamily.split(",")[0] : null; };
    return { h1: f("h1"), body: f("body"), stepper: f("nav span, nav a") };
  });
  const file = `artifacts/screens/dev-${name}-${w}.png`;
  await page.screenshot({ path: file });
  console.log(file, JSON.stringify(fonts), errors.length ? "ERRORS: " + errors.join(" | ") : "no console errors");
  await page.close();
}
await browser.close();
