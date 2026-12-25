# ZAAD · Purchase planner

Open index.html locally. Drag the order slider, use the optimum, then reveal arrivals and inspect the two pending rows at the highest demand. They have identical rush decisions but different final balances. Inspect each bill. Set receipt posting to 100% to remove this uncertainty.

## Public scope

[ZAAD overview](https://github.com/radalzubi/radalzubi/blob/38e8c9ad2ffe1e1aaad307d3cf299627a95de27b/ZAAD.md) and [HarvestMind](https://github.com/radalzubi/harvestmind/tree/de0cca97b0cab838631fef21b95a52a072943c74) describe a much larger planning system. This standalone educational model follows the synthetic [Commitment Lab example](https://github.com/radalzubi/commitment-lab/tree/fca7f3cfb0b7866873dc4b9981edcc5b89f38dac/examples) and its [finite audit](https://github.com/radalzubi/commitment-lab/blob/fca7f3cfb0b7866873dc4b9981edcc5b89f38dac/commitment_lab/audit.py). It has one SKU, one location, one review, independent uncertainties, guaranteed new orders and prepaid inbound inventory. It excludes expiry, transfers and realistic lead-time dynamics. All costs are synthetic USD. This model provides no evidence of realized savings and sends no orders.

## Method

Regular cases q ∈ [0,16] are common to all outcomes. Rush cases r ∈ [0,4] are shared by outcomes with equal observed demand and equal receipt signal. Demand takes center and center ± round(0.28 × center), weighted 50%, 25%, 25% respectively. Late probability is p, and on-time posting probability is f. Posted, pending-but-arrived and late probabilities are (1−p)f, (1−p)(1−f), p.

Balance is 12 + actual inbound + 12(q + r) − demand. Cost C adds regular and rush purchases plus either shortage or surplus at the selected per-unit costs. For risk weight w we minimize (1−w) E[C] + w CVaR₀.₉(C). CVaR here is the average loss in the worst 10% of probability mass.

For each q we enumerate all reachable costs as thresholds t plus zero. At each t we minimize the expected value of (1−w)C + 10w max(C−t,0) separately per observation group and add wt once. A piecewise linear optimum occurs at a cost breakpoint. We replay the resulting policy by sorting outcomes and splitting the cutoff mass. Ties preserve the first enumerated optimum within 1e−9. The mean-order baseline rounds the expected inventory gap up to whole cases and uses the same optimized recourse.

## Verification

Run `node planner.test.js` here with Node 20+. Tests compare with the public reference plan, independently enumerate all 15,625 rush vectors at four initial order sizes, reject invalid inputs, and time 64 settings with 17 initial orders each plus perfect-visibility comparisons. The grid checks conservation, shared actions, probabilities, cost components and the information bound. Timings vary by machine.

## Replay and browser checks

Select five or seven cases. Compare mean-only, equal-weight and tail-only scoring under Change assumptions. Before reveal, only the visible signal and suggested rush order appear for each demand level. Reveal arrivals to split pending outcomes and inspect individual bills. **Copy replay link** encodes the inputs, case choice, reveal flag and selected outcome in the URL fragment. Nothing is posted.

From the profile root, run `python docs/zaad/check_exhibits.py` with Python Playwright and Chromium at /usr/bin/chromium or set CHROMIUM to its path. The script checks both exhibits at 320, 390, 1024 and 1440 CSS pixels, including offline interaction after load, touch, keyboard, reduced motion and replay restoration.

At those widths a Chromium 156 run against profile commit 00c5edf recorded median synchronous updates of 6.75, 10.30, 7.30 and 7.30 ms. With replay and the new aggregated pre-reveal state the same test measured 5.30, 4.70, 4.15 and 6.90 ms. The test alternates risk weights 0.45 and 0.50 for five warmups and 30 measurements including layout. Rendered rows differ between versions. These local measurements exclude paint and are sensitive to machine load. The separate frontier timings in the exhibit come directly from HarvestMind’s published benchmark.
