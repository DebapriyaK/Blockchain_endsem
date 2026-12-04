import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const work='D:/College Stuff/Sem 7/Blockchain/Prj/presentations/final-review-2026-12-04';
const runtime='C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules';
const {PresentationFile,FileBlob}=await import(pathToFileURL(runtime+'/@oai/artifact-tool/dist/artifact_tool.mjs').href);
const source=process.argv[2]||work+'/build/candidate-named.pptx';
console.log('Importing saved PowerPoint');
const p=await PresentationFile.importPptx(await FileBlob.load(source));
console.log('Imported slides',p.slides.items.length);
const dir=work+'/build/export-renders';await fs.mkdir(dir,{recursive:true});
for(const [i,s] of p.slides.items.entries()){
 const b=await p.export({slide:s,format:'png',scale:1.25});
 await fs.writeFile(`${dir}/slide-${String(i+1).padStart(2,'0')}.png`,new Uint8Array(await b.arrayBuffer()));
}
await fs.writeFile(work+'/build/manual-import-check.json',JSON.stringify({source,slides:p.slides.items.length,rendered:p.slides.items.length,passed:true}));
console.log('Saved output reopened and rendered',p.slides.items.length);
