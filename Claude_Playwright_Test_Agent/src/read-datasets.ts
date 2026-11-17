import ExcelJS from "exceljs";
export interface TestDataset {id:string;payload:Record<string,unknown>;expectedResult:string}
export async function readDatasets():Promise<TestDataset[]>{
 const w=new ExcelJS.Workbook();await w.xlsx.readFile("test-data/datasets.xlsx");
 const s=w.getWorksheet("Datasets");if(!s)throw Error('Worksheet "Datasets" missing');
 const out:TestDataset[]=[];
 s.eachRow((r,n)=>{if(n===1)return;const id=String(r.getCell(1).value??"").trim(),raw=String(r.getCell(2).value??"").trim(),expectedResult=String(r.getCell(3).value??"").trim();
 if(!id||id==="EXAMPLE"||!raw)return;let payload;try{payload=JSON.parse(raw)}catch{throw Error(`Invalid JSON payload for ${id}`)}out.push({id,payload,expectedResult})});
 return out;
}
