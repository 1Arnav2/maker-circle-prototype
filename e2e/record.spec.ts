import { test } from "@playwright/test";
import { runDemoPath } from "./demoPath";

test.use({ viewport: { width: 390, height: 844 }, video: { mode: "on", size: { width: 390, height: 844 } } });

test("record the demo path to artifacts/demo.webm", async ({ page }, info) => {
  test.skip(info.project.name !== "phone", "recorded once, at phone size");
  await runDemoPath(page, info, { pace: 900, shots: false, tag: "", offline: false });
  await page.waitForTimeout(2500); // hold on the closing line
  const video = page.video();
  await page.close();
  await video?.saveAs("artifacts/demo.webm");
});
