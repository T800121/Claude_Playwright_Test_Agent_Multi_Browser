import ExcelJS from "exceljs";
import { mkdir, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { readDatasets } from "./read-datasets.js";

type Rec = {
  id: string;
  browser?: string;
  status: string;
  durationMs: number;
  error: string;
  actualResult: string;
  evidence: string;
  executedAt: string;
};

export async function buildExcelReport() {
  const data = await readDatasets();
  let runs: Rec[] = [];
  if (existsSync("output/execution-results.json")) {
    try { runs = JSON.parse(await readFile("output/execution-results.json", "utf8")); } catch { /* no prior runs */ }
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Claude Playwright Test Agent";

  const dataSheet = workbook.addWorksheet("Test Data");
  dataSheet.columns = [
    { header: "Dataset ID", key: "id", width: 18 },
    { header: "Payload / Test Data (JSON)", key: "payload", width: 65 },
    { header: "Expected Result", key: "expected", width: 35 },
  ];
  data.forEach((item) => dataSheet.addRow({
    id: item.id,
    payload: JSON.stringify(item.payload),
    expected: item.expectedResult,
  }));

  const resultsSheet = workbook.addWorksheet("Execution Results");
  resultsSheet.columns = [
    { header: "Dataset ID", key: "id", width: 18 },
    { header: "Browser", key: "browser", width: 28 },
    { header: "Status", key: "status", width: 18 },
    { header: "Duration (ms)", key: "duration", width: 16 },
    { header: "Actual Result / Error", key: "actual", width: 55 },
    { header: "Evidence path", key: "evidence", width: 60 },
    { header: "Executed At", key: "date", width: 25 },
  ];
  runs.forEach((item) => resultsSheet.addRow({
    id: item.id,
    browser: item.browser ?? "Not recorded",
    status: item.status,
    duration: item.durationMs,
    actual: item.error || item.actualResult,
    evidence: item.evidence,
    date: item.executedAt,
  }));

  const defectsSheet = workbook.addWorksheet("Defects");
  defectsSheet.columns = [
    { header: "Potential Defect ID", key: "defect", width: 22 },
    { header: "Dataset ID", key: "id", width: 18 },
    { header: "Browser", key: "browser", width: 28 },
    { header: "Failure Details", key: "details", width: 65 },
    { header: "Evidence", key: "evidence", width: 60 },
    { header: "Review Status", key: "status", width: 30 },
  ];
  runs.filter((item) => item.status !== "passed").forEach((item, index) => defectsSheet.addRow({
    defect: `POT-${String(index + 1).padStart(3, "0")}`,
    id: item.id,
    browser: item.browser ?? "Not recorded",
    details: item.error || "Test failed; review execution artifacts.",
    evidence: item.evidence,
    status: "Potential defect - review required",
  }));

  for (const sheet of workbook.worksheets) {
    sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF244062" } };
    sheet.views = [{ state: "frozen", ySplit: 1 }];
  }

  await mkdir("output/reports", { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const reportPath = `output/reports/QA_Execution_Report_${stamp}.xlsx`;
  await workbook.xlsx.writeFile(reportPath);
  console.log(`Excel report created: ${reportPath}`);
  console.log(`Data sets: ${data.length}; executions: ${runs.length}; potential defects: ${runs.filter((item) => item.status !== "passed").length}`);
  return reportPath;
}
