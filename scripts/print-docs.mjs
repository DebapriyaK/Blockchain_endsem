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
} finally {
  await browser.close();
}
