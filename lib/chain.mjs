import {
  createPublicClient,
  createWalletClient,
  http,
  defineChain,
  keccak256,
  toBytes,
  zeroHash,
} from "viem";
import { mnemonicToAccount } from "viem/accounts";
import { readFileSync, existsSync } from "node:fs";
export const ZERO = zeroHash;
export const hash = (text) => keccak256(toBytes(text));
export const labels = [
  "Administrator",
  "Requester",
  "Manager",
  "Finance",
  "Technical",
  "Procurement",
  "Supplier",
  "Buyer",
  "Delegate",
  "Subdelegate",
  "Auditor",
  "Outsider",
];
export const roles = [128, 1, 2, 4, 8, 16, 32, 64, 1, 1, 128, 0];
// Public Hardhat development mnemonic. Never use these accounts for real assets.
export const mnemonic =
  "test test test test test test test test test test test junk";
export const accounts = labels.map((name, i) => ({
  name,
  role: roles[i],
  account: mnemonicToAccount(mnemonic, { addressIndex: i }),
}));
export const abi = () =>
  JSON.parse(readFileSync("artifacts/Workflow.json", "utf8")).abi;
export const deployment = () =>
  JSON.parse(
    readFileSync(
      process.env.DEPLOYMENT_FILE ?? ".runtime/deployment.json",
      "utf8",
    ),
  );
export function clients(
  url = process.env.RPC_URL ?? "http://127.0.0.1:8545",
  chainId = 31337,
) {
  const chain = defineChain({
    id: chainId,
    name: "Workflow Lab",
    nativeCurrency: { name: "Development Ether", symbol: "ETH", decimals: 18 },
    rpcUrls: { default: { http: [url] } },
  });
  const publicClient = createPublicClient({
    chain,
    transport: http(url),
    pollingInterval: 100,
  });
  const wallet = (account) =>
    createWalletClient({ account, chain, transport: http(url) });
  return { publicClient, wallet, chain };
}
export function connected() {
  const d = deployment();
  return { ...clients(d.rpcUrl, d.chainId), d, abi: abi() };
}
export async function send(context, index, functionName, args) {
  const account = typeof index === "number" ? accounts[index].account : index;
  const request = {
    address: context.d.address,
    abi: context.abi ?? abi(),
    functionName,
    args,
    account,
  };
  const { request: simulated } =
    await context.publicClient.simulateContract(request);
  const tx = await context.wallet(account).writeContract(simulated);
  const receipt = await context.publicClient.waitForTransactionReceipt({
    hash: tx,
  });
  if (receipt.status !== "success") throw Error("Transaction reverted");
  return receipt;
}
export const read = (c, functionName, args = []) =>
  c.publicClient.readContract({
    address: c.d.address,
    abi: c.abi ?? abi(),
    functionName,
    args,
  });
export function submission(
  id,
  amount = 40000n,
  previousVersion = ZERO,
  evidence = hash("synthetic-quote"),
) {
  return {
    id,
    amount,
    evidence,
    previousVersion,
    manager: accounts[2].account.address,
    finance: accounts[3].account.address,
    technical: accounts[4].account.address,
    procurement: accounts[5].account.address,
    supplier: accounts[6].account.address,
    buyer: accounts[7].account.address,
  };
}
export const existsDeployment = () => existsSync(".runtime/deployment.json");
