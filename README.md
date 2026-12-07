# Many Doors

An open collection of interactive experiences.

- **AZ-900 Mission Lab** covers Microsoft's Azure Fundamentals syllabus with 14 missions, browser simulations, spaced review, and a timed mock exam.
- **JavaScript Fundamentals** starts with three missions on values, conditions, and arrays.
- **Playgrounds** cover color contrast, CSS layouts, probability, Git branching, rhythm, map scale, and the JavaScript event loop. **Everyday tools** can split a bill, estimate paint, resize a recipe, or convert measurements. **Memory Match** offers three board sizes and personal records.
- **My progress** collects challenge XP, levels, and badges. Challenges and course milestones give XP once.
- **Planning and productivity** include time zones, weighted decisions, a focus timer, printable checklists, and a text workbench.
- **More everyday tools** cover checkout prices, monthly budgets, fuel estimates, and drawing a random choice.
- **Study and play** include editable flashcards, Typing Sprint, and Number Target. Use the category picker and save favorites for frequent use.
- **Explore tools** opens a wide, searchable navigation menu grouped by purpose. It works from the catalog, courses, and playgrounds. The full directory is also available as a separate list.
- **Additional tools** cover date math, shift hours, package prices, savings arithmetic, percentages, weighted grades, aspect ratios, JSON, CSV, and image resizing.

## Tech stack

- Semantic HTML and responsive CSS. The migration pilot uses Astro 7 layouts and content collections.
- Vanilla JavaScript using ES modules in source. Browser storage uses `localStorage`; local file exports use Blob downloads.
- Node.js 22.12+ builds the Astro pilot with pnpm. The independent portable build uses `build.mjs` and requires only Node.
- GitHub Actions builds the site and the included workflow can deploy `dist/` to GitHub Pages. The app has no server, database, or sign-in.

## Workspace features

Collections group related tools, and the Daily Challenge highlights an existing activity. Practical tools can copy or download results. Backups can move progress between browsers and optionally include saved tool data. Request a Tool produces a proposal that can be copied or downloaded, or opened in GitHub when the build is connected to a repository.

The Converters menu includes unit, number base, storage, time, timestamp, color, text encoding, Roman numeral, and JSON/CSV tools. Calendar Event Exporter produces an ICS file; Expense Tracker can export filtered records as CSV.

## Run locally

Use Node.js 22 or later. The build has no package dependencies.

```sh
node build.mjs
python3 -m http.server 8000 --directory dist
```

Visit `http://localhost:8000`. You can also open `dist/index.html` directly. Browser storage behavior for local files varies, so use a local server to reliably share course and challenge progress across pages on this device.

## Astro migration pilot

The pilot uses Astro for the catalog, Unit Converter, and AZ-900 Mission Lab at their existing URLs. The same build includes the remaining routes so links from the catalog stay usable.

```sh
pnpm install --frozen-lockfile
pnpm run build:pilot
pnpm run preview:pilot
```

Open `http://localhost:8000` if you used that address for the portable preview. The Astro preview serves `dist-astro/`; use the same hostname and port as before to see saved progress. Browser storage distinguishes `127.0.0.1` from `localhost`. Set `MANY_DOORS_BASE=/repo-name` for both build and preview when testing a GitHub Pages project path.

For development, `pnpm run dev:pilot` starts Astro after preparing the fallback pages and existing browser scripts. Restart it after editing source files used by the portable build. The GitHub Pages workflow still publishes the portable output from `dist/`.

## Publish on GitHub Pages

Push the source to a public GitHub repository. Under **Settings → Pages → Build and deployment**, select **GitHub Actions**. The included workflow checks pull requests and publishes the static output from `main`. Course and asset links are relative so the site works under the repository path.

## Contribute

See the [architecture](ARCHITECTURE.md), [contributor guide](CONTRIBUTING.md), and [roadmap](ROADMAP.md). The code is [MIT licensed](LICENSE) and original learning content is [CC BY 4.0](CONTENT-LICENSE.md).

[Support Many Doors on Ko-fi](https://ko-fi.com/therafiniac)

## Artwork

The [Many Doors mark](src/assets/many-doors-logo.svg) and [wordmark](src/assets/many-doors-wordmark.svg) are editable SVGs. The [doorway illustration](src/assets/doorways.webp) was generated with built-in ImageGen and optimized for the site.

Image prompt

> Use case: stylized-concept. Create a landscape 3:2 website editorial hero illustration for Many Doors, an independent open-source interactive learning platform. An architectural photograph of three enormous freestanding rectangular doorways in a dark midnight ink and indigo studio with a polished blue floor. Frame from floor level with understated architectural depth. A large central open door emits a pale mint/cyan light into a radiant distant horizon; a medium-height lavender lit door stands slightly behind to the right, and a smaller amber door at left. Bold clean rectangular planes, tactility and beautiful film grain, dark blue negative space around the silhouette, shadows, bright airy threshold cores and crisp edges. Modern design studio campaign art. Subject centered, entire doors fully in frame with enough outer margins to crop responsively. No text, no lettering, no people, no fantasy scenery, no extra objects, no watermarks.
