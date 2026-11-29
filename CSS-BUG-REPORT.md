# CSS / asset loading bug: diagnosis and fix

## What I could and could not do
- **No screenshot arrived** (only the ZIP), so I could not look at your screenshot.
- **I could not build or open the Cloudflare Preview.** This workspace has no internet (`npm install` fails with ENOTFOUND registry.npmjs.org), so there is no `dist/` to inspect, no HTTP 200/404 check, no Preview URL test and no browser/mobile test. **The fix below is NOT confirmed on a deployed Preview.** Do not treat it as fixed until you have checked it (steps at the end).
- `faizan-ai-works-astro_1.zip` is byte-for-byte identical in content to `faizan-ai-works-astro.zip` (the old reference). I kept the v2-final content and the current design.

## Most likely root cause (found by reading the code, not by reproducing it)
`astro.config.mjs` defaulted to `base = '/faizan-ai-works'` (the GitHub Pages sub-folder). The README required you to add `BASE_PATH=/` and `SITE_URL` as variables in the Cloudflare dashboard. Cloudflare Pages serves the site from the domain root. If those variables were not set, every CSS, JS, logo and image URL in the HTML was written as `/faizan-ai-works/_astro/...`, which does not exist at the root, so it returns 404. The HTML itself still loads, and the page shows as unstyled text with default blue links, exactly as you describe. All internal links, the stylesheet import (`Base.astro` imports `global.css`) and every asset path are built through the base path helper, and I found no hard-coded paths, so the base path is the single point of failure.
I cannot prove this without your Preview's HTML. Another possible cause (not checked): the Cloudflare "Root directory" setting, because the ZIP has a top-level `site/` folder. The Cloudflare project must point at the folder containing `package.json`.

## Fix applied (permanent, no dashboard variables needed)
- `astro.config.mjs`: on Cloudflare Pages builds (`CF_PAGES=1`) base is now `/` and site is `CF_PAGES_URL`. GitHub Pages keeps `/faizan-ai-works`. `SITE_URL` / `BASE_PATH`, if set, still win. Logic tested in Node for 3 cases (default, Cloudflare, override).
- `scripts/check-seo.mjs`: uses the same base rule (before, it would silently skip link checks on Cloudflare).
- New `scripts/verify-dist.mjs` (`npm run verify:dist`): after a build, checks every stylesheet/script/image/icon URL in `dist/` exists under the base and every page links a stylesheet. Self-tested on a small fake `dist/` (it correctly flags a wrong-base stylesheet and a missing file). Not yet run on a real build. Added to the GitHub Pages workflow.
- `public/_headers`: pages.dev copies are `noindex` so Google does not index a duplicate of the real site.
- README updated: no Cloudflare environment variables are needed.

## Your steps to confirm (needed before calling it fixed)
Cloudflare Pages > project settings: Build command `npm run build`, Output directory `dist`, Root directory = the folder with `package.json`. Branch: `claude-review`. Delete any old `BASE_PATH`/`SITE_URL` variables (or set `BASE_PATH` to `/`). Redeploy, then open the preview URL and the browser's Network tab: `/_astro/*.css` must be 200. Locally: `npm ci && npm run build && npm run verify:dist && npm run check:seo`. Send me the Preview URL's "view-source" head section or the build log if it still looks unstyled.

## Not tested
Build, dist output, HTTP status of CSS/JS/fonts/images, Preview URL, header/nav/hero/Reel Wall/portfolio/footer/mobile rendering. Branches `dev` and `main` were not touched.
