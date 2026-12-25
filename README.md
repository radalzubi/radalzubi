# Rad AlZubi

**Software engineer · Purdue Industrial Engineering · Open to roles in New York City**

[Contact me on LinkedIn](https://www.linkedin.com/in/rad-alzubi/) · [Portfolio](https://radalzubi.github.io/radalzubi/) · [GitHub](https://github.com/radalzubi) · [Original site](https://rad-alzubi.snugcactus.chatgpt.site)

## Products I helped build

**Tallam** · I built [controls for professors](TALLAM.md#what-i-built) to choose which PDF pages an AI tutor can cite and when it can show a solution. [Test the tutor](https://radalzubi.github.io/radalzubi/tallam/index.html) with a repeated submission. A retry should count once.

**ZAAD** · I built ERP imports, the [order planner](ZAAD.md#what-i-built) and the buyer review screen for three distributors. Solving independent groups separately cut a [50-product benchmark](https://github.com/radalzubi/harvestmind/blob/main/docs/ZAAD_RELEASE_LEDGER.md#L46-L48) from 784 to 158 seconds with the same orders. Shared cash required a joint solve. [Plan an order](https://radalzubi.github.io/radalzubi/zaad/index.html) before the truck arrives.

Both demos use fictional cases.

## Engineering projects

- [Metropolis](https://radalzubi.github.io/radalzubi/metropolis/index.html) · [Close the Brooklyn Bridge](https://radalzubi.github.io/radalzubi/metropolis/index.html#scenario=Close+the+Brooklyn+Bridge+at+8am+for+six+hours&hour=8&plan=1&district=302) and suspend the L. Bus lanes go from costing riders time to saving it. [Follow a commuter](https://radalzubi.github.io/radalzubi/metropolis/trip.html) through reopening.
- [Hindsight](https://radalzubi.github.io/radalzubi/hindsight/index.html) · Make a hiring decision using the first jobs report, then see how two revisions change the recommendation.
- [Imprint](https://radalzubi.github.io/radalzubi/imprint/index.html) · Teach a rule for partial deliveries and send it to [Trial](https://radalzubi.github.io/radalzubi/trial/index.html) to compare customer outcomes. In a separate crash test, two bills compete for one $800 delivery.

## Original portfolio and demos

For the original shuttle experiment, **[send the spare bus to DUMBO at 7:33](https://rad-alzubi.snugcactus.chatgpt.site/metropolis/)**. Then follow rider R021. They miss the bus by two minutes and still get to work ten minutes earlier.

| Demo | What to try | Code and checks |
| --- | --- | --- |
| [Metropolis](https://rad-alzubi.snugcactus.chatgpt.site/metropolis/) | Dispatch one bus for 156 simulated riders. Change the delay and see who misses the shift. | [Planner](https://github.com/radalzubi/metropolis) · [Ferry timetable test](https://github.com/radalzubi/metropolis/blob/main/EXTERNAL.md) |
| [Hindsight](https://rad-alzubi.snugcactus.chatgpt.site/hindsight/) | Move the memo to September. Withdraw the survey that five citations depend on. | [Evidence engine](https://github.com/radalzubi/hindsight) · [550 months of revisions](https://github.com/radalzubi/hindsight/blob/main/EXTERNAL.md) |
| [Imprint](https://rad-alzubi.snugcactus.chatgpt.site/imprint/) | Approve an invoice for 96 units. Would you still pay if 95 arrived? Teach the rule and export it. | [Rule search](https://github.com/radalzubi/imprint) · [Scripted lessons](https://github.com/radalzubi/imprint/blob/main/vendor_lessons.py) |
| [Trial](https://rad-alzubi.snugcactus.chatgpt.site/trial/) | Compare two distributors. The same change corrects three decisions for one and breaks three for the other. | [Replay engine](https://github.com/radalzubi/trial) · [Quantity checks](https://github.com/radalzubi/trial/blob/main/EXTERNAL.md) |

The demos run in your browser with public data and simulated cases. Each repository includes the Python implementation and instructions for reproducing the results.

## Product history and public evidence

### Tallam · Instructor controls

*November 2026 – present*

I’m building a learning platform where instructors choose the readings an AI tutor can cite and when it can give a full answer. A student can open the PDF page that supports a response. In the public evaluation, the same correct answer passes in review mode and fails in practice because the student has only tried once.

[Visit Tallam](https://tallamlms.com/) · [How it works](TALLAM.md) · [Try the evaluation harness](https://github.com/radalzubi/tutor-evals) · [Tallam organization](https://github.com/talam-edu)

### ZAAD · Order retries

*Indiana · October 2025 – October 2026*

I built purchasing software for three distributors. I owned the ERP imports, the mixed-integer planning model and the screen where buyers reviewed each proposal. One of my favorite tests sends a 1,200-unit plan twice. The second request has to return the original plan ID.

[Read the retry test](https://github.com/radalzubi/harvestmind/blob/main/tests/integration/test_shadow_comparison_api.py#L58-L68) · [Source](https://github.com/radalzubi/harvestmind) · [Model and limits](ZAAD.md) · [Run a purchasing experiment](https://github.com/radalzubi/commitment-lab) · [Visit ZAAD](https://zaadsupply.com/)

## More work

| Project | Question I wanted to answer |
| --- | --- |
| [Personal Quant](https://github.com/radalzubi/personal-quant) | Can I replay a forecast using only the evidence available that day? |
| [Wasel](https://github.com/radalzubi/Wasel-MVP) · [Early prototype](https://github.com/radalzubi/wasel-prototype) | How can dispatch resume a pending ride offer after a restart? I built bilingual rider and driver apps for Jordan. |
| [Wasel Simulation](https://github.com/radalzubi/wasel-sim) | Which assumptions about utilization and churn make a subscription model viable over 60 months? |
| [Supply chain ERP](https://github.com/radalzubi/332-Group-4) | How can managers trace a delayed shipment to a supplier disruption? I led software development on a six-person Purdue team. |

<details>
<summary>Earlier projects</summary>

- [Workspace Signal / DealForge](https://github.com/radalzubi/workspace-signal) tracks content, approvals, budgets and affiliate revenue.
- [Gulf Property Alpha](https://github.com/radalzubi/gulf-property-alpha) models rental cash flow and portfolio scenarios.
- [Nasdaq News Dashboard](https://github.com/radalzubi/nasdaq-news-dashboard) prioritizes news with market context and provider fallbacks.
- [Agri-AI](https://github.com/radalzubi/Agri-AI) was my first pass at crop supply and demand planning.

</details>

I work mostly in Python, TypeScript and SQL, using FastAPI, React, Next.js, React Native, PostgreSQL, DuckDB and HiGHS. I use AI tools when I code and take responsibility for design, implementation and testing. The purchasing experiment and tutor evaluations use synthetic examples, separate from customer systems and course data.
