# Ashish Ranjan · Game-development portfolio

[Open the portfolio](https://gd-portfolio-omega.vercel.app/) or [browse the lightweight gallery](https://gd-portfolio-omega.vercel.app/?view=gallery).

The desktop Studio is an optional Three.js scene. The Gallery shows the same cases without loading it. Each case has a direct URL and a readable summary for visitors without JavaScript. Project illustrations are not gameplay captures. Evidence labels distinguish source inspection, identified assets, and documented runtime tests.

## Development

Use Node.js 22.18 or newer (the validation scripts import TypeScript directly).

```sh
npm ci
npm run dev
npm run verify
```

`npm run verify` builds the production site and checks project routes, interactive-study logic, generated page metadata, no-JavaScript content, and the public résumé. It also caps the initial Gallery JavaScript and CSS at 120 KiB gzip and checks that Studio bundles stay out of the Gallery dependency graph. For a production preview, run `npm run preview` after the build. After a Vercel deployment, use `npm run verify:live -- --compare-dist` to check every deployed case, the active bundle, the text index, and the exact public PDF and sharing image. With `--compare-dist`, it also compares the fallback markup and text index to the build so a stale text-only page cannot pass with a matching JavaScript URL. Omit the flag if no matching local build is available.

Before publishing, check a narrow phone viewport, keyboard navigation into and out of a case, and the Studio-to-Gallery switch. Local or cloud browser tests do not substitute for a physical phone check.

## Editing

- Add or update case data in `src/data/`; give navigable cases stable slugs in `src/data/projectRoutes.ts`.
- Keep the shared Studio/Gallery selections in `src/data/featuredProjects.ts`.
- Label the exact evidence available. Source inspection is not evidence of a live match, player count, or GPU performance.
- Keep private dossiers and uncleared client media out of all publicly served directories. Only résumé PDFs approved for public use belong under `public/portfolio-media/`.
- Search indexing is opt-in: set the public HTTPS origin and `SITE_INDEXING=true` only when intended. See `PROJECT.md` for design context.
