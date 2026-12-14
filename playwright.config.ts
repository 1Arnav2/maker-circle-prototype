import { defineConfig } from "@playwright/test";

// Production build by default: offline only works there (dev compiles routes on demand).
const prod = process.env.E2E_DEV !== "1";
const port = 3000;

export default defineConfig({
  testDir: "e2e",
  timeout: 180_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  outputDir: "test-results",
  use: { baseURL: `http://localhost:${port}`, trace: "off" },
  projects: [
    { name: "phone", use: { viewport: { width: 390, height: 844 } } },
    { name: "projector", use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: prod ? "npm run build && npm run start" : "npm run dev",
    port,
    reuseExistingServer: !prod,
    timeout: 240_000,
    env: { DEMO_MODE: "true" },
  },
});
