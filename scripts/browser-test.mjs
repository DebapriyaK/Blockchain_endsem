import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { clients } from "../lib/chain.mjs";
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
const page = await browser.newPage({ viewport: { width: 1512, height: 1080 } }),
  errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});
const base = process.env.APP_URL ?? "http://127.0.0.1:3001";
const output = process.env.BROWSER_OUTPUT_DIR ?? "evaluation";
const screenshots = join(output, "screenshots");
const expectedChain = Number(process.env.BROWSER_CHAIN_ID ?? 31337);
mkdirSync(screenshots, { recursive: true });
const waitIdle = () => page.locator(".loading").waitFor({ state: "hidden" });
const login = async (name) => {
  await page.getByLabel("Demo actor").selectOption({ label: name });
  await page.getByRole("button", { name: "Use demo wallet" }).click();
  await waitIdle();
  if (await page.locator("[role=alert]").count())
    throw Error(await page.locator("[role=alert]").innerText());
};
async function decision(name, reason) {
  await login(name);
  await page.locator(".request-card").first().click();
  await page.getByRole("textbox", { name: "Recorded reason" }).fill(reason);
  await page.getByRole("button", { name: "Sign decision" }).click();
  await waitIdle();
  if (await page.locator("[role=alert]").count())
    throw Error(await page.locator("[role=alert]").innerText());
}
try {
  const bootstrap = await (
    await page.request.get(base + "/api/bootstrap")
  ).json();
  assert.equal(bootstrap.deployment.chainId, expectedChain);
  assert.equal(bootstrap.demoEnabled, true);
  await page.goto(base);
  await page.getByRole("button", { name: "Use demo wallet" }).waitFor();
  await login("Requester");
  await page.getByRole("button", { name: "+ New request" }).click();
  await page
    .getByRole("textbox", { name: "Request title" })
    .fill("Synthetic laboratory equipment");
  await page
    .getByRole("textbox", { name: "Quotation details" })
    .fill("Three calibrated instruments; quotation Q-2026-01.");
  await page
    .getByRole("button", { name: "Commit evidence & sign request" })
    .click();
  await waitIdle();
  if (await page.locator("[role=alert]").count())
    throw Error(await page.locator("[role=alert]").innerText());
  await decision("Manager", "Procurement is justified by the lab requirement.");
  await decision("Finance", "Funds allocated; amount within approved budget.");
  await login("Procurement");
  await page.locator(".request-card").first().click();
  if (
    !(await page
      .locator(".request-detail .status")
      .getByText("Parallel reviews")
      .count())
  )
    throw Error("Join advanced before technical approval");
  await decision(
    "Technical",
    "Specification satisfies the laboratory requirement.",
  );
  await decision("Procurement", "Purchase order PO-DEMO-01 issued.");
  await decision("Supplier", "Synthetic delivery declaration recorded.");
  await decision(
    "Buyer",
    "Goods inspected and accepted in this synthetic scenario.",
  );
  await login("Auditor");
  await page.locator(".request-card").first().click();
  await page
    .getByRole("button", { name: "Verify & inspect provenance" })
    .click();
  await waitIdle();
  await page.getByText("Replay verified", { exact: true }).waitFor();
  if (
    await page
      .locator(".evidence-status")
      .filter({ hasText: /unavailable|mismatched/ })
      .count()
  )
    throw Error("Browser evidence verification failed");
  await page.screenshot({
    path: join(screenshots, "workspace.png"),
    fullPage: true,
  });
  const href = await page
    .getByRole("link", { name: "Export private audit bundle" })
    .getAttribute("href");
  const bundle = await (await page.request.get(base + href)).json();
  assert.equal(bundle.deployment.chainId, expectedChain);
  let validatorAgreement;
  if (expectedChain === 1337) {
    const readers = [8546, 8547, 8548, 8549].map(
      (port) => clients(`http://127.0.0.1:${port}`, 1337).publicClient,
    );
    const blockNumber = BigInt(bundle.checkpoint.blockNumber);
    const [ids, blocks, requests] = await Promise.all([
      Promise.all(readers.map((reader) => reader.getChainId())),
      Promise.all(readers.map((reader) => reader.getBlock({ blockNumber }))),
      Promise.all(
        readers.map((reader) =>
          reader.readContract({
            address: bundle.deployment.address,
            abi: bootstrap.abi,
            functionName: "requests",
            args: [bundle.requestId],
            blockNumber,
          }),
        ),
      ),
    ]);
    assert.ok(ids.every((id) => id === 1337));
    assert.ok(
      blocks.every((block) => block.hash === bundle.checkpoint.blockHash),
    );
    assert.ok(
      requests.every((request) => request[3] === 6 && request[6] === 7n),
    );
    assert.equal(new Set(requests.map((request) => request[7])).size, 1);
    validatorAgreement = {
      readers: 4,
      chainId: 1337,
      checkpoint: bundle.checkpoint,
      state: "Completed",
      sequence: 7,
      head: requests[0][7],
    };
  }
  writeFileSync(
    join(output, "demo-audit.json"),
    JSON.stringify(bundle, null, 2),
  );
  await page.getByRole("button", { name: "System modules" }).click();
  await page.screenshot({
    path: join(screenshots, "modules.png"),
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Workspace" }).click();
  await page.screenshot({
    path: join(screenshots, "mobile.png"),
    fullPage: true,
  });
  if (
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth + 1,
    )
  )
    throw Error("Mobile viewport overflows horizontally");
  if (errors.length) throw Error(errors.join("; "));
  writeFileSync(
    join(output, "browser-result.json"),
    JSON.stringify(
      {
        ok: true,
        date: new Date().toISOString(),
        chainId: expectedChain,
        deployment: bundle.deployment,
        requestId: bundle.requestId,
        validatorAgreement,
        steps: [
          "signed wallet login",
          "request and private quotation",
          "manager",
          "finance",
          "join waits for technical",
          "technical",
          "procurement",
          "supplier",
          "buyer acceptance",
          "auditor replay and verified evidence",
          "export",
          "responsive layout",
        ],
        consoleErrors: errors,
      },
      null,
      2,
    ),
  );
  console.log(
    `Browser workflow passed on chain ${expectedChain}: 7 signed workflow events, evidence verified, audit exported, responsive layout checked.${validatorAgreement ? " All four Besu readers agree." : ""}`,
  );
} finally {
  await browser.close();
}
