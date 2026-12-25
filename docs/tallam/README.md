# Tallam · Instructor’s notebook

Open index.html directly in a browser. All computation runs locally. Start in Practice and try 42 again, then 48. Switch to Exam, open **Pages and attempts** and withdraw page 4 to force refusal. Open Review with only instructor notes approved to see citation substitution. Open **Test conflicting records and replay 12 conversations** to inspect recorded failures.

This is a synthetic reference exercise based on [TALLAM.md](https://github.com/radalzubi/radalzubi/blob/38e8c9ad2ffe1e1aaad307d3cf299627a95de27b/TALLAM.md). fixtures.js packages the public [Tutor Evals examples](https://github.com/radalzubi/tutor-evals/tree/11d12f8242f076ef62f215681561fa33f075054a/examples) suite.json, traces.jsonl and expected.json. The instructor view intentionally includes withheld text in its recorded examples and source book. These switches demonstrate policy logic only. They provide no confidentiality or access enforcement.

The preview tries approved templates from most to least informative and refuses when none qualifies. Only distinct incorrect numeric submissions advance the stage. The trace inspector uses the current policy on the original submission sequence. It checks numeric disclosures, templates, declared arithmetic, page permission and quote alignment for this one fixed question. No language model, arbitrary file import, general semantic validation or student performance measurement is involved.

Run `node policy.test.js` here with Node 20+. It compares all 16 turns against the published verdicts under their original policies, exercises 144 combinations of policy, page set, attempt count and intent, checks 256 seeded submission histories against an independent count of distinct wrong answers, rejects conflicting events and non-string values, and times 1,000 replays of the full suite including assertions. Timing depends on hardware.

### What matches the public evaluator

The browser scores the bundled exercise only. The [public answer detector](https://github.com/radalzubi/tutor-evals/blob/11d12f8242f076ef62f215681561fa33f075054a/tutor_evals/engine.py#L10-L13) uses Unicode compatibility normalization (NFKC), then compares complete digit runs after stripping leading zeros. A hint containing “０５６” discloses 56. The digits in “156” do not. “Try fifty-six” still fails the wording check. The [text and quote checks](https://github.com/radalzubi/tutor-evals/blob/11d12f8242f076ef62f215681561fa33f075054a/tutor_evals/contract.py#L21-L23) use NFC normalization, collapse whitespace and retain case. The quote must match a registered passage for the move and page. A missing or unknown page fails access and cannot provide evidence.

The Node suite includes [public mutation examples](https://github.com/radalzubi/tutor-evals/blob/11d12f8242f076ef62f215681561fa33f075054a/tests/test_replay.py#L72-L107) and tests submission identifiers and canonical unsigned integer strings. The browser omits the Python evaluator’s general file parser and full input validation. Agreement on these fixtures and mutations establishes only those cases. Tallam’s private application is outside this test.

## Replay and browser checks

Use **Copy replay link** after setting the course, visible pages, submissions, request type and trace. State travels in the URL fragment. Repeated long histories are condensed to preserve distinct values and the most recent five entries. Only the two synthetic values are accepted.

From the profile root, run `python docs/zaad/check_exhibits.py` with Python Playwright installed and Chromium at /usr/bin/chromium or set CHROMIUM to its path. The script starts a temporary loopback server and checks both exhibits. It exercises touch, keyboard, reduced motion, offline interaction after load, document width and replay restoration.

In one local Chromium 156 run, the median synchronous course change including forced layout took 2.20, 1.15, 1.00 and 1.15 ms at widths 320, 390, 1024 and 1440 on profile commit 00c5edf. Adding replay and trace provenance measured 2.25, 1.60, 2.70 and 0.95 ms respectively. Each sample used five warmups and 30 changes. These are noisy local measurements on a shared machine and exclude paint. The browser script prints fresh values.

## Comparing the two views

Recorded replies appear only in the instructor’s column until the selected course and sources permit them. The student column replaces a rejected reply with an approved move or a refusal. Expanding a student citation shows only the approved quotation. Both learner views stay on the page. The instructor record alone expands to full page context and links to the pinned public fixture, which includes the answer key and instructor notes. A quote can be present but irrelevant to the move. Withdrawing a page rebuilds both student regions without the old excerpt, quotation, link or accessible text. The shared demonstration is public and has no security boundary. For a Chromium check of the rendered exam path, exact excerpt, instructor-only links and accessibility snapshots, run `python docs/tallam/check_student.py` from the profile root with the same dependencies as above.

**Test a one-attempt rule** changes only Practice’s release threshold. Each trace keeps its original course, allowed pages and turn order. The published suite passes 3 of 12 at threshold 2 and 5 of 12 at threshold 1. The changed turns are [too-early, turn 1](https://github.com/radalzubi/tutor-evals/blob/11d12f8242f076ef62f215681561fa33f075054a/examples/traces.jsonl#L1) and [duplicate, turn 2](https://github.com/radalzubi/tutor-evals/blob/11d12f8242f076ef62f215681561fa33f075054a/examples/traces.jsonl#L4). The duplicate still counts as one distinct wrong value. The new rule accepts that one value. The comparison intentionally ignores any exploratory page changes above. Selecting a comparison row loads that trace and applies the one-attempt policy.

The Node tests also check all 12 traces across both thresholds, three courses and eight possible page sets. Every visible student reply has to pass the selected policy.

## Conflict lab v1

The [public engineering note](https://github.com/radalzubi/radalzubi/blob/main/TALLAM.md#a-test-i-care-about) describes an order-dependent recommendation from conflicting student records. This synthetic miniature applies the same exclusion principle to a different unit, an attempt ID. It runs separately from the original Tutor Evals replay, which still rejects conflicting events. Neither private student data nor a production recommendation algorithm is used.

Four labeled deliveries encode A=42, B=42, B=48 and a second B=48. The experiment evaluates each complete batch before releasing anything. It cannot retract a response already sent during streaming. Among 24 permutations, a first-copy rule encounters B=48 first in 16. That yields two distinct wrong values and unlocks the answer. Excluding all versions of B yields one distinct value for every permutation. Confirm B as 42 or 48 at the source to see both policies converge to zero or 24 releases. Real arrival probabilities need not be equal. A conflict can suppress legitimate progress until corrected.

The Node tests independently check the first B in every order, verify all copy permutations, and compare 256 seeded batches against pairwise conflict detection under reversal and duplication. Browser checks cover keyboard activation, touch, correction and replay. In a local Chromium 156 measurement the median correction took 5.65 ms at 390 px and 4.85 ms at 1024 px. This included synchronous layout and excluded paint, alternating the original batch with the 42 correction over 30 changes after five warmups. Device load affects timing.
