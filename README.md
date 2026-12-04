# Tracework

**Policy-Driven Enterprise Workflow Accountability and Decision Provenance on a Permissioned Blockchain**

**End-semester project report:** [editable Word report](research/report.docx) · [PDF report](research/report.pdf). The report follows the supplied academic template and includes the verified implementation, literature review, results and editable diagrams.

An academic procurement workflow with contract-enforced dependencies, a conditional parallel approval join, two-hop delegated authority, immutable policy/evidence versions, private documents and a replayable provenance graph.

**Finished paper:** [one-column PDF](paper/ieee_paper.pdf) · [editable Word](paper/ieee_paper.docx) · [LaTeX](paper/ieee_paper.tex). Three author placeholders are included as requested. [Measured results](evaluation/RESULTS.md) · [Corrections and verification](docs/VERIFICATION.md).

![System modules](research/architecture.png)

[Architecture PDF](research/architecture.pdf) · [Editable SVG](research/architecture.svg) · [Module explanation](research/architecture.md). The diagram separates contract enforcement, private storage, the shared ledger and the audit inputs.

## Run locally

Requirements: Node.js 24 LTS and npm. Docker Desktop with Linux containers is needed only for the Besu network. Dependencies are pinned by `package-lock.json`.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open **http://127.0.0.1:5173**. This command starts the local chain, compiles, deploys/enrolls demo identities if needed, and starts the API and Vite. The chain is ephemeral: a fresh chain receives a new deployment/run ID. Evidence remains in `.runtime/`; old files do not become evidence for a new run automatically.

Choose **Requester → Use demo wallet**, then create a ₹40,000 request. Switch demo actors to Manager, Finance, Technical, Procurement, Supplier and Buyer to complete it. Sign in as Auditor to verify history and evidence and export the audit bundle. These are actual actor-signed transactions using explicitly public development keys in the browser. No real assets, personal data or confidential documents belong in this demonstration.

For a browser extension, select chain 31337, RPC `http://127.0.0.1:8545`, and an enrolled development account. The public Hardhat mnemonic is `test test test test test test test test test test test junk`; account indices are listed below. The API does not sign user workflow actions.

| Index | Identity | Role |
|---|---|---|
| 0 | Administrator | Policy and membership administration; no Auditor access in the application |
| 1 | Requester | Submit/revise requests |
| 2 | Manager | First review |
| 3 | Finance | Financial review |
| 4 | Technical | Technical review |
| 5 | Procurement | Issue order after required approvals |
| 6 | Supplier | Declare fulfillment; supplier organization |
| 7 | Buyer | Accept or dispute fulfillment |
| 8, 9 | Delegate, Subdelegate | Active buyer-organization identities; require scoped grants to review |
| 10 | Auditor | View histories, check evidence and export |
| 11 | Outsider | Unenrolled negative-test account |

Decision reasons are private to their uploader and the Auditor; other request participants can still verify and download the quotation and shared supporting documents. The detailed provenance graph and private audit export are Auditor-only, enforced by the API as well as the website. The Administrator identity does not inherit this application audit access. The decision form offers only actions permitted for the signed-in wallet by a current contract simulation, including live scoped delegation. Actor/request changes discard decision drafts and attachments.

## Build and verify

`npm test` compiles and deploys a fresh contract on its own isolated chain; it needs no running demo. The benchmark also uses a separate fresh chain. Start the application separately for browser checks.

```powershell
npm.cmd run compile
npm.cmd run build
npm.cmd test
node scripts/browser-test.mjs
npm.cmd run benchmark
npm.cmd run audit -- evaluation/demo-audit.json
```

The browser script expects the built application on port 3001 by default. Run `npm.cmd run start` after building when the development API is stopped. For an already running `npm run dev`, set `$env:APP_URL='http://127.0.0.1:5173'` before the browser script. The corresponding expected origin is configured automatically for development; override `APP_ORIGIN` when intentionally using another origin. Set `CHROME_PATH` if Chrome is installed elsewhere.

`npm test` includes the centralized-baseline test, which creates its own signed workflow fixture. Raw results and exact measurement scope are in [evaluation/RESULTS.md](evaluation/RESULTS.md). The benchmark offers concurrency 1/5/10 over 30 independent high-value requests × 3 repeats × 7 stages, with ordered nonce broadcasts per actor. It also times a centralized signed SQLite log, replay, and evidence hashing. It is a local characterization, not an enterprise throughput guarantee.

The normal benchmark keeps its workload out of the portal. `benchmark:current` is available for an intentionally selected live deployment. Document regeneration additionally needs Python packages in requirements-docs.txt; the application itself requires no Python.

The standalone audit CLI checks the bundle against the configured deployment and ledger, then checks supplied salts/bytes. Set `AUDITOR_RPC_URL` to a separately operated reader to remove reliance on the application operator. The application server and its own RPC endpoint are not independent witnesses. Exit code 2 means failed or incomplete verification. A restarted ephemeral chain will correctly reject an old bundle.

Private audit exports and generated screenshots remain local and are ignored by Git. Run the browser demonstration to generate `evaluation/demo-audit.json` for the current chain. The source handoff omits that private export. The checked-in paper/slides use reviewed synthetic examples.

## Four-validator Besu network

