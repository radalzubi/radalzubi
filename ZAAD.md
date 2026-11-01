# ZAAD

**Decision software for inventory, purchasing and supply uncertainty.**

Built by [Rad AlZubi](https://github.com/radalzubi) · [zaadsupply.com](https://zaadsupply.com)

## The problem

A distributor must decide what to buy and what to promise before future demand, supplier deliveries and disruption are known. Excess stock ties up cash and can expire; shortages damage service. ZAAD makes that trade-off explicit.

## What I built

I implemented the product and modeling stack: operational CSV ingestion, a FastAPI backend, a DuckDB data layer, a Next.js workspace, diagnostic reports, uncertainty models and the optimization engine.

| Layer | Implemented work |
|---|---|
| Data and diagnostics | Imports, data-quality checks and explainable inventory, waste, shortage and supplier metrics. |
| Planning | A joint mixed-integer model with inventory age, purchasing economics and operational constraints. |
| Network decisions | Multi-location inventory, sourcing alternatives, transfers, allocation and purchase-order amendments. |
| Product | A web workspace with planning jobs, proposals, reporting and operator review. |
| Validation | Unit, integration and security tests; frozen regression comparisons; retained adverse results and explicit limits. |

The canonical planning engine uses HiGHS through SciPy/highspy, with a solver adapter; earlier modeling work also uses Pyomo. Forecasting and dependence models are part of the broader supply-planning foundation.

## Evidence and limits

Engineering validation uses synthetic and demo-scale scenarios, with some experiments informed by public aggregate series. Those inputs do not establish performance on a distributor's actual operation.

**No realized customer savings are established by this overview.** The inventory/resilience prototype retains its **NEEDS FURTHER ENGINEERING** verdict. Recommendations and exports require operator judgment; the system does not automatically send purchase orders.

## Repository access

The implementation is maintained in `radalzubi/harvestmind`, named before the product became ZAAD. This public overview can be read without access to that repository. The source is currently private while publication readiness is resolved.

[Rad's profile and selected builds](README.md)
