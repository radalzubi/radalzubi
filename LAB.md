# Engineering lab · release and review

[Open the six experiments](https://radalzubi.github.io/radalzubi/) or [run a local copy](#run-a-local-copy). Each experiment offers a decision, a way to challenge it and a path to the calculation. These are local simulations. No payment, order, student record or hiring decision leaves the browser. Replay links can contain synthetic evidence in their URL fragments, visible in browser history. Keep real records out of the lab.

## Metropolis · when does the recommendation change?

On the home page or in [Metropolis](https://radalzubi.github.io/radalzubi/metropolis/index.html), use SKYLINE to explore the East River. Drag the view or focus it and use the arrow keys. Home resets the camera. In Metropolis, choose **Close bridge only**, move the time slider and **Jump to reopening**. Compare **Try bus lanes** with the shock alone, then select **All 59 districts** to inspect the map. The skyline uses simplified NYC building footprints, roof heights, shoreline, piers and bridge geometry. Lighting, bridge details and water motion are illustrative. The scene runs from bundled geometry. In the [Metropolis repository](https://github.com/radalzubi/metropolis), inspect `public/geometry.py` for the conversion and `lab/skyline.js` for the renderer.

### Reproduce the ranking

Run the bridge closure from 08:00 to 14:00. Choose **Two closures** to add the L closure from 08:00 to noon. Check the two parsed intervals. Compare bus lanes against the shock with no intervention over all 72 hours. The right column reports the modeled change in burden, rounded after subtraction.

| Scenario | Travel demand | Hours per missed trip | Bus lanes vs. shock alone |
|---|---:|---:|---:|
| Brooklyn Bridge only | 100% | 1 | 1,166 more hours |
| Brooklyn Bridge and L | 100% | 1 | 13,030 fewer hours |
| Brooklyn Bridge and L | 95% | 1 | 8,998 fewer hours |
| Brooklyn power outage and L | 120% | 1 | 13,421 fewer hours |
| Brooklyn power outage and L | 120% | 3 | 6,752 more hours |

The two-closure shock reroutes about 151,262 passenger trips at 100% demand. Bus lanes add 1,200 one-hour truck waits. The 95% reversal belongs to the [earlier assignment model](docs/metropolis/previous.html). In the current model, select **Try a ranking reversal**. The power-and-L challenge switches near 2.33 hours per missed trip. Changing the penalty rescores the same flows. Changing demand reruns assignment.

[Data and transformations](https://github.com/radalzubi/metropolis/blob/main/public/README.md) · [Model and failure tests](https://github.com/radalzubi/metropolis/blob/main/CITY.md) · [Original shuttle planner](docs/metropolis/shift.html)

The simulation groups 2,782,477 Census LODES primary-job links into six workplace hubs for 59 NYC Planning districts. BLS county jobs and NYC Comptroller feeder speeds come from different periods. DOT vehicle counts anchor the bridge throughput proxy. Job links do not measure attendance, departure time or mode. The network uses schematic links, proportional capacity allocation and one queue retry. A route with a blocked link gets no share of other links in that round. Its cohort can still try alternatives. A whole path reserves capacity in its departure hour. Inspect unsupported clauses and defaults before exporting a brief. The outputs are scenario comparisons, unsuitable for street-level dispatch or forecasting individual losses.

### A transfer assumption failed twice

Under **Can summer explain the miss?**, compare the two G shutdown windows and the June sham closure. The original transfer-only rule predicted about 3,009 morning entries at Bedford–Nostrand against 2,209 observed on the July 16–25 sample. The follow-up used six additional Tuesday–Thursday mornings, July 30–August 1 and August 6–8, 2024.

| Second window, 07:00–10:00 local time | Terminal entries per morning | Seven-station mean absolute error |
|---|---:|---:|
| Observed | 2,127.7 | — |
| Station seasonality | 2,238.9 | 307.4 |
| Seasonality plus shuttle transfers | 2,693.2 | 372.3 |

Adding transfers increased the terminal miss by about 454 entries. The first result was known when the second design was written. The follow-up froze predictions before retrieving additional outcomes, with no independent registration. Two weeks per window give limited sensitivity checks. Station entries cannot identify individual transfers or establish the closure’s causal effect. This exercise tests one spillover assumption separately from the city simulator.

[Second-window design, results and reproduction](https://github.com/radalzubi/metropolis/tree/main/public/gcheck) · [Failure tests](https://github.com/radalzubi/metropolis/blob/main/public/gcheck/test_gcheck.py)

## Five more decisions to challenge

### [Hindsight](https://radalzubi.github.io/radalzubi/hindsight/index.html) · trust the first release?

Lock a vote on August 2024. Step through +142,000, +159,000 and +78,000 jobs. Withdraw November 1, 2024. August falls back to the second estimate, and the September and October readings change too. The original vote stays pinned. Rewind the chart to check what was visible on each date.

With sources restored and the strict 100,000 threshold, the full retrospective ledger shows 42 first-release reversals and 29 second-release reversals against the third estimate across 550 months. Equality means hold. The third estimate can itself change. Only 120 months have scheduled dates. The other 430 support release order only. Votes are unsigned and the full retrospective archive is available locally. [Vintage checks](https://github.com/radalzubi/hindsight/blob/main/LAB.md) · [Original evidence desk and L train](docs/hindsight/casebook.html)

### [Imprint](https://radalzubi.github.io/radalzubi/imprint/index.html) · pay for 32 of 96?

Set the allowance to +4. Pay the 32-carton bill for $800, then hold the bill for 96 when 91 arrived. Five of 42 combinations survive, all using net receipts with allowances from zero to four. The selected allowance remains an assumption. Contradict an answer to block export, undo it and use the saved answers. Probe a return, a price change and a missing receipt. Approve the validated [workflow.v2](https://github.com/radalzubi/imprint/blob/main/LAB.md) for sandbox testing and send it directly to Trial. The contract covers one matched-price line and whole bills. A correction requires a new bill.

### [Trial](https://radalzubi.github.io/radalzubi/trial/index.html) · who loses if the rule ships?

Inspect the imported policy and choose **Crash a worker**. Lose confirmation after commit, then try a changed bill, another customer and the unchanged request. The page-owned ledger keeps one decision through worker termination. Reloading clears it. A browser without worker support labels the in-thread fallback. The separate [SQLite reproduction](https://github.com/radalzubi/trial/blob/main/replay_worker.py) uses a child process and durable storage.

Load the zero-allowance sample for a different comparison. It fixes eight North cases and creates eight South regressions on the public 24-case fixture. Adjust costs, abstain on disagreements, roll back and undo. Matching teaching examples are excluded. The other customer’s comparison is hypothetical. Public cases cannot establish generalization after tuning. [Scoring and recovery checks](https://github.com/radalzubi/trial/blob/main/LAB.md)

### [Tallam](https://radalzubi.github.io/radalzubi/tallam/index.html) · when is 56 too early?

Repeat 42, then submit 48. Compare instructor and student views. Expand a citation to highlight the exact quote. Withdraw the page or cap hints with Exam. Run the two-to-one Practice threshold comparison. Only two of 12 recorded conversations change, raising passes from three to five. These synthetic template checks measure policy compliance. They provide no learning or confidentiality guarantee. [Trace sources and tests](docs/tallam/README.md)

### [ZAAD](https://radalzubi.github.io/radalzubi/zaad/index.html) · one decision before the doors open

With demand of 123 and seven regular cases, lock two rush cases. The same action leaves 45 units if the 48 inbound units arrived unposted, or a shortage of three if they are late. Compare another rush quantity on exactly those outcomes. The editable planner below starts earlier, before demand is known.

Add shared cash in the separate three-product illustration. The six purchase and shortage columns join into one component. At $825 both exhaustive checks find ten feasible plans. The simplified example uses synthetic lots and budgets. Its results establish neither production speedups nor customer savings. [Search, benchmark sources and tests](docs/zaad/README.md)

## Run a local copy

From the profile checkout, serve the bundled site and open [localhost](http://127.0.0.1:8235/).

```sh
python3 -m http.server 8235 --bind 127.0.0.1 --directory docs
```

The six exercises use local scripts and data. External links, including the [former portfolio](https://rad-alzubi.snugcactus.chatgpt.site/), require connectivity. GitHub Pages serves `main` from `/docs`. The home includes canonical and Open Graph metadata and a [1200 × 630 preview](https://radalzubi.github.io/radalzubi/lab-preview.png).

## Build and verify

[Source revisions](docs/revisions.json) records the four product commits. The home, Tallam and ZAAD live in this repository. To rebuild the product copies, check out the four public repositories as siblings at the recorded commits. Run `python3 assemble.py` from the profile root. The [assembler](assemble.py) reads each committed `lab/` tree and adjusts navigation. To regenerate the portable shuttle file, run `python3 -B portable.py > ../radalzubi/docs/metropolis/shift.html` from the Metropolis root. Run `python3 preview.py` from the profile root to capture the home. Review the diff before publishing.

Use Python 3.11+ and Node 22+ for these checks. Run the first four from the profile root. The last command uses the sibling Metropolis checkout.

```sh
python3 check_links.py
node docs/metropolis/test.cjs
node docs/tallam/policy.test.js
node docs/zaad/planner.test.js
python3 -B ../metropolis/public/gcheck/test_gcheck.py
```

With Python Playwright and Chromium installed, keep the local server running and run `python3 verify_lab.py` in another terminal. Set `CHROMIUM` to the executable path if necessary. The [integration test](verify_lab.py) checks the six flows, actual Imprint-to-Trial transfer and worker retries at 320, 390, 1024 and 1440 CSS pixels with touch, keyboard and reduced motion. Use `URL=https://radalzubi.github.io/radalzubi/ python3 verify_lab.py` to check the hosted package. Run `python3 docs/tallam/check_student.py` for accessibility snapshots after source withdrawal and `python3 docs/zaad/check_exhibits.py` for both exhibit replays.

## Overnight review

Prioritize observed travel and route-choice validation, multi-hour queues and more independent disruption windows. Obtain archived publication dates before assigning calendar meaning to earlier payroll rows. Review workflow limits before adding split settlements or price rules. Verify keyboard order, screen readers and physical touch devices separately from browser emulation.
