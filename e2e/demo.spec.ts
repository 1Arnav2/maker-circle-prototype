import { expect, test, type Page } from "@playwright/test";
import { runDemoPath, type PathOptions } from "./demoPath";

/** Collect console errors and any request that leaves this machine. */
function watch(page: Page) {
  const errors: string[] = [];
  const external: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("request", (r) => {
    const host = new URL(r.url()).hostname;
    if (!["localhost", "127.0.0.1"].includes(host) && !r.url().startsWith("data:") && !r.url().startsWith("blob:")) external.push(r.url());
  });
  return { errors, external };
}

const base: PathOptions = { pace: 0, shots: false, tag: "", offline: false };

test.describe.serial("demo path (docs/04 §2)", () => {
  test("run 1 online, with screenshots", async ({ page }, info) => {
    const w = watch(page);
    await runDemoPath(page, info, { ...base, shots: true });
    expect(w.errors).toEqual([]);
    expect(w.external).toEqual([]);
  });

  test("run 2 online", async ({ page }, info) => {
    const w = watch(page);
    await runDemoPath(page, info, base);
    expect(w.errors).toEqual([]);
  });

  test("run 1 offline after first load", async ({ page }, info) => {
    const w = watch(page);
    await runDemoPath(page, info, { ...base, offline: true });
    expect(w.errors).toEqual([]);
  });

  test("run 2 offline after first load", async ({ page }, info) => {
    const w = watch(page);
    await runDemoPath(page, info, { ...base, offline: true, shots: info.project.name === "phone", tag: "-offline" });
    expect(w.errors).toEqual([]);
  });

  test("at human speed (900 ms per click) the path takes under 75 s", async ({ page }, info) => {
    test.skip(info.project.name !== "phone", "timed once, on the phone size");
    const w = watch(page);
    const t0 = Date.now();
    await runDemoPath(page, info, { ...base, pace: 900 });
    const seconds = (Date.now() - t0) / 1000;
    console.log(`demo path at human speed: ${seconds.toFixed(1)} s`);
    expect(seconds).toBeLessThan(75);
    expect(w.errors).toEqual([]);
  });
});
