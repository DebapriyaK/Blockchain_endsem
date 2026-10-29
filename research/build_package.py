"""Assemble research deliverables from reviewed source notes; no application code."""
from pathlib import Path
import csv
import json
import re
from collections import Counter

ROOT = Path(__file__).resolve().parent
papers = json.loads((ROOT / "papers.json").read_text(encoding="utf-8"))


def cell(value):
    return str(value).replace("|", "\\|").replace("\n", "<br>")


def table(headers, rows):
    return "\n".join([
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join("---" for _ in headers) + " |",
        *["| " + " | ".join(cell(v) for v in row) + " |" for row in rows],
    ]) + "\n\n"


access_short = {
    "P1": "Full text: author manuscript",
    "P2": "Full text: publisher PDF",
    "P3": "Full text: publisher HTML; extraction caveat",
    "P4": "Abstract only; paywalled",
    "P5": "Full text: indexed publisher sections",
    "P6": "Full text: author-hosted PDF",
    "P7": "Full text: publisher PDF",
    "P8": "Full text: author-posted licensed article",
    "P9": "Full text: indexed publisher sections",
    "P10": "Full text: publisher PDF",
}


def ref(p):
    return f"[{p['id']}](https://doi.org/{p['doi']})"


def journal_details(p):
    number = f"({p['issue']})" if p["issue"] else ""
    article = f", article {p['article_number']}" if p.get("article_number") else ""
    pages = f", {p['pages'].replace('--', '–')}" if p['pages'] else ''
    return f"{p['journal']} {p['volume']}{number}{article}{pages} ({p['year']})"


matrix = "## 2. Ten-paper comparison matrix\n\n"
matrix += "### 2.1 Bibliographic identity and access\n\n"
matrix += table(
    ["Ref / type", "Exact title", "Authors", "Year / journal", "DOI / publisher", "Access"],
    [[ref(p) + (" / research" if p["type"] == "Original research" else " / review"),
      p["title"], "; ".join(p["authors"]), journal_details(p),
      f"[{p['doi']}](https://doi.org/{p['doi']}); [publisher]({p['publisher_url']})",
      access_short[p["id"]]] for p in papers],
)

groups = [
    ("2.2 Problem, method and blockchain", ["Ref", "Problem / setting", "Method / architecture", "Platform", "Consensus"],
     ["problem_setting", "method_architecture", "platform", "consensus"]),
    ("2.3 Contract functions and storage", ["Ref", "Contract functionality", "On-chain", "Off-chain"],
     ["smart_contracts", "on_chain", "off_chain"]),
    ("2.4 Identity, privacy and delegation", ["Ref", "Identity / authorization", "Privacy", "Delegation"],
     ["identity_authorization", "privacy", "delegation"]),
    ("2.5 Evaluation and reported findings", ["Ref", "Evaluation", "Data / workload", "Baselines", "Main findings"],
     ["evaluation", "dataset_workload", "baselines", "findings"]),
    ("2.6 Limitations and practical reuse", ["Ref", "Authors' limitations / access limit", "Advisor assessment", "Project relevance", "Specific reuse"],
     ["authors_limitations", "advisor_assessment", "project_relevance", "reusable_feature"]),
]
for heading, headers, fields in groups:
    matrix += f"### {heading}\n\n"
    matrix += table(headers, [[ref(p), *[p[k] for k in fields]] for p in papers])

matrix += "### 2.7 Coverage of the expanded project mechanisms\n\n"
matrix += table(["Ref", "Parallel join", "Separation of duties", "Delegation/revocation", "Policy versions", "Provenance model", "Historical authority replay"], [[ref(p), *[p[k] for k in ["parallel_join_semantics", "separation_of_duties", "delegation_depth_revocation", "policy_versioning", "provenance_graph_model", "historical_authority_replay"]]] for p in papers])

reviews = "## 3. Individual paper analyses\n\n"
reviews += "Each analysis contains approximately 150–250 words. Source findings are separated from the advisor’s assessment and recommendation. No claimed result has been independently reproduced.\n\n"
for p in papers:
    reviews += f"### {p['id']}. {p['title']}\n\n"
    reviews += f"**{'; '.join(p['authors'])}. {journal_details(p)}.**\n\n"
    reviews += f"**Relevance:** {p['relevance_class']}. **Access:** {p['access_status']}\n\n"
    reviews += p["review"] + "\n\n"

references = []
for p in papers:
    references.append(
        f"**[{p['id']}]** {'; '.join(p['authors'])} ({p['year']}). "
        f"{p['title']}. *{journal_details(p).rsplit(' (', 1)[0]}*. "
        f"[DOI: {p['doi']}](https://doi.org/{p['doi']}); [publisher]({p['publisher_url']})."
        + (f" [Reviewed full text/manuscript]({p['full_text_url']})." if p["full_text_url"] else " Abstract/preview reviewed only.")
    )

opening = (ROOT / "report_opening.md").read_text(encoding="utf-8")
design = (ROOT / "report_design.md").read_text(encoding="utf-8")
plans = (ROOT / "report_plans.md").read_text(encoding="utf-8")
report = "\n\n".join([opening.rstrip(), matrix.rstrip(), reviews.rstrip(), design.rstrip(), plans.rstrip(), "\n\n".join(references)]) + "\n"
(ROOT / "report.md").write_text(report, encoding="utf-8")

