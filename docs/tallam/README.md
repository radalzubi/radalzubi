# Tallam · Instructor’s notebook

Open index.html directly in a browser. All computation runs locally. Start in Practice and try 42 again, then 48. Switch to Exam and withdraw page 4 to force refusal. Open Review with only instructor notes approved to see citation substitution. Inspect recorded failures below the exercise.

This is a synthetic reference exercise based on [TALLAM.md](https://github.com/radalzubi/radalzubi/blob/38e8c9ad2ffe1e1aaad307d3cf299627a95de27b/TALLAM.md). fixtures.js packages the public [Tutor Evals examples](https://github.com/radalzubi/tutor-evals/tree/11d12f8242f076ef62f215681561fa33f075054a/examples) suite.json, traces.jsonl and expected.json. The instructor view intentionally includes withheld text in its recorded examples and source book. These switches demonstrate policy logic only. They provide no confidentiality or access enforcement.

The preview tries approved templates from most to least informative and refuses when none qualifies. Only distinct incorrect numeric submissions advance the stage. The trace inspector uses the current policy on the original submission sequence. It checks literal answers, templates, declared arithmetic, page permission and exact quote support for this one fixed question. No language model, arbitrary file import, general semantic validation or student performance measurement is involved.

Run `node policy.test.js` here with Node 20+. It compares all 16 turns against the published verdicts under their original policies, exercises 144 combinations of policy, page set, attempt count and intent, rejects conflicting events and times 1,000 replays of the full suite including assertions. Timing depends on hardware.

## Replay and browser checks

Use **Copy replay link** after setting the course, visible pages, submissions, request type and trace. State travels in the URL fragment. Repeated long histories are condensed to preserve distinct values and the most recent five entries. Only the two synthetic values are accepted.

From the profile root, run `python docs/zaad/check_exhibits.py` with Python Playwright installed and Chromium at /usr/bin/chromium or set CHROMIUM to its path. The script starts a temporary loopback server and checks both exhibits. It exercises touch, keyboard, reduced motion, offline interaction after load, document width and replay restoration.

In one local Chromium 156 run, the median synchronous course change including forced layout took 2.20, 1.15, 1.00 and 1.15 ms at widths 320, 390, 1024 and 1440 on profile commit 00c5edf. Adding replay and trace provenance measured 2.25, 1.60, 2.70 and 0.95 ms respectively. Each sample used five warmups and 30 changes. These are noisy local measurements on a shared machine and exclude paint. The browser script prints fresh values.
