"""Apply the requested two-paper replacement and retain the original records."""
from pathlib import Path
import json
import shutil

ROOT = Path(__file__).resolve().parent
archive = ROOT / "archive" / "before_paper_revision"
archive.mkdir(parents=True, exist_ok=True)
for name in ["papers.json", "report.md", "report_opening.md", "report_design.md", "report_plans.md",
             "literature_comparison.csv", "references.bib", "review_materials.md", "search_log.md",
             "literature_alignment.md", "architecture.md", "architecture.mmd", "architecture.svg",
             "architecture.png", "build_architecture.py", "build_package.py"]:
    source = ROOT / name
    target = archive / name
    if source.exists() and not target.exists():
        shutil.copy2(source, target)

papers = json.loads((ROOT / "papers.json").read_text(encoding="utf-8"))
original = json.loads((archive / "papers.json").read_text(encoding="utf-8"))
supplementary = []
for p in original:
    if p["id"] in ("P7", "P10"):
        p = dict(p)
        p["original_reference"] = p["id"]
        p["id"] = "S1" if p["id"] == "P7" else "S2"
        p["selection_note"] = "Moved to supplementary reading after the scope expanded to formal policy constraints and provenance graphs."
        supplementary.append(p)
(ROOT / "supplementary_papers.json").write_text(json.dumps(supplementary, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")

replacement7 = {
    "id": "P7", "key": "Abdunabi2026Authorization",
    "title": "Enforcing authorization policy in body area networks: a blockchain and smart contract-based approach for integrity assurance",
    "authors": ["Ramadan Abdunabi", "Md Al Amin", "Rejina Basnet"],
    "bib_authors": "Abdunabi, Ramadan and Amin, Md Al and Basnet, Rejina",
    "year": 2026, "journal": "International Journal of Information Security", "volume": "25", "issue": "", "pages": "", "article_number": "132",
    "doi": "10.1007/s10207-026-01300-7",
    "publisher_url": "https://link.springer.com/article/10.1007/s10207-026-01300-7",
    "full_text_url": "https://link.springer.com/content/pdf/10.1007/s10207-026-01300-7.pdf",
    "access_status": "Full text reviewed: open-access publisher PDF, especially policy model, formal analysis, implementation, evaluation and future work.",
    "type": "Original research",
    "relevance_class": "Transferable formal authorization constraints and policy-integrity techniques; healthcare setting",
    "problem_setting": "Context-dependent access to body-area-network health information.",
    "method_architecture": "STABAC; timed colored Petri nets; authorization graph; policy-hash integrity checks.",
    "platform": "Solidity/Brownie on Ethereum Goerli reported; Ethereum, Binance Smart Chain and Optimism cost comparisons.",
    "consensus": "Specific deployed consensus configurations not reported; do not infer them from platform names.",
    "smart_contracts": "Register, update and retrieve policy-class root hashes; authorization evaluation is off-chain.",
    "on_chain": "Policy-class integrity fingerprints.", "off_chain": "Policy content, attributes and Neo4j authorization graph.",
    "identity_authorization": "Certificates, attribute constraints and separation of duties.",
    "privacy": "Full policies remain in a private repository; no complete privacy guarantee verified.",
    "delegation": "Our bounded two-hop delegation semantics are not verified in this paper.",
    "evaluation": "TCPN state-space checks, synthetic graph traversal, gas/read timing and projected deployment costs.",
    "dataset_workload": "Generated graphs vary users, objects, operations and attributes; 1,000–5,000 policy-class costs are extrapolated.",
    "baselines": "Internal model/scaling comparisons; matched end-to-end enterprise baseline not verified.",
    "findings": "Reports feasible constraint checks and policy-integrity operations in tested configurations.",
    "authors_limitations": "Controlled synthetic evaluation; clinical pilot and device attestation remain future work.",
    "advisor_assessment": "Integrity anchoring differs from our on-chain rule enforcement; reported costs and complexity do not predict our system.",
    "project_relevance": "Supports explicit conflict, expiry and policy-integrity tests.",
    "reusable_feature": "Constraint-to-test mapping and separate measurements for rule evaluation and integrity checks.",
    "verification_note": "Published 30 July 2026. Replaces the original P7 log-index paper, now S1. Historical Goerli tooling is not current setup advice.",
    "review": "The paper addresses access to healthcare information when authorization depends on changing context. Its STABAC framework combines attribute constraints, timed colored Petri-net analysis, a Neo4j authorization graph, and blockchain policy-integrity fingerprints. Evaluation includes state-space checks, synthetic graph experiments and smart-contract measurements. Larger policy-class cost estimates are extrapolations rather than measurements of a full deployment. The authors identify synthetic evaluation and a future clinical pilot as limitations, and assume complementary device security. [Publisher PDF, Sections 5–11](https://link.springer.com/content/pdf/10.1007/s10207-026-01300-7.pdf).\n\nMy assessment is that the paper provides useful discipline for defining authorization conditions and checking conflicts. The procurement system can borrow the separation between a rule specification, its enforcement, and evidence that the applicable rule has not changed. It should explicitly test separation of duties, expired authority and unauthorized policy changes. The implementation differs: our workflow guards run in Solidity, while this paper anchors policy integrity and evaluates authorization off-chain. Its findings therefore do not establish the correctness of our contracts, delegation lineage or historical replay. We also need neither medical sensors nor location tracking. Reusing the formal reasoning approach means stating and testing precise invariants; it does not justify claiming a completed formal proof."
}

replacement10 = {
    "id": "P10", "key": "Kleinsteuber2024Provenance",
    "title": "Managing Provenance Data in Knowledge Graph Management Platforms",
    "authors": ["Erik Kleinsteuber", "Tarek Al Mustafa", "Franziska Zander", "Birgitta König-Ries", "Samira Babalou"],
    "bib_authors": "Kleinsteuber, Erik and Al Mustafa, Tarek and Zander, Franziska and König-Ries, Birgitta and Babalou, Samira",
    "year": 2024, "journal": "Datenbank-Spektrum", "volume": "24", "issue": "", "pages": "43--52",
    "doi": "10.1007/s13222-023-00463-0",
    "publisher_url": "https://link.springer.com/article/10.1007/s13222-023-00463-0",
    "full_text_url": "https://link.springer.com/content/pdf/10.1007/s13222-023-00463-0.pdf",
    "access_status": "Full text reviewed: open-access publisher HTML and PDF, including model, storage alternatives, implementation and conclusion.",
    "type": "Original research",
    "relevance_class": "Transferable workflow-provenance graph modeling; knowledge-graph generation setting, not blockchain",
    "problem_setting": "Capture, retain and retrieve the history of knowledge-graph generation.",
    "method_architecture": "PROV-aligned workflow records; RDF graph and relational storage alternatives; iKNOW implementation.",
    "platform": "No blockchain; iKNOW with PostgreSQL/Blazegraph and web tooling.",
    "consensus": "Not applicable: no blockchain.", "smart_contracts": "Not applicable.",
    "on_chain": "Not applicable.", "off_chain": "Workflow provenance, input/output references, tools/configurations and generated graphs.",
    "identity_authorization": "Users/tools represented as agents; enterprise authorization enforcement not reported.",
    "privacy": "A blockchain confidentiality protocol is not applicable; enterprise privacy guarantees not reported.",
    "delegation": "Not reported.",
    "evaluation": "Implemented applications and initial real-data tests; extensive user evaluation is future work.",
    "dataset_workload": "iKNOW biodiversity setting; controlled benchmark workload not reported.",
    "baselines": "Architectural storage comparison, not a controlled blockchain benchmark.",
    "findings": "Demonstrates structured capture/retrieval and workflow reuse.",
    "authors_limitations": "Coarse granularity; earlier input versions must be retained for reproduction; broader user tests pending.",
    "advisor_assessment": "A provenance graph provides relationships, not immutable truth or independent ledger authenticity.",
    "project_relevance": "Strong model for actor–decision–evidence relationships and derived graph storage.",
    "reusable_feature": "Agent/activity/entity mapping and graph queries backed by relational storage.",
    "verification_note": "Published 5 February 2024; final volume 24, pages 43–52. Replaces the original P10 audit survey, now S2. Explicitly adjacent-domain research.",
    "review": "This paper studies how a knowledge-graph portal can preserve the history of its generation processes. The authors map workflow records to PROV concepts and describe graph-based and relational storage alternatives. Their iKNOW implementation supports provenance retrieval and workflow reuse. Evaluation consists of implemented applications and initial tests; extensive user testing remains future work. The authors acknowledge coarse-grained capture and the need to retain earlier input versions for reproducibility. This is a non-blockchain study. [Publisher full text, Sections 3–5](https://link.springer.com/article/10.1007/s13222-023-00463-0).\n\nMy assessment is that the modeling approach transfers directly to our provenance module. People become agents, approvals become activities, and request versions, evidence, policies and grants become entities with documented relationships. A small relational database can retain those nodes and edges without requiring a separate graph server. However, the graph alone does not establish integrity or authority: its action links must be checked against committed ledger events, and its content against evidence commitments. Reuse the representation and retrieval ideas, while specifying our own authorization relations explicitly. The paper’s ability to undo generation operations must not be confused with rewriting committed approvals. In our system, corrections append new linked records and preserve the prior history."
}

papers = [replacement7 if p["id"] == "P7" else replacement10 if p["id"] == "P10" else p for p in papers]

# Additional comparison fields expose what is and is not supported by the selected papers.
for p in papers:
    p.update({
        "parallel_join_semantics": "Not verified in reviewed material.",
        "separation_of_duties": "Not verified in reviewed material.",
        "delegation_depth_revocation": "Not verified for our two-hop/ancestor-revocation design.",
        "policy_versioning": "Our immutable per-request policy-version mechanism is not verified here.",
        "provenance_graph_model": "No matching actor/decision/evidence graph verified.",
        "historical_authority_replay": "Our historical actor/principal/epoch replay is not verified here.",
    })
    if p["id"] == "P2":
        p["parallel_join_semantics"] = "Parallel gateways explicitly excluded."
    if p["id"] == "P5":
        p["delegation_depth_revocation"] = "Constrained capability delegation verified; exact prototype lineage/revocation semantics not verified."
    if p["id"] == "P7":
        p["separation_of_duties"] = "Explicit TCPN separation-of-duties example and enforcement discussion."
        p["parallel_join_semantics"] = "Concurrent sessions considered in policy analysis; procurement approval join not implemented."
        p["provenance_graph_model"] = "Authorization graph, not our decision-provenance graph."
        p["policy_versioning"] = "Policy integrity/update operations; immutable per-request versions not verified."
    if p["id"] == "P10":
        p["parallel_join_semantics"] = "Generation model assumes sequential tool execution."
        p["provenance_graph_model"] = "PROV agents, activities and entities; graph and relational alternatives."
        p["policy_versioning"] = "Workflow/configuration history; enterprise authorization-policy versioning not reported."

(ROOT / "papers.json").write_text(json.dumps(papers, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
print("Replaced P7 and P10; retained earlier entries as S1/S2; added six scope-alignment fields.")
