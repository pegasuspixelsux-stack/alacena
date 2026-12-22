import { defineConfig, devices } from "@playwright/test";

// Port 3000 by default; `PORT=3100 npm run test:e2e` if another app holds it.
const port = process.env.PORT ?? "3000";
const url = `http://localhost:${port}`;

export default defineConfig({
  testDir: "./tests",
  reporter: "list",
  workers: 1, // one dev server compiling on demand
  // Dev compiles each route on first visit.
  timeout: 120_000,
  expect: { timeout: 20_000 },
  use: { baseURL: url, trace: "retain-on-failure" },
  // iPhone 14 emulation on Chromium (the only browser installed) at 390x844.
  projects: [
    {
      name: "mobile",
      use: { ...devices["iPhone 14"], browserName: "chromium", viewport: { width: 390, height: 844 } },
    },
  ],
  webServer: {
    command: `npm run dev -- --port ${port}`,
    url,
    // Opt in, so the tests never run against some other project on the same port.
    reuseExistingServer: !!process.env.REUSE_SERVER,
    timeout: 180_000,
  },
});
