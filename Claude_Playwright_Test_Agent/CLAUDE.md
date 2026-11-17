# Claude Playwright Test Agent

Project subagents: `record` records browser actions with Playwright Codegen; `re-run` collects one data set at a time, executes it in a selected browser, and creates an Excel report.

## Browser support
The project offers four browser choices:
- Google Chrome (Playwright Chromium with the installed Chrome channel for re-runs)
- Microsoft Edge (Playwright Chromium with the installed Edge channel for re-runs)
- Mozilla Firefox
- Safari engine (Playwright WebKit; this is not Apple's installed Safari browser)

For every new recording, `npm run record` must ask for the URL and browser choice. It must not reuse prior answers. Codegen currently records using the Chromium, Firefox, or WebKit engine; Chrome and Edge recording use Chromium Codegen. Re-runs target the selected branded Chrome/Edge channel where selected.

## Rules
1. Ask for the URL and browser before every recording; the interactive `npm run record` script enforces this.
2. Use a test/staging site. The user performs browser actions. Never invent credentials, OTPs, or test data.
3. Keep raw Codegen output at `playwright/recordings/recorded.spec.ts` and metadata at `playwright/recordings/recording-info.json`.
4. Parameterize the reusable flow at `playwright/flows/recorded-flow.ts`; replace hard-coded values with `payload` fields and add assertions.
5. Re-run asks for ONE data set, stores it in `test-data/datasets.xlsx`, then asks which browser to execute in. It executes that ID and asks whether there is another. Stop only when user says no more/stop.
6. Generate the final workbook with `npm run report`. Include browser per execution and preserve execution history.
7. Failed assertions are potential defects for human review, not automatically confirmed product defects.
8. Never blindly retry a create/submit/delete operation after an ambiguous failure.

Dataset columns: id, payload (JSON object), expectedResult.
Never store passwords, tokens, OTPs, or personal data in the workbook.
