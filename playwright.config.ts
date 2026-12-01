import { defineConfig, devices } from "@playwright/test";

// E2E regression suite for the storefront. Runs against the production build (`npm run test:e2e` builds
// first, then this starts `next start`) on its own port and its own SQLite file, so it never touches the
// dev server on :3000 or data/greenly.db.
const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "e2e",
  outputDir: "reports/playwright/results",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Default HTML folder, so a bare `npx playwright show-report` opens it.
  reporter: [["list"], ["html", { outputFolder: "playwright-report", open: "never" }]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    // Builds only when no build exists, so a bare `npx playwright test` works; `npm run test:e2e` always rebuilds.
    // Parentheses matter: in cmd.exe `a || b && c` skips c too when a succeeds.
    command: `(node -e "process.exit(require('fs').existsSync('.next/BUILD_ID') ? 0 : 1)" || npm run build) && npm run start -- -p ${PORT}`,
    url: `${baseURL}/api/categories`,
    env: { DATABASE_PATH: "data/e2e.db" },
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
  },
});
