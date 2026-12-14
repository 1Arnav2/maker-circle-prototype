import { defineConfig } from "@playwright/test";

// Production build by default: offline only works there (dev compiles routes on demand).
const prod = process.env.E2E_DEV !== "1";
// E2E_PORT lets the tests run while something else holds 3000.
const port = Number(process.env.E2E_PORT ?? 3000);
// BASE_URL runs the tests against a deployed site instead of a local build.
const remote = process.env.BASE_URL;

export default defineConfig({
  testDir: "e2e",
  timeout: 180_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  outputDir: "test-results",
  use: { baseURL: remote ?? `http://localhost:${port}`, trace: "off" },
  projects: [
    { name: "phone", use: { viewport: { width: 390, height: 844 } } },
    { name: "projector", use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: remote ? undefined : {
    command: prod ? `npm run build && npx next start -p ${port}` : `npx next dev -p ${port}`,
    port,
    reuseExistingServer: !prod,
    timeout: 240_000,
    env: { DEMO_MODE: "true", ...(process.env.E2E_PORT ? { NEXT_DIST_DIR: ".next-e2e" } : {}) },
  },
});
