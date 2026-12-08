# Many Doors

**Get things done. Learn by doing.**

Many Doors is an open-source collection of practical browser tools, guided courses, and interactive playgrounds. Resize an image, work with a PDF, or step through an example to see how it works.

<img src="public/assets/many-doors-open-door.webp" width="680" alt="An open lime-green door in a lavender frame">

[Explore what’s inside](#whats-inside) · [Run locally](#run-locally) · [Contribute](#contribute)

## What’s inside

| Area | What you can do |
| --- | --- |
| **PDF tools** | Merge or split PDFs, reorder or rotate pages, add page numbers or watermarks, fill forms, and turn English scans into searchable PDFs. |
| **Image tools** | Resize and convert images in batches, crop or blur a region, add watermarks, remove metadata, make a contact sheet, and extract a color palette. |
| **Everyday tools** | Split bills, calculate dates, manage time zones, export calendar events, generate or read QR codes, and trim audio to WAV. |
| **Text and data** | Compare text, clean CSV files, format JSON, convert data and units, create UUIDs, and verify file checksums. |
| **Courses** | Work through 14 Azure missions in **AZ-900 Mission Lab**, or study values, conditions, arrays, and how code runs in **JavaScript Fundamentals**. |
| **Playgrounds** | Step through the JavaScript event loop or DOM events, explore CSS layout and color contrast, visualize Git branching, and experiment with probability, statistics, and rhythm. |

The home page counts utilities, courses, and playgrounds separately. **All** is the sum of those groups. **Recently used**, **Saved**, category shortcuts, and the full directory give you several ways to get back to a tool.

Use **Collections** to search short workflows for PDF tasks, images, data, planning, and learning. The **About** and **Privacy** pages explain the project and how it handles files and browser data.

## Work with files locally

- **Send a result to another tool.** Pass a merged PDF to Compress PDF or a resized image to Watermark Images in the same browser session.
- **Download batches together.** Get a ZIP of split PDFs, PDF-to-image exports, or processed image batches. Individual files are also available.
- **Fill an interactive PDF.** Edit supported text fields, checkboxes, and dropdowns, then save an editable or flattened copy.
- **Keep your files in your browser.** File processing runs locally. A handoff temporarily stores the result in browser storage and removes it after the receiving tool claims it.

Course progress, challenges, saved items, and recently used items live in browser storage. Use **Backup & Restore** to move supported progress and tool data to another browser.

## Run locally

Use Node.js 22.12 or newer and the pnpm version in [package.json](package.json).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the address printed by Astro. Use the same hostname and port to access progress from an earlier local session.

```sh
pnpm build
pnpm preview
```

The production site is generated in `dist/`. Serve that directory over HTTP. For a subpath such as `/repo-name`, set `MANY_DOORS_BASE=/repo-name` when building and previewing.

## How it’s built

- **Astro 7** generates the site from validated catalog data, shared layouts, and browser modules.
- **Vanilla JavaScript and CSS** power the tools and the responsive blueprint layout.
- **Browser storage and workers** handle progress, local file handoffs, QR decoding, and OCR. The deployed site uses static files without a runtime server or account system.
- **GitHub Actions** builds pull requests to `dev` and `main` and checks pushes to `dev`. For GitHub Pages, choose **GitHub Actions** under **Settings → Pages → Build and deployment**. The included workflow publishes release builds from `main`.

## Contribute

Start with the [contributor guide](CONTRIBUTING.md), [architecture notes](ARCHITECTURE.md), and [roadmap](ROADMAP.md). You can also use **Request a Tool** on the site to draft a proposal.

Code is [MIT licensed](LICENSE). Original learning content is [CC BY 4.0](CONTENT-LICENSE.md).

[Support Many Doors on Ko-fi](https://ko-fi.com/therafiniac)

## Artwork

The [Many Doors mark](public/assets/many-doors-logo.svg) and [wordmark](public/assets/many-doors-wordmark.svg) are editable SVGs. The homepage uses a [desktop doorway image](public/assets/many-doors-open-door.webp) and a [smaller variant](public/assets/many-doors-open-door-small.webp), made with built-in ImageGen.
