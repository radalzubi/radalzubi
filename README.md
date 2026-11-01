# Rad AlZubi

**Building Tallam — professor-guided AI for higher education.**

I'm an Industrial Engineering student at **Purdue University** (B.S. expected December 2026; Management minor). I build software for decisions that matter: how students learn, how distributors plan inventory, and how a marketplace matches supply with demand.

I built the software implementations in the projects below, from product logic and interfaces to backend systems and validation. I use AI-assisted development tools and take responsibility for the architecture, implementation and resulting behavior. Course-team and source-material credits are recorded in the relevant repositories.

## Current focus: Tallam

Students already use AI. Professors need a way to guide that use toward understanding and independent thinking.

I'm building **Tallam**, a learning platform that brings together course-aware tutoring, professor-defined assistance boundaries, and transparent teaching workflows. Professors retain academic authority; students receive individual support within the course's rules.

**[Read the Tallam overview](TALLAM.md)** · [Organization](https://github.com/talam-edu)

The source is maintained in the Tallam organization; the public overview explains the product direction and implemented foundation.

## Selected builds

### ZAAD — supply-planning and decision software

I built a planning platform for food and consumer-goods distributors: operational data ingestion, diagnostics, forecasting, inventory and purchasing optimization, and a web workspace.

The engineering includes a joint mixed-integer optimization model, multi-location inventory, alternative sourcing, purchase-order amendments, allocation, and tests that check decision and accounting invariants.

**[Source code](https://github.com/radalzubi/harvestmind)** · [Project overview](ZAAD.md) · [Website](https://zaadsupply.com)

Validation includes synthetic scenarios and simulations informed by public data. Modeled improvements are not realized customer savings.

### Wasel — ride-hailing software for Jordan

I built the rider app, driver app and dispatch backend for a subscription-based marketplace where drivers keep their fares. The implementation includes Arabic/English interfaces, live trip updates, weighted driver selection and an explicit trip lifecycle.

**[Mobile MVP and backend](https://github.com/radalzubi/Wasel-MVP)** · [Earlier web/Capacitor prototype](https://github.com/radalzubi/wasel-prototype)

### Wasel Simulation — testing the business behind the app

I built a 60-month model connecting driver cohorts, rider demand, utilization, churn and cash flow. Scenario comparisons, sensitivity analysis and Monte Carlo runs expose which assumptions determine whether the marketplace can work.

**[Model, assumptions and reproducible results](https://github.com/radalzubi/wasel-sim)**

## Other software I've built

| Project | Implementation |
|---|---|
| [Workspace Signal / DealForge](https://github.com/radalzubi/workspace-signal) | Product discovery, content publishing and affiliate-profit analytics, with approval and budget controls. |
| [Gulf Property Alpha](https://github.com/radalzubi/gulf-property-alpha) | Property analysis, cash-flow calculations and portfolio tools; labeled sample data and configurable connectors. |
| [Nasdaq News Dashboard](https://github.com/radalzubi/nasdaq-news-dashboard) | News prioritization, market context, provider fallbacks and historical signal analysis. |
| [Agri-AI](https://github.com/radalzubi/Agri-AI) | Early crop supply/demand planning pipeline that preceded ZAAD. |
| [Purdue IE 332 ERP](https://github.com/radalzubi/332-Group-4) | PHP/MySQL supply-chain analytics; software implementation and project leadership within a six-person course team. |

## Engineering

Python · TypeScript · SQL · React / Next.js · Expo / React Native · FastAPI · PostgreSQL · DuckDB · Supabase · HiGHS / Pyomo

I connect operational models to usable products, keep assumptions explicit, and use tests and reproducible experiments to distinguish implemented behavior from claims that still need validation.

[LinkedIn](https://www.linkedin.com/in/rad-alzubi-5b9596327)
