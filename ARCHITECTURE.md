# Many Doors architecture

Many Doors is an open collection of interactive experiences. The platform has a public catalog and a static build. Each entry declares whether it opens a course or a standalone activity.

## Structure

- `src/catalog.mjs` lists published experiences and site-wide links.
- `src/courses/` contains reusable course data. Courses define categories, ordered missions, explanations, questions, optional simulations, and practice assessment settings.
- `src/app/` contains the shared course shell, interaction logic, assessment engine, and browser progress.
- `src/tools/` contains standalone interactive activities.
- `src/assets/` contains the logo, favicon, and catalog artwork.
- `build.mjs` validates the catalog and produces portable HTML in `dist/`. Relative links work on a GitHub Pages project path and in a locally opened build.

## Learning experience

A mission introduces a situation, teaches the relevant concepts, and asks learners to apply them. The same engine handles question feedback, progress, review intervals, and assessment results for every course. Per-course keys keep one course's scores separate from another's. A completed mission and a skill answered correctly are tracked separately.

The AZ-900 course retains the storage key from AZ-900 Mission Lab. Existing progress can be read when the new site runs under the same browser origin. Each learner's progress remains in their browser. No account or server database is needed.

Courses and standalone activities share the Many Doors catalog. A color contrast activity provides an example of an experience with no lessons or quizzes.

## Challenges and XP

Playgrounds report their current activity state to a shared challenge panel. Challenge definitions specify their instruction, hint, reward, and pass condition. The course player awards XP for completed mission milestones. Each win has a browser storage key scoped to its experience and challenge, so checking it again does not increment XP. The catalog derives levels and badges from those wins.

## Astro pilot

`src/content.config.ts` validates experience metadata from the shared catalog. The Astro pages in `src/pages/` use shared layouts and components for the catalog, Unit Converter, and AZ-900 Mission Lab. Both builds use the same links, categories, identifiers, question data, and browser storage keys.

The pilot build prepares fallback pages in `.astro-pilot-static/` and the three existing browser entry scripts in `src/pilot-generated/`. Astro bundles those scripts and renders its three routes alongside the fallback pages in `dist-astro/`. The separate portable build writes `dist/`. This allows one tool or course to migrate at a time.
