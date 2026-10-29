import solc from "solc";
import { createHash } from "node:crypto";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
const source = readFileSync("contracts/Workflow.sol", "utf8");
const output = JSON.parse(
  solc.compile(
    JSON.stringify({
      language: "Solidity",
      sources: { "Workflow.sol": { content: source } },
      settings: {
        optimizer: { enabled: true, runs: 200 },
        viaIR: true,
        evmVersion: "berlin",
        outputSelection: {
          "*": { "*": ["abi", "evm.bytecode", "evm.deployedBytecode"] },
        },
      },
    }),
  ),
);
for (const error of output.errors ?? [])
  console[error.severity === "error" ? "error" : "warn"](
    error.formattedMessage,
  );
if (output.errors?.some((e) => e.severity === "error")) process.exit(1);
const contract = output.contracts["Workflow.sol"].Workflow;
mkdirSync("artifacts", { recursive: true });
writeFileSync(
  "artifacts/Workflow.json",
  JSON.stringify(
    {
      abi: contract.abi,
      bytecode: "0x" + contract.evm.bytecode.object,
      sourceHash: createHash("sha256").update(source).digest("hex"),
      deployedBytes: contract.evm.deployedBytecode.object.length / 2,
      compiler: solc.version(),
      evmVersion: "berlin",
    },
    null,
    2,
  ),
);
const size = contract.evm.deployedBytecode.object.length / 2;
if (size > 24576) throw Error("Contract exceeds EIP-170");
console.log(
  `Compiled Workflow: ${size} deployed bytes, ${solc.version()}, EVM berlin`,
);
