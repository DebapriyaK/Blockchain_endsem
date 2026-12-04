# Demonstration guide

Choose the blockchain backend before starting:

- **Four-validator Besu demo:** open Docker Desktop, wait for its Linux engine, run `npm.cmd run demo:besu`, then open http://127.0.0.1:3002. The launcher reuses the configured network and deployment, verifies block progress and agreement, and serves the built website with its own private storage. The local demo-wallet selector is enabled explicitly.
- **Quick Hardhat demo:** run `npm.cmd run dev` and open http://127.0.0.1:5173. This is a separate development chain.

The same steps below work with either backend. Demo signers use public synthetic keys in the browser. Each action is a separate signed transaction checked by the contract. In Besu mode these transactions are committed by the four-validator network; SQLite and private file storage hold supporting evidence rather than replacing the ledger.

Reviewers use **Verify documents** to check/download shared evidence and their own recorded reasons. They cannot read other actors' private reasons. Only the **Auditor** sees **Verify & inspect provenance**, the detailed graph and the audit export. After signing a decision, the actor's form disappears unless that same wallet has another permitted action. Changing actor or request clears draft text and file selections.

For presentation explanations, expand **Demo transaction log** underneath Evidence commitments. On the explicitly enabled local demo, it shows only actions signed by the current account: stage/outcome, policy, signer/effective principal, authority epoch, quotation/supporting and own-reason commitments, transaction hash, block number and action-chain hashes. It contains no document text or salts. A Requester sees its submission; a Manager sees its own review. Full provenance for all actors remains Auditor-only. Outside local demo mode the API omits this log, and its UI is absent.

1. **Requester:** create a ₹40,000 request with a synthetic quotation. Point out that its policy and evidence commitment are frozen.
2. **Manager:** record a reason and approve. Explain that policy V1 requires two further reviews above ₹25,000.
3. **Finance:** approve. Switch to Procurement and show that the request still says Parallel reviews; ordering is unavailable until the join is satisfied.
4. **Technical:** approve. Switch to Procurement and issue the order with a recorded reason.
5. **Supplier:** attach synthetic fulfillment evidence or reference the quotation and declare fulfillment. Describe this as a signed claim.
6. **Buyer:** accept or dispute. Completed/disputed are terminal.
7. **Auditor:** verify provenance. Inspect the actor, principal, policy and evidence links; download a document and export the audit bundle.
8. Save the exported bundle locally (or run the browser demonstration to create `evaluation/demo-audit.json`), then run `node scripts/audit.mjs evaluation/demo-audit.json` against the matching live deployment. The private export is ignored by Git and omitted from the source archive. Explain why a separately operated RPC reader matters.

For delegation, create a second request. As Manager, open Scoped delegation and grant the Delegate account manager-review authority with cap 50,000, approve/reject and 24 hours. As Delegate, create a child grant to Subdelegate with a smaller cap and **23 hours** (a full new 24 hours would exceed the parent's expiry). As Subdelegate, select that grant and approve. The actual actor differs from the effective manager principal. A separate request can demonstrate revoking the parent before the subdelegate acts; the attempted action fails without changing state.

For policy history, submit a ₹20,000 V1 request, publish V2 with threshold ₹10,000 as Administrator, and submit another ₹20,000 request. The old request follows the V1 manager-only path; the new one requires extra reviews. Restore a suitable new policy version afterward rather than attempting to overwrite V1.

For evidence revision, use Revise quotation as its original Requester. The replacement request links to the old version and begins at manager review with fresh approval requirements. The old request remains historically accessible and is not automatically canceled.

Automated reproduction: scripts/browser-test.mjs covers the full high-value path and evidence verification; test/workflow.test.mjs covers delegation, revocation, conflicts, rejection, stale writes and version rules; test/api.test.mjs changes and removes bytes in isolated fixture storage. Screenshots in evaluation/screenshots/ are fallback presentation material. Actual measurements belong in evaluation/RESULTS.md.

To repeat the browser and independent bundle checks against the running Besu website:

```powershell
$env:APP_URL='http://127.0.0.1:3002'
$env:BROWSER_CHAIN_ID='1337'
$env:BROWSER_OUTPUT_DIR='.runtime/besu-browser'
node scripts/browser-test.mjs

$env:DEPLOYMENT_FILE='.runtime/besu-deployment.json'
$env:AUDITOR_RPC_URL='http://127.0.0.1:8547'
node scripts/verify-bundles.mjs .runtime/besu-browser/demo-audit.json .runtime/besu-browser
```

This creates a fresh synthetic request, completes seven signed workflow events, verifies evidence, exports an audit bundle and compares the completed request and checkpoint across all four validators. The CLI then uses validator 2 to check the valid bundle and reject changed bytes, missing bytes, an omitted event and a changed checkpoint. Private bundles/screenshots remain under the Git-ignored `.runtime/` folder. Clear these environment overrides before running the default Hardhat browser check in the same terminal.

If port 3002 is occupied, open the existing website or stop its server before starting another copy. If Docker is stopped, open Docker Desktop and retry. Do not regenerate genesis/keys or delete volumes to resolve a startup error. To stop the network while keeping its history, use `docker compose -f network/compose.yml stop`.
