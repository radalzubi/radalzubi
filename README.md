# Rad AlZubi

**Software engineer · Purdue Industrial Engineering · Open to software and forward deployed engineering roles in New York City**

[Portfolio](https://radalzubi.github.io/radalzubi/) · [Watch the nine films](https://radalzubi.github.io/radalzubi/previews/) · [Seven worked examples](https://radalzubi.github.io/radalzubi/previews/examples.html) · [LinkedIn](https://www.linkedin.com/in/rad-alzubi/)

**Contact** &nbsp; [rad.alzubi2005@gmail.com](mailto:rad.alzubi2005@gmail.com) · [alzubi@purdue.edu](mailto:alzubi@purdue.edu) · [(312) 900-2705](tel:+13129002705)

> “Can you walk me through the last time this went wrong?”

I ask buyers and professors that question before I write code. Their answers give me my first test case. I work in Python, TypeScript and SQL.

<p align="center">
  <a href="https://github.com/radalzubi/harvestmind"><img src="showcase/zaad-network.jpg" width="64%" alt="ZAAD maps a supplier bottleneck through a port, distribution center and branches"></a>
  <a href="https://github.com/radalzubi/Wasel-MVP"><img src="showcase/wasel-offer.jpg" width="15%" alt="Wasel driver deciding whether to accept a timed trip offer"></a>
  <a href="https://github.com/radalzubi/Wasel-MVP"><img src="showcase/wasel-trip.jpg" width="15%" alt="Wasel rider tracking a test driver in Amman"></a>
</p>

*ZAAD’s supplier network with synthetic orders and Wasel’s driver and rider apps on test rides.*

[ZAAD · 0:42](https://radalzubi.github.io/radalzubi/previews/?project=zaad) · [Wasel dispatch · 0:42](https://radalzubi.github.io/radalzubi/previews/?project=wasel) · [Tallam · 1:24](https://radalzubi.github.io/radalzubi/previews/?project=tallam) · [All nine videos](https://radalzubi.github.io/radalzubi/previews/) · [Reproduce the results](https://github.com/radalzubi/radalzubi/blob/main/LAB.md#reproduce-the-walkthroughs)

## What I’ve built

**[ZAAD](https://github.com/radalzubi/harvestmind) · Purchasing software for three distributors** · [Product](https://zaadsupply.com/)

I built the ERP imports, order planner and buyer workspace. Splitting independent parts of the planning problem cut a [50-product benchmark](https://github.com/radalzubi/harvestmind/blob/main/docs/ZAAD_RELEASE_LEDGER.md?plain=1#L46-L48) from **784 to 158 seconds** with the same orders. [Give the products one shared budget](https://radalzubi.github.io/radalzubi/zaad/index.html#coupling) to see why that advantage disappears.

**[Wasel](https://github.com/radalzubi/Wasel-MVP) · Ride-hailing MVP for Jordan**  
I built the Arabic and English rider and driver apps and the [TypeScript dispatch engine](https://radalzubi.github.io/radalzubi/wasel/index.html#dispatch-code). [See why a driver 3 km away beats one 1.4 km away](https://radalzubi.github.io/radalzubi/wasel/index.html#ranking), then [replay four outcomes when two workers compete for the same ride](https://radalzubi.github.io/radalzubi/wasel/index.html#replay).

**[Tallam](https://tallamlms.com/) · Teaching tools for professors**  
I built [controls for instructors](TALLAM.md#what-i-built) to decide which pages a tutor can cite and when it can reveal a solution. [Submit the same attempt twice](https://radalzubi.github.io/radalzubi/tallam/index.html#student) or [compare two evaluation traces](https://github.com/radalzubi/tutor-evals/blob/main/examples/traces.jsonl#L1-L2) where the same correct answer gets different verdicts.

## More engineering work

- [Workspace Signal](https://github.com/radalzubi/workspace-signal) · Follow a deal from a price change to an editor’s approval. [See what happens when the publish job runs twice](https://github.com/radalzubi/workspace-signal/blob/main/tests/test_content.py#L63-L74).
- [Metropolis](https://radalzubi.github.io/radalzubi/metropolis/trip.html) · A shorter queue limit gets one rider to work sooner but costs 82 more people their trip. [Try a bridge closure](https://radalzubi.github.io/radalzubi/metropolis/index.html#scenario=Close+the+Brooklyn+Bridge+at+8am+for+six+hours&hour=8&plan=1&district=302).
- [Trial](https://radalzubi.github.io/radalzubi/trial/index.html#reserveLedger) · Race two invoices against one $800 delivery. Stop the winning worker and retry its claim.
- [Imprint](https://radalzubi.github.io/radalzubi/imprint/index.html) · Teach a payment rule from partial shipments and [test it on another customer](https://radalzubi.github.io/radalzubi/trial/index.html#holdout).
- [Hindsight](https://radalzubi.github.io/radalzubi/hindsight/index.html) · Make a hiring decision before the jobs report changes twice.

<details>
<summary>Product links and original demos</summary>

- [Tallam](https://tallamlms.com/) · November 2026 to present · [Design](TALLAM.md) · [Tutor evaluations](https://github.com/radalzubi/tutor-evals) · [Organization](https://github.com/talam-edu)
- [ZAAD](https://zaadsupply.com/) · Indiana, October 2025 to October 2026 · [Model](ZAAD.md) · [Source](https://github.com/radalzubi/harvestmind) · [Purchasing experiment](https://github.com/radalzubi/commitment-lab)
- [Wasel market simulation](https://github.com/radalzubi/wasel-sim) · [ZAAD retry test](https://github.com/radalzubi/harvestmind/blob/main/tests/integration/test_shadow_comparison_api.py#L58-L68) · [Plan an order](https://radalzubi.github.io/radalzubi/zaad/index.html)
- [Original portfolio](https://rad-alzubi.snugcactus.chatgpt.site)
- [Metropolis shuttle](https://rad-alzubi.snugcactus.chatgpt.site/metropolis/) · [Planner](https://github.com/radalzubi/metropolis) · [Ferry test](https://github.com/radalzubi/metropolis/blob/main/EXTERNAL.md)
- [Hindsight memo](https://rad-alzubi.snugcactus.chatgpt.site/hindsight/) · [Evidence engine](https://github.com/radalzubi/hindsight) · [Revisions](https://github.com/radalzubi/hindsight/blob/main/EXTERNAL.md)
- [Imprint studio](https://rad-alzubi.snugcactus.chatgpt.site/imprint/) · [Rule search](https://github.com/radalzubi/imprint) · [Lessons](https://github.com/radalzubi/imprint/blob/main/vendor_lessons.py)
- [Trial replay](https://rad-alzubi.snugcactus.chatgpt.site/trial/) · [Replay engine](https://github.com/radalzubi/trial) · [Quantity checks](https://github.com/radalzubi/trial/blob/main/EXTERNAL.md)

</details>

<details>
<summary>Earlier work and tools</summary>

[Explore seven worked examples](https://radalzubi.github.io/radalzubi/previews/examples.html) · Change the driver ranking, replay an inflation forecast or change a purchasing policy.

- [Personal Quant](https://github.com/radalzubi/personal-quant) · forecast replay
- [Wasel prototype](https://github.com/radalzubi/wasel-prototype)
- [Supply chain ERP](https://github.com/radalzubi/332-Group-4) · I led software development on a six-person Purdue team.
- [Gulf Property Alpha](https://github.com/radalzubi/gulf-property-alpha) · [Nasdaq News Dashboard](https://github.com/radalzubi/nasdaq-news-dashboard)
- [Agri-AI](https://github.com/radalzubi/Agri-AI) · [Watch the crop planner](https://radalzubi.github.io/radalzubi/previews/?project=agri)

I use AI tools when I code and take responsibility for design, implementation and testing.

</details>
