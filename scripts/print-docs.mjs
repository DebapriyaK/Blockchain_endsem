import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });
  for (const file of [
    "docs/slides",
    "research/report",
    "docs/SPECIFICATION",
    "evaluation/RESULTS",
  ]) {
    await page.goto(pathToFileURL(resolve(file + ".html")).href);
    await page.pdf({
      path: file + ".pdf",
      printBackground: true,
      preferCSSPageSize: true,
    });
    console.log("Exported " + file + ".pdf");
  }
  await page.setContent(
    "<style>@page{size:1680px 1130px;margin:0}html,body{margin:0;padding:0}svg{display:block;width:1680px;height:1130px}</style>" +
      readFileSync("research/architecture.svg", "utf8"),
  );
  await page.pdf({
    path: "research/architecture.pdf",
    printBackground: true,
    preferCSSPageSize: true,
  });
  console.log("Exported research/architecture.pdf as a vector diagram.");
} finally {
  await browser.close();
}
