# Claude + Playwright Test Agent (VS Code)

A beginner-friendly Claude Code project for recording browser actions, converting them into a reusable data-driven Playwright flow, re-running that flow with new Excel data, and generating an Excel report.

## Supported browser choices

The interactive recording and re-run scripts offer:
1. **Google Chrome**
2. **Microsoft Edge**
3. **Mozilla Firefox**
4. **Safari engine (Playwright WebKit)**

Important browser details:
- Firefox and WebKit are Playwright browser engines downloaded by Playwright.
- Chrome and Edge are branded Chromium browsers. Re-runs use the installed Chrome (`channel: chrome`) or Edge (`channel: msedge`) channel.
- Playwright Codegen's documented browser selector exposes Chromium, Firefox, and WebKit engines. Therefore Chrome and Edge recording sessions use the Chromium Codegen engine; the selected Chrome/Edge brand is used during re-run. The recording script saves the selected choice in `playwright/recordings/recording-info.json`.
- WebKit is Safari's browser engine, not Apple's installed Safari. Playwright does not automate installed Safari directly. Windows cannot run Apple's Safari browser.

## Requirements

Windows 11, Node.js 20+, VS Code, and Claude Code CLI.

## Setup

1. Extract the ZIP and open the `Claude_Playwright_Test_Agent` folder in VS Code.
2. Open Terminal → New Terminal (PowerShell).
3. Install project dependencies:
   ```powershell
   npm install
   ```
4. Install Playwright's open browser engines:
   ```powershell
   npm run install:browsers
   ```
   This installs Chromium, Firefox, and WebKit.
5. To use branded Chrome and Edge during re-runs, make sure Google Chrome and Microsoft Edge are installed. If either is missing, you can ask Playwright to install it:
   ```powershell
   npm run install:branded
   ```
   Note: Playwright's branded-browser installation uses the system's standard browser installation locations. If your work computer is managed by IT, check with IT before installing or replacing browser builds.
6. Create the Excel test-data template:
   ```powershell
   npm run template
   ```
7. Start Claude Code:
   ```powershell
   claude
   ```

## Recording a test

In Claude Code, enter:

```text
/record
```

Every time you start a new recording, the script asks for both values in the terminal:
1. Website URL (include `https://` or `http://`)
2. Browser choice (Chrome, Edge, Firefox, or Safari/WebKit)

The script will not launch the recorder until both answers are valid. It does not reuse the previous URL or browser choice.

Claude runs:
```powershell
npm run record
```

A browser and Playwright Inspector open. Perform the test manually. Close the Codegen browser/Inspector to stop recording.

Files created:
- `playwright/recordings/recorded.spec.ts` — raw Playwright TypeScript recording.
- `playwright/recordings/recording-info.json` — URL, selected browser, and recording metadata.

The raw Codegen output is not automatically a reusable data-driven flow. Ask the `record` agent to parameterize `playwright/flows/recorded-flow.ts`: replace hard-coded test values with `payload` properties and add assertions based on expected behavior you confirm. The raw recording remains unchanged.

## Re-running with new data

In Claude Code, enter:

```text
/re-run
```

The agent collects one data set at a time, adds it to Excel, and executes only that ID:

```powershell
npm run add-data -- --id D001 --payload '{"email":"qa@example.com"}' --expected "Customer created"
npm run execute -- --id D001
```

Before each execution, the script asks you to select Chrome, Edge, Firefox, or Safari/WebKit. It does not reuse the last browser choice.

Browser requirements:
- Chrome selection requires Google Chrome installed.
- Edge selection requires Microsoft Edge installed.
- Firefox and Safari/WebKit selections require the Playwright browsers installed in Setup.

The agent reports pass/fail and evidence, then asks for the next data set. Say **no more data** to finish. It then generates the report.

## Manual commands

```powershell
npm run record
npm run template
npm run add-data -- --id D001 --payload '{"email":"qa@example.com"}' --expected "Customer created"
npm run execute -- --id D001
npm run report
```

## Excel report

Generated under `output/reports/` with three sheets:
- **Test Data** — every payload and expected result.
- **Execution Results** — dataset ID, browser, pass/fail, duration, actual result/error, evidence path, and execution time.
- **Defects** — potential defects from failed executions, including browser; human review is required.

Execution history is retained in `output/execution-results.json`, so the same dataset can be compared across browsers.

## Important safety and test-design notes

- Use a test/staging system.
- Never put passwords, OTPs, tokens, or real personal data in source files or Excel.
- Codegen records browser actions but does not infer business meaning. Parameterize the reusable flow and add meaningful expected-result assertions before re-running.
- Failed assertions are potential defects, not confirmed product defects.
- Do not blindly retry create/delete/submit operations after ambiguous failures.
