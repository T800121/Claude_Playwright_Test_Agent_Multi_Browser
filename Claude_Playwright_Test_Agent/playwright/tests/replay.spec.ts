import {test} from "@playwright/test";import {readDatasets} from "../../src/read-datasets.js";import {runRecordedFlow} from "../flows/recorded-flow.js";
const all=await readDatasets(),id=process.env.DATASET_ID,chosen=id?all.filter(x=>x.id===id):all;
if(id&&chosen.length===0)throw Error(`Dataset ${id} not found in test-data/datasets.xlsx`);
for(const d of chosen)test(`Dataset: ${d.id}`,async({page},info)=>{
 try{const actual=await runRecordedFlow(page,d.payload,d.expectedResult);if(actual!==undefined)info.annotations.push({type:"actual-result",description:String(actual)})}
 catch(e){const p=info.outputPath("failure.png");try{await page.screenshot({path:p,fullPage:true});info.attachments.push({name:"failure-screenshot",contentType:"image/png",path:p})}catch{}throw e}
});
