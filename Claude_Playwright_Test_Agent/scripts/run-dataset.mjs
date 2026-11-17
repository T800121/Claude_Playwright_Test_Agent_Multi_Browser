import { spawn } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const args = process.argv.slice(2);
const idIndex = args.indexOf("--id");
const id = idIndex < 0 ? undefined : args[idIndex + 1];

if (!id) {
  console.error("Usage: npm run execute -- --id D001");
  process.exit(1);
}

const rl = createInterface({ input, output });
const choices = [
  { key: "chrome", label: "Google Chrome" },
  { key: "edge", label: "Microsoft Edge" },
  { key: "firefox", label: "Mozilla Firefox" },
  { key: "safari", label: "Safari (Playwright WebKit)" },
];

try {
  console.log(`\n=== Re-run dataset ${id} ===`);
  console.log("Choose the browser for this execution:");
  choices.forEach((b, i) => console.log(`  ${i + 1}. ${b.label}`));
  const answer = (await rl.question("Enter 1, 2, 3, or 4: ")).trim();
  const browser = choices[Number(answer) - 1];
  if (!browser) throw new Error("Invalid browser choice. Please select 1, 2, 3, or 4.");

  console.log(`\nExecuting ${id} in ${browser.label}...`);
  const cmd = process.platform === "win32" ? "npx.cmd" : "npx";
  const child = spawn(
    cmd,
    // Dataset selection is done via DATASET_ID in replay.spec.ts; avoid --grep (spaces break under shell:true on Windows).
    ["playwright", "test"],
    {
      stdio: "inherit",
      shell: process.platform === "win32",
      env: { ...process.env, DATASET_ID: id, PW_BROWSER: browser.key },
    },
  );
  const exitCode = await new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (code) => resolve(code ?? 1));
  });
  process.exitCode = exitCode;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  rl.close();
}
