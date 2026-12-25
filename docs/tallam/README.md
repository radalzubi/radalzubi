# Tallam · Instructor’s notebook

Open index.html directly in a browser. All computation runs locally. Start in Practice and try 42 again, then 48. Switch to Exam and withdraw page 4 to force refusal. Open Review with only instructor notes approved to see citation substitution. Inspect recorded failures below the exercise.

This is a synthetic reference exercise based on [TALLAM.md](https://github.com/radalzubi/radalzubi/blob/38e8c9ad2ffe1e1aaad307d3cf299627a95de27b/TALLAM.md). fixtures.js packages the public [Tutor Evals examples](https://github.com/radalzubi/tutor-evals/tree/11d12f8242f076ef62f215681561fa33f075054a/examples) suite.json, traces.jsonl and expected.json. The instructor view intentionally includes withheld text in its recorded examples and source book. These switches demonstrate policy logic only. They provide no confidentiality or access enforcement.

The preview tries approved templates from most to least informative and refuses when none qualifies. Only distinct incorrect numeric submissions advance the stage. The trace inspector uses the current policy on the original submission sequence. It checks literal answers, templates, declared arithmetic, page permission and exact quote support for this one fixed question. No language model, arbitrary file import, general semantic validation or student performance measurement is involved.

Run `node policy.test.js` here with Node 20+. It compares all 16 turns against the published verdicts under their original policies, exercises 144 combinations of policy, page set, attempt count and intent, rejects conflicting events and times 1,000 replays of the full suite including assertions. Timing depends on hardware.
