import { defineConfig } from "@playwright/test";

const selectedBrowser = (process.env.PW_BROWSER ?? "chromium").toLowerCase();

const browserConfig: Record<string, {
  name: string;
  use: { browserName: "chromium" | "firefox" | "webkit"; channel?: string };
}> = {
  chrome: {
    name: "Google Chrome",
    use: { browserName: "chromium", channel: "chrome" },
  },
  edge: {
    name: "Microsoft Edge",
    use: { browserName: "chromium", channel: "msedge" },
  },
  firefox: {
    name: "Mozilla Firefox",
    use: { browserName: "firefox" },
  },
  safari: {
    name: "Safari (Playwright WebKit)",
    use: { browserName: "webkit" },
  },
  // Default keeps direct `npx playwright test` commands working.
  chromium: {
    name: "Playwright Chromium",
    use: { browserName: "chromium" },
  },
};

const selected = browserConfig[selectedBrowser];
if (!selected) {
  throw new Error(
    `Unsupported PW_BROWSER "${selectedBrowser}". Choose chrome, edge, firefox, or safari.`,
  );
}

export default defineConfig({
  testDir: "./playwright/tests",
  testMatch: "**/*.spec.ts",
  timeout: 60_000,
  workers: 1,
  fullyParallel: false,
  reporter: [["list"], ["./src/excel-reporter.ts"]],
  projects: [
    {
      name: selected.name,
      use: {
        ...selected.use,
        headless: false,
        trace: "retain-on-failure",
        screenshot: "only-on-failure",
        video: "retain-on-failure",
      },
    },
  ],
  outputDir: "output/test-artifacts",
});