review_start = plans.index("## 11. Review-ready material")
review_materials = "# Review materials\n\nRevised 27 October 2026. Current scope and selected papers; measured implementation results are in [../evaluation/RESULTS.md](../evaluation/RESULTS.md).\n\n"
review_materials += plans[review_start:] + "\n\n" + "\n\n".join(references) + "\n"
(ROOT / "review_materials.md").write_text(review_materials, encoding="utf-8")

fields = [
    "reference", "exact_title", "authors", "year", "journal", "volume", "issue", "pages_or_article",
    "article_number", "doi", "publisher_link", "reviewed_full_text_link", "access_status", "paper_type",
    "relevance_class", "research_problem_setting", "method_architecture", "blockchain_platform", "consensus",
    "smart_contract_functionality", "on_chain_data", "off_chain_data", "identity_authorization", "privacy",
    "delegation", "evaluation_method", "dataset_workload", "baselines", "main_findings",
    "authors_stated_limitations", "advisor_assessment", "project_relevance", "specific_reusable_feature",
    "verification_note", "verified_date",
    "parallel_join_semantics", "separation_of_duties", "delegation_depth_revocation",
    "policy_versioning", "provenance_graph_model", "historical_authority_replay",
]
mapping = {
    "reference": "id", "exact_title": "title", "pages_or_article": "pages", "publisher_link": "publisher_url",
    "reviewed_full_text_link": "full_text_url", "paper_type": "type", "research_problem_setting": "problem_setting",
    "blockchain_platform": "platform", "smart_contract_functionality": "smart_contracts", "on_chain_data": "on_chain",
    "off_chain_data": "off_chain", "evaluation_method": "evaluation", "main_findings": "findings",
    "authors_stated_limitations": "authors_limitations", "specific_reusable_feature": "reusable_feature",
}
with (ROOT / "literature_comparison.csv").open("w", encoding="utf-8-sig", newline="") as handle:
    writer = csv.DictWriter(handle, fieldnames=fields)
    writer.writeheader()
    for p in papers:
        row = {key: p.get(mapping.get(key, key), "") for key in fields}
        row["authors"] = "; ".join(p["authors"])
        row["pages_or_article"] = p["pages"] or p.get("article_number", "")
        row["verified_date"] = "2026-10-15"
        writer.writerow(row)

bib = ["% Verified journal records, 2026-10-15. Final journal years; no preprint substitutions."]
for p in papers:
    entry = [f"@article{{{p['key']},", f"  author = {{{p['bib_authors']}}},", f"  title = {{{{{p['title']}}}}},",
             f"  journal = {{{p['journal']}}},", f"  year = {{{p['year']}}},", f"  volume = {{{p['volume']}}},"]
    if p["issue"]:
        entry.append(f"  number = {{{p['issue']}}},")
    if p["pages"]:
        entry.append(f"  pages = {{{p['pages']}}},")
    if p.get("article_number"):
        entry.append(f"  eid = {{{p['article_number']}}},")
    entry.extend([f"  doi = {{{p['doi']}}},", f"  url = {{{p['publisher_url']}}},", "  urldate = {2026-10-15},"])
    notes = []
    if p["id"] == "P4":
        notes.append("First published online 20 November 2023; final journal issue 2024")
    if p["id"] in ("P1", "P5"):
        notes.append("Final journal issue 2026; DOI identifier includes 2025")
    if p.get("article_number"):
        notes.append(f"Article {p['article_number']}")
    if notes:
        entry.append("  note = {" + "; ".join(notes) + "},")
    entry.append("}")
    bib.append("\n".join(entry))
(ROOT / "references.bib").write_text("\n\n".join(bib) + "\n", encoding="utf-8")

# Consistency checks validate the research artifacts, not the proposed application.
assert len(papers) == 10
assert len({p["doi"].lower() for p in papers}) == 10
assert sum(p["type"] == "Original research" for p in papers) == 9
assert sum(p["type"] == "Survey/review" for p in papers) == 1
assert Counter(p["year"] for p in papers) == Counter({2024: 5, 2025: 2, 2026: 3})
for p in papers:
    words = re.findall(r"\b[\w-]+\b", re.sub(r"\[[^\]]*\]\([^)]*\)", "", p["review"]))
    assert 150 <= len(words) <= 250, (p["id"], len(words))
    assert re.fullmatch(r"10\.\d{4,9}/\S+", p["doi"])
    assert p["doi"] in report
    assert p["title"] in report
    assert p["title"] in (ROOT / "references.bib").read_text(encoding="utf-8")
with (ROOT / "literature_comparison.csv").open(encoding="utf-8-sig", newline="") as handle:
    rows = list(csv.DictReader(handle))
assert len(rows) == 10
assert all(len(row) == len(fields) for row in rows)
assert all(row["doi"] == p["doi"] for row, p in zip(rows, papers))
assert report.count("```mermaid") == 2
assert report.count("```") % 2 == 0
assert "turn0" not in report
assert "\ufffd" not in report
assert (ROOT / "references.bib").read_text(encoding="utf-8").count("@article{") == 10
assert (ROOT / "references.bib").read_text(encoding="utf-8").count("{") == (ROOT / "references.bib").read_text(encoding="utf-8").count("}")
print("Built report, review materials, 41-column CSV and BibTeX.")
print("Validated 10 unique journal DOIs; 9 research + 1 review; years 5/2/3; all reviews 150–250 words.")
print(f"Report: {len(report.split()):,} whitespace-separated words.")
