# Demonstration guide

Run `npm.cmd run dev`, open http://127.0.0.1:5173, and explain that the demo signers use public synthetic keys in the browser. Each action is still a separate signed transaction checked by the contract.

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
