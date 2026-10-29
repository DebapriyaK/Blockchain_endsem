# Revised research package

Current title: **Policy-Driven Enterprise Workflow Accountability and Decision Provenance on a Permissioned Blockchain**. Initial source verification: 15 October 2026. Scope, generated artifacts and implementation alignment revised 27 October 2026.

- [report.md](report.md): full current report, synthesis, design, proposal, review materials and DOI references.
- [literature_comparison.csv](literature_comparison.csv): ten records and 41 fields, including expanded mechanism coverage.
- [references.bib](references.bib): verified journal metadata for the current ten.
- [architecture.md](architecture.md): layered six-module diagram and functionality table; editable SVG, PNG, PDF and Mermaid exports alongside.
- [literature_alignment.md](literature_alignment.md): completed P7/P10 substitutions, transferable findings and limits.
- [review_materials.md](review_materials.md): proposal, reading sequence, explanation script and faculty questions.
- [papers.json](papers.json): canonical reviewed notes; [supplementary_papers.json](supplementary_papers.json): the two moved records.
- [search_log.md](search_log.md): historical search record with current-selection notice.

Superseded research outputs and one-time migration scripts were removed during the final workspace cleanup. The current sources above regenerate the delivered report; supplementary paper records retain the selection history.

The selected set contains **nine original journal studies and one survey**, five from 2024, two from 2025 and three from 2026. Only P4 remains abstract-only. New P7 contributes authorization/policy constraints; new P10 contributes provenance modeling. Six mechanism-comparison fields explicitly mark unverified coverage rather than making unsupported novelty claims.

Rebuild with `python -X utf8 research/build_architecture.py` and `python -X utf8 research/build_package.py` from the project root. The builder checks unique DOI records, selection counts, year distribution, 150–250-word analyses, CSV consistency and BibTeX structure. Supporting original-source Markdown files are report_opening.md, report_design.md and report_plans.md.

Application startup is in the [root README](../README.md); measured project results are in [evaluation/RESULTS.md](../evaluation/RESULTS.md). The actual delivery uses JavaScript ESM and Solidity 0.8.30/Berlin, replacing earlier uninstalled TypeScript/compiler suggestions.
