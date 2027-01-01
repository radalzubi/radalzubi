# Rad AlZubi

**Full-stack software engineer** · TypeScript, React, Python, PostgreSQL · Open to roles in New York City

I’m a co-founder of [Tallam](https://tallamlms.com/). I build web and mobile apps, the APIs behind them and the tests that tell me when a change breaks someone’s workflow.

[Portfolio](https://radalzubi.github.io/radalzubi/) · [Engineering notes](https://radalzubi.github.io/radalzubi/engineering.html) · [Project films](https://radalzubi.github.io/radalzubi/previews/) · [LinkedIn](https://www.linkedin.com/in/rad-alzubi/) · [Email](mailto:rad.alzubi2005@gmail.com)

## Every request returned 200. The page still crashed.

A user could sign in to ZAAD, but their workspace wouldn’t open. The problem turned out to be a saved report. Two different layouts shared the same version number, and the React component expected a field that only one of them had.

I changed the page to check the fields it needs, keep the original PDF available and contain unexpected rendering errors inside the report card. The [regression test](https://github.com/radalzubi/harvestmind/blob/a14c31d2b3e1af1959a70abe90b23b2c2dd11b5f/web/src/lib/diagnostic/__tests__/report-shape.test.ts#L79-L105) reproduces the crash and checks both layouts. I also [corrected the fallback message](https://github.com/radalzubi/harvestmind/pull/101) after learning that running the report again could produce the same layout.

[Production incident and fix](https://github.com/radalzubi/harvestmind/pull/100) · [React error boundary](https://github.com/radalzubi/harvestmind/blob/a14c31d2b3e1af1959a70abe90b23b2c2dd11b5f/web/src/components/diagnostic/DiagnosticResult.tsx#L39-L65) · [CI for the follow-up](https://github.com/radalzubi/harvestmind/actions/runs/37134000078)

## What I’ve built

| Product | My work | Try it or read the code |
| --- | --- | --- |
| [Tallam](https://tallamlms.com/) | After talking with 30+ professors, I built course controls for an AI tutor. Instructors choose which readings it may cite and when it can show a solution. Next.js, TypeScript and Supabase. | [Watch the course](https://radalzubi.github.io/radalzubi/previews/?project=tallam) · [Python evaluation suite](https://github.com/radalzubi/tutor-evals) |
| [Wasel](https://github.com/radalzubi/Wasel-MVP) | I built bilingual React Native apps for riders and drivers and a TypeScript dispatch API. A test forces two booking requests to race. PostgreSQL admits one trip and the API returns a conflict for the other. | [Force the race](https://github.com/radalzubi/Wasel-MVP/blob/9d1fd346638591efb90ad3424e306b0e80d1722e/backend/tests/ride.integration.js#L39-L75) · [Dispatch replay](https://radalzubi.github.io/radalzubi/wasel/index.html#replay) |
| [Workspace Signal](https://github.com/radalzubi/workspace-signal) | I built a Next.js dashboard, FastAPI routes and workers for a publishing queue. If a provider loses a reply, the worker holds the item for review to avoid a duplicate post. | [Follow a request](https://radalzubi.github.io/radalzubi/engineering.html#publishing) · [Lost response test](https://github.com/radalzubi/workspace-signal/blob/e0065742b9d11349bbcd23e17db064c5c4d849ba/tests/test_publication_delivery.py#L46-L92) |
| [ZAAD](https://zaadsupply.com/) | I built ERP imports, the FastAPI backend and a Next.js workspace for buyers at three distributors. An interrupted connection can recover the progress of a diagnostic already in flight. | [Reconnect logic](https://github.com/radalzubi/harvestmind/blob/a14c31d2b3e1af1959a70abe90b23b2c2dd11b5f/web/src/lib/diagnostic/lifecycle.ts#L139-L196) · [Demo](https://radalzubi.github.io/radalzubi/previews/?project=zaad) |

<p align="center">
  <a href="https://github.com/radalzubi/Wasel-MVP"><img src="showcase/wasel-offer.jpg" width="15%" alt="Wasel driver deciding whether to accept a timed trip offer"></a>
  <a href="https://github.com/radalzubi/Wasel-MVP"><img src="showcase/wasel-trip.jpg" width="15%" alt="Wasel rider tracking a test driver in Amman"></a>
  <a href="https://github.com/radalzubi/harvestmind"><img src="showcase/zaad-network.jpg" width="64%" alt="ZAAD maps a supplier bottleneck through a port, distribution center and branches"></a>
</p>

*Wasel’s driver and rider apps on separate test rides, and ZAAD with sample orders.*

> “Can you walk me through the last time this went wrong?”

That’s my favorite way to start a conversation with a user. At ZAAD, [operator feedback](https://github.com/radalzubi/harvestmind/pull/13) changed how we handled a road closure. A shipment that can switch routes needs a different answer from one with nowhere else to go.

I graduated from Purdue in industrial engineering in December 2026. I led software development on a [six-person ERP project](https://github.com/radalzubi/332-Group-4). I use AI coding tools and take responsibility for the design, tests and behavior of the software I ship.

[Personal email](mailto:rad.alzubi2005@gmail.com) · [Purdue email](mailto:alzubi@purdue.edu) · [(312) 900-2705](tel:+13129002705)

<details>
<summary>More engineering projects and original demos</summary>

- [Workspace Signal](https://github.com/radalzubi/workspace-signal) · [See the dashboard](https://radalzubi.github.io/radalzubi/previews/?project=workspace) and [reproduce a form bug](https://github.com/radalzubi/workspace-signal/blob/e0065742b9d11349bbcd23e17db064c5c4d849ba/docs/ANALYTICS.md) that showed an $84.30 loss beside a zero ad cost.
- [Metropolis](https://radalzubi.github.io/radalzubi/metropolis/trip.html) · A shorter queue limit gets one rider to work sooner but costs 82 more people their trip. [Try a bridge closure](https://radalzubi.github.io/radalzubi/metropolis/index.html#scenario=Close+the+Brooklyn+Bridge+at+8am+for+six+hours&hour=8&plan=1&district=302).
- [Trial](https://radalzubi.github.io/radalzubi/trial/index.html#reserveLedger) · Race two invoices against one $800 delivery. Stop the winning worker and retry its claim.
- [Imprint](https://radalzubi.github.io/radalzubi/imprint/index.html) · Teach a payment rule from partial shipments and [test it on another customer](https://radalzubi.github.io/radalzubi/trial/index.html#holdout).
- [Hindsight](https://radalzubi.github.io/radalzubi/hindsight/index.html) · Make a hiring decision before the jobs report changes twice.

### Product links

- [Tallam](https://tallamlms.com/) · November 2026 to present · [Design](TALLAM.md) · [Tutor evaluations](https://github.com/radalzubi/tutor-evals) · [Organization](https://github.com/talam-edu)
- [ZAAD](https://zaadsupply.com/) · Indiana, October 2025 to October 2026 · [Model](ZAAD.md) · [Source](https://github.com/radalzubi/harvestmind) · [Purchasing experiment](https://github.com/radalzubi/commitment-lab)
- [Wasel market simulation](https://github.com/radalzubi/wasel-sim) · [ZAAD retry test](https://github.com/radalzubi/harvestmind/blob/main/tests/integration/test_shadow_comparison_api.py#L58-L68) · [Plan an order](https://radalzubi.github.io/radalzubi/zaad/index.html)
- [Original portfolio](https://rad-alzubi.snugcactus.chatgpt.site)
- [Metropolis shuttle](https://rad-alzubi.snugcactus.chatgpt.site/metropolis/) · [Planner](https://github.com/radalzubi/metropolis) · [Ferry test](https://github.com/radalzubi/metropolis/blob/main/EXTERNAL.md)
- [Hindsight memo](https://rad-alzubi.snugcactus.chatgpt.site/hindsight/) · [Evidence engine](https://github.com/radalzubi/hindsight) · [Revisions](https://github.com/radalzubi/hindsight/blob/main/EXTERNAL.md)
- [Imprint studio](https://rad-alzubi.snugcactus.chatgpt.site/imprint/) · [Rule search](https://github.com/radalzubi/imprint) · [Lessons](https://github.com/radalzubi/imprint/blob/main/vendor_lessons.py)
- [Trial replay](https://rad-alzubi.snugcactus.chatgpt.site/trial/) · [Replay engine](https://github.com/radalzubi/trial) · [Quantity checks](https://github.com/radalzubi/trial/blob/main/EXTERNAL.md)

### Earlier work and tools

[Explore seven worked examples](https://radalzubi.github.io/radalzubi/previews/examples.html) · Change the driver ranking, replay an inflation forecast or change a purchasing policy.

- [Personal Quant](https://github.com/radalzubi/personal-quant) · forecast replay
- [Wasel prototype](https://github.com/radalzubi/wasel-prototype)
- [Gulf Property Alpha](https://github.com/radalzubi/gulf-property-alpha) · [Nasdaq News Dashboard](https://github.com/radalzubi/nasdaq-news-dashboard)
- [Agri-AI](https://github.com/radalzubi/Agri-AI) · [Watch the crop planner](https://radalzubi.github.io/radalzubi/previews/?project=agri)

</details>
