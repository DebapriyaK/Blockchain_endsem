import { readFileSync, writeFileSync } from "node:fs";
import { clients, abi } from "../lib/chain.mjs";
import { ledgerAudit, json } from "../lib/audit.mjs";
const d = JSON.parse(readFileSync(".runtime/besu-deployment.json", "utf8"));
const readers = [8546, 8547, 8548, 8549].map(
  (port) => clients(`http://127.0.0.1:${port}`, 1337).publicClient,
);
const heights = await Promise.all(
  readers.map((p) => p.getBlockNumber({ cacheTime: 0 })),
);
const height = heights.reduce((a, b) => (a < b ? a : b));
const blocks = await Promise.all(
  readers.map((p) => p.getBlock({ blockNumber: height })),
);
const validators = await readers[0].request({
  method: "qbft_getValidatorsByBlockNumber",
  params: ["latest"],
});
const replay = await ledgerAudit({
  ...clients(d.rpcUrl, d.chainId),
  d,
  abi: abi(),
});
const ok =
  validators.length === 4 &&
  new Set(blocks.map((b) => b.hash)).size === 1 &&
  replay.ok;
const result = {
  ok,
  date: new Date().toISOString(),
  validators,
  checkpoint: { blockNumber: height, blockHash: blocks[0].hash },
  readerHeights: heights,
  ledgerReplay: replay.ok,
  requests: replay.requests.length,
  scope:
    "Four separate validator RPC processes on one host; checks agreement and existing deployment replay, not independent organizational governance.",
};
writeFileSync(
  "evaluation/network-final-check.json",
  JSON.stringify(JSON.parse(json(result)), null, 2),
);
console.log(json(result));
if (!ok) process.exitCode = 1;
