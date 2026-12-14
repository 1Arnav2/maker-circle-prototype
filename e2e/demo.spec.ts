import { expect, test } from "@playwright/test";
import { runDemoPath } from "./demoPath";

test("demo path", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await runDemoPath(page, info, { pace: 0, shots: true, tag: "", offline: false });
  expect(errors).toEqual([]);
});
