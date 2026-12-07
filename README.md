# Many Doors

**Practice a skill. Get things done.**

Many Doors is an open-source collection of interactive courses, hands-on practice, and practical browser tools. Work through a course at your own pace, or open a tool to finish an everyday task.

- **AZ-900 Mission Lab** covers Microsoft's Azure Fundamentals syllabus with 14 missions, browser simulations, spaced review, and a timed mock exam.
- **JavaScript Fundamentals** starts with three missions on values, conditions, and arrays.
- **Playgrounds** cover color contrast, CSS layouts, probability, Git branching, rhythm, map scale, and the JavaScript event loop. **Everyday tools** can split a bill, estimate paint, resize a recipe, or convert measurements. **Memory Match** offers three board sizes and personal records.
- **Planning and productivity** include time zones, weighted decisions, a focus timer, printable checklists, and a text workbench.
- **More everyday tools** cover checkout prices, monthly budgets, fuel estimates, and drawing a random choice.
- **Study and play** include editable flashcards, Typing Sprint, and Number Target. Use the category picker and save favorites for frequent use.
- **Explore tools** opens a wide, searchable navigation menu grouped by purpose. It works from the catalog, courses, and playgrounds. The full directory is also available as a separate list.
- **Additional tools** cover date math, shift hours, package prices, savings arithmetic, percentages, weighted grades, aspect ratios, JSON, CSV, and image resizing.

Optional challenges and course milestones earn XP. Favorites, course progress, and challenge rewards are saved in your browser.

## Tech stack

- Astro 7 generates the site from shared layouts and a validated content collection. The interface uses semantic HTML and responsive CSS.
- Vanilla JavaScript using ES modules in source. Browser storage uses `localStorage`; local file exports use Blob downloads.
- Node.js 22.12+ and pnpm build the site.
- GitHub Actions builds the site and the included workflow can deploy `dist/` to GitHub Pages. The app has no server, database, or sign-in.

## Workspace features

Collections group related tools, and the Daily Challenge highlights an existing activity. Practical tools can copy or download results. Backups can move progress between browsers and optionally include saved tool data. Request a Tool produces a proposal that can be copied or downloaded, or opened in GitHub when the build is connected to a repository.

The PDF Toolbox reorders and extracts pages in your browser. The Converters menu includes unit, number base, storage, time, timestamp, color, text encoding, Roman numeral, and JSON/CSV tools. Calendar Event Exporter produces an ICS file; Expense Tracker can export filtered records as CSV.

## Run locally

Use Node.js 22.12 or newer and the pnpm version in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the address printed by Astro. For a production preview, run `pnpm build` followed by `pnpm preview`. Serve the generated `dist/` directory over HTTP to use the bundled browser modules. Use the same hostname and port as previous sessions if you want to access their saved progress. For example, use `pnpm dev --host localhost` if you previously used `http://localhost:8000`.

Set `MANY_DOORS_BASE=/repo-name` on both commands when building and previewing under a subpath.

## Publish on GitHub Pages

Push the source to a public GitHub repository. Under **Settings → Pages → Build and deployment**, select **GitHub Actions**. The workflow builds pull requests to `dev` and `main`, checks pushes to `dev`, and publishes release builds from `main`. It reads the deployment base path from Pages so the same source supports a project URL or a custom domain.

## Contribute

See the [architecture](ARCHITECTURE.md), [contributor guide](CONTRIBUTING.md), and [roadmap](ROADMAP.md). The code is [MIT licensed](LICENSE) and original learning content is [CC BY 4.0](CONTENT-LICENSE.md).

[Support Many Doors on Ko-fi](https://ko-fi.com/therafiniac)

## Artwork

The [Many Doors mark](public/assets/many-doors-logo.svg) and [wordmark](public/assets/many-doors-wordmark.svg) are editable SVGs. The [doorway illustration](public/assets/doorways.webp) was generated with built-in ImageGen and optimized for the site.

Image prompt

> Use case: stylized-concept. Create a landscape 3:2 website editorial hero illustration for Many Doors, an independent open-source interactive learning platform. An architectural photograph of three enormous freestanding rectangular doorways in a dark midnight ink and indigo studio with a polished blue floor. Frame from floor level with understated architectural depth. A large central open door emits a pale mint/cyan light into a radiant distant horizon; a medium-height lavender lit door stands slightly behind to the right, and a smaller amber door at left. Bold clean rectangular planes, tactility and beautiful film grain, dark blue negative space around the silhouette, shadows, bright airy threshold cores and crisp edges. Modern design studio campaign art. Subject centered, entire doors fully in frame with enough outer margins to crop responsively. No text, no lettering, no people, no fantasy scenery, no extra objects, no watermarks.
