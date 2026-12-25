# Engineering lab · release and review

[Open the public lab](https://radalzubi.github.io/radalzubi/) or serve this checkout offline with `python3 -m http.server 8235 --bind 127.0.0.1 --directory docs` and open [localhost](http://127.0.0.1:8235/). All six main exercises use local scripts and data. External references and links to the former portfolio need connectivity. Replay links put settings in the URL fragment. Use only the supplied synthetic examples. This lab does not submit payments or orders.

## What to challenge

| Experiment | Reproduction | Limit |
|---|---|---|
| [Metropolis](https://radalzubi.github.io/radalzubi/metropolis/index.html) | Try bus lanes, then search for the nearest reversal. At 95% demand, the burden advantage disappears. [Network and tests](https://github.com/radalzubi/metropolis/blob/main/CITY.md) | DCP districts and historical public aggregates. Synthetic assignment, capacity and one retry. No street-level forecast. |
| [Hindsight](https://radalzubi.github.io/radalzubi/hindsight/index.html) | Lock a vote, advance twice and withdraw November 1, 2024. Compare both release policies. [Data checks](https://github.com/radalzubi/hindsight/blob/main/LAB.md) | 120 dated months and 430 ordinal months. Frozen votes are unsigned. |
| [Imprint](https://radalzubi.github.io/radalzubi/imprint/index.html) | Set +4, pay for 32, then hold the short receipt. Five of 42 combinations fit. [Workflow](https://github.com/radalzubi/imprint/blob/main/LAB.md) | Single lines and matched prices. A corrected bill is paid whole. |
| [Trial](https://radalzubi.github.io/radalzubi/trial/index.html) | Find a South regression and roll back. Compare 84/80 to 43/40. [Checks](https://github.com/radalzubi/trial/blob/main/LAB.md) | Synthetic holdout. Crash and isolation evidence comes from captured SQLite tests. |
| [Tallam](https://radalzubi.github.io/radalzubi/tallam/index.html) | Retry 42 before 48. Deny the hint page during an exam. [Evidence](docs/tallam/README.md) | Scripted public tutor evaluation. No student records. |
| [ZAAD](https://radalzubi.github.io/radalzubi/zaad/index.html) | Choose five or seven, then reveal delayed supply. [Method](docs/zaad/README.md) | Synthetic finite search. The separate shared-cash benchmark is cited from HarvestMind. |

## Build and verify

* [Source revisions](docs/revisions.json) identifies the four product commits. Tallam, ZAAD and the home live here. The rendered conveyor and its control come from the [existing public portfolio](https://rad-alzubi.snugcactus.chatgpt.site/).
* With the four public repositories checked out as siblings, run `python3 assemble.py`. It copies committed lab assets, converts hosted navigation to sibling paths and keeps the original portable Metropolis example. To rebuild that file, run `python3 -B portable.py > ../radalzubi/docs/metropolis/shift.html` from the Metropolis root. Review the diff before publishing. To regenerate the home preview run `python3 preview.py`.
* Run `python3 check_links.py`, `node docs/metropolis/test.cjs`, `node docs/tallam/policy.test.js` and `node docs/zaad/planner.test.js`. Use Node 22+ and Python 3.10+. Each product also has its own CI and Python suite.
* With Playwright and Chromium installed, serve as above and run `python3 verify_lab.py`. Set CHROMIUM to the executable if needed. This checks the six preloaded cases, local navigation targets and the actual cross-demo policy transfer at 320, 390, 1024 and 1440 pixels with reduced motion, touch and keyboard events. Use `URL=https://radalzubi.github.io/radalzubi/ python3 verify_lab.py` for hosted checks. `python3 docs/zaad/check_exhibits.py` tests both exhibits in more depth. These are emulated layouts, without physical touchscreen or screen-reader certification.
* Pages serves main /docs. The home has static Open Graph and canonical tags. The public [1200 × 630 capture](https://radalzubi.github.io/radalzubi/lab-preview.png) requires no scripts or cookies.

## Overnight review

Prioritize observed origin-destination demand, multi-hour queue discipline and validation against held-out transport disruptions before interpreting the city model operationally. Obtain archived publication dates before giving earlier payroll rows calendar semantics. Review the limits of a quantity-only workflow before extending it to split payments or prices. The two synthetic exhibits report no product outcomes. Review the interaction with a screen reader and physical devices.
