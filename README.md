# Ashish Ranjan · Game-development portfolio

[Open the portfolio](https://gd-portfolio-omega.vercel.app/), [browse the Gallery](https://gd-portfolio-omega.vercel.app/?view=gallery), or [find recorded demos in the text-only index](https://gd-portfolio-omega.vercel.app/work/#recorded-demos).

The Gallery and the optional Three.js Arcade both link to three stand-alone game showcases: [Prop Hunt](https://gd-portfolio-omega.vercel.app/games/prop-hunt/), [NIPUN Tarang](https://gd-portfolio-omega.vercel.app/games/nipun-tarang/), and [Undead Overtime](https://gd-portfolio-omega.vercel.app/games/undead-overtime/). The 18 technical breakdowns are separate from the whole-game pages. On devices without WebGL, the Arcade opens a text cabinet tour. Each case has a direct URL and a readable summary for visitors without JavaScript. Use **Cases with recordings** in the Gallery to find videos. Supporting footage is labeled separately and does not prove the main case. The text-only index jumps directly to each recorded case. Project illustrations are not gameplay captures. Evidence labels distinguish source inspection, identified assets, and documented runtime tests.

## Development

Use Node.js 22.18 or newer (the validation scripts import TypeScript directly).

```sh
npm ci
npm run dev
npm run verify
```

`npm run verify` builds the production site and checks project routes, interactive-study logic, generated page metadata, no-JavaScript content, and the public résumé. It also caps the initial Gallery JavaScript and CSS at 120 KiB gzip and checks that Studio bundles stay out of the Gallery dependency graph. For a production preview, run `npm run preview` after the build. After a Vercel deployment, use `npm run verify:live -- --compare-dist` to check every deployed case and game showcase, the active bundle, the text index, the exact public PDF, and share images. With `--compare-dist`, it also compares the fallback markup and text index to the build so a stale text-only page cannot pass with a matching JavaScript URL. Omit the flag if no matching local build is available.

Before publishing, check a narrow phone viewport, keyboard navigation into and out of a case, and the Studio-to-Gallery switch. Local or cloud browser tests do not substitute for a physical phone check.

For repeatable keyboard and routing checks, install Python Playwright and its
Chromium browser, then run `python scripts/check_browser.py http://127.0.0.1:4173`
against a running preview. Use `--browser webkit` for the installed Playwright
WebKit engine and `--media` where H.264 playback is available. The
default script checks the text Arcade fallback. Run it separately with
`--rendered-arcade` in Chromium to verify a real WebGL canvas, the three cabinet
routes, and Browser Back with software rendering at phone and desktop widths.
This does not measure camera motion quality, GPU performance, or physical-device playback.
Use `--all-case-media` on a browser with H.264 to check that every technical
case clip starts and decodes at phone width without playing it automatically.
Use `--slow-panels` to verify Escape cancels all five lazy panel paths and no
panel reopens if its code arrives after cancellation.
After a build, `python scripts/check_static_links.py` also checks internal links,
fragment targets, and duplicate IDs in the static output without a browser.

## Editing

- Add or update case data in `src/data/`; give navigable cases stable slugs in `src/data/projectRoutes.ts`.
- Keep the shared Studio/Gallery selections in `src/data/featuredProjects.ts`.
- Label the exact evidence available. Source inspection is not evidence of a live match, player count, or GPU performance.
- Keep private dossiers and uncleared client media out of all publicly served directories. Any résumé PDF under `public/portfolio-media/` must be approved for public use.
- Search indexing is opt-in: set the public HTTPS origin and `SITE_INDEXING=true` only when intended. Game showcases share the same robots policy as the landing and case pages. Direct URLs and preview cards do not require opting into indexing. On Vercel, both PDF downloads stay out of supported search indexes via `X-Robots-Tag: noindex` even when page indexing is enabled; this does not restrict access to the PDF links. See `PROJECT.md` for design context.

### Adding an Arcade game showcase

Register the Arcade selection and showcase path in the featured projects and route
data. Add the static document under `public/games/<slug>/` with a managed
launch-metadata block, add its share details in `build/launchMetadata.ts`, and
check the clean URL rewrite in `vercel.json`. Keep the game showcase separate
from any related skill pages. Label a diagram as a schematic, and label clips
from a separate prototype or test before visitors start playback.
Test direct navigation and Browser Back from the text and 3D tours.

### Adding real project footage

Add only authentic project recordings cleared for the public site. Never publish
synthetic clips as gameplay or raw footage with private details. Note the source
revision, what the captured run actually demonstrates, and relevant credits.
Keep original recordings outside `public`.
For a route such as `prop-disguise`, put the compressed `prop-disguise.mp4` and a
`prop-disguise.webp` still from that clip in `public/portfolio-media/project-clips/`.
Use H.264, `yuv420p`, and fast-start metadata (`-movflags +faststart`).
Aim for 720p or smaller and a short cut that shows the mechanic in context. The
build checks a 3 MiB clip limit and a 120 KiB poster limit; use only audio needed
to understand the evidence, with captions or a text description as appropriate.
For an example encode (adjust the start and duration to the actual clip):

```sh
ffmpeg -ss 0 -i original.mp4 -t 12 -map 0:v:0 -vf 'scale=min(iw\,1280):min(ih\,720):force_original_aspect_ratio=decrease:force_divisible_by=2,fps=min(source_fps\,30)' -c:v libx264 -preset slow -crf 25 -maxrate 1600k -bufsize 3200k -pix_fmt yuv420p -movflags +faststart -map_metadata -1 -an clip.mp4
ffmpeg -ss 2 -i clip.mp4 -frames:v 1 -vf 'scale=min(iw\,680):-2' -c:v libwebp -quality 70 poster.webp
```

Register the clip against its exact case in `src/data/projectVideos.ts` with dimensions,
a plain-language label, a short Gallery description of what is recorded, and a scope note. Only mark an existing recording slot as
covered if the clip shows what that slot requires. Galleries use lazy stills;
the interactive case loads the MP4 after the visitor chooses Play. The plain index
and no-JavaScript case link directly to the file.

Run `npm run verify`, then `npm run preview`. Open the case on a phone-width
viewport, confirm the Network panel shows no MP4 until Play, and use Enter on
the Play button to start video. Check that native controls work, switching
cases stops the clip, and the text-only case links to the correct file.
After deployment, `npm run verify:live -- --compare-dist` verifies the served entry, lazy JS/CSS bundles, Arcade models, MP4s and posters
against the build, and checks an HTTP 206 byte range for every MP4.

The optional Playwright regression suite can also exercise deliberate failures
without touching production. Against a local preview, run
`python scripts/check_browser.py http://127.0.0.1:4173 --failure-paths`
with a browser that supports H.264. It verifies static fallback links and
keyboard focus after bundle errors, focus beneath sticky panels, and video retry after a simulated 503.
