# ZAAD · Purchase planner

Open index.html locally. The matrix, budget arithmetic, benchmark and retry example are readable without JavaScript. Add the shared budget, move it to $1,350, then remove it to restore the independent groups. Open **Choose rush stock before learning whether the truck arrived**. Pick a rush quantity and choose **Show both truck outcomes**. The doors start closed with no answer selected. Open **Replan the regular order and price earlier truck check-in**. In the separate planner, drag the order slider, select **Use best order**, then reveal arrivals and inspect the two pending rows at the highest demand. They have identical rush decisions but different final balances. Inspect each bill. Set receipt posting to 100% to remove this uncertainty.

## Public scope

[ZAAD overview](https://github.com/radalzubi/radalzubi/blob/38e8c9ad2ffe1e1aaad307d3cf299627a95de27b/ZAAD.md) and [HarvestMind](https://github.com/radalzubi/harvestmind/tree/de0cca97b0cab838631fef21b95a52a072943c74) describe a much larger planning system. The receiving floor and editable planner follow the synthetic [Commitment Lab example](https://github.com/radalzubi/commitment-lab/tree/fca7f3cfb0b7866873dc4b9981edcc5b89f38dac/examples) and its [finite audit](https://github.com/radalzubi/commitment-lab/blob/fca7f3cfb0b7866873dc4b9981edcc5b89f38dac/commitment_lab/audit.py). That planning exercise has one SKU, one location, one review, independent uncertainties, guaranteed new orders and prepaid inbound inventory. It excludes expiry, transfers and realistic lead-time dynamics. All costs are synthetic USD. This model provides no evidence of realized savings and sends no orders.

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

## Receiving floor

The two doors are possible outcomes of one pending receipt. This opening exercise fixes the [public example](https://github.com/radalzubi/commitment-lab/blob/fca7f3cfb0b7866873dc4b9981edcc5b89f38dac/examples/plan.json#L108-L131) at 123 units of demand and seven regular cases. The rush decision applies to both worlds before either cargo or outcome amounts appear. The editable planner below is independent.

The unconditional probabilities of pending, high-demand branches are 0.07 and 0.075. Conditional on that information, the probabilities become 0.07 / 0.145 and 0.075 / 0.145. With two rush cases the stock available before this inbound shipment is 12 + 7 × 12 + 2 × 12 = 120. Receiving 48 gives 45 left over and a $348 modeled bill. Receiving zero leaves 3 short and a $339 bill. The alternative reprices just this information set and recomputes the full nine-outcome mean and worst-tenth average with the other seven outcomes held fixed.

## Shared cash

This synthetic one-period illustration takes three products, opening stock of 10 each and demand of 100 each from [the public cash test](https://github.com/radalzubi/harvestmind/blob/de0cca97b0cab838631fef21b95a52a072943c74/tests/unit/test_zaad_frontier.py#L85-L96). It uses the fixture’s [$5 price and 50% shortage penalty](https://github.com/radalzubi/harvestmind/blob/de0cca97b0cab838631fef21b95a52a072943c74/zaad/full/fixtures_p1.py#L18-L49). The 30-unit lots and budget slider are exhibit choices. The full public model includes multiple periods, credit, delivery timing and other constraints omitted here.

For each product i, Pᵢ + Uᵢ = 3. Each Pᵢ and Uᵢ is an integer in [0,3]. With cash enabled, 150 ΣPᵢ + 75 ΣUᵢ ≤ budget. Every nonzero entry creates one link from its row to its column. The display derives connected components from these entries. A generous cash row can connect all products even when it excludes no feasible plans. The Node tests also replay the [public four-column partition fixture](https://github.com/radalzubi/harvestmind/blob/de0cca97b0cab838631fef21b95a52a072943c74/tests/unit/test_zaad_frontier.py#L214-L227) with a negative coefficient and an empty row.

The full matrix search checks all 4⁶ vectors. The component solver builds a local matrix for each connected block, computes the best service for each product and the joint maximum inside each block, then sums those joint maxima. It returns no service values if any block or empty row is infeasible. To check equivalence, it forms the Cartesian product of local feasible sets. A third check tries 4³ purchase combinations and prices unmet units directly. All three searches must return exactly the same sorted purchase vectors. The component objectives must agree with direct pricing.

Without the cash row there are three independent blocks with 16 local candidates apiece, 48 total before combining results. A shared cash row joins the columns, requiring the same 4,096 candidates as full search, even with a nonbinding budget. Tests include a partially connected problem with 272 local candidates and an impossible block beside two feasible ones.

**Time both searches** measures full and component enumeration locally, including generating sorted purchase keys and combining feasible sets. It alternates the order for two warmup pairs and seven measured pairs, each batch containing five runs. The displayed median excludes painting, the separate direct-pricing check and cross-check assertions. Changing cash settings invalidates the timing. Browser clock resolution and load affect the result. The historical HarvestMind timings shown separately use other models and different hardware.

With no cash row there are 64 feasible plans. With $825 there are 10. Each service can individually reach 70%, while the best joint plan serves 90 of 300. At $600 no plan can cover even the $675 minimum penalty. This deliberately tiny check measures no production speedup.

After the first reveal, **Try instant truck check-in** restores the editable planner’s defaults with seven cases selected and raises the posting rate from 60% to 100%. Every pending receipt now means a late shipment. The recommended regular order drops to six cases. The receiving floor retains its original probabilities so its bills remain comparable to the public fixture.

The Node suite checks 16 additional seeded combinations of prices, demand, probabilities, risk weight and regular case count. For each it exhaustively enumerates the rush decisions and directly sorts the resulting costs to check the optimized score.

The browser test locks and resets the doors, verifies both conditional probabilities, checks alternative prices, toggles the actual graph from 6 to 12 links, tests infeasibility and verifies URL restoration for all three experiments. Animations respect reduced motion.

## Receipt experiment v1

The [public comparison](https://github.com/radalzubi/commitment-lab/blob/fca7f3cfb0b7866873dc4b9981edcc5b89f38dac/README.md#one-decision-in-numbers) establishes the two fully optimized cases. This exhibit adds a synthetic scanner fee and an intermediate decision time. The scanner guarantees that every on-time shipment posts by review. Both purchase decisions for the scanner occur before demand is known. The regular order may already be committed. The receiving-floor fixture stays fixed.

| Original planner settings | Regular cases | Score before fee | Score with $20 scanner |
|---|---:|---:|---:|
| Existing visibility | 7 | 300.9795 | No scanner |
| Perfect receipts, existing optimum locked | 7 | 284.9625 | 304.9625 |
| Perfect receipts, regular order replanned | 6 | 274.9800 | 294.9800 |

The break-even fees are $16.017 and $25.9995. Adding a deterministic fee F to every outcome shifts both the mean and worst-tenth cost by F. Their weighted average therefore rises by F. The fee is paid every cycle, including when a receipt would already have been posted. Delays, imperfect scans, implementation costs and behavior changes are outside this model. The locked quantity always comes from the optimum under current assumptions, independently of the visitor’s slider order. Setting posting to 100% eliminates the value of the additional signal.

The Node suite independently enumerates rush choices under perfect receipts for every regular quantity across nine late-probability and risk settings. Browser checks exercise the price reversal, changed information, and URL restoration. A local Chromium 156 run alternating the fee between $20 and $21 measured median changes of 4.20 ms at 390 px and 2.30 ms at 1024 px. This includes layout and excludes paint over 30 changes after five warmups. Timing varies with device load.
