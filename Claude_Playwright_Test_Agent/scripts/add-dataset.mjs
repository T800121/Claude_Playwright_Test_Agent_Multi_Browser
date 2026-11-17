import ExcelJS from "exceljs"; import {mkdir} from "node:fs/promises";
const a=process.argv.slice(2); const get=k=>{const i=a.indexOf(k);return i<0?undefined:a[i+1]};
const id=get("--id"), raw=get("--payload"), expected=get("--expected");
if(!id||!raw||!expected){console.error(`Usage: npm run add-data -- --id D001 --payload '{"email":"qa@example.com"}' --expected "Success"`);process.exit(1)}
let payload;try{payload=JSON.parse(raw);if(!payload||Array.isArray(payload)||typeof payload!=="object")throw Error("Payload must be a JSON object")}catch(e){console.error("Invalid payload:",e.message);process.exit(1)}
await mkdir("test-data",{recursive:true});const path="test-data/datasets.xlsx",w=new ExcelJS.Workbook();
try{await w.xlsx.readFile(path)}catch{const s=w.addWorksheet("Datasets");s.columns=[{header:"id"},{header:"payload"},{header:"expectedResult"}]}
const s=w.getWorksheet("Datasets")??w.addWorksheet("Datasets");
const ids=s.getColumn(1).values.slice(2).map(String);if(ids.includes(id)){console.error("Duplicate dataset ID:",id);process.exit(1)}
if(String(s.getRow(2).getCell(1).value??"")==="EXAMPLE")s.spliceRows(2,1);
for(let r=s.rowCount;r>1;r--){if(!s.getRow(r).hasValues)s.spliceRows(r,1)}
s.addRow([id,JSON.stringify(payload),expected]);await w.xlsx.writeFile(path);console.log("Added",id,"to",path);
