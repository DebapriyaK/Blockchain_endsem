import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const modules = 'C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules';
const {Presentation, PresentationFile, FileBlob} = await import(pathToFileURL(modules + '/@oai/artifact-tool/dist/artifact_tool.mjs').href);
const dir = 'D:/College Stuff/Sem 7/Blockchain/Prj/presentations/final-review-2026-12-04/build';
const p = await PresentationFile.importPptx(await FileBlob.load('C:/Users/debap/Downloads/Mattress Final Review.pptx'));
console.log('Imported reference', p.slides.items.length);
for (const i of [0,2]) {
 const b = await p.export({format:'png',slide:p.slides.getItem(i),scale:1.25});
 await fs.writeFile(`${dir}/reference-slide${i+1}.png`,new Uint8Array(await b.arrayBuffer()));
}
console.log('Reference rendered');
