# Besu website verification — 3 December 2026

The procurement website was exercised against the existing four-validator Besu QBFT network, chain 1337. The existing genesis, validator keys, Docker volumes, deployed contract and earlier ledger history were retained.

## Run the live demonstration

Open Docker Desktop and wait for the Linux engine. From the project folder:

```powershell
npm.cmd run demo:besu
```

Open http://127.0.0.1:3002. Select **Requester → Use demo wallet**, create a synthetic ₹40,000 request, then switch actors as described in [DEMO.md](DEMO.md). This uses Besu as the blockchain backend. Hardhat is not needed to run this mode. The API stores private documents, salts and sessions in `.runtime/besu-app`; decisions and evidence commitments are on Besu.

## Observed results

| Check | Result |
|---|---|
| Fresh isolated automated suite | 29/29 passed; no failures |
| Website build | Passed |
| Code formatting | Passed |
| Browser login | Requester and each subsequent actor authenticated using the selected local demo wallet |
| Full workflow | Submission → Manager → Finance → Technical → Procurement → Supplier → Buyer acceptance; seven committed workflow events |
| Approval dependency | Procurement remained at parallel reviews after Finance, until Technical approved |
| Browser audit | Historical replay and all seven evidence commitments verified; private bundle exported |
| Four-reader comparison | All four RPC endpoints returned chain 1337 and the same checkpoint hash, completed request state, sequence 7 and action head |
| Browser console/layout | No captured console errors; desktop and mobile screenshots captured; no horizontal overflow at 390 px |
| Separate audit endpoint | Validator 2, `http://127.0.0.1:8547`, accepted the valid exported bundle |
| Deliberately damaged bundles | Changed bytes, missing bytes, omitted event and changed checkpoint each rejected with exit code 2 |

The successful request ID is `0x94fdc8d10f28f5d19120c7a79839a4bb9c0e7f58bb9394fddd713e9ee26f771f`. Its exported checkpoint is block **34723**, hash `0x137f8fac2be2f72bb08e0137f566e507738a1a029d1848d332e86b81582b3e3d`.

Reviewed result files: [browser and validator comparison](../evaluation/besu-browser-2026-12-03.json), [five CLI audit cases](../evaluation/besu-audit-2026-12-03.json), [automated suite](../evaluation/test-summary.json). Private evidence exports and screenshots are retained locally in `.runtime/besu-web-2026-12-03/` and excluded from Git.

## Changes needed for this walkthrough

Added the single Besu startup command, local-only demo-wallet opt-in, port-3002 RPC CORS permission and separate private store. Startup verifies four readers, block progress/agreement, genesis, deployment receipt/address/block, run ID and current executable creation bytecode. The existing deployment differed only in its standard Solidity IPFS metadata digest; comparison ignores that digest while preserving compiler version, executable bytes and constructor arguments. Regression checks reject changes to those protected parts. A mismatch fails startup without replacing the deployment.

The browser formerly overrode its local signer with an address, causing viem to request node-side signing. Hardhat's unlocked development accounts masked this; Besu rejected `personal_sign`. The browser now retains the local account for login and workflow transaction signatures. Browser-extension accounts retain their address-based wallet flow. No Solidity workflow behavior changed.

Startup cancellation now aborts child processes and readiness waits. An interrupted startup was checked before starting the final website. Validator containers and stored data are retained when stopping the website.

## Scope

The four validators run on one computer. Reading through validator 2 verifies a separate node endpoint, not independence from the host operator. This walkthrough did not repeat the separate validator-outage experiment or benchmark. The browser-extension wallet path was preserved but was not exercised in this demo-selector walkthrough. Use one backend per browser profile, or sign in again when switching between the Hardhat and Besu websites, because their local login cookie is shared across ports.
