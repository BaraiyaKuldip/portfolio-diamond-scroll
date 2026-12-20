# Beyond the Interface

Kuldip Baraiya’s React portfolio. The opening uses a hand-authored faceted mesh, original generated texture artwork, a photographic-style environment plate, procedural fragments and GLSL. The work is explicitly presented as concept studies, not client commissions.

## Local development

Use Node 22.12+ and npm. Run `npm install` and `npm run dev`. For reproducible installs in CI use `npm ci`. Run `npx tsc --noEmit` for type checking, `npm run build` for the production bundle and `npm run preview` for a local preview. No external asset account, credentials or GPU are required to read the portfolio. No lint or automated test script is configured in the supplied project.

## Edit the content

- `src/data.ts` contains the profile, email, social URLs, project studies, skill vocabulary, process, experiment labels, chapter names and chapter jump positions. Blank education is hidden. Keep only confirmed skills and replace concept years and studies with reviewed work. Populate `liveUrl` and `githubUrl` only when public. There are no invented client results. The four work scenes assume four projects; if changing the count, update the timing ranges in `Home.tsx` and `engine.ts`, the next-project wrap in `Pages.tsx`, and `sitemap.mjs`.
- `src/Home.tsx` contains the narrative beats. `src/engine.ts` creates one native scroll range and normalized GSAP/ScrollTrigger playhead. Its frame object is read by `Scene.tsx`. The ticker advances Lenis and R3F. `data-range` values determine reversible HTML staging. Lite Mode in the menu presents the same beats in document order. `src/Lab.tsx` replaces the main renderer while running one experiment. `src/Pages.tsx` contains the other routes.
- Metadata for non-JavaScript consumers lives in `index.html`. Keep its Person record, page title and description in sync with profile edits. Replace the relative social image URL with an absolute URL on your production origin before sharing. Live titles, descriptions and canonical URLs update after JavaScript executes. Only publish CreativeWork data for actual projects.

## Contact delivery

With no environment setting the validated form opens a prefilled email draft. It does **not** confirm delivery. Copy and direct mail links are also available. To send via HTTP, copy `.env.example` to `.env.local` and set `VITE_CONTACT_ENDPOINT` to a public form-service URL or your own serverless endpoint. Restart Vite or rebuild. Accept `POST` multipart FormData with `Name`, `email`, `Project`, `Budget` and `Message`, allow the deployed origin via CORS, and return a 2xx only for accepted messages. Use a non-2xx for failures. Add validation, abuse protection, rate limits and mail credentials on the server. VITE values are public — never include a secret. Test delivery and rejection with the configured service before launch.

## Local asset replacement

All runtime art is under `public/`. Replace files in place or change references in the code. Check desktop, narrow crops and the WebGL-disabled path after changes.

| Asset | Recommendation |
|---|---|
| `world.jpg` | 2560 × 1440 or larger, dark 16:9 landscape, light at 69% width, horizon near 57% height. Quality 80–88, target under 650 KB. Also used in the liquid demo. |
| `core.webp` | Square, 1280–2048 px, black background, shape centered, long axis about 87% height. The silhouette, face UVs and triangle rings in `Scene.tsx` are matched to this texture. Update those if changing the outline. |
| `work0.webp` through `work3.webp` | 3:2 landscape website previews, ideally 1800 × 1200, WebP quality 85–92, target under 350 KB each. Use actual project images when available. |
| `portrait.webp` | 1024 px square, dark background. The current file is abstract artwork and not a real likeness. Adjust the brightness filter in `src/index.css` if using a photo. |
| `resume.pdf` | A minimal one-page profile built from supplied information. Replace with your approved accessible résumé. |
| `mark.svg` | Square vector favicon. Navigation mark is inline in `App.tsx`. |

## Deployment

Serve at the domain root with browser-history fallback and HTTPS. For a sitemap set `SITE_URL` to your actual public origin and run `node sitemap.mjs` **before** the build. This updates `public/robots.txt` and writes `public/sitemap.xml`. The domain is intentionally not hardcoded.

- **Vercel:** import the repository as Vite, build `npm run build`, output `dist`. `vercel.json` handles deep links. Set your optional contact environment variable before deploying. If generating the sitemap in CI, use `node sitemap.mjs && npm run build` with SITE_URL configured.
- **Netlify:** build `npm run build`, publish `dist`. `public/_redirects` serves `index.html` for browser routes. Use the same optional sitemap build command and environment. If deploying elsewhere, preserve existing static files before falling back to `index.html`.
- Check `/`, `/about`, `/work`, `/work/aether`, `/work/orbit`, `/work/nexus`, `/work/forma`, `/playground`, `/contact`, `/404` and an unknown path by direct URL. The client renders a custom missing page; a static fallback normally returns HTTP 200. Use server/edge routing for real HTTP 404s.

## Scope and QA

The master journey is WebGL plus accessible HTML, not eight independent rendered films. The landscape uses a 2D plate with moving 3D geometry; project previews use CSS perspective and SVG displacement, not fully modeled devices. Case study narrow mode is an illustrative crop, not a running client application. About is an editorial archive rather than a fabricated dated employment timeline. Audio is generated on demand and starts off each visit. Loading percentages count settled image/font tasks, not byte or GPU compilation progress. The built-in single-file Vite plugin inlines the JS and CSS, including lazy module code; public images remain separate. No prerenderer or third-party analytics is configured.

Manual release checks: scroll forward and back, use rail jumps and menu with keyboard/Escape, refresh mid-journey, return from a project, use filters and index, exercise the lab controls, validate the form, and verify Lite Mode and WebGL-disabled behavior. Browser automation during implementation used headless Chromium. Verify physical touch devices, Safari, Firefox, assistive technologies and real GPU performance before public launch. No performance score or third-party form delivery is asserted.
