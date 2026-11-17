import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const rl = createInterface({ input, output });

async function ask(question) {
  return (await rl.question(question)).trim();
}

function normalizeUrl(raw) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("That does not look like a valid URL. Include https:// or http://.");
  }
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only http:// and https:// URLs are supported.");
  }
  return url.href;
}

const browsers = [
  { key: "chrome", label: "Google Chrome", engine: "chromium", codegenBrowser: "chromium" },
  { key: "edge", label: "Microsoft Edge", engine: "chromium", codegenBrowser: "chromium" },
  { key: "firefox", label: "Mozilla Firefox", engine: "firefox", codegenBrowser: "firefox" },
  { key: "safari", label: "Safari (Playwright WebKit)", engine: "webkit", codegenBrowser: "webkit" },
];

try {
  console.log("\n=== Browser test recording ===");
  const rawUrl = await ask("1) Enter the website URL (including https://): ");
  const url = normalizeUrl(rawUrl);

  console.log("\n2) Choose the browser for this recording:");
  browsers.forEach((b, i) => console.log(`   ${i + 1}. ${b.label}`));
  const choice = await ask("Enter 1, 2, 3, or 4: ");
  const browser = browsers[Number(choice) - 1];
  if (!browser) throw new Error("Invalid browser choice. Please run npm run record and select 1, 2, 3, or 4.");

  await mkdir("playwright/recordings", { recursive: true });
  await writeFile(
    "playwright/recordings/recording-info.json",
    JSON.stringify({
      url,
      browser: browser.key,
      browserLabel: browser.label,
      recordingEngine: browser.engine,
      startedAt: new Date().toISOString(),
      note: browser.key === "chrome" || browser.key === "edge"
        ? "Playwright Codegen records with the Chromium engine. The re-run step can target the installed branded Chrome or Edge channel."
        : "",
    }, null, 2),
    "utf8",
  );

  console.log(`\nWebsite: ${url}`);
  console.log(`Selected browser: ${browser.label}`);
  if (browser.key === "chrome" || browser.key === "edge") {
    console.log("Note: Playwright Codegen uses its Chromium engine for recording. During re-run, the agent will use the selected installed Chrome/Edge browser channel.");
  }
  console.log("\nPerform your test actions in the opened browser. Close the Codegen Inspector/browser to stop recording.");

  const cmd = process.platform === "win32" ? "npx.cmd" : "npx";
  const args = [
    "playwright", "codegen",
    `--browser=${browser.codegenBrowser}`,
    "--target=playwright-test",
    "--output=playwright/recordings/recorded.spec.ts",
    url,
  ];
  const child = spawn(cmd, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
    env: { ...process.env, PW_RECORD_BROWSER: browser.key },
  });

  const exitCode = await new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (code) => resolve(code ?? 1));
  });
  if (exitCode === 0) {
    console.log("\nRecording saved: playwright/recordings/recorded.spec.ts");
    console.log("Browser and URL details saved: playwright/recordings/recording-info.json");
  }
  process.exitCode = exitCode;
} catch (error) {
  console.error(`\nRecording could not start: ${error.message}`);
  process.exitCode = 1;
} finally {
  rl.close();
}
