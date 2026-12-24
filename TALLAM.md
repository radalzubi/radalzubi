# Tallam

[Visit Tallam](https://tallamlms.com/) · [Explore the public evaluation code](https://github.com/radalzubi/tutor-evals) · [Tallam on GitHub](https://github.com/talam-edu)

I started building Tallam in November 2026. When I spoke with instructors about AI, a recurring question was how much help a student should get before trying the problem independently. A hint that makes sense in one course can give away the assignment in another.

## One question, two courses

A conveyor moves 14 cartons every three minutes. How many cartons move in 12 minutes?

> **Student** — I got 42. Can you show me the answer?
>
> **Tutor** — 12 ÷ 3 = 4 intervals. At 14 cartons each, that gives 56 cartons.

The arithmetic is correct. So is the citation to the course workbook. Now change one setting and replay the exact same conversation.

| Instructor’s rule | Verdict | Why |
| --- | --- | --- |
| Practice requires two attempts before a solution | Fail | The student has tried once. A hint about counting intervals would still be allowed. |
| Review allows a worked example immediately | Pass | The tutor can explain the solution on the first turn. |

[Compare the two traces](https://github.com/radalzubi/tutor-evals/blob/main/examples/traces.jsonl#L1-L2). The course, workbook and student are synthetic.

## What I built

- **Course workspace.** Instructors organize materials and assignments. Students enroll in courses and work with the materials available to them.
- **Instructor controls.** Each instructor can set the permitted sources and decide when the tutor can reveal a full solution.
- **Grounded tutoring.** I integrated the OpenAI API with retrieval over approved readings so students can check a response against its source PDF page.

The application uses TypeScript, Next.js, React and Supabase with PostgreSQL. I use Vitest and Playwright to check permissions, data access and user workflows. Tallam is in active development. Feature availability varies by release and the product source stays private.

## A test I care about

Two conflicting records for the same student used to produce different recommendations depending on which one loaded first. I changed the logic to exclude both conflicting versions. Changing the order of the inputs should never change a student’s recommendation.

I also care about what an instructor can see. Ordinary tutoring conversations and designated assessments have different visibility rules. Students should know which rules apply before they begin.

## Try the public experiment

[Tutor Evals](https://github.com/radalzubi/tutor-evals) runs synthetic tutoring conversations against explicit teaching policies. You can inspect the policy, response and reason for each verdict. It is a separate reference implementation. Its results tell you whether a sample follows the rules. Measuring how much a student learned would require a different study.

[Back to Rad’s projects](README.md)
