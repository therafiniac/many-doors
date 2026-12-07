# Many Doors architecture

Many Doors is an open collection of interactive experiences. The platform has a public catalog and a static build. Each entry declares whether it opens a course or a standalone activity.

## Structure

- `src/catalog.mjs` lists published experiences and site-wide links. `src/content.config.ts` defines the Astro collection, and `src/lib/site-data.mjs` validates references and prepares page data.
- `src/pages/` defines the platform routes. The shared course and playground routes generate a page for each published catalog entry at build time. Astro preserves the existing `.html` and nested `index.html` paths.
- `src/layouts/` and `src/components/` share page structure, styling, catalog cards, and the tool menu.
- `src/courses/` contains course data, including domains, missions, explanations, questions, optional simulations, and assessments.
- `src/tools/` pairs each playground's HTML fragment with an ES module. A playground loads its own module when opened. Reusable browser code lives in `src/app/` and `src/lib/`.
- `public/assets/` contains the brand artwork. Astro copies it into `dist/` and emits the CSS and JavaScript bundles there when you run `pnpm build`.

## Learning experience

A mission introduces a situation, teaches the relevant concepts, and asks learners to apply them. The same engine handles question feedback, progress, review intervals, and assessment results for every course. Per-course keys keep one course's scores separate from another's. A completed mission and a skill answered correctly are tracked separately.

The AZ-900 course retains the storage key from AZ-900 Mission Lab. Existing progress can be read when the new site runs under the same browser origin. Each learner's progress remains in their browser. No account or server database is needed.

Courses and standalone activities share the Many Doors catalog. A color contrast activity provides an example of an experience with no lessons or quizzes.

## Challenges and XP

Playgrounds report their current activity state to a shared challenge panel. Challenge definitions specify their instruction, hint, reward, and pass condition. The course player awards XP for completed mission milestones. Each win has a browser storage key scoped to its experience and challenge, so checking it again does not increment XP. The catalog derives levels and badges from those wins.
