import type { Reporter, TestCase, TestResult } from "@playwright/test/reporter";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { buildExcelReport } from "./report-builder.js";

class ExcelExecutionReporter implements Reporter {
  private records: any[] = [];

  onTestEnd(test: TestCase, result: TestResult) {
    const id = test.title.replace(/^Dataset:\s*/, "");
    const actual = test.annotations.find((a) => a.type === "actual-result")?.description ?? "";
    const evidence = (result.attachments ?? [])
      .filter((a) => a.path)
      .map((a) => a.path)
      .join("; ");
    this.records.push({
      id,
      browser: test.parent.project()?.name ?? process.env.PW_BROWSER ?? "Unknown",
      status: result.status,
      durationMs: result.duration,
      error: result.error?.message ?? result.errors?.map((e) => e.message).filter(Boolean).join("\n") ?? "",
      actualResult: actual,
      evidence,
      executedAt: new Date().toISOString(),
    });
  }

  async onEnd() {
    await mkdir("output", { recursive: true });
    const path = "output/execution-results.json";
    let old: any[] = [];
    if (existsSync(path)) {
      try { old = JSON.parse(await readFile(path, "utf8")); } catch { /* start a fresh history if unreadable */ }
    }
    await writeFile(path, JSON.stringify([...old, ...this.records], null, 2), "utf8");
    await buildExcelReport();
  }
}

export default ExcelExecutionReporter;