The same Berlin-targeted Solidity artifact runs on the pinned `hyperledger/besu:26.10.1` image.

For the website demonstration, open Docker Desktop and wait for its Linux engine, then run:

```powershell
npm.cmd run demo:besu
```

Open **http://127.0.0.1:3002** and use the same **Requester → Use demo wallet** selector and actor sequence above. This command starts the four existing validators, waits for block progress and agreement, checks the saved contract against the current executable build, builds the website, and starts its API. On a new configured network it deploys/enrolls once; later starts reuse `.runtime/besu-deployment.json` and retain history. It never regenerates keys/genesis or deletes volumes. Private files, salts and sessions use `.runtime/besu-app`, separate from Hardhat. Ctrl+C stops the website; validators keep running.

The selector is explicitly enabled by this launcher only for the local chain-1337 demo. Manual starts keep it disabled on Besu unless `ALLOW_BESU_DEMO=1` is set with a loopback HTTP origin and RPC. Fixture keys are public; use synthetic data. Hardhat (`npm run dev`, chain 31337) and Besu (`npm run demo:besu`, chain 1337) are alternative blockchain backends for the same website.

Use one backend at a time in each browser profile, or sign in again when switching websites: the local login cookie is shared across ports. Their ledger and private evidence stores are separate.

For a first-time network configuration or the separate validator-outage experiment:

```powershell
# Generate ONCE for a new network. Existing genesis/keys are deliberately protected.
npm.cmd run besu:generate
docker compose -f network/compose.yml up -d

# Wait until validators are healthy, then deploy to a separate descriptor.
$env:RPC_URL='http://127.0.0.1:8546'
$env:CHAIN_ID='1337'
$env:DEPLOYMENT_FILE='.runtime/besu-deployment.json'
npm.cmd run setup
node scripts/network-test.mjs
```

If `network/generated/genesis.json` already exists, **skip generation** and start the existing network. Ports 8546–8549 are bound to loopback. Each validator has a persistent Docker volume, a private local fixture key and its own account/node allowlist. The initial allowlists are identical; coordinated updates remain an operator responsibility. Do not regenerate genesis/keys against existing data volumes.

The network test completes a real high-value workflow, observes four-online progress, stops one validator, observes progress and a committed receipt, stops a second, observes a stall, then restarts both and verifies recovery. It restores the nodes in a `finally` block. Stop the local network with `docker compose -f network/compose.yml stop` when finished; this preserves data.

For browser-extension signing instead, use an enrolled account on chain 1337, RPC `http://127.0.0.1:8546`. The website sends signed transactions to validator 1; the validators agree on the ledger through QBFT. Business approvals are separate signed workflow actions. [Network notes](network/README.md) · [Step-by-step demonstration](docs/DEMO.md).

[Verified Besu website walkthrough, 3 December 2026](docs/BESU_WEBSITE_VERIFICATION.md): full actor flow, private evidence checks, four-reader agreement and five independent-endpoint bundle checks.

## Project contents

| Path | Deliverable |
|---|---|
| `contracts/Workflow.sol` | Bounded workflow/policy engine and authority checks |
| `web/` | React portal, task decisions, delegation, administration and audit inspection |
| `server/` | Signed login, private evidence, SQLite metadata and authorized API |
| `lib/audit.mjs` | Historical interpreter, typed graph and commitment checks |
| `lib/baseline.mjs` | Centralized signed append-only comparison |
| `scripts/` | Compilation, deployment, development startup, browser checks, benchmarks and audit CLI |
| `test/` | Direct-contract, API and baseline tests |
| `network/` | Besu generator, compose configuration and operating notes |
| `research/report.md` | Revised report with ten paper analyses and source links |
| `research/literature_comparison.csv` | Complete 41-column comparison |
| `research/references.bib` | Ten verified journal records |
| `docs/` | Specification, demonstration, slides and submission guide |
| `evaluation/` | Measured results, raw transactions, audit sample and screenshots |

## Trust and implementation limits

`.gitignore` excludes `.runtime/`, generated validator configuration/keys, environment files, credential containers, private exports, screenshots, caches and submission ZIPs. Keep real keys and private documents inside those local paths. Public Hardhat development identities in `lib/chain.mjs` and the browser are deliberate fixtures. Ignore rules do not remove files from earlier commits or detect every possible secret embedded in a source file; review staged changes before pushing.

The workflow language is a fixed procurement task vocabulary with versioned threshold/review-mask templates; it is not arbitrary BPMN execution. Grants cover review stages only. Request revisions preserve the old history and require fresh approvals; they do not automatically cancel the old request. Dispute resolution is external.

SHA-256 commitments verify retained exact bytes and salts; they do not prove document truth, retention or physical delivery. Public ledger metadata is visible to validators. Membership depends on trusted enrollment and key custody. Sessions authenticate externally owned wallets; contract-wallet SIWE/EIP-1271 is outside this version. SQLite is experimental in the installed Node 24.11.1 runtime. Browser demo keys are public fixtures.

Four validators on one host demonstrate configured consensus behavior, not independent organizational control or arbitrary Byzantine attack resistance. Production deployment requires independent operators, real key management, HTTPS, backups/retention, coordinated permissioning and an external review. [Detailed specification](docs/SPECIFICATION.md).
