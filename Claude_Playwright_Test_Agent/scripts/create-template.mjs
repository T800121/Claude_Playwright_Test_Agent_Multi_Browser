import ExcelJS from "exceljs"; import {mkdir} from "node:fs/promises";
await mkdir("test-data",{recursive:true}); const w=new ExcelJS.Workbook(); const s=w.addWorksheet("Datasets");
s.columns=[{header:"id",key:"id",width:18},{header:"payload",key:"payload",width:70},{header:"expectedResult",key:"expectedResult",width:35}];
s.getRow(1).font={bold:true}; s.addRow({id:"EXAMPLE",payload:JSON.stringify({replaceWithYourFields:"example value"}),expectedResult:"Replace with expected outcome"});
await w.xlsx.writeFile("test-data/datasets.xlsx"); console.log("Created test-data/datasets.xlsx. EXAMPLE row is removed when first real data set is added.");
