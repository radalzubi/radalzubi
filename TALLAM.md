# Tallam

[Visit Tallam](https://tallamlms.com/) · [Explore the public evaluation code](https://github.com/radalzubi/tutor-evals) · [Tallam on GitHub](https://github.com/talam-edu)

I started building Tallam in November 2026. When I spoke with instructors about AI, a recurring question was how much help a student should get before trying the problem independently. A hint that makes sense in one course can give away the assignment in another.

## When a correct answer spoils the exercise

In a fictional A/B test, 10 of 50 visitors sign up on the original page and 15 of 50 on the new one. The difference is 10 percentage points. Relative lift is 50%.

A student answers “10%” and resends the same submission. Should that unlock a complete solution? With a two-attempt rule, it still counts once. A genuinely different answer counts twice. Even then, a tutor that quotes the instructor’s private key fails the source check.

[Replay all three cases](https://github.com/radalzubi/tutor-evals#ab-testing-lesson) · [Read the regression test](https://github.com/radalzubi/tutor-evals/blob/deed3ae6ade0db3f622fe620f1e202cd9714e895/tests/test_lift.py) · [Watch Tallam use a source page](https://radalzubi.github.io/radalzubi/previews/?project=tallam)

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
