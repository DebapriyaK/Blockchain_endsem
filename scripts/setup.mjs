import { mkdirSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { keccak256 } from "viem";
import { clients, accounts, hash, send } from "../lib/chain.mjs";
const artifact = JSON.parse(readFileSync("artifacts/Workflow.json", "utf8"));
const rpcUrl = process.env.RPC_URL ?? "http://127.0.0.1:8545";
const chainId = Number(process.env.CHAIN_ID ?? 31337);
const c = clients(rpcUrl, chainId),
  runId = "0x" + randomBytes(32).toString("hex");
const tx = await c
  .wallet(accounts[0].account)
  .deployContract({ ...artifact, args: [runId], gas: 9000000n });
const receipt = await c.publicClient.waitForTransactionReceipt({ hash: tx });
if (receipt.status !== "success") throw Error("Deployment reverted");
const genesis = await c.publicClient.getBlock({ blockNumber: 0n });
const d = {
  address: receipt.contractAddress,
  runId,
  chainId,
  rpcUrl,
  startBlock: Number(receipt.blockNumber),
  genesisHash: genesis.hash,
  deploymentTx: tx,
  sourceHash: artifact.sourceHash,
  codeHash: keccak256(
    await c.publicClient.getCode({ address: receipt.contractAddress }),
  ),
};
const context = { ...c, d, abi: artifact.abi };
for (let i = 0; i <= 10; i++)
  await send(context, 0, "enroll", [
    accounts[i].account.address,
    BigInt(accounts[i].role),
    i === 6 ? 2 : 1,
    hash("person:" + accounts[i].name),
  ]);
await send(context, 0, "publishPolicy", [1, 25000n, 3]);
mkdirSync(".runtime", { recursive: true });
writeFileSync(
  process.env.DEPLOYMENT_FILE ?? ".runtime/deployment.json",
  JSON.stringify(d, null, 2),
);
console.log(
  `Workflow deployed at ${d.address}; run ${runId}; chain ${chainId}`,
);
