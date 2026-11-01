# Tallam

**Professor-guided AI that helps university students develop understanding and independent thinking.**

Software built by [Rad AlZubi](https://github.com/radalzubi). Source is maintained by [talam-edu](https://github.com/talam-edu).

## The problem

Students have access to AI, but completing an assignment with AI does not establish understanding. Professors need practical control over how AI supports their teaching, and students need clear rules and individual help.

## What we're building

| Product area | Purpose |
|---|---|
| **Tallam Tutor** | Course-aware explanations, guided practice and feedback grounded in professor-approved materials. |
| **Tallam Control** | Separate controls for permitted sources, level of assistance and instructor visibility. |
| **Tallam Workspace** | Course content and teaching workflows that make the tutor useful in everyday classes. |

A professor defines the learning context and appropriate assistance. A student receives support within those boundaries, practices, and demonstrates independent understanding. The professor sees only the information permitted by the disclosed visibility policy.

## What I built

I implemented the course-platform foundation: instructor and student interfaces, authentication, course and module management, enrollment, and access controls, with unit, authorization and browser tests. Development has progressed beyond that initial foundation: a recent review candidate includes student study planning, professor course-library and course-home workflows, and a course-studio assistant interface. These are versioned implementations with separate release and activation gates.

The stack includes Next.js, TypeScript, React, Supabase/PostgreSQL, Vitest and Playwright. Product source is private; this page is the public introduction.

## Product principles

- Professors retain authority over course content, assessment and appropriate AI use.
- Students can understand the active assistance rules and who can see their activity.
- Ordinary conversations are private by default; designated assessment visibility must be explicit and disclosed.
- Course grounding must respect approved materials and protect unpublished assessments.
- Progress should be demonstrated through reasoning, independent attempts and transfer to new problems.

## Stage and evidence

Tallam is in active development. The Tutor, Control and Workspace descriptions above express product direction; feature availability varies by implementation and release. A demonstration should identify its version and distinguish live model responses from fixtures.

Learning outcomes and sustained professor/student adoption remain validation priorities.

[Rad's other builds](README.md) · [Tallam organization](https://github.com/talam-edu)
