# Contributing to Many Doors

Contributions can be as small as correcting an explanation or as large as a new course. For a small fix, open a pull request. For a new experience or a change to the shared course player, open an issue first so we can agree on the learner's task and the smallest useful version. See the [roadmap](ROADMAP.md) for ideas.

## What makes a good experience?

- Give the learner a task they can try without an account or external setup.
- Let them make a choice or change an input, then show the result and explain why it changed.
- Make controls usable with a keyboard, keep feedback readable on a narrow screen, and pair color cues with text.
- Use original or appropriately licensed material. Link to references and credit reused assets. Write original exam practice questions.
- Keep the interaction self-contained in the browser where possible. If it needs a service or a package, explain what it provides in the proposal.

## Add a course

1. Use [JavaScript Fundamentals](src/courses/javascript.mjs) as the course template. Give the course, topics, missions, and practice questions stable IDs.
2. Write scenarios, concise concept explanations, and original practice questions. Put the correct option first in each question's data. The engine shuffles presentation order.
3. Add a course entry to [the catalog](src/catalog.mjs), with a theme from the [thumbnail registry](src/catalog-art.mjs). Reference official learning material from the course's guide link.
4. Run `pnpm build`. Open the course, complete a mission, answer a question incorrectly, and find the skill in review.

## Add a standalone activity

Use [Color Contrast Lab](src/tools/color-contrast.html) as a starting point. Add an HTML fragment and a JavaScript module under `src/tools/` with the same experience ID. The build adds the shared playground page and styles. Register the activity as a tool in the catalog. Give users a task, a control they can operate by keyboard, and immediate feedback. All static asset links should be relative.

To offer an optional challenge, give it a stable ID, a goal, a hint, an XP value, and a predicate in [the challenge registry](src/app/challenges.mjs). Import `reportChallenge` from `src/app/challenge-ui.mjs` and call it with the current activity state. Pass `null` while inputs are invalid. Keep the playground useful in free play.

## Submit a change

1. Fork the repo and start your branch from `dev`. See the [README](README.md) for local setup.
2. Run `pnpm build` and try the affected experience in a browser. For UI changes, also check keyboard navigation and a narrow layout. Keep source changes under version control and let the build produce `dist/`.
3. Open a pull request with the learning goal or problem, what changed, and how you checked it. Include a screenshot for a visual change when it helps review.

The automated build checks IDs, lesson references, and assessment data. A maintainer reviews factual accuracy, learning feedback, accessibility, and licenses before merging. Keep original content under the [content license](CONTENT-LICENSE.md) and use the [MIT License](LICENSE) for code.

## Git workflow

Use `main` for releases and `dev` for integration. Start each feature or fix branch from the current `dev` branch and open pull requests back to `dev`. Use `git config --local merge.ff false` to default to merge commits in your clone. Use `git merge --no-ff` for local merges and **Create a merge commit** on GitHub, including releases from `dev` to `main`.

Use scoped commit subjects such as `feat(playgrounds): add a color converter` and `fix(catalog): restore category filters`. Commit as the author and omit co-author trailers.
