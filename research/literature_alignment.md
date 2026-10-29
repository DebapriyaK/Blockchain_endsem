# Literature aligned with the implemented workflow

Revision completed 27 October 2026; source verification notes retained from 15 October. The main JSON, report, CSV and BibTeX use the new ten-paper selection: **nine original research articles and one review**. The two replaced paper records are retained in supplementary_papers.json. Superseded generated reports and diagrams were removed during the final workspace cleanup.

| Module / mechanism | Selected evidence | Adaptation / limit |
|---|---|---|
| Workflow dependencies | P1, P2 | P2 excludes parallel gateways; our ALL join is independently specified/tested. |
| Event history | P3, P4 | P4 remains abstract-only. |
| Delegated authority | P5 | Two-hop scope attenuation, ancestry revocation and actor/principal conflicts are our bounded adaptation. |
| Policy and separation of duties | New P7: Abdunabi, Amin and Basnet (2026), DOI [10.1007/s10207-026-01300-7](https://doi.org/10.1007/s10207-026-01300-7) | Full publisher PDF reviewed. Healthcare STABAC/TCPN constraints and anchored policy integrity; its authorization is evaluated off-chain. It does not prove our immutable per-request replay. Large-scale cost estimates are extrapolated, not full deployments. |
| Evidence integrity | P6, P8 | Commitment/membership does not establish availability or content truth. |
| Hybrid architecture | P9 | One retained survey; private networks still expose public metadata to members. |
| Typed provenance | New P10: Kleinsteuber et al. (2024), DOI [10.1007/s13222-023-00463-0](https://doi.org/10.1007/s13222-023-00463-0) | Full publisher text reviewed. PROV-based workflow representation and relational/graph alternatives; generation assumes sequential tools. No automatic validation of our parallel approvals or enterprise authority. |
| Historical policy/authority replay | Specified implementation mechanism | The sources support ingredients; no claim they prove this exact system. |

Original P7 (Li et al., Computer Networks, DOI 10.1016/j.comnet.2024.110683) is supplementary S1. Original P10 (Wu, Wang and Xu, Frontiers in Blockchain, DOI 10.3389/fbloc.2026.1821246) is supplementary S2. Their findings have not been rewritten to resemble the replacement papers.

The expanded matrix adds six explicit fields: parallel joins, separation of duties, delegation depth/revocation, policy versions, provenance graph model and historical authority replay. Unverified cells remain labeled. W3C PROV-O and current Besu documentation are supplementary standards/platform sources, not journal papers counted toward the ten.
