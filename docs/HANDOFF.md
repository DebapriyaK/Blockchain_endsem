# Finished product

Start with the [one-column paper PDF](../paper/ieee_paper.pdf) or [editable Word manuscript](../paper/ieee_paper.docx). It contains the requested three author placeholders and a cited review of ten journal papers. The [LaTeX source](../paper/ieee_paper.tex) uses IEEEtran's one-column journal option. [Paper validation](../evaluation/paper-validation.json) records the current page count, 10 journal papers, 13 total references, consecutive citation order and a single body column. The [architecture PDF](../research/architecture.pdf) shows the six modules and their execution/storage boundaries; an editable SVG is provided alongside.

The [application](http://127.0.0.1:5173) runs locally while its development process is active. To restart: `npm.cmd ci` then `npm.cmd run dev`. The root README gives all identities and operating instructions. Tests and benchmarks use separate fresh chains.

Final verification includes 24/24 automated tests, the production-browser workflow, five standalone audit cases, a 1,890-transaction local workload, agreement across four retained Besu readers, production compilation, source-format checks, research consistency, and paper content/layout checks. See [corrections](VERIFICATION.md), [measured results](../evaluation/RESULTS.md), and [presentation slides](slides.pdf).

The project implements and evaluates a bounded academic model. Its finite tests do not prove the absence of every possible defect. Evidence truth/availability, independent organizational governance and production hardening remain explicit limits in the paper.

The final cleanup removes obsolete research snapshots, migration/repair scripts, temporary test stores, duplicate network-generation outputs and preview images. Current application source, locked dependencies, active demo data, validator keys/genesis, rebuild scripts, research sources and raw evaluation evidence are retained. The submission ZIP is regenerated from this cleaned workspace.
