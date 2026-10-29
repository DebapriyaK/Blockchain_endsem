import { marked } from "marked";
import { readFileSync, writeFileSync } from "node:fs";
const files = [
  "research/report.md",
  "docs/SPECIFICATION.md",
  "docs/DEMO.md",
  "evaluation/RESULTS.md",
];
for (const path of files) {
  let md = readFileSync(path, "utf8");
  if (path === "research/report.md")
    md = md.replace(/```mermaid\n([\s\S]*?)```/g, (_, source) =>
      source.includes("User Portal")
        ? '<img class="diagram" src="architecture.svg" alt="Six-module architecture"/>'
        : '<div class="flow">Request → Manager → [High value: Finance AND Technical] → Authorized → Order → Supplier fulfillment → Buyer accepts/disputes</div>',
    );
  const body = marked.parse(md);
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tracework · ${path}</title><style>body{margin:50px auto;padding:0 35px;max-width:1500px;font:15px/1.75 'Segoe UI',Arial,sans-serif;color:#2c413c;background:#fff}h1,h2,h3{color:#164e43;line-height:1.3}h1{font-size:35px;border-bottom:2px solid #cbded4;padding-bottom:22px}h2{font-size:26px;margin-top:50px}h3{font-size:20px;margin-top:35px}a{color:#216957;overflow-wrap:anywhere}table{border-collapse:collapse;width:100%;font-size:12px;line-height:1.6;margin:25px 0;table-layout:fixed}th,td{border:1px solid #d7e1da;text-align:left;vertical-align:top;padding:10px;overflow-wrap:anywhere}th{background:#edf4ed;color:#245b4c}tr:nth-child(even){background:#fafcf9}pre{background:#f0f5ef;padding:16px;border-radius:5px;white-space:pre-wrap;font-size:12px}code{font-family:Consolas,monospace;font-size:.9em}blockquote{border-left:3px solid #9bbba7;margin-left:0;padding-left:18px;color:#70816c}.diagram{width:100%;max-height:660px}.flow{border:1px solid #adc7b7;padding:25px;background:#eff6eb;color:#396d4e;border-radius:6px}nav{font-size:12px;letter-spacing:2px;color:#91a28c}img{max-width:100%}@page{size:A4 landscape;margin:16mm 13mm}@media print{body{margin:0;padding:0;font-size:10px;line-height:1.6}h1{font-size:25px}h2{font-size:19px;break-after:avoid}h3{font-size:14px;break-after:avoid}table{font-size:8px;margin:12px 0}th,td{padding:6px}tr{break-inside:avoid}a{text-decoration:none}.diagram{max-height:430px}nav{display:none}}</style></head><body><nav>TRACEWORK / ACADEMIC PROJECT / 27 OCTOBER 2026</nav>${body}</body></html>`;
  writeFileSync(path.replace(/\.md$/, ".html"), html);
}
console.log(
  "Rendered report, specification, demonstration and results as HTML.",
);
