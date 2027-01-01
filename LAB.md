# Engineering lab · release and review

[Open the portfolio](https://radalzubi.github.io/radalzubi/) or [run a local copy](#run-a-local-copy). Each experiment offers a decision, a way to challenge it and a path to the calculation. These are local simulations. No payment, order, student record or hiring decision leaves the browser. Replay links can contain synthetic evidence in their URL fragments, visible in browser history. Keep real records out of the lab.

## Verify a deployment

Run `python3 -B -m unittest test_release` offline. After Pages finishes deploying, run `python3 -B verify_release.py` from the checkout that should be live. [The release check](https://github.com/radalzubi/radalzubi/actions/workflows/live.yml) also runs on portfolio pushes to main.

The probe compares public HTML, styles, player code, captions and artwork with local bytes. It requests a 1 KiB slice inside each of nine films and checks HTTP 206, the range, media type and content. This catches a stale release and a server that ignores seeking. The separate Chrome job checks playback and interaction at four widths.

On failure, compare the Pages deployment SHA with the intended release. The probe retries while a deploy is in progress. If the published build is broken, revert the offending change in a new commit and verify the replacement against Pages. A passing build alone does not establish what visitors can load.

## Reproduce the walkthroughs

[Choose a video](https://radalzubi.github.io/radalzubi/previews/) for the screen, captions and source. These films show working interfaces. Eight have narration, and Wasel explains the replay with timed on-screen text. Each has an original score, English captions, a transcript with seek controls and a direct download. The player fetches video only on request.

| Recording | What the camera shows |
| --- | --- |
| [Tallam](https://radalzubi.github.io/radalzubi/?project=tallam) | The first 42 seconds follow a saved question in a signed-in fictional course. At 0:42 the film moves to the separate, scripted public classroom example. |
| [ZAAD](https://radalzubi.github.io/radalzubi/?project=zaad), [Workspace Signal](https://radalzubi.github.io/radalzubi/?project=workspace), [Agri-AI](https://radalzubi.github.io/radalzubi/?project=agri) | Running dashboards with sample data. No real customer records or commercial orders. |
| [Wasel](https://radalzubi.github.io/radalzubi/?project=wasel) | Driver ranking and recorded PostgreSQL transactions in the browser replay. The rider and driver screenshots show separate test trips. |
| Metropolis, Hindsight, Imprint and Trial | The interactive studies. New York trips are modeled, payroll releases are historical and invoices are synthetic. |

Run each command from the linked repository with Node 20+ or Python 3.10+. Put Imprint and Trial next to each other. These checks work offline after checkout.

| Experiment | Command | What to check |
| --- | --- | --- |
| [Metropolis](https://github.com/radalzubi/metropolis) | `node bedford.cjs --from 90 --to 30 --seats 14 --csv` | Of 1,141 riders, 151 arrive earlier and 82 lose their trip. Check the missing arrival times. |
| [Hindsight](https://github.com/radalzubi/hindsight) | `node payroll.cjs --month 2024-07 --as-of 2024-09-06` | The rule says hold. Add `--withdraw 2024-09-06` and it says expand. October’s estimate stays hidden. |
| [Imprint](https://github.com/radalzubi/imprint) | `node examples/teach.cjs` | A one-carton shortage can identify a rule in two decisions. Paying the second bill leaves 41 possibilities. |
| [Trial](https://github.com/radalzubi/trial) | `node ../imprint/examples/teach.cjs dock \| node examples/compare.cjs -` | The same rule matches 24 of North’s 24 decisions and 16 of South’s. Invoice h01 is the first disagreement. |
| [Tutor Evals](https://github.com/radalzubi/tutor-evals) | `python3 -m tutor_evals.compare examples/suite.json examples/traces.jsonl --policy practice --after 1` | Passing conversations rise from three to five without changing a single tutor reply. |

For the other walkthroughs, [join ZAAD’s purchasing groups with a shared budget](https://radalzubi.github.io/radalzubi/zaad/index.html#coupling), [race two Wasel dispatch workers](https://github.com/radalzubi/Wasel-MVP#reproduce-the-dispatch-checks), [retry an approved Workspace Signal job](https://github.com/radalzubi/workspace-signal#what-happens-if-the-publish-job-runs-twice) or [find the 320 lb tomato shortfall in Agri-AI](https://github.com/radalzubi/Agri-AI#try-an-eight-week-produce-plan).

[Seven more examples](https://radalzubi.github.io/radalzubi/previews/examples.html) include 64 precomputed purchasing settings, 27 archived forecasts and a recreation of the first Wasel ranking formula. [The data file](docs/previews/evidence.js) identifies the source revisions. Run `node --test docs/previews/examples.test.cjs` to check every order against its cost curve, recompute forecast errors and test driver eligibility at the search boundary.

## Metropolis · when does the recommendation change?

Start at [Bedford Avenue](docs/metropolis/trip.html). The departure table uses the same time-stamped queue records as the rider clock. The clock shows the state after events at that second. Each departure counts the people ready just before boarding. Timeouts span the interval after the previous departure through this one, starting at noon. A passenger can board exactly at the deadline. The 90-minute case gives 470 timeouts and the 30-minute case gives 552, with 1,141 modeled trips in each.

Open [the city model](docs/metropolis/index.html#city) for the separate 59-district experiment. The skyline is optional. Use the arrow keys to move, Home to reset and the motion control to start or stop. The bridge link on the home page loads 08:00 with only the bridge closed. The closure displaces 25,305 modeled crossings over six hours. Toggle **Also suspend the L** to compare responses. See [the geometry pipeline](https://github.com/radalzubi/metropolis/blob/main/public/GEOMETRY.md).

### [Noon crossing v1](docs/metropolis/trip.html) · follow trip 854

This separate scheduled corridor uses MTA departures for an ordinary weekday, May 2024 OD estimates and synthetic access, capacity and patience. The city assignment still reserves paths on departure. Here, a rider has to reach each platform before taking a place on the next train.

Trip 854 is 104th at noon and 100th by the first departure at 12:02:30. Only 14 residual places are available in the example. Waiting gets the rider to work at 12:47, compared with 11:59:30 without a suspension. Switching just this rider to the M and 6 gets them there at 12:17:30 and advances ten other arrivals. Try a 30-minute wait limit. The rider who stayed with the L now arrives at 12:17:30 too. The cost is 82 more travelers timing out. Every outcome is modeled.

[Assumptions, schedule versions and failures](https://github.com/radalzubi/metropolis/blob/main/public/CORRIDOR.md) · [Differential tests](docs/metropolis/corridor.test.cjs)

### [Decide at noon · v2](https://radalzubi.github.io/radalzubi/metropolis/trip.html#decision=noon&via=M)

Can you still save time once you’ve reached Bedford? The detour now starts after 13m57s on the platform. Walk 18 minutes to Marcy and the M gets you to your transfer in time to reach work at 12:41:30. Choose **Arrive exactly at departure**, then **Add one second to the walk**. The M leaves without you. The new arrival is 12:53:30, six and a half minutes later than waiting. This is a timetable boundary with synthetic walking times. In real life you’d want a margin.

The clock shows the live position in the simulated queue. Trip 854 is 104th at noon and 100th by the next L departure. Check the ticket for the departure snapshot. Open **Trace 13 changed departures** to see who benefits when you leave. Rider 874 takes your 12:37 place. Ten other riders save 50 minutes combined. The map now stops at intermediate stations for the scheduled dwell, including one minute at Delancey on the 12:19:30 M.

[Try 17 places](https://radalzubi.github.io/radalzubi/metropolis/trip.html#decision=noon&via=M&seats=17). The averaged profile favors staying. On Wednesday demand, the M wins by just 30 seconds. Tuesday and Thursday favor the L. The experiment replaces one simulated departure per profile to match the start time without adding a rider. The samples are average weekday OD estimates from May 2024, with all three runs on the same later weekday timetable.

Open **Account for all trips** for the denominator. In these hours, the modeled pair covers 9.92% of MTA’s estimated trips starting at Bedford. The all-destination series averages 11,502 trips against 11,481 in the related hourly station series. Neither series measures how many places are left on each train.

### [Who gets the shortcut?](https://radalzubi.github.io/radalzubi/metropolis/advice.html)

Start from a fixed noon queue. Giving one rider the suggestion saves that person 5.5 minutes. Give the same advice to everyone and trip 854 takes 62.5 minutes longer than staying. **Save the most time** finds a more subtle failure. Telling the last 41 saves 1,060.5 minutes overall but delays all 41 people who followed the advice. **Delay nobody** tells 12 and saves 575 minutes. The search tests each possible size at the back of the line, holding the set of finishers fixed for both rankings.

[Challenge the tie-break](https://radalzubi.github.io/radalzubi/metropolis/advice.html#last=41). By 12:52 the 41 recipients originally reached work. With the bulletin, only 12 of their arrival times fall that early. Even if these slots could be traded freely, at least 29 people would arrive late. The 12-person plan delays nobody under any reassignment of those particular slots.

[Independent seat assignment](https://github.com/radalzubi/metropolis/blob/main/public/check_advice.py) checks all 122 bulletin sizes. The model assumes complete compliance and uniform walking time. The first 12 people in a simultaneous tie get the next M according to synthetic ID.

### Reproduce the ranking

Run the bridge closure from 08:00 to 14:00. Toggle **Also suspend the L** to add the 08:00 to noon closure. **Who waits longer and why?** shows the exact remaining slots on the transit path and which district picks up the most truck waits. Check the two parsed intervals. Compare bus lanes against the shock with no intervention over all 72 hours. The right column reports the modeled change in burden, rounded after subtraction.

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

## Product work and engineering studies

### [Wasel](docs/wasel/index.html) · ride dispatch

[The current transaction](docs/wasel/index.html#transaction) locks the trip before a worker creates an offer. [Migration 016](https://github.com/radalzubi/Wasel-MVP/blob/d6faa2bacc54eeb7ca18fdfded3b73818785eadb/backend/supabase/migrations/016_dispatch.sql) must run before deployment. [Replay the lock](docs/wasel/index.html#replay). A and B name two workers trying different eligible drivers. They are inputs to the transaction, independent of the driver ranking exercise. No ride request leaves the browser. The older race at `f46dff1` is a hypothetical interleaving.

To reproduce the results, install PostgreSQL server and client tools and run `python3 record_dispatch.py ../Wasel-MVP` from this repository. Use [Wasel-MVP at 9b7bef5](https://github.com/radalzubi/Wasel-MVP/tree/9b7bef52d95d3bd0faebb24cf6b8280aecb9b43b). The recorder checks both SQL file hashes, creates a temporary Unix-socket-only cluster and checks the actual blocker with `pg_blocking_pids`. A separate query sees zero pending offers while A holds the lock.

| Worker A | Worker B returns | Committed offer rows |
| --- | --- | --- |
| Commits immediately | busy | Gold pending |
| Rolls back | offered | Silver pending |
| Waits past the 15-second deadline, then commits | offered | Gold expired, Silver pending |
| Does the same after four declines | cancelled | Four declined, Gold expired |

The two deadline tests wait for the database clock. Treat the waiting time as test setup. It does not estimate a driver's response time or a production system's latency. The test compares the complete result with [the shipped recording](docs/wasel/outcomes.js). Use `--write` only when intentionally regenerating the file, then run `python3 assets.py`.

[Compare the scores](docs/wasel/index.html#ranking). The browser uses 0.8 activity, 15 idle minutes and a 4.6 rating. The MVP README uses 0.5, 24 minutes and 5 stars. In both examples those three terms contribute exactly 0.305 to each driver. The difference between Silver at 0.685 and Gold at 0.725 comes entirely from proximity and subscription.

### [Hindsight](https://radalzubi.github.io/radalzubi/hindsight/index.html) · trust the first release?

Open the replay for July 2024. The fictional hiring rule expands only above 100,000 jobs. Choose **Expand hiring** on the first release, then **Hold steady** on the second. Both votes lock before you see the next estimate. The rule reverses twice even though the first and third calls agree.

| Publication date | July payroll growth | Rule |
|---|---:|---|
| August 2, 2024 | +114,000 | Expand |
| September 6, 2024 | +89,000 | Hold |
| October 4, 2024 | +144,000 | Expand |

Choose the group where neither report matched to inspect August while the July votes stay pinned. August moves from +142,000 to +159,000 and then +78,000. Withdraw the November 1 release. August falls back to +159,000, September returns to +254,000 and October loses its only reading. Withdrawing the survey removes every estimate and forces abstention.

Restore all sources and select **All 550 months · retrospective**. At the strict 100,000 threshold, waiting for the second estimate fixes 25 disagreements with the third estimate and introduces 12. Both early calls agree with the third in 496 months and both disagree in 17. Total disagreements fall from 42 to 29. July is one of the 12 new disagreements. Equality means hold. The third estimate can change again, and there is no modeled cost of waiting.

The edition trace links each dated value to a published BLS issue. In the separate walk-forward experiment, 84 months from 2018–2024 contribute completed outcomes. At a 100,000 cutoff with 0.05 hypothetical delay cost, the adaptive rule waits five times and records three disagreements with the third edition. Acting immediately and always waiting each disagree twice. The third release remains revisable.

Only 120 months have scheduled dates. The other 430 support release order only. Calendar scoring excludes undated and immature observations from this comparison. Votes are unsigned and the full archive is bundled locally. [Vintage checks](https://github.com/radalzubi/hindsight/blob/main/LAB.md) · [Original evidence desk and L train](docs/hindsight/casebook.html)

[Try the extended calendar](https://radalzubi.github.io/radalzubi/hindsight/index.html?calendar=v2). In August 2011, the first estimate was zero. A second estimate of +57,000 still falls short. The third clears the threshold at +104,000. The default v1 calendar stays at 360 dated estimates. V2 verifies 540 against 182 archived releases. Both share the same 550-month revision panel. Printed release times do not establish when any particular reader learned the news.

### [Imprint](https://radalzubi.github.io/radalzubi/imprint/index.html) · pay for 32 of 96?

With zero allowance, choose **Pay now** for 32 received and 32 billed. All 42 rules agree. Checking the order alone would also pay for 96 when only 95 arrived. Checking the delivery would hold that bill. Choose **Pay now** again and search for a counterexample. In the finite 96-carton domain, 304,192 of 556,101 combinations disagree with North's target rule. The first failure includes 96 received and one returned. Repair the second answer and recheck. The revision clears that domain. Send the actual revision to Trial and diagnose it against both customer policies. Applying it to South exposes eight valid invoices that would be delayed. These counts describe the enumerated cases, not rates in production.

For the separate tolerance experiment, set the allowance to +4. Pay the 32-carton bill for $800, then hold the bill for 96 when 91 arrived. Five of 42 combinations survive, all using net receipts with allowances from zero to four. The selected allowance remains an assumption. Contradict an answer to block export, undo it and use the saved answers. Probe a return, a price change and a missing receipt. Approve the validated [workflow.v2](https://github.com/radalzubi/imprint/blob/main/LAB.md) for sandbox testing and send it directly to Trial. The contract covers one matched-price line and whole bills. A correction requires a new bill.

At an allowance of four, answer Pay twice. If both policy and quantity tolerance are unknown, 37 of 42 rules still agree. Select **Teach another**. Against 96 received, clear a bill for 100 and hold the next bill for 101. Only one rule survives. Approve and send that exact evidence to Trial. The adversarial audit checks whether the evidence determines the rule separately from whether the rule is a good fit for a customer.

### [Trial](https://radalzubi.github.io/radalzubi/trial/index.html) · who loses if the rule ships?

**Can two valid invoices claim one delivery?** Only 32 of 96 cartons arrived at $25 each. INV-A and INV-B each claim 32 and pass the individual quantity check. Paying both would leave $800 unsupported. Different invoice IDs mean a duplicate-ID check alone cannot protect the receipt.

Choose **B first**, enable **Crash after saving**, then **Run both invoices with a crash**. The winning worker stops before confirming its result. Follow the shared ledger through these steps.

| Step | Received | Reserved | Free | Backed amount |
|---|---:|---:|---:|---:|
| B commits, A waits | 32 | 32 | 0 | $800 |
| Replay B | 32 | 32 | 0 | $800 |
| Receive 32 more | 64 | 32 | 32 | $800 |
| Reconcile A | 64 | 64 | 0 | $1,600 |

Reset and try **Both at once**. Each worker opens its own IndexedDB connection. One read/write transaction checks the shared balance and records the claim. Either worker can win. The total must stay at 32 until delivery 2 advances the receipt revision. The browser reopens the ledger after a lost reply. Reset deletes the active run. Prior synthetic records may remain in browser storage after closing a page.

The [SQLite reproduction](https://github.com/radalzubi/trial/blob/main/reservations.py) locks before reading capacity. Its [failure tests](https://github.com/radalzubi/trial/blob/main/test_reservations.py) cover simultaneous connections, customer isolation, repeated requests, revised invoices, transaction rollback and child-process exit 86 after commit. The [browser checks](https://github.com/radalzubi/trial/blob/main/test_race_browser.py) also exercise both arrival orders and concurrent workers.

**Would a stricter rule help both customers?** Open **Compare a rule across two customers and 24 invoices**. An approved Imprint handoff opens this section automatically. The portable workflow.v2 still evaluates one line. The shared-pallet experiment never changes the frozen holdout. Choose **Test a worker crash** to inspect the imported rule on a single invoice. Changed bills and other customers are blocked. An unchanged retry reads the original result. This separate worker demonstration uses page memory, which clears on reload. A browser without workers labels its in-thread fallback. [Reproduce that single-invoice failure in SQLite](https://github.com/radalzubi/trial/blob/main/replay_worker.py).

Load the zero-allowance sample. It fixes eight North cases and creates eight South regressions. Adjust costs, abstain on disagreements, roll back and undo. Matching teaching examples are excluded. The other customer’s comparison is hypothetical. Public cases cannot establish generalization after tuning. [Scoring and recovery checks](https://github.com/radalzubi/trial/blob/main/LAB.md)

### [Tallam](https://radalzubi.github.io/radalzubi/tallam/index.html) · when is 56 too early?

Repeat 42, then submit 48. Compare instructor and student views. Expand a citation to highlight the exact quote. Withdraw the page or cap hints with Exam. Run the two-to-one Practice threshold comparison. Only two of 12 recorded conversations change, raising passes from three to five. These synthetic template checks measure policy compliance. They provide no learning or confidentiality guarantee. [Trace sources and tests](docs/tallam/README.md)

### [ZAAD](https://radalzubi.github.io/radalzubi/zaad/index.html) · one decision before the doors open

With demand of 123 and seven regular cases, lock two rush cases. The same action leaves 45 units if the 48 inbound units arrived unposted, or a shortage of three if they are late. Compare another rush quantity on exactly those outcomes. The editable planner below starts earlier, before demand is known.

In the separate three-product example, leave shared cash off. Full enumeration tries 4,096 purchase and shortage vectors. The component solver finds three independent blocks, searches 16 vectors in each and combines their feasible sets. Both yield 64 feasible purchase plans. A third check prices all 64 purchase combinations directly in units, independent of the matrix and graph. The [planner](docs/zaad/planner.js) checks exact plan equality and compares service objectives.

Choose **Add a shared $825 budget**. One row joins all six columns, so the component solver also tries 4,096 vectors. All three searches find ten feasible plans. Any one product can reach 70% service, but the joint maximum is 90 units out of 300. At $600 no plan covers even the $675 minimum penalty. Use **Time both searches** to measure the full and component methods locally. The tiny synthetic case provides no production speedup or customer savings estimate. [Search, benchmark sources and tests](docs/zaad/README.md)

### New adversarial cases

- In Tallam, replay all 24 orders of four synthetic events. Keeping the first conflicting record allows the answer in 16 orders. Excluding the conflict prevents release in all 24 until an instructor resolves the evidence.
- In ZAAD, price an earlier receipt signal at $20. With seven regular cases already committed, the objective is $3.98 higher after the fee. With the initial order free to change, it is $6 lower. This is a hypothetical information experiment on the tiny purchasing problem.

## Run a local copy

The homepage runs the same three-product search as the ZAAD exhibit. Use Share budget to compare the group count, combinations checked and feasible plans. For the numbered Python and TypeScript passages, `python3 check_excerpts.py` optionally downloads the two pinned public files and compares the displayed lines after removing common indentation. The site itself requires no source downloads.


From the profile checkout, serve the bundled site and open [localhost](http://127.0.0.1:8235/).

```sh
python3 serve.py 8235
```

All seven studies use local assets. Wasel replays four recorded transactions locally. The other studies include interactive experiments. External links, including the [former portfolio](https://rad-alzubi.snugcactus.chatgpt.site/), require connectivity. GitHub Pages serves `main` from `/docs`. The home includes canonical and Open Graph metadata and a 1200 × 630 share image. The [interactive demos](docs/lab.html) include a [street model](artwork/city.cjs). It uses a fixed seed and an isometric projection. Neither the road lengths nor the buildings represent a measured neighborhood. The two driver distances come from the [worked ranking](docs/wasel/index.html#ranking). Run `node --test docs/atlas/dispatch.test.cjs` to compare the scores and check the two tutor verdicts. Keep the [original preview](https://radalzubi.github.io/radalzubi/lab-preview.png) and previously published images available.

## Build and verify

[Source revisions](docs/revisions.json) records the four product commits. The home, Tallam, ZAAD and Wasel live in this repository. To rebuild the product copies, check out the four public repositories as siblings at the recorded commits. Run `python3 assemble.py` from the profile root. The [assembler](assemble.py) reads each committed `lab/` tree and adjusts navigation. To regenerate the portable shuttle file, run `python3 -B portable.py > ../radalzubi/docs/metropolis/shift.html` from the Metropolis root. The illustrations are already included. To rebuild them, use Node 22+, npm and Python from the profile root. The city drawing belongs to the dispatch demo. The nine film covers use the vector drawings in `artwork/prints.cjs`. The share image uses the Tallam plate and local type. Run `python3 catalogue.py` to update both entry points after editing a description, film, image or transcript. The image filename includes the first 16 hexadecimal digits of its SHA-256 digest. Font rendering can vary by platform.

```sh
artwork_tools=$(mktemp -d)
npm install --prefix "$artwork_tools" sharp@0.35.5 fontkit@2.0.4
NODE_PATH="$artwork_tools/node_modules" node artwork/city.cjs
NODE_PATH="$artwork_tools/node_modules" node artwork/prints.cjs
NODE_PATH="$artwork_tools/node_modules" python3 preview.py
python3 assets.py
python3 check_links.py
```

### Returning visitors and cached scripts

The [assembler](assemble.py) calls [assets.py](assets.py) to append a content version to local script, stylesheet and other asset references in HTML. The version is the first 20 hexadecimal characters of the asset’s SHA-256 digest. After editing assets directly, run `python3 assets.py`. Run `python3 check_links.py` to reject stale versions, missing local links or invalid preview metadata.

Run `python3 cache_browser.py` with Playwright, Chromium and Git history containing `c364a60` and `eb766b9`. The test serves both releases and the working tree from one temporary origin. It warms the cache, reproduces a blank bridge readout when new HTML reuses an old city script, then checks that the versioned request restores the bridge controls and survives reload. The local test deliberately gives JavaScript and CSS a long cache lifetime. It does not measure GitHub Pages propagation.

### Reproduce the checks

Use Python 3.11+ and Node 22+. Run these commands from the profile root with the sibling checkouts above. The last command also needs Python Playwright and Chromium.

```sh
python3 check_links.py
node docs/metropolis/test.cjs
node docs/metropolis/geometry.test.cjs
node docs/metropolis/decision.test.cjs
node docs/metropolis/corridor.test.cjs
node docs/metropolis/ledger.test.cjs
node docs/metropolis/advice.test.cjs
(cd ../metropolis && python3 -B public/check_advice.py)
node docs/tallam/policy.test.js
node docs/zaad/planner.test.js
python3 -B ../metropolis/public/gcheck/test_gcheck.py
(cd ../hindsight && node replay.test.cjs)
(cd ../trial && python3 -B -S reservations.py)
(cd ../trial && python3 -B -S -m unittest test_reservations -v)
(cd ../trial && python3 test_race_browser.py)
```

With Python Playwright and Chromium installed, keep the local server running and run `python3 verify_lab.py` in another terminal. Set `CHROMIUM` to the executable path if necessary. The [integration test](verify_lab.py) checks the six flows, July’s two locked decisions, actual Imprint-to-Trial transfer, worker retries and shared-pallet reconciliation at 320, 390, 1024 and 1440 CSS pixels with touch, keyboard and reduced motion. Use `URL=https://radalzubi.github.io/radalzubi/ python3 verify_lab.py` to check the hosted package. Run `python3 docs/tallam/check_student.py` for accessibility snapshots after source withdrawal and `python3 docs/zaad/check_exhibits.py` for both exhibit replays.

## Remaining limits

Validate observed travel and route choice, especially the residual seats in the separate timed corridor. Test more independent disruption windows before generalizing to the citywide model. Obtain archived publication dates before assigning calendar meaning to earlier payroll rows. Check the cumulative ledger against split settlements, returns and price changes before extending the single-line workflow. Verify keyboard order, screen readers and physical touch devices separately from browser emulation.
