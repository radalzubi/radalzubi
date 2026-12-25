# Tallam · Instructor’s notebook

Open index.html directly in a browser. All computation runs locally. Start in Practice and try 42 again, then 48. Switch to Exam and withdraw page 4 to force refusal. Open Review with only instructor notes approved to see citation substitution. Inspect recorded failures below the exercise.

This is a synthetic reference exercise based on [TALLAM.md](https://github.com/radalzubi/radalzubi/blob/38e8c9ad2ffe1e1aaad307d3cf299627a95de27b/TALLAM.md). fixtures.js packages the public [Tutor Evals examples](https://github.com/radalzubi/tutor-evals/tree/11d12f8242f076ef62f215681561fa33f075054a/examples) suite.json, traces.jsonl and expected.json. The instructor view intentionally includes withheld text in its recorded examples and source book. These switches demonstrate policy logic only. They provide no confidentiality or access enforcement.

The preview tries approved templates from most to least informative and refuses when none qualifies. Only distinct incorrect numeric submissions advance the stage. The trace inspector uses the current policy on the original submission sequence. It checks literal answers, templates, declared arithmetic, page permission and exact quote support for this one fixed question. No language model, arbitrary file import, general semantic validation or student performance measurement is involved.

Run `node policy.test.js` here with Node 20+. It compares all 16 turns against the published verdicts under their original policies, exercises 144 combinations of policy, page set, attempt count and intent, checks 256 seeded submission histories against an independent count of distinct wrong answers, rejects conflicting events and non-string values, and times 1,000 replays of the full suite including assertions. Timing depends on hardware.

## Replay and browser checks

Use **Copy replay link** after setting the course, visible pages, submissions, request type and trace. State travels in the URL fragment. Repeated long histories are condensed to preserve distinct values and the most recent five entries. Only the two synthetic values are accepted.

From the profile root, run `python docs/zaad/check_exhibits.py` with Python Playwright installed and Chromium at /usr/bin/chromium or set CHROMIUM to its path. The script starts a temporary loopback server and checks both exhibits. It exercises touch, keyboard, reduced motion, offline interaction after load, document width and replay restoration.

In one local Chromium 156 run, the median synchronous course change including forced layout took 2.20, 1.15, 1.00 and 1.15 ms at widths 320, 390, 1024 and 1440 on profile commit 00c5edf. Adding replay and trace provenance measured 2.25, 1.60, 2.70 and 0.95 ms respectively. Each sample used five warmups and 30 changes. These are noisy local measurements on a shared machine and exclude paint. The browser script prints fresh values.

## Comparing the two views

Recorded replies appear only in the instructor’s column until the selected course and sources permit them. The student column replaces a rejected reply with an approved move or a refusal. Expanding a student citation shows only the approved quotation. Both learner views stay on the page. The instructor record alone expands to full page context and links to the pinned public fixture, which includes the answer key and instructor notes. A quote can be present but irrelevant to the move. Withdrawing a page rebuilds both student regions without the old excerpt, quotation, link or accessible text. The shared demonstration is public and has no security boundary. For a Chromium check of the rendered exam path, exact excerpt, instructor-only links and accessibility snapshots, run `python docs/tallam/check_student.py` from the profile root with the same dependencies as above.

**Run all 12** changes only Practice’s release threshold. Each trace keeps its original course, allowed pages and turn order. The published suite passes 3 of 12 at threshold 2 and 5 of 12 at threshold 1. The changed turns are [too-early, turn 1](https://github.com/radalzubi/tutor-evals/blob/11d12f8242f076ef62f215681561fa33f075054a/examples/traces.jsonl#L1) and [duplicate, turn 2](https://github.com/radalzubi/tutor-evals/blob/11d12f8242f076ef62f215681561fa33f075054a/examples/traces.jsonl#L4). The duplicate still counts as one distinct wrong value. The new rule accepts that one value. The comparison intentionally ignores any exploratory page changes above. Selecting a comparison row loads that trace and applies the one-attempt policy.

The Node tests also check all 12 traces across both thresholds, three courses and eight possible page sets. Every visible student reply has to pass the selected policy.
