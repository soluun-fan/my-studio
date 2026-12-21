import { defineConfig } from "playwright/test";

/**
 * Browser tests (`tests/e2e`, `npx playwright test`): the owner's CLO video walked in /studio, in the installed Chrome.
 * Set URAN_E2E_URL to test a server that is already running (e.g. http://localhost:3003); otherwise one is started on :3100.
 */
const url = process.env.URAN_E2E_URL;

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "**/*.spec.ts",
  timeout: 15 * 60_000,
  expect: { timeout: 30_000 },
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: url ?? "http://localhost:3100",
    channel: "chrome",
    viewport: { width: 1500, height: 950 },
    launchOptions: { args: ["--use-gl=angle"] },
    acceptDownloads: true,
    actionTimeout: 20_000,
    trace: "retain-on-failure",
  },
  webServer: url ? undefined : { command: "npx next dev -p 3100", url: "http://localhost:3100/studio", timeout: 300_000, reuseExistingServer: true },
});
