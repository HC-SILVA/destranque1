import { defineConfig } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:5173";
const startsLocalServers = !process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: "list",
  use: {
    baseURL,
    ignoreHTTPSErrors: baseURL.startsWith("https://destranque.local"),
    trace: "retain-on-failure",
  },
  ...(startsLocalServers && {
    webServer: [
      {
        command: "npm --prefix backend run dev",
        url: "http://localhost:4000/health",
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
      {
        command: "npm --prefix frontend run dev -- --host localhost",
        url: baseURL,
        env: { CI: "true" },
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
    ],
  }),
});
