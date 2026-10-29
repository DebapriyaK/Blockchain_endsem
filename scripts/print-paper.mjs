import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
try {
  const page = await browser.newPage({
    viewport: { width: 1120, height: 1500 },
  });
  await page.goto(pathToFileURL(resolve("paper/ieee_paper.html")).href);
  await page.emulateMedia({ media: "print" });
  await page.pdf({
    path: "paper/ieee_paper.pdf",
    preferCSSPageSize: true,
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate:
      '<div style="font-size:8px;width:100%;text-align:center;font-family:Times New Roman"><span class="pageNumber"></span></div>',
    margin: { top: "19mm", bottom: "19mm", left: "18mm", right: "18mm" },
  });
  await page.screenshot({ path: "paper/preview.png", fullPage: false });
  console.log("Printed paper/ieee_paper.pdf as a single-column manuscript.");
} finally {
  await browser.close();
}
